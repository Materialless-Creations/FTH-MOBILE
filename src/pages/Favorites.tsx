import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadHymns } from '../lib/data'
import type { Hymn } from '../lib/types'
import { loadFavorites, saveFavorites } from '../lib/store'

export default function Favorites() {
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

  return <div>
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted">Saved on this device</p>
        <h1 className="serif mt-2 text-[40px] font-semibold leading-tight text-fg sm:text-[52px]">Favorites</h1>
        <p className="mt-2 text-[14px] text-muted">{loading ? 'Loading…' : `${favHymns.length} hymn${favHymns.length === 1 ? '' : 's'} saved`}</p>
      </div>
    </div>

    {loading && <div className="card text-center text-muted">Loading…</div>}

    {!loading && favHymns.length === 0 && (
      <div className="card py-12 text-center">
        <p className="serif text-[24px] text-fg">No favorites yet.</p>
        <p className="mt-2 text-[14px] text-muted">Open a hymn and tap the heart to save it here.</p>
        <div className="mt-6"><Link to="/hymns" className="pill-primary no-underline">Browse Hymns</Link></div>
      </div>
    )}

    <div className="grid gap-3">
      {favHymns.map(h => (
        <div key={h.number} className="card flex items-start gap-4" style={{ padding: '18px 20px' }}>
          <Link to={`/hymns/${h.number}`} className="flex min-w-0 flex-1 items-start gap-4 no-underline">
            <span className="mt-0.5 w-12 shrink-0 font-mono text-[13px] text-muted">{String(h.number).padStart(3,'0')}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[16px] font-semibold text-fg">{h.title}</span>
              <span className="mt-1 block truncate text-[13px] text-muted">{h.firstLine}</span>
              <span className="mt-2 flex flex-wrap gap-2 text-[11px] text-muted">
                <span className="rounded-full border border-line px-2 py-0.5">{h.category}</span>
                {h.timeSignature && <span className="font-mono">{h.timeSignature}</span>}
              </span>
            </span>
          </Link>
          <button onClick={() => remove(h.number)} aria-label="Remove favorite" className="shrink-0 cursor-pointer rounded-full border border-line bg-transparent px-3 py-1.5 text-[12px] text-muted hover:text-accent">Remove</button>
        </div>
      ))}
    </div>
  </div>
}