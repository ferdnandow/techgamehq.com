import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
  phone: z.string().trim().max(30).optional(),
});

export const carSchema = z.object({
  make: z.string().trim().min(1).max(50),
  model: z.string().trim().min(1).max(50),
  year: z.coerce.number().int().min(1990).max(new Date().getFullYear() + 1),
  plate: z.string().trim().min(2).max(15).transform((s) => s.toUpperCase()),
  category: z.enum(["ECONOMY", "COMPACT", "SEDAN", "SUV", "VAN", "LUXURY", "ELECTRIC"]),
  transmission: z.enum(["MANUAL", "AUTOMATIC"]),
  fuel: z.enum(["PETROL", "DIESEL", "HYBRID", "ELECTRIC"]),
  seats: z.coerce.number().int().min(1).max(15),
  doors: z.coerce.number().int().min(2).max(6),
  dailyRate: z.coerce.number().int().min(100), // cents
  imageUrl: z.string().url().optional().or(z.literal("").transform(() => undefined)),
  description: z.string().max(1000).optional(),
  active: z.boolean().default(true),
  locationId: z.string().min(1),
});

export const bookingSchema = z
  .object({
    carId: z.string().min(1),
    startDate: isoDate,
    endDate: isoDate,
    returnLocationId: z.string().min(1).optional(),
    notes: z.string().max(500).optional(),
  })
  .refine((b) => b.endDate > b.startDate, { message: "Return date must be after pickup date", path: ["endDate"] });

export const dateRangeSchema = z
  .object({ start: isoDate, end: isoDate })
  .refine((r) => r.end > r.start, { message: "End must be after start" });

export const carFiltersSchema = z.object({
  city: z.string().optional(),
  category: carSchema.shape.category.optional(),
  transmission: carSchema.shape.transmission.optional(),
  minSeats: z.coerce.number().int().optional(),
  maxPrice: z.coerce.number().optional(), // euros/day
  start: isoDate.optional(),
  end: isoDate.optional(),
});
export type CarFilters = z.infer<typeof carFiltersSchema>;
