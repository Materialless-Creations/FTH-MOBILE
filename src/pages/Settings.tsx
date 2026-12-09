import { Link, useNavigate } from 'react-router-dom'
import { usePrefs } from '../lib/prefs-context'
import { ChevronLeft } from '../components/icons'

export default function Settings() {
  const nav = useNavigate()
  const { prefs, setPrefs } = usePrefs()

  const clearData = () => {
    if (!confirm('Clear saved preferences, favourites and notes on this device?')) return
    try {
      localStorage.removeItem('fth:prefs')
      localStorage.removeItem('fth:favorites')
      localStorage.removeItem('fth:feedback-thread')
      indexedDB.deleteDatabase('keyval-store')
    } catch { /* ignore */ }
    location.reload()
  }

  return <div className="mx-auto max-w-2xl">
    <div className="flex items-center gap-3">
      <button aria-label="Back" onClick={() => nav(-1)} className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-fg"><ChevronLeft /></button>
      <h1 className="text-[24px] font-bold text-fg">Settings</h1>
    </div>

    <section className="mt-6">
      <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">Theme</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {(['dark', 'light'] as const).map(t => (
          <button key={t} onClick={() => setPrefs(p => ({ ...p, theme: t }))} className={`cursor-pointer rounded-[10px] border px-4 py-4 text-left ${prefs.theme === t ? 'border-accent bg-accent/10' : 'border-line bg-surface'}`}>
            <span className="block text-[14px] font-semibold capitalize text-fg">{t}</span>
            <span className="mt-1 block text-[12px] text-muted">{t === 'dark' ? 'FTH dark' : 'Light'}</span>
          </button>
        ))}
      </div>
    </section>

    <section className="mt-8">
      <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">Reading size</p>
      <div className="mt-3 flex items-center gap-4">
        <span className="text-[14px] text-muted">Aa</span>
        <input type="range" min={16} max={26} value={prefs.fontSize} onChange={e => setPrefs(p => ({ ...p, fontSize: Number(e.target.value) }))} className="w-full accent-[#FF7645]" />
        <span className="text-[24px] text-fg">Aa</span>
      </div>
      <p className="mt-1 text-[12px] text-muted">{prefs.fontSize}px</p>
    </section>

    <section className="mt-8">
      <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">More</p>
      <div className="mt-3 divide-y divide-line rounded-[10px] bg-surface">
        <Link to="/about" className="flex items-center justify-between px-4 py-4 text-[15px] text-fg no-underline">About this app<span className="text-muted">›</span></Link>
        <Link to="/feedback" className="flex items-center justify-between px-4 py-4 text-[15px] text-fg no-underline">Feedback &amp; complaints<span className="text-muted">›</span></Link>
        <Link to="/favorites" className="flex items-center justify-between px-4 py-4 text-[15px] text-fg no-underline">Favourites<span className="text-muted">›</span></Link>
        <Link to="/bible/versions" className="flex items-center justify-between px-4 py-4 text-[15px] text-fg no-underline">Bible versions<span className="text-muted">›</span></Link>
      </div>
    </section>

    <section className="mt-8 pb-6">
      <button onClick={clearData} className="pill-outline w-full border-red-500/40 text-red-400">Clear local data</button>
      <p className="mt-4 text-center text-[12px] text-muted">FTH Mobile · Version 1.0 Beta</p>
    </section>
  </div>
}