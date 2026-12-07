import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { resetTestDatabase } from "./helpers.js";

async function register(email: string, name: string) {
  const res = await request(app).post("/api/auth/register").send({
    email,
    name,
    password: "Password123!",
  });
  return res.body.token as string;
}

beforeEach(async () => {
  await resetTestDatabase();
});

describe("RSVP & Capacity API (US-03)", () => {
  it("creates a GOING RSVP and increments goingCount", async () => {
    const ownerToken = await register("org@uni.edu", "Organizer");
    const studentToken = await register("stu@uni.edu", "Student");

    const ev = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        title: "Design Sprint",
        location: "Room 202",
        eventDate: "2026-12-24",
        capacity: 5,
      });

    const rsvpRes = await request(app)
      .post(`/api/events/${ev.body.id}/rsvp`)
      .set("Authorization", `Bearer ${studentToken}`)
      .send({ status: "GOING" });

    expect(rsvpRes.status).toBe(201);
    expect(rsvpRes.body.goingCount).toBe(1);
  });

  it("returns 409 when event is at full capacity", async () => {
    const ownerToken = await register("cap-org@uni.edu", "Organizer");
    const stu1 = await register("s1@uni.edu", "S1");
    const stu2 = await register("s2@uni.edu", "S2");

    const ev = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        title: "Tiny Mentorship",
        location: "Room 10",
        eventDate: "2026-12-26",
        capacity: 1,
      });

    const first = await request(app)
      .post(`/api/events/${ev.body.id}/rsvp`)
      .set("Authorization", `Bearer ${stu1}`)
      .send({ status: "GOING" });
    expect(first.status).toBe(201);

    const second = await request(app)
      .post(`/api/events/${ev.body.id}/rsvp`)
      .set("Authorization", `Bearer ${stu2}`)
      .send({ status: "GOING" });
    expect(second.status).toBe(409);
    expect(second.body.error).toMatch(/full capacity/i);
  });

  it("updates RSVP status and validates invalid status with 400", async () => {
    const ownerToken = await register("upd-org@uni.edu", "Org");
    const stuToken = await register("upd-stu@uni.edu", "Stu");

    const ev = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        title: "Book Club",
        location: "Library",
        eventDate: "2026-12-27",
        capacity: 10,
      });

    await request(app)
      .post(`/api/events/${ev.body.id}/rsvp`)
      .set("Authorization", `Bearer ${stuToken}`)
      .send({ status: "GOING" });

    const invalid = await request(app)
      .post(`/api/events/${ev.body.id}/rsvp`)
      .set("Authorization", `Bearer ${stuToken}`)
      .send({ status: "MAYBE" });
    expect(invalid.status).toBe(400);

    const switched = await request(app)
      .post(`/api/events/${ev.body.id}/rsvp`)
      .set("Authorization", `Bearer ${stuToken}`)
      .send({ status: "INTERESTED" });
    expect(switched.status).toBe(200);
    expect(switched.body).toMatchObject({ goingCount: 0, interestedCount: 1 });
  });

  it("cancels an existing RSVP and decrements goingCount", async () => {
    const ownerToken = await register("del-org@uni.edu", "Org");
    const stuToken = await register("del-stu@uni.edu", "Stu");

    const ev = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        title: "Hack Night",
        location: "Lab 1",
        eventDate: "2026-12-28",
        capacity: 10,
      });

    await request(app)
      .post(`/api/events/${ev.body.id}/rsvp`)
      .set("Authorization", `Bearer ${stuToken}`)
      .send({ status: "GOING" });

    const del = await request(app)
      .delete(`/api/events/${ev.body.id}/rsvp`)
      .set("Authorization", `Bearer ${stuToken}`);
    expect(del.status).toBe(200);
    expect(del.body.goingCount).toBe(0);
  });
});
