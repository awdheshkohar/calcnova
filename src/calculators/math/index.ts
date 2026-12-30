import type { CalculatorDef, ValidationIssue } from '../../types/calculator'
import { fmt, fmtTrim, round, toNumber, gcd, lcm } from '../../lib/num'
import { checkNumber, issue, num, str } from '../../lib/validate'
import { parseNumberList } from '../../lib/list'

const percentage: CalculatorDef = {
  id: 'percentage',
  slug: 'percentage-calculator',
  name: 'Percentage Calculator',
  category: 'math',
  shortDescription: 'Three percentage questions in one place.',
  description: 'Calculate X% of Y, what percent one number is of another, or the percentage change between two numbers.',
  keywords: ['percentage calculator', 'percent of a number', 'percentage change', 'percent difference'],
  icon: 'Percent',
  formula: [
    'X% of Y = (X ÷ 100) × Y',
    'X is what % of Y = (X ÷ Y) × 100',
    '% change = ((New − Old) ÷ |Old|) × 100',
  ],
  variables: [
    { symbol: 'X', meaning: 'The percentage rate, or the part value' },
    { symbol: 'Y', meaning: 'The base value, or the whole' },
  ],
  fields: [
    {
      id: 'mode',
      label: 'What do you want to find?',
      type: 'select',
      fullWidth: true,
      options: [
        { value: 'of', label: 'What is X% of Y?' },
        { value: 'is', label: 'X is what percent of Y?' },
        { value: 'change', label: 'Percentage change from X to Y' },
      ],
      defaultValue: 'of',
    },
    { id: 'a', label: 'Value X', type: 'number', step: 0.01, allowNegative: true, placeholder: 'e.g. 15' },
    { id: 'b', label: 'Value Y', type: 'number', step: 0.01, allowNegative: true, placeholder: 'e.g. 200' },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'a', label: 'Value X', type: 'number' }, issues)
    checkNumber(values, { id: 'b', label: 'Value Y', type: 'number' }, issues)
    if (values.mode === 'is' && toNumber(values.b) === 0) {
      issues.push(issue('b', 'Value Y cannot be zero — you cannot divide by zero.'))
    }
    if (values.mode === 'change' && toNumber(values.a) === 0) {
      issues.push(issue('a', 'Value X (the starting value) cannot be zero for a percentage change.'))
    }
    return issues
  },
  calculate(values) {
    const x = num(values, 'a')
    const y = num(values, 'b')
    const mode = str(values, 'mode', 'of')
    if (mode === 'of') {
      const result = (x / 100) * y
      return {
        primary: { label: `${fmtTrim(x, 2)}% of ${fmtTrim(y, 2)}`, value: fmtTrim(result, 4) },
        rows: [
          { label: 'Percentage rate', value: fmtTrim(x, 2) + '%' },
          { label: 'Base value', value: fmtTrim(y, 2) },
          { label: 'Result', value: fmtTrim(result, 4) },
          { label: 'Result rounded to 2 decimals', value: fmt(result, 2) },
        ],
        note: `Multiply the base by the rate as a decimal: ${fmt(y, 2)} × ${fmt(x / 100, 4)} = ${fmt(result, 4)}.`,
      }
    }
    if (mode === 'is') {
      const pct = (x / y) * 100
      return {
        primary: { label: `${fmtTrim(x, 2)} as a percentage of ${fmtTrim(y, 2)}`, value: fmtTrim(pct, 4) + '%' },
        rows: [
          { label: 'Part (X)', value: fmtTrim(x, 2) },
          { label: 'Whole (Y)', value: fmtTrim(y, 2) },
          { label: 'Percentage', value: fmtTrim(pct, 4) + '%' },
          { label: 'As a fraction', value: `${fmtTrim(x, 4)} / ${fmtTrim(y, 4)}` },
        ],
        note: `Divide the part by the whole and multiply by 100: (${fmt(x, 2)} ÷ ${fmt(y, 2)}) × 100 = ${fmt(pct, 4)}%.`,
      }
    }
    const change = ((y - x) / Math.abs(x)) * 100
    const direction = change > 0 ? 'increase' : change < 0 ? 'decrease' : 'no change'
    return {
      primary: { label: `Percentage ${direction}`, value: fmtTrim(Math.abs(change), 4) + '%' },
      rows: [
        { label: 'Starting value', value: fmtTrim(x, 2) },
        { label: 'Final value', value: fmtTrim(y, 2) },
        { label: 'Absolute change', value: fmtTrim(y - x, 2) },
        { label: 'Percentage change', value: (change > 0 ? '+' : '') + fmtTrim(change, 4) + '%' },
      ],
      note: `Percentage change = ((${fmt(y, 2)} − ${fmt(x, 2)}) ÷ ${fmt(Math.abs(x), 2)}) × 100 = ${fmt(change, 4)}%.`,
    }
  },
  example: {
    values: { mode: 'of', a: '15', b: '200' },
    caption: '15% of 200',
  },
  content: [
    {
      heading: 'How percentages work',
      body: 'A percentage is simply a fraction of 100. "15%" means 15 per hundred, or 0.15. To find 15% of 200, convert the percentage to a decimal (15 ÷ 100 = 0.15) and multiply by the base: 0.15 × 200 = 30. The same idea runs in reverse: to express one number as a percentage of another, divide and multiply by 100.',
    },
    {
      heading: 'Percentage change vs percentage difference',
      body: 'Percentage change compares a new value to an old one, using the old value as the base: going from 80 to 100 is a 25% increase, while going from 100 to 80 is a 20% decrease — the base changes the answer. Percentage difference compares two values without picking one as the base; it uses their average instead. This calculator uses the standard change formula, which is what price changes, growth rates and marks improvements usually mean.',
    },
    {
      heading: 'Everyday uses',
      body: 'Discounts and GST both start with "X% of Y". Exam marks use "X is what percent of Y". Salary hikes, price rises and investment returns use percentage change. Because the base matters, always check whether a percentage is being taken of the original value or the already-changed value — that is the most common source of error.',
    },
  ],
  faqs: [
    { q: 'What is 15% of 200?', a: '15% of 200 is 30. Convert 15% to 0.15 and multiply: 0.15 × 200 = 30.' },
    { q: 'How do I calculate percentage increase?', a: 'Subtract the old value from the new value, divide by the old value, then multiply by 100. From 50 to 60: (60 − 50) ÷ 50 × 100 = 20%.' },
    { q: 'Can percentages exceed 100%?', a: 'Yes. A value that doubles is 200% of its original size, and a percentage change above 100% just means the increase is larger than the starting value.' },
    { q: 'Why can I not take a percentage change from zero?', a: 'Because the change is divided by the starting value. Dividing by zero is undefined, so the starting value must be non-zero.' },
  ],
  related: ['discount-calculator', 'gst-calculator', 'average-calculator', 'grade-calculator'],
  featured: true,
  popular: true,
  updated: '2026-01-15',
}

