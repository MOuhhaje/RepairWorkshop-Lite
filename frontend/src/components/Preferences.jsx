import { usePreferences } from '../preferences'

export default function Preferences() {
  const { theme, setTheme, language, setLanguage, t } = usePreferences()
  return <div className="d-flex align-items-center flex-wrap gap-2">
    <select className="form-select form-select-sm w-auto" aria-label={t('Langue')} value={language} onChange={event => setLanguage(event.target.value)}>
      <option value="fr">Français</option>
      <option value="en">English</option>
      <option value="ar">العربية</option>
    </select>
    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      {t(theme === 'dark' ? 'Mode clair' : 'Mode sombre')}
    </button>
  </div>
}
