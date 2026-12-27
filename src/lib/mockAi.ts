import { fallbackReplies, scriptedReplies } from '../data/replies'

export interface ReplyRequest {
  /** The user message being answered. */
  prompt: string
  modelId: string
  /** 0 for the first answer, then 1, 2... each time the user regenerates. */
  attempt: number
  signal: AbortSignal
}

const speed: Record<string, { think: number; tick: number }> = {
  'intoroot-swift': { think: 600, tick: 14 },
  'intoroot-pro': { think: 1300, tick: 24 },
  'intoroot-reason': { think: 2600, tick: 28 },
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer)
      reject(new DOMException('Stopped', 'AbortError'))
    }
    if (signal.aborted) return reject(new DOMException('Stopped', 'AbortError'))
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', stop)
      resolve()
    }, ms)
    signal.addEventListener('abort', stop, { once: true })
  })

function pickReply(prompt: string, attempt: number) {
  const match = scriptedReplies.find((reply) => reply.match.test(prompt))
  const options = match?.versions ?? fallbackReplies
  return options[attempt % options.length]
}

/**
 * Simulated AI. Yields the response in small pieces, like a streaming API.
 *
 * TO CONNECT A REAL MODEL, replace the body of this function: call your own
 * backend and `yield` each piece of text as it arrives. Nothing else in the
 * template needs to change. Keep API keys on the server.
 */
export async function* streamReply({ prompt, modelId, attempt, signal }: ReplyRequest): AsyncGenerator<string> {
  const { think, tick } = speed[modelId] ?? speed['intoroot-pro']
  await wait(think, signal)
  const words = pickReply(prompt, attempt).match(/\s*\S+/g) ?? []
  for (let i = 0; i < words.length; ) {
    const size = 1 + Math.floor(Math.random() * 3)
    yield words.slice(i, i + size).join('')
    i += size
    await wait(tick + Math.random() * tick, signal)
  }
}
