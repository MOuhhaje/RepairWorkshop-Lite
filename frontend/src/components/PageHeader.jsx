export default function PageHeader({ title, description, children }) {
  return <header className="page-heading">
    <div>
      <h1 className="h3 mb-1">{title}</h1>
      {description && <p className="text-secondary mb-0">{description}</p>}
    </div>
    {children}
  </header>
}
