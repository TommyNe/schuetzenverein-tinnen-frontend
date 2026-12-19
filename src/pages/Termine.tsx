import { useMemo } from 'react'
import { getRouteApi } from '@tanstack/react-router'
import { apiPaths, fmtMonth, icsUrl, todayIso, useApi, type Download, type Termin } from '../api'
import { Downloads } from '../components/Downloads'
import * as Ic from '../components/Icons'
import { Load } from '../components/Load'
import { Page } from '../components/UI'
import { DateRow } from '../components/DateRow'

/* ---------------- Termine ---------------- */

const route = getRouteApi('/termine')

export function Termine() {
  const heute = todayIso()
  const { jahr } = route.useSearch()
  const navigate = route.useNavigate()
  const state = useApi<Termin[]>(apiPaths.termine(jahr))
  const { data: downloads } = useApi<Download[]>(apiPaths.downloads('termine'))

  const years = useMemo(() => {
    const y = new Date().getFullYear()
    return [y - 1, y, y + 1]
  }, [])

  return (
    <Page slug="termine" wide>
      <div className="toolbar">
        <div className="chips" role="group" aria-label="Jahr wählen">
          <button className={!jahr ? 'on' : ''} onClick={() => navigate({ search: {}, resetScroll: false })}>
            Kommende
          </button>
          {years.map((y) => (
            <button key={y} className={jahr === y ? 'on' : ''} onClick={() => navigate({ search: { jahr: y }, resetScroll: false })}>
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
