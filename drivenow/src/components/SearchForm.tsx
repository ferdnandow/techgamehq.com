import { todayIso } from "@/lib/pricing";

type Props = { cities: string[]; values?: Record<string, string | undefined> };

export default function SearchForm({ cities, values = {} }: Props) {
  const today = todayIso();
  return (
    <form action="/cars" method="get" className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
      <div>
        <label className="label" htmlFor="city">City</label>
        <select id="city" name="city" defaultValue={values.city ?? ""} className="input">
          <option value="">Any city</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="start">Pickup</label>
        <input id="start" name="start" type="date" min={today} defaultValue={values.start} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="end">Return</label>
        <input id="end" name="end" type="date" min={today} defaultValue={values.end} className="input" />
      </div>
      <div className="flex items-end">
        <button className="btn-primary w-full">Search</button>
      </div>
    </form>
  );
}
