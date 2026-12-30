import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { searchCalculators } from '../../calculators/registry'
import { categoryById } from '../../data/categories'
import { Icon } from '../common/Icon'

/** Global command palette (Ctrl/Cmd + K) and search dialog. */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  const results = useMemo(() => searchCalculators(query).slice(0, 8), [query])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
      window.setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const go = (slug: string) => {
    navigate(`/calculator/${slug}`)
    onClose()
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (results[active]) go(results[active].slug)
    else {
      navigate(`/search?q=${encodeURIComponent(query)}`)
      onClose()
    }
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, Math.max(results.length - 1, 0)))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink-950/50 p-4 pt-[12vh] backdrop-blur-sm no-print" role="dialog" aria-modal="true" aria-label="Search calculators" onClick={onClose}>
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-2xl animate-pop dark:border-ink-800 dark:bg-ink-900" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={onSubmit} className="flex items-center gap-3 border-b border-ink-100 px-4 dark:border-ink-800">
          <Search className="h-5 w-5 shrink-0 text-ink-400" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
            placeholder="Search calculators — try EMI, BMI, GST…"
            className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-400"
            aria-label="Search calculators"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-results"
          />
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800" aria-label="Close search">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
        <ul id="command-results" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && (
            <li className="px-3 py-6 text-center text-sm text-ink-500">
              No calculator matches "{query}". Press Enter to see all search results.
            </li>
          )}
          {results.map((c, i) => (
            <li key={c.slug} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(c.slug)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${i === active ? 'bg-brand-50 dark:bg-brand-950/60' : ''}`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300">
                  <Icon name={c.icon} className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{c.name}</span>
                  <span className="block truncate text-xs text-ink-500">{categoryById.get(c.category)?.name} · {c.shortDescription}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-ink-100 px-4 py-2 text-[11px] text-ink-400 dark:border-ink-800">
          <span>↑ ↓ to navigate · Enter to open · Esc to close</span>
          <span>Calculations stay on your device</span>
        </div>
      </div>
    </div>
  )
}
