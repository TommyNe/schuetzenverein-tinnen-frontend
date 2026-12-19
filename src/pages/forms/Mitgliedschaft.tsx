import { useEffect, useState } from 'react'
import { todayIso, useApi, type Download, type Karteninhaber } from '../../api'
import { Downloads } from '../../components/Downloads'
import * as Ic from '../../components/Icons'
import { Page } from '../../components/UI'
import { Check, Datenschutz, Field, Honeypot } from './Fields'
import { SignaturePad } from './SignaturePad'
import { Status, Submit, useSubmit } from './submission'

const normIban = (s: string) => s.replace(/\s/g, '').toUpperCase()

export function Mitgliedschaft() {
  const { data: downloads } = useApi<Download[]>('/downloads?kategorie=mitgliedschaft')
  const [tab, setTab] = useState<'beitritt' | 'bank'>('beitritt')
  return (
    <Page slug="mitgliedschaft" wide>
      {downloads && downloads.length > 0 && <Downloads items={downloads} title="Formulare als PDF" />}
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
    const karte = (p: 'mk' | 'pk'): Karteninhaber | null =>
      r.str(`${p}_name`)
        ? {
            name: r.str(`${p}_name`),
            vorname: r.str(`${p}_vorname`),
            geburtsdatum: r.opt(`${p}_geburtsdatum`),
            strasse: r.opt(`${p}_strasse`),
            plz_ort: r.opt(`${p}_plz_ort`),
          }
        : null
    return {
      website: r.opt('website'),
      name: r.str('name'),
      vorname: r.str('vorname'),
      strasse: r.str('strasse'),
      plz_ort: r.str('plz_ort'),
      geburtsdatum: r.str('geburtsdatum'),
      telefon: r.opt('telefon'),
      email: r.opt('email'),
      unterschrift_mitglied: sigM,
      gesetzlicher_vertreter: r.opt('gesetzlicher_vertreter'),
      kontoinhaber_vorname: r.opt('kontoinhaber_vorname'),
      kontoinhaber_nachname: r.opt('kontoinhaber_nachname'),
      iban: normIban(r.str('iban')),
      bic: r.opt('bic'),
      kreditinstitut: r.str('kreditinstitut'),
      sepa_mandat_zustimmung: r.bool('sepa_mandat_zustimmung'),
      datum: r.str('datum'),
      unterschrift_kontoinhaber: sigK,
      datenschutz_akzeptiert: r.bool('datenschutz_akzeptiert'),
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

function KarteFields({ prefix }: { prefix: 'mk' | 'pk' }) {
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
      website: r.opt('website'),
      name: r.str('name'),
      strasse: r.str('strasse'),
      plz_ort: r.str('plz_ort'),
      geburtsdatum: r.str('geburtsdatum'),
      kontoinhaber: r.opt('kontoinhaber'),
      iban: normIban(r.str('iban')),
      kreditinstitut: r.opt('kreditinstitut'),
      datum: r.str('datum'),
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
