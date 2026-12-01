"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

type Loc = { id: string; name: string; city: string };
type Quote = { available: boolean; days: number; discount: number; totalPrice: number };

const money = (c: number) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(c / 100);

export default function BookingForm(props: {
  carId: string;
  pickupLocationId: string;
  locations: Loc[];
  today: string;
  initialStart?: string;
  initialEnd?: string;
}) {
  const router = useRouter();
  const { status } = useSession();
  const [start, setStart] = useState(props.initialStart ?? "");
  const [end, setEnd] = useState(props.initialEnd ?? "");
  const [returnLocationId, setReturnLocationId] = useState(props.pickupLocationId);
  const [notes, setNotes] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setQuote(null);
    setError("");
    if (!start || !end) return;
    if (end <= start) return setError("Return date must be after pickup date");
    const ctrl = new AbortController();
    fetch(`/api/cars/${props.carId}/availability?start=${start}&end=${end}`, { signal: ctrl.signal })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        setQuote(data);
      })
      .catch((e) => e.name !== "AbortError" && setError(e.message));
    return () => ctrl.abort();
  }, [start, end, props.carId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status !== "authenticated") {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/cars/${props.carId}?start=${start}&end=${end}`)}`);
      return;
    }
    setBusy(true);
    setError("");
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ carId: props.carId, startDate: start, endDate: end, returnLocationId, notes: notes || undefined }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Booking failed");
    router.push("/bookings?booked=1");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-5">
      <h2 className="text-lg font-semibold">Book this car</h2>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="b-start">Pickup</label>
          <input id="b-start" type="date" required min={props.today} value={start} onChange={(e) => setStart(e.target.value)} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="b-end">Return</label>
          <input id="b-end" type="date" required min={start || props.today} value={end} onChange={(e) => setEnd(e.target.value)} className="input" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="b-return">Return location</label>
        <select id="b-return" value={returnLocationId} onChange={(e) => setReturnLocationId(e.target.value)} className="input">
          {props.locations.map((l) => (
            <option key={l.id} value={l.id}>{l.city} — {l.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="b-notes">Notes (optional)</label>
        <textarea id="b-notes" rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} className="input" placeholder="Flight number, child seat…" />
      </div>

      {quote && (
        <div className={`rounded-lg p-3 text-sm ${quote.available ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>
          {quote.available ? (
            <>
              <p>{quote.days} day{quote.days > 1 ? "s" : ""}{quote.discount > 0 && ` · ${quote.discount * 100}% long-rental discount`}</p>
              <p className="text-xl font-bold">{money(quote.totalPrice)}</p>
            </>
          ) : (
            <p>Not available for these dates. Try different dates or another car.</p>
          )}
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <button className="btn-primary w-full" disabled={busy || !quote?.available}>
        {busy ? "Booking…" : status === "authenticated" ? "Reserve now" : "Log in to reserve"}
      </button>
      <p className="text-center text-xs text-slate-500">Pay at pickup. Free cancellation before your rental starts.</p>
    </form>
  );
}
