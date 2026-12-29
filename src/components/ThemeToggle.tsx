import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

function initialTheme() {
  try {
    const saved = localStorage.getItem('theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // penyimpanan diblokir: ikuti pengaturan perangkat
  }
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(initialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      localStorage.setItem('theme', next)
    } catch {
      // tema tetap berganti, hanya tidak diingat
    }
  }

  const label = theme === 'dark' ? 'Pakai mode terang' : 'Pakai mode gelap'

  return (
    <button onClick={toggle} aria-label={label} title={label} className="rounded-lg p-2 hover:bg-white/10">
      {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  )
}
