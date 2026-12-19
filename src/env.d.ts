/// <reference types="vite/client" />
import 'react'

interface ImportMetaEnv {
  /** Basis-URL des Backends, wenn es nicht unter derselben Domain läuft. */
  readonly VITE_API_BASE?: string
}

declare module 'react' {
  // CSS-Variablen (z. B. --speed, --depth, --i) in style-Props erlauben
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined
  }
}
