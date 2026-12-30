import type { CalculatorDef, ValidationIssue } from '../../types/calculator'
import { fmt, round, toNumber } from '../../lib/num'
import { checkNumber, issue, num, str } from '../../lib/validate'

const bmi: CalculatorDef = {
  id: 'bmi',
  slug: 'bmi-calculator',
  name: 'BMI Calculator',
  category: 'science',
  shortDescription: 'Body mass index with WHO category and healthy weight range.',
  description: 'Calculate body mass index from height and weight, see your WHO weight category and your healthy weight range.',
  keywords: ['bmi calculator', 'body mass index', 'bmi for adults', 'healthy weight calculator'],
  icon: 'HeartPulse',
  formula: ['BMI = weight (kg) ÷ height (m)²', 'Healthy weight range = 18.5 to 24.9 × height (m)²'],
  variables: [
    { symbol: 'weight', meaning: 'Body weight in kilograms' },
    { symbol: 'height', meaning: 'Height in metres' },
  ],
  fields: [
    { id: 'weight', label: 'Weight', type: 'number', unit: 'kg', min: 2, max: 500, step: 0.1, placeholder: 'e.g. 70' },
    { id: 'height', label: 'Height', type: 'number', unit: 'cm', min: 50, max: 260, step: 0.5, placeholder: 'e.g. 170' },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'weight', label: 'Weight', type: 'number' }, issues, { min: 2, max: 500 })
    checkNumber(values, { id: 'height', label: 'Height', type: 'number' }, issues, { min: 50, max: 260 })
    return issues
  },
  calculate(values) {
    const weight = num(values, 'weight')
    const heightCm = num(values, 'height')
    const h = heightCm / 100
    const value = weight / (h * h)
    const category =
      value < 16 ? 'Severe thinness' :
      value < 18.5 ? 'Underweight' :
      value < 25 ? 'Normal weight' :
      value < 30 ? 'Overweight' :
      value < 35 ? 'Obesity class I' :
      value < 40 ? 'Obesity class II' : 'Obesity class III'
    const low = 18.5 * h * h
    const high = 24.9 * h * h
    const indianHigh = 22.9 * h * h
    return {
      primary: { label: 'Body Mass Index', value: fmt(value, 1) + ' kg/m²', note: category },
      rows: [
        { label: 'BMI', value: fmt(value, 1) + ' kg/m²' },
        { label: 'WHO category', value: category },
        { label: 'Healthy weight range (WHO)', value: `${fmt(low, 1)} – ${fmt(high, 1)} kg` },
        { label: 'Healthy range for Indian adults (up to BMI 22.9)', value: `${fmt(low, 1)} – ${fmt(indianHigh, 1)} kg` },
        { label: 'Weight to reach BMI 24.9', value: fmt(high, 1) + ' kg' },
        { label: 'Height', value: fmt(heightCm, 1) + ' cm (' + fmt(heightCm / 30.48, 2) + ' ft)' },
      ],
      note: 'WHO classifies adults as underweight below 18.5, normal 18.5–24.9, overweight 25–29.9 and obese 30 or above. Indian guidelines (Ministry of Health) treat BMI 23 or above as overweight for Asian Indians, so the lower range is shown too.',
    }
  },
  example: { values: { weight: '70', height: '170' }, caption: 'A 70 kg adult who is 170 cm tall' },
  content: [
    { heading: 'What BMI measures', body: 'BMI compares weight to height using a single number. It is a screening tool, not a diagnosis: it does not distinguish muscle from fat, so athletes often score as overweight. It also does not reflect where fat is stored, and fat around the abdomen carries more risk than fat elsewhere.' },
    { heading: 'BMI for Indian adults', body: 'The WHO cut-offs were derived from mostly Western populations. Indian health guidelines use a lower overweight threshold of 23 kg/m² and obesity at 25 kg/m² for Asian Indians, because risk of diabetes and heart disease rises at a lower BMI. Both ranges are shown so you can discuss the right target with your doctor.' },
    { heading: 'Limits of the result', body: 'BMI is not suitable for children and teenagers (they use age-specific growth charts), pregnant women, older adults with reduced muscle mass, or very muscular people. Waist circumference and a doctor\'s assessment give a fuller picture.' },
  ],
  faqs: [
    { q: 'What is a healthy BMI?', a: 'For adults the WHO normal range is 18.5 to 24.9. For Asian Indians, 18.5 to 22.9 is often used because risk rises earlier.' },
    { q: 'How do I calculate BMI from height and weight?', a: 'Divide weight in kilograms by the square of height in metres. 70 kg at 1.70 m is 70 ÷ 2.89 = 24.2.' },
    { q: 'Is BMI accurate for athletes?', a: 'No. Muscle is denser than fat, so a muscular person can have a high BMI without excess body fat. Body composition measures are better for them.' },
  ],
  related: ['calorie-calculator', 'weight-converter', 'length-converter'],
  disclaimer: 'This is a screening estimate, not a medical diagnosis. Talk to a qualified doctor or dietitian about your weight and health.',
  popular: true,
  featured: true,
}

