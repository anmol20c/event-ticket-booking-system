import { useState } from "react";
import { api } from "../lib/api";
import Modal, { ErrorNote } from "./Modal";

export default function AddSeatsModal({ event, onClose, onSaved }) {
  const [seats, setSeats] = useState("10");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      onSaved(await api.events.addSeats(event.id, Number(seats)), Number(seats));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title="Add seats" onClose={onClose}>
      <p className="mb-4 text-ink-700"><strong>{event.name}</strong> has {event.seats_available} of {event.capacity} seats open.</p>
      <form onSubmit={submit} className="space-y-4">
        <label className="block"><span className="label">Seats to add</span>
          <input className="field" type="number" required min="1" step="1" value={seats} onChange={(e) => setSeats(e.target.value)} /></label>
        <ErrorNote>{error}</ErrorNote>
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Adding…" : "Add seats"}</button>
      </form>
    </Modal>
  );
}
