export type Role = 'user' | 'assistant'

export interface Attachment {
  id: string
  name: string
  size: number
  /** Object URL, set for images only. */
  previewUrl?: string
}

export interface Message {
  id: string
  role: Role
  /** One entry per version. Regenerating a response adds a version. */
  versions: string[]
  /** Index of the version on screen. */
  current: number
  /** thinking: waiting for the first words. streaming: text is arriving. */
  status: 'thinking' | 'streaming' | 'done' | 'stopped'
  modelId?: string
  attachments?: Attachment[]
}

export interface Conversation {
  id: string
  title: string
  updatedAt: number
  pinned?: boolean
  messages: Message[]
}

export interface Model {
  id: string
  name: string
  description: string
  context: string
}

export type Theme = 'dark' | 'light' | 'system'
export type Accent = 'violet' | 'blue' | 'green' | 'rose'
export type TextSize = 'small' | 'medium' | 'large'

export interface Settings {
  name: string
  theme: Theme
  accent: Accent
  textSize: TextSize
  defaultModelId: string
  sendOnEnter: boolean
  showSuggestions: boolean
}
