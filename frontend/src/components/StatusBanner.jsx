export default function StatusBanner({ type = 'error', message }) {
  if (!message) return null;

  const styles =
    type === 'success'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
      : 'bg-rose-50 border-rose-200 text-rose-800';

  return (
    <div className={`rounded-lg border p-4 text-sm ${styles}`}>
      {message}
    </div>
  );
}
