import { useState } from 'react'

import { Switch } from '@/components/liquid-glass/controls/Switch'

// The knob stretches a little while pressed and springs to the other end.
export default function ToggleDemo() {
  const [on, setOn] = useState(true)
  return (
    <div className="w-full max-w-sm">
      <Switch label="Notifications" description="Banners and sounds" checked={on} onChange={setOn} />
    </div>
  )
}
