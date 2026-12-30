import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Layout } from '../components/layout/Layout'
import { ErrorBoundary } from '../components/common/ErrorBoundary'
import { HomePage } from '../pages/HomePage'

// Route-based code splitting: every page except the homepage loads on demand.
const AllCalculatorsPage = lazy(() => import('../pages/AllCalculatorsPage').then((m) => ({ default: m.AllCalculatorsPage })))
const CategoryPage = lazy(() => import('../pages/CategoryPage').then((m) => ({ default: m.CategoryPage })))
const CalculatorPage = lazy(() => import('../pages/CalculatorPage').then((m) => ({ default: m.CalculatorPage })))
const SearchPage = lazy(() => import('../pages/SearchPage').then((m) => ({ default: m.SearchPage })))
const FavoritesPage = lazy(() => import('../pages/FavoritesPage').then((m) => ({ default: m.FavoritesPage })))
const AboutPage = lazy(() => import('../pages/AboutPage').then((m) => ({ default: m.AboutPage })))
const ContactPage = lazy(() => import('../pages/ContactPage').then((m) => ({ default: m.ContactPage })))
const PrivacyPage = lazy(() => import('../pages/LegalPages').then((m) => ({ default: m.PrivacyPage })))
const TermsPage = lazy(() => import('../pages/LegalPages').then((m) => ({ default: m.TermsPage })))
const DisclaimerPage = lazy(() => import('../pages/LegalPages').then((m) => ({ default: m.DisclaimerPage })))
const MethodologyPage = lazy(() => import('../pages/LegalPages').then((m) => ({ default: m.MethodologyPage })))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })))

function PageFallback() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24" aria-busy="true" aria-live="polite">
      <div className="h-8 w-1/2 animate-pulse rounded-lg bg-ink-200 dark:bg-ink-800" />
      <div className="mt-4 h-4 w-full animate-pulse rounded bg-ink-100 dark:bg-ink-800" />
      <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-ink-100 dark:bg-ink-800" />
      <span className="sr-only">Loading…</span>
    </div>
  )
}

function AppErrorFallback() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">Something went wrong on this page</h1>
      <p className="mt-2 text-ink-600 dark:text-ink-300">The rest of CalcNova is unaffected. Reload the page to try again.</p>
      <button type="button" onClick={() => window.location.reload()} className="cn-btn-primary mt-6">Reload the page</button>
    </div>
  )
}

export function App() {
  return (
    <ErrorBoundary fallback={<AppErrorFallback />}>
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/calculators" element={<AllCalculatorsPage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/calculator/:slug" element={<CalculatorPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/disclaimer" element={<DisclaimerPage />} />
          <Route path="/methodology" element={<MethodologyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
    </ErrorBoundary>
  )
}
