import { Link } from 'react-router-dom'
import { useSeo } from '../hooks/useSeo'
import { calculators } from '../calculators/registry'
import { categories } from '../data/categories'
import { Breadcrumbs } from '../components/common/Breadcrumbs'

export function AboutPage() {
  useSeo({
    title: 'About CalcNova — Private, accurate calculators',
    description: 'CalcNova is a free calculator platform that runs entirely in your browser: no accounts, no tracking, no data collection.',
    path: '/about',
  })
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'About' }]} />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">About CalcNova</h1>
      <div className="cn-prose mt-6 space-y-4">
        <p>
          CalcNova is a free calculator platform covering {calculators.length} tools across {categories.length} categories — finance, mathematics, health, unit conversions, dates, construction, developer utilities and student tools.
        </p>
        <p>
          It exists because most calculator sites bury simple answers under ads, track every keystroke, or hide the formula you need to check their work. CalcNova does the opposite: every calculator shows its formula, defines its variables, works through an example, and explains where the result is an estimate.
        </p>

        <h2 className="pt-4 text-xl font-bold text-ink-900 dark:text-white">Privacy by architecture</h2>
        <p>
          There is no server. The site is a static bundle of HTML, CSS and JavaScript. Every calculation runs on your device in JavaScript. Nothing you type is transmitted, logged or stored on a server. There are no analytics scripts, no advertising networks and no third-party cookies.
        </p>
        <p>
          Your favorites, recent calculators, theme choice and calculation history are stored in your browser's localStorage and never leave the device. Clearing site data removes them permanently.
        </p>

        <h2 className="pt-4 text-xl font-bold text-ink-900 dark:text-white">How we keep calculations honest</h2>
        <p>
          Each calculator's formula is implemented as a pure function that is covered by automated unit tests with independently calculated expected values, including edge cases such as zero rates, leap years and negative inputs. The worked example on every page is produced by running the same function the calculator uses, so it cannot disagree with the tool. Read the full <Link to="/methodology" className="font-medium text-brand-600 underline dark:text-brand-300">methodology</Link>.
        </p>

        <h2 className="pt-4 text-xl font-bold text-ink-900 dark:text-white">What CalcNova is not</h2>
        <p>
          CalcNova is not a bank, a tax adviser or a doctor. The calculators give general estimates using standard published formulas. For decisions that matter — loans, taxes, medical questions — use the result as a starting point and confirm with a qualified professional.
        </p>

        <h2 className="pt-4 text-xl font-bold text-ink-900 dark:text-white">Open and free</h2>
        <p>
          Every feature is free. There is no login, no subscription and no premium tier. The site is a static build that can be hosted on any static host at zero cost.
        </p>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/calculators" className="cn-btn-primary">Browse calculators</Link>
        <Link to="/contact" className="cn-btn-ghost">Contact us</Link>
      </div>
    </div>
  )
}
