import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ErrorNote } from "../components/Modal";
import Logo from "../components/Logo";
import { useAuth } from "../lib/auth";

function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Logo className="text-2xl" />
        <div>
          <div className="ticket-wrap mb-10 max-w-sm -rotate-3">
            <div className="ticket flex overflow-hidden bg-stub text-ink" style={{ "--stub-w": "7rem" }}>
              <div className="flex-1 p-6">
                <p className="font-display text-5xl font-extrabold leading-none">Row F</p>
                <p className="mt-2 text-sm font-bold">Seat 14 · Doors 7:00 pm</p>
              </div>
              <div className="flex w-[7rem] items-center justify-center border-l-2 border-dashed border-ink/30 font-display text-3xl font-extrabold">x2</div>
            </div>
          </div>
          <h2 className="max-w-md text-5xl font-extrabold leading-[1.05]">Your seat is waiting.</h2>
          <p className="mt-4 max-w-sm text-white/70">Browse what's on, book in a couple of taps, and cancel from one place if plans change.</p>
        </div>
        <p className="text-sm text-white/50">Concerts, theatre, sports, conferences and more.</p>
      </aside>
      <main className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <Logo className="mb-8 lg:hidden" />
          <h1 className="text-4xl font-extrabold">{title}</h1>
          <p className="mt-2 text-ink-700">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-sm text-ink-700">{footer}</p>
        </div>
      </main>
    </div>
  );
}

function useAuthForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const submit = (fn) => async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await fn();
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  return { error, busy, submit };
}

export function LoginPage() {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const { error, busy, submit } = useAuthForm();
  if (user) return <Navigate to="/" replace />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to book tickets and see your bookings."
      footer={<>New here? <Link className="font-bold text-ink underline decoration-stub decoration-2 underline-offset-4" to="/register">Create an account</Link></>}>
      <form onSubmit={submit(() => login(form.email, form.password))} className="space-y-4">
        <label className="block"><span className="label">Email</span>
          <input className="field" type="email" required autoComplete="email" value={form.email} onChange={set("email")} /></label>
        <label className="block"><span className="label">Password</span>
          <input className="field" type="password" required autoComplete="current-password" value={form.password} onChange={set("password")} /></label>
        <ErrorNote>{error}</ErrorNote>
        <button className="btn-primary w-full py-3" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
      </form>
    </AuthLayout>
  );
}

export function RegisterPage() {
  const { user, register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const { error, busy, submit } = useAuthForm();
  if (user) return <Navigate to="/" replace />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <AuthLayout title="Create your account" subtitle="It takes a minute, then you're ready to book."
      footer={<>Already registered? <Link className="font-bold text-ink underline decoration-stub decoration-2 underline-offset-4" to="/login">Log in</Link></>}>
      <form onSubmit={submit(() => register(form.name, form.email, form.password))} className="space-y-4">
        <label className="block"><span className="label">Full name</span>
          <input className="field" required maxLength={80} autoComplete="name" value={form.name} onChange={set("name")} /></label>
        <label className="block"><span className="label">Email</span>
          <input className="field" type="email" required autoComplete="email" value={form.email} onChange={set("email")} /></label>
        <label className="block"><span className="label">Password</span>
          <input className="field" type="password" required minLength={8} autoComplete="new-password" value={form.password} onChange={set("password")} />
          <span className="mt-1 block text-xs text-ink-500">At least 8 characters.</span></label>
        <ErrorNote>{error}</ErrorNote>
        <button className="btn-primary w-full py-3" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
      </form>
    </AuthLayout>
  );
}
