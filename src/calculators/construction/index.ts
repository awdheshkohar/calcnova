import type { CalculatorDef, ValidationIssue } from '../../types/calculator'
import { fmt, round, toNumber } from '../../lib/num'
import { checkNumber, issue, num, str } from '../../lib/validate'

const paint: CalculatorDef = {
  id: 'paint',
  slug: 'paint-calculator',
  name: 'Paint Calculator',
  category: 'construction',
  shortDescription: 'Litres of paint for walls and ceiling, with coats and openings.',
  description: 'Estimate how much paint a room needs from wall dimensions, number of coats, coverage per litre and the area of doors and windows.',
  keywords: ['paint calculator', 'how much paint do i need', 'paint quantity calculator', 'wall painting calculator'],
  icon: 'Paintbrush',
  formula: [
    'Wall area = 2 × (length + width) × height',
    'Paintable area = wall area + ceiling area − openings',
    'Litres = paint area × coats ÷ coverage (m² per litre)',
  ],
  variables: [
    { symbol: 'coverage', meaning: 'Area one litre covers in a single coat, printed on the paint tin' },
    { symbol: 'coats', meaning: 'Number of coats, usually 2' },
  ],
  fields: [
    { id: 'length', label: 'Room length', type: 'number', unit: 'm', min: 0.5, max: 100, step: 0.1, placeholder: 'e.g. 4' },
    { id: 'width', label: 'Room width', type: 'number', unit: 'm', min: 0.5, max: 100, step: 0.1, placeholder: 'e.g. 3.5' },
    { id: 'height', label: 'Wall height', type: 'number', unit: 'm', min: 1, max: 10, step: 0.1, placeholder: 'e.g. 2.8' },
    { id: 'openings', label: 'Doors and windows to exclude', type: 'number', unit: 'm²', min: 0, max: 500, step: 0.1, defaultValue: '0', placeholder: 'e.g. 4.5', required: false },
    { id: 'coats', label: 'Number of coats', type: 'number', unit: 'coats', min: 1, max: 5, step: 1, defaultValue: '2' },
    { id: 'coverage', label: 'Coverage per litre', type: 'number', unit: 'm²/L', min: 1, max: 30, step: 0.5, defaultValue: '10', hint: 'Check the tin — typical emulsion covers 10–13 m² per litre.' },
    { id: 'ceiling', label: 'Include the ceiling', type: 'checkbox', defaultValue: 'no', fullWidth: true },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'length', label: 'Room length', type: 'number' }, issues, { min: 0.5, max: 100 })
    checkNumber(values, { id: 'width', label: 'Room width', type: 'number' }, issues, { min: 0.5, max: 100 })
    checkNumber(values, { id: 'height', label: 'Wall height', type: 'number' }, issues, { min: 1, max: 10 })
    checkNumber(values, { id: 'coats', label: 'Number of coats', type: 'number' }, issues, { min: 1, max: 5, integer: true })
    checkNumber(values, { id: 'coverage', label: 'Coverage per litre', type: 'number' }, issues, { exclusiveMin: 0, max: 30 })
    const op = toNumber(values.openings || '0')
    if (!Number.isFinite(op) || op < 0) issues.push(issue('openings', 'Openings area must be zero or more.'))
    return issues
  },
  calculate(values) {
    const L = num(values, 'length'), W = num(values, 'width'), H = num(values, 'height')
    const openings = toNumber(values.openings || '0') || 0
    const coats = Math.round(num(values, 'coats'))
    const coverage = num(values, 'coverage')
    const ceiling = str(values, 'ceiling', 'no') === 'yes'
    const wallArea = 2 * (L + W) * H
    const ceilingArea = ceiling ? L * W : 0
    const paintable = Math.max(0, wallArea + ceilingArea - openings)
    const litres = (paintable * coats) / coverage
    const withWastage = litres * 1.1
    return {
      primary: { label: 'Paint required', value: fmt(litres, 1) + ' litres' },
      rows: [
        { label: 'Wall area', value: fmt(wallArea, 2) + ' m²' },
        ...(ceiling ? [{ label: 'Ceiling area', value: fmt(ceilingArea, 2) + ' m²' }] : []),
        { label: 'Openings excluded', value: fmt(openings, 2) + ' m²' },
        { label: 'Paintable area', value: fmt(paintable, 2) + ' m²' },
        { label: 'Coats', value: String(coats) },
        { label: 'Paint required', value: fmt(litres, 1) + ' litres' },
        { label: 'With 10% wastage buffer', value: fmt(withWastage, 1) + ' litres' },
        { label: '4-litre cans to buy', value: String(Math.ceil(withWastage / 4)) + ' cans' },
        { label: '1-litre tins to buy', value: String(Math.ceil(withWastage)) + ' tins' },
      ],
      note: 'Coverage depends on the paint, the surface and the method. New plaster absorbs more, so add 10–20% for a first coat on fresh walls. Primer is a separate product and is not counted.',
    }
  },
  example: { values: { length: '4', width: '3.5', height: '2.8', openings: '4.5', coats: '2', coverage: '10', ceiling: 'no' }, caption: 'A 4 m × 3.5 m room, 2.8 m high, with 4.5 m² of doors and windows' },
  content: [
    { heading: 'Measuring a room for paint', body: 'Measure the perimeter of the room (twice the length plus twice the width) and multiply by the wall height to get the gross wall area. Subtract the area of doors and windows — a standard door is about 1.9 m² and a window 1.5–2 m². Add the ceiling if it is being painted too.' },
    { heading: 'Coats and coverage', body: 'Two coats are standard for a good finish; a colour change or fresh plaster may need three. Coverage is printed on the tin as square metres per litre, usually 10–13 for emulsion. Divide the total area for all coats by the coverage to get litres, then round up to the can sizes sold.' },
  ],
  faqs: [
    { q: 'How much paint do I need for a 4 m × 3.5 m room?', a: 'With 2.8 m walls, two coats and 10 m² per litre, about 8.4 litres before openings — 7.5 litres after excluding 4.5 m² of doors and windows.' },
    { q: 'Should I add extra for wastage?', a: 'Yes. A 10% buffer covers spillage, roller absorption and touch-ups, and fresh plaster can absorb noticeably more.' },
    { q: 'Does this include primer?', a: 'No. Primer and putty are separate products with their own coverage rates.' },
  ],
  related: ['tile-calculator', 'area-converter', 'concrete-calculator'],
  popular: true,
}

