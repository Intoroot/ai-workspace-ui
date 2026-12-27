import { ArrowUp, Paperclip, Square } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent } from 'react'
import { cx, modKey, uid } from '../../lib/utils'
import type { Attachment } from '../../types'
import { AttachmentChip } from '../chat/AttachmentChip'
import { IconButton } from '../ui/IconButton'
import { Kbd } from '../ui/Kbd'
import { ModelSelect } from './ModelSelect'

export interface Draft {
  text: string
  files: Attachment[]
}

interface Props {
  modelId: string
  onModelChange: (id: string) => void
  /** Unsent text and files to start from, so a draft survives switching chats. */
  initialDraft?: Draft
  onDraftChange: (draft: Draft) => void
  onSend: (text: string, files: Attachment[]) => void
  onStop: () => void
  isBusy: boolean
  sendOnEnter: boolean
  /** Starts taller on the welcome screen. */
  roomy?: boolean
}

/** SVG is left out on purpose: opened in its own tab, an SVG can run scripts. */
const previewTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/avif']

export function Composer({
  modelId, onModelChange, initialDraft, onDraftChange, onSend, onStop, isBusy, sendOnEnter, roomy,
}: Props) {
  const [text, setText] = useState(initialDraft?.text ?? '')
  const [files, setFiles] = useState<Attachment[]>(initialDraft?.files ?? [])
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLTextAreaElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const canSend = !isBusy && (text.trim() !== '' || files.length > 0)

  // Focus on load, except on touch screens where it would open the keyboard.
  useLayoutEffect(() => {
    if (matchMedia('(pointer: fine)').matches) input.current?.focus()
  }, [])

  // Grow with the text, up to the max height set in the class list.
  useLayoutEffect(() => {
    const node = input.current!
    node.style.height = 'auto'
    node.style.height = `${node.scrollHeight}px`
  }, [text])

  function change(nextText: string, nextFiles: Attachment[]) {
    setText(nextText)
    setFiles(nextFiles)
    onDraftChange({ text: nextText, files: nextFiles })
  }

  function addFiles(list: FileList) {
    const added = [...list].map((file) => ({
      id: uid(),
      name: file.name,
      size: file.size,
      previewUrl: previewTypes.includes(file.type) ? URL.createObjectURL(file) : undefined,
    }))
    change(text, [...files, ...added])
  }

  function removeFile(file: Attachment) {
    if (file.previewUrl) URL.revokeObjectURL(file.previewUrl)
    change(text, files.filter((f) => f.id !== file.id))
    input.current?.focus()
  }

  function submit() {
    if (!canSend) return
    change('', [])
    onSend(text.trim(), files)
  }

  function onKeyDown(event: KeyboardEvent) {
    // isComposing: Enter is confirming a word in an input method such as Japanese.
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
    const wantsSend = sendOnEnter ? !event.shiftKey : event.metaKey || event.ctrlKey
    if (!wantsSend) return
    event.preventDefault()
    submit()
  }

  function onPaste(event: ClipboardEvent) {
    if (!event.clipboardData.files.length) return
    event.preventDefault()
    addFiles(event.clipboardData.files)
  }

  function onDrop(event: DragEvent) {
    event.preventDefault()
    setDragging(false)
    if (event.dataTransfer.files.length) addFiles(event.dataTransfer.files)
  }

  return (
    <div>
      <form
        onSubmit={(event) => { event.preventDefault(); submit() }}
        onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false) }}
        onDrop={onDrop}
        className={cx(
          'rounded-2xl border bg-raised shadow-card transition-[border-color,box-shadow] duration-200',
          dragging
            ? 'border-accent-text ring-4 ring-accent/20'
            : 'border-line hover:border-line-strong focus-within:border-accent-text/50 focus-within:ring-4 focus-within:ring-accent/10',
        )}
      >
        {files.length > 0 && (
          <div className="flex flex-wrap gap-2 px-3 pt-3">
            {files.map((file) => <AttachmentChip key={file.id} file={file} onRemove={() => removeFile(file)} />)}
          </div>
        )}
        <textarea
          ref={input}
          id="prompt"
          rows={roomy ? 3 : 1}
          value={text}
          onChange={(event) => change(event.target.value, files)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          aria-label="Message"
          placeholder={dragging ? 'Drop files to attach them' : roomy ? 'Ask anything' : 'Reply'}
          className="block max-h-[min(40dvh,320px)] w-full resize-none bg-transparent px-4 pt-3.5 pb-1 text-base leading-relaxed outline-none placeholder:text-ink-mute sm:text-chat"
        />
        <div className="flex items-center gap-1 p-2">
          <input
            ref={picker}
            type="file"
            multiple
            hidden
            onChange={(event) => { if (event.target.files) addFiles(event.target.files); event.target.value = '' }}
          />
          <IconButton label="Attach files" onClick={() => picker.current?.click()}><Paperclip size={17} /></IconButton>
          <ModelSelect value={modelId} onChange={onModelChange} />
          <span className="flex-1" />
          {isBusy ? (
            <button
              type="button"
              aria-label="Stop response"
              title="Stop response"
              onClick={onStop}
              className="grid size-9 place-items-center rounded-lg bg-ink text-panel transition-opacity hover:opacity-85"
            >
              <Square size={13} fill="currentColor" />
            </button>
          ) : (
            <button
              type="submit"
              aria-label="Send message"
              title="Send message"
              disabled={!canSend}
              className="grid size-9 place-items-center rounded-lg bg-accent text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2)] transition duration-150 hover:bg-accent-hover active:scale-95 disabled:bg-active disabled:text-ink-mute disabled:shadow-none"
            >
              <ArrowUp size={18} strokeWidth={2.25} />
            </button>
          )}
        </div>
      </form>
      <p className="mt-2.5 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-xs text-ink-mute pointer-coarse:hidden">
        <Kbd>{sendOnEnter ? 'Enter' : `${modKey} Enter`}</Kbd> to send
        <span aria-hidden="true" className="mx-1">·</span>
        <Kbd>{sendOnEnter ? 'Shift Enter' : 'Enter'}</Kbd> for a new line
      </p>
    </div>
  )
}
