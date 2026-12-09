import { get, set } from 'idb-keyval'
import type { Note, Prefs } from './types'

const PREFS_KEY = 'fth:prefs'
const NOTES_KEY = 'fth:notes'
const HYMNS_KEY = 'fth:hymns-cache'
const BIBLE_KEY = 'fth:bible-cache'

export const defaultPrefs: Prefs = { theme: 'dark', fontSize: 19, lastBible: { bookId: 'jhn', chapter: 3 }, lastHymn: 1 }

export function loadPrefs(): Prefs {
  try { const raw = localStorage.getItem(PREFS_KEY); if (!raw) return defaultPrefs; return { ...defaultPrefs, ...JSON.parse(raw) } }
  catch { return defaultPrefs }
}
export function savePrefs(p: Prefs) { localStorage.setItem(PREFS_KEY, JSON.stringify(p)) }

export async function loadNotes(): Promise<Note[]> {
  try { return (await get<Note[]>(NOTES_KEY)) ?? [] } catch { return [] }
}
export async function saveNotes(notes: Note[]) { await set(NOTES_KEY, notes) }

export async function cachedJSON<T>(key: string, url: string): Promise<T> {
  const cacheKey = key === 'hymns' ? HYMNS_KEY : key === 'bible' ? BIBLE_KEY : `fth:${key}`
  try {
    const cached = await get<T>(cacheKey)
    if (cached) { // refresh in background
      fetch(url).then(r => r.ok ? r.json() : null).then(v => { if (v) set(cacheKey, v) }).catch(() => {})
      return cached
    }
  } catch { /* ignore */ }
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to load ${url}`)
  const data = await res.json() as T
  try { await set(cacheKey, data) } catch { /* quota */ }
  return data
}

export const FAVORITES_KEY = 'fth:favorites'
export function loadFavorites(): number[] {
  try { const raw = localStorage.getItem(FAVORITES_KEY); if (!raw) return []; const arr = JSON.parse(raw); return Array.isArray(arr) ? arr.filter((n: any) => typeof n === 'number') : [] } catch { return [] }
}
export function saveFavorites(nums: number[]) { try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(nums)) } catch { /* ignore */ } }
export function toggleFavorite(n: number): number[] {
  const cur = loadFavorites()
  const next = cur.includes(n) ? cur.filter(x => x !== n) : [...cur, n]
  saveFavorites(next)
  return next
}
export function isFavorite(n: number): boolean { return loadFavorites().includes(n) }
export function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36) }

export function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}
