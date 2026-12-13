import { useCallback, useEffect, useState } from "react";
import BookModal from "../components/BookModal";
import EventCard, { EventCardSkeleton } from "../components/EventCard";
import FilterBar, { EMPTY_FILTERS, hasFilters } from "../components/FilterBar";
import { api } from "../lib/api";
import { endOfDayISO, plural, startOfDayISO } from "../lib/format";
import { useToast } from "../lib/toast";

function toParams(f) {
  return {
    q: f.q.trim(), category: f.category, min_price: f.minPrice, max_price: f.maxPrice,
    date_from: f.dateFrom && startOfDayISO(f.dateFrom), date_to: f.dateTo && endOfDayISO(f.dateTo),
  };
}

export default function EventsPage() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [events, setEvents] = useState(null);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(null);
  const [reload, setReload] = useState(0);
  const toast = useToast();

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setError("");
      try {
        const data = hasFilters(filters)
          ? await api.events.search(toParams(filters), controller.signal)
          : await api.events.list(controller.signal);
        setEvents(data);
      } catch (err) {
        if (err.name !== "AbortError") { setError(err.message); setEvents([]); }
      }
    }, 250); // debounce typing
    return () => { clearTimeout(timer); controller.abort(); };
  }, [filters, reload]);

  const onBooked = useCallback((b) => {
    setBooking(null);
    setReload((n) => n + 1);
    toast(\`Booked \${plural(b.tickets, "ticket")} for \${b.event.name}.\`);
  }, [toast]);

  return (
    <>
      <div className="mb-6">
        <h1 className="text-4xl font-extrabold sm:text-5xl">What's on</h1>
        <p className="mt-2 max-w-xl text-ink-700">Pick an event, choose how many tickets, and you're in.</p>
      </div>
      <FilterBar filters={filters} onChange={setFilters} />

      <p className="mb-4 mt-6 text-sm font-medium text-ink-500" aria-live="polite">
        {events ? plural(events.length, "event") : "Loading events…"}
      </p>

      {error && (
        <div role="alert" className="mb-4 rounded-2xl bg-signal-100 p-4 text-signal">
          {error} <button className="font-bold underline" onClick={() => setReload((n) => n + 1)}>Try again</button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {events === null && Array.from({ length: 4 }, (_, i) => <EventCardSkeleton key={i} />)}
        {events?.map((e) => <EventCard key={e.id} event={e} onBook={setBooking} />)}
      </div>

      {events?.length === 0 && !error && (
        <div className="rounded-3xl bg-white p-10 text-center ring-1 ring-ink/10">
          <p className="font-display text-2xl font-extrabold">No events match</p>
          <p className="mt-1 text-ink-700">{hasFilters(filters) ? "Try a wider price range or a different category." : "Nothing is scheduled yet. Check back soon."}</p>
          {hasFilters(filters) && <button className="btn-primary mt-5" onClick={() => setFilters(EMPTY_FILTERS)}>Clear filters</button>}
        </div>
      )}

      {booking && <BookModal event={booking} onClose={() => setBooking(null)} onBooked={onBooked} />}
    </>
  );
}
