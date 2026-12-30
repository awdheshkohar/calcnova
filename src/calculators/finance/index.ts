import type { CalculatorDef, ValidationIssue } from '../../types/calculator'
import { fmt, inr, round, toNumber } from '../../lib/num'
import { checkNumber, issue, num, str } from '../../lib/validate'

const simpleInterest: CalculatorDef = {
  id: 'simple-interest',
  slug: 'simple-interest-calculator',
  name: 'Simple Interest Calculator',
  category: 'finance',
  shortDescription: 'Interest on a principal at a fixed rate, year by year.',
  description: 'Calculate simple interest and total amount from a principal, annual interest rate and time period.',
  keywords: ['simple interest calculator', 'SI calculator', 'interest on principal', 'simple interest formula'],
  icon: 'Landmark',
  formula: ['Simple Interest = (P × R × T) ÷ 100', 'Total Amount = P + Interest'],
  variables: [
    { symbol: 'P', meaning: 'Principal — the amount borrowed or invested' },
    { symbol: 'R', meaning: 'Annual interest rate in percent' },
    { symbol: 'T', meaning: 'Time period in years' },
  ],
  fields: [
    { id: 'principal', label: 'Principal amount', type: 'number', unit: '₹', min: 0, step: 100, placeholder: 'e.g. 50000' },
    { id: 'rate', label: 'Annual interest rate', type: 'number', unit: '%', min: 0, max: 100, step: 0.01, placeholder: 'e.g. 8' },
    { id: 'years', label: 'Time period', type: 'number', unit: 'years', min: 0, max: 100, step: 0.01, placeholder: 'e.g. 3' },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'principal', label: 'Principal amount', type: 'number' }, issues, { min: 0, max: 1e12 })
    checkNumber(values, { id: 'rate', label: 'Annual interest rate', type: 'number' }, issues, { min: 0, max: 100 })
    checkNumber(values, { id: 'years', label: 'Time period', type: 'number' }, issues, { min: 0, max: 100 })
    return issues
  },
  calculate(values) {
    const p = num(values, 'principal')
    const r = num(values, 'rate')
    const t = num(values, 'years')
    const interest = (p * r * t) / 100
    const total = p + interest
    return {
      primary: { label: 'Simple interest', value: inr(interest, 2) },
      rows: [
        { label: 'Principal (P)', value: inr(p, 2) },
        { label: 'Annual interest rate (R)', value: fmt(r, 2) + '%' },
        { label: 'Time (T)', value: fmt(t, 2) + ' years' },
        { label: 'Interest per year', value: inr(r === 0 ? 0 : (p * r) / 100, 2) },
        { label: 'Total interest', value: inr(interest, 2) },
        { label: 'Total amount (P + interest)', value: inr(total, 2) },
      ],
      note: `SI = (${fmt(p, 0)} × ${fmt(r, 2)} × ${fmt(t, 2)}) ÷ 100 = ${fmt(interest, 2)}. Simple interest is charged only on the original principal, so it grows in a straight line.`,
    }
  },
  example: { values: { principal: '50000', rate: '8', years: '3' }, caption: '₹50,000 at 8% simple interest for 3 years' },
  content: [
    {
      heading: 'How simple interest works',
      body: 'Simple interest is a fixed percentage of the original amount for each year. It never compounds: the interest earned in year one does not itself earn interest in year two. That is why the yearly interest stays the same and the total grows in a straight line.',
    },
    {
      heading: 'Where you meet it',
      body: 'Simple interest is used for many short-term loans, some personal loans, vehicle finance from non-bank lenders, and in school and banking-exam problems. Most savings accounts, fixed deposits and mutual funds use compound interest instead, which is why their totals are higher over long periods.',
    },
  ],
  faqs: [
    { q: 'What is the simple interest on ₹50,000 at 8% for 3 years?', a: '(50,000 × 8 × 3) ÷ 100 = ₹12,000, so the total amount is ₹62,000.' },
    { q: 'What is the difference between simple and compound interest?', a: 'Simple interest is always calculated on the original principal. Compound interest is calculated on the principal plus the interest already added, so it grows faster.' },
    { q: 'How do I find the time if interest is known?', a: 'Rearrange the formula: T = (Interest × 100) ÷ (P × R).' },
  ],
  related: ['compound-interest-calculator', 'emi-calculator', 'fd-calculator', 'sip-calculator'],
  popular: true,
  updated: '2026-01-15',
}

