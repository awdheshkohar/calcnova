import type { CalculatorDef, ValidationIssue } from '../../types/calculator'
import { fmt, round } from '../../lib/num'
import { checkNumber, issue, num, str } from '../../lib/validate'

/* ---------- Base64 ---------- */
function utf8ToBase64(input: string): string {
  const bytes = new TextEncoder().encode(input)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary)
}

function base64ToUtf8(input: string): string {
  const clean = input.replace(/\s+/g, '')
  const binary = atob(clean)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes)
}

const base64: CalculatorDef = {
  id: 'base64',
  slug: 'base64-encoder-decoder',
  name: 'Base64 Encoder and Decoder',
  category: 'developer',
  shortDescription: 'Encode text to Base64 or decode it back, UTF-8 safe.',
  description: 'Encode any text to Base64 or decode Base64 back to text. Full UTF-8 support, including Hindi and emoji, all in your browser.',
  keywords: ['base64 encoder', 'base64 decoder', 'base64 encode online', 'decode base64 string'],
  icon: 'FileCode2',
  formula: ['Base64 groups every 3 bytes (24 bits) into 4 characters from a 64-character alphabet', 'Padding "=" characters complete the last group'],
  variables: [{ symbol: 'n', meaning: 'Length of the input in bytes; the Base64 length is 4 × ceil(n ÷ 3)' }],
  fields: [
    { id: 'mode', label: 'Operation', type: 'select', defaultValue: 'encode', options: [{ value: 'encode', label: 'Encode: text → Base64' }, { value: 'decode', label: 'Decode: Base64 → text' }] },
    { id: 'input', label: 'Input', type: 'textarea', fullWidth: true, placeholder: 'Type or paste your text here', required: true },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    const mode = str(values, 'mode', 'encode')
    const input = values.input ?? ''
    if (mode === 'encode' && input.length === 0) issues.push(issue('input', 'Enter some text to encode.'))
    if (mode === 'decode') {
      const clean = input.replace(/\s+/g, '')
      if (clean.length === 0) issues.push(issue('input', 'Paste a Base64 string to decode.'))
      else if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean) || clean.length % 4 === 1) {
        issues.push(issue('input', 'This does not look like valid Base64. Check for characters outside A–Z, a–z, 0–9, +, / and =.'))
      }
    }
    return issues
  },
  calculate(values) {
    const mode = str(values, 'mode', 'encode')
    const input = values.input ?? ''
    if (mode === 'encode') {
      const out = utf8ToBase64(input)
      return {
        primary: { label: 'Base64 output', value: out.length > 200 ? out.slice(0, 200) + '…' : out },
        rows: [
          { label: 'Input characters', value: String(input.length) },
          { label: 'Input bytes (UTF-8)', value: String(new TextEncoder().encode(input).length) },
          { label: 'Base64 length', value: String(out.length) },
          { label: 'Base64 output', value: out },
        ],
        note: 'Base64 is an encoding, not encryption. Anyone can decode it, so never use it to protect passwords or secrets.',
      }
    }
    const out = base64ToUtf8(input)
    return {
      primary: { label: 'Decoded text', value: out.length > 200 ? out.slice(0, 200) + '…' : out },
      rows: [
        { label: 'Base64 length', value: String(input.replace(/\s+/g, '').length) },
        { label: 'Decoded characters', value: String(out.length) },
        { label: 'Decoded text', value: out },
      ],
      note: 'Whitespace in the Base64 input is ignored. Invalid byte sequences are shown as replacement characters.',
    }
  },
  example: { values: { mode: 'encode', input: 'CalcNova' }, caption: 'Encoding the word CalcNova' },
  content: [
    { heading: 'What Base64 is for', body: 'Base64 turns arbitrary bytes into printable ASCII so binary data can travel through text-only channels: email attachments (MIME), JSON payloads, data URLs for images, and JWT tokens. Every 3 bytes become 4 characters, so the encoded text is about 33% longer than the input.' },
    { heading: 'Not encryption', body: 'Base64 has no key and provides no secrecy. It is a reversible encoding that anyone can undo with a single function call. Use HTTPS and real encryption for anything that needs protection.' },
  ],
  faqs: [
    { q: 'What is CalcNova in Base64?', a: 'Q2FsY05vdmE= — the 8 characters become 12 Base64 characters because the length is not a multiple of 3.' },
    { q: 'Does Base64 support Unicode text?', a: 'Yes. This tool encodes text as UTF-8 bytes first, so Hindi, Tamil, Chinese and emoji all encode and decode correctly.' },
    { q: 'Is Base64 secure?', a: 'No. It is an encoding, not encryption. Never store passwords or secrets in Base64.' },
  ],
  related: ['url-encoder-decoder', 'number-base-converter'],
  popular: true,
}

