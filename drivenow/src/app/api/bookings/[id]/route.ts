import { NextResponse } from "next/server";
import { z } from "zod";
import type { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { handle, HttpError, requireUser } from "@/lib/session";

const bodySchema = z.object({ status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]) });

// Which status changes are allowed, and by whom.
const ADMIN_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export const PATCH = handle(async (req: Request, { params }: { params: { id: string } }) => {
  const user = await requireUser();
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new HttpError(400, "Invalid status");
  const next = parsed.data.status;

  const booking = await prisma.booking.findUnique({ where: { id: params.id } });
  if (!booking) throw new HttpError(404, "Booking not found");

  if (user.role === "ADMIN") {
    if (!ADMIN_TRANSITIONS[booking.status].includes(next)) {
      throw new HttpError(400, `Can't go from ${booking.status} to ${next}`);
    }
  } else {
    if (booking.userId !== user.id) throw new HttpError(404, "Booking not found");
    if (next !== "CANCELLED" || !["PENDING", "CONFIRMED"].includes(booking.status)) {
      throw new HttpError(400, "You can only cancel upcoming bookings");
    }
    if (booking.startDate <= new Date()) throw new HttpError(400, "This rental has already started");
  }

  const updated = await prisma.booking.update({ where: { id: booking.id }, data: { status: next } });
  return NextResponse.json(updated);
});
