import { describe, expect, it } from 'vitest'
import { issuesFor, numOf, row, run } from './helpers'

describe('GPA calculator', () => {
  it('computes a credit-weighted GPA on the 10-point scale', () => {
    const r = run('gpa-calculator', { scale: '10', courses: 'A 4\nB+ 3\nA 4\nB 2' })
    expect(row(r, 'Total credits')).toBe('13.00')
    expect(r.primary.value).toBe('7.46 / 10')
  })
  it('accepts numeric grade points', () => {
    expect(row(run('gpa-calculator', { scale: '10', courses: '9 4\n8 4' }), 'Total credits')).toBe('8.00')
    expect(run('gpa-calculator', { scale: '10', courses: '9 4\n8 4' }).primary.value).toBe('8.50 / 10')
  })
  it('works on the 4-point scale', () => {
    const r = run('gpa-calculator', { scale: '4', courses: 'A 3\nB+ 3' })
    expect(r.primary.value).toBe('3.65 / 4')
  })
  it('handles a single course', () => {
    expect(run('gpa-calculator', { scale: '10', courses: 'O 4' }).primary.value).toBe('10.00 / 10')
  })
  it('rejects malformed lines and unknown grades', () => {
    expect(issuesFor('gpa-calculator', { scale: '10', courses: 'A' }).length).toBe(1)
    expect(issuesFor('gpa-calculator', { scale: '10', courses: 'Z 4' }).length).toBe(1)
    expect(issuesFor('gpa-calculator', { scale: '10', courses: 'A 0' }).length).toBe(1)
    expect(issuesFor('gpa-calculator', { scale: '10', courses: '' }).length).toBe(1)
  })
})

describe('marks percentage and grade calculator', () => {
  it('computes the percentage and grade for 425/500', () => {
    const r = run('grade-calculator', { obtained: '425', max: '500', passPct: '33' })
    expect(r.primary.value).toBe('85.00%')
    expect(row(r, 'Grade')).toBe('A (Excellent)')
    expect(row(r, 'Result')).toBe('Pass')
  })
  it('marks a result as fail below the pass mark', () => {
    const r = run('grade-calculator', { obtained: '150', max: '500', passPct: '33' })
    expect(row(r, 'Result')).toBe('Fail')
    expect(row(r, 'Grade')).toBe('F (Fail)')
  })
  it('handles full marks and zero marks', () => {
    expect(run('grade-calculator', { obtained: '500', max: '500', passPct: '33' }).primary.value).toBe('100.00%')
    expect(run('grade-calculator', { obtained: '0', max: '500', passPct: '33' }).primary.value).toBe('0.00%')
  })
  it('rejects marks above the maximum and a zero maximum', () => {
    expect(issuesFor('grade-calculator', { obtained: '600', max: '500', passPct: '33' }).length).toBe(1)
    expect(issuesFor('grade-calculator', { obtained: '10', max: '0', passPct: '33' }).length).toBe(1)
  })
})

describe('attendance calculator', () => {
  it('computes attendance and the classes needed to reach the target', () => {
    const r = run('attendance-calculator', { attended: '32', total: '45', target: '75' })
    expect(r.primary.value).toBe('71.11%')
    expect(row(r, 'Classes to attend consecutively to reach target')).toBe('7')
    expect(row(r, 'Status')).toBe('Below target')
  })
  it('reports zero needed when the target is already met', () => {
    const r = run('attendance-calculator', { attended: '40', total: '45', target: '75' })
    expect(row(r, 'Classes to attend consecutively to reach target')).toContain('already above target')
    expect(numOf(row(r, 'Classes you can still miss'))).toBeGreaterThan(0)
  })
  it('handles 100% attendance', () => {
    expect(run('attendance-calculator', { attended: '10', total: '10', target: '75' }).primary.value).toBe('100.00%')
  })
  it('rejects attended > total', () => {
    expect(issuesFor('attendance-calculator', { attended: '50', total: '45', target: '75' }).length).toBe(1)
  })
})

describe('word count calculator', () => {
  it('counts words, characters and sentences', () => {
    const r = run('word-count-calculator', { text: 'CalcNova runs every calculation in your browser. Your numbers never leave your device.' })
    expect(r.primary.value).toBe('13')
    expect(row(r, 'Sentences')).toBe('2')
    expect(row(r, 'Characters (without spaces)')).toBe(String('CalcNovarunseverycalculationinyourbrowser.Yournumbersneverleaveyourdevice.'.length))
  })
  it('estimates reading and speaking time', () => {
    const words = Array.from({ length: 500 }, () => 'word').join(' ')
    const r = run('word-count-calculator', { text: words })
    expect(row(r, 'Reading time (200 wpm)')).toBe('3 min')
    expect(row(r, 'Speaking time (130 wpm)')).toBe('4 min')
  })
  it('counts paragraphs separated by blank lines', () => {
    const r = run('word-count-calculator', { text: 'One two.\n\nThree four.\n\nFive six.' })
    expect(row(r, 'Paragraphs')).toBe('3')
  })
  it('rejects empty text', () => {
    expect(issuesFor('word-count-calculator', { text: '   ' }).length).toBe(1)
  })
})
