import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import { usePrefs } from '../lib/prefs-context'
import { loadHymns } from '../lib/data'
import type { Hymn } from '../lib/types'
import { HomeIcon, BibleIcon, HymnIcon, NotesIcon, SearchIcon, JumpIcon, MenuIcon, CloseIcon } from './icons'
import Onboarding from './Onboarding'
import Fuse from 'fuse.js'

const nav = [
  { to: '/', label: 'Home', icon: HomeIcon },
  { to: '/hymns', label: 'Hymn', icon: HymnIcon },
  { to: '/bible', label: 'Bible', icon: BibleIcon },
  { to: '/notes', label: 'Notes', icon: NotesIcon },
]

export default function Layout() {
  const { prefs, setPrefs } = usePrefs()
  const [searchOpen, setSearchOpen] = useState(false)
  const [jumpOpen, setJumpOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => { setMenuOpen(false) }, [loc.pathname])
  // Full-screen subpages in the Figma designs have no bottom tab bar.
  const hideNav = /^\/(favorites|feedback|settings|about|notes\/[^/]+|hymns\/number|hymns\/\d+\/sheet|bible\/search|bible\/versions)/.test(loc.pathname)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(v => !v) }
      if (e.key === 'Escape') { setSearchOpen(false); setJumpOpen(false); setMenuOpen(false) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <header className="sticky top-0 z-40 bg-bar">
        <div className="mx-auto flex h-[52px] max-w-6xl items-center justify-between px-4 sm:px-6">
          <NavLink to="/" className="flex items-center gap-3 no-underline">
            <div className="grid h-8 w-8 place-items-center rounded-[8px] bg-surface text-[12px] font-bold tracking-[0.08em] text-accent">
              <span className="serif">FTH</span>
            </div>
            <span className="text-[15px] font-bold tracking-[0.01em] text-fg">FTH</span>
          </NavLink>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <IconBtn label="Search (⌘K)" onClick={() => setSearchOpen(true)}><SearchIcon /></IconBtn>
            <IconBtn label="Quick jump" onClick={() => setJumpOpen(true)}><JumpIcon /></IconBtn>
            <IconBtn label="Theme & font" onClick={() => setMenuOpen(true)} className="hidden sm:inline-flex">
              <span className="serif text-[15px] font-semibold leading-none">Aa</span>
            </IconBtn>
            <IconBtn label="Menu" onClick={() => setMenuOpen(true)}><MenuIcon /></IconBtn>
          </div>
        </div>
      </header>

      <main className={`mx-auto ${hideNav ? 'pb-10' : 'pb-28'} min-h-[calc(100dvh-52px)] max-w-6xl px-4 pt-5 sm:px-6 sm:pt-6`}>
        <Outlet />
      </main>

      {!hideNav && <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 bg-surface">
        <div className="mx-auto grid max-w-lg grid-cols-4 px-2">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-3 text-[10px] font-medium tracking-[0.01em] no-underline transition-colors ${isActive ? 'text-accent' : 'text-muted hover:text-fg'}`
            }>
              {({ isActive }) => (<>
              <span className={`grid h-8 w-16 place-items-center rounded-[8px] ${isActive ? 'bg-accent/15' : ''}`}><Icon active={isActive} /></span>
              <span>{label}</span>
            </>)}
            </NavLink>
          ))}
        </div>
      </nav>}

      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
      {jumpOpen && <JumpModal onClose={() => setJumpOpen(false)} />}
      {menuOpen && <SettingsDrawer onClose={() => setMenuOpen(false)} prefs={prefs} setPrefs={setPrefs} />}
      <Onboarding />
    </div>
  )
}

function IconBtn({ label, onClick, children, className='' }: { label: string; onClick: () => void; children: React.ReactNode; className?: string }) {
  return <button aria-label={label} title={label} onClick={onClick} className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-muted transition hover:bg-white/6 hover:text-fg ${className}`}>{children}</button>
}

function SearchModal({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const [hymns, setHymns] = useState<Hymn[]>([])
  const [ready, setReady] = useState(false)
  const nav = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => { inputRef.current?.focus(); loadHymns().then(d => { setHymns(d.hymns); setReady(true) }).catch(() => setReady(true)) }, [])
  const fuse = useMemo(() => new Fuse(hymns, { keys: ['number','title','firstLine'], threshold: 0.35, ignoreLocation: true, minMatchCharLength: 2 }), [hymns])
  const results = useMemo(() => {
    const t = q.trim(); if (!t) return hymns.slice(0, 8)
    if (/^\d+$/.test(t)) { const n = Number(t); const exact = hymns.find(h => h.number === n); const rest = hymns.filter(h => String(h.number).includes(t) && h.number !== n).slice(0, 9); return exact ? [exact, ...rest] : rest }
    return fuse.search(t, { limit: 12 }).map(r => r.item)
  }, [q, hymns, fuse])
  const go = (n: number) => { nav(`/hymns/${n}`); onClose() }
  return <Modal onClose={onClose}>
    <div className="p-4 sm:p-5">
      <div className="flex items-center gap-3 rounded-[14px] border border-line bg-surface-2 px-4">
        <SearchIcon />
        <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} placeholder="Search hymn number, title, or lyric..." className="h-12 w-full border-0 bg-transparent text-[15px] text-fg outline-none placeholder:text-muted" />
        <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 text-[10px] text-muted sm:block">ESC</kbd>
      </div>
      <div className="mt-3 max-h-[52vh] overflow-auto">
        {!ready && <p className="px-2 py-6 text-center text-sm text-muted">Loading hymns…</p>}
        {ready && results.map(h => (
          <button key={h.number} onClick={() => go(h.number)} className="flex w-full cursor-pointer items-start gap-4 rounded-xl border-0 bg-transparent px-3 py-3 text-left transition hover:bg-white/5">
            <span className="mt-0.5 w-10 shrink-0 font-mono text-[12px] text-muted">{h.number}</span>
            <span className="min-w-0">
              <span className="block truncate text-[14px] font-medium text-fg">{h.title}</span>
              <span className="block truncate text-[12px] text-muted">{h.firstLine}</span>
            </span>
          </button>
        ))}
        {ready && q.trim() && results.length === 0 && <p className="px-2 py-6 text-center text-sm text-muted">No hymns found for “{q}”.</p>}
      </div>
    </div>
  </Modal>
}

