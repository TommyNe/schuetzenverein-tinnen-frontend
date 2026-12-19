# schuetzenverein-tinnen-frontend

Neue Website des Schützenvereins St. Bernadus Tinnen e.V. – React + Vite, im Design der Coming-Soon-Seite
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
npm run build      # Ergebnis in dist/
```

Im Produktivbetrieb müssen `/api` und `/media` auf derselben Domain an das Backend weitergeleitet werden
(oder `VITE_API_BASE` beim Build auf die Backend-URL setzen). Da die Seite clientseitiges Routing nutzt,
muss der Webserver unbekannte Pfade auf `index.html` umleiten (z. B. nginx `try_files $uri /index.html;`).

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `src/api.js` | API-Client, `useApi`-Hook, Datumsformatierung |
| `src/components/Decor.jsx` | Tannen-Silhouetten, Eichenblatt, Parallax-Hook |
| `src/components/Layout.jsx` | Kopfzeile, Menü (aus `/api/navigation`), Footer |
| `src/components/UI.jsx` | Seitengerüst (lädt `/api/seiten/{slug}`), Galerie/Lightbox, Lade-/Fehlerzustände |
| `src/pages/Home.jsx` | Startseite (`/api/startseite`): Countdown, Termine, Aktuelles, Königshaus, Partner |
| `src/pages/Pages.jsx` | Termine, Flyer, Throne, Kinderkönige, Ehrungen, Funktionäre, Pokal-/Plakettenschießen, Jackenbörse, Links, Suche |
| `src/pages/Forms.jsx` | Kontakt, Mitgliedsausweis, Beitritt (mit Unterschriftenfeld) und Bankverbindung |
