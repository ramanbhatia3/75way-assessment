import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';
const TIME_SLOTS = ['17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];

function getTodayDate() {
  return new Date().toISOString().split('T')[0];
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
  const [date, setDate] = useState(getTodayDate);
  const [slot, setSlot] = useState('19:00');
  const [floor, setFloor] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [actionId, setActionId] = useState(null);

  const fetchFloor = useCallback(
    async (showLoader = false) => {
      if (!date || !slot) return;
      if (showLoader) setLoading(true);
      try {
        const res = await axios.get(`${API_BASE}/floor`, {
          params: { date, slot },
        });
        setFloor(res.data.floor || []);
        setErrorMsg('');
      } catch (err) {
        setErrorMsg(err.response?.data?.error || 'Failed to load floor status.');
      } finally {
        if (showLoader) setLoading(false);
      }
    },
    [date, slot]
  );

  useEffect(() => {
    fetchFloor(true);
    const interval = setInterval(() => {
      fetchFloor(false);
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchFloor]);

  const handleAction = async (reservationId, action) => {
    setActionId(reservationId);
    setErrorMsg('');
    try {
      await axios.patch(`${API_BASE}/reservations/${reservationId}/${action}`);
      await fetchFloor(false);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || `Failed to ${action} reservation.`);
    } finally {
      setActionId(null);
    }
  };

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

          <div className="text-xs text-slate-500">Auto-refreshes every 5s</div>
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
