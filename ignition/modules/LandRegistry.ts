import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("LandRegistryModule", (m) => {
  const landRegistry = m.contract("LandRegistry");

  m.call(landRegistry, "registerParcel", [
    "123/789",
    m.getAccount(0),
    "0x000000000000000000000000000000000000000000000000000000000000abcd",
  ]);

  return { landRegistry };
});

