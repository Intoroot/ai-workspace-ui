import { initials } from '../../lib/utils'

export function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent/15 text-xs font-semibold text-accent-text ring-1 ring-accent/25 ring-inset"
    >
      {initials(name)}
    </span>
  )
}
