import Link from "next/link";
import type { Car, Location } from "@prisma/client";
import { formatMoney } from "@/lib/pricing";

export default function CarCard({ car, query = "" }: { car: Car & { location: Location }; query?: string }) {
  return (
    <Link href={`/cars/${car.id}${query}`} className="card group overflow-hidden transition hover:shadow-md">
      <div className="aspect-[16/9] bg-slate-100">
        {car.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={car.imageUrl} alt={`${car.make} ${car.model}`} className="h-full w-full object-cover" loading="lazy" />
        )}
      </div>
      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold group-hover:text-brand">{car.make} {car.model}</h3>
          <span className="rounded bg-brand-light px-2 py-0.5 text-xs font-medium text-brand-dark">{car.category}</span>
        </div>
        <p className="text-xs text-slate-500">
          {car.seats} seats · {car.transmission.toLowerCase()} · {car.fuel.toLowerCase()} · {car.location.city}
        </p>
        <p className="text-lg font-bold">{formatMoney(car.dailyRate)}<span className="text-sm font-normal text-slate-500"> / day</span></p>
      </div>
    </Link>
  );
}
