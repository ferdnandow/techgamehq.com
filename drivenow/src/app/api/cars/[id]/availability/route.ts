import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dateRangeSchema } from "@/lib/validation";
import { isCarAvailable } from "@/lib/cars";
import { quote, toDate } from "@/lib/pricing";
import { handle, HttpError } from "@/lib/session";

export const GET = handle(async (req: Request, { params }: { params: { id: string } }) => {
  const sp = new URL(req.url).searchParams;
  const parsed = dateRangeSchema.safeParse({ start: sp.get("start"), end: sp.get("end") });
  if (!parsed.success) throw new HttpError(400, parsed.error.issues[0].message);

  const car = await prisma.car.findUnique({ where: { id: params.id } });
  if (!car || !car.active) throw new HttpError(404, "Car not found");

  const start = toDate(parsed.data.start);
  const end = toDate(parsed.data.end);
  return NextResponse.json({ available: await isCarAvailable(car.id, start, end), ...quote(car.dailyRate, start, end) });
});
