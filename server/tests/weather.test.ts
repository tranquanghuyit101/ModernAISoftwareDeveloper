import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { resetTestDatabase } from "./helpers.js";

const originalFetch = globalThis.fetch;

beforeEach(async () => {
  await resetTestDatabase();
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("Weather Advisory API (US-04)", () => {
  it("returns indoor advisory without calling external weather API", async () => {
    const auth = await request(app).post("/api/auth/register").send({
      email: "indoor@uni.edu",
      name: "Indoor Host",
      password: "Password123!",
    });

    const ev = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${auth.body.token}`)
      .send({
        title: "Indoor Seminar",
        location: "Room 303",
        eventDate: "2026-12-22",
        isOutdoor: false,
      });

    const res = await request(app).get(`/api/events/${ev.body.id}/weather`);
    expect(res.status).toBe(200);
    expect(res.body.isOutdoor).toBe(false);
    expect(res.body.advisory).toMatch(/indoor/i);
  });

  it("handles external weather API outage gracefully", async () => {
    const auth = await request(app).post("/api/auth/register").send({
      email: "outdoor@uni.edu",
      name: "Outdoor Host",
      password: "Password123!",
    });

    const ev = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${auth.body.token}`)
      .send({
        title: "Outdoor Picnic",
        location: "Central Lawn",
        city: "Da Nang",
        eventDate: "2026-12-22",
        isOutdoor: true,
      });

    globalThis.fetch = vi.fn().mockRejectedValue(new Error("Network down")) as unknown as typeof fetch;

    const res = await request(app).get(`/api/events/${ev.body.id}/weather`);
    expect(res.status).toBe(200);
    expect(res.body.available).toBe(false);
    expect(res.body.advisory).toMatch(/unavailable/i);
  });
});
