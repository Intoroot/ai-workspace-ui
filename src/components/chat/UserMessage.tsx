import type { Message } from '../../types'
import { CopyButton } from '../ui/CopyButton'
import { AttachmentChip } from './AttachmentChip'

export function UserMessage({ message }: { message: Message }) {
  const text = message.versions[0]
  return (
    <article aria-label="You" className="group flex flex-col items-end gap-2">
      {!!message.attachments?.length && (
        <div className="flex flex-wrap justify-end gap-2">
          {message.attachments.map((file) => <AttachmentChip key={file.id} file={file} />)}
        </div>
      )}
      {text && (
        <div className="flex max-w-[88%] items-end gap-1 sm:max-w-[80%]">
          <div className="opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100">
            <CopyButton text={text} label="Copy message" />
          </div>
          <p className="min-w-0 rounded-2xl rounded-br-md border border-line bg-raised px-4 py-2.5 text-chat leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
            {text}
          </p>
        </div>
      )}
    </article>
  )
}
