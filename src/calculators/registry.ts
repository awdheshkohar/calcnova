import type { CalculatorDef, CategoryId } from '../types/calculator'
import { mathCalculators } from './math'
import { financeCalculators } from './finance'
import { conversionCalculators } from './conversion'
import { dateTimeCalculators } from './date-time'
import { scienceCalculators } from './science'
import { constructionCalculators } from './construction'
import { developerCalculators } from './developer'
import { educationCalculators } from './education'

/**
 * The single source of truth for every calculator in the app.
 * Only calculators that are fully implemented and covered by unit tests are listed.
 */
export const calculators: CalculatorDef[] = [
  ...mathCalculators,
  ...financeCalculators,
  ...conversionCalculators,
  ...dateTimeCalculators,
  ...scienceCalculators,
  ...constructionCalculators,
  ...developerCalculators,
  ...educationCalculators,
]

export const calculatorBySlug = new Map<string, CalculatorDef>(calculators.map((c) => [c.slug, c]))
export const calculatorById = new Map<string, CalculatorDef>(calculators.map((c) => [c.id, c]))

export function getCalculator(slug: string): CalculatorDef | undefined {
  return calculatorBySlug.get(slug)
}

export function getByCategory(category: CategoryId): CalculatorDef[] {
  return calculators.filter((c) => c.category === category)
}

export function countByCategory(): Record<CategoryId, number> {
  const counts = {} as Record<CategoryId, number>
  for (const c of calculators) counts[c.category] = (counts[c.category] ?? 0) + 1
  return counts
}

/** Resolve a calculator's related slugs to real calculators (silently drops unknown slugs). */
export function relatedCalculators(c: CalculatorDef, limit = 4): CalculatorDef[] {
  const out: CalculatorDef[] = []
  for (const slug of c.related ?? []) {
    const r = calculatorBySlug.get(slug)
    if (r && r.slug !== c.slug) out.push(r)
  }
  if (out.length < limit) {
    for (const r of calculators) {
      if (out.length >= limit) break
      if (r.category === c.category && r.slug !== c.slug && !out.includes(r)) out.push(r)
    }
  }
  return out.slice(0, limit)
}

function haystack(c: CalculatorDef): string {
  return [c.name, c.shortDescription, c.description, c.category, ...c.keywords].join(' ').toLowerCase()
}

/** Ranked search over name, description, keywords and category. */
export function searchCalculators(query: string, list: CalculatorDef[] = calculators): CalculatorDef[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  const terms = q.split(/\s+/).filter(Boolean)
  const scored: { c: CalculatorDef; score: number }[] = []
  for (const c of list) {
    const name = c.name.toLowerCase()
    const hay = haystack(c)
    let score = 0
    for (const t of terms) {
      if (name === t) score += 100
      else if (name.startsWith(t)) score += 40
      else if (name.includes(t)) score += 25
      else if (hay.includes(t)) score += 8
      else score = -1
      if (score < 0) break
    }
    if (score > 0) scored.push({ c, score })
  }
  return scored.sort((a, b) => b.score - a.score || a.c.name.localeCompare(b.c.name)).map((s) => s.c)
}

export const popularCalculators = calculators.filter((c) => c.popular)
export const featuredCalculators = calculators.filter((c) => c.featured)
