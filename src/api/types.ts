/**
 * Typ-Aliase für die API-Modelle.
 * Die Grundlage `schema.d.ts` wird mit `npm run gen:api` aus der OpenAPI-Doku des Backends erzeugt.
 */
import type { components } from './schema'

type S = components['schemas']

export type Verein = S['VereinRead']
export type Adresse = S['Adresse']
export type Ansprechpartner = S['Ansprechpartner']
export type Startseite = S['Startseite']
export type Menuepunkt = S['MenuepunktRead']
export type Seite = S['SeiteRead']
export type Beitrag = S['BeitragRead']
export type Termin = S['TerminRead']
export type Flyer = S['FlyerRead']
export type Download = S['DownloadRead']
export type Thron = S['ThronRead']
export type Kinderkoenig = S['KinderkoenigRead']
export type Pokalschiessen = S['PokalschiessenRead']
export type Platzierung = S['Platzierung']
export type Plaketten = S['PlakettenUebersicht']
export type PlakettenStufe = S['PlakettenStufeRead']
export type Altersgrenze = S['AltersgrenzeRead']
export type Ehrung = S['EhrungRead']
export type FunktionaerGruppe = S['FunktionaerGruppeRead']
export type Partner = S['PartnerRead']
export type Jackenangebot = S['JackenangebotRead']
export type Karteninhaber = S['Karteninhaber']
export type Eingang = S['Eingang']

/** Formular-Endpunkte und ihre Request-Bodies. */
export interface FormEndpoints {
  '/formulare/kontakt': S['KontaktFormular']
  '/formulare/mitgliedsausweis': S['MitgliedsausweisFormular']
  '/formulare/beitritt': S['BeitrittFormular']
  '/formulare/bankverbindung': S['BankverbindungFormular']
}

/** Antwort von /suche (im OpenAPI-Schema nicht typisiert). */
export interface Suchergebnis {
  throne: Pick<Thron, 'jahr' | 'koenigspaar'>[]
  kinderkoenige: Pick<Kinderkoenig, 'jahr' | 'koenigspaar'>[]
  seiten: Pick<Seite, 'slug' | 'titel'>[]
}