const urlEncoder: CalculatorDef = {
  id: 'url-encode',
  slug: 'url-encoder-decoder',
  name: 'URL Encoder and Decoder',
  category: 'developer',
  shortDescription: 'Percent-encode or decode text for URLs and query strings.',
  description: 'Percent-encode text for safe use in a URL query string, or decode percent-encoded URLs back to readable text.',
  keywords: ['url encoder', 'url decoder', 'percent encoding', 'encodeURIComponent online'],
  icon: 'Link',
  formula: ['Unsafe characters become %XX, where XX is the hexadecimal UTF-8 byte value', 'Space becomes %20 in component encoding'],
  variables: [{ symbol: '%XX', meaning: 'A percent sign followed by two hexadecimal digits' }],
  fields: [
    { id: 'mode', label: 'Operation', type: 'select', defaultValue: 'encode', options: [{ value: 'encode', label: 'Encode text for a URL' }, { value: 'decode', label: 'Decode a URL component' }] },
    { id: 'input', label: 'Input', type: 'textarea', fullWidth: true, placeholder: 'e.g. mango juice & ice', required: true },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    const input = values.input ?? ''
    if (input.length === 0) issues.push(issue('input', 'Enter some text.'))
    if (str(values, 'mode', 'encode') === 'decode') {
      try {
        decodeURIComponent(input)
      } catch {
        issues.push(issue('input', 'This string contains an invalid percent-escape sequence, for example a lone "%" that is not followed by two hex digits.'))
      }
    }
    return issues
  },
  calculate(values) {
    const mode = str(values, 'mode', 'encode')
    const input = values.input ?? ''
    if (mode === 'encode') {
      const out = encodeURIComponent(input)
      return {
        primary: { label: 'Encoded output', value: out },
        rows: [
          { label: 'Input characters', value: String(input.length) },
          { label: 'Encoded length', value: String(out.length) },
          { label: 'Encoded output', value: out },
        ],
        note: 'This uses component encoding, which escapes / ? & = # as well — correct for a single query value. For a whole URL path, only the unsafe characters should be escaped.',
      }
    }
    const out = decodeURIComponent(input)
    return {
      primary: { label: 'Decoded output', value: out },
      rows: [
        { label: 'Encoded length', value: String(input.length) },
        { label: 'Decoded characters', value: String(out.length) },
        { label: 'Decoded output', value: out },
      ],
      note: 'Decoding turns %XX escapes back into their original characters and also decodes UTF-8 sequences such as %E0%A4%85 back into Devanagari letters.',
    }
  },
  example: { values: { mode: 'encode', input: 'mango juice & ice' }, caption: 'A search query with spaces and an ampersand' },
  content: [
    { heading: 'Why URLs need encoding', body: 'A URL can only contain a limited set of characters. Anything else — spaces, &, =, #, non-English text — must be percent-encoded so the browser and server agree where the query ends and the next parameter begins. A space becomes %20, an ampersand becomes %26.' },
    { heading: 'Component versus full URL', body: 'encodeURIComponent escapes everything that has meaning inside a URL, including / and ?. That is what you want for a single parameter value. encodeURI leaves those characters alone and is used for a complete URL. Using the wrong one is a common cause of broken links.' },
  ],
  faqs: [
    { q: 'What does %20 mean?', a: 'It is the percent-encoded form of a space character.' },
    { q: 'How is a plus sign handled?', a: 'In form-style encoding (application/x-www-form-urlencoded) a space can be written as +. This tool follows the standard URI component rule and writes a space as %20.' },
    { q: 'Can I decode Hindi text in a URL?', a: 'Yes. UTF-8 bytes of Devanagari characters are encoded as several %XX sequences and decode back to the original text.' },
  ],
  related: ['base64-encoder-decoder', 'number-base-converter', 'word-count-calculator'],
  popular: true,
}

