import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getEnvConfig } from "../config/env.js";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../middleware/error-handler.js";

export interface PublicUser {
  id: number;
  email: string;
  name: string;
  createdAt: Date;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}

function signToken(user: PublicUser): string {
  const { jwtSecret } = getEnvConfig(false);
  return jwt.sign(
    { userId: user.id, email: user.email, name: user.name },
    jwtSecret,
    { algorithm: "HS256", expiresIn: "7d" }
  );
}

export async function registerUser(input: {
  email: string;
  name: string;
  password: string;
}): Promise<AuthResult> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true },
  });
  if (existing) {
    throw new AppError(409, "Email is already registered");
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      name: input.name.trim(),
      passwordHash,
    },
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
    },
  });

  return { token: signToken(user), user };
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const found = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!found) {
    throw new AppError(401, "Invalid email or password");
  }

  const valid = await bcrypt.compare(input.password, found.passwordHash);
  if (!valid) {
    throw new AppError(401, "Invalid email or password");
  }

  const user: PublicUser = {
    id: found.id,
    email: found.email,
    name: found.name,
    createdAt: found.createdAt,
  };

  return { token: signToken(user), user };
}

export async function getUserById(userId: number): Promise<PublicUser> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw new AppError(404, "User not found");
  }
  return user;
}
