import 'dotenv/config'
import { ethers } from 'ethers';
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client';
const LandRegistryArtifact = require('../../../artifacts/contracts/LandRegistry.sol/LandRegistry.json');

const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

const maskCnic = (cnic: string) => `*********${cnic.slice(-4)}`;

export async function getParcelHistory(khasraNumber: string) {
  const provider = new ethers.JsonRpcProvider('http://localhost:8545');
  const contract = new ethers.Contract('0x5FbDB2315678afecb367f032d93F642f64180aa3', LandRegistryArtifact.abi, provider); 

  const tokenId = await contract.khasraToParcelId(khasraNumber);
  if (tokenId === 0n) return null;

  const [registered, transfers, chainOwner] = await Promise.all([
    contract.queryFilter(contract.filters.ParcelRegistered(tokenId), 0),
    contract.queryFilter(contract.filters.ParcelTransferred(tokenId), 0),
    contract.ownerOf(tokenId),
  ]);

  const events = await Promise.all(
    ([...registered, ...transfers] as ethers.EventLog[]).map(async (e) => ({
      type: e.eventName === 'ParcelRegistered' ? 'REGISTERED' : 'TRANSFERRED',
      from: (e.args.from ?? null) as string | null,
      to: (e.args.to ?? e.args.owner) as string,
      txHash: e.transactionHash,
      timestamp: new Date((await e.getBlock()).timestamp * 1000),
    })),
  );

  const addresses = events.flatMap((e) => (e.from ? [e.from, e.to] : [e.to]));
  const wallets = await prisma.wallet.findMany({
    where: { address: { in: addresses } },
    select: { address: true, user: { select: { name: true, cnic: true } } },
  });
  const users = new Map(wallets.map((w) => [w.address, w.user]));

  const party = (address: string) => {
    const user = users.get(address);
    return {
      address,
      name: user?.name ?? null,
      cnic: user ? maskCnic(user.cnic) : null,
    };
  };

  const history = events.map((e) => ({
    ...e,
    from: e.from ? party(e.from) : null,
    to: party(e.to),
  }));

  return {
    khasraNumber,
    currentOwner: party(chainOwner),
    ownerConsistent: events.at(-1)?.to === chainOwner,
    history,
  };
}