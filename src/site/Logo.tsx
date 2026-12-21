export const GITHUB_URL = 'https://github.com/iiMoath/zujaj'

/** The Zujaj mark: two overlapping lenses on a prism-blue tile. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="zj-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b8dff" />
          <stop offset="1" stopColor="#0a49d8" />
        </linearGradient>
        <linearGradient id="zj-mark-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#dbe9ff" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="13" fill="url(#zj-mark)" />
      <circle cx="17" cy="19.5" r="9.5" fill="url(#zj-mark-glass)" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.1" />
      <circle cx="24.5" cy="21" r="8" fill="none" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1.1" />
      <path d="M13.2 19.5a3.8 3.8 0 0 1 3.8-3.8" fill="none" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}
