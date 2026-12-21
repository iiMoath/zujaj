import './glass.css'
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { GlassSurface } from './glass-core'
import { foldTo, prefersReducedMotion, useAnchoredPosition, useDismiss, usePresence } from './position'
import { cx, mergeRefs, safeId } from './utils'

export interface GlassSelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface GlassSelectProps {
  /** Small caption inside the field, also its accessible name. */
  label: string
  placeholder?: string
  options: GlassSelectOption[]
  value: string | null
  onValueChange: (value: string) => void
  disabled?: boolean
  className?: string
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cx('size-3.5 transition-transform duration-300', open && 'rotate-180')}
    >
      <path d="M3.5 6 8 10.5 12.5 6" />
    </svg>
  )
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4">
      <path d="M3.2 8.6 6.4 11.6 12.8 4.6" />
    </svg>
  )
}

/**
 * A glass select. Opening it swells the list out of the whole field, a short glass
 * neck stretches between them and snaps, and the options arrive one by one.
 */
export function GlassSelect({ label, placeholder = 'Choose an option', options, value, onValueChange, disabled = false, className }: GlassSelectProps) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const opened = useRef(false)
  const baseId = safeId(useId())
  const labelId = `${baseId}-label`
  const listId = `${baseId}-list`
  const optionId = (index: number) => `${baseId}-opt-${index}`

  const { visible, closing } = usePresence(open, 200)
  const pos = useAnchoredPosition(open, triggerRef, panelRef, { align: 'start', side: 'auto', gap: 14 })

  const selectedIndex = options.findIndex((o) => o.value === value)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null
  const enabledIndexes = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0)

  const close = useCallback((focusTrigger = true) => {
    setOpen(false)
    if (focusTrigger) triggerRef.current?.focus({ preventScroll: true })
  }, [])

  const openList = useCallback(() => {
    if (disabled) return
    const start = selectedIndex >= 0 && !options[selectedIndex]?.disabled ? selectedIndex : (enabledIndexes[0] ?? -1)
    setActive(start)
    setOpen(true)
  }, [disabled, selectedIndex, options, enabledIndexes])

  const move = useCallback(
    (step: 1 | -1) => {
      if (enabledIndexes.length === 0) return
      const at = enabledIndexes.indexOf(active)
      const next = at < 0 ? (step === 1 ? 0 : enabledIndexes.length - 1) : (at + step + enabledIndexes.length) % enabledIndexes.length
      setActive(enabledIndexes[next])
    },
    [active, enabledIndexes],
  )

  const choose = useCallback(
    (index: number) => {
      const option = options[index]
      if (!option || option.disabled) return
      if (option.value !== value) onValueChange(option.value)
      close(true)
    },
    [options, value, onValueChange, close],
  )

  useDismiss(open, (reason) => close(reason === 'escape'), [triggerRef, wrapRef])

  // Place, focus and animate the list once it has been measured.
  useEffect(() => {
    if (!open || !pos) {
      if (!open) opened.current = false
      return
    }
    if (opened.current) return
    opened.current = true
    const panel = panelRef.current
    const trigger = triggerRef.current
    panelRef.current?.focus({ preventScroll: true })
    if (!panel || !trigger) return
    const p = panel.getBoundingClientRect()
    const a = trigger.getBoundingClientRect()
    if (p.width === 0 || prefersReducedMotion() || typeof panel.animate !== 'function') return
    panel.animate(
      [
        { ...foldTo(a, p), opacity: 0.35 },
        { transform: 'translate(0px, 4px) scale(1.015)', opacity: 1, offset: 0.7 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 520, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' },
    )
  }, [open, pos])

  // Neck geometry while the list travels away from the trigger.
  let neck: CSSProperties | null = null
  if (visible && pos && triggerRef.current && panelRef.current) {
    const a = triggerRef.current.getBoundingClientRect()
    const panelH = panelRef.current.offsetHeight
    const centerX = Math.min(Math.max(a.left + a.width / 2, pos.left + 32), pos.left + Math.max(32, panelRef.current.offsetWidth - 32))
    const top = pos.side === 'bottom' ? a.bottom - 5 : pos.top + panelH - 5
    const height = pos.side === 'bottom' ? pos.top - a.bottom + 10 : a.top - (pos.top + panelH) + 10
    if (height > 4) neck = { top, left: centerX - 27, width: 54, height }
  }

  // Fold the list back into the field while closing.
  useEffect(() => {
    if (open || !closing) return
    const panel = panelRef.current
    if (!panel || prefersReducedMotion() || typeof panel.animate !== 'function') return
    const p = panel.getBoundingClientRect()
    const trigger = triggerRef.current
    if (p.width === 0) return
    const a = trigger?.getBoundingClientRect() ?? p
    panel.animate([{ transform: 'none', opacity: 1 }, { ...foldTo(a, p), opacity: 0 }], {
      duration: 195,
      easing: 'cubic-bezier(0.4, 0, 0.8, 0.4)',
      fill: 'forwards',
    })
  }, [open, closing])

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (open) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openList()
    }
  }

  const onListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        move(1)
        break
      case 'ArrowUp':
        event.preventDefault()
        move(-1)
        break
      case 'Home':
        event.preventDefault()
        setActive(enabledIndexes[0] ?? -1)
        break
      case 'End':
        event.preventDefault()
        setActive(enabledIndexes[enabledIndexes.length - 1] ?? -1)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (active >= 0) choose(active)
        break
      case 'Tab':
        close(false)
        break
    }
  }

  const state = open ? 'open' : 'closed'

  return (
    <>
      <GlassSurface
        as="button"
        type="button"
        ref={mergeRefs<HTMLElement>(triggerRef)}
        id={`${baseId}-trigger`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-labelledby={`${labelId} ${baseId}-value`}
        disabled={disabled}
        material="frosted"
        tint={0.66}
        refraction={0.42}
        blur={14}
        data-state={state}
        onClick={() => (open ? close(false) : openList())}
        onKeyDown={onTriggerKeyDown}
        className={cx(
          'z-select-trigger z-focusable relative inline-flex min-w-[232px] cursor-pointer items-center justify-between gap-8 rounded-[22px] px-4 py-2.5 text-left select-none disabled:pointer-events-none disabled:opacity-50',
          'transition-[scale] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:scale-[1.02] active:scale-[0.985] motion-reduce:transition-none',
          className,
        )}
      >
        <span className="flex min-w-0 flex-col">
          <span id={labelId} className="text-[12px] leading-tight font-medium text-neutral-500 dark:text-neutral-400">
            {label}
          </span>
          <span
            id={`${baseId}-value`}
            className={cx(
              'mt-0.5 truncate text-[15px] leading-snug font-medium',
              selected ? 'text-neutral-900 dark:text-white' : 'text-neutral-500 dark:text-neutral-400',
            )}
          >
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <span
          aria-hidden="true"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-black/[0.055] text-neutral-700 dark:bg-white/[0.09] dark:text-neutral-200"
        >
          <Chevron open={open} />
        </span>
      </GlassSurface>

      {visible &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={wrapRef}
            className="z-select-root"
            data-state={state}
            data-side={pos?.side ?? 'bottom'}
            style={{ position: 'fixed', top: pos?.top ?? 0, left: pos?.left ?? 0, zIndex: 90, visibility: pos ? undefined : 'hidden' } as CSSProperties}
          >
            {neck && !closing && <span aria-hidden="true" className="z-select-neck pointer-events-none absolute" style={neck} />}
            <GlassSurface
              ref={panelRef}
              id={listId}
              role="listbox"
              aria-labelledby={labelId}
              aria-activedescendant={active >= 0 ? optionId(active) : undefined}
              tabIndex={-1}
              data-z-panel=""
              data-state={state}
              material="frosted"
              tint={0.76}
              refraction={0.42}
              blur={18}
              className="z-select-panel relative min-w-[232px] max-w-[min(92vw,340px)] rounded-[24px] p-1.5 outline-none"
              style={{ minWidth: triggerRef.current ? Math.min(triggerRef.current.offsetWidth, 340) : undefined }}
              onKeyDown={onListKeyDown}
            >
              {options.map((option, index) => {
                const isSelected = index === selectedIndex
                const isActive = index === active
                return (
                  <div
                    key={option.value}
                    id={optionId(index)}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={option.disabled || undefined}
                    data-active={isActive || undefined}
                    data-selected={isSelected || undefined}
                    data-disabled={option.disabled || undefined}
                    className={cx(
                      'z-select-option relative flex h-11 items-center justify-between gap-3 rounded-[16px] px-3.5 text-[15px] font-medium select-none transition-colors duration-100',
                      option.disabled
                        ? 'cursor-default text-neutral-400 opacity-45 dark:text-neutral-500'
                        : cx(
                            'cursor-pointer text-neutral-700 dark:text-neutral-200',
                            isActive && 'bg-black/[0.065] text-neutral-900 dark:bg-white/[0.09] dark:text-white',
                            isSelected && !isActive && 'text-neutral-900 dark:text-white',
                          ),
                    )}
                    style={{ '--z-opt-i': index } as CSSProperties}
                    onPointerMove={() => {
                      if (!option.disabled && active !== index) setActive(index)
                    }}
                    onClick={() => choose(index)}
                  >
                    <span className="truncate">{option.label}</span>
                    <span
                      aria-hidden="true"
                      className={cx(
                        'inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#0a6cff] text-white transition-opacity duration-150',
                        isSelected ? 'opacity-100' : 'opacity-0',
                      )}
                    >
                      <Check />
                    </span>
                  </div>
                )
              })}
            </GlassSurface>
          </div>,
          document.body,
        )}
    </>
  )
}
