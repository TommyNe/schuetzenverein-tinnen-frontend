import { useEffect, useState, type ComponentType } from 'react'
import { Link } from 'react-router-dom'
import {
  fmtDate,
  fmtDateLong,
  fmtMonShort,
  fmtTime,
  fmtWeekday,
  media,
  parseDate,
  useApi,
  type Beitrag,
  type Kinderkoenig,
  type Partner,
  type Startseite,
  type Termin,
  type Thron,
  type Verein,
} from '../api'
import { Divider, Landscape, Leaf, Swoosh, useParallax } from '../components/Decor'
import * as Ic from '../components/Icons'
import { ErrorBox, Gallery, Loader } from '../components/UI'

const stripHtml = (html: string | null | undefined)=> (html ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

export default function Home() {
  const { data, error, loading } = useApi<Startseite>('/startseite')
  const { data: partner } = useApi<Partner[]>('/partner')
  useParallax([!!data])

  useEffect(() => {
    document.title = 'Schützenverein St. Bernadus Tinnen e.V. – Glaube, Sitte, Treue, Heimat'
  }, [])

  const verein = data?.verein
  const motto = (verein?.wahlspruch || 'Glaube, Sitte, Treue, Heimat').split(/,\s*/)
  const [slogA, slogB] = (verein?.slogan || 'Tradition leben – Gemeinschaft stärken').split(/\s+[–-]\s+/)

  return (
    <>
      <header className="hero" data-parallax>
        <Landscape />
        <div className="hero-content layer" style={{ '--speed': 0.3, '--depth': -0.4 }}>
          <img className="crest" src="/logo.png" alt="Wappen des Schützenvereins St. Bernadus Tinnen, gegründet 1905" width="234" height="300" />
          <h1 className="club">
            <span className="club-name">Schützenverein</span>
            <span className="club-sub">St. Bernadus Tinnen e.V.</span>
          </h1>
          <Divider />
          <p className="motto">
            {motto.map((w, i) => (
              <span key={w}>
                {i > 0 && <i aria-hidden="true"> – </i>}
                {w}
              </span>
            ))}
          </p>
          <p className="headline">{slogA}</p>
          {slogB && <p className="brush">{slogB}</p>}
        </div>
        <a className="scroll-hint" href="#info" aria-label="Weiter nach unten">
          <Ic.IconArrowDown width={22} height={22} />
        </a>
      </header>

      <main>
        <section className="info" id="info">
          <Swoosh />
          <div className="info-inner">
            {loading && <Loader />}
            {error && <ErrorBox error={error} />}
            {data && (
              <>
                <NextEvent termin={data.countdown} termine={data.naechste_termine} />
                <News items={data.aktuelles} />
              </>
            )}
          </div>
        </section>

        {data && (data.koenigspaar || data.kinderkoenig) && <Royals thron={data.koenigspaar} kinder={data.kinderkoenig} />}

        <Explore />

        <Tradition verein={verein} />

        {partner && <Partners items={partner.filter((p) => p.kategorie === 'werbepartner')} />}
      </main>
    </>
  )
}

/* ---------- Countdown & Termine ---------- */

function useCountdown(termin: Termin | null) {
  const target = termin ? new Date(`${termin.datum}T${termin.beginn || '00:00'}:00`) : null
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!target) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [termin?.id])
  if (!target) return null
  const diff = Math.max(0, target.getTime() - now)
  return {
    tage: Math.floor(diff / 864e5),
    std: Math.floor(diff / 36e5) % 24,
    min: Math.floor(diff / 6e4) % 60,
    sek: Math.floor(diff / 1e3) % 60,
  }
}

