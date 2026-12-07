import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

describe("Security Controls (Lab 07)", () => {
  it("sets defensive HTTP security headers and omits X-Powered-By", async () => {
    const testApp = createApp();
    const res = await request(testApp).get("/health");

    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBe("DENY");
  });

  it("rejects unsigned alg=none JWT tokens with 401", async () => {
    const testApp = createApp();
    const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
    const payload = Buffer.from(JSON.stringify({ userId: 1, email: "a@b.c", name: "X" })).toString("base64url");
    const fakeToken = `${header}.${payload}.`;

    const res = await request(testApp)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${fakeToken}`);

    expect(res.status).toBe(401);
  });

  it("rate-limits excessive requests to /api/auth/*", async () => {
    const limitedApp = createApp({ authRateLimitMax: 2 });

    await request(limitedApp).post("/api/auth/login").send({ email: "a@b.c", password: "1" });
    await request(limitedApp).post("/api/auth/login").send({ email: "a@b.c", password: "1" });
    const third = await request(limitedApp)
      .post("/api/auth/login")
      .send({ email: "a@b.c", password: "1" });

    expect(third.status).toBe(429);
    expect(third.body.error).toMatch(/too many requests/i);
  });
});
