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

export const icsUrl = (jahr?: string | number | null) => `${BASE}/api/termine/kalender.ics${jahr ? `?jahr=${jahr}` : ''}`
