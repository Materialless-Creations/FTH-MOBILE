import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { loadHymns } from '../lib/data'
import type { Hymn } from '../lib/types'
import { ChevronLeft } from '../components/icons'

export default function MusicSheet() {
  const { number } = useParams()
  const nav = useNavigate()
  const [hymn, setHymn] = useState<Hymn | null>(null)

  useEffect(() => { loadHymns().then(d => setHymn(d.hymns.find(h => h.number === Number(number)) ?? null)).catch(() => {}) }, [number])

  return <div className="mx-auto max-w-2xl">
    <div className="mb-5 flex items-center gap-3">
      <button aria-label="Back" onClick={() => nav(-1)} className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-fg"><ChevronLeft /></button>
      <h1 className="text-[24px] font-bold text-fg">Music sheet</h1>
    </div>

    <div className="flex items-center justify-between">
      <p className="text-[20px] font-medium text-muted">FTH {number}</p>
    </div>
    <p className="mt-1 text-[24px] font-bold text-fg">{hymn?.title ?? '…'}</p>

    <div className="mt-5 grid min-h-[420px] place-items-center rounded-[10px] bg-surface px-6 text-center">
      <div>
        <p className="text-[48px]">🎼</p>
        <p className="mt-3 text-[18px] font-medium text-fg">Music sheet not bundled yet</p>
        <p className="mx-auto mt-2 max-w-sm text-[14px] leading-6 text-muted">The sol-fa and staff notation for this hymn will appear here once the sheet assets are added to the app.</p>
        {hymn && <Link to={`/hymns/${hymn.number}`} className="pill-outline mt-6 no-underline">Back to lyrics</Link>}
      </div>
    </div>

    <div className="mt-6 flex items-center justify-center gap-6 rounded-[10px] bg-surface px-4 py-4 text-muted">
      <button aria-label="Rewind" disabled className="opacity-50">⏮</button>
      <button aria-label="Play" disabled className="grid h-12 w-12 place-items-center rounded-full bg-white text-[#090723] opacity-60">▶</button>
      <button aria-label="Fast forward" disabled className="opacity-50">⏭</button>
    </div>
  </div>
}