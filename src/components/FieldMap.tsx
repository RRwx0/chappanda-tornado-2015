import type { MapField } from '../lib/types'

/**
 * Карта поля в координатах широта/долгота: заливка + изолинии + ветровые стрелки.
 * Сетка данных 21×21 (билинейная интерполяция исходных 2,5° узлов реанализа),
 * но подписи "2,5°" показывают шаг исходных данных.
 */
export function FieldMap(props: {
  lat: number[]
  lon: number[]
  field: MapField
  width?: number
  height?: number
  windField?: MapField
  accent?: { lat: number; lon: number; label: string }
  unitOverride?: string
  debug?: string
  showLevels?: boolean
}) {
  const W = props.width ?? 760
  const H = props.height ?? 420
  const lat = props.lat
  const lon = props.lon
  const f = props.field
  const grid = f.data ?? []
  const m = { l: 44, r: 16, t: 16, b: 26 }
  const latMin = Math.min(...lat)
  const latMax = Math.max(...lat)
  const lonMin = Math.min(...lon)
  const lonMax = Math.max(...lon)
  const x = (lo: number) => m.l + ((lo - lonMin) / (lonMax - lonMin || 1)) * (W - m.l - m.r)
  const y = (la: number) => H - m.b - ((la - latMin) / (latMax - latMin || 1)) * (H - m.t - m.b)

  const vals = grid.flat().filter((v): v is number => v != null)
  const vmin = vals.length ? Math.min(...vals) : 0
  const vmax = vals.length ? Math.max(...vals) : 1
  const levels = makeLevels(vmin, vmax)

  const cellW = (W - m.l - m.r) / Math.max(1, lon.length - 1)
  const cellH = (H - m.t - m.b) / Math.max(1, lat.length - 1)

  const color = (v: number) => {
    const t = (v - vmin) / (vmax - vmin || 1)
    // синий → бирюзовый → жёлтый → оранжевый
    const r = Math.round(255 * Math.min(1, Math.max(0, 1.9 * t - 0.55)))
    const g = Math.round(255 * Math.min(1, Math.max(0, 1.25 * t + 0.12)))
    const b = Math.round(255 * Math.min(1, Math.max(0, 1.15 - 1.7 * t)))
    return `rgb(${r},${g},${b})`
  }

  const segFor = (lv: number) => {
    const segs: string[] = []
    for (let i = 0; i < grid.length - 1; i++) {
      for (let j = 0; j < grid[i].length - 1; j++) {
        const a = grid[i][j]
        const b = grid[i][j + 1]
        const c = grid[i + 1][j]
        if (a == null || b == null || c == null) continue
        // ребро по долготе
        if ((a - lv) * (b - lv) < 0) {
          const fr = (lv - a) / (b - a)
          const px = x(lon[j] + (lon[j + 1] - lon[j]) * fr)
          const py = y(lat[i])
          const dx = (x(lon[j + 1]) - x(lon[j])) * 0.02
          segs.push(`M${(px - dx).toFixed(1)},${py.toFixed(1)} l${(dx * 2).toFixed(1)},0`)
        }
        // ребро по широте
        if ((a - lv) * (c - lv) < 0) {
          const fr = (lv - a) / (c - a)
          const px = x(lon[j])
          const py = y(lat[i] + (lat[i + 1] - lat[i]) * fr)
          const dy = (y(lat[i + 1]) - y(lat[i])) * 0.02
          segs.push(`M${px.toFixed(1)},${(py - dy).toFixed(1)} l0,${(dy * 2).toFixed(1)}`)
        }
      }
    }
    return segs.join(' ')
  }

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[520px]" role="img">
        <rect width={W} height={H} fill="#0b111b" rx="8" />
        <defs>
          <clipPath id="plotclip">
            <rect x={m.l} y={m.t} width={W - m.l - m.r} height={H - m.t - m.b} />
          </clipPath>
        </defs>
        <g clipPath="url(#plotclip)">
          {grid.map((row, i) =>
            row.map((v, j) =>
              v == null ? null : (
                <rect
                  key={`c${i}-${j}`}
                  x={x(lon[j]) - cellW / 2}
                  y={y(lat[i]) - cellH / 2}
                  width={cellW + 0.6}
                  height={cellH + 0.6}
                  fill={color(v)}
                  opacity="0.55"
                />
              ),
            ),
          )}
          {levels.map((lv) => (
            <path key={`l${lv}`} d={segFor(lv)} stroke="#e8f2ff" strokeWidth="0.9" fill="none" opacity="0.55" />
          ))}
          {props.windField?.u &&
            props.windField.v &&
            props.windField.u.map((row, i) =>
              row.map((uu, j) => {
                if (i % 2 || j % 2) return null
                const vv = props.windField!.v![i]?.[j]
                if (uu == null || vv == null) return null
                const spd = Math.hypot(uu, vv)
                if (spd < 0.2) return null
                const cx = x(lon[j])
                const cy = y(lat[i])
                const k = Math.min(13, 3 + spd * 0.55)
                const dx = (uu / spd) * k
                const dy = (-vv / spd) * k
                return (
                  <g key={`w${i}-${j}`}>
                    <line x1={cx - dx / 2} y1={cy - dy / 2} x2={cx + dx / 2} y2={cy + dy / 2} stroke="#0b111b" strokeWidth="2.4" />
                    <line x1={cx - dx / 2} y1={cy - dy / 2} x2={cx + dx / 2} y2={cy + dy / 2} stroke="#e8f2ff" strokeWidth="1" opacity="0.9" />
                    <circle cx={cx + dx / 2} cy={cy + dy / 2} r="1.4" fill="#e8f2ff" />
                  </g>
                )
              }),
            )}
        </g>

        {props.showLevels &&
          levels.map((lv, idx) => {
            if (idx % 2 || !segFor(lv)) return null
            const px = m.l + 18 + ((idx * 37) % Math.max(20, W - m.l - m.r - 40))
            const py = m.t + 60 + ((idx * 53) % Math.max(20, H - m.t - m.b - 80))
            return (
              <g key={"lab" + lv}>
                <rect x={px - 2} y={py - 9} width={String(Math.round(lv)).length * 6 + 6} height="12" fill="#0b111b" opacity="0.75" />
                <text x={px + 1} y={py} fontSize="9.5" fill="#cfe0f3" fontFamily="monospace">
                  {Math.round(lv)}
                </text>
              </g>
            )
          })}

        {props.accent && (
          <g>
            <circle cx={x(props.accent.lon)} cy={y(props.accent.lat)} r="4.5" fill="#ffb547" stroke="#0b111b" strokeWidth="1.5" />
          </g>
        )}
        {props.accent && (
          <g>
            <rect
              x={x(props.accent.lon) + 7}
              y={y(props.accent.lat) - 17}
              width={props.accent.label.length * 6.2 + 12}
              height="16"
              rx="3"
              fill="#0b111b"
              stroke="#2a3a52"
            />
            <text x={x(props.accent.lon) + 12} y={y(props.accent.lat) - 5} fontSize="10" fill="#ffb547">
              {props.accent.label}
            </text>
          </g>
        )}

        <text x={m.l} y={H - 9} fontSize="9.5" fill="#7d8ea6">
          {lonMin.toFixed(0)}° в.д.
        </text>
        <text x={W - m.r} y={H - 9} fontSize="9.5" fill="#7d8ea6" textAnchor="end">
          {lonMax.toFixed(0)}° в.д.
        </text>
        <text x={8} y={m.t + 8} fontSize="9.5" fill="#7d8ea6">
          {latMax.toFixed(0)}°
        </text>
        <text x={8} y={H - m.b} fontSize="9.5" fill="#7d8ea6">
          {latMin.toFixed(0)}°
        </text>

        <g>
          <rect x={W - m.r - 210} y={m.t + 6} width="204" height="40" rx="4" fill="#0b111b" opacity="0.82" />
          <text x={W - m.r - 4} y={m.t + 20} fontSize="10.5" fill="#dbe6f3" textAnchor="end">
            {f.title}
          </text>
          <text x={W - m.r - 4} y={m.t + 33} fontSize="9.5" fill="#8fa3bd" textAnchor="end" fontFamily="monospace">
            {vmin.toFixed(vmax - vmin < 5 ? 2 : 1)} … {vmax.toFixed(vmax - vmin < 5 ? 2 : 1)} {props.unitOverride ?? f.unit}
          </text>
        </g>

        <g>
          <rect x={m.l + 6} y={m.t + 6} width="150" height="34" rx="4" fill="#0b111b" opacity="0.82" />
          <text x={m.l + 12} y={m.t + 19} fontSize="9" fill="#8fa3bd">
            шаг данных 2,5° · {lat.length}×{lon.length} узлов
          </text>
          <text x={m.l + 12} y={m.t + 32} fontSize="9" fill="#6f829c">
            интерполяция для отображения
          </text>
          {props.debug && (
            <text x={m.l + 12} y={m.t + 46} fontSize="9" fill="#ffb547">
              {props.debug}
            </text>
          )}
        </g>
      </svg>
    </div>
  )
}

function makeLevels(vmin: number, vmax: number) {
  const span = vmax - vmin
  if (!isFinite(span) || span === 0) return [vmin]
  const step = niceStep(span / 8)
  const out: number[] = []
  for (let v = Math.ceil(vmin / step) * step; v < vmax; v += step) out.push(Number(v.toFixed(3)))
  return out
}

function niceStep(x: number) {
  const p = Math.pow(10, Math.floor(Math.log10(x)))
  const n = x / p
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p
}
