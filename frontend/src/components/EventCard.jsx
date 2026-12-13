import { availability, dateParts, formatPrice } from "../lib/format";

const DOT = {
  concert: "bg-[#7C5CFF]", conference: "bg-[#1C9BD6]", sports: "bg-[#0F8A68]", theatre: "bg-signal",
  festival: "bg-stub-600", comedy: "bg-[#E8793A]", workshop: "bg-[#14A3A3]", other: "bg-ink-300",
};
const SEAT_TONE = { open: "text-mint", low: "text-[#B25E00]", soldout: "text-signal", started: "text-ink-500" };

/** An event rendered as a ticket: details on the left, a tear-off stub with price and Book on the right. */
export default function EventCard({ event, onBook, now }) {
  const state = availability(event, now);
  const d = dateParts(event.starts_at);
  const filled = Math.max(0, Math.min(100, (event.seats_available / Math.max(event.capacity, 1)) * 100));

  return (
    <div className="ticket-wrap">
      <article className="ticket flex flex-col overflow-hidden bg-white sm:flex-row" aria-label={event.name}>
        <div className="flex flex-1 gap-4 p-5">
          <div className="w-14 shrink-0 text-center leading-none" aria-hidden="true">
            <div className="font-display text-4xl font-extrabold">{d.day}</div>
            <div className="mt-1 text-sm font-bold text-ink-500">{d.month}</div>
          </div>
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-medium text-ink-500">
              <span className={\`h-2.5 w-2.5 rounded-full \${DOT[event.category] || DOT.other}\`} />
              <span className="capitalize">{event.category}</span>
              <span className="text-ink-300">{event.code}</span>
            </p>
            <h3 className="mt-1 text-xl font-extrabold leading-tight">{event.name}</h3>
            <p className="mt-1 truncate text-sm text-ink-700">{event.venue}</p>
            <p className="mt-0.5 text-sm text-ink-500">{d.weekday}, {d.time}</p>
          </div>
        </div>

        <div className="flex h-[var(--stub-h)] items-center justify-between gap-3 border-t-2 border-dashed border-paper-200 bg-paper/60 px-5 sm:h-auto sm:w-[var(--stub-w)] sm:flex-col sm:items-start sm:justify-center sm:border-l-2 sm:border-t-0 sm:px-5">
          <div>
            <p className="font-display text-2xl font-extrabold leading-none">{formatPrice(event.price)}</p>
            <p className={\`mt-1 text-xs font-bold \${SEAT_TONE[state.key]}\`}>{state.label}</p>
            <div className="mt-1.5 hidden h-1 w-24 overflow-hidden rounded-full bg-paper-200 sm:block" aria-hidden="true">
              <div className="h-full rounded-full bg-ink-300" style={{ width: \`\${filled}%\` }} />
            </div>
          </div>
          <button className="btn-stub sm:w-full" disabled={!state.canBook} onClick={() => onBook(event)}
            aria-label={state.canBook ? \`Book tickets for \${event.name}\` : \`\${event.name}: \${state.label}\`}>
            {state.canBook ? "Book" : state.key === "soldout" ? "Sold out" : "Started"}
          </button>
        </div>
      </article>
    </div>
  );
}

export function EventCardSkeleton() {
  return <div className="skeleton h-40 rounded-3xl sm:h-36" aria-hidden="true" />;
}
