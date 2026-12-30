import { Link } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'

export interface Crumb { label: string; to?: string }

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-500 dark:text-ink-400">
        <li>
          <Link to="/" className="inline-flex items-center gap-1 rounded px-1 py-0.5 transition hover:text-brand-600 dark:hover:text-brand-300">
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Home</span>
          </Link>
        </li>
        {items.map((c, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-ink-300 dark:text-ink-600" aria-hidden="true" />
            {c.to ? (
              <Link to={c.to} className="rounded px-1 py-0.5 transition hover:text-brand-600 dark:hover:text-brand-300">{c.label}</Link>
            ) : (
              <span aria-current="page" className="px-1 py-0.5 font-medium text-ink-700 dark:text-ink-200">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
