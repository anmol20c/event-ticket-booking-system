import { useCallback, useEffect, useState } from "react";
import AddSeatsModal from "../components/AddSeatsModal";
import EventFormModal from "../components/EventFormModal";
import Modal, { ErrorNote } from "../components/Modal";
import { api } from "../lib/api";
import { formatDateTime, formatPrice, plural } from "../lib/format";
import { useToast } from "../lib/toast";

export default function AdminPage() {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null); // {type: "form"|"seats"|"delete", event?}
  const [deleteError, setDeleteError] = useState("");
  const toast = useToast();

  const load = useCallback(
    () => api.events.search({ include_past: true }).then(setEvents).catch((e) => { setError(e.message); setEvents([]); }),
    [],
  );
  useEffect(() => { load(); }, [load]);
  const close = () => { setModal(null); setDeleteError(""); };

  const sold = events?.reduce((n, e) => n + (e.capacity - e.seats_available), 0) ?? 0;
  const open = events?.reduce((n, e) => n + e.seats_available, 0) ?? 0;

  const remove = async () => {
    try {
      await api.events.remove(modal.event.id);
      toast(\`Deleted \${modal.event.name}.\`);
      close();
      load();
    } catch (err) { setDeleteError(err.message); }
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold sm:text-5xl">Manage events</h1>
          <p className="mt-2 text-ink-700">
            {events ? \`\${plural(events.length, "event")} · \${plural(sold, "ticket")} sold · \${plural(open, "seat")} open\` : "Loading…"}
          </p>
        </div>
        <button className="btn-stub" onClick={() => setModal({ type: "form" })}>New event</button>
      </div>

      {error && <div className="mt-6"><ErrorNote>{error}</ErrorNote></div>}
      {events === null && <div className="skeleton mt-8 h-64 rounded-3xl" />}

      {events && (
        <div className="mt-8 overflow-x-auto rounded-3xl bg-white shadow-ticket ring-1 ring-ink/10">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <thead className="bg-paper-200/60 text-ink-700">
              <tr>{["Event", "When", "Price", "Seats open", ""].map((h) => <th key={h} className="px-4 py-3 font-bold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-paper-200">
              {events.map((e) => (
                <tr key={e.id} className={e.status === "started" ? "text-ink-500" : ""}>
                  <td className="px-4 py-3"><p className="font-bold text-ink">{e.name}</p><p className="text-xs">{e.code} · {e.venue}</p></td>
                  <td className="px-4 py-3">{formatDateTime(e.starts_at)}{e.status === "started" && <span className="ml-2 rounded-full bg-paper-200 px-2 py-0.5 text-xs font-bold">Started</span>}</td>
                  <td className="px-4 py-3">{formatPrice(e.price)}</td>
                  <td className="px-4 py-3">{e.seats_available} / {e.capacity}{e.is_sold_out && <span className="ml-2 rounded-full bg-signal-100 px-2 py-0.5 text-xs font-bold text-signal">Sold out</span>}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button className="btn-ghost !px-3 !py-1.5" onClick={() => setModal({ type: "seats", event: e })}>Add seats</button>{" "}
                    <button className="btn-ghost !px-3 !py-1.5" onClick={() => setModal({ type: "form", event: e })}>Edit</button>{" "}
                    <button className="btn-ghost !px-3 !py-1.5 !text-signal" onClick={() => setModal({ type: "delete", event: e })}>Delete</button>
                  </td>
                </tr>
              ))}
              {events.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-ink-500">No events yet. Create the first one.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {modal?.type === "form" && (
        <EventFormModal event={modal.event} onClose={close}
          onSaved={(saved, editing) => { toast(editing ? \`Saved \${saved.name}.\` : \`Created \${saved.name}.\`); close(); load(); }} />
      )}
      {modal?.type === "seats" && (
        <AddSeatsModal event={modal.event} onClose={close}
          onSaved={(saved, n) => { toast(\`Added \${plural(n, "seat")} to \${saved.name}.\`); close(); load(); }} />
      )}
      {modal?.type === "delete" && (
        <Modal title="Delete this event?" onClose={close}>
          <p className="text-ink-700"><strong>{modal.event.name}</strong> and any bookings made for it will be removed. You can't undo this.</p>
          <div className="mt-4"><ErrorNote>{deleteError}</ErrorNote></div>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button className="btn-ghost" onClick={close}>Keep event</button>
            <button className="btn-danger" onClick={remove}>Delete event</button>
          </div>
        </Modal>
      )}
    </>
  );
}
