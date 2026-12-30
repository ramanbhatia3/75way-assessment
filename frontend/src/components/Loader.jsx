export default function Loader({ message = 'Loading...' }) {
  return (
    <div className="space-y-4 py-6" role="status" aria-label={message}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-border-warm p-5 space-y-3 animate-pulse"
          >
            <div className="flex justify-between items-center">
              <div className="h-4 w-20 bg-stone-200 rounded" />
              <div className="h-5 w-16 bg-stone-200 rounded-full" />
            </div>
            <div className="h-3 w-28 bg-stone-100 rounded" />
          </div>
        ))}
      </div>
      <p className="text-center text-xs text-muted">{message}</p>
    </div>
  );
}
