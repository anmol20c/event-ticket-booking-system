import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import Logo from "./Logo";

const link = ({ isActive }) =>
  \`rounded-lg px-3 py-1.5 text-sm font-bold transition \${isActive ? "bg-white/15 text-white" : "text-white/70 hover:text-white"}\`;

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="bg-ink text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <NavLink to="/" aria-label="Stubby home"><Logo /></NavLink>
        <nav className="order-3 flex w-full items-center gap-1 sm:order-none sm:w-auto" aria-label="Main">
          <NavLink to="/" end className={link}>Events</NavLink>
          <NavLink to="/bookings" className={link}>My bookings</NavLink>
          {isAdmin && <NavLink to="/admin" className={link}>Manage events</NavLink>}
        </nav>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden text-white/70 sm:inline">
            {user?.name}{isAdmin && <span className="ml-2 rounded-md bg-stub px-1.5 py-0.5 text-xs font-bold text-ink">Admin</span>}
          </span>
          <button className="rounded-lg px-3 py-1.5 font-bold text-white ring-1 ring-inset ring-white/30 hover:bg-white/10"
            onClick={() => { logout(); navigate("/login"); }}>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
