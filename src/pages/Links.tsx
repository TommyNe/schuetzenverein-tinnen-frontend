import { media, useApi, type Partner } from '../api'
import * as Ic from '../components/Icons'
import { Load } from '../components/Load'
import { Page } from '../components/UI'

/* ---------------- Links / Partner ---------------- */

const KAT: Record<Partner['kategorie'], string> = { werbepartner: 'Werbepartner', verein: 'Vereine', oeffentlich: 'Öffentliche Einrichtungen' }

export function Links() {
  const state = useApi<Partner[]>('/partner')
  return (
    <Page slug="links" wide>
      <Load state={state}>
        {(list) => {
          const cats = [...new Set(list.map((p) => p.kategorie))]
          return cats.map((c) => (
            <section key={c}>
              <h2 className="h-section">{KAT[c]}</h2>
              <ul className="link-grid">
                {list
                  .filter((p) => p.kategorie === c)
                  .sort((a, b) => a.sortierung - b.sortierung)
                  .map((p) => (
                    <li key={p.id}>
                      <a href={p.url || undefined} target="_blank" rel="noopener noreferrer">
                        <span className="link-logo">{p.logo ? <img src={media(p.logo)} alt="" loading="lazy" /> : <Ic.IconLink />}</span>
                        <strong>{p.name}</strong>
                        {p.url && <small>{p.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, '')}</small>}
                      </a>
                    </li>
                  ))}
              </ul>
            </section>
          ))
        }}
      </Load>
    </Page>
  )
}
