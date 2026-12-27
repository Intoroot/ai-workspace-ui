import type { ReactNode } from 'react'
import type { PreviewKind } from '../../data/prompts'
import { cx } from '../../lib/utils'

const Bar = ({ className }: { className: string }) => <span className={cx('block h-1.5 rounded-full', className)} />

/** Small drawings of the answer each prompt leads to: a diff, a chart, a schedule, a letter. */
const previews: Record<PreviewKind, ReactNode> = {
  code: (
    <div className="space-y-2">
      <div className="flex gap-1.5"><Bar className="w-6 bg-(--code-keyword)/60" /><Bar className="w-12 bg-line-strong" /></div>
      <div className="flex gap-1.5 pl-3"><Bar className="w-14 bg-line-strong" /><Bar className="w-5 bg-(--code-string)/60" /></div>
      <div className="-mx-4 flex items-center gap-1.5 bg-accent/12 py-1.5 pr-4 pl-7 transition-colors duration-300 group-hover:bg-accent/22">
        <Bar className="w-9 bg-accent-text" /><Bar className="w-11 bg-accent-text/50" />
      </div>
      <div className="flex gap-1.5 pl-3"><Bar className="w-8 bg-line-strong" /><Bar className="w-8 bg-line-strong" /></div>
      <Bar className="w-3 bg-line-strong" />
    </div>
  ),
  chart: (
    <div className="flex h-full items-end gap-2 border-b border-line-strong">
      {[38, 46, 58, 70, 88].map((height, i) => (
        <span key={height} style={{ height: `${height}%` }} className="relative flex-1 overflow-hidden rounded-t-[3px] bg-line-strong">
          <span
            style={{ height: `${[62, 60, 52, 40, 28][i]}%` }}
            className={cx('absolute inset-x-0 bottom-0 transition-opacity duration-300 group-hover:opacity-100', i === 4 ? 'bg-accent-text' : 'bg-accent-text/45')}
          />
        </span>
      ))}
    </div>
  ),
  plan: (
    <div className="relative h-full bg-[repeating-linear-gradient(90deg,var(--line)_0_1px,transparent_1px_25%)]">
      <div className="flex h-full flex-col justify-around">
        <span className="block h-2.5 w-[38%] rounded-[3px] bg-line-strong" />
        <span className="ml-[25%] block h-2.5 w-[34%] rounded-[3px] bg-line-strong" />
        <span className="ml-[42%] block h-2.5 w-[36%] rounded-[3px] bg-line-strong" />
        <span className="ml-[75%] block h-2.5 w-[25%] rounded-[3px] bg-accent-text transition-transform duration-300 group-hover:-translate-x-1" />
      </div>
    </div>
  ),
  letter: (
    <div className="-mb-4 h-full translate-y-1 space-y-2 rounded-t-md border border-b-0 border-line-strong bg-panel p-3 transition-transform duration-300 group-hover:translate-y-0">
      <Bar className="w-3/5 bg-ink-mute" />
      <span className="block h-px bg-line" />
      <Bar className="w-full bg-line-strong" />
      <Bar className="w-11/12 bg-line-strong" />
      <div className="flex items-center gap-1"><Bar className="w-1/2 bg-line-strong" /><span className="h-3 w-0.5 rounded bg-accent-text" /></div>
    </div>
  ),
}

export function PromptPreview({ kind }: { kind: PreviewKind }) {
  return (
    <div aria-hidden="true" className="h-26 overflow-hidden border-b border-line bg-sunken p-4">
      {previews[kind]}
    </div>
  )
}
