import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { loadBible, loadHymns } from '../lib/data'
import { dailyHymnNumber, dailyVerseIndex } from '../lib/daily'
import type { BibleData, Hymn } from '../lib/types'

import { HeartIcon, BibleIcon, HymnIcon, NotesIcon } from '../components/icons'

const CATEGORIES = [
  { id: 1, name: 'Praise / Opening' }, { id: 2, name: 'Prayer & Fasting' }, { id: 3, name: 'Holy Spirit' },
  { id: 4, name: 'Gospel / Invitation' }, { id: 5, name: 'Gospel / The Word' }, { id: 6, name: 'Gospel / Redemption' },
  { id: 7, name: 'Gospel / Warning' }, { id: 8, name: 'Gospel / Entreaty' }, { id: 9, name: 'Faith, Assurance & Victory' },
  { id: 10, name: "Testimony & God's Promises" }, { id: 11, name: 'Repentance / Response' }, { id: 12, name: 'Christian Life & Service' },
  { id: 13, name: 'Comfort in Sorrow' }, { id: 14, name: 'Divine Healing' }, { id: 15, name: 'Divine Guidance & Protection' },
  { id: 16, name: 'The Birth & Coming of Christ' }, { id: 17, name: "Heaven / God's Kingdom" }, { id: 18, name: 'Special Occasions' },
  { id: 19, name: 'Children' }, { id: 20, name: 'Choruses' }, { id: 21, name: 'Closing' },
]

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good Morning'
  if (h < 17) return 'Good Afternoon'
  return 'Good Evening'
}

export default function Home() {

  const [hymn, setHymn] = useState<Hymn | null>(null)
  const [bible, setBible] = useState<BibleData | null>(null)
  useEffect(() => { loadHymns().then(d => setHymn(d.hymns.find(h => h.number === dailyHymnNumber(d.count)) ?? d.hymns[0])).catch(() => {}) }, [])
  useEffect(() => { loadBible().then(setBible).catch(() => {}) }, [])

  const votd = bible ? bible.votd[dailyVerseIndex(bible.votd.length)] : null

  const dateStr = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })

  const quickActions = [
    { to: '/favorites', label: 'Favourites', icon: <HeartIcon /> },
    { to: '/about', label: 'Feedback', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> },
    { to: '/about', label: 'About', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg> },
    { to: '/', label: 'Settings', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> },
  ]

  return <div className="space-y-5">
    {/* Greeting */}
    <section className="flex items-start justify-between gap-4">
      <div className="flex-1">
        <p className="text-[13px] font-normal text-muted">{dateStr}</p>
        <h1 className="serif mt-1 text-[32px] font-bold leading-tight text-fg sm:text-[36px]">{greeting()}</h1>
      </div>
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-surface text-[12px] font-bold text-fg">FTH</div>
    </section>

    {/* Verse of the Day card */}
    <section className="grid gap-4 sm:grid-cols-[140px_1fr]">
      <div className="card flex flex-col justify-between" style={{ padding: 16, minHeight: 180, background: 'linear-gradient(180deg, #222039, #040022)' }}>
        <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted">Verse Of The Day</p>
        <p className="serif mt-2 text-[13px] font-medium leading-snug text-fg">
          {votd ? votd.text : 'Loading verse…'}
        </p>
        {votd && <p className="mt-2 text-[10px] font-medium text-muted">{votd.reference}</p>}
      </div>
      <div className="flex flex-col justify-center gap-2">
        {hymn && (
          <>
            <p className="text-[13px] text-muted">Hymn of the Day</p>
            <p className="serif text-[22px] font-bold leading-tight text-fg">{hymn.number}. {hymn.title}</p>
            <p className="text-[13px] text-muted line-clamp-2">{hymn.firstLine}</p>
            <div className="mt-2">
              <Link to={`/hymns/${hymn.number}`} className="pill-primary no-underline">Read Now</Link>
            </div>
          </>
        )}
      </div>
    </section>

    {/* Quick actions */}
    <section>
      <div className="grid grid-cols-4 gap-3">
        {quickActions.map(a => (
          <Link key={a.label} to={a.to} className="flex flex-col items-center gap-2 no-underline">
            <div className="grid h-14 w-14 place-items-center rounded-[16px] bg-accent text-white shadow-lg">{a.icon}</div>
            <span className="text-[12px] font-normal text-muted">{a.label}</span>
          </Link>
        ))}
      </div>
    </section>

    {/* Content cards row */}
    <section className="grid grid-cols-3 gap-3">
      <Link to="/bible" className="card flex flex-col items-center justify-center gap-2 no-underline" style={{ padding: 12, minHeight: 120 }}>
        <BibleIcon active={false} />
        <span className="text-[12px] font-medium text-fg">Bible</span>
      </Link>
      <Link to="/hymns" className="card flex flex-col items-center justify-center gap-2 no-underline" style={{ padding: 12, minHeight: 120 }}>
        <HymnIcon active={false} />
        <span className="text-[12px] font-medium text-fg">Hymns</span>
      </Link>
      <Link to="/notes" className="card flex flex-col items-center justify-center gap-2 no-underline" style={{ padding: 12, minHeight: 120 }}>
        <NotesIcon active={false} />
        <span className="text-[12px] font-medium text-fg">Notes</span>
      </Link>
    </section>

    {/* Topical categories */}
    <section className="card" style={{ background: 'linear-gradient(180deg, rgba(255,118,69,0.06), transparent 45%), var(--surface)' }}>
      <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted">Hymns &amp; Verses About…</p>
      <h2 className="serif mt-2 text-[24px] font-semibold text-fg sm:text-[28px]">Find what your heart needs.</h2>
      <p className="mt-2 text-[14px] leading-7 text-muted">Browse the 21 canonical topical categories of the Faith Tabernacle Congregation hymnal.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {CATEGORIES.map(c => <Link key={c.id} to={`/hymns?category=${c.id}`} className="pill-topic no-underline">{c.name}</Link>)}
      </div>
    </section>

    <footer className="px-2 pb-6 pt-4 text-center text-[12px] leading-6 text-muted">
      <p className="serif text-[14px] text-fg/80">Faith Tabernacle Congregation Hymns</p>
      <p className="mt-1">1,000 hymns · Arranged by Mark C. Agorson · Built for everyone, 100% free.</p>
      <p className="mt-2"><Link to="/about" className="text-muted no-underline hover:text-fg">About this app</Link></p>
    </footer>
  </div>
}