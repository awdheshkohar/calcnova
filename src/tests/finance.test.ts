import { describe, expect, it } from 'vitest'
import { issuesFor, numOf, run } from './helpers'

describe('simple interest calculator', () => {
  it('computes interest and total', () => {
    const r = run('simple-interest-calculator', { principal: '50000', rate: '8', years: '3' })
    expect(numOf(r.primary.value)).toBe(12000)
    expect(numOf(r.rows?.find((x) => x.label === 'Total amount (P + interest)')?.value ?? '')).toBe(62000)
  })
  it('handles a fractional time period', () => {
    expect(numOf(run('simple-interest-calculator', { principal: '10000', rate: '6', years: '0.5' }).primary.value)).toBe(300)
  })
  it('gives zero interest at a zero rate', () => {
    expect(numOf(run('simple-interest-calculator', { principal: '10000', rate: '0', years: '5' }).primary.value)).toBe(0)
  })
  it('rejects a negative principal', () => {
    expect(issuesFor('simple-interest-calculator', { principal: '-100', rate: '5', years: '1' }).length).toBe(1)
  })
})

describe('compound interest calculator', () => {
  it('matches quarterly compounding for ₹1,00,000 at 12% for 10 years', () => {
    const r = run('compound-interest-calculator', { principal: '100000', rate: '12', years: '10', frequency: '4', contribution: '0' })
    expect(numOf(r.primary.value)).toBeCloseTo(326204, 0)
  })
  it('gives a higher value with more frequent compounding', () => {
    const annual = numOf(run('compound-interest-calculator', { principal: '100000', rate: '12', years: '1', frequency: '1', contribution: '0' }).primary.value)
    const monthly = numOf(run('compound-interest-calculator', { principal: '100000', rate: '12', years: '1', frequency: '12', contribution: '0' }).primary.value)
    expect(annual).toBe(112000)
    expect(monthly).toBeCloseTo(112683, 0)
    expect(monthly).toBeGreaterThan(annual)
  })
  it('adds monthly contributions (SIP convention)', () => {
    const r = run('compound-interest-calculator', { principal: '0', rate: '12', years: '15', frequency: '12', contribution: '10000' })
    expect(numOf(r.primary.value)).toBeCloseTo(5045760, 0)
  })
  it('returns the principal unchanged at a 0% rate', () => {
    const r = run('compound-interest-calculator', { principal: '50000', rate: '0', years: '10', frequency: '4', contribution: '0' })
    expect(numOf(r.primary.value)).toBe(50000)
  })
  it('rejects a zero principal with no contributions', () => {
    expect(issuesFor('compound-interest-calculator', { principal: '0', rate: '8', years: '5', frequency: '4', contribution: '0' }).length).toBe(1)
  })
})

describe('EMI calculator', () => {
  it('computes the EMI for ₹25 lakh at 8.5% over 20 years', () => {
    const r = run('emi-calculator', { principal: '2500000', rate: '8.5', years: '20' })
    expect(numOf(r.primary.value)).toBe(21696)
    expect(numOf(r.rows?.find((x) => x.label === 'Total interest payable')?.value ?? '')).toBeCloseTo(2706939, -1)
  })
  it('handles a 0% rate (principal ÷ months)', () => {
    const r = run('emi-calculator', { principal: '120000', rate: '0', years: '1' })
    expect(numOf(r.primary.value)).toBe(10000)
    expect(numOf(r.rows?.find((x) => x.label === 'Total interest payable')?.value ?? '')).toBe(0)
  })
  it('a longer tenure lowers the EMI and raises total interest', () => {
    const short = run('emi-calculator', { principal: '2500000', rate: '8.5', years: '10' })
    const long = run('emi-calculator', { principal: '2500000', rate: '8.5', years: '20' })
    expect(numOf(short.primary.value)).toBeGreaterThan(numOf(long.primary.value))
    expect(numOf(short.rows?.find((x) => x.label === 'Total interest payable')?.value ?? '')).toBeLessThan(
      numOf(long.rows?.find((x) => x.label === 'Total interest payable')?.value ?? ''),
    )
  })
  it('rejects a tenure that is too short', () => {
    expect(issuesFor('emi-calculator', { principal: '100000', rate: '8', years: '0.1' }).length).toBe(1)
  })
})

describe('SIP calculator', () => {
  it('computes the maturity value for ₹10,000 a month for 15 years at 12%', () => {
    const r = run('sip-calculator', { monthly: '10000', rate: '12', years: '15' })
    expect(numOf(r.primary.value)).toBeCloseTo(5045760, 0)
    expect(numOf(r.rows?.find((x) => x.label === 'Total invested')?.value ?? '')).toBe(1800000)
  })
  it('returns only the invested amount at a 0% return', () => {
    const r = run('sip-calculator', { monthly: '5000', rate: '0', years: '5' })
    expect(numOf(r.primary.value)).toBe(300000)
  })
  it('rejects a monthly amount below the minimum', () => {
    expect(issuesFor('sip-calculator', { monthly: '50', rate: '12', years: '10' }).length).toBe(1)
  })
})

