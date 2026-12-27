import type { Conversation } from '../types'

const DAY = 86_400_000

/** Groups conversations the way the sidebar shows them. Empty groups are left out. */
export function groupConversations(conversations: Conversation[]) {
  const midnight = new Date().setHours(0, 0, 0, 0)
  const groups: { label: string; items: Conversation[] }[] = [
    { label: 'Pinned', items: [] },
    { label: 'Today', items: [] },
    { label: 'Yesterday', items: [] },
    { label: 'Previous 7 days', items: [] },
    { label: 'Older', items: [] },
  ]
  for (const item of [...conversations].sort((a, b) => b.updatedAt - a.updatedAt)) {
    const index = item.pinned
      ? 0
      : item.updatedAt >= midnight
        ? 1
        : item.updatedAt >= midnight - DAY
          ? 2
          : item.updatedAt >= midnight - 7 * DAY
            ? 3
            : 4
    groups[index].items.push(item)
  }
  return groups.filter((group) => group.items.length > 0)
}
