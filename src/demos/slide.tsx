import { useState } from 'react'

import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider'

// Drag the glass bead (or use the arrow keys): it bends the blue fill that passes
// beneath its rim, and a value readout keeps the number honest.
export default function SlideDemo() {
  const [brightness, setBrightness] = useState(40)
  return (
    <div className="w-full max-w-sm">
      <RangeSlider label="Brightness" value={brightness} onChange={setBrightness} startIcon="moon" endIcon="sun" />
    </div>
  )
}
