import { Router } from "express";
import { z } from "zod";
import { parsePositiveIntId } from "../lib/validation.js";
import { requireAuth } from "../middleware/auth.js";
import { cancelRsvp, listUserRsvps, upsertRsvp } from "../services/rsvp-service.js";

export const rsvpsRouter = Router();

const rsvpSchema = z.object({
  status: z.enum(["GOING", "INTERESTED"], {
    message: "Status must be GOING or INTERESTED",
  }),
  note: z.string().max(200).optional(),
});

rsvpsRouter.get("/rsvps/me", requireAuth, async (req, res, next) => {
  try {
    const items = await listUserRsvps(req.user!.id);
    res.status(200).json({ items });
  } catch (err) {
    next(err);
  }
});

rsvpsRouter.post("/events/:id/rsvp", requireAuth, async (req, res, next) => {
  try {
    const eventId = parsePositiveIntId(req.params.id);
    if (!eventId) {
      res.status(400).json({ error: "Invalid event id" });
      return;
    }
    const parsed = rsvpSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid RSVP input" });
      return;
    }
    const result = await upsertRsvp(req.user!.id, eventId, parsed.data);
    res.status(result.created ? 201 : 200).json(result);
  } catch (err) {
    next(err);
  }
});

rsvpsRouter.delete("/events/:id/rsvp", requireAuth, async (req, res, next) => {
  try {
    const eventId = parsePositiveIntId(req.params.id);
    if (!eventId) {
      res.status(400).json({ error: "Invalid event id" });
      return;
    }
    const counts = await cancelRsvp(req.user!.id, eventId);
    res.status(200).json(counts);
  } catch (err) {
    next(err);
  }
});
