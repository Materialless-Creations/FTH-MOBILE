import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from '../components/icons'

type Msg = { id: string; from: 'user' | 'team'; text: string; ts: number }

const KEY = 'fth:feedback-thread'

function load(): Msg[] {
  try { const raw = localStorage.getItem(KEY); const arr = raw ? JSON.parse(raw) : []; return Array.isArray(arr) ? arr : [] } catch { return [] }
}

export default function Feedback() {
  const nav = useNavigate()
  const [msgs, setMsgs] = useState<Msg[]>(load)
  const [text, setText] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => { endRef.current?.scrollIntoView() }, [msgs])
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(msgs)) } catch { /* ignore */ } }, [msgs])

  const send = () => {
    const t = text.trim()
    if (!t) return
    setMsgs(m => [...m, { id: Math.random().toString(36).slice(2), from: 'user', text: t, ts: Date.now() }])
    setText('')
  }

  return <div className="mx-auto flex min-h-[calc(100dvh-128px)] max-w-2xl flex-col">
    <div className="flex items-center gap-3">
      <button aria-label="Back" onClick={() => nav(-1)} className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-fg"><ChevronLeft /></button>
      <h1 className="text-[24px] font-bold text-fg">Feedback</h1>
    </div>

    <div className="mt-5 flex-1 space-y-4 overflow-y-auto pb-4">
      {msgs.length === 0 && (
        <div className="mx-auto mt-24 max-w-[299px] text-center">
          <p className="text-[20px] font-medium leading-8 text-fg">Feedbacks and complaints you give will appear here</p>
          <p className="mt-3 text-[13px] leading-6 text-muted">Messages stay on this device. To reach the team directly, email feedback@fthmobile.app.</p>
        </div>
      )}
      {msgs.map(m => (
        <div key={m.id} className={`max-w-[85%] rounded-[15px] px-4 py-3 ${m.from === 'user' ? 'ml-auto bg-accent text-white' : 'bg-surface text-fg'}`}>
          <p className="text-[14px] leading-6">{m.text}</p>
          <p className={`mt-1 text-right text-[11px] ${m.from === 'user' ? 'text-white/80' : 'text-muted'}`}>{new Date(m.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      ))}
      <div ref={endRef} />
    </div>

    <div className="sticky bottom-[84px] flex items-center gap-2 rounded-full bg-surface px-3 py-2">
      <span className="pl-1 text-[18px]">😊</span>
      <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send() }} placeholder="Type a message..." className="h-9 flex-1 border-0 bg-transparent text-[14px] text-fg outline-none placeholder:text-muted" />
      <button onClick={send} aria-label="Send" className="grid h-[44px] w-[44px] shrink-0 cursor-pointer place-items-center rounded-[20px] bg-accent text-white">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m22 2-7 20-4-9-9-4z" /></svg>
      </button>
    </div>
  </div>
}