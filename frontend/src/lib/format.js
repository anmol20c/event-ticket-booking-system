/** Formatting and small pure helpers shared by the UI. */
const LOCALE = import.meta.env.VITE_LOCALE || "en-IN";
const CURRENCY = import.meta.env.VITE_CURRENCY || "INR";

export const CATEGORIES = ["concert", "conference", "sports", "theatre", "festival", "comedy", "workshop", "other"];

export function formatPrice(amount) {
  if (amount === 0) return "Free";
  return new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency: CURRENCY,
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

export function formatDateTime(iso) {
  return new Intl.DateTimeFormat(LOCALE, {
    weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
  }).format(new Date(iso));
}

export function formatDateTimeLong(iso) {
  return new Intl.DateTimeFormat(LOCALE, {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
  }).format(new Date(iso));
}

export function dateParts(iso) {
  const d = new Date(iso);
  return {
    day: d.getDate(),
    month: new Intl.DateTimeFormat(LOCALE, { month: "short" }).format(d),
    time: new Intl.DateTimeFormat(LOCALE, { hour: "numeric", minute: "2-digit" }).format(d),
    weekday: new Intl.DateTimeFormat(LOCALE, { weekday: "short" }).format(d),
  };
}

/** Whether (and why not) tickets can be bought for an event right now. */
export function availability(event, now = Date.now()) {
  if (new Date(event.starts_at).getTime() <= now) return { key: "started", label: "Already started", canBook: false };
  if (event.seats_available <= 0) return { key: "soldout", label: "Sold out", canBook: false };
  const low = event.seats_available <= Math.max(5, Math.floor(event.capacity * 0.1));
  return {
    key: low ? "low" : "open",
    label: low ? \`Only \${event.seats_available} left\` : \`\${event.seats_available} seats left\`,
    canBook: true,
  };
}

export const plural = (n, word) => \`\${n} \${word}\${n === 1 ? "" : "s"}\`;

/** ISO string -> value for <input type="datetime-local"> in the viewer's timezone. */
export function toLocalInput(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return \`\${d.getFullYear()}-\${pad(d.getMonth() + 1)}-\${pad(d.getDate())}T\${pad(d.getHours())}:\${pad(d.getMinutes())}\`;
}

export const fromLocalInput = (value) => new Date(value).toISOString();

export const startOfDayISO = (yyyyMmDd) => new Date(\`\${yyyyMmDd}T00:00:00\`).toISOString();
export const endOfDayISO = (yyyyMmDd) => new Date(\`\${yyyyMmDd}T23:59:59\`).toISOString();
