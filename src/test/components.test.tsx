import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  GlassActionButton,
  GlassBadge,
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassCard,
  GlassCounter,
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuSeparator,
  GlassMenuSub,
  GlassMenuSubContent,
  GlassMenuSubTrigger,
  GlassMenuTrigger,
  GlassSelect,
  GlassTabs,
  RangeSlider,
  Switch,
} from '@/components/liquid-glass'

/* -------------------------------------------------------------------------- */
/*  GlassButton, GlassBadge, GlassCard, GlassCounter                           */
/* -------------------------------------------------------------------------- */

describe('GlassButton', () => {
  it('renders a native button with its label, icon and click handler', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <GlassButton icon={<svg data-testid="icon" />} onClick={onClick}>
        Save
      </GlassButton>,
    )
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveClass('z-surface')
    expect(screen.getByTestId('icon')).toBeInTheDocument()
    await user.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('can be disabled', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <GlassButton disabled onClick={onClick}>
        Save
      </GlassButton>,
    )
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onClick).not.toHaveBeenCalled()
  })
})

describe('GlassBadge and GlassCard', () => {
  it('renders a badge with the colour class you give it', () => {
    render(<GlassBadge className="bg-orange-600">New</GlassBadge>)
    const badge = screen.getByText('New').closest('.z-badge')
    expect(badge).toHaveClass('bg-orange-600')
  })

  it('renders a card with glass layers behind its content', () => {
    render(
      <GlassCard live data-testid="card">
        <p>16°</p>
      </GlassCard>,
    )
    const card = screen.getByTestId('card')
    expect(card).toHaveAttribute('data-live', 'true')
    expect(card).toHaveAttribute('data-material', 'frosted')
    expect(card.querySelector('.z-blur')).not.toBeNull()
    expect(card.querySelector('.z-sheen')).not.toBeNull()
    expect(within(card).getByText('16°')).toBeInTheDocument()
  })
})

describe('GlassCounter', () => {
  it('formats its value for screen readers in the given locale', () => {
    const { rerender } = render(<GlassCounter value={52.1} locales="en-US" />)
    expect(screen.getByText('52.1')).toHaveClass('sr-only')
    rerender(<GlassCounter value={2480} locales="en-US" />)
    expect(screen.getByText('2,480')).toHaveClass('sr-only')
  })
})

/* -------------------------------------------------------------------------- */
/*  GlassTabs                                                                  */
/* -------------------------------------------------------------------------- */

type Range = 'day' | 'week' | 'month' | 'year'

function TabsHarness() {
  const [range, setRange] = useState<Range>('week')
  return (
    <GlassTabs
      aria-label="Range"
      value={range}
      onValueChange={setRange}
      options={[
        { value: 'day', label: 'Day' },
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
        { value: 'year', label: 'Year', disabled: true },
      ]}
    />
  )
}

describe('GlassTabs', () => {
  it('selects by click and keeps one tab in the tab order', async () => {
    const user = userEvent.setup()
    render(<TabsHarness />)
    const week = screen.getByRole('tab', { name: 'Week' })
    expect(week).toHaveAttribute('aria-selected', 'true')
    expect(week).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('tab', { name: 'Day' })).toHaveAttribute('tabindex', '-1')

    await user.click(screen.getByRole('tab', { name: 'Month' }))
    expect(screen.getByRole('tab', { name: 'Month' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Week' })).toHaveAttribute('aria-selected', 'false')
  })

  it('moves with the arrow keys, Home and End, skipping disabled options', async () => {
    const user = userEvent.setup()
    render(<TabsHarness />)
    const month = screen.getByRole('tab', { name: 'Month' })
    month.focus()
    // Month → Year is disabled, so ArrowRight wraps to Day.
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Day' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Day' })).toHaveFocus()
    await user.keyboard('{End}')
    expect(screen.getByRole('tab', { name: 'Month' })).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{Home}')
    expect(screen.getByRole('tab', { name: 'Day' })).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('tab', { name: 'Month' })).toHaveAttribute('aria-selected', 'true')
  })
})

