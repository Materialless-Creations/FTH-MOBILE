import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadNotes, saveNotes, uid, formatDate } from '../lib/store'
import type { Note } from '../lib/types'

const SEED_TITLE = 'Welcome to Notes'
const SEED_BODY = `This is your local-first study notebook.

- Notes are saved on this device (IndexedDB).
- Type a hymn reference like Hymn 47 to link it.
- Type a Bible reference like John 3:16 to link it.

> "Thy word have I hid in mine heart..." — Psalm 119:11`

export default function Notes() {
  const [notes, setNotes] = useState<Note[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [folderFilter, setFolderFilter] = useState<string>('')

  useEffect(() => { (async () => {
    let ns = await loadNotes()
    const draft = localStorage.getItem('fth:note-draft')
    if (ns.length === 0) {
      const seed: Note = { id: uid(), title: SEED_TITLE, body: SEED_BODY, createdAt: Date.now(), updatedAt: Date.now() }
      ns = [seed]
      await saveNotes(ns)
    }
    if (draft) {
      const n: Note = { id: uid(), title: 'Note from Bible', body: draft, createdAt: Date.now(), updatedAt: Date.now() }
      ns = [n, ...ns]
      localStorage.removeItem('fth:note-draft')
      await saveNotes(ns)
      setActiveId(n.id)
    }
    setNotes(ns); if (!draft) setActiveId(ns[0]?.id ?? null); setLoaded(true)
  })() }, [])

  useEffect(() => { if (loaded) saveNotes(notes) }, [notes, loaded])

  const active = notes.find(n => n.id === activeId) ?? null
  const folders = useMemo(() => Array.from(new Set(notes.map(n => n.folder).filter(Boolean) as string[])).sort(), [notes])
  const visibleNotes = folderFilter ? notes.filter(n => n.folder === folderFilter) : notes
  const update = (patch: Partial<Note>) => { if (!active) return; setNotes(ns => ns.map(n => n.id === active.id ? { ...n, ...patch, updatedAt: Date.now() } : n)) }
  const create = () => { const n: Note = { id: uid(), title: 'New note', body: '', createdAt: Date.now(), updatedAt: Date.now() }; setNotes(ns => [n, ...ns]); setActiveId(n.id) }
  const remove = (id: string) => { setNotes(ns => { const next = ns.filter(n => n.id !== id); if (activeId === id) setActiveId(next[0]?.id ?? null); return next }) }

  const exportJSON = () => download('fth-notes.json', JSON.stringify(notes, null, 2), 'application/json')
  const exportMD = () => download('fth-notes.md', notes.map(n => `# ${n.title}\n\n${n.body}\n`).join('\n---\n\n'), 'text/markdown')
  const importJSON = async (file: File) => {
    try { const incoming = JSON.parse(await file.text()) as Note[]; if (Array.isArray(incoming)) { setNotes(ns => [...incoming.filter(x=>x?.id&&x?.body!==undefined), ...ns]) } } catch {}
  }

  return <div>
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-muted">Local-first · Private on this device</p>
        <h1 className="serif mt-2 text-[40px] font-semibold leading-tight text-fg sm:text-[52px]">Notes</h1>
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={create} className="pill-primary">New note</button>
        <button onClick={exportMD} className="pill-outline">Export MD</button>
        <button onClick={exportJSON} className="pill-outline">Export JSON</button>
        <label className="pill-outline cursor-pointer">Import JSON<input type="file" accept="application/json" className="hidden" onChange={e => { const f=e.target.files?.[0]; if(f) importJSON(f); e.currentTarget.value='' }} /></label>
      </div>
    </div>

    <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="card" style={{ padding: 12 }}>
        {folders.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5 px-1">
            <button onClick={() => setFolderFilter('')} className={`rounded-full border px-2.5 py-1 text-[11px] ${folderFilter==='' ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted'}`}>All</button>
            {folders.map(f => <button key={f} onClick={() => setFolderFilter(f)} className={`rounded-full border px-2.5 py-1 text-[11px] ${folderFilter===f ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted'}`}>{f}</button>)}
          </div>
        )}
        <div className="max-h-[60vh] overflow-auto">
          {visibleNotes.map(n => (
            <button key={n.id} onClick={() => setActiveId(n.id)} className={`mb-1 flex w-full cursor-pointer flex-col rounded-[12px] border-0 px-3 py-3 text-left transition ${n.id===activeId ? 'bg-white/7' : 'bg-transparent hover:bg-white/4'}`}>
              <span className="truncate text-[14px] font-medium text-fg">{n.title || 'Untitled note'}</span>
              <span className="mt-1 text-[12px] text-muted">{formatDate(n.updatedAt)}</span>
            </button>
          ))}
          {notes.length === 0 && <p className="px-3 py-8 text-center text-sm text-muted">No notes yet.</p>}
        </div>
      </div>

      <div className="card min-h-[50vh]">
        {active ? (
          <>
            <div className="mb-4 flex items-start justify-between gap-3">
              <input value={active.title} onChange={e => update({ title: e.target.value })} placeholder="Note title" className="w-full border-0 bg-transparent serif text-[30px] font-semibold text-fg outline-none placeholder:text-muted/60" />
              <button onClick={() => remove(active.id)} className="shrink-0 cursor-pointer rounded-full border border-line bg-transparent px-3 py-1.5 text-[12px] text-muted hover:text-accent">Delete</button>
            </div>
            <div className="mb-4">
              <input value={active.folder ?? ''} onChange={e => update({ folder: e.target.value.trim() || undefined })} placeholder="Folder (optional)" className="w-full rounded-[10px] border border-line bg-surface-2 px-3 py-2 text-[13px] text-fg outline-none placeholder:text-muted/60 focus:border-accent/50" />
            </div>
            <textarea value={active.body} onChange={e => update({ body: e.target.value })} placeholder="Write your note… Use Hymn 47 or John 3:16 to create links." className="min-h-[28vh] w-full resize-y border-0 bg-transparent text-[15px] leading-7 text-fg outline-none placeholder:text-muted/60" />
            <div className="mt-6 border-t border-line pt-5">
              <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">Preview &amp; links</p>
              <div className="reader-text text-[17px]"><NotePreview body={active.body} /></div>
            </div>
          </>
        ) : <p className="text-muted">Select or create a note.</p>}
      </div>
    </div>
  </div>
}

