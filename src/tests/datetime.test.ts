import { describe, expect, it } from 'vitest'
import { issuesFor, row, run } from './helpers'

describe('age calculator', () => {
  it('computes years, months and days', () => {
    const r = run('age-calculator', { dob: '1995-08-15', asOn: '2026-12-30' })
    expect(r.primary.value).toBe('31 years, 4 months, 15 days')
  })
  it('handles a birthday on the as-on date', () => {
    const r = run('age-calculator', { dob: '2000-01-01', asOn: '2026-01-01' })
    expect(r.primary.value).toBe('26 years, 0 months, 0 days')
  })
  it('handles leap-day birthdays', () => {
    const r = run('age-calculator', { dob: '2004-02-29', asOn: '2025-02-28' })
    expect(r.primary.value).toBe('20 years, 11 months, 30 days')
  })
  it('counts total days correctly', () => {
    const r = run('age-calculator', { dob: '2026-01-01', asOn: '2026-01-31' })
    expect(row(r, 'Total days lived')).toBe('30')
  })
  it('rejects an as-on date before the birth date', () => {
    expect(issuesFor('age-calculator', { dob: '2000-01-01', asOn: '1999-01-01' }).length).toBe(1)
  })
  it('rejects an invalid date', () => {
    expect(issuesFor('age-calculator', { dob: '2026-02-30', asOn: '2026-03-01' }).length).toBe(1)
  })
})

describe('date difference calculator', () => {
  it('counts days between two dates (exclusive)', () => {
    const r = run('date-difference-calculator', { start: '2026-01-01', end: '2026-03-31', includeEnd: 'no' })
    expect(r.primary.value).toBe('89 days')
  })
  it('includes the end date when asked', () => {
    expect(run('date-difference-calculator', { start: '2026-01-01', end: '2026-03-31', includeEnd: 'yes' }).primary.value).toBe('90 days (inclusive)')
  })
  it('counts weekdays over a range with both endpoints', () => {
    const r = run('date-difference-calculator', { start: '2026-01-01', end: '2026-03-31', includeEnd: 'no' })
    expect(row(r, 'Weekdays (Mon–Fri, both dates inclusive)')).toBe('64')
  })
  it('handles the same date', () => {
    const r = run('date-difference-calculator', { start: '2026-06-15', end: '2026-06-15', includeEnd: 'no' })
    expect(r.primary.value).toBe('0 days')
  })
  it('rejects an end date before the start date', () => {
    expect(issuesFor('date-difference-calculator', { start: '2026-05-01', end: '2026-04-01', includeEnd: 'no' }).length).toBe(1)
  })
  it('counts across a leap day', () => {
    expect(run('date-difference-calculator', { start: '2024-02-28', end: '2024-03-01', includeEnd: 'no' }).primary.value).toBe('2 days')
    expect(run('date-difference-calculator', { start: '2025-02-28', end: '2025-03-01', includeEnd: 'no' }).primary.value).toBe('1 days')
  })
})

describe('add or subtract days calculator', () => {
  it('adds 90 days to 1 January 2026', () => {
    const r = run('add-days-calculator', { start: '2026-01-01', days: '90', weeks: '0', months: '0' })
    expect(row(r, 'ISO format')).toBe('2026-04-01')
    expect(r.primary.value).toContain('Wednesday')
  })
  it('subtracts days with a negative number', () => {
    expect(row(run('add-days-calculator', { start: '2026-03-01', days: '-1', weeks: '0', months: '0' }), 'ISO format')).toBe('2026-02-28')
  })
  it('clamps when adding a month to 31 January', () => {
    expect(row(run('add-days-calculator', { start: '2026-01-31', days: '0', weeks: '0', months: '1' }), 'ISO format')).toBe('2026-02-28')
    expect(row(run('add-days-calculator', { start: '2024-01-31', days: '0', weeks: '0', months: '1' }), 'ISO format')).toBe('2024-02-29')
  })
  it('adds weeks', () => {
    expect(row(run('add-days-calculator', { start: '2026-01-01', days: '0', weeks: '2', months: '0' }), 'ISO format')).toBe('2026-01-15')
  })
})

describe('time duration calculator', () => {
  it('computes a working day minus a break', () => {
    const r = run('time-duration-calculator', { start: '09:30', end: '18:15', breakMinutes: '45' })
    expect(r.primary.value).toBe('8 hours 0 minutes')
    expect(row(r, 'Decimal hours')).toBe('8.00 hours')
  })
  it('handles an overnight shift', () => {
    const r = run('time-duration-calculator', { start: '22:00', end: '06:00', breakMinutes: '0' })
    expect(r.primary.value).toBe('8 hours 0 minutes')
    expect(r.note).toContain('overnight')
  })
  it('reports a negative duration when the break is too long', () => {
    const r = run('time-duration-calculator', { start: '10:00', end: '10:30', breakMinutes: '60' })
    expect(r.primary.value).toBe('−0 hours 30 minutes')
  })
  it('rejects invalid times', () => {
    expect(issuesFor('time-duration-calculator', { start: '25:00', end: '10:00', breakMinutes: '0' }).length).toBe(1)
    expect(issuesFor('time-duration-calculator', { start: '9:30', end: '18:00', breakMinutes: '0' }).length).toBe(0)
  })
})

describe('working days calculator', () => {
  it('counts weekdays in January 2026', () => {
    const r = run('working-days-calculator', { start: '2026-01-01', end: '2026-01-31', holidays: '0' })
    expect(r.primary.value).toBe('22 days')
    expect(row(r, 'Weekend days (Sat–Sun)')).toBe('9')
  })
  it('subtracts holidays that fall on weekdays', () => {
    expect(run('working-days-calculator', { start: '2026-01-01', end: '2026-01-31', holidays: '2' }).primary.value).toBe('20 days')
  })
  it('handles a single weekday', () => {
    expect(run('working-days-calculator', { start: '2026-01-05', end: '2026-01-05', holidays: '0' }).primary.value).toBe('1 days')
  })
  it('handles a single weekend day', () => {
    expect(run('working-days-calculator', { start: '2026-01-03', end: '2026-01-03', holidays: '0' }).primary.value).toBe('0 days')
  })
})
