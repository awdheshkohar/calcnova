// Prints the calculator catalogue as Markdown (used to keep the README in sync).
import { build } from 'esbuild'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
await mkdir(resolve(root, '.tmp'), { recursive: true })
await build({ entryPoints: [resolve(root, 'src/calculators/registry.ts')], bundle: true, format: 'esm', platform: 'node', outfile: resolve(root, '.tmp/registry.mjs'), logLevel: 'silent' })
const { calculators } = await import('file://' + resolve(root, '.tmp/registry.mjs') + '?t=' + Date.now())
const groups = {}
for (const c of calculators) (groups[c.category] ??= []).push(c)
const names = { math: 'Mathematics', finance: 'Finance', conversion: 'Conversions', 'date-time': 'Date & Time', science: 'Science & Engineering', construction: 'Construction & Home', developer: 'Developer Tools', education: 'Education & Student Tools' }
for (const [k, list] of Object.entries(groups)) {
  console.log(`\n**${names[k]}** (${list.length})\n`)
  console.log(list.map((c) => `[${c.name}](src/calculators/${k}) — \`/calculator/${c.slug}\``).join('\n'))
}
console.log('\nTOTAL', calculators.length)
