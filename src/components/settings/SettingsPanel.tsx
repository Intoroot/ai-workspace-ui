import { Monitor, Moon, Sun, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { models } from '../../config'
import type { Accent, Settings } from '../../types'
import { IconButton } from '../ui/IconButton'
import { Section, Segmented, Toggle } from './Controls'

interface Props {
  open: boolean
  onClose: () => void
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
  chatCount: number
  onClearChats: () => void
}

const accents: { value: Accent; label: string }[] = [
  { value: 'violet', label: 'Violet' },
  { value: 'blue', label: 'Blue' },
  { value: 'green', label: 'Green' },
  { value: 'rose', label: 'Rose' },
]

/** Slides in from the right. The native dialog handles focus, Esc and the backdrop. */
export function SettingsPanel({ open, onClose, settings, onChange, chatCount, onClearChats }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (open) dialog.current?.showModal()
    else dialog.current?.close()
  }, [open])

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(event) => { if (event.target === dialog.current) onClose() }}
      aria-labelledby="settings-title"
      className="sheet m-0 ml-auto h-dvh max-h-none w-[min(420px,100vw)] max-w-none overflow-hidden border-l border-line bg-panel text-ink shadow-pop"
    >
      <div className="flex h-full flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-line pr-3 pl-6">
          <h2 id="settings-title" className="text-lg font-semibold tracking-tight">Settings</h2>
          <IconButton label="Close settings" onClick={onClose}><X size={18} /></IconButton>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <Section title="Profile">
            <label className="block text-[13px] text-ink-soft">
              Name
              <input
                id="settings-name"
                value={settings.name}
                onChange={(event) => onChange({ name: event.target.value })}
                autoComplete="off"
                className="mt-2 h-10 w-full rounded-lg border border-line bg-sunken px-3 text-base text-ink transition outline-none hover:border-line-strong focus:border-accent-text/50 focus:ring-4 focus:ring-accent/10 sm:text-sm"
              />
            </label>
          </Section>

          <Section title="Appearance">
            <Segmented
              label="Theme"
              value={settings.theme}
              onChange={(theme) => onChange({ theme })}
              options={[
                { value: 'light', label: 'Light', icon: <Sun size={14} /> },
                { value: 'dark', label: 'Dark', icon: <Moon size={14} /> },
                { value: 'system', label: 'System', icon: <Monitor size={14} /> },
              ]}
            />
            <fieldset>
              <legend className="mb-2 text-[13px] text-ink-soft">Accent color</legend>
              <div className="flex gap-3">
                {accents.map((accent) => (
                  <label
                    key={accent.value}
                    title={accent.label}
                    data-accent={accent.value}
                    className="grid size-9 place-items-center rounded-full border-2 border-transparent transition-colors hover:border-line-strong has-checked:border-accent-text has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent-text"
                  >
                    <input
                      type="radio"
                      name="accent"
                      aria-label={accent.label}
                      checked={settings.accent === accent.value}
                      onChange={() => onChange({ accent: accent.value })}
                      className="sr-only"
                    />
                    <span className="size-6 rounded-full bg-accent" />
                  </label>
                ))}
              </div>
            </fieldset>
            <Segmented
              label="Message text size"
              value={settings.textSize}
              onChange={(textSize) => onChange({ textSize })}
              options={[
                { value: 'small', label: 'Small' },
                { value: 'medium', label: 'Medium' },
                { value: 'large', label: 'Large' },
              ]}
            />
          </Section>

          <Section title="Chat">
            <Segmented
              label="Default model"
              value={settings.defaultModelId}
              onChange={(defaultModelId) => onChange({ defaultModelId })}
              options={models.map((model) => ({ value: model.id, label: model.name.replace(/^\S+ /, '') }))}
            />
            <Toggle
              label="Send with Enter"
              hint="When off, Enter adds a line and Ctrl or ⌘ with Enter sends."
              checked={settings.sendOnEnter}
              onChange={(sendOnEnter) => onChange({ sendOnEnter })}
            />
            <Toggle
              label="Show suggested prompts"
              hint="Cards on the new chat screen."
              checked={settings.showSuggestions}
              onChange={(showSuggestions) => onChange({ showSuggestions })}
            />
          </Section>

          <Section title="Chat history">
            <div className="flex items-center justify-between gap-6">
              <p className="text-[13px] text-ink-mute">{chatCount === 1 ? '1 chat' : `${chatCount} chats`} in this workspace</p>
              <button
                type="button"
                disabled={chatCount === 0}
                onClick={onClearChats}
                className="h-9 shrink-0 rounded-lg border border-line px-3 text-[13px] font-medium text-danger transition-colors hover:border-danger/40 hover:bg-danger/10 disabled:pointer-events-none disabled:opacity-40"
              >
                Delete all chats
              </button>
            </div>
          </Section>
        </div>
      </div>
    </dialog>
  )
}
