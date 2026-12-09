export type Cue = 'Sop'|'Alto'|'Tenor'|'Bass'|'ATB'|'TB'|'SA'|'S/A'|'T/B'|'S'|'A'|'T'|'B'|'Gen'|'All'|'Unison'|'Harmony'|'Men'|'Women'|string
export type HymnLine = { text: string; cue?: Cue }
export type HymnStanza = { number: number | null; type: 'verse'|'chorus'|'refrain'|'amen'; lines: HymnLine[] }
export type Hymn = {
  number: number; title: string; categoryId: number; category: string; subtopic?: string;
  timeSignature?: string; meter?: string; keySignature?: string;
  hasChorus: boolean; hasAmen: boolean; firstLine: string; stanzas: HymnStanza[];
}
export type HymnData = { generatedAt: string; count: number; categories: Category[]; hymns: Hymn[] }
export type Category = { id: number; name: string; start: number; end: number }
export type BibleBook = { id: string; name: string; testament: 'OLD'|'NEW'; chapters: number }
export type BibleVerse = { v: number; t: string; r?: boolean; h?: string }
export type BibleData = {
  translation: { id: string; name: string; abbreviation: string; publicDomain: boolean }
  books: BibleBook[]
  verses: Record<string, Record<string, BibleVerse[]>> // bookId -> chapter -> verses
  votd: { id: string; reference: string; version: string; text: string; backgroundIndex?: number }[]
}
export type Note = { id: string; title: string; body: string; createdAt: number; updatedAt: number; folder?: string }
export type Prefs = { theme: 'dark'|'light'; fontSize: number; lastBible?: {bookId:string; chapter:number}; lastHymn?: number }
