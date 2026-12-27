import { FileText, X } from 'lucide-react'
import { formatBytes } from '../../lib/utils'
import type { Attachment } from '../../types'
import { IconButton } from '../ui/IconButton'

export function AttachmentChip({ file, onRemove }: { file: Attachment; onRemove?: () => void }) {
  return (
    <div className="flex max-w-60 items-center gap-2.5 rounded-lg border border-line bg-panel p-1.5 pr-2.5">
      {file.previewUrl ? (
        <img src={file.previewUrl} alt="" className="size-9 shrink-0 rounded-md object-cover" />
      ) : (
        <span className="grid size-9 shrink-0 place-items-center rounded-md bg-hover text-ink-mute"><FileText size={16} /></span>
      )}
      <span className="min-w-0 flex-1 text-xs leading-snug">
        <span className="block truncate font-medium">{file.name}</span>
        <span className="text-ink-mute">{formatBytes(file.size)}</span>
      </span>
      {onRemove && (
        <IconButton size="sm" label={`Remove ${file.name}`} onClick={onRemove} className="-mr-1.5"><X size={14} /></IconButton>
      )}
    </div>
  )
}
