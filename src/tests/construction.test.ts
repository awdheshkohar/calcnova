import { describe, expect, it } from 'vitest'
import { issuesFor, numOf, row, run } from './helpers'

describe('paint calculator', () => {
  it('estimates litres for a 4 m × 3.5 m room', () => {
    const r = run('paint-calculator', { length: '4', width: '3.5', height: '2.8', openings: '4.5', coats: '2', coverage: '10', ceiling: 'no' })
    expect(row(r, 'Wall area')).toBe('42.00 m²')
    expect(row(r, 'Paintable area')).toBe('37.50 m²')
    expect(r.primary.value).toBe('7.5 litres')
  })
  it('adds the ceiling area when requested', () => {
    const r = run('paint-calculator', { length: '4', width: '3.5', height: '2.8', openings: '0', coats: '1', coverage: '10', ceiling: 'yes' })
    expect(row(r, 'Paintable area')).toBe('56.00 m²')
    expect(r.primary.value).toBe('5.6 litres')
  })
  it('never returns a negative area', () => {
    const r = run('paint-calculator', { length: '2', width: '2', height: '2', openings: '500', coats: '2', coverage: '10', ceiling: 'no' })
    expect(numOf(r.primary.value)).toBe(0)
  })
  it('rejects a zero coverage', () => {
    expect(issuesFor('paint-calculator', { length: '4', width: '3.5', height: '2.8', openings: '0', coats: '2', coverage: '0', ceiling: 'no' }).length).toBe(1)
  })
})

describe('tile calculator', () => {
  it('counts tiles and boxes with 10% wastage', () => {
    const r = run('tile-calculator', { roomLength: '4', roomWidth: '3', tileLength: '60', tileWidth: '60', wastage: '10', perBox: '4' })
    expect(row(r, 'Tiles needed without wastage')).toBe('33.33')
    expect(r.primary.value).toBe('37 tiles')
    expect(row(r, 'Boxes to buy')).toBe('10 boxes of 4')
  })
  it('needs no wastage at 0%', () => {
    expect(run('tile-calculator', { roomLength: '2', roomWidth: '2', tileLength: '50', tileWidth: '50', wastage: '0', perBox: '10' }).primary.value).toBe('16 tiles')
  })
  it('rejects a zero tile dimension', () => {
    expect(issuesFor('tile-calculator', { roomLength: '4', roomWidth: '3', tileLength: '0', tileWidth: '60', wastage: '10', perBox: '4' }).length).toBe(1)
  })
})

describe('concrete calculator', () => {
  it('computes wet volume and M20 materials', () => {
    const r = run('concrete-calculator', { length: '5', width: '4', thickness: '0.15', grade: 'm20' })
    expect(r.primary.value).toBe('3.00 m³')
    expect(row(r, 'Dry volume (× 1.54)')).toBe('4.62 m³')
    expect(row(r, 'Cement')).toBe('25 bags (50 kg)')
  })
  it('uses less cement for a leaner grade', () => {
    const m20 = numOf(run('concrete-calculator', { length: '5', width: '4', thickness: '0.15', grade: 'm20' }).rows?.find((x) => x.label === 'Cement weight')?.value ?? '')
    const m10 = numOf(run('concrete-calculator', { length: '5', width: '4', thickness: '0.15', grade: 'm10' }).rows?.find((x) => x.label === 'Cement weight')?.value ?? '')
    expect(m10).toBeLessThan(m20)
  })
  it('rejects a zero thickness', () => {
    expect(issuesFor('concrete-calculator', { length: '5', width: '4', thickness: '0', grade: 'm20' }).length).toBe(1)
  })
})

describe('brick calculator', () => {
  it('counts bricks for a 5 m × 3 m full-brick wall', () => {
    const r = run('bricks-calculator', { length: '5', height: '3', thickness: '0.23', mortarRatio: '6' })
    expect(row(r, 'Wall volume')).toBe('3.45 m³')
    expect(r.primary.value).toBe('1,725 bricks')
  })
  it('uses half as many bricks for a half-brick wall', () => {
    const r = run('bricks-calculator', { length: '5', height: '3', thickness: '0.115', mortarRatio: '6' })
    expect(numOf(r.primary.value)).toBe(863)
  })
  it('rejects a zero height', () => {
    expect(issuesFor('bricks-calculator', { length: '5', height: '0', thickness: '0.23', mortarRatio: '6' }).length).toBe(1)
  })
})

describe('area calculator', () => {
  it('computes the area and perimeter of a rectangle', () => {
    const r = run('area-calculator', { shape: 'rectangle', length: '5', width: '4' })
    expect(r.primary.value).toBe('20.000 m²')
    expect(row(r, 'Perimeter')).toBe('18.000 m')
    expect(row(r, 'Area in square feet')).toBe('215.28 sq ft')
  })
  it('computes the area of a circle', () => {
    const r = run('area-calculator', { shape: 'circle', radius: '2' })
    expect(numOf(r.primary.value)).toBeCloseTo(12.566, 2)
  })
  it('computes the area of a triangle', () => {
    expect(numOf(run('area-calculator', { shape: 'triangle', base: '6', height: '4' }).primary.value)).toBe(12)
  })
  it('computes the area of a trapezium', () => {
    expect(numOf(run('area-calculator', { shape: 'trapezium', sideA: '5', sideB: '8', height: '4' }).primary.value)).toBe(26)
  })
  it('only validates the fields of the selected shape', () => {
    expect(issuesFor('area-calculator', { shape: 'circle', radius: '2', length: '', width: '' }).length).toBe(0)
    expect(issuesFor('area-calculator', { shape: 'circle', radius: '0' }).length).toBe(1)
  })
})
