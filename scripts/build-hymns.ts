/**
 * Build hymns.json from the authoritative FTH 1-1000 markdown.
 * - Preserves source markdown (read-only input).
 * - Applies deterministic OCR/typo sanitization.
 * - Parses choral cues into structured line metadata.
 * - Attaches canonical topical category (1-21) by hymn number.
 */
import fs from 'node:fs'
import path from 'node:path'

type Line = { text: string; cue?: string }
type Stanza = { number: number | null; type: 'verse' | 'chorus' | 'refrain' | 'amen'; lines: Line[] }
type Hymn = {
  number: number
  title: string
  categoryId: number
  category: string
  subtopic?: string
  timeSignature?: string
  meter?: string
  keySignature?: string
  hasChorus: boolean
  hasAmen: boolean
  firstLine: string
  stanzas: Stanza[]
  searchText: string
}

const CATEGORIES: { id: number; name: string; start: number; end: number }[] = [
  { id: 1, name: 'Praise / Opening', start: 1, end: 96 },
  { id: 2, name: 'Prayer & Fasting', start: 97, end: 153 },
  { id: 3, name: 'Holy Spirit', start: 154, end: 186 },
  { id: 4, name: 'Gospel / Invitation', start: 187, end: 222 },
  { id: 5, name: 'Gospel / The Word', start: 223, end: 289 },
  { id: 6, name: 'Gospel / Redemption', start: 290, end: 321 },
  { id: 7, name: 'Gospel / Warning', start: 322, end: 339 },
  { id: 8, name: 'Gospel / Entreaty', start: 340, end: 374 },
  { id: 9, name: 'Faith, Assurance & Victory', start: 375, end: 452 },
  { id: 10, name: "Testimony & God's Promises", start: 453, end: 528 },
  { id: 11, name: 'Repentance / Response', start: 529, end: 620 },
  { id: 12, name: 'Christian Life & Service', start: 621, end: 687 },
  { id: 13, name: 'Comfort in Sorrow', start: 688, end: 727 },
  { id: 14, name: 'Divine Healing', start: 728, end: 734 },
  { id: 15, name: 'Divine Guidance & Protection', start: 735, end: 781 },
  { id: 16, name: 'The Birth & Coming of Christ', start: 782, end: 815 },
  { id: 17, name: "Heaven / God's Kingdom", start: 816, end: 902 },
  { id: 18, name: 'Special Occasions', start: 903, end: 917 },
  { id: 19, name: 'Children', start: 918, end: 948 },
  { id: 20, name: 'Choruses', start: 949, end: 985 },
  { id: 21, name: 'Closing', start: 986, end: 1000 },
]

function categoryFor(n: number) {
  return CATEGORIES.find((c) => n >= c.start && n <= c.end) ?? CATEGORIES[0]
}

