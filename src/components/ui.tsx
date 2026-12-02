import type { ReactNode } from 'react'

export function DataStatusNote() {
  return null
}

export function PageHead(props: { eyebrow: string; title: string; lead?: ReactNode }) {
  return (
    <div className="mb-6">
      <div className="label mb-1 text-accent/80">{props.eyebrow}</div>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-100 sm:text-[28px]">{props.title}</h1>
      {props.lead && <div className="mt-2 max-w-4xl text-sm leading-relaxed text-slate-400">{props.lead}</div>}
    </div>
  )
}

export function Panel(props: { title?: string; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`panel ${props.className ?? ''}`}>
      {(props.title || props.right) && (
        <div className="panel-head">
          {props.title && <h2 className="text-sm font-semibold text-slate-200">{props.title}</h2>}
          {props.right}
        </div>
      )}
      <div className="p-4">{props.children}</div>
    </section>
  )
}

const badgeStyles: Record<string, string> = {
  установлено: 'border-ok/30 bg-ok/10 text-ok',
  вероятно: 'border-accent/30 bg-accent/10 text-accent-soft',
  'по свидетельствам': 'border-warn/30 bg-warn/10 text-warn',
  предположительно: 'border-warn/30 bg-warn/10 text-warn',
  'не подтверждено': 'border-danger/30 bg-danger/10 text-danger',
  'не установлено': 'border-ink-600 bg-ink-800 text-slate-400',
}

export function Badge({ kind, children }: { kind: string; children?: ReactNode }) {
  const cls = badgeStyles[kind] ?? 'border-ink-600 bg-ink-800 text-slate-300'
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] ${cls}`}>
      {children ?? kind}
    </span>
  )
}

export function Stat(props: { label: string; value: ReactNode; unit?: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-ink-700 bg-ink-900/70 p-3">
      <div className="label">{props.label}</div>
      <div className="mt-1 flex items-baseline gap-1">
        <span className="mono text-xl text-slate-100">{props.value}</span>
        {props.unit && <span className="text-xs text-slate-500">{props.unit}</span>}
      </div>
      {props.hint && <div className="mt-1 text-[11px] leading-snug text-slate-500">{props.hint}</div>}
    </div>
  )
}

export function Warning({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-warn/30 bg-warn/[0.06] p-3 text-[13px] leading-relaxed text-slate-300">
      <div className="mb-1 font-semibold text-warn">{title}</div>
      {children}
    </div>
  )
}

export function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="text-accent-soft underline decoration-accent/30 underline-offset-2 hover:decoration-accent"
    >
      {children}
    </a>
  )
}