const calorie: CalculatorDef = {
  id: 'calorie',
  slug: 'calorie-calculator',
  name: 'Calorie Calculator (BMR and TDEE)',
  category: 'science',
  shortDescription: 'Daily calorie needs from the Mifflin-St Jeor equation.',
  description: 'Calculate basal metabolic rate and daily calorie needs (TDEE) using the Mifflin-St Jeor equation and your activity level.',
  keywords: ['calorie calculator', 'bmr calculator', 'tdee calculator', 'daily calorie needs', 'mifflin st jeor'],
  icon: 'Flame',
  formula: [
    'Men: BMR = 10 × weight(kg) + 6.25 × height(cm) − 5 × age + 5',
    'Women: BMR = 10 × weight(kg) + 6.25 × height(cm) − 5 × age − 161',
    'TDEE = BMR × activity factor (1.2 to 1.9)',
  ],
  variables: [
    { symbol: 'BMR', meaning: 'Basal metabolic rate — calories burned at complete rest' },
    { symbol: 'TDEE', meaning: 'Total daily energy expenditure including activity' },
  ],
  fields: [
    { id: 'sex', label: 'Sex', type: 'select', defaultValue: 'male', options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }] },
    { id: 'age', label: 'Age', type: 'number', unit: 'years', min: 15, max: 100, step: 1, placeholder: 'e.g. 30' },
    { id: 'weight', label: 'Weight', type: 'number', unit: 'kg', min: 25, max: 300, step: 0.1, placeholder: 'e.g. 70' },
    { id: 'height', label: 'Height', type: 'number', unit: 'cm', min: 100, max: 250, step: 0.5, placeholder: 'e.g. 170' },
    {
      id: 'activity', label: 'Activity level', type: 'select', fullWidth: true, defaultValue: 'moderate',
      options: [
        { value: 'sedentary', label: 'Sedentary — desk job, little exercise (× 1.2)' },
        { value: 'light', label: 'Light — exercise 1–3 days a week (× 1.375)' },
        { value: 'moderate', label: 'Moderate — exercise 3–5 days a week (× 1.55)' },
        { value: 'active', label: 'Active — exercise 6–7 days a week (× 1.725)' },
        { value: 'very', label: 'Very active — physical job or twice-daily training (× 1.9)' },
      ],
    },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'age', label: 'Age', type: 'number' }, issues, { min: 15, max: 100 })
    checkNumber(values, { id: 'weight', label: 'Weight', type: 'number' }, issues, { min: 25, max: 300 })
    checkNumber(values, { id: 'height', label: 'Height', type: 'number' }, issues, { min: 100, max: 250 })
    return issues
  },
  calculate(values) {
    const sex = str(values, 'sex', 'male')
    const age = num(values, 'age')
    const w = num(values, 'weight')
    const h = num(values, 'height')
    const bmr = 10 * w + 6.25 * h - 5 * age + (sex === 'male' ? 5 : -161)
    const factors: Record<string, number> = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very: 1.9 }
    const labels: Record<string, string> = { sedentary: 'Sedentary', light: 'Lightly active', moderate: 'Moderately active', active: 'Very active', very: 'Extra active' }
    const key = str(values, 'activity', 'moderate')
    const factor = factors[key] ?? 1.55
    const tdee = bmr * factor
    return {
      primary: { label: 'Calories to maintain your weight', value: fmt(tdee, 0) + ' kcal/day' },
      rows: [
        { label: 'BMR (at complete rest)', value: fmt(bmr, 0) + ' kcal/day' },
        { label: 'Activity level', value: `${labels[key]} (× ${factor})` },
        { label: 'TDEE — maintain weight', value: fmt(tdee, 0) + ' kcal/day' },
        { label: 'Mild weight loss (0.25 kg/week)', value: fmt(Math.max(bmr, tdee - 275), 0) + ' kcal/day' },
        { label: 'Weight loss (0.5 kg/week)', value: fmt(Math.max(bmr, tdee - 550), 0) + ' kcal/day' },
        { label: 'Weight gain (0.25 kg/week)', value: fmt(tdee + 275, 0) + ' kcal/day' },
        { label: 'Protein target (1.6 g per kg)', value: fmt(w * 1.6, 0) + ' g/day' },
      ],
      note: 'The Mifflin-St Jeor equation estimates resting energy needs for healthy adults. Roughly 7,700 kcal is stored in a kilogram of body fat, which is why a 550 kcal daily deficit is modelled as about 0.5 kg a week. Values are floored at your BMR.',
    }
  },
  example: { values: { sex: 'male', age: '30', weight: '70', height: '170', activity: 'moderate' }, caption: 'A 30-year-old man, 70 kg, 170 cm, moderately active' },
  content: [
    { heading: 'BMR and TDEE', body: 'Your basal metabolic rate is the energy your body uses at complete rest to run organs, breathe and maintain temperature. Multiply it by an activity factor and you get TDEE, the total calories you burn in a day. Eating at your TDEE keeps weight stable; eating below it creates a deficit.' },
    { heading: 'Choosing an activity factor', body: 'Most desk workers overestimate their activity. If you exercise three times a week for 45 minutes but sit the rest of the day, "light" or "moderate" is realistic. Start with a conservative factor and adjust based on how your weight changes over two to three weeks.' },
    { heading: 'What this cannot tell you', body: 'The equation is an estimate; individual metabolism varies by roughly 10%. Thyroid conditions, medication and body composition shift it. Very low intakes below your BMR are not advisable without medical supervision.' },
  ],
  faqs: [
    { q: 'How many calories should I eat to lose weight?', a: 'A deficit of about 500 kcal a day from your TDEE is a common starting point for roughly 0.5 kg a week. Do not go below your BMR without medical advice.' },
    { q: 'Which equation does this use?', a: 'The Mifflin-St Jeor equation, which is considered the most accurate simple estimate for healthy adults and is used by the Academy of Nutrition and Dietetics.' },
    { q: 'Is TDEE the same as calories burned?', a: 'Yes. TDEE is the total energy you burn in a day, including rest, activity and digestion.' },
  ],
  related: ['bmi-calculator', 'weight-converter', 'percentage-calculator'],
  disclaimer: 'This is a general estimate for healthy adults, not personalised medical or nutrition advice. Consult a doctor or registered dietitian before changing your diet.',
  popular: true,
}

