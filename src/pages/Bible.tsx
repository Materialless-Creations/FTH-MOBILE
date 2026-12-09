import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { loadBible } from '../lib/data'
import type { BibleData, BibleBook, BibleVerse } from '../lib/types'
import { ChevronLeft, ChevronRight } from '../components/icons'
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
  const [bookQuery, setBookQuery] = useState('')
  const [refQuery, setRefQuery] = useState('')

  useEffect(() => { loadBible().then(setData).catch(e => setErr(String(e))) }, [])
  useEffect(() => { if (bookId) setSelBook(bookId); if (chapter) setSelCh(Number(chapter)) }, [bookId, chapter])
  useEffect(() => { if (bookId && chapter) setPrefs(p => ({ ...p, lastBible: { bookId, chapter: Number(chapter) } })) }, [bookId, chapter, setPrefs])

  const book = useMemo(() => data?.books.find(b => b.id === selBook) ?? data?.books[0], [data, selBook])
  const filteredBooks = useMemo(() => {
    if (!data) return []
    const q = bookQuery.trim().toLowerCase()
    if (!q) return data.books
    return data.books.filter(b => b.name.toLowerCase().includes(q))
  }, [data, bookQuery])
  const verses = useMemo(() => {
    if (!data || !book) return []
    return data.verses[book.id]?.[String(selCh)] ?? []
  }, [data, book, selCh])

  const go = (bid: string, ch: number) => { setSelBook(bid); setSelCh(ch); nav(`/bible/${bid}/${ch}`) }
  const submitRef = (e: React.FormEvent) => {
    e.preventDefault()
    const t = refQuery.trim()
    if (!t || !data) return
    // try book name + chapter[:verse]
    const m = t.match(/^(.*?)[\s,]+(\d{1,3})(?::(\d{1,3}))?$/)
    let bid = book?.id ?? 'jhn'
    let ch = selCh
    if (m) {
      const name = m[1].trim().toLowerCase()
      const found = data.books.find(b => b.name.toLowerCase() === name || b.id === name || b.name.toLowerCase().startsWith(name))
      if (found) bid = found.id
      ch = Number(m[2])
    } else if (/^\d{1,3}$/.test(t)) {
      ch = Number(t)
    } else if (/^\d{1,3}:\d{1,3}$/.test(t)) {
      const [c] = t.split(':'); ch = Number(c)
    }
    if (ch >= 1 && ch <= (data.books.find(b => b.id === bid)?.chapters ?? 999)) {
      go(bid, ch)
      setRefQuery('')
    }
  }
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

  return <div className="mx-auto max-w-4xl">
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted">Holy Bible · {data.translation.abbreviation}</p>
        <h1 className="serif mt-2 text-[40px] font-semibold leading-tight text-fg sm:text-[48px]">{book.name} <span className="text-muted">{selCh}</span></h1>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input value={bookQuery} onChange={e => setBookQuery(e.target.value)} placeholder="Search book…" className="h-11 rounded-[12px] border border-line bg-surface px-3 text-sm text-fg outline-none placeholder:text-muted focus:border-accent/50 sm:w-40" />
        <select value={book.id} onChange={e => go(e.target.value, 1)} className="h-11 rounded-[12px] border border-line bg-surface px-3 text-sm text-fg outline-none">
          {filteredBooks.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <form onSubmit={submitRef} className="flex gap-2">
          <input value={refQuery} onChange={e => setRefQuery(e.target.value)} placeholder="Go to ch:verse…" className="h-11 w-full rounded-[12px] border border-line bg-surface px-3 text-sm text-fg outline-none placeholder:text-muted focus:border-accent/50 sm:w-40" />
          <button type="submit" className="pill-primary shrink-0">Go</button>
        </form>
        <select value={selCh} onChange={e => go(book.id, Number(e.target.value))} className="h-11 w-24 rounded-[12px] border border-line bg-surface px-3 text-sm text-fg outline-none">
          {Array.from({ length: book.chapters }, (_, i) => i + 1).map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
    </div>

    <article className="card mx-auto max-w-[760px] px-5 py-8 sm:px-10 sm:py-10">
      <div className="mx-auto max-w-[65ch]">
        {verses.length === 0 ? (
          <div className="py-10 text-center">
            <p className="serif text-[28px] text-fg">Chapter text not available in this build.</p>
            <p className="mx-auto mt-4 max-w-md text-[14px] leading-7 text-muted">This offline demo includes a curated KJV sample (947 verses across books) recovered from the project archive. The reader is ready for a full KJV dataset drop-in.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {Object.keys(data.verses[book.id] ?? {}).slice(0, 12).map(ch => (
                <button key={ch} onClick={() => go(book.id, Number(ch))} className="pill-topic">Chapter {ch}</button>
              ))}
              {Object.keys(data.verses[book.id] ?? {}).length === 0 && <p className="text-sm text-muted">No sample chapters for this book yet.</p>}
            </div>
          </div>
        ) : (
          <div className="reader-text text-fg">
            {verses.map(v => (
              <span key={v.v}>
                {v.h && <span className="mb-3 mt-8 block font-sans text-[13px] font-bold uppercase tracking-[0.14em] text-muted">{v.h}</span>}
                <span role="button" tabIndex={0} onClick={() => setAction({ v, book, ch: selCh })} onKeyDown={(e)=>{if(e.key==='Enter'||e.key===' ') {e.preventDefault(); setAction({ v, book, ch: selCh })}}} className="cursor-pointer rounded-[3px] hover:bg-accent/10">
                  <sup className="mr-1 select-none font-sans font-bold text-accent" style={{ fontSize: '0.68em', lineHeight: 0 }}>{v.v}</sup>
                  <span className={v.r ? 'text-[#f0b4b7]' : ''}>{v.t} </span>
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
    </article>

    <div className="pointer-events-none fixed inset-x-0 bottom-[92px] z-30 mx-auto flex max-w-5xl justify-between px-4 sm:px-8">
      <button aria-label="Previous chapter" disabled={!prev} onClick={() => prev && go(prev.book.id, prev.ch)} className="pointer-events-auto grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-line bg-surface/95 text-fg shadow-lg backdrop-blur disabled:cursor-default disabled:opacity-30"><ChevronLeft /></button>
      <button aria-label="Next chapter" disabled={!next} onClick={() => next && go(next.book.id, next.ch)} className="pointer-events-auto grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-line bg-surface/95 text-fg shadow-lg backdrop-blur disabled:cursor-default disabled:opacity-30"><ChevronRight /></button>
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
    location.hash = '#/notes' // fallback; router will handle via link below
    onClose(); window.location.assign(import.meta.env.BASE_URL + 'notes')
  }
  return <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
    <button aria-label="Close" className="absolute inset-0 border-0 bg-black/55" onClick={onClose} />
    <div className="relative w-full max-w-lg rounded-t-[20px] border border-line bg-surface p-6 sm:rounded-[20px]">
      <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-accent">{ref}</p>
      <p className="serif mt-3 text-[20px] leading-[1.7] text-fg">“{action.v.t}”</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={copy} className="pill-primary">Copy verse</button>
        <button onClick={sendToNotes} className="pill-outline">Send to Notes</button>
        <button onClick={onClose} className="pill-outline">Close</button>
      </div>
    </div>
  </div>
}
