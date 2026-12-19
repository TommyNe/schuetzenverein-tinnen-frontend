import { useEffect, useState, type ComponentType } from 'react'
import { Link, Outlet, useLocation, useNavigate } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { media, useApi, type Menuepunkt, type Verein } from '../api'
import { CmsLink } from './CmsLink'
import { Leaf } from './Decor'
import * as Ic from './Icons'

const ICONS: Record<string, ComponentType<Ic.IconProps>> = {
  '/': Ic.IconHome,
  '/termine': Ic.IconCalendar,
  '/flyer': Ic.IconNews,
  '/throne': Ic.IconCrown,
  '/kinderkoenige': Ic.IconCrown,
  '/ehrungen': Ic.IconCamera,
  '/funktionaere': Ic.IconPeople,
  '/whatsapp-newsletter': Ic.IconWhatsApp,
  '/pokalschiessen': Ic.IconTrophy,
  '/plakettenschiessen': Ic.IconTarget,
  '/mitgliedschaft': Ic.IconPen,
  '/mitgliedsausweis': Ic.IconId,
  '/jackenboerse': Ic.IconJacket,
  '/kontakt': Ic.IconMail,
  '/links': Ic.IconLink,
  '/heimatlied': Ic.IconMusic,
}
export const iconFor = (pfad: string) => ICONS[pfad.split('?')[0]] || Ic.IconShield

/** Schnellzugriff in der Kopfzeile (Desktop). */
const QUICK: [pfad: string, label: string][] = [
  ['/termine', 'Termine'],
  ['/throne?von=2000', 'Königshaus'],
  ['/flyer', 'Flyer'],
  ['/mitgliedschaft', 'Mitglied werden'],
  ['/kontakt', 'Kontakt'],
]

/** Menüeintrag für Navigation und Footer. */
interface NavItem {
  id: string | number
  pfad: string
  titel: string
}

function isActive(loc: { pathname: string; searchStr: string }, pfad: string) {
  const [p, q] = pfad.split('?')
  if (p === '/') return loc.pathname === '/'
  if (!loc.pathname.startsWith(p)) return false
  if (!q) return true
  // Throne: "von=2000" vs. "bis=1999" unterscheiden
  return loc.searchStr.includes(q) || (!loc.searchStr && q.startsWith('von') && loc.pathname === p)
}

export default function Layout() {
  const { data: nav } = useApi<Menuepunkt[]>('/navigation')
  const { data: verein } = useApi<Verein>('/verein')
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const loc = useLocation()

  // Menü bei jedem Seitenwechsel schließen (Scrollposition regelt der Router)
  useEffect(() => {
    setOpen(false)
  }, [loc.pathname, loc.searchStr])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const items = (nav || []).slice().sort((a, b) => a.sortierung - b.sortierung)
  const main = items.filter((n) => n.sortierung < 90)
  const legal = items.filter((n) => n.sortierung >= 90)
  const quick: NavItem[] = QUICK.filter(([p]) => main.some((n) => n.pfad === p)).map(([p, label]) => ({ id: p, pfad: p, titel: label }))

  return (
    <>
      <a className="skip-link" href="#inhalt">
        Zum Inhalt springen
      </a>
      <div className={`topbar ${scrolled || loc.pathname !== '/' ? 'solid' : ''}`}>
        <Link to="/" className="brand" aria-label="Zur Startseite">
          <img src="/logo.png" alt="" width="36" height="46" />
          <span>
            <strong>Schützenverein</strong>
            <small>St. Bernadus Tinnen e.V.</small>
          </span>
        </Link>
        <nav className="quicknav" aria-label="Schnellzugriff">
          {quick.map((n) => (
            <CmsLink key={n.id} href={n.pfad} className={isActive(loc, n.pfad) ? 'active' : ''}>
              {n.titel}
            </CmsLink>
          ))}
        </nav>
        <button className="menu-btn" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="menu">
          <Ic.IconMenu width={22} height={22} />
          <span>Menü</span>
        </button>
      </div>

      <div id="menu" className={`menu ${open ? 'open' : ''}`} aria-hidden={!open} role="dialog" aria-label="Hauptmenü">
        <div className="menu-head">
          <p className="brush-sm light">Willkommen in Tinnen</p>
          <button className="menu-close" onClick={() => setOpen(false)} aria-label="Menü schließen">
            <Ic.IconClose />
          </button>
        </div>
        <MenuSearch onDone={() => setOpen(false)} />
        <ul className="menu-list">
          {main.map((n, i) => {
            const Icon = iconFor(n.pfad)
            return (
              <li key={n.id} style={{ '--i': i }}>
                <CmsLink href={n.pfad} className={isActive(loc, n.pfad) ? 'active' : ''} tabIndex={open ? 0 : -1}>
                  <span className="badge">
                    <Icon width={20} height={20} />
                  </span>
                  <span>{n.titel}</span>
                </CmsLink>
              </li>
            )
          })}
        </ul>
        <Leaf className="menu-leaf" color="#24492f" />
      </div>

      <div id="inhalt">
        <Outlet />
      </div>

      <Footer verein={verein} legal={legal} />
      {import.meta.env.DEV && <TanStackRouterDevtools position="bottom-right" />}
    </>
  )
}

