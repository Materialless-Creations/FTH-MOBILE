import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { loadHymns } from '../lib/data'
import type { Hymn } from '../lib/types'
import { ChevronLeft, ChevronRight } from '../components/icons'
import { usePrefs } from '../lib/prefs-context'
import { isFavorite, toggleFavorite } from '../lib/store'

const PARTS = ['All', 'Sop', 'Alto', 'Tenor', 'Bass', 'ATB'] as const

export default function HymnDetail() {
  const { number } = useParams()
  const n = Number(number || 1)
  const nav = useNavigate()
  const { setPrefs } = usePrefs()
  const [hymns, setHymns] = useState<Hymn[]>([])
  const [part, setPart] = useState<typeof PARTS[number]>('All')
  const [loading, setLoading] = useState(true)
  const [fav, setFav] = useState(false)

  useEffect(() => { loadHymns().then(d => setHymns(d.hymns)).finally(() => setLoading(false)) }, [])
  useEffect(() => { if (n >= 1 && n <= 1000) setPrefs(p => ({ ...p, lastHymn: n })) }, [n, setPrefs])
  useEffect(() => { setFav(isFavorite(n)) }, [n])

  const hymn = useMemo(() => hymns.find(h => h.number === n) ?? null, [hymns, n])
  const prev = n > 1 ? n - 1 : null
  const next = n < 1000 ? n + 1 : null

  const matchesPart = (cue?: string) => {
    if (!cue || part === 'All') return true
    const c = cue.toLowerCase()
    if (part === 'Sop') return /sop|s\/a|sa|all|unison|treble|harmony|women/.test(c)
    if (part === 'Alto') return /alto|atb|s\/a|sa|all|unison|harmony|women/.test(c)
    if (part === 'Tenor') return /tenor|atb|tb|t\/b|all|unison|harmony|men/.test(c)
    if (part === 'Bass') return /bass|atb|tb|t\/b|all|unison|harmony|men/.test(c)
    if (part === 'ATB') return /atb|alto|tenor|bass|tb|t\/b|all|unison|harmony|men/.test(c)
    return true
  }

  if (loading) return <div className="card text-center text-muted">Loading hymn…</div>
  if (!hymn) return <div className="card text-center"><p className="serif text-2xl text-fg">Hymn not found.</p><Link to="/hymns" className="pill-outline mt-4 no-underline">Back to hymnal</Link></div>

  return <div className="mx-auto max-w-4xl">
    <div className="mb-6">
      <Link to={`/hymns?category=${hymn.categoryId}`} className="text-[12px] font-semibold uppercase tracking-[0.16em] text-muted no-underline hover:text-fg">{hymn.category}</Link>
      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-mono text-[13px] text-muted">HYMN {String(hymn.number).padStart(3,'0')}</p>
          <h1 className="serif mt-2 text-[38px] font-semibold leading-[1.08] tracking-[-0.01em] text-fg sm:text-[52px]">{hymn.title}</h1>
          {hymn.subtopic && <p className="mt-2 text-[14px] text-muted">{hymn.subtopic}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {hymn.timeSignature && <span className="inline-flex items-center rounded-full border border-line bg-surface px-3 py-1.5 font-mono text-[12px] text-fg">{hymn.timeSignature}</span>}
          {hymn.keySignature && <span className="inline-flex items-center rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] text-muted">{hymn.keySignature}</span>}
          <button onClick={() => { toggleFavorite(hymn.number); setFav(v => !v) }} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition ${fav ? 'border-accent bg-accent/10 text-accent' : 'border-line bg-surface text-muted hover:text-fg'}`} aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}>
            <span>{fav ? '♥' : '♡'}</span><span>{fav ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>
    </div>

    <div className="mb-5 flex flex-wrap items-center gap-2">
      <span className="mr-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">Part</span>
      {PARTS.map(p => <button key={p} onClick={() => setPart(p)} className={`pill-topic ${part===p?'active':''}`}>{p}</button>)}
    </div>

    <article className="card mx-auto max-w-[760px] px-5 py-8 sm:px-10 sm:py-10">
      <div className="mx-auto max-w-[65ch] reader-text">
        {hymn.stanzas.map((s, si) => (
          <div key={si} className="mb-8 last:mb-0">
            {s.type === 'chorus' && <p className="mb-3 font-sans text-[12px] font-bold uppercase tracking-[0.18em] text-accent">Chorus</p>}
            {s.type === 'refrain' && <p className="mb-3 font-sans text-[12px] font-bold uppercase tracking-[0.18em] text-accent">Refrain</p>}
            {s.type === 'amen' ? <p className="serif italic text-muted">Amen.</p> : (
              <div className={s.type === 'chorus' || s.type === 'refrain' ? 'pl-1' : ''}>
                {s.lines.map((l, li) => {
                  const dim = part !== 'All' && l.cue && !matchesPart(l.cue)
                  const hi = part !== 'All' && l.cue && matchesPart(l.cue)
                  const showNum = s.type === 'verse' && s.number != null && li === 0
                  return <p key={li} className={`mb-1.5 leading-[1.85] ${dim ? 'text-muted/35' : 'text-fg'} ${hi ? 'text-fg' : ''}`}>
                    {showNum && <span className="mr-2 inline-block min-w-[1.1em] select-none font-sans font-bold align-[0.1em]" style={{color:'#E12D39', fontSize:'0.78em'}}>{s.number}.</span>}
                    {l.cue && <span className={`mr-2 font-sans text-[0.72em] font-semibold uppercase tracking-[0.06em] ${hi ? 'text-accent' : 'text-muted/80'}`}>{l.cue}:</span>}
                    <span>{l.text}</span>
                  </p>
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </article>

    <div className="mt-6 card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between" style={{ padding: '18px 20px' }}>
      <div>
        <p className="text-[13px] font-semibold text-fg">Hymn tune / audio</p>
        <p className="mt-1 text-[13px] text-muted">No audio recording is bundled for this hymn yet. The player is ready when audio assets are added.</p>
      </div>
      <div className="flex items-center gap-3 text-muted">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line">♪</span>
      </div>
    </div>

    <div className="pointer-events-none fixed inset-x-0 bottom-[92px] z-30 mx-auto flex max-w-5xl justify-between px-4 sm:px-8">
      <button aria-label="Previous hymn" disabled={!prev} onClick={() => prev && nav(`/hymns/${prev}`)} className="pointer-events-auto grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-line bg-surface/95 text-fg shadow-lg backdrop-blur disabled:cursor-default disabled:opacity-30"><ChevronLeft /></button>
      <button aria-label="Next hymn" disabled={!next} onClick={() => next && nav(`/hymns/${next}`)} className="pointer-events-auto grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-line bg-surface/95 text-fg shadow-lg backdrop-blur disabled:cursor-default disabled:opacity-30"><ChevronRight /></button>
    </div>
  </div>
}
