export type PreviewKind = 'code' | 'chart' | 'plan' | 'letter'

export interface SuggestedPrompt {
  title: string
  prompt: string
  /** Which small illustration the card shows. See PromptPreview.tsx. */
  preview: PreviewKind
}

export const suggestedPrompts: SuggestedPrompt[] = [
  {
    title: 'Fix a bug',
    prompt: 'My React search box shows stale results when I type fast. Why?',
    preview: 'code',
  },
  {
    title: 'Read the numbers',
    prompt: 'Signups went up 18% last month but activation fell. What should I look at first?',
    preview: 'chart',
  },
  {
    title: 'Make a plan',
    prompt: 'Turn a rough product idea into a two-week launch plan for a team of three.',
    preview: 'plan',
  },
  {
    title: 'Draft an email',
    prompt: 'Write a short email telling customers our prices go up in March.',
    preview: 'letter',
  },
]