function MenuSearch({ onDone }: { onDone: () => void }) {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  return (
    <form
      className="menu-search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        if (q.trim().length < 2) return
        void navigate({ to: '/suche', search: { q: q.trim() } })
        onDone()
      }}
    >
      <Ic.IconSearch width={20} height={20} />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, Jahr oder Stichwort suchen …" aria-label="Suche" />
      <button type="submit">Suchen</button>
    </form>
  )
}

function Footer({ verein, legal }: { verein: Verein | null; legal: NavItem[] }) {
  const halle = verein?.schuetzenhalle
  const vs = verein?.vorsitzender
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <img src={verein?.logo ? media(verein.logo) : '/logo.png'} onError={(e) => (e.currentTarget.src = '/logo.png')} alt="" width="70" height="90" />
          <div>
            <p className="footer-name">{verein?.name || 'Schützenverein St. Bernadus Tinnen e.V.'}</p>
            <p className="footer-motto">{verein?.wahlspruch || 'Glaube, Sitte, Treue, Heimat'}</p>
          </div>
        </div>
        {halle && (
          <div>
            <h3>Schützenhalle</h3>
            <p>
              {halle.strasse}
              <br />
              {halle.plz} {halle.ort}
            </p>
          </div>
        )}
        {vs && (
          <div>
            <h3>{vs.funktion}</h3>
            <p>
              {vs.name}
              {vs.telefon && (
                <>
                  <br />
                  <a href={`tel:${vs.telefon.replace(/\s/g, '')}`}>{vs.telefon}</a>
                </>
              )}
              {verein?.email && (
                <>
                  <br />
                  <a href={`mailto:${verein.email}`}>{verein.email}</a>
                </>
              )}
            </p>
          </div>
        )}
        <div>
          <h3>Bleib informiert</h3>
          <div className="footer-social">
            {verein?.social?.instagram && (
              <a href={verein.social.instagram} target="_blank" rel="noopener noreferrer">
                <Ic.IconInstagram width={20} height={20} /> Instagram
              </a>
            )}
            <Link to="/whatsapp-newsletter">
              <Ic.IconWhatsApp width={20} height={20} /> WhatsApp-Newsletter
            </Link>
            <Link to="/termine">
              <Ic.IconCalendar width={20} height={20} /> Termine
            </Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} {verein?.name || 'Schützenverein St. Bernadus Tinnen e.V.'}
        </p>
        <nav aria-label="Rechtliches">
          {(legal.length ? legal : ([{ id: 'i', titel: 'Impressum', pfad: '/impressum' }, { id: 'd', titel: 'Datenschutz', pfad: '/datenschutz' }] satisfies NavItem[])).map((n) => (
            <CmsLink key={n.id} href={n.pfad}>
              {n.titel}
            </CmsLink>
          ))}
        </nav>
      </div>
    </footer>
  )
}
