import type { AnchorHTMLAttributes, MouseEvent } from 'react'
import { useRouter } from '@tanstack/react-router'

type CmsLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string }

/**
 * Link für Pfade, die erst zur Laufzeit aus dem CMS kommen (Menü, Beitragslinks),
 * z. B. „/throne?von=2000“. Interne Pfade navigieren im Router und werden beim
 * Überfahren vorgeladen, externe Adressen öffnen normal.
 */
export function CmsLink({ href, onClick, onMouseEnter, onFocus, ...rest }: CmsLinkProps) {
  const router = useRouter()
  const internal = href.startsWith('/') && !href.startsWith('//')

  if (!internal) return <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} {...rest} />

  // preloadRoute wertet `href` wie navigate aus, nur die Typen verlangen `to`
  const preload = () => void router.preloadRoute({ href } as Parameters<typeof router.preloadRoute>[0]).catch(() => {})
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || rest.target === '_blank') return
    e.preventDefault()
    void router.navigate({ href })
  }

  return (
    <a
      href={href}
      onClick={handleClick}
      onMouseEnter={(e) => (onMouseEnter?.(e), preload())}
      onFocus={(e) => (onFocus?.(e), preload())}
      {...rest}
    />
  )
}