const average: CalculatorDef = {
  id: 'average',
  slug: 'average-calculator',
  name: 'Average Calculator (Mean, Median, Mode)',
  category: 'math',
  shortDescription: 'Mean, median, mode and range from any list of numbers.',
  description: 'Find the mean, median, mode, range and sum of any list of numbers, with a clear breakdown of the steps.',
  keywords: ['average calculator', 'mean median mode calculator', 'arithmetic mean', 'range of numbers'],
  icon: 'Sigma',
  formula: [
    'Mean = (sum of all values) ÷ (number of values)',
    'Median = middle value of the sorted list (average of the two middle values if the count is even)',
    'Mode = the value that appears most often',
    'Range = largest value − smallest value',
  ],
  variables: [
    { symbol: 'n', meaning: 'Number of values in the list' },
    { symbol: 'Σx', meaning: 'Sum of all values' },
  ],
  fields: [
    {
      id: 'numbers',
      label: 'Numbers',
      type: 'textarea',
      fullWidth: true,
      placeholder: 'e.g. 12, 18, 25, 30, 42',
      hint: 'Separate numbers with commas, spaces or new lines.',
      required: true,
    },
  ],
  validate(values) {
    const { values: list, invalid } = parseNumberList(values.numbers)
    const issues: ValidationIssue[] = []
    if (invalid.length > 0) {
      issues.push(issue('numbers', `Not a number: ${invalid.slice(0, 3).join(', ')}. Use digits only.`))
    }
    if (list.length === 0 && invalid.length === 0) {
      issues.push(issue('numbers', 'Enter at least one number.'))
    }
    return issues
  },
  calculate(values) {
    const list = parseNumberList(values.numbers).values
    const n = list.length
    const sum = list.reduce((a, b) => a + b, 0)
    const mean = sum / n
    const sorted = [...list].sort((a, b) => a - b)
    const median = n % 2 === 1 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2
    const counts = new Map<number, number>()
    for (const v of sorted) counts.set(v, (counts.get(v) ?? 0) + 1)
    let maxCount = 0
    for (const c of counts.values()) maxCount = Math.max(maxCount, c)
    const modes = [...counts.entries()].filter(([, c]) => c === maxCount && maxCount > 1).map(([v]) => v)
    const range = sorted[n - 1] - sorted[0]
    return {
      primary: { label: 'Mean (average)', value: fmt(mean, 4) },
      rows: [
        { label: 'Count (n)', value: String(n) },
        { label: 'Sum', value: fmt(sum, 4) },
        { label: 'Mean', value: fmt(mean, 4) },
        { label: 'Median', value: fmt(median, 4) },
        { label: 'Mode', value: modes.length ? modes.slice(0, 5).map((m) => fmt(m, 4)).join(', ') + (modes.length > 5 ? ' …' : '') : 'No mode (all values are unique)' },
        { label: 'Range', value: fmt(range, 4) },
        { label: 'Smallest', value: fmt(sorted[0], 4) },
        { label: 'Largest', value: fmt(sorted[n - 1], 4) },
      ],
      note: `Mean = ${fmt(sum, 4)} ÷ ${n} = ${fmt(mean, 4)}. The median is ${fmt(median, 4)} after sorting the list.`,
    }
  },
  example: {
    values: { numbers: '12, 18, 25, 30, 42' },
    caption: 'A list of five test scores',
  },
  content: [
    {
      heading: 'Mean, median or mode — which one?',
      body: 'The mean uses every value, so it is the best summary for evenly spread data but it is pulled by very large or very small outliers. The median ignores the size of the extremes and only cares about position, which makes it the better "typical value" for skewed data such as incomes or house prices. The mode is the most frequent value and is the only average that works for categories like shirt sizes or colours.',
    },
    {
      heading: 'Reading the result',
      body: 'When the mean is much higher than the median, the data has a few unusually large values. When the mean and median are close, the list is roughly symmetric. The range gives a quick idea of spread but depends on just two values; for a proper measure of spread use the standard deviation calculator.',
    },
  ],
  faqs: [
    { q: 'What is the difference between mean and average?', a: 'They are the same thing for arithmetic mean: add all the values and divide by how many there are.' },
    { q: 'What if there are two middle values?', a: 'With an even count, the median is the average of the two middle values in the sorted list.' },
    { q: 'Can a list have more than one mode?', a: 'Yes. If two or more values tie for the highest frequency, each of them is a mode. If every value appears once, the list has no mode.' },
  ],
  related: ['standard-deviation-calculator', 'percentage-calculator', 'grade-calculator'],
  popular: true,
  updated: '2026-01-15',
}

