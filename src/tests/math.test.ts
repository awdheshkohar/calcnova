import { describe, expect, it } from 'vitest'
import { issuesFor, numOf, run } from './helpers'

describe('percentage calculator', () => {
  it('finds X% of Y', () => {
    expect(run('percentage-calculator', { mode: 'of', a: '15', b: '200' }).primary.value).toBe('30')
  })
  it('handles a decimal rate', () => {
    expect(numOf(run('percentage-calculator', { mode: 'of', a: '12.5', b: '80' }).primary.value)).toBeCloseTo(10, 6)
  })
  it('finds X as a percent of Y', () => {
    expect(run('percentage-calculator', { mode: 'is', a: '30', b: '200' }).primary.value).toBe('15%')
  })
  it('finds percentage increase', () => {
    const r = run('percentage-calculator', { mode: 'change', a: '80', b: '100' })
    expect(r.primary.value).toBe('25%')
    expect(r.primary.label).toContain('increase')
  })
  it('finds percentage decrease', () => {
    const r = run('percentage-calculator', { mode: 'change', a: '100', b: '80' })
    expect(r.primary.value).toBe('20%')
    expect(r.primary.label).toContain('decrease')
  })
  it('blocks division by zero', () => {
    expect(issuesFor('percentage-calculator', { mode: 'is', a: '5', b: '0' }).length).toBeGreaterThan(0)
    expect(issuesFor('percentage-calculator', { mode: 'change', a: '0', b: '5' }).length).toBeGreaterThan(0)
  })
  it('rejects non-numeric input', () => {
    expect(issuesFor('percentage-calculator', { mode: 'of', a: 'abc', b: '10' })[0].field).toBe('a')
  })
  it('accepts negative values where valid', () => {
    expect(numOf(run('percentage-calculator', { mode: 'of', a: '50', b: '-20' }).primary.value)).toBe(-10)
  })
})

describe('average calculator', () => {
  const r = run('average-calculator', { numbers: '12, 18, 25, 30, 42' })
  it('computes the mean', () => expect(r.primary.value).toBe('25.4000'))
  it('computes the median', () => expect(r.rows?.find((x) => x.label === 'Median')?.value).toBe('25.0000'))
  it('computes the sum and count', () => {
    expect(r.rows?.find((x) => x.label === 'Sum')?.value).toBe('127.0000')
    expect(r.rows?.find((x) => x.label === 'Count (n)')?.value).toBe('5')
  })
  it('computes the range', () => expect(r.rows?.find((x) => x.label === 'Range')?.value).toBe('30.0000'))
  it('reports no mode when all values are unique', () => expect(r.rows?.find((x) => x.label === 'Mode')?.value).toContain('No mode'))
  it('handles an even count and finds modes', () => {
    const e = run('average-calculator', { numbers: '1 2 2 3 4 5' })
    expect(e.rows?.find((x) => x.label === 'Median')?.value).toBe('2.5000')
    expect(e.rows?.find((x) => x.label === 'Mode')?.value).toBe('2.0000')
  })
  it('accepts newline separated values', () => {
    expect(run('average-calculator', { numbers: '10\n20\n30' }).primary.value).toBe('20.0000')
  })
  it('rejects invalid tokens', () => {
    expect(issuesFor('average-calculator', { numbers: '10, abc, 20' })[0].field).toBe('numbers')
  })
  it('rejects an empty list', () => {
    expect(issuesFor('average-calculator', { numbers: '   ' }).length).toBe(1)
  })
})

