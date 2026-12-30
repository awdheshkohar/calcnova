# CalcNova — Next-Generation Calculator Platform

CalcNova is a free, private, browser-only calculator platform: **50 working calculators** across **8 categories**, each with its own page, formula, worked example, FAQs and unit tests.

- **No backend, no database, no login, no API keys, no tracking.**
- Every calculation runs on the user's device in JavaScript.
- Static build — host it for free on any static host.
- Installable as a PWA and works offline once cached.

> Inspired by the breadth of Calculator.net, but with an original brand, layout, copy, design system and codebase. Nothing was copied from it.

---

## 1. Quick start

```bash
npm install          # install dependencies
npm run dev          # local development server (http://localhost:5173)
npm test             # Vitest unit tests (254 tests)
npm run build        # sitemap → typecheck → production build to dist/
npm run preview      # serve the production build on http://127.0.0.1:4173
npm run test:e2e     # Playwright end-to-end tests against the preview build
npm run typecheck    # tsc --noEmit
npm run sitemap      # regenerate public/sitemap.xml from the registry
```

For the E2E tests you need a browser. Either run `npx playwright install chromium`, or point at an installed Chrome:

```bash
CHROME_PATH=/usr/bin/google-chrome npm run test:e2e
```

---

## 2. What is inside

### Pages
| Route | Page |
| --- | --- |
| `/` | Homepage: hero, global search, popular calculators, categories, featured tools, recently used, guides, "why CalcNova" |
| `/calculators` | All calculators with live filter, category chips and sorting |
| `/category/:slug` | Category pages (8) |
| `/calculator/:slug` | Individual calculator page (50) |
| `/search?q=` | Search results |
| `/favorites` | Calculators saved on this device |
| `/about`, `/contact`, `/methodology` | Information pages |
| `/privacy`, `/terms`, `/disclaimer` | Legal pages |
| `*` | Custom 404 page |

### Calculator page anatomy
Breadcrumb → title & description → input form with validation → result (headline figure, breakdown rows, optional chart) → copy / CSV export / print / share-link actions → formula → variable definitions → worked example (computed live by the same function the calculator uses) → educational sections → FAQs → disclaimer where relevant → related calculators.

### Advanced features
- Global search + **command palette** (`Ctrl/⌘ + K`, or `/`)
- Category filters and sorting
- Favorites, recently used, local calculation history (localStorage only)
- Copy results, CSV export, print-friendly layout, shareable URLs (inputs live in the query string and re-calculate on load)
- Charts (Recharts) where they add value: compound interest, SIP, FD, EMI split, income-tax slabs
- Dark / light / system theme, responsive layout, toast notifications
- Keyboard shortcuts, skip-to-content link, visible focus states, reduced-motion support

### Privacy model
| Data | Where it lives | Sent anywhere? |
| --- | --- | --- |
| Calculator inputs | Page memory + the URL when you press Calculate | No |
| Favorites, history, theme | `localStorage` (`calcnova.*` keys) | No |
| Analytics / cookies | None | — |

---

## 3. Calculator catalogue (50)

**Mathematics (6)** — Percentage · Average (mean/median/mode) · Quadratic equation solver · GCD & LCM · Standard deviation · Factorial

**Finance (9)** — Simple interest · Compound interest · EMI · SIP · GST · Income tax (India, new regime FY 2025-26 / FY 2026-27) · Discount · Fixed deposit · Profit margin

**Conversions (8)** — Length · Weight · Temperature · Area · Speed · Volume · Data storage · Time units

**Date & Time (5)** — Age · Date difference · Add/subtract days · Time duration · Working days

**Science & Engineering (6)** — BMI · Calorie (BMR/TDEE, Mifflin-St Jeor) · Ohm's law · Density · Speed–distance–time · Molarity

**Construction & Home (5)** — Paint · Tiles · Concrete (cement/sand/aggregate) · Bricks · Area of shapes

**Developer Tools (7)** — Base64 · URL encode/decode · Number base converter · Colour converter (HEX/RGB/HSL/CMYK + WCAG contrast) · Password generator · UUID v4 · Unix timestamp

**Education & Student Tools (4)** — GPA · Marks percentage & grade · Attendance · Word count

Every calculator is registered in `src/calculators/registry.ts` and is only listed once its formula, validation, explanation and tests exist.

---

## 4. Project structure

