import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Badge } from './ui'

/** Координаты населённых пунктов — по открытым картографическим данным.
 * Объекты внутри села — приблизительно, по реестровому адресу (см. попапы). */
const CHAPPANDA: [number, number] = [63.8, 118.9]
const NYURBA: [number, number] = [63.284, 118.36]

interface Pt {
  pos: [number, number]
  name: string
  desc: string
  layer: 'damage' | 'photo' | 'station' | 'town'
  precision: 'точные координаты населённого пункта' | 'приблизительно' | 'по данным реестра'
}

const points: Pt[] = [
  {
    pos: CHAPPANDA,
    name: 'с. Чаппанда',
    desc: 'Административный центр Чаппандинского наслега. Координаты села — по открытым картографическим данным.',
    layer: 'town',
    precision: 'точные координаты населённого пункта',
  },
  {
    pos: NYURBA,
    name: 'г. Нюрба',
    desc: 'Районный центр. По SakhaPress — около 24 км от села; по Википедии — примерно 17 км по прямой. Снимки смерча, по тексту публикации, делались из Нюрбы.',
    layer: 'town',
    precision: 'точные координаты населённого пункта',
  },
  {
    pos: [63.803, 118.893],
    name: 'Клуб «Дьо5ур» (приблизительно)',
    desc: 'Информационно-культурный центр. По SakhaPress уничтожена стеклянная купольная крыша. Адрес по реестру: ул. Октябрьская, 4. Точка внутри села условная.',
    layer: 'damage',
    precision: 'по данным реестра',
  },
  {
    pos: [63.806, 118.896],
    name: 'Детский сад (приблизительно)',
    desc: 'На видео сорвана крыша детского сада. Реестровый адрес дошкольного учреждения — ул. Октябрьская, 4. Точное положение здания по документам не установлено.',
    layer: 'damage',
    precision: 'по данным реестра',
  },
  {
    pos: [63.7985, 118.885],
    name: 'Место съёмки видео (приблизительно)',
    desc: 'Съёмка велась «непосредственно в эпицентре» по тексту SakhaPress. Точное место и направление камеры неизвестны — маркер условный, в центре села.',
    layer: 'photo',
    precision: 'приблизительно',
  },
  {
    pos: [63.76, 121.61],
    name: 'Аэрологическая станция Витим (24641)',
    desc: 'Ближайший к Чаппанде радиозонд с доступными данными за 9 июля 2015 года. Около 128 км от села.',
    layer: 'station',
    precision: 'точные координаты населённого пункта',
  },
  {
    pos: [62.53, 113.86],
    name: 'Аэрологическая станция Мирный (24726)',
    desc: 'Около 259 км к западу от Чаппанды. Данные за 00 UTC 9 июля.',
    layer: 'station',
    precision: 'точные координаты населённого пункта',
  },
  {
    pos: [62.01, 129.71],
    name: 'Аэрологическая станция Якутск (24959)',
    desc: 'Около 540 км от села. Используется только для регионального контекста.',
    layer: 'station',
    precision: 'точные координаты населённого пункта',
  },
]

const layerLabels: Record<Pt['layer'], string> = {
  town: 'Населённые пункты',
  damage: 'Места повреждений',
  photo: 'Места съёмки',
  station: 'Метеорологические станции',
}

const COLORS: Record<Pt['layer'], string> = {
  town: '#4cc4ff',
  damage: '#ff5c5c',
  photo: '#ffb547',
  station: '#5ee0a0',
}

/** Подложки: собственная SVG-схема (работает офлайн) и внешние тайлы. */
const BASE_OFFLINE =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256">
    <rect width="256" height="256" fill="#0b111b"/>
    <g stroke="#152033" stroke-width="1">
      ${Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="${i * 32}" x2="256" y2="${i * 32}"/>`).join('')}
      ${Array.from({ length: 8 }, (_, i) => `<line x1="${i * 32}" y1="0" x2="${i * 32}" y2="256"/>`).join('')}
    </g>
    <path d="M0 210 C60 190 120 225 256 200" stroke="#1b3350" stroke-width="2" fill="none"/>
    <path d="M170 0 C150 70 210 120 190 256" stroke="#1b3350" stroke-width="2" fill="none"/>
  </svg>`)

