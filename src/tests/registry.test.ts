import { describe, expect, it } from 'vitest'
import { calculators, calculatorBySlug, calculatorById, countByCategory, getByCategory, relatedCalculators, searchCalculators } from '../calculators/registry'
import { categories, categoryById } from '../data/categories'
import { iconNames } from '../components/common/Icon'

describe('calculator registry integrity', () => {
  it('has no duplicate ids or slugs', () => {
    expect(new Set(calculators.map((c) => c.id)).size).toBe(calculators.length)
    expect(new Set(calculators.map((c) => c.slug)).size).toBe(calculators.length)
    expect(calculatorBySlug.size).toBe(calculators.length)
    expect(calculatorById.size).toBe(calculators.length)
  })

  it('has at least 40 calculators across all 8 categories', () => {
    expect(calculators.length).toBeGreaterThanOrEqual(40)
    const counts = countByCategory()
    for (const cat of categories) expect(counts[cat.id] ?? 0).toBeGreaterThan(0)
  })

  it('every calculator uses a valid category and a known icon', () => {
    for (const c of calculators) {
      expect(categoryById.has(c.category), `${c.slug} category`).toBe(true)
      expect(iconNames, `${c.slug} icon ${c.icon}`).toContain(c.icon)
    }
  })

  it('every calculator has complete, original metadata', () => {
    for (const c of calculators) {
      expect(c.name.length, c.slug).toBeGreaterThan(3)
      expect(c.shortDescription.length, c.slug).toBeGreaterThan(10)
      expect(c.description.length, c.slug).toBeGreaterThan(30)
      expect(c.description.length, `${c.slug} meta description too long`).toBeLessThanOrEqual(200)
      expect(c.keywords.length, c.slug).toBeGreaterThanOrEqual(2)
      expect(c.formula.length, c.slug).toBeGreaterThanOrEqual(1)
      expect(c.variables.length, c.slug).toBeGreaterThanOrEqual(1)
      expect(c.fields.length, c.slug).toBeGreaterThanOrEqual(1)
      expect(c.content.length, c.slug).toBeGreaterThanOrEqual(1)
      expect(c.faqs.length, c.slug).toBeGreaterThanOrEqual(2)
      expect(c.example.caption.length, c.slug).toBeGreaterThan(5)
    }
  })

  it('every calculator has a worked example that validates and produces a real result', () => {
    for (const c of calculators) {
      const issues = c.validate ? c.validate(c.example.values) : []
      expect(issues, `${c.slug} example should validate`).toEqual([])
      const r = c.calculate(c.example.values)
      expect(r.primary.value, `${c.slug} primary value`).toBeTruthy()
      expect(r.primary.value, `${c.slug} primary value must not be a dash`).not.toBe('—')
      expect(r.primary.label, `${c.slug} primary label`).toBeTruthy()
    }
  })

  it('every related slug points to a real calculator and every calculator has related links', () => {
    for (const c of calculators) {
      for (const slug of c.related ?? []) {
        expect(calculatorBySlug.has(slug), `${c.slug} → ${slug}`).toBe(true)
      }
      expect(relatedCalculators(c, 4).length, `${c.slug} related`).toBeGreaterThanOrEqual(3)
    }
  })

  it('every calculator field has a unique id and select fields have options', () => {
    for (const c of calculators) {
      const ids = c.fields.map((f) => f.id)
      expect(new Set(ids).size, c.slug).toBe(ids.length)
      for (const f of c.fields) {
        if (f.type === 'select') expect(f.options?.length, `${c.slug}.${f.id}`).toBeGreaterThanOrEqual(2)
        if (f.showIf) expect(ids, `${c.slug}.${f.id} showIf target`).toContain(f.showIf.field)
      }
    }
  })

  it('every calculator rejects an empty form (never returns a result for missing input)', () => {
    for (const c of calculators) {
      const empty: Record<string, string> = {}
      for (const f of c.fields) empty[f.id] = f.type === 'select' ? (f.options?.[0]?.value ?? '') : f.type === 'checkbox' ? 'no' : ''
      const issues = c.validate ? c.validate(empty) : []
      expect(issues.length, `${c.slug} should reject empty input`).toBeGreaterThan(0)
    }
  })

  it('categories list every calculator exactly once', () => {
    const total = categories.reduce((sum, cat) => sum + getByCategory(cat.id).length, 0)
    expect(total).toBe(calculators.length)
  })
})

describe('search', () => {
  it('finds the EMI calculator first for "emi"', () => {
    expect(searchCalculators('emi')[0].slug).toBe('emi-calculator')
  })
  it('finds BMI for "bmi"', () => {
    expect(searchCalculators('bmi')[0].slug).toBe('bmi-calculator')
  })
  it('finds GST and age and percentage tools', () => {
    expect(searchCalculators('gst')[0].slug).toBe('gst-calculator')
    expect(searchCalculators('age')[0].slug).toBe('age-calculator')
    expect(searchCalculators('percentage')[0].slug).toBe('percentage-calculator')
  })
  it('matches keywords, not just names', () => {
    const hits = searchCalculators('celsius')
    expect(hits.some((c) => c.slug === 'temperature-converter')).toBe(true)
  })
  it('is case-insensitive and handles multiple words', () => {
    expect(searchCalculators('SIMPLE interest')[0].slug).toBe('simple-interest-calculator')
  })
  it('returns nothing for gibberish', () => {
    expect(searchCalculators('zzzzqqq')).toEqual([])
  })
  it('returns the full list for an empty query', () => {
    expect(searchCalculators('').length).toBe(calculators.length)
  })
})
