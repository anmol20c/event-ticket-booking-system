import { useState } from "react";
import { api } from "../lib/api";
import { formatDateTime, formatPrice, plural } from "../lib/format";
import Modal, { ErrorNote } from "./Modal";

export default function BookModal({ event, onClose, onBooked }) {
  const max = Math.max(1, event.seats_available);
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const total = Math.round(event.price * tickets * 100) / 100;

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const booking = await api.events.book(event.id, tickets);
      onBooked(booking);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title="Book tickets" onClose={onClose}>
      <p className="text-lg font-extrabold leading-snug">{event.name}</p>
      <p className="mt-0.5 text-sm text-ink-700">{event.venue}</p>
      <p className="text-sm text-ink-500">{formatDateTime(event.starts_at)}</p>

      <div className="my-6 flex items-center justify-between rounded-2xl bg-white p-4 ring-1 ring-ink/10">
        <div>
          <p id="tickets-label" className="text-sm font-bold text-ink-700">Tickets</p>
          <p className="text-xs text-ink-500">{plural(event.seats_available, "seat")} left</p>
        </div>
        <div className="flex items-center gap-3" role="group" aria-labelledby="tickets-label">
          <button className="btn-ghost h-10 w-10 !p-0 text-xl" aria-label="Fewer tickets" disabled={tickets <= 1}
            onClick={() => setTickets((n) => Math.max(1, n - 1))}>−</button>
          <output aria-live="polite" className="w-8 text-center font-display text-2xl font-extrabold">{tickets}</output>
          <button className="btn-ghost h-10 w-10 !p-0 text-xl" aria-label="More tickets" disabled={tickets >= max}
            onClick={() => setTickets((n) => Math.min(max, n + 1))}>+</button>
        </div>
      </div>

      <div className="mb-5 flex items-baseline justify-between">
        <span className="text-sm text-ink-700">{plural(tickets, "ticket")} × {formatPrice(event.price)}</span>
        <span className="font-display text-3xl font-extrabold" data-testid="total">{formatPrice(total)}</span>
      </div>

      <ErrorNote>{error}</ErrorNote>
      <button className="btn-stub mt-3 w-full py-3 text-base" onClick={submit} disabled={busy}>
        {busy ? "Booking…" : \`Confirm \${plural(tickets, "ticket")}\`}
      </button>
    </Modal>
  );
}
