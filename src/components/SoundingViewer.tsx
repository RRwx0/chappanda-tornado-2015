import { useEffect, useMemo, useState } from 'react'
import { localTime, soundingsInfo, type Config } from '../lib/soundingConfig'
import { SkewT } from './SkewT'
import { Panel, Badge, SourceLink } from './ui'
import type { ReanalProfile, Sounding } from '../lib/types'

interface Prepared {
  temp: { p: number; t: number | null }[]
  dew: { p: number; t: number | null }[]
  parcels: { name: string; color: string; data: { p: number; t: number | null }[]; dash?: string }[]
  wind: { p: number; dir: number | null; spd: number | null }[]
  markers: { p: number; label: string; color: string }[]
  indices?: {
    sbcape: number
    mlcape: number
    mucape: number
    li: number
    lcl_p: number
    lfc_p: number | null
    el_p: number | null
    shear_0_6: number
    srh_0_1: number
  }
}

let cacheSnd: Sounding[] | null = null
let cacheRea: ReanalProfile[] | null = null

async function loadSounding(cfg: Config): Promise<Prepared> {
  if (cfg.file === 'soundings.json') {
    if (!cacheSnd) cacheSnd = (await import('../data/soundings.json')).default as unknown as Sounding[]
    const s = cacheSnd.find((x) => x.station === cfg.station && x.time_utc === cfg.time_utc)
    if (!s) throw new Error('запись не найдена')
    const parcels = [
      { name: 'ML-частица', color: '#ffb547', data: s.profiles.ml.p.map((p, i) => ({ p, t: s.profiles.ml.t[i] })), dash: '5 4' },
      { name: 'MU-частица', color: '#c084fc', data: s.profiles.mu.p.map((p, i) => ({ p, t: s.profiles.mu.t[i] })), dash: '2 3' },
    ]
    const markers: Prepared['markers'] = [
      { p: s.indices.lcl_p, label: 'LCL', color: '#5ee0a0' },
    ]
    if (s.indices.lfc_p) markers.push({ p: s.indices.lfc_p, label: 'LFC', color: '#ff5c5c' })
    if (s.indices.el_p) markers.push({ p: s.indices.el_p, label: 'EL', color: '#8ad8ff' })
    return {
      temp: s.levels.map((l) => ({ p: l.p, t: l.t })),
      dew: s.levels.map((l) => ({ p: l.p, t: l.td })),
      parcels,
      wind: s.levels.map((l) => ({ p: l.p, dir: l.dir, spd: l.spd })),
      markers,
      indices: {
        sbcape: s.indices.sbcape,
        mlcape: s.indices.mlcape,
        mucape: s.indices.mucape,
        li: s.indices.li,
        lcl_p: s.indices.lcl_p,
        lfc_p: s.indices.lfc_p,
        el_p: s.indices.el_p,
        shear_0_6: s.indices.shear_0_6,
        srh_0_1: s.indices.srh_0_1,
      },
    }
  }
  if (!cacheRea) {
    const mod = (await import('../data/reanalysis_profile.json')).default as unknown as {
      profiles: ReanalProfile[]
    }
    cacheRea = mod.profiles
  }
  const r = cacheRea.find((x) => x.time_utc === cfg.time_utc)
  if (!r) throw new Error('профиль не найден')
  return {
    temp: r.levels.map((l) => ({ p: l.p, t: l.t })),
    dew: r.levels.map((l) => ({ p: l.p, t: l.td })),
    parcels: [],
    wind: r.levels.map((l) => {
      const spd = Math.hypot(l.u, l.v)
      const dir = (Math.atan2(-l.u, -l.v) * 180) / Math.PI
      return { p: l.p, dir: spd > 0.3 ? (dir + 360) % 360 : null, spd }
    }),
    markers: [],
  }
}

/** Движение штормовой частицы (Bunkers) — по фактическим ветрам профиля. */
export function bunkers(rows: { z: number; u: number; v: number }[]) {
  const mean = (z0: number, z1: number) => {
    const sel = rows.filter((r) => r.z >= z0 && r.z <= z1)
    if (!sel.length) return [0, 0] as const
    return [
      sel.reduce((a, b) => a + b.u, 0) / sel.length,
      sel.reduce((a, b) => a + b.v, 0) / sel.length,
    ] as const
  }
  const [u06, v06] = mean(0, 6000)
  const [u05, v05] = mean(0, 5000)
  return { u: u06 + 7.5 * (u06 - u05), v: v06 + 7.5 * (v06 - v05), mean06: [u06, v06] as const }
}

