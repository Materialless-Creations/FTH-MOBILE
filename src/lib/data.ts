import { cachedJSON } from './store'
import type { BibleData, HymnData } from './types'

const base = import.meta.env.BASE_URL
export const loadHymns = () => cachedJSON<HymnData>('hymns', `${base}data/hymns.json`)
export const loadBible = () => cachedJSON<BibleData>('bible', `${base}data/bible.json`)
