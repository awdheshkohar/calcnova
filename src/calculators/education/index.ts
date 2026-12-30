import type { CalculatorDef, ValidationIssue } from '../../types/calculator'
import { fmt, toNumber } from '../../lib/num'
import { checkNumber, issue, num, str } from '../../lib/validate'

const GRADE_POINTS_10: Record<string, number> = { O: 10, 'A+': 9, A: 8, 'B+': 7, B: 6, C: 5, P: 4, F: 0, E: 0, D: 0 }
const GRADE_POINTS_4: Record<string, number> = { 'A+': 4, A: 4, 'A-': 3.7, 'B+': 3.3, B: 3, 'B-': 2.7, 'C+': 2.3, C: 2, 'C-': 1.7, D: 1, F: 0 }

interface GpaRow { label: string; points: number; credits: number }

function parseGpaRows(raw: string, scale: '10' | '4'): { rows: GpaRow[]; errors: string[] } {
  const rows: GpaRow[] = []
  const errors: string[] = []
  const map = scale === '10' ? GRADE_POINTS_10 : GRADE_POINTS_4
  const lines = raw.split(/\n|;/).map((l) => l.trim()).filter(Boolean)
  for (const line of lines) {
    const parts = line.split(/[\s,]+/).filter(Boolean)
    if (parts.length !== 2) {
      errors.push(`"${line}" — use "grade credits", for example "A 4".`)
      continue
    }
    const [gradeRaw, creditsRaw] = parts
    const credits = Number(creditsRaw)
    if (!Number.isFinite(credits) || credits <= 0) {
      errors.push(`"${line}" — credits must be a positive number.`)
      continue
    }
    const numeric = Number(gradeRaw)
    let points: number
    if (/^\d+(\.\d+)?$/.test(gradeRaw) && numeric >= 0 && numeric <= Number(scale)) {
      points = numeric
    } else {
      const mapped = map[gradeRaw.toUpperCase()]
      if (mapped === undefined) {
        errors.push(`"${line}" — unknown grade "${gradeRaw}".`)
        continue
      }
      points = mapped
    }
    rows.push({ label: gradeRaw.toUpperCase(), points, credits })
  }
  return { rows, errors }
}

