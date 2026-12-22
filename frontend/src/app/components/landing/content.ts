export const site = {
  name: "Land Records Portal",
  tagline: "Blockchain-verified land record system",
};

export const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "How it works", href: "#how-it-works" },
];

export const hero = {
  title: "Land Registry and Record Management System",
  text: "Register land, request transfers and verify records. A hash of each record is stored on a public blockchain so that later changes can be detected.",
};

export const about = {
  title: "About the portal",
  text: "Land record portal serves as a blockchain based implementation for land record management process. Government Actors register land parcels and handle transfer requests. As a landowner you can login to the portal to manage the land parcels you own. Every land parcel has it's record stored in form of a hash on a blockchain in addition to data storage to ensure that records are tamper resistant. The state of each record can be audited. Anyone can verify the integrity of a land record by scanning the QR code or by entering details of the land parcel on portal to verify whether the records are authentic. The Land Record Portal serves as a gateway for Government Actors and Landowners to facilitate the management of land records.",
};

export const howItWorks = {
  title: "How it works",
  steps: [
    { title: "Submit", text: "A Government Actor registers a land parcel." },
    { title: "Verify", text: "Verify the record through QR code or by entering details of land parcel." },
    { title: "Record hash", text: "Every land parcel has the record stored in form of a hash on blockchain for record integrity." },
  ],
};

export const footer = "© 2026 Land Records Portal. All rights reserved.";