type LinkPart =
  | { type: 'text'; value: string }
  | { type: 'hymn'; value: string; n: number }
  | { type: 'bible'; value: string; bookId: string; chapter: number }

function NotePreview({ body }: { body: string }) {
  const parts = useMemo(() => linkify(body), [body])
  return <div className="whitespace-pre-wrap">{parts.map((p, i) => {
    if (p.type === 'hymn') return <Link key={i} to={`/hymns/${p.n}`} className="text-accent underline decoration-accent/40 underline-offset-2">{p.value}</Link>
    if (p.type === 'bible') return <Link key={i} to={`/bible/${p.bookId}/${p.chapter}`} className="text-accent underline decoration-accent/40 underline-offset-2">{p.value}</Link>
    return <span key={i}>{p.value}</span>
  })}</div>
}

const BOOK_ALIASES: Record<string,string> = {
  genesis:'gen', gen:'gen', exodus:'exo', exo:'exo', leviticus:'lev', lev:'lev', numbers:'num', num:'num', deuteronomy:'deu', deu:'deu',
  joshua:'jos', jos:'jos', judges:'jdg', jdg:'jdg', ruth:'rut', rut:'rut', '1 samuel':'1sa','1samuel':'1sa','1sa':'1sa','2 samuel':'2sa','2samuel':'2sa','2sa':'2sa',
  '1 kings':'1ki','1kings':'1ki','1ki':'1ki','2 kings':'2ki','2kings':'2ki','2ki':'2ki', ezra:'ezr', nehemiah:'neh', neh:'neh', esther:'est', job:'job',
  psalm:'psa', psalms:'psa', psa:'psa', ps:'psa', proverbs:'pro', prov:'pro', pro:'pro', ecclesiastes:'ecc', ecc:'ecc', 'song of solomon':'sng', song:'sng', sng:'sng',
  isaiah:'isa', isa:'isa', jeremiah:'jer', jer:'jer', lamentations:'lam', lam:'lam', ezekiel:'ezk', ezk:'ezk', daniel:'dan', dan:'dan',
  hosea:'hos', hos:'hos', joel:'jol', amos:'amo', obadiah:'oba', jonah:'jon', micah:'mic', nahum:'nam', habakkuk:'hab', zephaniah:'zep', haggai:'hag', zechariah:'zec', malachi:'mal',
  matthew:'mat', matt:'mat', mat:'mat', mark:'mrk', mrk:'mrk', luke:'luk', luk:'luk', john:'jhn', jhn:'jhn', jn:'jhn', acts:'act', act:'act',
  romans:'rom', rom:'rom', '1 corinthians':'1co','1corinthians':'1co','1co':'1co','2 corinthians':'2co','2corinthians':'2co','2co':'2co',
  galatians:'gal', gal:'gal', ephesians:'eph', eph:'eph', philippians:'php', php:'php', colossians:'col', col:'col',
  '1 thessalonians':'1th','1thessalonians':'1th','1th':'1th','2 thessalonians':'2th','2thessalonians':'2th','2th':'2th',
  '1 timothy':'1ti','1timothy':'1ti','1ti':'1ti','2 timothy':'2ti','2timothy':'2ti','2ti':'2ti', titus:'tit', tit:'tit', philemon:'phm', phm:'phm',
  hebrews:'heb', heb:'heb', james:'jas', jas:'jas', '1 peter':'1pe','1peter':'1pe','1pe':'1pe','2 peter':'2pe','2peter':'2pe','2pe':'2pe',
  '1 john':'1jn','1john':'1jn','1jn':'1jn','2 john':'2jn','2john':'2jn','2jn':'2jn','3 john':'3jn','3john':'3jn','3jn':'3jn', jude:'jud', revelation:'rev', rev:'rev'
}
function linkify(body: string): LinkPart[] {
  const out: LinkPart[] = []
  const re = /\b(Hymn\s+#?(\d{1,4}))\b|\b((?:[1-3]\s*)?(?:Genesis|Gen|Exodus|Exo|Leviticus|Lev|Numbers|Num|Deuteronomy|Deu|Joshua|Jos|Judges|Jdg|Ruth|Rut|1\s*Samuel|1\s*Sam|2\s*Samuel|2\s*Sam|1\s*Kings|2\s*Kings|Ezra|Nehemiah|Neh|Esther|Job|Psalms?|Ps|Proverbs|Prov|Pro|Ecclesiastes|Ecc|Song(?:\s+of\s+Solomon)?|Isaiah|Isa|Jeremiah|Jer|Lamentations|Lam|Ezekiel|Ezk|Daniel|Dan|Hosea|Hos|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Matt|Mat|Mark|Mrk|Luke|Luk|John|Jn|Jhn|Acts|Romans|Rom|1\s*Corinthians|1\s*Co|2\s*Corinthians|2\s*Co|Galatians|Gal|Ephesians|Eph|Philippians|Php|Colossians|Col|1\s*Thessalonians|1\s*Th|2\s*Thessalonians|2\s*Th|1\s*Timothy|1\s*Ti|2\s*Timothy|2\s*Ti|Titus|Tit|Philemon|Phm|Hebrews|Heb|James|Jas|1\s*Peter|1\s*Pe|2\s*Peter|2\s*Pe|1\s*John|1\s*Jn|2\s*John|2\s*Jn|3\s*John|3\s*Jn|Jude|Revelation|Rev)\s+(\d{1,3})(?::(\d{1,3}))?)\b/gi
  let last = 0; let m: RegExpExecArray | null
  while ((m = re.exec(body))) {
    if (m.index > last) out.push({ type:'text', value: body.slice(last, m.index) })
    if (m[1]) { const n = Number(m[2]); if (n>=1 && n<=1000) out.push({ type:'hymn', value:m[1], n }); else out.push({type:'text', value:m[0]}) }
    else {
      const rawBook = m[3].replace(/\s+/g,' ').trim().toLowerCase()
      const bookId = BOOK_ALIASES[rawBook]
      const chapter = Number(m[4])
      if (bookId && chapter>=1) out.push({ type:'bible', value:m[3]+ ' ' + m[4] + (m[5]?':'+m[5]:''), bookId, chapter })
      else out.push({ type:'text', value:m[0] })
    }
    last = m.index + m[0].length
  }
  if (last < body.length) out.push({ type:'text', value: body.slice(last) })
  return out.length ? out : [{ type:'text', value: body }]
}
function download(name: string, content: string, type: string) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type })); a.download = name; a.click(); URL.revokeObjectURL(a.href)
}
