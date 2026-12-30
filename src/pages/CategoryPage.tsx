import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSeo } from '../hooks/useSeo'
import { getByCategory, calculators } from '../calculators/registry'
import { categories, categoryBySlug } from '../data/categories'
import { CalculatorCard } from '../components/calculator/CalculatorCard'
import { Breadcrumbs } from '../components/common/Breadcrumbs'
import { Icon } from '../components/common/Icon'
import { NotFoundPage } from './NotFoundPage'

export function CategoryPage() {
  const { slug = '' } = useParams()
  const cat = categoryBySlug.get(slug)
  const list = useMemo(() => (cat ? getByCategory(cat.id) : []), [cat])

  useSeo({
    title: cat ? `${cat.name} Calculators — ${list.length} Free Tools | CalcNova` : 'Category not found | CalcNova',
    description: cat ? `${cat.description} Free, accurate and private — all ${list.length} ${cat.name.toLowerCase()} calculators run in your browser.` : 'This category does not exist.',
    path: `/category/${slug}`,
    noindex: !cat,
    jsonLd: cat
      ? {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `${cat.name} calculators`,
          url: `https://calcnova.app/category/${cat.slug}`,
          hasPart: list.map((c) => ({ '@type': 'SoftwareApplication', name: c.name, url: `https://calcnova.app/calculator/${c.slug}` })),
        }
      : undefined,
  })

  if (!cat) return <NotFoundPage />

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'All calculators', to: '/calculators' }, { label: cat.name }]} />

      <header className="relative overflow-hidden rounded-3xl border border-ink-200/80 bg-white p-6 shadow-soft sm:p-8 dark:border-ink-800 dark:bg-ink-900">
        <div aria-hidden="true" className={`absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br ${cat.gradient} opacity-20 blur-3xl`} />
        <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${cat.gradient} text-white shadow-lift`}>
          <Icon name={cat.icon} className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{cat.name} Calculators</h1>
        <p className="mt-2 max-w-2xl text-ink-600 dark:text-ink-300">{cat.description}</p>
        <p className="mt-3 text-sm text-ink-500">{list.length} calculator{list.length === 1 ? '' : 's'} in this category</p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((c) => (
          <CalculatorCard key={c.slug} calc={c} showCategory={false} />
        ))}
      </div>

      <section aria-labelledby="other-cats" className="mt-14">
        <h2 id="other-cats" className="text-lg font-semibold">Other categories</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.filter((c) => c.id !== cat.id).map((c) => (
            <Link key={c.id} to={`/category/${c.slug}`} className="cn-chip">{c.name}</Link>
          ))}
        </div>
        <p className="mt-6 text-sm text-ink-500">
          Looking for something specific? <Link to="/calculators" className="font-medium text-brand-600 hover:underline dark:text-brand-300">Browse all {calculators.length} calculators</Link>.
        </p>
      </section>
    </div>
  )
}
