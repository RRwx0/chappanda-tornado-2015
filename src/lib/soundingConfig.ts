export interface Config {
  id: string
  file: string
  title: string
  kind: 'Реальный радиозонд' | 'Модельный профиль (реанализ)'
  station: string
  lat: number
  lon: number
  time_utc: string
  /** Смещение местного времени Якутии (UTC+9) в часах */
  tzOffset: number
  distanceKm: number | null
  source: string
  sourceUrl: string
  note: string
}

/** Якутское время = UTC+9 */
export function localTime(utc: string, tzOffset = 9): string {
  const d = new Date(utc + ':00:00Z')
  const t = new Date(d.getTime() + tzOffset * 3600 * 1000)
  const iso = t.toISOString()
  return `${iso.slice(8, 10)}.${iso.slice(5, 7)} ${iso.slice(11, 16)}`
}

export const CHAPPANDA = { lat: 63.8, lon: 118.9, name: 'Чаппанда' }

export const soundingsInfo: Config[] = [
  {
    id: 'snd-24641-0912',
    file: 'soundings.json',
    title: 'Витим — 09.07.2015 12 UTC',
    kind: 'Реальный радиозонд',
    station: '24641',
    lat: 63.76,
    lon: 121.61,
    time_utc: '2015-07-09T12',
    tzOffset: 9,
    distanceKm: 128,
    source: 'University of Wyoming, архив радиозондирований',
    sourceUrl: 'https://weather.uwyo.edu/upperair/sounding.shtml',
    note:
      'Ближайшая к Чаппанде станция, у которой удалось получить данные за нужные сроки. Запуск около 11:30 UTC. Расстояние до села — примерно 128 км по дуге большого круга.',
  },
  {
    id: 'snd-24641-0900',
    file: 'soundings.json',
    title: 'Витим — 09.07.2015 00 UTC',
    kind: 'Реальный радиозонд',
    station: '24641',
    lat: 63.76,
    lon: 121.61,
    time_utc: '2015-07-09T00',
    tzOffset: 9,
    distanceKm: 128,
    source: 'University of Wyoming, архив радиозондирований',
    sourceUrl: 'https://weather.uwyo.edu/upperair/sounding.shtml',
    note: 'Утренний запуск, выпуск около 23:30 UTC 8 июля (08:30 местного времени 9 июля).',
  },
  {
    id: 'snd-24959-0912',
    file: 'soundings.json',
    title: 'Якутск — 09.07.2015 12 UTC',
    kind: 'Реальный радиозонд',
    station: '24959',
    lat: 62.01,
    lon: 129.71,
    time_utc: '2015-07-09T12',
    tzOffset: 9,
    distanceKm: 540,
    source: 'University of Wyoming, архив радиозондирований',
    sourceUrl: 'https://weather.uwyo.edu/upperair/sounding.shtml',
    note:
      'Станция почти в 540 км к востоку-юго-востоку от Чаппанды. Для описания местной атмосферы над селом использовать с очень большой осторожностью.',
  },
  {
    id: 'snd-24959-0900',
    file: 'soundings.json',
    title: 'Якутск — 09.07.2015 00 UTC',
    kind: 'Реальный радиозонд',
    station: '24959',
    lat: 62.01,
    lon: 129.71,
    time_utc: '2015-07-09T00',
    tzOffset: 9,
    distanceKm: 540,
    source: 'University of Wyoming, архив радиозондирований',
    sourceUrl: 'https://weather.uwyo.edu/upperair/sounding.shtml',
    note: 'Ночной (по Якутску — утренний без даты) запуск, ~23:31 UTC 8 июля.',
  },
  {
    id: 'snd-24726-0900',
    file: 'soundings.json',
    title: 'Мирный — 09.07.2015 00 UTC',
    kind: 'Реальный радиозонд',
    station: '24726',
    lat: 62.53,
    lon: 113.86,
    time_utc: '2015-07-09T00',
    tzOffset: 9,
    distanceKm: 259,
    source: 'University of Wyoming, архив радиозондирований',
    sourceUrl: 'https://weather.uwyo.edu/upperair/sounding.shtml',
    note: 'Западнее Чаппанды, примерно 259 км. Рядом с трассой «Вилюй».',
  },
  {
    id: 'snd-31004-0912',
    file: 'soundings.json',
    title: 'Томмот (Алдан) — 09.07.2015 12 UTC',
    kind: 'Реальный радиозонд',
    station: '31004',
    lat: 58.61,
    lon: 125.36,
    time_utc: '2015-07-09T12',
    tzOffset: 9,
    distanceKm: 780,
    source: 'University of Wyoming, архив радиозондирований',
    sourceUrl: 'https://weather.uwyo.edu/upperair/sounding.shtml',
    note: 'Дальняя южная станция, приведена для контекста региональной обстановки.',
  },
  {
    id: 'snd-24641-0812',
    file: 'soundings.json',
    title: 'Витим — 08.07.2015 12 UTC',
    kind: 'Реальный радиозонд',
    station: '24641',
    lat: 63.76,
    lon: 121.61,
    time_utc: '2015-07-08T12',
    tzOffset: 9,
    distanceKm: 128,
    source: 'University of Wyoming, архив радиозондирований',
    sourceUrl: 'https://weather.uwyo.edu/upperair/sounding.shtml',
    note: 'Сутки до события — для оценки предшествующей обстановки.',
  },
  {
    id: 'snd-24641-1012',
    file: 'soundings.json',
    title: 'Витим — 10.07.2015 12 UTC',
    kind: 'Реальный радиозонд',
    station: '24641',
    lat: 63.76,
    lon: 121.61,
    time_utc: '2015-07-10T12',
    tzOffset: 9,
    distanceKm: 128,
    source: 'University of Wyoming, архив радиозондирований',
    sourceUrl: 'https://weather.uwyo.edu/upperair/sounding.shtml',
    note: 'Сутки после события — для оценки смены воздушной массы.',
  },
  {
    id: 'rea-0900',
    file: 'reanalysis_profile.json',
    title: 'Реанализ NCEP II, точка Чаппанды — 09.07.2015 00 UTC',
    kind: 'Модельный профиль (реанализ)',
    station: '63.75° с.ш. 120.00° в.д. (узел сетки 2.5°)',
    lat: 63.75,
    lon: 120.0,
    time_utc: '2015-07-09T00',
    tzOffset: 9,
    distanceKm: 66,
    source: 'NOAA PSL, NCEP Reanalysis II, 6-часовые поля',
    sourceUrl: 'https://psl.noaa.gov/data/gridded/data.ncep.reanalysis2.html',
    note:
      'Не радиозонд и не GFS. Это результат усвоения наблюдений в модели. Вертикальное разрешение — только стандартные изобарические поверхности.',
  },
  {
    id: 'rea-0906',
    file: 'reanalysis_profile.json',
    title: 'Реанализ NCEP II, точка Чаппанды — 09.07.2015 06 UTC',
    kind: 'Модельный профиль (реанализ)',
    station: '63.75° с.ш. 120.00° в.д. (узел сетки 2.5°)',
    lat: 63.75,
    lon: 120.0,
    time_utc: '2015-07-09T06',
    tzOffset: 9,
    distanceKm: 66,
    source: 'NOAA PSL, NCEP Reanalysis II, 6-часовые поля',
    sourceUrl: 'https://psl.noaa.gov/data/gridded/data.ncep.reanalysis2.html',
    note: 'Срок за 3 часа до предполагаемого начала разрушительной фазы (15:00 местного времени).',
  },
  {
    id: 'rea-0912',
    file: 'reanalysis_profile.json',
    title: 'Реанализ NCEP II, точка Чаппанды — 09.07.2015 12 UTC',
    kind: 'Модельный профиль (реанализ)',
    station: '63.75° с.ш. 120.00° в.д. (узел сетки 2.5°)',
    lat: 63.75,
    lon: 120.0,
    time_utc: '2015-07-09T12',
    tzOffset: 9,
    distanceKm: 66,
    source: 'NOAA PSL, NCEP Reanalysis II, 6-часовые поля',
    sourceUrl: 'https://psl.noaa.gov/data/gridded/data.ncep.reanalysis2.html',
    note: 'Срок 21:00 местного времени, то есть уже после прохождения явления.',
  },
]