const REPLACEMENTS: [RegExp, string][] = [
  [/\bmightyand\b/gi, 'mighty and'],
  [/\bTREAD SOFTY\b/g, 'TREAD SOFTLY'],
  [/\brolling praisies\b/gi, 'rolling prairies'],
  [/\bHOW A FIRM A FOUNDATION\b/g, 'HOW FIRM A FOUNDATION'],
  [/\bI HEAR THY WELOME VOICE\b/g, 'I HEAR THY WELCOME VOICE'],
  [/\bCONSECRATON\b/g, 'CONSECRATION'],
  [/\bHE HAND THAT HOLDS ME STEADY\b/g, 'THE HAND THAT HOLDS ME STEADY'],
  [/\bconies down\b/gi, 'comes down'],
  [/\bbe-friend,/g, 'be-friended,'],
  [/\bwaites thou\b/gi, 'waitest thou'],
  [/\bfolly free\b/gi, 'fully free'],
  [/off[”"']\s*rings/gi, "off'rings"],
  [/\bshire in their beauty\b/gi, 'shine in their beauty'],
  // stray OCR grave accents inside words: won;` bless`ed believ`ed curs`ed fou`ntain
  [/([A-Za-z]);`/g, '$1;'],
  [/([A-Za-z])`([A-Za-z])/g, '$1$2'],
  // stray standalone backticks
  /`/g as unknown as [RegExp, string],
].filter((x) => Array.isArray(x)) as [RegExp, string][]

function sanitize(text: string): string {
  let out = text
  for (const [pat, rep] of REPLACEMENTS) out = out.replace(pat, rep)
  // normalize musical markers as readable tokens
  out = out.replace(/\s+\$\s*/g, ' · ')
  out = out.replace(/\s{2,}/g, ' ').trim()
  return out
}

const CUE_RE = /^(Sop|Alto|Tenor|Bass|ATB|TB|SA|S\/A|T\/B|S|A|T|B|Gen|All|Unison|Harmony|Men|Women|Treble|Soprano)\s*[:.]\s*/i

function parseLine(raw: string): Line {
  const text = sanitize(raw.replace(/\s+$/, '').replace(/\s{2,}$/,''))
  const m = text.match(CUE_RE)
  if (!m) return { text }
  const cue = m[1].replace(/^Soprano$/i, 'Sop')
  return { cue, text: text.slice(m[0].length).trim() || text }
}

function shouldJoin(prev: string, next: string): boolean {
  const p = prev.trim(); const n = next.trim()
  if (!p || !n) return false
  if (/[.!?;:"\u201d]$/.test(p)) return false
  if (/^[\"\'(\[]/.test(n)) return false
  if (/^[a-z]/.test(n)) return true
  // obvious continuations when previous line has no terminal punctuation
  if (/^(and|or|but|than|that|who|whose|which|while|as|to|for|of|in|with|from|upon|into|thro\'|through)\b/i.test(n) && !/[,:;!?]$/.test(p)) return true
  return false
}

function pushLine(stanza: Stanza, line: Line) {
  const prev = stanza.lines[stanza.lines.length - 1]
  if (prev && !prev.cue && !line.cue && shouldJoin(prev.text, line.text)) {
    prev.text = (prev.text + ' ' + line.text).replace(/\s{2,}/g, ' ').trim()
    return
  }
  // also join if previous ended with no punctuation and current continues same cue? rare
  if (prev && prev.cue && line.cue && prev.cue === line.cue && shouldJoin(prev.text, line.text)) {
    prev.text = (prev.text + ' ' + line.text).replace(/\s{2,}/g, ' ').trim()
    return
  }
  stanza.lines.push(line)
}

function parseHymnBlock(block: string): Hymn | null {
  const lines = block.split(/\r?\n/)
  const head = lines[0]?.match(/^##\s+(\d+)\.\s+(.+?)(?:\s+\(([^)]+)\))?\s*$/)
  if (!head) return null
  const number = Number(head[1])
  const title = sanitize(head[2].trim())
  const meter = head[3]?.trim()
  const cat = categoryFor(number)

  const stanzas: Stanza[] = []
  let current: Stanza | null = null
  let verseNum = 0

  const flush = () => { if (current && current.lines.length) stanzas.push(current); current = null }

  for (let i = 1; i < lines.length; i++) {
    const raw = lines[i].replace(/\r$/, '')
    const trimmed = raw.trim()
    if (!trimmed) { flush(); continue }
    if (/^\*\*Chorus:?\*\*\s*$/i.test(trimmed) || /^Chorus:?\s*$/i.test(trimmed)) {
      flush(); current = { number: null, type: 'chorus', lines: [] }; continue
    }
    if (/^\*\*Refrain:?\*\*\s*$/i.test(trimmed) || /^Refrain:?\s*$/i.test(trimmed)) {
      flush(); current = { number: null, type: 'refrain', lines: [] }; continue
    }
    if (/^Amen\.?\s*$/i.test(trimmed)) {
      flush(); stanzas.push({ number: null, type: 'amen', lines: [{ text: 'Amen.' }] }); continue
    }
    const verseMatch = trimmed.match(/^(\d+)\.\s+(.*)$/)
    if (verseMatch && !CUE_RE.test(trimmed)) {
      flush(); verseNum = Number(verseMatch[1])
      current = { number: verseNum, type: 'verse', lines: [] }
      const rest = verseMatch[2].trim()
      if (rest) pushLine(current, parseLine(rest))
      continue
    }
    if (!current) { verseNum += 1; current = { number: verseNum, type: 'verse', lines: [] } }
    pushLine(current, parseLine(trimmed))
  }
  flush()

  const hasChorus = stanzas.some((s) => s.type === 'chorus' || s.type === 'refrain')
  const hasAmen = stanzas.some((s) => s.type === 'amen')
  const firstLine = stanzas.flatMap((s) => s.lines).find((l) => l.text && l.text !== 'Amen.')?.text ?? title
  return {
    number, title, categoryId: cat.id, category: cat.name,
    meter, hasChorus, hasAmen, firstLine, stanzas,
  }
}

const root = process.cwd()
const mdPath = path.join(root, 'sources/FTH-1-1000.source.md')
const md = fs.readFileSync(mdPath, 'utf8')
const blocks = md.split(/\n(?=##\s+\d+\.)/g).filter((b) => /^##\s+\d+\./.test(b))
const hymns = blocks.map(parseHymnBlock).filter((h): h is Hymn => !!h)
hymns.sort((a, b) => a.number - b.number)

const missing = [] as number[]
for (let i = 1; i <= 1000; i++) if (!hymns.find((h) => h.number === i)) missing.push(i)
if (missing.length) {
  console.error('Missing hymn numbers:', missing.slice(0, 20), 'total', missing.length)
  process.exit(1)
}

const out = { generatedAt: new Date().toISOString(), count: hymns.length, categories: CATEGORIES, hymns }
fs.mkdirSync(path.join(root, 'public/data'), { recursive: true })
fs.writeFileSync(path.join(root, 'public/data/hymns.json'), JSON.stringify(out))
console.log(`Built hymns.json: ${hymns.length} hymns, ${(JSON.stringify(out).length / 1024 / 1024).toFixed(2)} MB`)
