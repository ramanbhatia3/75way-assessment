export default function EmptyState({ title = 'Nothing here', description, action }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-2">
      <h3 className="text-base font-semibold text-slate-800">{title}</h3>
      {description && <p className="text-sm text-slate-500">{description}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
