import { memo, type ReactNode } from 'react'
import { CodeBlock } from './CodeBlock'

/*
 * A small Markdown renderer for model output: headings, lists, tables, quotes,
 * code, bold, italic and links. It builds React elements, never raw HTML, so
 * model output can't inject markup. Swap it for react-markdown if you need
 * the full spec, such as nested lists.
 */

const INLINE = /(`[^`]+`)|(\*\*[^*]+(?:\*[^*]+\*[^*]*)*\*\*)|(\*[^*\s][^*]*\*)|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g

function inline(text: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(INLINE)) {
    const [raw, code, bold, italic, linkText, href] = match
    if (match.index > last) nodes.push(text.slice(last, match.index))
    const key = match.index
    if (code)
      nodes.push(
        <code key={key} className="rounded-[5px] border border-line bg-hover px-1 py-px font-mono text-[0.86em] text-ink">
          {code.slice(1, -1)}
        </code>,
      )
    else if (bold) nodes.push(<strong key={key} className="font-semibold text-ink">{inline(bold.slice(2, -2))}</strong>)
    else if (italic) nodes.push(<em key={key}>{inline(italic.slice(1, -1))}</em>)
    else
      nodes.push(
        <a key={key} href={href} target="_blank" rel="noreferrer" className="text-accent-text underline underline-offset-2">
          {linkText}
        </a>,
      )
    last = key + raw.length
  }
  nodes.push(text.slice(last))
  return nodes
}

const FENCE = /^```(\w*)/
const HEADING = /^(#{1,4})\s+(.*)/
const BULLET = /^[-*]\s+(.*)/
const NUMBER = /^\d+[.)]\s+(.*)/
const TABLE_RULE = /^\|?[\s:|-]*-[\s:|-]*$/
const startsBlock = (line: string) =>
  !line.trim() || [FENCE, HEADING, BULLET, NUMBER].some((rule) => rule.test(line)) || /^(>|\||---+$)/.test(line)

const cells = (row: string) => row.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim())

function parse(source: string): ReactNode[] {
  const lines = source.split('\n')
  const blocks: ReactNode[] = []
  let i = 0

  /** Collects consecutive lines that match, returning the first group of each. */
  const take = (rule: RegExp) => {
    const items: string[] = []
    for (let match; i < lines.length && (match = rule.exec(lines[i])); i++) items.push(match[1])
    return items
  }

  while (i < lines.length) {
    const line = lines[i]
    const key = i
    const fence = FENCE.exec(line)
    const heading = HEADING.exec(line)

    if (!line.trim()) {
      i++
    } else if (fence) {
      const code: string[] = []
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) code.push(lines[i])
      i++
      blocks.push(<CodeBlock key={key} code={code.join('\n')} language={fence[1]} />)
    } else if (heading) {
      i++
      const Tag = heading[1].length < 3 ? 'h3' : 'h4'
      blocks.push(
        <Tag key={key} className={Tag === 'h3' ? 'pt-2 text-[1.2em] font-semibold tracking-tight text-ink' : 'pt-2 text-[1.05em] font-semibold text-ink'}>
          {inline(heading[2])}
        </Tag>,
      )
    } else if (/^---+$/.test(line)) {
      i++
      blocks.push(<hr key={key} className="border-line" />)
    } else if (BULLET.test(line)) {
      blocks.push(
        <ul key={key} className="list-disc space-y-1.5 pl-5 marker:text-ink-mute">
          {take(BULLET).map((item, n) => <li key={n} className="pl-1">{inline(item)}</li>)}
        </ul>,
      )
    } else if (NUMBER.test(line)) {
      const start = parseInt(line, 10)
      blocks.push(
        <ol key={key} start={start} className="list-decimal space-y-1.5 pl-5 tabular-nums marker:text-ink-mute">
          {take(NUMBER).map((item, n) => <li key={n} className="pl-1">{inline(item)}</li>)}
        </ol>,
      )
    } else if (line.startsWith('>')) {
      blocks.push(
        <blockquote key={key} className="rounded-lg bg-raised px-4 py-3 text-ink-soft">
          {inline(take(/^>\s?(.*)/).join(' '))}
        </blockquote>,
      )
    } else if (line.startsWith('|')) {
      const rows = take(/^(\|.*)/)
      const hasHead = rows[1] !== undefined && TABLE_RULE.test(rows[1])
      const body = hasHead ? rows.slice(2) : rows.slice(1)
      blocks.push(
        <div key={key} className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-110 text-left text-[0.92em]">
            <thead className="bg-raised text-ink">
              <tr>{cells(rows[0]).map((cell, n) => <th key={n} className="px-3.5 py-2.5 font-medium">{inline(cell)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((row, r) => (
                <tr key={r} className="border-t border-line align-top">
                  {cells(row).map((cell, n) => <td key={n} className="px-3.5 py-2.5">{inline(cell)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      )
    } else {
      const paragraph = [line]
      for (i++; i < lines.length && !startsBlock(lines[i]); i++) paragraph.push(lines[i])
      blocks.push(<p key={key} className="whitespace-pre-line">{inline(paragraph.join('\n'))}</p>)
    }
  }
  return blocks
}

export const Markdown = memo(function Markdown({ children }: { children: string }) {
  return <div className="space-y-4 text-chat leading-[1.7] text-ink-soft [overflow-wrap:anywhere]">{parse(children)}</div>
})