const numberBase: CalculatorDef = {
  id: 'number-base',
  slug: 'number-base-converter',
  name: 'Number Base Converter',
  category: 'developer',
  shortDescription: 'Binary, octal, decimal and hexadecimal at once.',
  description: 'Convert a number between binary, octal, decimal and hexadecimal, with the bit length and grouped output.',
  keywords: ['binary to decimal', 'decimal to binary', 'hex converter', 'octal converter', 'number base converter'],
  icon: 'Binary',
  formula: ['Value = Σ digit × base^position', 'Each output is the same value written in another base'],
  variables: [{ symbol: 'base', meaning: 'The number of distinct digits used: 2 for binary, 8 octal, 10 decimal, 16 hexadecimal' }],
  fields: [
    { id: 'value', label: 'Value', type: 'text', placeholder: 'e.g. 255 or FF or 1010', fullWidth: true },
    {
      id: 'base', label: 'Input base', type: 'select', defaultValue: '10',
      options: [{ value: '2', label: 'Binary (base 2)' }, { value: '8', label: 'Octal (base 8)' }, { value: '10', label: 'Decimal (base 10)' }, { value: '16', label: 'Hexadecimal (base 16)' }],
    },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    const raw = (values.value ?? '').trim().replace(/^0[bxo]/i, '').replace(/\s+/g, '')
    const base = Number(str(values, 'base', '10'))
    if (!raw) return [issue('value', 'Enter a number to convert.')]
    const digits: Record<number, RegExp> = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^\d+$/, 16: /^[0-9a-fA-F]+$/ }
    if (!digits[base]?.test(raw)) {
      issues.push(issue('value', `This is not a valid base-${base} number. ${base === 2 ? 'Binary uses only 0 and 1.' : base === 8 ? 'Octal uses digits 0–7.' : base === 16 ? 'Hexadecimal uses 0–9 and A–F.' : 'Decimal uses digits 0–9.'}`))
    } else if (raw.length > 64) {
      issues.push(issue('value', 'Please enter a value of 64 characters or fewer.'))
    }
    return issues
  },
  calculate(values) {
    const raw = (values.value ?? '').trim().replace(/^0[bxo]/i, '').replace(/\s+/g, '')
    const base = Number(str(values, 'base', '10'))
    const n = parseInt(raw, base)
    return {
      primary: { label: `Decimal`, value: n.toLocaleString('en-US') },
      rows: [
        { label: 'Decimal (base 10)', value: n.toLocaleString('en-US') },
        { label: 'Binary (base 2)', value: n.toString(2).replace(/\B(?=(\d{4})+(?!\d))/g, ' ') },
        { label: 'Octal (base 8)', value: n.toString(8) },
        { label: 'Hexadecimal (base 16)', value: n.toString(16).toUpperCase() },
        { label: 'Bit length', value: String(n.toString(2).length) },
        { label: 'Bytes (8-bit groups)', value: String(Math.ceil(n.toString(2).length / 8)) },
      ],
      note: 'Spaces in the binary row are grouping marks added for readability; the actual binary number has no spaces.',
    }
  },
  example: { values: { value: '255', base: '10' }, caption: 'Decimal 255 in other bases' },
  content: [
    { heading: 'Positional number systems', body: 'In any base, each digit\'s value depends on its position. In binary the positions are powers of 2 (1, 2, 4, 8, 16…), in decimal powers of 10, in hexadecimal powers of 16. 255 is 11111111 in binary and FF in hexadecimal because 15 × 16 + 15 = 255.' },
    { heading: 'Where each base is used', body: 'Binary is the language of digital circuits. Hexadecimal is used for colour codes, memory addresses and MAC addresses because one hex digit is exactly four bits. Octal appears in file permissions on Unix systems. Decimal is what people read.' },
  ],
  faqs: [
    { q: 'What is 255 in binary?', a: '11111111 — eight ones, which is the largest 8-bit unsigned value.' },
    { q: 'How do I convert hex to decimal?', a: 'Multiply each digit by 16 raised to its position from the right and add. FF = 15 × 16 + 15 = 255.' },
    { q: 'Does this handle negative numbers?', a: 'It handles non-negative integers. Negative values would need a signed representation such as two\'s complement, which is outside this converter.' },
  ],
  related: ['data-storage-converter', 'color-converter', 'base64-encoder-decoder'],
  popular: true,
}

