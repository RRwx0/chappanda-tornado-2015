import { useEffect, useMemo, useState } from 'react'
import { LineChart, Legend } from '../components/charts'
import { FieldMap } from '../components/FieldMap'
import { Panel, PageHead, Badge, SourceLink, Warning } from '../components/ui'
import { localTime } from '../lib/soundingConfig'
import type { CirculationFrame, MapFrame, ReanalProfile, SurfaceRow } from '../lib/types'

async function loadMaps(): Promise<MapFrame[]> {
  return (await import('../data/reanalysis_maps.json')).default as unknown as MapFrame[]
}
async function loadSurface(): Promise<SurfaceRow[]> {
  return (await import('../data/reanalysis_surface.json')).default as unknown as SurfaceRow[]
}
async function loadProfile(): Promise<{ point: { lat: number; lon: number }; profiles: ReanalProfile[] }> {
  return (await import('../data/reanalysis_profile.json')).default as unknown as {
    point: { lat: number; lon: number }
    profiles: ReanalProfile[]
  }
}
async function loadCirc(): Promise<CirculationFrame[]> {
  return (await import('../data/reanalysis_circulation.json')).default as unknown as CirculationFrame[]
}

const FIELD_ORDER = [
  'mslp',
  't2m',
  'z850',
  't850',
  'wind850',
  'z500',
  'wind500',
  'z300',
  'wind300',
  'rh700',
  'omega500',
]

