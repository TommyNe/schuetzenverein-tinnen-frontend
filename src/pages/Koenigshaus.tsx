import type { ReactNode } from 'react'
import { getRouteApi, Link } from '@tanstack/react-router'
import { apiPaths, media, useApi, type Kinderkoenig, type Thron } from '../api'
import * as Ic from '../components/Icons'
import { Load } from '../components/Load'
import { BackLink, Gallery, Page } from '../components/UI'

/* ---------------- Throne ---------------- */

const throneRoute = getRouteApi('/throne')
const thronRoute = getRouteApi('/throne/$jahr')
const kinderkoenigRoute = getRouteApi('/kinderkoenige/$jahr')

export function Throne() {
  const { von, bis } = throneRoute.useSearch()
  const state = useApi<Thron[]>(apiPaths.throne({ von, bis }))
  const title = bis ? `Thron 1924 bis ${bis}` : von ? `Thron ${von} bis heute` : 'Throne'
  return (
    <Page slug="throne" title={title} subtitle="Die Königspaare des Schützenvereins St. Bernadus Tinnen" wide>
      <div className="toolbar">
        <div className="chips">
          <Link className={von ? 'on' : ''} to="/throne" search={{ von: 2000 }}>
            2000 bis heute
          </Link>
          <Link className={bis ? 'on' : ''} to="/throne" search={{ bis: 1999 }}>
            1924 bis 1999
          </Link>
          <Link to="/kinderkoenige">Kinderkönige</Link>
        </div>
      </div>
      <Load state={state}>
        {(list) => (
          <div className="thron-grid">
            {list.map((t) =>
              t.ausgefallen ? (
                <div key={t.id} className="thron-card off">
                  <span className="thron-year">{t.jahr}</span>
                  <p>{t.bemerkung || 'Kein Schützenfest'}</p>
                </div>
              ) : (
                <Link key={t.id} to="/throne/$jahr" params={{ jahr: t.jahr }} className="thron-card">
                  <div className="thron-img">
                    {t.bilder[0] ? <img src={media(t.bilder[0])} alt={`Thron ${t.jahr}`} loading="lazy" /> : <Ic.IconCrown width={48} height={48} />}
                    <span className="thron-year">{t.jahr}</span>
                  </div>
                  <div className="thron-text">
                    <strong>{t.koenigspaar || [t.koenig, t.koenigin].filter(Boolean).join(' & ')}</strong>
                    {t.bemerkung && <em>{t.bemerkung}</em>}
                  </div>
                </Link>
              ),
            )}
          </div>
        )}
      </Load>
    </Page>
  )
}

export function ThronDetail() {
  const { jahr } = thronRoute.useParams()
  const state = useApi<Thron>(apiPaths.thron(jahr))
  return (
    <Page title={`Thron ${jahr}`} subtitle={state.data?.koenigspaar} eyebrow="Königshaus" intro={false}>
      <BackLink to="/throne" search={jahr >= 2000 ? { von: 2000 } : { bis: 1999 }}>
        Alle Throne
      </BackLink>
      <Load state={state}>
        {(t) => (
          <article className="article">
            <Gallery images={t.bilder} alt={`Thron ${t.jahr}`} />
            {t.ausgefallen ? (
              <p className="lead-dark">{t.bemerkung}</p>
            ) : (
              <div className="detail-grid">
                {t.koenig && <Fact label="König" value={t.koenig} />}
                {t.koenigin && <Fact label="Königin" value={t.koenigin} />}
                {t.bemerkung && <Fact label="Bemerkung" value={t.bemerkung} />}
              </div>
            )}
            {t.throngefolge.length > 0 && (
              <>
                <h2 className="h-section">Throngefolge</h2>
                <ul className="tags big">
                  {t.throngefolge.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </>
            )}
            <YearNav base="/throne" jahr={jahr} />
          </article>
        )}
      </Load>
    </Page>
  )
}

function YearNav({ base, jahr }: { base: '/throne' | '/kinderkoenige'; jahr: number }) {
  const to = `${base}/$jahr` as const
  return (
    <nav className="year-nav" aria-label="Jahre">
      <Link to={to} params={{ jahr: jahr - 1 }}>
        ‹ {jahr - 1}
      </Link>
      {jahr < new Date().getFullYear() && (
        <Link to={to} params={{ jahr: jahr + 1 }}>
          {jahr + 1} ›
        </Link>
      )}
    </nav>
  )
}

const Fact = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="fact">
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
)
/* ---------------- Kinderkönige ---------------- */

export function Kinderkoenige() {
  const state = useApi<Kinderkoenig[]>('/kinderkoenige')
  return (
    <Page slug="kinderkoenige" wide>
      <Load state={state}>
        {(list) => (
          <div className="thron-grid">
            {list.map((k) => (
              <Link key={k.id} to="/kinderkoenige/$jahr" params={{ jahr: k.jahr }} className="thron-card">
                <div className="thron-img">
                  {k.bilder[0] ? <img src={media(k.bilder[0])} alt={`Kinderkönig ${k.jahr}`} loading="lazy" /> : <Ic.IconCrown width={48} height={48} />}
                  <span className="thron-year">{k.jahr}</span>
                </div>
                <div className="thron-text">
                  <strong>{k.koenigspaar.join(' & ')}</strong>
                  {k.gefolge.length > 0 && <em>Ehrenpaar: {k.gefolge.join(' & ')}</em>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </Load>
    </Page>
  )
}

export function KinderkoenigDetail() {
  const { jahr } = kinderkoenigRoute.useParams()
  const state = useApi<Kinderkoenig>(apiPaths.kinderkoenig(jahr))
  return (
    <Page title={`Kinderkönig ${jahr}`} subtitle={state.data?.koenigspaar.join(' & ')} eyebrow="Königshaus" intro={false}>
      <BackLink to="/kinderkoenige">Alle Kinderkönige</BackLink>
      <Load state={state}>
        {(k) => (
          <article className="article">
            <Gallery images={k.bilder} alt={`Kinderkönig ${k.jahr}`} />
            <div className="detail-grid">
              <Fact label="Kinderkönigspaar" value={k.koenigspaar.join(' & ')} />
              {k.gefolge.length > 0 && <Fact label="Ehrenherr & Ehrendame" value={k.gefolge.join(' & ')} />}
              {k.bemerkung && <Fact label="Bemerkung" value={k.bemerkung} />}
            </div>
          </article>
        )}
      </Load>
    </Page>
  )
}
