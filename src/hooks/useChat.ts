import { useEffect, useRef, useState } from 'react'
import { seedConversations } from '../data/conversations'
import { streamReply } from '../lib/mockAi'
import { uid } from '../lib/utils'
import type { Attachment, Conversation, Message } from '../types'

const makeTitle = (text: string) => {
  const line = text.trim().split('\n')[0]
  return line.length > 44 ? `${line.slice(0, 44).replace(/\s+\S*$/, '')}…` : line
}

/**
 * All conversation state and actions. Data lives in memory, so a reload brings
 * back the sample conversations.
 */
export function useChat() {
  const [conversations, setConversations] = useState<Conversation[]>(seedConversations)
  /** null means a new chat that has no messages yet. */
  const [activeId, setActiveId] = useState<string | null>(null)
  /** One controller per conversation that is currently answering. */
  const running = useRef(new Map<string, AbortController>())

  useEffect(() => {
    const controllers = running.current
    return () => controllers.forEach((controller) => controller.abort())
  }, [])

  const active = conversations.find((c) => c.id === activeId) ?? null
  const lastMessage = active?.messages.at(-1)
  const isBusy = lastMessage?.status === 'thinking' || lastMessage?.status === 'streaming'

  const patchConversation = (id: string, patch: Partial<Conversation>) =>
    setConversations((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)))

  const patchMessage = (conversationId: string, messageId: string, change: (m: Message) => Message) =>
    setConversations((list) =>
      list.map((c) =>
        c.id === conversationId ? { ...c, messages: c.messages.map((m) => (m.id === messageId ? change(m) : m)) } : c,
      ),
    )

  /** Streams an answer into the last version of the given message. */
  async function answer(conversationId: string, messageId: string, prompt: string, modelId: string, attempt: number) {
    const controller = new AbortController()
    running.current.set(conversationId, controller)
    let text = ''
    try {
      for await (const piece of streamReply({ prompt, modelId, attempt, signal: controller.signal })) {
        text += piece
        patchMessage(conversationId, messageId, (m) => ({
          ...m,
          status: 'streaming',
          versions: m.versions.with(-1, text),
        }))
      }
      patchMessage(conversationId, messageId, (m) => ({ ...m, status: 'done' }))
    } catch {
      patchMessage(conversationId, messageId, (m) => ({ ...m, status: 'stopped' }))
    } finally {
      if (running.current.get(conversationId) === controller) running.current.delete(conversationId)
    }
  }

  function send(text: string, modelId: string, attachments: Attachment[] = []) {
    if (isBusy) return
    const question: Message = {
      id: uid(),
      role: 'user',
      versions: [text],
      current: 0,
      status: 'done',
      attachments,
    }
    const reply: Message = { id: uid(), role: 'assistant', versions: [''], current: 0, status: 'thinking', modelId }
    const id = active?.id ?? uid()

    if (active) {
      patchConversation(id, { messages: [...active.messages, question, reply], updatedAt: Date.now() })
    } else {
      const title = makeTitle(text || attachments[0]?.name || 'New chat')
      setConversations((list) => [{ id, title, updatedAt: Date.now(), messages: [question, reply] }, ...list])
      setActiveId(id)
    }
    void answer(id, reply.id, text, modelId, 0)
  }

  /** Answers the last question again and keeps the earlier versions. */
  function regenerate(modelId: string) {
    if (!active || !lastMessage || isBusy || lastMessage.role !== 'assistant') return
    const prompt = active.messages.at(-2)?.versions[0] ?? ''
    const attempt = lastMessage.versions.length
    patchMessage(active.id, lastMessage.id, (m) => ({
      ...m,
      versions: [...m.versions, ''],
      current: m.versions.length,
      status: 'thinking',
      modelId,
    }))
    void answer(active.id, lastMessage.id, prompt, modelId, attempt)
  }

  const stop = () => {
    if (activeId) running.current.get(activeId)?.abort()
  }

  function remove(id: string) {
    running.current.get(id)?.abort()
    setConversations((list) => list.filter((c) => c.id !== id))
    if (id === activeId) setActiveId(null)
  }

  function clearAll() {
    running.current.forEach((controller) => controller.abort())
    setConversations([])
    setActiveId(null)
  }

  return {
    conversations,
    active,
    isBusy,
    select: setActiveId,
    startNew: () => setActiveId(null),
    send,
    regenerate,
    stop,
    showVersion: (messageId: string, index: number) =>
      active && patchMessage(active.id, messageId, (m) => ({ ...m, current: index })),
    rename: (id: string, title: string) => patchConversation(id, { title }),
    togglePin: (id: string) =>
      setConversations((list) => list.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))),
    remove,
    /** Brings back deleted conversations. Answers cut off by the delete are marked as stopped. */
    restore: (items: Conversation[]) =>
      setConversations((list) => [
        ...list,
        ...items.map((c) => ({
          ...c,
          messages: c.messages.map((m) => (m.status === 'done' ? m : { ...m, status: 'stopped' as const })),
        })),
      ]),
    clearAll,
  }
}
