import './glass.css'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { GlassSurface, type GlassMaterial } from './glass-core'
import { prefersReducedMotion } from './position'
import { cx } from './utils'

export interface GlassActionSweep {
  /** Where the wave opens from. Only `center` (the button's middle) for now. */
  from?: 'center'
  /** Four colours, read from the leading edge to the centre of the wave. */
  colors?: readonly [string, string, string, string]
  /** Runs while the screen is covered — swap the page or route here. */
  change?: () => void | Promise<void>
}

export interface GlassActionButtonProps {
  /** The resting label. */
  children: ReactNode
  /** Label while the action runs. Defaults to `Working`. */
  pendingLabel?: string
  /** Label after the action succeeds. Defaults to `Done`. */
  successLabel?: string
  /** Label if the action throws. Defaults to `Try again`. */
  errorLabel?: string
  /** The async work. Return a promise; throw or reject to show the error state. */
  onAction: () => Promise<unknown> | unknown
  /** Change this value (for example a counter) to send the button back to rest. */
  resetKey?: string | number
  size?: 'sm' | 'md' | 'lg'
  material?: GlassMaterial
  /** Colour classes for tinted glass, e.g. `bg-[#0a6cff] text-white`. */
  className?: string
  /** Play a full-screen wave of colour from the button when the action succeeds. */
  sweep?: GlassActionSweep
  disabled?: boolean
  'aria-label'?: string
}

type Phase = 'idle' | 'pending' | 'success' | 'error'

const SIZES = {
  sm: { body: 'h-10 px-5 text-[14px]', drop: 'size-10 [&_svg]:size-[17px]', slot: '40px', gap: '8px' },
  md: { body: 'h-11 px-6 text-[15px]', drop: 'size-11 [&_svg]:size-[19px]', slot: '44px', gap: '9px' },
  lg: { body: 'h-[52px] px-7 text-[16px]', drop: 'size-[52px] [&_svg]:size-5', slot: '52px', gap: '10px' },
} as const

const DEFAULT_SWEEP: [string, string, string, string] = ['#0b3fb8', '#0a6cff', '#5aa9ff', '#d6e9ff']
const SWEEP_TOTAL = 1650
const SWEEP_RING_MS = 980

function LetterLine({ text, active }: { text: string; active: boolean }) {
  return (
    <span className={cx('z-letters inline-flex items-center whitespace-pre', active && 'is-active')}>
      {Array.from(text).map((char, i) => (
        <span key={i} className="z-letter inline-block" style={{ '--i': i } as CSSProperties}>
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  )
}

function Spinner() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="z-action-spin size-[18px] shrink-0">
      <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeOpacity="0.28" strokeWidth="2.2" />
      <path d="M10 2.5a7.5 7.5 0 0 1 7.5 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

function CheckDraw() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-[18px] shrink-0">
      <path d="M4 10.5 8.2 14.6 16 5.8" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" pathLength="1" className="z-action-check" />
    </svg>
  )
}

function ErrorMark() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-[18px] shrink-0">
      <circle cx="10" cy="10" r="7.6" stroke="currentColor" strokeWidth="2" />
      <path d="M10 6.2v4.6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx="10" cy="13.7" r="1.1" fill="currentColor" />
    </svg>
  )
}

function ArrowDroplet() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h13.5" />
      <path d="M12.5 6 18.5 12 12.5 18" />
    </svg>
  )
}

interface SweepRun {
  id: number
  x: number
  y: number
  colors: readonly string[]
  change?: () => void | Promise<void>
}

