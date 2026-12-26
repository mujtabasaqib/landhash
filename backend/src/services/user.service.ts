import bcrypt from "bcrypt";
import { Role } from "@prisma/client";
import prisma from "../lib/prisma";
import { sendGovtActorWelcomeEmail } from "./email.service";
import { getOrCreateOwner } from './wallet.service'; 

const GOVT_ROLES: Role[] = [Role.PATWARI, Role.TEHSILDAR];
const SALT_ROUNDS = 10;

function generateTemporaryPassword(): string {
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#$!";
  return Array.from({ length: 12 }, () =>
    chars.charAt(Math.floor(Math.random() * chars.length))
  ).join("");
}

export interface CreateGovtActorInput {
  cnic: string;
  name: string;
  phone: string;
  email: string;
  address?: string;
  role: Role;
}

export interface RegisterLandownerInput {
  cnic: string;
  name: string;
  phone: string;
  email?: string;
  password: string;
  address?: string;
}

export async function createGovtActor(input: CreateGovtActorInput) {
  if (!GOVT_ROLES.includes(input.role)) {
    throw new Error("Invalid role. Must be PATWARI or TEHSILDAR.");
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ cnic: input.cnic }, { email: input.email }] },
  });

  if (existing) {
    const conflict = existing.cnic === input.cnic ? "CNIC" : "email";
    throw new Error(`A user with this ${conflict} already exists.`);
  }

  const temporaryPassword = generateTemporaryPassword();
  const hashedPassword = await bcrypt.hash(temporaryPassword, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      cnic: input.cnic,
      name: input.name,
      phone: input.phone,
      email: input.email,
      address: input.address,
      role: input.role,
      password: hashedPassword,
      mustChangePassword: true,
    },
    select: {
      id: true,
      cnic: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      mustChangePassword: true,
      createdAt: true,
    },
  });

  try {
  await sendGovtActorWelcomeEmail(
    input.email,
    input.name,
    input.role,
    temporaryPassword
  );
} catch (emailErr) {
  console.error("Failed to send welcome email:", emailErr);
}

  return user;
}

export async function registerLandowner(input: RegisterLandownerInput) {
  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        { cnic: input.cnic, isRegistered: true },
        ...(input.email ? [{ email: input.email }] : []),
      ],
    },
  });

  if (existing) {
    const conflict = existing.cnic === input.cnic ? 'CNIC' : 'email';
    throw new Error(`A user with this ${conflict} already exists.`);
  }

  const hashed = await bcrypt.hash(input.password, SALT_ROUNDS);

  const { id } = await getOrCreateOwner(input.cnic);

  const user = await prisma.user.update({
    where: { id, isRegistered: false },
    data: {
      name: input.name,
      phone: input.phone,
      email: input.email,
      address: input.address,
      password: hashed,
      role: Role.LANDOWNER, 
      mustChangePassword: false,
      isRegistered: true,
    },
    select: {
      id: true, cnic: true, name: true,
      email: true, phone: true, role: true, createdAt: true,
    },
  });

  //landparcels linked 
  await prisma.landParcel.updateMany({
    where: { ownerCnic: user.cnic, ownerId: null },
    data: { ownerId: user.id },
  });

  return user;
}

export async function listGovtActors() {
  return prisma.user.findMany({
    where: { role: { in: GOVT_ROLES } },
    select: {
      id: true,
      cnic: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function toggleGovtActorStatus(userId: number, adminId: number) {
  const user = await prisma.user.findFirst({
    where: { id: userId, role: { in: GOVT_ROLES } },
  });

  if (!user) throw new Error("Govt actor not found.");

  return prisma.user.update({
    where: { id: userId },
    data: { isActive: !user.isActive },
    select: { id: true, name: true, isActive: true },
  });
}

export async function listParcelsForOwner(userId: number){
  const myParcels = await prisma.landParcel.findMany({
  where: { ownerId: userId }
});
 return myParcels
}

export async function listParcelsForGovtActor(userId: number){
  const myParcels = await prisma.landParcel.findMany({
  where: { digitizedById: userId },
  include: {
      anchoredDocs: {
        where: { documentType: 'FARD' },
        take: 1 
      }
    }
});
 return myParcels.map(parcel => ({
    ...parcel,
    anchoredDocs: parcel.anchoredDocs.map(doc => ({
      ...doc,
      ethBlockNumber: doc.ethBlockNumber?.toString() ?? null,
      btcBlockHeight: doc.btcBlockHeight?.toString() ?? null,
    }))
  }));
}

export async function listParcelsForGovtActorApproval(){
  const myParcels = await prisma.landParcel.findMany({
  where: { status: "DRAFT" },
  include: {
      anchoredDocs: {
        where: { documentType: 'FARD' },
        take: 1 
      }
    }
});
 return myParcels.map(parcel => ({
    ...parcel,
    anchoredDocs: parcel.anchoredDocs.map(doc => ({
      ...doc,
      ethBlockNumber: doc.ethBlockNumber?.toString() ?? null,
      btcBlockHeight: doc.btcBlockHeight?.toString() ?? null,
    }))
  }));
}

export async function listParcelsForTransferApproval() {
 const party = { select: { name: true, cnic: true, phone: true } };

  return prisma.transferRequest.findMany({
    where: { status: "INITIATED" },
    include: {
      seller: party,
      buyer: party,
      parcel: {
        select: {
          khasraNumber: true,
          mauza: true,
          tehsil: true,
          district: true,
          area: true,
          areaUnit: true,
        },
      },
    },
    orderBy: { createdAt: "asc" }, 
  });
}

const parcelSummary = {
  select: { khasraNumber: true, mauza: true, tehsil: true, district: true, area: true, areaUnit: true },
};

export async function listMyTransferRequests(userId: number) {
  return prisma.transferRequest.findMany({
    where: { sellerId: userId },
    select: {
      id: true,
      status: true,
      transferPrice: true,
      rejectionReason: true,
      ethTxHash: true,
      createdAt: true,
      completedAt: true,
      buyer: { select: { name: true, cnic: true } },
      parcel: parcelSummary,
    },
    orderBy: { createdAt: "desc" },
  });
}