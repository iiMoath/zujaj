import '../glass.css'
import type { ReactNode } from 'react'
import { GlassSurface } from '../glass-core'
import { cx } from '../utils'

export interface SwitchProps {
  label: ReactNode
  description?: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

/** A glass toggle switch with its label and description beside it. */
export function Switch({ label, description, checked, onChange, disabled = false, className }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        'z-focusable z-switch group flex w-full cursor-pointer items-center justify-between gap-6 rounded-2xl text-left select-none disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
    >
      <span className="flex flex-col gap-0.5">
        <span className="text-[15px] leading-snug font-medium text-neutral-900 dark:text-white">{label}</span>
        {description != null && <span className="text-[13px] leading-snug text-neutral-500 dark:text-neutral-400">{description}</span>}
      </span>
      <GlassSurface
        as="span"
        aria-hidden="true"
        material="tinted"
        elevation="flat"
        className={cx(
          'relative inline-flex h-[34px] w-[58px] shrink-0 items-center rounded-full transition-colors duration-300',
          checked ? 'bg-[#30c759]' : 'bg-black/[0.11] dark:bg-white/[0.15]',
        )}
      >
        <span
          className={cx(
            'z-switch-knob absolute top-[3px] left-[3px] h-[28px] w-[28px] rounded-full',
            'transition-[translate,width] duration-300 ease-[cubic-bezier(0.3,1.25,0.4,1)] motion-reduce:transition-none',
            'group-active:w-[31px]',
            checked ? 'translate-x-[24px] group-active:translate-x-[21px]' : 'translate-x-0',
          )}
        />
      </GlassSurface>
    </button>
  )
}
