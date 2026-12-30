import type { CalculatorDef, InputValues, Result, ValidationIssue } from '../../types/calculator'
import { fmt, round } from '../../lib/num'
import { checkNumber, issue, num, str } from '../../lib/validate'

interface Unit {
  key: string
  label: string
  symbol: string
  /** Multiply a value in this unit by factor to get the base unit */
  factor: number
}

/** Format a converted value: enough significant digits without noisy trailing zeros. */
function smart(value: number): string {
  if (!Number.isFinite(value)) return '—'
  const abs = Math.abs(value)
  if (abs === 0) return '0'
  if (abs >= 1e12 || abs < 1e-6) return value.toExponential(4).replace('e', ' × 10^')
  const decimals = abs >= 1000 ? 2 : abs >= 1 ? 4 : 6
  return value.toLocaleString('en-IN', { maximumFractionDigits: decimals })
}

interface ConverterConfig {
  id: string
  slug: string
  name: string
  shortDescription: string
  description: string
  keywords: string[]
  icon: string
  /** Base unit name, e.g. "metre" */
  baseName: string
  units: Unit[]
  about: string
  tip: string
  faqs: { q: string; a: string }[]
  defaultFrom: string
  defaultTo: string
  example: InputValues
  exampleCaption: string
  related?: string[]
  popular?: boolean
  featured?: boolean
  /** Allow negative values (temperature) */
  allowNegative?: boolean
}

function makeConverter(c: ConverterConfig): CalculatorDef {
  const fields = [
    { id: 'value', label: 'Value', type: 'number' as const, step: 0.01, allowNegative: !!c.allowNegative, placeholder: 'e.g. 1', fullWidth: false },
    { id: 'from', label: 'From', type: 'select' as const, options: c.units.map((u) => ({ value: u.key, label: `${u.label} (${u.symbol})` })), defaultValue: c.defaultFrom },
    { id: 'to', label: 'To', type: 'select' as const, options: c.units.map((u) => ({ value: u.key, label: `${u.label} (${u.symbol})` })), defaultValue: c.defaultTo },
  ]

  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    category: 'conversion',
    shortDescription: c.shortDescription,
    description: c.description,
    keywords: c.keywords,
    icon: c.icon,
    formula: ['Result = Value × (factor of the "from" unit ÷ factor of the "to" unit)', 'Each unit is defined by how many ' + c.baseName + 's it equals'],
    variables: [{ symbol: 'Value', meaning: 'The quantity you enter' }, { symbol: 'factor', meaning: 'How many ' + c.baseName + 's one unit equals' }],
    fields,
    validate(values) {
      const issues: ValidationIssue[] = []
      checkNumber(values, fields[0], issues)
      return issues
    },
    calculate(values) {
      const v = num(values, 'value')
      const from = c.units.find((u) => u.key === str(values, 'from', c.defaultFrom)) ?? c.units[0]
      const to = c.units.find((u) => u.key === str(values, 'to', c.defaultTo)) ?? c.units[1]
      const base = v * from.factor
      const result = base / to.factor
      const rows = c.units.map((u) => ({
        label: `${u.label} (${u.symbol})`,
        value: smart(base / u.factor),
      }))
      const r: Result = {
        primary: { label: `${smart(v)} ${from.symbol} in ${to.label.toLowerCase()}`, value: `${smart(result)} ${to.symbol}` },
        rows,
        note: `1 ${from.label.toLowerCase()} = ${smart(from.factor / to.factor)} ${to.symbol}. The full table converts the same value into every supported unit.`,
      }
      return r
    },
    example: { values: c.example, caption: c.exampleCaption },
    content: [
      { heading: 'About this converter', body: c.about },
      { heading: 'Getting the conversion right', body: c.tip },
    ],
    faqs: c.faqs,
    related: c.related,
    popular: c.popular,
    featured: c.featured,
    updated: '2026-01-15',
  }
}

