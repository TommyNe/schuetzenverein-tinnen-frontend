import { useMemo, useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  ApiError,
  fmtDate,
  fmtDateLong,
  fmtMonth,
  icsUrl,
  media,
  todayIso,
  useApi,
  type ApiState,
  type Beitrag as BeitragT,
  type Download,
  type Ehrung,
  type Flyer as FlyerT,
  type FunktionaerGruppe,
  type Jackenangebot,
  type Kinderkoenig,
  type Partner,
  type Plaketten as PlakettenT,
  type Pokalschiessen as PokalschiessenT,
  type Seite,
  type Suchergebnis,
  type Termin,
  type Thron,
  type Verein,
} from '../api'
import * as Ic from '../components/Icons'
import { BackLink, ErrorBox, Gallery, Lightbox, Loader, Page, Prose } from '../components/UI'
import { DateRow } from './Home'

/** Zeigt Lade- und Fehlerzustand einer Abfrage und rendert sonst `children(data)`. */
function Load<T>({ state, children }: { state: ApiState<T>; children: (data: T) => ReactNode }) {
  if (state.loading && !state.data) return <Loader />
  if (state.error) return <ErrorBox error={state.error} />
  if (!state.data) return null
  return children(state.data)
}

/* ---------------- Termine ---------------- */

