import { Router } from "express";
import { z } from "zod";
import { parsePositiveIntId } from "../lib/validation.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import {
  createEvent,
  deleteEvent,
  getEventById,
  listEvents,
  updateEvent,
} from "../services/event-service.js";
import { getEventWeatherAdvisory } from "../services/weather-service.js";

export const eventsRouter = Router();

const imageUrlSchema = z
  .string()
  .trim()
  .max(500, "Image URL must be at most 500 characters")
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Image URL must be a valid http(s) URL" }
  );

const createEventSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(100, "Title must be at most 100 characters"),
  description: z.string().max(1000).optional(),
  category: z.enum(["Workshop", "Sports", "Social", "Academic", "Other"]).optional(),
  location: z.string().trim().min(1, "Location is required").max(120),
  city: z.string().trim().max(80).optional(),
  eventDate: z.string().trim().min(1, "Event date is required"),
  capacity: z.coerce.number().int().min(1, "Capacity must be at least 1").max(1000).optional(),
  isOutdoor: z.boolean().optional(),
  imageUrl: imageUrlSchema.optional(),
});

const updateEventSchema = createEventSchema.partial();

eventsRouter.get("/", optionalAuth, async (req, res, next) => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q : undefined;
    const category = typeof req.query.category === "string" ? req.query.category : undefined;
    const items = await listEvents({
      q,
      category,
      currentUserId: req.user?.id,
    });
    res.status(200).json({ items });
  } catch (err) {
    next(err);
  }
});

eventsRouter.get("/:id", optionalAuth, async (req, res, next) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Invalid event id" });
      return;
    }
    const event = await getEventById(id, req.user?.id);
    res.status(200).json(event);
  } catch (err) {
    next(err);
  }
});

eventsRouter.post("/", requireAuth, async (req, res, next) => {
  try {
    const parsed = createEventSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid input" });
      return;
    }
    const created = await createEvent(req.user!.id, parsed.data);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

eventsRouter.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Invalid event id" });
      return;
    }
    const parsed = updateEventSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid input" });
      return;
    }
    const updated = await updateEvent(id, req.user!.id, parsed.data);
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
});

eventsRouter.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Invalid event id" });
      return;
    }
    await deleteEvent(id, req.user!.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

eventsRouter.get("/:id/weather", async (req, res, next) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      res.status(400).json({ error: "Invalid event id" });
      return;
    }
    const advisory = await getEventWeatherAdvisory(id);
    res.status(200).json(advisory);
  } catch (err) {
    next(err);
  }
});
