export default {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: [
    "**/test/backend/**/*.test.ts",
    "**/test/frontend/**/*.test.ts",
    "**/test/contracts/**/*.test.ts",
    "**/test/integration/**/*.test.ts",
  ],
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },
  transform: {
    "^.+\\.tsx?$": ["ts-jest", { tsconfig: "tsconfig.test.json" }],
  },
  setupFiles: ["<rootDir>/jest.setup.ts"],
  testPathIgnorePatterns: ["/node_modules/", "/test/contracts/"],
};