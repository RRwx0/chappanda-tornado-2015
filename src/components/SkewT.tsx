/**
 * Диаграмма Skew-T log-P: рисуется из переданных профилей.
 * Никаких значений не придумывается — все линии строятся по данным.
 */

const RD = 287.05
const CP = 1004.0
const KAPPA = RD / CP
const G = 9.80665
const LV = 2.501e6

const C = {
  bg: '#0b111b',
  grid: '#1b2536',
  gridSoft: '#141c29',
  isobar: '#243248',
  dry: '#6b4f2a',
  moist: '#2f5d55',
  mix: '#3c3657',
  temp: '#ff6b6b',
  dew: '#4cc4ff',
  parcelMl: '#ffb547',
  parcelMu: '#c084fc',
  text: '#8fa3bd',
}

const T_MIN = -100
const T_MAX = 45
const P_BOT = 1050
const P_TOP = 100

export interface SkewSeries {
  name: string
  color: string
  data: { p: number; t: number | null }[]
  dash?: string
  width?: number
}

export interface WindRow {
  p: number
  dir: number | null
  spd: number | null
}

interface Props {
  temp: { p: number; t: number | null }[]
  dew: { p: number; t: number | null }[]
  parcels?: SkewSeries[]
  wind?: WindRow[]
  markers?: { p: number; label: string; color: string }[]
  width?: number
  height?: number
  title?: string
}

const yOf = (p: number, H: number, t: number, b: number) =>
  t + ((Math.log10(P_BOT) - Math.log10(p)) / (Math.log10(P_BOT) - Math.log10(P_TOP))) * (H - t - b)

