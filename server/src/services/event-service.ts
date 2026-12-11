import { prisma } from "../lib/prisma.js";
import { AppError } from "../middleware/error-handler.js";

export interface EventSummary {
  id: number;
  title: string;
  description: string;
  category: string;
  location: string;
  city: string;
  eventDate: string;
  capacity: number;
  isOutdoor: boolean;
  imageUrl: string;
  ownerId: number;
  ownerName: string;
  goingCount: number;
  interestedCount: number;
  myRsvpStatus: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface EventAttendee {
  name: string;
  status: string;
}

export interface EventDetail extends EventSummary {
  attendees: EventAttendee[];
}

export interface EventCreateInput {
  title: string;
  description?: string;
  category?: string;
  location: string;
  city?: string;
  eventDate: string;
  capacity?: number;
  isOutdoor?: boolean;
  imageUrl?: string;
}

export type EventUpdateInput = Partial<EventCreateInput>;

function mapEvent(
  ev: {
    id: number;
    title: string;
    description: string;
    category: string;
    location: string;
    city: string;
    eventDate: string;
    capacity: number;
    isOutdoor: boolean;
    imageUrl: string;
    ownerId: number;
    createdAt: Date;
    updatedAt: Date;
    owner: { name: string };
    rsvps: { status: string; userId: number }[];
  },
  currentUserId?: number
): EventSummary {
  const goingCount = ev.rsvps.filter((r) => r.status === "GOING").length;
  const interestedCount = ev.rsvps.filter((r) => r.status === "INTERESTED").length;
  const myRsvp = currentUserId
    ? ev.rsvps.find((r) => r.userId === currentUserId)?.status ?? null
    : null;

  return {
    id: ev.id,
    title: ev.title,
    description: ev.description,
    category: ev.category,
    location: ev.location,
    city: ev.city,
    eventDate: ev.eventDate,
    capacity: ev.capacity,
    isOutdoor: ev.isOutdoor,
    imageUrl: ev.imageUrl,
    ownerId: ev.ownerId,
    ownerName: ev.owner.name,
    goingCount,
    interestedCount,
    myRsvpStatus: myRsvp,
    createdAt: ev.createdAt,
    updatedAt: ev.updatedAt,
  };
}

export async function listEvents(filters: {
  q?: string;
  category?: string;
  currentUserId?: number;
}): Promise<EventSummary[]> {
  const rows = await prisma.event.findMany({
    include: {
      owner: { select: { name: true } },
      rsvps: { select: { status: true, userId: true } },
    },
    orderBy: { eventDate: "asc" },
  });

  const qLower = filters.q?.trim().toLowerCase();
  const catLower = filters.category?.trim().toLowerCase();

  return rows
    .filter((ev) => {
      if (catLower && catLower !== "all" && ev.category.toLowerCase() !== catLower) {
        return false;
      }
      if (qLower) {
        const hay = `${ev.title} ${ev.location} ${ev.description} ${ev.city}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    })
    .map((ev) => mapEvent(ev, filters.currentUserId));
}

export async function getEventById(
  id: number,
  currentUserId?: number
): Promise<EventDetail> {
  const ev = await prisma.event.findUnique({
    where: { id },
    include: {
      owner: { select: { name: true } },
      rsvps: {
        select: {
          status: true,
          userId: true,
          user: { select: { name: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!ev) {
    throw new AppError(404, "Event not found");
  }

  return {
    ...mapEvent(ev, currentUserId),
    attendees: ev.rsvps.map((r) => ({
      name: r.user.name,
      status: r.status,
    })),
  };
}

export async function createEvent(
  ownerId: number,
  input: EventCreateInput
): Promise<EventSummary> {
  const created = await prisma.event.create({
    data: {
      title: input.title.trim(),
      description: (input.description ?? "").trim(),
      category: (input.category ?? "Workshop").trim(),
      location: input.location.trim(),
      city: (input.city ?? "Ho Chi Minh City").trim() || "Ho Chi Minh City",
      eventDate: input.eventDate.trim(),
      capacity: input.capacity ?? 30,
      isOutdoor: input.isOutdoor ?? false,
      imageUrl: (input.imageUrl ?? "").trim(),
      ownerId,
    },
    include: {
      owner: { select: { name: true } },
      rsvps: { select: { status: true, userId: true } },
    },
  });

  return mapEvent(created, ownerId);
}

export async function updateEvent(
  id: number,
  userId: number,
  input: EventUpdateInput
): Promise<EventSummary> {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, "Event not found");
  }
  if (existing.ownerId !== userId) {
    throw new AppError(403, "Forbidden: you do not own this event");
  }

  const updated = await prisma.event.update({
    where: { id },
    data: {
      ...(input.title !== undefined ? { title: input.title.trim() } : {}),
      ...(input.description !== undefined ? { description: input.description.trim() } : {}),
      ...(input.category !== undefined ? { category: input.category.trim() } : {}),
      ...(input.location !== undefined ? { location: input.location.trim() } : {}),
      ...(input.city !== undefined ? { city: input.city.trim() || "Ho Chi Minh City" } : {}),
      ...(input.eventDate !== undefined ? { eventDate: input.eventDate.trim() } : {}),
      ...(input.capacity !== undefined ? { capacity: input.capacity } : {}),
      ...(input.isOutdoor !== undefined ? { isOutdoor: input.isOutdoor } : {}),
      ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl.trim() } : {}),
    },
    include: {
      owner: { select: { name: true } },
      rsvps: { select: { status: true, userId: true } },
    },
  });

  return mapEvent(updated, userId);
}

export async function deleteEvent(id: number, userId: number): Promise<void> {
  const existing = await prisma.event.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, "Event not found");
  }
  if (existing.ownerId !== userId) {
    throw new AppError(403, "Forbidden: you do not own this event");
  }

  await prisma.event.delete({ where: { id } });
}
