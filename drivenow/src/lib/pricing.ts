const DAY_MS = 24 * 60 * 60 * 1000;

/** "2026-12-01" -> Date at UTC midnight (matches Postgres DATE columns). */
export function toDate(iso: string) {
  return new Date(`${iso}T00:00:00.000Z`);
}

export function rentalDays(start: Date, end: Date) {
  return Math.max(1, Math.round((end.getTime() - start.getTime()) / DAY_MS));
}

export function quote(dailyRate: number, start: Date, end: Date) {
  const days = rentalDays(start, end);
  // 10% off for 7+ days, 20% off for 28+ days
  const discount = days >= 28 ? 0.2 : days >= 7 ? 0.1 : 0;
  const totalPrice = Math.round(dailyRate * days * (1 - discount));
  return { days, discount, totalPrice };
}

export function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(cents / 100);
}

export function formatDate(d: Date) {
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}