const gpa: CalculatorDef = {
  id: 'gpa',
  slug: 'gpa-calculator',
  name: 'GPA Calculator',
  category: 'education',
  shortDescription: 'Weighted GPA from grades and credits on a 10-point or 4-point scale.',
  description: 'Calculate your grade point average from course grades and credit weights on the Indian 10-point scale or the US 4-point scale.',
  keywords: ['gpa calculator', 'cgpa calculator', 'grade point average', '10 point scale gpa', 'sgpa calculator'],
  icon: 'GraduationCap',
  formula: ['GPA = Σ (grade points × credits) ÷ Σ credits'],
  variables: [
    { symbol: 'grade points', meaning: 'Points for the grade earned in the course (for example A = 8 on a 10-point scale)' },
    { symbol: 'credits', meaning: 'Credit weight of the course' },
  ],
  fields: [
    {
      id: 'scale', label: 'Scale', type: 'select', defaultValue: '10',
      options: [{ value: '10', label: '10-point scale (O=10, A+=9, A=8, B+=7, B=6, C=5, P=4)' }, { value: '4', label: '4-point scale (A=4, A-=3.7, B+=3.3, B=3, …)' }],
    },
    {
      id: 'courses', label: 'Courses', type: 'textarea', fullWidth: true,
      placeholder: 'A 4\nB+ 3\nA 4',
      hint: 'One course per line: the grade and the credits, separated by a space. You can also enter the grade point directly, e.g. "8 4".',
      required: true,
    },
  ],
  validate(values) {
    const scale = str(values, 'scale', '10') === '4' ? '4' : '10'
    const raw = (values.courses ?? '').trim()
    if (!raw) return [issue('courses', 'Enter at least one course as "grade credits".')]
    const { rows, errors } = parseGpaRows(raw, scale)
    if (errors.length) return [issue('courses', errors.slice(0, 3).join(' '))]
    if (rows.length === 0) return [issue('courses', 'Enter at least one course as "grade credits".')]
    return []
  },
  calculate(values) {
    const scale = str(values, 'scale', '10') === '4' ? '4' : '10'
    const { rows } = parseGpaRows(values.courses ?? '', scale)
    const totalCredits = rows.reduce((a, r) => a + r.credits, 0)
    const totalPoints = rows.reduce((a, r) => a + r.points * r.credits, 0)
    const gpaValue = totalCredits > 0 ? totalPoints / totalCredits : 0
    return {
      primary: { label: 'GPA', value: fmt(gpaValue, 2) + ' / ' + scale },
      rows: [
        { label: 'Courses counted', value: String(rows.length) },
        { label: 'Total credits', value: fmt(totalCredits, 2) },
        { label: 'Total grade points (weighted)', value: fmt(totalPoints, 2) },
        { label: 'GPA', value: fmt(gpaValue, 2) + ' / ' + scale },
        { label: 'Percentage equivalent (CGPA × 9.5, where used)', value: fmt(gpaValue * 9.5, 1) + '%' },
      ],
      note: 'GPA is a credit-weighted average, so a 4-credit course counts twice as much as a 2-credit one. The × 9.5 percentage conversion is the formula CBSE publishes for its own 10-point scale; other boards and universities use different conversions, so check your institution\'s rule.',
    }
  },
  example: { values: { scale: '10', courses: 'A 4\nB+ 3\nA 4\nB 2' }, caption: 'Four courses on the 10-point scale' },
  content: [
    { heading: 'How GPA is calculated', body: 'Each grade is first converted to grade points using your institution\'s scale. Multiply each course\'s grade points by its credits, add those products up, and divide by the total credits. This weighting means a 4-credit course affects your GPA twice as much as a 2-credit one.' },
    { heading: 'Scales differ between institutions', body: 'Indian universities commonly use a 10-point scale with grades O, A+, A, B+, B, C, P and F, though the exact points can vary. US colleges use a 4-point scale with plus and minus grades. Always check your own institution\'s grade-to-point table — if you know the points, type the number directly (for example "9 4") instead of the letter.' },
  ],
  faqs: [
    { q: 'How do I calculate CGPA from grades?', a: 'Multiply each course\'s grade points by its credits, sum them, and divide by the total credits. That is exactly what this calculator does.' },
    { q: 'How do I convert CGPA to percentage?', a: 'CBSE uses CGPA × 9.5 for its own 10-point scale. Many universities publish their own formula, so confirm before using the value in a form.' },
    { q: 'Are credits required?', a: 'Yes, because GPA is credit-weighted. If every course has equal credits, enter the same number for each.' },
  ],
  related: ['grade-calculator', 'percentage-calculator', 'attendance-calculator'],
  popular: true,
  featured: true,
}