```
src/
  app/            App router (route-based code splitting)
  components/
    layout/       Layout, page shell
    navigation/   Header, footer, command palette
    calculator/   CalculatorRunner (form + result engine), CalculatorCard
    charts/       Recharts chart renderer (lazy-loaded)
    common/       Icon map, logo, breadcrumbs, toast, error boundary
  calculators/    Calculation logic, one folder per category
    math/ finance/ conversion/ date-time/ science/ construction/ developer/ education/
    registry.ts   Single source of truth
  data/           Category definitions
  hooks/          useSeo, useTheme, useFavorites, useHistory, useLocalStorage
  lib/            num, validate, list, csv, dates (pure helpers)
  pages/          One file per page
  styles/         Tailwind entry + design tokens
  tests/          Vitest unit tests (formulas, validation, registry, helpers)
  types/          Calculator contract (CalculatorDef, FieldDef, Result…)
tests/e2e/        Playwright end-to-end tests
public/           manifest, service worker, robots.txt, sitemap.xml, icons
scripts/          sitemap generator, catalogue lister
```

**Separation of concerns:** a calculator is a plain data object — inputs schema, validation, and a pure `calculate(values)` function. The UI (`CalculatorRunner`) renders any calculator from that schema, so logic never lives in a component and every calculator is testable in Node.

### Adding a calculator
1. Create the definition in the matching `src/calculators/<category>/index.ts` (fields, `validate`, `calculate`, formula, variables, example, content, faqs, related).
2. Export it in that category's array (the registry picks it up automatically).
3. Add unit tests in `src/tests/` with independently calculated expected values.
4. Run `npm test` — the registry test enforces metadata, unique ids/slugs, a valid worked example, valid related links and that empty input is rejected.
5. `npm run sitemap` (also part of `npm run build`) adds it to the sitemap.

---

## 5. Design system

- **Brand:** CalcNova — a "nova" spark mark in a rounded gradient tile (inline SVG, no image request).
- **Palette:** brand blue (`#3862f5`) to teal accent (`#14b8a6`) on a cool slate/ink neutral scale; separate dark tokens.
- **Type:** Inter/system stack, tight tracking on headings, mono for formulas.
- **Layout:** bento grid on the homepage, rounded-2xl cards, soft borders, layered shadows, subtle gradients, restrained motion.
- **Components:** `.cn-card`, `.cn-input`, `.cn-btn*`, `.cn-chip`, `.cn-bento` defined once in `src/styles/index.css`.
- **Icons:** Lucide, mapped by name through `components/common/Icon.tsx`.

---

## 6. SEO

- Unique `<title>`, meta description, canonical URL, Open Graph and Twitter tags per route (`useSeo`).
- JSON-LD: `WebSite` + `SearchAction` on home, `SoftwareApplication` + `BreadcrumbList` + `FAQPage` on calculator pages, `CollectionPage` on listings.
- Semantic HTML (one `h1`, `header`/`main`/`footer`/`nav`/`section`/`article`), breadcrumbs, internal links between related calculators and categories.
- `public/robots.txt` (blocks `/search` and `/favorites`), `public/sitemap.xml` generated from the registry at build time.
- Clean, keyword-based URLs (`/calculator/emi-calculator`).

**Important:** none of this guarantees Google rankings. SEO depends on content quality, competition and factors outside the code. What is here is a correct technical foundation.

### Hosting note (SPA routing)
This is a single-page app. Configure the host to rewrite unknown paths to `/index.html`:
- **Netlify:** `public/_redirects` is included (`/* /index.html 200`).
- **Vercel:** `vercel.json` is included (rewrite + immutable asset caching).
- **Cloudflare Pages:** automatic for SPAs, or add a `_redirects` rule.
- **GitHub Pages:** needs a `404.html` copy of `index.html` (or use a hash router); documented in the deployment section.
- **Nginx:** `try_files $uri $uri/ /index.html;`

If you deploy to a domain other than `https://calcnova.app`, update `SITE` in `src/hooks/useSeo.ts` and `scripts/generate-sitemap.mjs`, plus the URLs in `index.html`.

---

## 7. Performance

- Route-based code splitting (every page except the homepage is lazy-loaded).
- Recharts is isolated in its own chunk **and** loaded lazily only when a calculator actually renders a chart.
- No web fonts requested — system font stack; no images on content pages.
- Production build: ~75 kB gzip for the app entry, ~46 kB for React, ~114 kB for the charts chunk (only on chart pages).
- Long-lived cache headers for hashed assets (see `vercel.json`).

---

## 8. PWA & offline

