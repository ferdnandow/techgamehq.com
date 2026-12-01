"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { BookingStatus } from "@prisma/client";

const ADMIN_NEXT: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export default function BookingActions({ id, status, admin = false }: { id: string; status: BookingStatus; admin?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const options = admin ? ADMIN_NEXT[status] : status === "PENDING" || status === "CONFIRMED" ? (["CANCELLED"] as const) : [];
  if (options.length === 0) return null;

  async function change(next: BookingStatus) {
    if (next === "CANCELLED" && !confirm("Cancel this booking?")) return;
    setBusy(true);
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setBusy(false);
    if (!res.ok) return alert((await res.json()).error ?? "Update failed");
    router.refresh();
  }

  const label: Record<string, string> = { CONFIRMED: "Confirm", COMPLETED: "Mark returned", CANCELLED: "Cancel" };
  return (
    <div className="flex gap-2">
      {options.map((s) => (
        <button key={s} disabled={busy} onClick={() => change(s)} className={s === "CANCELLED" ? "btn-ghost text-red-600" : "btn-primary"}>
          {label[s]}
        </button>
      ))}
    </div>
  );
}
