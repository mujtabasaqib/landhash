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

async function compareRecords(){
  const records: LandRecord[] = [];
  
  // 1. Read CSV
  const csvPath = path.join(__dirname, '../../data/user-records2.csv');
  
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
  // const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8546'); //geth node 2
      const wallet = new ethers.Wallet('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80', provider);

//   const wallet = new ethers.Wallet(process.env.PRIVATE_KEYY, provider); //geth
  
 const contractAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
 
 // const contractAddress = '0xdB7d6AB1f17c6b31909aE466702703dAEf9269Cf'; //geth
  const contractABI = LandRegistryArtifact.abi;
  const contract = new ethers.Contract(contractAddress, contractABI, wallet);

  for(const record of records){
    try {
      console.log(`Processing ${record.khasraNumber}...`);
      
      //Hash of user document
      let documentHash: string;
      //documentHash = HashService.hashDocument(Buffer.from(JSON.stringify(record)));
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

      documentHash = HashService.hashDocument(Buffer.from(JSON.stringify(hashPayload)));

      // 2. Get record from DB (fast)
      const parcel = await prisma.landParcel.findUnique({
        where: { khasraNumber: record.khasraNumber }
      });

       if (!parcel) {
          console.log("Parcel not found in db");
          continue;
      }

      //find corresponding anchored doc for parcel and compare with db hash
      const anchoredDoc = await prisma.anchoredDocument.findFirst({
        where: { parcelId: parcel.id, documentType: 'FARD' }
      });

      if (!anchoredDoc) {
          console.log("Anchored Doc not found in db");
          continue;
      }

      if (documentHash !== anchoredDoc.sha256Hash) {
        console.log("Hashes dont match on db");
      } else {
        console.log("Hashes match on db");
      }

      //Compare with on chainhash
      const onChainParcel = await contract.getParcelByKhasra(record.khasraNumber);

      if(!onChainParcel){
          console.log("Parcel not found on chain");
          continue;
      }

      console.log("on chain: ");
      console.log(onChainParcel);

      if(documentHash !== onChainParcel.initialDocHash){
          console.log("x Not Verified, hashes dont match on chain");
          continue;
      } else {
          console.log("Verified on chain document hashes match");
      }


    } catch(error){
      console.error(`✗ Failed ${record.khasraNumber}:`, error);
    }
  }


   const total = await contract.totalParcels();
    console.log("Total parcels:", total.toString());

   //  const parcel = await contract.getParcel(0);
   //   console.log("Parcel 1:", parcel);

//     console.log("db records: ");
//     const recs = await prisma.landParcel.findMany(); // get all rows
//     console.log(recs);
  
 
  await prisma.$disconnect();
}

// Run
compareRecords().catch(console.error);