export function EventMap() {
  const ref = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const groupsRef = useRef<Record<string, L.LayerGroup> | null>(null)
  const [visible, setVisible] = useState<Record<string, boolean>>({
    town: true,
    damage: true,
    photo: true,
    station: true,
  })
  const [base, setBase] = useState<'offline' | 'osm' | 'sat'>('offline')

  useEffect(() => {
    if (!ref.current || mapRef.current) return
    const map = L.map(ref.current, { zoomControl: true, attributionControl: true }).setView(CHAPPANDA, 6)
    mapRef.current = map
    const groups: Record<string, L.LayerGroup> = {}
    for (const key of Object.keys(layerLabels)) groups[key] = L.layerGroup().addTo(map)
    groupsRef.current = groups
    for (const p of points) {
      L.circleMarker(p.pos, {
        radius: 7,
        color: COLORS[p.layer],
        weight: 2,
        fillColor: COLORS[p.layer],
        fillOpacity: 0.4,
      })
        .bindPopup(
          `<div style="font-family:Inter,sans-serif;color:#0b111b;max-width:240px">
            <b>${p.name}</b><br/><span style="font-size:11px;color:#43536b">${layerLabels[p.layer]} · ${p.precision}</span>
            <p style="margin:6px 0 0;font-size:12px;line-height:1.4">${p.desc}</p>
          </div>`,
        )
        .bindTooltip(p.name, { direction: 'top', offset: [0, -6] })
        .addTo(groups[p.layer])
    }
    L.polyline([CHAPPANDA, NYURBA], { color: '#4cc4ff', dashArray: '4 6', weight: 1.5, opacity: 0.8 })
      .bindPopup('Чаппанда — Нюрба: ≈17 км по прямой (Википедия), «24 км» в публикации SakhaPress.')
      .addTo(groups.town)
    return () => {
      map.remove()
      mapRef.current = null
      groupsRef.current = null
    }
  }, [])

  const baseLayers = useMemo(
    () => ({
      offline: L.tileLayer(BASE_OFFLINE, { attribution: 'Схематичная подложка проекта', maxZoom: 12 }),
      osm: L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap, &copy; CARTO',
        maxZoom: 18,
      }),
      sat: L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics', maxZoom: 18 },
      ),
    }),
    [],
  )

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const layer = baseLayers[base]
    layer.addTo(map)
    return () => {
      map.removeLayer(layer)
    }
  }, [base, baseLayers])

  useEffect(() => {
    const g = groupsRef.current
    const map = mapRef.current
    if (!g || !map) return
    for (const [key, group] of Object.entries(g)) {
      if (visible[key]) {
        if (!map.hasLayer(group)) group.addTo(map)
      } else if (map.hasLayer(group)) {
        map.removeLayer(group)
      }
    }
  }, [visible])

  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_280px]">
      <div className="panel overflow-hidden">
        <div ref={ref} className="h-[520px] w-full" />
      </div>
      <div className="panel space-y-4 p-4">
        <div>
          <div className="label mb-2">Подложка</div>
          <div className="flex flex-wrap gap-2">
            <button className={`btn ${base === 'offline' ? 'btn-active' : ''}`} onClick={() => setBase('offline')}>
              Схема
            </button>
            <button className={`btn ${base === 'osm' ? 'btn-active' : ''}`} onClick={() => setBase('osm')}>
              Карта
            </button>
            <button className={`btn ${base === 'sat' ? 'btn-active' : ''}`} onClick={() => setBase('sat')}>
              Спутник
            </button>
          </div>
          <p className="mt-2 text-[11.5px] leading-snug text-slate-500">
            «Схема» хранится в проекте и работает без интернета. «Карта» и «Спутник» подгружаются из
            открытых тайловых сервисов.
          </p>
        </div>
        <div>
          <div className="label mb-2">Слои</div>
          <div className="space-y-1.5">
            {Object.entries(layerLabels).map(([key, label]) => (
              <label key={key} className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={visible[key]}
                  onChange={(e) => setVisible((v) => ({ ...v, [key]: e.target.checked }))}
                  className="h-4 w-4 accent-sky-400"
                />
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[key as Pt['layer']] }} />
                {label}
              </label>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-ink-700 bg-ink-900/70 p-3 text-[12px] leading-relaxed text-slate-400">
          <Badge kind="вероятно">траектория не восстановлена</Badge>
          <p className="mt-2">
            Достоверных координат начала и конца пути воронки в открытых источниках нет. Линия
            Чаппанда — Нюрба показывает только расстояние между населёнными пунктами, а не путь смерча.
          </p>
        </div>
      </div>
    </div>
  )
}
