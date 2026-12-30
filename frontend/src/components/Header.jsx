import { NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../services/api';

export default function Header({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      onLogout();
      navigate('/');
    }
  };

  const linkClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium ${
      isActive
        ? 'bg-indigo-600 text-white'
        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
    }`;

  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-4xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-slate-900">Dining Reservations</h1>
        <nav className="flex items-center gap-2">
          <NavLink to="/" end className={linkClass}>
            Guest
          </NavLink>
          {user?.role === 'host' && (
            <NavLink to="/host" className={linkClass}>
              Host
            </NavLink>
          )}
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
            >
              Logout ({user.role})
            </button>
          ) : (
            <NavLink to="/login" className={linkClass}>
              Login
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}
