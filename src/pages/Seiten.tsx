import { useState } from 'react'
import { getRouteApi, Link, linkOptions, type LinkOptions } from '@tanstack/react-router'
import { ApiError, apiPaths, useApi, type Seite, type Suchergebnis } from '../api'
import * as Ic from '../components/Icons'
import { Load } from '../components/Load'
import { ErrorBox, Loader, Page } from '../components/UI'

/* ---------------- Generische Seite ---------------- */

const seiteRoute = getRouteApi('/$slug')
const sucheRoute = getRouteApi('/suche')

export function SeitePage() {
  const { slug } = seiteRoute.useParams()
  const state = useApi<Seite>(apiPaths.seite(slug))
  if (state.error instanceof ApiError && state.error.status === 404) return <NotFound />
  return (
    <Page slug={slug}>
      {state.loading && !state.data && <Loader />}
      {state.error && <ErrorBox error={state.error} />}
    </Page>
  )
}
/* ---------------- Suche ---------------- */

export function Suche() {
  const { q = '' } = sucheRoute.useSearch()
  const navigate = sucheRoute.useNavigate()
  const [input, setInput] = useState(q)
  const state = useApi<Suchergebnis>(q.length >= 2 ? apiPaths.suche(q) : null)
  return (
    <Page title="Suche" subtitle={q ? `Ergebnisse für „${q}“` : 'Throne, Kinderkönige und Seiten durchsuchen'} intro={false}>
      <form
        className="search-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (input.trim().length >= 2) void navigate({ search: { q: input.trim() } })
        }}
      >
        <Ic.IconSearch width={20} height={20} />
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="z. B. ein Name" aria-label="Suchbegriff" minLength={2} />
        <button className="btn btn-green sm">Suchen</button>
      </form>
      {q.length >= 2 && (
        <Load state={state}>
          {(r) => {
            const total = r.throne.length + r.kinderkoenige.length + r.seiten.length
            if (!total) return <p className="empty">Keine Treffer gefunden.</p>
            return (
              <div className="results">
                {r.throne.length > 0 && (
                  <ResultGroup title="Throne" items={r.throne.map((t) => ({
                      link: linkOptions({ to: '/throne/$jahr', params: { jahr: t.jahr } }),
                      k: t.jahr,
                      label: t.koenigspaar ?? '',
                    }))} />
                )}
                {r.kinderkoenige.length > 0 && (
                  <ResultGroup
                    title="Kinderkönige"
                    items={r.kinderkoenige.map((k) => ({
                      link: linkOptions({ to: '/kinderkoenige/$jahr', params: { jahr: k.jahr } }),
                      k: k.jahr,
                      label: k.koenigspaar.join(' & '),
                    }))}
                  />
                )}
                {r.seiten.length > 0 && <ResultGroup title="Seiten" items={r.seiten.map((s) => ({ link: linkOptions({ to: '/$slug', params: { slug: s.slug } }), k: '', label: s.titel }))} />}
              </div>
            )
          }}
        </Load>
      )}
    </Page>
  )
}

interface ResultItem {
  link: LinkOptions
  k: string | number
  label: string
}

function ResultGroup({ title, items }: { title: string; items: ResultItem[] }) {
  return (
    <section>
      <h2 className="h-section">{title}</h2>
      <ul className="result-list">
        {items.map((i) => (
          <li key={`${i.k}-${i.label}`}>
            <Link {...i.link}>
              {i.k && <span className="r-year">{i.k}</span>}
              <span>{i.label}</span>
              <Ic.IconArrowRight width={16} height={16} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function NotFound() {
  return (
    <Page title="Seite nicht gefunden" subtitle="Hier hat sich wohl jemand verlaufen." intro={false}>
      <div className="center">
        <p>Die gesuchte Seite gibt es leider nicht (mehr).</p>
        <Link className="btn btn-green" to="/">
          Zur Startseite
        </Link>
      </div>
    </Page>
  )
}
