export function Kbd({ children }: { children: string }) {
  return (
    <kbd className="rounded border border-line bg-hover px-1.5 py-px font-sans text-[11px] leading-4 text-ink-mute">
      {children}
    </kbd>
  )
}