const tile: CalculatorDef = {
  id: 'tile',
  slug: 'tile-calculator',
  name: 'Tile Calculator',
  category: 'construction',
  shortDescription: 'Number of tiles and boxes for a floor or wall.',
  description: 'Calculate how many floor or wall tiles you need from the room size, tile size and wastage allowance, plus boxes required.',
  keywords: ['tile calculator', 'how many tiles do i need', 'floor tile calculator', 'tiles per box'],
  icon: 'Grid3x3',
  formula: [
    'Floor area = length × width',
    'Tile area = tile length × tile width',
    'Tiles = floor area ÷ tile area × (1 + wastage ÷ 100)',
  ],
  variables: [
    { symbol: 'wastage', meaning: 'Extra tiles for cuts and breakage, typically 10%' },
  ],
  fields: [
    { id: 'roomLength', label: 'Room length', type: 'number', unit: 'm', min: 0.1, max: 100, step: 0.01, placeholder: 'e.g. 4' },
    { id: 'roomWidth', label: 'Room width', type: 'number', unit: 'm', min: 0.1, max: 100, step: 0.01, placeholder: 'e.g. 3' },
    { id: 'tileLength', label: 'Tile length', type: 'number', unit: 'cm', min: 1, max: 300, step: 0.1, placeholder: 'e.g. 60' },
    { id: 'tileWidth', label: 'Tile width', type: 'number', unit: 'cm', min: 1, max: 300, step: 0.1, placeholder: 'e.g. 60' },
    { id: 'wastage', label: 'Wastage allowance', type: 'number', unit: '%', min: 0, max: 30, step: 1, defaultValue: '10' },
    { id: 'perBox', label: 'Tiles per box', type: 'number', unit: 'tiles', min: 1, max: 100, step: 1, defaultValue: '4', required: false },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'roomLength', label: 'Room length', type: 'number' }, issues, { exclusiveMin: 0, max: 100 })
    checkNumber(values, { id: 'roomWidth', label: 'Room width', type: 'number' }, issues, { exclusiveMin: 0, max: 100 })
    checkNumber(values, { id: 'tileLength', label: 'Tile length', type: 'number' }, issues, { exclusiveMin: 0, max: 300 })
    checkNumber(values, { id: 'tileWidth', label: 'Tile width', type: 'number' }, issues, { exclusiveMin: 0, max: 300 })
    checkNumber(values, { id: 'wastage', label: 'Wastage allowance', type: 'number' }, issues, { min: 0, max: 30 })
    const pb = toNumber(values.perBox || '4')
    if (!Number.isFinite(pb) || pb < 1) issues.push(issue('perBox', 'Tiles per box must be at least 1.'))
    return issues
  },
  calculate(values) {
    const rl = num(values, 'roomLength'), rw = num(values, 'roomWidth')
    const tl = num(values, 'tileLength') / 100, tw = num(values, 'tileWidth') / 100
    const wastage = num(values, 'wastage')
    const perBox = Math.max(1, Math.round(toNumber(values.perBox || '4') || 4))
    const area = rl * rw
    const tileArea = tl * tw
    const tilesExact = area / tileArea
    const tiles = Math.ceil(tilesExact * (1 + wastage / 100))
    const boxes = Math.ceil(tiles / perBox)
    return {
      primary: { label: 'Tiles to buy', value: String(tiles) + ' tiles' },
      rows: [
        { label: 'Room area', value: fmt(area, 2) + ' m²' },
        { label: 'Area per tile', value: fmt(tileArea, 4) + ' m² (' + fmt(tileArea * 10000, 0) + ' cm²)' },
        { label: 'Tiles needed without wastage', value: fmt(tilesExact, 2) },
        { label: 'Wastage allowance', value: fmt(wastage, 0) + '%' },
        { label: 'Tiles to buy', value: String(tiles) },
        { label: 'Boxes to buy', value: String(boxes) + ' boxes of ' + perBox },
        { label: 'Tiles you will have', value: String(boxes * perBox) },
      ],
      note: 'Wastage covers cutting at edges and breakage. Rooms with many corners, diagonal layouts or large-format tiles usually need 10–15%; a plain rectangular room may need only 5–10%.',
    }
  },
  example: { values: { roomLength: '4', roomWidth: '3', tileLength: '60', tileWidth: '60', wastage: '10', perBox: '4' }, caption: 'A 4 m × 3 m floor with 60 cm square tiles' },
  content: [
    { heading: 'Counting tiles the right way', body: 'Divide the floor area by the area of one tile to get the exact number, then add a wastage allowance. Round up to whole tiles and whole boxes — you cannot buy part of a tile, and the same dye lot matters for replacements later.' },
    { heading: 'Grout lines and skirting', body: 'This estimate uses tile size without adding grout lines, which slightly reduces the true count. Skirting along the walls is a separate strip and is not included; measure its length and add about 10% if you plan to tile it.' },
  ],
  faqs: [
    { q: 'How many 60 cm tiles fit in a 4 m × 3 m room?', a: 'The floor is 12 m² and each tile is 0.36 m², so 33.33 tiles exactly. With 10% wastage, buy 37 tiles.' },
    { q: 'How much wastage should I add?', a: '10% is typical. Use 15% for diagonal layouts, large tiles or rooms with many corners.' },
    { q: 'Does the calculator include grout and adhesive?', a: 'No. Grout and adhesive are estimated separately, based on the tile thickness and joint width.' },
  ],
  related: ['paint-calculator', 'area-converter', 'concrete-calculator'],
  popular: true,
}

