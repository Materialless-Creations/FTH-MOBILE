import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const src = path.join(root, 'sources/bible_data.source.json')
const raw = JSON.parse(fs.readFileSync(src, 'utf8'))

const books = raw.books.map((b: any) => ({
  id: b.id,
  name: b.name,
  testament: b.testament,
  chapters: b.chapterCount,
}))

// group verses by bookId -> chapter -> verses[]
const grouped: Record<string, Record<string, { v: number; t: string; r?: boolean; h?: string }[]>> = {}
for (const v of raw.verses ?? []) {
  const bid = v.bookId
  const ch = String(v.chapter)
  grouped[bid] ??= {}
  grouped[bid][ch] ??= []
  grouped[bid][ch].push({ v: v.verse, t: v.text, ...(v.isRedLetter ? { r: true } : {}), ...(v.sectionHeading ? { h: v.sectionHeading } : {}) })
}
for (const bid of Object.keys(grouped)) {
  for (const ch of Object.keys(grouped[bid])) grouped[bid][ch].sort((a, b) => a.v - b.v)
}

const out = {
  generatedAt: new Date().toISOString(),
  translation: { id: 'kjv', name: 'King James Version', abbreviation: 'KJV', publicDomain: true },
  availableTranslations: raw.versions ?? [],
  books,
  verses: grouped,
  votd: raw.votd ?? [],
}
fs.writeFileSync(path.join(root, 'public/data/bible.json'), JSON.stringify(out))
const verseCount = (raw.verses ?? []).length
console.log(`Built bible.json: ${books.length} books, ${verseCount} verses, ${(JSON.stringify(out).length/1024).toFixed(1)} KB`)
