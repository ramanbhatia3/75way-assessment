export default function Loader({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-sm text-slate-500 gap-3" role="status">
      <div className="w-7 h-7 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      <span>{message}</span>
    </div>
  );
}