/* -------------------------------------------------------------------------- */
/*  Switch and RangeSlider                                                     */
/* -------------------------------------------------------------------------- */

describe('Switch', () => {
  it('is a switch button that reports its state and toggles', async () => {
    const user = userEvent.setup()
    function Harness() {
      const [on, setOn] = useState(true)
      return <Switch label="Notifications" description="Banners and sounds" checked={on} onChange={setOn} />
    }
    render(<Harness />)
    const control = screen.getByRole('switch', { name: /Notifications/ })
    expect(control).toHaveAttribute('aria-checked', 'true')
    await user.click(control)
    expect(control).toHaveAttribute('aria-checked', 'false')
    await user.click(control)
    expect(control).toHaveAttribute('aria-checked', 'true')
  })
})

describe('RangeSlider', () => {
  it('exposes slider semantics and responds to the keyboard', async () => {
    const user = userEvent.setup()
    function Harness() {
      const [value, setValue] = useState(40)
      return <RangeSlider label="Brightness" value={value} onChange={setValue} startIcon="moon" endIcon="sun" />
    }
    render(<Harness />)
    const slider = screen.getByRole('slider', { name: 'Brightness' })
    expect(slider).toHaveAttribute('aria-valuenow', '40')
    expect(slider).toHaveAttribute('aria-valuemin', '0')
    expect(slider).toHaveAttribute('aria-valuemax', '100')
    slider.focus()
    await user.keyboard('{ArrowRight}')
    expect(slider).toHaveAttribute('aria-valuenow', '41')
    await user.keyboard('{PageUp}')
    expect(slider).toHaveAttribute('aria-valuenow', '51')
    await user.keyboard('{End}')
    expect(slider).toHaveAttribute('aria-valuenow', '100')
    await user.keyboard('{ArrowRight}')
    expect(slider).toHaveAttribute('aria-valuenow', '100')
    await user.keyboard('{Home}')
    expect(slider).toHaveAttribute('aria-valuenow', '0')
    await user.keyboard('{ArrowLeft}')
    expect(slider).toHaveAttribute('aria-valuenow', '0')
  })
})

/* -------------------------------------------------------------------------- */
/*  GlassSelect                                                                */
/* -------------------------------------------------------------------------- */

const selectOptions = [
  { value: 'standard', label: 'Standard' },
  { value: 'express', label: 'Express' },
  { value: 'pickup', label: 'Pickup (closed today)', disabled: true },
]

function SelectHarness() {
  const [value, setValue] = useState<string | null>(null)
  return <GlassSelect label="Delivery" placeholder="Choose a speed" options={selectOptions} value={value} onValueChange={setValue} />
}

