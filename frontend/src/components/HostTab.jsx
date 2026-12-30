import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
const TIME_SLOTS = ['17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];

function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const STATUS_STYLES = {
  available: {
    label: 'Available',
    card: 'border-emerald-200 bg-emerald-50/40',
    badge: 'bg-emerald-100 text-emerald-800',
  },
  reserved: {
    label: 'Reserved',
    card: 'border-amber-200 bg-amber-50/40',
    badge: 'bg-amber-100 text-amber-800',
  },
  seated: {
    label: 'Seated',
    card: 'border-indigo-200 bg-indigo-50/40',
    badge: 'bg-indigo-100 text-indigo-800',
  },
};

export default function HostTab() {
  const [hostPassword, setHostPassword] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [date, setDate] = useState(getTodayDate);
  const [slot, setSlot] = useState('19:00');
  const [floor, setFloor] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [actionId, setActionId] = useState(null);

  const fetchFloor = useCallback(
    async (showLoader = false) => {
      if (!date || !slot || !hostPassword) return;
      if (showLoader) setLoading(true);
      try {
        const res = await axios.get(`${API_BASE}/floor`, {
          params: { date, slot },
          headers: { 'x-host-password': hostPassword },
        });
        setFloor(res.data.floor || []);
        setErrorMsg('');
      } catch (err) {
        if (err.response?.status === 401) {
          setHostPassword('');
          setFloor([]);
          setErrorMsg('Invalid host password. Please try again.');
        } else {
          setErrorMsg(err.response?.data?.error || 'Failed to load floor status.');
        }
      } finally {
        if (showLoader) setLoading(false);
      }
    },
    [date, slot, hostPassword]
  );

  useEffect(() => {
    if (hostPassword) {
      fetchFloor(true);
    }
  }, [fetchFloor, hostPassword]);

  useEffect(() => {
    if (!hostPassword) return;
    const socket = io(SOCKET_URL);

    socket.on('floorUpdated', () => {
      fetchFloor(false);
    });

    socket.on('connect', () => {
      fetchFloor(false);
    });

    return () => {
      socket.disconnect();
    };
  }, [fetchFloor, hostPassword]);

  const handleAction = async (reservationId, action) => {
    setActionId(reservationId);
    setErrorMsg('');
    try {
      await axios.patch(
        `${API_BASE}/reservations/${reservationId}/${action}`,
        {},
        { headers: { 'x-host-password': hostPassword } }
      );
      await fetchFloor(false);
    } catch (err) {
      if (err.response?.status === 401) {
        setHostPassword('');
        setFloor([]);
        setErrorMsg('Invalid host password. Please log in again.');
      } else {
        setErrorMsg(err.response?.data?.error || `Failed to ${action} reservation.`);
      }
    } finally {
      setActionId(null);
    }
  };

  if (!hostPassword) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!passwordInput.trim()) return;
          setErrorMsg('');
          setHostPassword(passwordInput);
        }}
        className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 max-w-md mx-auto space-y-4"
      >
        <h2 className="text-lg font-semibold text-slate-800">Host Access</h2>
        <p className="text-sm text-slate-500">Enter the host password to view and manage the floor.</p>
        {errorMsg && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-sm text-rose-800">
            {errorMsg}
          </div>
        )}
        <input
          type="password"
          placeholder="Host password"
          value={passwordInput}
          onChange={(e) => setPasswordInput(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          className="w-full px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 cursor-pointer"
        >
          Unlock Host View
        </button>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      {/* Date & Slot Selectors */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Time Slot</label>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {TIME_SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="text-xs text-slate-500">Live updates</div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* Floor Grid */}
      {loading ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
          Loading floor status...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {floor.map((table) => {
            const style = STATUS_STYLES[table.status] || STATUS_STYLES.available;
            const res = table.reservation;
            const isBusy = res && actionId === res._id;

            return (
              <div
                key={table._id}
                className={`p-4 rounded-xl border shadow-sm flex flex-col justify-between gap-4 ${style.card}`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-slate-900">
                      Table {table.number}
                    </h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${style.badge}`}>
                      {style.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Capacity: {table.capacity} guests</p>

                  {res && (
                    <div className="mt-3 pt-3 border-t border-slate-200/70 text-sm text-slate-700">
                      <div className="font-medium">{res.guestName}</div>
                      <div className="text-xs text-slate-500">Party of {res.partySize}</div>
                    </div>
                  )}
                </div>

                {res && (
                  <div className="flex gap-2">
                    {table.status === 'reserved' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleAction(res._id, 'arrive')}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
                      >
                        Arrived
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleAction(res._id, 'clear')}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-slate-700 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
