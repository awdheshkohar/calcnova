import type { CategoryDef } from '../types/calculator'

export const categories: CategoryDef[] = [
  {
    id: 'math', name: 'Mathematics', slug: 'math',
    description: 'Percentages, averages, algebra and number theory tools with worked steps.',
    icon: 'Sigma', gradient: 'from-indigo-500 to-blue-500',
  },
  {
    id: 'finance', name: 'Finance', slug: 'finance',
    description: 'Loans, interest, investments, GST, discounts and income tax for everyday money decisions.',
    icon: 'Landmark', gradient: 'from-emerald-500 to-teal-500',
  },
  {
    id: 'conversion', name: 'Conversions', slug: 'conversion',
    description: 'Length, weight, temperature, area, speed, volume, time and data storage unit converters.',
    icon: 'Ruler', gradient: 'from-amber-500 to-orange-500',
  },
  {
    id: 'date-time', name: 'Date & Time', slug: 'date-time',
    description: 'Age, date differences, business days and time durations calculated on real calendars.',
    icon: 'CalendarDays', gradient: 'from-violet-500 to-purple-500',
  },
  {
    id: 'science', name: 'Science & Engineering', slug: 'science',
    description: 'Health metrics, physics and chemistry calculators for study and everyday use.',
    icon: 'Atom', gradient: 'from-cyan-500 to-sky-500',
  },
  {
    id: 'construction', name: 'Construction & Home', slug: 'construction',
    description: 'Paint, tiles, concrete and bricks — material estimates for home projects.',
    icon: 'Paintbrush', gradient: 'from-rose-500 to-pink-500',
  },
  {
    id: 'developer', name: 'Developer Tools', slug: 'developer',
    description: 'Base64, URL encoding, number bases, colours, passwords and timestamps.',
    icon: 'Code', gradient: 'from-slate-600 to-slate-800',
  },
  {
    id: 'education', name: 'Education & Student Tools', slug: 'education',
    description: 'GPA, grades, attendance and writing tools for students and teachers.',
    icon: 'GraduationCap', gradient: 'from-lime-500 to-green-500',
  },
]

export const categoryBySlug = new Map(categories.map((c) => [c.slug, c]))
export const categoryById = new Map(categories.map((c) => [c.id, c]))