describe('GlassSelect', () => {
  it('opens a listbox from the keyboard, skips disabled options and commits with Enter', async () => {
    const user = userEvent.setup()
    render(<SelectHarness />)
    const trigger = screen.getByRole('button', { name: /Delivery/ })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    trigger.focus()
    await user.keyboard('{ArrowDown}')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const listbox = screen.getByRole('listbox', { name: 'Delivery' })
    const options = within(listbox).getAllByRole('option')
    expect(options.map((o) => o.textContent?.trim())).toEqual(['Standard', 'Express', 'Pickup (closed today)'])
    expect(options[2]).toHaveAttribute('aria-disabled', 'true')
    await waitFor(() => expect(listbox).toHaveFocus())

    // Standard is active: down to Express, down skips the disabled Pickup and wraps to Standard, up to Express.
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}')
    expect(options[1]).toHaveAttribute('data-active', 'true')
    await user.keyboard('{Enter}')
    expect(trigger).toHaveTextContent('Express')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it('commits on click and closes on Escape', async () => {
    const user = userEvent.setup()
    render(<SelectHarness />)
    const trigger = screen.getByRole('button', { name: /Delivery/ })
    await user.click(trigger)
    await user.click(screen.getByRole('option', { name: 'Standard' }))
    expect(trigger).toHaveTextContent('Standard')

    await user.click(trigger)
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })
})

/* -------------------------------------------------------------------------- */
/*  GlassMenu                                                                  */
/* -------------------------------------------------------------------------- */

function MenuHarness({ onSelect }: { onSelect?: () => void }) {
  return (
    <GlassMenu>
      <GlassMenuTrigger aria-label="More">
        <svg />
      </GlassMenuTrigger>
      <GlassMenuContent align="end">
        <GlassMenuItem onSelect={onSelect}>Edit</GlassMenuItem>
        <GlassMenuItem>Share</GlassMenuItem>
        <GlassMenuSub>
          <GlassMenuSubTrigger>Move to</GlassMenuSubTrigger>
          <GlassMenuSubContent>
            <GlassMenuItem>Archive</GlassMenuItem>
            <GlassMenuItem>Favourites</GlassMenuItem>
          </GlassMenuSubContent>
        </GlassMenuSub>
        <GlassMenuSeparator />
        <GlassMenuItem destructive>Delete</GlassMenuItem>
      </GlassMenuContent>
    </GlassMenu>
  )
}

describe('GlassMenu', () => {
  it('pours down a menu, moves focus with arrows and closes on selection', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<MenuHarness onSelect={onSelect} />)
    const trigger = screen.getByRole('button', { name: 'More' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const menu = screen.getByRole('menu')
    const edit = within(menu).getByRole('menuitem', { name: 'Edit' })
    await waitFor(() => expect(edit).toHaveFocus())

    await user.keyboard('{ArrowDown}')
    expect(within(menu).getByRole('menuitem', { name: 'Share' })).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(edit).toHaveFocus()
    expect(within(menu).getByRole('separator')).toBeInTheDocument()

    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it('opens a submenu with ArrowRight and closes one level per Escape', async () => {
    const user = userEvent.setup()
    render(<MenuHarness />)
    await user.click(screen.getByRole('button', { name: 'More' }))
    const menu = screen.getByRole('menu')
    const subTrigger = within(menu).getByRole('menuitem', { name: 'Move to' })
    await waitFor(() => expect(within(menu).getByRole('menuitem', { name: 'Edit' })).toHaveFocus())

    subTrigger.focus()
    await user.keyboard('{ArrowRight}')
    expect(subTrigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByRole('menu')).toHaveLength(2)
    const submenu = screen.getAllByRole('menu')[1]
    expect(within(submenu).getByRole('menuitem', { name: 'Archive' })).toBeInTheDocument()

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.getAllByRole('menu')).toHaveLength(1))
    expect(subTrigger).toHaveFocus()
    expect(screen.getByRole('menu')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'More' })).toHaveFocus()
  })

  it('closes when clicking outside', async () => {
    const user = userEvent.setup()
    render(
      <div>
        <button type="button">Outside</button>
        <MenuHarness />
      </div>,
    )
    await user.click(screen.getByRole('button', { name: 'More' }))
    expect(screen.getByRole('menu')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Outside' }))
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
  })
})

/* -------------------------------------------------------------------------- */
/*  GlassDropdownMenu                                                          */
/* -------------------------------------------------------------------------- */

describe('GlassDropdownMenu', () => {
  it('unfolds into a menu, focuses the first item and folds back into the trigger', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    render(
      <GlassDropdownMenu over="center">
        <GlassDropdownMenuTrigger>Options</GlassDropdownMenuTrigger>
        <GlassDropdownMenuContent>
          <GlassDropdownMenuItem>Rename</GlassDropdownMenuItem>
          <GlassDropdownMenuSeparator />
          <GlassDropdownMenuItem destructive onClick={onDelete}>
            Delete
          </GlassDropdownMenuItem>
        </GlassDropdownMenuContent>
      </GlassDropdownMenu>,
    )
    const trigger = screen.getByRole('button', { name: 'Options' })
    await user.click(trigger)
    expect(trigger).toHaveAttribute('data-state', 'open')
    const menu = screen.getByRole('menu')
    const rename = within(menu).getByRole('menuitem', { name: 'Rename' })
    await waitFor(() => expect(rename).toHaveFocus())
    expect(within(menu).getByRole('menuitem', { name: 'Delete' })).toHaveClass('text-red-600')

    await user.click(within(menu).getByRole('menuitem', { name: 'Delete' }))
    expect(onDelete).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
    expect(trigger).toHaveAttribute('data-state', 'closed')
    expect(trigger).toHaveFocus()
  })
})

