import { Check, ChevronDown } from 'lucide-react'
import { getModel, models } from '../../config'
import { cx } from '../../lib/utils'
import { Dropdown } from '../ui/Dropdown'

export function ModelSelect({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <Dropdown
      label="Choose a model"
      width={316}
      trigger={(props, open) => (
        <button
          type="button"
          aria-label={`Model: ${getModel(value).name}`}
          className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-ink-soft transition-colors hover:bg-hover hover:text-ink aria-expanded:bg-active aria-expanded:text-ink"
          {...props}
        >
          {getModel(value).name}
          <ChevronDown size={14} className={cx('text-ink-mute transition-transform duration-200', open && 'rotate-180')} />
        </button>
      )}
    >
      {(close) =>
        models.map((model) => (
          <button
            key={model.id}
            type="button"
            role="menuitemradio"
            aria-checked={model.id === value}
            tabIndex={-1}
            onClick={() => { onChange(model.id); close() }}
            className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-hover focus-visible:bg-hover focus-visible:outline-none"
          >
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline gap-2 text-[13px] font-medium">
                {model.name}
                <span className="text-xs font-normal text-ink-mute">{model.context} context</span>
              </span>
              <span className="mt-0.5 block text-xs text-ink-mute">{model.description}</span>
            </span>
            <Check size={16} className={cx('mt-0.5 shrink-0 text-accent-text', model.id !== value && 'invisible')} />
          </button>
        ))
      }
    </Dropdown>
  )
}
