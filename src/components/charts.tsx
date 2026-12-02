import { useId } from 'react'

export interface Series {
  name: string
  color: string
  points: { x: number | null; y: number | null }[]
  width?: number
  dash?: string
}

export interface XTick {
  v: number
  label: string
}

export function LineChart(props: {
  series: Series[]
  xTicks: XTick[]
  yTicks?: { v: number; label: string }[]
  yMin?: number
  yMax?: number
  xMin?: number
  xMax?: number
  width?: number
  height?: number
  yLabel?: string
  xLabel?: string
  tooltip?: (nearX: number) => string | null
}) {
  const id = useId()
  const W = props.width ?? 760
  const H = props.height ?? 260
  const m = { l: 52, r: 16, t: 14, b: 30 }
  const xs = props.series.flatMap((s) => s.points.map((p) => p.x)).filter((v): v is number => v != null)
  const ys = props.series.flatMap((s) => s.points.map((p) => p.y)).filter((v): v is number => v != null)
  const xMin = props.xMin ?? Math.min(...xs)
  const xMax = props.xMax ?? Math.max(...xs)
  const yMin = props.yMin ?? Math.min(...ys)
  const yMax = props.yMax ?? Math.max(...ys)
  const sx = (v: number) => m.l + ((v - xMin) / (xMax - xMin || 1)) * (W - m.l - m.r)
  const sy = (v: number) => H - m.b - ((v - yMin) / (yMax - yMin || 1)) * (H - m.t - m.b)

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[560px]" role="img" aria-labelledby={id}>
        <title id={id}>{props.yLabel ?? 'график'}</title>
        {props.yTicks?.map((t) => (
          <g key={`y${t.v}`}>
            <line x1={m.l} x2={W - m.r} y1={sy(t.v)} y2={sy(t.v)} stroke="#1e2a3d" />
            <text x={m.l - 6} y={sy(t.v) + 3.5} textAnchor="end" fontSize="10" fill="#7d8ea6">
              {t.label}
            </text>
          </g>
        ))}
        {props.xTicks.map((t) => (
          <g key={`x${t.v}`}>
            <line x1={sx(t.v)} x2={sx(t.v)} y1={m.t} y2={H - m.b} stroke="#131c2a" />
            <text x={sx(t.v)} y={H - m.b + 14} textAnchor="middle" fontSize="10" fill="#7d8ea6">
              {t.label}
            </text>
          </g>
        ))}
        {props.series.map((s) => {
          const d = s.points
            .filter((p) => p.x != null && p.y != null)
            .map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p.x!).toFixed(1)},${sy(p.y!).toFixed(1)}`)
            .join(' ')
          return (
            <path
              key={s.name}
              d={d}
              fill="none"
              stroke={s.color}
              strokeWidth={s.width ?? 1.8}
              strokeDasharray={s.dash}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )
        })}
        {props.yLabel && (
          <text x={12} y={m.t + 4} fontSize="10" fill="#7d8ea6">
            {props.yLabel}
          </text>
        )}
        {props.xLabel && (
          <text x={W - m.r} y={H - 4} fontSize="10" fill="#7d8ea6" textAnchor="end">
            {props.xLabel}
          </text>
        )}
      </svg>
    </div>
  )
}

export function Legend(props: { items: { name: string; color: string }[] }) {
  return (
    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-400">
      {props.items.map((i) => (
        <span key={i.name} className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-4" style={{ background: i.color }} />
          {i.name}
        </span>
      ))}
    </div>
  )
}
