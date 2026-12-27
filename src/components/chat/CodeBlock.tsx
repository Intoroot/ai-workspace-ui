import { memo, useMemo } from 'react'
import { highlight, type TokenKind } from '../../lib/highlight'
import { CopyButton } from '../ui/CopyButton'

const colors: Record<TokenKind, string | undefined> = {
  plain: undefined,
  comment: 'text-ink-mute italic',
  string: 'text-(--code-string)',
  keyword: 'text-(--code-keyword)',
  number: 'text-(--code-number)',
  function: 'text-(--code-function)',
}

// A Map, because the language comes from the reply and could be "__proto__".
const names = new Map([
  ['ts', 'TypeScript'], ['tsx', 'TSX'], ['js', 'JavaScript'], ['jsx', 'JSX'], ['py', 'Python'], ['python', 'Python'],
  ['sql', 'SQL'], ['bash', 'Shell'], ['sh', 'Shell'], ['json', 'JSON'], ['css', 'CSS'], ['html', 'HTML'],
])

export const CodeBlock = memo(function CodeBlock({ code, language }: { code: string; language: string }) {
  const tokens = useMemo(() => highlight(code, language), [code, language])
  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-sunken">
      <figcaption className="flex h-10 items-center justify-between border-b border-line pr-1.5 pl-4 text-xs text-ink-mute">
        {names.get(language) ?? (language || 'Code')}
        <CopyButton text={code} label="Copy code" />
      </figcaption>
      <pre tabIndex={0} className="overflow-x-auto p-4 font-mono text-[13px] leading-[1.65] text-ink [overflow-wrap:normal]">
        <code>
          {tokens.map((token, i) => (
            <span key={i} className={colors[token.kind]}>{token.text}</span>
          ))}
        </code>
      </pre>
    </figure>
  )
})
