/**
 * API-Pfade mit Parametern. Route-Loader (Vorladen) und Seiten nutzen dieselben
 * Funktionen, damit beide denselben Query-Key treffen.
 */
export const apiPaths = {
  seite: (slug: string) => `/seiten/${slug}`,
  termine: (jahr?: number) => (jahr ? `/termine?jahr=${jahr}` : '/termine'),
  beitrag: (id: number) => `/aktuelles/${id}`,
  throne: ({ von, bis }: { von?: number; bis?: number }) => {
    const q = new URLSearchParams()
    if (von) q.set('von', String(von))
    if (bis) q.set('bis', String(bis))
    const s = q.toString()
    return `/throne${s ? `?${s}` : ''}`
  },
  thron: (jahr: number) => `/throne/${jahr}`,
  kinderkoenig: (jahr: number) => `/kinderkoenige/${jahr}`,
  downloads: (kategorie: string) => `/downloads?kategorie=${kategorie}`,
  suche: (q: string) => `/suche?q=${encodeURIComponent(q)}`,
}
