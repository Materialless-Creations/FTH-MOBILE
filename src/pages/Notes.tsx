import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loadNotes, saveNotes, uid, formatDate } from '../lib/store'
import type { Note } from '../lib/types'

const SEED_TITLE = 'Welcome to Notes'
const SEED_BODY = `This is your local-first study notebook.

- Notes are saved on this device (IndexedDB).
- Type a hymn reference like Hymn 47 to link it.
- Type a Bible reference like John 3:16 to link it.

> "Thy word have I hid in mine heart..." — Psalm 119:11`

export default function Notes() {
  const nav = useNavigate()
  const [notes, setNotes] = useState<Note[]>([])

  const [tab, setTab] = useState<'all' | 'folders'>('all')
  const [folderFilter, setFolderFilter] = useState('')

  useEffect(() => { (async () => {
    let ns = await loadNotes()
    if (ns.length === 0) {
      const seed: Note = { id: uid(), title: SEED_TITLE, body: SEED_BODY, createdAt: Date.now(), updatedAt: Date.now() }
      ns = [seed]
      await saveNotes(ns)
    }
    const draft = localStorage.getItem('fth:note-draft')
    if (draft) {
      const n: Note = { id: uid(), title: 'Note from Bible', body: draft, createdAt: Date.now(), updatedAt: Date.now() }
      ns = [n, ...ns]
      localStorage.removeItem('fth:note-draft')
      await saveNotes(ns)
    }
    setNotes(ns)
  })() }, [])

  const folders = useMemo(() => {
    const map = new Map<string, number>()
    for (const n of notes) if (n.folder) map.set(n.folder, (map.get(n.folder) ?? 0) + 1)
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [notes])

  const visible = useMemo(() => {
    const list = folderFilter ? notes.filter(n => n.folder === folderFilter) : notes
    return [...list].sort((a, b) => b.updatedAt - a.updatedAt)
  }, [notes, folderFilter])

  const create = async () => {
    const n: Note = { id: uid(), title: 'New note', body: '', createdAt: Date.now(), updatedAt: Date.now(), folder: folderFilter || undefined }
    const next = [n, ...notes]
    setNotes(next)
    await saveNotes(next)
    nav(`/notes/${n.id}`)
  }

  return <div className="mx-auto max-w-2xl">
    <div className="flex items-center justify-between">
      <h1 className="text-[24px] font-bold text-accent">notes</h1>
      <button onClick={create} className="icon-btn" aria-label="New note">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
      </button>
    </div>

    <div className="mt-4 flex border-b border-line">
      <button onClick={() => { setTab('all'); setFolderFilter('') }} className={`flex-1 pb-2 text-center text-[18px] font-bold ${tab === 'all' ? 'border-b-2 border-accent text-accent' : 'text-muted'}`}>All</button>
      <button onClick={() => setTab('folders')} className={`flex-1 pb-2 text-center text-[18px] font-medium ${tab === 'folders' ? 'border-b-2 border-accent text-accent' : 'text-muted'}`}>Folders</button>
    </div>

    {tab === 'folders' && folders.length > 0 && (
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => setFolderFilter('')} className={`pill-topic ${folderFilter === '' ? 'active' : ''}`}>All</button>
        {folders.map(([f, count]) => <button key={f} onClick={() => setFolderFilter(f)} className={`pill-topic ${folderFilter === f ? 'active' : ''}`}>{f} · {count}</button>)}
      </div>
    )}

    {tab === 'folders' && folders.length === 0 && <p className="mt-24 text-center text-[20px] font-medium text-fg">Folders you create appear here</p>}
    {tab === 'all' && visible.length === 0 && <p className="mt-24 text-center text-[20px] font-medium text-fg">Notes you add appear here</p>}

    <div className="mt-4 space-y-2 pb-4">
      {visible.map(n => (
        <Link key={n.id} to={`/notes/${n.id}`} className="block rounded-[10px] bg-surface px-4 py-3 no-underline">
          <div className="flex items-center justify-between gap-3">
            <p className="truncate text-[16px] font-medium text-fg">{n.title || 'Untitled note'}</p>
            {n.folder && <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-[10px] text-muted">{n.folder}</span>}
          </div>
          <p className="mt-0.5 line-clamp-2 text-[13px] leading-5 text-muted">{n.body || 'Empty note'}</p>
          <p className="mt-1 text-[11px] text-muted">{formatDate(n.updatedAt)}</p>
        </Link>
      ))}
    </div>
  </div>
}