import 'dotenv/config'
import * as bcrypt from "bcryptjs";
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient, Role } from '@prisma/client';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Guard — only one admin allowed
  const existingAdmin = await prisma.user.findFirst({ where: { role: Role.ADMIN } });
  if (existingAdmin) {
    console.error(`X Admin already exists (CNIC: ${existingAdmin.cnic})`);
    process.exit(1);
  }

  // Pull from env or hardcode here directly
  const name     = process.env.ADMIN_NAME     ?? "Super Admin";
  const cnic     = process.env.ADMIN_CNIC     ?? "1234567890123";
  const email    = process.env.ADMIN_EMAIL    ?? null;
  const phone    = process.env.ADMIN_PHONE    ?? "03131313987";
  const password = process.env.ADMIN_PASSWORD ?? "changeme123";

  if (!/^\d{13}$/.test(cnic)) throw new Error("CNIC must be exactly 13 digits.");
  if (password.length < 8)    throw new Error("Password must be at least 8 characters.");

  const existing = await prisma.user.findUnique({ where: { cnic } });
  if (existing) throw new Error("A user with this CNIC already exists.");

  const admin = await prisma.user.create({
    data: {
      name,
      cnic,
      email,
      phone,
      password: await bcrypt.hash(password, 12),
      role: Role.ADMIN,
      isActive: true,
      mustChangePassword: false,
    },
  });

  console.log("✅  Admin created successfully.");
  console.log(`   Name : ${admin.name}`);
  console.log(`   CNIC : ${admin.cnic}`);
  console.log(`   ID   : ${admin.id}`);
}

main()
  .catch((err) => { console.error("X ", err.message); process.exit(1); })
  .finally(() => prisma.$disconnect());
