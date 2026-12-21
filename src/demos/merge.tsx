import { HugeiconsIcon } from '@hugeicons/react'
import { RotateCcwIcon } from '@hugeicons/core-free-icons'
import { useState } from 'react'

import { GlassActionButton } from '@/components/liquid-glass'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// The wave in blue: deep, vivid, light and pale, in the order the wave reads them.
const BLUE = ['#0b3fb8', '#0a6cff', '#5aa9ff', '#d6e9ff'] as const

// Press it: the arrow droplet melts into the body and stays merged while the label
// turns into "Deploying", then "Deployed" with a check. On success the page leans
// towards the button and a wave opens from its middle, its rings turned blue
// (`sweep`). "Start over" changes `resetKey`: the droplet splits off again and the
// resting label comes back letter by letter.
export default function MergeDemo() {
  const [run, setRun] = useState(0)
  return (
    <div className="flex flex-col items-center gap-6">
      <GlassActionButton
        resetKey={run}
        size="lg"
        material="tinted"
        className="bg-[#0a6cff] text-white"
        pendingLabel="Deploying"
        successLabel="Deployed"
        onAction={() => wait(1400)}
        sweep={{ from: 'center', colors: BLUE }}
      >
        Deploy to production
      </GlassActionButton>
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="flex cursor-pointer items-center gap-1.5 text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
      >
        <HugeiconsIcon icon={RotateCcwIcon} className="size-3.5" />
        Start over
      </button>
    </div>
  )
}
