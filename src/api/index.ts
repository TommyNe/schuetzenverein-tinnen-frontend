import { keepPreviousData, QueryClient, queryOptions, useMutation, useQuery } from '@tanstack/react-query'
import type { Eingang, FormEndpoints } from './types'

export type * from './types'

const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '')

/** Absolute URL für Medien (/media/…) und API-Pfade. */
export function media(path: string): string
export function media(path: string | null | undefined): string | null
export function media(path: string | null | undefined): string | null {
  if (!path) return null
  if (/^https?:\/\//.test(path) || path.startsWith('data:')) return path
  return BASE + path
}

/** Fehler einer API-Anfrage mit HTTP-Status und ggf. Antwort-Body. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly data: unknown = null,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const r = await fetch(`${BASE}/api${path}`, { headers: { Accept: 'application/json' } })
  if (!r.ok) throw new ApiError(`HTTP ${r.status}`, r.status)
  return r.json() as Promise<T>
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(`${BASE}/api${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  })
  const data: unknown = await r.json().catch(() => null)
  if (!r.ok) throw new ApiError(formatError(data) || `Fehler ${r.status}`, r.status, data)
  return data as T
}

interface ValidationDetail {
  loc?: (string | number)[]
  msg: string
}

function formatError(data: unknown): string | null {
  if (!data || typeof data !== 'object' || !('detail' in data)) return null
  const { detail } = data as { detail: unknown }
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return (detail as ValidationDetail[])
      .map((d) => {
        const field = (d.loc || []).filter((x) => x !== 'body').join(' › ')
        return field ? `${field}: ${d.msg}` : d.msg
      })
      .join('\n')
  }
  return null
}

/* ---------- TanStack Query ---------- */

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
      // 4xx (z. B. 404 bei unbekannter Seite) nicht wiederholen
      retry: (count, err) => !(err instanceof ApiError && err.status >= 400 && err.status < 500) && count < 2,
    },
  },
})

/** Query-Optionen für einen GET-Pfad der API, z. B. für prefetchQuery. */
export const apiQuery = <T>(path: string | null) =>
  queryOptions<T, ApiError>({
    queryKey: ['api', path],
    queryFn: () => apiGet<T>(path!),
  })

/**
 * Lädt einen API-Pfad über TanStack Query.
 * `path = null` überspringt die Abfrage. Beim Wechsel des Pfads bleiben die
 * vorherigen Daten sichtbar, bis die neuen da sind.
 */
export function useApi<T>(path: string | null) {
  const q = useQuery({
    ...apiQuery<T>(path),
    enabled: !!path,
    placeholderData: keepPreviousData,
  })
  return {
    ...q,
    data: q.data ?? null,
    loading: q.isLoading || q.isPlaceholderData,
  }
}

/** POST an einen Formular-Endpunkt als Mutation. */
export const useApiPost = <P extends keyof FormEndpoints>(path: P) =>
  useMutation<Eingang, ApiError, FormEndpoints[P]>({ mutationFn: (body) => apiPost<Eingang>(path, body) })

export type ApiState<T> = ReturnType<typeof useApi<T>>

export const icsUrl = (jahr?: string | number | null) => `${BASE}/api/termine/kalender.ics${jahr ? `?jahr=${jahr}` : ''}`

/* ---------- Formatierung ---------- */

const dFmt = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
const dLong = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const mFmt = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' })
const monShort = new Intl.DateTimeFormat('de-DE', { month: 'short' })
const wdShort = new Intl.DateTimeFormat('de-DE', { weekday: 'short' })

export const parseDate = (iso: string): Date => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const fmtDate = (iso: string) => dFmt.format(parseDate(iso))
export const fmtDateLong = (iso: string) => dLong.format(parseDate(iso))
export const fmtMonth = (iso: string) => mFmt.format(parseDate(iso))
export const fmtMonShort = (iso: string) => monShort.format(parseDate(iso)).replace('.', '')
export const fmtWeekday = (iso: string) => wdShort.format(parseDate(iso)).replace('.', '')

export function fmtTime(t: { beginn?: string | null; ende?: string | null }): string | null {
  if (!t.beginn) return null
  return t.ende ? `${t.beginn} – ${t.ende} Uhr` : `${t.beginn} Uhr`
}

export function todayIso(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
