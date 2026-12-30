import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const TIME_SLOTS = ['17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];

function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function GuestTab() {
  const [date, setDate] = useState(getTodayDate);
  const [slot, setSlot] = useState('19:00');
  const [partySize, setPartySize] = useState(2);

  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [guestName, setGuestName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAvailability = useCallback(async () => {
    if (!date || !slot || !partySize || partySize < 1) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await axios.get(`${API_BASE}/availability`, {
        params: { date, slot, partySize },
      });
      setTables(res.data.tables || []);
      setSelectedTable((prev) =>
        prev && (res.data.tables || []).some((t) => t._id === prev._id) ? prev : null
      );
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to load available tables.');
      setTables([]);
    } finally {
      setLoading(false);
    }
  }, [date, slot, partySize]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!selectedTable) return;
    if (!guestName.trim()) {
      setErrorMsg('Please enter your name to confirm the reservation.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      await axios.post(`${API_BASE}/reservations`, {
        tableId: selectedTable._id,
        date,
        slot,
        partySize: Number(partySize),
        guestName: guestName.trim(),
      });

      setSuccessMsg(
        `Reservation confirmed for ${guestName.trim()} — Table ${selectedTable.number} on ${date} at ${slot} (party of ${partySize}).`
      );
      setGuestName('');
      setSelectedTable(null);
      fetchAvailability();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Could not complete reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Filters */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Find a Table</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setSuccessMsg('');
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Time Slot</label>
            <select
              value={slot}
              onChange={(e) => {
                setSlot(e.target.value);
                setSuccessMsg('');
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {TIME_SLOTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Party Size</label>
            <input
              type="number"
              min={1}
              max={12}
              value={partySize}
              onChange={(e) => {
                setPartySize(Math.max(1, Number(e.target.value) || 1));
                setSuccessMsg('');
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Status Messages */}
      {successMsg && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800">
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* Available Tables Grid */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-800">Available Tables</h2>
          <span className="text-xs text-slate-500">
            {loading ? 'Checking...' : `${tables.length} available`}
          </span>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500 py-6 text-center">Loading available tables...</p>
        ) : tables.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No tables available for {partySize} guests on {date} at {slot}.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {tables.map((table) => {
              const isSelected = selectedTable?._id === table._id;
              return (
                <button
                  key={table._id}
                  type="button"
                  onClick={() => {
                    setSelectedTable(table);
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500'
                      : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-base font-semibold text-slate-900">
                    Table {table.number}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Capacity: {table.capacity} guests
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Booking Confirmation Form */}
      {selectedTable && (
        <form
          onSubmit={handleConfirm}
          className="bg-white p-5 rounded-xl shadow-sm border border-indigo-200 space-y-4"
        >
          <h3 className="text-base font-semibold text-slate-800">
            Confirm Booking — Table {selectedTable.number} ({date} at {slot}, {partySize} guests)
          </h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Enter guest name"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Booking...' : 'Confirm Reservation'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
