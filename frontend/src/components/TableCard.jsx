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
  disabled: {
    label: 'Disabled',
    card: 'border-slate-200 bg-slate-100 opacity-60',
    badge: 'bg-slate-200 text-slate-600',
  },
};

export default function TableCard({ table, isBusy, onAction }) {
  const style = STATUS_STYLES[table.status] || STATUS_STYLES.available;
  const res = table.reservation;

  return (
    <div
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
        <div className="flex flex-wrap gap-2">
          {table.status === 'reserved' && (
            <>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onAction(res._id, 'arrive')}
                className="flex-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
              >
                Arrived
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onAction(res._id, 'no-show')}
                className="flex-1 px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-medium hover:bg-amber-700 disabled:opacity-50 cursor-pointer"
              >
                No-Show
              </button>
            </>
          )}
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onAction(res._id, 'clear')}
            className="flex-1 px-3 py-1.5 rounded-lg bg-slate-700 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}
