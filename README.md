# schuetzenverein-tinnen-frontend

Neue Website des Schützenvereins St. Bernadus Tinnen e.V. – React + TypeScript + Vite + TanStack Query + TanStack Router, im Design der Coming-Soon-Seite
(Playfair Display / Kaushan Script / Montserrat / Lora, Grün-Creme-Gold, Parallax-Tannen und Eichenblätter).

Alle Inhalte kommen aus der Backend-API (`/api`, Doku unter `http://localhost:8000/docs`).

## Entwicklung

```bash
npm install
npm run dev        # http://localhost:5173 – /api und /media werden an localhost:8000 durchgereicht
```

Anderes Backend: `BACKEND_URL=http://… npm run dev` (siehe `.env.example`).

## Build

```bash
npm run typecheck  # nur Typprüfung (tsc, strict)
npm run build      # Typprüfung + Ergebnis in dist/
```

## API-Typen

Die Typen der API-Modelle werden aus der OpenAPI-Doku des Backends erzeugt und liegen in `src/api/schema.d.ts`.
Nach Änderungen am Backend neu generieren (das Backend muss laufen):

```bash
npm run gen:api    # nutzt BACKEND_URL, Standard http://localhost:8000
```

`src/api/types.ts` gibt den Modellen kurze Namen (`Termin`, `Thron`, `Verein` …) und ordnet den
Formular-Endpunkten ihre Request-Bodies zu.

Im Produktivbetrieb müssen `/api` und `/media` auf derselben Domain an das Backend weitergeleitet werden
(oder `VITE_API_BASE` beim Build auf die Backend-URL setzen). Da die Seite clientseitiges Routing nutzt,
muss der Webserver unbekannte Pfade auf `index.html` umleiten (z. B. nginx `try_files $uri /index.html;`).

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `src/router.tsx` | Routenbaum (TanStack Router): typisierte Pfad- und Suchparameter, Loader laden API-Daten beim Überfahren von Links in den Query-Cache vor |
| `src/api/index.ts` | Gemeinsamer Exportpunkt für API-Typen und Hilfsfunktionen |
| `src/api/client.ts` | API-Client, Fehlerbehandlung und Medien-/Kalender-URLs |
| `src/api/query.ts` | TanStack-`queryClient`, `useApi<T>` (useQuery) und typisiertes `useApiPost` (useMutation) |
| `src/api/paths.ts` | API-Pfade mit Parametern, gemeinsam genutzt von Route-Loadern und Seiten |
| `src/api/date.ts` | Datums- und Zeitformatierung |
| `src/api/schema.d.ts` | Aus OpenAPI generierte Typen (nicht von Hand ändern) |
| `src/api/types.ts` | Kurznamen der API-Modelle, Formular-Endpunkte, Suchergebnis |
| `src/components/CmsLink.tsx` | Link für Pfade aus dem CMS (Menü, Beitragslinks), die erst zur Laufzeit bekannt sind |
| `src/components/Decor.tsx` | Tannen-Silhouetten, Eichenblatt, Parallax-Hook |
| `src/components/Layout.tsx` | Kopfzeile, Menü (aus `/api/navigation`), Footer |
| `src/components/UI.tsx` | Seitengerüst (lädt `/api/seiten/{slug}`), Galerie/Lightbox, Lade-/Fehlerzustände |
| `src/components/DateRow.tsx`, `Downloads.tsx`, `Load.tsx` | Gemeinsam genutzte Terminzeile, Downloads und Abfragezustände |
| `src/pages/Home.tsx` | Startseite (`/api/startseite`): Countdown, Termine, Aktuelles, Königshaus, Partner |
| `src/pages/Termine.tsx`, `Medien.tsx`, `Koenigshaus.tsx` | Termine, Beiträge/Flyer, Throne/Kinderkönige |
| `src/pages/Verein.tsx`, `Schiessen.tsx`, `Jackenboerse.tsx` | Ehrungen/Funktionäre/WhatsApp, Pokal-/Plakettenschießen, Jackenbörse |
| `src/pages/Links.tsx`, `Seiten.tsx` | Partnerlinks, CMS-Seiten, Suche und Fehlerseite |
| `src/pages/forms/` | Kontakt, Mitgliedsausweis und Mitgliedschaft mit gemeinsamen Formularfeldern, Unterschriftenfeld und Versandlogik |
