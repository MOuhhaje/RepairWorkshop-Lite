import { usePreferences } from '../preferences'

export default function Preferences() {
  const { theme, setTheme } = usePreferences()
  return <button type="button" className="btn btn-sm btn-outline-secondary"
    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
    {theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
  </button>
}
