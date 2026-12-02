import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import Chronology from './pages/Chronology'
import Impacts from './pages/Impacts'
import Data from './pages/Data'
import Aerology from './pages/Aerology'
import Radiosondes from './pages/Radiosondes'
import Synoptic from './pages/Synoptic'
import Satellite from './pages/Satellite'
import MapPage from './pages/MapPage'
import Research from './pages/Research'
import Sources from './pages/Sources'
import Media from './pages/Media'
import { DataStatusNote } from './components/ui'

const nav = [
  { to: '/', label: 'Главная' },
  { to: '/chronology', label: 'Хронология' },
  { to: '/media', label: 'Фото и видео' },
  { to: '/impacts', label: 'Последствия' },
  { to: '/data', label: 'Данные' },
  { to: '/aerology', label: 'Аэрология' },
  { to: '/radiosondes', label: 'Радиозонды' },
  { to: '/synoptic', label: 'Синоптика' },
  { to: '/satellite', label: 'Спутник' },
  { to: '/map', label: 'Карта' },
  { to: '/research', label: 'Исследование' },
  { to: '/sources', label: 'Источники' },
]

export default function App() {
  const [open, setOpen] = useState(false)
  const loc = useLocation()

  useEffect(() => {
    setOpen(false)
    window.scrollTo({ top: 0 })
  }, [loc.pathname])

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-ink-700 bg-ink-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-2.5">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-accent-dim/60 bg-accent/10 text-accent">
              <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden>
                <path
                  d="M6 9h20M9 15h14M16 15c5 0 5 7 0 7-7 0-7 7 0 7"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-semibold uppercase tracking-[0.16em] text-slate-200">
                Чаппандинский смерч
              </span>
              <span className="block truncate text-[11px] text-slate-500">
                CHAPPANDA TORNADO · 9 ИЮЛЯ 2015 · ЯКУТИЯ
              </span>
            </span>
          </Link>
          <nav className="ml-auto hidden items-center gap-1 xl:flex">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === '/'}
                className={({ isActive }) =>
                  `rounded-md px-2 py-1.5 text-[12.5px] transition ${
                    isActive ? 'bg-accent/10 text-accent-soft' : 'text-slate-400 hover:text-slate-100'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <button
            className="btn ml-auto xl:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Меню разделов"
          >
            Разделы
          </button>
        </div>
        {open && (
          <div className="border-t border-ink-700 bg-ink-900 px-4 py-2 xl:hidden">
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
              {nav.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.to === '/'}
                  className={({ isActive }) =>
                    `rounded-md px-2 py-2 text-sm ${
                      isActive ? 'bg-accent/10 text-accent-soft' : 'text-slate-300'
                    }`
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chronology" element={<Chronology />} />
          <Route path="/media" element={<Media />} />
          <Route path="/impacts" element={<Impacts />} />
          <Route path="/data" element={<Data />} />
          <Route path="/aerology" element={<Aerology />} />
          <Route path="/radiosondes" element={<Radiosondes />} />
          <Route path="/synoptic" element={<Synoptic />} />
          <Route path="/satellite" element={<Satellite />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/research" element={<Research />} />
          <Route path="/sources" element={<Sources />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>

      <footer className="mt-10 border-t border-ink-700 bg-ink-950/70">
        <div className="mx-auto max-w-[1400px] px-4 py-6 text-xs leading-relaxed text-slate-500">
          <p className="mb-2">
            Проект — цифровой архив и научное досье. Все метеорологические величины получены из
            открытых архивов (University of Wyoming, NOAA PSL) и рассчитаны скриптами проекта; расчёты
            воспроизводимы.
          </p>
          <p className="mb-2">
            Исторические файлы GFS 0.25° за 2015 год получить не удалось: сервер RDA закрыт, THREDDS
            недоступен. Модельные поля на сайте — реанализ NCEP II, а не GFS. Это указано рядом с
            каждым таким материалом.
          </p>
          <p>Материалы СМИ и видео принадлежат их правообладателям и приведены со ссылками на оригинал.</p>
        </div>
      </footer>
      <DataStatusNote />
    </div>
  )
}
