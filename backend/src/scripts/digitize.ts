import 'dotenv/config'
import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';
import { ethers, Contract } from 'ethers';
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client';
import { HashService } from '../services/hashService';
const LandRegistryArtifact = require('../../../artifacts/contracts/LandRegistry.sol/LandRegistry.json');

const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

interface LandRecord {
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
}

async function digitizeLandRecords() {
  const records: LandRecord[] = [];
  
  // 1. Read CSV
  const csvPath = path.join(__dirname, '../../data/land-records.csv');

  await new Promise((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row: LandRecord) => records.push(row))
      .on('end', resolve)
      .on('error', reject);
  });
  
  console.log(`Found ${records.length} records to process`);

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

  // 3. Process each record
  for (const record of records) {
    try {
      console.log(`Processing ${record.khasraNumber}...`);

      const rec = await prisma.landParcel.findUnique({
          where: {khasraNumber: record.khasraNumber},
      })

      if(rec){
          console.log("Document already processed.");
          continue;
      }
      
      // Hash document
      let documentHash: string;
      //let documentHash1: string;
    // console.log("CSV Record: ");
   //  console.log(Buffer.from(JSON.stringify(record)));
  //   console.log("JSON: ");
  //   console.log(JSON.stringify(record));
  //   console.log("Record: ");
    // console.log(record);

    // const partialRecord = {cnic: record.cnic, khasraNumber: record.khasraNumber};
   //  console.log("Partial record: ")
   //  console.log(partialRecord);

     //fields to include in hash

     const hashPayload = {
      cnic: record.cnic,
      khasraNumber: record.khasraNumber,
      khataNumber: record.khataNumber,
      khewatNumber: record.khewatNumber,
      mauza: record.mauza,
      tehsil: record.tehsil,
      district: record.district,
      area: record.area,
      areaUnit: record.areaUnit,
      landUse: record.landUse,
     };

  //     documentHash = HashService.hashDocument(Buffer.from(JSON.stringify(record)));
   //  documentHash1 = HashService.hashDocument(Buffer.from(JSON.stringify(partialRecord)));
    
     documentHash = HashService.hashDocument(Buffer.from(JSON.stringify(hashPayload)));
     console.log(`Hash: ${documentHash}`);
  //   console.log(`Hash 2: ${documentHash1}`);
    
     // 4. Store in PostgreSQL first
      const dbRecord = await storeInDb(record, documentHash);

//      const recs = await prisma.landParcel.findMany(); // get all rows
//      console.log(recs);
     
      // 5. Register on blockchain
      const receipt = await registerOnChain(contract, record, documentHash, nonce);
      nonce++;

      // 6. Store anchored doc in db
      await createAnchoredDocument(dbRecord.id, record, receipt, documentHash,hashPayload);

      const recss = await prisma.anchoredDocument.findMany();
      console.log("anchored docs: ");
      console.log(recss);
     
      /*
        // Get parcelId from event
      const event = receipt.logs.find((log: any) => log.fragment?.name === 'ParcelRegistered');
      const parcelId = event?.args?.parcelId;

      // 6. Update database with parcelId
      await prisma.landParcel.update({
        where: { id: dbRecord.id },
        data: {
          parcelId: Number(parcelId),
        }
      });*/

       console.log(`✓ Completed ${record.khasraNumber}\n`);
    } catch (error) {
      console.error(`✗ Failed ${record.khasraNumber}:`, error);
    }
  }

 const total = await contract.totalParcels();
 console.log("Total parcels:", total.toString());

// const parcel = await contract.getParcel(2);
// console.log("Parcel 2:", parcel);

  
  console.log('Digitization complete!');
  await prisma.$disconnect();
}

async function storeInDb(record: LandRecord, documentHash: string) {
  const dbRecord = await prisma.landParcel.create({
    data: {
      khasraNumber: record.khasraNumber,
      khataNumber: record.khataNumber,
      khewatNumber: record.khewatNumber || null,
      mauza: record.mauza,
      tehsil: record.tehsil,
      district: record.district,
      ownerCnic: record.cnic,         
      area: parseInt(record.area),
      areaUnit: record.areaUnit || 'Marla',
      landUse: record.landUse || null,
      latitude: record.latitude ? parseFloat(record.latitude) : null,
      longitude: record.longitude ? parseFloat(record.longitude) : null,
      status: 'DRAFT',
    }
  });

  return dbRecord;
}

async function createAnchoredDocument(
  parcelId: number,
  record: LandRecord,
  receipt: ethers.TransactionReceipt,
  documentHash: string,
  hashPayload: object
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
      ethBlockNumber: BigInt(receipt.blockNumber),
      anchorStatus: 'CONFIRMED',
      chain: 'ETH',
      anchoredAt: new Date(),
    }
  });
}

async function registerOnChain(contract: Contract, record: LandRecord, documentHash: string, nonce: number){
      const tx = await contract.registerParcel(
        record.khasraNumber,       // string
        "0x70997970c51812dc3a010c7d01b50e0d17dc79c8",       // address
        documentHash,              // bytes32
        { nonce: nonce  }
      );

      const receipt = await tx.wait();
      console.log(`✓ Registered on-chain: ${receipt.hash}`);
      return receipt;
}

// Run
digitizeLandRecords().catch(console.error);
