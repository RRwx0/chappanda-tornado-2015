import { useMemo, useState } from 'react'
import { PageHead, Panel, Badge, SourceLink } from '../components/ui'
import { categoryLabels, sources } from '../lib/sources'
import type { Category } from '../lib/types'

const cats = Object.keys(categoryLabels) as Category[]

export default function Sources() {
  const [cat, setCat] = useState<'all' | Category>('all')
  const [q, setQ] = useState('')
  const list = useMemo(
    () =>
      sources.filter(
        (s) =>
          (cat === 'all' || s.category === cat) &&
          (q.trim() === '' ||
            (s.title + s.publisher + s.summary).toLowerCase().includes(q.trim().toLowerCase())),
      ),
    [cat, q],
  )

  const counts = useMemo(() => {
    const m = new Map<string, number>()
    sources.forEach((s) => m.set(categoryLabels[s.category], (m.get(categoryLabels[s.category]) ?? 0) + 1))
    return m
  }, [])

  return (
    <>
      <PageHead
        eyebrow="Архив источников"
        title={`Реестр: ${sources.length} записей`}
        lead={
          <>
            Каждая запись — реальная публикация, страница реестра или архив. Оценка надёжности отражает,
            насколько сведения подтверждены, а не качество издания.
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          type="text"
          placeholder="Поиск по названию, изданию, описанию"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full max-w-sm"
        />
        <button onClick={() => setCat('all')} className={`btn ${cat === 'all' ? 'btn-active' : ''}`}>
          Все ({sources.length})
        </button>
        {cats
          .filter((c) => counts.get(categoryLabels[c]))
          .map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`btn ${cat === c ? 'btn-active' : ''}`}>
              {categoryLabels[c]} ({counts.get(categoryLabels[c])})
            </button>
          ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {list.map((s) => (
          <Panel key={s.id} className="h-full">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-[14px] font-medium leading-snug text-slate-100">{s.title}</h3>
              <Badge kind={s.reliability === 'высокая' ? 'установлено' : s.reliability === 'средняя' ? 'вероятно' : 'по свидетельствам'}>
                надёжность: {s.reliability}
              </Badge>
            </div>
            <div className="mt-1 text-[12px] text-slate-500">
              {s.publisher} · {s.publishedAt}
              {s.eventDate ? ` · событие: ${s.eventDate}` : ''}
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-slate-300">{s.summary}</p>
            {s.note && <p className="mt-1.5 text-[12px] leading-relaxed text-slate-500">{s.note}</p>}
            <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px]">
              <SourceLink href={s.url}>Открыть источник</SourceLink>
              <span className="text-slate-500">
                {categoryLabels[s.category]} · оригинал: {s.originalAvailable}
              </span>
            </div>
          </Panel>
        ))}
      </div>

      {!list.length && (
        <Panel>
          <p className="text-[13px] text-slate-400">Ничего не найдено по выбранным условиям.</p>
        </Panel>
      )}

      <div className="mt-6">
        <Panel title="Что в реестре отсутствует">
          <ul className="space-y-1.5 text-[13px] leading-relaxed text-slate-300">
            <li>• официальные акты межведомственной комиссии по ущербу;</li>
            <li>• оригинальные фотографии смерча «из Нюрбы»;</li>
            <li>• спутниковые снимки за 9 июля 2015 года;</li>
            <li>• история погоды ближайшей метеостанции (Нюрба/Чаппанда);</li>
            <li>• радарные данные.</li>
          </ul>
          <p className="mt-2 text-[12px] text-slate-500">
            Эти материалы добавляются только при подтверждении даты, места и происхождения; до этого
            раздел честно пуст.
          </p>
        </Panel>
      </div>
    </>
  )
}
