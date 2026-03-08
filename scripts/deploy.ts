import * as dotenv from "dotenv";
import { ethers } from "ethers";
//const contractArtifact = require('../artifacts/contracts/LandRegistry.sol/LandRegistry.json');
import * as fs from "fs";

dotenv.config();

async function main(): Promise<void> {
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8546");
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEYY!, provider);

  const contractArtifact = JSON.parse(fs.readFileSync("artifacts/contracts/LandRegistry.sol/LandRegistry.json", "utf8"));


  const factory = new ethers.ContractFactory(
    contractArtifact.abi,
    contractArtifact.bytecode,
    wallet
  );

  const contract = await factory.deploy();
  await contract.waitForDeployment();
  console.log("Deployed to:", contract.target);
}

main();
