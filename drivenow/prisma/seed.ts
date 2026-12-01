import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;

async function main() {
  await prisma.booking.deleteMany();
  await prisma.car.deleteMany();
  await prisma.location.deleteMany();
  await prisma.user.deleteMany();

  const [admin] = await Promise.all([
    prisma.user.create({
      data: { name: "Admin", email: "admin@drivenow.dev", passwordHash: await bcrypt.hash("admin123", 10), role: "ADMIN" },
    }),
    prisma.user.create({
      data: { name: "Demo User", email: "user@drivenow.dev", passwordHash: await bcrypt.hash("user123", 10) },
    }),
  ]);

  const airport = await prisma.location.create({
    data: { name: "Airport Terminal 1", city: "Lisbon", address: "Alameda das Comunidades Portuguesas" },
  });
  const downtown = await prisma.location.create({
    data: { name: "Downtown", city: "Lisbon", address: "Av. da Liberdade 100" },
  });
  const porto = await prisma.location.create({
    data: { name: "Campanhã Station", city: "Porto", address: "Largo da Estação" },
  });

  const cars = [
    { make: "Fiat", model: "500", year: 2023, plate: "AA-01-BB", category: "ECONOMY", transmission: "MANUAL", fuel: "PETROL", seats: 4, doors: 3, dailyRate: 2900, imageUrl: img("photo-1595787572590-545171362a4e"), locationId: downtown.id },
    { make: "Volkswagen", model: "Golf", year: 2024, plate: "AA-02-BB", category: "COMPACT", transmission: "AUTOMATIC", fuel: "PETROL", seats: 5, doors: 5, dailyRate: 4500, imageUrl: img("photo-1471444928139-48c5bf5173f8"), locationId: airport.id },
    { make: "Toyota", model: "Corolla Hybrid", year: 2024, plate: "AA-03-BB", category: "SEDAN", transmission: "AUTOMATIC", fuel: "HYBRID", seats: 5, doors: 4, dailyRate: 5200, imageUrl: img("photo-1621007947382-bb3c3994e3fb"), locationId: airport.id },
    { make: "Tesla", model: "Model 3", year: 2024, plate: "AA-04-BB", category: "ELECTRIC", transmission: "AUTOMATIC", fuel: "ELECTRIC", seats: 5, doors: 4, dailyRate: 8900, imageUrl: img("photo-1560958089-b8a1929cea89"), locationId: downtown.id },
    { make: "Nissan", model: "Qashqai", year: 2023, plate: "AA-05-BB", category: "SUV", transmission: "AUTOMATIC", fuel: "DIESEL", seats: 5, doors: 5, dailyRate: 6500, imageUrl: img("photo-1519641471654-76ce0107ad1b"), locationId: porto.id },
    { make: "Mercedes-Benz", model: "Vito", year: 2022, plate: "AA-06-BB", category: "VAN", transmission: "MANUAL", fuel: "DIESEL", seats: 9, doors: 4, dailyRate: 9500, imageUrl: img("photo-1609521263047-f8f205293f24"), locationId: porto.id },
    { make: "BMW", model: "5 Series", year: 2024, plate: "AA-07-BB", category: "LUXURY", transmission: "AUTOMATIC", fuel: "HYBRID", seats: 5, doors: 4, dailyRate: 14900, imageUrl: img("photo-1555215695-3004980ad54e"), locationId: airport.id },
  ] as const;

  for (const c of cars) await prisma.car.create({ data: { ...c, description: `${c.year} ${c.make} ${c.model}, clean and ready to go.` } });

  console.log(`Seeded ${cars.length} cars. Admin: ${admin.email} / admin123, user: user@drivenow.dev / user123`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
