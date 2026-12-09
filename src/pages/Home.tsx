import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { loadBible, loadHymns } from '../lib/data'
import { dailyHymnNumber, dailyVerseIndex } from '../lib/daily'
import type { BibleData, Hymn } from '../lib/types'
import { usePrefs } from '../lib/prefs-context'

const CATEGORIES = [
  { id: 1, name: 'Praise / Opening' }, { id: 2, name: 'Prayer & Fasting' }, { id: 3, name: 'Holy Spirit' },
  { id: 4, name: 'Gospel / Invitation' }, { id: 5, name: 'Gospel / The Word' }, { id: 6, name: 'Gospel / Redemption' },
  { id: 7, name: 'Gospel / Warning' }, { id: 8, name: 'Gospel / Entreaty' }, { id: 9, name: 'Faith, Assurance & Victory' },
  { id: 10, name: "Testimony & God's Promises" }, { id: 11, name: 'Repentance / Response' }, { id: 12, name: 'Christian Life & Service' },
  { id: 13, name: 'Comfort in Sorrow' }, { id: 14, name: 'Divine Healing' }, { id: 15, name: 'Divine Guidance & Protection' },
  { id: 16, name: 'The Birth & Coming of Christ' }, { id: 17, name: "Heaven / God's Kingdom" }, { id: 18, name: 'Special Occasions' },
  { id: 19, name: 'Children' }, { id: 20, name: 'Choruses' }, { id: 21, name: 'Closing' },
]

export default function Home() {
  const { prefs } = usePrefs()
  const [hymn, setHymn] = useState<Hymn | null>(null)
  const [bible, setBible] = useState<BibleData | null>(null)
  useEffect(() => { loadHymns().then(d => setHymn(d.hymns.find(h => h.number === dailyHymnNumber(d.count)) ?? d.hymns[0])).catch(() => {}) }, [])
  useEffect(() => { loadBible().then(setBible).catch(() => {}) }, [])

  const votd = bible ? bible.votd[dailyVerseIndex(bible.votd.length)] : null
  const lastBible = prefs.lastBible ?? { bookId: 'jhn', chapter: 3 }
  const lastHymn = prefs.lastHymn ?? 1

  return <div className="space-y-5 sm:space-y-6">
    <section className="px-2 pb-4 pt-4 text-center sm:pb-8 sm:pt-8">
      <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-muted">Faith Tabernacle Hymnal &amp; Companion</p>
      <h1 className="serif mx-auto mt-5 max-w-3xl text-[42px] font-semibold leading-[1.06] tracking-[-0.02em] text-fg sm:text-[64px]">
        The <span className="italic text-accent">Word</span> &amp; <span className="italic text-accent">Hymns.</span>
        <br />For <span className="italic text-accent">Everyone.</span> 100% Free.
      </h1>
      <p className="mx-auto mt-5 max-w-xl text-[15px] leading-7 text-muted sm:text-[16px]">
        Read Scripture, sing from the Faith Tabernacle Congregation hymnal, and keep your notes — all in one fast, offline-ready place.
      </p>
    </section>

    <section className="card text-center">
      <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted">Read &amp; Sing Online</p>
      <h2 className="serif mt-3 text-[30px] font-semibold leading-tight text-fg sm:text-[36px]">A companion for worship and study.</h2>
      <p className="mx-auto mt-3 max-w-lg text-[15px] leading-7 text-muted">Open the Bible or the hymnal instantly. No account, no clutter — just the words that matter.</p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link to={`/bible/${lastBible.bookId}/${lastBible.chapter}`} className="pill-primary no-underline">Continue Reading</Link>
        <Link to={`/hymns/${lastHymn}`} className="pill-outline no-underline">Open Hymnal</Link>
      </div>
    </section>

    <section className="card text-center">
      <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted">Today’s Verse &amp; Hymn</p>
      <div className="mx-auto mt-5 max-w-2xl">
        <p className="serif text-[24px] leading-[1.55] text-fg sm:text-[30px]">
          {votd ? <>&ldquo;{votd.text}&rdquo;</> : <span className="text-muted">Loading verse…</span>}
        </p>
        {votd && <p className="mt-4 text-[13px] font-semibold uppercase tracking-[0.14em] text-muted">{votd.reference} <span className="text-muted/70">· {votd.version}</span></p>}
      </div>
      <div className="mx-auto mt-8 h-px w-16 bg-accent/60" />
      <div className="mx-auto mt-8 max-w-xl">
        <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted">Hymn of the Day</p>
        {hymn ? (
          <>
            <p className="serif mt-3 text-[28px] font-semibold text-fg">{hymn.number}. {hymn.title}</p>
            <p className="mt-2 text-[14px] text-muted line-clamp-2">{hymn.firstLine}</p>
          </>
        ) : <p className="mt-3 text-sm text-muted">Loading hymn…</p>}
      </div>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link to={hymn ? `/hymns/${hymn.number}` : '/hymns'} className="pill-primary no-underline">Read Now</Link>
        <Link to="/bible" className="pill-outline no-underline">Open Bible</Link>
      </div>
    </section>

    <section className="card" style={{ background: 'linear-gradient(180deg, rgba(225,45,57,0.06), transparent 45%), var(--surface)' }}>
      <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted">Hymns &amp; Verses About…</p>
      <h2 className="serif mt-3 text-[30px] font-semibold text-fg sm:text-[34px]">Find what your heart needs.</h2>
      <p className="mt-2 max-w-2xl text-[14px] leading-7 text-muted">Browse the 21 canonical topical categories of the Faith Tabernacle Congregation hymnal.</p>
      <div className="mt-6 flex flex-wrap gap-2.5">
        {CATEGORIES.map(c => <Link key={c.id} to={`/hymns?category=${c.id}`} className="pill-topic no-underline">{c.name}</Link>)}
      </div>
    </section>

    <div className="grid gap-5 md:grid-cols-2">
      <section className="card">
        <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted">Audio &amp; Offline Companion</p>
        <h3 className="serif mt-3 text-[26px] font-semibold text-fg">Ready when you are.</h3>
        <p className="mt-3 text-[14px] leading-7 text-muted">FTH is a Progressive Web App. Once opened, hymns and Bible data cache on your device so you can read and sing even without a connection. Install it to your home screen for the full app experience.</p>
        <div className="mt-5 flex items-center gap-3 text-[13px] text-muted">
          <span className="inline-block h-2 w-2 rounded-full bg-green-500" /> Offline-capable · 1,000 hymns · KJV Bible
        </div>
      </section>
      <section className="card">
        <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted">Notes &amp; Study</p>
        <h3 className="serif mt-3 text-[26px] font-semibold text-fg">Keep what matters.</h3>
        <p className="mt-3 text-[14px] leading-7 text-muted">Write sermon and study notes that stay on your device. Type <span className="font-mono text-[12px] text-fg/80">Hymn 47</span> or <span className="font-mono text-[12px] text-fg/80">John 3:16</span> and FTH will link it automatically.</p>
        <div className="mt-6"><Link to="/notes" className="pill-outline no-underline">Open Notes</Link></div>
      </section>
    </div>

    <footer className="px-2 pb-6 pt-8 text-center text-[12px] leading-6 text-muted">
      <p className="serif text-[16px] text-fg/80">Faith Tabernacle Congregation Hymns</p>
      <p className="mt-1">1,000 hymns · Arranged by Mark C. Agorson · Built for everyone, 100% free.</p>
      <p className="mt-3"><Link to="/about" className="text-muted no-underline hover:text-fg">About this app</Link></p>
    </footer>
  </div>
}
