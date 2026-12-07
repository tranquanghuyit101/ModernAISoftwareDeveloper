import pino from "pino";
import { getEnvConfig } from "../config/env.js";

const { logLevel } = getEnvConfig(false);

export const logger = pino({
  level: logLevel,
  redact: {
    paths: ["req.headers.authorization", "password", "passwordHash", "token"],
    censor: "[REDACTED]",
  },
});
