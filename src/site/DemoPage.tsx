import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { Fragment, type ReactNode } from 'react'
import { CATEGORIES, neighbours, type DemoEntry, type PropDoc } from '@/demos/registry'
import { CodeBlock } from './CodeBlock'
import { MobileNav, Sidebar } from './Sidebar'

/** Renders `inline code` spans inside plain text. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g)
  return (
    <>
      {parts.map((part, i) => {
        if (part.length > 1 && part.startsWith('`') && part.endsWith('`')) {
          return (
            <code
              key={i}
              className="rounded-[6px] border border-[var(--site-line-soft)] bg-[color-mix(in_srgb,var(--site-panel)_80%,transparent)] px-1.5 py-0.5 font-mono text-[0.86em] text-[var(--site-ink)]"
            >
              {part.slice(1, -1)}
            </code>
          )
        }
        return <Fragment key={i}>{part}</Fragment>
      })}
    </>
  )
}

function PropsTable({ props }: { props: PropDoc[] }) {
  return (
    <div className="site-scroll-light overflow-x-auto rounded-[20px] border border-[var(--site-line-soft)] bg-[color-mix(in_srgb,var(--site-panel)_55%,transparent)]">
      <table className="site-props">
        <thead>
          <tr>
            <th scope="col">Prop</th>
            <th scope="col">Type</th>
            <th scope="col">Default</th>
            <th scope="col">Notes</th>
          </tr>
        </thead>
        <tbody>
          {props.map((prop) => (
            <tr key={prop.name}>
              <td className="font-mono text-[12.5px] font-medium whitespace-nowrap text-[var(--site-ink)]">{prop.name}</td>
              <td className="font-mono text-[12px] text-[var(--site-accent-deep)]">{prop.type}</td>
              <td className="font-mono text-[12px] whitespace-nowrap text-[var(--site-muted)]">{prop.defaultValue ?? '—'}</td>
              <td className="text-[var(--site-muted)]">
                <RichText text={prop.note} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PagerLink({ demo, direction }: { demo: DemoEntry; direction: 'prev' | 'next' }): ReactNode {
  const prev = direction === 'prev'
  return (
    <a
      href={`#/components/${demo.slug}`}
      className={`site-pager-card group ${prev ? '' : 'items-end text-right'}`}
    >
      <span className="flex items-center gap-1.5 text-[12.5px] text-[var(--site-faint)]">
        {prev && <HugeiconsIcon icon={ArrowLeft01Icon} size={13} />}
        {prev ? 'Previous' : 'Next'}
        {!prev && <HugeiconsIcon icon={ArrowRight01Icon} size={13} />}
      </span>
      <span className="mt-0.5 font-display text-[20px] leading-none font-semibold tracking-[-0.02em]">{demo.verb}</span>
      <span className="font-mono text-[11.5px] text-[var(--site-muted)]">{demo.name}</span>
    </a>
  )
}

export function DemoPage({ entry }: { entry: DemoEntry }) {
  const { prev, next } = neighbours(entry.slug)
  const category = CATEGORIES.find((c) => c.id === entry.category)
  const Demo = entry.Demo

  return (
    <div className="mx-auto flex w-full max-w-[1280px] gap-10 px-5 pt-4 pb-20 sm:px-8 lg:pt-8">
      <Sidebar slug={entry.slug} />

      <main className="min-w-0 flex-1 xl:max-w-[920px]">
        <MobileNav slug={entry.slug} />

        <header className="pt-5 lg:pt-1">
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-[var(--site-faint)]">
            <span>{category?.title}</span>
            <span aria-hidden="true">/</span>
            <span className="font-mono text-[12px]">{entry.name}</span>
            {entry.also && (
              <>
                <span aria-hidden="true">/</span>
                <span className="font-mono text-[12px]">{entry.also}</span>
              </>
            )}
          </p>

          <div className="mt-3 flex flex-wrap items-end gap-x-4 gap-y-1.5">
            <h1 className="font-display text-[clamp(2.1rem,4.4vw,3.4rem)] leading-[0.95] font-extrabold tracking-[-0.04em]">
              {entry.name}
            </h1>
            <span className="mb-1 font-display text-[21px] leading-none font-semibold tracking-[-0.02em] text-[var(--site-accent)]">
              {entry.verb}
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-3">
            {entry.description.map((paragraph, i) => (
              <p key={i} className="site-lead">
                <RichText text={paragraph} />
              </p>
            ))}
          </div>
        </header>

        <section aria-label="Live demo" className="mt-8">
          <div className="site-stage">
            {entry.bleed ? (
              <Demo />
            ) : (
              <div className="flex min-h-[340px] items-center justify-center px-4 py-10 sm:px-8">
                <Demo />
              </div>
            )}
          </div>
        </section>

        <section className="mt-14" aria-labelledby="usage-title">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
            <h2 id="usage-title" className="font-display text-[24px] font-bold tracking-[-0.025em]">
              Usage
            </h2>
            <span className="pb-0.5 text-[13px] text-[var(--site-faint)]">The demo file, exactly as it runs above.</span>
          </div>
          <CodeBlock code={entry.code} filename={entry.filename} />
        </section>

        <section className="mt-14" aria-labelledby="props-title">
          <h2 id="props-title" className="mb-4 font-display text-[24px] font-bold tracking-[-0.025em]">
            Props
          </h2>
          <PropsTable props={entry.props} />
        </section>

        <section className="mt-14" aria-labelledby="notes-title">
          <h2 id="notes-title" className="mb-4 font-display text-[24px] font-bold tracking-[-0.025em]">
            Good to know
          </h2>
          <ul className="flex flex-col gap-3.5">
            {entry.notes.map((note) => (
              <li key={note} className="flex gap-3 text-[14.5px] leading-[1.65] text-[var(--site-muted)]">
                <span aria-hidden="true" className="mt-[0.62em] size-1.5 shrink-0 rounded-full bg-[var(--site-accent)]" />
                <span>
                  <RichText text={note} />
                </span>
              </li>
            ))}
          </ul>
        </section>

        <nav className="mt-16 grid grid-cols-2 gap-3" aria-label="Components">
          {prev ? <PagerLink demo={prev} direction="prev" /> : <span />}
          {next ? <PagerLink demo={next} direction="next" /> : <span />}
        </nav>
      </main>
    </div>
  )
}
