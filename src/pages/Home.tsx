import { Link } from 'react-router-dom'
import { Panel, Badge, SourceLink } from '../components/ui'
import { timeline } from '../lib/timeline'
import { videos } from '../lib/media'
import { sources } from '../lib/sources'
import { soundingsInfo } from '../lib/soundingConfig'
import { Stat } from '../components/ui'

const nav_cards = [
  { to: '/chronology', title: 'Хронология', text: 'Восстановленный ход события: от жаркого 8 июля до публикации видео 13 июля.' },
  { to: '/media', title: 'Фото и видео', text: 'Единственная первичная запись с атрибуцией и честный статус остальных материалов.' },
  { to: '/impacts', title: 'Последствия', text: 'Предварительные данные о разрушениях и противоречия между источниками.' },
  { to: '/data', title: 'Данные', text: 'Реанализ NCEP II: поля, профили, карты. И причины, по которым нет GFS.' },
  { to: '/aerology', title: 'Аэрология', text: 'Skew-T, годограф, индексы неустойчивости с методикой и ограничениями.' },
  { to: '/radiosondes', title: 'Радиозонды', text: 'Реальные запуски в Витиме, Якутске, Мирном, Томмоте.' },
  { to: '/synoptic', title: 'Синоптика', text: 'Барические системы, адвекция, вертикальная структура над Якутией.' },
  { to: '/satellite', title: 'Спутник', text: 'Честный отчёт: снимков за 9 июля 2015 года получить не удалось.' },
  { to: '/map', title: 'Карта', text: 'Село, повреждённые объекты, станции; траектория не строится без данных.' },
  { to: '/research', title: 'Исследование', text: 'Что доказуемо, что предполагается, что неизвестно.' },
  { to: '/sources', title: 'Источники', text: 'Полный реестр с оценкой надёжности и доступности оригинала.' },
]

