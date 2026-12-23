import { expect } from "chai";
import { describe, it } from "mocha";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.connect();

const KHASRA = "123/45";
const DOC_HASH = ethers.id("sale-deed.pdf");

describe("LandRegistry", function () {
  async function deploy() {
    const [deployer, alice, bob] = await ethers.getSigners();
    const registry = await ethers.deployContract("LandRegistry");
    return { registry, deployer, alice, bob };
  }

  async function deployWithParcel() {
    const data = await deploy();
    await data.registry.registerParcel(KHASRA, data.alice.address, DOC_HASH);
    return data;
  }

  describe("deployment", function () {
    it("sets the name and symbol", async function () {
      const { registry } = await networkHelpers.loadFixture(deploy);
      expect(await registry.name()).to.equal("PakistanLandParcel");
      expect(await registry.symbol()).to.equal("PLP");
    });

    it("starts with zero parcels", async function () {
      const { registry } = await networkHelpers.loadFixture(deploy);
      expect(await registry.totalParcels()).to.equal(0n);
    });
  });

  describe("registerParcel", function () {
    it("stores the parcel details", async function () {
      const { registry, alice } = await networkHelpers.loadFixture(deployWithParcel);
      const parcel = await registry.getParcel(1);

      expect(parcel.parcelId).to.equal(1n);
      expect(parcel.khasraNumber).to.equal(KHASRA);
      expect(parcel.currentOwner).to.equal(alice.address);
      expect(parcel.initialDocHash).to.equal(DOC_HASH);
      expect(parcel.registrationDate).to.equal(
        BigInt(await networkHelpers.time.latest())
      );
    });

    it("mints the land parcel to the owner", async function () {
      const { registry, alice } = await networkHelpers.loadFixture(deployWithParcel);
      expect(await registry.ownerOf(1)).to.equal(alice.address);
      expect(await registry.balanceOf(alice.address)).to.equal(1n);
    });

    it("emits ParcelRegistered", async function () {
      const { registry, alice } = await networkHelpers.loadFixture(deploy);
      await expect(registry.registerParcel(KHASRA, alice.address, DOC_HASH))
        .to.emit(registry, "ParcelRegistered")
        .withArgs(1n, KHASRA, alice.address);
    });

    it("gives each parcel a new ID", async function () {
      const { registry, bob } = await networkHelpers.loadFixture(deployWithParcel);
      await registry.registerParcel("999/1", bob.address, DOC_HASH);

      expect(await registry.totalParcels()).to.equal(2n);
      expect(await registry.khasraToParcelId("999/1")).to.equal(2n);
    });

    it("rejects a duplicate khasra number", async function () {
      const { registry, bob } = await networkHelpers.loadFixture(deployWithParcel);
      await expect(
        registry.registerParcel(KHASRA, bob.address, DOC_HASH)
      ).to.be.revertedWith("Already registered");
    });

    it("rejects the zero address as owner", async function () {
      const { registry } = await networkHelpers.loadFixture(deploy);
      await expect(
        registry.registerParcel(KHASRA, ethers.ZeroAddress, DOC_HASH)
      ).to.be.revertedWithCustomError(registry, "ERC721InvalidReceiver");
    });
  });

  describe("getters", function () {
    it("finds a parcel by khasra number", async function () {
      const { registry } = await networkHelpers.loadFixture(deployWithParcel);
      const parcel = await registry.getParcelByKhasra(KHASRA);
      expect(parcel.parcelId).to.equal(1n);
    });

    it("reverts for an unknown khasra number", async function () {
      const { registry } = await networkHelpers.loadFixture(deploy);
      await expect(registry.getParcelByKhasra("0/0")).to.be.revertedWith(
        "Parcel not found"
      );
    });

    it("returns an empty parcel for an unknown ID", async function () {
      const { registry } = await networkHelpers.loadFixture(deploy);
      const parcel = await registry.getParcel(99);
      expect(parcel.parcelId).to.equal(0n);
      expect(parcel.currentOwner).to.equal(ethers.ZeroAddress);
    });
  });
});