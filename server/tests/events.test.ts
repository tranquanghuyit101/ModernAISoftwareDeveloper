import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { resetTestDatabase } from "./helpers.js";

async function createUserAndToken(email: string, name: string) {
  const res = await request(app).post("/api/auth/register").send({
    email,
    name,
    password: "Password123!",
  });
  return { token: res.body.token as string, userId: res.body.user.id as number };
}

beforeEach(async () => {
  await resetTestDatabase();
});

describe("Events & Health API", () => {
  it("returns ok on GET /health", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", db: "ok" });
  });

  it("returns 401 when creating event without authentication", async () => {
    const res = await request(app).post("/api/events").send({
      title: "Unauth Event",
      location: "Room A101",
      eventDate: "2026-12-20",
    });
    expect(res.status).toBe(401);
  });

  it("returns 400 when title is empty", async () => {
    const { token } = await createUserAndToken("owner@uni.edu", "Owner");
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "   ", location: "Room B2", eventDate: "2026-12-20" });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/title/i);
  });

  it("creates an event and returns it with an id", async () => {
    const { token } = await createUserAndToken("club@uni.edu", "Club Lead");
    const res = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "AI Study Jam",
        location: "Lab 301",
        category: "Workshop",
        eventDate: "2026-12-22",
        capacity: 25,
      });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      title: "AI Study Jam",
      capacity: 25,
      goingCount: 0,
    });
  });

  it("blocks another user from updating or deleting someone else's event (403)", async () => {
    const owner = await createUserAndToken("user1@uni.edu", "User One");
    const intruder = await createUserAndToken("user2@uni.edu", "User Two");

    const created = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({
        title: "Protected Event",
        location: "Hall C",
        eventDate: "2026-12-25",
      });

    const editRes = await request(app)
      .put(`/api/events/${created.body.id}`)
      .set("Authorization", `Bearer ${intruder.token}`)
      .send({ title: "Hijacked" });
    expect(editRes.status).toBe(403);

    const delRes = await request(app)
      .delete(`/api/events/${created.body.id}`)
      .set("Authorization", `Bearer ${intruder.token}`);
    expect(delRes.status).toBe(403);
  });

  it("filters events case-insensitively by query and category", async () => {
    const { token } = await createUserAndToken("filter@uni.edu", "Organizer");
    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "AI Coding Workshop",
        location: "Room 101",
        category: "Workshop",
        eventDate: "2026-12-21",
      });
    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Football Friendly",
        location: "Campus Field",
        category: "Sports",
        eventDate: "2026-12-22",
      });

    const res = await request(app).get("/api/events?q=ai&category=Workshop");
    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].title).toBe("AI Coding Workshop");
  });

  it("saves valid https imageUrl and rejects unsafe javascript URLs with 400", async () => {
    const { token } = await createUserAndToken("img@uni.edu", "Image Host");

    const bad = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Bad Image Event",
        location: "Room 1",
        eventDate: "2026-12-22",
        imageUrl: "javascript:alert(1)",
      });
    expect(bad.status).toBe(400);
    expect(bad.body.error).toMatch(/http/i);

    const good = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Photo Workshop",
        location: "Studio A",
        eventDate: "2026-12-23",
        imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87",
      });
    expect(good.status).toBe(201);
    expect(good.body.imageUrl).toBe(
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87"
    );
  });

  it("returns event detail with attendees list and no private emails", async () => {
    const owner = await createUserAndToken("host@uni.edu", "Club Host");
    const student = await createUserAndToken("stu-detail@uni.edu", "Lan Student");

    const created = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({
        title: "Detail Demo",
        description: "Full agenda inside",
        location: "Auditorium",
        eventDate: "2026-12-29",
      });

    await request(app)
      .post(`/api/events/${created.body.id}/rsvp`)
      .set("Authorization", `Bearer ${student.token}`)
      .send({ status: "GOING" });

    const detail = await request(app).get(`/api/events/${created.body.id}`);
    expect(detail.status).toBe(200);
    expect(detail.body.description).toBe("Full agenda inside");
    expect(detail.body.attendees).toEqual([{ name: "Lan Student", status: "GOING" }]);
    expect(detail.body.attendees[0].email).toBeUndefined();
  });
});
