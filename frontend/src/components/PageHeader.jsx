import { usePreferences } from '../preferences'
export default function PageHeader({ title, description, children }) {
  const { t } = usePreferences()
  return <header className="page-heading">
    <div>
      <h1 className="h3 mb-1">{t(title)}</h1>
      {description && <p className="text-secondary mb-0">{t(description)}</p>}
    </div>
    {children}
  </header>
}
