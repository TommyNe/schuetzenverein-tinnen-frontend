import { forwardRef, useCallback, useEffect, useState, type AnchorHTMLAttributes, type ElementType, type ReactNode } from 'react'
import { createLink } from '@tanstack/react-router'
import { ApiError, media, useApi, type Seite } from '../api'
import { Divider, Landscape, Leaf, useParallax } from './Decor'
import { IconArrowLeft, IconClose } from './Icons'

export function Loader({ label = 'Wird geladen …' }: { label?: string }) {
  return (
    <div className="loader" role="status">
      <Leaf className="loader-leaf" color="var(--gold)" vein="transparent" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorBox({ error, children }: { error?: unknown; children?: ReactNode }) {
  return (
    <div className="error-box" role="alert">
      <strong>Das hat leider nicht geklappt.</strong>
      <span>{children || (error instanceof ApiError && error.status === 404 ? 'Der Inhalt wurde nicht gefunden.' : 'Die Inhalte konnten gerade nicht geladen werden. Bitte versuche es später noch einmal.')}</span>
    </div>
  )
}

/** Rendert vertrauenswürdiges HTML aus dem CMS-Backend. */
export function Prose({ html, className = '' }: { html?: string | null; className?: string }) {
  if (!html) return null
  return <div className={`prose ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
}

/** Kopfbereich einer Unterseite im Stil der Coming-Soon-Seite. */
interface PageHeroProps {
  title: string
  subtitle?: ReactNode
  eyebrow?: ReactNode
}

export function PageHero({ title, subtitle, eyebrow }: PageHeroProps) {
  useParallax([title])
  return (
    <header className="page-hero" data-parallax>
      <Landscape compact />
      <div className="page-hero-content layer" style={{ '--speed': 0.25, '--depth': -0.3 }}>
        {eyebrow && <p className="eyebrow dark">{eyebrow}</p>}
        <h1>{title}</h1>
        <Divider />
        {subtitle && <p className="page-sub">{subtitle}</p>}
      </div>
    </header>
  )
}

/**
 * Standard-Seitengerüst: lädt /api/seiten/{slug} für Titel, Untertitel und Einleitung.
 */
interface PageProps {
  /** Slug der CMS-Seite, aus der Titel, Untertitel und Einleitung kommen. */
  slug?: string
  title?: string
  subtitle?: ReactNode
  eyebrow?: ReactNode
  children?: ReactNode
  intro?: boolean
  wide?: boolean
}

export function Page({ slug, title, subtitle, eyebrow, children, intro = true, wide = false }: PageProps) {
  const { data: seite } = useApi<Seite>(slug ? `/seiten/${slug}` : null)
  useEffect(() => {
    const t = title || seite?.titel
    document.title = t ? `${t} – Schützenverein St. Bernadus Tinnen e.V.` : 'Schützenverein St. Bernadus Tinnen e.V.'
  }, [title, seite])
  return (
    <>
      <PageHero title={title || seite?.titel || '\u00a0'} subtitle={subtitle ?? seite?.untertitel} eyebrow={eyebrow} />
      <main className="page-body">
        <div className={`page-inner ${wide ? 'wide' : ''}`}>
          {intro && seite?.inhalt && <Prose html={seite.inhalt} className="intro" />}
          {intro && seite?.bild && (
            <figure className="page-figure">
              <img src={media(seite.bild)} alt={seite.titel} loading="lazy" />
            </figure>
          )}
          {children}
        </div>
      </main>
    </>
  )
}

/** Zurück-Link mit Pfeil; typisiert wie ein Router-Link (`to`, `params`, `search`). */
export const BackLink = createLink(
  forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement>>(function BackLinkAnchor({ children, ...props }, ref) {
    return (
      <a ref={ref} className="back-link" {...props}>
        <IconArrowLeft width={18} height={18} /> {children}
      </a>
    )
  }),
)

interface SectionTitleProps {
  children: ReactNode
  as?: ElementType
  brush?: ReactNode
}

export function SectionTitle({ children, as: Tag = 'h2', brush }: SectionTitleProps) {
  return (
    <div className="section-title">
      {brush && <p className="brush-sm">{brush}</p>}
      <Tag>{children}</Tag>
    </div>
  )
}

/* ---------- Bilder & Lightbox ---------- */

interface LightboxProps {
  images: string[]
  index: number
  onClose: () => void
  alt?: string
}

export function Lightbox({ images, index, onClose, alt = '' }: LightboxProps) {
  const [i, setI] = useState(index)
  const prev = useCallback(() => setI((v) => (v - 1 + images.length) % images.length), [images.length])
  const next = useCallback(() => setI((v) => (v + 1) % images.length), [images.length])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose, prev, next])
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Bildansicht" onClick={onClose}>
      <button className="lb-close" onClick={onClose} aria-label="Schließen">
        <IconClose />
      </button>
      <img src={media(images[i])} alt={alt} onClick={(e) => e.stopPropagation()} />
      {images.length > 1 && (
        <>
          <button className="lb-nav lb-prev" onClick={(e) => (e.stopPropagation(), prev())} aria-label="Vorheriges Bild">
            ‹
          </button>
          <button className="lb-nav lb-next" onClick={(e) => (e.stopPropagation(), next())} aria-label="Nächstes Bild">
            ›
          </button>
          <span className="lb-count">
            {i + 1} / {images.length}
          </span>
        </>
      )}
    </div>
  )
}

/** Klickbare Bildergalerie mit Lightbox. */
export function Gallery({ images = [], alt = '', className = '' }: { images?: string[]; alt?: string; className?: string }) {
  const [open, setOpen] = useState<number | null>(null)
  if (!images.length) return null
  return (
    <>
      <div className={`gallery ${className} n${Math.min(images.length, 3)}`}>
        {images.map((src, i) => (
          <button key={src} className="gallery-item" onClick={() => setOpen(i)} aria-label={`${alt} – Bild ${i + 1} vergrößern`}>
            <img src={media(src)} alt={alt} loading="lazy" />
          </button>
        ))}
      </div>
      {open !== null && <Lightbox images={images} index={open} alt={alt} onClose={() => setOpen(null)} />}
    </>
  )
}
