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
  const [view, setView] = useState<'category' | 'alpha'>('category')
  const activeCat = Number(params.get('category') || 0)

  useEffect(() => { loadHymns().then(d => { setHymns(d.hymns); setCats(d.categories) }).finally(() => setLoading(false)) }, [])

  const fuse = useMemo(() => new Fuse(hymns, { keys: [{name:'number',weight:2},{name:'title',weight:1.6},{name:'firstLine',weight:1.2}], threshold: 0.32, ignoreLocation: true, minMatchCharLength: 2 }), [hymns])
  const filtered = useMemo(() => {
    let list = hymns
    if (activeCat) list = list.filter(h => h.categoryId === activeCat)
    const t = q.trim()
    if (!t) {
      const base = list
      return view === 'alpha' ? [...base].sort((a, b) => a.title.localeCompare(b.title)) : base
    }
    if (/^\d+$/.test(t)) return list.filter(h => String(h.number).includes(t) || h.number === Number(t))
    // search within category subset
    const f = new Fuse(list, { keys: ['number','title','firstLine'], threshold: 0.32, ignoreLocation: true, minMatchCharLength: 2 })
    const res = f.search(t, { limit: 200 }).map(r => r.item)
    return view === 'alpha' ? [...res].sort((a, b) => a.title.localeCompare(b.title)) : res
  }, [hymns, activeCat, q, fuse, view])

  const setCat = (id: number) => { const next = new URLSearchParams(params); if (id) next.set('category', String(id)); else next.delete('category'); setParams(next) }

  return <div>
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted">Faith Tabernacle Congregation Hymns</p>
        <h1 className="serif mt-2 text-[40px] font-semibold leading-tight text-fg sm:text-[52px]">The Hymnal</h1>
        <p className="mt-2 text-[14px] text-muted">{loading ? 'Loading…' : `${filtered.length} of ${hymns.length} hymns`}</p>
      </div>
      <div className="w-full sm:max-w-sm">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search number, title, or lyric…" className="h-12 w-full rounded-[14px] border border-line bg-surface px-4 text-[15px] text-fg outline-none placeholder:text-muted focus:border-accent/50" />
      </div>
    </div>

    <div className="mb-4 flex flex-wrap items-center gap-2">
      <button onClick={() => setView('category')} className={`pill-topic ${view==='category'?'active':''}`}>By category</button>
      <button onClick={() => setView('alpha')} className={`pill-topic ${view==='alpha'?'active':''}`}>A–Z</button>
    </div>
    <div className="hide-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
      <button onClick={() => setCat(0)} className={`pill-topic ${activeCat===0?'active':''}`}>All hymns</button>
      {cats.map(c => <button key={c.id} onClick={() => setCat(c.id)} className={`pill-topic ${activeCat===c.id?'active':''}`}>{c.name}</button>)}
    </div>

    <div className="grid gap-3">
      {filtered.slice(0, 300).map(h => (
        <Link key={h.number} to={`/hymns/${h.number}`} className="card flex items-start gap-4 no-underline transition hover:border-accent/30 hover:bg-surface-2/60" style={{ padding: '18px 20px' }}>
          <span className="mt-0.5 w-12 shrink-0 font-mono text-[13px] text-muted">{String(h.number).padStart(3,'0')}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[16px] font-semibold text-fg">{h.title}</span>
            <span className="mt-1 block truncate text-[13px] text-muted">{h.firstLine}</span>
            <span className="mt-2 flex flex-wrap gap-2 text-[11px] text-muted">
              <span className="rounded-full border border-line px-2 py-0.5">{h.category}</span>
              {h.timeSignature && <span className="font-mono">{h.timeSignature}</span>}
              {h.hasChorus && <span>Chorus</span>}
            </span>
          </span>
        </Link>
      ))}
      {!loading && filtered.length === 0 && <div className="card py-10 text-center text-muted">No hymns found.</div>}
      {filtered.length > 300 && <p className="py-4 text-center text-sm text-muted">Showing first 300 results. Refine your search.</p>}
    </div>
  </div>
}
