import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const KEY = 'fth:onboarded'
const STEPS = [
  {
    title: 'Welcome!',
    body: 'Breach the gap between you and the Faith Tabernacle Hymn Book. Providing you learning materials, to learn and master your favourite hymns — from sol-fa to the full lyrics.',
  },
  {
    title: 'Welcome!',
    body: 'Read, listen and meditate on God’s word in just a button click.\nThe word in the language best for you.',
  },
  {
    title: 'Welcome!',
    body: 'Remember everything important.\nA central place for your notes, ideas, lists and jottings.',
  },
]

export default function Onboarding() {
  const nav = useNavigate()
  const [open, setOpen] = useState(() => { try { return !localStorage.getItem(KEY) } catch { return false } })
  const [step, setStep] = useState(0)

  if (!open) return null

  const finish = (where = '/') => { try { localStorage.setItem(KEY, '1') } catch { /* ignore */ }; setOpen(false); nav(where) }
  const next = () => { if (step < STEPS.length - 1) setStep(s => s + 1); else finish('/hymns') }

  const s = STEPS[step]
  return (
    <div className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-canvas px-7 pb-10 pt-5">
      <div className="pointer-events-none absolute -top-24 right-[-40%] h-[320px] w-[320px] rounded-full bg-accent/10 blur-[80px]" />

      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {STEPS.map((_, i) => <span key={i} className={`rounded-full ${i === step ? 'h-1.5 w-1.5 bg-accent' : 'h-1 w-1 bg-muted'}`} />)}
        </div>
        <button onClick={() => finish('/')} className="cursor-pointer border-0 bg-transparent text-[14px] font-bold text-accent">Skip</button>
      </div>

      <div className="relative mt-14">
        <div className="grid h-12 w-12 place-items-center rounded-[12px] bg-surface">
          <span className="text-[13px] font-bold tracking-[0.04em] text-accent">FTH</span>
        </div>
        <h2 className="mt-8 text-[32px] font-bold leading-tight text-fg">{s.title}</h2>
        <p className="mt-4 max-w-[319px] whitespace-pre-line text-[16px] leading-7 text-muted">{s.body}</p>
      </div>

      <div className="relative mt-auto space-y-3">
        {step === STEPS.length - 1 ? (
          <>
            <button onClick={() => finish('/')} className="w-full cursor-pointer rounded-[10px] border-0 bg-[#E6E6E8] px-4 py-3 text-[16px] font-bold text-accent">Maybe later</button>
            <button onClick={() => finish('/hymns')} className="w-full cursor-pointer rounded-[10px] border-0 bg-accent px-4 py-3 text-[16px] font-bold text-white">Start reading</button>
          </>
        ) : (
          <button onClick={next} className="w-full cursor-pointer rounded-[10px] border-0 bg-accent px-4 py-3 text-[16px] font-bold text-white">Continue</button>
        )}
      </div>
    </div>
  )
}