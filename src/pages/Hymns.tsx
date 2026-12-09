import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Fuse from 'fuse.js'
import { loadHymns } from '../lib/data'
import type { Hymn, Category } from '../lib/types'

export default function Hymns() {
  const [params, setParams] = useSearchParams()
  const [hymns, setHymns] = useState<Hymn[]>([])
  const [cats, setCats] = useState<Category[]>([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'alpha' | 'topical'>('topical')
  const [letter, setLetter] = useState('')
  const activeCat = Number(params.get('category') || 0)

  useEffect(() => { loadHymns().then(d => { setHymns(d.hymns); setCats(d.categories) }).finally(() => setLoading(false)) }, [])

  const filtered = useMemo(() => {
    let list = hymns
    if (activeCat) list = list.filter(h => h.categoryId === activeCat)
    if (view === 'alpha' && letter) list = list.filter(h => h.title.trim().toUpperCase().startsWith(letter))
    const t = q.trim()
    if (t) {
      if (/^\d+$/.test(t)) list = list.filter(h => String(h.number).includes(t))
      else {
        const f = new Fuse(list, { keys: ['number', 'title', 'firstLine'], threshold: 0.32, ignoreLocation: true, minMatchCharLength: 2 })
        list = f.search(t, { limit: 200 }).map(r => r.item)
      }
    }
    return view === 'alpha' ? [...list].sort((a, b) => a.title.localeCompare(b.title)) : list
  }, [hymns, activeCat, q, view, letter])

  const setCat = (id: number) => { const next = new URLSearchParams(params); if (id) next.set('category', String(id)); else next.delete('category'); setParams(next) }

  return <div className="mx-auto max-w-2xl">
    <div className="flex items-center justify-between gap-3">
      <h1 className="text-[24px] font-bold text-fg">Index</h1>
      <Link to="/hymns/number" className="icon-btn no-underline" aria-label="Number search">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      </Link>
    </div>

    <div className="mt-5 flex border-b border-line pb-2">
      <button onClick={() => setView('alpha')} className={`flex-1 text-center text-[18px] font-medium ${view === 'alpha' ? 'text-accent' : 'text-muted'}`}>Alphabetical</button>
      <button onClick={() => setView('topical')} className={`flex-1 text-center text-[18px] font-medium ${view === 'topical' ? 'text-accent' : 'text-muted'}`}>Topical</button>
    </div>

    {view === 'topical' && <div className="hide-scrollbar mt-3 flex gap-4 overflow-x-auto pb-2">
      {cats.map(c => <button key={c.id} onClick={() => setCat(activeCat === c.id ? 0 : c.id)} className={`whitespace-nowrap text-[13px] font-medium ${activeCat === c.id ? 'text-accent' : 'text-muted'}`}>{c.name}({c.start}-{c.end})</button>)}
    </div>}

    {view === 'alpha' && <div className="hide-scrollbar mt-3 flex gap-3 overflow-x-auto border-b border-line pb-2">
      <button onClick={() => setLetter('')} className={`text-[15px] font-medium ${letter === '' ? 'text-accent' : 'text-muted'}`}>All</button>
      {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => (
        <button key={l} onClick={() => setLetter(letter === l ? '' : l)} className={`text-[15px] font-medium ${letter === l ? 'text-accent' : 'text-muted'}`}>{l}</button>
      ))}
    </div>}

    <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search title, number or lyric…" className="mt-4 h-11 w-full rounded-[10px] border border-line bg-surface px-4 text-[15px] text-fg outline-none placeholder:text-muted focus:border-accent/50" />

    <p className="mt-3 text-[12px] text-muted">{loading ? 'Loading…' : `${filtered.length} hymns`}</p>

    <div className="mt-3 space-y-2 pb-4">
      {filtered.slice(0, 300).map(h => (
        <Link key={h.number} to={`/hymns/${h.number}`} className="flex min-h-[64px] items-center justify-between gap-3 rounded-[10px] bg-surface px-4 py-3 no-underline">
          <span className="min-w-0 text-[16px] leading-snug text-fg">
            <span className="block truncate">{h.title}</span>
            <span className="mt-0.5 block text-[13px] text-muted">FTH {h.number}</span>
          </span>
          <span className="shrink-0 text-[12px] text-muted">{h.category}</span>
        </Link>
      ))}
      {!loading && filtered.length === 0 && <div className="py-10 text-center text-muted">No hymns found.</div>}
      {filtered.length > 300 && <p className="py-4 text-center text-sm text-muted">Showing first 300 results. Refine your search.</p>}
    </div>
  </div>
}