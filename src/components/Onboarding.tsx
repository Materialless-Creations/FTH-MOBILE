import { useEffect, useState } from 'react'

const KEY = 'fth:onboarded'
const STEPS = [
  { title: 'Welcome to FTH Mobile', body: 'A companion for worship and study — Scripture and song in one fast, offline-ready place.', cta: 'Get started' },
  { title: 'Read & Sing', body: 'Open the Bible or the hymnal instantly. 1,000 Faith Tabernacle Congregation Hymns with search by number, title, or lyric.', cta: 'Next' },
  { title: 'Keep what matters', body: 'Write sermon and study notes that stay on your device. Type Hymn 47 or John 3:16 to auto-link.', cta: 'Start exploring' },
]

export default function Onboarding() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    try { if (!localStorage.getItem(KEY)) setOpen(true) } catch { /* ignore */ }
  }, [])

  if (!open) return null

  const finish = () => { try { localStorage.setItem(KEY, '1') } catch { /* ignore */ }; setOpen(false) }
  const next = () => { if (step < STEPS.length - 1) setStep(s => s + 1); else finish() }

  const s = STEPS[step]
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-[24px] border border-line bg-surface p-8 text-center shadow-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">Step {step + 1} of {STEPS.length}</p>
        <h2 className="serif mt-4 text-[28px] font-semibold leading-tight text-fg">{s.title}</h2>
        <p className="mt-3 text-[15px] leading-7 text-muted">{s.body}</p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <button onClick={finish} className="pill-outline">Skip</button>
          <button onClick={next} className="pill-primary">{s.cta}</button>
        </div>
        <div className="mt-6 flex justify-center gap-2">
          {STEPS.map((_, i) => <span key={i} className={`h-1.5 w-6 rounded-full ${i === step ? 'bg-accent' : 'bg-line'}`} />)}
        </div>
      </div>
    </div>
  )
}