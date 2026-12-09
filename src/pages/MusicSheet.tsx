import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { loadHymns } from '../lib/data'
import type { Hymn } from '../lib/types'
import { ChevronLeft, ForwardIcon, MusicNoteIcon, PlayIcon, RewindIcon } from '../components/icons'

export default function MusicSheet() {
  const { number } = useParams()
  const nav = useNavigate()
  const [hymn, setHymn] = useState<Hymn | null>(null)
  const [imgError, setImgError] = useState(false)

  useEffect(() => { loadHymns().then(d => setHymn(d.hymns.find(h => h.number === Number(number)) ?? null)).catch(() => {}) }, [number])
  useEffect(() => { setImgError(false) }, [number])

  const sheetSrc = `${import.meta.env.BASE_URL}sheets/${number}.png`

  return <div className="mx-auto max-w-2xl">
    <div className="mb-5 flex items-center gap-3">
      <button aria-label="Back" onClick={() => nav(-1)} className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-fg"><ChevronLeft /></button>
      <h1 className="text-[24px] font-bold text-fg">Music sheet</h1>
    </div>

    <div className="flex items-center justify-between">
      <p className="text-[20px] font-medium text-muted">FTH {number}</p>
      <button aria-label="Music sheet" className="icon-btn"><MusicNoteIcon /></button>
    </div>
    <p className="mt-1 text-[24px] font-bold text-fg">{hymn?.title ?? '…'}</p>

    {!imgError ? (
      <div className="mt-5 overflow-hidden rounded-[10px] bg-white">
        <img src={sheetSrc} alt={`Music sheet for FTH ${number}`} onError={() => setImgError(true)} className="h-auto w-full" />
      </div>
    ) : (
      <div className="mt-5 grid min-h-[420px] place-items-center rounded-[10px] bg-surface px-6 text-center">
        <div>
          <div className="mx-auto flex justify-center text-muted"><MusicNoteIcon /></div>
          <p className="mt-3 text-[18px] font-medium text-fg">Music sheet not bundled yet</p>
          <p className="mx-auto mt-2 max-w-sm text-[14px] leading-6 text-muted">The sol-fa and staff notation for this hymn will appear here once the sheet assets are added to the app.</p>
          {hymn && <Link to={`/hymns/${hymn.number}`} className="pill-outline mt-6 no-underline">Back to lyrics</Link>}
        </div>
      </div>
    )}

    <div className="mt-6 flex items-center justify-center gap-6 rounded-[10px] bg-surface px-4 py-4 text-fg">
      <button aria-label="Rewind" disabled className="opacity-50"><RewindIcon /></button>
      <button aria-label="Play" disabled className="grid h-12 w-12 place-items-center rounded-full bg-white text-[#090723] opacity-60"><PlayIcon /></button>
      <button aria-label="Fast forward" disabled className="opacity-50"><ForwardIcon /></button>
      <span className="text-[11px] text-muted">Audio not bundled yet</span>
    </div>
  </div>
}