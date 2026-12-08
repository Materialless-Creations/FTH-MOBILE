import { createContext, useContext } from 'react'
import type { Prefs } from './types'
export const PrefsContext = createContext<{ prefs: Prefs; setPrefs: (p: Prefs | ((p: Prefs) => Prefs)) => void }>({
  prefs: { theme: 'dark', fontSize: 19 }, setPrefs: () => {}
})
export const usePrefs = () => useContext(PrefsContext)
