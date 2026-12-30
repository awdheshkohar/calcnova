import { Link } from 'react-router-dom'
import type { CalculatorDef } from '../../types/calculator'
import { Icon } from '../common/Icon'
import { categoryById } from '../../data/categories'

export function CalculatorCard({ calc, showCategory = true }: { calc: CalculatorDef; showCategory?: boolean }) {
  const cat = categoryById.get(calc.category)
  return (
    <Link
      to={`/calculator/${calc.slug}`}
      className="cn-bento group flex flex-col p-5"
      aria-label={`Open ${calc.name}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${cat?.gradient ?? 'from-brand-500 to-brand-600'} text-white shadow-soft`}>
          <Icon name={calc.icon} className="h-5 w-5" />
        </span>
        {showCategory && cat && (
          <span className="rounded-full bg-ink-100 px-2.5 py-1 text-[11px] font-medium text-ink-500 dark:bg-ink-800 dark:text-ink-300">{cat.name}</span>
        )}
      </div>
      <h3 className="mt-4 text-[15px] font-semibold text-ink-900 transition group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">{calc.name}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-500 dark:text-ink-400">{calc.shortDescription}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 opacity-0 transition group-hover:opacity-100 dark:text-brand-300">
        Open calculator <span aria-hidden="true">→</span>
      </span>
    </Link>
  )
}
