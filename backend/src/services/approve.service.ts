import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { ParcelStatus, PrismaClient } from '@prisma/client';

const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

export async function approveParcel(
  parcelId: number,
  approverId: number,
  status: ParcelStatus
) {
  await prisma.landParcel.update({
    where: { id: parcelId, status: ParcelStatus.DRAFT },
    data: {
      status,
      ...(status === ParcelStatus.APPROVED && {
        approvedBy: { connect: { id: approverId } },
        approvedAt: new Date(),
      }),
    },
  });
}
