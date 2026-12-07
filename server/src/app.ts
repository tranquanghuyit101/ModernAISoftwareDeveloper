import cors from "cors";
import express from "express";
import { getEnvConfig } from "./config/env.js";
import { errorHandler } from "./middleware/error-handler.js";
import { requestLogger } from "./middleware/request-logger.js";
import { createRateLimiter, securityHeaders } from "./middleware/security.js";
import { authRouter } from "./routes/auth.js";
import { eventsRouter } from "./routes/events.js";
import { healthRouter } from "./routes/health.js";
import { rsvpsRouter } from "./routes/rsvps.js";

export function createApp(options?: { authRateLimitMax?: number }) {
  const env = getEnvConfig(false);
  const allowedOrigins = env.corsOrigin
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  const app = express();
  app.disable("x-powered-by");
  app.use(securityHeaders);

  app.use(
    cors({
      origin: (origin, callback) => {
        const normalizedOrigin = origin?.replace(/\/+$/, "");
        // Allow non-browser clients (curl/Supertest) without Origin header, or configured origins
        if (!normalizedOrigin || allowedOrigins.includes(normalizedOrigin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: false,
    })
  );

  app.use(express.json({ limit: "256kb" }));
  app.use(requestLogger);

  const authLimiter = createRateLimiter({
    windowMs: 60_000,
    max: options?.authRateLimitMax ?? (env.nodeEnv === "test" ? 1000 : 20),
  });

  app.use("/health", healthRouter);
  app.use("/api/auth", authLimiter, authRouter);
  app.use("/api/events", eventsRouter);
  app.use("/api", rsvpsRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: "Route not found" });
  });

  app.use(errorHandler);
  return app;
}

export const app = createApp();
