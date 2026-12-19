import { Link } from '@tanstack/react-router'
import { useApi, type Plaketten as PlakettenT, type Pokalschiessen as PokalschiessenT } from '../api'
import * as Ic from '../components/Icons'
import { Load } from '../components/Load'
import { Gallery, Page } from '../components/UI'

/* ---------------- Pokalschießen ---------------- */

export function Pokalschiessen() {
  const state = useApi<PokalschiessenT[]>('/pokalschiessen')
  return (
    <Page slug="pokalschiessen" wide>
      <Load state={state}>
        {(list) =>
          list.map((p) => (
            <section key={p.id} className="pokal">
              <div className="pokal-head">
                <span className="year-title">{p.jahr}</span>
                <Ic.IconTrophy width={30} height={30} />
              </div>
              <div className="pokal-body">
                {p.bild && <Gallery images={[p.bild]} alt={`Pokalschießen ${p.jahr}`} className="single" />}
                <div>
                  <div className="podiums">
                    {p.ergebnisse.map((e) => (
                      <div key={e.klasse} className="podium">
                        <h3>{e.klasse}</h3>
                        <ol>
                          {e.platzierungen
                            .slice()
                            .sort((a, b) => a.platz - b.platz)
                            .map((pl) => (
                              <li key={pl.platz}>
                                <span className={`place p${pl.platz}`} aria-label={`Platz ${pl.platz}`}>
                                  {pl.platz}
                                </span>{' '}
                                {pl.name}
                              </li>
                            ))}
                        </ol>
                      </div>
                    ))}
                  </div>
                  {p.bericht && <p className="muted">{p.bericht}</p>}
                </div>
              </div>
            </section>
          ))
        }
      </Load>
    </Page>
  )
}
/* ---------------- Plakettenschießen ---------------- */

export function Plaketten() {
  const state = useApi<PlakettenT>('/plaketten')
  return (
    <Page slug="plakettenschiessen" wide>
      <Load state={state}>
        {({ stufen, altersgrenzen }) => {
          const klassen = [...new Set(altersgrenzen.map((a) => a.altersklasse))]
          return (
            <>
              <h2 className="h-section">Benötigte Ringe je Altersklasse</h2>
              <div className="age-grid">
                {klassen.map((k) => (
                  <div key={k} className="age-card">
                    <h3>{k}</h3>
                    <ul>
                      {altersgrenzen
                        .filter((a) => a.altersklasse === k)
                        .map((a) => (
                          <li key={a.id} className={`m-${a.plakette.toLowerCase()}`}>
                            <span className="medal" /> {a.plakette}
                            <strong>{a.ringe} Ringe</strong>
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
              <h2 className="h-section">Auszeichnungen für Gold-Plaketten</h2>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Anzahl Gold</th>
                      <th>Auszeichnung</th>
                      <th>Ausführung</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stufen
                      .slice()
                      .sort((a, b) => a.anzahl_gold - b.anzahl_gold)
                      .map((s) => (
                        <tr key={s.id}>
                          <td>
                            <strong>{s.anzahl_gold}×</strong>
                          </td>
                          <td>{s.auszeichnung}</td>
                          <td>{s.farbe || '–'}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
              <p className="note">
                Die Termine findest du im <Link to="/termine">Terminkalender</Link>.
              </p>
            </>
          )
        }}
      </Load>
    </Page>
  )
}
