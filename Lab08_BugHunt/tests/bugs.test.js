import request from "supertest";
import { describe, it, expect, beforeEach } from "vitest";
import { app } from "../src/app.js";
import { reset } from "../src/store.js";

beforeEach(() => reset());

describe("tasks API – basic", () => {
  it("lists tasks", async () => {
    const res = await request(app).get("/api/tasks");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
  });

  it("requires a title", async () => {
    const res = await request(app).post("/api/tasks").set("x-user-id", "1").send({ title: " " });
    expect(res.status).toBe(400);
  });

  it("creates a task", async () => {
    const res = await request(app).post("/api/tasks").set("x-user-id", "1").send({ title: "New" });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe("New");
  });
});

describe("tasks API – 5 regression tests for seeded bugs", () => {
  it("Bug 1: page=1 returns the first task ('Write PRD draft')", async () => {
    const res = await request(app).get("/api/tasks?page=1&limit=3");
    expect(res.status).toBe(200);
    expect(res.body.items[0].title).toBe("Write PRD draft");
  });

  it("Bug 2: search q=write is case-insensitive and finds both matching tasks", async () => {
    const res = await request(app).get("/api/tasks?q=write&limit=10");
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
  });

  it("Bug 3: ?done=false returns unfinished tasks instead of treating 'false' as truthy", async () => {
    await request(app).patch("/api/tasks/1").set("x-user-id", "1").send({ done: true });
    const res = await request(app).get("/api/tasks?done=false&limit=10");
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(6);
    expect(res.body.items.every((t) => t.done === false)).toBe(true);
  });

  it("Bug 4: prevents user 2 from deleting user 1's task (403)", async () => {
    const res = await request(app).delete("/api/tasks/1").set("x-user-id", "2");
    expect(res.status).toBe(403);
  });

  it("Bug 5: tags from one created task do not leak into subsequent tasks", async () => {
    await request(app)
      .post("/api/tasks")
      .set("x-user-id", "1")
      .send({ title: "Urgent task", tags: ["urgent"] });

    const second = await request(app)
      .post("/api/tasks")
      .set("x-user-id", "2")
      .send({ title: "Normal task" });

    expect(second.status).toBe(201);
    expect(second.body.tags).toEqual([]);
  });
});
