export type Category =
  | 'official'
  | 'news'
  | 'photo'
  | 'video'
  | 'eyewitness'
  | 'meteo'
  | 'satellite'
  | 'science'
  | 'archive'
  | 'other'

export interface SourceEntry {
  id: string
  title: string
  url: string
  publisher: string
  publishedAt: string
  eventDate?: string
  summary: string
  category: Category
  reliability: 'высокая' | 'средняя' | 'низкая' | 'не оценена'
  originalAvailable: 'доступен' | 'частично' | 'недоступен' | 'не проверялось'
  note?: string
}

export interface SndIndex {
  sbcape: number
  sbcin: number
  mlcape: number
  mlcin: number
  mucape: number
  mucin: number
  mu_start_p: number
  mu_start_t: number
  mu_start_td: number
  lcl_p: number
  lfc_p: number | null
  el_p: number | null
  lcl_z: number | null
  lfc_z: number | null
  el_z: number | null
  li: number
  k_index: number
  total_totals: number
  showalter: number | null
  shear_0_1: number
  shear_0_3: number
  shear_0_6: number
  srh_0_1: number
  srh_0_3: number
  mean_wind_0_6: number
  storm_u: number
  storm_v: number
  z_0c: number | null
  z_m20c: number | null
  sfc_p: number
  sfc_t: number
  sfc_td: number
}

export interface SndLevel {
  p: number
  z: number | null
  t: number | null
  td: number | null
  rh: number | null
  dir: number | null
  spd: number | null
  u: number | null
  v: number | null
}

export interface ParcelCurve {
  p: number[]
  t: number[]
  lcl_p: number
}

export interface Sounding {
  station: string
  station_name: string
  lat: number
  lon: number
  time_utc: string
  distance_km: number
  profiles: { ml: ParcelCurve; mu: ParcelCurve }
  indices: SndIndex
  levels: SndLevel[]
}

export interface ReanalLevel {
  p: number
  t: number
  td: number
  rh: number
  z: number
  omega: number
  u: number
  v: number
}

export interface ReanalProfile {
  time_utc: string
  grid: [number, number]
  levels: ReanalLevel[]
}

export interface SurfaceRow {
  time_utc: string
  mslp?: number
  prwtr?: number
  t2m?: number
  u10?: number
  v10?: number
  prate?: number
  pres?: number
  spd10?: number
  dir10?: number
}

export interface MapField {
  title: string
  unit: string
  data?: (number | null)[][]
  u?: (number | null)[][]
  v?: (number | null)[][]
}

export interface MapFrame {
  time_utc: string
  lat: number[]
  lon: number[]
  fields: Record<string, MapField>
}

export interface CirculationFrame {
  time_utc: string
  levels: Record<
    string,
    { lat: number[]; lon: number[]; vorticity: number[][]; divergence: number[][] }
  >
}
