import type { NextFunction, Request, Response } from "express";
import { logger } from "../lib/logger.js";

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const requestId = req.requestId || "unknown";

  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  // Log stack trace on server only; never expose internal details to client
  logger.error({
    requestId,
    method: req.method,
    path: req.originalUrl,
    err: err instanceof Error ? { message: err.message, stack: err.stack } : String(err),
  });

  res.status(500).json({ error: "Internal error", requestId });
}
