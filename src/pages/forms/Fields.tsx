import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { Link } from '@tanstack/react-router'

interface FieldBase {
  label: ReactNode
  name: string
  required?: boolean
  hint?: ReactNode
  full?: boolean
}

type FieldProps = FieldBase &
  (
    | ({ as?: 'input' } & Omit<InputHTMLAttributes<HTMLInputElement>, 'name'>)
    | ({ as: 'textarea' } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'name'>)
    | ({ as: 'select' } & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'name'>)
  )

export function Field(props: FieldProps) {
  const { label, name, required, hint, full } = props
  const id = `f-${name}`
  let control: ReactNode
  if (props.as === 'textarea') {
    const { as: _as, label: _l, hint: _h, full: _f, ...rest } = props
    control = <textarea id={id} rows={5} {...rest} />
  } else if (props.as === 'select') {
    const { as: _as, label: _l, hint: _h, full: _f, ...rest } = props
    control = <select id={id} {...rest} />
  } else {
    const { as: _as, label: _l, hint: _h, full: _f, type = 'text', ...rest } = props
    control = <input id={id} type={type} {...rest} />
  }
  return (
    <label className={`field ${full ? 'full' : ''}`} htmlFor={id}>
      <span className="field-label">
        {label}
        {required && <span className="req" aria-hidden="true"> *</span>}
      </span>
      {control}
      {hint && <small className="field-hint">{hint}</small>}
    </label>
  )
}

export function Check({ name, required, children }: { name: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="check">
      <input type="checkbox" name={name} required={required} />
      <span>{children}</span>
    </label>
  )
}

/** Honeypot gegen Spam – für Menschen unsichtbar. */
export const Honeypot = () => (
  <div className="hp" aria-hidden="true">
    <label>
      Website <input name="website" tabIndex={-1} autoComplete="off" />
    </label>
  </div>
)

export const Datenschutz = () => (
  <Check name="datenschutz_akzeptiert" required>
    Ich habe die{' '}
    <Link to="/$slug" params={{ slug: 'datenschutz' }} target="_blank">
      Datenschutzerklärung
    </Link>{' '}
    gelesen und bin mit der Verarbeitung meiner Angaben einverstanden. *
  </Check>
)
