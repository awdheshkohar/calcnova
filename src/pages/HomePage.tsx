import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Clock, Lock, Search, Sparkles, Zap, ShieldCheck } from 'lucide-react'
import { useSeo } from '../hooks/useSeo'
import { calculators, featuredCalculators, popularCalculators, calculatorBySlug } from '../calculators/registry'
import { categories, categoryById } from '../data/categories'
import { CalculatorCard } from '../components/calculator/CalculatorCard'
import { Icon } from '../components/common/Icon'
import { useHistory } from '../hooks/useHistory'
import { PageShell } from '../components/layout/PageShell'

const quickSearches = ['EMI', 'BMI', 'GST', 'Percentage', 'Age', 'SIP']

const guides = [
  { title: 'How compound interest really works', blurb: 'Why frequency matters, and how to estimate doubling time with the rule of 72.', to: '/calculator/compound-interest-calculator', tag: 'Finance' },
  { title: 'Reading your BMI, the Indian way', blurb: 'WHO and Indian cut-offs, and what BMI cannot tell you.', to: '/calculator/bmi-calculator', tag: 'Health' },
  { title: 'Old vs new tax regime in plain terms', blurb: 'Which deductions the new regime gives up and who still benefits from it.', to: '/calculator/income-tax-calculator', tag: 'Tax' },
  { title: 'Metric ↔ imperial without the errors', blurb: 'The exact factors behind inches, miles, pounds and gallons.', to: '/calculator/length-converter', tag: 'Conversion' },
]

