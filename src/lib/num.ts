/** Number parsing, rounding and formatting helpers shared by every calculator. */

export function round(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return value
  const f = Math.pow(10, decimals)
  return Math.round((value + Number.EPSILON) * f) / f
}

/** Parse a user-entered numeric string. Accepts commas and spaces as thousands separators. Returns NaN for invalid input. */
export function toNumber(raw: string | number | undefined | null): number {
  if (typeof raw === 'number') return raw
  if (raw === undefined || raw === null) return NaN
  const cleaned = String(raw).replace(/[,\s₹$€£]/g, '').trim()
  if (cleaned === '' || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(cleaned)) return NaN
  return Number(cleaned)
}

export function isFiniteNum(v: number): boolean {
  return typeof v === 'number' && Number.isFinite(v)
}

/** Format with fixed decimals and thousands separators. */
export function fmt(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—'
  const rounded = round(value, decimals)
  return rounded.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

/** Indian-format currency with the rupee symbol. */
export function inr(value: number, decimals = 0): string {
  return '₹' + fmt(value, decimals)
}

/** Compact number formatting for large results (1.23 cr, 4.5 L). Uses Indian scale. */
export function compactINR(value: number): string {
  if (!Number.isFinite(value)) return '—'
  const abs = Math.abs(value)
  if (abs >= 1e7) return fmt(value / 1e7, 2) + ' crore'
  if (abs >= 1e5) return fmt(value / 1e5, 2) + ' lakh'
  if (abs >= 1e3) return fmt(value / 1e3, 2) + ' thousand'
  return fmt(value, 2)
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v))
}

export function gcd(a: number, b: number): number {
  a = Math.abs(Math.trunc(a))
  b = Math.abs(Math.trunc(b))
  while (b) {
    const t = b
    b = a % b
    a = t
  }
  return a
}

export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0
  return Math.abs(a * b) / gcd(a, b)
}

/** Format a number with up to `maxDecimals` decimals and no trailing zeros — used for readable results. */
export function fmtTrim(value: number, maxDecimals = 4): string {
  if (!Number.isFinite(value)) return '—'
  return value.toLocaleString('en-IN', { maximumFractionDigits: maxDecimals })
}
