import type { ComponentProps } from 'react'
import { cx } from '../../lib/utils'

interface Props extends ComponentProps<'button'> {
  /** Read by screen readers and shown as the tooltip. */
  label: string
  size?: 'sm' | 'md'
}

export function IconButton({ label, size = 'md', className, ...props }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        'inline-grid shrink-0 place-items-center text-ink-mute transition-colors duration-150 hover:bg-hover hover:text-ink active:bg-active aria-expanded:bg-active aria-expanded:text-ink disabled:pointer-events-none disabled:opacity-40',
        size === 'sm' ? 'size-7 rounded-md pointer-coarse:size-9' : 'size-9 rounded-lg',
        className,
      )}
      {...props}
    />
  )
}
