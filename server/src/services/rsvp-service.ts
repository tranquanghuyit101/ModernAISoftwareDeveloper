import { prisma } from "../lib/prisma.js";
import { AppError } from "../middleware/error-handler.js";

export type RsvpStatus = "GOING" | "INTERESTED";

export interface RsvpRecord {
  id: number;
  status: string;
  note: string;
  userId: number;
  eventId: number;
  createdAt: Date;
  updatedAt: Date;
}

export async function upsertRsvp(
  userId: number,
  eventId: number,
  input: { status: RsvpStatus; note?: string }
): Promise<{ rsvp: RsvpRecord; created: boolean; goingCount: number; interestedCount: number }> {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    const existing = await tx.rsvp.findUnique({
      where: { userId_eventId: { userId, eventId } },
    });

    if (input.status === "GOING" && existing?.status !== "GOING") {
      const currentGoing = await tx.rsvp.count({
        where: { eventId, status: "GOING" },
      });
      if (currentGoing >= event.capacity) {
        throw new AppError(409, "Event is at full capacity");
      }
    }

    const rsvp = existing
      ? await tx.rsvp.update({
          where: { id: existing.id },
          data: {
            status: input.status,
            note: (input.note ?? existing.note).trim(),
          },
        })
      : await tx.rsvp.create({
          data: {
            userId,
            eventId,
            status: input.status,
            note: (input.note ?? "").trim(),
          },
        });

    const [goingCount, interestedCount] = await Promise.all([
      tx.rsvp.count({ where: { eventId, status: "GOING" } }),
      tx.rsvp.count({ where: { eventId, status: "INTERESTED" } }),
    ]);

    return { rsvp, created: !existing, goingCount, interestedCount };
  });
}

export async function cancelRsvp(
  userId: number,
  eventId: number
): Promise<{ goingCount: number; interestedCount: number }> {
  const existing = await prisma.rsvp.findUnique({
    where: { userId_eventId: { userId, eventId } },
  });
  if (!existing) {
    throw new AppError(404, "RSVP not found");
  }

  await prisma.rsvp.delete({ where: { id: existing.id } });

  const [goingCount, interestedCount] = await Promise.all([
    prisma.rsvp.count({ where: { eventId, status: "GOING" } }),
    prisma.rsvp.count({ where: { eventId, status: "INTERESTED" } }),
  ]);

  return { goingCount, interestedCount };
}

export async function listUserRsvps(userId: number) {
  return prisma.rsvp.findMany({
    where: { userId },
    include: {
      event: {
        select: {
          id: true,
          title: true,
          location: true,
          city: true,
          eventDate: true,
          category: true,
          isOutdoor: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}