const compoundInterest: CalculatorDef = {
  id: 'compound-interest',
  slug: 'compound-interest-calculator',
  name: 'Compound Interest Calculator',
  category: 'finance',
  shortDescription: 'Growth with any compounding frequency and monthly contributions.',
  description: 'Calculate compound interest with yearly, half-yearly, quarterly or monthly compounding, plus optional monthly contributions.',
  keywords: ['compound interest calculator', 'CI calculator', 'compounding frequency', 'investment growth calculator'],
  icon: 'TrendingUp',
  formula: [
    'A = P × (1 + r/n)^(n·t)   (no contributions)',
    'With a monthly contribution C: A = P(1+i)^m + C × ((1+i)^m − 1) ÷ i,  i = r ÷ 12, m = 12t',
    'Compound interest = A − P − total contributions',
  ],
  variables: [
    { symbol: 'P', meaning: 'Initial principal' },
    { symbol: 'r', meaning: 'Annual interest rate (decimal)' },
    { symbol: 'n', meaning: 'Compounding periods per year' },
    { symbol: 't', meaning: 'Time in years' },
    { symbol: 'C', meaning: 'Monthly contribution (optional)' },
  ],
  fields: [
    { id: 'principal', label: 'Initial amount', type: 'number', unit: '₹', min: 0, step: 1000, placeholder: 'e.g. 100000' },
    { id: 'rate', label: 'Annual interest rate', type: 'number', unit: '%', min: 0, max: 100, step: 0.01, placeholder: 'e.g. 12' },
    { id: 'years', label: 'Time period', type: 'number', unit: 'years', min: 0, max: 60, step: 0.5, placeholder: 'e.g. 10' },
    {
      id: 'frequency', label: 'Compounding frequency', type: 'select',
      options: [
        { value: '1', label: 'Annually' }, { value: '2', label: 'Half-yearly' },
        { value: '4', label: 'Quarterly' }, { value: '12', label: 'Monthly' },
      ],
      defaultValue: '4',
    },
    { id: 'contribution', label: 'Monthly contribution (optional)', type: 'number', unit: '₹', min: 0, step: 500, placeholder: 'e.g. 5000', defaultValue: '0', required: false },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'principal', label: 'Initial amount', type: 'number' }, issues, { min: 0, max: 1e12 })
    checkNumber(values, { id: 'rate', label: 'Annual interest rate', type: 'number' }, issues, { min: 0, max: 100 })
    checkNumber(values, { id: 'years', label: 'Time period', type: 'number' }, issues, { min: 0, max: 60 })
    if (toNumber(values.contribution || '0') < 0) issues.push(issue('contribution', 'Monthly contribution cannot be negative.'))
    if (!Number.isFinite(toNumber(values.contribution || '0'))) issues.push(issue('contribution', 'Monthly contribution must be a valid number.'))
    if (toNumber(values.principal) === 0 && toNumber(values.contribution || '0') === 0) {
      issues.push(issue('principal', 'Enter an initial amount or a monthly contribution.'))
    }
    return issues
  },
  calculate(values) {
    const p = num(values, 'principal')
    const r = num(values, 'rate') / 100
    const t = num(values, 'years')
    const n = Number(str(values, 'frequency', '4'))
    const c = toNumber(values.contribution || '0') || 0

    // Lump sum with compounding frequency n
    const lumpSum = p * Math.pow(1 + r / n, n * t)
    // Monthly contributions compound monthly (a standard SIP convention)
    const i = r / 12
    const m = Math.round(t * 12)
    const sipValue = c === 0 ? 0 : i === 0 ? c * m : c * ((Math.pow(1 + i, m) - 1) / i) * (1 + i)
    const total = lumpSum + sipValue
    const contributed = p + c * m
    const interest = total - contributed

    const chart = []
    for (let y = 0; y <= Math.min(Math.ceil(t), 30); y++) {
      const yy = Math.min(y, t)
      const ls = p * Math.pow(1 + r / n, n * yy)
      const mm = Math.round(yy * 12)
      const sv = c === 0 ? 0 : i === 0 ? c * mm : c * ((Math.pow(1 + i, mm) - 1) / i) * (1 + i)
      chart.push({ label: 'Year ' + y, value: round(ls + sv, 0) })
    }

    return {
      primary: { label: 'Maturity value', value: inr(total, 0) },
      rows: [
        { label: 'Initial amount', value: inr(p, 0) },
        ...(c > 0 ? [{ label: 'Total monthly contributions', value: inr(c * m, 0) }] : []),
        { label: 'Amount invested', value: inr(contributed, 0) },
        { label: 'Compound interest earned', value: inr(interest, 0) },
        { label: 'Maturity value', value: inr(total, 0) },
        { label: 'Effective annual return', value: fmt((Math.pow(1 + r / n, n) - 1) * 100, 2) + '%' },
      ],
      chart: { type: 'line', title: 'Value over time', unit: '₹', data: chart },
      note: `The lump sum grows at ${fmt(r * 100, 2)}% compounded ${n === 1 ? 'annually' : n === 2 ? 'half-yearly' : n === 4 ? 'quarterly' : 'monthly'} for ${fmt(t, 1)} years. Monthly contributions are assumed to be added at the start of each month and compound monthly.`,
    }
  },
  example: { values: { principal: '100000', rate: '12', years: '10', frequency: '4', contribution: '0' }, caption: '₹1,00,000 at 12% compounded quarterly for 10 years' },
  content: [
    {
      heading: 'Why compounding frequency matters',
      body: 'The more often interest is added, the more often the next interest payment is calculated on a larger balance. ₹1,00,000 at 12% for one year earns ₹12,000 with annual compounding, ₹12,360 with half-yearly, ₹12,550.88 with quarterly and ₹12,682.50 with monthly compounding. The effect is small over one year but widens over decades.',
    },
    {
      heading: 'Adding monthly contributions',
      body: 'When you add a fixed amount every month, the total is the sum of the lump-sum growth and the future value of an annuity: each contribution earns interest for the months it stays invested. Because earlier contributions earn for longer, the interest share of the final value rises sharply with time — the same effect that powers SIP investments.',
    },
    {
      heading: 'The rule of 72',
      body: 'A quick mental estimate: divide 72 by the annual rate to get the number of years it takes money to double. At 12%, 72 ÷ 12 = 6 years, close to the exact 6.12 years for annual compounding.',
    },
  ],
  faqs: [
    { q: 'What is the compound interest on ₹1,00,000 at 12% for 10 years compounded quarterly?', a: 'A = 1,00,000 × (1 + 0.03)^40 ≈ ₹3,26,204, so the interest is about ₹2,26,204.' },
    { q: 'Is compound interest better with more frequent compounding?', a: 'Yes, for the same nominal rate. Monthly compounding gives a higher effective annual rate than annual compounding.' },
    { q: 'Does this calculator include tax?', a: 'No. It shows the pre-tax growth. Interest is taxed according to your income slab or the specific rules for the product you invest in.' },
  ],
  related: ['sip-calculator', 'fd-calculator', 'simple-interest-calculator', 'emi-calculator'],
  featured: true,
  popular: true,
  updated: '2026-01-15',
}

