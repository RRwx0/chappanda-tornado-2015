import { useEffect, useState } from 'react'
import { PageHead, Panel, Badge, SourceLink, Warning } from '../components/ui'
import { localTime } from '../lib/soundingConfig'
import type { SndLevel, Sounding } from '../lib/types'

const stations = [
  { id: '24641', name: 'Витим', distance: 128, lat: 63.76, lon: 121.61 },
  { id: '24726', name: 'Мирный', distance: 259, lat: 62.53, lon: 113.86 },
  { id: '24959', name: 'Якутск', distance: 540, lat: 62.01, lon: 129.71 },
  { id: '31004', name: 'Томмот / Алдан', distance: 780, lat: 58.61, lon: 125.36 },
]

export default function Radiosondes() {
  const [snds, setSnds] = useState<Sounding[] | null>(null)
  const [active, setActive] = useState('24641')

  useEffect(() => {
    ;(async () => setSnds((await import('../data/soundings.json')).default as unknown as Sounding[]))()
  }, [])

  const rowsFor = (id: string) => (snds ?? []).filter((s) => s.station === id)
  const activeSnd = rowsFor(active).find((s) => s.time_utc === '2015-07-09T12') ?? rowsFor(active)[0]

  return (
    <>
      <PageHead
        eyebrow="Реальные наблюдения · радиозондирование"
        title="Что запускали в воздух 8–10 июля 2015 года"
        lead={
          <>
            В Чаппанде радиозонда не было. Ближайшая станция с доступными данными — Витим, примерно в
            128 км. Ниже — фактический выпуск за нужные сроки: высотные уровни, ветер и индексы,
            посчитанные из этих данных. Все сведения — из архива University of Wyoming.
          </>
        }
      />

      <div className="mb-4">
        <Warning title="Ограничение применимости">
          Расстояние до Чаппанды от 128 до 780 км. Профили описывают воздушную массу над станцией, а не
          над селом. Для реконструкции местной структуры это косвенный аргумент, и так он и используется.
        </Warning>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stations.map((s) => {
          const list = rowsFor(s.id)
          return (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              className={`rounded-lg border p-3 text-left transition ${
                active === s.id
                  ? 'border-accent-dim bg-accent/10'
                  : 'border-ink-700 bg-ink-900/60 hover:border-ink-600'
              }`}
            >
              <div className="flex items-baseline justify-between">
                <span className="text-[13.5px] font-medium text-slate-100">{s.name}</span>
                <span className="mono text-[11px] text-slate-500">WMO {s.id}</span>
              </div>
              <div className="mt-1 text-[12px] text-slate-500">
                {s.lat}° с.ш., {s.lon}° в.д. · {s.distance} км
              </div>
              <div className="mt-1 text-[12px] text-slate-400">
                {list.length ? `сроков в архиве: ${list.length}` : 'данных нет'}
              </div>
            </button>
          )
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_1.4fr]">
        <Panel title="Доступные запуски">
          {snds ? (
            <div className="space-y-2">
              {rowsFor(active).map((s) => (
                <div key={s.station + s.time_utc} className="rounded-lg border border-ink-700 bg-ink-900/60 p-3">
                  <div className="flex items-baseline justify-between">
                    <span className="mono text-[13px] text-slate-200">{s.time_utc.replace('T', ' ')} UTC</span>
                    <span className="text-[12px] text-slate-500">{localTime(s.time_utc)} местного</span>
                  </div>
                  <div className="mt-1 grid grid-cols-2 gap-1 text-[12px] text-slate-400">
                    <span>Уровней: {s.levels.length}</span>
                    <span>T0: {s.indices.sfc_t} °C</span>
                    <span>Td0: {s.indices.sfc_td} °C</span>
                    <span>p0: {s.indices.sfc_p} гПа</span>
                  </div>
                </div>
              ))}
              {!rowsFor(active).length && <p className="text-[13px] text-slate-400">Данные не найдены.</p>}
            </div>
          ) : (
            <p className="text-[13px] text-slate-500">Загрузка…</p>
          )}
          <p className="mt-3 text-[12px] leading-relaxed text-slate-500">
            Источник: <SourceLink href="https://weather.uwyo.edu/upperair/sounding.shtml">UWyo, архив радиозондирований</SourceLink>.
            Формат CSV скачан скриптом проекта.
          </p>
        </Panel>

        <Panel
          title={activeSnd ? `${activeSnd.station_name} — ${activeSnd.time_utc.replace('T', ' ')} UTC, уровни` : 'Уровни'}
          right={<Badge kind="установлено">фактические данные</Badge>}
        >
          {activeSnd ? (
            <div className="max-h-[560px] overflow-auto scroll-thin">
              <table className="grid w-full text-[12px]">
                <thead className="sticky top-0 bg-ink-850 text-left text-slate-500">
                  <tr>
                    <th>p, гПа</th>
                    <th>z, м</th>
                    <th>T, °C</th>
                    <th>Td, °C</th>
                    <th>RH, %</th>
                    <th>Ветер</th>
                  </tr>
                </thead>
                <tbody className="text-slate-300">
                  {activeSnd.levels.map((l: SndLevel) => (
                    <tr key={l.p}>
                      <td className="mono">{l.p}</td>
                      <td className="mono">{l.z != null ? Math.round(l.z) : '—'}</td>
                      <td className="mono">{l.t ?? '—'}</td>
                      <td className="mono">{l.td ?? '—'}</td>
                      <td className="mono">{l.rh != null ? Math.round(l.rh) : '—'}</td>
                      <td className="mono">{l.dir != null ? `${l.dir}° ${l.spd} м/с` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-[13px] text-slate-500">Выберите станцию.</p>
          )}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Сводка на 9 июля, 12 UTC">
          {snds && (
            <table className="grid w-full text-[12.5px]">
              <thead className="text-left text-slate-500">
                <tr>
                  <th>Станция</th>
                  <th>T0</th>
                  <th>Td0</th>
                  <th>SBCAPE</th>
                  <th>LI</th>
                  <th>Сдвиг 0–6</th>
                </tr>
              </thead>
              <tbody className="text-slate-300">
                {snds
                  .filter((s) => s.time_utc === '2015-07-09T12')
                  .map((s) => (
                    <tr key={s.station}>
                      <td>{s.station_name}</td>
                      <td className="mono">{s.indices.sfc_t}</td>
                      <td className="mono">{s.indices.sfc_td}</td>
                      <td className="mono">{s.indices.sbcape}</td>
                      <td className="mono">{s.indices.li}</td>
                      <td className="mono">{s.indices.shear_0_6}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
          <p className="mt-2 text-[12px] text-slate-500">
            Для Мирного в 12 UTC данных в архиве нет — станция не выполняла этот выпуск или он не сохранён.
          </p>
        </Panel>

        <Panel title="Чего нет в этом разделе">
          <ul className="space-y-1.5 text-[13px] leading-relaxed text-slate-300">
            <li>• радиозондов непосредственно над Чаппадой (станции нет);</li>
            <li>• данных станции Нюрба (аэрологической станции в городе нет);</li>
            <li>• GFS-«предсказанных зондов» — архив модели за 2015 год недоступен;</li>
            <li>• аэрологических данных суточного хода (только 00 и 12 UTC).</li>
          </ul>
        </Panel>
      </div>
    </>
  )
}
