export default function StatCard({ label, value, children }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 truncate text-lg font-semibold tabular-nums">{value}</p>
      {children && <div className="mt-0.5 text-sm">{children}</div>}
    </div>
  )
}