const quadratic: CalculatorDef = {
  id: 'quadratic',
  slug: 'quadratic-equation-solver',
  name: 'Quadratic Equation Solver',
  category: 'math',
  shortDescription: 'Real and complex roots with discriminant and vertex.',
  description: 'Solve ax² + bx + c = 0 with the quadratic formula, including real, repeated and complex roots.',
  keywords: ['quadratic equation solver', 'quadratic formula calculator', 'roots of quadratic equation', 'discriminant calculator'],
  icon: 'FunctionSquare',
  formula: ['x = (−b ± √(b² − 4ac)) ÷ 2a', 'Discriminant D = b² − 4ac', 'Vertex x = −b ÷ 2a'],
  variables: [
    { symbol: 'a', meaning: 'Coefficient of x² (must not be zero)' },
    { symbol: 'b', meaning: 'Coefficient of x' },
    { symbol: 'c', meaning: 'Constant term' },
    { symbol: 'D', meaning: 'Discriminant b² − 4ac' },
  ],
  fields: [
    { id: 'a', label: 'a (coefficient of x²)', type: 'number', allowNegative: true, placeholder: 'e.g. 1' },
    { id: 'b', label: 'b (coefficient of x)', type: 'number', allowNegative: true, placeholder: 'e.g. -5' },
    { id: 'c', label: 'c (constant term)', type: 'number', allowNegative: true, placeholder: 'e.g. 6' },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'a', label: 'a', type: 'number' }, issues)
    checkNumber(values, { id: 'b', label: 'b', type: 'number' }, issues)
    checkNumber(values, { id: 'c', label: 'c', type: 'number' }, issues)
    if (toNumber(values.a) === 0) issues.push(issue('a', 'a cannot be zero — that would make it a linear equation, not quadratic.'))
    return issues
  },
  calculate(values) {
    const a = num(values, 'a')
    const b = num(values, 'b')
    const c = num(values, 'c')
    const d = b * b - 4 * a * c
    const vertexX = -b / (2 * a)
    const vertexY = a * vertexX * vertexX + b * vertexX + c
    let primaryValue: string
    let rootsRow: string
    if (d > 0) {
      const r1 = (-b + Math.sqrt(d)) / (2 * a)
      const r2 = (-b - Math.sqrt(d)) / (2 * a)
      const lo = Math.min(r1, r2)
      const hi = Math.max(r1, r2)
      primaryValue = `x = ${fmtTrim(lo, 6)} or ${fmtTrim(hi, 6)}`
      rootsRow = `x₁ = ${fmtTrim(lo, 6)}, x₂ = ${fmtTrim(hi, 6)}`
    } else if (d === 0) {
      const r = -b / (2 * a)
      primaryValue = `x = ${fmtTrim(r, 6)} (repeated root)`
      rootsRow = `x = ${fmtTrim(r, 6)} (double root)`
    } else {
      const re = -b / (2 * a)
      const im = Math.sqrt(-d) / (2 * a)
      const sign = im >= 0 ? '+' : '−'
      primaryValue = `x = ${fmtTrim(re, 6)} ± ${fmtTrim(Math.abs(im), 6)}i`
      rootsRow = `${fmtTrim(re, 6)} ± ${fmtTrim(Math.abs(im), 6)}i (complex conjugate pair)`
    }
    const nature = d > 0 ? 'Two distinct real roots' : d === 0 ? 'One repeated real root' : 'Two complex roots'
    return {
      primary: { label: 'Roots', value: primaryValue },
      rows: [
        { label: 'Discriminant (D)', value: fmt(d, 6) },
        { label: 'Nature of roots', value: nature },
        { label: 'Roots', value: rootsRow },
        { label: 'Vertex', value: `(${fmt(vertexX, 6)}, ${fmt(vertexY, 6)})` },
        { label: 'Axis of symmetry', value: `x = ${fmt(vertexX, 6)}` },
        { label: 'Sum of roots (−b/a)', value: fmt(-b / a, 6) },
        { label: 'Product of roots (c/a)', value: fmt(c / a, 6) },
      ],
      note: `D = (${fmt(b, 4)})² − 4 × ${fmt(a, 4)} × ${fmt(c, 4)} = ${fmt(d, 6)}. ${nature}.`,
    }
  },
  example: { values: { a: '1', b: '-5', c: '6' }, caption: 'x² − 5x + 6 = 0 factors as (x − 2)(x − 3), so the roots are 2 and 3.' },
  content: [
    {
      heading: 'The quadratic formula',
      body: 'Every equation of the form ax² + bx + c = 0 with a ≠ 0 has solutions x = (−b ± √(b² − 4ac)) ÷ 2a. The expression under the square root, b² − 4ac, is the discriminant. Its sign alone tells you what kind of roots to expect before you compute anything else.',
    },
    {
      heading: 'What the discriminant tells you',
      body: 'A positive discriminant means the parabola crosses the x-axis twice and there are two distinct real roots. A discriminant of zero means the parabola just touches the axis: one repeated real root, and the quadratic is a perfect square. A negative discriminant means the parabola never crosses the axis and the roots are a complex conjugate pair, written with the imaginary unit i where i² = −1.',
    },
    {
      heading: 'Checking your answer',
      body: 'For a quadratic with roots r₁ and r₂, the sum r₁ + r₂ equals −b/a and the product r₁·r₂ equals c/a. Both are shown in the results, so you can verify the roots without plugging them back in.',
    },
  ],
  faqs: [
    { q: 'How do I solve x² − 5x + 6 = 0?', a: 'With a = 1, b = −5 and c = 6, the discriminant is 25 − 24 = 1. The roots are (5 ± 1) ÷ 2, which gives x = 3 and x = 2.' },
    { q: 'What if the discriminant is negative?', a: 'The equation has no real solutions. It has two complex roots of the form p ± qi, which this calculator shows using the imaginary unit i.' },
    { q: 'Why must a not be zero?', a: 'If a = 0 the x² term disappears and the equation becomes linear (bx + c = 0), which has at most one root and needs a different method.' },
  ],
  related: ['factorial-calculator', 'percentage-calculator', 'average-calculator'],
  updated: '2026-01-15',
}

