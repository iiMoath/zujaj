import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'zujaj-theme'

function currentlyDark(): boolean {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
}

function applyTheme(dark: boolean) {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('dark', dark)
  try {
    localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light')
  } catch {
    /* private mode */
  }
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', dark ? '#08090b' : '#eef0f3')
}

/** Reads the class set by the inline script in index.html and toggles it. */
export function useTheme() {
  const [dark, setDark] = useState(currentlyDark)

  useEffect(() => {
    setDark(currentlyDark())
    const onChange = () => setDark(currentlyDark())
    window.addEventListener('zujaj:theme', onChange)
    return () => window.removeEventListener('zujaj:theme', onChange)
  }, [])

  const toggle = useCallback(() => {
    applyTheme(!currentlyDark())
    window.dispatchEvent(new Event('zujaj:theme'))
  }, [])

  return { dark, toggle }
}