const concrete: CalculatorDef = {
  id: 'concrete',
  slug: 'concrete-calculator',
  name: 'Concrete Calculator (Cement, Sand, Aggregate)',
  category: 'construction',
  shortDescription: 'Concrete volume and the cement, sand and aggregate it needs.',
  description: 'Calculate the volume of concrete for a slab, footing or column and the cement bags, sand and aggregate required for the chosen mix grade.',
  keywords: ['concrete calculator', 'cement sand aggregate calculator', 'concrete volume calculator', 'cement bags for slab', 'm20 concrete ratio'],
  icon: 'Box',
  formula: [
    'Wet volume = length × width × thickness',
    'Dry volume = wet volume × 1.54',
    'Cement = dry volume × (1 ÷ sum of ratio) × 1440 kg per m³ ÷ 50 kg per bag',
    'Sand = dry volume × (sand parts ÷ sum), Aggregate = dry volume × (aggregate parts ÷ sum)',
  ],
  variables: [
    { symbol: '1.54', meaning: 'Dry-volume factor for converting wet concrete to dry material' },
    { symbol: '1440 kg/m³', meaning: 'Bulk density of cement; one bag is 50 kg' },
  ],
  fields: [
    { id: 'length', label: 'Length', type: 'number', unit: 'm', min: 0.05, max: 200, step: 0.05, placeholder: 'e.g. 5' },
    { id: 'width', label: 'Width', type: 'number', unit: 'm', min: 0.05, max: 200, step: 0.05, placeholder: 'e.g. 4' },
    { id: 'thickness', label: 'Thickness / depth', type: 'number', unit: 'm', min: 0.01, max: 5, step: 0.01, defaultValue: '0.15', placeholder: 'e.g. 0.15' },
    {
      id: 'grade', label: 'Concrete grade (mix ratio)', type: 'select', fullWidth: true, defaultValue: 'm20',
      options: [
        { value: 'm10', label: 'M10 — 1 : 3 : 6' },
        { value: 'm15', label: 'M15 — 1 : 2 : 4' },
        { value: 'm20', label: 'M20 — 1 : 1.5 : 3' },
        { value: 'm25', label: 'M25 — 1 : 1 : 2' },
      ],
    },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'length', label: 'Length', type: 'number' }, issues, { exclusiveMin: 0, max: 200 })
    checkNumber(values, { id: 'width', label: 'Width', type: 'number' }, issues, { exclusiveMin: 0, max: 200 })
    checkNumber(values, { id: 'thickness', label: 'Thickness', type: 'number' }, issues, { exclusiveMin: 0, max: 5 })
    return issues
  },
  calculate(values) {
    const L = num(values, 'length'), W = num(values, 'width'), T = num(values, 'thickness')
    const ratios: Record<string, [number, number, number]> = { m10: [1, 3, 6], m15: [1, 2, 4], m20: [1, 1.5, 3], m25: [1, 1, 2] }
    const names: Record<string, string> = { m10: 'M10 (1:3:6)', m15: 'M15 (1:2:4)', m20: 'M20 (1:1.5:3)', m25: 'M25 (1:1:2)' }
    const key = str(values, 'grade', 'm20')
    const [c, s, a] = ratios[key] ?? ratios.m20
    const sum = c + s + a
    const wet = L * W * T
    const dry = wet * 1.54
    const cementVol = (dry * c) / sum
    const cementKg = cementVol * 1440
    const bags = cementKg / 50
    const sandVol = (dry * s) / sum
    const aggVol = (dry * a) / sum
    return {
      primary: { label: 'Wet concrete volume', value: fmt(wet, 2) + ' m³' },
      rows: [
        { label: 'Wet concrete volume', value: fmt(wet, 2) + ' m³' },
        { label: 'Dry volume (× 1.54)', value: fmt(dry, 2) + ' m³' },
        { label: 'Concrete grade', value: names[key] ?? names.m20 },
        { label: 'Cement', value: Math.ceil(bags) + ' bags (50 kg)' },
        { label: 'Cement weight', value: fmt(cementKg, 0) + ' kg' },
        { label: 'Sand', value: fmt(sandVol, 2) + ' m³ (' + fmt(sandVol * 1600, 0) + ' kg approx.)' },
        { label: 'Coarse aggregate', value: fmt(aggVol, 2) + ' m³ (' + fmt(aggVol * 1500, 0) + ' kg approx.)' },
        { label: 'Water (approx., w/c 0.5)', value: fmt(cementKg * 0.5, 0) + ' litres' },
      ],
      note: 'Dry volume is taken as 1.54 × wet volume to account for voids in sand and aggregate. Sand is assumed at 1,600 kg/m³ and aggregate at 1,500 kg/m³. Order 5–10% extra material for spillage.',
    }
  },
  example: { values: { length: '5', width: '4', thickness: '0.15', grade: 'm20' }, caption: 'A 5 m × 4 m slab, 150 mm thick, in M20 concrete' },
  content: [
    { heading: 'Why dry volume is larger', body: 'Concrete is ordered as a wet mix, but cement, sand and aggregate are bought dry. Sand and aggregate particles have air voids between them, so the dry materials that make 1 m³ of wet concrete occupy about 1.54 m³ when loose. That factor is the standard rule of thumb used on site.' },
    { heading: 'Choosing a grade', body: 'M20 (1:1.5:3) is the default for residential slabs, footings and columns. M15 is used for lean concrete and levelling courses, M25 for heavier structural work. Higher grades need more cement and give more strength. For anything structural, follow the mix design and reinforcement specified by a structural engineer.' },
  ],
  faqs: [
    { q: 'How many cement bags are needed for 1 m³ of M20 concrete?', a: 'About 403 kg, which is 8.06 bags of 50 kg — buy 9 bags to be safe. Dry volume is 1.54 m³ and cement is 1/5.5 of that, about 0.28 m³.' },
    { q: 'How much concrete does a 5 m × 4 m × 150 mm slab need?', a: '3 m³ of wet concrete.' },
    { q: 'What is the water-cement ratio?', a: 'Usually 0.4 to 0.5 for structural concrete. This calculator shows water at 0.5 as an approximate guide.' },
  ],
  related: ['bricks-calculator', 'tile-calculator', 'density-calculator', 'volume-converter'],
  popular: true,
  featured: true,
}

