import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem('theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Storage can be blocked. Fall through to the system setting.
  }
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(initialTheme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const next = theme === 'dark' ? 'light' : 'dark'
  function change() {
    setTheme(next)
    try {
      localStorage.setItem('theme', next)
    } catch {
      // The choice still applies for this visit.
    }
  }
  return <button type="button" className="theme" onClick={change}>Switch to {next}</button>
}
