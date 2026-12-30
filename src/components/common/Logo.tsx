import { Link } from 'react-router-dom'

/** CalcNova mark: a "nova" spark inside a rounded tile, drawn inline so it needs no image request. */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5" aria-label="CalcNova home">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-accent-500 shadow-lift transition group-hover:scale-105">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M12 2.5l1.9 5.1 5.1 1.9-5.1 1.9L12 16.5l-1.9-5.1L5 9.5l5.1-1.9L12 2.5z" fill="white" />
          <circle cx="18.5" cy="18" r="1.6" fill="white" fillOpacity=".85" />
        </svg>
      </span>
      {!compact && (
        <span className="text-lg font-bold tracking-tight text-ink-900 dark:text-white">
          Calc<span className="cn-gradient-text">Nova</span>
        </span>
      )}
    </Link>
  )
}
