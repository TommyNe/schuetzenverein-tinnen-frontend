import { useEffect, useState } from 'react'

const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '')

/** Absolute URL für Medien (/media/…) und API-Pfade. */
export function media(path) {
  if (!path) return null
  if (/^https?:\/\//.test(path) || path.startsWith('data:')) return path
  return BASE + path
}

const cache = new Map()

export async function apiGet(path) {
  if (cache.has(path)) return cache.get(path)
  const p = fetch(`${BASE}/api${path}`, { headers: { Accept: 'application/json' } }).then(async (r) => {
    if (!r.ok) {
      const err = new Error(`HTTP ${r.status}`)
      err.status = r.status
      throw err
    }
    return r.json()
  })
  cache.set(path, p)
  p.catch(() => cache.delete(path))
  return p
}

export async function apiPost(path, body) {
  const r = await fetch(`${BASE}/api${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await r.json().catch(() => null)
  if (!r.ok) {
    const err = new Error(formatError(data) || `Fehler ${r.status}`)
    err.status = r.status
    err.data = data
    throw err
  }
  return data
}

function formatError(data) {
  if (!data) return null
  if (typeof data.detail === 'string') return data.detail
  if (Array.isArray(data.detail)) {
    return data.detail
      .map((d) => {
        const field = (d.loc || []).filter((x) => x !== 'body').join(' › ')
        return field ? `${field}: ${d.msg}` : d.msg
      })
      .join('\n')
  }
  return null
}

/** Lädt einen API-Pfad; gibt { data, error, loading } zurück. */
export function useApi(path) {
  const [state, setState] = useState({ data: null, error: null, loading: !!path })
  useEffect(() => {
    if (!path) return
    let alive = true
    setState((s) => ({ data: s.data, error: null, loading: true }))
    apiGet(path)
      .then((data) => alive && setState({ data, error: null, loading: false }))
      .catch((error) => alive && setState({ data: null, error, loading: false }))
    return () => {
      alive = false
    }
  }, [path])
  return state
}

export const icsUrl = (jahr) => `${BASE}/api/termine/kalender.ics${jahr ? `?jahr=${jahr}` : ''}`

/* ---------- Formatierung ---------- */

const dFmt = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
const dLong = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const mFmt = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' })
const monShort = new Intl.DateTimeFormat('de-DE', { month: 'short' })
const wdShort = new Intl.DateTimeFormat('de-DE', { weekday: 'short' })

export const parseDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const fmtDate = (iso) => dFmt.format(parseDate(iso))
export const fmtDateLong = (iso) => dLong.format(parseDate(iso))
export const fmtMonth = (iso) => mFmt.format(parseDate(iso))
export const fmtMonShort = (iso) => monShort.format(parseDate(iso)).replace('.', '')
export const fmtWeekday = (iso) => wdShort.format(parseDate(iso)).replace('.', '')

export function fmtTime(t) {
  if (!t.beginn) return null
  return t.ende ? `${t.beginn} – ${t.ende} Uhr` : `${t.beginn} Uhr`
}

export function todayIso() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
