import { describe, expect, it } from 'vitest'
import { fmt, fmtTrim, gcd, lcm, round, toNumber, compactINR, inr } from '../lib/num'
import { parseNumberList } from '../lib/list'
import { toCsv, csvCell } from '../lib/csv'
import { addDays, calendarDiff, countWeekdays, diffDays, formatLong, parseISODate, toISODate, weekdayName } from '../lib/dates'

describe('number helpers', () => {
  it('parses numbers with separators and currency symbols', () => {
    expect(toNumber('1,234.5')).toBe(1234.5)
    expect(toNumber('₹ 2,500')).toBe(2500)
    expect(toNumber('-12')).toBe(-12)
    expect(toNumber('1e3')).toBe(1000)
  })
  it('returns NaN for invalid input', () => {
    expect(toNumber('abc')).toBeNaN()
    expect(toNumber('')).toBeNaN()
    expect(toNumber('12abc')).toBeNaN()
    expect(toNumber(undefined)).toBeNaN()
  })
  it('rounds without floating point drift', () => {
    expect(round(1.005, 2)).toBe(1.01)
    expect(round(2.675, 2)).toBe(2.68)
    expect(round(1234.5678, 2)).toBe(1234.57)
  })
  it('formats Indian-style grouped numbers', () => {
    expect(fmt(1234567.891, 2)).toBe('12,34,567.89')
    expect(inr(12000, 0)).toBe('₹12,000')
    expect(fmtTrim(30.00001, 4)).toBe('30')
  })
  it('formats compact Indian scale', () => {
    expect(compactINR(150000)).toBe('1.50 lakh')
    expect(compactINR(25000000)).toBe('2.50 crore')
  })
  it('computes gcd and lcm', () => {
    expect(gcd(12, 18)).toBe(6)
    expect(lcm(12, 18)).toBe(36)
    expect(gcd(0, 5)).toBe(5)
    expect(lcm(0, 5)).toBe(0)
  })
})

describe('number list parser', () => {
  it('splits on commas, spaces and new lines', () => {
    expect(parseNumberList('1, 2 3\n4').values).toEqual([1, 2, 3, 4])
  })
  it('reports invalid tokens', () => {
    const r = parseNumberList('1, abc, 3')
    expect(r.values).toEqual([1, 3])
    expect(r.invalid).toEqual(['abc'])
  })
  it('handles empty input', () => {
    expect(parseNumberList('').values).toEqual([])
  })
})

describe('CSV export', () => {
  it('quotes cells containing commas, quotes or new lines', () => {
    expect(csvCell('a,b')).toBe('"a,b"')
    expect(csvCell('say "hi"')).toBe('"say ""hi"""')
    expect(csvCell('plain')).toBe('plain')
  })
  it('builds CSV rows with CRLF line endings', () => {
    expect(toCsv([['a', 'b'], [1, 2]])).toBe('a,b\r\n1,2\r\n')
  })
})

describe('date helpers', () => {
  it('parses valid ISO dates and rejects impossible ones', () => {
    expect(toISODate(parseISODate('2026-02-28')!)).toBe('2026-02-28')
    expect(parseISODate('2026-02-30')).toBeNull()
    expect(parseISODate('2026-13-01')).toBeNull()
    expect(parseISODate('not-a-date')).toBeNull()
  })
  it('counts days and adds days', () => {
    expect(diffDays(parseISODate('2026-01-01')!, parseISODate('2026-01-31')!)).toBe(30)
    expect(toISODate(addDays(parseISODate('2026-01-01')!, 90))).toBe('2026-04-01')
  })
  it('counts weekdays inclusively', () => {
    expect(countWeekdays(parseISODate('2026-01-01')!, parseISODate('2026-01-31')!)).toBe(22)
    expect(countWeekdays(parseISODate('2026-01-03')!, parseISODate('2026-01-04')!)).toBe(0)
  })
  it('computes calendar differences', () => {
    expect(calendarDiff(parseISODate('2000-01-15')!, parseISODate('2026-03-10')!)).toEqual({ years: 26, months: 1, days: 23 })
    expect(calendarDiff(parseISODate('2024-02-29')!, parseISODate('2025-02-28')!)).toEqual({ years: 0, months: 11, days: 30 })
  })
  it('formats long dates and weekdays', () => {
    expect(formatLong(parseISODate('2026-01-01')!)).toBe('1 January 2026')
    expect(weekdayName(parseISODate('2026-01-01')!)).toBe('Thursday')
  })
})
