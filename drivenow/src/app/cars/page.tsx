import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { searchCars } from "@/lib/cars";
import { carFiltersSchema } from "@/lib/validation";
import SearchForm from "@/components/SearchForm";
import CarCard from "@/components/CarCard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Browse cars" };

const CATEGORIES = ["ECONOMY", "COMPACT", "SEDAN", "SUV", "VAN", "LUXURY", "ELECTRIC"];

export default async function CarsPage({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const clean = Object.fromEntries(Object.entries(searchParams).filter(([, v]) => v));
  const parsed = carFiltersSchema.safeParse(clean);
  const filters = parsed.success ? parsed.data : {};
  const [cars, locations] = await Promise.all([
    searchCars(filters),
    prisma.location.findMany({ select: { city: true }, distinct: ["city"], orderBy: { city: "asc" } }),
  ]);

  const datesQuery = filters.start && filters.end ? `?start=${filters.start}&end=${filters.end}` : "";
  const withParam = (k: string, v?: string) => {
    const p = new URLSearchParams(clean as Record<string, string>);
    if (v) p.set(k, v);
    else p.delete(k);
    return `/cars?${p}`;
  };

  return (
    <div className="space-y-6">
      <SearchForm cities={locations.map((l) => l.city)} values={clean} />

      <div className="flex flex-wrap gap-2 text-sm">
        <Link href={withParam("category")} className={`rounded-full px-3 py-1 ${!filters.category ? "bg-brand text-white" : "bg-white ring-1 ring-slate-300"}`}>All</Link>
        {CATEGORIES.map((c) => (
          <Link key={c} href={withParam("category", c)} className={`rounded-full px-3 py-1 ${filters.category === c ? "bg-brand text-white" : "bg-white ring-1 ring-slate-300"}`}>
            {c.charAt(0) + c.slice(1).toLowerCase()}
          </Link>
        ))}
        <span className="mx-1 text-slate-300">|</span>
        {["AUTOMATIC", "MANUAL"].map((t) => (
          <Link key={t} href={withParam("transmission", filters.transmission === t ? undefined : t)} className={`rounded-full px-3 py-1 ${filters.transmission === t ? "bg-brand text-white" : "bg-white ring-1 ring-slate-300"}`}>
            {t.charAt(0) + t.slice(1).toLowerCase()}
          </Link>
        ))}
      </div>

      {!parsed.success && <p className="text-sm text-red-600">Some filters were invalid and were ignored.</p>}
      <p className="text-sm text-slate-500">
        {cars.length} car{cars.length === 1 ? "" : "s"} {datesQuery ? `available ${filters.start} → ${filters.end}` : "in our fleet"}
      </p>

      {cars.length === 0 ? (
        <div className="card p-10 text-center text-slate-500">No cars match. Try other dates or remove a filter.</div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cars.map((car) => <CarCard key={car.id} car={car} query={datesQuery} />)}
        </div>
      )}
    </div>
  );
}
