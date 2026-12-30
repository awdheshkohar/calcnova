import type { CalculatorDef, ValidationIssue } from '../../types/calculator'
import { fmt, toNumber } from '../../lib/num'
import { checkNumber, issue, num, str } from '../../lib/validate'
import { addDays, calendarDiff, countWeekdays, diffDays, formatLong, parseISODate, todayISO, toISODate, weekdayName } from '../../lib/dates'

const age: CalculatorDef = {
  id: 'age',
  slug: 'age-calculator',
  name: 'Age Calculator',
  category: 'date-time',
  shortDescription: 'Exact age in years, months and days on any date.',
  description: 'Calculate exact age in years, months, days and hours from a date of birth, and see the next birthday countdown.',
  keywords: ['age calculator', 'date of birth calculator', 'how old am i', 'age in days'],
  icon: 'Cake',
  formula: ['Age = calendar difference between date of birth and the target date', 'Years = completed years; months and days are the remainder'],
  variables: [{ symbol: 'DOB', meaning: 'Date of birth' }, { symbol: 'As on', meaning: 'The date you want the age on (defaults to today)' }],
  fields: [
    { id: 'dob', label: 'Date of birth', type: 'date', required: true },
    { id: 'asOn', label: 'Age as on date', type: 'date', hint: 'Leave as today for your current age.' },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    const dob = parseISODate(values.dob)
    if (!dob) issues.push(issue('dob', 'Enter a valid date of birth.'))
    const asOn = values.asOn ? parseISODate(values.asOn) : parseISODate(todayISO())
    if (!asOn) issues.push(issue('asOn', 'Enter a valid date.'))
    if (dob && asOn && asOn < dob) issues.push(issue('asOn', 'The "as on" date cannot be before the date of birth.'))
    if (dob && asOn && diffDays(dob, asOn) > 150 * 365.25) issues.push(issue('dob', 'That date of birth is more than 150 years ago — check the year.'))
    return issues
  },
  calculate(values) {
    const dob = parseISODate(values.dob)!
    const asOn = (values.asOn ? parseISODate(values.asOn) : parseISODate(todayISO()))!
    const { years, months, days } = calendarDiff(dob, asOn)
    const totalDays = diffDays(dob, asOn)
    // Next birthday
    let next = new Date(Date.UTC(asOn.getUTCFullYear(), dob.getUTCMonth(), dob.getUTCDate()))
    if (next < asOn) next = new Date(Date.UTC(asOn.getUTCFullYear() + 1, dob.getUTCMonth(), dob.getUTCDate()))
    const daysToBirthday = diffDays(asOn, next)
    return {
      primary: { label: `Age on ${formatLong(asOn)}`, value: `${years} years, ${months} months, ${days} days` },
      rows: [
        { label: 'Date of birth', value: formatLong(dob) + ` (${weekdayName(dob)})` },
        { label: 'Age', value: `${years} years, ${months} months, ${days} days` },
        { label: 'Total days lived', value: fmt(totalDays, 0) },
        { label: 'Total weeks', value: fmt(totalDays / 7, 1) },
        { label: 'Total months', value: fmt(years * 12 + months, 0) },
        { label: 'Total hours', value: fmt(totalDays * 24, 0) },
        { label: 'Next birthday', value: formatLong(next) + ` (${weekdayName(next)})` },
        { label: 'Days until next birthday', value: daysToBirthday === 0 ? 'Today — happy birthday!' : String(daysToBirthday) },
      ],
      note: `Age is counted the way official records do: full years first, then full months, then remaining days. That is why ${totalDays.toLocaleString('en-IN')} total days becomes ${years} years, ${months} months and ${days} days.`,
    }
  },
  example: { values: { dob: '1995-08-15', asOn: '2026-12-30' }, caption: 'Someone born on 15 August 1995, on 30 December 2026' },
  content: [
    { heading: 'How age is counted', body: 'Age is not just total days divided by 365.25. Official forms count completed years since the birth date, then completed months, then leftover days. Leap years and months of different lengths make this the only method that matches what a birth certificate or passport says.' },
    { heading: 'Why the as-on date matters', body: 'Many forms ask for age as on a cut-off date (for exams, schemes or insurance). Set the "Age as on date" field to that date to get the exact eligibility figure instead of today\'s age.' },
  ],
  faqs: [
    { q: 'How do I calculate age from a date of birth?', a: 'Count full years from the birth date to the target date, then the extra months and days. This calculator does that for you, including leap years.' },
    { q: 'How many days old am I?', a: 'Enter your date of birth and leave the as-on date as today; the total days lived is shown in the results.' },
    { q: 'Is the age calculated in my timezone?', a: 'Yes. "Today" uses your device\'s local date, and all date arithmetic is done on calendar dates, so timezones cannot shift the result by a day.' },
  ],
  related: ['date-difference-calculator', 'add-days-calculator', 'working-days-calculator'],
  popular: true,
  featured: true,
}

