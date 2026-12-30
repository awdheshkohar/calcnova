/** Parse a free-text list of numbers separated by commas, spaces or new lines. */
export function parseNumberList(raw: string | undefined): { values: number[]; invalid: string[] } {
  const tokens = String(raw ?? '')
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean)
  const values: number[] = []
  const invalid: string[] = []
  for (const t of tokens) {
    const n = Number(t)
    if (t !== '' && Number.isFinite(n)) values.push(n)
    else invalid.push(t)
  }
  return { values, invalid }
}