export function Termine() {
  const heute = todayIso()
  const [params, setParams] = useSearchParams()
  const jahr = params.get('jahr') || ''
  const state = useApi<Termin[]>(jahr ? `/termine?jahr=${jahr}` : '/termine')
  const { data: downloads } = useApi<Download[]>('/downloads?kategorie=termine')

  const years = useMemo(() => {
    const y = new Date().getFullYear()
    return [y - 1, y, y + 1]
  }, [])

  return (
    <Page slug="termine" wide>
      <div className="toolbar">
        <div className="chips" role="group" aria-label="Jahr wählen">
          <button className={!jahr ? 'on' : ''} onClick={() => setParams({})}>
            Kommende
          </button>
          {years.map((y) => (
            <button key={y} className={jahr === String(y) ? 'on' : ''} onClick={() => setParams({ jahr: String(y) })}>
              {y}
            </button>
          ))}
        </div>
        <a className="btn btn-green sm" href={icsUrl(jahr)} download>
          <Ic.IconDownload width={18} height={18} /> In den Handy-Kalender
        </a>
      </div>
      <Load state={state}>
        {(list) => {
          const shown = jahr ? list : list.filter((t) => t.datum >= heute)
          if (!shown.length) return <p className="empty">Für diesen Zeitraum sind noch keine Termine eingetragen.</p>
          const groups = shown.reduce<Record<string, Termin[]>>((acc, t) => {
            const k = t.datum.slice(0, 7)
            ;(acc[k] ||= []).push(t)
            return acc
          }, {})
          return (
            <div className="months">
              {Object.entries(groups).map(([k, ts]) => (
                <section key={k} className="month">
                  <h2 className="month-title">{fmtMonth(`${k}-01`)}</h2>
                  <ul className="date-list light">
                    {ts.map((t) => (
                      <DateRow key={t.id} t={t} past={t.datum < heute} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )
        }}
      </Load>
      {downloads && downloads.length > 0 && <Downloads items={downloads} />}
    </Page>
  )
}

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

/* ---------------- Aktuelles ---------------- */

export function Beitrag() {
  const { id } = useParams()
  const state = useApi<BeitragT>(`/aktuelles/${id}`)
  return (
    <Page title={state.data?.titel || 'Aktuelles'} subtitle={state.data ? fmtDateLong(state.data.datum) : undefined} eyebrow="Aktuelles" intro={false}>
      <BackLink to="/">Zur Startseite</BackLink>
      <Load state={state}>
        {(b) => (
          <article className="article">
            {b.bilder.length > 0 && <Gallery images={b.bilder} alt={b.titel} />}
            <Prose html={b.inhalt} />
            {b.link && (
              <Link className="btn btn-green" to={b.link}>
                Mehr dazu <Ic.IconArrowRight width={18} height={18} />
              </Link>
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

/* ---------------- Throne ---------------- */

export function Throne() {
  const [params] = useSearchParams()
  const von = params.get('von')
  const bis = params.get('bis')
  const q = new URLSearchParams()
  if (von) q.set('von', von)
  if (bis) q.set('bis', bis)
  const state = useApi<Thron[]>(`/throne${q.toString() ? `?${q}` : ''}`)
  const title = bis ? `Thron 1924 bis ${bis}` : von ? `Thron ${von} bis heute` : 'Throne'
  return (
    <Page slug="throne" title={title} subtitle="Die Königspaare des Schützenvereins St. Bernadus Tinnen" wide>
      <div className="toolbar">
        <div className="chips">
          <Link className={von ? 'on' : ''} to="/throne?von=2000">
            2000 bis heute
          </Link>
          <Link className={bis ? 'on' : ''} to="/throne?bis=1999">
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
                <Link key={t.id} to={`/throne/${t.jahr}`} className="thron-card">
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
  const { jahr } = useParams()
  const state = useApi<Thron>(`/throne/${jahr}`)
  return (
    <Page title={`Thron ${jahr}`} subtitle={state.data?.koenigspaar} eyebrow="Königshaus" intro={false}>
      <BackLink to={Number(jahr) >= 2000 ? '/throne?von=2000' : '/throne?bis=1999'}>Alle Throne</BackLink>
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
            <YearNav base="/throne" jahr={Number(jahr)} />
          </article>
        )}
      </Load>
    </Page>
  )
}

function YearNav({ base, jahr }: { base: string; jahr: number }) {
  return (
    <nav className="year-nav" aria-label="Jahre">
      <Link to={`${base}/${jahr - 1}`}>‹ {jahr - 1}</Link>
      {jahr < new Date().getFullYear() && <Link to={`${base}/${jahr + 1}`}>{jahr + 1} ›</Link>}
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
              <Link key={k.id} to={`/kinderkoenige/${k.jahr}`} className="thron-card">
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
  const { jahr } = useParams()
  const state = useApi<Kinderkoenig>(`/kinderkoenige/${jahr}`)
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

/* ---------------- Ehrungen ---------------- */

export function Ehrungen() {
  const state = useApi<Ehrung[]>('/ehrungen')
  return (
    <Page slug="ehrungen" wide>
      <Load state={state}>
        {(list) => (
          <div className="timeline">
            {list.map((e) => (
              <article key={e.id} className="tl-item">
                <div className="tl-date">
                  <strong>{e.datum.slice(0, 4)}</strong>
                  <span>{fmtDate(e.datum)}</span>
                </div>
                <div className="tl-card">
                  {e.anlass && <p className="eyebrow dark">{e.anlass}</p>}
                  <h2>{e.titel}</h2>
                  <Gallery images={e.bilder} alt={e.titel} />
                  {(e.quelle || e.link) && (
                    <p className="source">
                      {e.quelle && <>Quelle: {e.quelle}</>}
                      {e.link && (
                        <a href={e.link} target="_blank" rel="noopener noreferrer">
                          Zum Artikel <Ic.IconExternal width={15} height={15} />
                        </a>
                      )}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </Load>
    </Page>
  )
}

/* ---------------- Funktionäre ---------------- */

export function Funktionaere() {
  const state = useApi<FunktionaerGruppe[]>('/funktionaere')
  return (
    <Page slug="funktionaere" wide>
      <Load state={state}>
        {(list) =>
          list
            .slice()
            .sort((a, b) => a.sortierung - b.sortierung)
            .map((g) => (
              <section key={g.id} className="group-card">
                {g.bild && <Gallery images={[g.bild]} alt={g.gruppe} className="single" />}
                <div className="group-text">
                  <h2>{g.gruppe}</h2>
                  {g.bildunterschrift && <p className="caption">{g.bildunterschrift}</p>}
                  <ol className="members">
                    {g.mitglieder.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ol>
                </div>
              </section>
            ))
        }
      </Load>
    </Page>
  )
}

/* ---------------- WhatsApp ---------------- */

export function WhatsApp() {
  const { data: v } = useApi<Verein>('/verein')
  const nl = v?.whatsapp_newsletter
  return (
    <Page slug="whatsapp-newsletter">
      {nl && (
        <div className="wa-card">
          {nl.qr_code && <img className="wa-qr" src={media(nl.qr_code)} alt="QR-Code zur Anmeldung beim WhatsApp-Newsletter" />}
          <div>
            <p className="eyebrow">So geht's</p>
            <p className="wa-step">
              Nummer speichern: <strong>{nl.telefon}</strong>
              <br />
              als Kontakt „{nl.kontaktname}“
            </p>
            <p className="wa-step">
              Anmelden mit: <strong>„{nl.anmeldewort}“</strong> · Abmelden mit: <strong>„{nl.abmeldewort}“</strong>
            </p>
            <a className="btn btn-gold" href={`https://wa.me/49${nl.telefon.replace(/\D/g, '').replace(/^0/, '')}?text=${encodeURIComponent(nl.anmeldewort)}`} target="_blank" rel="noopener noreferrer">
              <Ic.IconWhatsApp width={20} height={20} /> Jetzt per WhatsApp anmelden
            </a>
          </div>
        </div>
      )}
      {nl?.bild && (
        <figure className="page-figure">
          <img src={media(nl.bild)} alt="WhatsApp-Newsletter des Schützenvereins Tinnen" loading="lazy" />
        </figure>
      )}
    </Page>
  )
}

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

/* ---------------- Generische Seite ---------------- */

export function SeitePage({ slug }: { slug?: string }) {
  const params = useParams()
  const s = slug || params.slug
  const state = useApi<Seite>(s ? `/seiten/${s}` : null)
  if (!s || (state.error instanceof ApiError && state.error.status === 404)) return <NotFound />
  return (
    <Page slug={s}>
      {state.loading && !state.data && <Loader />}
      {state.error && <ErrorBox error={state.error} />}
    </Page>
  )
}

/* ---------------- Suche ---------------- */

export function Suche() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const [input, setInput] = useState(q)
  const state = useApi<Suchergebnis>(q.length >= 2 ? `/suche?q=${encodeURIComponent(q)}` : null)
  return (
    <Page title="Suche" subtitle={q ? `Ergebnisse für „${q}“` : 'Throne, Kinderkönige und Seiten durchsuchen'} intro={false}>
      <form
        className="search-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (input.trim().length >= 2) setParams({ q: input.trim() })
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
                  <ResultGroup title="Throne" items={r.throne.map((t) => ({ to: `/throne/${t.jahr}`, k: t.jahr, label: t.koenigspaar ?? '' }))} />
                )}
                {r.kinderkoenige.length > 0 && (
                  <ResultGroup
                    title="Kinderkönige"
                    items={r.kinderkoenige.map((k) => ({ to: `/kinderkoenige/${k.jahr}`, k: k.jahr, label: k.koenigspaar.join(' & ') }))}
                  />
                )}
                {r.seiten.length > 0 && <ResultGroup title="Seiten" items={r.seiten.map((s) => ({ to: `/${s.slug}`, k: '', label: s.titel }))} />}
              </div>
            )
          }}
        </Load>
      )}
    </Page>
  )
}

interface ResultItem {
  to: string
  k: string | number
  label: string
}

function ResultGroup({ title, items }: { title: string; items: ResultItem[] }) {
  return (
    <section>
      <h2 className="h-section">{title}</h2>
      <ul className="result-list">
        {items.map((i) => (
          <li key={i.to}>
            <Link to={i.to}>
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
