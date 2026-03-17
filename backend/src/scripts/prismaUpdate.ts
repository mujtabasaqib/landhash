import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client';

const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

async function updateRec() {
  const parcel = await prisma.landParcel.findUnique({
    where: { khasraNumber: "999/111" }
  });

  if (!parcel) {
    console.log("Parcel not found in db");
    return;
  }

  const anchoredDoc = await prisma.anchoredDocument.findFirst({
    where: { parcelId: parcel.id, documentType: 'FARD' }
  });

  if (!anchoredDoc) {
    console.log("Anchored Doc not found in db");
    return;
  }

  const updatedRecord = await prisma.anchoredDocument.update({
    where: { id: anchoredDoc.id },
    data: {
     // btcTxId: '519710623ef37e8b5204480fb41637d7ebd7c9e77e609b9124cfb9fe26c9ed3c',
     chain: 'BOTH'
    }
  });

  console.log(updatedRecord);
  await prisma.$disconnect();
}

updateRec().catch(console.error);