const gcdLcm: CalculatorDef = {
  id: 'gcd-lcm',
  slug: 'gcd-lcm-calculator',
  name: 'GCD and LCM Calculator',
  category: 'math',
  shortDescription: 'Greatest common divisor and least common multiple of any list.',
  description: 'Find the greatest common divisor (GCD) and least common multiple (LCM) of two or more whole numbers.',
  keywords: ['gcd calculator', 'lcm calculator', 'greatest common divisor', 'least common multiple', 'hcf calculator'],
  icon: 'Binary',
  formula: ['GCD(a, b) = largest whole number that divides both a and b', 'LCM(a, b) = (a × b) ÷ GCD(a, b)', 'GCD(a, b, c) = GCD(GCD(a, b), c)'],
  variables: [
    { symbol: 'a, b, c', meaning: 'Positive whole numbers' },
  ],
  fields: [
    { id: 'numbers', label: 'Whole numbers', type: 'text', fullWidth: true, placeholder: 'e.g. 12, 18, 30', hint: 'Two or more positive whole numbers, separated by commas.', required: true },
  ],
  validate(values) {
    const { values: list, invalid } = parseNumberList(values.numbers)
    const issues: ValidationIssue[] = []
    if (invalid.length) issues.push(issue('numbers', 'Only whole numbers are allowed. Remove: ' + invalid.slice(0, 3).join(', ')))
    if (list.length < 2) issues.push(issue('numbers', 'Enter at least two numbers.'))
    if (list.some((n) => !Number.isInteger(n) || n <= 0)) issues.push(issue('numbers', 'All numbers must be positive whole numbers.'))
    if (list.length > 20) issues.push(issue('numbers', 'Enter 20 numbers or fewer.'))
    if (list.some((n) => n > 1e12)) issues.push(issue('numbers', 'Each number must be 1 trillion or less.'))
    return issues
  },
  calculate(values) {
    const list = parseNumberList(values.numbers).values.map((n) => Math.trunc(n))
    const g = list.reduce((acc, n) => gcd(acc, n))
    const l = list.reduce((acc, n) => lcm(acc, n), 1)
    return {
      primary: { label: 'GCD (HCF)', value: String(g) },
      rows: [
        { label: 'Numbers', value: list.join(', ') },
        { label: 'GCD (HCF)', value: String(g) },
        { label: 'LCM', value: String(l) },
        { label: 'Product of GCD and LCM (first two)', value: String(gcd(list[0], list[1]) * lcm(list[0], list[1])) },
        { label: 'Coprime?', value: g === 1 ? 'Yes — the numbers share no factor above 1' : 'No' },
      ],
      note: `For ${list[0]} and ${list[1]}: GCD = ${gcd(list[0], list[1])}, LCM = ${lcm(list[0], list[1])}, and GCD × LCM = ${gcd(list[0], list[1]) * lcm(list[0], list[1])}.`,
    }
  },
  example: { values: { numbers: '12, 18, 30' }, caption: 'Common factors of 12, 18 and 30' },
  content: [
    {
      heading: 'GCD and LCM in one idea',
      body: 'The GCD is the biggest number that divides every number in the list evenly. The LCM is the smallest number that every number in the list divides evenly. For two numbers they are linked by a neat identity: GCD × LCM = a × b, which is why the calculator shows the product as a cross-check.',
    },
    {
      heading: 'Where they are used',
      body: 'GCD simplifies fractions: dividing numerator and denominator by their GCD gives the lowest terms. LCM adds and subtracts fractions: it is the lowest common denominator. Both appear in problems about tiling a rectangle with equal squares (GCD), or about two events that repeat on different cycles lining up again (LCM).',
    },
  ],
  faqs: [
    { q: 'What is the GCD of 12 and 18?', a: '6. The common factors are 1, 2, 3 and 6, and 6 is the largest.' },
    { q: 'What is the LCM of 12 and 18?', a: '36. 12 × 18 = 216 and the GCD is 6, so LCM = 216 ÷ 6 = 36.' },
    { q: 'Are GCD and HCF the same?', a: 'Yes. Highest common factor and greatest common divisor are two names for the same number.' },
  ],
  related: ['average-calculator', 'factorial-calculator', 'quadratic-equation-solver'],
  updated: '2026-01-15',
}

