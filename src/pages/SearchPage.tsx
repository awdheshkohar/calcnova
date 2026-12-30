import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useSeo } from '../hooks/useSeo'
import { calculators, searchCalculators } from '../calculators/registry'
import { CalculatorCard } from '../components/calculator/CalculatorCard'
import { Breadcrumbs } from '../components/common/Breadcrumbs'

export function SearchPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const [input, setInput] = useState(q)

  useEffect(() => setInput(q), [q])

  const results = useMemo(() => (q.trim() ? searchCalculators(q) : []), [q])

  useSeo({
    title: q ? `Search results for “${q}” | CalcNova` : 'Search calculators | CalcNova',
    description: q ? `CalcNova calculators matching “${q}”.` : 'Search all CalcNova calculators by name, keyword or category.',
    path: q ? `/search?q=${encodeURIComponent(q)}` : '/search',
    noindex: true,
  })

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setParams(input.trim() ? { q: input.trim() } : {}, { replace: true })
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Search' }]} />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Search calculators</h1>

      <form onSubmit={onSubmit} role="search" className="mt-6 flex max-w-xl items-center gap-2 rounded-2xl border border-ink-200 bg-white p-2 shadow-soft dark:border-ink-700 dark:bg-ink-900">
        <Search className="ml-2 h-5 w-5 shrink-0 text-ink-400" aria-hidden="true" />
        <label htmlFor="search-page-input" className="sr-only">Search calculators</label>
        <input id="search-page-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="EMI, BMI, percentage, GST…" className="h-10 min-w-0 flex-1 bg-transparent px-1 outline-none" />
        <button type="submit" className="cn-btn-primary">Search</button>
      </form>

      {q && (
        <p className="mt-6 text-sm text-ink-500" aria-live="polite">
          {results.length} result{results.length === 1 ? '' : 's'} for “{q}”
        </p>
      )}

      {q && results.length > 0 && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((c) => (
            <CalculatorCard key={c.slug} calc={c} />
          ))}
        </div>
      )}

      {q && results.length === 0 && (
        <div className="mt-8 cn-card p-8">
          <p className="font-medium">No calculator matches “{q}”.</p>
          <p className="mt-1 text-sm text-ink-500">Try a simpler word, or browse the most used calculators below.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {calculators.filter((c) => c.popular).slice(0, 8).map((c) => (
              <CalculatorCard key={c.slug} calc={c} />
            ))}
          </div>
        </div>
      )}

      {!q && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold">Popular calculators</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {calculators.filter((c) => c.popular).slice(0, 8).map((c) => (
              <CalculatorCard key={c.slug} calc={c} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
