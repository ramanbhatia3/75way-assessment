import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { Users, Calendar, Clock } from 'lucide-react';
import {
  getAvailability,
  createReservation,
  getMyReservations,
  cancelReservation,
} from '../services/api';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';
import Toast from '../components/Toast';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';

const TIME_SLOTS = ['17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];

function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function GuestPage({ user, section = 'book' }) {
  const showBook = section === 'book';
  const showBookings = section === 'bookings';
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
    if (showBook) {
      fetchAvailability();
    }
  }, [fetchAvailability, showBook]);

  useEffect(() => {
    if (showBookings) {
      fetchMyBookings();
    }
  }, [fetchMyBookings, showBookings]);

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
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {showBook && (
        <>
          <Card>
            <h2 className="text-lg font-semibold text-ink mb-4">Find a Table</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setSuccessMsg('');
            }}
          />
          <Select
            label="Time Slot"
            value={slot}
            options={TIME_SLOTS}
            onChange={(e) => {
              setSlot(e.target.value);
              setSuccessMsg('');
            }}
          />
          <Input
            label="Party Size"
            type="number"
            min={1}
            max={12}
            value={partySize}
            onChange={(e) => {
              setPartySize(Math.max(1, Number(e.target.value) || 1));
              setSuccessMsg('');
            }}
          />
        </div>
      </Card>

      <Toast type="success" message={successMsg} onClose={() => setSuccessMsg('')} />
      <Toast type="error" message={errorMsg} onClose={() => setErrorMsg('')} />

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-ink">Available Tables</h2>
          <span className="text-xs font-medium text-muted">
            {loading ? 'Checking...' : `${tables.length} available`}
          </span>
        </div>

        {loading ? (
          <Loader message="Loading available tables..." />
        ) : tables.length === 0 ? (
          <EmptyState
            title="No tables available"
            description={`No tables available for ${partySize} guests on ${date} at ${slot}.`}
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {tables.map((table, idx) => {
              const isSelected = selectedTable?._id === table._id;
              return (
                <motion.button
                  key={table._id}
                  type="button"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: Math.min(idx * 0.03, 0.2) }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setSelectedTable(table);
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className={`min-h-[84px] p-4 rounded-2xl border text-left transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest ${
                    isSelected
                      ? 'border-forest bg-emerald-50/70 ring-2 ring-forest shadow-sm'
                      : 'border-border-warm hover:border-forest/40 hover:bg-stone-50'
                  }`}
                >
                  <div className="text-base font-semibold text-ink">
                    Table {table.number}
                  </div>
                  <div className="text-xs text-muted mt-1 inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    Capacity: {table.capacity}
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </Card>

      {selectedTable && (
        <motion.form
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          onSubmit={handleConfirm}
          className="bg-white p-5 rounded-2xl shadow-sm border border-forest/30 space-y-4"
        >
          <h3 className="text-base font-semibold text-ink">
            Confirm Booking — Table {selectedTable.number} ({date} at {slot}, {partySize} guests)
          </h3>
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            <div className="flex-1">
              <Input
                label="Guest Name"
                type="text"
                placeholder="Enter guest name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Booking...' : 'Confirm Reservation'}
            </Button>
          </div>
        </motion.form>
      )}
        </>
      )}

      {showBookings && user && (
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold text-ink">My Upcoming Bookings</h2>
          {myBookings.length === 0 ? (
            <p className="text-sm text-muted">You have no upcoming bookings.</p>
          ) : (
            <div className="space-y-2">
              {myBookings.map((b) => (
                <div
                  key={b._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-border-warm bg-cream/60"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-ink">
                        Table {b.tableId?.number ?? '?'}
                      </span>
                      <StatusBadge status={b.status} />
                    </div>
                    <div className="text-xs text-muted flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        {b.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {b.slot}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" aria-hidden="true" />
                        {b.partySize} guests
                      </span>
                    </div>
                  </div>
                  {b.status === 'reserved' && (
                    <Button
                      variant="danger"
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
                      className="self-start sm:self-auto text-xs px-3"
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </motion.div>
  );
}
