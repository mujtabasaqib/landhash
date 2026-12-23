import { defineConfig } from "hardhat/config";
import hardhatToolboxMochaEthers from "@nomicfoundation/hardhat-toolbox-mocha-ethers";

import dotenv from "dotenv";

dotenv.config();

export default defineConfig({
  plugins: [hardhatToolboxMochaEthers],
  solidity: {
    version: "0.8.28",
  },
  networks: {
      private: {
          type: "http",
          url: "http://127.0.0.1:8545",
          chainId: 1337,
          accounts: [process.env.PRIVATE_KEY],
      },
      private2: {
          type: "http",
          url: "http://127.0.0.1:8546",
          chainId: 1337,
          accounts: [process.env.PRIVATE_KEYY],
      },
  },
  paths: {
      tests: { mocha: "./test/contracts" },
  },
});
