import { useEffect } from 'react';

export default function Toast({ type = 'success', message, onClose }) {
  useEffect(() => {
    if (!message || !onClose) return;
    const timer = setTimeout(onClose, 4500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const styles =
    type === 'success'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
      : 'bg-rose-50 border-rose-200 text-rose-800';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`rounded-xl border p-4 text-sm flex items-center justify-between gap-3 ${styles}`}
    >
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg hover:bg-black/5 cursor-pointer"
        >
          ✕
        </button>
      )}
    </div>
  );
}
