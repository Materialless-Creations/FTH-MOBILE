import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { loadNotes, saveNotes, formatDate } from '../lib/store'
import type { Note } from '../lib/types'
import { CameraIcon, ChevronLeft, ClipIcon, MicIcon, PencilIcon } from '../components/icons'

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

type LinkPart =
  | { type: 'text'; value: string }
  | { type: 'hymn'; value: string; n: number }
  | { type: 'bible'; value: string; bookId: string; chapter: number }

function linkify(body: string): LinkPart[] {
  const out: LinkPart[] = []
  const re = /\b(Hymn\s+#?(\d{1,4}))\b|\b((?:[1-3]\s*)?(?:Genesis|Gen|Exodus|Exo|Leviticus|Lev|Numbers|Num|Deuteronomy|Deu|Joshua|Jos|Judges|Jdg|Ruth|Rut|1\s*Samuel|1\s*Sam|2\s*Samuel|2\s*Sam|1\s*Kings|2\s*Kings|Ezra|Nehemiah|Neh|Esther|Job|Psalms?|Ps|Proverbs|Prov|Pro|Ecclesiastes|Ecc|Song(?:\s+of\s+Solomon)?|Isaiah|Isa|Jeremiah|Jer|Lamentations|Lam|Ezekiel|Ezk|Daniel|Dan|Hosea|Hos|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Matt|Mat|Mark|Mrk|Luke|Luk|John|Jn|Jhn|Acts|Romans|Rom|1\s*Corinthians|1\s*Co|2\s*Corinthians|2\s*Co|Galatians|Gal|Ephesians|Eph|Philippians|Php|Colossians|Col|1\s*Thessalonians|1\s*Th|2\s*Thessalonians|2\s*Th|1\s*Timothy|1\s*Ti|2\s*Timothy|2\s*Ti|Titus|Tit|Philemon|Phm|Hebrews|Heb|James|Jas|1\s*Peter|1\s*Pe|2\s*Peter|2\s*Pe|1\s*John|1\s*Jn|2\s*John|2\s*Jn|3\s*John|3\s*Jn|Jude|Revelation|Rev)\s+(\d{1,3})(?::(\d{1,3}))?)\b/gi
  let last = 0; let m: RegExpExecArray | null
  while ((m = re.exec(body))) {
    if (m.index > last) out.push({ type: 'text', value: body.slice(last, m.index) })
    if (m[1]) { const n = Number(m[2]); if (n >= 1 && n <= 1000) out.push({ type: 'hymn', value: m[1], n }); else out.push({ type: 'text', value: m[0] }) }
    else {
      const rawBook = m[3].replace(/\s+/g, ' ').trim().toLowerCase()
      const bookId = BOOK_ALIASES[rawBook]
      const chapter = Number(m[4])
      if (bookId && chapter >= 1) out.push({ type: 'bible', value: m[3] + ' ' + m[4] + (m[5] ? ':' + m[5] : ''), bookId, chapter })
      else out.push({ type: 'text', value: m[0] })
    }
    last = m.index + m[0].length
  }
  if (last < body.length) out.push({ type: 'text', value: body.slice(last) })
  return out.length ? out : [{ type: 'text', value: body }]
}

function NotePreview({ body }: { body: string }) {
  const parts = useMemo(() => linkify(body), [body])
  return <div className="whitespace-pre-wrap">{parts.map((p, i) => {
    if (p.type === 'hymn') return <Link key={i} to={`/hymns/${p.n}`} className="text-accent underline decoration-accent/40 underline-offset-2">{p.value}</Link>
    if (p.type === 'bible') return <Link key={i} to={`/bible/${p.bookId}/${p.chapter}`} className="text-accent underline decoration-accent/40 underline-offset-2">{p.value}</Link>
    return <span key={i}>{p.value}</span>
  })}</div>
}

export default function NoteEditor() {
  const { id } = useParams()
  const nav = useNavigate()
  const [note, setNote] = useState<Note | null>(null)
  const [allNotes, setAllNotes] = useState<Note[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => { loadNotes().then(ns => { setAllNotes(ns); setNote(ns.find(n => n.id === id) ?? null); setLoaded(true) }) }, [id])

  const update = (patch: Partial<Note>) => setNote(n => n ? { ...n, ...patch, updatedAt: Date.now() } : n)
  const done = async () => {
    if (!note) return
    const next = allNotes.map(n => n.id === note.id ? note : n)
    await saveNotes(next)
    nav('/notes')
  }
  const remove = async () => {
    if (!note) return
    await saveNotes(allNotes.filter(n => n.id !== note.id))
    nav('/notes')
  }

  if (!loaded) return <div className="card text-center text-muted">Loading…</div>
  if (!note) return <div className="card text-center text-muted">Note not found. <Link to="/notes" className="text-accent">Back to notes</Link></div>

  const folders = [...new Set(allNotes.map(n => n.folder).filter(Boolean) as string[])]

  return <div className="mx-auto max-w-2xl">
    <div className="flex items-center justify-between">
      <button aria-label="Back" onClick={() => nav('/notes')} className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-fg"><ChevronLeft /></button>
      <button onClick={done} className="cursor-pointer border-0 bg-transparent text-[18px] font-bold text-accent">Done</button>
    </div>

    <div className="mt-3 flex items-center gap-2">
      <select value={note.folder ?? ''} onChange={e => update({ folder: e.target.value || undefined })} className="h-10 rounded-[10px] border border-accent bg-accent/10 px-3 text-[14px] font-bold text-accent outline-none">
        <option value="">All note</option>
        {folders.map(f => <option key={f} value={f}>{f}</option>)}
      </select>
      <span className="text-[11px] text-muted">{formatDate(note.updatedAt)}</span>
    </div>

    <input value={note.title} onChange={e => update({ title: e.target.value })} placeholder="Note title" className="mt-5 w-full border-0 bg-transparent text-[22px] font-bold text-fg outline-none placeholder:text-muted/60" />

    <textarea value={note.body} onChange={e => update({ body: e.target.value })} placeholder="Start writing…." className="mt-2 min-h-[38vh] w-full resize-y border-0 bg-transparent text-[16px] leading-7 text-fg outline-none placeholder:text-muted/60" />

    {note.body && <div className="mt-5 border-t border-line pt-4">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Preview &amp; links</p>
      <div className="text-[15px] leading-7 text-fg"><NotePreview body={note.body} /></div>
    </div>}

    <div className="mt-6 flex items-center justify-between rounded-[10px] bg-bar px-4 py-2 text-fg">
      {[
        { icon: <PencilIcon />, label: 'Write' },
        { icon: <CameraIcon />, label: 'Camera' },
        { icon: <MicIcon />, label: 'Mic' },
        { icon: <ClipIcon />, label: 'Attach' },
      ].map(({ icon, label }) => <button key={label} disabled className="cursor-default opacity-90" aria-label={label}>{icon}</button>)}
    </div>

    <div className="mt-4 text-center">
      <button onClick={remove} className="cursor-pointer border-0 bg-transparent text-[13px] text-muted hover:text-accent">Delete note</button>
    </div>
  </div>
}