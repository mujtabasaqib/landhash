import 'dotenv/config';
import { ethers } from 'ethers';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });
const provider = new ethers.JsonRpcProvider('http://localhost:8545');

async function main() {
  const wallets = await prisma.wallet.findMany({ select: { address: true } });
  const balance = ethers.toQuantity(ethers.parseEther('10'));

  for (const { address } of wallets) {
    await provider.send('hardhat_setBalance', [address, balance]);
  }
  console.log(`Funded ${wallets.length} wallets`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    provider.destroy();
  });