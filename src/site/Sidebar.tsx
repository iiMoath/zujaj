import { CATEGORIES, DEMOS, demosInCategory } from '@/demos/registry'

/** Sticky table of contents on large screens. */
export function Sidebar({ slug }: { slug: string }) {
  return (
    <aside className="hidden w-[252px] shrink-0 lg:block" aria-label="Components">
      <div className="site-scroll-light sticky top-[84px] max-h-[calc(100dvh-108px)] overflow-y-auto pr-2 pb-10">
        <a href="#/" className="site-side-link mb-5">
          <span className="site-side-dot" />
          Overview
        </a>
        {CATEGORIES.map((category) => (
          <div key={category.id} className="mb-5">
            <p className="mb-1.5 px-2.5 text-[12px] font-semibold text-[var(--site-faint)]">{category.title}</p>
            <ul className="flex flex-col gap-0.5">
              {demosInCategory(category.id).map((demo) => (
                <li key={demo.slug}>
                  <a
                    href={`#/components/${demo.slug}`}
                    className="site-side-link"
                    aria-current={demo.slug === slug ? 'page' : undefined}
                  >
                    <span className="site-side-dot" />
                    <span>{demo.verb}</span>
                    <span className="ml-auto font-mono text-[10.5px] text-[var(--site-faint)]">{demo.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  )
}

/** On small screens the same list becomes a scrollable row of chips. */
export function MobileNav({ slug }: { slug: string }) {
  return (
    <nav className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8 lg:hidden" aria-label="Components">
      {DEMOS.map((demo) => (
        <a
          key={demo.slug}
          href={`#/components/${demo.slug}`}
          className="site-chip"
          aria-current={demo.slug === slug ? 'page' : undefined}
        >
          {demo.verb}
        </a>
      ))}
    </nav>
  )
}
