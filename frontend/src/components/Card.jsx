export default function Card({ children, className = '' }) {
  return (
    <div className={`bg-white rounded-2xl border border-border-warm shadow-sm p-5 ${className}`}>
      {children}
    </div>
  );
}