function SweepOverlay({ run, onDone }: { run: SweepRun; onDone: () => void }) {
  useEffect(() => {
    let alive = true
    let changed = false
    const swap = run.change
      ? window.setTimeout(() => {
          if (alive) {
            changed = true
            void run.change?.()
          }
        }, 430)
      : 0
    const end = window.setTimeout(() => {
      if (alive) onDone()
    }, SWEEP_TOTAL)
    return () => {
      alive = false
      window.clearTimeout(end)
      if (swap && !changed) window.clearTimeout(swap)
    }
  }, [run, onDone])

  const vw = window.innerWidth
  const vh = window.innerHeight
  const reach = Math.hypot(Math.max(run.x, vw - run.x), Math.max(run.y, vh - run.y)) + 80
  const bands = [1, 0.8, 0.6, 0.4]

  return createPortal(
    <div
      className="z-sweep"
      aria-hidden="true"
      style={{ '--z-sweep-total': `${SWEEP_TOTAL}ms` } as CSSProperties}
    >
      {bands.map((band, i) => (
        <span
          key={i}
          className="z-sweep-ring"
          style={
            {
              '--z-x': `${run.x}px`,
              '--z-y': `${run.y}px`,
              '--z-size': `${2 * reach * band}px`,
              '--z-color': run.colors[i % run.colors.length],
              '--z-delay': `${i * 90}ms`,
              '--z-ring-ms': `${SWEEP_RING_MS}ms`,
            } as CSSProperties
          }
        />
      ))}
    </div>,
    document.body,
  )
}

/**
 * One button for one async action — deploy, publish, send. Its arrow sits beside the
 * body as a separate droplet of glass; press it and it melts into the body while the
 * label changes to the pending text, then to a check on success. Change `resetKey` to
 * send the droplet back out and bring the resting label in letter by letter.
 */
