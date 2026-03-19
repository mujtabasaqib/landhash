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

async function findRows(){
  const parcels = await prisma.landParcel.findMany({});
  console.log("Parcels: ");
  console.log(parcels);
  await prisma.$disconnect();
}

findRows().catch(console.error);