const dateDiff: CalculatorDef = {
  id: 'date-difference',
  slug: 'date-difference-calculator',
  name: 'Date Difference Calculator',
  category: 'date-time',
  shortDescription: 'Days, weeks, months and business days between two dates.',
  description: 'Find the number of days, weeks, months and working days between two dates, including both endpoints if you want.',
  keywords: ['date difference calculator', 'days between dates', 'how many days between', 'business days calculator'],
  icon: 'CalendarDays',
  formula: ['Days between = (end date − start date) in days', 'Weeks = days ÷ 7', 'Business days = days that fall on Monday to Friday'],
  variables: [{ symbol: 'Start', meaning: 'The earlier date' }, { symbol: 'End', meaning: 'The later date' }],
  fields: [
    { id: 'start', label: 'Start date', type: 'date', required: true },
    { id: 'end', label: 'End date', type: 'date', required: true },
    { id: 'includeEnd', label: 'Include the end date in the count', type: 'checkbox', defaultValue: 'no', fullWidth: true },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    const a = parseISODate(values.start)
    const b = parseISODate(values.end)
    if (!a) issues.push(issue('start', 'Enter a valid start date.'))
    if (!b) issues.push(issue('end', 'Enter a valid end date.'))
    if (a && b && b < a) issues.push(issue('end', 'The end date must be on or after the start date.'))
    return issues
  },
  calculate(values) {
    const a = parseISODate(values.start)!
    const b = parseISODate(values.end)!
    const inclusive = str(values, 'includeEnd', 'no') === 'yes'
    const days = diffDays(a, b) + (inclusive ? 1 : 0)
    const { years, months, days: remDays } = calendarDiff(a, b)
    const business = countWeekdays(a, b) + (inclusive && (b.getUTCDay() === 0 || b.getUTCDay() === 6) ? 0 : 0)
    const totalCalendar = diffDays(a, b) + 1
    const weekends = totalCalendar - countWeekdays(a, b)
    return {
      primary: { label: 'Days between the dates', value: fmt(days, 0) + (inclusive ? ' days (inclusive)' : ' days') },
      rows: [
        { label: 'Start date', value: formatLong(a) + ` (${weekdayName(a)})` },
        { label: 'End date', value: formatLong(b) + ` (${weekdayName(b)})` },
        { label: 'Days', value: fmt(days, 0) },
        { label: 'Weeks and days', value: `${Math.floor(days / 7)} weeks ${days % 7} days` },
        { label: 'Calendar difference', value: `${years} years, ${months} months, ${remDays} days` },
        { label: 'Weekdays (Mon–Fri, both dates inclusive)', value: fmt(business, 0) },
        { label: 'Weekend days (Sat–Sun)', value: fmt(weekends, 0) },
        { label: 'Hours in the period', value: fmt(days * 24, 0) },
      ],
      note: 'Business days count Monday to Friday only and do not exclude public holidays — subtract those separately if you need a working-day count.',
    }
  },
  example: { values: { start: '2026-01-01', end: '2026-03-31', includeEnd: 'no' }, caption: 'Days from 1 January to 31 March 2026' },
  content: [
    { heading: 'Inclusive or exclusive?', body: 'The difference between two dates is normally exclusive: 1 January to 2 January is one day. If you are counting days of an event that includes both the first and last day — a hotel stay, a leave period — tick "Include the end date" to add one day.' },
    { heading: 'Calendar months versus days', body: 'A month is not a fixed number of days, so a difference of 90 days may be described as 3 months or as 2 months and 29 days depending on where it falls. The calendar difference shown here matches how people normally speak about dates.' },
  ],
  faqs: [
    { q: 'How many days are between 1 January and 31 March 2026?', a: '89 days (exclusive of the end date), or 90 days if both dates are counted.' },
    { q: 'How do I count working days between two dates?', a: 'Count only Monday to Friday. This calculator does that automatically; subtract any public holidays that fall in the range.' },
    { q: 'Does the calculator handle leap years?', a: 'Yes. It works on real calendar dates, so 29 February is counted only in leap years.' },
  ],
  related: ['age-calculator', 'add-days-calculator', 'working-days-calculator', 'time-duration-calculator'],
  popular: true,
}

