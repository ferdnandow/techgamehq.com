import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import CarForm from "@/components/CarForm";

export const metadata = { title: "Edit car" };

export default async function EditCarPage({ params }: { params: { id: string } }) {
  const [car, locations] = await Promise.all([
    prisma.car.findUnique({ where: { id: params.id } }),
    prisma.location.findMany({ orderBy: { city: "asc" } }),
  ]);
  if (!car) notFound();
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Edit {car.make} {car.model}</h1>
      <CarForm car={car} locations={locations} />
    </div>
  );
}