describe('GST calculator', () => {
  it('adds 18% GST to ₹10,000', () => {
    const r = run('gst-calculator', { amount: '10000', rate: '18', mode: 'add' })
    expect(numOf(r.primary.value)).toBe(1800)
    expect(numOf(r.rows?.find((x) => x.label === 'Total price (including GST)')?.value ?? '')).toBe(11800)
    expect(numOf(r.rows?.find((x) => x.label === 'CGST (central)')?.value ?? '')).toBe(900)
  })
  it('removes 18% GST from an inclusive ₹11,800', () => {
    const r = run('gst-calculator', { amount: '11800', rate: '18', mode: 'remove' })
    expect(numOf(r.rows?.find((x) => x.label === 'Base price (before GST)')?.value ?? '')).toBeCloseTo(10000, 2)
    expect(numOf(r.primary.value)).toBeCloseTo(1800, 2)
  })
  it('is correct for a 5% rate', () => {
    expect(numOf(run('gst-calculator', { amount: '2000', rate: '5', mode: 'add' }).primary.value)).toBe(100)
  })
  it('rejects a negative amount', () => {
    expect(issuesFor('gst-calculator', { amount: '-5', rate: '18', mode: 'add' }).length).toBe(1)
  })
})

describe('income tax calculator (new regime)', () => {
  const tax = (income: string, salaried = 'yes') =>
    numOf(run('income-tax-calculator', { income, salaried }).rows?.find((x) => x.label === 'Total tax payable')?.value ?? '')

  it('charges no tax on ₹12 lakh salary after the standard deduction', () => {
    expect(tax('1200000')).toBe(0)
  })
  it('charges no tax up to ₹12,75,000 for a salaried person', () => {
    expect(tax('1275000')).toBe(0)
  })
  it('taxes a non-salaried income of ₹12,00,001 with marginal relief', () => {
    // taxable 12,00,001 → slab tax 60,000.15 but marginal relief caps tax at ₹1
    expect(tax('1200001', 'no')).toBe(1) // ₹1.04, shown rounded to whole rupees
  })
  it('applies marginal relief at ₹12,10,000 taxable income', () => {
    // slab tax 61,500 → relief caps at 10,000 → +4% cess = 10,400
    expect(tax('1285000')).toBe(10400)
  })
  it('applies marginal relief at ₹12,75,000 taxable income', () => {
    // slab tax 71,250 → capped at 75,000 → 71,250 + 4% cess = 74,100
    expect(tax('1350000')).toBe(74100)
  })
  it('taxes ₹20 lakh salary correctly', () => {
    // taxable 19,25,000 → 20,000 + 40,000 + 60,000 + 65,000 = 1,85,000 → +4% = 1,92,400
    expect(tax('2000000')).toBe(192400)
  })
  it('taxes ₹50 lakh salary correctly', () => {
    // taxable 49,25,000 → 20,000 + 40,000 + 60,000 + 80,000 + 100,000 + 30% of 25,25,000
    expect(tax('5000000')).toBe(Math.round((20000 + 40000 + 60000 + 80000 + 100000 + 0.3 * 2525000) * 1.04))
  })
  it('rejects income above the supported range', () => {
    expect(issuesFor('income-tax-calculator', { income: '9000000', salaried: 'yes' }).length).toBe(1)
  })
})

describe('discount calculator', () => {
  it('applies a single discount', () => {
    const r = run('discount-calculator', { price: '2499', discount: '30', extra: '0' })
    expect(numOf(r.primary.value)).toBeCloseTo(1749.3, 2)
  })
  it('stacks two discounts correctly (37% effective, not 40%)', () => {
    const r = run('discount-calculator', { price: '2499', discount: '30', extra: '10' })
    expect(numOf(r.primary.value)).toBeCloseTo(1574.37, 2)
    expect(r.rows?.find((x) => x.label === 'Effective total discount')?.value).toBe('37.00%')
  })
  it('rejects a discount above 100%', () => {
    expect(issuesFor('discount-calculator', { price: '100', discount: '150', extra: '0' }).length).toBe(1)
  })
})

describe('FD calculator', () => {
  it('computes quarterly compounding for ₹1,00,000 at 7.25% for 5 years', () => {
    const r = run('fd-calculator', { principal: '100000', rate: '7.25', years: '5' })
    expect(numOf(r.primary.value)).toBeCloseTo(143226, 0)
  })
  it('handles a 0% rate', () => {
    expect(numOf(run('fd-calculator', { principal: '50000', rate: '0', years: '3' }).primary.value)).toBe(50000)
  })
  it('rejects a tenure shorter than a quarter', () => {
    expect(issuesFor('fd-calculator', { principal: '10000', rate: '7', years: '0.1' }).length).toBe(1)
  })
})

describe('profit margin calculator', () => {
  it('computes profit, margin and markup', () => {
    const r = run('profit-margin-calculator', { cost: '800', selling: '1000' })
    expect(numOf(r.primary.value)).toBe(200)
    expect(r.rows?.find((x) => x.label === 'Profit margin (on selling price)')?.value).toBe('20.00%')
    expect(r.rows?.find((x) => x.label === 'Markup (on cost price)')?.value).toBe('25.00%')
  })
  it('reports a loss when selling below cost', () => {
    const r = run('profit-margin-calculator', { cost: '1000', selling: '800' })
    expect(r.primary.label).toBe('Loss')
    expect(numOf(r.primary.value)).toBe(200)
  })
  it('rejects a zero cost price', () => {
    expect(issuesFor('profit-margin-calculator', { cost: '0', selling: '100' }).length).toBe(1)
  })
})
