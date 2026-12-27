import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { copyText } from '../../lib/utils'
import { IconButton } from './IconButton'

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    if (!(await copyText(text))) return
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <IconButton size="sm" label={copied ? 'Copied' : label} onClick={copy}>
      {copied ? <Check size={15} className="animate-pop text-accent-text" /> : <Copy size={15} />}
    </IconButton>
  )
}