const gradeCalc: CalculatorDef = {
  id: 'grade',
  slug: 'grade-calculator',
  name: 'Marks Percentage and Grade Calculator',
  category: 'education',
  shortDescription: 'Percentage, letter grade and pass/fail from marks obtained.',
  description: 'Calculate the percentage, letter grade and pass or fail status from marks obtained out of the maximum marks.',
  keywords: ['grade calculator', 'marks percentage calculator', 'exam percentage', 'percentage of marks'],
  icon: 'Award',
  formula: ['Percentage = (marks obtained ÷ maximum marks) × 100', 'Grade band from the percentage table'],
  variables: [{ symbol: 'marks', meaning: 'Marks scored in the exam' }],
  fields: [
    { id: 'obtained', label: 'Marks obtained', type: 'number', unit: 'marks', min: 0, step: 0.5, placeholder: 'e.g. 425' },
    { id: 'max', label: 'Maximum marks', type: 'number', unit: 'marks', min: 1, step: 1, placeholder: 'e.g. 500' },
    { id: 'passPct', label: 'Pass percentage', type: 'number', unit: '%', min: 0, max: 100, step: 1, defaultValue: '33', hint: '33% is the common CBSE pass mark.' },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'obtained', label: 'Marks obtained', type: 'number' }, issues, { min: 0, max: 1e7 })
    checkNumber(values, { id: 'max', label: 'Maximum marks', type: 'number' }, issues, { exclusiveMin: 0, max: 1e7 })
    checkNumber(values, { id: 'passPct', label: 'Pass percentage', type: 'number' }, issues, { min: 0, max: 100 })
    if (issues.length === 0 && toNumber(values.obtained) > toNumber(values.max)) {
      issues.push(issue('obtained', 'Marks obtained cannot be more than the maximum marks.'))
    }
    return issues
  },
  calculate(values) {
    const obtained = num(values, 'obtained')
    const max = num(values, 'max')
    const passPct = num(values, 'passPct')
    const pct = (obtained / max) * 100
    const passMarks = (passPct / 100) * max
    const passed = pct >= passPct
    const grade =
      pct >= 90 ? 'A+ (Outstanding)' :
      pct >= 80 ? 'A (Excellent)' :
      pct >= 70 ? 'B+ (Very good)' :
      pct >= 60 ? 'B (Good)' :
      pct >= 50 ? 'C (Average)' :
      pct >= 40 ? 'D (Pass)' : passed ? 'E (Pass)' : 'F (Fail)'
    return {
      primary: { label: 'Percentage', value: fmt(pct, 2) + '%' },
      rows: [
        { label: 'Marks obtained', value: fmt(obtained, 2) + ' / ' + fmt(max, 2) },
        { label: 'Percentage', value: fmt(pct, 2) + '%' },
        { label: 'Grade', value: grade },
        { label: 'Result', value: passed ? 'Pass' : 'Fail' },
        { label: 'Pass marks (' + fmt(passPct, 0) + '%)', value: fmt(passMarks, 2) },
        { label: 'Marks above / below the pass mark', value: (obtained >= passMarks ? '+' : '') + fmt(obtained - passMarks, 2) },
        { label: 'Marks to reach 90%', value: obtained >= max * 0.9 ? 'Already above 90%' : fmt(max * 0.9 - obtained, 2) + ' more marks' },
      ],
      note: 'Percentage = (' + fmt(obtained, 2) + ' ÷ ' + fmt(max, 2) + ') × 100 = ' + fmt(pct, 2) + '%. Letter grades vary by board and university; the bands shown are a common convention.',
    }
  },
  example: { values: { obtained: '425', max: '500', passPct: '33' }, caption: '425 marks out of 500' },
  content: [
    { heading: 'Converting marks to a percentage', body: 'Divide the marks obtained by the maximum marks and multiply by 100. If your exam has several subjects, add all the marks and all the maximum marks first, then apply the same formula to the totals — the average of percentages is not always the same as the percentage of totals.' },
    { heading: 'Grades and grade points', body: 'Most Indian boards and universities map percentage bands to letter grades, and each grade to a grade point. The exact bands differ: CBSE uses a 10-point scale for classes 10 and 12, while universities set their own. Use the GPA calculator if you need grade points.' },
  ],
  faqs: [
    { q: 'What percentage is 425 out of 500?', a: '85%. (425 ÷ 500) × 100 = 85.' },
    { q: 'How do I calculate my exam percentage?', a: 'Divide total marks obtained by total maximum marks and multiply by 100.' },
    { q: 'What is the pass mark?', a: 'It varies by board. CBSE uses 33% per subject; this calculator lets you set any pass percentage.' },
  ],
  related: ['gpa-calculator', 'percentage-calculator', 'average-calculator'],
  popular: true,
}

