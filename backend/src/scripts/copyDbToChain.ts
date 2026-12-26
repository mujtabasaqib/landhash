import 'dotenv/config'
import { ethers, Contract } from 'ethers';
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client';
const LandRegistryArtifact = require('../../../artifacts/contracts/LandRegistry.sol/LandRegistry.json');

const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

async function copyDbRecords() {
  const records = await prisma.landParcel.findMany({
    include: { owner: { include: { wallet: true } } },
  });
  console.log(`Found ${records.length} records to process`);

  // Connect to blockchain
  const provider = new ethers.JsonRpcProvider('http://localhost:8545'); // Hardhat node
  
 // const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8546'); // geth node 2
  const wallet = new ethers.Wallet('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80', provider);

  //const wallet = new ethers.Wallet(process.env.PRIVATE_KEYY, provider);
  
  const contractAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
  //const contractAddress = '0xdB7d6AB1f17c6b31909aE466702703dAEf9269Cf'; //geth 

  const contractABI = LandRegistryArtifact.abi;
  const contract = new ethers.Contract(contractAddress, contractABI, wallet);
  
  let nonce = await provider.getTransactionCount(wallet.address,"pending");
  let docsProcessed = 0;

  // Process each record
  for (const record of records) {
    try {
      console.log(`Processing ${record.khasraNumber}...`);

       const anchoredDoc = await prisma.anchoredDocument.findFirst({
        where: { parcelId: record.id, documentType: 'FARD' }
     });

      if(!anchoredDoc){
          console.log("Anchored doc missing.");
          continue;
      }

      const address = record.owner?.wallet?.address;
      
      if (!address) continue;
      
      // Register on blockchain
      await registerOnChain(contract, record.khasraNumber, anchoredDoc.sha256Hash, nonce, address);
      nonce++;

       console.log(`✓ Completed ${record.khasraNumber}\n`);
       docsProcessed++;
       console.log("Records copied: ");
       console.log(docsProcessed);
    } catch (error) {
      console.error(`✗ Failed ${record.khasraNumber}:`, error);
    }
  }
  console.log('Copied all db records to chain');
  await prisma.$disconnect();
}

async function registerOnChain(contract: Contract, khasraNumber: string, documentHash: string, nonce: number, address: string){
  const tx = await contract.registerParcel(
        khasraNumber,       
        address,     
        documentHash,            
        { nonce: nonce  }
      );

      const receipt = await tx.wait();
      console.log(`✓ Registered on-chain: ${receipt.hash}`);
      return receipt;
}

copyDbRecords().catch(console.error);

