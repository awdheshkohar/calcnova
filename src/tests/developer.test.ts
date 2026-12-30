import { describe, expect, it } from 'vitest'
import { issuesFor, row, run } from './helpers'

describe('Base64 encoder and decoder', () => {
  it('encodes "CalcNova" to Q2FsY05vdmE=', () => {
    const r = run('base64-encoder-decoder', { mode: 'encode', input: 'CalcNova' })
    expect(row(r, 'Base64 output')).toBe('Q2FsY05vdmE=')
  })
  it('round-trips ASCII text', () => {
    const encoded = run('base64-encoder-decoder', { mode: 'encode', input: 'Hello, world!' })
    const decoded = run('base64-encoder-decoder', { mode: 'decode', input: row(encoded, 'Base64 output') })
    expect(decoded.primary.value).toBe('Hello, world!')
  })
  it('round-trips Hindi text (UTF-8)', () => {
    const encoded = run('base64-encoder-decoder', { mode: 'encode', input: 'नमस्ते' })
    expect(row(encoded, 'Base64 output')).toBe('4KSo4KSu4KS44KWN4KSk4KWH')
    expect(run('base64-encoder-decoder', { mode: 'decode', input: '4KSo4KSu4KS44KWN4KSk4KWH' }).primary.value).toBe('नमस्ते')
  })
  it('ignores whitespace when decoding', () => {
    expect(run('base64-encoder-decoder', { mode: 'decode', input: 'Q2Fs\nY05v dmE=' }).primary.value).toBe('CalcNova')
  })
  it('rejects invalid Base64', () => {
    expect(issuesFor('base64-encoder-decoder', { mode: 'decode', input: 'not base64!!' }).length).toBe(1)
  })
  it('requires input', () => {
    expect(issuesFor('base64-encoder-decoder', { mode: 'encode', input: '' }).length).toBe(1)
  })
})

describe('URL encoder and decoder', () => {
  it('encodes spaces and ampersands', () => {
    expect(run('url-encoder-decoder', { mode: 'encode', input: 'mango juice & ice' }).primary.value).toBe('mango%20juice%20%26%20ice')
  })
  it('decodes percent escapes', () => {
    expect(run('url-encoder-decoder', { mode: 'decode', input: 'mango%20juice%20%26%20ice' }).primary.value).toBe('mango juice & ice')
  })
  it('round-trips Devanagari text', () => {
    const enc = run('url-encoder-decoder', { mode: 'encode', input: 'नमस्ते' })
    expect(run('url-encoder-decoder', { mode: 'decode', input: enc.primary.value }).primary.value).toBe('नमस्ते')
  })
  it('rejects a malformed escape sequence when decoding', () => {
    expect(issuesFor('url-encoder-decoder', { mode: 'decode', input: '100%' }).length).toBe(1)
  })
})

describe('number base converter', () => {
  it('converts decimal 255 to binary, octal and hex', () => {
    const r = run('number-base-converter', { value: '255', base: '10' })
    expect(row(r, 'Binary (base 2)')).toBe('1111 1111')
    expect(row(r, 'Octal (base 8)')).toBe('377')
    expect(row(r, 'Hexadecimal (base 16)')).toBe('FF')
    expect(row(r, 'Bit length')).toBe('8')
  })
  it('converts hex FF to decimal 255', () => {
    expect(row(run('number-base-converter', { value: 'FF', base: '16' }), 'Decimal (base 10)')).toBe('255')
  })
  it('converts binary 1010 to decimal 10', () => {
    expect(row(run('number-base-converter', { value: '1010', base: '2' }), 'Decimal (base 10)')).toBe('10')
  })
  it('rejects digits that are invalid for the base', () => {
    expect(issuesFor('number-base-converter', { value: '102', base: '2' }).length).toBe(1)
    expect(issuesFor('number-base-converter', { value: '89', base: '8' }).length).toBe(1)
  })
  it('handles zero', () => {
    expect(row(run('number-base-converter', { value: '0', base: '10' }), 'Hexadecimal (base 16)')).toBe('0')
  })
})