const bricks: CalculatorDef = {
  id: 'bricks',
  slug: 'bricks-calculator',
  name: 'Brick Calculator',
  category: 'construction',
  shortDescription: 'Number of bricks, cement and sand for a brick wall.',
  description: 'Estimate the number of standard bricks and the cement and sand needed to build a brick wall of a given size and thickness.',
  keywords: ['brick calculator', 'how many bricks do i need', 'brick wall calculator', 'bricks per square metre'],
  icon: 'BrickWall',
  formula: [
    'Wall volume = length × height × thickness',
    'Bricks = wall volume ÷ 0.002 m³ (brick 190×90×90 mm with 10 mm mortar)',
    'Mortar = wall volume − bricks × 0.001539 m³, dry mortar = mortar × 1.33',
  ],
  variables: [
    { symbol: '0.002 m³', meaning: 'Volume of one brick with mortar joints' },
    { symbol: '1.33', meaning: 'Dry-volume factor for mortar' },
  ],
  fields: [
    { id: 'length', label: 'Wall length', type: 'number', unit: 'm', min: 0.1, max: 200, step: 0.1, placeholder: 'e.g. 5' },
    { id: 'height', label: 'Wall height', type: 'number', unit: 'm', min: 0.1, max: 20, step: 0.1, placeholder: 'e.g. 3' },
    {
      id: 'thickness', label: 'Wall thickness', type: 'select', fullWidth: true, defaultValue: '0.23',
      options: [
        { value: '0.115', label: 'Half brick (115 mm)' },
        { value: '0.23', label: 'Full brick (230 mm)' },
        { value: '0.345', label: 'One and a half brick (345 mm)' },
      ],
    },
    {
      id: 'mortarRatio', label: 'Mortar mix', type: 'select', defaultValue: '6',
      options: [
        { value: '4', label: '1 : 4 (strong)' },
        { value: '6', label: '1 : 6 (standard)' },
      ],
    },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'length', label: 'Wall length', type: 'number' }, issues, { exclusiveMin: 0, max: 200 })
    checkNumber(values, { id: 'height', label: 'Wall height', type: 'number' }, issues, { exclusiveMin: 0, max: 20 })
    return issues
  },
  calculate(values) {
    const L = num(values, 'length'), H = num(values, 'height')
    const T = Number(str(values, 'thickness', '0.23'))
    const mix = Number(str(values, 'mortarRatio', '6'))
    const vol = L * H * T
    const brickWithMortar = 0.2 * 0.1 * 0.1 // 0.002 m³
    const brickOnly = 0.19 * 0.09 * 0.09 // 0.001539 m³
    const bricks = vol / brickWithMortar
    const mortarWet = vol - bricks * brickOnly
    const mortarDry = mortarWet * 1.33
    const cementVol = mortarDry / (1 + mix)
    const cementKg = cementVol * 1440
    const sandVol = mortarDry - cementVol
    return {
      primary: { label: 'Bricks required', value: Math.ceil(bricks).toLocaleString('en-IN') + ' bricks' },
      rows: [
        { label: 'Wall volume', value: fmt(vol, 2) + ' m³' },
        { label: 'Bricks required', value: Math.ceil(bricks).toLocaleString('en-IN') },
        { label: 'Bricks with 5% wastage', value: Math.ceil(bricks * 1.05).toLocaleString('en-IN') },
        { label: 'Wet mortar volume', value: fmt(mortarWet, 3) + ' m³' },
        { label: 'Cement (1 : ' + mix + ')', value: Math.ceil(cementKg / 50) + ' bags (50 kg)' },
        { label: 'Sand', value: fmt(sandVol, 3) + ' m³ (' + fmt(sandVol * 1600, 0) + ' kg approx.)' },
      ],
      note: 'Based on a standard modular brick of 190 × 90 × 90 mm laid with 10 mm mortar joints, which needs 500 bricks per cubic metre of brickwork. Add 5% for breakage; openings such as doors and windows should be deducted from the wall area first.',
    }
  },
  example: { values: { length: '5', height: '3', thickness: '0.23', mortarRatio: '6' }, caption: 'A 5 m long, 3 m high full-brick wall' },
  content: [
    { heading: 'Bricks per cubic metre', body: 'A standard Indian modular brick is 190 × 90 × 90 mm. With a 10 mm mortar joint it occupies 200 × 100 × 100 mm, which is 0.002 m³. That gives 500 bricks per cubic metre of brickwork, the figure most site estimates use. A half-brick wall (115 mm) uses about 250 bricks per square metre of wall.' },
    { heading: 'Mortar and openings', body: 'The mortar fills the gaps between bricks: it is the wall volume minus the volume of the bricks themselves, increased by about a third to allow for the dry sand volume. Remember to deduct doors and windows from the wall area before calculating, and add a small wastage margin for broken bricks.' },
  ],
  faqs: [
    { q: 'How many bricks in 1 cubic metre?', a: 'About 500 standard bricks including mortar joints.' },
    { q: 'How many bricks are needed for a 10 m × 3 m wall, 230 mm thick?', a: 'The wall is 6.9 m³, so about 3,450 bricks.' },
    { q: 'What is the standard brick size in India?', a: 'The modular brick is 190 × 90 × 90 mm. Traditional bricks are 230 × 110 × 70 mm.' },
  ],
  related: ['concrete-calculator', 'paint-calculator', 'tile-calculator'],
}

