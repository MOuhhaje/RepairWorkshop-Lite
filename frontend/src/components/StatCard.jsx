export default function StatCard({ label, value, description }) {
  return <div className="card h-100">
    <div className="card-body p-3 p-md-4">
      <p className="small text-secondary fw-semibold mb-2">{label}</p>
      <p className="stat-value text-break mb-2">{value}</p>
      <p className="small text-secondary mb-0">{description}</p>
    </div>
  </div>
}
