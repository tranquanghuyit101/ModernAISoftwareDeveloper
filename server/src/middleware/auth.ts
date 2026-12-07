import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { getEnvConfig } from "../config/env.js";

interface JwtPayload {
  userId: number;
  email: string;
  name: string;
}

function parseBearerToken(headerValue?: string): string | null {
  if (!headerValue) return null;
  const [scheme, token] = headerValue.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  return token;
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = parseBearerToken(req.header("authorization"));
  if (!token) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  try {
    const { jwtSecret } = getEnvConfig(false);
    const decoded = jwt.verify(token, jwtSecret, {
      algorithms: ["HS256"],
    }) as JwtPayload;
    req.user = {
      id: decoded.userId,
      email: decoded.email,
      name: decoded.name,
    };
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = parseBearerToken(req.header("authorization"));
  if (token) {
    try {
      const { jwtSecret } = getEnvConfig(false);
      const decoded = jwt.verify(token, jwtSecret, {
        algorithms: ["HS256"],
      }) as JwtPayload;
      req.user = {
        id: decoded.userId,
        email: decoded.email,
        name: decoded.name,
      };
    } catch {
      // Ignore invalid optional auth header for public read routes
    }
  }
  next();
}
