import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loadHymns } from '../lib/data'
import type { Hymn } from '../lib/types'
import { loadFavorites, saveFavorites } from '../lib/store'
import { ChevronLeft, HeartIcon } from '../components/icons'

export default function Favorites() {
  const nav = useNavigate()
  const [hymns, setHymns] = useState<Hymn[]>([])
  const [favNums, setFavNums] = useState<number[]>(loadFavorites())
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadHymns().then(d => setHymns(d.hymns)).finally(() => setLoading(false)) }, [])

  const favHymns = useMemo(() => {
    const set = new Set(favNums)
    return hymns.filter(h => set.has(h.number)).sort((a, b) => a.number - b.number)
  }, [hymns, favNums])

  const remove = (n: number) => {
    const next = favNums.filter(x => x !== n)
    setFavNums(next)
    saveFavorites(next)
  }

  return <div className="mx-auto max-w-2xl">
    <div className="flex items-center gap-3">
      <button aria-label="Back" onClick={() => nav(-1)} className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-fg"><ChevronLeft /></button>
      <h1 className="text-[24px] font-bold text-fg">Favourites</h1>
    </div>

    {loading && <p className="mt-24 text-center text-[20px] font-medium text-fg">Loading…</p>}

    {!loading && favHymns.length === 0 && (
      <div className="mt-24 flex flex-col items-center text-center">
        <span className="text-fg"><HeartIcon /></span>
        <p className="mt-6 max-w-[312px] text-[20px] font-medium leading-8 text-fg">Your favourite hymns will appear here</p>
        <Link to="/hymns" className="pill-primary mt-8 no-underline">Browse Hymns</Link>
      </div>
    )}

    <div className="mt-4 space-y-2 pb-4">
      {favHymns.map(h => (
        <div key={h.number} className="flex items-center justify-between gap-3 rounded-[10px] px-0 py-2">
          <Link to={`/hymns/${h.number}`} className="min-w-0 flex-1 no-underline">
            <p className="text-[18px] font-bold text-fg">FTH {h.number}</p>
            <p className="mt-0.5 truncate text-[18px] font-normal text-fg">{h.title}</p>
          </Link>
          <button onClick={() => remove(h.number)} aria-label="Remove favourite" className="icon-btn shrink-0">
            <span className="text-accent"><HeartIcon active /></span>
          </button>
        </div>
      ))}
    </div>
  </div>
}