import { languages, translate } from './translations'
import api from './api'
import { createContext, useContext, useEffect, useState } from 'react'

const PreferencesContext = createContext(null)

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('repairflow.theme') === 'dark' ? 'dark' : 'light')

  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('repairflow.language')
    return languages.includes(saved) ? saved : 'fr'
  })

  useEffect(() => {
    document.documentElement.dataset.bsTheme = theme
    localStorage.setItem('repairflow.theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    api.defaults.headers.common['Accept-Language'] = language
    localStorage.setItem('repairflow.language', language)
  }, [language])

  const t = text => translate(language, text)
  return <PreferencesContext.Provider value={{ theme, setTheme, language, setLanguage, t }}>
    {children}
  </PreferencesContext.Provider>
}

export const usePreferences = () => useContext(PreferencesContext)
