import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { UtensilsCrossed, Menu, X, LogOut } from 'lucide-react';
import { logout } from '../services/api';

export default function Navbar({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      onLogout();
      setMenuOpen(false);
      navigate('/');
    }
  };

  const linkClass = ({ isActive }) =>
    `min-h-[44px] inline-flex items-center px-3.5 py-2 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest ${
      isActive
        ? 'bg-forest text-white shadow-sm'
        : 'text-ink hover:bg-stone-100'
    }`;

  const links = (
    <>
      <NavLink to="/" end className={linkClass} onClick={() => setMenuOpen(false)}>
        Home
      </NavLink>
      <NavLink to="/book" className={linkClass} onClick={() => setMenuOpen(false)}>
        Book a Table
      </NavLink>
      {user && (
        <NavLink to="/bookings" className={linkClass} onClick={() => setMenuOpen(false)}>
          My Bookings
        </NavLink>
      )}
      {user?.role === 'host' && (
        <>
          <NavLink to="/host" end className={linkClass} onClick={() => setMenuOpen(false)}>
            Live Floor
          </NavLink>
          <NavLink to="/host/reservations" className={linkClass} onClick={() => setMenuOpen(false)}>
            Reservations
          </NavLink>
          <NavLink to="/host/tables" className={linkClass} onClick={() => setMenuOpen(false)}>
            Tables
          </NavLink>
          <NavLink to="/host/activity" className={linkClass} onClick={() => setMenuOpen(false)}>
            Activity
          </NavLink>
        </>
      )}
      {user ? (
        <button
          type="button"
          onClick={handleLogout}
          className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-ink hover:bg-stone-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          Logout ({user.role})
        </button>
      ) : (
        <>
          <NavLink to="/login" className={linkClass} onClick={() => setMenuOpen(false)}>
            Login
          </NavLink>
          <NavLink to="/signup" className={linkClass} onClick={() => setMenuOpen(false)}>
            Sign Up
          </NavLink>
        </>
      )}
    </>
  );

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-border-warm sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <NavLink
          to="/"
          className="inline-flex items-center gap-2 text-lg font-bold text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-xl px-1"
        >
          <UtensilsCrossed className="w-5 h-5 text-amber-accent" aria-hidden="true" />
          <span>Bistro Table</span>
        </NavLink>

        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {links}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-ink hover:bg-stone-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <nav
          className="md:hidden border-t border-border-warm bg-white px-4 py-3 flex flex-col gap-1"
          aria-label="Mobile navigation"
        >
          {links}
        </nav>
      )}
    </header>
  );
}
