import { useState, type FormEvent, type ReactNode } from 'react'
import { useApiPost, type FormEndpoints } from '../../api'
import * as Ic from '../../components/Icons'

/** Lesezugriff auf die Felder eines abgeschickten Formulars. */
export class FormValues {
  private readonly data: FormData
  constructor(private readonly form: HTMLFormElement) {
    this.data = new FormData(form)
  }
  /** Getrimmter Text, leer wenn nicht vorhanden. */
  str(name: string): string {
    const v = this.data.get(name)
    return typeof v === 'string' ? v.trim() : ''
  }
  /** Getrimmter Text oder null für leere Felder. */
  opt(name: string): string | null {
    return this.str(name) || null
  }
  /** Zustand einer Checkbox. */
  bool(name: string): boolean {
    const el = this.form.elements.namedItem(name)
    return el instanceof HTMLInputElement && el.checked
  }
}

export type FormStatus =
  | { state: 'idle' }
  | { state: 'sending' }
  | { state: 'done'; message: string }
  | { state: 'error'; message: string }

/**
 * Generischer Formular-Wrapper: baut aus den Feldern den Request-Body und schickt ihn als Mutation ab.
 * `build` darf mit einer Fehlermeldung werfen (z. B. fehlende Unterschrift).
 */
export function useSubmit<P extends keyof FormEndpoints>(endpoint: P, build: (v: FormValues) => FormEndpoints[P]) {
  const mutation = useApiPost(endpoint)
  const [buildError, setBuildError] = useState<string | null>(null)

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    let body: FormEndpoints[P]
    try {
      body = build(new FormValues(form))
    } catch (err) {
      mutation.reset()
      setBuildError(err instanceof Error ? err.message : String(err))
      return
    }
    setBuildError(null)
    mutation.mutate(body, { onSuccess: () => form.reset() })
  }

  let status: FormStatus = { state: 'idle' }
  if (buildError) status = { state: 'error', message: buildError }
  else if (mutation.isPending) status = { state: 'sending' }
  else if (mutation.isSuccess)
    status = { state: 'done', message: mutation.data.meldung || 'Vielen Dank! Deine Angaben sind bei uns eingegangen.' }
  else if (mutation.isError) status = { state: 'error', message: mutation.error.message }

  return [status, onSubmit] as const
}

export function Status({ status }: { status: FormStatus }) {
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

export const Submit = ({ status, children = 'Absenden' }: { status: FormStatus; children?: ReactNode }) => (
  <button className="btn btn-green" disabled={status.state === 'sending'}>
    {status.state === 'sending' ? 'Wird gesendet …' : children} <Ic.IconArrowRight width={18} height={18} />
  </button>
)
