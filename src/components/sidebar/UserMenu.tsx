import { ChevronsUpDown, Moon, Settings as SettingsIcon, Sun } from 'lucide-react'
import { brand } from '../../config'
import { modKey } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { Dropdown, DropdownDivider, DropdownItem } from '../ui/Dropdown'
import { Kbd } from '../ui/Kbd'

interface Props {
  name: string
  theme: 'dark' | 'light'
  onToggleTheme: () => void
  onOpenSettings: () => void
}

const shortcuts = [
  ['New chat', `${modKey} Shift O`],
  ['Search chats', `${modKey} K`],
  ['Toggle sidebar', `${modKey} B`],
]

export function UserMenu({ name, theme, onToggleTheme, onOpenSettings }: Props) {
  return (
    <Dropdown
      label="Account"
      width={256}
      trigger={(props) => (
        <button
          type="button"
          className="flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition-colors hover:bg-hover aria-expanded:bg-active"
          {...props}
        >
          <Avatar name={name} />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-[13px] font-medium">{name || 'Your name'}</span>
            <span className="text-xs text-ink-mute">{brand.plan}</span>
          </span>
          <ChevronsUpDown size={15} className="text-ink-mute" />
        </button>
      )}
    >
      {(close) => (
        <>
          <p className="truncate px-2.5 pt-1.5 pb-2 text-xs text-ink-mute">{brand.email}</p>
          <DropdownItem icon={<SettingsIcon size={15} />} onClick={() => { close(); onOpenSettings() }}>Settings</DropdownItem>
          <DropdownItem icon={theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />} onClick={onToggleTheme}>
            {theme === 'dark' ? 'Light theme' : 'Dark theme'}
          </DropdownItem>
          <DropdownDivider />
          <dl className="space-y-2 px-2.5 py-1.5 text-xs text-ink-mute pointer-coarse:hidden">
            {shortcuts.map(([action, keys]) => (
              <div key={action} className="flex items-center justify-between"><dt>{action}</dt><dd><Kbd>{keys}</Kbd></dd></div>
            ))}
          </dl>
        </>
      )}
    </Dropdown>
  )
}
