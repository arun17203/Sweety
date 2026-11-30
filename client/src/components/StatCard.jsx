export default function StatCard({ label, value, unit }) {
  const displayValue = value === null || value === undefined ? '--' : value;

  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">
        {displayValue}
        {unit && displayValue !== '--' ? <span className="stat-unit">{unit}</span> : null}
      </div>
    </div>
  );
}
