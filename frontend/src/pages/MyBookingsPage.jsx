import { useCallback, useEffect, useState } from "react";
import Modal, { ErrorNote } from "../components/Modal";
import { api } from "../lib/api";
import { formatDateTimeLong, formatPrice, plural } from "../lib/format";
import { useToast } from "../lib/toast";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelError, setCancelError] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const load = useCallback(async () => {
    setError("");
    try {
      setBookings(await api.bookings.mine());
    } catch (err) {
      setError(err.message);
      setBookings([]);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const cancel = async () => {
    if (!cancelTarget) return;
    setBusy(true);
    setCancelError("");
    try {
      await api.bookings.cancel(cancelTarget.id);
      setCancelTarget(null);
      toast("Booking cancelled successfully.");
      await load();
    } catch (err) {
      setCancelError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const active = bookings?.filter((b) => b.status === "confirmed") ?? [];
  const cancelled = bookings?.filter((b) => b.status !== "confirmed") ?? [];

  return (
    <>
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold sm:text-5xl">My bookings</h1>
        <p className="mt-2 text-ink-700">Your tickets and booking history, all in one place.</p>
      </div>

      {error && (
        <div role="alert" className="mb-5 rounded-2xl bg-signal-100 p-4 text-signal">
          {error} <button className="font-bold underline" onClick={load}>Try again</button>
        </div>
      )}

      {bookings === null && <div className="skeleton h-48 rounded-3xl" />}

      {bookings && (
        <>
          <div className="mb-6 flex flex-wrap gap-3 text-sm">
            <span className="rounded-full bg-mint-100 px-3 py-1.5 font-bold text-mint">{plural(active.length, "confirmed booking")}</span>
            <span className="rounded-full bg-paper-200 px-3 py-1.5 font-bold text-ink-700">{plural(cancelled.length, "cancelled booking")}</span>
          </div>

          {bookings.length === 0 ? (
            <div className="rounded-3xl bg-white p-10 text-center ring-1 ring-ink/10">
              <p className="font-display text-2xl font-extrabold">No bookings yet</p>
              <p className="mt-2 text-ink-700">Once you book an event, your tickets will appear here.</p>
              <a className="btn-primary mt-5 inline-flex" href="/">Explore events</a>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <article key={booking.id} className="rounded-3xl bg-white p-5 shadow-ticket ring-1 ring-ink/10 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-ink-500">Booking #{booking.id}</p>
                      <h2 className="mt-1 text-xl font-extrabold">{booking.event.name}</h2>
                      <p className="mt-1 text-sm text-ink-700">{booking.event.venue}</p>
                    </div>
                    <span className={booking.status === "confirmed" ? "rounded-full bg-mint-100 px-3 py-1 text-xs font-bold text-mint" : "rounded-full bg-paper-200 px-3 py-1 text-xs font-bold text-ink-500"}>
                      {booking.status === "confirmed" ? "Confirmed" : "Cancelled"}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-4 border-t border-paper-200 pt-4 sm:grid-cols-4">
                    <div><p className="text-xs font-bold text-ink-500">Event date</p><p className="mt-1 text-sm font-semibold">{formatDateTimeLong(booking.event.starts_at)}</p></div>
                    <div><p className="text-xs font-bold text-ink-500">Tickets</p><p className="mt-1 text-sm font-semibold">{booking.tickets}</p></div>
                    <div><p className="text-xs font-bold text-ink-500">Total paid</p><p className="mt-1 text-sm font-semibold">{formatPrice(booking.total_price)}</p></div>
                    <div><p className="text-xs font-bold text-ink-500">Booked on</p><p className="mt-1 text-sm font-semibold">{formatDateTimeLong(booking.booked_at)}</p></div>
                  </div>

                  {booking.can_cancel && (
                    <div className="mt-4 flex justify-end">
                      <button className="btn-ghost !text-signal" onClick={() => { setCancelTarget(booking); setCancelError(""); }}>Cancel booking</button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {cancelTarget && (
        <Modal title="Cancel this booking?" onClose={() => !busy && setCancelTarget(null)}>
          <p className="text-ink-700">Cancel {plural(cancelTarget.tickets, "ticket")} for <strong>{cancelTarget.event.name}</strong>?</p>
          <div className="mt-4"><ErrorNote>{cancelError}</ErrorNote></div>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button className="btn-ghost" disabled={busy} onClick={() => setCancelTarget(null)}>Keep booking</button>
            <button className="btn-danger" disabled={busy} onClick={cancel}>{busy ? "Cancelling…" : "Confirm cancellation"}</button>
          </div>
        </Modal>
      )}
    </>
  );
}
