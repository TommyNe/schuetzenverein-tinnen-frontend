import { useEffect, useMemo, type CSSProperties, type DependencyList } from 'react'

/* Parallax: setzt --p je [data-parallax]-Sektion und --mx/--my für die Maus. */
export function useParallax(deps: DependencyList = []) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.documentElement
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'))
    const target = { x: 0, y: 0 }
    const cur = { x: 0, y: 0 }
    let dirty = true
    let raf = 0
    const onScroll = () => (dirty = true)
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      target.x = (e.clientX / window.innerWidth) * 2 - 1
      target.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    const tick = () => {
      if (dirty) {
        const h = window.innerHeight
        for (const el of sections) {
          const r = el.getBoundingClientRect()
          if (r.bottom < -h || r.top > h * 2) continue
          el.style.setProperty('--p', (r.top + r.height / 2 - h / 2).toFixed(1))
        }
        dirty = false
      }
      const dx = target.x - cur.x
      const dy = target.y - cur.y
      if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
        cur.x += dx * 0.06
        cur.y += dy * 0.06
        root.style.setProperty('--mx', cur.x.toFixed(4))
        root.style.setProperty('--my', cur.y.toFixed(4))
      }
      raf = requestAnimationFrame(tick)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('pointermove', onMove)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('pointermove', onMove)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/* ---------- Tannen-Silhouette ---------- */
const W = 1600
const H = 420

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function tree(x: number, ground: number, h: number) {
  const w = h * 0.42
  const tiers = [0, 0.3, 0.55, 0.8]
  const left: string[] = []
  const right: string[] = []
  tiers.forEach((s, i) => {
    if (i === 0) return
    const y = ground - h + h * s
    const outer = (w / 2) * (0.45 + s * 0.6)
    const inner = outer * 0.55
    left.push(`L${x - outer},${y}`, `L${x - inner},${y}`)
    right.unshift(`L${x + inner},${y}`, `L${x + outer},${y}`)
  })
  const base = ground + 4
  return `M${x},${ground - h} ${left.join(' ')} L${x - w / 2},${base} L${x + w / 2},${base} ${right.join(' ')} Z`
}

interface RidgeProps {
  seed?: number
  ground?: number
  minH?: number
  maxH?: number
  density?: number
  color: string
  className?: string
  style?: CSSProperties
}

export function Ridge({ seed = 1, ground = 300, minH = 90, maxH = 200, density = 28, color, className, style }: RidgeProps) {
  const d = useMemo(() => {
    const r = rng(seed)
    const parts: string[] = []
    const step = W / density
    const hill = (x: number) =>
      ground + Math.sin((x / W) * Math.PI * 2 + seed) * 18 + Math.sin((x / W) * Math.PI * 5 + seed * 2) * 8
    for (let x = -step; x < W + step; x += step * (0.55 + r() * 0.6)) {
      parts.push(tree(x, hill(x), minH + r() * (maxH - minH)))
    }
    let g = `M0,${H}`
    for (let x = 0; x <= W; x += 40) g += ` L${x},${hill(x)}`
    g += ` L${W},${H} Z`
    parts.push(g)
    return parts.join(' ')
  }, [seed, ground, minH, maxH, density])
  return (
    <svg className={className} style={style} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d={d} fill={color} />
    </svg>
  )
}

/* ---------- Eichenblatt ---------- */
const LEAF =
  'M50 195 L50 170 C40 168 30 160 34 150 C22 152 14 142 22 132 C10 130 6 116 18 110 C6 104 6 90 20 86 C10 76 14 62 28 64 C22 50 30 38 42 44 C40 28 46 14 50 6 C54 14 60 28 58 44 C70 38 78 50 72 64 C86 62 90 76 80 86 C94 90 94 104 82 110 C94 116 90 130 78 132 C86 142 78 152 66 150 C70 160 60 168 50 170 Z'

interface LeafProps {
  className?: string
  style?: CSSProperties
  color?: string
  vein?: string
}

export function Leaf({ className, style, color = 'currentColor', vein = 'rgba(255,255,255,0.18)' }: LeafProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 200" aria-hidden="true">
      <path d={LEAF} fill={color} />
      <path
        d="M50 192 L50 20 M50 150 L34 136 M50 120 L24 108 M50 92 L28 74 M50 150 L66 136 M50 120 L76 108 M50 92 L72 74"
        stroke={vein}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Divider({ className = '' }: { className?: string }) {
  return (
    <div className={`divider ${className}`} aria-hidden="true">
      <span /> <Leaf className="divider-leaf" color="var(--gold)" vein="transparent" /> <span />
    </div>
  )
}

export function Swoosh({ fill = 'var(--green-800)' }: { fill?: string }) {
  return (
    <svg className="swoosh" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,120 L0,70 C360,10 900,10 1440,60 L1440,120 Z" fill={fill} />
      <path d="M0,70 C360,10 900,10 1440,60" fill="none" stroke="var(--gold)" strokeWidth="3" />
    </svg>
  )
}

/* Hügel-Landschaft für Hero-Bereiche */
export function Landscape({ compact = false }: { compact?: boolean }) {
  return (
    <>
      <div className="layer sky" style={{ '--speed': 0.6, '--depth': 0 }} />
      <div className="layer sun" style={{ '--speed': 0.5, '--depth': 0.3 }} />
      <Ridge className="layer ridge ridge-far" seed={7} ground={230} minH={60} maxH={130} density={34} color="#c9cdb6" style={{ '--speed': 0.42, '--depth': 0.5 }} />
      <div className="layer mist" style={{ '--speed': 0.35, '--depth': 0.6 }} />
      <Ridge className="layer ridge ridge-mid" seed={3} ground={280} minH={90} maxH={170} density={26} color="#5d7a5f" style={{ '--speed': 0.25, '--depth': 1 }} />
      <Ridge className="layer ridge ridge-near" seed={11} ground={340} minH={130} maxH={250} density={18} color="#173524" style={{ '--speed': 0.1, '--depth': 1.6 }} />
      {!compact && (
        <>
          <Leaf className="layer leaf leaf-1" color="#24492f" style={{ '--speed': -0.35, '--depth': 2.6 }} />
          <Leaf className="layer leaf leaf-2" color="#2f5a3a" style={{ '--speed': -0.5, '--depth': 3.2 }} />
          <Leaf className="layer leaf leaf-3" color="#1b3a26" style={{ '--speed': -0.25, '--depth': 2.2 }} />
        </>
      )}
      {compact && <Leaf className="layer leaf leaf-2 leaf-sm" color="#2f5a3a" style={{ '--speed': -0.3, '--depth': 2.4 }} />}
    </>
  )
}