const length = makeConverter({
  id: 'length',
  slug: 'length-converter',
  name: 'Length Converter',
  shortDescription: 'Millimetres to miles, inches to kilometres and more.',
  description: 'Convert lengths between millimetres, centimetres, metres, kilometres, inches, feet, yards and miles.',
  keywords: ['length converter', 'cm to inches', 'km to miles', 'feet to metres', 'unit converter length'],
  icon: 'Ruler',
  baseName: 'metre',
  defaultFrom: 'cm',
  defaultTo: 'in',
  allowNegative: false,
  units: [
    { key: 'mm', label: 'Millimetre', symbol: 'mm', factor: 0.001 },
    { key: 'cm', label: 'Centimetre', symbol: 'cm', factor: 0.01 },
    { key: 'm', label: 'Metre', symbol: 'm', factor: 1 },
    { key: 'km', label: 'Kilometre', symbol: 'km', factor: 1000 },
    { key: 'in', label: 'Inch', symbol: 'in', factor: 0.0254 },
    { key: 'ft', label: 'Foot', symbol: 'ft', factor: 0.3048 },
    { key: 'yd', label: 'Yard', symbol: 'yd', factor: 0.9144 },
    { key: 'mi', label: 'Mile', symbol: 'mi', factor: 1609.344 },
    { key: 'nmi', label: 'Nautical mile', symbol: 'nmi', factor: 1852 },
  ],
  about: 'Every length unit is defined against the metre: the inch is exactly 25.4 mm, the foot is 12 inches, the yard is 3 feet and the mile is 1,609.344 metres. The nautical mile is 1,852 metres, the length of one minute of latitude. This converter multiplies your value into metres and then divides into the target unit, so precision is preserved across very different scales.',
  tip: 'For a quick mental check, remember 1 inch ≈ 2.54 cm, 1 metre ≈ 3.28 feet and 1 km ≈ 0.621 miles. Enter the unit you are converting from in the "From" box — a common mistake is leaving the defaults in place when converting feet to metres.',
  faqs: [
    { q: 'How many centimetres are in an inch?', a: 'Exactly 2.54 cm. The inch is defined as 25.4 millimetres internationally.' },
    { q: 'How do I convert km to miles?', a: 'Multiply kilometres by 0.621371. For example, 10 km is about 6.21 miles.' },
    { q: 'How many feet is 1.75 metres?', a: 'About 5.74 feet (1.75 ÷ 0.3048), or roughly 5 feet 9 inches.' },
  ],
  example: { value: '175', from: 'cm', to: 'ft' },
  exampleCaption: '175 cm in feet',
  related: ['area-converter', 'speed-converter', 'volume-converter'],
  popular: true,
})

const weight = makeConverter({
  id: 'weight',
  slug: 'weight-converter',
  name: 'Weight Converter',
  shortDescription: 'Grams, kilograms, pounds, ounces, quintal and tonne.',
  description: 'Convert mass between milligrams, grams, kilograms, quintal, tonne, ounces, pounds and stone.',
  keywords: ['weight converter', 'kg to lbs', 'kg to pounds', 'grams to ounces', 'mass converter'],
  icon: 'Weight',
  baseName: 'kilogram',
  defaultFrom: 'kg',
  defaultTo: 'lb',
  units: [
    { key: 'mg', label: 'Milligram', symbol: 'mg', factor: 1e-6 },
    { key: 'g', label: 'Gram', symbol: 'g', factor: 0.001 },
    { key: 'kg', label: 'Kilogram', symbol: 'kg', factor: 1 },
    { key: 'qtl', label: 'Quintal', symbol: 'q', factor: 100 },
    { key: 't', label: 'Tonne', symbol: 't', factor: 1000 },
    { key: 'oz', label: 'Ounce', symbol: 'oz', factor: 0.028349523125 },
    { key: 'lb', label: 'Pound', symbol: 'lb', factor: 0.45359237 },
    { key: 'st', label: 'Stone', symbol: 'st', factor: 6.35029318 },
  ],
  about: 'The kilogram is the SI base unit of mass. The pound is defined exactly as 0.45359237 kg and the ounce as one sixteenth of a pound. In India the quintal (100 kg) and tonne (1,000 kg) are common for agricultural produce and freight. This converter works with the international avoirdupois pound, which is the one used in everyday weight.',
  tip: 'A useful anchor: 1 kg is about 2.2 pounds, so a 70 kg adult weighs roughly 154 lb. For cooking, 1 ounce is about 28.35 grams and 1 pound is about 454 grams.',
  faqs: [
    { q: 'How many pounds are in a kilogram?', a: '1 kg = 2.20462 lb. Divide pounds by 2.20462 to get kilograms.' },
    { q: 'How many grams is 1 ounce?', a: 'About 28.3495 grams.' },
    { q: 'How many kg is 1 quintal?', a: '100 kilograms.' },
  ],
  example: { value: '70', from: 'kg', to: 'lb' },
  exampleCaption: '70 kg in pounds',
  related: ['length-converter', 'volume-converter', 'density-calculator'],
  popular: true,
})

