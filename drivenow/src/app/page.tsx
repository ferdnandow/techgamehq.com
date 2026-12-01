import Link from "next/link";
import { prisma } from "@/lib/prisma";
import SearchForm from "@/components/SearchForm";
import CarCard from "@/components/CarCard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [locations, featured] = await Promise.all([
    prisma.location.findMany({ select: { city: true }, distinct: ["city"], orderBy: { city: "asc" } }),
    prisma.car.findMany({ where: { active: true }, include: { location: true }, orderBy: { dailyRate: "asc" }, take: 3 }),
  ]);

  return (
    <div className="space-y-12">
      <section className="space-y-6 pt-6 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Your car, <span className="text-brand">ready when you are.</span>
        </h1>
        <p className="mx-auto max-w-xl text-slate-600">
          Pick your dates, choose from our fleet and reserve in under a minute. No deposit online, pay at pickup.
        </p>
        <SearchForm cities={locations.map((l) => l.city)} />
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          ["Free cancellation", "Cancel any time before your rental starts."],
          ["Long-rental discounts", "10% off 7+ days, 20% off 28+ days."],
          ["One-way rentals", "Pick up in one city, return in another."],
        ].map(([t, d]) => (
          <div key={t} className="card p-5">
            <h3 className="font-semibold">{t}</h3>
            <p className="mt-1 text-sm text-slate-600">{d}</p>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold">Best prices right now</h2>
          <Link href="/cars" className="text-sm font-medium text-brand">See all cars →</Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((car) => <CarCard key={car.id} car={car} />)}
        </div>
      </section>
    </div>
  );
}
