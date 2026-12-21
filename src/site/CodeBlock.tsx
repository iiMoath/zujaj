import { HugeiconsIcon } from '@hugeicons/react'
import { Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { useEffect, useMemo, useRef, useState } from 'react'
import { highlightCode } from '@/lib/highlight'
import { cx } from '@/components/liquid-glass/utils'

export interface CodeBlockProps {
  code: string
  filename?: string
  /** Collapse long snippets behind a "Show all" button. */
  collapsible?: boolean
  className?: string
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  } catch {
    return false
  }
}

/** A dark ink panel with Shiki highlighting and a copy button. */
export function CodeBlock({ code, filename, collapsible = true, className }: CodeBlockProps) {
  const [html, setHtml] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const timer = useRef<number | null>(null)
  const source = useMemo(() => code.trimEnd(), [code])
  const lineCount = useMemo(() => source.split('\n').length, [source])
  const tooLong = collapsible && lineCount > 26

  useEffect(() => {
    let alive = true
    highlightCode(source)
      .then((result) => {
        if (alive) setHtml(result)
      })
      .catch(() => {
        /* keep the plain <pre> fallback */
      })
    return () => {
      alive = false
    }
  }, [source])

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  const onCopy = async () => {
    const ok = await copyText(source)
    if (!ok) return
    setCopied(true)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className={cx('site-code overflow-hidden rounded-[22px] text-[#e6edf3]', className)}>
      <div className="flex h-11 items-center justify-between gap-4 border-b border-white/[0.07] px-4">
        <span className="flex min-w-0 items-center gap-2.5 font-mono text-[12px] text-white/45">
          <span className="size-2 rounded-full bg-[#0a6cff] shadow-[0_0_0_3px_rgba(10,108,255,0.22)]" />
          <span className="truncate">{filename ?? 'example.tsx'}</span>
        </span>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full bg-white/[0.07] px-3 text-[12px] font-medium text-white/75 transition-colors hover:bg-white/[0.13] hover:text-white"
          aria-label={copied ? 'Copied' : 'Copy code'}
        >
          <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} size={14} />
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className="relative">
        <div
          className={cx('site-scroll-dark overflow-auto px-4 py-4 font-mono text-[12.8px] leading-[1.7] sm:px-5', tooLong && !expanded && 'max-h-[360px] overflow-hidden')}
        >
          {html ? (
            <div dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <pre className="m-0 font-mono whitespace-pre text-white/85">
              <code>{source}</code>
            </pre>
          )}
        </div>
        {tooLong && !expanded && (
          <div className="site-code-fade pointer-events-none absolute inset-x-0 bottom-0 flex h-24 items-end justify-center pb-3.5">
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="pointer-events-auto inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-white/[0.09] px-3.5 text-[12px] font-medium text-white/85 backdrop-blur transition-colors hover:bg-white/[0.16] hover:text-white"
            >
              Show all {lineCount} lines
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