const emi: CalculatorDef = {
  id: 'emi',
  slug: 'emi-calculator',
  name: 'EMI Calculator (Loan)',
  category: 'finance',
  shortDescription: 'Monthly EMI, total interest and payment split for any loan.',
  description: 'Calculate the monthly EMI for a home, car, personal or education loan from principal, interest rate and tenure.',
  keywords: ['emi calculator', 'loan emi calculator', 'home loan emi', 'car loan emi', 'monthly instalment'],
  icon: 'Wallet',
  formula: ['EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1)', 'r = annual rate ÷ 12 ÷ 100,  n = tenure in months', 'Total payment = EMI × n,  Total interest = Total payment − P'],
  variables: [
    { symbol: 'P', meaning: 'Loan amount (principal)' },
    { symbol: 'r', meaning: 'Monthly interest rate (annual rate ÷ 12 ÷ 100)' },
    { symbol: 'n', meaning: 'Loan tenure in months' },
  ],
  fields: [
    { id: 'principal', label: 'Loan amount', type: 'number', unit: '₹', min: 1000, max: 1e10, step: 10000, placeholder: 'e.g. 2500000' },
    { id: 'rate', label: 'Annual interest rate', type: 'number', unit: '%', min: 0, max: 50, step: 0.05, placeholder: 'e.g. 8.5' },
    { id: 'years', label: 'Loan tenure', type: 'number', unit: 'years', min: 0.5, max: 40, step: 0.5, placeholder: 'e.g. 20' },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'principal', label: 'Loan amount', type: 'number' }, issues, { min: 1000, max: 1e10 })
    checkNumber(values, { id: 'rate', label: 'Annual interest rate', type: 'number' }, issues, { min: 0, max: 50 })
    checkNumber(values, { id: 'years', label: 'Loan tenure', type: 'number' }, issues, { min: 0.5, max: 40 })
    return issues
  },
  calculate(values) {
    const p = num(values, 'principal')
    const annual = num(values, 'rate')
    const years = num(values, 'years')
    const n = Math.round(years * 12)
    const r = annual / 12 / 100
    const emiValue = r === 0 ? p / n : (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
    const totalPayment = emiValue * n
    const totalInterest = totalPayment - p
    return {
      primary: { label: 'Monthly EMI', value: inr(emiValue, 0) },
      rows: [
        { label: 'Loan amount', value: inr(p, 0) },
        { label: 'Tenure', value: `${n} months (${fmt(years, 1)} years)` },
        { label: 'Monthly EMI', value: inr(emiValue, 0) },
        { label: 'Total interest payable', value: inr(totalInterest, 0) },
        { label: 'Total amount payable', value: inr(totalPayment, 0) },
        { label: 'Interest as a share of the loan', value: fmt((totalInterest / p) * 100, 1) + '%' },
        { label: 'First month: interest / principal', value: `${inr((p * r), 0)} / ${inr(emiValue - p * r, 0)}` },
      ],
      chart: {
        type: 'pie', title: 'Where your money goes', unit: '₹',
        data: [
          { label: 'Principal', value: round(p, 0) },
          { label: 'Interest', value: round(totalInterest, 0) },
        ],
      },
      note: `With r = ${fmt(annual, 2)}% ÷ 12 ÷ 100 = ${fmt(r * 100, 4)}% per month and n = ${n}, EMI = ${inr(emiValue, 0)}. A longer tenure lowers the EMI but raises the total interest.`,
    }
  },
  example: { values: { principal: '2500000', rate: '8.5', years: '20' }, caption: '₹25 lakh home loan at 8.5% for 20 years' },
  content: [
    {
      heading: 'What an EMI is made of',
      body: 'Every EMI has two parts: interest on the outstanding balance and repayment of principal. In the early months interest takes most of the payment because the balance is large; as the balance falls, the principal share rises. The EMI itself stays fixed for a fixed-rate loan, which is what makes budgeting simple.',
    },
    {
      heading: 'Tenure versus total cost',
      body: 'Stretching the tenure reduces the monthly outflow but increases the total interest, often dramatically. A ₹25 lakh loan at 8.5% costs about ₹27.1 lakh in interest over 20 years, against about ₹12.2 lakh over 10 years. A shorter tenure with an affordable EMI is cheaper overall.',
    },
    {
      heading: 'What this calculator does not include',
      body: 'Processing fees, insurance, prepayment charges and floating-rate changes are not included. For floating-rate loans the EMI is recalculated whenever the benchmark rate changes, so treat the result as an estimate at the rate you entered.',
    },
  ],
  faqs: [
    { q: 'What is the EMI on a ₹25 lakh loan at 8.5% for 20 years?', a: 'About ₹21,696 per month, with total interest of roughly ₹27.07 lakh over 240 months.' },
    { q: 'Does a higher down payment reduce the EMI?', a: 'Yes. A smaller loan amount reduces both the EMI and the total interest, with the same rate and tenure.' },
    { q: 'What happens if the interest rate is 0%?', a: 'The EMI is simply the loan amount divided by the number of months, and the total interest is zero.' },
  ],
  related: ['compound-interest-calculator', 'simple-interest-calculator', 'sip-calculator', 'gst-calculator'],
  featured: true,
  popular: true,
  updated: '2026-01-15',
}

