import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Info } from 'lucide-react'
import { useSeo } from '../hooks/useSeo'
import { getCalculator, relatedCalculators, calculatorBySlug } from '../calculators/registry'
import { categoryById } from '../data/categories'
import { CalculatorRunner } from '../components/calculator/CalculatorRunner'
import { Breadcrumbs } from '../components/common/Breadcrumbs'
import { Icon } from '../components/common/Icon'
import { NotFoundPage } from './NotFoundPage'

export function CalculatorPage() {
  const { slug = '' } = useParams()
  const calc = getCalculator(slug)

  const related = useMemo(() => (calc ? relatedCalculators(calc, 4) : []), [calc])

  // Worked example is computed with the real calculator function, so it can never disagree with the tool.
  const example = useMemo(() => {
    if (!calc) return null
    try {
      return calc.calculate(calc.example.values)
    } catch {
      return null
    }
  }, [calc])

  useSeo({
    title: calc ? `${calc.name} — Free Online Calculator | CalcNova` : 'Calculator not found | CalcNova',
    description: calc ? calc.description : 'This calculator does not exist.',
    path: calc ? `/calculator/${calc.slug}` : '/calculator',
    noindex: !calc,
    jsonLd: calc
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: calc.name,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Any',
            url: `https://calcnova.app/calculator/${calc.slug}`,
            description: calc.description,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://calcnova.app/' },
              { '@type': 'ListItem', position: 2, name: 'Calculators', item: 'https://calcnova.app/calculators' },
              { '@type': 'ListItem', position: 3, name: calc.name, item: `https://calcnova.app/calculator/${calc.slug}` },
            ],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: calc.faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          },
        ]
      : undefined,
  })

  if (!calc) return <NotFoundPage />

  const cat = categoryById.get(calc.category)

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: cat?.name ?? 'Calculators', to: `/category/${cat?.slug ?? ''}` }, { label: calc.name }]} />

      <header className="mb-8 max-w-3xl">
        <div className="flex items-center gap-3">
          <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${cat?.gradient ?? 'from-brand-500 to-brand-600'} text-white shadow-lift`}>
            <Icon name={calc.icon} className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-300">{cat?.name}</p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{calc.name}</h1>
          </div>
        </div>
        <p className="mt-4 text-[15px] leading-relaxed text-ink-600 dark:text-ink-300">{calc.description}</p>
        <p className="mt-2 text-xs text-ink-400">Last reviewed: {calc.updated ?? '2026-01-15'} · Runs entirely in your browser</p>
      </header>

      <CalculatorRunner calc={calc} />

      {/* ---------------- Formula ---------------- */}
      <section aria-labelledby="formula-heading" className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="cn-card p-6">
          <h2 id="formula-heading" className="text-lg font-semibold">Formula</h2>
          <div className="mt-4 space-y-2.5">
            {calc.formula.map((line, i) => (
              <p key={i} className="rounded-xl bg-ink-50 px-4 py-3 font-mono text-sm leading-relaxed text-ink-800 dark:bg-ink-950/70 dark:text-ink-100">
                {line}
              </p>
            ))}
          </div>
        </div>
        <div className="cn-card p-6">
          <h2 className="text-lg font-semibold">What the variables mean</h2>
          <dl className="mt-4 divide-y divide-ink-100 dark:divide-ink-800">
            {calc.variables.map((v) => (
              <div key={v.symbol} className="flex gap-4 py-2.5">
                <dt className="w-24 shrink-0 font-mono text-sm font-semibold text-brand-600 dark:text-brand-300">{v.symbol}</dt>
                <dd className="text-sm leading-relaxed text-ink-600 dark:text-ink-300">{v.meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------------- Worked example ---------------- */}
      {example && (
        <section aria-labelledby="example-heading" className="mt-8">
          <div className="cn-card p-6">
            <h2 id="example-heading" className="text-lg font-semibold">Worked example</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{calc.example.caption}.</p>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              {calc.fields
                .filter((f) => calc.example.values[f.id] !== undefined)
                .map((f) => (
                  <div key={f.id} className="rounded-xl border border-ink-100 px-4 py-2.5 dark:border-ink-800">
                    <dt className="text-xs text-ink-500">{f.label}</dt>
                    <dd className="text-sm font-semibold">{calc.example.values[f.id]}{f.unit ? ' ' + f.unit : ''}</dd>
                  </div>
                ))}
            </dl>
            <div className="mt-4 rounded-xl bg-brand-50 px-4 py-3 dark:bg-brand-950/50">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-300">{example.primary.label}</p>
              <p className="mt-0.5 text-xl font-bold text-ink-900 dark:text-white">{example.primary.value}</p>
              {example.note && <p className="mt-1.5 text-sm text-ink-600 dark:text-ink-300">{example.note}</p>}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- Educational content ---------------- */}
      <section aria-labelledby="guide-heading" className="mt-12">
        <h2 id="guide-heading" className="text-2xl font-bold tracking-tight">How it works</h2>
        <div className="cn-prose mt-4 grid gap-6 md:grid-cols-2">
          {calc.content.map((s) => (
            <article key={s.heading} className="cn-card p-6">
              <h3 className="mb-2 text-base font-semibold text-ink-900 dark:text-white">{s.heading}</h3>
              <p>{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ---------------- FAQs ---------------- */}
      <section aria-labelledby="faq-heading" className="mt-12 max-w-3xl">
        <h2 id="faq-heading" className="text-2xl font-bold tracking-tight">Frequently asked questions</h2>
        <div className="mt-4 divide-y divide-ink-200 rounded-2xl border border-ink-200 bg-white dark:divide-ink-800 dark:border-ink-800 dark:bg-ink-900">
          {calc.faqs.map((f) => (
            <details key={f.q} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink-900 dark:text-white">
                {f.q}
                <span className="text-ink-400 transition group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ---------------- Disclaimer ---------------- */}
      {(calc.disclaimer || calc.category === 'finance' || calc.category === 'science') && (
        <aside className="mt-8 flex max-w-3xl items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">
            {calc.disclaimer ??
              (calc.category === 'finance'
                ? 'This calculator gives a general estimate for planning. It is not financial advice; rates, rules and fees vary by lender and change over time.'
                : 'This calculator gives a general estimate for study or everyday use. It is not medical advice — consult a qualified professional for personal decisions.')}
          </p>
        </aside>
      )}

      {/* ---------------- Related ---------------- */}
      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mt-12">
          <h2 id="related-heading" className="text-2xl font-bold tracking-tight">Related calculators</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <Link key={r.slug} to={`/calculator/${r.slug}`} className="cn-bento group flex items-center gap-3 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
                  <Icon name={r.icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold group-hover:text-brand-700 dark:group-hover:text-brand-300">{r.name}</span>
                  <span className="block truncate text-xs text-ink-500">{r.shortDescription}</span>
                </span>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-ink-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Canonical internal link to the category page for crawlers and readers */}
      <p className="mt-10 text-sm text-ink-500">
        More in{' '}
        <Link to={`/category/${cat?.slug}`} className="font-medium text-brand-600 hover:underline dark:text-brand-300">
          {cat?.name}
        </Link>
        .{calculatorBySlug.size > 0 ? ` Browse all ${calculatorBySlug.size} calculators.` : ''}
      </p>
    </div>
  )
}
