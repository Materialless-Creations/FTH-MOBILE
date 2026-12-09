import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from '../components/icons'

const VERSIONS = [
  { id: 'KJV', name: 'King James Version', available: true },
  { id: 'RSV', name: 'Revised Standard Version', available: false },
  { id: 'IGBOB', name: 'Bible Nso', available: false },
  { id: 'PCM', name: 'Holy Bible Nigerian Pidgin English', available: false },
  { id: 'ENA', name: 'Edisana nwed Abasi Ibom', available: false },
  { id: 'BM', name: 'Bibeli Mimo', available: false },
  { id: 'SRK', name: 'Sabon Rai Don Kowa 2020', available: false },
]

export default function BibleVersions() {
  const nav = useNavigate()
  return <div className="mx-auto max-w-2xl">
    <div className="flex items-center gap-3">
      <button aria-label="Back" onClick={() => nav(-1)} className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-fg"><ChevronLeft /></button>
      <h1 className="text-[24px] font-bold text-fg">Versions</h1>
    </div>

    <div className="mt-6 space-y-6">
      {VERSIONS.map(v => (
        <div key={v.id} className={v.available ? '' : 'opacity-60'}>
          <div className="flex items-center justify-between">
            <p className="text-[18px] font-bold text-fg">{v.id}</p>
            {!v.available && <span className="rounded-full border border-line px-2.5 py-0.5 text-[11px] text-muted">Not bundled</span>}
            {v.available && <span className="rounded-full bg-accent/14 px-2.5 py-0.5 text-[11px] font-semibold text-accent">Active</span>}
          </div>
          <p className="mt-1 text-[14px] text-muted">{v.name}</p>
        </div>
      ))}
    </div>

    <p className="mt-10 text-[13px] leading-6 text-muted">Only the King James Version is bundled in this build. Additional versions can be dropped into the app data folder.</p>
  </div>
}