const sip: CalculatorDef = {
  id: 'sip',
  slug: 'sip-calculator',
  name: 'SIP Calculator',
  category: 'finance',
  shortDescription: 'Maturity value of a monthly mutual fund SIP.',
  description: 'Estimate the maturity value of a monthly SIP from the monthly amount, expected annual return and duration.',
  keywords: ['sip calculator', 'mutual fund sip calculator', 'systematic investment plan', 'sip returns calculator'],
  icon: 'PiggyBank',
  formula: ['M = P × ((1 + i)^n − 1) ÷ i × (1 + i)', 'i = annual return ÷ 12 ÷ 100,  n = number of months'],
  variables: [
    { symbol: 'P', meaning: 'Monthly SIP amount' },
    { symbol: 'i', meaning: 'Monthly rate of return' },
    { symbol: 'n', meaning: 'Number of monthly instalments' },
    { symbol: 'M', meaning: 'Maturity value' },
  ],
  fields: [
    { id: 'monthly', label: 'Monthly investment', type: 'number', unit: '₹', min: 100, max: 1e7, step: 500, placeholder: 'e.g. 10000' },
    { id: 'rate', label: 'Expected annual return', type: 'number', unit: '%', min: 0, max: 30, step: 0.5, placeholder: 'e.g. 12' },
    { id: 'years', label: 'Investment period', type: 'number', unit: 'years', min: 1, max: 40, step: 1, placeholder: 'e.g. 15' },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'monthly', label: 'Monthly investment', type: 'number' }, issues, { min: 100, max: 1e7 })
    checkNumber(values, { id: 'rate', label: 'Expected annual return', type: 'number' }, issues, { min: 0, max: 30 })
    checkNumber(values, { id: 'years', label: 'Investment period', type: 'number' }, issues, { min: 1, max: 40 })
    return issues
  },
  calculate(values) {
    const p = num(values, 'monthly')
    const annual = num(values, 'rate')
    const years = num(values, 'years')
    const n = Math.round(years * 12)
    const i = annual / 12 / 100
    const maturity = i === 0 ? p * n : p * ((Math.pow(1 + i, n) - 1) / i) * (1 + i)
    const invested = p * n
    const gains = maturity - invested
    const chart = []
    for (let y = 1; y <= years; y++) {
      const mm = y * 12
      const v = i === 0 ? p * mm : p * ((Math.pow(1 + i, mm) - 1) / i) * (1 + i)
      chart.push({ label: 'Year ' + y, value: round(v, 0) })
    }
    return {
      primary: { label: 'Estimated maturity value', value: inr(maturity, 0) },
      rows: [
        { label: 'Monthly investment', value: inr(p, 0) },
        { label: 'Number of instalments', value: String(n) },
        { label: 'Total invested', value: inr(invested, 0) },
        { label: 'Estimated returns', value: inr(gains, 0) },
        { label: 'Maturity value', value: inr(maturity, 0) },
        { label: 'Wealth multiplier', value: fmt(maturity / invested, 2) + '×' },
      ],
      chart: { type: 'line', title: 'SIP value by year', unit: '₹', data: chart },
      note: 'Returns are assumed to be added monthly and reinvested. Mutual fund returns are not guaranteed; the actual value will vary with the market.',
    }
  },
  example: { values: { monthly: '10000', rate: '12', years: '15' }, caption: '₹10,000 a month for 15 years at 12% assumed return' },
  content: [
    {
      heading: 'Why SIPs compound well',
      body: 'A SIP buys units every month, so each instalment earns returns for the remaining months of the plan. The first instalment compounds for the full period while the last one barely compounds at all. This is why a long horizon matters more than the exact monthly amount.',
    },
    {
      heading: 'About the assumed return',
      body: 'The calculator treats the annual return as a steady monthly compounding rate. Real equity returns swing widely year to year, and a single flat rate cannot capture that. For planning, use a conservative assumption and remember that the actual outcome may be higher or lower. Debt funds typically assume 6-7%; equity funds are often modelled at 10-12%.',
    },
    {
      heading: 'What is not included',
      body: 'Exit loads, expense ratios, stamp duty and the tax on capital gains (for equity funds, 12.5% on long-term gains above the annual exemption) are not deducted here. The result is the pre-tax value before fund expenses.',
    },
  ],
  faqs: [
    { q: 'How much will a ₹10,000 monthly SIP grow to in 15 years at 12%?', a: 'About ₹50.46 lakh, of which ₹18 lakh is invested and about ₹32.46 lakh is estimated return.' },
    { q: 'Is a SIP better than a lump sum?', a: 'A SIP spreads the risk of buying at a high price and fits regular income, but a lump sum invested early has more time to compound if the market rises.' },
    { q: 'Can I increase my SIP every year?', a: 'Yes, a step-up SIP raises the instalment annually. This calculator assumes a fixed monthly amount.' },
  ],
  related: ['compound-interest-calculator', 'emi-calculator', 'fd-calculator', 'income-tax-calculator'],
  featured: true,
  popular: true,
  updated: '2026-01-15',
}

