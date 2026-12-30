import { useCallback, useEffect, useState } from 'react'
import { readStorage, writeStorage } from './useLocalStorage'

export type Theme = 'light' | 'dark' | 'system'
const KEY = 'calcnova.theme'

function applyTheme(theme: Theme) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const dark = theme === 'dark' || (theme === 'system' && prefersDark)
  document.documentElement.classList.toggle('dark', dark)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', dark ? '#0b0e1c' : '#3862f5')
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => readStorage<Theme>(KEY, 'system'))

  useEffect(() => {
    applyTheme(theme)
    writeStorage(KEY, theme)
    if (theme !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyTheme('system')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [theme])

  const setTheme = useCallback((t: Theme) => setThemeState(t), [])
  const toggle = useCallback(() => {
    const isDark = document.documentElement.classList.contains('dark')
    setThemeState(isDark ? 'light' : 'dark')
  }, [])
  return { theme, setTheme, toggle }
}