function JumpModal({ onClose }: { onClose: () => void }) {
  const [num, setNum] = useState('')
  const nav = useNavigate()
  const submit = (e: React.FormEvent) => { e.preventDefault(); const n = Number(num); if (n >= 1 && n <= 1000) { nav(`/hymns/${n}`); onClose() } }
  return <Modal onClose={onClose}>
    <form onSubmit={submit} className="p-6">
      <p className="serif text-[28px] font-semibold text-fg">Quick jump</p>
      <p className="mt-2 text-sm text-muted">Enter a hymn number (1–1000) or open a Bible reference from the Bible tab.</p>
      <div className="mt-5 flex gap-3">
        <input autoFocus inputMode="numeric" pattern="[0-9]*" value={num} onChange={e => setNum(e.target.value.replace(/\D/g,''))} placeholder="Hymn number" className="h-12 w-full rounded-[14px] border border-line bg-surface-2 px-4 text-[16px] outline-none focus:border-accent/60" />
        <button type="submit" className="pill-primary shrink-0">Go</button>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {[1,27,100,272,405,727,1000].map(n => <button key={n} type="button" onClick={() => { nav(`/hymns/${n}`); onClose() }} className="pill-topic">{n}</button>)}
      </div>
    </form>
  </Modal>
}

function SettingsDrawer({ onClose, prefs, setPrefs }: { onClose: () => void; prefs: any; setPrefs: any }) {
  const setTheme = (theme: 'dark'|'light') => setPrefs((p: any) => ({ ...p, theme }))
  const setSize = (fontSize: number) => setPrefs((p: any) => ({ ...p, fontSize }))
  return <Modal onClose={onClose} align="right">
    <div className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="serif text-[28px] font-semibold text-fg">Reading settings</p>
          <p className="mt-1 text-sm text-muted">Theme and font size, saved on this device.</p>
        </div>
        <button onClick={onClose} className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-muted hover:bg-white/6 hover:text-fg"><CloseIcon /></button>
      </div>
      <div className="mt-8">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">Theme</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {(['dark','light'] as const).map(t => (
            <button key={t} onClick={() => setTheme(t)} className={`cursor-pointer rounded-[14px] border px-4 py-4 text-left ${prefs.theme===t ? 'border-accent bg-accent/10' : 'border-line bg-surface-2'}`}>
              <span className="block text-sm font-semibold capitalize text-fg">{t}</span>
              <span className="mt-1 block text-xs text-muted">{t==='dark' ? 'Matte charcoal' : 'Warm paper'}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-8">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">Reading size</p>
        <div className="mt-4 flex items-center gap-4">
          <span className="serif text-[16px] text-muted">Aa</span>
          <input type="range" min={16} max={26} value={prefs.fontSize} onChange={e => setSize(Number(e.target.value))} className="w-full accent-[#E12D39]" />
          <span className="serif text-[28px] text-fg">Aa</span>
        </div>
        <p className="mt-2 text-xs text-muted">{prefs.fontSize}px</p>
      </div>
      <div className="mt-8 rounded-[14px] border border-line bg-surface-2 p-4">
        <p className="serif text-fg" style={{ fontSize: prefs.fontSize, lineHeight: 1.75 }}>"Amazing grace! how sweet the sound, That saved a wretch like me!"</p>
      </div>
    </div>
  </Modal>
}

function Modal({ children, onClose, align='center' }: { children: React.ReactNode; onClose: () => void; align?: 'center'|'right' }) {
  return <div className="fixed inset-0 z-50 flex items-start justify-center">
    <button aria-label="Close" className="absolute inset-0 border-0 bg-black/55" onClick={onClose} />
    <div className={`relative mt-[8vh] w-[min(680px,calc(100vw-24px))] overflow-hidden rounded-[20px] border border-line bg-surface shadow-2xl ${align==='right' ? 'sm:ml-auto sm:mr-6' : ''}`}>
      {children}
    </div>
  </div>
}
