import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const KEY = 'fth:onboarded'
const STEPS = [
  {
    title: 'Welcome!',
    body: 'Breach the gap between you and the Faith Tabernacle Hymn Book. Providing you learning materials, to learn and master your favourite hymns - from sol-fa to lyrics.',
  },
  {
    title: 'Welcome!',
    body: 'Read, listen and meditate on God’s word in just a button click. The word in the language best for you.',
  },
  {
    title: 'Welcome!',
    body: 'Remember everything important. A central place for your notes, ideas, lists and jottings. Access your notes anytime.',
  },
]

export default function Onboarding() {
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    try { if (!localStorage.getItem(KEY)) setOpen(true) } catch { /* ignore */ }
  }, [])

  if (!open) return null

  const finish = (where = '/') => { try { localStorage.setItem(KEY, '1') } catch { /* ignore */ }; setOpen(false); nav(where) }
  const next = () => { if (step < STEPS.length - 1) setStep(s => s + 1); else finish('/hymns') }

  const s = STEPS[step]
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-canvas px-7 pb-10 pt-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {STEPS.map((_, i) => <span key={i} className={`rounded-full ${i === step ? 'h-1.5 w-1.5 bg-accent' : 'h-1 w-1 bg-muted'}`} />)}
        </div>
        <button onClick={() => finish('/')} className="cursor-pointer border-0 bg-transparent text-[14px] font-bold text-accent">Skip</button>
      </div>

      <div className="mt-16">
        <h1 className="text-[32px] font-bold leading-tight text-fg">{s.title}</h1>
        <p className="mt-4 max-w-[319px] text-[16px] leading-7 text-muted">{s.body}</p>
      </div>

      <div className="mt-auto space-y-3">
        {step === STEPS.length - 1 ? (
          <>
            <button onClick={() => finish('/')} className="h-11 w-full cursor-pointer rounded-[10px] border-0 bg-[#E6E6E8] text-[16px] font-bold text-accent">Go to Home</button>
            <button onClick={() => finish('/hymns')} className="h-11 w-full cursor-pointer rounded-[10px] border-0 bg-accent text-[16px] font-bold text-white">Start reading</button>
          </>
        ) : (
          <button onClick={next} className="h-11 w-full cursor-pointer rounded-[10px] border-0 bg-accent text-[16px] font-bold text-white">Continue</button>
        )}
      </div>
    </div>
  )
}