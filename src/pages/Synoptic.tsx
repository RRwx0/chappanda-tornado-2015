import { useEffect, useMemo, useState } from 'react'
import { FieldMap } from '../components/FieldMap'
import { PageHead, Panel, Badge, SourceLink, Warning } from '../components/ui'
import { localTime } from '../lib/soundingConfig'
import type { CirculationFrame, MapFrame, ReanalProfile, SurfaceRow } from '../lib/types'

const FIELDS = [
  { key: 'mslp', label: 'Приземное давление' },
  { key: 't2m', label: 'Температура на 2 м' },
  { key: 'z850', label: 'Геопотенциал 850 гПа' },
  { key: 't850', label: 'Температура 850 гПа' },
  { key: 'wind850', label: 'Ветер 850 гПа' },
  { key: 'z500', label: 'Геопотенциал 500 гПа' },
  { key: 'wind500', label: 'Ветер 500 гПа' },
  { key: 'rh700', label: 'Влажность 700 гПа' },
  { key: 'z300', label: 'Геопотенциал 300 гПа' },
  { key: 'omega500', label: 'Вертикальная скорость' },
]

export default function Synoptic() {
  const [maps, setMaps] = useState<MapFrame[]>([])
  const [prof, setProf] = useState<ReanalProfile[]>([])
  const [surf, setSurf] = useState<SurfaceRow[]>([])
  const [circ, setCirc] = useState<CirculationFrame[]>([])
  const [i, setI] = useState(6)
  const [f, setF] = useState('mslp')

  useEffect(() => {
    ;(async () => {
      setMaps((await import('../data/reanalysis_maps.json')).default as unknown as MapFrame[])
      setProf(((await import('../data/reanalysis_profile.json')).default as unknown as { profiles: ReanalProfile[] }).profiles)
      setSurf((await import('../data/reanalysis_surface.json')).default as unknown as SurfaceRow[])
      setCirc((await import('../data/reanalysis_circulation.json')).default as unknown as CirculationFrame[])
    })()
  }, [])

  const frame = maps[i]
  const pr = prof[i]
  const lv = useMemo(() => Object.fromEntries((pr?.levels ?? []).map((l) => [l.p, l])), [pr])

  return (
    <>
      <PageHead
        eyebrow="Синоптический анализ · Якутия · 8–10 июля 2015"
        title="Обстановка над Центральной Якутией"
        lead={
          <>
            Анализ построен по полям реанализа NCEP II. Разрешение 2,5° — синоптический масштаб:
            барьеры, фронты и мезовихри в такой сетке размыты. Поэтому описан «фон», а не каждая деталь
            грозы.
          </>
        }
      />

      <div className="mb-4">
        <Warning title="Как читать карты">
          Мы не рисуем атмосферные фронты: у реанализа нет данных, которые позволили бы провести их
          корректно. Говорим только о том, что видно на полях: барические ложбины, температурные
          градиенты, зоны подъёма и потоки влаги.
        </Warning>
      </div>

      <Panel
        title="Карта поля"
        right={
          <div className="flex flex-wrap gap-2">
            <select value={i} onChange={(e) => setI(Number(e.target.value))}>
              {maps.map((m, k) => (
                <option key={m.time_utc} value={k}>
                  {m.time_utc.replace('T', ' ')} UTC / {localTime(m.time_utc)}
                </option>
              ))}
            </select>
            <select value={f} onChange={(e) => setF(e.target.value)}>
              {FIELDS.map((x) => (
                <option key={x.key} value={x.key}>
                  {x.label}
                </option>
              ))}
            </select>
          </div>
        }
      >
        {frame && frame.fields[f] && (
          <FieldMap
            lat={frame.lat}
            lon={frame.lon}
            field={frame.fields[f]}
            windField={
              f.startsWith('wind')
                ? frame.fields[f]
                : f === 'mslp' || f === 'z500' || f === 'z300'
                  ? frame.fields[`wind${f === 'mslp' ? '850' : f.slice(1)}`]
                  : undefined
            }
            accent={{ lat: 63.8, lon: 118.9, label: 'Чаппанда' }}
            height={400}
            showLevels={f === 'mslp' || f === 'z500'}
          />
        )}
      </Panel>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Panel title="Точка Чаппанды: ключевые уровни">
          <table className="grid w-full text-[12.5px]">
            <thead className="text-left text-slate-500">
              <tr>
                <th>Параметр</th>
                <th>09.07 00</th>
                <th>09.07 06</th>
                <th>09.07 12</th>
              </tr>
            </thead>
            <tbody className="text-slate-300">
              <tr>
                <td>T на 925 гПа</td>
                <td className="mono">{prof[4]?.levels.find((l) => l.p === 925)?.t}</td>
                <td className="mono">{prof[5]?.levels.find((l) => l.p === 925)?.t}</td>
                <td className="mono">{prof[6]?.levels.find((l) => l.p === 925)?.t}</td>
              </tr>
              <tr>
                <td>T на 850 гПа</td>
                <td className="mono">{prof[4]?.levels.find((l) => l.p === 850)?.t}</td>
                <td className="mono">{prof[5]?.levels.find((l) => l.p === 850)?.t}</td>
                <td className="mono">{prof[6]?.levels.find((l) => l.p === 850)?.t}</td>
              </tr>
              <tr>
                <td>T на 500 гПа</td>
                <td className="mono">{prof[4]?.levels.find((l) => l.p === 500)?.t}</td>
                <td className="mono">{prof[5]?.levels.find((l) => l.p === 500)?.t}</td>
                <td className="mono">{prof[6]?.levels.find((l) => l.p === 500)?.t}</td>
              </tr>
              <tr>
                <td>RH 700 гПа</td>
                <td className="mono">{prof[4]?.levels.find((l) => l.p === 700)?.rh}</td>
                <td className="mono">{prof[5]?.levels.find((l) => l.p === 700)?.rh}</td>
                <td className="mono">{prof[6]?.levels.find((l) => l.p === 700)?.rh}</td>
              </tr>
              <tr>
                <td>ω 500 гПа, 10⁻² Па/с</td>
                <td className="mono">{prof[4]?.levels.find((l) => l.p === 500)?.omega}</td>
                <td className="mono">{prof[5]?.levels.find((l) => l.p === 500)?.omega}</td>
                <td className="mono">{prof[6]?.levels.find((l) => l.p === 500)?.omega}</td>
              </tr>
              <tr>
                <td>Ветер 500 гПа</td>
                <td className="mono">
                  {lv[500] && Math.hypot(lv[500].u, lv[500].v).toFixed(1)} м/с
                </td>
                <td className="mono">{prof[5]?.levels.find((l) => l.p === 500)?.u} / {prof[5]?.levels.find((l) => l.p === 500)?.v}</td>
                <td className="mono">{prof[6]?.levels.find((l) => l.p === 500)?.u} / {prof[6]?.levels.find((l) => l.p === 500)?.v}</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-2 text-[11.5px] text-slate-500">
            Динамика: у поверхности давление падает (MSLP {surf[4]?.mslp} → {surf[6]?.mslp} гПа), на
            высотах над точкой усиливается восходящее движение — знак сходимости и мощной облачности.
          </p>
        </Panel>

        <Panel title="Адвекция и влага">
          <p className="text-[13px] leading-relaxed text-slate-300">
            На 850 гПа к 12 UTC ветер над Чаппадой с востока-северо-востока, на 500 гПа — юго-западный.
            Такая картина соответствует потоку тёплого влажного воздуха в нижних слоях при более
            холодной массе выше — типичная предпосылка для сильной конвекции. Влагосодержание атмосферы
            растёт: {surf[4]?.prwtr} кг/м² в 00 UTC → {surf[6]?.prwtr} кг/м² в 12 UTC.
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-300">
            На полях видно, что зона восходящих движений на 500 гПа охватывает часть Центральной Якутии,
            но не имеет выраженной асимметрии очага — разрешение реанализа не выделяет конкретную грозу.
          </p>
          <div className="mt-3">
            <Badge kind="вероятно">интерпретация — аналитическая, не официальная сводка</Badge>
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel title="Индексы на точку, вспомогательные">
          <ul className="space-y-1.5 text-[13px] text-slate-300">
            <li>• MSLP: {surf[6]?.mslp} гПа, станционное давление {surf[6]?.pres} гПа.</li>
            <li>• Ветер 10 м: {surf[6]?.spd10} м/с, {surf[6]?.dir10}°.</li>
            <li>• Осадки: {surf[6]?.prate != null ? `${surf[6]?.prate} мм/сут` : 'поле отсутствует'}.</li>
            <li>
              • Толщина слоя 1000–500 гПа по уровням:{' '}
              {prof[6] ? `${Math.round((prof[6].levels.find((l) => l.p === 500)?.z ?? 0) - (prof[6].levels.find((l) => l.p === 1000)?.z ?? 0))} гп. м` : '—'}.
            </li>
          </ul>
          <p className="mt-2 text-[12px] leading-relaxed text-slate-500">
            Источник полей: <SourceLink href="https://psl.noaa.gov/data/gridded/data.ncep.reanalysis2.html">NOAA PSL, NCEP Reanalysis II</SourceLink>.
          </p>
        </Panel>

        <Panel title="Вихревость / дивергенция 500 гПа (09.07 12 UTC)">
          {circ[i] && (
            <FieldMap
              lat={circ[i].levels['500'].lat}
              lon={circ[i].levels['500'].lon}
              field={{
                title: 'Вихревость 500 гПа',
                unit: '×10⁻⁵ с⁻¹',
                data: circ[i].levels['500'].vorticity,
              }}
              accent={{ lat: 63.8, lon: 118.9, label: 'Чаппанда' }}
              height={300}
            />
          )}
          <p className="mt-2 text-[11.5px] text-slate-500">
            Вихревость вычислена по полю реанализа; на такой сетке значение показывает лишь
            региональный вихрь, но не конвективный мезовихрь масштаба десятков километров.
          </p>
        </Panel>
      </div>
    </>
  )
}
