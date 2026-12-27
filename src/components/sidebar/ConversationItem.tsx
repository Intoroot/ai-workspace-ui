import { Ellipsis, Pencil, Pin, PinOff, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { cx } from '../../lib/utils'
import type { Conversation } from '../../types'
import { Dropdown, DropdownDivider, DropdownItem } from '../ui/Dropdown'
import { IconButton } from '../ui/IconButton'

interface Props {
  conversation: Conversation
  active: boolean
  onSelect: () => void
  onRename: (title: string) => void
  onTogglePin: () => void
  onDelete: () => void
}

export function ConversationItem({ conversation, active, onSelect, onRename, onTogglePin, onDelete }: Props) {
  const [renaming, setRenaming] = useState(false)
  const { title, pinned, messages } = conversation
  const status = messages.at(-1)?.status
  const answering = status === 'thinking' || status === 'streaming'

  if (renaming) {
    const save = (value: string) => {
      if (value.trim()) onRename(value.trim())
      setRenaming(false)
    }
    return (
      <li>
        <input
          autoFocus
          defaultValue={title}
          aria-label="Chat name"
          onFocus={(event) => event.target.select()}
          onBlur={(event) => save(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.currentTarget.blur()
            if (event.key === 'Escape') {
              event.stopPropagation()
              event.currentTarget.value = title
              event.currentTarget.blur()
            }
          }}
          className="h-9 w-full rounded-lg border border-accent-text/50 bg-panel px-2.5 text-[13px] ring-4 ring-accent/10 outline-none"
        />
      </li>
    )
  }

  return (
    <li className={cx('group/item relative rounded-lg transition-colors', active ? 'bg-active' : 'hover:bg-hover')}>
      <button
        type="button"
        onClick={onSelect}
        aria-current={active ? 'page' : undefined}
        className={cx(
          'flex h-9 w-full items-center gap-2 rounded-lg pr-9 pl-2.5 text-left text-[13px] transition-colors',
          active ? 'text-ink' : 'text-ink-soft group-hover/item:text-ink',
        )}
      >
        <span className="truncate">{title}</span>
        {answering && <span role="img" aria-label="Answering" className="size-1.5 shrink-0 animate-pulse rounded-full bg-accent-text" />}
      </button>
      <div className="absolute inset-y-0 right-1 flex items-center opacity-0 group-hover/item:opacity-100 focus-within:opacity-100 has-[[aria-expanded=true]]:opacity-100 pointer-coarse:opacity-100">
        <Dropdown
          label={`Options for ${title}`}
          width={176}
          trigger={(props) => (
            <IconButton size="sm" label="Chat options" {...props}><Ellipsis size={16} /></IconButton>
          )}
        >
          {(close) => (
            <>
              <DropdownItem icon={<Pencil size={15} />} onClick={() => { close(false); setRenaming(true) }}>Rename</DropdownItem>
              <DropdownItem icon={pinned ? <PinOff size={15} /> : <Pin size={15} />} onClick={() => { close(false); onTogglePin() }}>
                {pinned ? 'Unpin' : 'Pin'}
              </DropdownItem>
              <DropdownDivider />
              <DropdownItem danger icon={<Trash2 size={15} />} onClick={() => { close(false); onDelete() }}>Delete</DropdownItem>
            </>
          )}
        </Dropdown>
      </div>
    </li>
  )
}