const gst: CalculatorDef = {
  id: 'gst',
  slug: 'gst-calculator',
  name: 'GST Calculator',
  category: 'finance',
  shortDescription: 'Add or remove GST and split it into CGST and SGST.',
  description: 'Add GST to a price or extract GST from a GST-inclusive amount, with the CGST and SGST split for intra-state supply.',
  keywords: ['gst calculator', 'gst inclusive calculator', 'cgst sgst calculator', 'reverse gst calculation'],
  icon: 'Receipt',
  formula: [
    'Exclusive → Inclusive: GST = Amount × Rate ÷ 100,  Total = Amount + GST',
    'Inclusive → Exclusive: Base = Total × 100 ÷ (100 + Rate),  GST = Total − Base',
    'CGST = SGST = GST ÷ 2 (intra-state supply)',
  ],
  variables: [
    { symbol: 'Rate', meaning: 'Applicable GST rate (0%, 5%, 12%, 18% or 28%)' },
    { symbol: 'Base', meaning: 'Price before tax' },
  ],
  fields: [
    { id: 'amount', label: 'Amount', type: 'number', unit: '₹', min: 0, max: 1e12, step: 100, placeholder: 'e.g. 10000' },
    {
      id: 'rate', label: 'GST rate', type: 'select', defaultValue: '18',
      options: [
        { value: '0', label: '0% (exempt)' }, { value: '5', label: '5%' }, { value: '12', label: '12%' },
        { value: '18', label: '18%' }, { value: '28', label: '28%' },
      ],
    },
    {
      id: 'mode', label: 'Amount entered is', type: 'select', defaultValue: 'add',
      options: [
        { value: 'add', label: 'Before GST (add GST)' },
        { value: 'remove', label: 'Including GST (remove GST)' },
      ],
    },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'amount', label: 'Amount', type: 'number' }, issues, { min: 0, max: 1e12 })
    return issues
  },
  calculate(values) {
    const amount = num(values, 'amount')
    const rate = Number(str(values, 'rate', '18'))
    const mode = str(values, 'mode', 'add')
    let base: number, gstAmt: number, total: number
    if (mode === 'add') {
      base = amount
      gstAmt = (amount * rate) / 100
      total = base + gstAmt
    } else {
      total = amount
      base = (amount * 100) / (100 + rate)
      gstAmt = total - base
    }
    return {
      primary: { label: 'GST amount', value: inr(gstAmt, 2) },
      rows: [
        { label: 'Base price (before GST)', value: inr(base, 2) },
        { label: 'GST rate', value: fmt(rate, 0) + '%' },
        { label: 'Total GST', value: inr(gstAmt, 2) },
        { label: 'CGST (central)', value: inr(gstAmt / 2, 2) },
        { label: 'SGST / UTGST (state)', value: inr(gstAmt / 2, 2) },
        { label: 'Total price (including GST)', value: inr(total, 2) },
        { label: 'IGST (for inter-state supply)', value: inr(gstAmt, 2) },
      ],
      note: mode === 'add'
        ? `GST = ${fmt(amount, 2)} × ${fmt(rate, 0)} ÷ 100 = ${fmt(gstAmt, 2)}. For an intra-state sale the GST is split equally between CGST and SGST; for an inter-state sale the full amount is charged as IGST.`
        : `Base price = ${fmt(amount, 2)} × 100 ÷ (100 + ${fmt(rate, 0)}) = ${fmt(base, 2)}, so the GST included is ${fmt(gstAmt, 2)}.`,
    }
  },
  example: { values: { amount: '10000', rate: '18', mode: 'add' }, caption: '₹10,000 before 18% GST' },
  content: [
    {
      heading: 'Adding GST versus removing GST',
      body: 'Adding GST takes a pre-tax price and increases it by the rate. Removing GST works backwards from a price that already includes tax: you cannot simply subtract 18% from the final price, because 18% was charged on the smaller base. Dividing by 1.18 is the correct reverse step — subtracting 18% would give ₹8,200 instead of the true ₹8,474.58 base for a ₹10,000 inclusive price.',
    },
    {
      heading: 'CGST, SGST and IGST',
      body: 'For a sale within the same state, GST is split equally between Central GST and State GST. For a sale across states, the whole amount is charged as Integrated GST (IGST), which the centre later apportions to the destination state. A Union Territory uses UTGST instead of SGST.',
    },
    {
      heading: 'GST rates in India',
      body: 'The main GST slabs are 0%, 5%, 12%, 18% and 28%, with the rate depending on the goods or services. Petroleum products and a few items are outside GST, and some goods attract cess on top of the slab rate. Always confirm the applicable rate for your specific item before invoicing.',
    },
  ],
  faqs: [
    { q: 'How do I remove GST from an inclusive price?', a: 'Divide by (1 + rate ÷ 100). For 18% GST, a ₹11,800 inclusive price has a base of 11,800 ÷ 1.18 = ₹10,000.' },
    { q: 'What is the GST on ₹10,000 at 18%?', a: '₹1,800, split as ₹900 CGST and ₹900 SGST for an intra-state sale, or ₹1,800 IGST for an inter-state sale.' },
    { q: 'Is this calculator valid for all GST rates?', a: 'Yes, the formula works for any rate. The dropdown lists the standard slabs; special rates or cess are not included.' },
  ],
  related: ['discount-calculator', 'percentage-calculator', 'income-tax-calculator', 'emi-calculator'],
  popular: true,
  updated: '2026-01-15',
}

