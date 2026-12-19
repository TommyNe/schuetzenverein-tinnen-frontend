import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiPost, todayIso, useApi } from '../api'
import * as Ic from '../components/Icons'
import { Page } from '../components/UI'
import { Downloads } from './Pages'

/* ---------- Bausteine ---------- */

function Field({ label, name, required, hint, type = 'text', as, children, full, ...rest }) {
  const id = `f-${name}`
  return (
    <label className={`field ${full ? 'full' : ''}`} htmlFor={id}>
      <span className="field-label">
        {label}
        {required && <span className="req" aria-hidden="true"> *</span>}
      </span>
      {as === 'textarea' ? (
        <textarea id={id} name={name} required={required} rows={5} {...rest} />
      ) : as === 'select' ? (
        <select id={id} name={name} required={required} {...rest}>
          {children}
        </select>
      ) : (
        <input id={id} name={name} type={type} required={required} {...rest} />
      )}
      {hint && <small className="field-hint">{hint}</small>}
    </label>
  )
}

function Check({ name, required, children }) {
  return (
    <label className="check">
      <input type="checkbox" name={name} required={required} />
      <span>{children}</span>
    </label>
  )
}

/** Honeypot gegen Spam – für Menschen unsichtbar. */
const Honeypot = () => (
  <div className="hp" aria-hidden="true">
    <label>
      Website <input name="website" tabIndex={-1} autoComplete="off" />
    </label>
  </div>
)

const Datenschutz = () => (
  <Check name="datenschutz_akzeptiert" required>
    Ich habe die{' '}
    <Link to="/datenschutz" target="_blank">
      Datenschutzerklärung
    </Link>{' '}
    gelesen und bin mit der Verarbeitung meiner Angaben einverstanden. *
  </Check>
)

function SignaturePad({ name, label, onChange, value }) {
  const ref = useRef(null)
  const drawing = useRef(false)
  const [empty, setEmpty] = useState(!value)

  useEffect(() => {
    const c = ref.current
    const ratio = window.devicePixelRatio || 1
    const w = c.offsetWidth
    c.width = w * ratio
    c.height = 160 * ratio
    const ctx = c.getContext('2d')
    ctx.scale(ratio, ratio)
    ctx.lineWidth = 2.2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#142a1d'
  }, [])

  const pos = (e) => {
    const r = ref.current.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  const down = (e) => {
    e.preventDefault()
    ref.current.setPointerCapture(e.pointerId)
    drawing.current = true
    const ctx = ref.current.getContext('2d')
    ctx.beginPath()
    ctx.moveTo(...pos(e))
  }
  const move = (e) => {
    if (!drawing.current) return
    const ctx = ref.current.getContext('2d')
    ctx.lineTo(...pos(e))
    ctx.stroke()
  }
  const up = () => {
    if (!drawing.current) return
    drawing.current = false
    setEmpty(false)
    onChange(ref.current.toDataURL('image/png'))
  }
  const clear = () => {
    const c = ref.current
    c.getContext('2d').clearRect(0, 0, c.width, c.height)
    setEmpty(true)
    onChange('')
  }
  return (
    <div className="field full">
      <span className="field-label">
        {label} <span className="req">*</span>
      </span>
      <div className={`sig ${empty ? 'empty' : ''}`}>
        <canvas
          ref={ref}
          aria-label={`${label} – mit Finger oder Maus unterschreiben`}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerLeave={up}
        />
        {empty && <span className="sig-hint">Hier mit Finger oder Maus unterschreiben</span>}
        <button type="button" className="sig-clear" onClick={clear}>
          Löschen
        </button>
      </div>
      <input type="hidden" name={name} value={value || ''} />
    </div>
  )
}

/** Generischer Formular-Wrapper mit Status-Handling. */
function useSubmit(endpoint, build) {
  const [status, setStatus] = useState({ state: 'idle' })
  const onSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const raw = Object.fromEntries(fd.entries())
    for (const el of form.querySelectorAll('input[type=checkbox][name]')) raw[el.name] = el.checked
    let body
    try {
      body = build(raw)
    } catch (err) {
      setStatus({ state: 'error', message: err.message })
      return
    }
    setStatus({ state: 'sending' })
    try {
      const res = await apiPost(endpoint, body)
      setStatus({ state: 'done', message: res?.meldung || 'Vielen Dank! Deine Angaben sind bei uns eingegangen.' })
      form.reset()
    } catch (err) {
      setStatus({ state: 'error', message: err.message })
    }
  }
  return [status, onSubmit, setStatus]
}

