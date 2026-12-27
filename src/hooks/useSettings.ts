import { useEffect, useState } from 'react'
import { defaultSettings, models } from '../config'
import type { Settings } from '../types'

const KEY = 'intoroot:settings'
const textSizes = { small: '14px', medium: '15px', large: '17px' }

const isBoolean = (value: unknown) => typeof value === 'boolean'
const oneOf = (...allowed: string[]) => (value: unknown) => allowed.includes(value as string)

/** What a saved value must look like to be used. */
const isValid: Record<keyof Settings, (value: unknown) => boolean> = {
  name: (value) => typeof value === 'string',
  theme: oneOf('dark', 'light', 'system'),
  accent: oneOf('violet', 'blue', 'green', 'rose'),
  textSize: oneOf(...Object.keys(textSizes)),
  defaultModelId: oneOf(...models.map((m) => m.id)),
  sendOnEnter: isBoolean,
  showSuggestions: isBoolean,
}

/** Saved settings, with the default in place of anything missing or damaged. */
function load(): Settings {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    if (typeof saved !== 'object' || saved === null) return defaultSettings
    const valid = Object.entries(saved).filter(
      ([key, value]) => Object.hasOwn(isValid, key) && isValid[key as keyof Settings](value),
    )
    return { ...defaultSettings, ...Object.fromEntries(valid) }
  } catch {
    return defaultSettings
  }
}

/** Preferences, remembered in this browser and applied to the page. */
export function useSettings() {
  const [settings, setSettings] = useState(load)
  const [systemDark, setSystemDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)

  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setSystemDark(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const resolvedTheme = settings.theme === 'system' ? (systemDark ? 'dark' : 'light') : settings.theme

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = resolvedTheme
    root.dataset.accent = settings.accent
    root.style.setProperty('--font-size-chat', textSizes[settings.textSize])
    try {
      localStorage.setItem(KEY, JSON.stringify(settings))
    } catch {
      // Private browsing can block storage. The settings still work until reload.
    }
  }, [settings, resolvedTheme])

  const update = (patch: Partial<Settings>) => setSettings((current) => ({ ...current, ...patch }))

  return { settings, update, resolvedTheme }
}