const incomeTax: CalculatorDef = {
  id: 'income-tax',
  slug: 'income-tax-calculator',
  name: 'Income Tax Calculator (India, New Regime)',
  category: 'finance',
  shortDescription: 'New-regime tax for FY 2025-26 and FY 2026-27 with rebate and marginal relief.',
  description: 'Estimate Indian income tax under the new tax regime for FY 2025-26 and FY 2026-27, including the standard deduction, section 87A rebate, marginal relief and 4% cess.',
  keywords: ['income tax calculator', 'new tax regime calculator', 'india income tax FY 2025-26', '87A rebate', 'tax on salary'],
  icon: 'IndianRupee',
  formula: [
    'Taxable income = Gross income − standard deduction (₹75,000 for salary)',
    'Slab tax: 0–4L nil, 4–8L 5%, 8–12L 10%, 12–16L 15%, 16–20L 20%, 20–24L 25%, above 24L 30%',
    'If taxable ≤ ₹12,00,000: rebate under 87A makes tax zero (up to ₹60,000)',
    'Just above ₹12,00,000: tax = min(slab tax, taxable income − ₹12,00,000) (marginal relief)',
    'Total tax = tax after rebate + 4% health & education cess',
  ],
  variables: [
    { symbol: 'Gross', meaning: 'Total annual income before tax' },
    { symbol: 'Taxable', meaning: 'Income after the standard deduction' },
  ],
  fields: [
    { id: 'income', label: 'Annual gross income', type: 'number', unit: '₹', min: 0, max: 5000000, step: 10000, placeholder: 'e.g. 1200000' },
    { id: 'salaried', label: 'Income is salary or pension (claim ₹75,000 standard deduction)', type: 'checkbox', defaultValue: 'yes', fullWidth: true },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'income', label: 'Annual gross income', type: 'number' }, issues, { min: 0, max: 5000000 })
    return issues
  },
  calculate(values) {
    const gross = num(values, 'income')
    const salaried = str(values, 'salaried', 'yes') === 'yes'
    const deduction = salaried ? 75000 : 0
    const taxable = Math.max(0, gross - deduction)

    const slabs: { from: number; to: number; rate: number; tax: number }[] = [
      { from: 0, to: 400000, rate: 0, tax: 0 },
      { from: 400000, to: 800000, rate: 5, tax: 0 },
      { from: 800000, to: 1200000, rate: 10, tax: 0 },
      { from: 1200000, to: 1600000, rate: 15, tax: 0 },
      { from: 1600000, to: 2000000, rate: 20, tax: 0 },
      { from: 2000000, to: 2400000, rate: 25, tax: 0 },
      { from: 2400000, to: Infinity, rate: 30, tax: 0 },
    ]
    let slabTax = 0
    for (const s of slabs) {
      if (taxable > s.from) {
        const taxableHere = Math.min(taxable, s.to) - s.from
        s.tax = (taxableHere * s.rate) / 100
        slabTax += s.tax
      }
    }
    let taxAfterRebate: number
    let rebate = 0
    let marginalRelief = 0
    if (taxable <= 1200000) {
      rebate = Math.min(slabTax, 60000)
      taxAfterRebate = slabTax - rebate
    } else {
      const capped = Math.min(slabTax, taxable - 1200000)
      marginalRelief = slabTax - capped
      taxAfterRebate = capped
    }
    const cess = taxAfterRebate * 0.04
    const totalTax = taxAfterRebate + cess
    const effective = gross > 0 ? (totalTax / gross) * 100 : 0

    return {
      primary: { label: 'Total tax payable', value: inr(totalTax, 0) },
      rows: [
        { label: 'Gross annual income', value: inr(gross, 0) },
        { label: 'Standard deduction', value: inr(deduction, 0) },
        { label: 'Taxable income', value: inr(taxable, 0) },
        { label: 'Tax on slabs', value: inr(slabTax, 0) },
        { label: 'Rebate under section 87A', value: '− ' + inr(rebate, 0) },
        { label: 'Marginal relief', value: '− ' + inr(marginalRelief, 0) },
        { label: 'Health & education cess (4%)', value: inr(cess, 0) },
        { label: 'Total tax payable', value: inr(totalTax, 0) },
        { label: 'Monthly TDS estimate', value: inr(totalTax / 12, 0) },
        { label: 'Effective tax rate on gross income', value: fmt(effective, 2) + '%' },
      ],
      chart: {
        type: 'bar', title: 'Tax by slab', unit: '₹',
        data: slabs.filter((s) => s.tax > 0).map((s) => ({
          label: `${s.rate}% slab`,
          value: round(s.tax, 0),
        })),
      },
      note: taxable <= 1200000
        ? 'Taxable income is within ₹12 lakh, so the section 87A rebate cancels the entire slab tax. Only the cess on a zero tax base applies — your tax is nil.'
        : 'Calculated under the new regime (default regime) for resident individuals. Surcharge on very high incomes is not included, so this tool accepts gross income up to ₹50 lakh.',
    }
  },
  example: { values: { income: '1200000', salaried: 'yes' }, caption: '₹12 lakh salary: taxable income ₹11.25 lakh after the standard deduction, tax nil after rebate' },
  content: [
    {
      heading: 'Which year this calculator covers',
      body: 'The slabs used here are the revised new-regime slabs announced in Budget 2025 and continued for FY 2026-27: nil up to ₹4 lakh, then 5%, 10%, 15%, 20%, 25% and 30% on successive bands of ₹4 lakh, with 30% above ₹24 lakh. Salaried taxpayers get a standard deduction of ₹75,000, so a salary of ₹12.75 lakh has a taxable income of ₹12 lakh.',
    },
    {
      heading: 'The section 87A rebate and marginal relief',
      body: 'A resident individual with taxable income up to ₹12,00,000 gets a rebate of up to ₹60,000, which cancels the slab tax completely. Just above that limit, marginal relief caps the tax at the amount by which income exceeds ₹12,00,000: at ₹12,10,000 the slab tax would be ₹61,500, but the tax is limited to ₹10,000. The relief runs until the slab tax falls below the excess, at a taxable income of about ₹12,70,588. A 4% health and education cess is then added on top.',
    },
    {
      heading: 'What is not included',
      body: 'This is the new regime, which does not allow most deductions such as section 80C, HRA or home loan interest. Income taxed at special rates (capital gains, lottery winnings), surcharge for incomes above ₹50 lakh, professional tax, and the old regime are outside the scope of this calculator. Use it as an estimate, not as a filing.',
    },
  ],
  faqs: [
    { q: 'Is income up to ₹12 lakh really tax-free?', a: 'Under the new regime a resident individual with taxable income up to ₹12 lakh pays no income tax, because the section 87A rebate cancels the slab tax. For a salaried person that means a gross salary of up to ₹12.75 lakh after the ₹75,000 standard deduction.' },
    { q: 'What is marginal relief above ₹12 lakh?', a: 'It limits the tax to the income above ₹12,00,000. At ₹12,10,000 of taxable income the slab tax is ₹61,500, but marginal relief reduces it to ₹10,000 (plus cess).' },
    { q: 'What about the old tax regime?', a: 'The old regime has different slabs and allows deductions like 80C, HRA and home loan interest. This calculator does not model it.' },
    { q: 'Is surcharge included?', a: 'No. Surcharge applies to incomes above ₹50 lakh, which is outside the input range of this calculator.' },
  ],
  disclaimer: 'This calculator provides an estimate for planning only. It is not tax advice and does not cover every provision of the Income-tax Act. Confirm with a qualified tax professional or the official Income Tax Department utility before filing.',
  related: ['gst-calculator', 'sip-calculator', 'percentage-calculator', 'emi-calculator'],
  featured: true,
  popular: true,
  updated: '2026-01-15',
}

