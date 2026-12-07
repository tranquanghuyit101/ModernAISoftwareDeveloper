import { getEnvConfig } from "./config/env.js";
import { logger } from "./lib/logger.js";
import { prisma } from "./lib/prisma.js";
import { createApp } from "./app.js";

const env = getEnvConfig(true);
const app = createApp();

const server = app.listen(env.port, () => {
  logger.info({ port: env.port, env: env.nodeEnv }, "UniEvent server listening");
});

async function shutdown() {
  logger.info("Shutting down UniEvent server");
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
