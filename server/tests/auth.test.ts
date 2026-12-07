import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { resetTestDatabase } from "./helpers.js";

beforeEach(async () => {
  await resetTestDatabase();
});

describe("Auth API", () => {
  it("registers a new user and never exposes passwordHash", async () => {
    const res = await request(app).post("/api/auth/register").send({
      email: "anh@university.edu",
      name: "Minh Anh",
      password: "Password123!",
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({
      id: expect.any(Number),
      email: "anh@university.edu",
      name: "Minh Anh",
    });
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it("rejects duplicate email registration with 409", async () => {
    await request(app).post("/api/auth/register").send({
      email: "dup@university.edu",
      name: "User One",
      password: "Password123!",
    });

    const res = await request(app).post("/api/auth/register").send({
      email: "dup@university.edu",
      name: "User Two",
      password: "Password123!",
    });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });

  it("logs in with valid password and rejects wrong password", async () => {
    await request(app).post("/api/auth/register").send({
      email: "huy@university.edu",
      name: "Quoc Huy",
      password: "Password123!",
    });

    const bad = await request(app).post("/api/auth/login").send({
      email: "huy@university.edu",
      password: "wrong-password",
    });
    expect(bad.status).toBe(401);

    const good = await request(app).post("/api/auth/login").send({
      email: "huy@university.edu",
      password: "Password123!",
    });
    expect(good.status).toBe(200);
    expect(good.body.token).toEqual(expect.any(String));
  });

  it("rejects unauthenticated access to /api/auth/me", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/authentication/i);
  });
});
