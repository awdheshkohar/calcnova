import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { useSeo } from '../hooks/useSeo'
import { useFavorites } from '../hooks/useFavorites'
import { calculatorBySlug } from '../calculators/registry'
import { CalculatorCard } from '../components/calculator/CalculatorCard'
import { Breadcrumbs } from '../components/common/Breadcrumbs'

export function FavoritesPage() {
  const { favorites } = useFavorites()
  useSeo({ title: 'Your favorite calculators | CalcNova', description: 'Calculators you have saved on this device.', path: '/favorites', noindex: true })

  const list = favorites.map((s) => calculatorBySlug.get(s)).filter((c): c is NonNullable<typeof c> => Boolean(c))

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Favorites' }]} />
      <header className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300">
          <Star className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Your favorites</h1>
          <p className="text-sm text-ink-500">Saved in this browser only. Nothing is uploaded.</p>
        </div>
      </header>

      {list.length > 0 ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((c) => (
            <CalculatorCard key={c.slug} calc={c} />
          ))}
        </div>
      ) : (
        <div className="mt-8 cn-card p-8 text-center">
          <p className="font-medium">No favorites yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-500">
            Open any calculator and press <span className="font-medium">Save</span> to pin it here for quick access.
          </p>
          <Link to="/calculators" className="cn-btn-primary mt-5">Browse calculators</Link>
        </div>
      )}
    </div>
  )
}
