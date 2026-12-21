import { useEffect, useState } from 'react'

/** The current in-app path, e.g. `/` or `/components/press`. Hash routing keeps Pages happy. */
export function readPath(): string {
  if (typeof window === 'undefined') return '/'
  const raw = window.location.hash.replace(/^#/, '')
  if (!raw || raw === '/') return '/'
  return raw.startsWith('/') ? raw : `/${raw}`
}

export function usePath(): string {
  const [path, setPath] = useState<string>(readPath)
  useEffect(() => {
    const onChange = () => setPath(readPath())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return path
}

export function navigate(to: string) {
  if (typeof window === 'undefined') return
  const target = `#${to}`
  if (window.location.hash === target) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  window.location.hash = to
}
