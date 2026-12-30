import { Link } from 'react-router-dom'
import { useSeo } from '../hooks/useSeo'
import { popularCalculators } from '../calculators/registry'

export function NotFoundPage() {
  useSeo({ title: 'Page not found | CalcNova', description: 'The page you are looking for does not exist on CalcNova.', path: '/404', noindex: true })
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-300">Error 404</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">We could not find that page</h1>
      <p className="mx-auto mt-4 max-w-lg text-ink-600 dark:text-ink-300">
        The link may be broken, or the calculator may have moved. Try the search, or start from one of the popular calculators below.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="cn-btn-primary">Go to homepage</Link>
        <Link to="/calculators" className="cn-btn-ghost">Browse all calculators</Link>
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {popularCalculators.slice(0, 8).map((c) => (
          <Link key={c.slug} to={`/calculator/${c.slug}`} className="cn-chip">{c.name}</Link>
        ))}
      </div>
    </div>
  )
}
