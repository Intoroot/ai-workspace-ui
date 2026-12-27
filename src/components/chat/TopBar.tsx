import { Moon, PanelLeft, SquarePen, Sun } from 'lucide-react'
import { modKey } from '../../lib/utils'
import { CopyButton } from '../ui/CopyButton'
import { IconButton } from '../ui/IconButton'

interface Props {
  title?: string
  /** Plain text of the whole conversation, for the copy button. */
  transcript?: string
  sidebarOpen: boolean
  theme: 'dark' | 'light'
  onToggleSidebar: () => void
  onToggleTheme: () => void
  onNewChat: () => void
}

export function TopBar({ title, transcript, sidebarOpen, theme, onToggleSidebar, onToggleTheme, onNewChat }: Props) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-1 px-2.5 sm:px-3">
      {!sidebarOpen && (
        <IconButton label={`Open sidebar (${modKey}+B)`} aria-expanded={false} onClick={onToggleSidebar}>
          <PanelLeft size={18} />
        </IconButton>
      )}
      <h2 className="min-w-0 flex-1 truncate px-2 text-[13px] font-medium text-ink-soft">{title}</h2>
      {transcript && <CopyButton text={transcript} label="Copy whole conversation" />}
      <IconButton label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={onToggleTheme}>
        {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
      </IconButton>
      {!sidebarOpen && title && (
        <IconButton label="New chat" onClick={onNewChat}><SquarePen size={17} /></IconButton>
      )}
    </header>
  )
}