const addDaysCalc: CalculatorDef = {
  id: 'add-days',
  slug: 'add-days-calculator',
  name: 'Add or Subtract Days from a Date',
  category: 'date-time',
  shortDescription: 'Add or subtract days, weeks, months and years from a date.',
  description: 'Add or subtract days, weeks, months and years from any date and see the resulting day of the week.',
  keywords: ['add days to date', 'date calculator', 'subtract days from date', 'what date will it be'],
  icon: 'CalendarPlus',
  formula: ['Result date = start date + days + 7 × weeks (months and years applied on the calendar)'],
  variables: [{ symbol: 'Start', meaning: 'The date you begin from' }, { symbol: 'Days', meaning: 'Days to add (use a minus sign to subtract)' }],
  fields: [
    { id: 'start', label: 'Start date', type: 'date', required: true },
    { id: 'days', label: 'Days to add (negative to subtract)', type: 'number', step: 1, min: -100000, max: 100000, allowNegative: true, defaultValue: '30', placeholder: 'e.g. 30' },
    { id: 'weeks', label: 'Weeks to add', type: 'number', step: 1, min: -10000, max: 10000, allowNegative: true, defaultValue: '0', required: false },
    { id: 'months', label: 'Months to add', type: 'number', step: 1, min: -1200, max: 1200, allowNegative: true, defaultValue: '0', required: false },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    if (!parseISODate(values.start)) issues.push(issue('start', 'Enter a valid start date.'))
    checkNumber(values, { id: 'days', label: 'Days to add', type: 'number' }, issues, { min: -100000, max: 100000, integer: true })
    for (const f of ['weeks', 'months']) {
      const raw = values[f]
      if (raw !== undefined && raw !== '' && !Number.isFinite(toNumber(raw))) issues.push(issue(f, `Enter a whole number for ${f}.`))
    }
    return issues
  },
  calculate(values) {
    const start = parseISODate(values.start)!
    const days = Math.trunc(num(values, 'days')) || 0
    const weeks = Math.trunc(toNumber(values.weeks || '0')) || 0
    const months = Math.trunc(toNumber(values.months || '0')) || 0
    let d = addDays(start, days + weeks * 7)
    if (months !== 0) {
      const targetMonth = d.getUTCMonth() + months
      const y = d.getUTCFullYear() + Math.floor(targetMonth / 12)
      const m = ((targetMonth % 12) + 12) % 12
      const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
      d = new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), lastDay)))
    }
    const delta = diffDays(start, d)
    return {
      primary: { label: 'Resulting date', value: `${formatLong(d)} (${weekdayName(d)})` },
      rows: [
        { label: 'Start date', value: formatLong(start) + ` (${weekdayName(start)})` },
        { label: 'Result date', value: formatLong(d) + ` (${weekdayName(d)})` },
        { label: 'ISO format', value: toISODate(d) },
        { label: 'Days from start', value: (delta >= 0 ? '+' : '') + fmt(delta, 0) + ' days' },
        { label: 'Weeks from start', value: fmt(delta / 7, 2) + ' weeks' },
      ],
      note: 'When adding months, if the target month is shorter (for example 31 January + 1 month), the date is clamped to the last day of that month: 28 or 29 February.',
    }
  },
  example: { values: { start: '2026-01-31', days: '0', weeks: '0', months: '1' }, caption: 'One month after 31 January 2026' },
  content: [
    { heading: 'Calendar arithmetic rules', body: 'Adding days is simple: move forward that many calendar days. Adding months is not, because months have different lengths. The standard rule, used by this calculator, is to keep the day number where possible and clamp to the last valid day when the target month is shorter.' },
    { heading: 'Common uses', body: 'Project deadlines, EMI due dates, notice periods, warranty expiry and exam countdowns are all date arithmetic. Enter a negative number of days to count backwards, such as "90 days before today".' },
  ],
  faqs: [
    { q: 'What date is 90 days from today?', a: 'Enter today as the start date and 90 in the days field. The result shows the date and the weekday.' },
    { q: 'What happens when I add one month to 31 January?', a: 'The result is 28 February in a non-leap year and 29 February in a leap year, because February has no 31st day.' },
    { q: 'Can I subtract dates?', a: 'Yes. Use a negative number in the days, weeks or months field.' },
  ],
  related: ['date-difference-calculator', 'age-calculator', 'working-days-calculator'],
}

