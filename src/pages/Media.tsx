import { PageHead, Panel, Badge, SourceLink, Warning } from '../components/ui'
import { photos, videos } from '../lib/media'

export default function Media() {
  return (
    <>
      <PageHead
        eyebrow="Фото- и видеоархив"
        title="Что действительно есть"
        lead={
          <>
            Поиск по российским и региональным СМИ, соцсетям и видеоархивам дал одну достоверно
            идентифицируемую первичную видеозапись. Фотографии смерча «из Нюрбы», о которых пишет
            SakhaPress, в доступных архивах найти не удалось: пресса 2015 года упоминает их, но не
            публикует ни сами файлы, ни страницы-источники.
          </>
        }
      />

      <div className="mb-4">
        <Warning title="Принцип отбора">
          В галерею не помещается ни одно изображение, происхождение и дата которого не подтверждены.
          Пустая галерея честнее, чем галерея чужих смерчей. Изображения не генерировались и не
          дорисовывались.
        </Warning>
      </div>

      <h2 className="mb-2 text-lg font-semibold text-slate-200">Видеозаписи</h2>
      <div className="space-y-4">
        {videos.map((v) => (
          <Panel
            key={v.id}
            title={v.title}
            right={<Badge kind={v.confidence === 'подтверждено' ? 'установлено' : v.confidence} />}
          >
            <div className="grid gap-4 md:grid-cols-[260px_1fr]">
              {v.embedUrl ? (
                <a href={v.url} target="_blank" rel="noreferrer" className="block">
                  <img
                    src="./img/video-yakutskru.jpg"
                    alt={`Превью: ${v.title}`}
                    className="w-full rounded-lg border border-ink-700"
                  />
                  <div className="mt-1 text-[11.5px] text-slate-500">
                    Превью видео · правообладатель — канал {v.author ?? v.source}
                  </div>
                </a>
              ) : (
                <div className="grid h-[150px] place-items-center rounded-lg border border-dashed border-ink-600 text-[12px] text-slate-500">
                  Встраивание не подтверждено
                </div>
              )}
              <div className="text-[13px] leading-relaxed text-slate-300">
                <dl className="grid grid-cols-[132px_1fr] gap-y-1">
                  <dt className="text-slate-500">Источник</dt>
                  <dd>{v.source}</dd>
                  <dt className="text-slate-500">Публикация</dt>
                  <dd>{v.publishedAt ?? 'не установлена'}</dd>
                  <dt className="text-slate-500">Съёмка</dt>
                  <dd>{v.shotTime ?? 'не установлено'}</dd>
                  <dt className="text-slate-500">Длительность</dt>
                  <dd>{v.duration ?? 'не установлена'}</dd>
                  <dt className="text-slate-500">Автор</dt>
                  <dd>{v.author ?? 'не установлен'}</dd>
                </dl>
                <p className="mt-2">{v.description}</p>
                {v.note && <p className="mt-1 text-[12px] text-slate-500">{v.note}</p>}
                <div className="mt-2">
                  <SourceLink href={v.url}>Открыть оригинал</SourceLink>
                </div>
              </div>
            </div>
          </Panel>
        ))}
      </div>

      <h2 className="mb-2 mt-6 text-lg font-semibold text-slate-200">Фотоматериалы</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {photos.map((p) => (
          <Panel key={p.id} title={p.title} right={<Badge kind={p.confidence} />}>
            {p.image ? (
              <a href={p.sourceUrl} target="_blank" rel="noreferrer">
                <img
                  src={p.image}
                  alt={p.title}
                  className="w-full rounded-lg border border-ink-700 object-cover"
                />
              </a>
            ) : (
              <div className="grid h-[180px] place-items-center rounded-lg border border-dashed border-ink-600 text-[12px] text-slate-500">
                Изображение не воспроизводится
              </div>
            )}
            <dl className="mt-3 grid grid-cols-[118px_1fr] gap-y-1 text-[12.5px]">
              <dt className="text-slate-500">Источник</dt>
              <dd className="text-slate-300">{p.source}</dd>
              <dt className="text-slate-500">Публикация</dt>
              <dd className="text-slate-300">{p.publishedAt ?? '—'}</dd>
              <dt className="text-slate-500">Съёмка</dt>
              <dd className="text-slate-300">{p.shotDate ?? '—'}</dd>
              <dt className="text-slate-500">Место</dt>
              <dd className="text-slate-300">{p.place ?? '—'}</dd>
              <dt className="text-slate-500">До Чаппанды</dt>
              <dd className="text-slate-300">{p.distanceKm ?? '—'}</dd>
            </dl>
            <p className="mt-2 text-[12.5px] leading-relaxed text-slate-400">{p.description}</p>
            {p.extra && <p className="mt-1 text-[12px] leading-relaxed text-slate-500">{p.extra}</p>}
          </Panel>
        ))}

        <Panel title="Фотоальбом с места события">
          <div className="grid h-[180px] place-items-center rounded-lg border border-dashed border-ink-600 px-4 text-center text-[12.5px] leading-relaxed text-slate-500">
            Оригинальные фотографии разрушений и воронки в открытых источниках не найдены.
            <br />
            Пресса 2015 года ссылается на снимки «из Нюрбы», но файлов и страниц-источников не сохранилось.
          </div>
        </Panel>
      </div>

      <div className="mt-4">
        <Panel title="Где ещё искали">
          <ul className="grid gap-2 text-[13px] leading-relaxed text-slate-300 sm:grid-cols-2">
            <li>
              • <SourceLink href="https://sakhapress.ru/archives/199794">SakhaPress</SourceLink> — статья
              от 13.07.2015, видео, сведения о повреждениях; встроенных фото нет.
            </li>
            <li>
              • <SourceLink href="https://vk.ru/wall-46234135_25339">ВКонтакте, «Новости Якутска»</SourceLink> —
              перепост видео, комментарии очевидцев.
            </li>
            <li>• Поиск по картиночным индексам с географическими вариантами названия села и района.</li>
            <li>• TikTok и RuTube — преимущественно вторичные перемонтажи, происхождение не устанавливается.</li>
          </ul>
        </Panel>
      </div>
    </>
  )
}
