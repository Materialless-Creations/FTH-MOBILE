import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { loadBible, loadHymns } from '../lib/data'
import { dailyHymnNumber, dailyVerseIndex } from '../lib/daily'
import type { BibleData, Hymn } from '../lib/types'
import { BibleIcon, HymnIcon, NotesIcon, HeartIcon } from '../components/icons'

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
    { to: '/feedback', label: 'Feedback', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> },
    { to: '/about', label: 'About', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg> },
    { to: '/settings', label: 'Settings', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> },
  ]

  return <div className="space-y-6">
    {/* Verse of the day + greeting */}
    <section className="grid grid-cols-[120px_1fr] gap-4">
      <div className="flex min-h-[190px] flex-col justify-between rounded-[10px] px-3 py-4" style={{ background: 'linear-gradient(180deg, #222039, #04021B)' }}>
        <p className="text-[12px] font-medium text-fg/90">Verse Of The Day</p>
        <p className="mt-2 text-[12px] font-medium leading-snug text-fg">{votd ? votd.text : 'Loading verse…'}</p>
        {votd && <p className="mt-2 text-[9px] font-medium text-accent">{votd.reference}</p>}
      </div>
      <div className="flex flex-col justify-center">
        <p className="text-[13px] text-muted">{dateStr}</p>
        <h1 className="mt-1 text-[34px] font-bold leading-[1.1] text-fg sm:text-[36px]">{greeting()}</h1>
        {hymn && (
          <div className="mt-4">
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Hymn of the Day</p>
            <p className="mt-1 text-[15px] font-bold leading-snug text-fg">{hymn.number}. {hymn.title}</p>
            <Link to={`/hymns/${hymn.number}`} className="mt-3 inline-flex rounded-[10px] bg-accent px-4 py-2 text-[13px] font-bold text-white no-underline">Read Now</Link>
          </div>
        )}
      </div>
    </section>

    {/* Quick actions */}
    <section className="grid grid-cols-4 gap-3">
      {quickActions.map(a => (
        <Link key={a.label} to={a.to} className="flex flex-col items-center no-underline">
          <span className="flex h-[56px] w-full items-center justify-center rounded-[5px] bg-accent">
            <span className="grid h-[38px] w-10 place-items-center rounded-[10px] bg-surface text-accent">{a.icon}</span>
          </span>
          <span className="mt-1.5 text-[12px] text-fg">{a.label}</span>
        </Link>
      ))}
    </section>

    {/* Content cards */}
    <section className="grid grid-cols-3 gap-3">
      <Link to="/bible" className="flex min-h-[110px] flex-col items-center justify-center gap-2 rounded-[10px] bg-surface no-underline">
        <span className="text-accent"><BibleIcon /></span>
        <span className="text-[12px] font-medium text-fg">Bible</span>
      </Link>
      <Link to="/hymns" className="flex min-h-[110px] flex-col items-center justify-center gap-2 rounded-[10px] bg-surface no-underline">
        <span className="text-accent"><HymnIcon /></span>
        <span className="text-[12px] font-medium text-fg">Hymns</span>
      </Link>
      <Link to="/notes" className="flex min-h-[110px] flex-col items-center justify-center gap-2 rounded-[10px] bg-surface no-underline">
        <span className="text-accent"><NotesIcon /></span>
        <span className="text-[12px] font-medium text-fg">Notes</span>
      </Link>
    </section>

    {/* Topical categories */}
    <section className="rounded-[10px] bg-surface p-4" style={{ background: 'linear-gradient(180deg, rgba(255,118,69,0.07), transparent 45%), var(--surface)' }}>
      <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted">Hymns &amp; Verses About…</p>
      <h2 className="mt-2 text-[22px] font-bold text-fg">Find what your heart needs.</h2>
      <p className="mt-1 text-[13px] leading-6 text-muted">Browse the 21 canonical topical categories of the Faith Tabernacle Congregation hymnal.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {CATEGORIES.map(c => <Link key={c.id} to={`/hymns?category=${c.id}`} className="pill-topic no-underline">{c.name}</Link>)}
      </div>
    </section>

    <footer className="px-2 pb-4 pt-2 text-center text-[12px] leading-6 text-muted">
      <p className="text-[14px] text-fg/80">Faith Tabernacle Congregation Hymns</p>
      <p className="mt-1">1,000 hymns · Arranged by Mark C. Agorson · 100% free.</p>
      <p className="mt-2"><Link to="/about" className="text-muted no-underline hover:text-fg">About this app</Link></p>
    </footer>
  </div>
}