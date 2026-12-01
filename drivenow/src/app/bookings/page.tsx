import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { formatDate, formatMoney } from "@/lib/pricing";
import StatusBadge from "@/components/StatusBadge";
import BookingActions from "@/components/BookingActions";

export const dynamic = "force-dynamic";
export const metadata = { title: "My bookings" };

export default async function BookingsPage({ searchParams }: { searchParams: { booked?: string } }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/bookings");

  const bookings = await prisma.booking.findMany({
    where: { userId: user.id },
    include: { car: true, pickupLocation: true, returnLocation: true },
    orderBy: { startDate: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My bookings</h1>
      {searchParams.booked && (
        <div className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-900">
          Booking received! We&apos;ll confirm it shortly. You pay at pickup.
        </div>
      )}
      {bookings.length === 0 ? (
        <div className="card p-10 text-center text-slate-500">
          No bookings yet. <Link href="/cars" className="font-medium text-brand">Find a car →</Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {bookings.map((b) => (
            <li key={b.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              {b.car.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={b.car.imageUrl} alt="" className="h-24 w-full rounded-lg object-cover sm:w-40" />
              )}
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold">{b.car.make} {b.car.model}</h2>
                  <StatusBadge status={b.status} />
                </div>
                <p className="text-sm text-slate-600">
                  {formatDate(b.startDate)} → {formatDate(b.endDate)} · {b.days} day{b.days > 1 ? "s" : ""}
                </p>
                <p className="text-sm text-slate-600">
                  {b.pickupLocation.city} ({b.pickupLocation.name})
                  {b.returnLocationId !== b.pickupLocationId && ` → ${b.returnLocation.city} (${b.returnLocation.name})`}
                </p>
              </div>
              <div className="flex flex-col items-start gap-2 sm:items-end">
                <p className="text-lg font-bold">{formatMoney(b.totalPrice)}</p>
                {b.startDate > new Date() && <BookingActions id={b.id} status={b.status} />}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
