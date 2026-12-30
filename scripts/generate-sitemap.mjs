// Generates public/sitemap.xml from the calculator registry.
// Runs before `vite build`. Uses esbuild (already a Vite dependency) to load the TypeScript registry.
import { build } from 'esbuild'
import { writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const tmp = resolve(root, '.tmp/registry.mjs')

await mkdir(resolve(root, '.tmp'), { recursive: true })
await build({
  entryPoints: [resolve(root, 'src/calculators/registry.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: tmp,
  logLevel: 'silent',
})

const { calculators } = await import('file://' + tmp + '?t=' + Date.now())

const SITE = 'https://calcnova.app'
const today = new Date().toISOString().slice(0, 10)
const categories = ['math', 'finance', 'conversion', 'date-time', 'science', 'construction', 'developer', 'education']

const urls = [
  { loc: '/', priority: '1.0', changefreq: 'weekly' },
  { loc: '/calculators', priority: '0.9', changefreq: 'weekly' },
  { loc: '/about', priority: '0.5', changefreq: 'monthly' },
  { loc: '/contact', priority: '0.3', changefreq: 'yearly' },
  { loc: '/methodology', priority: '0.5', changefreq: 'monthly' },
  { loc: '/privacy', priority: '0.3', changefreq: 'yearly' },
  { loc: '/terms', priority: '0.3', changefreq: 'yearly' },
  { loc: '/disclaimer', priority: '0.3', changefreq: 'yearly' },
  ...categories.map((c) => ({ loc: `/category/${c}`, priority: '0.7', changefreq: 'weekly' })),
  ...calculators.map((c) => ({ loc: `/calculator/${c.slug}`, priority: '0.8', changefreq: 'monthly' })),
]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${SITE}${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`

await writeFile(resolve(root, 'public/sitemap.xml'), xml, 'utf8')
console.log(`sitemap.xml written with ${urls.length} URLs (${calculators.length} calculators)`)
