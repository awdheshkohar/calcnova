import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'

const KEY = 'calcnova.history'
export interface HistoryEntry {
  slug: string
  at: number
  summary?: string
}

const MAX = 12

export function useHistory() {
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>(KEY, [])
  const record = useCallback(
    (slug: string, summary?: string) => {
      setHistory((prev) => {
        const next = [{ slug, at: Date.now(), summary }, ...prev.filter((h) => h.slug !== slug)]
        return next.slice(0, MAX)
      })
    },
    [setHistory],
  )
  const clear = useCallback(() => setHistory([]), [setHistory])
  return { history, record, clear }
}
