import { useState } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { apiPaths, fmtDateLong, media, useApi, type Beitrag as BeitragT, type Flyer as FlyerT } from '../api'
import { CmsLink } from '../components/CmsLink'
import * as Ic from '../components/Icons'
import { Load } from '../components/Load'
import { BackLink, Gallery, Lightbox, Page, Prose } from '../components/UI'

/* ---------------- Aktuelles ---------------- */

const beitragRoute = getRouteApi('/aktuelles/$id')

export function Beitrag() {
  const { id } = beitragRoute.useParams()
  const state = useApi<BeitragT>(apiPaths.beitrag(id))
  return (
    <Page title={state.data?.titel || 'Aktuelles'} subtitle={state.data ? fmtDateLong(state.data.datum) : undefined} eyebrow="Aktuelles" intro={false}>
      <BackLink to="/">Zur Startseite</BackLink>
      <Load state={state}>
        {(b) => (
          <article className="article">
            {b.bilder.length > 0 && <Gallery images={b.bilder} alt={b.titel} />}
            <Prose html={b.inhalt} />
            {b.link && (
              <CmsLink className="btn btn-green" href={b.link}>
                Mehr dazu <Ic.IconArrowRight width={18} height={18} />
              </CmsLink>
            )}
          </article>
        )}
      </Load>
    </Page>
  )
}
/* ---------------- Flyer ---------------- */

export function Flyer() {
  const state = useApi<FlyerT[]>('/flyer')
  const [open, setOpen] = useState<FlyerT | null>(null)
  return (
    <Page slug="flyer" wide>
      <Load state={state}>
        {(list) => {
          const byYear = list.reduce<Record<number, FlyerT[]>>((a, f) => ((a[f.jahr] ||= []).push(f), a), {})
          return Object.keys(byYear)
            .map(Number)
            .sort((a, b) => b - a)
            .map((y) => (
              <section key={y} className="year-block">
                <h2 className="year-title">{y}</h2>
                <div className="flyer-grid">
                  {byYear[y].map((f) => (
                    <button key={f.id} className="flyer-card" onClick={() => setOpen(f)}>
                      <span className="flyer-stack">
                        {f.bilder.slice(0, 2).map((b, i) => (
                          <img key={b} src={media(b)} alt="" loading="lazy" style={{ '--i': i }} />
                        ))}
                      </span>
                      <strong>{f.titel}</strong>
                      <span>{f.bilder.length} Seiten · ansehen</span>
                    </button>
                  ))}
                </div>
              </section>
            ))
        }}
      </Load>
      {open && <Lightbox images={open.bilder} index={0} alt={open.titel} onClose={() => setOpen(null)} />}
    </Page>
  )
}