const timeDuration: CalculatorDef = {
  id: 'time-duration',
  slug: 'time-duration-calculator',
  name: 'Time Duration Calculator',
  category: 'date-time',
  shortDescription: 'Hours and minutes between two times, minus breaks.',
  description: 'Calculate the duration between a start time and an end time in hours and minutes, with an optional break deduction.',
  keywords: ['time duration calculator', 'hours between times', 'time card calculator', 'work hours calculator'],
  icon: 'Timer',
  formula: ['Duration = end time − start time − break', 'If end time is earlier than start time, 24 hours is added (overnight)'],
  variables: [{ symbol: 'Start', meaning: 'Start time in 24-hour format (HH:MM)' }, { symbol: 'End', meaning: 'End time in 24-hour format (HH:MM)' }],
  fields: [
    { id: 'start', label: 'Start time (24-hour)', type: 'text', placeholder: 'e.g. 09:30', hint: 'Use HH:MM, 24-hour format.' },
    { id: 'end', label: 'End time (24-hour)', type: 'text', placeholder: 'e.g. 18:15' },
    { id: 'breakMinutes', label: 'Break time', type: 'number', unit: 'minutes', min: 0, max: 720, step: 5, defaultValue: '0', placeholder: 'e.g. 30', required: false },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    const re = /^([01]?\d|2[0-3]):([0-5]\d)$/
    if (!re.test((values.start ?? '').trim())) issues.push(issue('start', 'Enter a valid start time as HH:MM, for example 09:30.'))
    if (!re.test((values.end ?? '').trim())) issues.push(issue('end', 'Enter a valid end time as HH:MM, for example 18:15.'))
    const b = toNumber(values.breakMinutes || '0')
    if (!Number.isFinite(b) || b < 0) issues.push(issue('breakMinutes', 'Break time must be zero or more minutes.'))
    return issues
  },
  calculate(values) {
    const [sh, sm] = values.start.trim().split(':').map(Number)
    const [eh, em] = values.end.trim().split(':').map(Number)
    const startMin = sh * 60 + sm
    let endMin = eh * 60 + em
    let overnight = false
    if (endMin < startMin) {
      endMin += 24 * 60
      overnight = true
    }
    const gross = endMin - startMin
    const brk = Math.round(toNumber(values.breakMinutes || '0') || 0)
    const net = gross - brk
    const sign = net < 0 ? '−' : ''
    const abs = Math.abs(net)
    const h = Math.floor(abs / 60)
    const m = abs % 60
    return {
      primary: { label: 'Duration', value: `${sign}${h} hours ${m} minutes` },
      rows: [
        { label: 'Start time', value: values.start },
        { label: 'End time', value: values.end + (overnight ? ' (next day)' : '') },
        { label: 'Gross duration', value: `${Math.floor(gross / 60)} h ${gross % 60} m` },
        { label: 'Break deducted', value: `${brk} minutes` },
        { label: 'Net duration', value: `${sign}${h} h ${m} m` },
        { label: 'Decimal hours', value: (net / 60).toFixed(2) + ' hours' },
        { label: 'Total minutes', value: String(net) },
        { label: 'Total seconds', value: fmt(net * 60, 0) },
      ],
      note: net < 0
        ? 'The break is longer than the time between the start and end — check the values.'
        : overnight
          ? 'The end time is earlier than the start time, so the duration is treated as overnight and 24 hours are added.'
          : 'Decimal hours multiply the hourly rate for payroll: ' + (net / 60).toFixed(2) + ' × hourly rate.',
    }
  },
  example: { values: { start: '09:30', end: '18:15', breakMinutes: '45' }, caption: 'A working day from 9:30 to 18:15 with a 45-minute break' },
  content: [
    { heading: 'Reading a time card', body: 'Time is recorded in hours and minutes, but pay is calculated in decimal hours: 8 hours 15 minutes is 8.25 hours, not 8.15. The calculator gives both forms so you can multiply by an hourly rate without converting by hand.' },
    { heading: 'Overnight shifts', body: 'If the end time is earlier than the start time, the calculator assumes the shift crosses midnight. A shift from 22:00 to 06:00 therefore shows 8 hours rather than a negative value.' },
  ],
  faqs: [
    { q: 'How do I calculate hours worked between two times?', a: 'Subtract the start time from the end time, then subtract any unpaid break. From 09:30 to 18:15 with a 45-minute break is 8 hours 0 minutes.' },
    { q: 'How do I convert minutes to decimal hours?', a: 'Divide the minutes by 60. 15 minutes is 0.25 hours and 45 minutes is 0.75 hours.' },
    { q: 'Does it support overnight shifts?', a: 'Yes. If the end time is earlier than the start time, 24 hours are added automatically.' },
  ],
  related: ['date-difference-calculator', 'working-days-calculator', 'time-converter'],
  popular: true,
}

