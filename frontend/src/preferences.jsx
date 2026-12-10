import { createContext, useContext, useEffect, useState } from 'react'

const PreferencesContext = createContext(null)

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('repairflow.theme') === 'dark' ? 'dark' : 'light')

  useEffect(() => {
    document.documentElement.dataset.bsTheme = theme
    localStorage.setItem('repairflow.theme', theme)
  }, [theme])

  return <PreferencesContext.Provider value={{ theme, setTheme }}>
    {children}
  </PreferencesContext.Provider>
}

export const usePreferences = () => useContext(PreferencesContext)
