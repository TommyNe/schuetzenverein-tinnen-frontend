import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { queryClient } from './api'
import Layout from './components/Layout'
import Home from './pages/Home'
import { Kontakt, Mitgliedsausweis, Mitgliedschaft } from './pages/Forms'
import {
  Beitrag,
  Ehrungen,
  Flyer,
  Funktionaere,
  Jackenboerse,
  KinderkoenigDetail,
  Kinderkoenige,
  Links,
  NotFound,
  Plaketten,
  Pokalschiessen,
  SeitePage,
  Suche,
  Termine,
  ThronDetail,
  Throne,
  WhatsApp,
} from './pages/Pages'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="termine" element={<Termine />} />
            <Route path="aktuelles/:id" element={<Beitrag />} />
            <Route path="flyer" element={<Flyer />} />
            <Route path="throne" element={<Throne />} />
            <Route path="throne/:jahr" element={<ThronDetail />} />
            <Route path="kinderkoenige" element={<Kinderkoenige />} />
            <Route path="kinderkoenige/:jahr" element={<KinderkoenigDetail />} />
            <Route path="ehrungen" element={<Ehrungen />} />
            <Route path="funktionaere" element={<Funktionaere />} />
            <Route path="whatsapp-newsletter" element={<WhatsApp />} />
            <Route path="pokalschiessen" element={<Pokalschiessen />} />
            <Route path="plakettenschiessen" element={<Plaketten />} />
            <Route path="mitgliedschaft" element={<Mitgliedschaft />} />
            <Route path="mitgliedsausweis" element={<Mitgliedsausweis />} />
            <Route path="jackenboerse" element={<Jackenboerse />} />
            <Route path="kontakt" element={<Kontakt />} />
            <Route path="links" element={<Links />} />
            <Route path="suche" element={<Suche />} />
            <Route path="404" element={<NotFound />} />
            <Route path=":slug" element={<SeitePage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <ReactQueryDevtools buttonPosition="bottom-left" />
    </QueryClientProvider>
  </React.StrictMode>,
)
