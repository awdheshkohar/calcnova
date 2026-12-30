import type { InputValues, ValidationIssue, FieldDef } from '../types/calculator'
import { toNumber } from './num'

export function issue(field: string, message: string): ValidationIssue {
  return { field, message }
}

/** Validate a numeric field and return the parsed number or NaN with issues pushed. */
export function checkNumber(
  values: InputValues,
  field: FieldDef,
  issues: ValidationIssue[],
  opts: { min?: number; max?: number; exclusiveMin?: number; integer?: boolean; label?: string } = {},
): number {
  const label = opts.label ?? field.label
  const raw = values[field.id]
  const n = toNumber(raw)
  if (raw === undefined || String(raw).trim() === '') {
    issues.push(issue(field.id, `${label} is required.`))
    return NaN
  }
  if (!Number.isFinite(n)) {
    issues.push(issue(field.id, `${label} must be a valid number.`))
    return NaN
  }
  if (opts.integer && !Number.isInteger(n)) {
    issues.push(issue(field.id, `${label} must be a whole number.`))
    return NaN
  }
  const min = opts.min ?? field.min
  const max = opts.max ?? field.max
  if (min !== undefined && n < min) {
    issues.push(issue(field.id, `${label} must be at least ${min}.`))
    return NaN
  }
  if (opts.exclusiveMin !== undefined && n <= opts.exclusiveMin) {
    issues.push(issue(field.id, `${label} must be greater than ${opts.exclusiveMin}.`))
    return NaN
  }
  if (max !== undefined && n > max) {
    issues.push(issue(field.id, `${label} must not be more than ${max}.`))
    return NaN
  }
  return n
}

/** Read a required numeric field when the calculator's own validate already guarantees it is valid. */
export function num(values: InputValues, id: string): number {
  return toNumber(values[id])
}

/** Read a select/string field with a fallback. */
export function str(values: InputValues, id: string, fallback = ''): string {
  const v = values[id]
  return v === undefined || v === '' ? fallback : v
}
