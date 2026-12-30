import { Link } from 'react-router-dom'
import { categories } from '../../data/categories'
import { calculators } from '../../calculators/registry'
import { Logo } from '../common/Logo'

export function Footer() {
  return (
    <footer className="mt-16 border-t border-ink-200 bg-white dark:border-ink-800 dark:bg-ink-950 no-print">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-1">
          <Logo />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-500 dark:text-ink-400">
            {calculators.length} accurate, private calculators for money, study, health and everyday work. Every calculation runs in your browser.
          </p>
          <p className="mt-4 text-xs text-ink-400">
            Build {__BUILD_TIME__.slice(0, 16).replace('T', ' ')} UTC
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-ink-900 dark:text-white">Categories</h3>
          <ul className="mt-3 space-y-2">
            {categories.map((c) => (
              <li key={c.id}>
                <Link to={`/category/${c.slug}`} className="text-sm text-ink-500 transition hover:text-brand-600 dark:text-ink-400 dark:hover:text-brand-300">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-ink-900 dark:text-white">Explore</h3>
          <ul className="mt-3 space-y-2">
            <li><Link to="/calculators" className="text-sm text-ink-500 hover:text-brand-600 dark:text-ink-400 dark:hover:text-brand-300">All calculators</Link></li>
            <li><Link to="/favorites" className="text-sm text-ink-500 hover:text-brand-600 dark:text-ink-400 dark:hover:text-brand-300">Your favorites</Link></li>
            <li><Link to="/methodology" className="text-sm text-ink-500 hover:text-brand-600 dark:text-ink-400 dark:hover:text-brand-300">Methodology &amp; accuracy</Link></li>
            <li><Link to="/search" className="text-sm text-ink-500 hover:text-brand-600 dark:text-ink-400 dark:hover:text-brand-300">Search</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-ink-900 dark:text-white">Company &amp; legal</h3>
          <ul className="mt-3 space-y-2">
            <li><Link to="/about" className="text-sm text-ink-500 hover:text-brand-600 dark:text-ink-400 dark:hover:text-brand-300">About CalcNova</Link></li>
            <li><Link to="/contact" className="text-sm text-ink-500 hover:text-brand-600 dark:text-ink-400 dark:hover:text-brand-300">Contact</Link></li>
            <li><Link to="/privacy" className="text-sm text-ink-500 hover:text-brand-600 dark:text-ink-400 dark:hover:text-brand-300">Privacy policy</Link></li>
            <li><Link to="/terms" className="text-sm text-ink-500 hover:text-brand-600 dark:text-ink-400 dark:hover:text-brand-300">Terms of use</Link></li>
            <li><Link to="/disclaimer" className="text-sm text-ink-500 hover:text-brand-600 dark:text-ink-400 dark:hover:text-brand-300">Disclaimer</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-200 dark:border-ink-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-ink-400 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} CalcNova. Free to use, no account needed.</p>
          <p>No tracking · No data leaves your device</p>
        </div>
      </div>
    </footer>
  )
}
