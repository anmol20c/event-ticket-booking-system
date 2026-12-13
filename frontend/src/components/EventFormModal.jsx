import { useState } from "react";
import { api } from "../lib/api";
import { CATEGORIES, fromLocalInput, toLocalInput } from "../lib/format";
import Modal, { ErrorNote } from "./Modal";

const blank = { code: "", name: "", venue: "", category: "concert", starts_at: "", price: "", seats_available: "" };

/** Create (no event) or edit (with event) form. Seats of an existing event change via Add seats. */
export default function EventFormModal({ event, onClose, onSaved }) {
  const editing = Boolean(event);
  const [form, setForm] = useState(editing ? { ...event, starts_at: toLocalInput(event.starts_at) } : blank);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const body = {
      code: form.code, name: form.name, venue: form.venue, category: form.category,
      starts_at: fromLocalInput(form.starts_at), price: Number(form.price),
    };
    try {
      const saved = editing
        ? await api.events.update(event.id, body)
        : await api.events.create({ ...body, seats_available: Number(form.seats_available) });
      onSaved(saved, editing);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title={editing ? "Edit event" : "New event"} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2"><span className="label">Event name</span>
          <input className="field" required maxLength={120} value={form.name} onChange={set("name")} /></label>
        <label><span className="label">Event code</span>
          <input className="field uppercase" required maxLength={30} value={form.code} onChange={set("code")} placeholder="MUS-105" /></label>
        <label><span className="label">Category</span>
          <select className="field capitalize" value={form.category} onChange={set("category")}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select></label>
        <label className="sm:col-span-2"><span className="label">Venue</span>
          <input className="field" required maxLength={120} value={form.venue} onChange={set("venue")} /></label>
        <label><span className="label">Date and time</span>
          <input className="field" type="datetime-local" required value={form.starts_at} onChange={set("starts_at")} /></label>
        <label><span className="label">Ticket price</span>
          <input className="field" type="number" required min="0" step="0.01" value={form.price} onChange={set("price")} /></label>
        {!editing && (
          <label className="sm:col-span-2"><span className="label">Seats available</span>
            <input className="field" type="number" required min="0" step="1" value={form.seats_available} onChange={set("seats_available")} /></label>
        )}
        <div className="sm:col-span-2"><ErrorNote>{error}</ErrorNote></div>
        <div className="flex justify-end gap-3 sm:col-span-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Create event"}</button>
        </div>
      </form>
    </Modal>
  );
}