function NextEvent({ termin, termine = [] }: { termin: Termin | null; termine?: Termin[] }) {
  const cd = useCountdown(termin)
  const rest = termine.filter((t) => t.id !== termin?.id).slice(0, 4)
  return (
    <div className="next">
      {termin ? (
        <div className="next-main">
          <p className="eyebrow">Nächstes Highlight</p>
          <h2>{termin.titel}</h2>
          <p className="next-meta">
            <span>
              <Ic.IconCalendar width={18} height={18} /> {fmtDateLong(termin.datum)}
            </span>
            {termin.beginn && (
              <span>
                <Ic.IconClock width={18} height={18} /> {fmtTime(termin)}
              </span>
            )}
            {termin.ort && (
              <span>
                <Ic.IconPin width={18} height={18} /> {termin.ort}
              </span>
            )}
          </p>
          {cd && (
            <div className="countdown" role="timer" aria-label={`Noch ${cd.tage} Tage`}>
              {(
                [
                  ['Tage', cd.tage],
                  ['Stunden', cd.std],
                  ['Minuten', cd.min],
                  ['Sekunden', cd.sek],
                ] as const
              ).map(([l, v]) => (
                <div key={l}>
                  <strong>{String(v).padStart(2, '0')}</strong>
                  <span>{l}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="next-main">
          <p className="eyebrow">Termine</p>
          <h2>Gemeinsam durchs Schützenjahr</h2>
        </div>
      )}
      <div className="next-list">
        <h3 className="list-title">Demnächst</h3>
        {rest.length ? (
          <ul className="date-list">
            {rest.map((t) => (
              <DateRow key={t.id} t={t} />
            ))}
          </ul>
        ) : (
          <p className="muted-light">Weitere Termine folgen in Kürze.</p>
        )}
        <Link className="btn btn-gold" to="/termine">
          Alle Termine <Ic.IconArrowRight width={18} height={18} />
        </Link>
      </div>
    </div>
  )
}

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

/* ---------- Aktuelles ---------- */

function News({ items = [] }: { items?: Beitrag[] }) {
  if (!items.length) return null
  const [first, ...rest] = items
  const featured = first.angeheftet ? first : null
  const others = featured ? rest : items
  return (
    <div className="news">
      <h3 className="list-title">Aktuelles aus dem Verein</h3>
      {featured && <NewsCard b={featured} featured />}
      {others.length > 0 && (
        <div className="news-grid">
          {others.map((b) => (
            <NewsCard key={b.id} b={b} />
          ))}
        </div>
      )}
    </div>
  )
}

function NewsCard({ b, featured = false }: { b: Beitrag; featured?: boolean }) {
  return (
    <Link to={`/aktuelles/${b.id}`} className={`news-card ${featured ? 'featured' : ''}`}>
      {b.bilder[0] && (
        <div className="news-img">
          <img src={media(b.bilder[0])} alt="" loading="lazy" />
        </div>
      )}
      <div className="news-text">
        <span className="news-date">
          {b.angeheftet && <span className="pin">Angeheftet</span>}
          {fmtDate(b.datum)}
        </span>
        <strong>{b.titel}</strong>
        <p>{stripHtml(b.inhalt).slice(0, featured ? 320 : 180)}…</p>
        <span className="more">
          Weiterlesen <Ic.IconArrowRight width={16} height={16} />
        </span>
      </div>
    </Link>
  )
}

/* ---------- Königshaus ---------- */

function Royals({ thron, kinder }: { thron: Thron | null; kinder: Kinderkoenig | null }) {
  return (
    <section className="royals" data-parallax>
      <Leaf className="layer t-leaf t-leaf-1" color="var(--gold)" vein="transparent" style={{ '--speed': -0.3, '--depth': 1.2 }} />
      <Leaf className="layer t-leaf t-leaf-2" color="#5d7a5f" vein="transparent" style={{ '--speed': 0.45, '--depth': 1.8 }} />
      <div className="royals-inner">
        <div className="center">
          <p className="brush small">Unser Königshaus</p>
          <h2 className="h-display">Majestäten {thron?.jahr || kinder?.jahr}</h2>
          <Divider />
        </div>
        <div className="royals-grid">
          {thron && (
            <article className="royal-card big">
              {thron.bilder.length > 0 && <Gallery images={thron.bilder.slice(0, 1)} alt={`Königspaar ${thron.jahr}`} className="single" />}
              <div className="royal-text">
                <p className="eyebrow dark">
                  <Ic.IconCrown width={18} height={18} /> Königspaar {thron.jahr}
                </p>
                <h3>{thron.koenig}</h3>
                <p className="and">&amp;</p>
                <h3>{thron.koenigin}</h3>
                {thron.throngefolge.length > 0 && (
                  <>
                    <p className="label">Throngefolge</p>
                    <ul className="tags">
                      {thron.throngefolge.map((n) => (
                        <li key={n}>{n}</li>
                      ))}
                    </ul>
                  </>
                )}
                <Link className="text-link" to="/throne?von=2000">
                  Chronik der Königspaare <Ic.IconArrowRight width={16} height={16} />
                </Link>
              </div>
            </article>
          )}
          {kinder && (
            <article className="royal-card">
              {kinder.bilder.length > 0 && <Gallery images={kinder.bilder.slice(0, 1)} alt={`Kinderkönigspaar ${kinder.jahr}`} className="single" />}
              <div className="royal-text">
                <p className="eyebrow dark">
                  <Ic.IconCrown width={18} height={18} /> Kinderkönigspaar {kinder.jahr}
                </p>
                <h3 className="h-sm">{kinder.koenigspaar.join(' & ')}</h3>
                {kinder.gefolge.length > 0 && <p className="muted">Ehrenpaar: {kinder.gefolge.join(' & ')}</p>}
                <Link className="text-link" to="/kinderkoenige">
                  Alle Kinderkönige <Ic.IconArrowRight width={16} height={16} />
                </Link>
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  )
}

/* ---------- Entdecken ---------- */

const EXPLORE: { to: string; icon: ComponentType<Ic.IconProps>; title: string; text: string }[] = [
  { to: '/termine', icon: Ic.IconCalendar, title: 'Termine & Feste', text: 'Schützenfest, Winterfest, Osterfeuer – alle Termine des Jahres, auch fürs Handy.' },
  { to: '/flyer', icon: Ic.IconNews, title: 'Flyer', text: 'Jahresflyer und Schützenfest-Programme zum Anschauen.' },
  { to: '/throne?von=2000', icon: Ic.IconCrown, title: 'Königshaus', text: 'Unsere Majestäten und die Chronik der Königspaare seit 1924.' },
  { to: '/plakettenschiessen', icon: Ic.IconTarget, title: 'Schießsport', text: 'Plakettenschießen, Pokalschießen und Ergebnisse.' },
  { to: '/ehrungen', icon: Ic.IconCamera, title: 'Bilder & Ehrungen', text: 'Momente für die Ewigkeit – Ehrungen und Presseberichte.' },
  { to: '/mitgliedschaft', icon: Ic.IconPeople, title: 'Mitglied werden', text: 'Beitrittserklärung online ausfüllen oder Bankverbindung ändern.' },
]

function Explore() {
  return (
    <section className="explore">
      <div className="info-inner">
        <p className="eyebrow">Entdecken</p>
        <h2 className="h-light">Alles rund um unseren Verein</h2>
        <ul className="features">
          {EXPLORE.map(({ to, icon: Icon, title, text }) => (
            <li key={to}>
              <Link to={to}>
                <span className="badge">
                  <Icon />
                </span>
                <span className="feature-text">
                  <strong>{title}</strong>
                  <span>{text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- Tradition ---------- */

function Tradition({ verein }: { verein?: Verein }) {
  return (
    <section className="tradition" data-parallax>
      <span className="year layer" style={{ '--speed': 0.35, '--depth': 0.6 }} aria-hidden="true">
        1905
      </span>
      <Leaf className="layer t-leaf t-leaf-1" color="var(--gold)" vein="transparent" style={{ '--speed': -0.3, '--depth': 1.2 }} />
      <Leaf className="layer t-leaf t-leaf-2" color="#5d7a5f" vein="transparent" style={{ '--speed': 0.45, '--depth': 1.8 }} />
      <Leaf className="layer t-leaf t-leaf-3" color="var(--gold)" vein="transparent" style={{ '--speed': -0.5, '--depth': 2.4 }} />
      <div className="tradition-inner layer" style={{ '--speed': -0.08, '--depth': 0 }}>
        <p className="brush small">Tradition seit 1905</p>
        <blockquote>Über hundert Jahre Gemeinschaft, Brauchtum und Heimat in Tinnen.</blockquote>
        {verein?.mitgliederzahl && (
          <div className="stats">
            <div>
              <strong>{verein.mitgliederzahl}</strong>
              <span>Mitglieder</span>
            </div>
            <div>
              <strong>{new Date().getFullYear() - 1905}</strong>
              <span>Jahre Vereinsgeschichte</span>
            </div>
          </div>
        )}
        <p className="hint">Folge uns bei Instagram oder melde dich zum WhatsApp-Newsletter an, um keine Neuigkeiten mehr zu verpassen!</p>
        <div className="cta-row">
          {verein?.social?.instagram && (
            <a className="btn btn-green" href={verein.social.instagram} target="_blank" rel="noopener noreferrer">
              <Ic.IconInstagram width={20} height={20} /> Instagram
            </a>
          )}
          <Link className="btn btn-outline" to="/whatsapp-newsletter">
            <Ic.IconWhatsApp width={20} height={20} /> WhatsApp-Newsletter
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ---------- Partner ---------- */

function Partners({ items }: { items: Partner[] }) {
  if (!items.length) return null
  return (
    <section className="partners">
      <div className="info-inner wide">
        <p className="eyebrow">Danke für die Unterstützung</p>
        <h2 className="h-light">Unsere Werbepartner</h2>
        <ul className="partner-grid">
          {items
            .slice()
            .sort((a, b) => a.sortierung - b.sortierung)
            .map((p) => (
              <li key={p.id}>
                <a href={p.url || undefined} target="_blank" rel="noopener noreferrer" title={p.name}>
                  {p.logo ? <img src={media(p.logo)} alt={p.name} loading="lazy" /> : <span>{p.name}</span>}
                </a>
              </li>
            ))}
        </ul>
      </div>
    </section>
  )
}
