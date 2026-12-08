export function dayOfYear(d = new Date()) {
  const start = new Date(d.getFullYear(), 0, 0)
  const diff = d.getTime() - start.getTime()
  return Math.floor(diff / 86400000)
}
export function dailyHymnNumber(total = 1000) {
  return ((dayOfYear() - 1) % total) + 1
}
export function dailyVerseIndex(total: number) {
  if (total <= 0) return 0
  return (dayOfYear() - 1) % total
}