- `public/manifest.webmanifest` — installable, with shortcuts.
- `public/sw.js` — precaches the app shell, caches static assets cache-first, serves the cached shell for navigations when offline, and cleans old caches on activate.
- The service worker registers in production only (`src/main.tsx`).
- A calculator page you have opened once (and calculated on) works fully offline. The chart chunk loads on first chart render; if it is not cached yet, the numbers still render and the chart area shows a clear message instead of breaking the page.
- When you ship an update, bump `CACHE` in `public/sw.js` so clients pick up the new shell.

---

## 9. Accessibility (WCAG 2.2 AA targets)

- Semantic landmarks, skip link, single `h1` per page, labelled forms (`label for`, `aria-describedby`, `aria-invalid`, `role="alert"` on errors).
- Live regions for results and toasts, keyboard-navigable command palette (arrows/Enter/Esc), visible focus rings.
- Colour contrast chosen for AA in both themes; `prefers-reduced-motion` disables animations.
- Charts have `role="img"` with a descriptive label; every number in a chart is also in the table of results.

---

## 10. Testing

- **Unit (Vitest, 254 tests):** every calculator's formula against independently calculated values, boundary and invalid inputs, division-by-zero and negative-number handling, date/leap-year edge cases, unit-conversion factors, helper functions, and registry integrity (metadata, unique ids, valid worked example, valid related links, empty input rejected).
- **End-to-end (Playwright, 19 tests):** home, navigation, command palette, EMI calculation, validation, shareable links, theme persistence, favorites/history, clipboard + CSV download, search, filters, 404, every calculator page renders without console errors, every category page, internal links resolve, offline calculation via the service worker, mobile menu and a 360 px layout with no horizontal overflow.

```bash
npm test
CHROME_PATH=/usr/bin/google-chrome npm run test:e2e
```

---

## 11. Deployment (free tiers)

Build once:

```bash
npm run build   # outputs dist/
```

**Vercel** — `vercel --prod` (or import the repo; framework preset: Vite; output `dist`). `vercel.json` handles rewrites and caching.

**Netlify** — `netlify deploy --prod --dir=dist` (build command `npm run build`). `_redirects` is already in `public/`.

**Cloudflare Pages** — build command `npm run build`, output directory `dist`.

**GitHub Pages** — build, then publish `dist` (e.g. with `actions/deploy-pages`). Because GitHub Pages has no rewrites, also copy `dist/index.html` to `dist/404.html` so deep links work; or set `basename` on the router if hosting under a sub-path and adjust asset paths in `vite.config.ts`.

**Any static server / Nginx** — serve `dist/` with `try_files $uri $uri/ /index.html;`.

There is nothing else to configure: no environment variables, no database, no server.

---

## 12. Important decisions & honest limits

| Decision | Why |
| --- | --- |
| Hand-written service worker instead of a PWA plugin | Keeps the dependency list small and the caching behaviour easy to read. |
| 50 complete calculators, not hundreds of stubs | The brief forbids placeholder pages; each listed calculator has logic, tests, content and FAQs. |
| No currency converter | Live exchange rates require a network API, which conflicts with "no backend / no external transmission". |
| Income tax limited to ₹50 lakh gross | Above that, surcharge and marginal relief on surcharge apply. Rather than approximate, the calculator rejects the input and says why. |
| Income tax covers the **new regime only** | It is the default regime; the old regime's deduction rules are a separate, larger model. |
| Compound interest: lump sum compounds at the chosen frequency; monthly contributions compound monthly | Matches how banks and SIP calculators actually work; stated on the page. |
| Month/year conversions use average lengths (30.436875 d / 365.25 d) | Calendar months are not fixed; the page says so and points to the date calculators. |
| Charts are lazy | Saves ~114 kB gzip on the 44 calculator pages without charts. |
| Worked examples are computed at runtime | They cannot drift out of sync with the formula. |

### Known limitations
- Income tax: new regime only, no surcharge (gross capped at ₹50 lakh), no special-rate income, resident individuals.
- No accounts, so favorites/history do not sync across devices (by design).
- Offline: a calculator never opened before going offline will not load (its chunk is not cached yet).
- Bricks/concrete use standard Indian site rules of thumb (500 bricks/m³, dry factor 1.54); actual site conditions vary.

---

## 13. Licence & content

All calculator logic, copy, design and code in this repository are original work created for CalcNova. Formula references are standard textbook/published formulas (cited in-page where they are policy-specific, e.g. the Income Tax Department slabs and the PIB Budget 2025 announcement).
