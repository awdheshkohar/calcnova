import { calculatorBySlug } from '../calculators/registry'
import type { CalculatorDef, InputValues, Result } from '../types/calculator'

export function getCalc(slug: string): CalculatorDef {
  const c = calculatorBySlug.get(slug)
  if (!c) throw new Error(`Calculator not found in registry: ${slug}`)
  return c
}

/** Run a calculator exactly as the UI does: validate first, then calculate. Throws on validation errors. */
export function run(slug: string, values: InputValues): Result {
  const c = getCalc(slug)
  const issues = c.validate ? c.validate(values) : []
  if (issues.length > 0) throw new Error(`Unexpected validation issue for ${slug}: ${issues.map((i) => i.message).join(' | ')}`)
  return c.calculate(values)
}

export function issuesFor(slug: string, values: InputValues) {
  const c = getCalc(slug)
  return c.validate ? c.validate(values) : []
}

/** Find a row value by its label. */
export function row(result: Result, label: string): string {
  const r = result.rows?.find((x) => x.label === label)
  if (!r) throw new Error(`Row not found: ${label}. Rows: ${result.rows?.map((x) => x.label).join(', ')}`)
  return r.value
}

/** Parse a formatted number string back to a number (strips currency, commas, units). */
export function numOf(s: string): number {
  const m = s.replace(/,/g, '').match(/-?\d+(\.\d+)?/)
  if (!m) throw new Error(`No number in "${s}"`)
  return Number(m[0])
}
