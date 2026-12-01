# DriveNow — car rental

Full-stack car rental app: Next.js 14 (App Router) + TypeScript, PostgreSQL + Prisma, NextAuth (email/password), Tailwind.

## Features
- Search cars by city, dates, category and gearbox. Date search hides cars already booked.
- Car page with live availability + price quote (10% off 7+ days, 20% off 28+).
- Bookings with one-way returns. Double-booking is blocked inside a serializable transaction.
- Customers: sign up, log in, see and cancel their bookings.
- Admin: stats, confirm / complete / cancel bookings, add / edit / deactivate cars.
- Payment is "pay at pickup". Add Stripe Checkout in `POST /api/bookings` when you need online payment.

## Run locally
```bash
cp .env.example .env            # then set NEXTAUTH_SECRET
docker compose up -d            # Postgres on :5432
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev                     # http://localhost:3000
```
Demo logins: `admin@drivenow.dev / admin123`, `user@drivenow.dev / user123`.

## API
| Method | Route | Who |
|---|---|---|
| POST | `/api/register` | public |
| GET | `/api/cars?city=&category=&transmission=&minSeats=&maxPrice=&start=&end=` | public |
| POST | `/api/cars` | admin |
| GET / PATCH / DELETE | `/api/cars/:id` | GET public, rest admin |
| GET | `/api/cars/:id/availability?start=YYYY-MM-DD&end=YYYY-MM-DD` | public |
| GET | `/api/bookings` (`?all=1` for admin) | user |
| POST | `/api/bookings` `{carId,startDate,endDate,returnLocationId?,notes?}` | user |
| PATCH | `/api/bookings/:id` `{status}` | owner (cancel) / admin |

Prices are stored in cents. Dates are date-only (UTC).

## Deploy
Vercel + Neon/Supabase Postgres: set `DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, and run `npm run db:deploy` once.
