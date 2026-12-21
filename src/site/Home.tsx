import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, ArrowRight02Icon, GithubIcon, PlayIcon } from '@hugeicons/core-free-icons'
import type { CSSProperties } from 'react'
import { GlassButton } from '@/components/liquid-glass'
import { CATEGORIES, demosInCategory, type DemoEntry } from '@/demos/registry'
import { navigate } from '@/lib/router'
import { CodeBlock } from './CodeBlock'
import { GITHUB_URL } from './Logo'

/* -------------------------------------------------------------------------- */
/*  Hero                                                                       */
/* -------------------------------------------------------------------------- */

const COLS = 13
const ROWS = 7

/** 1 around the middle of the grid, falling to 0 at its edge. */
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}

const HERO_COLOURS = ['#0a84ff', '#ff6b3d', '#30d158', '#ff375f', '#ffd60a', '#bf5af2']

function HeroRow({ shift, seconds, reverse = false }: { shift: number; seconds: number; reverse?: boolean }) {
  const pills = [...HERO_COLOURS, ...HERO_COLOURS].map((_, i) => HERO_COLOURS[(i + shift) % HERO_COLOURS.length])
  return (
    <div
      data-glass-marquee
      className="flex w-max"
      style={{ '--glass-marquee-duration': `${seconds}s`, animationDirection: reverse ? 'reverse' : undefined } as CSSProperties}
    >
      {[0, 1].map((half) => (
        <div key={half} className="flex gap-3 pr-3">
          {pills.map((colour, i) => (
            <span key={i} className="h-12 w-24 shrink-0 rounded-full" style={{ background: colour }} />
          ))}
        </div>
      ))}
    </div>
  )
}

// Rows fade in at both sides through an SVG ramp (clear at the edges, solid from 10% in).
const FADE = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 1" preserveAspectRatio="none"><linearGradient id="f"><stop offset="0" stop-opacity="0"/><stop offset=".08"/><stop offset=".92"/><stop offset="1" stop-opacity="0"/></linearGradient><rect width="100" height="1" fill="url(#f)"/></svg>',
)}")`
const fadeMask: CSSProperties = {
  maskImage: FADE,
  WebkitMaskImage: FADE,
  maskSize: '100% 100%',
  WebkitMaskSize: '100% 100%',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
}

