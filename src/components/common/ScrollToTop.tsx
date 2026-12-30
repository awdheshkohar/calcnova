import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Scroll to the top on route change (but not when only the query string changes). */
export function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}
