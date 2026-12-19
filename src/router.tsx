import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, createRoute, createRouter, notFound } from '@tanstack/react-router'
import { apiPaths, apiQuery, queryClient } from './api'
import Layout from './components/Layout'
import Home from './pages/Home'
import { Kontakt } from './pages/forms/Kontakt'
import { Mitgliedsausweis } from './pages/forms/Mitgliedsausweis'
import { Mitgliedschaft } from './pages/forms/Mitgliedschaft'
import { Jackenboerse } from './pages/Jackenboerse'
import { KinderkoenigDetail, Kinderkoenige, ThronDetail, Throne } from './pages/Koenigshaus'
import { Links } from './pages/Links'
import { Beitrag, Flyer } from './pages/Medien'
import { Plaketten, Pokalschiessen } from './pages/Schiessen'
import { NotFound, SeitePage, Suche } from './pages/Seiten'
import { Termine } from './pages/Termine'
import { Ehrungen, Funktionaere, WhatsApp } from './pages/Verein'

interface RouterContext {
  queryClient: QueryClient
}

/* ---------- Hilfen ---------- */

/** Lädt API-Pfade im Hintergrund in den Query-Cache (z. B. beim Überfahren eines Links). */
const prefetch = (qc: QueryClient, ...paths: string[]) => {
  for (const p of paths) void qc.prefetchQuery(apiQuery(p))
}

/** Positive Ganzzahl aus Such- oder Pfadparameter, sonst undefined. */
const toInt = (v: unknown): number | undefined => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : NaN
  return Number.isInteger(n) && n > 0 ? n : undefined
}

/** Pfadparameter als Zahl; ungültige Werte führen zur 404-Seite. */
const intParam = (v: string): number => {
  const n = toInt(v)
  if (n === undefined) throw notFound()
  return n
}

/** Statische Inhaltsseite: lädt ihren CMS-Text und weitere API-Pfade vor. */
const simple = <P extends `/${string}`>(path: P, component: () => JSX.Element, ...data: string[]) =>
  createRoute({
    getParentRoute: () => rootRoute,
    path,
    component,
    loader: ({ context }) => prefetch(context.queryClient, apiPaths.seite(path.slice(1)), ...data),
  })

/* ---------- Routen ---------- */

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: Layout,
  notFoundComponent: NotFound,
  loader: ({ context }) => prefetch(context.queryClient, '/navigation', '/verein'),
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Home,
  loader: ({ context }) => prefetch(context.queryClient, '/startseite', '/partner'),
})

const termineRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/termine',
  validateSearch: (s: Record<string, unknown>): { jahr?: number } => ({ jahr: toInt(s.jahr) }),
  loaderDeps: ({ search }) => ({ jahr: search.jahr }),
  loader: ({ context, deps }) =>
    prefetch(context.queryClient, apiPaths.seite('termine'), apiPaths.termine(deps.jahr), apiPaths.downloads('termine')),
  component: Termine,
})

const beitragRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/aktuelles/$id',
  params: { parse: ({ id }) => ({ id: intParam(id) }), stringify: ({ id }) => ({ id: String(id) }) },
  loader: ({ context, params }) => prefetch(context.queryClient, apiPaths.beitrag(params.id)),
  component: Beitrag,
})

const throneRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/throne',
  validateSearch: (s: Record<string, unknown>): { von?: number; bis?: number } => ({ von: toInt(s.von), bis: toInt(s.bis) }),
  loaderDeps: ({ search }) => ({ von: search.von, bis: search.bis }),
  loader: ({ context, deps }) => prefetch(context.queryClient, apiPaths.seite('throne'), apiPaths.throne(deps)),
  component: Throne,
})

const thronRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/throne/$jahr',
  params: { parse: ({ jahr }) => ({ jahr: intParam(jahr) }), stringify: ({ jahr }) => ({ jahr: String(jahr) }) },
  loader: ({ context, params }) => prefetch(context.queryClient, apiPaths.thron(params.jahr)),
  component: ThronDetail,
})

const kinderkoenigRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/kinderkoenige/$jahr',
  params: { parse: ({ jahr }) => ({ jahr: intParam(jahr) }), stringify: ({ jahr }) => ({ jahr: String(jahr) }) },
  loader: ({ context, params }) => prefetch(context.queryClient, apiPaths.kinderkoenig(params.jahr)),
  component: KinderkoenigDetail,
})

const sucheRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/suche',
  // Zahlen (z. B. eine Jahreszahl) liefert der Parser als number – als Text weiterreichen
  validateSearch: (s: Record<string, unknown>): { q?: string } => ({ q: s.q == null || s.q === '' ? undefined : String(s.q) }),
  component: Suche,
})

/** Alle übrigen einstufigen Pfade sind CMS-Seiten (Impressum, Heimatlied …). */
const seiteRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/$slug',
  loader: ({ context, params }) => prefetch(context.queryClient, apiPaths.seite(params.slug)),
  component: SeitePage,
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  termineRoute,
  beitragRoute,
  simple('/flyer', Flyer, '/flyer'),
  throneRoute,
  thronRoute,
  simple('/kinderkoenige', Kinderkoenige, '/kinderkoenige'),
  kinderkoenigRoute,
  simple('/ehrungen', Ehrungen, '/ehrungen'),
  simple('/funktionaere', Funktionaere, '/funktionaere'),
  simple('/whatsapp-newsletter', WhatsApp),
  simple('/pokalschiessen', Pokalschiessen, '/pokalschiessen'),
  simple('/plakettenschiessen', Plaketten, '/plaketten'),
  simple('/mitgliedschaft', Mitgliedschaft, apiPaths.downloads('mitgliedschaft')),
  simple('/mitgliedsausweis', Mitgliedsausweis),
  simple('/jackenboerse', Jackenboerse, '/jackenboerse'),
  simple('/kontakt', Kontakt),
  simple('/links', Links, '/partner'),
  sucheRoute,
  seiteRoute,
])

export const router = createRouter({
  routeTree,
  context: { queryClient },
  // Links laden Daten schon beim Überfahren/Fokussieren vor; Aktualität regelt TanStack Query
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
  scrollRestoration: true,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
