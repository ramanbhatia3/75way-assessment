import { motion } from 'motion/react';
import StatusBadge from './StatusBadge';
import Button from './Button';

const CARD_BG = {
  available: 'border-emerald-200 bg-emerald-50/40',
  reserved: 'border-amber-200 bg-amber-50/40',
  seated: 'border-rose-200 bg-rose-50/40',
  disabled: 'border-stone-200 bg-stone-100 opacity-65',
};

export default function TableCard({ table, isBusy, onAction, index = 0 }) {
  const res = table.reservation;
  const cardStyle = CARD_BG[table.status] || CARD_BG.available;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.2) }}
      className={`p-4 rounded-2xl border shadow-sm flex flex-col justify-between gap-4 ${cardStyle}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-ink">
            Table {table.number}
          </h3>
          <StatusBadge status={table.status} />
        </div>
        <p className="text-xs text-muted mt-1">Capacity: {table.capacity} guests</p>

        {res && (
          <div className="mt-3 pt-3 border-t border-border-warm text-sm text-ink">
            <div className="font-medium">{res.guestName}</div>
            <div className="text-xs text-muted">Party of {res.partySize}</div>
          </div>
        )}
      </div>

      {res && (
        <div className="flex flex-wrap gap-2">
          {table.status === 'reserved' && (
            <>
              <Button
                variant="primary"
                disabled={isBusy}
                onClick={() => onAction(res._id, 'arrive')}
                className="flex-1 text-xs px-3"
              >
                Arrived
              </Button>
              <Button
                variant="warning"
                disabled={isBusy}
                onClick={() => onAction(res._id, 'no-show')}
                className="flex-1 text-xs px-3"
              >
                No-Show
              </Button>
            </>
          )}
          <Button
            variant="secondary"
            disabled={isBusy}
            onClick={() => onAction(res._id, 'clear')}
            className="flex-1 text-xs px-3"
          >
            Clear
          </Button>
        </div>
      )}
    </motion.div>
  );
}
