import { GITHUB_URL, LogoMark } from './Logo'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[var(--site-line-soft)]">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-5 px-5 py-9 text-[13px] text-[var(--site-muted)] sm:px-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2.5">
          <LogoMark className="size-6 rounded-lg" />
          <span>Zujaj — liquid glass components for React. MIT licensed.</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a className="transition-colors hover:text-[var(--site-ink)]" href={GITHUB_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a
            className="transition-colors hover:text-[var(--site-ink)]"
            href={`${GITHUB_URL}#readme`}
            target="_blank"
            rel="noreferrer"
          >
            README
          </a>
          <span className="hidden h-3 w-px bg-[var(--site-line)] sm:block" />
          <span>
            Built by{' '}
            <a className="font-medium text-[var(--site-ink)] hover:underline" href="https://github.com/iiMoath" target="_blank" rel="noreferrer">
              Moath Albaqawi
            </a>
          </span>
        </div>
      </div>
    </footer>
  )
}
