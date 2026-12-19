import { fmtMonShort, fmtTime, fmtWeekday, parseDate, type Termin } from '../api'

export function DateRow({ t, past = false }: { t: Termin; past?: boolean }) {
  return (
    <li className={`date-row ${t.hervorgehoben ? 'hl' : ''} ${past ? 'past' : ''}`}>
      <span className="date-chip">
        <small>{fmtWeekday(t.datum)}</small>
        <strong>{parseDate(t.datum).getDate()}</strong>
        <small>{fmtMonShort(t.datum)}</small>
      </span>
      <span className="date-text">
        <strong>{t.titel}</strong>
        <span>
          {[fmtTime(t), t.ort].filter(Boolean).join(' · ') || 'Uhrzeit folgt'}
        </span>
        {t.beschreibung && <em>{t.beschreibung}</em>}
      </span>
    </li>
  )
}
