type P = { active?: boolean; className?: string }
const s = (active?: boolean) => active ? 'currentColor' : 'none'
const sw = (active?: boolean) => active ? 1.8 : 1.6
export function HomeIcon({ active }: P) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill={s(active)} stroke="currentColor" strokeWidth={sw(active)}><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.8V21h13V9.8" fill={s(active)}/></svg>
}
export function BibleIcon({ active }: P) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill={s(active)} stroke="currentColor" strokeWidth={sw(active)}><path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H20v17H7.5A2.5 2.5 0 0 0 5 21.5v-17Z"/><path d="M5 19.5A2.5 2.5 0 0 1 7.5 17H20" fill="none"/></svg>
}
export function HymnIcon({ active }: P) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw(active)}><path d="M9 18V5l10-2v13" fill={s(active)}/><circle cx="7" cy="18" r="2" fill={active?'currentColor':'none'}/><circle cx="17" cy="16" r="2" fill={active?'currentColor':'none'}/></svg>
}
export function NotesIcon({ active }: P) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill={s(active)} stroke="currentColor" strokeWidth={sw(active)}><path d="M6 3h9l3 3v15H6z"/><path d="M14 3v4h4" fill="none"/></svg>
}
export function HeartIcon({ active }: P) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill={s(active)} stroke="currentColor" strokeWidth={sw(active)}><path d="M12 21s-7-4.5-9.5-9C.5 8.5 3 5 6.5 5c2 0 3.5 1 5.5 3 2-2 3.5-3 5.5-3 3.5 0 6 3.5 4 7-2.5 4.5-9.5 9-9.5 9Z"/></svg>
}
export function SearchIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
}
export function JumpIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 7h14M5 12h14M5 17h8"/><path d="m16 15 2 2 4-4"/></svg>
}
export function MenuIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
}
export function ChevronLeft() { return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m15 18-6-6 6-6"/></svg> }
export function ChevronRight() { return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m9 6 6 6-6 6"/></svg> }
export function CloseIcon() { return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 6l12 12M18 6 6 18"/></svg> }
