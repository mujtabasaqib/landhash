import 'dotenv/config'
import { ethers, Contract } from 'ethers';
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client';
import { HashService } from '../services/hashService';
import { LandRecord } from './digitize.service';
const LandRegistryArtifact = require('../../../artifacts/contracts/LandRegistry.sol/LandRegistry.json');

const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

//cant compute hash payload without input
export async function verifyParcel(khasraNumber: string, input?: LandRecord){

   // 2. Connect to blockchain
   const provider = new ethers.JsonRpcProvider('http://localhost:8545'); // Hardhat node
  // const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8546'); //geth node 2
      const wallet = new ethers.Wallet('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80', provider);

//   const wallet = new ethers.Wallet(process.env.PRIVATE_KEYY, provider); //geth
  
 const contractAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
 
 // const contractAddress = '0xdB7d6AB1f17c6b31909aE466702703dAEf9269Cf'; //geth
  const contractABI = LandRegistryArtifact.abi;
  const contract = new ethers.Contract(contractAddress, contractABI, wallet);

  let match: boolean;
  let computedHash: string;
  let storedHash: string;
  let anchoredAt: Date | null;
  let txHash: string | null;
  let btcTx: string | null;

    try {      
      //Hash of user document
      let documentHash: string;
      
      // 2. Get record from DB (fast)
      const parcel = await prisma.landParcel.findUnique({
        where: { khasraNumber: khasraNumber }
      });

       if (!parcel) {
          console.log("Parcel not found in db");
          return;
      }

      const hashPayload = {
        cnic: input?.cnic || parcel.ownerCnic,
        khasraNumber: input?.khasraNumber || parcel.khasraNumber,
        khataNumber: input?.khataNumber || parcel.khataNumber,
        khewatNumber: input?.khewatNumber || parcel.khewatNumber,
        mauza: input?.mauza || parcel.mauza,
        tehsil: input?.tehsil || parcel.tehsil,
        district: input?.district || parcel.district,
        area: input?.area || parcel.area,
        areaUnit: input?.areaUnit || parcel.areaUnit,
        landUse: input?.landUse || parcel.landUse,
      };      

      documentHash = HashService.hashDocument(Buffer.from(JSON.stringify(hashPayload)));

      //find corresponding anchored doc for parcel and compare with db hash
      const anchoredDoc = await prisma.anchoredDocument.findFirst({
        where: { parcelId: parcel.id, documentType: 'FARD' }
      });

      if (!anchoredDoc) {
          console.log("Anchored Doc not found in db");
          return;
      }

      if (documentHash !== anchoredDoc.sha256Hash) {
        console.log("Hashes dont match on db");
      } else {
        console.log("Hashes match on db");
      }

      //Compare with on chainhash
      const onChainParcel = await contract.getParcelByKhasra(khasraNumber);

      if(!onChainParcel){
          console.log("Parcel not found on chain");
          input;
      }

      console.log("on chain: ");
      console.log(onChainParcel);

      if(documentHash !== onChainParcel.initialDocHash){
          console.log("x Not Verified, hashes dont match on chain");
          input;
          match = false;
      } else {
          console.log("Verified on chain document hashes match");
          match = true;
      }

      computedHash = documentHash;
      storedHash = anchoredDoc.sha256Hash;
      anchoredAt = anchoredDoc.anchoredAt;
      txHash = anchoredDoc.ethTxHash;
      btcTx = anchoredDoc.btcTxId;

    } catch(error){
      console.error(`✗ Failed ${khasraNumber}:`, error);
      match = false;
      computedHash = "0x0000";
      storedHash = "0x0000";
      anchoredAt = null;
      txHash = null;
      btcTx = null;
    }

//   const total = await contract.totalParcels();
//    console.log("Total parcels:", total.toString());

   //await prisma.$disconnect();

    return {
    match,
    computedHash,
    storedHash,
    anchoredAt,
    txHash,
    btcTx
  };

}

export async function verifyHash(hash: string){
    let match: boolean;
    match = true;
  
   const anchoredDoc = await prisma.anchoredDocument.findFirst({
     where: {sha256Hash: hash}
    });

  if(!anchoredDoc){
     console.log("Anchored Doc not found in db");
     return;
  }

  const parcel = await prisma.landParcel.findUnique({
        where: { id: anchoredDoc.parcelId }
      });

  if(!parcel){
     console.log("Parcel not found in db");
     return;
  }

  //recomputing hash
   const hashPayload = {
        cnic: parcel.ownerCnic,
        khasraNumber: parcel.khasraNumber,
        khataNumber: parcel.khataNumber,
        khewatNumber: parcel.khewatNumber,
        mauza: parcel.mauza,
        tehsil: parcel.tehsil,
        district: parcel.district,
        area: parcel.area,
        areaUnit: parcel.areaUnit,
        landUse: parcel.landUse,
      };      

   const computedHash = HashService.hashDocument(Buffer.from(JSON.stringify(hashPayload)));

   if (computedHash !== hash) {
        console.log("Hashes dont match on db");
        match = false;
      } else {
        console.log("Hashes match on db");
        match = true;
      }

      /*
      //Compare with on chainhash
      const onChainParcel = await contract.getParcelByKhasra(khasraNumber);

      if(!onChainParcel){
          console.log("Parcel not found on chain");
          input;
      }

      console.log("on chain: ");
      console.log(onChainParcel);

      if(hash !== onChainParcel.initialDocHash){
          console.log("x Not Verified, hashes dont match on chain");
          input;
          match = false;
      } else {
          console.log("Verified on chain document hashes match");
          match = true;
      }*/

    return {
      match,
     ownerCnic: parcel.ownerCnic, 
     khasraNumber: parcel.khasraNumber, 
     khataNumber: parcel.khataNumber,
      khewatNumber: parcel.khewatNumber,
      mauza: parcel.mauza,
      tehsil: parcel.tehsil,
        district: parcel.district,
        area: parcel.area,
        areaUnit: parcel.areaUnit,
        landUse: parcel.landUse,
    }

}