/* ---------- Colour conversion ---------- */
function parseColor(input: string): { r: number; g: number; b: number } | null {
  const s = input.trim()
  const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s)
  if (hex) {
    let h = hex[1]
    if (h.length === 3) h = h.split('').map((c) => c + c).join('')
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) }
  }
  const rgb = /^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*(?:[,/]\s*[\d.]+%?\s*)?\)$/i.exec(s)
  if (rgb) {
    const r = Number(rgb[1]), g = Number(rgb[2]), b = Number(rgb[3])
    if ([r, g, b].every((v) => v >= 0 && v <= 255)) return { r, g, b }
  }
  return null
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255, gn = g / 255, bn = b / 255
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  let h = 0, s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case rn: h = ((gn - bn) / d + (gn < bn ? 6 : 0)); break
      case gn: h = ((bn - rn) / d + 2); break
      default: h = ((rn - gn) / d + 4)
    }
    h *= 60
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)]
}

function relLuminance(r: number, g: number, b: number): number {
  const f = (c: number) => {
    const v = c / 255
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

const colorConverter: CalculatorDef = {
  id: 'color-converter',
  slug: 'color-converter',
  name: 'Color Converter (HEX, RGB, HSL, CMYK)',
  category: 'developer',
  shortDescription: 'Convert a colour between HEX, RGB, HSL and CMYK, with contrast ratios.',
  description: 'Convert colours between HEX, RGB, HSL and CMYK, and check WCAG contrast against white and black.',
  keywords: ['hex to rgb', 'rgb to hex', 'color converter', 'hsl converter', 'color contrast checker'],
  icon: 'Palette',
  formula: [
    'HEX = #RRGGBB in hexadecimal',
    'HSL: hue in degrees, saturation and lightness in percent',
    'Contrast ratio = (L1 + 0.05) ÷ (L2 + 0.05)',
  ],
  variables: [{ symbol: 'L', meaning: 'Relative luminance of a colour, from 0 (black) to 1 (white)' }],
  fields: [
    { id: 'color', label: 'Colour', type: 'text', fullWidth: true, placeholder: '#3862f5 or rgb(56, 98, 245)', hint: 'Enter a hex code (#rgb or #rrggbb) or an rgb() value.' },
  ],
  validate(values) {
    if (!parseColor(values.color ?? '')) {
      return [issue('color', 'Enter a valid colour such as #3862f5, #f60 or rgb(56, 98, 245).')]
    }
    return []
  },
  calculate(values) {
    const c = parseColor(values.color ?? '')!
    const { r, g, b } = c
    const hex = '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()
    const [h, s, l] = rgbToHsl(r, g, b)
    const k = 1 - Math.max(r, g, b) / 255
    const cmyk = k === 1
      ? [0, 0, 0, 100]
      : [
          Math.round(((1 - r / 255 - k) / (1 - k)) * 100),
          Math.round(((1 - g / 255 - k) / (1 - k)) * 100),
          Math.round(((1 - b / 255 - k) / (1 - k)) * 100),
          Math.round(k * 100),
        ]
    const lum = relLuminance(r, g, b)
    const contrastWhite = (1.05) / (lum + 0.05)
    const contrastBlack = (lum + 0.05) / 0.05
    return {
      primary: { label: 'HEX', value: hex },
      rows: [
        { label: 'HEX', value: hex },
        { label: 'RGB', value: `rgb(${r}, ${g}, ${b})` },
        { label: 'HSL', value: `hsl(${h}, ${s}%, ${l}%)` },
        { label: 'CMYK', value: `${cmyk[0]}%, ${cmyk[1]}%, ${cmyk[2]}%, ${cmyk[3]}%` },
        { label: 'Relative luminance', value: fmt(lum, 3) },
        { label: 'Contrast with white', value: fmt(contrastWhite, 2) + ':1' },
        { label: 'Contrast with black', value: fmt(contrastBlack, 2) + ':1' },
        { label: 'WCAG AA for normal text', value: contrastWhite >= 4.5 || contrastBlack >= 4.5 ? 'Passes with the better foreground' : 'Fails against both white and black' },
      ],
      note: 'WCAG 2.2 AA needs a contrast ratio of at least 4.5:1 for normal text and 3:1 for large text and interface components.',
    }
  },
  example: { values: { color: '#3862f5' }, caption: 'CalcNova brand blue' },
  content: [
    { heading: 'Three ways to describe a colour', body: 'HEX and RGB describe how much red, green and blue light is mixed, which suits screens. HSL describes hue (the colour family), saturation (how vivid) and lightness (how bright), which is easier for humans to adjust. CMYK is a subtractive model for printing and is only an approximation when derived from RGB.' },
    { heading: 'Contrast for accessibility', body: 'The WCAG contrast ratio compares the relative luminance of text and its background. A ratio of 4.5:1 is the minimum for normal body text under AA, and 3:1 for large text (18pt or 14pt bold) and for UI components. The calculator shows the ratio against both white and black so you can pick the better text colour.' },
  ],
  faqs: [
    { q: 'How do I convert hex to RGB?', a: 'Split the six hex digits into three pairs and convert each pair to decimal. #3862F5 becomes rgb(56, 98, 245).' },
    { q: 'What is the contrast ratio for #3862F5 on white?', a: 'About 5.9:1, which passes WCAG AA for normal text.' },
    { q: 'Are CMYK values exact?', a: 'No. They are a mathematical approximation of the RGB colour; actual print output depends on the ink and the press profile.' },
  ],
  related: ['number-base-converter', 'percentage-calculator'],
}

/* ---------- Password generator ---------- */
const password: CalculatorDef = {
  id: 'password',
  slug: 'password-generator',
  name: 'Strong Password Generator',
  category: 'developer',
  shortDescription: 'Cryptographically random passwords with an entropy score.',
  description: 'Generate strong random passwords in your browser using the Web Crypto API, with entropy and crack-time estimates.',
  keywords: ['password generator', 'strong password', 'random password', 'secure password generator'],
  icon: 'KeyRound',
  formula: ['Entropy (bits) = length × log2(size of the character set)', 'Guess time ≈ 2^entropy ÷ 2 ÷ guesses per second'],
  variables: [{ symbol: 'entropy', meaning: 'A measure of unpredictability; each extra bit doubles the number of guesses needed' }],
  fields: [
    { id: 'length', label: 'Password length', type: 'number', unit: 'characters', min: 8, max: 64, step: 1, defaultValue: '16' },
    { id: 'upper', label: 'Include uppercase letters (A–Z)', type: 'checkbox', defaultValue: 'yes', fullWidth: true },
    { id: 'lower', label: 'Include lowercase letters (a–z)', type: 'checkbox', defaultValue: 'yes', fullWidth: true },
    { id: 'digits', label: 'Include numbers (0–9)', type: 'checkbox', defaultValue: 'yes', fullWidth: true },
    { id: 'symbols', label: 'Include symbols (!@#$%^&*…)', type: 'checkbox', defaultValue: 'yes', fullWidth: true },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'length', label: 'Password length', type: 'number' }, issues, { min: 8, max: 64, integer: true })
    const any = ['upper', 'lower', 'digits', 'symbols'].some((k) => str(values, k, 'no') === 'yes')
    if (!any) issues.push(issue('upper', 'Select at least one character type.'))
    return issues
  },
  calculate(values) {
    const length = Math.round(num(values, 'length'))
    const sets: string[] = []
    if (str(values, 'upper', 'no') === 'yes') sets.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    if (str(values, 'lower', 'no') === 'yes') sets.push('abcdefghijklmnopqrstuvwxyz')
    if (str(values, 'digits', 'no') === 'yes') sets.push('0123456789')
    if (str(values, 'symbols', 'no') === 'yes') sets.push('!@#$%^&*()-_=+[]{};:,.?')
    const pool = sets.join('')
    const rand = (max: number) => {
      // Rejection sampling removes modulo bias
      const limit = Math.floor(0x100000000 / max) * max
      const buf = new Uint32Array(1)
      let v = 0
      do {
        crypto.getRandomValues(buf)
        v = buf[0]
      } while (v >= limit)
      return v % max
    }
    const chars: string[] = []
    // Guarantee at least one character from each selected set
    for (const s of sets) chars.push(s[rand(s.length)])
    while (chars.length < length) chars.push(pool[rand(pool.length)])
    // Fisher-Yates shuffle with crypto randomness
    for (let i = chars.length - 1; i > 0; i--) {
      const j = rand(i + 1)
      const tmp = chars[i]
      chars[i] = chars[j]
      chars[j] = tmp
    }
    const out = chars.slice(0, length).join('')
    const entropy = length * Math.log2(pool.length)
    const strength = entropy < 40 ? 'Weak' : entropy < 60 ? 'Fair' : entropy < 80 ? 'Strong' : 'Very strong'
    const combos = Math.pow(2, entropy)
    const seconds = combos / 2 / 1e10 // 10 billion guesses per second offline attack
    const years = seconds / (60 * 60 * 24 * 365)
    return {
      primary: { label: 'Generated password', value: out },
      rows: [
        { label: 'Password', value: out },
        { label: 'Length', value: length + ' characters' },
        { label: 'Character set size', value: String(pool.length) },
        { label: 'Entropy', value: fmt(entropy, 1) + ' bits' },
        { label: 'Strength', value: strength },
        { label: 'Estimated offline crack time (10 billion guesses/s)', value: years > 1e6 ? `over ${fmt(years / 1e6, 1)} million years` : years > 1 ? `${fmt(years, 1)} years` : seconds > 3600 ? `${fmt(seconds / 3600, 1)} hours` : `${fmt(seconds, 1)} seconds` },
      ],
      note: 'The password is created with crypto.getRandomValues() on your device and is never transmitted or stored. Entropy assumes the password is random — reusing it or writing it in plain text defeats it.',
    }
  },
  example: { values: { length: '16', upper: 'yes', lower: 'yes', digits: 'yes', symbols: 'yes' }, caption: 'A 16-character password using all character types' },
  content: [
    { heading: 'What makes a password strong', body: 'Length beats complexity. Each extra character multiplies the number of possibilities, adding bits of entropy: a 16-character password from a 90-character pool has about 104 bits, while an 8-character one has about 52. Randomness matters just as much — a long password made of a predictable phrase can be guessed by a dictionary attack.' },
    { heading: 'How this generator stays private', body: 'Randomness comes from the browser\'s cryptographic random source, the same one used for encryption keys, with rejection sampling to avoid bias. The password exists only in this page; nothing is sent to a server, logged or saved. Copy it into a password manager and close the page.' },
  ],
  faqs: [
    { q: 'How long should a password be?', a: 'At least 12–16 characters for important accounts. Length adds more security than adding symbols to a short password.' },
    { q: 'Is this password generator safe?', a: 'It runs entirely in your browser using crypto.getRandomValues() and sends nothing anywhere. For the highest assurance, you can also generate passwords offline with a password manager.' },
    { q: 'Should I reuse generated passwords?', a: 'No. Use a unique password for every account, stored in a password manager.' },
  ],
  related: ['uuid-generator', 'base64-encoder-decoder', 'url-encoder-decoder'],
  popular: true,
}

