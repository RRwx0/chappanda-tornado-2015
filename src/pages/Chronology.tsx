import { useState } from 'react'
import { PageHead, Panel, Badge, SourceLink } from '../components/ui'
import { timeline } from '../lib/timeline'
import { sources } from '../lib/sources'

export default function Chronology() {
  const [only, setOnly] = useState<'all' | TimelineKind>('all')
  const items = timeline.filter((t) => only === 'all' || t.confidence === only)

  return (
    <>
      <PageHead
        eyebrow="Хронология · UTC и местное время (UTC+9)"
        title="Как развивалось событие"
        lead={
          <>
            Точных минут в открытых источниках почти нет: единственная первичная публикация говорит «днём».
            Поэтому часть отметок — рабочая оценка, и она помечена. Белых пятен больше, чем подтверждённых
            деталей, и это часть вывода, а не недостаток сайта.
          </>
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {(['all', 'установлено', 'по свидетельствам', 'предположительно', 'не установлено'] as const).map((k) => (
          <button key={k} onClick={() => setOnly(k as typeof only)} className={`btn ${only === k ? 'btn-active' : ''}`}>
            {k === 'all' ? 'Всё' : k}
          </button>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Panel>
          <ol className="space-y-5">
            {items.map((t) => {
              const src = sources.find((s) => s.id === t.sourceId)
              return (
                <li key={t.id} className="grid grid-cols-[92px_1fr] gap-3">
                  <div className="pt-0.5 text-right">
                    <div className="mono text-[12px] text-accent-soft">{t.local ?? '—'}</div>
                    <div className="mono text-[11px] text-slate-500">
                      {t.utc ? `${t.utc.replace('T', ' ')} UTC` : 'UTC не установлен'}
                    </div>
                  </div>
                  <div className="border-l border-ink-600 pl-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-medium text-slate-100">{t.title}</span>
                      <Badge kind={t.confidence} />
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-slate-300">{t.text}</p>
                    {src && (
                      <div className="mt-1 text-[12px]">
                        <SourceLink href={src.url}>{src.publisher}</SourceLink>
                        <span className="text-slate-500"> — {src.title}</span>
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </Panel>

        <div className="space-y-4">
          <Panel title="График суток 9 июля (местное время)">
            <svg viewBox="0 0 360 150" className="w-full" role="img">
              <title>Распределение события по часам</title>
              {Array.from({ length: 13 }, (_, i) => i * 2).map((h) => (
                <g key={h}>
                  <line x1={20 + h * 12.6} x2={20 + h * 12.6} y1={20} y2={110} stroke="#1b2536" />
                  <text x={20 + h * 12.6} y={124} fontSize="8" fill="#7d8ea6" textAnchor="middle">
                    {h}
                  </text>
                </g>
              ))}
              <rect x={20 + 15 * 12.6} y={30} width={3 * 12.6} height={80} fill="#ffb547" opacity="0.18" rx="3" />
              <text x={20 + 15 * 12.6 + 2} y={22} fontSize="8.5" fill="#ffb547">
                разрушительная фаза (оценка)
              </text>
              <text x={20} y={142} fontSize="8" fill="#7d8ea6">
                часы местного времени, 0…24
              </text>
            </svg>
            <p className="mt-2 text-[12px] leading-relaxed text-slate-500">
              Полоса 15:00–18:00 — не измеренный интервал, а рабочая оценка по словам «днём» и
              сообщениям о продолжительности. Реальных временных меток в источниках нет.
            </p>
          </Panel>

          <Panel title="Чего хронология не содержит">
            <ul className="space-y-1.5 text-[13px] leading-relaxed text-slate-300">
              <li>• времени появления воронки и её исчезновения;</li>
              <li>• начала и конца восстановительных работ (кроме упоминания «ведутся»);</li>
              <li>• официальных актов о размере ущерба;</li>
              <li>• обстоятельств эвакуации и пострадавших среди людей — по сообщениям, жертв нет.</li>
            </ul>
          </Panel>
        </div>
      </div>
    </>
  )
}

type TimelineKind = 'установлено' | 'по свидетельствам' | 'предположительно' | 'не установлено'