export default function Data() {
  const [maps, setMaps] = useState<MapFrame[]>([])
  const [surface, setSurface] = useState<SurfaceRow[]>([])
  const [profile, setProfile] = useState<{ point: { lat: number; lon: number }; profiles: ReanalProfile[] } | null>(null)
  const [circ, setCirc] = useState<CirculationFrame[]>([])
  const [idx, setIdx] = useState(6)
  const [field, setField] = useState('mslp')
  const [circLevel, setCircLevel] = useState<'500' | '300'>('500')

  useEffect(() => {
    loadMaps().then(setMaps)
    loadSurface().then(setSurface)
    loadProfile().then(setProfile)
    loadCirc().then(setCirc)
  }, [])

  const frame = maps[idx]

  const series = useMemo(() => {
    if (!surface.length) return []
    const xs = surface.map((r) => new Date(r.time_utc + ':00:00Z').getTime())
    const t = (k: keyof SurfaceRow) => surface.map((r, i) => ({ x: xs[i], y: (r[k] as number) ?? null }))
    return [
      { name: 'T2m, °C', color: '#ff6b6b', points: t('t2m') },
      { name: 'MSLP − 1000 гПа', color: '#4cc4ff', points: t('mslp').map((p) => ({ x: p.x, y: p.y != null ? p.y - 1000 : null })) },
      { name: 'Осадки, мм/сут', color: '#5ee0a0', points: t('prate') },
      { name: 'Влага в атмосфере, кг/м²', color: '#ffb547', points: t('prwtr') },
    ]
  }, [surface])

  const tickLabel = (iso: string) => {
    const [d, h] = iso.split('T')
    return `${d.slice(8, 10)}.${d.slice(5, 7)} ${h}:00`
  }

  return (
    <>
      <PageHead
        eyebrow="Метеорологические данные · 8–10 июля 2015"
        title="Поля атмосферы: что реально удалось получить"
        lead={
          <>
            Модельные поля рассчитаны по <b>реанализу NCEP Reanalysis II</b> (NOAA PSL), 6-часовые сроки,
            сетка 2,5°. Исторические файлы GFS 0.25° за 2015 год получить не удалось — сервер RDA
            закрыт, поэтому на сайте нет ни одной «GFS-карты». Ниже — честная альтернатива и перечень
            того, чего нет.
          </>
        }
      />

      <div className="mb-4 grid gap-3 lg:grid-cols-[1fr_1fr]">
        <Warning title="Архив GFS 2015 недоступен">
          <ul className="ml-4 list-disc space-y-1">
            <li>
              GDEX d084001 (<SourceLink href="https://gdex.ucar.edu/datasets/d084001/">каталог набора</SourceLink>)
              ссылается на файлы RDA; rda.ucar.edu отвечал HTTP 503 или требовал авторизации.
            </li>
            <li>THREDDS-хостинг RDA не отдавал действительный TLS-сертификат.</li>
            <li>
              NOMADS хранит около 10 суток, AWS-архив <SourceLink href="https://registry.opendata.aws/noaa-gfs-bdp-pds/">noaa-gfs-bdp-pds</SourceLink>{' '}
              за 2015 год пуст (проверено запросом списка объектов).
            </li>
          </ul>
        </Warning>
        <Panel title="Состав данных на сайте">
          <ul className="space-y-1.5 text-[13px] text-slate-300">
            <li>• Реанализ NCEP II: 9 сроков с 8 по 10 июля, 11 полей + вихревость и дивергенция.</li>
            <li>• Радиозонды: 21 профиль четырёх станций за 8–10 июля.</li>
            <li>• Расчёты индексов: CAPE, CIN, LCL, LFC, EL, LI, K, TT, Showalter, сдвиг, SRH.</li>
            <li>• Спутниковые снимки: нет — архив за дату через доступные каналы не отдаётся.</li>
          </ul>
        </Panel>
      </div>

      <Panel
        title="Приземные параметры в точке Чаппанды (реанализ NCEP II)"
        right={<span className="text-[11px] text-slate-500">"); узел сетки 63,75° с.ш. / 120,00° в.д.</span>}
      >
        <LineChart
          series={series}
          xTicks={surface.map((r) => ({
            v: new Date(r.time_utc + ':00:00Z').getTime(),
            label: tickLabel(r.time_utc),
          }))}
          yTicks={[-10, 0, 10, 20, 30, 40].map((v) => ({ v, label: String(v) }))}
          height={240}
        />
        <Legend
          items={[
            { name: 'T на 2 м, °C', color: '#ff6b6b' },
            { name: 'MSLP − 1000 гПа', color: '#4cc4ff' },
            { name: 'Осадки, мм/сут', color: '#5ee0a0' },
            { name: 'Влага в атмосфере, кг/м²', color: '#ffb547' },
          ]}
        />
        <div className="mt-3 overflow-x-auto">
          <table className="grid w-full text-[12px]">
            <thead className="text-left text-slate-500">
              <tr>
                <th>Срок (UTC)</th>
                <th>Местное</th>
                <th>T2m</th>
                <th>MSLP</th>
                <th>P станц.</th>
                <th>Ветер</th>
                <th>Влага</th>
                <th>Осадки</th>
              </tr>
            </thead>
            <tbody className="text-slate-300">
              {surface.map((r) => (
                <tr key={r.time_utc}>
                  <td className="mono">{r.time_utc.replace('T', ' ')}</td>
                  <td className="mono">{localTime(r.time_utc)}</td>
                  <td className="mono">{r.t2m?.toFixed(1) ?? '—'}</td>
                  <td className="mono">{r.mslp?.toFixed(1) ?? '—'}</td>
                  <td className="mono">{r.pres?.toFixed(1) ?? '—'}</td>
                  <td className="mono">
                    {r.spd10 != null ? `${r.spd10} м/с ${r.dir10}°` : '—'}
                  </td>
                  <td className="mono">{r.prwtr?.toFixed(1) ?? '—'}</td>
                  <td className="mono">{r.prate != null ? r.prate.toFixed(1) : 'нет'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[11.5px] leading-relaxed text-slate-500">
          Реанализ — согласованное с моделью поле, а не наблюдение станции. Осадки за срок «нет» —
          поле отсутствует в скачанном файле либо ячейка не заполнена.
        </p>
      </Panel>

      <div className="mt-4">
        <Panel
          title="Карты полей над Якутией"
          right={
            <div className="flex flex-wrap items-center gap-2">
              <select value={idx} onChange={(e) => setIdx(Number(e.target.value))}>
                {maps.map((m, i) => (
                  <option key={m.time_utc} value={i}>
                    {m.time_utc.replace('T', ' ')} UTC · {localTime(m.time_utc)}
                  </option>
                ))}
              </select>
              <select value={field} onChange={(e) => setField(e.target.value)}>
                {FIELD_ORDER.map((k) => {
                  const f = frame?.fields[k]
                  return (
                    <option key={k} value={k}>
                      {f?.title ?? k}
                    </option>
                  )
                })}
              </select>
            </div>
          }
        >
          {frame && frame.fields[field] && (
            <FieldMap
              lat={frame.lat}
              lon={frame.lon}
              field={frame.fields[field]}
              windField={
                field.startsWith('wind')
                  ? frame.fields[field]
                  : field === 'mslp' || field === 'z500' || field === 'z300'
                    ? frame.fields[`wind${field === 'mslp' ? '850' : field.slice(1)}`]
                    : undefined
              }
              accent={{ lat: 63.8, lon: 118.9, label: 'Чаппанда' }}
            />
          )}
          <p className="mt-2 text-[11.5px] leading-relaxed text-slate-500">
            Сетка 2,5°, разреженность шага не позволяет увидеть мезомасштабную структуру: карта описывает
            синоптический масштаб и не «видит» сам смерч.
          </p>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel
          title="Вихревость и дивергенция"
          right={
            <div className="flex gap-2">
              <button className={`btn ${circLevel === '500' ? 'btn-active' : ''}`} onClick={() => setCircLevel('500')}>
                500 гПа
              </button>
              <button className={`btn ${circLevel === '300' ? 'btn-active' : ''}`} onClick={() => setCircLevel('300')}>
                300 гПа
              </button>
            </div>
          }
        >
          {circ[idx] && (
            <>
              <FieldMap
                lat={circ[idx].levels[circLevel].lat}
                lon={circ[idx].levels[circLevel].lon}
                unitOverride="×10⁻⁵ с⁻¹"
                field={{
                  title: `Вихревость ${circLevel} гПа`,
                  unit: '×10⁻⁵ с⁻¹',
                  data: circ[idx].levels[circLevel].vorticity,
                }}
                accent={{ lat: 63.8, lon: 118.9, label: 'Чаппанда' }}
                height={330}
              />
              <div className="mt-3">
                <FieldMap
                  lat={circ[idx].levels[circLevel].lat}
                  lon={circ[idx].levels[circLevel].lon}
                  field={{
                    title: `Дивергенция ${circLevel} гПа`,
                    unit: '×10⁻⁵ с⁻¹',
                    data: circ[idx].levels[circLevel].divergence,
                  }}
                  accent={{ lat: 63.8, lon: 118.9, label: 'Чаппанда' }}
                  height={330}
                />
              </div>
            </>
          )}
          <p className="mt-2 text-[11.5px] text-slate-500">
            Рассчитано конечными разностями по сетке 2,5°: применимо только для качественной оценки.
          </p>
        </Panel>

        <Panel title="Модельный профиль над Чаппандой (реанализ, 17 уровней)">
          {profile && (
            <div className="max-h-[640px] overflow-auto scroll-thin">
              <table className="grid w-full text-[12px]">
                <thead className="sticky top-0 bg-ink-850 text-left text-slate-500">
                  <tr>
                    <th>Срок UTC</th>
                    <th>p</th>
                    <th>T</th>
                    <th>Td</th>
                    <th>RH</th>
                    <th>z</th>
                    <th>ω</th>
                    <th>u</th>
                    <th>v</th>
                  </tr>
                </thead>
                <tbody className="text-slate-300">
                  {profile.profiles[idx].levels.map((l) => (
                    <tr key={l.p}>
                      <td className="mono">{profile.profiles[idx].time_utc.replace('T', ' ')}</td>
                      <td className="mono">{l.p}</td>
                      <td className="mono">{l.t}</td>
                      <td className="mono">{l.td}</td>
                      <td className="mono">{l.rh}</td>
                      <td className="mono">{Math.round(l.z)}</td>
                      <td className="mono">{l.omega}</td>
                      <td className="mono">{l.u}</td>
                      <td className="mono">{l.v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-[11.5px] text-slate-500">
                Модуль ветра считается как √(u²+v²); ω — Па/с в единицах 10⁻² при отображении таблицы.
                Значения округлены, исходники — в папке <code className="text-slate-400">data/</code>.
              </p>
            </div>
          )}
          <div className="mt-3">
            <Badge kind="не установлено">GFS-профили отсутствуют</Badge>
          </div>
        </Panel>
      </div>
    </>
  )
}