const ohm: CalculatorDef = {
  id: 'ohms-law',
  slug: 'ohms-law-calculator',
  name: "Ohm's Law Calculator",
  category: 'science',
  shortDescription: 'Voltage, current, resistance and power — enter any two.',
  description: "Calculate voltage, current, resistance and electrical power from any two known values using Ohm's law.",
  keywords: ["ohm's law calculator", 'voltage current resistance calculator', 'electrical power calculator', 'v=ir calculator'],
  icon: 'Zap',
  formula: ['V = I × R', 'I = V ÷ R', 'R = V ÷ I', 'P = V × I = I²R = V² ÷ R'],
  variables: [
    { symbol: 'V', meaning: 'Voltage in volts (V)' },
    { symbol: 'I', meaning: 'Current in amperes (A)' },
    { symbol: 'R', meaning: 'Resistance in ohms (Ω)' },
    { symbol: 'P', meaning: 'Power in watts (W)' },
  ],
  fields: [
    { id: 'voltage', label: 'Voltage', type: 'number', unit: 'V', step: 0.01, min: 0, placeholder: 'leave blank if unknown', required: false },
    { id: 'current', label: 'Current', type: 'number', unit: 'A', step: 0.001, min: 0, placeholder: 'leave blank if unknown', required: false },
    { id: 'resistance', label: 'Resistance', type: 'number', unit: 'Ω', step: 0.1, min: 0, placeholder: 'leave blank if unknown', required: false },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    const filled: string[] = []
    for (const [id, label] of [['voltage', 'Voltage'], ['current', 'Current'], ['resistance', 'Resistance']] as const) {
      const raw = (values[id] ?? '').trim()
      if (raw !== '') {
        const n = toNumber(raw)
        if (!Number.isFinite(n)) issues.push(issue(id, `${label} must be a valid number.`))
        else if (n < 0) issues.push(issue(id, `${label} cannot be negative.`))
        else filled.push(id)
      }
    }
    if (issues.length === 0 && filled.length !== 2) {
      issues.push(issue('voltage', 'Enter exactly two of the three values and leave the third blank.'))
    }
    return issues
  },
  calculate(values) {
    const has = (id: string) => (values[id] ?? '').trim() !== ''
    let V = has('voltage') ? num(values, 'voltage') : NaN
    let I = has('current') ? num(values, 'current') : NaN
    let R = has('resistance') ? num(values, 'resistance') : NaN
    if (!Number.isFinite(V) && Number.isFinite(I) && Number.isFinite(R)) {
      V = I * R
    } else if (!Number.isFinite(I) && Number.isFinite(V) && Number.isFinite(R)) {
      I = R === 0 ? NaN : V / R
    } else if (!Number.isFinite(R) && Number.isFinite(V) && Number.isFinite(I)) {
      R = I === 0 ? NaN : V / I
    }
    const P = Number.isFinite(V) && Number.isFinite(I) ? V * I : NaN
    return {
      primary: { label: 'Power', value: Number.isFinite(P) ? fmt(P, 4) + ' W' : '—' },
      rows: [
        { label: 'Voltage (V)', value: fmt(V, 4) + ' V' },
        { label: 'Current (I)', value: fmt(I, 6) + ' A' },
        { label: 'Resistance (R)', value: fmt(R, 4) + ' Ω' },
        { label: 'Power (P)', value: fmt(P, 4) + ' W' },
        { label: 'Current in milliamps', value: fmt(I * 1000, 2) + ' mA' },
        { label: 'Resistance in kilo-ohms', value: fmt(R / 1000, 4) + ' kΩ' },
      ],
      note: 'P = V × I. The two equivalent forms, P = I²R and P = V² ÷ R, give the same answer for a purely resistive circuit.',
    }
  },
  example: { values: { voltage: '230', current: '', resistance: '46' }, caption: 'A 230 V supply across a 46 Ω resistor' },
  content: [
    { heading: "Ohm's law in one line", body: 'Voltage equals current times resistance: V = I × R. Any two of the three determine the third. Power is the rate of energy transfer and follows from the same relation: P = V × I, which can be rewritten as I²R or V²/R depending on which values you know.' },
    { heading: 'Where it is valid', body: "Ohm's law holds exactly for ideal resistors. Real components heat up and change resistance, and semiconductors such as diodes and LEDs are non-linear, so the formula gives only a working estimate there. The relationship still applies to the instantaneous values in most circuit analysis." },
  ],
  faqs: [
    { q: 'How do I find resistance if I know voltage and current?', a: 'Divide voltage by current: R = V ÷ I. A 12 V supply driving 2 A sees 6 Ω.' },
    { q: 'What is the power of a 230 V appliance drawing 5 A?', a: 'P = 230 × 5 = 1,150 W.' },
    { q: 'Can I leave one field blank?', a: 'You must leave exactly one of voltage, current and resistance blank. The calculator solves for it and also shows the power.' },
  ],
  related: ['density-calculator', 'speed-distance-time-calculator', 'molarity-calculator'],
}