const uuid: CalculatorDef = {
  id: 'uuid',
  slug: 'uuid-generator',
  name: 'UUID Generator (v4)',
  category: 'developer',
  shortDescription: 'Random UUID v4 identifiers, generated locally.',
  description: 'Generate one or more random UUID version 4 identifiers using the browser\'s cryptographic random number generator.',
  keywords: ['uuid generator', 'guid generator', 'uuid v4', 'random id generator'],
  icon: 'Fingerprint',
  formula: ['UUID v4 = 32 random hex digits, with version 4 in the 13th digit and variant 10xx in the 17th', 'Format: 8-4-4-4-12 hexadecimal characters'],
  variables: [{ symbol: 'v4', meaning: 'Version 4 UUID: 122 random bits plus 6 fixed bits for version and variant' }],
  fields: [
    { id: 'count', label: 'How many UUIDs', type: 'number', unit: 'UUIDs', min: 1, max: 20, step: 1, defaultValue: '1' },
    { id: 'upper', label: 'Uppercase output', type: 'checkbox', defaultValue: 'no', fullWidth: true },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'count', label: 'How many UUIDs', type: 'number' }, issues, { min: 1, max: 20, integer: true })
    return issues
  },
  calculate(values) {
    const count = Math.round(num(values, 'count'))
    const upper = str(values, 'upper', 'no') === 'yes'
    const list: string[] = []
    for (let i = 0; i < count; i++) {
      let id: string
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        id = crypto.randomUUID()
      } else {
        const b = new Uint8Array(16)
        crypto.getRandomValues(b)
        b[6] = (b[6] & 0x0f) | 0x40
        b[8] = (b[8] & 0x3f) | 0x80
        const hex = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
        id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
      }
      list.push(upper ? id.toUpperCase() : id)
    }
    return {
      primary: { label: count === 1 ? 'UUID v4' : `${count} UUIDs v4`, value: list[0] },
      rows: list.map((id, i) => ({ label: count === 1 ? 'UUID' : `UUID ${i + 1}`, value: id })),
      note: 'Version 4 UUIDs contain 122 random bits, so collisions are practically impossible. They are identifiers, not secrets — do not use them as passwords or tokens.',
    }
  },
  example: { values: { count: '1', upper: 'no' }, caption: 'One UUID v4' },
  content: [
    { heading: 'What a UUID is', body: 'A universally unique identifier is a 128-bit value written as 32 hexadecimal digits in five groups: 8-4-4-4-12. Version 4 uses random numbers for all but 6 bits, which are fixed to mark the version and variant. The result looks like 3f2b8c1e-9a4d-4b7e-8c2a-1f5d6e7a8b9c.' },
    { heading: 'When to use one', body: 'UUIDs are ideal for database keys, idempotency keys, request ids, file names and distributed systems where a central counter would be a bottleneck. They are generated locally with no coordination, and the chance of two machines generating the same one is negligible.' },
  ],
  faqs: [
    { q: 'Are UUID v4 values unique?', a: 'Practically yes. With 122 random bits, you would need to generate billions per second for centuries before a collision becomes likely.' },
    { q: 'Is a UUID safe to use as a password or token?', a: 'No. A UUID is an identifier; use cryptographically random tokens for authentication secrets.' },
    { q: 'Where are the UUIDs generated?', a: 'Entirely in your browser using crypto.randomUUID() or crypto.getRandomValues(). Nothing is sent to a server.' },
  ],
  related: ['password-generator', 'base64-encoder-decoder', 'unix-timestamp-converter'],
  updated: '2026-01-15',
}

