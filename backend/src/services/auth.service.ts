import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma";
import { AuthPayload } from "../types";

const JWT_SECRET = process.env.JWT_SECRET!;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "8h";
const SALT_ROUNDS = 10;

function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions);
}

export async function login(cnic: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { cnic },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      password: true,
      isActive: true,
      mustChangePassword: true,
    },
  });

  if (!user) throw new Error("Invalid credentials.");

  if (!user.isActive) throw new Error("Account is deactivated. Contact admin.");

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) throw new Error("Invalid credentials.");

  const token = signToken({ userId: user.id, role: user.role });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      ...(user.mustChangePassword && { mustChangePassword: true  })
    },
  };
}

export async function changePassword(
  userId: number,
  currentPassword: string,
  newPassword: string
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { password: true, mustChangePassword: true },
  });

  if (!user) throw new Error("User not found.");

  const passwordMatch = await bcrypt.compare(currentPassword, user.password);
  if (!passwordMatch) throw new Error("Current password is incorrect.");

  if (newPassword.length < 8) {
    throw new Error("New password must be at least 8 characters.");
  }

  const hashed = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await prisma.user.update({
    where: { id: userId },
    data: { password: hashed, mustChangePassword: false },
  });
}