const attendance: CalculatorDef = {
  id: 'attendance',
  slug: 'attendance-calculator',
  name: 'Attendance Percentage Calculator',
  category: 'education',
  shortDescription: 'Current attendance and how many classes you must attend to reach a target.',
  description: 'Calculate your attendance percentage and find out how many classes you need to attend, or can miss, to reach a target percentage.',
  keywords: ['attendance calculator', 'attendance percentage', 'how many classes to attend', '75 percent attendance calculator'],
  icon: 'UserCheck',
  formula: [
    'Attendance % = (classes attended ÷ total classes) × 100',
    'Classes to attend to reach target T: (T × total − attended) ÷ (1 − T)',
    'Classes you can miss: (attended ÷ T) − total',
  ],
  variables: [
    { symbol: 'T', meaning: 'Target attendance as a fraction, e.g. 0.75 for 75%' },
  ],
  fields: [
    { id: 'attended', label: 'Classes attended', type: 'number', unit: 'classes', min: 0, max: 100000, step: 1, placeholder: 'e.g. 32' },
    { id: 'total', label: 'Total classes held', type: 'number', unit: 'classes', min: 1, max: 100000, step: 1, placeholder: 'e.g. 45' },
    { id: 'target', label: 'Target attendance', type: 'number', unit: '%', min: 1, max: 100, step: 1, defaultValue: '75' },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'attended', label: 'Classes attended', type: 'number' }, issues, { min: 0, max: 100000, integer: true })
    checkNumber(values, { id: 'total', label: 'Total classes held', type: 'number' }, issues, { min: 1, max: 100000, integer: true })
    checkNumber(values, { id: 'target', label: 'Target attendance', type: 'number' }, issues, { min: 1, max: 100 })
    if (issues.length === 0 && toNumber(values.attended) > toNumber(values.total)) {
      issues.push(issue('attended', 'Classes attended cannot be more than the total classes held.'))
    }
    return issues
  },
  calculate(values) {
    const attended = Math.round(num(values, 'attended'))
    const total = Math.round(num(values, 'total'))
    const targetPct = num(values, 'target')
    const T = targetPct / 100
    const current = (attended / total) * 100
    const met = current >= targetPct
    const needed = Math.max(0, Math.ceil((T * total - attended) / (1 - T) - 1e-9))
    const canMiss = Math.max(0, Math.floor(attended / T - total + 1e-9))
    return {
      primary: { label: 'Current attendance', value: fmt(current, 2) + '%' },
      rows: [
        { label: 'Classes attended', value: attended + ' of ' + total },
        { label: 'Classes missed', value: String(total - attended) },
        { label: 'Current attendance', value: fmt(current, 2) + '%' },
        { label: 'Target', value: fmt(targetPct, 0) + '%' },
        { label: 'Status', value: met ? 'On track' : 'Below target' },
        { label: 'Classes to attend consecutively to reach target', value: met ? '0 — already above target' : String(needed) },
        { label: 'Classes you can still miss', value: String(canMiss) },
      ],
      note: met
        ? `You are ${fmt(current - targetPct, 2)} percentage points above the ${fmt(targetPct, 0)}% target. Attending every class from now on would allow you to miss ${canMiss} more class${canMiss === 1 ? '' : 'es'} and still stay at the target.`
        : `You are ${fmt(targetPct - current, 2)} percentage points below target. Attending the next ${needed} class${needed === 1 ? '' : 'es'} without any absence brings you to ${fmt(targetPct, 0)}%.`,
    }
  },
  example: { values: { attended: '32', total: '45', target: '75' }, caption: '32 of 45 classes attended, targeting 75%' },
  content: [
    { heading: 'Why attendance targets exist', body: 'Most Indian schools, colleges and universities require 75% attendance to sit for exams, and some professional courses require 80%. The percentage is classes attended divided by classes held, times 100.' },
    { heading: 'The maths of catching up', body: 'If you are below target, each new class you attend adds both to the numerator and the denominator, so the percentage rises slowly at first. The formula solves (attended + x) ÷ (total + x) = target for x. Conversely, the number you can still miss solves attended ÷ (total + y) = target for y.' },
  ],
  faqs: [
    { q: 'I attended 32 of 45 classes. What is my attendance?', a: '71.11%. You need to attend 7 more classes consecutively to reach 75%.' },
    { q: 'How many classes can I miss with 75% attendance?', a: 'It depends on your current numbers: the calculator shows the maximum you can miss and still stay at your target.' },
    { q: 'Is 75% attendance compulsory?', a: 'At most Indian universities, yes, to be allowed to take the exam. Rules vary by institution, so check your handbook.' },
  ],
  related: ['grade-calculator', 'gpa-calculator', 'percentage-calculator'],
  updated: '2026-01-15',
}