const density: CalculatorDef = {
  id: 'density',
  slug: 'density-calculator',
  name: 'Density Calculator',
  category: 'science',
  shortDescription: 'Density from mass and volume, in g/cm³ and kg/m³.',
  description: 'Calculate density from mass and volume, or find mass or volume from the other two, with common material comparisons.',
  keywords: ['density calculator', 'mass volume density', 'density formula', 'kg per cubic metre'],
  icon: 'Atom',
  formula: ['Density ρ = mass ÷ volume', 'Mass = density × volume', 'Volume = mass ÷ density'],
  variables: [
    { symbol: 'ρ', meaning: 'Density' },
    { symbol: 'm', meaning: 'Mass' },
    { symbol: 'V', meaning: 'Volume' },
  ],
  fields: [
    { id: 'mass', label: 'Mass', type: 'number', unit: 'g', min: 0, step: 0.1, placeholder: 'e.g. 500' },
    { id: 'volume', label: 'Volume', type: 'number', unit: 'cm³', min: 0, step: 0.1, placeholder: 'e.g. 250', hint: '1 cm³ = 1 mL' },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'mass', label: 'Mass', type: 'number' }, issues, { min: 0, max: 1e15 })
    checkNumber(values, { id: 'volume', label: 'Volume', type: 'number' }, issues, { exclusiveMin: 0, max: 1e15 })
    return issues
  },
  calculate(values) {
    const m = num(values, 'mass')
    const v = num(values, 'volume')
    const d = m / v // g/cm³
    const kgm3 = d * 1000
    const materials: [string, number][] = [['Air (20 °C)', 0.0012], ['Wood (pine)', 0.5], ['Water', 1], ['Concrete', 2.4], ['Aluminium', 2.7], ['Steel', 7.85], ['Lead', 11.34], ['Gold', 19.3]]
    const nearest = materials.reduce((best, cur) => (Math.abs(Math.log10(cur[1] / d)) < Math.abs(Math.log10(best[1] / d)) ? cur : best))
    return {
      primary: { label: 'Density', value: fmt(d, 4) + ' g/cm³' },
      rows: [
        { label: 'Mass', value: fmt(m, 3) + ' g' },
        { label: 'Volume', value: fmt(v, 3) + ' cm³' },
        { label: 'Density (g/cm³)', value: fmt(d, 4) },
        { label: 'Density (kg/m³)', value: fmt(kgm3, 2) },
        { label: 'Mass per litre', value: fmt(d, 4) + ' kg/L' },
        { label: 'Closest common material', value: `${nearest[0]} (${fmt(nearest[1], 4)} g/cm³)` },
        { label: 'Would it float on water?', value: d < 1 ? 'Yes — less dense than water' : 'No — denser than water' },
      ],
      note: `ρ = ${fmt(m, 3)} g ÷ ${fmt(v, 3)} cm³ = ${fmt(d, 4)} g/cm³ = ${fmt(kgm3, 2)} kg/m³. One g/cm³ equals 1,000 kg/m³.`,
    }
  },
  example: { values: { mass: '500', volume: '250' }, caption: '500 g of material occupying 250 cm³' },
  content: [
    { heading: 'Density in two units', body: 'Density is mass per unit volume. Water has a density of about 1 g/cm³, which is the same as 1,000 kg/m³. Solids and liquids are usually quoted in g/cm³ (or kg/L) and gases in kg/m³, because gas densities are a thousand times smaller.' },
    { heading: 'Why objects float', body: 'An object floats if its average density is less than the density of the fluid it is in. A block of pine (about 0.5 g/cm³) floats on water; the same block of aluminium (2.7 g/cm³) sinks. A steel ship floats because its hull encloses enough air that the overall density is below 1 g/cm³.' },
  ],
  faqs: [
    { q: 'What is the density of water?', a: 'About 1 g/cm³ or 1,000 kg/m³ at 4 °C, and very slightly less at room temperature.' },
    { q: 'How do I calculate density?', a: 'Divide mass by volume. 500 g in 250 cm³ gives 2 g/cm³.' },
    { q: 'What is the difference between density and specific gravity?', a: 'Specific gravity is density divided by the density of water, so it is a pure number. A density of 2 g/cm³ is a specific gravity of 2.' },
  ],
  related: ['weight-converter', 'volume-converter', 'concrete-calculator'],
}

