const STATUS_CONFIG = {
  available: { label: 'Available', classes: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  reserved: { label: 'Reserved', classes: 'bg-amber-100 text-amber-800 border-amber-200' },
  seated: { label: 'Seated', classes: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  cleared: { label: 'Cleared', classes: 'bg-slate-100 text-slate-700 border-slate-200' },
  cancelled: { label: 'Cancelled', classes: 'bg-rose-100 text-rose-800 border-rose-200' },
  no_show: { label: 'No-Show', classes: 'bg-rose-100 text-rose-800 border-rose-200' },
  disabled: { label: 'Disabled', classes: 'bg-slate-200 text-slate-700 border-slate-300' },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || {
    label: status,
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
}