const discount: CalculatorDef = {
  id: 'discount',
  slug: 'discount-calculator',
  name: 'Discount Calculator',
  category: 'finance',
  shortDescription: 'Final price and savings with single or stacked discounts.',
  description: 'Work out the final price, the amount saved and the effective discount from a marked price and one or two discounts.',
  keywords: ['discount calculator', 'sale price calculator', 'percent off calculator', 'double discount'],
  icon: 'Tag',
  formula: ['Discount = Marked price × Discount% ÷ 100', 'Final price = Marked price − Discount', 'With two discounts: Final = Price × (1 − d₁÷100) × (1 − d₂÷100)'],
  variables: [
    { symbol: 'd₁', meaning: 'First discount percentage' },
    { symbol: 'd₂', meaning: 'Second discount percentage applied on the reduced price' },
  ],
  fields: [
    { id: 'price', label: 'Marked price (MRP)', type: 'number', unit: '₹', min: 0, max: 1e12, step: 100, placeholder: 'e.g. 2499' },
    { id: 'discount', label: 'Discount', type: 'number', unit: '%', min: 0, max: 100, step: 0.5, placeholder: 'e.g. 30' },
    { id: 'extra', label: 'Additional discount (optional)', type: 'number', unit: '%', min: 0, max: 100, step: 0.5, placeholder: 'e.g. 10', required: false, defaultValue: '0' },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'price', label: 'Marked price', type: 'number' }, issues, { min: 0, max: 1e12 })
    checkNumber(values, { id: 'discount', label: 'Discount', type: 'number' }, issues, { min: 0, max: 100 })
    const extra = toNumber(values.extra || '0')
    if (!Number.isFinite(extra) || extra < 0 || extra > 100) issues.push(issue('extra', 'Additional discount must be between 0 and 100.'))
    return issues
  },
  calculate(values) {
    const price = num(values, 'price')
    const d1 = num(values, 'discount')
    const d2 = toNumber(values.extra || '0') || 0
    const afterFirst = price * (1 - d1 / 100)
    const final = afterFirst * (1 - d2 / 100)
    const saved = price - final
    const effective = price === 0 ? 0 : (saved / price) * 100
    return {
      primary: { label: 'Final price', value: inr(final, 2) },
      rows: [
        { label: 'Marked price', value: inr(price, 2) },
        { label: `First discount (${fmt(d1, 2)}%)`, value: '− ' + inr(price - afterFirst, 2) },
        ...(d2 > 0 ? [{ label: `Second discount (${fmt(d2, 2)}%)`, value: '− ' + inr(afterFirst - final, 2) }] : []),
        { label: 'Total saved', value: inr(saved, 2) },
        { label: 'Final price', value: inr(final, 2) },
        { label: 'Effective total discount', value: fmt(effective, 2) + '%' },
      ],
      note: d2 > 0
        ? `Stacked discounts do not add up: ${fmt(d1, 2)}% then ${fmt(d2, 2)}% is an effective discount of ${fmt(effective, 2)}%, not ${fmt(d1 + d2, 2)}%.`
        : `You save ${inr(saved, 2)} on a marked price of ${inr(price, 2)}.`,
    }
  },
  example: { values: { price: '2499', discount: '30', extra: '10' }, caption: '₹2,499 with 30% off and an extra 10% coupon' },
  content: [
    {
      heading: 'Stacked discounts do not add',
      body: 'A 30% discount followed by an extra 10% is not 40% off. The second discount applies to the already-reduced price: 100 × 0.70 × 0.90 = 63, so the effective discount is 37%. The general rule is that stacked discounts always give less than their sum.',
    },
    {
      heading: 'Discount or GST first?',
      body: 'In India, GST is charged on the discounted price shown on the invoice. If a shop advertises an inclusive price, check whether the discount is applied before or after GST — it changes the amount you actually pay.',
    },
  ],
  faqs: [
    { q: 'What is the final price of ₹2,499 after 30% off?', a: '₹1,749.30. The discount is 2,499 × 30 ÷ 100 = ₹749.70.' },
    { q: 'Is 30% + 10% off the same as 40% off?', a: 'No. It is an effective 37% discount, because the second discount is applied to the reduced price.' },
    { q: 'How do I find the original price from the sale price?', a: 'Divide the sale price by (1 − discount ÷ 100). A ₹700 price after 30% off means the original was 700 ÷ 0.7 = ₹1,000.' },
  ],
  related: ['percentage-calculator', 'gst-calculator', 'profit-margin-calculator'],
  popular: true,
  updated: '2026-01-15',
}

const fd: CalculatorDef = {
  id: 'fd',
  slug: 'fd-calculator',
  name: 'Fixed Deposit (FD) Calculator',
  category: 'finance',
  shortDescription: 'Maturity value of a fixed deposit with quarterly compounding.',
  description: 'Calculate the maturity amount and interest on a bank fixed deposit with quarterly compounding, as most Indian banks use.',
  keywords: ['fd calculator', 'fixed deposit calculator', 'fd maturity amount', 'bank fd interest'],
  icon: 'Landmark',
  formula: ['A = P × (1 + r/4)^(4t)', 'Interest = A − P', 'r = annual rate ÷ 100, t = years'],
  variables: [
    { symbol: 'P', meaning: 'Deposit amount' },
    { symbol: 'r', meaning: 'Annual interest rate (decimal)' },
    { symbol: 't', meaning: 'Tenure in years' },
  ],
  fields: [
    { id: 'principal', label: 'Deposit amount', type: 'number', unit: '₹', min: 1000, max: 1e10, step: 1000, placeholder: 'e.g. 100000' },
    { id: 'rate', label: 'Annual interest rate', type: 'number', unit: '%', min: 0, max: 20, step: 0.05, placeholder: 'e.g. 7.25' },
    { id: 'years', label: 'Tenure', type: 'number', unit: 'years', min: 0.25, max: 20, step: 0.25, placeholder: 'e.g. 5' },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'principal', label: 'Deposit amount', type: 'number' }, issues, { min: 1000, max: 1e10 })
    checkNumber(values, { id: 'rate', label: 'Annual interest rate', type: 'number' }, issues, { min: 0, max: 20 })
    checkNumber(values, { id: 'years', label: 'Tenure', type: 'number' }, issues, { min: 0.25, max: 20 })
    return issues
  },
  calculate(values) {
    const p = num(values, 'principal')
    const r = num(values, 'rate') / 100
    const t = num(values, 'years')
    const maturity = p * Math.pow(1 + r / 4, 4 * t)
    const interest = maturity - p
    const chart = []
    const stepY = t <= 10 ? 1 : Math.ceil(t / 10)
    for (let y = stepY; y <= t + 1e-9; y += stepY) {
      chart.push({ label: `Year ${round(y, 1)}`, value: round(p * Math.pow(1 + r / 4, 4 * y), 0) })
    }
    return {
      primary: { label: 'Maturity amount', value: inr(maturity, 0) },
      rows: [
        { label: 'Deposit amount', value: inr(p, 0) },
        { label: 'Interest rate', value: fmt(r * 100, 2) + '% p.a.' },
        { label: 'Tenure', value: fmt(t, 2) + ' years' },
        { label: 'Total interest earned', value: inr(interest, 0) },
        { label: 'Maturity amount', value: inr(maturity, 0) },
        { label: 'Effective annual yield', value: fmt((Math.pow(1 + r / 4, 4) - 1) * 100, 2) + '%' },
      ],
      chart: chart.length > 1 ? { type: 'line', title: 'FD value by year', unit: '₹', data: chart } : undefined,
      note: 'Assumes interest is compounded quarterly and reinvested, which is how most Indian banks calculate cumulative FD maturity. Tax deducted at source (TDS) on interest above the annual threshold is not deducted here.',
    }
  },
  example: { values: { principal: '100000', rate: '7.25', years: '5' }, caption: '₹1,00,000 in a 5-year FD at 7.25% compounded quarterly' },
  content: [
    {
      heading: 'How banks calculate FD maturity',
      body: 'Most banks compound fixed deposit interest every quarter. A 7% annual rate therefore becomes 1.75% per quarter, applied 20 times over five years. Because interest is reinvested, the effective annual yield is higher than the quoted rate — about 7.19% for a 7% quarterly-compounded FD.',
    },
    {
      heading: 'Tax on FD interest',
      body: 'Interest on fixed deposits is added to your income and taxed at your slab rate. Banks deduct TDS at 10% when interest crosses the annual threshold, and you can avoid TDS by submitting Form 15G or 15H if your income is below the taxable limit. The maturity figure here is before tax.',
    },
  ],
  faqs: [
    { q: 'How much will ₹1,00,000 become in 5 years at 7.25%?', a: 'About ₹1,43,226 with quarterly compounding, so the interest is roughly ₹43,226.' },
    { q: 'Is FD interest compounded quarterly?', a: 'At most Indian banks, yes, for cumulative deposits. Payout deposits pay simple interest periodically instead.' },
    { q: 'What is the effective yield on a 7.25% FD?', a: 'About 7.45% a year when compounded quarterly.' },
  ],
  related: ['compound-interest-calculator', 'sip-calculator', 'simple-interest-calculator', 'income-tax-calculator'],
  updated: '2026-01-15',
}

