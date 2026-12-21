import { useEffect } from 'react'
import { DEMO_BY_SLUG } from '@/demos/registry'
import { usePath } from '@/lib/router'
import { DemoPage } from '@/site/DemoPage'
import { Footer } from '@/site/Footer'
import { Header } from '@/site/Header'
import { Home } from '@/site/Home'

function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center px-5 py-28 text-center">
      <p className="font-display text-[72px] leading-none font-extrabold tracking-[-0.05em]">404</p>
      <h1 className="mt-4 font-display text-[26px] font-bold tracking-[-0.025em]">No component at this address</h1>
      <p className="mt-2 max-w-[42ch] text-[15px] leading-relaxed text-[var(--site-muted)]">
        The page you asked for does not exist. Pick a component from the overview, or jump straight into the first demo.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <a href="#/" className="btn-primary">
          Back to overview
        </a>
        <a href="#/components/press" className="btn-secondary">
          Open Press
        </a>
      </div>
    </div>
  )
}

export function App() {
  const path = usePath()
  const match = /^\/components\/([\w-]+)\/?$/.exec(path)
  const entry = match ? DEMO_BY_SLUG.get(match[1]) : undefined
  const isHome = path === '/'

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [path])

  useEffect(() => {
    document.title = entry
      ? `${entry.name} · ${entry.verb} — Zujaj`
      : isHome
        ? 'Zujaj — Liquid glass for React'
        : 'Not found — Zujaj'
  }, [entry, isHome, path])

  return (
    <div className="flex min-h-dvh flex-col">
      <Header path={path} />
      <div className="flex-1" data-sweep-root>
        {isHome ? <Home /> : entry ? <DemoPage entry={entry} /> : <NotFound />}
      </div>
      <Footer />
    </div>
  )
}
