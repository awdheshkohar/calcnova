import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Calculator, Check, Copy, Download, Printer, RotateCcw, Share2, Star, TriangleAlert } from 'lucide-react'
import type { CalculatorDef, FieldDef, InputValues, Result, ValidationIssue } from '../../types/calculator'
import { useToast } from '../common/Toast'
import { ErrorBoundary } from '../common/ErrorBoundary'
import { useFavorites } from '../../hooks/useFavorites'
import { useHistory } from '../../hooks/useHistory'
import { toCsv, downloadFile } from '../../lib/csv'

const ResultChart = lazy(() => import('../charts/ResultChart'))

/** Build the initial input state from field defaults and any values present in the URL. */
function initialValues(calc: CalculatorDef, params: URLSearchParams): InputValues {
  const out: InputValues = {}
  for (const f of calc.fields) {
    const fromUrl = params.get(f.id)
    if (fromUrl !== null) {
      out[f.id] = fromUrl
      continue
    }
    if (f.type === 'checkbox') out[f.id] = f.defaultValue === 'yes' || f.defaultValue === true ? 'yes' : 'no'
    else if (f.defaultValue !== undefined && f.defaultValue !== null) out[f.id] = String(f.defaultValue)
    else out[f.id] = ''
  }
  return out
}

/** Generic checks that apply to every field type, before the calculator's own rules. */
function genericValidate(calc: CalculatorDef, values: InputValues): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  for (const f of calc.fields) {
    if (f.showIf && !f.showIf.equals.includes(values[f.showIf.field] ?? '')) continue
    const raw = (values[f.id] ?? '').trim()
    if (f.type === 'checkbox' || f.type === 'select') continue
    if (raw === '') {
      if (f.required !== false && f.defaultValue === undefined) issues.push({ field: f.id, message: `${f.label} is required.` })
      continue
    }
    if (f.type === 'number') {
      const n = Number(raw.replace(/[,\s₹$€£]/g, ''))
      if (!Number.isFinite(n)) issues.push({ field: f.id, message: `${f.label} must be a valid number.` })
      else if (n < 0 && !f.allowNegative) issues.push({ field: f.id, message: `${f.label} cannot be negative.` })
    }
    if (f.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      issues.push({ field: f.id, message: `${f.label} must be a valid date.` })
    }
  }
  return issues
}

function runValidation(calc: CalculatorDef, values: InputValues): ValidationIssue[] {
  const base = genericValidate(calc, values)
  const custom = calc.validate ? calc.validate(values) : []
  const seen = new Set<string>()
  const out: ValidationIssue[] = []
  for (const i of [...base, ...custom]) {
    const key = i.field + '|' + i.message
    if (!seen.has(key)) {
      seen.add(key)
      out.push(i)
    }
  }
  return out
}

function formatNumber(n: number): string {
  return n.toLocaleString('en-IN', { maximumFractionDigits: 4 })
}

