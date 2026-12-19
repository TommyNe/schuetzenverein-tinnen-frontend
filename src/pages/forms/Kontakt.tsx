import { useApi, type Verein } from '../../api'
import * as Ic from '../../components/Icons'
import { Page } from '../../components/UI'
import { Datenschutz, Field, Honeypot } from './Fields'
import { Status, Submit, useSubmit } from './submission'

export function Kontakt() {
  const { data: v } = useApi<Verein>('/verein')
  const [status, onSubmit] = useSubmit('/formulare/kontakt', (r) => ({
    website: r.opt('website'),
    name: r.str('name'),
    email: r.str('email'),
    nachricht: r.str('nachricht'),
    datenschutz_akzeptiert: r.bool('datenschutz_akzeptiert'),
  }))
  const vs = v?.vorsitzender
  const halle = v?.schuetzenhalle
  return (
    <Page slug="kontakt" subtitle="Wir freuen uns auf deine Nachricht" wide>
      <div className="contact-grid">
        <aside className="contact-cards">
          {vs && (
            <div className="contact-card">
              <p className="eyebrow">{vs.funktion}</p>
              <h2>{vs.name}</h2>
              <p>
                {vs.strasse}
                <br />
                {vs.plz} {vs.ort}
              </p>
              {vs.telefon && (
                <a href={`tel:${vs.telefon.replace(/\s/g, '')}`}>
                  <Ic.IconPhone width={18} height={18} /> {vs.telefon}
                </a>
              )}
              {vs.email && (
                <a href={`mailto:${vs.email}`}>
                  <Ic.IconMail width={18} height={18} /> {vs.email}
                </a>
              )}
            </div>
          )}
          {halle && (
            <div className="contact-card">
              <p className="eyebrow">Schützenhalle</p>
              <p>
                {halle.strasse}
                <br />
                {halle.plz} {halle.ort}
              </p>
              <a href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(`${halle.strasse}, ${halle.plz} ${halle.ort}`)}`} target="_blank" rel="noopener noreferrer">
                <Ic.IconPin width={18} height={18} /> Auf der Karte zeigen
              </a>
            </div>
          )}
          {v?.email && (
            <div className="contact-card">
              <p className="eyebrow">E-Mail</p>
              <a href={`mailto:${v.email}`}>
                <Ic.IconMail width={18} height={18} /> {v.email}
              </a>
            </div>
          )}
        </aside>
        <form className="form" onSubmit={onSubmit}>
          <h2 className="h-section">Nachricht schreiben</h2>
          <Honeypot />
          <div className="form-grid">
            <Field label="Name" name="name" required minLength={2} maxLength={150} autoComplete="name" />
            <Field label="E-Mail" name="email" type="email" required autoComplete="email" />
            <Field label="Nachricht" name="nachricht" as="textarea" required minLength={5} maxLength={5000} full />
          </div>
          <Datenschutz />
          <Status status={status} />
          <Submit status={status}>Nachricht senden</Submit>
        </form>
      </div>
    </Page>
  )
}
