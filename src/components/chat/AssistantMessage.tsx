import { ChevronLeft, ChevronRight, RotateCw, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useState } from 'react'
import { getModel } from '../../config'
import { cx } from '../../lib/utils'
import type { Message } from '../../types'
import { CopyButton } from '../ui/CopyButton'
import { IconButton } from '../ui/IconButton'
import { Logo } from '../ui/Logo'
import { Markdown } from './Markdown'
import { Thinking } from './Thinking'

interface Props {
  message: Message
  isLast: boolean
  onRegenerate: () => void
  onShowVersion: (index: number) => void
}

export function AssistantMessage({ message, isLast, onRegenerate, onShowVersion }: Props) {
  const [rating, setRating] = useState<'up' | 'down' | null>(null)
  const { versions, current, status } = message
  const text = versions[current]
  const busy = status === 'thinking' || status === 'streaming'

  return (
    <article aria-label="Assistant" aria-busy={busy} className="group">
      <header className="mb-2.5 flex items-center gap-2 text-[13px] font-medium">
        <Logo size={18} animated={busy} />
        {getModel(message.modelId).name}
      </header>

      {status === 'thinking' ? <Thinking modelId={message.modelId} /> : <Markdown>{text}</Markdown>}
      {status === 'stopped' && current === versions.length - 1 && (
        <p className={cx('text-[13px] text-ink-mute', text && 'mt-3')}>You stopped this response.</p>
      )}

      {!busy && (
        <footer
          className={cx(
            '-ml-1.5 mt-2.5 flex items-center gap-0.5 transition-opacity',
            !isLast && 'opacity-0 group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100',
          )}
        >
          {text && <CopyButton text={text} label="Copy message" />}
          {isLast && (
            <IconButton size="sm" label="Regenerate response" onClick={onRegenerate}><RotateCw size={15} /></IconButton>
          )}
          <IconButton size="sm" label="Good response" aria-pressed={rating === 'up'} onClick={() => setRating(rating === 'up' ? null : 'up')}>
            <ThumbsUp size={15} className={rating === 'up' ? 'fill-accent-text/25 text-accent-text' : undefined} />
          </IconButton>
          <IconButton size="sm" label="Bad response" aria-pressed={rating === 'down'} onClick={() => setRating(rating === 'down' ? null : 'down')}>
            <ThumbsDown size={15} className={rating === 'down' ? 'fill-accent-text/25 text-accent-text' : undefined} />
          </IconButton>
          {versions.length > 1 && (
            <div className="ml-1.5 flex items-center border-l border-line pl-1.5 text-xs text-ink-mute tabular-nums">
              <IconButton size="sm" label="Previous version" disabled={current === 0} onClick={() => onShowVersion(current - 1)}>
                <ChevronLeft size={15} />
              </IconButton>
              <span aria-label={`Version ${current + 1} of ${versions.length}`}>{current + 1} / {versions.length}</span>
              <IconButton size="sm" label="Next version" disabled={current === versions.length - 1} onClick={() => onShowVersion(current + 1)}>
                <ChevronRight size={15} />
              </IconButton>
            </div>
          )}
        </footer>
      )}
    </article>
  )
}
