import { HugeiconsIcon } from '@hugeicons/react'
import { GithubIcon, Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'
import { useTheme } from '@/lib/theme'
import { GITHUB_URL, LogoMark } from './Logo'

export function Header({ path }: { path: string }) {
  const { dark, toggle } = useTheme()
  const onComponents = path.startsWith('/components')

  return (
    <header className="site-header">
      <div className="mx-auto flex h-16 w-full max-w-[1280px] items-center gap-4 px-5 sm:px-8">
        <a href="#/" className="flex items-center gap-2.5" aria-label="Zujaj home">
          <LogoMark className="size-[30px] rounded-[10px] shadow-[0_8px_16px_-8px_rgba(10,108,255,0.7)]" />
          <span className="flex items-baseline gap-2">
            <span className="font-display text-[21px] font-bold tracking-[-0.03em]">Zujaj</span>
            <span lang="ar" className="text-[15px] leading-none text-[var(--site-muted)]">
              زجاج
            </span>
          </span>
        </a>

        <nav className="ml-auto flex items-center gap-1" aria-label="Main">
          <a
            href="#/"
            className="site-nav-link hidden items-center sm:inline-flex"
            aria-current={path === '/' ? 'page' : undefined}
          >
            Overview
          </a>
          <a
            href="#/components/press"
            className="site-nav-link inline-flex items-center"
            aria-current={onComponents ? 'page' : undefined}
          >
            Components
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="site-nav-link hidden items-center gap-1.5 sm:inline-flex"
          >
            <HugeiconsIcon icon={GithubIcon} size={16} />
            GitHub
          </a>
          <button
            type="button"
            onClick={toggle}
            className="site-icon-btn ml-1.5"
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={dark ? 'Light theme' : 'Dark theme'}
          >
            <HugeiconsIcon icon={dark ? Sun03Icon : Moon02Icon} size={18} />
          </button>
        </nav>
      </div>
    </header>
  )
}
