import type { ReactNode } from 'react'
import { suggestedPrompts } from '../../data/prompts'
import { PromptPreview } from './PromptPreview'

interface Props {
  name: string
  showSuggestions: boolean
  onPick: (prompt: string) => void
  /** The prompt composer. */
  children: ReactNode
}

export function Welcome({ name, showSuggestions, onPick, children }: Props) {
  const firstName = name.trim().split(/\s+/)[0]
  return (
    <div className="flex min-h-0 flex-1 overflow-y-auto px-4 pb-8 sm:px-8">
      <div className="@container m-auto w-full max-w-[800px] animate-rise">
        <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.025em] text-balance sm:text-[36px]">
          What are you working on{firstName && `, ${firstName}`}?
        </h1>
        <p className="mt-2 mb-7 text-chat text-ink-mute">Ask a question, paste some code, or attach a file to start.</p>
        {children}
        {showSuggestions && (
          <section aria-label="Suggested prompts" className="mt-5 grid grid-cols-1 gap-3 @sm:grid-cols-2 @3xl:grid-cols-4">
            {suggestedPrompts.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => onPick(item.prompt)}
                className="group flex flex-col overflow-hidden rounded-xl border border-line bg-raised text-left transition duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card active:translate-y-0"
              >
                <div className="w-full @max-sm:hidden"><PromptPreview kind={item.preview} /></div>
                <div className="p-3.5">
                  <span className="block font-medium">{item.title}</span>
                  <span className="mt-1 line-clamp-3 text-[13px] leading-normal text-ink-mute transition-colors group-hover:text-ink-soft">
                    {item.prompt}
                  </span>
                </div>
              </button>
            ))}
          </section>
        )}
      </div>
    </div>
  )
}