const profitMargin: CalculatorDef = {
  id: 'profit-margin',
  slug: 'profit-margin-calculator',
  name: 'Profit Margin Calculator',
  category: 'finance',
  shortDescription: 'Profit, margin and markup from cost price and selling price.',
  description: 'Calculate profit or loss, profit margin and markup percentage from the cost price and selling price of a product.',
  keywords: ['profit margin calculator', 'markup calculator', 'profit percentage', 'cost price selling price'],
  icon: 'TrendingUp',
  formula: ['Profit = Selling price − Cost price', 'Profit margin = Profit ÷ Selling price × 100', 'Markup = Profit ÷ Cost price × 100'],
  variables: [
    { symbol: 'CP', meaning: 'Cost price — what you paid for the item' },
    { symbol: 'SP', meaning: 'Selling price — what you sell it for' },
  ],
  fields: [
    { id: 'cost', label: 'Cost price', type: 'number', unit: '₹', min: 0, max: 1e12, step: 10, placeholder: 'e.g. 800' },
    { id: 'selling', label: 'Selling price', type: 'number', unit: '₹', min: 0, max: 1e12, step: 10, placeholder: 'e.g. 1000' },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'cost', label: 'Cost price', type: 'number' }, issues, { exclusiveMin: 0, max: 1e12 })
    checkNumber(values, { id: 'selling', label: 'Selling price', type: 'number' }, issues, { min: 0, max: 1e12 })
    return issues
  },
  calculate(values) {
    const cp = num(values, 'cost')
    const sp = num(values, 'selling')
    const profit = sp - cp
    const margin = (profit / sp) * 100
    const markup = (profit / cp) * 100
    return {
      primary: { label: profit >= 0 ? 'Profit' : 'Loss', value: inr(Math.abs(profit), 2) },
      rows: [
        { label: 'Cost price', value: inr(cp, 2) },
        { label: 'Selling price', value: inr(sp, 2) },
        { label: profit >= 0 ? 'Profit' : 'Loss', value: inr(Math.abs(profit), 2) },
        { label: 'Profit margin (on selling price)', value: fmt(margin, 2) + '%' },
        { label: 'Markup (on cost price)', value: fmt(markup, 2) + '%' },
        { label: 'Selling price for a 20% margin', value: inr(cp / 0.8, 2) },
      ],
      note: 'Margin and markup are different: a ₹200 profit on a ₹1,000 sale is a 20% margin but a 25% markup on the ₹800 cost. Margin divides by the selling price, markup divides by the cost price.',
    }
  },
  example: { values: { cost: '800', selling: '1000' }, caption: 'Buying at ₹800 and selling at ₹1,000' },
  content: [
    {
      heading: 'Margin versus markup',
      body: 'Both describe profit as a percentage, but against different bases. Margin is profit as a share of the selling price and is what most businesses quote. Markup is profit as a share of the cost and is how retailers often set prices. The same profit therefore gives a higher markup percentage than margin percentage.',
    },
    {
      heading: 'Pricing for a target margin',
      body: 'To earn a target margin m on a product, divide the cost by (1 − m). For a 20% margin on an ₹800 cost, the selling price is 800 ÷ 0.8 = ₹1,000. Markup works differently: multiply the cost by (1 + markup).',
    },
  ],
  faqs: [
    { q: 'What is the profit margin if I buy at ₹800 and sell at ₹1,000?', a: '20%. The profit is ₹200, which is 20% of the ₹1,000 selling price.' },
    { q: 'What is the difference between margin and markup?', a: 'Margin is profit divided by selling price; markup is profit divided by cost price. For the same sale, markup is always the higher percentage.' },
    { q: 'How do I find the selling price for a 30% margin?', a: 'Divide the cost by 0.7. A ₹700 cost needs a selling price of ₹1,000 for a 30% margin.' },
  ],
  related: ['discount-calculator', 'percentage-calculator', 'gst-calculator'],
  updated: '2026-01-15',
}

export const financeCalculators: CalculatorDef[] = [simpleInterest, compoundInterest, emi, sip, gst, incomeTax, discount, fd, profitMargin]