// Temperature needs affine (not multiplicative) conversion, so it is built separately.
const temperature: CalculatorDef = {
  id: 'temperature',
  slug: 'temperature-converter',
  name: 'Temperature Converter',
  category: 'conversion',
  shortDescription: 'Celsius, Fahrenheit, Kelvin and Rankine.',
  description: 'Convert temperatures between Celsius, Fahrenheit, Kelvin and Rankine with the exact formulas.',
  keywords: ['temperature converter', 'celsius to fahrenheit', 'fahrenheit to celsius', 'kelvin converter'],
  icon: 'Thermometer',
  formula: ['°F = (°C × 9 ÷ 5) + 32', '°C = (°F − 32) × 5 ÷ 9', 'K = °C + 273.15', '°R = °F + 459.67'],
  variables: [{ symbol: '°C', meaning: 'Degrees Celsius' }, { symbol: '°F', meaning: 'Degrees Fahrenheit' }, { symbol: 'K', meaning: 'Kelvin (absolute scale)' }],
  fields: [
    { id: 'value', label: 'Temperature', type: 'number', step: 0.1, allowNegative: true, placeholder: 'e.g. 37' },
    {
      id: 'from', label: 'From', type: 'select', defaultValue: 'c',
      options: [{ value: 'c', label: 'Celsius (°C)' }, { value: 'f', label: 'Fahrenheit (°F)' }, { value: 'k', label: 'Kelvin (K)' }, { value: 'r', label: 'Rankine (°R)' }],
    },
    {
      id: 'to', label: 'To', type: 'select', defaultValue: 'f',
      options: [{ value: 'c', label: 'Celsius (°C)' }, { value: 'f', label: 'Fahrenheit (°F)' }, { value: 'k', label: 'Kelvin (K)' }, { value: 'r', label: 'Rankine (°R)' }],
    },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'value', label: 'Temperature', type: 'number' }, issues)
    const v = num(values, 'value')
    const from = str(values, 'from', 'c')
    if (from === 'k' && v < 0) issues.push(issue('value', 'Kelvin cannot be negative — absolute zero is 0 K.'))
    if (from === 'c' && v < -273.15) issues.push(issue('value', 'Celsius cannot be below absolute zero (−273.15 °C).'))
    if (from === 'f' && v < -459.67) issues.push(issue('value', 'Fahrenheit cannot be below absolute zero (−459.67 °F).'))
    if (from === 'r' && v < 0) issues.push(issue('value', 'Rankine cannot be negative.'))
    return issues
  },
  calculate(values) {
    const v = num(values, 'value')
    const from = str(values, 'from', 'c')
    const to = str(values, 'to', 'f')
    let celsius: number
    switch (from) {
      case 'f': celsius = ((v - 32) * 5) / 9; break
      case 'k': celsius = v - 273.15; break
      case 'r': celsius = ((v - 491.67) * 5) / 9; break
      default: celsius = v
    }
    const out: Record<string, number> = {
      c: celsius,
      f: (celsius * 9) / 5 + 32,
      k: celsius + 273.15,
      r: (celsius * 9) / 5 + 491.67,
    }
    const labels: Record<string, string> = { c: 'Celsius', f: 'Fahrenheit', k: 'Kelvin', r: 'Rankine' }
    const symbols: Record<string, string> = { c: '°C', f: '°F', k: 'K', r: '°R' }
    const result = out[to]
    return {
      primary: { label: `${fmt(v, 2)} ${symbols[from]} in ${labels[to]}`, value: `${fmt(result, 2)} ${symbols[to]}` },
      rows: [
        { label: 'Celsius (°C)', value: fmt(out.c, 2) },
        { label: 'Fahrenheit (°F)', value: fmt(out.f, 2) },
        { label: 'Kelvin (K)', value: fmt(out.k, 2) },
        { label: 'Rankine (°R)', value: fmt(out.r, 2) },
      ],
      note: `Converted through Celsius: ${fmt(v, 2)} ${symbols[from]} = ${fmt(celsius, 2)} °C = ${fmt(result, 2)} ${symbols[to]}.`,
    }
  },
  example: { values: { value: '37', from: 'c', to: 'f' }, caption: 'Normal body temperature, 37 °C' },
  content: [
    { heading: 'Why temperature is different', body: 'Most unit conversions are a single multiplication, but temperature scales have different zero points. 0 °C is 32 °F, not 0 °F, so converting needs both a scale factor (9/5) and an offset (32). Kelvin and Rankine are absolute scales: 0 K is absolute zero, the coldest possible temperature, and 0 K equals −273.15 °C.' },
    { heading: 'Quick reference points', body: 'Water freezes at 0 °C = 32 °F = 273.15 K and boils at 100 °C = 212 °F = 373.15 K at standard pressure. Normal body temperature is about 37 °C = 98.6 °F. The −40 point is the same on both scales: −40 °C = −40 °F.' },
  ],
  faqs: [
    { q: 'How do I convert Celsius to Fahrenheit?', a: 'Multiply by 9/5 and add 32. So 37 °C = 37 × 1.8 + 32 = 98.6 °F.' },
    { q: 'What is absolute zero?', a: '0 K, equal to −273.15 °C or −459.67 °F. Nothing can be colder.' },
    { q: 'At what temperature are Celsius and Fahrenheit equal?', a: 'At −40 degrees: −40 °C = −40 °F.' },
  ],
  related: ['length-converter', 'weight-converter', 'calorie-calculator'],
  popular: true,
  featured: true,
}

