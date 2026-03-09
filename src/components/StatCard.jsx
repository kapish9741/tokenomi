export default function StatCard({ label, value, children }) {
  return (
    <div className="stat-card">
      <span className="stat-label">{label}</span>
      <div className="stat-value-row">
        <span className="stat-value">{value}</span>
        {children}
      </div>
    </div>
  )
}
