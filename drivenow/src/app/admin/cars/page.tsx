import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatMoney } from "@/lib/pricing";

export const metadata = { title: "Fleet" };

export default async function AdminCarsPage() {
  const cars = await prisma.car.findMany({
    include: { location: true, _count: { select: { bookings: true } } },
    orderBy: [{ active: "desc" }, { make: "asc" }],
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Fleet ({cars.length})</h1>
        <Link href="/admin/cars/new" className="btn-primary">+ Add car</Link>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Car</th><th className="p-3">Plate</th><th className="p-3">Category</th>
              <th className="p-3">Location</th><th className="p-3">Rate</th><th className="p-3">Bookings</th><th className="p-3">Status</th><th className="p-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {cars.map((c) => (
              <tr key={c.id} className={c.active ? "" : "opacity-50"}>
                <td className="p-3 font-medium">{c.make} {c.model} <span className="text-slate-500">({c.year})</span></td>
                <td className="p-3 font-mono text-xs">{c.plate}</td>
                <td className="p-3">{c.category.toLowerCase()}</td>
                <td className="p-3">{c.location.city}</td>
                <td className="p-3">{formatMoney(c.dailyRate)}</td>
                <td className="p-3">{c._count.bookings}</td>
                <td className="p-3">{c.active ? "Active" : "Inactive"}</td>
                <td className="p-3"><Link href={`/admin/cars/${c.id}/edit`} className="font-medium text-brand">Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
