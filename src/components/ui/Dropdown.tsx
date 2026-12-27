import {
  useEffect, useLayoutEffect, useRef, useState,
  type ComponentProps, type KeyboardEvent, type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { cx } from '../../lib/utils'

type TriggerProps = Pick<ComponentProps<'button'>, 'onClick' | 'aria-expanded' | 'aria-haspopup'> & {
  ref: (node: HTMLButtonElement | null) => void
}

interface Props {
  label: string
  width?: number
  align?: 'start' | 'end'
  trigger: (props: TriggerProps, open: boolean) => ReactNode
  children: (close: (returnFocus?: boolean) => void) => ReactNode
}

const GAP = 6
const EDGE = 8

/**
 * Menu that opens next to its trigger. It flips above when there is no room
 * below, stays inside the screen, and supports arrow keys, Home, End and Esc.
 */
export function Dropdown({ label, width = 224, align = 'start', trigger, children }: Props) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement | null>(null)
  const menu = useRef<HTMLDivElement>(null)

  function close(returnFocus = true) {
    setOpen(false)
    if (returnFocus) button.current?.focus()
  }

  useLayoutEffect(() => {
    if (!open || !menu.current || !button.current) return
    const anchor = button.current.getBoundingClientRect()
    const height = menu.current.offsetHeight
    const menuWidth = menu.current.offsetWidth
    const left = align === 'end' ? anchor.right - menuWidth : anchor.left
    const below = anchor.bottom + GAP
    const fitsBelow = below + height <= window.innerHeight - EDGE
    const top = fitsBelow ? below : Math.max(EDGE, anchor.top - GAP - height)
    menu.current.style.left = `${Math.max(EDGE, Math.min(left, window.innerWidth - menuWidth - EDGE))}px`
    menu.current.style.top = `${top}px`
    menu.current.style.transformOrigin = fitsBelow ? 'top' : 'bottom'
    const items = menu.current
    ;(items.querySelector<HTMLElement>('[aria-checked=true]') ?? items.querySelector<HTMLElement>('[role^=menuitem]'))?.focus()
  }, [open, align])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (!menu.current?.contains(target) && !button.current?.contains(target)) setOpen(false)
    }
    const onResize = () => setOpen(false)
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  function onKeyDown(event: KeyboardEvent) {
    // Portals pass events to React parents, so keep menu keys inside the menu.
    event.stopPropagation()
    if (event.key === 'Escape') return close()
    if (event.key === 'Tab') return close()
    const items = [...menu.current!.querySelectorAll<HTMLElement>('[role^=menuitem]')]
    const index = items.indexOf(document.activeElement as HTMLElement)
    const next = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    items[next].focus()
  }

  return (
    <>
      {trigger(
        {
          ref: (node) => { button.current = node },
          onClick: () => setOpen(!open),
          'aria-expanded': open,
          'aria-haspopup': 'menu',
        },
        open,
      )}
      {open &&
        createPortal(
          <div
            ref={menu}
            role="menu"
            aria-label={label}
            style={{ width }}
            onKeyDown={onKeyDown}
            className="fixed z-50 max-h-[calc(100dvh-16px)] max-w-[calc(100vw-16px)] animate-pop overflow-y-auto rounded-xl border border-line bg-overlay p-1.5 shadow-pop"
          >
            {children(close)}
          </div>,
          document.body,
        )}
    </>
  )
}

interface ItemProps extends ComponentProps<'button'> {
  icon?: ReactNode
  danger?: boolean
}

export function DropdownItem({ icon, danger, className, children, ...props }: ItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      className={cx(
        'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-hover focus-visible:bg-hover focus-visible:outline-none',
        danger ? 'text-danger' : 'text-ink-soft hover:text-ink focus-visible:text-ink',
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  )
}

export const DropdownDivider = () => <div role="separator" className="mx-1.5 my-1.5 h-px bg-line" />
