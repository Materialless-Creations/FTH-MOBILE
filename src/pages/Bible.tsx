import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { loadBible } from '../lib/data'
import type { BibleData, BibleBook, BibleVerse } from '../lib/types'
import { ChevronLeft, ChevronRight, ForwardIcon, PlayIcon, RewindIcon } from '../components/icons'
import { usePrefs } from '../lib/prefs-context'

export default function Bible() {
  const { bookId, chapter } = useParams()
  const nav = useNavigate()
  const { setPrefs } = usePrefs()
  const [data, setData] = useState<BibleData | null>(null)
  const [err, setErr] = useState('')
  const [selBook, setSelBook] = useState(bookId || 'jhn')
  const [selCh, setSelCh] = useState(Number(chapter || 3))
  const [action, setAction] = useState<{ v: BibleVerse; book: BibleBook; ch: number } | null>(null)
  const [audioOpen, setAudioOpen] = useState(false)

  useEffect(() => { loadBible().then(setData).catch(e => setErr(String(e))) }, [])
  useEffect(() => { if (bookId) setSelBook(bookId); if (chapter) setSelCh(Number(chapter)) }, [bookId, chapter])
  useEffect(() => { if (bookId && chapter) setPrefs(p => ({ ...p, lastBible: { bookId, chapter: Number(chapter) } })) }, [bookId, chapter, setPrefs])

  const book = useMemo(() => data?.books.find(b => b.id === selBook) ?? data?.books[0], [data, selBook])
  const verses = useMemo(() => {
    if (!data || !book) return []
    return data.verses[book.id]?.[String(selCh)] ?? []
  }, [data, book, selCh])

  const go = (bid: string, ch: number) => { setSelBook(bid); setSelCh(ch); nav(`/bible/${bid}/${ch}`) }
  const flatChapters = useMemo(() => {
    if (!data) return [] as { book: BibleBook; ch: number }[]
    const out: { book: BibleBook; ch: number }[] = []
    for (const b of data.books) for (let c = 1; c <= b.chapters; c++) out.push({ book: b, ch: c })
    return out
  }, [data])
  const idx = flatChapters.findIndex(x => x.book.id === (book?.id ?? '') && x.ch === selCh)
  const prev = idx > 0 ? flatChapters[idx - 1] : null
  const next = idx >= 0 && idx < flatChapters.length - 1 ? flatChapters[idx + 1] : null

  if (err) return <div className="card text-center text-muted">Could not load Bible data. {err}</div>
  if (!data || !book) return <div className="card text-center text-muted">Loading Bible…</div>

  return <div className="mx-auto max-w-2xl">
    <div className="mb-5 flex items-center justify-between gap-3">
      <h1 className="text-[24px] font-bold leading-none text-fg">{book.name} {selCh}</h1>
      <div className="flex items-center gap-2">
        <Link to="/bible/versions" className="icon-btn gap-1.5 text-[14px] font-medium no-underline">
          {data.translation.abbreviation}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m6 9 6 6 6-6" /></svg>
        </Link>
        <button onClick={() => setAudioOpen(v => !v)} aria-label="Audio" className="icon-btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 10v4M7 7v10M11 4v16M15 7v10M19 10v4" /></svg>
        </button>
      </div>
    </div>

    {audioOpen && <div className="mb-4 rounded-[10px] bg-surface px-4 py-4">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium text-fg">Audio Bible · {book.name} {selCh}</p>
        <span className="text-[11px] text-muted">1x</span>
      </div>
      <div className="mt-3 flex gap-1">
        {verses.slice(0, 30).map((v, i) => <span key={v.v} className={`h-[3px] flex-1 rounded-full ${i === 0 ? 'bg-accent' : 'bg-line'}`} />)}
        {verses.length === 0 && <span className="h-[3px] flex-1 rounded-full bg-line" />}
      </div>
      <div className="mt-4 flex items-center justify-center gap-8 text-fg">
        <button disabled className="opacity-50" aria-label="Rewind"><RewindIcon /></button>
        <button disabled className="grid h-12 w-12 place-items-center rounded-full bg-white text-[#090723] opacity-60" aria-label="Play"><PlayIcon /></button>
        <button disabled className="opacity-50" aria-label="Fast forward"><ForwardIcon /></button>
      </div>
      <p className="mt-2 text-center text-[11px] text-muted">Audio recordings are not bundled in this build.</p>
    </div>}

    <article>
      {verses.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-[24px] font-bold text-fg">Chapter text not available in this build.</p>
          <p className="mx-auto mt-3 max-w-md text-[14px] leading-7 text-muted">The King James Version is bundled offline. If this chapter looks empty, try reloading the app once to refresh the cached Bible data.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {Object.keys(data.verses[book.id] ?? {}).slice(0, 12).map(ch => (
              <button key={ch} onClick={() => go(book.id, Number(ch))} className="pill-topic">Chapter {ch}</button>
            ))}
            {Object.keys(data.verses[book.id] ?? {}).length === 0 && <p className="text-sm text-muted">No sample chapters for this book yet.</p>}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {verses.map(v => (
            <div key={v.v}>
              {v.h && <p className="mb-2 mt-6 text-[13px] font-bold uppercase tracking-[0.14em] text-muted">{v.h}</p>}
              <p role="button" tabIndex={0} onClick={() => setAction({ v, book, ch: selCh })} onKeyDown={(e)=>{if(e.key==='Enter'||e.key===' ') {e.preventDefault(); setAction({ v, book, ch: selCh })}}} className="cursor-pointer rounded-[4px] text-[18px] font-medium leading-[1.6] text-fg hover:bg-accent/10">
                <span className="mr-2 font-bold text-accent">{v.v}.</span>
                <span className={v.r ? 'text-[#FF8F8F]' : ''}>{v.t}</span>
              </p>
            </div>
          ))}
        </div>
      )}
    </article>

    <Link to="/bible/search" aria-label="Search Bible" className="fixed bottom-[100px] right-5 z-30 grid h-[56px] w-[56px] place-items-center rounded-[20px] bg-accent text-white no-underline shadow-lg">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
    </Link>

    <div className="pointer-events-none fixed inset-x-0 bottom-[84px] z-30 mx-auto flex max-w-2xl -translate-x-0 justify-between px-4">
      <button aria-label="Previous chapter" disabled={!prev} onClick={() => prev && go(prev.book.id, prev.ch)} className="pointer-events-auto grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-line bg-surface text-fg shadow-lg disabled:cursor-default disabled:opacity-30"><ChevronLeft /></button>
      <button aria-label="Next chapter" disabled={!next} onClick={() => next && go(next.book.id, next.ch)} className="pointer-events-auto grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-line bg-surface text-fg shadow-lg disabled:cursor-default disabled:opacity-30"><ChevronRight /></button>
    </div>

    {action && <VerseAction action={action} onClose={() => setAction(null)} />}
  </div>
}