export function GlassActionButton({
  children,
  pendingLabel = 'Working',
  successLabel = 'Done',
  errorLabel = 'Try again',
  onAction,
  resetKey,
  size = 'lg',
  material = 'tinted',
  className,
  sweep,
  disabled = false,
  'aria-label': ariaLabel,
}: GlassActionButtonProps) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [splitSeed, setSplitSeed] = useState(0)
  const [run, setRun] = useState<SweepRun | null>(null)
  const bodyRef = useRef<HTMLButtonElement | null>(null)
  const runId = useRef(0)
  const inFlight = useRef(false)
  const firstReset = useRef(true)
  const s = SIZES[size]
  const finishSweep = useCallback(() => setRun(null), [])

  // Tinted glass with no colour class gets the kit's blue.
  const hasBg = typeof className === 'string' && /(^|\s)bg-/.test(className)
  const tone = cx(material === 'tinted' && !hasBg && 'bg-[#0a6cff] text-white', className)

  const merged = phase === 'pending' || phase === 'success'
  const busy = phase === 'pending'
  const locked = phase === 'pending' || phase === 'success' || disabled

  const startSweep = useCallback(() => {
    if (!sweep) return
    if (prefersReducedMotion()) {
      void sweep.change?.()
      return
    }
    const rect = bodyRef.current?.getBoundingClientRect()
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2
    setRun({ id: Date.now(), x, y, colors: sweep.colors ?? DEFAULT_SWEEP, change: sweep.change })
    // Draw the page a little towards the button while the wave gathers.
    const root = document.querySelector<HTMLElement>('[data-sweep-root]')
    if (root && typeof root.animate === 'function') {
      root.animate(
        [
          { transform: 'scale(1)', transformOrigin: `${x}px ${y}px` },
          { transform: 'scale(0.982)', offset: 0.42, transformOrigin: `${x}px ${y}px` },
          { transform: 'scale(1)', transformOrigin: `${x}px ${y}px` },
        ],
        { duration: SWEEP_TOTAL, easing: 'cubic-bezier(0.3, 0.6, 0.3, 1)' },
      )
    }
  }, [sweep])

  const trigger = useCallback(async () => {
    if (inFlight.current || disabled) return
    inFlight.current = true
    const id = ++runId.current
    setPhase('pending')
    try {
      await onAction()
      if (runId.current !== id) return
      inFlight.current = false
      setPhase('success')
      startSweep()
    } catch {
      if (runId.current !== id) return
      inFlight.current = false
      setPhase('error')
      setSplitSeed((n) => n + 1)
    }
  }, [disabled, onAction, startSweep])

  // A new resetKey cancels whatever is running and calls the droplet back out.
  useEffect(() => {
    if (firstReset.current) {
      firstReset.current = false
      return
    }
    runId.current += 1
    inFlight.current = false
    setPhase('idle')
    setSplitSeed((n) => n + 1)
  }, [resetKey])

  const labels: Record<Phase, string> = { idle: String(children), pending: pendingLabel, success: successLabel, error: errorLabel }
  const currentLabel = labels[phase]
  const onBodyClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    void trigger()
  }

  const dropLabel = typeof children === 'string' ? `Run: ${children}` : 'Run action'

  return (
    <div
      className="z-action relative inline-flex items-center"
      data-phase={phase}
      data-merged={merged || undefined}
      data-size={size}
      style={{ '--z-slot-open': s.slot, '--z-slot-gap': s.gap } as CSSProperties}
    >
      <GlassSurface
        as="button"
        type="button"
        ref={bodyRef}
        material={material}
        refraction={material === 'tinted' ? false : 0.5}
        tint={material === 'frosted' ? 0.4 : undefined}
        aria-label={ariaLabel ?? currentLabel}
        aria-busy={busy || undefined}
        aria-disabled={locked || undefined}
        data-phase={phase}
        onClick={onBodyClick}
        className={cx(
          'z-action-body z-focusable relative inline-flex cursor-pointer items-center justify-center rounded-full font-semibold tracking-[-0.01em] whitespace-nowrap select-none',
          'transition-[scale] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:scale-[1.025] active:scale-[0.97] motion-reduce:transition-none',
          locked && 'cursor-default hover:scale-100 active:scale-100',
          s.body,
          tone,
        )}
      >
        <span aria-hidden="true" className="z-action-stack relative z-10 grid place-items-center">
          <span className={cx('z-action-layer', phase === 'idle' && 'is-active')}>
            <LetterLine text={labels.idle} active={phase === 'idle'} />
          </span>
          <span className={cx('z-action-layer', phase === 'pending' && 'is-active')}>
            <Spinner />
            <LetterLine text={labels.pending} active={phase === 'pending'} />
          </span>
          <span className={cx('z-action-layer', phase === 'success' && 'is-active')}>
            <CheckDraw />
            <LetterLine text={labels.success} active={phase === 'success'} />
          </span>
          <span className={cx('z-action-layer', phase === 'error' && 'is-active')}>
            <ErrorMark />
            <LetterLine text={labels.error} active={phase === 'error'} />
          </span>
        </span>
      </GlassSurface>

      <span className="z-action-slot" inert={merged || undefined} aria-hidden={merged || undefined}>
        <span className="z-drop-motion">
          <span key={splitSeed} className="z-drop-inner inline-flex">
            <GlassSurface
              as="button"
              type="button"
              material={material}
              refraction={material === 'tinted' ? false : 0.5}
              tint={material === 'frosted' ? 0.4 : undefined}
              aria-label={dropLabel}
              tabIndex={merged ? -1 : 0}
              onClick={onBodyClick}
              className={cx(
                'z-action-drop z-focusable inline-flex cursor-pointer items-center justify-center rounded-full',
                'transition-[scale] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:scale-[1.06] active:scale-[0.94] motion-reduce:transition-none',
                s.drop,
                tone,
              )}
            >
              <ArrowDroplet />
            </GlassSurface>
          </span>
        </span>
      </span>

      <span role="status" aria-live="polite" className="sr-only">
        {phase === 'pending' ? pendingLabel : phase === 'success' ? successLabel : phase === 'error' ? errorLabel : ''}
      </span>

      {run && <SweepOverlay run={run} onDone={finishSweep} />}
    </div>
  )
}