const area = makeConverter({
  id: 'area-conversion',
  slug: 'area-converter',
  name: 'Area Converter',
  shortDescription: 'Square feet, square metres, acres, hectares, cents and guntha.',
  description: 'Convert areas between square feet, square yards, square metres, hectares, acres, cents and square miles.',
  keywords: ['area converter', 'sq ft to sq m', 'acre to hectare', 'square feet to gaj', 'land area converter'],
  icon: 'Square',
  baseName: 'square metre',
  defaultFrom: 'sqft',
  defaultTo: 'sqm',
  units: [
    { key: 'sqft', label: 'Square foot', symbol: 'sq ft', factor: 0.09290304 },
    { key: 'sqyd', label: 'Square yard (gaj)', symbol: 'sq yd', factor: 0.83612736 },
    { key: 'sqm', label: 'Square metre', symbol: 'm²', factor: 1 },
    { key: 'are', label: 'Are', symbol: 'a', factor: 100 },
    { key: 'cent', label: 'Cent', symbol: 'cent', factor: 40.468564224 },
    { key: 'acre', label: 'Acre', symbol: 'ac', factor: 4046.8564224 },
    { key: 'hectare', label: 'Hectare', symbol: 'ha', factor: 10000 },
    { key: 'sqkm', label: 'Square kilometre', symbol: 'km²', factor: 1e6 },
    { key: 'sqmi', label: 'Square mile', symbol: 'mi²', factor: 2589988.110336 },
  ],
  about: 'Area units are squared length units: a square foot is 0.09290304 square metres and an acre is exactly 4,046.8564224 square metres. In Indian property listings, "gaj" usually means square yard and "cent" is one hundredth of an acre, widely used in South India. Bigha and ground vary by state, so they are not included — confirm the local conversion factor before relying on them.',
  tip: 'For property, measure in metres and multiply length × width to get square metres, then convert. Remember 1 acre ≈ 43,560 sq ft ≈ 4,047 m², and 1 hectare = 10,000 m² = 2.471 acres.',
  faqs: [
    { q: 'How many square feet is 1 square metre?', a: 'About 10.764 square feet.' },
    { q: 'How many square metres is 1 acre?', a: '4,046.86 square metres.' },
    { q: 'How many cents are in an acre?', a: '100 cents. One cent is 40.47 square metres.' },
  ],
  example: { value: '1000', from: 'sqft', to: 'sqm' },
  exampleCaption: '1,000 square feet in square metres',
  related: ['length-converter', 'tile-calculator', 'paint-calculator'],
  popular: true,
})