export function CalculatorRunner({ calc }: { calc: CalculatorDef }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [values, setValues] = useState<InputValues>(() => initialValues(calc, searchParams))
  const [issues, setIssues] = useState<ValidationIssue[]>([])
  const [result, setResult] = useState<Result | null>(null)
  const [copied, setCopied] = useState(false)
  const resultRef = useRef<HTMLDivElement>(null)
  const toast = useToast()
  const { isFavorite, toggle } = useFavorites()
  const { record } = useHistory()

  const visibleFields = useMemo(
    () => calc.fields.filter((f) => !f.showIf || f.showIf.equals.includes(values[f.showIf.field] ?? '')),
    [calc.fields, values],
  )

  const compute = useCallback(
    (vals: InputValues, opts: { recordHistory?: boolean; scroll?: boolean } = {}) => {
      const found = runValidation(calc, vals)
      setIssues(found)
      if (found.length > 0) {
        setResult(null)
        return
      }
      try {
        const r = calc.calculate(vals)
        setResult(r)
        if (opts.recordHistory) record(calc.slug, r.primary.value)
        if (opts.scroll) resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      } catch (err) {
        setResult(null)
        setIssues([{ field: calc.fields[0]?.id ?? 'form', message: 'Could not compute a result with these values. Check the inputs and try again.' }])
        // Surface the problem in the console for debugging without crashing the page.
        console.error('Calculation failed', err)
      }
    },
    [calc, record],
  )

  // Auto-calculate when the page loads with values in the URL (a shared link).
  useEffect(() => {
    const hasParams = calc.fields.some((f) => searchParams.get(f.id) !== null)
    if (hasParams) compute(initialValues(calc, searchParams), { recordHistory: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calc.slug])

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    compute(values, { recordHistory: true, scroll: true })
    // Keep the URL shareable: store only the visible fields with non-empty values.
    const next = new URLSearchParams()
    for (const f of visibleFields) {
      const v = values[f.id]
      if (v !== undefined && v !== '' && !(f.type === 'checkbox' && v === 'no')) next.set(f.id, v)
    }
    setSearchParams(next, { replace: true })
  }

  const onReset = () => {
    const fresh: InputValues = {}
    for (const f of calc.fields) {
      if (f.type === 'checkbox') fresh[f.id] = f.defaultValue === 'yes' || f.defaultValue === true ? 'yes' : 'no'
      else fresh[f.id] = f.defaultValue !== undefined ? String(f.defaultValue) : ''
    }
    setValues(fresh)
    setIssues([])
    setResult(null)
    setSearchParams(new URLSearchParams(), { replace: true })
  }

  const setField = (id: string, v: string) => {
    setValues((prev) => ({ ...prev, [id]: v }))
    setIssues((prev) => prev.filter((i) => i.field !== id))
  }

  const summaryText = useMemo(() => {
    if (!result) return ''
    const lines = [`${calc.name} — CalcNova`, '']
    for (const f of visibleFields) {
      if (f.type === 'checkbox') lines.push(`${f.label}: ${values[f.id] === 'yes' ? 'Yes' : 'No'}`)
      else lines.push(`${f.label}: ${values[f.id] ?? ''}${f.unit ? ' ' + f.unit : ''}`)
    }
    lines.push('', `Result: ${result.primary.label} = ${result.primary.value}`)
    for (const r of result.rows ?? []) lines.push(`${r.label}: ${r.value}`)
    if (result.note) lines.push('', result.note)
    return lines.join('\n')
  }, [calc.name, result, values, visibleFields])

  const onCopy = async () => {
    if (!result) return
    try {
      await navigator.clipboard.writeText(summaryText)
      setCopied(true)
      toast('Results copied to clipboard')
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      toast('Could not access the clipboard — select the result text and copy it manually.', 'error')
    }
  }

  const onCsv = () => {
    if (!result) return
    const rows: (string | number)[][] = [['Field', 'Value']]
    for (const f of visibleFields) {
      rows.push([f.label, f.type === 'checkbox' ? (values[f.id] === 'yes' ? 'Yes' : 'No') : values[f.id] ?? ''])
    }
    rows.push([], ['Result', 'Value'], [result.primary.label, result.primary.value])
    for (const r of result.rows ?? []) rows.push([r.label, r.value])
    if (result.note) rows.push([], ['Note', result.note])
    downloadFile(`${calc.slug}-calcnova.csv`, toCsv(rows), 'text/csv;charset=utf-8')
    toast('CSV downloaded')
  }

  const onShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast('Link copied — it includes your inputs')
    } catch {
      toast('Could not copy the link. Copy the address bar URL instead.', 'error')
    }
  }

  const issueFor = (id: string) => issues.find((i) => i.field === id)
  const generalIssues = issues.filter((i) => !calc.fields.some((f) => f.id === i.field))

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* ---------------- Form ---------------- */}
      <form onSubmit={onSubmit} noValidate className="cn-card p-5 sm:p-6" aria-label={`${calc.name} inputs`}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold">Enter your values</h2>
          <button
            type="button"
            onClick={() => toggle(calc.slug)}
            className={`cn-chip ${isFavorite(calc.slug) ? 'border-amber-400 text-amber-600 dark:border-amber-400 dark:text-amber-300' : ''}`}
            aria-pressed={isFavorite(calc.slug)}
          >
            <Star className={`h-3.5 w-3.5 ${isFavorite(calc.slug) ? 'fill-current' : ''}`} aria-hidden="true" />
            {isFavorite(calc.slug) ? 'Saved' : 'Save'}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {visibleFields.map((f) => (
            <FieldInput key={f.id} field={f} value={values[f.id] ?? ''} error={issueFor(f.id)?.message} onChange={(v) => setField(f.id, v)} />
          ))}
        </div>

        {generalIssues.length > 0 && (
          <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <ul className="space-y-1">
              {generalIssues.map((i, idx) => (
                <li key={idx}>{i.message}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2.5">
          <button type="submit" className="cn-btn-primary flex-1 sm:flex-none">
            <Check className="h-4 w-4" aria-hidden="true" />
            Calculate
          </button>
          <button type="button" onClick={onReset} className="cn-btn-ghost">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </button>
        </div>
        <p className="mt-3 text-xs text-ink-500 dark:text-ink-400">
          Everything is calculated on your device. Nothing you type is sent anywhere.
        </p>
      </form>

      {/* ---------------- Result ---------------- */}
      <div ref={resultRef} aria-live="polite" aria-atomic="true">
        {result ? (
          <div className="cn-card overflow-hidden animate-fade-up">
            <div className="bg-gradient-to-br from-brand-600 to-brand-500 px-5 py-6 text-white sm:px-6">
              <p className="text-sm font-medium text-brand-100">{result.primary.label}</p>
              <p className="mt-1 break-words text-3xl font-bold tracking-tight sm:text-4xl">{result.primary.value}</p>
              {result.primary.note && <p className="mt-1.5 text-sm text-brand-100">{result.primary.note}</p>}
            </div>

            <div className="p-5 sm:p-6">
              {result.rows && result.rows.length > 0 && (
                <dl className="divide-y divide-ink-100 dark:divide-ink-800">
                  {result.rows.map((r, i) => (
                    <div key={i} className="flex items-start justify-between gap-4 py-2.5">
                      <dt className="text-sm text-ink-600 dark:text-ink-300">{r.label}</dt>
                      <dd className="max-w-[60%] break-words text-right text-sm font-semibold text-ink-900 dark:text-ink-50">{r.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {result.chart && (
                <ErrorBoundary
                  fallback={
                    <p className="mt-4 rounded-xl border border-ink-200 bg-ink-50 px-4 py-3 text-sm text-ink-600 dark:border-ink-800 dark:bg-ink-950/60 dark:text-ink-300">
                      The chart could not be loaded — its code is fetched on first use, so it may not be available offline yet. The numbers above are complete.
                    </p>
                  }
                >
                  <Suspense fallback={<div className="mt-4 h-64 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />}>
                    <ResultChart spec={result.chart} />
                  </Suspense>
                </ErrorBoundary>
              )}

              {result.note && <p className="mt-4 rounded-xl bg-ink-50 px-4 py-3 text-sm leading-relaxed text-ink-600 dark:bg-ink-950/60 dark:text-ink-300">{result.note}</p>}

              <div className="mt-5 flex flex-wrap gap-2 no-print">
                <button type="button" onClick={onCopy} className="cn-btn-ghost">
                  {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                  {copied ? 'Copied' : 'Copy results'}
                </button>
                <button type="button" onClick={onCsv} className="cn-btn-ghost">
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Export CSV
                </button>
                <button type="button" onClick={() => window.print()} className="cn-btn-ghost">
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  Print
                </button>
                <button type="button" onClick={onShare} className="cn-btn-ghost">
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  Share link
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="cn-card flex h-full min-h-[260px] flex-col items-center justify-center p-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
              <Calculator className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-ink-700 dark:text-ink-200">Your result will appear here</p>
            <p className="mt-1 max-w-xs text-sm text-ink-500 dark:text-ink-400">Fill in the fields and press Calculate. Results update instantly on your device.</p>
          </div>
        )}
      </div>
    </div>
  )
}

function FieldInput({ field, value, error, onChange }: { field: FieldDef; value: string; error?: string; onChange: (v: string) => void }) {
  const id = `field-${field.id}`
  const describedBy = [field.hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined

  if (field.type === 'checkbox') {
    const checked = value === 'yes'
    return (
      <div className={field.fullWidth ? 'sm:col-span-2' : ''}>
        <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink-200 bg-ink-50/50 px-3.5 py-3 text-sm transition hover:border-brand-300 dark:border-ink-700 dark:bg-ink-950/40">
          <input
            id={id}
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked ? 'yes' : 'no')}
            className="mt-0.5 h-4 w-4 rounded border-ink-300 text-brand-600 accent-brand-600"
          />
          <span className="text-ink-700 dark:text-ink-200">{field.label}</span>
        </label>
        {error && <p id={`${id}-error`} role="alert" className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
      </div>
    )
  }

  return (
    <div className={field.fullWidth || field.type === 'textarea' ? 'sm:col-span-2' : ''}>
      <label htmlFor={id} className="cn-label">
        {field.label}
      </label>
      <div className="relative">
        {field.type === 'select' ? (
          <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="cn-input appearance-none pr-9" aria-describedby={describedBy} aria-invalid={error ? true : undefined}>
            {field.options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ) : field.type === 'textarea' ? (
          <textarea
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            rows={4}
            className="cn-input resize-y font-mono text-sm"
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
          />
        ) : (
          <input
            id={id}
            type={field.type === 'number' ? 'text' : field.type}
            inputMode={field.type === 'number' ? 'decimal' : undefined}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={field.placeholder}
            autoComplete="off"
            className={`cn-input ${field.unit ? 'pr-14' : ''}`}
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
          />
        )}
        {field.type === 'select' && (
          <svg className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
          </svg>
        )}
        {field.unit && field.type !== 'select' && field.type !== 'textarea' && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-ink-400">{field.unit}</span>
        )}
      </div>
      {field.hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-ink-500 dark:text-ink-400">
          {field.hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
