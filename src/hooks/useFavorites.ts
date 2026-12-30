import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'

const KEY = 'calcnova.favorites'

export function useFavorites() {
  const [favorites, setFavorites] = useLocalStorage<string[]>(KEY, [])
  const isFavorite = useCallback((slug: string) => favorites.includes(slug), [favorites])
  const toggle = useCallback(
    (slug: string) => {
      setFavorites((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]))
    },
    [setFavorites],
  )
  return { favorites, isFavorite, toggle }
}
