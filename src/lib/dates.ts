/** Date helpers that avoid timezone drift by working on UTC calendar dates. */

export const DAY_MS = 86400000

/** Parse a YYYY-MM-DD string into a UTC midnight Date. Returns null for invalid dates. */
export function parseISODate(s: string | undefined): Date | null {
  if (!s) return null
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim())
  if (!m) return null
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3])
  const dt = new Date(Date.UTC(y, mo - 1, d))
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null
  return dt
}

/** Format a Date as YYYY-MM-DD (UTC). */
export function toISODate(d: Date): string {
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Today's date in the user's local timezone, as YYYY-MM-DD. */
export function todayISO(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

/** Whole days between two UTC dates (b − a). */
export function diffDays(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / DAY_MS)
}

export function addDays(d: Date, days: number): Date {
  return new Date(d.getTime() + days * DAY_MS)
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function weekdayName(d: Date): string {
  return WEEKDAYS[d.getUTCDay()]
}

export function monthName(i: number): string {
  return MONTHS[i]
}

/** Long human format: 15 March 2026 */
export function formatLong(d: Date): string {
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

/** Count Monday–Friday days in the inclusive range [a, b]. */
export function countWeekdays(a: Date, b: Date): number {
  if (b < a) return 0
  const total = diffDays(a, b) + 1
  const fullWeeks = Math.floor(total / 7)
  let count = fullWeeks * 5
  let rem = total % 7
  let cur = addDays(a, fullWeeks * 7)
  while (rem > 0) {
    const wd = cur.getUTCDay()
    if (wd !== 0 && wd !== 6) count++
    cur = addDays(cur, 1)
    rem--
  }
  return count
}

/** Calendar difference between two dates: years, months and days (a <= b). */
export function calendarDiff(a: Date, b: Date): { years: number; months: number; days: number } {
  let years = b.getUTCFullYear() - a.getUTCFullYear()
  let months = b.getUTCMonth() - a.getUTCMonth()
  let days = b.getUTCDate() - a.getUTCDate()
  if (days < 0) {
    months--
    // days in the month before b
    const prevMonthDays = new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), 0)).getUTCDate()
    days += prevMonthDays
  }
  if (months < 0) {
    years--
    months += 12
  }
  return { years, months, days }
}
