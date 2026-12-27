import { ArrowDown } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { Conversation } from '../../types'
import { AssistantMessage } from './AssistantMessage'
import { UserMessage } from './UserMessage'

interface Props {
  conversation: Conversation
  onRegenerate: () => void
  onShowVersion: (messageId: string, index: number) => void
  /** The prompt composer. */
  children: ReactNode
}

/** Message list. Follows new text unless the reader has scrolled up. */
export function ChatView({ conversation, onRegenerate, onShowVersion, children }: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  const following = useRef(true)
  const [atEnd, setAtEnd] = useState(true)
  const { messages } = conversation

  useLayoutEffect(() => {
    following.current = true
  }, [messages.length])

  useLayoutEffect(() => {
    const node = scroller.current
    if (node && following.current) node.scrollTop = node.scrollHeight
  }, [messages])

  function onScroll() {
    const node = scroller.current!
    const near = node.scrollHeight - node.scrollTop - node.clientHeight < 60
    following.current = near
    setAtEnd(near)
  }

  return (
    <>
      <div ref={scroller} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-8">
        <div className="mx-auto w-full max-w-[720px] animate-rise space-y-9 pt-6 pb-10">
          {messages.map((message, i) =>
            message.role === 'user' ? (
              <UserMessage key={message.id} message={message} />
            ) : (
              <AssistantMessage
                key={message.id}
                message={message}
                isLast={i === messages.length - 1}
                onRegenerate={onRegenerate}
                onShowVersion={(index) => onShowVersion(message.id, index)}
              />
            ),
          )}
        </div>
      </div>
      <div className="relative px-3 pb-3 sm:px-8 sm:pb-4">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-full h-8 bg-linear-to-t from-panel to-transparent" />
        {!atEnd && (
          <button
            type="button"
            aria-label="Jump to latest message"
            onClick={() => scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })}
            className="absolute bottom-full left-1/2 mb-3 grid size-9 -translate-x-1/2 animate-pop place-items-center rounded-full border border-line-strong bg-overlay text-ink-soft shadow-card transition-colors hover:text-ink"
          >
            <ArrowDown size={16} />
          </button>
        )}
        <div className="mx-auto w-full max-w-[720px]">{children}</div>
      </div>
    </>
  )
}
