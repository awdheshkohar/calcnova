import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useSeo } from '../hooks/useSeo'
import { calculators, searchCalculators } from '../calculators/registry'
import { categories, categoryById } from '../data/categories'
import { CalculatorCard } from '../components/calculator/CalculatorCard'
import { Breadcrumbs } from '../components/common/Breadcrumbs'
import type { CategoryId } from '../types/calculator'

type SortKey = 'popular' | 'name' | 'category'

export function AllCalculatorsPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryId | 'all'>('all')
  const [sort, setSort] = useState<SortKey>('popular')

  useSeo({
    title: `All Calculators — ${calculators.length} Free Tools | CalcNova`,
    description: `Browse all ${calculators.length} CalcNova calculators across ${categories.length} categories: finance, math, health, conversions, dates, construction, developer tools and education.`,
    path: '/calculators',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'All CalcNova calculators',
      url: 'https://calcnova.app/calculators',
      numberOfItems: calculators.length,
    },
  })

  const list = useMemo(() => {
    let out = searchCalculators(query, calculators)
    if (category !== 'all') out = out.filter((c) => c.category === category)
    const sorted = [...out]
    if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name))
    else if (sort === 'category') sorted.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))
    else sorted.sort((a, b) => Number(Boolean(b.popular)) - Number(Boolean(a.popular)) || Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    return sorted
  }, [query, category, sort])

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'All calculators' }]} />
      <header className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">All calculators</h1>
        <p className="mt-2 text-ink-600 dark:text-ink-300">
          {calculators.length} working calculators across {categories.length} categories. Every one is tested, free and runs offline in your browser.
        </p>
      </header>

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
          <label htmlFor="all-search" className="sr-only">Filter calculators</label>
          <input id="all-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter by name or keyword" className="cn-input pl-10" />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="sort" className="text-sm text-ink-500">Sort</label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="cn-input w-auto py-2">
            <option value="popular">Most popular</option>
            <option value="name">Name (A–Z)</option>
            <option value="category">Category</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button type="button" onClick={() => setCategory('all')} aria-pressed={category === 'all'} className={`cn-chip ${category === 'all' ? 'border-brand-500 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-950 dark:text-brand-200' : ''}`}>
          All ({calculators.length})
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            aria-pressed={category === c.id}
            className={`cn-chip ${category === c.id ? 'border-brand-500 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-950 dark:text-brand-200' : ''}`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm text-ink-500" aria-live="polite">
        Showing {list.length} of {calculators.length} calculators
      </p>

      {list.length > 0 ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((c) => (
            <CalculatorCard key={c.slug} calc={c} />
          ))}
        </div>
      ) : (
        <div className="mt-8 cn-card p-10 text-center">
          <p className="font-medium">No calculator matches your filters.</p>
          <p className="mt-1 text-sm text-ink-500">Try a different keyword or choose “All”.</p>
          <button type="button" onClick={() => { setQuery(''); setCategory('all') }} className="cn-btn-ghost mt-4">Clear filters</button>
        </div>
      )}

      <nav aria-label="Categories" className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((c) => (
          <a key={c.id} href={`/category/${c.slug}`} className="text-sm text-ink-500 hover:text-brand-600 dark:text-ink-400 dark:hover:text-brand-300">
            {categoryById.get(c.id)?.name} calculators →
          </a>
        ))}
      </nav>
    </div>
  )
}
