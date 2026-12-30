import { describe, expect, it } from 'vitest'
import { issuesFor, numOf, row, run } from './helpers'

describe('length converter', () => {
  it('converts 175 cm to feet', () => {
    const r = run('length-converter', { value: '175', from: 'cm', to: 'ft' })
    expect(numOf(r.primary.value)).toBeCloseTo(5.7415, 3)
  })
  it('converts 1 inch to exactly 2.54 cm', () => {
    expect(numOf(run('length-converter', { value: '1', from: 'in', to: 'cm' }).primary.value)).toBe(2.54)
  })
  it('converts 1 mile to 1.609344 km', () => {
    expect(numOf(run('length-converter', { value: '1', from: 'mi', to: 'km' }).primary.value)).toBe(1.6093)
  })
  it('handles zero', () => {
    expect(numOf(run('length-converter', { value: '0', from: 'm', to: 'ft' }).primary.value)).toBe(0)
  })
  it('shows every unit in the table', () => {
    const r = run('length-converter', { value: '1', from: 'm', to: 'cm' })
    expect(r.rows?.length).toBe(9)
    expect(row(r, 'Millimetre (mm)')).toBe('1,000')
  })
  it('rejects non-numeric input', () => {
    expect(issuesFor('length-converter', { value: 'abc', from: 'm', to: 'ft' }).length).toBe(1)
  })
})

describe('weight converter', () => {
  it('converts 70 kg to pounds', () => {
    expect(numOf(run('weight-converter', { value: '70', from: 'kg', to: 'lb' }).primary.value)).toBeCloseTo(154.3236, 3)
  })
  it('converts 1 kg to 2.2046 lb', () => {
    expect(numOf(run('weight-converter', { value: '1', from: 'kg', to: 'lb' }).primary.value)).toBe(2.2046)
  })
  it('converts 1 ounce to 28.3495 g', () => {
    expect(numOf(run('weight-converter', { value: '1', from: 'oz', to: 'g' }).primary.value)).toBe(28.3495)
  })
})

describe('temperature converter', () => {
  it('converts 37 °C to 98.6 °F', () => {
    expect(run('temperature-converter', { value: '37', from: 'c', to: 'f' }).primary.value).toBe('98.60 °F')
  })
  it('converts 0 °C to 32 °F and 273.15 K', () => {
    const r = run('temperature-converter', { value: '0', from: 'c', to: 'f' })
    expect(r.primary.value).toBe('32.00 °F')
    expect(row(r, 'Kelvin (K)')).toBe('273.15')
  })
  it('converts −40 °C to −40 °F', () => {
    expect(numOf(run('temperature-converter', { value: '-40', from: 'c', to: 'f' }).primary.value)).toBe(-40)
  })
  it('converts 212 °F to 100 °C', () => {
    expect(numOf(run('temperature-converter', { value: '212', from: 'f', to: 'c' }).primary.value)).toBe(100)
  })
  it('rejects temperatures below absolute zero', () => {
    expect(issuesFor('temperature-converter', { value: '-300', from: 'c', to: 'f' }).length).toBe(1)
    expect(issuesFor('temperature-converter', { value: '-1', from: 'k', to: 'c' }).length).toBe(1)
    expect(issuesFor('temperature-converter', { value: '-500', from: 'f', to: 'c' }).length).toBe(1)
  })
  it('accepts 0 K', () => {
    expect(numOf(run('temperature-converter', { value: '0', from: 'k', to: 'c' }).primary.value)).toBe(-273.15)
  })
})

describe('area converter', () => {
  it('converts 1,000 sq ft to 92.903 m²', () => {
    expect(numOf(run('area-converter', { value: '1000', from: 'sqft', to: 'sqm' }).primary.value)).toBeCloseTo(92.903, 2)
  })
  it('converts 1 acre to 4,046.86 m²', () => {
    expect(numOf(run('area-converter', { value: '1', from: 'acre', to: 'sqm' }).primary.value)).toBeCloseTo(4046.86, 1)
  })
  it('knows 100 cents make an acre', () => {
    expect(numOf(run('area-converter', { value: '100', from: 'cent', to: 'acre' }).primary.value)).toBe(1)
  })
  it('knows 1 hectare is 10,000 m²', () => {
    expect(numOf(run('area-converter', { value: '1', from: 'hectare', to: 'sqm' }).primary.value)).toBe(10000)
  })
})

describe('speed converter', () => {
  it('converts 100 km/h to 62.137 mph', () => {
    expect(numOf(run('speed-converter', { value: '100', from: 'kmh', to: 'mph' }).primary.value)).toBeCloseTo(62.1371, 3)
  })
  it('converts 1 m/s to 3.6 km/h', () => {
    expect(numOf(run('speed-converter', { value: '1', from: 'ms', to: 'kmh' }).primary.value)).toBe(3.6)
  })
  it('converts 1 knot to 1.852 km/h', () => {
    expect(numOf(run('speed-converter', { value: '1', from: 'knot', to: 'kmh' }).primary.value)).toBe(1.852)
  })
})

describe('volume converter', () => {
  it('converts 1 US gallon to 3.78541 litres', () => {
    expect(numOf(run('volume-converter', { value: '1', from: 'galus', to: 'l' }).primary.value)).toBeCloseTo(3.78541, 4)
  })
  it('converts 1 UK gallon to 4.54609 litres', () => {
    expect(numOf(run('volume-converter', { value: '1', from: 'galuk', to: 'l' }).primary.value)).toBeCloseTo(4.54609, 4)
  })
  it('converts 1 m³ to 1,000 litres', () => {
    expect(numOf(run('volume-converter', { value: '1', from: 'm3', to: 'l' }).primary.value)).toBe(1000)
  })
  it('converts 2 litres to US cups', () => {
    expect(numOf(run('volume-converter', { value: '2', from: 'l', to: 'cupus' }).primary.value)).toBeCloseTo(8.4535, 3)
  })
})

describe('data storage converter', () => {
  it('converts 1 decimal GB to 0.9313 GiB', () => {
    expect(numOf(run('data-storage-converter', { value: '1', from: 'gb', to: 'gib' }).primary.value)).toBeCloseTo(0.9313, 3)
  })
  it('converts 1 GiB to 1,024 MiB', () => {
    expect(numOf(run('data-storage-converter', { value: '1', from: 'gib', to: 'mib' }).primary.value)).toBe(1024)
  })
  it('converts 1 byte to 8 bits', () => {
    expect(numOf(run('data-storage-converter', { value: '1', from: 'byte', to: 'bit' }).primary.value)).toBe(8)
  })
})

describe('time converter', () => {
  it('converts 90 minutes to 1.5 hours', () => {
    expect(numOf(run('time-converter', { value: '90', from: 'min', to: 'h' }).primary.value)).toBe(1.5)
  })
  it('converts 1 day to 86,400 seconds', () => {
    expect(numOf(run('time-converter', { value: '1', from: 'd', to: 's' }).primary.value)).toBe(86400)
  })
  it('converts 1 week to 168 hours', () => {
    expect(numOf(run('time-converter', { value: '1', from: 'wk', to: 'h' }).primary.value)).toBe(168)
  })
})
