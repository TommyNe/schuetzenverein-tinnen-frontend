import { useEffect, useRef, useState, type PointerEvent } from 'react'

interface SignaturePadProps {
  name: string
  label: string
  value: string
  onChange: (dataUrl: string) => void
}

export function SignaturePad({ name, label, onChange, value }: SignaturePadProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const [empty, setEmpty] = useState(!value)

  useEffect(() => {
    const c = ref.current
    if (!c) return
    const ratio = window.devicePixelRatio || 1
    const w = c.offsetWidth
    c.width = w * ratio
    c.height = 160 * ratio
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.scale(ratio, ratio)
    ctx.lineWidth = 2.2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#142a1d'
  }, [])

  const ctx = () => ref.current?.getContext('2d') ?? null
  const pos = (e: PointerEvent<HTMLCanvasElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    drawing.current = true
    const c = ctx()
    c?.beginPath()
    c?.moveTo(...pos(e))
  }
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return
    const c = ctx()
    c?.lineTo(...pos(e))
    c?.stroke()
  }
  const up = () => {
    if (!drawing.current || !ref.current) return
    drawing.current = false
    setEmpty(false)
    onChange(ref.current.toDataURL('image/png'))
  }
  const clear = () => {
    const c = ref.current
    if (!c) return
    c.getContext('2d')?.clearRect(0, 0, c.width, c.height)
    setEmpty(true)
    onChange('')
  }
  return (
    <div className="field full">
      <span className="field-label">
        {label} <span className="req">*</span>
      </span>
      <div className={`sig ${empty ? 'empty' : ''}`}>
        <canvas
          ref={ref}
          aria-label={`${label} – mit Finger oder Maus unterschreiben`}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerLeave={up}
        />
        {empty && <span className="sig-hint">Hier mit Finger oder Maus unterschreiben</span>}
        <button type="button" className="sig-clear" onClick={clear}>
          Löschen
        </button>
      </div>
      <input type="hidden" name={name} value={value || ''} />
    </div>
  )
}
