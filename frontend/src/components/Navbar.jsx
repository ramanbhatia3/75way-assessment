import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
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
    `min-h-[44px] inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
      isActive
        ? 'bg-indigo-600 text-white'
        : 'text-slate-700 hover:bg-slate-100'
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
        </>
      )}
      {user ? (
        <button
          type="button"
          onClick={handleLogout}
          className="min-h-[44px] inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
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
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <NavLink
          to="/"
          className="text-lg font-bold text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg px-1"
        >
          Dining Reservations
        </NavLink>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {links}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <nav
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1"
          aria-label="Mobile navigation"
        >
          {links}
        </nav>
      )}
    </header>
  );
}
