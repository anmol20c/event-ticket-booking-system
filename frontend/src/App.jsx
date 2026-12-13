import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import { useAuth } from "./lib/auth";
import AdminPage from "./pages/AdminPage";
import EventsPage from "./pages/EventsPage";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import MyBookingsPage from "./pages/MyBookingsPage";

function RequireAuth({ admin = false }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();
  if (loading) return <div className="p-10 text-center text-ink-500">Loading…</div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (admin && !isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}

function Shell() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-4 pb-20 pt-8 sm:px-6">
        <Outlet />
      </main>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<Shell />}>
          <Route path="/" element={<EventsPage />} />
          <Route path="/bookings" element={<MyBookingsPage />} />
          <Route element={<RequireAuth admin />}>
            <Route path="/admin" element={<AdminPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
