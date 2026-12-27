import { useEffect, useRef, useState } from 'react'
import { ChatView } from './components/chat/ChatView'
import { TopBar } from './components/chat/TopBar'
import { Welcome } from './components/chat/Welcome'
import { Composer, type Draft } from './components/composer/Composer'
import { SettingsPanel } from './components/settings/SettingsPanel'
import { Sidebar } from './components/sidebar/Sidebar'
import { UserMenu } from './components/sidebar/UserMenu'
import { Toast, type ToastData } from './components/ui/Toast'
import { getModel } from './config'
import { useChat } from './hooks/useChat'
import { useSettings } from './hooks/useSettings'
import { uid } from './lib/utils'
import type { Attachment, Conversation, Settings } from './types'

const isWide = () => matchMedia('(min-width: 1024px)').matches

export default function App() {
  const chat = useChat()
  const { settings, update, resolvedTheme } = useSettings()
  const [modelId, setModelId] = useState(settings.defaultModelId)
  const [sidebarOpen, setSidebarOpen] = useState(isWide)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [toast, setToast] = useState<ToastData | null>(null)
  const drafts = useRef<Record<string, Draft>>({})
  const search = useRef<HTMLInputElement>(null)

  const { active } = chat
  const draftKey = active?.id ?? 'new'

  /** On small screens the sidebar covers the chat, so close it after a choice. */
  const closeDrawer = () => { if (!isWide()) setSidebarOpen(false) }

  function newChat() {
    chat.startNew()
    closeDrawer()
    if (matchMedia('(pointer: fine)').matches) document.getElementById('prompt')?.focus()
  }

  const toggleTheme = () => update({ theme: resolvedTheme === 'dark' ? 'light' : 'dark' })

  function changeSettings(patch: Partial<Settings>) {
    update(patch)
    if (patch.defaultModelId) setModelId(patch.defaultModelId)
  }

  function deleteChats(items: Conversation[], message: string) {
    if (items.length === 1) chat.remove(items[0].id)
    else chat.clearAll()
    setToast({ id: uid(), message, onUndo: () => chat.restore(items) })
  }

  function send(text: string, files: Attachment[] = []) {
    chat.send(text, modelId, files)
  }

  // Keyboard shortcuts. The ref keeps the listener on the latest functions.
  const onKey = useRef<(event: KeyboardEvent) => void>(undefined)
  useEffect(() => {
    onKey.current = (event) => {
      if (settingsOpen) return
      const key = event.key.toLowerCase()
      const mod = event.metaKey || event.ctrlKey
      if (mod && key === 'k') {
        event.preventDefault()
        setSidebarOpen(true)
        // Wait for the sidebar to stop being inert before focusing.
        requestAnimationFrame(() => search.current?.focus())
      } else if (mod && event.shiftKey && key === 'o') {
        event.preventDefault()
        newChat()
      } else if (mod && !event.shiftKey && key === 'b') {
        event.preventDefault()
        setSidebarOpen((open) => !open)
      } else if (key === 'escape' && sidebarOpen) {
        closeDrawer()
      }
    }
  })
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey.current?.(event)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])

  const composer = (
    <Composer
      key={draftKey}
      roomy={!active}
      modelId={modelId}
      onModelChange={setModelId}
      initialDraft={drafts.current[draftKey]}
      onDraftChange={(draft) => { drafts.current[draftKey] = draft }}
      onSend={send}
      onStop={chat.stop}
      isBusy={chat.isBusy}
      sendOnEnter={settings.sendOnEnter}
    />
  )

  const transcript = active?.messages
    .map((m) => `${m.role === 'user' ? settings.name || 'You' : getModel(m.modelId).name}:\n${m.versions[m.current]}`)
    .join('\n\n')

  return (
    <div className="flex h-dvh">
      <Sidebar
        open={sidebarOpen}
        conversations={chat.conversations}
        activeId={active?.id}
        searchRef={search}
        onClose={() => setSidebarOpen(false)}
        onNewChat={newChat}
        onSelect={(id) => { chat.select(id); closeDrawer() }}
        onRename={chat.rename}
        onTogglePin={chat.togglePin}
        onDelete={(conversation) => deleteChats([conversation], `Deleted “${conversation.title}”`)}
        footer={
          <UserMenu
            name={settings.name}
            theme={resolvedTheme}
            onToggleTheme={toggleTheme}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        }
      />

      <main
        className={`flex min-w-0 flex-1 flex-col overflow-hidden bg-panel lg:my-2 lg:mr-2 lg:rounded-2xl lg:border lg:border-line lg:shadow-card ${sidebarOpen ? '' : 'lg:ml-2'}`}
      >
        <TopBar
          title={active?.title}
          transcript={transcript}
          sidebarOpen={sidebarOpen}
          theme={resolvedTheme}
          onToggleSidebar={() => setSidebarOpen(true)}
          onToggleTheme={toggleTheme}
          onNewChat={newChat}
        />
        {active ? (
          <ChatView
            key={active.id}
            conversation={active}
            onRegenerate={() => chat.regenerate(modelId)}
            onShowVersion={chat.showVersion}
          >
            {composer}
          </ChatView>
        ) : (
          <Welcome name={settings.name} showSuggestions={settings.showSuggestions} onPick={(prompt) => send(prompt)}>
            {composer}
          </Welcome>
        )}
      </main>

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onChange={changeSettings}
        chatCount={chat.conversations.length}
        onClearChats={() => {
          setSettingsOpen(false)
          deleteChats(chat.conversations, 'Deleted all chats')
        }}
      />
      {toast && <Toast toast={toast} onClose={() => setToast(null)} />}
    </div>
  )
}
