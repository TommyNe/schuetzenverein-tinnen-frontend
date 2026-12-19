import { useApi, type Verein } from '../../api'
import { Page } from '../../components/UI'
import { Datenschutz, Field, Honeypot } from './Fields'
import { Status, Submit, useSubmit } from './submission'

export function Mitgliedsausweis() {
  const [status, onSubmit] = useSubmit('/formulare/mitgliedsausweis', (r) => ({
    website: r.opt('website'),
    karte: r.str('karte') === 'damenkarte' ? 'damenkarte' : 'mitgliedsausweis',
    name: r.str('name'),
    iban_letzte_6: r.str('iban_letzte_6').replace(/\s/g, '').toUpperCase(),
    strasse: r.str('strasse'),
    plz_ort: r.str('plz_ort'),
    email: r.str('email'),
    nachricht: r.opt('nachricht'),
    datenschutz_akzeptiert: r.bool('datenschutz_akzeptiert'),
  }))
  const { data: v } = useApi<Verein>('/verein')
  return (
    <Page slug="mitgliedsausweis">
      <form className="form" onSubmit={onSubmit}>
        <h2 className="h-section">Ersatz beantragen</h2>
        <Honeypot />
        <div className="form-grid">
          <Field label="Was ist verloren gegangen?" name="karte" as="select" required full defaultValue="mitgliedsausweis">
            <option value="mitgliedsausweis">Mitgliedsausweis</option>
            <option value="damenkarte">Damenkarte</option>
          </Field>
          <Field label="Vor- und Nachname" name="name" required minLength={2} maxLength={150} autoComplete="name" />
          <Field label="E-Mail" name="email" type="email" required autoComplete="email" />
          <Field label="Straße und Hausnummer" name="strasse" required autoComplete="street-address" />
          <Field label="PLZ und Ort" name="plz_ort" required />
          <Field
            label="Letzte 6 Zeichen deiner IBAN"
            name="iban_letzte_6"
            required
            minLength={6}
            maxLength={7}
            pattern="[A-Za-z0-9 ]{6,7}"
            hint="Zur Legitimation – damit wir dich eindeutig zuordnen können."
            autoComplete="off"
          />
          <Field label="Nachricht" name="nachricht" as="textarea" full />
        </div>
        {v?.ersatzausweis_gebuehr_eur != null && (
          <p className="note">
            Für die Ausstellung einer Ersatzkarte wird eine Gebühr von{' '}
            <strong>{v.ersatzausweis_gebuehr_eur.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</strong> erhoben.
          </p>
        )}
        <Datenschutz />
        <Status status={status} />
        <Submit status={status}>Ersatz beantragen</Submit>
      </form>
    </Page>
  )
}
