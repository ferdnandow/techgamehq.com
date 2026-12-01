import Link from "next/link";
import type { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatDate, formatMoney } from "@/lib/pricing";
import StatusBadge from "@/components/StatusBadge";
import BookingActions from "@/components/BookingActions";

export const metadata = { title: "Admin" };
const STATUSES: BookingStatus[] = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

export default async function AdminPage({ searchParams }: { searchParams: { status?: string } }) {
  const status = STATUSES.find((s) => s === searchParams.status);
  const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z");

  const [activeCars, pending, onRoad, revenue, bookings] = await Promise.all([
    prisma.car.count({ where: { active: true } }),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.booking.count({ where: { status: "CONFIRMED", startDate: { lte: today }, endDate: { gt: today } } }),
    prisma.booking.aggregate({ _sum: { totalPrice: true }, where: { status: { in: ["CONFIRMED", "COMPLETED"] } } }),
    prisma.booking.findMany({
      where: status ? { status } : {},
      include: { car: true, user: { select: { name: true, email: true } }, pickupLocation: true, returnLocation: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  const stats = [
    ["Active cars", activeCars],
    ["Pending bookings", pending],
    ["On the road today", onRoad],
    ["Booked revenue", formatMoney(revenue._sum.totalPrice ?? 0)],
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="card p-5">
            <p className="label">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <h2 className="mr-2 text-xl font-bold">Bookings</h2>
          <Link href="/admin" className={`rounded-full px-3 py-1 ${!status ? "bg-brand text-white" : "bg-white ring-1 ring-slate-300"}`}>All</Link>
          {STATUSES.map((s) => (
            <Link key={s} href={`/admin?status=${s}`} className={`rounded-full px-3 py-1 ${status === s ? "bg-brand text-white" : "bg-white ring-1 ring-slate-300"}`}>
              {s.toLowerCase()}
            </Link>
          ))}
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-3">Customer</th>
                <th className="p-3">Car</th>
                <th className="p-3">Dates</th>
                <th className="p-3">Route</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.id} className="align-top">
                  <td className="p-3"><div className="font-medium">{b.user.name}</div><div className="text-xs text-slate-500">{b.user.email}</div></td>
                  <td className="p-3">{b.car.make} {b.car.model}<div className="text-xs text-slate-500">{b.car.plate}</div></td>
                  <td className="whitespace-nowrap p-3">{formatDate(b.startDate)} → {formatDate(b.endDate)}<div className="text-xs text-slate-500">{b.days} days</div></td>
                  <td className="p-3 text-xs">{b.pickupLocation.city} → {b.returnLocation.city}{b.notes && <div className="mt-1 italic text-slate-500">“{b.notes}”</div>}</td>
                  <td className="p-3 font-medium">{formatMoney(b.totalPrice)}</td>
                  <td className="p-3"><StatusBadge status={b.status} /></td>
                  <td className="p-3"><BookingActions id={b.id} status={b.status} admin /></td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr><td colSpan={7} className="p-8 text-center text-slate-500">No bookings.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