export default function Home() {
  const v = videos[0]
  const firstSnd = soundingsInfo[0]
  return (
    <>
      <section className="mb-6 overflow-hidden rounded-2xl border border-ink-700 bg-gradient-to-br from-[#0d1a2b] via-[#0b1420] to-[#0a0f18]">
        <div className="grid gap-6 p-6 lg:grid-cols-[1.35fr_1fr] lg:p-8">
          <div>
            <div className="label mb-3 text-accent/80">Нюрбинский район · Республика Саха (Якутия)</div>
            <h1 className="text-3xl font-semibold leading-tight tracking-tight text-slate-100 sm:text-[42px]">
              ЧАППАНДИНСКИЙ СМЕРЧ
              <span className="mt-1 block text-xl font-normal text-slate-400 sm:text-2xl">9 июля 2015 года</span>
            </h1>
            <p className="mt-2 text-[12px] uppercase tracking-[0.22em] text-slate-500">
              Chappanda tornado — July 9, 2015
            </p>
            <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-slate-300">
              Днём 9 июля 2015 года через село Чаппанда Нюрбинского улуса прошёл вихрь, сорвавший крыши
              домов и детского сада, обрушивший линии электропередачи и поваливший деревья. Съёмка со
              смартфона зафиксировала срыв крыши детского сада — это единственная первичная видеозапись
              события, доступная в открытых источниках. Этот сайт собирает всё, что удалось найти, и
              отдельно маркирует всё, что не удалось.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/chronology" className="btn btn-active">
                Хронология
              </Link>
              <Link to="/aerology" className="btn">
                Аэрология и Skew-T
              </Link>
              <Link to="/media" className="btn">
                Видео очевидца
              </Link>
              <Link to="/sources" className="btn">
                Реестр источников
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 self-start">
            <Stat label="Дата события" value="09.07.2015" hint="Республика Саха (Якутия), Нюрбинский улус" />
            <Stat label="Время (оценка)" value="днём" hint="Точное время в СМИ не указано; 15:00 — рабочая оценка" />
            <Stat label="Повреждено домов" value="14" hint="Предварительные данные прессы; жертв нет" />
            <Stat label="Клуб «Дьо5ур»" value="купольная крыша" hint="Стеклянная кровля уничтожена" />
            <Stat label="Детский сад" value="крыша сорвана" hint="Зафиксировано на видео" />
            <Stat label="ЛЭП / столбы связи" value="15 / 3" hint="По данным SakhaPress" />
          </div>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <Panel title="Ключевая первичная видеозапись" right={<Badge kind="вероятно">автор не установлен</Badge>}>
          <div className="grid gap-4 md:grid-cols-[260px_1fr]">
            <a href={v.url} target="_blank" rel="noreferrer" className="group block">
              <img
                src="./img/video-yakutskru.jpg"
                alt="Превью видеозаписи yakutsk.ru: смерч в Нюрбинском районе"
                className="w-full rounded-lg border border-ink-700 object-cover transition group-hover:border-accent-dim"
              />
            </a>
            <div className="text-[13.5px] leading-relaxed text-slate-300">
              <div className="font-semibold text-slate-100">{v.title}</div>
              <div className="mt-1 text-[12px] text-slate-500">
                YouTube · канал yakutsk.ru · опубликовано в июле 2015, встроено в статью SakhaPress 13.07.2015
              </div>
              <p className="mt-2">{v.description}</p>
              <p className="mt-2 text-[12px] text-slate-500">
                Доступ к самому ролику и к странице SakhaPress проверен; встраивание видеосервисов в
                проект не выполняется — воспроизведение через официальную ссылку.
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                <SourceLink href={v.url}>Смотреть на YouTube</SourceLink>
                <SourceLink href="https://sakhapress.ru/archives/199794">Статья SakhaPress</SourceLink>
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="Что известно достоверно, а что — нет">
          <ul className="space-y-2 text-[13px] leading-relaxed text-slate-300">
            <li>
              <Badge kind="установлено">факт</Badge> 9 июля 2015 года в Чаппанде зафиксирован сильный
              вихрь с повреждением зданий и ЛЭП; есть видео со срывом крыши детского сада.
            </li>
            <li>
              <Badge kind="установлено">факт</Badge> Данные радиозонда Витима в 12 UTC показывают
              неустойчивую массу: SBCAPE ≈ 1715 Дж/кг, сдвиг 0–6 км ≈ 8,2 м/с.
            </li>
            <li>
              <Badge kind="по свидетельствам">свидетельства</Badge> «Более трёх часов», «диаметр более
              100 м», «раз в пять лет» — слова местных жителей и журналиста, без измерений.
            </li>
            <li>
              <Badge kind="не установлено">неизвестно</Badge> Точное время, координаты и длина трассы
              смерча, интенсивность по шкале EF, тип грозовой ячейки.
            </li>
            <li>
              <Badge kind="не подтверждено">нет данных</Badge> Исторические GFS-файлы и спутниковые
              снимки за 9 июля 2015 года через доступные архивы получить не удалось.
            </li>
          </ul>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Panel
          title="Хронология — коротко"
          right={
            <Link to="/chronology" className="text-[12px] text-accent-soft hover:underline">
              полностью →
            </Link>
          }
        >
          <ol className="relative space-y-3 border-l border-ink-600 pl-4">
            {timeline.slice(0, 6).map((t) => (
              <li key={t.id} className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-accent" />
                <div className="mono text-[11.5px] text-slate-500">
                  {t.local ?? 'время не установлено'} · {t.utc ? `${t.utc.replace('T', ' ')} UTC` : 'UTC —'}
                </div>
                <div className="text-[13.5px] font-medium text-slate-200">{t.title}</div>
                <p className="text-[12.5px] leading-relaxed text-slate-400">{t.text}</p>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel title="Разделы архива">
          <div className="grid gap-2 sm:grid-cols-2">
            {nav_cards.map((c) => (
              <Link
                key={c.to}
                to={c.to}
                className="rounded-lg border border-ink-700 bg-ink-900/60 p-3 transition hover:border-accent-dim/70 hover:bg-ink-800"
              >
                <div className="text-[13.5px] font-medium text-slate-200">{c.title}</div>
                <div className="mt-0.5 text-[12px] leading-snug text-slate-500">{c.text}</div>
              </Link>
            ))}
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Panel title="Ближайшее радиозондирование">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Станция" value="24641" hint="Витим, ≈128 км от Чаппанды" />
            <Stat label="Срок" value="09.07 12 UTC" hint="21:00 по Якутску, после прохождения" />
            <Stat label="SBCAPE" value="1715" unit="Дж/кг" hint="Расчёт проекта по данным UWyo" />
            <Stat label="Сдвиг 0–6 км" value="8,2" unit="м/с" hint="Пограничный, не суперячеечный" />
          </div>
          <p className="mt-3 text-[12.5px] leading-relaxed text-slate-400">
            {firstSnd.note} Подробности и ограничения — в разделе{' '}
            <Link to="/aerology" className="text-accent-soft hover:underline">
              «Аэрология»
            </Link>
            .
          </p>
        </Panel>

        <Panel title="Состояние источника данных">
          <div className="space-y-2 text-[13px] leading-relaxed text-slate-300">
            <p>Всего в реестре {sources.length} записей: пресса, видео, реестры, архивы метеоданных.</p>
            <p>
              <Badge kind="установлено">доступно</Badge> радиозондирования UWyo и реанализ NCEP II скачаны
              и лежат в проекте (<code className="text-slate-400">data/</code>, <code className="text-slate-400">src/data/</code>).
            </p>
            <p>
              <Badge kind="не установлено">недоступно</Badge> GFS 2015 (RDA), спутниковые снимки за дату,
              официальные документы комиссии по ущербу.
            </p>
            <p className="text-[12px] text-slate-500">
              Если вы располагаете оригинальными фотографиями или документами — они должны быть
              добавлены только с подтверждением происхождения и даты.
            </p>
          </div>
        </Panel>
      </div>
    </>
  )
}
