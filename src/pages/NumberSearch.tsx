import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { ChevronLeft } from '../components/icons'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫']

export default function NumberSearch() {
  const nav = useNavigate()
  const [num, setNum] = useState('')

  const press = (k: string) => {
    if (k === '⌫') { setNum(n => n.slice(0, -1)); return }
    if (!k) return
    setNum(n => (n + k).slice(0, 4))
  }
  const open = () => {
    const n = Number(num)
    if (n >= 1 && n <= 1000) nav(`/hymns/${n}`)
  }

  return <div className="mx-auto flex min-h-[calc(100dvh-160px)] max-w-md flex-col">
    <div className="flex items-center gap-3">
      <button aria-label="Back" onClick={() => nav(-1)} className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-fg"><ChevronLeft /></button>
      <h1 className="text-[24px] font-bold text-fg">Number search</h1>
    </div>

    <div className="mx-auto mt-10 rounded-[10px] bg-[#04021B] px-10 py-3 text-center">
      <p className="min-h-[36px] text-[24px] font-bold text-fg">{num || '…'}</p>
    </div>

    <div className="mt-10 grid grid-cols-3 gap-y-2 text-center">
      {KEYS.map((k, i) => (
        <button key={i} onClick={() => press(k)} disabled={!k} className="mx-auto grid h-16 w-16 cursor-pointer place-items-center rounded-full text-[32px] font-bold text-fg transition hover:bg-surface disabled:cursor-default">
          {k}
        </button>
      ))}
    </div>

    <div className="mt-auto flex items-center justify-between pb-4">
      <button onClick={open} disabled={!num} className="rounded-[30px] bg-accent px-8 py-3 text-[20px] font-medium text-white disabled:opacity-40">Open</button>
      <button onClick={() => press('⌫')} aria-label="Backspace" className="grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-accent text-white">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 6H8l-5 6 5 6h13z" /><path d="m11 10 5 5M16 10l-5 5" /></svg>
      </button>
    </div>
  </div>
}