const speed = makeConverter({
  id: 'speed',
  slug: 'speed-converter',
  name: 'Speed Converter',
  shortDescription: 'km/h, mph, m/s, knots and feet per second.',
  description: 'Convert speeds between kilometres per hour, miles per hour, metres per second, feet per second and knots.',
  keywords: ['speed converter', 'kmh to mph', 'mph to kmh', 'm/s to km/h', 'knots converter'],
  icon: 'Gauge',
  baseName: 'metre per second',
  defaultFrom: 'kmh',
  defaultTo: 'mph',
  units: [
    { key: 'ms', label: 'Metre per second', symbol: 'm/s', factor: 1 },
    { key: 'kmh', label: 'Kilometre per hour', symbol: 'km/h', factor: 0.2777777777777778 },
    { key: 'mph', label: 'Mile per hour', symbol: 'mph', factor: 0.44704 },
    { key: 'fts', label: 'Foot per second', symbol: 'ft/s', factor: 0.3048 },
    { key: 'knot', label: 'Knot', symbol: 'kn', factor: 0.5144444444444445 },
  ],
  about: 'Speed is distance divided by time, and the units reflect that: 1 km/h is 1,000 metres per 3,600 seconds, or 0.2778 m/s. The knot is one nautical mile per hour (1.852 km/h) and is standard in aviation and shipping. These factors are exact definitions, so conversions are precise.',
  tip: 'A handy estimate: multiply km/h by 0.62 to get mph, and by 0.278 to get m/s. A car at 100 km/h travels about 27.8 metres every second — a good way to picture stopping distances.',
  faqs: [
    { q: 'How do I convert km/h to mph?', a: 'Multiply by 0.621371. So 100 km/h ≈ 62.14 mph.' },
    { q: 'How fast is 1 knot?', a: '1.852 km/h, or about 0.514 m/s.' },
    { q: 'How do I convert m/s to km/h?', a: 'Multiply by 3.6. So 10 m/s = 36 km/h.' },
  ],
  example: { value: '100', from: 'kmh', to: 'mph' },
  exampleCaption: '100 km/h in miles per hour',
  related: ['length-converter', 'speed-distance-time-calculator', 'time-converter'],
})