const areaCalc: CalculatorDef = {
  id: 'area',
  slug: 'area-calculator',
  name: 'Area Calculator (Shapes)',
  category: 'construction',
  shortDescription: 'Area and perimeter of rectangles, circles, triangles and trapeziums.',
  description: 'Calculate the area and perimeter of a rectangle, square, circle, triangle or trapezium from their dimensions.',
  keywords: ['area calculator', 'area of a rectangle', 'area of a circle', 'triangle area calculator', 'trapezium area'],
  icon: 'Shapes',
  formula: [
    'Rectangle: A = l × w,  P = 2(l + w)',
    'Circle: A = πr²,  C = 2πr',
    'Triangle: A = ½ × base × height',
    'Trapezium: A = ½ × (a + b) × h',
  ],
  variables: [
    { symbol: 'π', meaning: 'Pi, approximately 3.14159265' },
  ],
  fields: [
    {
      id: 'shape', label: 'Shape', type: 'select', fullWidth: true, defaultValue: 'rectangle',
      options: [
        { value: 'rectangle', label: 'Rectangle / square' },
        { value: 'circle', label: 'Circle' },
        { value: 'triangle', label: 'Triangle' },
        { value: 'trapezium', label: 'Trapezium' },
      ],
    },
    { id: 'length', label: 'Length', type: 'number', unit: 'm', min: 0, step: 0.01, placeholder: 'e.g. 5', showIf: { field: 'shape', equals: ['rectangle'] } },
    { id: 'width', label: 'Width', type: 'number', unit: 'm', min: 0, step: 0.01, placeholder: 'e.g. 4', showIf: { field: 'shape', equals: ['rectangle'] } },
    { id: 'radius', label: 'Radius', type: 'number', unit: 'm', min: 0, step: 0.01, placeholder: 'e.g. 2', showIf: { field: 'shape', equals: ['circle'] } },
    { id: 'base', label: 'Base', type: 'number', unit: 'm', min: 0, step: 0.01, placeholder: 'e.g. 6', showIf: { field: 'shape', equals: ['triangle'] } },
    { id: 'height', label: 'Height', type: 'number', unit: 'm', min: 0, step: 0.01, placeholder: 'e.g. 4', showIf: { field: 'shape', equals: ['triangle', 'trapezium'] } },
    { id: 'sideA', label: 'Parallel side a', type: 'number', unit: 'm', min: 0, step: 0.01, placeholder: 'e.g. 5', showIf: { field: 'shape', equals: ['trapezium'] } },
    { id: 'sideB', label: 'Parallel side b', type: 'number', unit: 'm', min: 0, step: 0.01, placeholder: 'e.g. 8', showIf: { field: 'shape', equals: ['trapezium'] } },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    const shape = str(values, 'shape', 'rectangle')
    const need: Record<string, [string, string][]> = {
      rectangle: [['length', 'Length'], ['width', 'Width']],
      circle: [['radius', 'Radius']],
      triangle: [['base', 'Base'], ['height', 'Height']],
      trapezium: [['sideA', 'Parallel side a'], ['sideB', 'Parallel side b'], ['height', 'Height']],
    }
    for (const [id, label] of need[shape] ?? need.rectangle) {
      checkNumber(values, { id, label, type: 'number' }, issues, { exclusiveMin: 0, max: 1e9 })
    }
    return issues
  },
  calculate(values) {
    const shape = str(values, 'shape', 'rectangle')
    const rows: { label: string; value: string }[] = []
    let area = 0
    let perimeter: number | null = null
    if (shape === 'rectangle') {
      const l = num(values, 'length'), w = num(values, 'width')
      area = l * w
      perimeter = 2 * (l + w)
      rows.push({ label: 'Length', value: fmt(l, 3) + ' m' }, { label: 'Width', value: fmt(w, 3) + ' m' }, { label: 'Diagonal', value: fmt(Math.hypot(l, w), 3) + ' m' })
    } else if (shape === 'circle') {
      const r = num(values, 'radius')
      area = Math.PI * r * r
      perimeter = 2 * Math.PI * r
      rows.push({ label: 'Radius', value: fmt(r, 3) + ' m' }, { label: 'Diameter', value: fmt(2 * r, 3) + ' m' }, { label: 'Circumference', value: fmt(perimeter, 3) + ' m' })
    } else if (shape === 'triangle') {
      const b = num(values, 'base'), h = num(values, 'height')
      area = 0.5 * b * h
      rows.push({ label: 'Base', value: fmt(b, 3) + ' m' }, { label: 'Height', value: fmt(h, 3) + ' m' })
    } else {
      const a = num(values, 'sideA'), b = num(values, 'sideB'), h = num(values, 'height')
      area = 0.5 * (a + b) * h
      rows.push({ label: 'Parallel side a', value: fmt(a, 3) + ' m' }, { label: 'Parallel side b', value: fmt(b, 3) + ' m' }, { label: 'Height', value: fmt(h, 3) + ' m' })
    }
    return {
      primary: { label: 'Area', value: fmt(area, 3) + ' m²' },
      rows: [
        ...rows,
        { label: 'Area', value: fmt(area, 3) + ' m²' },
        { label: 'Area in square feet', value: fmt(area * 10.7639, 2) + ' sq ft' },
        { label: 'Area in square centimetres', value: fmt(area * 10000, 0) + ' cm²' },
        ...(perimeter !== null ? [{ label: 'Perimeter', value: fmt(perimeter, 3) + ' m' }] : []),
      ],
      note: shape === 'triangle'
        ? 'Area = ½ × base × height, where height is perpendicular to the base. Perimeter is not shown because the other two sides are not entered.'
        : 'All dimensions are in metres. Use the area converter to change to square feet, acres or hectares.',
    }
  },
  example: { values: { shape: 'rectangle', length: '5', width: '4' }, caption: 'A 5 m × 4 m rectangular floor' },
  content: [
    { heading: 'Choosing the right formula', body: 'Rectangles and squares use length × width. A circle uses πr², where r is the radius (half the diameter). A triangle uses half the base times the perpendicular height, not the slant side. A trapezium, common for plots and driveways, uses half the sum of its parallel sides times the height between them.' },
    { heading: 'From area to materials', body: 'Once you have the area in square metres, multiply by the number of coats or layers to estimate paint, tiles or flooring. Convert with the area converter if a shop quotes in square feet: 1 m² = 10.7639 sq ft.' },
  ],
  faqs: [
    { q: 'How do I find the area of a circle?', a: 'Multiply pi (about 3.14159) by the radius squared. A circle of radius 2 m has an area of about 12.57 m².' },
    { q: 'What is the area of a triangle with base 6 m and height 4 m?', a: '½ × 6 × 4 = 12 m².' },
    { q: 'How do I convert square metres to square feet?', a: 'Multiply by 10.7639. 20 m² is about 215.28 sq ft.' },
  ],
  related: ['area-converter', 'tile-calculator', 'paint-calculator'],
}

export const constructionCalculators: CalculatorDef[] = [paint, tile, concrete, bricks, areaCalc]