function HeroStage() {
  return (
    <div>
      <div className="site-shell site-hero-stage relative isolate flex items-center justify-center">
        <div
          aria-hidden
          className="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]"
        >
          {Array.from({ length: COLS * ROWS }, (_, i) => (
            <span key={i} className="relative size-10" style={{ opacity: fade(i % COLS, Math.floor(i / COLS)) }}>
              <span className="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
              <span className="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
            </span>
          ))}
        </div>

        <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-3 overflow-hidden" style={fadeMask}>
          <HeroRow shift={0} seconds={34} />
          <HeroRow shift={3} seconds={42} reverse />
        </div>

        <span className="site-live-chip pointer-events-none absolute top-4 left-4">
          <span className="hero-chip-dot site-pulse" />
          Live glass
        </span>

        <GlassButton
          size="xl"
          tint={0.06}
          icon={<HugeiconsIcon icon={PlayIcon} />}
          iconPosition="start"
          onClick={() => navigate('/components/merge')}
        >
          Play
        </GlassButton>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4 px-1 text-[13px] text-[var(--site-muted)]">
        <span>
          A real <span className="font-mono text-[12px] text-[var(--site-ink)]">GlassButton</span> over moving colour — nothing
          here is a recording.
        </span>
        <a
          href="#/components/press"
          className="hidden items-center gap-1 font-medium whitespace-nowrap text-[var(--site-ink)] hover:underline sm:inline-flex"
        >
          Open the demo <HugeiconsIcon icon={ArrowRight01Icon} size={14} />
        </a>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  How it works                                                               */
/* -------------------------------------------------------------------------- */

function LensDiagram() {
  return (
    <svg viewBox="0 0 32 32" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <rect x="5" y="9" width="22" height="14" rx="7" />
      <path d="M7.6 11.8a5.2 5.2 0 0 1 3.8-1.9" strokeOpacity="0.4" />
      <path d="M1.5 16h5.3" strokeOpacity="0.45" />
      <path d="M10 16c3.2 0 3.2-4.4 6.4-4.4s3.2 4.4 6.4 4.4" stroke="#0a6cff" strokeWidth="1.8" />
      <path d="M25.5 16h5" strokeOpacity="0.45" />
    </svg>
  )
}

function LiveDiagram() {
  return (
    <svg viewBox="0 0 32 32" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M4 8.5h24M4 16h24M4 23.5h24M8.5 4v24M16 4v24M23.5 4v24" strokeOpacity="0.22" />
      <circle cx="17" cy="16" r="7.4" fill="#0a84ff" fillOpacity="0.28" stroke="none" />
      <circle cx="12.4" cy="19.2" r="5" fill="#ff6b3d" fillOpacity="0.34" stroke="none" />
      <rect x="6.5" y="11" width="19" height="10" rx="5" fill="var(--site-panel)" fillOpacity="0.55" />
      <path d="M10 13.6h4.5" strokeOpacity="0.45" />
    </svg>
  )
}

function FilesDiagram() {
  return (
    <svg viewBox="0 0 32 32" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="10" y="4.5" width="16" height="18" rx="4.5" strokeOpacity="0.32" />
      <rect x="6.5" y="8" width="16" height="18" rx="4.5" />
      <path d="M10.5 13.5h8M10.5 17.5h5.5" strokeOpacity="0.5" />
      <circle cx="24.5" cy="23.5" r="3.7" fill="#0a6cff" stroke="none" />
    </svg>
  )
}

const POINTS = [
  {
    title: 'It measures itself.',
    body: 'Every surface reads its own width, height and corner radius, paints a displacement map from that shape, and hands it to an SVG filter. Pixels near the rim are sampled further in — that is the bend.',
    Diagram: LensDiagram,
  },
  {
    title: 'The page is the backdrop.',
    body: 'Glass samples the real DOM behind it through backdrop-filter. Moving colour, photos, text — it stays live, and nothing is copied into a canvas or a screenshot.',
    Diagram: LiveDiagram,
  },
  {
    title: 'Copy the folder. Own the code.',
    body: 'A component is a few dozen lines of TSX plus one shared CSS file, with no runtime dependencies beyond React. Drop the folder in, keep the look, and pass your own classes.',
    Diagram: FilesDiagram,
  },
]

/* -------------------------------------------------------------------------- */
/*  Index                                                                      */
/* -------------------------------------------------------------------------- */

function IndexRow({ demo }: { demo: DemoEntry }) {
  return (
    <a
      href={`#/components/${demo.slug}`}
      className="site-row group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1.5 rounded-2xl px-4 py-4 sm:grid-cols-[8.75rem_14rem_minmax(0,1fr)_auto]"
    >
      <span className="font-display text-[22px] leading-none font-semibold tracking-[-0.02em]">{demo.verb}</span>
      <span className="hidden font-mono text-[12px] text-[var(--site-muted)] sm:block">{demo.name}</span>
      <span className="col-start-1 text-[14px] leading-snug text-[var(--site-muted)] sm:col-start-3 sm:text-[14.5px]">
        <span className="mb-1 block font-mono text-[11px] text-[var(--site-faint)] sm:hidden">{demo.name}</span>
        {demo.summary}
      </span>
      <span className="site-row-arrow col-start-2 row-start-1 self-center sm:col-start-4 sm:row-start-auto" aria-hidden="true">
        <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
      </span>
    </a>
  )
}

/* -------------------------------------------------------------------------- */
/*  Quick start                                                                */
/* -------------------------------------------------------------------------- */

const QUICK_START = `// 1. Copy src/components/liquid-glass into your app.
import { useState } from 'react'
import { GlassButton, GlassCard, GlassTabs } from '@/components/liquid-glass'

export function RangePanel() {
  const [range, setRange] = useState('week')

  return (
    <GlassCard className="flex flex-col gap-5 p-6">
      <GlassTabs
        aria-label="Range"
        value={range}
        onValueChange={setRange}
        options={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
        ]}
      />
      <GlassButton size="lg" material="tinted" className="bg-sky-500 text-white">
        Save changes
      </GlassButton>
    </GlassCard>
  )
}`

const STEPS = [
  {
    title: 'Copy the folder',
    body: 'Take src/components/liquid-glass from the repository and drop it into your app. The CSS ships inside the folder.',
  },
  {
    title: 'Keep the @/ alias',
    body: 'Components import each other through @/components/liquid-glass. Use the alias already used by shadcn/ui, or rewrite the few relative imports.',
  },
  {
    title: 'Bring React 19 and Tailwind CSS v4',
    body: 'Your own classes set size, layout, radius and colour. The glass brings the blur, the lens, the gloss and the rims.',
  },
]

/* -------------------------------------------------------------------------- */
/*  Home                                                                       */
/* -------------------------------------------------------------------------- */

export function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden className="site-hero-glow" />
        <div className="relative mx-auto grid w-full max-w-[1280px] items-center gap-12 px-5 pt-12 pb-16 sm:px-8 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:gap-12 lg:pt-20 lg:pb-24">
          <div>
            <a href="#/components/press" className="hero-chip">
              <span className="hero-chip-dot site-pulse" />
              Version 1.0 — eleven glass components
              <HugeiconsIcon icon={ArrowRight01Icon} size={14} className="opacity-60" />
            </a>

            <h1 className="mt-6 font-display text-[clamp(2.9rem,5.3vw,4.5rem)] leading-[0.93] font-extrabold tracking-[-0.045em] text-balance">
              Glass that bends what&rsquo;s behind it.
            </h1>

            <p className="mt-6 max-w-[47ch] text-[17.5px] leading-[1.62] text-[var(--site-muted)]">
              Zujaj <span lang="ar" className="font-medium text-[var(--site-ink)]">زجاج</span> is a small library of React
              components that treat the page like light. Buttons, tabs, cards, selects and menus refract whatever passes
              behind their rims — with CSS and SVG filters, no WebGL.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#/components/press" className="btn-primary">
                Browse the components
                <HugeiconsIcon icon={ArrowRight02Icon} size={17} />
              </a>
              <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="btn-secondary">
                <HugeiconsIcon icon={GithubIcon} size={17} />
                Source on GitHub
              </a>
            </div>

            <p className="mt-6 text-[13px] text-[var(--site-faint)]">
              Works with React 19 and Tailwind CSS v4. MIT licensed, zero runtime dependencies.
            </p>
          </div>

          <HeroStage />
        </div>
      </section>

      {/* ---- How it works ---- */}
      <section id="how" className="border-t border-[var(--site-line-soft)]">
        <div className="mx-auto grid w-full max-w-[1280px] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-14 lg:py-20">
          <div>
            <h2 className="font-display text-[clamp(2rem,3.2vw,2.6rem)] leading-[1.02] font-bold tracking-[-0.035em]">
              A lens, not a blur.
            </h2>
            <p className="mt-4 max-w-[36ch] text-[15.5px] leading-relaxed text-[var(--site-muted)]">
              Glassmorphism stops at blur and a border. Zujaj goes one step further: each surface bends the image behind
              it, the way a thick pane of glass bends the lines of a page.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 sm:gap-7">
            {POINTS.map(({ title, body, Diagram }) => (
              <div key={title}>
                <div className="site-diagram">
                  <Diagram />
                </div>
                <h3 className="mt-5 text-[15.5px] font-semibold tracking-[-0.01em]">{title}</h3>
                <p className="mt-2 text-[14px] leading-[1.65] text-[var(--site-muted)]">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Index ---- */}
      <section id="index" className="border-t border-[var(--site-line-soft)]">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-16 sm:px-8 lg:py-20">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-[clamp(2rem,3.4vw,2.8rem)] leading-[1.02] font-bold tracking-[-0.035em]">
                Eleven components. One material.
              </h2>
              <p className="mt-4 max-w-[56ch] text-[15.5px] leading-relaxed text-[var(--site-muted)]">
                Every component is named for what it does to the glass. Open one to play with it, read its props, and copy
                the demo file as it is.
              </p>
            </div>
            <a
              href="#/components/press"
              className="hidden items-center gap-1.5 text-[14px] font-medium whitespace-nowrap hover:underline md:inline-flex"
            >
              Start with Press <HugeiconsIcon icon={ArrowRight01Icon} size={15} />
            </a>
          </div>

          <div className="mt-10">
            {CATEGORIES.map((category) => (
              <div key={category.id} className="mb-10 last:mb-0">
                <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 px-1">
                  <h3 className="text-[13px] font-semibold text-[var(--site-ink)]">{category.title}</h3>
                  <p className="text-[13px] text-[var(--site-faint)]">{category.blurb}</p>
                </div>
                <div className="-mx-2 sm:-mx-4">
                  {demosInCategory(category.id).map((demo) => (
                    <IndexRow key={demo.slug} demo={demo} />
                  ))}
                  <div className="border-t border-[var(--site-line-soft)]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Quick start ---- */}
      <section id="start" className="border-t border-[var(--site-line-soft)]">
        <div className="mx-auto grid w-full max-w-[1280px] items-start gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-14 lg:py-20">
          <div>
            <h2 className="font-display text-[clamp(2rem,3.2vw,2.6rem)] leading-[1.02] font-bold tracking-[-0.035em] text-balance">
              Copy the folder. Own the code.
            </h2>
            <p className="mt-4 max-w-[44ch] text-[15.5px] leading-relaxed text-[var(--site-muted)]">
              Zujaj is not a package you fight with. It is source code in your repository: read it, change a spring, rename
              a prop, keep what works.
            </p>

            <ol className="mt-8 flex flex-col gap-5">
              {STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-3.5">
                  <span className="site-step-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-[15px] leading-7 font-semibold tracking-[-0.01em]">{step.title}</h3>
                    <p className="mt-0.5 max-w-[46ch] text-[14px] leading-[1.65] text-[var(--site-muted)]">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-8 rounded-2xl border border-dashed border-[var(--site-line)] px-4 py-3.5 text-[13.5px] leading-relaxed text-[var(--site-muted)]">
              <span className="font-medium text-[var(--site-ink)]">Browsers.</span> Chrome, Edge and Firefox bend the
              backdrop with SVG filters. Safari keeps the blur, the tint, the gloss and the rims, without the bend.
            </div>
          </div>

          <CodeBlock code={QUICK_START} filename="range-panel.tsx" collapsible={false} />
        </div>
      </section>
    </>
  )
}