export function SkewT({
  temp,
  dew,
  parcels = [],
  wind = [],
  markers = [],
  width,
  height = 700,
  title,
}: Props) {
  const W = width ?? 900
  const m = { l: 34, r: 80, t: 18, b: 34 }
  const plotW = W - m.l - m.r
  const plotH = height - m.t - m.b
  // Классический Skew-T: 1 °C = 1 px по горизонтали, наклон изотерм 1:1.5 (≈34° от вертикали).
  const T_LO = -52
  const degPerPx = 1
  const skewFactor = 1.5
  const xOf = (p: number, tc: number) => {
    const y = yOf(p, height, m.t, m.b)
    return m.l + (tc - T_LO) / degPerPx + (m.t + plotH - y) / skewFactor
  }

  const path = (pts: { p: number; t: number | null }[]) =>
    pts
      .filter((d) => d.t != null && d.p <= P_BOT && d.p >= P_TOP)
      .map((d, i) => `${i === 0 ? 'M' : 'L'}${xOf(d.p, d.t!).toFixed(1)},${yOf(d.p, height, m.t, m.b).toFixed(1)}`)
      .join(' ')

  const isobars = [1000, 925, 850, 700, 600, 500, 400, 300, 250, 200, 150, 100]
  const isotherms = Array.from({ length: 23 }, (_, i) => -80 + i * 5)

  // сухие адиабаты
  const dryAdiabats: string[] = []
  for (let tk = 200; tk <= 360; tk += 20) {
    const pts: string[] = []
    for (let p = P_BOT; p >= P_TOP; p -= 10) {
      const tc = tk * Math.pow(p / 1000, KAPPA) - 273.15
      if (tc < T_MIN - 10 || tc > T_MAX + 10) continue
      pts.push(`${pts.length ? 'L' : 'M'}${xOf(p, tc).toFixed(1)},${yOf(p, height, m.t, m.b).toFixed(1)}`)
    }
    if (pts.length > 2) dryAdiabats.push(pts.join(' '))
  }

  // влажные адиабаты: интегрирование псевдоадиабаты вниз от 1000 гПа
  const esat = (tk: number) => 611.2 * Math.exp((17.67 * (tk - 273.15)) / (tk - 273.15 + 243.5))
  const rOf = (tk: number, p: number) => {
    const e = esat(tk)
    return (0.622 * e) / Math.max(p * 100 - e, 1)
  }
  const moistAdiabats: string[] = []
  for (const startC of [-10, 0, 10, 20, 30, 40]) {
    let tk = startC + 273.15
    let p = 1000
    const pts: string[] = []
    while (p > P_TOP) {
      const r = rOf(tk, p)
      const lapse =
        ((G / CP) * (1 + (LV * r) / (RD * tk))) /
        (1 + (LV * LV * r) / (CP * 461.5 * tk * tk)) // К/м
      const dz = RD * tk / (G * p) * 50 // при шаге 5 гПа
      tk -= lapse * dz
      p -= 5
      const tc = tk - 273.15
      if (tc < -130) break
      pts.push(`${pts.length ? 'L' : 'M'}${xOf(p, tc).toFixed(1)},${yOf(p, height, m.t, m.b).toFixed(1)}`)
    }
    if (pts.length > 2) moistAdiabats.push(pts.join(' '))
  }

  // линии отношения смешивания
  const mixLines: string[] = []
  for (const w of [1, 2, 4, 8, 12, 16, 20]) {
    const pts: string[] = []
    for (let p = P_BOT; p >= P_TOP; p -= 10) {
      const e = (w * p) / (622 + w)
      const ln = Math.log(e / 6.112)
      const td = (243.5 * ln) / (17.67 - ln)
      if (td < T_MIN || td > T_MAX) continue
      pts.push(`${pts.length ? 'L' : 'M'}${xOf(p, td).toFixed(1)},${yOf(p, height, m.t, m.b).toFixed(1)}`)
    }
    if (pts.length > 2) mixLines.push(pts.join(' '))
  }

  const barb = (p: number, dir: number, spd: number) => {
    const y = yOf(p, height, m.t, m.b)
    if (y < m.t || y > height - m.b) return null
    const x = W - m.r + 26
    const rad = ((dir + 180) * Math.PI) / 180
    // палочка направлена «откуда» ветер
    const len = 20
    const dx = Math.sin(rad) * len
    const dy = -Math.cos(rad) * len
    const feathers = Math.round(spd / 5)
    const featherPaths: string[] = []
    for (let i = 0; i < Math.min(feathers, 8); i++) {
      const f = 0.15 + i * 0.1
      const bx = x - dx * f
      const by = y - dy * f
      const nx = -Math.cos(rad) * 7
      const ny = -Math.sin(rad) * 7
      featherPaths.push(`M${bx},${by} L${bx + nx + dx * 0.25},${by + ny + dy * 0.25}`)
    }
    return (
      <g key={`b${p}`} stroke="#94a7c0" strokeWidth="1" fill="none">
        <circle cx={x} cy={y} r="1.8" fill="#94a7c0" />
        <line x1={x} y1={y} x2={x + dx} y2={y + dy} />
        {featherPaths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    )
  }

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${height}`} className="w-full min-w-[520px]" role="img">
        <title>{title ?? 'Skew-T log-P'}</title>
        <rect x="0" y="0" width={width} height={height} fill={C.bg} rx="8" />
        <rect x={m.l} y={m.t} width={plotW} height={plotH} fill="#0d1420" />
        <defs>
          <clipPath id="skewclip">
            <rect x={m.l} y={m.t} width={plotW} height={plotH} />
          </clipPath>
        </defs>
        <g clipPath="url(#skewclip)">

        {isotherms.map((t) => {
          const x1 = xOf(P_BOT, t)
          const x2 = xOf(P_TOP, t)
          if ((x1 < m.l && x2 < m.l) || (x1 > W - m.r && x2 > W - m.r)) return null
          return (
            <line
              key={"iso" + t}
              x1={x1}
              y1={yOf(P_BOT, height, m.t, m.b)}
              x2={x2}
              y2={yOf(P_TOP, height, m.t, m.b)}
              stroke={t === 0 ? '#3a4a63' : C.gridSoft}
              strokeWidth={t === 0 ? 1.2 : 0.8}
            />
          )
        })}
        {dryAdiabats.map((d, i) => (
          <path key={`d${i}`} d={d} stroke={C.dry} strokeWidth="0.7" fill="none" opacity="0.55" />
        ))}
        {moistAdiabats.map((d, i) => (
          <path key={`m${i}`} d={d} stroke={C.moist} strokeWidth="0.9" fill="none" opacity="0.8" />
        ))}
        {mixLines.map((d, i) => (
          <path key={`w${i}`} d={d} stroke={C.mix} strokeWidth="0.7" fill="none" strokeDasharray="3 3" />
        ))}

        {isobars.map((p) => {
          const y = yOf(p, height, m.t, m.b)
          return (
            <g key={p}>
              <line x1={m.l} x2={W - m.r} y1={y} y2={y} stroke={C.isobar} />
              <text x={m.l - 6} y={y + 3.5} fontSize="9.5" textAnchor="end" fill={C.text} fontFamily="monospace">
                {p}
              </text>
            </g>
          )
        })}

        {isotherms
          .filter((t) => t % 10 === 0)
          .map((t) => {
            // подпись внизу у левой границы: находим p, при котором изотерма выходит на x = m.l
            const yTop = m.t
            const yBot = m.t + plotH
            let yHit = null
            for (let yy = yBot; yy >= yTop; yy -= 2) {
              const xx = m.l + (t - T_LO) / degPerPx + (yBot - yy) / skewFactor
              if (xx >= m.l - 2) {
                yHit = yy
                break
              }
            }
            if (yHit == null) return null
            return (
              <text key={"tx" + t} x={m.l + 3} y={yHit - 3} fontSize="9" fill={C.text} fontFamily="monospace">
                {t}
              </text>
            )
          })}

        <path d={path(temp)} stroke={C.temp} strokeWidth="2.1" fill="none" />
        <path d={path(dew)} stroke={C.dew} strokeWidth="2.1" fill="none" />
        {parcels.map((s) => (
          <path
            key={s.name}
            d={path(s.data)}
            stroke={s.color}
            strokeWidth={s.width ?? 1.5}
            strokeDasharray={s.dash ?? '5 4'}
            fill="none"
          />
        ))}

        {markers.map((mk) => {
          const y = yOf(mk.p, height, m.t, m.b)
          if (y < m.t || y > height - m.b) return null
          return (
            <g key={mk.label + mk.p}>
              <line
                x1={m.l}
                x2={W - m.r}
                y1={y}
                y2={y}
                stroke={mk.color}
                strokeWidth="0.9"
                strokeDasharray="1 3"
                opacity="0.85"
              />
              <text x={W - m.r - 4} y={y - 3} fontSize="9" fill={mk.color} textAnchor="end">
                {mk.label} {Math.round(mk.p)} гПа
              </text>
            </g>
          )
        })}

        {wind.map((w) => (w.dir != null && w.spd != null ? barb(w.p, w.dir, w.spd) : null))}

        </g>

        <line x1={W - m.r} x2={W - m.r} y1={m.t} y2={height - m.b} stroke="#22304a" />
        <text x={W - m.r + 26} y={m.t - 5} fontSize="9" fill={C.text} textAnchor="middle">
          ветер
        </text>
        <text x={12} y={height - m.b + 13} fontSize="9" fill={C.text}>
          p, гПа
        </text>

        <g fontSize="10" fontFamily="monospace">
          <text x={m.l + 8} y={height - 8} fill={C.temp}>
            — T
          </text>
          <text x={m.l + 42} y={height - 8} fill={C.dew}>
            — Td
          </text>
          {parcels.map((s, i) => (
            <text key={s.name} x={m.l + 84 + i * 78} y={height - 8} fill={s.color}>
              — {s.name}
            </text>
          ))}
          <text x={W - m.r - 4} y={height - 8} fill="#5d6f88" textAnchor="end">
            сухие/влажные адиабаты · w, г/кг
          </text>
        </g>
      </svg>
    </div>
  )
}
