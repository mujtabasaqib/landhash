# LandHash: A Secure, Transparent Land Record System with Blockchain Technology

A blockchain based implementation of land record system allowing for transparent verification of documents and record anchoring. A government actor can register and manage workflows from the portal and users can verify records, transfer land parcels, and view ownership history.

## Features

- Verification of Land Records.
- Record anchoring using hashes.
- Transfer Land parcels.
- Approval and Registration of Land Parcels.
- Ownership History of Land Parcel.

## Description

LandHash serves as an interface for land record management for government actors and landowners. A landowner can independently verify land records without going through an intermediary, view how ownership history changed over time for a given land parcel, and initiate transfer requests for a land parcel. A government actor can manage registration of land parcels and handle transfer requests. At the time of registration a select fields for a given land parcel are chosen and a hash is constructed from those fields this hash is then anchored on a blockchain allowing for transparent verification along with other checks for record verification, the database serves as a data layer for storing land records and user records and is used alongside the blockchain to prove verification. A public blockchain like Bitcoin or Ethereum serves as the source of truth for proving authenticity of land records. For the purpose of hash anchoring any one of the chains can be used and for the smart contract layer Ethereum is used. Ownership history is constructed from transfer events on-chain. LandHash uses a local Ethereum node to demonstrate how the system can be implemented. 

## Architecture

![Architecture](samples/c4.png)

## Requirements

- Node.js >= 20
- npm
- Geth local node (optional) 

## Installation

```bash
git clone https://github.com/mujtabasaqib/landhash.git
cd landhash
npm install
```

Run in each folder: frontend, backend, and mobile

```bash
npm install
```

## Project Structure

```text
landhash/
├── backend/ 
├── frontend/
├── contracts/
├── mobile/
├── test/
├── package.json
└── README.md
```

## Usage

Setup local hardhat node
```bash
npx hardhat node
```
Deploy contract using ignition
```bash
npx hardhat ignition deploy ignition/modules/LandRegistry.ts --network localhost
```
Run backend server
```bash
cd backend/
npm run dev
```
Run Next.js app 
```bash
cd frontend/
npm run dev
```
Run Mobile app 
```bash
cd mobile/
npx expo start -c
```

## Configuration

Create a `.env` or `.env.local` file in project root, backend, frontend, and mobile folders using variables in .env.example file in each folder.

## Testing

```bash
npm run test
```
Folder specific tests
```bash
npm run test:backend
npm run test:contracts
```

## Sample

View screenshots and sample documents inside samples directory. A digitization tx for a hashed record can be viewed at:
[Hash anchored on chain using BTC](https://mempool.space/testnet4/tx/d6c4cb25d59c851e129fcff11d88e85dd6da3741b2a824cb1b2c3f14cc1c9169), the record for this hash is located under samples.

## License

This project is licensed under the MIT License.
