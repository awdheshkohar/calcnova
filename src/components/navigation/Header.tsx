import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, Menu, Moon, Search, Star, Sun, X } from 'lucide-react'
import { Logo } from '../common/Logo'
import { categories } from '../../data/categories'
import { useTheme } from '../../hooks/useTheme'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/70 dark:text-brand-200' : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-800 dark:hover:text-white'
  }`

export function Header({ onOpenSearch }: { onOpenSearch: () => void }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [catOpen, setCatOpen] = useState(false)
  const catRef = useRef<HTMLDivElement>(null)
  const { theme, toggle } = useTheme()
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
    setCatOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) setCatOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setCatOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b border-ink-200/70 bg-white/85 backdrop-blur-lg dark:border-ink-800/80 dark:bg-ink-950/85 no-print">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>Home</NavLink>
          <NavLink to="/calculators" className={navLinkClass}>All calculators</NavLink>
          <div className="relative" ref={catRef}>
            <button
              type="button"
              onClick={() => setCatOpen((o) => !o)}
              aria-expanded={catOpen}
              aria-haspopup="true"
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-ink-600 transition hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-800 dark:hover:text-white"
            >
              Categories <ChevronDown className={`h-4 w-4 transition ${catOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {catOpen && (
              <div className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-ink-200 bg-white p-2 shadow-lift animate-pop dark:border-ink-800 dark:bg-ink-900">
                {categories.map((c) => (
                  <Link key={c.id} to={`/category/${c.slug}`} className="block rounded-xl px-3 py-2 text-sm text-ink-700 transition hover:bg-brand-50 hover:text-brand-700 dark:text-ink-200 dark:hover:bg-ink-800 dark:hover:text-white">
                    <span className="font-medium">{c.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <NavLink to="/favorites" className={navLinkClass}>Favorites</NavLink>
          <NavLink to="/about" className={navLinkClass}>About</NavLink>
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm text-ink-500 transition hover:border-brand-300 hover:text-ink-700 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-400 dark:hover:border-brand-500 dark:hover:text-ink-100"
            aria-label="Search calculators"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-ink-200 px-1.5 py-0.5 font-mono text-[10px] text-ink-400 sm:inline dark:border-ink-700">Ctrl K</kbd>
          </button>
          <button
            type="button"
            onClick={toggle}
            className="rounded-xl p-2 text-ink-500 transition hover:bg-ink-100 hover:text-ink-900 dark:text-ink-400 dark:hover:bg-ink-800 dark:hover:text-white"
            aria-label={`Switch to ${theme === 'dark' || document.documentElement.classList.contains('dark') ? 'light' : 'dark'} theme`}
          >
            <Moon className="h-4 w-4 dark:hidden" aria-hidden="true" />
            <Sun className="hidden h-4 w-4 dark:block" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-xl p-2 text-ink-600 transition hover:bg-ink-100 lg:hidden dark:text-ink-300 dark:hover:bg-ink-800"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-ink-200 bg-white px-4 py-3 lg:hidden dark:border-ink-800 dark:bg-ink-950" aria-label="Mobile navigation">
          <div className="flex flex-col gap-1">
            <NavLink to="/" end className={navLinkClass}>Home</NavLink>
            <NavLink to="/calculators" className={navLinkClass}>All calculators</NavLink>
            <NavLink to="/favorites" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5"><Star className="h-3.5 w-3.5" aria-hidden="true" /> Favorites</span>
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>About</NavLink>
          </div>
          <p className="mt-3 mb-1 px-3 text-xs font-semibold uppercase tracking-wide text-ink-400">Categories</p>
          <div className="grid grid-cols-2 gap-1">
            {categories.map((c) => (
              <Link key={c.id} to={`/category/${c.slug}`} className="rounded-lg px-3 py-2 text-sm text-ink-600 hover:bg-ink-100 dark:text-ink-300 dark:hover:bg-ink-800">
                {c.name}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
