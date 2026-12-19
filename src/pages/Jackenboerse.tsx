import { Link } from '@tanstack/react-router'
import { useApi, type Jackenangebot } from '../api'
import { Load } from '../components/Load'
import { Page } from '../components/UI'

/* ---------------- Jackenbörse ---------------- */

export function Jackenboerse() {
  const state = useApi<Jackenangebot[]>('/jackenboerse')
  return (
    <Page slug="jackenboerse" wide>
      <Load state={state}>
        {(list) => (
          <div className="jacket-cols">
            {(
              [
                ['biete', 'Biete'],
                ['suche', 'Suche'],
              ] as const
            ).map(([art, label]) => {
              const items = list.filter((j) => j.art === art)
              return (
                <section key={art}>
                  <h2 className="h-section">{label}</h2>
                  {items.length ? (
                    <ul className="jacket-list">
                      {items.map((j) => (
                        <li key={j.id}>
                          <span className={`jacket-tag ${art}`}>{label}</span>
                          <strong>
                            {j.artikel}
                            {j.groesse && <> · Größe {j.groesse}</>}
                          </strong>
                          {j.bemerkung && j.bemerkung !== j.artikel && <em>{j.bemerkung}</em>}
                          <span>
                            {j.ansprechpartner}
                            {j.telefon && (
                              <>
                                {' · '}
                                <a href={`tel:${j.telefon.replace(/[^\d+]/g, '')}`}>{j.telefon}</a>
                              </>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="empty">Zurzeit keine Einträge.</p>
                  )}
                </section>
              )
            })}
          </div>
        )}
      </Load>
      <p className="note">
        Du möchtest etwas anbieten oder suchst etwas? <Link to="/kontakt">Schreib uns eine Nachricht</Link>.
      </p>
    </Page>
  )
}
