import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { carFiltersSchema, carSchema } from "@/lib/validation";
import { searchCars } from "@/lib/cars";
import { handle, HttpError, requireAdmin } from "@/lib/session";

export const GET = handle(async (req: Request) => {
  const params = Object.fromEntries(new URL(req.url).searchParams);
  const parsed = carFiltersSchema.safeParse(params);
  if (!parsed.success) throw new HttpError(400, parsed.error.issues[0].message);
  return NextResponse.json(await searchCars(parsed.data));
});

export const POST = handle(async (req: Request) => {
  await requireAdmin();
  const parsed = carSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new HttpError(400, parsed.error.issues[0].message);
  if (await prisma.car.findUnique({ where: { plate: parsed.data.plate } })) throw new HttpError(409, "Plate already exists");
  const car = await prisma.car.create({ data: parsed.data });
  return NextResponse.json(car, { status: 201 });
});