export function Hodograph(props: { rows: { z: number; u: number; v: number }[] }) {
  const W = 340
  const R = 132
  const cx = W / 2
  const cy = W / 2
  const max = Math.max(12, ...props.rows.map((r) => Math.hypot(r.u, r.v)))
  const k = (R - 12) / max
  const b = bunkers(props.rows)
  const path = props.rows
    .filter((r) => r.z <= 12000)
    .map((r, i) => `${i ? 'L' : 'M'}${(cx + r.u * k).toFixed(1)},${(cy - r.v * k).toFixed(1)}`)
    .join(' ')
  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${W}`} className="w-full max-w-[360px]" role="img">
        <title>Годограф ветра</title>
        <circle cx={cx} cy={cy} r={R} fill="#0d1420" stroke="#243248" />
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <circle key={f} cx={cx} cy={cy} r={R * f} fill="none" stroke="#1b2536" />
        ))}
        <line x1={cx - R} x2={cx + R} y1={cy} y2={cy} stroke="#1b2536" />
        <line x1={cx} x2={cx} y1={cy - R} y2={cy + R} stroke="#1b2536" />
        <text x={cx + R - 4} y={cy - 6} fontSize="9" fill="#7d8ea6" textAnchor="end">
          u→
        </text>
        <text x={cx + 5} y={cy - R + 10} fontSize="9" fill="#7d8ea6">
          v↑
        </text>
        {[2000, 4000, 6000, 8000, 10000, 12000].map((z) => {
          const near = props.rows.reduce((a, b2) => (Math.abs(b2.z - z) < Math.abs(a.z - z) ? b2 : a), props.rows[0])
          return (
            <g key={z}>
              <circle cx={cx + near.u * k} cy={cy - near.v * k} r="3.2" fill="#4cc4ff" stroke="#0b111b" />
              <text x={cx + near.u * k + 6} y={cy - near.v * k - 3} fontSize="9" fill="#8fa3bd">
                {z / 1000} км
              </text>
            </g>
          )
        })}
        <path d={path} fill="none" stroke="#4cc4ff" strokeWidth="1.8" opacity="0.8" />
        <circle cx={cx + b.u * k} cy={cy - b.v * k} r="5" fill="#ffb547" stroke="#0b111b" />
        <text x={cx + b.u * k + 7} y={cy - b.v * k + 4} fontSize="9" fill="#ffb547">
          шторм (Bunkers)
        </text>
      </svg>
    </div>
  )
}

export function SoundingViewer({ compact = false }: { compact?: boolean }) {
  const [id, setId] = useState(soundingsInfo[0].id)
  const cfg = soundingsInfo.find((s) => s.id === id) ?? soundingsInfo[0]
  const [data, setData] = useState<Prepared | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [rows, setRows] = useState<{ z: number; u: number; v: number; p: number }[]>([])

  useEffect(() => {
    let alive = true
    setData(null)
    setErr(null)
    loadSounding(cfg)
      .then((d) => {
        if (alive) setData(d)
      })
      .catch((e) => {
        if (alive) setErr(String(e.message ?? e))
      })
    return () => {
      alive = false
    }
  }, [cfg])

  useEffect(() => {
    let alive = true
    ;(async () => {
      if (cfg.file === 'soundings.json') {
        if (!cacheSnd) cacheSnd = (await import('../data/soundings.json')).default as unknown as Sounding[]
        const s = cacheSnd.find((x) => x.station === cfg.station && x.time_utc === cfg.time_utc)
        if (s && alive) {
          const z0 = s.levels[0].z ?? 0
          setRows(
            s.levels
              .filter((l) => l.z != null && l.u != null && l.v != null)
              .map((l) => ({ z: (l.z as number) - z0, u: l.u as number, v: l.v as number, p: l.p })),
          )
        }
      } else {
        if (!cacheRea) {
          const mod = (await import('../data/reanalysis_profile.json')).default as unknown as {
            profiles: ReanalProfile[]
          }
          cacheRea = mod.profiles
        }
        const r = cacheRea.find((x) => x.time_utc === cfg.time_utc)
        if (r && alive) {
          setRows(r.levels.map((l) => ({ z: l.z, u: l.u, v: l.v, p: l.p })))
        }
      }
    })()
    return () => {
      alive = false
    }
  }, [cfg])

  const windInterp = useMemo(() => {
    if (!rows.length) return []
    const sorted = [...rows].sort((a, b) => b.p - a.p)
    return sorted.filter((_r, i) => i % 2 === 0)
  }, [rows])

  return (
    <div className="space-y-4">
      <Panel
        title="Выбор профиля"
        right={
          <span className="text-[12px] text-slate-500">
            {cfg.kind} · {localTime(cfg.time_utc)} местного времени (UTC+9)
          </span>
        }
      >
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <select value={id} onChange={(e) => setId(e.target.value)} className="w-full">
            {soundingsInfo.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
          <Badge kind={cfg.kind === 'Реальный радиозонд' ? 'установлено' : 'вероятно'}>{cfg.kind}</Badge>
        </div>
        <div className="mt-3 grid gap-2 text-[12.5px] leading-relaxed text-slate-400 sm:grid-cols-3">
          <div>
            <span className="text-slate-500">Станция/точка: </span>
            {cfg.station}
          </div>
          <div>
            <span className="text-slate-500">Срок: </span>
            {cfg.time_utc.replace('T', ' ')} UTC
          </div>
          <div>
            <span className="text-slate-500">До Чаппанды: </span>
            {cfg.distanceKm != null ? `${cfg.distanceKm} км` : '—'}
          </div>
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-slate-400">{cfg.note}</p>
        <p className="mt-1 text-[12px] text-slate-500">
          Источник: <SourceLink href={cfg.sourceUrl}>{cfg.source}</SourceLink>
        </p>
      </Panel>

      {err && <Panel title="Ошибка">{err}</Panel>}

      {data && !compact && (
        <div className="grid gap-4">
          <Panel title="Skew-T log-P" right={<span className="text-[11px] text-slate-500">проекция: поворот изотерм 45°</span>}>
            <SkewT
              temp={data.temp}
              dew={data.dew}
              parcels={data.parcels}
              wind={data.wind}
              markers={data.markers}
              height={640}
              width={1100}
              title={`Skew-T ${cfg.title}`}
            />
          </Panel>
          <div className="space-y-4">
            <Panel title="Годограф ветра (0–12 км)">
              <Hodograph rows={rows} />
              <p className="mt-2 text-[12px] leading-relaxed text-slate-500">
                штормовой вектор по Bunkers et al. (2000): средний ветер 0–6 км плюс 7,5×(сдвиг 0–6 км минус
                сдвиг 0–5 км). Считается из фактического профиля.
              </p>
            </Panel>
            {data.indices && (
              <Panel title="Индексы (расчёт проекта)">
                <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px]">
                  <dt className="text-slate-500">SBCAPE</dt>
                  <dd className="mono text-right text-slate-200">{data.indices.sbcape} Дж/кг</dd>
                  <dt className="text-slate-500">MLCAPE</dt>
                  <dd className="mono text-right text-slate-200">{data.indices.mlcape} Дж/кг</dd>
                  <dt className="text-slate-500">MUCAPE</dt>
                  <dd className="mono text-right text-slate-200">{data.indices.mucape} Дж/кг</dd>
                  <dt className="text-slate-500">LI</dt>
                  <dd className="mono text-right text-slate-200">{data.indices.li}</dd>
                  <dt className="text-slate-500">LCL</dt>
                  <dd className="mono text-right text-slate-200">{data.indices.lcl_p} гПа</dd>
                  <dt className="text-slate-500">LFC / EL</dt>
                  <dd className="mono text-right text-slate-200">
                    {data.indices.lfc_p ?? '—'} / {data.indices.el_p ?? '—'} гПа
                  </dd>
                  <dt className="text-slate-500">Сдвиг 0–6 км</dt>
                  <dd className="mono text-right text-slate-200">{data.indices.shear_0_6} м/с</dd>
                  <dt className="text-slate-500">SRH 0–1 км</dt>
                  <dd className="mono text-right text-slate-200">{data.indices.srh_0_1} м²/с²</dd>
                </dl>
                <p className="mt-2 text-[11.5px] leading-snug text-slate-500">
                  Полный список параметров и методика — в разделе «Аэрология».
                </p>
              </Panel>
            )}
          </div>
        </div>
      )}

      {data && compact && (
        <Panel title="Skew-T log-P">
          <SkewT
            temp={data.temp}
            dew={data.dew}
            parcels={data.parcels}
            wind={data.wind}
            markers={data.markers}
            height={560}
            width={760}
            title={`Skew-T ${cfg.title}`}
          />
        </Panel>
      )}

      {windInterp.length > 0 && (
        <Panel title="Ветер по уровням (по данным профиля)">
          <div className="max-h-[260px] overflow-auto scroll-thin">
            <table className="grid w-full text-[12.5px]">
              <thead className="sticky top-0 bg-ink-850 text-left text-slate-500">
                <tr>
                  <th>p, гПа</th>
                  {cfg.file === 'soundings.json' && <th>z, м</th>}
                  <th>Направление</th>
                  <th>Скорость, м/с</th>
                </tr>
              </thead>
              <tbody className="text-slate-300">
                {windInterp.map((r) => {
                  const spd = Math.hypot(r.u, r.v)
                  const dir = ((Math.atan2(-r.u, -r.v) * 180) / Math.PI + 360) % 360
                  return (
                    <tr key={r.p}>
                      <td className="mono">{r.p}</td>
                      {cfg.file === 'soundings.json' && <td className="mono">{Math.round(r.z)}</td>}
                      <td className="mono">{Math.round(dir)}°</td>
                      <td className="mono">{spd.toFixed(1)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  )
}