const speedDistanceTime: CalculatorDef = {
  id: 'speed-distance-time',
  slug: 'speed-distance-time-calculator',
  name: 'Speed, Distance and Time Calculator',
  category: 'science',
  shortDescription: 'Solve for speed, distance or time — leave one blank.',
  description: 'Calculate speed, distance or time from the other two values, with a clear unit conversion to km/h, m/s, miles and hours.',
  keywords: ['speed distance time calculator', 'average speed calculator', 'how long will it take', 'distance speed formula'],
  icon: 'Gauge',
  formula: ['Speed = Distance ÷ Time', 'Distance = Speed × Time', 'Time = Distance ÷ Speed'],
  variables: [
    { symbol: 'd', meaning: 'Distance in kilometres' },
    { symbol: 't', meaning: 'Time in hours' },
    { symbol: 's', meaning: 'Speed in kilometres per hour' },
  ],
  fields: [
    { id: 'distance', label: 'Distance', type: 'number', unit: 'km', min: 0, step: 0.1, placeholder: 'leave blank if unknown', required: false },
    { id: 'speed', label: 'Speed', type: 'number', unit: 'km/h', min: 0, step: 0.1, placeholder: 'leave blank if unknown', required: false },
    { id: 'time', label: 'Time', type: 'number', unit: 'hours', min: 0, step: 0.01, placeholder: 'leave blank if unknown', required: false },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    const filled: string[] = []
    for (const [id, label] of [['distance', 'Distance'], ['speed', 'Speed'], ['time', 'Time']] as const) {
      const raw = (values[id] ?? '').trim()
      if (raw !== '') {
        const n = toNumber(raw)
        if (!Number.isFinite(n)) issues.push(issue(id, `${label} must be a valid number.`))
        else if (n < 0) issues.push(issue(id, `${label} cannot be negative.`))
        else filled.push(id)
      }
    }
    if (issues.length === 0 && filled.length !== 2) {
      issues.push(issue('distance', 'Enter exactly two of the three values and leave the third blank.'))
    }
    return issues
  },
  calculate(values) {
    const has = (id: string) => (values[id] ?? '').trim() !== ''
    let d = has('distance') ? num(values, 'distance') : NaN
    let s = has('speed') ? num(values, 'speed') : NaN
    let t = has('time') ? num(values, 'time') : NaN
    // Remember which of the three the user left blank, so the headline reports that one.
    const solvedFor: 'distance' | 'speed' | 'time' = !has('distance') ? 'distance' : !has('speed') ? 'speed' : 'time'
    if (!Number.isFinite(d) && Number.isFinite(s) && Number.isFinite(t)) d = s * t
    else if (!Number.isFinite(s) && Number.isFinite(d) && Number.isFinite(t)) s = t === 0 ? NaN : d / t
    else if (!Number.isFinite(t) && Number.isFinite(d) && Number.isFinite(s)) t = s === 0 ? NaN : d / s
    const hours = Math.floor(t)
    const minutes = Math.round((t - hours) * 60)
    return {
      primary: {
        label: solvedFor === 'speed' ? 'Speed' : solvedFor === 'distance' ? 'Distance' : 'Time',
        value: solvedFor === 'speed' ? fmt(s, 2) + ' km/h' : solvedFor === 'distance' ? fmt(d, 2) + ' km' : `${hours} h ${minutes} min`,
      },
      rows: [
        { label: 'Distance', value: fmt(d, 2) + ' km (' + fmt(d * 0.621371, 2) + ' miles)' },
        { label: 'Speed', value: fmt(s, 2) + ' km/h (' + fmt(s / 3.6, 2) + ' m/s)' },
        { label: 'Time', value: fmt(t, 3) + ' hours = ' + hours + ' h ' + minutes + ' min' },
        { label: 'Time in minutes', value: fmt(t * 60, 1) + ' minutes' },
      ],
      note: 'Speed here is average speed: total distance divided by total time. Stops, traffic and changes of speed do not matter to the average.',
    }
  },
  example: { values: { distance: '120', speed: '', time: '1.5' }, caption: 'Covering 120 km in 1.5 hours' },
  content: [
    { heading: 'The three-way relationship', body: 'Distance, speed and time are linked by d = s × t. Any two of them fix the third. The key is to keep units consistent: if time is in hours and distance in kilometres, speed comes out in kilometres per hour.' },
    { heading: 'Average speed is not the average of speeds', body: 'Driving 60 km/h for half the distance and 120 km/h for the other half gives an average of 80 km/h, not 90, because you spend more time at the slower speed. The correct average is total distance divided by total time.' },
  ],
  faqs: [
    { q: 'How long does it take to travel 120 km at 80 km/h?', a: '1.5 hours, or 1 hour 30 minutes (120 ÷ 80).' },
    { q: 'What is the formula for average speed?', a: 'Average speed = total distance ÷ total time.' },
    { q: 'How do I convert km/h to m/s?', a: 'Divide by 3.6. So 36 km/h is 10 m/s.' },
  ],
  related: ['speed-converter', 'time-converter', 'length-converter'],
}

