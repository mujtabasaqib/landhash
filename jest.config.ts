export default {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["**/test/backend/**/*.test.ts", "**/test/frontend/**/*.test.ts", "**/test/contracts/**/*.test.ts", "**/test/integration/**/*.test.ts"],
};
