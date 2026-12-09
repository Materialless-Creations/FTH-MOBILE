import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft } from '../components/icons'

export default function About() {
  const nav = useNavigate()
  return <div className="mx-auto max-w-2xl">
    <div className="flex items-center gap-3">
      <button aria-label="Back" onClick={() => nav(-1)} className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-fg"><ChevronLeft /></button>
      <h1 className="text-[24px] font-bold text-fg">About this App</h1>
    </div>

    <div className="mt-14 flex flex-col items-center text-center">
      <div className="grid h-[110px] w-[110px] place-items-center rounded-[28px] bg-bar">
        <div className="text-center">
          <p className="text-[34px] font-bold leading-none tracking-[0.06em] text-fg">FTH</p>
          <p className="mt-1 text-[8px] font-light uppercase tracking-[0.18em] text-accent">Faith Tabernacle<br />Hymnbook</p>
        </div>
      </div>
      <p className="mt-5 text-[18px] font-medium text-fg">FTH Mobile</p>
      <p className="mt-1 text-[14px] text-muted">Version 1.0 Beta</p>
    </div>

    <div className="mt-10 border-t border-line" />

    <div className="mt-6 space-y-3 pb-6 text-[14px] leading-7 text-muted">
      <p>Faith Tabernacle Congregation Hymns (1–1000), arranged by Mark C. Agorson, with Bible reading, search, favourites and notes.</p>
      <p>100% free · offline-ready · built for everyone.</p>
      <div className="flex flex-wrap gap-3 pt-2">
        <Link to="/feedback" className="pill-outline no-underline">Send feedback</Link>
        <Link to="/settings" className="pill-outline no-underline">Settings</Link>
      </div>
    </div>
  </div>
}