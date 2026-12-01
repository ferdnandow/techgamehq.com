import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { toDate } from "./pricing";
import type { CarFilters } from "./validation";

export const BLOCKING_STATUSES = ["PENDING", "CONFIRMED"] as const;

/** Bookings overlap when existing.start < new.end AND existing.end > new.start. */
export function overlapWhere(start: Date, end: Date): Prisma.BookingWhereInput {
  return { status: { in: [...BLOCKING_STATUSES] }, startDate: { lt: end }, endDate: { gt: start } };
}

export async function searchCars(f: CarFilters) {
  const where: Prisma.CarWhereInput = { active: true };
  if (f.city) where.location = { city: { equals: f.city, mode: "insensitive" } };
  if (f.category) where.category = f.category;
  if (f.transmission) where.transmission = f.transmission;
  if (f.minSeats) where.seats = { gte: f.minSeats };
  if (f.maxPrice) where.dailyRate = { lte: Math.round(f.maxPrice * 100) };
  if (f.start && f.end && f.end > f.start) {
    where.bookings = { none: overlapWhere(toDate(f.start), toDate(f.end)) };
  }
  return prisma.car.findMany({ where, include: { location: true }, orderBy: { dailyRate: "asc" } });
}

export async function isCarAvailable(carId: string, start: Date, end: Date, tx: Prisma.TransactionClient = prisma) {
  const clash = await tx.booking.findFirst({ where: { carId, ...overlapWhere(start, end) }, select: { id: true } });
  return !clash;
}
