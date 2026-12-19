import { fmtDate, media, useApi, type Ehrung, type FunktionaerGruppe, type Verein } from '../api'
import * as Ic from '../components/Icons'
import { Load } from '../components/Load'
import { Gallery, Page } from '../components/UI'

/* ---------------- Ehrungen ---------------- */

export function Ehrungen() {
  const state = useApi<Ehrung[]>('/ehrungen')
  return (
    <Page slug="ehrungen" wide>
      <Load state={state}>
        {(list) => (
          <div className="timeline">
            {list.map((e) => (
              <article key={e.id} className="tl-item">
                <div className="tl-date">
                  <strong>{e.datum.slice(0, 4)}</strong>
                  <span>{fmtDate(e.datum)}</span>
                </div>
                <div className="tl-card">
                  {e.anlass && <p className="eyebrow dark">{e.anlass}</p>}
                  <h2>{e.titel}</h2>
                  <Gallery images={e.bilder} alt={e.titel} />
                  {(e.quelle || e.link) && (
                    <p className="source">
                      {e.quelle && <>Quelle: {e.quelle}</>}
                      {e.link && (
                        <a href={e.link} target="_blank" rel="noopener noreferrer">
                          Zum Artikel <Ic.IconExternal width={15} height={15} />
                        </a>
                      )}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </Load>
    </Page>
  )
}
/* ---------------- Funktionäre ---------------- */

export function Funktionaere() {
  const state = useApi<FunktionaerGruppe[]>('/funktionaere')
  return (
    <Page slug="funktionaere" wide>
      <Load state={state}>
        {(list) =>
          list
            .slice()
            .sort((a, b) => a.sortierung - b.sortierung)
            .map((g) => (
              <section key={g.id} className="group-card">
                {g.bild && <Gallery images={[g.bild]} alt={g.gruppe} className="single" />}
                <div className="group-text">
                  <h2>{g.gruppe}</h2>
                  {g.bildunterschrift && <p className="caption">{g.bildunterschrift}</p>}
                  <ol className="members">
                    {g.mitglieder.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ol>
                </div>
              </section>
            ))
        }
      </Load>
    </Page>
  )
}
/* ---------------- WhatsApp ---------------- */

export function WhatsApp() {
  const { data: v } = useApi<Verein>('/verein')
  const nl = v?.whatsapp_newsletter
  return (
    <Page slug="whatsapp-newsletter">
      {nl && (
        <div className="wa-card">
          {nl.qr_code && <img className="wa-qr" src={media(nl.qr_code)} alt="QR-Code zur Anmeldung beim WhatsApp-Newsletter" />}
          <div>
            <p className="eyebrow">So geht's</p>
            <p className="wa-step">
              Nummer speichern: <strong>{nl.telefon}</strong>
              <br />
              als Kontakt „{nl.kontaktname}“
            </p>
            <p className="wa-step">
              Anmelden mit: <strong>„{nl.anmeldewort}“</strong> · Abmelden mit: <strong>„{nl.abmeldewort}“</strong>
            </p>
            <a className="btn btn-gold" href={`https://wa.me/49${nl.telefon.replace(/\D/g, '').replace(/^0/, '')}?text=${encodeURIComponent(nl.anmeldewort)}`} target="_blank" rel="noopener noreferrer">
              <Ic.IconWhatsApp width={20} height={20} /> Jetzt per WhatsApp anmelden
            </a>
          </div>
        </div>
      )}
      {nl?.bild && (
        <figure className="page-figure">
          <img src={media(nl.bild)} alt="WhatsApp-Newsletter des Schützenvereins Tinnen" loading="lazy" />
        </figure>
      )}
    </Page>
  )
}
