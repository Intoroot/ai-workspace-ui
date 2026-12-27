import type { ReactNode } from 'react'
import { cx } from '../../lib/utils'

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-5 border-t border-line px-6 py-6 first:border-t-0">
      <h3 className="text-[15px] font-semibold tracking-tight">{title}</h3>
      {children}
    </section>
  )
}

interface SegmentedProps<T extends string> {
  label: string
  value: T
  options: { value: T; label: string; icon?: ReactNode }[]
  onChange: (value: T) => void
}

/** A row of choices where one is always selected. Native radios handle the keyboard. */
export function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <fieldset>
      <legend className="mb-2 text-[13px] text-ink-soft">{label}</legend>
      <div className="flex rounded-lg border border-line bg-sunken p-0.5">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md text-[13px] text-ink-mute transition-colors hover:text-ink has-checked:bg-active has-checked:font-medium has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-accent-text"
          >
            <input
              type="radio"
              name={label}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.icon}
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

interface ToggleProps {
  label: string
  hint: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export function Toggle({ label, hint, checked, onChange }: ToggleProps) {
  return (
    <label className="flex items-start justify-between gap-6">
      <span>
        <span className="block text-[13px]">{label}</span>
        <span className="mt-0.5 block text-xs text-ink-mute">{hint}</span>
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={cx(
          'mt-0.5 h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-text',
          checked ? 'bg-accent' : 'bg-line-strong',
        )}
      >
        <span className={cx('block size-4 rounded-full bg-white shadow-sm transition-transform duration-200', checked && 'translate-x-4')} />
      </span>
    </label>
  )
}
