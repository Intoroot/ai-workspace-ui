import { MessagesSquare, PanelLeft, Plus, Search, SearchX, X } from 'lucide-react'
import { useState, type ReactNode, type Ref } from 'react'
import { brand } from '../../config'
import { groupConversations } from '../../lib/dates'
import { cx, modKey } from '../../lib/utils'
import type { Conversation } from '../../types'
import { IconButton } from '../ui/IconButton'
import { Kbd } from '../ui/Kbd'
import { Logo } from '../ui/Logo'
import { ConversationItem } from './ConversationItem'

interface Props {
  open: boolean
  conversations: Conversation[]
  activeId?: string
  searchRef: Ref<HTMLInputElement>
  onClose: () => void
  onNewChat: () => void
  onSelect: (id: string) => void
  onRename: (id: string, title: string) => void
  onTogglePin: (id: string) => void
  onDelete: (conversation: Conversation) => void
  /** Shown at the bottom, for the user menu. */
  footer: ReactNode
}

/** Matches the title or any message, so people can search for what was said. */
const matches = (conversation: Conversation, query: string) =>
  [conversation.title, ...conversation.messages.map((m) => m.versions[m.current])].some((text) =>
    text.toLowerCase().includes(query),
  )

function Empty({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="px-4 py-10 text-center text-[13px] text-ink-mute">
      <span className="mx-auto mb-3 grid size-10 place-items-center rounded-xl border border-line bg-hover">{icon}</span>
      <p className="font-medium text-ink-soft">{title}</p>
      <p className="mt-1 text-balance">{children}</p>
    </div>
  )
}

export function Sidebar({
  open, conversations, activeId, searchRef, onClose, onNewChat, onSelect, onRename, onTogglePin, onDelete, footer,
}: Props) {
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const groups = groupConversations(query ? conversations.filter((c) => matches(c, query)) : conversations)

  return (
    <>
      {/* Behind the drawer on phones and tablets */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cx(
          'fixed inset-0 z-30 bg-black/50 transition-opacity duration-300 lg:hidden',
          !open && 'pointer-events-none opacity-0',
        )}
      />
      <aside
        aria-label="Chats"
        inert={!open}
        className={cx(
          'fixed inset-y-0 left-0 z-40 w-[min(288px,85vw)] overflow-hidden bg-canvas transition-[translate,width,box-shadow] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]',
          'lg:static lg:z-auto lg:shrink-0 lg:translate-x-0 lg:shadow-none',
          open ? 'shadow-pop lg:w-[268px]' : '-translate-x-full lg:w-0',
        )}
      >
        <div className="flex h-full w-[min(288px,85vw)] flex-col lg:w-[268px]">
          <div className="flex h-16 shrink-0 items-center gap-2.5 pr-3 pl-5">
            <Logo size={24} />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-[15px] font-semibold tracking-tight">{brand.product}</span>
              <span className="block truncate text-xs text-ink-mute">{brand.workspace}</span>
            </span>
            <IconButton label={`Close sidebar (${modKey}+B)`} onClick={onClose}><PanelLeft size={18} /></IconButton>
          </div>

          <div className="space-y-2 px-3 pb-3">
            <button
              type="button"
              onClick={onNewChat}
              className="flex h-10 w-full items-center gap-2 rounded-lg border border-line bg-raised px-2.5 text-[13px] font-medium shadow-card transition-colors hover:border-line-strong hover:bg-overlay"
            >
              <Plus size={16} className="text-accent-text" /> New chat
            </button>
            <label className="flex h-10 cursor-text items-center gap-2 rounded-lg px-2.5 text-ink-mute transition-colors hover:bg-hover focus-within:bg-hover focus-within:text-ink-soft">
              <Search size={16} className="shrink-0" />
              <input
                ref={searchRef}
                id="search-chats"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape' && search) { event.stopPropagation(); setSearch('') }
                }}
                placeholder="Search chats"
                aria-label="Search chats"
                className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-mute sm:text-[13px]"
              />
              {search ? (
                <IconButton size="sm" label="Clear search" onClick={() => setSearch('')} className="-mr-1.5"><X size={14} /></IconButton>
              ) : (
                <span className="pointer-coarse:hidden"><Kbd>{`${modKey} K`}</Kbd></span>
              )}
            </label>
          </div>

          <nav aria-label="Chat history" className="min-h-0 flex-1 overflow-y-auto border-t border-line px-3 pb-4">
            {groups.map((group) => (
              <section key={group.label} aria-label={group.label}>
                <h3 className="px-2.5 pt-5 pb-1.5 text-xs text-ink-mute">{group.label}</h3>
                <ul className="space-y-px">
                  {group.items.map((conversation) => (
                    <ConversationItem
                      key={conversation.id}
                      conversation={conversation}
                      active={conversation.id === activeId}
                      onSelect={() => onSelect(conversation.id)}
                      onRename={(title) => onRename(conversation.id, title)}
                      onTogglePin={() => onTogglePin(conversation.id)}
                      onDelete={() => onDelete(conversation)}
                    />
                  ))}
                </ul>
              </section>
            ))}
            {groups.length === 0 &&
              (query ? (
                <Empty icon={<SearchX size={18} />} title="No chats found">Nothing matches “{search.trim()}”. Try another word.</Empty>
              ) : (
                <Empty icon={<MessagesSquare size={18} />} title="No chats yet">Send a message and it will be saved here.</Empty>
              ))}
          </nav>

          <div className="border-t border-line p-2">{footer}</div>
        </div>
      </aside>
    </>
  )
}
