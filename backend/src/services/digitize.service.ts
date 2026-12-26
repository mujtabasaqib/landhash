import 'dotenv/config'
import path from 'path';
import { ethers, Contract } from 'ethers';
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client';
import { HashService } from '../services/hashService';
const LandRegistryArtifact = require('../../../artifacts/contracts/LandRegistry.sol/LandRegistry.json');
import { anchorHash } from '../scripts/bitAnchor';
import { getOrCreateOwner } from '../services/wallet.service';

const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

export interface LandRecord {
  ownerName: string;
  fatherName: string;
  cnic: string;
  khasraNumber: string;
  khataNumber: string;
  khewatNumber?: string;
  mauza: string;
  tehsil: string;
  district: string;
  area: string;
  areaUnit: string;
  landUse?: string;
  latitude?: string;
  longitude?: string;
  documentPath: string;
  chain: string;
}

export async function digitizeParcel(input: LandRecord, digitizerId: number) {

  //btc import
  //const {anchorHash} = await import('../scripts/bitAnchor');
  const PRIVATE_KEY = process.env.BTC_PRIVATE_KEY!;
  let btcHash;

   // 1. Check duplicate
    const existing = await prisma.landParcel.findUnique({
        where: { khasraNumber: input.khasraNumber  }
          });
    if (existing) throw new Error(`Parcel ${input.khasraNumber} already exists`);

  // 2. Connect to blockchain
  const provider = new ethers.JsonRpcProvider('http://localhost:8545'); // Hardhat node
  
 // const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8546'); // geth node 2
  const wallet = new ethers.Wallet('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80', provider);

  //const wallet = new ethers.Wallet(process.env.PRIVATE_KEYY, provider);
  
  const contractAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
  //const contractAddress = '0xdB7d6AB1f17c6b31909aE466702703dAEf9269Cf'; //geth 

  const contractABI = LandRegistryArtifact.abi;
  const contract = new ethers.Contract(contractAddress, contractABI, wallet);
  
  let nonce = await provider.getTransactionCount(wallet.address,"pending");

  let parcelId: number;
  let docHash: string;
  let receiptHash: string;
  let btcTx: string;
  let btcResultHash: string;

    try {
      console.log(`Processing ${input.khasraNumber}...`);

      const rec = await prisma.landParcel.findUnique({
          where: {khasraNumber: input.khasraNumber},
      })

      if(rec){
          console.log("Document already processed.");
          return;
      }
      
      // Hash document
      let documentHash: string;
      //fields to include in hash

     const hashPayload = {
      cnic: input.cnic,
      khasraNumber: input.khasraNumber,
      khataNumber: input.khataNumber,
      khewatNumber: input.khewatNumber,
      mauza: input.mauza,
      tehsil: input.tehsil,
      district: input.district,
      area: input.area,
      areaUnit: input.areaUnit,
      landUse: input.landUse,
     };
    
     documentHash = HashService.hashDocument(Buffer.from(JSON.stringify(hashPayload)));
     console.log(`Hash: ${documentHash}`);
    
     // 4. Store in PostgreSQL first

      const owner = await getOrCreateOwner(input.cnic);
     
      const dbRecord = await storeInDb(input, digitizerId, owner.id);
      // 5. Register on blockchain
      const receipt = await registerOnChain(contract, input, documentHash, nonce, owner.address);
      nonce++;

      //btc hash store
      if (input.chain == "BOTH") {
        btcHash = await anchorHash(Buffer.from(JSON.stringify(hashPayload)),PRIVATE_KEY).catch(err => {
         console.error(err);
          return undefined;
        }); 
      } else {
        btcHash = {txid: "undefined", hash: "undefined"};
      } 

      // 6. Store anchored doc in db
      await createAnchoredDocument(dbRecord.id, input, receipt, documentHash,hashPayload, btcHash);

     // const recss = await prisma.anchoredDocument.findMany();
     //  console.log("anchored docs: ");
     // console.log(recss);
     
      parcelId = dbRecord.id;
      receiptHash = receipt.hash;
      docHash = documentHash;
      btcTx = btcHash?.txid!;
      btcResultHash = btcHash?.hash!;

      console.log(`✓ Completed ${input.khasraNumber}\n`);

    } catch (error) {
       console.error(`✗ Failed ${input.khasraNumber}:`, error);

       parcelId = 0;
       receiptHash = "0xerror";
       docHash = "0xerror";
       btcTx = "0xerror";
       btcResultHash = "0xerror";
    }

  const total = await contract.totalParcels();
  console.log("Total parcels:", total.toString());
  console.log('Digitization complete!');

  //await prisma.$disconnect();

  return { parcelId, txHash: receiptHash, docHash, btcTx, btcResultHash };
}

async function storeInDb(record: LandRecord, digitizedById: number, ownerId: number) {
  const dbRecord = await prisma.landParcel.create({
    data: {
      khasraNumber: record.khasraNumber,
      khataNumber: record.khataNumber,
      khewatNumber: record.khewatNumber || null,
      mauza: record.mauza,
      tehsil: record.tehsil,
      district: record.district,
      ownerCnic: record.cnic,
      ownerId,      
      area: parseInt(record.area),
      areaUnit: record.areaUnit || 'Marla',
      landUse: record.landUse || null,
      latitude: record.latitude ? parseFloat(record.latitude) : null,
      longitude: record.longitude ? parseFloat(record.longitude) : null,
      status: 'DRAFT',
      digitizedById: digitizedById
    }
  });

  return dbRecord;
}

async function createAnchoredDocument(
  parcelId: number,
  record: LandRecord,
  receipt: ethers.TransactionReceipt,
  documentHash: string,
  hashPayload: object,
  btcHash: {txid: string; hash: string} | undefined
) {
  return await prisma.anchoredDocument.create({
    data: {
      parcelId,
      fileName: path.basename(record.documentPath),
      filePath: record.documentPath,
      documentType: 'FARD',
      sha256Hash: documentHash,
      hashPayload: hashPayload,
      ethTxHash: receipt.hash,
      btcTxId: btcHash?.txid ?? null,
      ethBlockNumber: BigInt(receipt.blockNumber),
      anchorStatus: 'CONFIRMED',
      chain: btcHash?.txid ? 'BOTH' : 'ETH',
      anchoredAt: new Date(),
    }
  });
}

async function registerOnChain(contract: Contract, record: LandRecord, documentHash: string, nonce: number, address: string){
      const tx = await contract.registerParcel(
        record.khasraNumber,       // string
        address,       // address
        documentHash,              // bytes32
        { nonce: nonce  }
      );

      const receipt = await tx.wait();
      console.log(`✓ Registered on-chain: ${receipt.hash}`);
      return receipt;
}
