export default function StatCard({ label, value, description }) {
  return <div className="card h-100 border-0 shadow-sm">
    <div className="card-body">
      <p className="small text-secondary mb-2">{label}</p>
      <p className="h3 text-success text-break mb-2">{value}</p>
      <p className="small text-secondary mb-0">{description}</p>
    </div>
  </div>
}
