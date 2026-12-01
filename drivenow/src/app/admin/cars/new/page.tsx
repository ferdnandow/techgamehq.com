import { prisma } from "@/lib/prisma";
import CarForm from "@/components/CarForm";

export const metadata = { title: "Add car" };

export default async function NewCarPage() {
  const locations = await prisma.location.findMany({ orderBy: { city: "asc" } });
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Add a car</h1>
      <CarForm locations={locations} />
    </div>
  );
}
