import { useState, useEffect, useCallback } from 'react';
import {
  getAvailability,
  createReservation,
  getMyReservations,
  cancelReservation,
} from '../services/api';
import StatusBanner from '../components/StatusBanner';

const TIME_SLOTS = ['17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];

function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function GuestPage({ user }) {
  const [date, setDate] = useState(getTodayDate);
  const [slot, setSlot] = useState('19:00');
  const [partySize, setPartySize] = useState(2);

  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [guestName, setGuestName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [myBookings, setMyBookings] = useState([]);

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchMyBookings = useCallback(async () => {
    if (!user) {
      setMyBookings([]);
      return;
    }
    try {
      const res = await getMyReservations();
      setMyBookings(res.data.reservations || []);
    } catch {
      setMyBookings([]);
    }
  }, [user]);

  const fetchAvailability = useCallback(async () => {
    if (!date || !slot || !partySize || partySize < 1) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await getAvailability({ date, slot, partySize });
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

  useEffect(() => {
    fetchMyBookings();
  }, [fetchMyBookings]);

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
      await createReservation({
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
      fetchMyBookings();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Could not complete reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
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

      <StatusBanner type="success" message={successMsg} />
      <StatusBanner type="error" message={errorMsg} />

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

      {user && (
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-3">
          <h2 className="text-lg font-semibold text-slate-800">My Upcoming Bookings</h2>
          {myBookings.length === 0 ? (
            <p className="text-sm text-slate-500">You have no upcoming bookings.</p>
          ) : (
            <div className="space-y-2">
              {myBookings.map((b) => (
                <div
                  key={b._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg border border-slate-200 bg-slate-50"
                >
                  <div className="text-sm">
                    <span className="font-medium text-slate-900">
                      Table {b.tableId?.number ?? '?'}
                    </span>{' '}
                    — {b.date} at {b.slot} ({b.partySize} guests, {b.status})
                  </div>
                  {b.status === 'reserved' && (
                    <button
                      type="button"
                      onClick={async () => {
                        setErrorMsg('');
                        setSuccessMsg('');
                        try {
                          await cancelReservation(b._id);
                          setSuccessMsg('Reservation cancelled.');
                          fetchMyBookings();
                          fetchAvailability();
                        } catch (err) {
                          setErrorMsg(err.response?.data?.error || 'Failed to cancel reservation.');
                        }
                      }}
                      className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 cursor-pointer self-start sm:self-auto"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