const timestamp: CalculatorDef = {
  id: 'timestamp',
  slug: 'unix-timestamp-converter',
  name: 'Unix Timestamp Converter',
  category: 'developer',
  shortDescription: 'Convert Unix timestamps to dates and dates to timestamps.',
  description: 'Convert a Unix timestamp (seconds or milliseconds) to a readable UTC and IST date, or turn a date into a Unix timestamp.',
  keywords: ['unix timestamp converter', 'epoch converter', 'timestamp to date', 'date to timestamp'],
  icon: 'Clock',
  formula: ['Unix time = seconds since 1 January 1970 00:00:00 UTC', 'Milliseconds = seconds × 1000', 'IST = UTC + 5 hours 30 minutes'],
  variables: [{ symbol: 'epoch', meaning: '1 January 1970 00:00:00 UTC, the zero point of Unix time' }],
  fields: [
    {
      id: 'mode', label: 'Direction', type: 'select', fullWidth: true, defaultValue: 'toDate',
      options: [
        { value: 'toDate', label: 'Timestamp → date' },
        { value: 'toTimestamp', label: 'Date (UTC) → timestamp' },
      ],
    },
    { id: 'timestamp', label: 'Unix timestamp', type: 'number', step: 1, allowNegative: true, placeholder: 'e.g. 1798761600', hint: 'Seconds (10 digits) or milliseconds (13 digits).', showIf: { field: 'mode', equals: ['toDate'] } },
    { id: 'date', label: 'Date (UTC)', type: 'date', showIf: { field: 'mode', equals: ['toTimestamp'] } },
    { id: 'time', label: 'Time (UTC, HH:MM)', type: 'text', placeholder: '00:00', hint: '24-hour format. Defaults to midnight.', showIf: { field: 'mode', equals: ['toTimestamp'] }, required: false },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    const mode = str(values, 'mode', 'toDate')
    if (mode === 'toDate') {
      checkNumber(values, { id: 'timestamp', label: 'Unix timestamp', type: 'number' }, issues)
    } else {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date ?? '')) issues.push(issue('date', 'Enter a valid date.'))
      const t = (values.time ?? '').trim()
      if (t !== '' && !/^([01]?\d|2[0-3]):([0-5]\d)$/.test(t)) issues.push(issue('time', 'Enter the time as HH:MM in 24-hour format, or leave it blank.'))
    }
    return issues
  },
  calculate(values) {
    const mode = str(values, 'mode', 'toDate')
    if (mode === 'toDate') {
      const raw = num(values, 'timestamp')
      const ms = Math.abs(raw) >= 1e11 ? raw : raw * 1000
      const d = new Date(ms)
      const ist = new Date(ms + 5.5 * 3600 * 1000)
      const pad = (n: number) => String(n).padStart(2, '0')
      const utc = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`
      const istStr = `${ist.getUTCFullYear()}-${pad(ist.getUTCMonth() + 1)}-${pad(ist.getUTCDate())} ${pad(ist.getUTCHours())}:${pad(ist.getUTCMinutes())}:${pad(ist.getUTCSeconds())}`
      return {
        primary: { label: 'Date (UTC)', value: utc },
        rows: [
          { label: 'Unix timestamp (seconds)', value: String(Math.floor(ms / 1000)) },
          { label: 'Unix timestamp (milliseconds)', value: String(ms) },
          { label: 'UTC date and time', value: utc },
          { label: 'IST date and time (UTC + 5:30)', value: istStr },
          { label: 'Day of week (UTC)', value: d.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }) },
          { label: 'ISO 8601', value: d.toISOString() },
        ],
        note: 'Values below 100,000,000,000 are treated as seconds; larger values are treated as milliseconds.',
      }
    }
    const [y, mo, da] = values.date.split('-').map(Number)
    const time = (values.time ?? '').trim() || '00:00'
    const [hh, mm] = time.split(':').map(Number)
    const ms = Date.UTC(y, mo - 1, da, hh || 0, mm || 0, 0)
    return {
      primary: { label: 'Unix timestamp (seconds)', value: String(Math.floor(ms / 1000)) },
      rows: [
        { label: 'Unix timestamp (seconds)', value: String(Math.floor(ms / 1000)) },
        { label: 'Unix timestamp (milliseconds)', value: String(ms) },
        { label: 'Date entered (UTC)', value: `${values.date} ${time}` },
        { label: 'ISO 8601', value: new Date(ms).toISOString() },
      ],
      note: 'The date and time you enter are interpreted as UTC. To convert an Indian local time, subtract 5 hours 30 minutes before converting.',
    }
  },
  example: { values: { mode: 'toDate', timestamp: '1798761600' }, caption: 'Unix timestamp 1798761600' },
  content: [
    { heading: 'What Unix time is', body: 'Unix time counts seconds since 1 January 1970 00:00:00 UTC, ignoring leap seconds. It is a single integer that represents an instant in time regardless of timezone, which is why databases, logs and APIs store it. Ten digits are seconds; thirteen digits are milliseconds, as JavaScript uses.' },
    { heading: 'Timezones', body: 'The same timestamp is a different clock reading in every timezone: 00:00 UTC is 05:30 IST. This converter shows both UTC and Indian Standard Time. Always store timestamps in UTC and convert only for display.' },
  ],
  faqs: [
    { q: 'How do I convert a timestamp to a date?', a: 'Multiply seconds by 1000 to get milliseconds and read it as UTC. 1798761600 is 1 January 2027 00:00:00 UTC.' },
    { q: 'Is the timestamp in seconds or milliseconds?', a: 'Values with 10 digits are seconds, 13 digits are milliseconds. The converter detects this automatically.' },
    { q: 'What is the Y2038 problem?', a: 'Systems that store Unix time as a signed 32-bit integer overflow on 19 January 2038. Modern 64-bit systems are not affected.' },
  ],
  related: ['date-difference-calculator', 'uuid-generator', 'number-base-converter'],
}

export const developerCalculators: CalculatorDef[] = [base64, urlEncoder, numberBase, colorConverter, password, uuid, timestamp]