const workingDays: CalculatorDef = {
  id: 'working-days',
  slug: 'working-days-calculator',
  name: 'Working Days Calculator',
  category: 'date-time',
  shortDescription: 'Business days between two dates, excluding weekends and holidays.',
  description: 'Count working days (Monday to Friday) between two dates and optionally exclude public holidays you enter.',
  keywords: ['working days calculator', 'business days calculator', 'workdays between dates', 'weekdays counter'],
  icon: 'Briefcase',
  formula: ['Working days = weekdays (Mon–Fri) in the range − holidays that fall on weekdays', 'Total days = (end − start) + 1'],
  variables: [{ symbol: 'Holidays', meaning: 'Number of public holidays that fall on a weekday inside the range' }],
  fields: [
    { id: 'start', label: 'Start date', type: 'date', required: true },
    { id: 'end', label: 'End date', type: 'date', required: true },
    { id: 'holidays', label: 'Public holidays on weekdays inside the range', type: 'number', unit: 'days', min: 0, max: 366, step: 1, defaultValue: '0', placeholder: 'e.g. 2', required: false },
  ],
  validate(values) {
    const issues: ValidationIssue[] = []
    const a = parseISODate(values.start)
    const b = parseISODate(values.end)
    if (!a) issues.push(issue('start', 'Enter a valid start date.'))
    if (!b) issues.push(issue('end', 'Enter a valid end date.'))
    if (a && b && b < a) issues.push(issue('end', 'The end date must be on or after the start date.'))
    const h = toNumber(values.holidays || '0')
    if (!Number.isFinite(h) || h < 0 || !Number.isInteger(h)) issues.push(issue('holidays', 'Enter the number of holidays as a whole number.'))
    return issues
  },
  calculate(values) {
    const a = parseISODate(values.start)!
    const b = parseISODate(values.end)!
    const holidays = Math.round(toNumber(values.holidays || '0')) || 0
    const totalDays = diffDays(a, b) + 1
    const weekdays = countWeekdays(a, b)
    const weekend = totalDays - weekdays
    const working = Math.max(0, weekdays - holidays)
    return {
      primary: { label: 'Working days', value: fmt(working, 0) + ' days' },
      rows: [
        { label: 'Start date', value: formatLong(a) + ` (${weekdayName(a)})` },
        { label: 'End date', value: formatLong(b) + ` (${weekdayName(b)})` },
        { label: 'Total calendar days (inclusive)', value: fmt(totalDays, 0) },
        { label: 'Weekend days (Sat–Sun)', value: fmt(weekend, 0) },
        { label: 'Weekdays (Mon–Fri)', value: fmt(weekdays, 0) },
        { label: 'Holidays excluded', value: fmt(holidays, 0) },
        { label: 'Working days', value: fmt(working, 0) },
        { label: 'Working weeks (approx.)', value: fmt(working / 5, 2) },
      ],
      note: 'Both the start and end dates are counted. The calculator assumes a Monday–Friday working week and does not know your regional holiday calendar, so enter the number of holidays that fall on weekdays.',
    }
  },
  example: { values: { start: '2026-01-01', end: '2026-01-31', holidays: '2' }, caption: 'January 2026 with two weekday holidays' },
  content: [
    { heading: 'How business days are counted', body: 'Business days are the weekdays in a date range, minus public holidays. Counting is inclusive of both dates because deadlines and project schedules usually treat the first and last day as working days. The calculator counts Monday to Friday as working days, which is the default in India and most of the world; countries with a Friday–Saturday weekend would need a different count.' },
    { heading: 'Uses in planning', body: 'Project managers use working-day counts for delivery timelines, HR teams for notice periods and leave balances, and finance teams for payment terms such as "net 30 working days".' },
  ],
  faqs: [
    { q: 'How many working days are in January 2026?', a: 'January 2026 has 22 weekdays (Monday to Friday). Subtract any public holidays that fall on weekdays.' },
    { q: 'Are both dates included?', a: 'Yes. The start and end dates are both counted if they fall on a weekday.' },
    { q: 'Can I exclude specific holidays?', a: 'Enter how many public holidays fall on weekdays within the range and they are subtracted. The calculator does not have a built-in holiday list.' },
  ],
  related: ['date-difference-calculator', 'add-days-calculator', 'time-duration-calculator'],
}

export const dateTimeCalculators: CalculatorDef[] = [age, dateDiff, addDaysCalc, timeDuration, workingDays]