const stdDev: CalculatorDef = {
  id: 'standard-deviation',
  slug: 'standard-deviation-calculator',
  name: 'Standard Deviation Calculator',
  category: 'math',
  shortDescription: 'Sample and population standard deviation, variance and mean.',
  description: 'Compute the mean, variance and standard deviation of a list of numbers for both a sample and a population.',
  keywords: ['standard deviation calculator', 'variance calculator', 'sample standard deviation', 'population standard deviation'],
  icon: 'BarChart3',
  formula: [
    'Mean μ = (Σx) ÷ n',
    'Population variance σ² = Σ(x − μ)² ÷ n',
    'Sample variance s² = Σ(x − x̄)² ÷ (n − 1)',
    'Standard deviation = √variance',
  ],
  variables: [
    { symbol: 'n', meaning: 'Number of values' },
    { symbol: 'x̄', meaning: 'Mean of the values' },
    { symbol: 'σ', meaning: 'Population standard deviation' },
    { symbol: 's', meaning: 'Sample standard deviation' },
  ],
  fields: [
    { id: 'numbers', label: 'Numbers', type: 'textarea', fullWidth: true, placeholder: 'e.g. 4, 9, 11, 12, 17', hint: 'Separate numbers with commas, spaces or new lines.', required: true },
  ],
  validate(values) {
    const { values: list, invalid } = parseNumberList(values.numbers)
    const issues: ValidationIssue[] = []
    if (invalid.length) issues.push(issue('numbers', `Not a number: ${invalid.slice(0, 3).join(', ')}.`))
    if (list.length < 2 && invalid.length === 0) issues.push(issue('numbers', 'Enter at least two numbers.'))
    return issues
  },
  calculate(values) {
    const list = parseNumberList(values.numbers).values
    const n = list.length
    const mean = list.reduce((a, b) => a + b, 0) / n
    const ss = list.reduce((a, b) => a + (b - mean) ** 2, 0)
    const popVar = ss / n
    const sampVar = ss / (n - 1)
    const popSd = Math.sqrt(popVar)
    const sampSd = Math.sqrt(sampVar)
    return {
      primary: { label: 'Sample standard deviation (s)', value: fmt(sampSd, 4) },
      rows: [
        { label: 'Count (n)', value: String(n) },
        { label: 'Mean (x̄)', value: fmt(mean, 4) },
        { label: 'Sum of squared deviations', value: fmt(ss, 4) },
        { label: 'Sample variance (s²)', value: fmt(sampVar, 4) },
        { label: 'Sample standard deviation (s)', value: fmt(sampSd, 4) },
        { label: 'Population variance (σ²)', value: fmt(popVar, 4) },
        { label: 'Population standard deviation (σ)', value: fmt(popSd, 4) },
      ],
      note: `Using the sample formula: s = √(${fmt(ss, 4)} ÷ ${n - 1}) = ${fmt(sampSd, 4)}. Divide by n instead of n − 1 for the population value.`,
    }
  },
  example: { values: { numbers: '4, 9, 11, 12, 17' }, caption: 'Spread of five values around their mean of 10.6' },
  content: [
    {
      heading: 'Sample or population?',
      body: 'If your numbers are the whole group you care about — every student in one class, for instance — use the population standard deviation, which divides by n. If they are a sample drawn from a larger group and you want to estimate that group\'s spread, use the sample version, which divides by n − 1. The sample formula makes the estimate slightly larger to correct for the fact that a sample underestimates variability.',
    },
    {
      heading: 'What the number means',
      body: 'The standard deviation is the typical distance of a value from the mean. A small value means the numbers cluster tightly; a large one means they are spread out. For roughly bell-shaped data, about 68% of values fall within one standard deviation of the mean and about 95% within two.',
    },
  ],
  faqs: [
    { q: 'What is the difference between variance and standard deviation?', a: 'Variance is the average squared distance from the mean; standard deviation is its square root, which brings the units back to the original scale.' },
    { q: 'Why divide by n − 1 for a sample?', a: 'Dividing by n systematically underestimates the spread of the wider population. Dividing by n − 1 (Bessel\'s correction) removes that bias.' },
    { q: 'Can standard deviation be negative?', a: 'No. It is a square root of squared deviations, so it is always zero or positive.' },
  ],
  related: ['average-calculator', 'percentage-calculator', 'gpa-calculator'],
  updated: '2026-01-15',
}

