import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { ChartSpec } from '../../types/calculator'

const COLORS = ['#3862f5', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#0ea5e9']

function shortNumber(v: number): string {
  const abs = Math.abs(v)
  if (abs >= 1e7) return (v / 1e7).toFixed(1) + ' Cr'
  if (abs >= 1e5) return (v / 1e5).toFixed(1) + ' L'
  if (abs >= 1e3) return (v / 1e3).toFixed(0) + 'k'
  return String(v)
}

export default function ResultChart({ spec }: { spec: ChartSpec }) {
  return (
    <figure className="mt-4 rounded-2xl border border-ink-200 bg-ink-50/60 p-4 dark:border-ink-800 dark:bg-ink-950/40">
      <figcaption className="mb-2 text-sm font-semibold text-ink-700 dark:text-ink-200">{spec.title}</figcaption>
      <div className="h-64 w-full" role="img" aria-label={`${spec.title} chart`}>
        <ResponsiveContainer width="100%" height="100%">
          {spec.type === 'line' ? (
            <LineChart data={spec.data} margin={{ top: 6, right: 12, left: 4, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-ink-200 dark:text-ink-800" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="currentColor" className="text-ink-500" interval="preserveStartEnd" />
              <YAxis tickFormatter={shortNumber} tick={{ fontSize: 11 }} stroke="currentColor" className="text-ink-500" width={52} />
              <Tooltip formatter={(v: number) => [`${spec.unit ?? ''}${v.toLocaleString('en-IN')}`, spec.title]} contentStyle={{ borderRadius: 12, border: '1px solid #d9dcea', fontSize: 12 }} />
              <Line type="monotone" dataKey="value" stroke="#3862f5" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
            </LineChart>
          ) : spec.type === 'bar' ? (
            <BarChart data={spec.data} margin={{ top: 6, right: 12, left: 4, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-ink-200 dark:text-ink-800" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="currentColor" className="text-ink-500" />
              <YAxis tickFormatter={shortNumber} tick={{ fontSize: 11 }} stroke="currentColor" className="text-ink-500" width={52} />
              <Tooltip formatter={(v: number) => [`${spec.unit ?? ''}${v.toLocaleString('en-IN')}`, 'Amount']} contentStyle={{ borderRadius: 12, border: '1px solid #d9dcea', fontSize: 12 }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="#3862f5" />
            </BarChart>
          ) : (
            <PieChart>
              <Pie data={spec.data} dataKey="value" nameKey="label" innerRadius="45%" outerRadius="75%" paddingAngle={3} stroke="none">
                {spec.data.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => [`${spec.unit ?? ''}${v.toLocaleString('en-IN')}`, '']} contentStyle={{ borderRadius: 12, border: '1px solid #d9dcea', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </figure>
  )
}
