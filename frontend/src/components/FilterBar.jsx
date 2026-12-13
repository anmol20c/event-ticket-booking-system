import { useState } from "react";
import { CATEGORIES } from "../lib/format";

export const EMPTY_FILTERS = { q: "", category: "", minPrice: "", maxPrice: "", dateFrom: "", dateTo: "" };
export const hasFilters = (f) => Object.values(f).some(Boolean);

export default function FilterBar({ filters, onChange }) {
  const [open, setOpen] = useState(false);
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  const advancedActive = ["minPrice", "maxPrice", "dateFrom", "dateTo"].some((k) => filters[k]);

  return (
    <section aria-label="Search and filter events" className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-300" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input type="search" aria-label="Search events" className="field !py-3 !pl-11" placeholder="Search by event, venue or code"
            value={filters.q} onChange={set("q")} />
        </div>
        <button className={\`btn-ghost \${advancedActive ? "!ring-2 !ring-ink" : ""}\`} aria-expanded={open} onClick={() => setOpen(!open)}>
          Price &amp; date{advancedActive && <span className="h-2 w-2 rounded-full bg-stub-600" aria-label="filters applied" />}
        </button>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Category">
        {["", ...CATEGORIES].map((c) => {
          const active = filters.category === c;
          return (
            <button key={c || "all"} aria-pressed={active} onClick={() => onChange({ ...filters, category: c })}
              className={\`shrink-0 rounded-full px-4 py-1.5 text-sm font-bold capitalize transition \${active ? "bg-ink text-white" : "bg-white text-ink-700 ring-1 ring-inset ring-ink/15 hover:bg-paper-200"}\`}>
              {c || "All"}
            </button>
          );
        })}
      </div>

      {open && (
        <div className="pop grid gap-3 rounded-2xl bg-white p-4 ring-1 ring-ink/10 sm:grid-cols-4">
          <label><span className="label">Min price</span><input type="number" min="0" inputMode="decimal" className="field" value={filters.minPrice} onChange={set("minPrice")} placeholder="0" /></label>
          <label><span className="label">Max price</span><input type="number" min="0" inputMode="decimal" className="field" value={filters.maxPrice} onChange={set("maxPrice")} placeholder="Any" /></label>
          <label><span className="label">From date</span><input type="date" className="field" value={filters.dateFrom} onChange={set("dateFrom")} /></label>
          <label><span className="label">To date</span><input type="date" className="field" value={filters.dateTo} onChange={set("dateTo")} /></label>
        </div>
      )}
    </section>
  );
}