describe('colour converter', () => {
  it('converts #3862f5 to RGB, HSL and CMYK', () => {
    const r = run('color-converter', { color: '#3862f5' })
    expect(r.primary.value).toBe('#3862F5')
    expect(row(r, 'RGB')).toBe('rgb(56, 98, 245)')
    expect(row(r, 'HSL')).toBe('hsl(227, 90%, 59%)')
    expect(row(r, 'CMYK')).toBe('77%, 60%, 0%, 4%')
  })
  it('expands a 3-digit hex code', () => {
    expect(row(run('color-converter', { color: '#f60' }), 'RGB')).toBe('rgb(255, 102, 0)')
  })
  it('accepts rgb() input', () => {
    expect(run('color-converter', { color: 'rgb(255, 0, 0)' }).primary.value).toBe('#FF0000')
  })
  it('reports contrast ratios', () => {
    const white = run('color-converter', { color: '#ffffff' })
    expect(row(white, 'Contrast with white')).toBe('1.00:1')
    expect(row(white, 'Contrast with black')).toBe('21.00:1')
  })
  it('rejects invalid colours', () => {
    expect(issuesFor('color-converter', { color: 'notacolor' }).length).toBe(1)
    expect(issuesFor('color-converter', { color: 'rgb(300,0,0)' }).length).toBe(1)
  })
})

describe('password generator', () => {
  it('generates a password of the requested length', () => {
    const r = run('password-generator', { length: '16', upper: 'yes', lower: 'yes', digits: 'yes', symbols: 'yes' })
    expect(r.primary.value.length).toBe(16)
  })
  it('includes at least one character from every selected set', () => {
    const r = run('password-generator', { length: '8', upper: 'yes', lower: 'yes', digits: 'yes', symbols: 'no' })
    expect(r.primary.value).toMatch(/[A-Z]/)
    expect(r.primary.value).toMatch(/[a-z]/)
    expect(r.primary.value).toMatch(/[0-9]/)
    expect(r.primary.value).not.toMatch(/[^A-Za-z0-9]/)
  })
  it('produces a different password each time', () => {
    const a = run('password-generator', { length: '20', upper: 'yes', lower: 'yes', digits: 'yes', symbols: 'yes' }).primary.value
    const b = run('password-generator', { length: '20', upper: 'yes', lower: 'yes', digits: 'yes', symbols: 'yes' }).primary.value
    expect(a).not.toBe(b)
  })
  it('reports entropy consistent with length × log2(pool)', () => {
    const r = run('password-generator', { length: '16', upper: 'yes', lower: 'yes', digits: 'yes', symbols: 'yes' })
    const entropy = Number(row(r, 'Entropy').replace(' bits', '').replace(/,/g, ''))
    const pool = Number(row(r, 'Character set size'))
    expect(entropy).toBeCloseTo(16 * Math.log2(pool), 1)
  })
  it('rejects a length below 8 and an empty character selection', () => {
    expect(issuesFor('password-generator', { length: '4', upper: 'yes', lower: 'yes', digits: 'yes', symbols: 'yes' }).length).toBe(1)
    expect(issuesFor('password-generator', { length: '12', upper: 'no', lower: 'no', digits: 'no', symbols: 'no' }).length).toBe(1)
  })
})

describe('UUID generator', () => {
  it('generates a valid UUID v4', () => {
    const r = run('uuid-generator', { count: '1', upper: 'no' })
    expect(r.primary.value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  })
  it('generates the requested number of unique UUIDs', () => {
    const r = run('uuid-generator', { count: '5', upper: 'no' })
    expect(r.rows?.length).toBe(5)
    expect(new Set(r.rows?.map((x) => x.value)).size).toBe(5)
  })
  it('supports uppercase output', () => {
    expect(run('uuid-generator', { count: '1', upper: 'yes' }).primary.value).toMatch(/^[0-9A-F-]+$/)
  })
  it('rejects a count above 20', () => {
    expect(issuesFor('uuid-generator', { count: '50', upper: 'no' }).length).toBe(1)
  })
})

describe('Unix timestamp converter', () => {
  it('converts 1798761600 to 1 January 2027 UTC', () => {
    const r = run('unix-timestamp-converter', { mode: 'toDate', timestamp: '1798761600' })
    expect(r.primary.value).toBe('2027-01-01 00:00:00')
    expect(row(r, 'IST date and time (UTC + 5:30)')).toBe('2027-01-01 05:30:00')
  })
  it('handles millisecond timestamps', () => {
    const r = run('unix-timestamp-converter', { mode: 'toDate', timestamp: '1798761600000' })
    expect(r.primary.value).toBe('2027-01-01 00:00:00')
  })
  it('converts a date back to a timestamp', () => {
    const r = run('unix-timestamp-converter', { mode: 'toTimestamp', date: '2027-01-01', time: '00:00' })
    expect(r.primary.value).toBe('1798761600')
  })
  it('handles the epoch itself', () => {
    expect(run('unix-timestamp-converter', { mode: 'toDate', timestamp: '0' }).primary.value).toBe('1970-01-01 00:00:00')
  })
  it('rejects an invalid time string', () => {
    expect(issuesFor('unix-timestamp-converter', { mode: 'toTimestamp', date: '2027-01-01', time: '25:99' }).length).toBe(1)
  })
})