function VerseAction({ action, onClose }: { action: { v: BibleVerse; book: BibleBook; ch: number }; onClose: () => void }) {
  const ref = `${action.book.name} ${action.ch}:${action.v.v}`
  const text = `"${action.v.t}" — ${ref} (KJV)`
  const copy = async () => { try { await navigator.clipboard.writeText(text) } catch {} onClose() }
  const sendToNotes = () => {
    const draft = localStorage.getItem('fth:note-draft')
    const next = (draft ? draft + '\n\n' : '') + `> ${action.v.t}\n— ${ref}\n`
    localStorage.setItem('fth:note-draft', next)
    onClose(); window.location.assign(import.meta.env.BASE_URL + 'notes')
  }
  return <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
    <button aria-label="Close" className="absolute inset-0 border-0 bg-black/55" onClick={onClose} />
    <div className="relative w-full max-w-lg rounded-t-[20px] border border-line bg-surface p-6 sm:rounded-[20px]">
      <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-accent">{ref}</p>
      <p className="mt-3 text-[18px] leading-[1.7] text-fg">“{action.v.t}”</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={copy} className="pill-primary">Copy verse</button>
        <button onClick={sendToNotes} className="pill-outline">Send to Notes</button>
        <button onClick={onClose} className="pill-outline">Close</button>
      </div>
    </div>
  </div>
}