import { useEffect, useMemo, useState } from 'react'
import { LineChart, Legend } from '../components/charts'
import { PageHead, Panel, Badge, SourceLink } from '../components/ui'
import { SoundingViewer } from '../components/SoundingViewer'
import { localTime } from '../lib/soundingConfig'
import type { ReanalProfile, Sounding, SndIndex } from '../lib/types'

type Metric = { key: keyof SndIndex; label: string; unit: string; method: string; interp: string; limits: string }

const metrics: Metric[] = [
  {
    key: 'sbcape',
    label: 'SBCAPE',
    unit: 'Дж/кг',
    method: 'Частица с поверхности; интегрирование плавучести в виртуальных температурах на уровнях зонда (Bolton 1980).',
    interp: '>1000 Дж/кг — заметная неустойчивость; >2500 — сильная для региона.',
    limits: 'Не учитывает торможение; на уровне станции в горах воздух может быть тонким слоем.',
  },
  {
    key: 'mlcape',
    label: 'MLCAPE',
    unit: 'Дж/кг',
    method: 'Средние T, Td и p нижних 100 гПа.',
    interp: 'Более устойчивая характеристика к приземному микрослою, чем SBCAPE.',
    limits: 'При толщине слоя 100 гПа может захватывать часть облачного слоя.',
  },
  {
    key: 'mucape',
    label: 'MUCAPE',
    unit: 'Дж/кг',
    method: 'Перебор частиц из первых 300 гПа, максимум CAPE.',
    interp: 'Показывает, сколько энергии даст наиболее организованная конвекция.',
    limits: 'Может давать нереализуемую энергию, если частица стартует из-под инверсии.',
  },
  {
    key: 'sbcin',
    label: 'SBCIN',
    unit: 'Дж/кг',
    method: 'Отрицательная плавучесть ниже LFC.',
    interp: 'Большое |CIN| при слабом прогреве блокирует конвекцию.',
    limits: 'Сильно зависит от шага данных и приземных значений.',
  },
  {
    key: 'li',
    label: 'Lifted Index',
    unit: '°C',
    method: 'T500 окружающей среды минус T500 частицы ML.',
    interp: '<0 — неустойчивость; <−4 — сильная; <−8 — экстремальная.',
    limits: 'Одна цифра не отражает структуру слоёв выше 500 гПа.',
  },
  {
    key: 'k_index',
    label: 'K-индекс',
    unit: '°C',
    method: '(T850 − T500) + Td850 − (T700 − Td700).',
    interp: '>30 — высокая вероятность гроз; >40 — очень высокая.',
    limits: 'Ориентирован на муссонную конвекцию, не на суперячейки.',
  },
  {
    key: 'total_totals',
    label: 'Total Totals',
    unit: '°C',
    method: '(T850 − T500) + Td850 − T500.',
    interp: '>50 — высокая вероятность гроз.',
    limits: 'Не учитывает сдвиг ветра.',
  },
  {
    key: 'shear_0_6',
    label: 'Сдвиг 0–6 км',
    unit: 'м/с',
    method: 'Модуль разности векторов ветра на 10 м и на высоте 6 км над станцией.',
    interp: '>15 м/с часто связано с организованной конвекцией; 8–12 — на грани.',
    limits: 'Линейная интерполяция по уровням зонда, разрешение ~1 км.',
  },
  {
    key: 'srh_0_1',
    label: 'SRH 0–1 км',
    unit: 'м²/с²',
    method: 'Относительно штормового вектора Bunkers; дискретная форма Дэвиса–Джонса.',
    interp: '>100 — благоприятно для суперячеек и торнадо; 50–100 — возможно.',
    limits: 'Чрезвычайно чувствительно к приземному ветру и выбору штормового вектора.',
  },
]