const factorial: CalculatorDef = {
  id: 'factorial',
  slug: 'factorial-calculator',
  name: 'Factorial Calculator',
  category: 'math',
  shortDescription: 'n! for any whole number up to 170.',
  description: 'Calculate the factorial n! of a whole number, with the full step-by-step product and digit count.',
  keywords: ['factorial calculator', 'n factorial', 'factorial of a number', 'permutations count'],
  icon: 'Hash',
  formula: ['n! = n × (n − 1) × (n − 2) × … × 2 × 1', '0! = 1'],
  variables: [{ symbol: 'n', meaning: 'A whole number from 0 to 170' }],
  fields: [
    { id: 'n', label: 'n', type: 'number', step: 1, min: 0, max: 170, placeholder: 'e.g. 10', hint: 'Whole numbers only, from 0 to 170.' },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'n', label: 'n', type: 'number' }, issues, { integer: true, min: 0, max: 170 })
    return issues
  },
  calculate(values) {
    const n = Math.trunc(num(values, 'n'))
    let result = 1
    for (let i = 2; i <= n; i++) result *= i
    const text = Number.isFinite(result) ? result.toLocaleString('en-US', { maximumFractionDigits: 0 }) : '—'
    const steps = n <= 6 ? (n === 0 ? '0! is 1 by definition.' : `${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(' × ')} = ${text}`) : `${n}! = ${n} × ${n - 1} × … × 2 × 1`
    return {
      primary: { label: `${n}!`, value: n <= 20 ? text : result.toExponential(6).replace('e+', ' × 10^') },
      rows: [
        { label: 'Input (n)', value: String(n) },
        { label: `${n}!`, value: n <= 20 ? text : text.length > 60 ? text.slice(0, 40) + '… (' + text.length + ' digits)' : text },
        { label: 'Number of digits', value: text.length > 0 ? String(text.replace(/[^0-9]/g, '').length) : '—' },
        { label: 'Calculation', value: steps },
      ],
      note: n === 0 ? 'By convention 0! = 1, which keeps formulas such as the binomial coefficient consistent.' : `Factorials grow very fast: ${n}! has ${text.replace(/[^0-9]/g, '').length} digits.`,
    }
  },
  example: { values: { n: '10' }, caption: '10! is the number of ways to arrange 10 distinct items in a row.' },
  content: [
    {
      heading: 'What a factorial counts',
      body: 'n! is the number of different orders in which n distinct things can be arranged. With 5 books there are 5! = 120 possible shelf orders. It also appears in the binomial coefficient, which counts ways to choose k items from n, and in the formulas for permutations and combinations.',
    },
    {
      heading: 'Why 0! is 1',
      body: 'There is exactly one way to arrange nothing: do nothing. Defining 0! = 1 also keeps the binomial coefficient formula working at the edges, since choosing all items or none both give one way.',
    },
    {
      heading: 'Limits of exact calculation',
      body: 'JavaScript numbers are exact integers up to about 9 × 10¹⁵, so factorials above 20! lose precision when stored as a number. This calculator reports large results in scientific notation and still counts the exact digits, but for exact huge values you would need arbitrary-precision arithmetic.',
    },
  ],
  faqs: [
    { q: 'What is 10!?', a: '10! = 10 × 9 × 8 × 7 × 6 × 5 × 4 × 3 × 2 × 1 = 3,628,800.' },
    { q: 'What is 0!?', a: '0! = 1 by definition.' },
    { q: 'Can you take the factorial of a negative number or a fraction?', a: 'Not with this definition. Factorials are defined for whole numbers; the related gamma function extends the idea to other values.' },
  ],
  related: ['gcd-lcm-calculator', 'quadratic-equation-solver', 'percentage-calculator'],
  updated: '2026-01-15',
}

export const mathCalculators: CalculatorDef[] = [percentage, average, quadratic, gcdLcm, stdDev, factorial]
