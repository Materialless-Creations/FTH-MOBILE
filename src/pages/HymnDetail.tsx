import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { loadHymns } from '../lib/data'
import type { Hymn } from '../lib/types'
import { ChevronLeft, ChevronRight, HeartIcon } from '../components/icons'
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
  const [jump, setJump] = useState('')

  useEffect(() => { loadHymns().then(d => setHymns(d.hymns)).finally(() => setLoading(false)) }, [])
  useEffect(() => { if (n >= 1 && n <= 1000) setPrefs(p => ({ ...p, lastHymn: n })) }, [n, setPrefs])
  useEffect(() => { setFav(isFavorite(n)); setJump('') }, [n])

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

  const submitJump = (e: React.FormEvent) => {
    e.preventDefault()
    const num = Number(jump)
    if (num >= 1 && num <= 1000) nav(`/hymns/${num}`)
  }

  if (loading) return <div className="card text-center text-muted">Loading hymn…</div>
  if (!hymn) return <div className="card text-center"><p className="serif text-2xl text-fg">Hymn not found.</p><Link to="/hymns" className="pill-outline mt-4 no-underline">Back to hymnal</Link></div>

  return <div className="mx-auto max-w-2xl">
    {/* Top bar: ref + actions */}
    <div className="mb-4 flex items-center justify-between gap-3">
      <p className="text-[24px] font-bold leading-none text-fg">FTH {hymn.number}</p>
      <div className="flex items-center gap-2">
        <button onClick={() => { toggleFavorite(hymn.number); setFav(v => !v) }} aria-label={fav ? 'Remove from favourites' : 'Add to favourites'} className="icon-btn">
          <span className={fav ? 'text-accent' : ''}><HeartIcon active={fav} /></span>
        </button>
        <Link to={`/hymns/${hymn.number}/sheet`} aria-label="Music sheet" className="icon-btn no-underline">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 18V5l10-2v13" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="16" r="2" /></svg>
        </Link>
        <span className="icon-btn gap-1.5 text-[14px] font-medium">
          English
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m6 9 6 6 6-6" /></svg>
        </span>
      </div>
    </div>

    <h1 className="text-[24px] font-bold leading-tight text-fg">{hymn.title}</h1>
    <p className="mt-1 text-[13px] text-muted">{hymn.category}{hymn.timeSignature ? ` · ${hymn.timeSignature}` : ''}</p>

    <div className="mb-4 mt-3 flex flex-wrap items-center gap-2">
      {PARTS.map(p => <button key={p} onClick={() => setPart(p)} className={`pill-topic ${part===p?'active':''}`}>{p}</button>)}
    </div>

    <article className="mt-2">
      {hymn.stanzas.map((s, si) => (
        <div key={si} className="mb-7 last:mb-0">
          {s.type === 'chorus' && <p className="mb-3 text-[20px] font-bold text-fg">Chorus:</p>}
          {s.type === 'refrain' && <p className="mb-3 text-[20px] font-bold text-fg">Refrain:</p>}
          {s.type === 'amen' ? <p className="text-[20px] font-medium text-fg">Amen.</p> : (
            <div className={s.type === 'chorus' || s.type === 'refrain' ? 'pl-0' : ''}>
              {s.lines.map((l, li) => {
                const dim = part !== 'All' && l.cue && !matchesPart(l.cue)
                const hi = part !== 'All' && l.cue && matchesPart(l.cue)
                const showNum = s.type === 'verse' && s.number != null && li === 0
                return <p key={li} className={`mb-1 text-[20px] font-medium leading-[1.6] ${dim ? 'text-muted/35' : 'text-fg'} ${hi ? 'text-fg' : ''}`}>
                  {showNum && <span className="mr-2 inline-block min-w-[1.4em] select-none font-bold align-[0.1em] text-fg" style={{ fontSize: '0.95em' }}>{s.number}.</span>}
                  {l.cue && <span className={`mr-2 text-[0.72em] font-semibold uppercase tracking-[0.06em] ${hi ? 'text-accent' : 'text-muted/80'}`}>{l.cue}:</span>}
                  <span>{l.text}</span>
                </p>
              })}
            </div>
          )}
        </div>
      ))}
    </article>

    {/* Dial pad jump */}
    <form onSubmit={submitJump} className="mt-8 flex items-center gap-3">
      <input inputMode="numeric" pattern="[0-9]*" value={jump} onChange={e => setJump(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="Type hymn number…" className="h-[46px] flex-1 rounded-[10px] border border-line bg-surface px-4 text-[15px] text-fg outline-none placeholder:text-muted focus:border-accent/60" />
      <button type="submit" aria-label="Go to hymn" className="grid h-[56px] w-[56px] shrink-0 cursor-pointer place-items-center rounded-[20px] bg-accent text-white">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </button>
    </form>

    {/* Music controls (no audio bundled) */}
    <div className="mt-8 flex items-center justify-center gap-6 rounded-[10px] bg-surface px-4 py-4 text-muted">
      <button aria-label="Rewind" disabled className="opacity-50">⏮</button>
      <button aria-label="Play" disabled className="grid h-12 w-12 place-items-center rounded-full bg-white text-[#090723] opacity-60">▶</button>
      <button aria-label="Fast forward" disabled className="opacity-50">⏭</button>
      <span className="text-[11px]">Audio not bundled yet</span>
    </div>

    <div className="pointer-events-none fixed inset-x-0 bottom-[84px] z-30 mx-auto flex max-w-5xl justify-between px-4 sm:px-8">
      <button aria-label="Previous hymn" disabled={!prev} onClick={() => prev && nav(`/hymns/${prev}`)} className="pointer-events-auto grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-line bg-surface text-fg shadow-lg disabled:cursor-default disabled:opacity-30"><ChevronLeft /></button>
      <button aria-label="Next hymn" disabled={!next} onClick={() => next && nav(`/hymns/${next}`)} className="pointer-events-auto grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-line bg-surface text-fg shadow-lg disabled:cursor-default disabled:opacity-30"><ChevronRight /></button>
    </div>
  </div>
}