function Status({ status }) {
  if (status.state === 'done')
    return (
      <div className="form-msg ok" role="status">
        <strong>Gesendet!</strong> {status.message}
      </div>
    )
  if (status.state === 'error')
    return (
      <div className="form-msg err" role="alert">
        <strong>Bitte prüfe deine Angaben.</strong>
        <span style={{ whiteSpace: 'pre-line' }}>{status.message}</span>
      </div>
    )
  return null
}

const Submit = ({ status, children = 'Absenden' }) => (
  <button className="btn btn-green" disabled={status.state === 'sending'}>
    {status.state === 'sending' ? 'Wird gesendet …' : children} <Ic.IconArrowRight width={18} height={18} />
  </button>
)

const opt = (v) => (v && String(v).trim() ? String(v).trim() : null)

/* ---------- Kontakt ---------- */

export function Kontakt() {
  const { data: v } = useApi('/verein')
  const [status, onSubmit] = useSubmit('/formulare/kontakt', (r) => ({
    website: opt(r.website),
    name: r.name.trim(),
    email: r.email.trim(),
    nachricht: r.nachricht.trim(),
    datenschutz_akzeptiert: r.datenschutz_akzeptiert,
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

/* ---------- Mitgliedsausweis ---------- */

export function Mitgliedsausweis() {
  const [status, onSubmit] = useSubmit('/formulare/mitgliedsausweis', (r) => ({
    website: opt(r.website),
    karte: r.karte,
    name: r.name.trim(),
    iban_letzte_6: r.iban_letzte_6.replace(/\s/g, '').toUpperCase(),
    strasse: r.strasse.trim(),
    plz_ort: r.plz_ort.trim(),
    email: r.email.trim(),
    nachricht: opt(r.nachricht),
    datenschutz_akzeptiert: r.datenschutz_akzeptiert,
  }))
  const { data: v } = useApi('/verein')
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

/* ---------- Mitgliedschaft: Beitritt + Bankverbindung ---------- */

const normIban = (s) => s.replace(/\s/g, '').toUpperCase()

export function Mitgliedschaft() {
  const { data: downloads } = useApi('/downloads?kategorie=mitgliedschaft')
  const [tab, setTab] = useState('beitritt')
  return (
    <Page slug="mitgliedschaft" wide>
      {downloads?.length > 0 && <Downloads items={downloads} title="Formulare als PDF" />}
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'beitritt'} className={tab === 'beitritt' ? 'on' : ''} onClick={() => setTab('beitritt')}>
          <Ic.IconPen width={18} height={18} /> Online beitreten
        </button>
        <button role="tab" aria-selected={tab === 'bank'} className={tab === 'bank' ? 'on' : ''} onClick={() => setTab('bank')}>
          <Ic.IconFile width={18} height={18} /> Bankverbindung ändern
        </button>
      </div>
      {tab === 'beitritt' ? <Beitritt /> : <Bankverbindung />}
    </Page>
  )
}

function Beitritt() {
  const [sigM, setSigM] = useState('')
  const [sigK, setSigK] = useState('')
  const [partner, setPartner] = useState(false)
  const [abweichend, setAbweichend] = useState(false)
  const [status, onSubmit] = useSubmit('/formulare/beitritt', (r) => {
    if (!sigM) throw new Error('Bitte unterschreibe als Mitglied.')
    if (!sigK) throw new Error('Bitte unterschreibe das SEPA-Lastschriftmandat.')
    const karte = (p) =>
      r[`${p}_name`]
        ? {
            name: r[`${p}_name`].trim(),
            vorname: r[`${p}_vorname`].trim(),
            geburtsdatum: opt(r[`${p}_geburtsdatum`]),
            strasse: opt(r[`${p}_strasse`]),
            plz_ort: opt(r[`${p}_plz_ort`]),
          }
        : null
    return {
      website: opt(r.website),
      name: r.name.trim(),
      vorname: r.vorname.trim(),
      strasse: r.strasse.trim(),
      plz_ort: r.plz_ort.trim(),
      geburtsdatum: r.geburtsdatum,
      telefon: opt(r.telefon),
      email: opt(r.email),
      unterschrift_mitglied: sigM,
      gesetzlicher_vertreter: opt(r.gesetzlicher_vertreter),
      kontoinhaber_vorname: opt(r.kontoinhaber_vorname),
      kontoinhaber_nachname: opt(r.kontoinhaber_nachname),
      iban: normIban(r.iban),
      bic: opt(r.bic),
      kreditinstitut: r.kreditinstitut.trim(),
      sepa_mandat_zustimmung: r.sepa_mandat_zustimmung,
      datum: r.datum,
      unterschrift_kontoinhaber: sigK,
      datenschutz_akzeptiert: r.datenschutz_akzeptiert,
      mitgliedskarte_abweichend: abweichend ? karte('mk') : null,
      partnerkarte: partner ? karte('pk') : null,
    }
  })
  useEffect(() => {
    if (status.state === 'done') {
      setSigM('')
      setSigK('')
    }
  }, [status.state])

  return (
    <form className="form" onSubmit={onSubmit} key={status.state === 'done' ? 'done' : 'form'}>
      <Honeypot />
      <fieldset>
        <legend>1. Persönliche Angaben</legend>
        <div className="form-grid">
          <Field label="Vorname" name="vorname" required autoComplete="given-name" />
          <Field label="Name" name="name" required autoComplete="family-name" />
          <Field label="Straße und Hausnummer" name="strasse" required autoComplete="street-address" />
          <Field label="PLZ und Ort" name="plz_ort" required />
          <Field label="Geburtsdatum" name="geburtsdatum" type="date" required max={todayIso()} />
          <Field label="Telefon" name="telefon" type="tel" autoComplete="tel" />
          <Field label="E-Mail" name="email" type="email" autoComplete="email" full />
          <Field label="Gesetzlicher Vertreter" name="gesetzlicher_vertreter" hint="Nur bei Minderjährigen: Name des Erziehungsberechtigten" full />
        </div>
        <SignaturePad name="unterschrift_mitglied" label="Unterschrift Mitglied" value={sigM} onChange={setSigM} />
      </fieldset>

      <fieldset>
        <legend>2. Mitglieds- und Partnerkarte</legend>
        <label className="check">
          <input type="checkbox" checked={abweichend} onChange={(e) => setAbweichend(e.target.checked)} />
          <span>Die Mitgliedskarte soll auf eine andere Person ausgestellt werden</span>
        </label>
        {abweichend && <KarteFields prefix="mk" />}
        <label className="check">
          <input type="checkbox" checked={partner} onChange={(e) => setPartner(e.target.checked)} />
          <span>Ich möchte zusätzlich eine Partnerkarte</span>
        </label>
        {partner && <KarteFields prefix="pk" />}
      </fieldset>

      <fieldset>
        <legend>3. SEPA-Lastschriftmandat</legend>
        <div className="form-grid">
          <Field label="Kontoinhaber Vorname" name="kontoinhaber_vorname" hint="nur falls abweichend" />
          <Field label="Kontoinhaber Nachname" name="kontoinhaber_nachname" hint="nur falls abweichend" />
          <Field label="IBAN" name="iban" required autoComplete="off" pattern="[A-Za-z]{2}[0-9 ]{2}[A-Za-z0-9 ]{10,36}" placeholder="DE00 0000 0000 0000 0000 00" full />
          <Field label="BIC" name="bic" autoComplete="off" />
          <Field label="Kreditinstitut" name="kreditinstitut" required />
          <Field label="Datum" name="datum" type="date" required defaultValue={todayIso()} />
        </div>
        <Check name="sepa_mandat_zustimmung" required>
          Ich ermächtige den Schützenverein St. Bernadus Tinnen e.V., Zahlungen von meinem Konto mittels Lastschrift einzuziehen. Zugleich weise ich mein
          Kreditinstitut an, die vom Schützenverein auf mein Konto gezogenen Lastschriften einzulösen. *
        </Check>
        <SignaturePad name="unterschrift_kontoinhaber" label="Unterschrift Kontoinhaber" value={sigK} onChange={setSigK} />
      </fieldset>

      <Datenschutz />
      <Status status={status} />
      <Submit status={status}>Beitritt absenden</Submit>
    </form>
  )
}

function KarteFields({ prefix }) {
  return (
    <div className="form-grid sub">
      <Field label="Vorname" name={`${prefix}_vorname`} required />
      <Field label="Name" name={`${prefix}_name`} required />
      <Field label="Geburtsdatum" name={`${prefix}_geburtsdatum`} type="date" />
      <Field label="Straße und Hausnummer" name={`${prefix}_strasse`} />
      <Field label="PLZ und Ort" name={`${prefix}_plz_ort`} full />
    </div>
  )
}

function Bankverbindung() {
  const [sig, setSig] = useState('')
  const [status, onSubmit] = useSubmit('/formulare/bankverbindung', (r) => {
    if (!sig) throw new Error('Bitte unterschreibe das SEPA-Lastschriftmandat.')
    return {
      website: opt(r.website),
      name: r.name.trim(),
      strasse: r.strasse.trim(),
      plz_ort: r.plz_ort.trim(),
      geburtsdatum: r.geburtsdatum,
      kontoinhaber: opt(r.kontoinhaber),
      iban: normIban(r.iban),
      kreditinstitut: opt(r.kreditinstitut),
      datum: r.datum,
      unterschrift_kontoinhaber: sig,
    }
  })
  useEffect(() => {
    if (status.state === 'done') setSig('')
  }, [status.state])
  return (
    <form className="form" onSubmit={onSubmit} key={status.state === 'done' ? 'done' : 'form'}>
      <Honeypot />
      <fieldset>
        <legend>Neue Bankverbindung</legend>
        <div className="form-grid">
          <Field label="Vor- und Nachname (Mitglied)" name="name" required autoComplete="name" />
          <Field label="Geburtsdatum" name="geburtsdatum" type="date" required max={todayIso()} />
          <Field label="Straße und Hausnummer" name="strasse" required autoComplete="street-address" />
          <Field label="PLZ und Ort" name="plz_ort" required />
          <Field label="Kontoinhaber" name="kontoinhaber" hint="nur falls abweichend" />
          <Field label="Kreditinstitut" name="kreditinstitut" />
          <Field label="IBAN" name="iban" required autoComplete="off" pattern="[A-Za-z]{2}[0-9 ]{2}[A-Za-z0-9 ]{10,36}" placeholder="DE00 0000 0000 0000 0000 00" />
          <Field label="Datum" name="datum" type="date" required defaultValue={todayIso()} />
        </div>
        <SignaturePad name="unterschrift_kontoinhaber" label="Unterschrift Kontoinhaber (SEPA-Mandat)" value={sig} onChange={setSig} />
      </fieldset>
      <Status status={status} />
      <Submit status={status}>Bankverbindung ändern</Submit>
    </form>
  )
}
