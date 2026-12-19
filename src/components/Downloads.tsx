import { media, type Download } from '../api'
import * as Ic from './Icons'

export function Downloads({ items, title = 'Zum Herunterladen' }: { items: Download[]; title?: string }) {
  return (
    <section className="downloads">
      <h2 className="h-section">{title}</h2>
      <ul className="features cream">
        {items.map((d) => (
          <li key={d.id}>
            <a href={media(d.datei)} download target="_blank" rel="noopener noreferrer">
              <span className="badge">{d.typ === 'ics' ? <Ic.IconCalendar /> : <Ic.IconFile />}</span>
              <span className="feature-text">
                <strong>{d.titel}</strong>
                <span>{d.beschreibung || d.typ.toUpperCase()}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