const molarity: CalculatorDef = {
  id: 'molarity',
  slug: 'molarity-calculator',
  name: 'Molarity Calculator',
  category: 'science',
  shortDescription: 'Moles and molarity from mass, molar mass and volume.',
  description: 'Calculate the number of moles and the molarity of a solution from mass, molar mass and volume in litres.',
  keywords: ['molarity calculator', 'moles calculator', 'molar concentration', 'molar mass calculator'],
  icon: 'FlaskConical',
  formula: ['Moles n = mass ÷ molar mass', 'Molarity M = moles ÷ volume (litres)', 'Mass needed = M × volume × molar mass'],
  variables: [
    { symbol: 'm', meaning: 'Mass of solute in grams' },
    { symbol: 'M_w', meaning: 'Molar mass in g/mol' },
    { symbol: 'V', meaning: 'Volume of solution in litres' },
  ],
  fields: [
    { id: 'mass', label: 'Mass of solute', type: 'number', unit: 'g', min: 0, step: 0.01, placeholder: 'e.g. 5.85' },
    { id: 'molarMass', label: 'Molar mass', type: 'number', unit: 'g/mol', min: 0.001, step: 0.01, placeholder: 'e.g. 58.44', hint: 'NaCl = 58.44 g/mol' },
    { id: 'volume', label: 'Volume of solution', type: 'number', unit: 'L', min: 0.001, step: 0.01, placeholder: 'e.g. 1' },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    checkNumber(values, { id: 'mass', label: 'Mass of solute', type: 'number' }, issues, { min: 0, max: 1e9 })
    checkNumber(values, { id: 'molarMass', label: 'Molar mass', type: 'number' }, issues, { exclusiveMin: 0, max: 1e6 })
    checkNumber(values, { id: 'volume', label: 'Volume of solution', type: 'number' }, issues, { exclusiveMin: 0, max: 1e6 })
    return issues
  },
  calculate(values) {
    const m = num(values, 'mass')
    const mw = num(values, 'molarMass')
    const v = num(values, 'volume')
    const moles = m / mw
    const molarity = moles / v
    return {
      primary: { label: 'Molarity', value: fmt(molarity, 4) + ' mol/L' },
      rows: [
        { label: 'Mass of solute', value: fmt(m, 3) + ' g' },
        { label: 'Molar mass', value: fmt(mw, 3) + ' g/mol' },
        { label: 'Moles of solute', value: fmt(moles, 6) + ' mol' },
        { label: 'Volume of solution', value: fmt(v, 4) + ' L' },
        { label: 'Molarity', value: fmt(molarity, 4) + ' mol/L (M)' },
        { label: 'Millimolar', value: fmt(molarity * 1000, 2) + ' mM' },
        { label: 'Mass concentration', value: fmt(m / v, 3) + ' g/L' },
      ],
      note: `n = ${fmt(m, 3)} ÷ ${fmt(mw, 3)} = ${fmt(moles, 6)} mol, and M = ${fmt(moles, 6)} ÷ ${fmt(v, 4)} = ${fmt(molarity, 4)} mol/L. Molarity is moles of solute per litre of solution, not per litre of solvent.`,
    }
  },
  example: { values: { mass: '5.85', molarMass: '58.44', volume: '1' }, caption: '5.85 g of NaCl (molar mass 58.44) in 1 litre of solution' },
  content: [
    { heading: 'Moles and molarity', body: 'A mole is 6.022 × 10²³ particles. To convert grams to moles, divide by the molar mass — the mass of one mole of the substance in grams. Molarity then expresses concentration as moles of solute per litre of solution, written mol/L or M.' },
    { heading: 'Solution volume, not solvent volume', body: 'Molarity is defined per litre of final solution. Dissolving 1 mole in 1 litre of water does not always give exactly a 1 M solution, because the volume changes slightly when the solute dissolves. In practice you dissolve the solute and make the volume up to the mark in a volumetric flask.' },
  ],
  faqs: [
    { q: 'How do I calculate molarity?', a: 'Divide the moles of solute by the volume of solution in litres. 0.1 mol in 0.5 L is 0.2 M.' },
    { q: 'What is the molar mass of NaCl?', a: 'About 58.44 g/mol (23.00 for sodium + 35.44 for chlorine).' },
    { q: 'How do I convert grams to moles?', a: 'Divide the mass in grams by the molar mass in g/mol.' },
  ],
  related: ['density-calculator', 'percentage-calculator', 'volume-converter'],
}

export const scienceCalculators: CalculatorDef[] = [bmi, calorie, ohm, density, speedDistanceTime, molarity]
