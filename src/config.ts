import type { Model, Settings } from './types'

/** Brand and workspace details. Edit these first. */
export const brand = {
  product: 'Intoroot',
  workspace: 'Intoroot Studio',
  email: 'hello@intoroot.example',
  plan: 'Team plan',
}

export const models: Model[] = [
  { id: 'intoroot-pro', name: 'Intoroot Pro', description: 'Best for writing, code and analysis', context: '200K' },
  { id: 'intoroot-swift', name: 'Intoroot Swift', description: 'Quick answers to everyday questions', context: '64K' },
  { id: 'intoroot-reason', name: 'Intoroot Reason', description: 'Takes longer on hard, multi-step problems', context: '400K' },
]

export const getModel = (id?: string) => models.find((m) => m.id === id) ?? models[0]

export const defaultSettings: Settings = {
  name: 'Intoroot User',
  theme: 'dark',
  accent: 'violet',
  textSize: 'medium',
  defaultModelId: 'intoroot-pro',
  sendOnEnter: true,
  showSuggestions: true,
}
