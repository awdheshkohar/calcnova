import { describe, expect, it } from 'vitest'
import { issuesFor, numOf, row, run } from './helpers'

describe('BMI calculator', () => {
  it('computes BMI for 70 kg at 170 cm', () => {
    const r = run('bmi-calculator', { weight: '70', height: '170' })
    expect(numOf(r.primary.value)).toBe(24.2)
    expect(r.primary.note).toBe('Normal weight')
  })
  it('classifies underweight, overweight and obese', () => {
    expect(run('bmi-calculator', { weight: '52', height: '170' }).primary.note).toBe('Underweight')
    expect(run('bmi-calculator', { weight: '45', height: '170' }).primary.note).toBe('Severe thinness')
    expect(run('bmi-calculator', { weight: '80', height: '170' }).primary.note).toBe('Overweight')
    expect(run('bmi-calculator', { weight: '95', height: '170' }).primary.note).toBe('Obesity class I')
  })
  it('gives the healthy weight range for the height', () => {
    const r = run('bmi-calculator', { weight: '70', height: '170' })
    expect(row(r, 'Healthy weight range (WHO)')).toBe('53.5 – 72.0 kg')
  })
  it('rejects impossible heights and weights', () => {
    expect(issuesFor('bmi-calculator', { weight: '70', height: '20' }).length).toBe(1)
    expect(issuesFor('bmi-calculator', { weight: '-5', height: '170' }).length).toBe(1)
  })
})

describe('calorie calculator (Mifflin-St Jeor)', () => {
  it('computes BMR and TDEE for a moderately active man', () => {
    const r = run('calorie-calculator', { sex: 'male', age: '30', weight: '70', height: '170', activity: 'moderate' })
    expect(row(r, 'BMR (at complete rest)')).toBe('1,618 kcal/day')
    expect(r.primary.value).toBe('2,507 kcal/day')
  })
  it('uses the female constant (−161)', () => {
    const r = run('calorie-calculator', { sex: 'female', age: '30', weight: '60', height: '160', activity: 'sedentary' })
    // 10×60 + 6.25×160 − 5×30 − 161 = 600 + 1000 − 150 − 161 = 1289
    expect(row(r, 'BMR (at complete rest)')).toBe('1,289 kcal/day')
    expect(numOf(r.primary.value)).toBe(Math.round(1289 * 1.2))
  })
  it('scales with the activity level', () => {
    const sedentary = numOf(run('calorie-calculator', { sex: 'male', age: '30', weight: '70', height: '170', activity: 'sedentary' }).primary.value)
    const very = numOf(run('calorie-calculator', { sex: 'male', age: '30', weight: '70', height: '170', activity: 'very' }).primary.value)
    expect(very).toBeGreaterThan(sedentary)
  })
  it('rejects ages outside the supported range', () => {
    expect(issuesFor('calorie-calculator', { sex: 'male', age: '5', weight: '70', height: '170', activity: 'moderate' }).length).toBe(1)
  })
})

describe("Ohm's law calculator", () => {
  it('solves for current and power from voltage and resistance', () => {
    const r = run('ohms-law-calculator', { voltage: '230', current: '', resistance: '46' })
    expect(row(r, 'Current (I)')).toBe('5.000000 A')
    expect(r.primary.value).toBe('1,150.0000 W')
  })
  it('solves for voltage from current and resistance', () => {
    const r = run('ohms-law-calculator', { voltage: '', current: '2', resistance: '6' })
    expect(row(r, 'Voltage (V)')).toBe('12.0000 V')
    expect(row(r, 'Power (P)')).toBe('24.0000 W')
  })
  it('solves for resistance from voltage and current', () => {
    const r = run('ohms-law-calculator', { voltage: '12', current: '2', resistance: '' })
    expect(row(r, 'Resistance (R)')).toBe('6.0000 Ω')
  })
  it('requires exactly two values', () => {
    expect(issuesFor('ohms-law-calculator', { voltage: '12', current: '2', resistance: '6' }).length).toBe(1)
    expect(issuesFor('ohms-law-calculator', { voltage: '12', current: '', resistance: '' }).length).toBe(1)
  })
  it('rejects negative values', () => {
    expect(issuesFor('ohms-law-calculator', { voltage: '-12', current: '2', resistance: '' }).length).toBe(1)
  })
})

describe('density calculator', () => {
  it('computes density in g/cm³ and kg/m³', () => {
    const r = run('density-calculator', { mass: '500', volume: '250' })
    expect(numOf(r.primary.value)).toBe(2)
    expect(row(r, 'Density (kg/m³)')).toBe('2,000.00')
  })
  it('says whether the material floats on water', () => {
    expect(row(run('density-calculator', { mass: '50', volume: '100' }), 'Would it float on water?')).toContain('Yes')
    expect(row(run('density-calculator', { mass: '500', volume: '100' }), 'Would it float on water?')).toContain('No')
  })
  it('blocks a zero volume', () => {
    expect(issuesFor('density-calculator', { mass: '10', volume: '0' }).length).toBe(1)
  })
})

describe('speed, distance and time calculator', () => {
  it('solves for speed', () => {
    const r = run('speed-distance-time-calculator', { distance: '120', speed: '', time: '1.5' })
    expect(r.primary.value).toBe('80.00 km/h')
  })
  it('solves for distance', () => {
    const r = run('speed-distance-time-calculator', { distance: '', speed: '60', time: '2' })
    expect(r.primary.value).toBe('120.00 km')
  })
  it('solves for time and shows hours and minutes', () => {
    const r = run('speed-distance-time-calculator', { distance: '120', speed: '80', time: '' })
    expect(r.primary.value).toBe('1 h 30 min')
  })
  it('requires exactly two values', () => {
    expect(issuesFor('speed-distance-time-calculator', { distance: '10', speed: '5', time: '2' }).length).toBe(1)
  })
})

describe('molarity calculator', () => {
  it('computes moles and molarity', () => {
    const r = run('molarity-calculator', { mass: '5.844', molarMass: '58.44', volume: '1' })
    expect(row(r, 'Moles of solute')).toBe('0.100000 mol')
    expect(r.primary.value).toBe('0.1000 mol/L')
  })
  it('scales with volume', () => {
    const r = run('molarity-calculator', { mass: '5.844', molarMass: '58.44', volume: '0.5' })
    expect(numOf(r.primary.value)).toBe(0.2)
  })
  it('blocks a zero molar mass and a zero volume', () => {
    expect(issuesFor('molarity-calculator', { mass: '5', molarMass: '0', volume: '1' }).length).toBe(1)
    expect(issuesFor('molarity-calculator', { mass: '5', molarMass: '58', volume: '0' }).length).toBe(1)
  })
})
