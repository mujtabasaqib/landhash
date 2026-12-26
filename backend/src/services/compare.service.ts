import 'dotenv/config'
import { ethers, Contract } from 'ethers';
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client';
import { HashService } from '../services/hashService';
import { LandRecord } from './digitize.service';
const LandRegistryArtifact = require('../../../artifacts/contracts/LandRegistry.sol/LandRegistry.json');

const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

const KEYS = ['khasraNumber', 'khataNumber', 'khewatNumber', 'mauza', 'tehsil',
  'district', 'area', 'areaUnit', 'landUse'] as const;

// same key order as digitization
const hashOf = (data: any) => {
  const payload: Record<string, unknown> = { cnic: data.cnic };
  for (const k of KEYS) payload[k] = data[k];
  return HashService.hashDocument(Buffer.from(JSON.stringify(payload)));
};

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export async function verifyParcel(khasraNumber: string, input?: LandRecord) {
  const fail = (reason: string) => ({ match: false as const, reason });

  const parcel = await prisma.landParcel.findUnique({
    where: { khasraNumber },
    include: { owner: { include: { wallet: true } } },
  });
  if (!parcel) return fail('PARCEL_NOT_IN_DB');

  const doc = await prisma.anchoredDocument.findFirst({
    where: { parcelId: parcel.id, documentType: 'FARD' },
    orderBy: { anchoredAt: 'asc' },
  });
  if (!doc) return fail('NO_ANCHORED_DOCUMENT');

  const provider = new ethers.JsonRpcProvider('http://localhost:8545');
  const contract = new ethers.Contract('0x5FbDB2315678afecb367f032d93F642f64180aa3', LandRegistryArtifact.abi, provider);

  const tokenId = await contract.khasraToParcelId(khasraNumber);
  if (tokenId === 0n) return fail('PARCEL_NOT_ON_CHAIN');
  const { initialDocHash } = await contract.getParcel(tokenId);

  const original = doc.hashPayload as Record<string, any>;
  const computedHash = hashOf(original);

  // original anchored data is untampered
  const anchorValid = same(computedHash, initialDocHash);
  // land details in the DB still match it
  const rowValid = KEYS.every(
    (k) => String(parcel[k] ?? '') === String(original[k] ?? ''));
  // DB owner matches chain owner
  const address = parcel.owner?.wallet?.address;
  const ownerValid = !!address && same(await contract.ownerOf(tokenId), address);
  // presented document, details valid prove that the land record is authentic 
  // cnic check ensures correct owner is authentic through on chain and db check 
  const norm = (v: unknown) => String(v ?? '').trim();
  
  const detailsValid = input
    ? KEYS.every((k) => norm(input[k]) === norm(original[k]))
    : null;
  const cnicValid = input
    ? norm(input.cnic) === norm(parcel.owner?.cnic)
    : null;

  return {
    match: anchorValid && rowValid && ownerValid && detailsValid !== false && cnicValid !== false,
    anchorValid,
    rowValid,
    ownerValid,
    detailsValid,
    cnicValid,
    computedHash,
    storedHash: doc.sha256Hash,
    anchoredAt: doc.anchoredAt,
    txHash: doc.ethTxHash,
    btcTx: doc.btcTxId,
  };
}

export async function verifyHash(hash: string) {
  const anchoredDoc = await prisma.anchoredDocument.findFirst({
    where: { sha256Hash: hash },
  });
  if (!anchoredDoc) return { match: false, reason: 'HASH_NOT_FOUND' };

  const parcel = await prisma.landParcel.findUnique({
    where: { id: anchoredDoc.parcelId },
    include: { owner: true },
  });
  if (!parcel) return { match: false, reason: 'PARCEL_NOT_IN_DB' };

  const result = await verifyParcel(parcel.khasraNumber);

  return {
    match: result.match && 'storedHash' in result && result.storedHash === hash,
    ownerCnic: parcel.owner?.cnic,
    khasraNumber: parcel.khasraNumber,
    khataNumber: parcel.khataNumber,
    khewatNumber: parcel.khewatNumber,
    mauza: parcel.mauza,
    tehsil: parcel.tehsil,
    district: parcel.district,
    area: parcel.area,
    areaUnit: parcel.areaUnit,
    landUse: parcel.landUse,
  };
}