export default function Aerology() {
  const [snds, setSnds] = useState<Sounding[] | null>(null)
  const [rea, setRea] = useState<ReanalProfile[] | null>(null)

  useEffect(() => {
    ;(async () => {
      setSnds((await import('../data/soundings.json')).default as unknown as Sounding[])
      const m = (await import('../data/reanalysis_profile.json')).default as unknown as { profiles: ReanalProfile[] }
      setRea(m.profiles)
    })()
  }, [])

  const chartData = useMemo(() => {
    if (!snds) return null
    const pick = snds
      .filter((s) => s.time_utc === '2015-07-09T12')
      .sort((a, b) => a.distance_km - b.distance_km)
    const capes = pick.map((s) => ({
      station: s.station_name,
      sbcape: s.indices.sbcape,
      mlcape: s.indices.mlcape,
      mucape: s.indices.mucape,
    }))
    const shear = pick.map((s) => ({ station: s.station_name, s06: s.indices.shear_0_6, srh: s.indices.srh_0_1 }))
    return { capes, shear, pick }
  }, [snds])

  const vitim = snds?.find((s) => s.station === '24641' && s.time_utc === '2015-07-09T12')

  return (
    <>
      <PageHead
        eyebrow="Аэрология"
        title="Вертикальная структура и параметры неустойчивости"
        lead={
          <>
            Индексы посчитаны скриптами проекта по реальным данным радиозондов (University of Wyoming) и
            модельному профилю реанализа NCEP II. Это не готовые значения из отчётов: методика и
            ограничения приведены рядом с каждым параметром, чтобы числа можно было пересчитать.
          </>
        }
      />

      <div className="mb-4 grid gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-ink-700 bg-ink-900/60 p-3">
          <div className="label">Ближайший зонд с данными</div>
          <div className="mt-1 text-[13.5px] text-slate-200">Витим (24641)</div>
          <div className="text-[12px] text-slate-500">≈128 км от Чаппанды, 12 UTC</div>
        </div>
        <div className="rounded-lg border border-ink-700 bg-ink-900/60 p-3">
          <div className="label">Профиль на точке села</div>
          <div className="mt-1 text-[13.5px] text-slate-200">Реанализ, узел 63,75° / 120,00°</div>
          <div className="text-[12px] text-slate-500">≈66 км от села, 17 уровней</div>
        </div>
        <div className="rounded-lg border border-ink-700 bg-ink-900/60 p-3">
          <div className="label">GFS-профили</div>
          <div className="mt-1 text-[13.5px] text-slate-200">
            <Badge kind="не установлено">отсутствуют</Badge>
          </div>
          <div className="text-[12px] text-slate-500">архив 2015 года закрыт для скачивания</div>
        </div>
      </div>

      <SoundingViewer />

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <Panel title="CAPE по станциям, 09.07.2015 12 UTC">
          {chartData && chartData.capes.length > 0 ? (
            <>
              <table className="grid w-full text-[12.5px]">
                <thead className="text-left text-slate-500">
                  <tr>
                    <th>Станция</th>
                    <th>SBCAPE</th>
                    <th>MLCAPE</th>
                    <th>MUCAPE</th>
                  </tr>
                </thead>
                <tbody className="text-slate-300">
                  {chartData.capes.map((c) => (
                    <tr key={c.station}>
                      <td>{c.station}</td>
                      <td className="mono">{c.sbcape}</td>
                      <td className="mono">{c.mlcape}</td>
                      <td className="mono">{c.mucape}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-[12px] leading-relaxed text-slate-500">
                Значения сильно различаются между станциями; для Чаппанды это индикаторы региональной
                обстановки, а не локальные измерения.
              </p>
            </>
          ) : (
            <p className="text-[13px] text-slate-400">Нет данных на 12 UTC.</p>
          )}
        </Panel>

        <Panel title="Сдвиг и спиральность, 09.07.2015 12 UTC">
          {chartData && chartData.shear.length > 0 ? (
            <>
              <table className="grid w-full text-[12.5px]">
                <thead className="text-left text-slate-500">
                  <tr>
                    <th>Станция</th>
                    <th>Сдвиг 0–6 км, м/с</th>
                    <th>SRH 0–1 км, м²/с²</th>
                  </tr>
                </thead>
                <tbody className="text-slate-300">
                  {chartData.shear.map((c) => (
                    <tr key={c.station}>
                      <td>{c.station}</td>
                      <td className="mono">{c.s06}</td>
                      <td className="mono">{c.srh}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-[12px] leading-relaxed text-slate-500">
                Низкий сдвиг 0–6 км и малая SRH в Витиме не поддерживают классический суперячеечный
                сценарий. Это не значит, что торнадо было невозможно: мезовихрь мог развиться в
                несдвиговой или слабосдвиговой среде.
              </p>
            </>
          ) : (
            <p className="text-[13px] text-slate-400">Нет данных на 12 UTC.</p>
          )}
        </Panel>
      </div>

      <div className="mt-4">
        <Panel title="Методика и ограничения параметров">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12.5px]">
              <thead className="text-slate-500">
                <tr>
                  <th className="p-2">Параметр</th>
                  <th className="p-2">Метод</th>
                  <th className="p-2">Интерпретация</th>
                  <th className="p-2">Ограничения</th>
                </tr>
              </thead>
              <tbody className="align-top text-slate-300">
                {metrics.map((m) => (
                  <tr key={m.key} className="border-t border-ink-750">
                    <td className="p-2 whitespace-nowrap font-medium text-slate-200">
                      {m.label}
                      {vitim ? (
                        <div className="mono text-[12px] text-accent-soft">
                          {String(vitim.indices[m.key] ?? '—')} {m.unit}
                        </div>
                      ) : null}
                    </td>
                    <td className="p-2 text-slate-400">{m.method}</td>
                    <td className="p-2 text-slate-400">{m.interp}</td>
                    <td className="p-2 text-slate-500">{m.limits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-slate-500">
            Показанные значения относятся к Витиму на 12 UTC — единственной станции, где в этот срок есть
            полный профиль. Полные таблицы по всем срокам — ниже.
          </p>
        </Panel>
      </div>

      <div className="mt-4">
        <Panel title="Все профили и все индексы (расчёт проекта)">
          <div className="max-h-[520px] overflow-auto scroll-thin">
            <table className="w-full text-left text-[12px]">
              <thead className="sticky top-0 bg-ink-850 text-slate-500">
                <tr>
                  <th className="p-1.5">Станция</th>
                  <th className="p-1.5">Срок</th>
                  <th className="p-1.5">SB</th>
                  <th className="p-1.5">ML</th>
                  <th className="p-1.5">MU</th>
                  <th className="p-1.5">LI</th>
                  <th className="p-1.5">K</th>
                  <th className="p-1.5">TT</th>
                  <th className="p-1.5">LCL</th>
                  <th className="p-1.5">LFC</th>
                  <th className="p-1.5">EL</th>
                  <th className="p-1.5">Сдв6</th>
                  <th className="p-1.5">SRH</th>
                </tr>
              </thead>
              <tbody className="text-slate-300">
                {snds?.map((s) => (
                  <tr key={s.station + s.time_utc} className="border-t border-ink-750">
                    <td className="p-1.5">{s.station_name}</td>
                    <td className="mono p-1.5">{s.time_utc.replace('T', ' ')}</td>
                    <td className="mono p-1.5">{s.indices.sbcape}</td>
                    <td className="mono p-1.5">{s.indices.mlcape}</td>
                    <td className="mono p-1.5">{s.indices.mucape}</td>
                    <td className="mono p-1.5">{s.indices.li}</td>
                    <td className="mono p-1.5">{s.indices.k_index}</td>
                    <td className="mono p-1.5">{s.indices.total_totals}</td>
                    <td className="mono p-1.5">{s.indices.lcl_p}</td>
                    <td className="mono p-1.5">{s.indices.lfc_p ?? '—'}</td>
                    <td className="mono p-1.5">{s.indices.el_p ?? '—'}</td>
                    <td className="mono p-1.5">{s.indices.shear_0_6}</td>
                    <td className="mono p-1.5">{s.indices.srh_0_1}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Температура на уровнях по срокам (реанализ)">
          {rea && <ReanalChart rea={rea} />}
          <p className="mt-2 text-[12px] leading-relaxed text-slate-500">
            Модельный профиль точки 63,75° / 120,00°. Смещение уровней между сроками отражает прогрев и
            смену воздушной массы.
          </p>
        </Panel>
        <Panel title="Сравнение: Витим (реальный зонд) и реанализ">
          <p className="text-[13px] leading-relaxed text-slate-300">
            Прямое сравнение корректно только качественное: расстояние между точками ~66 и ~128 км, время
            близкое, но не идентично. Оба источника показывают неустойчивую воздушную массу к полудню.
            Реальная станция в Витиме — единственный документ инструментального вертикального профиля,
            приближённого к району события; реанализ — сглаженное поле.
          </p>
          <p className="mt-2 text-[12.5px] text-slate-500">
            Источники: <SourceLink href="https://weather.uwyo.edu/upperair/sounding.shtml">UWyo</SourceLink>,{' '}
            <SourceLink href="https://psl.noaa.gov/data/gridded/data.ncep.reanalysis2.html">NCEP II</SourceLink>.
          </p>
          <div className="mt-2">
            <Badge kind="вероятно">расчёт проекта, не официальные сводки</Badge>
          </div>
        </Panel>
      </div>
    </>
  )
}

function ReanalChart({ rea }: { rea: ReanalProfile[] }) {
  const levs = [925, 850, 700, 500]
  const colors = ['#ff6b6b', '#4cc4ff', '#5ee0a0', '#ffb547']
  const series = levs.map((lv, i) => ({
    name: `${lv} гПа`,
    color: colors[i],
    points: rea.map((r) => {
      const l = r.levels.find((x) => x.p === lv)
      return { x: new Date(r.time_utc + ':00:00Z').getTime(), y: l?.t ?? null }
    }),
  }))
  return (
    <>
      <LineChart
        series={series}
        xTicks={rea.map((r) => ({
          v: new Date(r.time_utc + ':00:00Z').getTime(),
          label: localTime(r.time_utc),
        }))}
        height={220}
      />
      <Legend items={levs.map((lv, i) => ({ name: `${lv} гПа, °C`, color: colors[i] }))} />
    </>
  )
}

