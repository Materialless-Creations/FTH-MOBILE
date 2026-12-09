import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadBible } from '../lib/data'
import type { BibleData, BibleBook } from '../lib/types'
import { ChevronLeft } from '../components/icons'

type Mode = 'books' | 'chapters' | 'verses'

export default function BibleSearch() {
  const nav = useNavigate()
  const [data, setData] = useState<BibleData | null>(null)
  const [testament, setTestament] = useState<'OLD' | 'NEW'>('NEW')
  const [mode, setMode] = useState<Mode>('books')
  const [book, setBook] = useState<BibleBook | null>(null)
  const [chapter, setChapter] = useState<number | null>(null)

  useEffect(() => { loadBible().then(setData).catch(() => {}) }, [])

  const books = useMemo(() => (data?.books ?? []).filter(b => b.testament === testament), [data, testament])
  const chapters = useMemo(() => {
    if (!book) return []
    return Array.from({ length: book.chapters }, (_, i) => i + 1)
  }, [book])
  const verses = useMemo(() => {
    if (!book || !chapter || !data) return []
    return (data.verses[book.id]?.[String(chapter)] ?? []).map(v => v.v)
  }, [data, book, chapter])

  const selectBook = (b: BibleBook) => { setBook(b); setChapter(null); setMode('chapters') }
  const selectChapter = (c: number) => { setChapter(c); setMode('verses') }
  const open = () => { if (book && chapter) nav(`/bible/${book.id}/${chapter}`) }

  return <div className="mx-auto max-w-2xl">
    <div className="flex items-center gap-3">
      <button aria-label="Back" onClick={() => nav(-1)} className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-fg"><ChevronLeft /></button>
      <h1 className="text-[24px] font-bold text-fg">Search</h1>
    </div>

    <div className="mt-6 flex border-b border-line pb-2">
      {(['OLD', 'NEW'] as const).map(t => (
        <button key={t} onClick={() => { setTestament(t); setBook(null); setChapter(null); setMode('books') }} className={`flex-1 text-center text-[18px] font-medium ${testament === t ? 'text-accent' : 'text-muted'}`}>
          {t === 'OLD' ? 'Old Testament' : 'New Testament'}
        </button>
      ))}
    </div>

    <div className="mt-3 flex items-center justify-between border-b border-line pb-2">
      <div className="flex gap-4">
        {(['books', 'chapters', 'verses'] as Mode[]).map(m => (
          <button key={m} onClick={() => { if (m === 'books' || book) { setMode(m); if (m === 'chapters') setChapter(null) } }} className={`text-[18px] font-medium capitalize ${mode === m ? 'text-accent' : 'text-muted'} ${m !== 'books' && !book ? 'opacity-50' : ''}`}>{m}</button>
        ))}
      </div>
      {book && <span className="text-[16px] text-muted">{book.name}{chapter ? ` ${chapter}` : ''}</span>}
    </div>

    <div className="mt-6 grid grid-cols-3 gap-y-4 text-[15px] font-medium">
      {mode === 'books' && books.map(b => (
        <button key={b.id} onClick={() => selectBook(b)} className="text-left text-fg">{b.name}</button>
      ))}
      {mode === 'chapters' && chapters.map(c => (
        <button key={c} onClick={() => selectChapter(c)} className="text-left text-fg">{c}</button>
      ))}
      {mode === 'verses' && verses.map(v => (
        <button key={v} onClick={() => { if (book && chapter) nav(`/bible/${book.id}/${chapter}`) }} className="text-left text-fg">{v}</button>
      ))}
      {mode === 'verses' && verses.length === 0 && <p className="col-span-3 text-[14px] text-muted">No verses bundled for this chapter yet.</p>}
    </div>

    <div className="mt-8 flex justify-end">
      <button onClick={open} disabled={!book || !chapter} aria-label="Open chapter" className="grid h-14 w-14 cursor-pointer place-items-center rounded-[20px] bg-accent text-white disabled:opacity-40">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="m5 13 4 4L19 7" /></svg>
      </button>
    </div>
  </div>
}