import { useState, useEffect, useCallback } from 'react';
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
import StatusBanner from '../components/StatusBanner';
import TableCard from '../components/TableCard';

const TIME_SLOTS = ['17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];

function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function HostPage() {
  const [date, setDate] = useState(getTodayDate);
  const [slot, setSlot] = useState('19:00');
  const [floor, setFloor] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [actionId, setActionId] = useState(null);

  // Walk-in state
  const [walkInTableId, setWalkInTableId] = useState('');
  const [walkInName, setWalkInName] = useState('');
  const [walkInSize, setWalkInSize] = useState(2);

  // Search state
  const [searchDate, setSearchDate] = useState('');
  const [searchName, setSearchName] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  // Table management state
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
    <div className="space-y-6">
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

      <StatusBanner type="success" message={successMsg} />
      <StatusBanner type="error" message={errorMsg} />

      {loading ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
          Loading floor status...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {floor.map((table) => (
            <TableCard
              key={table._id}
              table={table}
              isBusy={Boolean(table.reservation && actionId === table.reservation._id)}
              onAction={handleAction}
            />
          ))}
        </div>
      )}

      {/* Walk-In Form */}
      <form
        onSubmit={handleWalkIn}
        className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-3"
      >
        <h2 className="text-base font-semibold text-slate-800">Seat Walk-In ({date} at {slot})</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select
            value={walkInTableId}
            onChange={(e) => setWalkInTableId(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="">Select available table</option>
            {availableTables.map((t) => (
              <option key={t._id} value={t._id}>
                Table {t.number} (cap {t.capacity})
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            max={12}
            value={walkInSize}
            onChange={(e) => setWalkInSize(e.target.value)}
            placeholder="Party size"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={walkInName}
            onChange={(e) => setWalkInName(e.target.value)}
            placeholder="Guest name"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 cursor-pointer"
          >
            Seat Walk-In
          </button>
        </div>
      </form>

      {/* Search Reservations */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-3">
        <h2 className="text-base font-semibold text-slate-800">Search Reservations</h2>
        <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="date"
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            placeholder="Guest name"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm font-medium hover:bg-slate-900 cursor-pointer"
          >
            Search
          </button>
        </form>
        {searchResults.length > 0 && (
          <div className="space-y-2 pt-2">
            {searchResults.map((r) => (
              <div key={r._id} className="text-sm p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
                <span>
                  <strong>{r.guestName}</strong> — Table {r.tableId?.number ?? '?'} ({r.partySize} guests)
                </span>
                <span className="text-slate-600">
                  {r.date} {r.slot} · {r.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Manage Tables */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-4">
        <h2 className="text-base font-semibold text-slate-800">Manage Tables</h2>
        <form onSubmit={handleAddTable} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="number"
            min={1}
            required
            value={newTableNum}
            onChange={(e) => setNewTableNum(e.target.value)}
            placeholder="Table number"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={1}
            required
            value={newTableCap}
            onChange={(e) => setNewTableCap(e.target.value)}
            placeholder="Capacity"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 cursor-pointer"
          >
            Add Table
          </button>
        </form>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {tables.map((t) => (
            <div
              key={t._id}
              className="p-3 rounded-lg border border-slate-200 flex items-center justify-between text-sm"
            >
              <div>
                <div className="font-medium">Table {t.number}</div>
                <div className="text-xs text-slate-500">Cap: {t.capacity}</div>
              </div>
              <button
                type="button"
                onClick={() => handleToggleTable(t)}
                className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                  t.enabled
                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                    : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                }`}
              >
                {t.enabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
