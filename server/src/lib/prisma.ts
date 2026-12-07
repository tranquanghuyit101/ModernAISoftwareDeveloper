import { PrismaClient } from "@prisma/client";
import { getEnvConfig } from "../config/env.js";

// Ensure DATABASE_URL has a safe local default before PrismaClient initializes
getEnvConfig(false);

export const prisma = new PrismaClient();
