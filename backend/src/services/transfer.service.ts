import 'dotenv/config'
import { ethers } from 'ethers';
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient, TransferStatus, Prisma } from '@prisma/client';
const LandRegistryArtifact = require('../../../artifacts/contracts/LandRegistry.sol/LandRegistry.json');
import { getOrCreateOwner } from '../services/wallet.service';

const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

export interface LandTransfer {
  buyerName: string;
  buyerCnic: string;
  khasraNumber: string;
  transferPrice: string | null;
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function transferParcel(input: LandTransfer, sellerId: number) {
  const parcel = await prisma.landParcel.findUnique({
    where: { khasraNumber: input.khasraNumber },
  });
  if (!parcel) throw new HttpError(404, 'Parcel not found');
  if (parcel.ownerId !== sellerId) {
    throw new HttpError(403, 'You do not own this parcel');
  }

  const buyer = await prisma.user.findUnique({ where: { cnic: input.buyerCnic } });
  if (!buyer || buyer.name.trim().toLowerCase() !== input.buyerName.toLowerCase()) {
    throw new HttpError(400, 'Buyer name and CNIC do not match a registered user');
  }
  if (buyer.id === sellerId) {
    throw new HttpError(400, 'You cannot transfer a parcel to yourself');
  }

  try {
    return await prisma.transferRequest.create({
      data: {
        parcelId: parcel.id,
        sellerId,
        buyerId: buyer.id,
        transferPrice: input.transferPrice,
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw new HttpError(409, 'This parcel already has a pending transfer');
    }
    throw err;
  }
}

export async function approveTransferRequest(
  requestId: number, approverId: number, status: TransferStatus, rejectionReason?: string
) {
  const claim = await prisma.transferRequest.updateMany({
    where: { id: requestId, status: 'INITIATED' },
    data: status === 'REJECTED'
      ? { status: 'REJECTED', approvedById: approverId, rejectionReason }
      : { status: 'PENDING_APPROVAL', approvedById: approverId },
  });
  if (claim.count === 0) throw new Error('Request not found or already handled');
  if (status === 'REJECTED') return;

  let txHash: string | undefined;
  try {
    const { parcel, seller, buyer } = await prisma.transferRequest.findUniqueOrThrow({
      where: { id: requestId },
      include: { parcel: true, seller: true, buyer: true },
    });
    if (parcel.ownerId !== seller.id) throw new Error('Seller no longer owns this parcel');

    const from = await getOrCreateOwner(seller.cnic);
    const to = await getOrCreateOwner(buyer.cnic);

    const provider = new ethers.JsonRpcProvider('http://localhost:8545');
    const signer = new ethers.Wallet(process.env.PLATFORM_PRIVATE_KEY!, provider);
    const contract = new ethers.Contract('0x5FbDB2315678afecb367f032d93F642f64180aa3', LandRegistryArtifact.abi, signer);

    const tokenId = await contract.khasraToParcelId(parcel.khasraNumber);
    if (tokenId === 0n) throw new Error('Parcel is not registered on-chain');

    const tx = await contract.custodialTransfer(tokenId, from.address, to.address);
    txHash = tx.hash;
    await prisma.transferRequest.update({ where: { id: requestId }, data: { ethTxHash: txHash } });
    await tx.wait();

    await prisma.$transaction([
      prisma.landParcel.update({
        where: { id: parcel.id },
        data: { ownerId: buyer.id, ownerCnic: buyer.cnic },
      }),
      prisma.transferRequest.update({
        where: { id: requestId },
        data: { status: 'COMPLETED', completedAt: new Date() },
      }),
    ]);
    return { txHash };
  } catch (error) {
    if (!txHash) {
      await prisma.transferRequest.update({ where: { id: requestId }, data: { status: 'INITIATED' } });
    }
    throw error;
  }
}