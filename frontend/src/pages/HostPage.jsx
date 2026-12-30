import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import {
  getFloor,
  arriveReservation,
  clearReservation,
  noShowReservation,
  createWalkIn,
  searchReservations,
  getTables,
  createTable,
  updateTable,
} from '../services/api';
import { createSocket } from '../services/socket';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';
import Toast from '../components/Toast';
import Loader from '../components/Loader';
import TableCard from '../components/TableCard';
import StatusBadge from '../components/StatusBadge';

const TIME_SLOTS = ['17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];

function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function HostPage({ section = 'floor' }) {
  const showFloor = section === 'floor';
  const showReservations = section === 'reservations';
  const showTables = section === 'tables';
  const [date, setDate] = useState(getTodayDate);
  const [slot, setSlot] = useState('19:00');
  const [floor, setFloor] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [actionId, setActionId] = useState(null);

  const [walkInTableId, setWalkInTableId] = useState('');
  const [walkInName, setWalkInName] = useState('');
  const [walkInSize, setWalkInSize] = useState(2);

  const [searchDate, setSearchDate] = useState('');
  const [searchName, setSearchName] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  const [tables, setTables] = useState([]);
  const [newTableNum, setNewTableNum] = useState('');
  const [newTableCap, setNewTableCap] = useState(4);

  const fetchFloor = useCallback(
    async (showLoader = false) => {
      if (!date || !slot) return;
      if (showLoader) setLoading(true);
      try {
        const res = await getFloor({ date, slot });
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

  const fetchTables = useCallback(async () => {
    try {
      const res = await getTables();
      setTables(res.data.tables || []);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchFloor(true);
    fetchTables();
  }, [fetchFloor, fetchTables]);

  useEffect(() => {
    const socket = createSocket();

    socket.on('floorUpdated', () => {
      fetchFloor(false);
    });

    socket.on('connect', () => {
      fetchFloor(false);
    });

    return () => {
      socket.disconnect();
    };
  }, [fetchFloor]);

  const handleAction = async (reservationId, action) => {
    setActionId(reservationId);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      if (action === 'arrive') {
        await arriveReservation(reservationId);
      } else if (action === 'no-show') {
        await noShowReservation(reservationId);
      } else {
        await clearReservation(reservationId);
      }
      await fetchFloor(false);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || `Failed to ${action} reservation.`);
    } finally {
      setActionId(null);
    }
  };

  const handleWalkIn = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!walkInTableId || !walkInName.trim()) {
      setErrorMsg('Select an available table and enter guest name for walk-in.');
      return;
    }
    try {
      await createWalkIn({
        tableId: walkInTableId,
        date,
        slot,
        partySize: Number(walkInSize),
        guestName: walkInName.trim(),
      });
      setWalkInName('');
      setWalkInTableId('');
      setSuccessMsg('Walk-in party seated.');
      fetchFloor(false);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to seat walk-in.');
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await searchReservations({ date: searchDate, name: searchName });
      setSearchResults(res.data.reservations || []);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Search failed.');
    }
  };

  const handleAddTable = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await createTable({ number: Number(newTableNum), capacity: Number(newTableCap) });
      setNewTableNum('');
      setSuccessMsg('Table added.');
      fetchTables();
      fetchFloor(false);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to add table.');
    }
  };

  const handleToggleTable = async (table) => {
    setErrorMsg('');
    try {
      await updateTable(table._id, { enabled: !table.enabled });
      fetchTables();
      fetchFloor(false);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to update table.');
    }
  };

  const availableTables = floor.filter((t) => t.status === 'available');

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {(showFloor || showReservations) && (
        <Card>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              <Input
                label="Date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
              <Select
                label="Time Slot"
                value={slot}
                options={TIME_SLOTS}
                onChange={(e) => setSlot(e.target.value)}
              />
            </div>
            {showFloor && (
              <div className="text-xs font-medium text-forest inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live updates
              </div>
            )}
          </div>
        </Card>
      )}

      <Toast type="success" message={successMsg} onClose={() => setSuccessMsg('')} />
      <Toast type="error" message={errorMsg} onClose={() => setErrorMsg('')} />

      {showFloor && (loading ? (
        <Loader message="Loading floor status..." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {floor.map((table, idx) => (
            <TableCard
              key={table._id}
              index={idx}
              table={table}
              isBusy={Boolean(table.reservation && actionId === table.reservation._id)}
              onAction={handleAction}
            />
          ))}
        </div>
      ))}

      {showReservations && (
        <>
          <Card>
        <form onSubmit={handleWalkIn} className="space-y-3">
          <h2 className="text-base font-semibold text-ink">
            Seat Walk-In ({date} at {slot})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <Select
              label="Table"
              value={walkInTableId}
              onChange={(e) => setWalkInTableId(e.target.value)}
            >
              <option value="">Select available table</option>
              {availableTables.map((t) => (
                <option key={t._id} value={t._id}>
                  Table {t.number} (cap {t.capacity})
                </option>
              ))}
            </Select>
            <Input
              label="Party Size"
              type="number"
              min={1}
              max={12}
              value={walkInSize}
              onChange={(e) => setWalkInSize(e.target.value)}
            />
            <Input
              label="Guest Name"
              type="text"
              value={walkInName}
              onChange={(e) => setWalkInName(e.target.value)}
              placeholder="Guest name"
            />
            <Button type="submit">Seat Walk-In</Button>
          </div>
        </form>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-base font-semibold text-ink">Search Reservations</h2>
        <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <Input
            label="Date"
            type="date"
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
          />
          <Input
            label="Guest Name"
            type="text"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            placeholder="Guest name"
          />
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>
        {searchResults.length > 0 && (
          <div className="space-y-2 pt-2">
            {searchResults.map((r) => (
              <div
                key={r._id}
                className="text-sm p-3 rounded-xl bg-cream/60 border border-border-warm flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <span>
                  <strong>{r.guestName}</strong> — Table {r.tableId?.number ?? '?'} ({r.partySize} guests)
                </span>
                <div className="flex items-center gap-2 text-xs text-muted">
                  <span>
                    {r.date} {r.slot}
                  </span>
                  <StatusBadge status={r.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
        </>
      )}

      {showTables && (
        <Card className="space-y-4">
        <h2 className="text-base font-semibold text-ink">Manage Tables</h2>
        <form onSubmit={handleAddTable} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <Input
            label="Table Number"
            type="number"
            min={1}
            required
            value={newTableNum}
            onChange={(e) => setNewTableNum(e.target.value)}
            placeholder="Table number"
          />
          <Input
            label="Capacity"
            type="number"
            min={1}
            required
            value={newTableCap}
            onChange={(e) => setNewTableCap(e.target.value)}
            placeholder="Capacity"
          />
          <Button type="submit">Add Table</Button>
        </form>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {tables.map((t) => (
            <div
              key={t._id}
              className="p-3 rounded-xl border border-border-warm flex items-center justify-between text-sm bg-cream/40"
            >
              <div>
                <div className="font-medium text-ink">Table {t.number}</div>
                <div className="text-xs text-muted">Cap: {t.capacity}</div>
              </div>
              <button
                type="button"
                onClick={() => handleToggleTable(t)}
                className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  t.enabled
                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                    : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                }`}
              >
                {t.enabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          ))}
        </div>
      </Card>
      )}
    </motion.div>
  );
}
