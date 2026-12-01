import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatMoney, todayIso } from "@/lib/pricing";
import BookingForm from "@/components/BookingForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const car = await prisma.car.findUnique({ where: { id: params.id } });
  return { title: car ? `${car.make} ${car.model}` : "Car not found" };
}

export default async function CarPage({ params, searchParams }: { params: { id: string }; searchParams: { start?: string; end?: string } }) {
  const [car, locations] = await Promise.all([
    prisma.car.findUnique({ where: { id: params.id }, include: { location: true } }),
    prisma.location.findMany({ orderBy: [{ city: "asc" }, { name: "asc" }] }),
  ]);
  if (!car || !car.active) notFound();

  const specs = [
    ["Year", car.year],
    ["Seats", car.seats],
    ["Doors", car.doors],
    ["Gearbox", car.transmission.toLowerCase()],
    ["Fuel", car.fuel.toLowerCase()],
    ["Category", car.category.toLowerCase()],
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <div className="card overflow-hidden">
          {car.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={car.imageUrl} alt={`${car.make} ${car.model}`} className="aspect-[16/9] w-full object-cover" />
          )}
        </div>
        <div>
          <h1 className="text-3xl font-bold">{car.make} {car.model}</h1>
          <p className="mt-1 text-slate-600">Pickup at {car.location.name}, {car.location.city} · {car.location.address}</p>
          <p className="mt-3 text-2xl font-bold">{formatMoney(car.dailyRate)}<span className="text-base font-normal text-slate-500"> / day</span></p>
        </div>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {specs.map(([k, v]) => (
            <div key={k} className="card p-3">
              <dt className="label">{k}</dt>
              <dd className="font-medium capitalize">{v}</dd>
            </div>
          ))}
        </dl>
        {car.description && <p className="text-slate-700">{car.description}</p>}
      </div>
      <div className="lg:sticky lg:top-6 lg:self-start">
        <BookingForm
          carId={car.id}
          pickupLocationId={car.locationId}
          locations={locations}
          today={todayIso()}
          initialStart={searchParams.start}
          initialEnd={searchParams.end}
        />
      </div>
    </div>
  );
}
