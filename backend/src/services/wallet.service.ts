import 'dotenv/config';
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';
import { ethers } from 'ethers';
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient, Role } from '@prisma/client';

const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

const masterKey = Buffer.from(process.env.WALLET_MASTER_KEY ?? '', 'hex'); 
const provider = new ethers.JsonRpcProvider('http://localhost:8545');

function encrypt(text: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', masterKey, iv);
  const data = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return {
    encryptedPrivateKey: data.toString('hex'),
    iv: iv.toString('hex'),
    authTag: cipher.getAuthTag().toString('hex'),
  };
}

export function decrypt(w: { encryptedPrivateKey: string; iv: string; authTag: string }) {
  const decipher = createDecipheriv('aes-256-gcm', masterKey, Buffer.from(w.iv, 'hex'), { authTagLength: 16 });
  decipher.setAuthTag(Buffer.from(w.authTag, 'hex'));
  return Buffer.concat([
    decipher.update(Buffer.from(w.encryptedPrivateKey, 'hex')),
    decipher.final(),
  ]).toString('utf8');
}

export async function generateWallet() {
  const { address, privateKey } = ethers.Wallet.createRandom();
  const encrypted = encrypt(privateKey);

  await provider.send('hardhat_setBalance', [address, ethers.toQuantity(ethers.parseEther('10'))]);
  
  return { address, ...encrypted }; 
}

export async function getOrCreateOwner(cnic: string) {
  const user = await prisma.user.findUnique({ where: { cnic }, include: { wallet: true } });
  if (user?.wallet) return { id: user.id, address: user.wallet.address };

  const wallet = await generateWallet();
  const data = { walletAddress: wallet.address, wallet: { create: wallet } };

  const saved = user
    ? await prisma.user.update({ where: { id: user.id }, data })
    : await prisma.user.create({
        data: {
          ...data,
          cnic,
          name: 'dummy',
          phone: 'dummy',
          password: 'dummy',
          role: Role.LANDOWNER,
          isRegistered: false,
        },
      });

  return { id: saved.id, address: wallet.address };
}