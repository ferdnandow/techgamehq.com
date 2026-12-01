"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Car, Location } from "@prisma/client";

const CATEGORIES = ["ECONOMY", "COMPACT", "SEDAN", "SUV", "VAN", "LUXURY", "ELECTRIC"];
const TRANSMISSIONS = ["MANUAL", "AUTOMATIC"];
const FUELS = ["PETROL", "DIESEL", "HYBRID", "ELECTRIC"];

export default function CarForm({ car, locations }: { car?: Car; locations: Location[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      ...Object.fromEntries(fd),
      dailyRate: Math.round(Number(fd.get("dailyRate")) * 100),
      active: fd.get("active") === "on",
    };
    setBusy(true);
    setError("");
    const res = await fetch(car ? `/api/cars/${car.id}` : "/api/cars", {
      method: car ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setBusy(false);
    if (!res.ok) return setError((await res.json()).error ?? "Save failed");
    router.push("/admin/cars");
    router.refresh();
  }

  async function remove() {
    if (!car || !confirm("Delete this car? Cars with bookings are deactivated instead.")) return;
    const res = await fetch(`/api/cars/${car.id}`, { method: "DELETE" });
    if (!res.ok) return setError((await res.json()).error ?? "Delete failed");
    router.push("/admin/cars");
    router.refresh();
  }

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} className="input" {...props} />
    </div>
  );
  const select = (name: string, label: string, options: { value: string; label: string }[], value?: string) => (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <select id={name} name={name} defaultValue={value} className="input">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
  const opts = (list: string[]) => list.map((v) => ({ value: v, label: v.charAt(0) + v.slice(1).toLowerCase() }));

  return (
    <form onSubmit={submit} className="card grid gap-4 p-6 sm:grid-cols-2">
      {field("make", "Make", { required: true, defaultValue: car?.make })}
      {field("model", "Model", { required: true, defaultValue: car?.model })}
      {field("year", "Year", { type: "number", required: true, defaultValue: car?.year ?? new Date().getFullYear() })}
      {field("plate", "Plate", { required: true, defaultValue: car?.plate })}
      {select("category", "Category", opts(CATEGORIES), car?.category)}
      {select("transmission", "Transmission", opts(TRANSMISSIONS), car?.transmission)}
      {select("fuel", "Fuel", opts(FUELS), car?.fuel)}
      {select("locationId", "Location", locations.map((l) => ({ value: l.id, label: `${l.city} — ${l.name}` })), car?.locationId)}
      {field("seats", "Seats", { type: "number", min: 1, max: 15, required: true, defaultValue: car?.seats ?? 5 })}
      {field("doors", "Doors", { type: "number", min: 2, max: 6, required: true, defaultValue: car?.doors ?? 4 })}
      {field("dailyRate", "Daily rate (€)", { type: "number", min: 1, step: "0.01", required: true, defaultValue: car ? car.dailyRate / 100 : undefined })}
      {field("imageUrl", "Image URL", { type: "url", defaultValue: car?.imageUrl ?? "" })}
      <div className="sm:col-span-2">
        <label className="label" htmlFor="description">Description</label>
        <textarea id="description" name="description" rows={3} defaultValue={car?.description ?? ""} className="input" />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={car?.active ?? true} /> Available for rental
      </label>
      {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <button className="btn-primary" disabled={busy}>{busy ? "Saving…" : car ? "Save changes" : "Add car"}</button>
        {car && <button type="button" onClick={remove} className="btn-danger">Delete</button>}
      </div>
    </form>
  );
}