const wordCount: CalculatorDef = {
  id: 'word-count',
  slug: 'word-count-calculator',
  name: 'Word Count Calculator',
  category: 'education',
  shortDescription: 'Words, characters, sentences, reading time and speaking time.',
  description: 'Count words, characters, sentences and paragraphs in any text, with estimated reading and speaking times.',
  keywords: ['word count calculator', 'character counter', 'reading time calculator', 'words to characters'],
  icon: 'FileText',
  formula: ['Words = sequences of letters and digits separated by spaces', 'Reading time = words ÷ 200 words per minute', 'Speaking time = words ÷ 130 words per minute'],
  variables: [{ symbol: 'wpm', meaning: 'Words per minute — 200 for silent reading, 130 for speaking aloud' }],
  fields: [
    { id: 'text', label: 'Your text', type: 'textarea', fullWidth: true, placeholder: 'Paste or type your text here', required: true },
  ],
  validate(values) {
    if ((values.text ?? '').trim().length === 0) return [issue('text', 'Enter some text to count.')]
    return []
  },
  calculate(values) {
    const text = values.text ?? ''
    const trimmed = text.trim()
    const words = trimmed ? trimmed.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length : 0
    const sentences = trimmed ? (trimmed.match(/[.!?]+(?=\s|$)/g) ?? []).length || 1 : 0
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0
    const charsWithSpaces = text.length
    const charsNoSpaces = text.replace(/\s/g, '').length
    return {
      primary: { label: 'Words', value: words.toLocaleString('en-IN') },
      rows: [
        { label: 'Words', value: words.toLocaleString('en-IN') },
        { label: 'Characters (with spaces)', value: charsWithSpaces.toLocaleString('en-IN') },
        { label: 'Characters (without spaces)', value: charsNoSpaces.toLocaleString('en-IN') },
        { label: 'Sentences', value: String(sentences) },
        { label: 'Paragraphs', value: String(paragraphs) },
        { label: 'Reading time (200 wpm)', value: words === 0 ? '0 min' : words < 200 ? '< 1 min' : Math.ceil(words / 200) + ' min' },
        { label: 'Speaking time (130 wpm)', value: words === 0 ? '0 min' : words < 130 ? '< 1 min' : Math.ceil(words / 130) + ' min' },
        { label: 'Average words per sentence', value: sentences > 0 ? fmt(words / sentences, 1) : '0' },
      ],
      note: 'Reading time assumes 200 words per minute for average silent reading; speaking time assumes a measured 130 words per minute for presentations.',
    }
  },
  example: { values: { text: 'CalcNova runs every calculation in your browser. Your numbers never leave your device.' }, caption: 'A two-sentence description' },
  content: [
    { heading: 'Why word counts matter', body: 'Assignments, essays, blog posts, cover letters and exam answers all carry word limits. Counting also feeds estimates: 500 words is roughly one page of A4 double-spaced, and a 5-minute presentation is about 650 spoken words at a normal pace.' },
    { heading: 'How words are counted', body: 'A word is a run of characters separated by whitespace, with at least one letter or digit. Numbers count as words, but standalone punctuation such as a dash does not. Sentences are counted by their ending punctuation, and paragraphs by blank lines.' },
  ],
  faqs: [
    { q: 'How many words are on a page?', a: 'About 250–300 words on a single-spaced A4 page and 500 words double-spaced, depending on the font and margins.' },
    { q: 'How long is a 5-minute speech?', a: 'About 650 words at 130 words per minute.' },
    { q: 'How many characters is a tweet?', a: '280 characters on X, counting spaces. The character count above includes spaces.' },
  ],
  related: ['percentage-calculator', 'url-encoder-decoder', 'grade-calculator'],
  updated: '2026-01-15',
}

export const educationCalculators: CalculatorDef[] = [gpa, gradeCalc, attendance, wordCount]
