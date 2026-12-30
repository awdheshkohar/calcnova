export type CategoryId =
  | 'math'
  | 'finance'
  | 'conversion'
  | 'date-time'
  | 'science'
  | 'construction'
  | 'developer'
  | 'education'

export type InputType = 'number' | 'text' | 'select' | 'date' | 'textarea' | 'checkbox'

export interface FieldOption {
  value: string
  label: string
}

export interface FieldDef {
  id: string
  label: string
  type: InputType
  /** Suffix shown after the input, e.g. "₹", "%", "kg" */
  unit?: string
  placeholder?: string
  /** Short helper text under the input */
  hint?: string
  options?: FieldOption[]
  min?: number
  max?: number
  step?: number
  defaultValue?: string | number | boolean
  /** Field is required (default true for non-select inputs) */
  required?: boolean
  /** Allow negative values for number inputs (default false) */
  allowNegative?: boolean
  /** Render only when another field currently equals one of these values */
  showIf?: { field: string; equals: string[] }
  /** Span the full width of the form grid */
  fullWidth?: boolean
}

/** Raw string values keyed by field id. Numbers are kept as strings so invalid input can be reported. */
export type InputValues = Record<string, string>

export interface ValidationIssue {
  field: string
  message: string
}

export interface ResultRow {
  label: string
  value: string
  hint?: string
}

export interface ChartSpec {
  type: 'line' | 'bar' | 'pie'
  title: string
  unit?: string
  data: { label: string; value: number }[]
}

export interface Result {
  primary: { label: string; value: string; note?: string }
  rows?: ResultRow[]
  chart?: ChartSpec
  note?: string
}

export interface FaqItem {
  q: string
  a: string
}

export interface ContentSection {
  heading: string
  body: string
}

export interface VariableDef {
  symbol: string
  meaning: string
}

export interface CalculatorDef {
  id: string
  slug: string
  name: string
  category: CategoryId
  /** One-line summary used on cards */
  shortDescription: string
  /** Longer description: also used as the meta description (keep under 160 chars) */
  description: string
  keywords: string[]
  /** lucide-react icon name, resolved through the icon map */
  icon: string
  /** Human-readable formula, one line per equation */
  formula: string[]
  variables: VariableDef[]
  fields: FieldDef[]
  /** Returns issues for invalid input; empty array means valid */
  validate?: (values: InputValues) => ValidationIssue[]
  /** Pure calculation. Called only with validated values. Must never fabricate output. */
  calculate: (values: InputValues) => Result
  example: { values: InputValues; caption: string }
  content: ContentSection[]
  faqs: FaqItem[]
  disclaimer?: string
  /** Slugs of related calculators */
  related?: string[]
  featured?: boolean
  popular?: boolean
  /** ISO date of last content review */
  updated?: string
}

export interface CategoryDef {
  id: CategoryId
  name: string
  slug: string
  description: string
  icon: string
  gradient: string
}