const volume = makeConverter({
  id: 'volume',
  slug: 'volume-converter',
  name: 'Volume Converter',
  shortDescription: 'Litres, millilitres, cubic metres, gallons and cups.',
  description: 'Convert volumes between litres, millilitres, cubic metres, US and UK gallons, pints, cups, fluid ounces and cubic feet.',
  keywords: ['volume converter', 'litres to gallons', 'ml to cups', 'cubic metre to litre', 'volume unit converter'],
  icon: 'Beaker',
  baseName: 'litre',
  defaultFrom: 'l',
  defaultTo: 'galus',
  units: [
    { key: 'ml', label: 'Millilitre', symbol: 'mL', factor: 0.001 },
    { key: 'l', label: 'Litre', symbol: 'L', factor: 1 },
    { key: 'm3', label: 'Cubic metre', symbol: 'm³', factor: 1000 },
    { key: 'cm3', label: 'Cubic centimetre', symbol: 'cm³', factor: 0.001 },
    { key: 'ft3', label: 'Cubic foot', symbol: 'ft³', factor: 28.316846592 },
    { key: 'galus', label: 'US gallon', symbol: 'US gal', factor: 3.785411784 },
    { key: 'galuk', label: 'UK gallon', symbol: 'UK gal', factor: 4.54609 },
    { key: 'qtus', label: 'US quart', symbol: 'qt', factor: 0.946352946 },
    { key: 'ptus', label: 'US pint', symbol: 'pt', factor: 0.473176473 },
    { key: 'cupus', label: 'US cup', symbol: 'cup', factor: 0.2365882365 },
    { key: 'flozus', label: 'US fluid ounce', symbol: 'fl oz', factor: 0.0295735295625 },
    { key: 'tbsp', label: 'Tablespoon (US)', symbol: 'tbsp', factor: 0.01478676478125 },
  ],
  about: 'Volume units differ between the US and the UK: a US gallon is 3.785 litres while an imperial gallon is 4.546 litres, and a US cup is about 237 mL against 250 mL for a metric cup. Recipes written for one system can be off by up to 20% if converted with the other, so check which one your source uses. One cubic metre equals 1,000 litres.',
  tip: 'For water, 1 litre weighs about 1 kg and 1 mL is 1 cm³. Cooking cups in this converter are US customary cups; for Indian recipes that use a 250 mL cup, add about 5.6% to the US cup figure.',
  faqs: [
    { q: 'How many litres in a US gallon?', a: '3.78541 litres.' },
    { q: 'How many mL is a cup?', a: 'About 236.6 mL for a US cup. A metric cup used in many countries is 250 mL.' },
    { q: 'How many litres is 1 cubic metre?', a: '1,000 litres.' },
  ],
  example: { value: '2', from: 'l', to: 'cupus' },
  exampleCaption: '2 litres in US cups',
  related: ['length-converter', 'density-calculator', 'concrete-calculator'],
})

