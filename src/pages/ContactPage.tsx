import { Mail, MessageSquare } from 'lucide-react'
import { useSeo } from '../hooks/useSeo'
import { Breadcrumbs } from '../components/common/Breadcrumbs'

export function ContactPage() {
  useSeo({
    title: 'Contact CalcNova',
    description: 'Report a calculation error, suggest a calculator or ask a question about CalcNova.',
    path: '/contact',
  })
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Contact' }]} />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Contact</h1>
      <p className="mt-3 text-ink-600 dark:text-ink-300">
        CalcNova has no contact form because there is no server to receive it. Email is the fastest way to reach us.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="cn-card p-6">
          <Mail className="h-6 w-6 text-brand-600 dark:text-brand-300" aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold">Report an error</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-500 dark:text-ink-400">
            Found a wrong result? Tell us the calculator, the values you entered and what you expected. That is the fastest way to get it fixed and tested.
          </p>
          <a href="mailto:hello@calcnova.app?subject=Calculation%20error%20report" className="cn-btn-primary mt-4">Email a report</a>
        </div>
        <div className="cn-card p-6">
          <MessageSquare className="h-6 w-6 text-brand-600 dark:text-brand-300" aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold">Suggest a calculator</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-500 dark:text-ink-400">
            Tell us what you need to calculate and how you would use it. Requests that come with a clear formula get built first.
          </p>
          <a href="mailto:hello@calcnova.app?subject=Calculator%20suggestion" className="cn-btn-ghost mt-4">Suggest a tool</a>
        </div>
      </div>

      <p className="mt-6 text-sm text-ink-500">
        Please do not send personal financial or medical details. We cannot give individual advice.
      </p>
    </div>
  )
}
