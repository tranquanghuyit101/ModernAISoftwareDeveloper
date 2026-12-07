import { prisma } from "../src/lib/prisma.js";

export async function resetTestDatabase(): Promise<void> {
  await prisma.rsvp.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}
