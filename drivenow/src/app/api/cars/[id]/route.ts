import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { carSchema } from "@/lib/validation";
import { handle, HttpError, requireAdmin } from "@/lib/session";

type Ctx = { params: { id: string } };

export const GET = handle(async (_req: Request, { params }: Ctx) => {
  const car = await prisma.car.findUnique({ where: { id: params.id }, include: { location: true } });
  if (!car) throw new HttpError(404, "Car not found");
  return NextResponse.json(car);
});

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  await requireAdmin();
  const parsed = carSchema.partial().safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new HttpError(400, parsed.error.issues[0].message);
  if (parsed.data.plate) {
    const other = await prisma.car.findUnique({ where: { plate: parsed.data.plate } });
    if (other && other.id !== params.id) throw new HttpError(409, "Plate already exists");
  }
  const car = await prisma.car.update({ where: { id: params.id }, data: parsed.data }).catch(() => null);
  if (!car) throw new HttpError(404, "Car not found");
  return NextResponse.json(car);
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  await requireAdmin();
  const bookings = await prisma.booking.count({ where: { carId: params.id } });
  // Cars with booking history are deactivated, not deleted, so old bookings keep their car.
  if (bookings > 0) {
    await prisma.car.update({ where: { id: params.id }, data: { active: false } });
    return NextResponse.json({ deactivated: true });
  }
  await prisma.car.delete({ where: { id: params.id } }).catch(() => {
    throw new HttpError(404, "Car not found");
  });
  return NextResponse.json({ deleted: true });
});