export function HomePage() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const { history } = useHistory()

  const recent = useMemo(
    () => history.map((h) => calculatorBySlug.get(h.slug)).filter((c): c is NonNullable<typeof c> => Boolean(c)).slice(0, 6),
    [history],
  )

  useSeo({
    title: 'CalcNova — Free Online Calculators, Done Right',
    description: 'Fast, accurate and private calculators for finance, math, health, dates, conversions and developer work. All calculations run in your browser.',
    path: '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'CalcNova',
      url: 'https://calcnova.app/',
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://calcnova.app/search?q={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    },
  })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden border-b border-ink-200/70 dark:border-ink-800/70">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-gradient-to-br from-brand-200/70 via-brand-100/40 to-accent-400/30 blur-3xl dark:from-brand-900/50 dark:via-brand-950/30 dark:to-accent-600/20" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(107,115,148,.18)_1px,transparent_0)] [background-size:22px_22px] dark:bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,.06)_1px,transparent_0)]" />
        </div>

        <div className="mx-auto max-w-4xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-white/70 px-3 py-1 text-xs font-semibold text-brand-700 backdrop-blur dark:border-brand-800 dark:bg-ink-900/70 dark:text-brand-200">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {calculators.length} calculators · {categories.length} categories · 100% on-device
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight text-ink-900 sm:text-6xl dark:text-white">
            Every number you need, <span className="cn-gradient-text">calculated right</span>.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-ink-600 dark:text-ink-300">
            CalcNova is a free calculator platform for money, study, health and engineering. Instant results, clear explanations, and your inputs never leave this device.
          </p>

          <form onSubmit={submit} className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-ink-200 bg-white p-2 shadow-lift dark:border-ink-700 dark:bg-ink-900" role="search">
            <Search className="ml-2 h-5 w-5 shrink-0 text-ink-400" aria-hidden="true" />
            <label htmlFor="hero-search" className="sr-only">Search calculators</label>
            <input
              id="hero-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search calculators — EMI, BMI, GST, percentage…"
              className="h-11 min-w-0 flex-1 bg-transparent px-1 text-[15px] outline-none placeholder:text-ink-400"
            />
            <button type="submit" className="cn-btn-primary shrink-0">Search</button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-ink-400">Popular:</span>
            {quickSearches.map((q) => (
              <button key={q} type="button" onClick={() => navigate(`/search?q=${encodeURIComponent(q)}`)} className="cn-chip">
                {q}
              </button>
            ))}
          </div>
        </div>
      </section>

      <PageShell>
        {/* ---------------- Popular ---------------- */}
        <section aria-labelledby="popular-heading">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 id="popular-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">Popular calculators</h2>
              <p className="mt-1 text-ink-500 dark:text-ink-400">The tools people reach for most often.</p>
            </div>
            <Link to="/calculators" className="hidden items-center gap-1 text-sm font-semibold text-brand-600 hover:underline sm:inline-flex dark:text-brand-300">
              View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popularCalculators.slice(0, 8).map((c) => (
              <CalculatorCard key={c.slug} calc={c} />
            ))}
          </div>
        </section>

        {/* ---------------- Categories bento ---------------- */}
        <section aria-labelledby="categories-heading" className="mt-16">
          <h2 id="categories-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">Browse by category</h2>
          <p className="mt-1 text-ink-500 dark:text-ink-400">Eight focused collections, each built around a real task.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat, i) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className={`cn-bento group flex flex-col justify-between p-5 ${i === 0 || i === 5 ? 'lg:col-span-2' : ''}`}
              >
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${cat.gradient} text-white`}>
                  <Icon name={cat.icon} className="h-5 w-5" />
                </span>
                <div className="mt-6">
                  <h3 className="text-base font-semibold group-hover:text-brand-700 dark:group-hover:text-brand-300">{cat.name}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-500 dark:text-ink-400">{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ---------------- Featured ---------------- */}
        <section aria-labelledby="featured-heading" className="mt-16">
          <h2 id="featured-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">Featured tools</h2>
          <p className="mt-1 text-ink-500 dark:text-ink-400">Hand-picked calculators with charts, breakdowns and worked examples.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCalculators.slice(0, 8).map((c) => (
              <CalculatorCard key={c.slug} calc={c} />
            ))}
          </div>
        </section>

        {/* ---------------- Recently used ---------------- */}
        <section aria-labelledby="recent-heading" className="mt-16">
          <div className="mb-6 flex items-center gap-2">
            <Clock className="h-5 w-5 text-brand-600 dark:text-brand-300" aria-hidden="true" />
            <h2 id="recent-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">Recently used</h2>
          </div>
          {recent.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recent.map((c) => (
                <Link key={c.slug} to={`/calculator/${c.slug}`} className="cn-card flex items-center gap-3 p-4 transition hover:border-brand-300 hover:shadow-lift dark:hover:border-brand-500/50">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
                    <Icon name={c.icon} className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{c.name}</span>
                    <span className="block truncate text-xs text-ink-500">{categoryById.get(c.category)?.name}</span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="cn-card p-6 text-sm text-ink-500 dark:text-ink-400">
              Nothing here yet. Calculators you open and use are listed here, stored only in this browser.
            </div>
          )}
        </section>

        {/* ---------------- Guides ---------------- */}
        <section aria-labelledby="guides-heading" className="mt-16">
          <h2 id="guides-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">Learn as you calculate</h2>
          <p className="mt-1 text-ink-500 dark:text-ink-400">Short, practical explainers written by the people who built the tools.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {guides.map((g) => (
              <Link key={g.to} to={g.to} className="cn-bento group p-6">
                <span className="text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-300">{g.tag}</span>
                <h3 className="mt-2 text-lg font-semibold group-hover:text-brand-700 dark:group-hover:text-brand-300">{g.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500 dark:text-ink-400">{g.blurb}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 dark:text-brand-300">
                  Read the guide <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* ---------------- Why CalcNova ---------------- */}
        <section aria-labelledby="why-heading" className="mt-16">
          <h2 id="why-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">Why use CalcNova</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: ShieldCheck, title: 'Private by design', text: 'No accounts, no cookies, no analytics. Inputs are processed in your browser and never sent to a server.' },
              { icon: Zap, title: 'Fast and offline', text: 'Installable as an app. Pages and calculators keep working offline once they have been cached.' },
              { icon: Sparkles, title: 'Shows the working', text: 'Every calculator gives the formula, variable definitions, a worked example and the reasoning behind the result.' },
              { icon: Lock, title: 'Honest about limits', text: 'Where a formula is an estimate or leaves something out, the page says so. No fake precision.' },
            ].map((f) => (
              <div key={f.title} className="cn-card p-5">
                <f.icon className="h-6 w-6 text-brand-600 dark:text-brand-300" aria-hidden="true" />
                <h3 className="mt-3 text-base font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500 dark:text-ink-400">{f.text}</p>
              </div>
            ))}
          </div>
        </section>
      </PageShell>
    </>
  )
}
