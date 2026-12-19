const dFmt = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
const dLong = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const mFmt = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' })
const monShort = new Intl.DateTimeFormat('de-DE', { month: 'short' })
const wdShort = new Intl.DateTimeFormat('de-DE', { weekday: 'short' })

export const parseDate = (iso: string): Date => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const fmtDate = (iso: string) => dFmt.format(parseDate(iso))
export const fmtDateLong = (iso: string) => dLong.format(parseDate(iso))
export const fmtMonth = (iso: string) => mFmt.format(parseDate(iso))
export const fmtMonShort = (iso: string) => monShort.format(parseDate(iso)).replace('.', '')
export const fmtWeekday = (iso: string) => wdShort.format(parseDate(iso)).replace('.', '')

export function fmtTime(t: { beginn?: string | null; ende?: string | null }): string | null {
  if (!t.beginn) return null
  return t.ende ? `${t.beginn} – ${t.ende} Uhr` : `${t.beginn} Uhr`
}

export function todayIso(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