const dataStorage = makeConverter({
  id: 'data-storage',
  slug: 'data-storage-converter',
  name: 'Data Storage Converter',
  shortDescription: 'Bytes, KB, MB, GB, TB and binary KiB/MiB/GiB.',
  description: 'Convert digital storage between bytes, kilobytes, megabytes, gigabytes, terabytes and their binary counterparts KiB, MiB, GiB and TiB.',
  keywords: ['data storage converter', 'mb to gb', 'gb to mb', 'bytes to megabytes', 'kib to kb'],
  icon: 'HardDrive',
  baseName: 'byte',
  defaultFrom: 'gb',
  defaultTo: 'mb',
  units: [
    { key: 'bit', label: 'Bit', symbol: 'b', factor: 0.125 },
    { key: 'byte', label: 'Byte', symbol: 'B', factor: 1 },
    { key: 'kb', label: 'Kilobyte (decimal)', symbol: 'KB', factor: 1000 },
    { key: 'mb', label: 'Megabyte (decimal)', symbol: 'MB', factor: 1e6 },
    { key: 'gb', label: 'Gigabyte (decimal)', symbol: 'GB', factor: 1e9 },
    { key: 'tb', label: 'Terabyte (decimal)', symbol: 'TB', factor: 1e12 },
    { key: 'pb', label: 'Petabyte (decimal)', symbol: 'PB', factor: 1e15 },
    { key: 'kib', label: 'Kibibyte (binary)', symbol: 'KiB', factor: 1024 },
    { key: 'mib', label: 'Mebibyte (binary)', symbol: 'MiB', factor: 1048576 },
    { key: 'gib', label: 'Gibibyte (binary)', symbol: 'GiB', factor: 1073741824 },
    { key: 'tib', label: 'Tebibyte (binary)', symbol: 'TiB', factor: 1099511627776 },
  ],
  about: 'Storage is measured two ways. Drive manufacturers use decimal units: 1 GB = 1,000,000,000 bytes. Operating systems traditionally report binary units: 1 GiB = 1,073,741,824 bytes, often labelled "GB". That gap is why a "500 GB" drive shows as about 465 GB in Windows. This converter labels the two families separately so you can see exactly which one you are using.',
  tip: 'To go from decimal GB to the binary GiB your operating system shows, divide by 1.073741824. A 1 TB drive is about 931 GiB. For internet speeds, 1 byte = 8 bits, so 100 Mbps is about 12.5 MB per second.',
  faqs: [
    { q: 'How many MB are in a GB?', a: '1,000 MB in decimal units, or 1,024 MiB in binary units.' },
    { q: 'Why does my 1 TB drive show 931 GB?', a: 'Because the drive is 1,000,000,000,000 bytes, which is 931.32 GiB when divided by 1,073,741,824.' },
    { q: 'How many bits are in a byte?', a: '8 bits.' },
  ],
  example: { value: '1', from: 'gb', to: 'gib' },
  exampleCaption: '1 decimal GB in binary GiB',
  related: ['number-base-converter', 'base64-encoder-decoder', 'length-converter'],
  featured: true,
})

const time = makeConverter({
  id: 'time',
  slug: 'time-converter',
  name: 'Time Unit Converter',
  shortDescription: 'Milliseconds, seconds, minutes, hours, days, weeks, months and years.',
  description: 'Convert time durations between milliseconds, seconds, minutes, hours, days, weeks, months and years.',
  keywords: ['time converter', 'hours to days', 'minutes to hours', 'seconds to minutes', 'time unit converter'],
  icon: 'Clock',
  baseName: 'second',
  defaultFrom: 'h',
  defaultTo: 'min',
  units: [
    { key: 'ms', label: 'Millisecond', symbol: 'ms', factor: 0.001 },
    { key: 's', label: 'Second', symbol: 's', factor: 1 },
    { key: 'min', label: 'Minute', symbol: 'min', factor: 60 },
    { key: 'h', label: 'Hour', symbol: 'h', factor: 3600 },
    { key: 'd', label: 'Day', symbol: 'd', factor: 86400 },
    { key: 'wk', label: 'Week', symbol: 'wk', factor: 604800 },
    { key: 'mo', label: 'Month (average)', symbol: 'mo', factor: 2629746 },
    { key: 'yr', label: 'Year (average)', symbol: 'yr', factor: 31557600 },
  ],
  about: 'Seconds, minutes, hours, days and weeks have fixed lengths. Months and years do not: a calendar month is 28 to 31 days. This converter uses the average Gregorian month of 30.436875 days and the average year of 365.25 days, so results for months and years are approximations. For exact calendar dates use the date difference calculator.',
  tip: 'Common anchors: 1 day = 24 hours = 1,440 minutes = 86,400 seconds; 1 year ≈ 8,760 hours. Divide minutes by 60 for hours and by 1,440 for days.',
  faqs: [
    { q: 'How many minutes are in 2.5 hours?', a: '150 minutes.' },
    { q: 'How many hours are in a week?', a: '168 hours.' },
    { q: 'How many seconds are in a day?', a: '86,400 seconds.' },
  ],
  example: { value: '90', from: 'min', to: 'h' },
  exampleCaption: '90 minutes in hours',
  related: ['time-duration-calculator', 'date-difference-calculator', 'speed-converter'],
})

export const conversionCalculators: CalculatorDef[] = [length, weight, temperature, area, speed, volume, dataStorage, time]
