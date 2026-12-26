import 'dotenv/config'; 
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client';
import { getOrCreateOwner } from '../services/wallet.service'; 

const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

async function main() {
  const users = await prisma.user.findMany({
    where: { wallet: { is: null } },
    select: { id: true, cnic: true },
  });
  console.log(`${users.length} users without a wallet`);
  
  for (const u of users) {
    const { address } = await getOrCreateOwner(u.cnic);
    console.log(`User ${u.id}: ${address}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());