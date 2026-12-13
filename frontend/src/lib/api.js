/** Thin fetch wrapper around the REST API: JSON in/out, bearer token, readable errors. */
const BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
const TOKEN_KEY = "stubby.token";

let token = localStorage.getItem(TOKEN_KEY);
let onUnauthorized = () => {};

export const getToken = () => token;
export function setToken(value) {
  token = value;
  value ? localStorage.setItem(TOKEN_KEY, value) : localStorage.removeItem(TOKEN_KEY);
}
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = "GET", body, params, signal } = {}) {
  const url = new URL(BASE + path, window.location.origin);
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
  });
  let res;
  try {
    res = await fetch(url, {
      method,
      signal,
      headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: \`Bearer \${token}\` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized();
    throw new ApiError(data?.detail || "Something went wrong. Please try again.", res.status);
  }
  return data;
}

export const api = {
  register: (body) => request("/auth/register", { method: "POST", body }),
  login: (body) => request("/auth/login", { method: "POST", body }),
  me: () => request("/auth/me"),
  events: {
    list: (signal) => request("/events", { signal }),
    search: (params, signal) => request("/events/search", { params, signal }),
    create: (body) => request("/events", { method: "POST", body }),
    update: (id, body) => request(\`/events/\${id}\`, { method: "PUT", body }),
    remove: (id) => request(\`/events/\${id}\`, { method: "DELETE" }),
    addSeats: (id, seats) => request(\`/events/\${id}/add-seats\`, { method: "POST", body: { seats } }),
    book: (id, tickets) => request(\`/events/\${id}/book\`, { method: "POST", body: { tickets } }),
  },
  bookings: {
    mine: () => request("/bookings/me"),
    cancel: (id) => request(\`/bookings/\${id}/cancel\`, { method: "POST" }),
  },
};
