import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { logger } from "../lib/logger.js";

declare module "express-serve-static-core" {
  interface Request {
    requestId?: string;
    user?: {
      id: number;
      email: string;
      name: string;
    };
  }
}

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const requestId = req.header("x-request-id") || crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader("x-request-id", requestId);

  const startedAt = performance.now();
  res.on("finish", () => {
    const durationMs = Math.round((performance.now() - startedAt) * 100) / 100;
    logger.info({
      requestId,
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs,
    });
  });

  next();
}
