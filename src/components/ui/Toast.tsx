import { X } from 'lucide-react'
import { useEffect } from 'react'
import { IconButton } from './IconButton'

export interface ToastData {
  id: string
  message: string
  onUndo?: () => void
}

export function Toast({ toast, onClose }: { toast: ToastData; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 6000)
    return () => clearTimeout(timer)
    // Restart only when a different toast is shown.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast.id])

  return (
    <div
      role="status"
      className="fixed top-4 left-1/2 z-50 flex w-max max-w-[calc(100vw-32px)] -translate-x-1/2 animate-rise items-center gap-1 rounded-xl border border-line bg-overlay py-1.5 pr-1.5 pl-4 text-[13px] shadow-pop"
    >
      <span className="truncate">{toast.message}</span>
      {toast.onUndo && (
        <button
          type="button"
          onClick={() => { toast.onUndo?.(); onClose() }}
          className="ml-2 rounded-md px-2 py-1 font-medium text-accent-text transition-colors hover:bg-hover"
        >
          Undo
        </button>
      )}
      <IconButton size="sm" label="Dismiss" onClick={onClose}>
        <X size={14} />
      </IconButton>
    </div>
  )
}