describe('quadratic equation solver', () => {
  it('finds two distinct roots', () => {
    const r = run('quadratic-equation-solver', { a: '1', b: '-5', c: '6' })
    expect(r.primary.value).toBe('x = 2 or 3')
    expect(r.rows?.find((x) => x.label === 'Discriminant (D)')?.value).toBe('1.000000')
  })
  it('finds a repeated root', () => {
    const r = run('quadratic-equation-solver', { a: '1', b: '-4', c: '4' })
    expect(r.primary.value).toContain('2')
    expect(r.rows?.find((x) => x.label === 'Nature of roots')?.value).toContain('repeated')
  })
  it('finds complex roots', () => {
    const r = run('quadratic-equation-solver', { a: '1', b: '0', c: '1' })
    expect(r.primary.value).toContain('i')
    expect(r.rows?.find((x) => x.label === 'Nature of roots')?.value).toContain('complex')
  })
  it('computes the vertex', () => {
    const r = run('quadratic-equation-solver', { a: '1', b: '-5', c: '6' })
    expect(r.rows?.find((x) => x.label === 'Vertex')?.value).toBe('(2.500000, -0.250000)')
  })
  it('rejects a = 0', () => {
    expect(issuesFor('quadratic-equation-solver', { a: '0', b: '2', c: '1' })[0].field).toBe('a')
  })
  it('handles negative a', () => {
    const r = run('quadratic-equation-solver', { a: '-1', b: '0', c: '4' })
    expect(r.primary.value).toBe('x = -2 or 2')
  })
})

describe('gcd and lcm calculator', () => {
  it('computes gcd and lcm of three numbers', () => {
    const r = run('gcd-lcm-calculator', { numbers: '12, 18, 30' })
    expect(r.primary.value).toBe('6')
    expect(r.rows?.find((x) => x.label === 'LCM')?.value).toBe('180')
  })
  it('works for two numbers', () => {
    const r = run('gcd-lcm-calculator', { numbers: '12, 18' })
    expect(r.primary.value).toBe('6')
    expect(r.rows?.find((x) => x.label === 'LCM')?.value).toBe('36')
  })
  it('identifies coprime numbers', () => {
    expect(run('gcd-lcm-calculator', { numbers: '9, 28' }).primary.value).toBe('1')
  })
  it('rejects a single number', () => {
    expect(issuesFor('gcd-lcm-calculator', { numbers: '12' }).length).toBe(1)
  })
  it('rejects zero, negatives and decimals', () => {
    expect(issuesFor('gcd-lcm-calculator', { numbers: '0, 5' }).length).toBe(1)
    expect(issuesFor('gcd-lcm-calculator', { numbers: '-4, 6' }).length).toBe(1)
    expect(issuesFor('gcd-lcm-calculator', { numbers: '4.5, 6' }).length).toBe(1)
  })
})

describe('standard deviation calculator', () => {
  const r = run('standard-deviation-calculator', { numbers: '4, 9, 11, 12, 17' })
  it('computes the mean', () => expect(r.rows?.find((x) => x.label === 'Mean (x̄)')?.value).toBe('10.6000'))
  it('computes the sample standard deviation', () => expect(r.primary.value).toBe('4.7223'))
  it('computes the population standard deviation', () => expect(r.rows?.find((x) => x.label === 'Population standard deviation (σ)')?.value).toBe('4.2237'))
  it('is zero for identical values', () => {
    expect(run('standard-deviation-calculator', { numbers: '7, 7, 7' }).primary.value).toBe('0.0000')
  })
  it('needs at least two values', () => {
    expect(issuesFor('standard-deviation-calculator', { numbers: '5' }).length).toBe(1)
  })
})

describe('factorial calculator', () => {
  it('computes 10!', () => expect(run('factorial-calculator', { n: '10' }).primary.value).toBe('3,628,800'))
  it('computes 0!', () => expect(run('factorial-calculator', { n: '0' }).primary.value).toBe('1'))
  it('computes 5!', () => expect(run('factorial-calculator', { n: '5' }).primary.value).toBe('120'))
  it('rejects negatives, fractions and out-of-range values', () => {
    expect(issuesFor('factorial-calculator', { n: '-3' }).length).toBe(1)
    expect(issuesFor('factorial-calculator', { n: '4.5' }).length).toBe(1)
    expect(issuesFor('factorial-calculator', { n: '200' }).length).toBe(1)
  })
})
