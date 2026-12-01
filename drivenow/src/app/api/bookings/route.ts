import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { bookingSchema } from "@/lib/validation";
import { isCarAvailable } from "@/lib/cars";
import { quote, toDate, todayIso } from "@/lib/pricing";
import { handle, HttpError, requireUser } from "@/lib/session";

export const GET = handle(async (req: Request) => {
  const user = await requireUser();
  const all = new URL(req.url).searchParams.get("all") === "1" && user.role === "ADMIN";
  const bookings = await prisma.booking.findMany({
    where: all ? {} : { userId: user.id },
    include: { car: true, pickupLocation: true, returnLocation: true, user: { select: { name: true, email: true } } },
    orderBy: { startDate: "desc" },
  });
  return NextResponse.json(bookings);
});

export const POST = handle(async (req: Request) => {
  const user = await requireUser();
  const parsed = bookingSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new HttpError(400, parsed.error.issues[0].message);
  const b = parsed.data;
  if (b.startDate < todayIso()) throw new HttpError(400, "Pickup date can't be in the past");

  const start = toDate(b.startDate);
  const end = toDate(b.endDate);

  // Serializable transaction so two people can't book the same car for overlapping dates.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const booking = await prisma.$transaction(
        async (tx) => {
          const car = await tx.car.findUnique({ where: { id: b.carId } });
          if (!car || !car.active) throw new HttpError(404, "Car not found");
          if (!(await isCarAvailable(car.id, start, end, tx))) {
            throw new HttpError(409, "This car is already booked for those dates");
          }
          if (b.returnLocationId && !(await tx.location.findUnique({ where: { id: b.returnLocationId } }))) {
            throw new HttpError(400, "Unknown return location");
          }
          const { days, totalPrice } = quote(car.dailyRate, start, end);
          return tx.booking.create({
            data: {
              userId: user.id,
              carId: car.id,
              pickupLocationId: car.locationId,
              returnLocationId: b.returnLocationId ?? car.locationId,
              startDate: start,
              endDate: end,
              days,
              dailyRate: car.dailyRate,
              totalPrice,
              notes: b.notes,
            },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
      return NextResponse.json(booking, { status: 201 });
    } catch (err) {
      const retryable = err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2034";
      if (!retryable) throw err;
    }
  }
  throw new HttpError(409, "This car was just booked by someone else, try again");
});
