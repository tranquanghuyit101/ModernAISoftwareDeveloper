import { config as loadDotenv } from "dotenv";
import crypto from "node:crypto";
import path from "node:path";

loadDotenv({ path: path.resolve(process.cwd(), "../.env") });
loadDotenv();

let ephemeralDevSecret: string | null = null;
function getDevSecret(): string {
  if (!ephemeralDevSecret) {
    ephemeralDevSecret = crypto.randomBytes(32).toString("hex");
  }
  return ephemeralDevSecret;
}

export interface EnvConfig {
  port: number;
  nodeEnv: string;
  jwtSecret: string;
  corsOrigin: string;
  databaseUrl: string;
  logLevel: string;
}

export function getEnvConfig(strict = false): EnvConfig {
  const nodeEnv = process.env.NODE_ENV || "development";
  const databaseUrl =
    process.env.DATABASE_URL ||
    (nodeEnv === "test" ? "file:./test.db" : "file:./dev.db");
  if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = databaseUrl;
  }

  const jwtSecret =
    process.env.JWT_SECRET ||
    (nodeEnv === "production" ? "" : getDevSecret());
  const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";

  if (strict || nodeEnv === "production") {
    const missing: string[] = [];
    if (!process.env.DATABASE_URL) missing.push("DATABASE_URL");
    if (!jwtSecret || jwtSecret.length < 16) missing.push("JWT_SECRET (min 16 chars)");
    if (!process.env.CORS_ORIGIN && nodeEnv === "production") missing.push("CORS_ORIGIN");
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
    }
  }

  return {
    port: Number(process.env.PORT || 3000),
    nodeEnv,
    jwtSecret,
    corsOrigin,
    databaseUrl,
    logLevel: process.env.LOG_LEVEL || (nodeEnv === "test" ? "silent" : "info"),
  };
}