/* -------------------------------------------------------------------------- */
/*  GlassButtonGroup                                                           */
/* -------------------------------------------------------------------------- */

describe('GlassButtonGroup', () => {
  it('renders a toolbar of items that keep their click handlers and reveal words', async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()
    render(
      <GlassButtonGroup aria-label="Message">
        <GlassButtonGroup>
          <GlassButtonGroupItem reveal="Back" aria-label="Back" onClick={onBack}>
            <svg />
          </GlassButtonGroupItem>
        </GlassButtonGroup>
        <GlassButtonGroup material="clear">
          <GlassButtonGroupItem reveal="Snooze">
            <svg />
          </GlassButtonGroupItem>
        </GlassButtonGroup>
      </GlassButtonGroup>,
    )
    const toolbar = screen.getByRole('group', { name: 'Message' })
    expect(within(toolbar).getByRole('button', { name: 'Back' })).toHaveTextContent('Back')
    expect(within(toolbar).getByText('Snooze')).toBeInTheDocument()
    await user.click(within(toolbar).getByRole('button', { name: 'Back' }))
    expect(onBack).toHaveBeenCalledTimes(1)
    expect(toolbar.querySelector('[data-material="clear"]')).not.toBeNull()
  })
})

/* -------------------------------------------------------------------------- */
/*  GlassActionButton                                                          */
/* -------------------------------------------------------------------------- */

function deferred() {
  let resolve!: () => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('GlassActionButton', () => {
  it('merges the droplet, shows pending then success, and resets with resetKey', async () => {
    const user = userEvent.setup()
    const work = deferred()
    const onAction = vi.fn(() => work.promise)
    const { rerender } = render(
      <GlassActionButton pendingLabel="Deploying" successLabel="Deployed" onAction={onAction}>
        Deploy to production
      </GlassActionButton>,
    )

    const body = screen.getByRole('button', { name: 'Deploy to production' })
    expect(screen.getByRole('button', { name: 'Run: Deploy to production' })).toBeInTheDocument()

    await user.click(body)
    expect(onAction).toHaveBeenCalledTimes(1)
    // A second press while pending is ignored.
    await user.click(body)
    expect(onAction).toHaveBeenCalledTimes(1)

    expect(screen.getByRole('button', { name: 'Deploying' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('status')).toHaveTextContent('Deploying')

    await act(async () => {
      work.resolve()
      await work.promise
    })
    await waitFor(() => expect(screen.getByRole('button', { name: 'Deployed' })).toBeInTheDocument())
    expect(screen.getByRole('status')).toHaveTextContent('Deployed')

    rerender(
      <GlassActionButton resetKey={1} pendingLabel="Deploying" successLabel="Deployed" onAction={onAction}>
        Deploy to production
      </GlassActionButton>,
    )
    await waitFor(() => expect(screen.getByRole('button', { name: 'Deploy to production' })).toBeInTheDocument())
    expect(screen.getByRole('status')).toHaveTextContent('')
  })

  it('shows the error label and brings the droplet back when the action rejects', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn(() => Promise.reject(new Error('offline')))
    render(
      <GlassActionButton pendingLabel="Publishing" errorLabel="Try again" onAction={onAction}>
        Publish
      </GlassActionButton>,
    )
    await user.click(screen.getByRole('button', { name: 'Publish' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument())
    expect(screen.getByRole('status')).toHaveTextContent('Try again')
    expect(screen.getByRole('button', { name: 'Run: Publish' })).toBeInTheDocument()
  })
})
