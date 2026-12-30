import { CheckCircle2, Clock, Utensils, XCircle, Ban } from 'lucide-react';

const STATUS_CONFIG = {
  available: {
    label: 'Available',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Icon: CheckCircle2,
  },
  reserved: {
    label: 'Reserved',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    Icon: Clock,
  },
  seated: {
    label: 'Seated',
    classes: 'bg-rose-50 text-rose-800 border-rose-200',
    Icon: Utensils,
  },
  cleared: {
    label: 'Cleared',
    classes: 'bg-stone-100 text-stone-700 border-stone-200',
    Icon: CheckCircle2,
  },
  cancelled: {
    label: 'Cancelled',
    classes: 'bg-rose-50 text-rose-800 border-rose-200',
    Icon: XCircle,
  },
  no_show: {
    label: 'No-Show',
    classes: 'bg-rose-50 text-rose-800 border-rose-200',
    Icon: XCircle,
  },
  disabled: {
    label: 'Disabled',
    classes: 'bg-stone-200 text-stone-700 border-stone-300',
    Icon: Ban,
  },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || {
    label: status,
    classes: 'bg-stone-100 text-stone-700 border-stone-200',
    Icon: Clock,
  };
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${cfg.classes}`}
    >
      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
      {cfg.label}
    </span>
  );
}
