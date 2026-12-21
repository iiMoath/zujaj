import type { ComponentType } from 'react'

import PressDemo from './press'
import MergeDemo from './merge'
import GroupDemo from './group'
import BadgeDemo from './badge'
import CardsDemo from './cards'
import TravelDemo from './travel'
import ChooseDemo from './choose'
import ToggleDemo from './toggle'
import SlideDemo from './slide'
import UnfoldDemo from './unfold'
import PourDemo from './pour'

import pressCode from './press.tsx?raw'
import mergeCode from './merge.tsx?raw'
import groupCode from './group.tsx?raw'
import badgeCode from './badge.tsx?raw'
import cardsCode from './cards.tsx?raw'
import travelCode from './travel.tsx?raw'
import chooseCode from './choose.tsx?raw'
import toggleCode from './toggle.tsx?raw'
import slideCode from './slide.tsx?raw'
import unfoldCode from './unfold.tsx?raw'
import pourCode from './pour.tsx?raw'

export type CategoryId = 'actions' | 'controls' | 'surfaces'

export interface Category {
  id: CategoryId
  title: string
  blurb: string
}

export const CATEGORIES: Category[] = [
  { id: 'actions', title: 'Buttons & marks', blurb: 'Things you press, and the marks that sit on them.' },
  { id: 'controls', title: 'Controls', blurb: 'Choosing, sliding, toggling and counting.' },
  { id: 'surfaces', title: 'Surfaces & overlays', blurb: 'Panes and sheets that hold other things.' },
]

export interface PropDoc {
  name: string
  type: string
  defaultValue?: string
  note: string
}

export interface DemoEntry {
  slug: string
  verb: string
  name: string
  /** Extra component names shown on the page, e.g. GlassCounter. */
  also?: string
  category: CategoryId
  /** One sentence for the index and the sidebar tooltip. */
  summary: string
  /** Paragraphs under the page title. */
  description: string[]
  Demo: ComponentType
  code: string
  filename: string
  props: PropDoc[]
  notes: string[]
  /** Let the demo run edge to edge inside the stage (for marquees). */
  bleed?: boolean
}

export const DEMOS: DemoEntry[] = [
  {
    slug: 'press',
    verb: 'Press',
    name: 'GlassButton',
    category: 'actions',
    summary: 'A clear or tinted button that swells under the pointer and bends its backdrop.',
    description: [
      'A button made of glass. Whatever sits behind it — a grid, a photo, a line of text — bends where it meets the rim, because the button carries its own lens.',
      'Hover swells it a little and pressing dips it in. Colour comes from the material you choose or from a plain Tailwind class.',
    ],
    Demo: PressDemo,
    code: pressCode,
    filename: 'press.tsx',
    props: [
      { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl'", defaultValue: "'md'", note: 'Height and type scale: 36, 44, 52 or 64px.' },
      { name: 'material', type: "'clear' | 'frosted' | 'tinted'", defaultValue: "'clear'", note: 'Optical glass, milky glass, or a colour you pass with a bg-* class.' },
      { name: 'tint', type: 'number', defaultValue: '0.4', note: 'How much milky white clear glass holds. 0 is water-clear; the demo passes 0.' },
      { name: 'refraction', type: 'number | boolean', defaultValue: '0.55', note: 'Lens strength from 0 to 0.62. false turns bending off and keeps the blur and rims.' },
      { name: 'icon', type: 'ReactNode', note: 'An icon placed before or after the label.' },
      { name: 'iconPosition', type: "'start' | 'end'", defaultValue: "'start'", note: 'Which side of the label the icon sits on.' },
      { name: '...button', type: 'ButtonHTMLAttributes', note: 'Every <button> prop passes through, including onClick, disabled and ref.' },
    ],
    notes: [
      'The lens is rebuilt whenever the box changes size or corner radius, so rounded-* classes reshape it along with the button.',
      'Hover and press motion switch off under prefers-reduced-motion. The focus ring appears for keyboard users only.',
      'Icons take their size from the button: pass an SVG and it is sized for the chosen size.',
    ],
  },
  {
    slug: 'merge',
    verb: 'Merge',
    name: 'GlassActionButton',
    category: 'actions',
    summary: 'One async action: its arrow droplet melts in, the label morphs, and success opens a wave.',
    description: [
      'One button for the action a screen exists for: deploy, publish, send. Its arrow floats beside the body as a separate droplet of glass.',
      'Press it and the droplet stretches and melts into the body, the label becomes your pending text with a spinner, and on success a check draws itself in. If the promise throws, the droplet splits back out and the error label stays until the next press.',
    ],
    Demo: MergeDemo,
    code: mergeCode,
    filename: 'merge.tsx',
    props: [
      { name: 'onAction', type: '() => Promise<unknown> | unknown', note: 'The work to run. Resolve for success; throw or reject for the error state.' },
      { name: 'children', type: 'ReactNode', note: 'The resting label, shown letter by letter.' },
      { name: 'pendingLabel', type: 'string', defaultValue: "'Working'", note: 'Label while the action runs.' },
      { name: 'successLabel', type: 'string', defaultValue: "'Done'", note: 'Label after it resolves.' },
      { name: 'errorLabel', type: 'string', defaultValue: "'Try again'", note: 'Label if it throws.' },
      { name: 'resetKey', type: 'string | number', note: 'Change it to cancel a run, call the droplet back out and bring the resting label in again.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", defaultValue: "'lg'", note: 'Body and droplet size.' },
      { name: 'material', type: "'clear' | 'frosted' | 'tinted'", defaultValue: "'tinted'", note: 'Tinted with no bg-* class falls back to the kit blue.' },
      { name: 'className', type: 'string', note: 'Colour classes for tinted glass, e.g. bg-[#0a6cff] text-white.' },
      { name: 'sweep', type: '{ from?: "center"; colors?: readonly [string, string, string, string]; change?: () => void }', note: 'On success, opens a full-screen wave from the button and draws [data-sweep-root] slightly towards it. change runs while the screen is covered.' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', note: 'Blocks the action.' },
    ],
    notes: [
      'A run that is still pending when resetKey changes is ignored: only the latest run may change the state.',
      'The label stack reserves the widest label, so the body never jumps in width between states.',
      'Under prefers-reduced-motion the sweep is skipped (change still runs) and letters appear without motion.',
      'Keep one action button per screen. For secondary actions use GlassButton or GlassButtonGroup.',
    ],
  },
  {
    slug: 'group',
    verb: 'Gather',
    name: 'GlassButtonGroup',
    also: 'GlassButtonGroupItem',
    category: 'actions',
    summary: 'A toolbar where items share one body of glass and unfold their word on hover or focus.',
    description: [
      'Put actions that belong together into one group and they share a single body of glass, one lens and one shadow. Point at the group and the whole body swells.',
      'An item can be icon-only and carry its word in reveal: the word unfolds beside the icon under the pointer or keyboard focus, and the bodies beside it make room. Force it open with the --glass-open custom property, for example inside a container query.',
    ],
    Demo: GroupDemo,
    code: groupCode,
    filename: 'group.tsx',
    props: [
      { name: 'material', type: "'frosted' | 'clear' | 'tinted'", defaultValue: "'frosted'", note: 'A group with a bg-* class turns tinted automatically, like the dark Back group.' },
      { name: 'tint', type: 'number', defaultValue: '0.68', note: 'Milky white held by frosted glass.' },
      { name: 'refraction', type: 'number | boolean', defaultValue: '0.42', note: 'Lens strength. Clear groups default to 0.55.' },
      { name: 'aria-label', type: 'string', note: 'Names the toolbar. Inner groups are plain role="group" wrappers.' },
      { name: 'GlassButtonGroupItem.reveal', type: 'ReactNode', note: 'The word that unfolds beside the icon on hover or focus-visible.' },
      { name: 'GlassButtonGroupItem children', type: 'ReactNode', note: 'The icon. Every <button> prop passes through.' },
      { name: '--glass-open', type: '0 | 1', note: 'Custom property on an item: 1 keeps its word open, 0 keeps it closed (hover still opens it).' },
    ],
    notes: [
      'A group placed directly inside another group becomes a plain row that only spaces the inner groups 8px apart.',
      'The demo sets @min-[440px]:[--glass-open:1] on Archive and Report: on wide stages the words are always shown; on phones they unfold on demand.',
      'Wrap the last item in GlassMenuTrigger asChild to grow a menu out of the group. While the menu is open the trigger icon fades and data-state="open" is set on the item.',
    ],
  },
  {
    slug: 'badge',
    verb: 'Mark',
    name: 'GlassBadge',
    category: 'actions',
    summary: 'A small coloured pill with a gloss and a prismatic rim — half of it can hang off a card.',
    description: [
      'A badge for counts and short labels. Give it any colour with a bg-* class: a tint, a top gloss, a rim and a soft coloured shadow sit on top, so flat orange becomes a small lozenge of coloured glass.',
      'It is an inline-flex span, so it can live on its own or be pinned to the corner of a card, as here.',
    ],
    Demo: BadgeDemo,
    code: badgeCode,
    filename: 'badge.tsx',
    props: [
      { name: 'className', type: 'string', note: 'Bring the colour here, e.g. bg-orange-600. Text is white unless you override it.' },
      { name: 'children', type: 'ReactNode', note: 'The label or count.' },
      { name: '...span', type: 'HTMLAttributes<HTMLSpanElement>', note: 'Any span prop, such as aria-label or title.' },
    ],
    notes: [
      'Height is 24px with 12px semibold text. Use a bg-* class with enough contrast for white text.',
      'The badge does not use backdrop-filter, so it is cheap and works on any background, including flat panels.',
    ],
  },
  {
    slug: 'cards',
    verb: 'Glide',
    name: 'GlassCard',
    category: 'surfaces',
    summary: 'A pane of frosted glass that blurs and bends whatever slides behind it, every frame.',
    description: [
      'A pane of frosted glass with a rounded 28px body, a soft drop shadow and glossy bevels. Whatever moves behind it — colour rows, photos, other cards — is blurred and carried along by the lens in real time; nothing is snapshotted.',
      'Mark it live when you want to say so in code. Backdrop filters repaint every frame on their own, so live just documents the intent and sharpens the lens a touch.',
    ],
    Demo: CardsDemo,
    code: cardsCode,
    filename: 'cards.tsx',
    bleed: true,
    props: [
      { name: 'live', type: 'boolean', defaultValue: 'false', note: 'Marks a card over moving content. Adds data-live and a slightly crisper lens.' },
      { name: 'material', type: "'frosted' | 'clear' | 'tinted'", defaultValue: "'frosted'", note: 'Frosted is the milky glass in the demo; clear bends more and blurs less.' },
      { name: 'tint', type: 'number', defaultValue: '0.66', note: 'How milky frosted glass is. Lower shows more of the backdrop.' },
      { name: 'refraction', type: 'number | boolean', defaultValue: '0.46', note: 'Lens strength for live cards.' },
      { name: 'className', type: 'string', note: 'Layout and radius. The demo gives each card a flex column and padding.' },
      { name: '...div', type: 'HTMLAttributes<HTMLDivElement>', note: 'Any div prop passes through.' },
    ],
    notes: [
      'The two colour rows use the kit\u2019s data-glass-marquee helper: set --glass-marquee-duration and the animation loops forever, pausing under prefers-reduced-motion.',
      'The @container / @min-[452px] classes come from Tailwind CSS v4: the second card only appears when the stage is wide enough.',
      'Shadow, gloss and rims scale with whatever border radius you give the card through border-radius: inherit.',
    ],
  },
  {
    slug: 'travel',
    verb: 'Travel',
    name: 'GlassTabs',
    also: 'GlassCounter',
    category: 'controls',
    summary: 'A segmented control whose selection is a glass lens, paired with digits on rolling drums.',
    description: [
      'GlassTabs is a segmented control. Its selection is a small slab of glass with a lens of its own: click an option and it springs there, or drag it and the lens follows your finger, bending the labels that pass under its rim.',
      'The demo pairs it with GlassCounter, which rolls each digit on its own drum to the next value. Select the whole thing with a mouse, a finger or the arrow keys.',
    ],
    Demo: TravelDemo,
    code: travelCode,
    filename: 'travel.tsx',
    props: [
      { name: 'options', type: '{ value: T; label: ReactNode; disabled?: boolean }[]', note: 'One entry per segment. T is inferred from value.' },
      { name: 'value', type: 'T', note: 'The selected value.' },
      { name: 'onValueChange', type: '(value: T) => void', note: 'Called when an option is clicked, dragged onto, or chosen with the keyboard.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", defaultValue: "'lg'", note: 'sm fits four segments on a 360px phone.' },
      { name: 'aria-label', type: 'string', note: 'Names the tablist.' },
      { name: 'GlassCounter.value', type: 'number', note: 'Formatted with Intl.NumberFormat and split into digits.' },
      { name: 'GlassCounter.locales', type: 'string | string[]', note: 'Locale for formatting, e.g. en-US.' },
      { name: 'GlassCounter.format', type: 'Intl.NumberFormatOptions', note: 'Extra formatting. Decimals default to at most 2.' },
    ],
    notes: [
      'Keyboard: arrow keys move the selection and keep that option focusable; Home and End jump to the ends; disabled options are skipped.',
      'A drag starts after 5px of movement. While dragging, the lens follows the pointer continuously; on release it springs to the nearest enabled option.',
      'Crisp copies of the labels are drawn above the lens, clipped to its pill, so the selected label stays sharp while passing labels bend beneath it.',
      'GlassCounter reads its formatted value to screen readers and exposes the drums as decorative. Digits roll forward like an odometer and rewind invisibly once settled.',
    ],
  },
  {
    slug: 'choose',
    verb: 'Choose',
    name: 'GlassSelect',
    category: 'controls',
    summary: 'A select whose list swells out of the field, stretches a short neck, and snaps it.',
    description: [
      'A select built like the rest of the kit. Closed, it is a glass field with a caption and a chevron. Open, the list swells out of the whole field with a spring, a short neck of glass stretches between them and snaps, and the options arrive one by one.',
      'Picking an option closes the list with the same motion reversed. Disabled options are skipped by the keyboard and dimmed.',
    ],
    Demo: ChooseDemo,
    code: chooseCode,
    filename: 'choose.tsx',
    props: [
      { name: 'label', type: 'string', note: 'The small caption inside the field; it also names the listbox.' },
      { name: 'options', type: '{ value: string; label: string; disabled?: boolean }[]', note: 'What the list offers.' },
      { name: 'value', type: 'string | null', note: 'The selected value, or null.' },
      { name: 'onValueChange', type: '(value: string) => void', note: 'Called when an option is picked.' },
      { name: 'placeholder', type: 'string', defaultValue: "'Choose an option'", note: 'Shown while value is null.' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', note: 'Disables the whole control.' },
      { name: 'className', type: 'string', note: 'Extra classes for the field.' },
    ],
    notes: [
      'Keyboard: Enter, Space, ArrowDown or ArrowUp open the list. Arrow keys move the active option, Home and End jump, Enter or Space picks, Escape closes, Tab closes and moves on.',
      'The field is aria-haspopup="listbox" with aria-expanded; the list uses aria-activedescendant so screen readers announce the active option as you move.',
      'The list is rendered in a portal on document.body with fixed positioning, so it escapes any overflow-hidden stage. It flips above the field when there is no room below.',
    ],
  },
  {
    slug: 'toggle',
    verb: 'Toggle',
    name: 'Switch',
    category: 'controls',
    summary: 'A glass toggle: the knob stretches under your press and springs to the other side.',
    description: [
      'A switch with its label and description beside it. The track is a tinted glass pill that turns green when on; the white glass knob stretches while you press and springs across.',
      'It is a real button with role="switch" and aria-checked, so Space and Enter work as for any button.',
    ],
    Demo: ToggleDemo,
    code: toggleCode,
    filename: 'toggle.tsx',
    props: [
      { name: 'label', type: 'ReactNode', note: 'The main label inside the button.' },
      { name: 'description', type: 'ReactNode', note: 'A smaller line under the label.' },
      { name: 'checked', type: 'boolean', note: 'Whether the switch is on.' },
      { name: 'onChange', type: '(checked: boolean) => void', note: 'Called with the opposite value when pressed.' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', note: 'Disables the switch.' },
      { name: 'className', type: 'string', note: 'Extra classes for the button row.' },
    ],
    notes: [
      'The whole row is the hit target: label, description and track.',
      'Colours are fixed to the kit green (#30c759) for on and a neutral ink for off; pass className to restyle the row around it.',
    ],
  },
  {
    slug: 'slide',
    verb: 'Slide',
    name: 'RangeSlider',
    category: 'controls',
    summary: 'A frosted glass slider whose clear thumb bends the fill beneath its rim.',
    description: [
      'A horizontal slider in a frosted glass pill. The thumb is a bead of clear glass: as it travels it refracts the blue fill and the rail underneath, and its centre shows exactly where the value sits.',
      'Drag anywhere on the track, click to jump, or focus it and use the arrow keys, Page Up and Page Down, Home and End.',
    ],
    Demo: SlideDemo,
    code: slideCode,
    filename: 'slide.tsx',
    props: [
      { name: 'label', type: 'string', note: 'Names the slider (aria-labelledby).' },
      { name: 'value', type: 'number', note: 'Current value, clamped to min and max.' },
      { name: 'onChange', type: '(value: number) => void', note: 'Called with the snapped value as the thumb moves.' },
      { name: 'min / max', type: 'number', defaultValue: '0 / 100', note: 'Range of the slider.' },
      { name: 'step', type: 'number', defaultValue: '1', note: 'Snap step for pointer and keyboard.' },
      { name: 'startIcon / endIcon', type: "'moon' | 'sun' | ReactNode", note: 'Built-in moon and sun icons, or any node. The demo uses moon and sun.' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', note: 'Disables pointer and keyboard input.' },
    ],
    notes: [
      'Pointer events use setPointerCapture, so a drag keeps working when the pointer leaves the slider.',
      'role="slider" carries aria-valuemin, aria-valuemax, aria-valuenow and aria-valuetext as a percentage.',
      'The value readout above the track is aria-hidden; the slider label and value text do the announcing.',
    ],
  },
  {
    slug: 'unfold',
    verb: 'Unfold',
    name: 'GlassDropdownMenu',
    category: 'surfaces',
    summary: 'A button that unfolds itself into a menu, settles over it, and folds back when done.',
    description: [
      'A dropdown menu with a different opening move: the button does not stay put while a panel drops below it. It folds up and the menu unfolds out of its box, settles over it with a spring, and folds back into the button on close.',
      'Use it for a short list of actions attached to a thing — a card, a row, a toolbar item. If the trigger should stay put and the menu should pour down from it, use GlassMenu instead.',
    ],
    Demo: UnfoldDemo,
    code: unfoldCode,
    filename: 'unfold.tsx',
    props: [
      { name: 'over', type: "'center' | 'below'", defaultValue: "'center'", note: 'center settles the menu over the button; below anchors it under the trigger instead.' },
      { name: 'GlassDropdownMenuTrigger', type: 'button props & { asChild?: boolean; material?: ... }', note: 'Renders a glass button, or merges its props onto a child with asChild. While open it sets data-state="open" and fades away.' },
      { name: 'GlassDropdownMenuItem', type: '{ icon?, shortcut?, destructive?, disabled? }', note: 'A role="menuitem" row. Picking it closes the menu and returns focus to the trigger.' },
      { name: 'GlassDropdownMenuSeparator', type: '—', note: 'A hairline between groups of items.' },
      { name: 'GlassDropdownMenuContent', type: '{ className?, children }', note: 'The glass panel; you rarely need to style it.' },
    ],
    notes: [
      'Keyboard: focus lands on the first item. Arrow Up and Down move, Home and End jump, Escape closes and returns focus to the trigger, Tab closes and moves on.',
      'The unfold is a FLIP animation written with the Web Animations API: the panel is mapped onto the trigger box and sprung to rest, and no layout properties are animated.',
      'Menus render in a portal with fixed positioning and are clamped to the viewport.',
    ],
  },
  {
    slug: 'pour',
    verb: 'Pour',
    name: 'GlassMenu',
    category: 'surfaces',
    summary: 'A round glass trigger whose glass pours down into a menu, with submenus that fly out beside it.',
    description: [
      'The trigger stays where it is and its glass pours down into the menu: the panel grows from the trigger, aligned to its start, centre or end, and the trigger icon steps aside (data-state="open") while the menu is up.',
      'Items can carry icons, shortcuts, a destructive tone, separators, and nested submenus. Rest on “Move to” or press ArrowRight and its submenu springs out beside the menu, flipping to the other side when there is no room.',
    ],
    Demo: PourDemo,
    code: pourCode,
    filename: 'pour.tsx',
    props: [
      { name: 'GlassMenuTrigger', type: 'button props & { asChild?: boolean; material?: ... }', note: 'A 48px round glass button by default. With asChild it merges onto your element, such as a GlassButtonGroupItem.' },
      { name: 'GlassMenuContent align', type: "'start' | 'center' | 'end'", defaultValue: "'start'", note: 'Which edge of the trigger the menu lines up with.' },
      { name: 'GlassMenuContent side', type: "'top' | 'bottom' | 'auto'", defaultValue: "'auto'", note: 'Preferred side; flips when there is more room on the other side.' },
      { name: 'GlassMenuContent gap', type: 'number', defaultValue: '8', note: 'Distance from the trigger in px.' },
      { name: 'GlassMenuItem', type: '{ icon?, shortcut?, destructive?, disabled?, onSelect? }', note: 'A row. onSelect runs before closing; call event.preventDefault() to keep the menu open.' },
      { name: 'GlassMenuSub / SubTrigger / SubContent', type: 'components', note: 'A submenu: opens on hover after 90ms, on click, or with ArrowRight or Enter. ArrowLeft and Escape close it first.' },
      { name: 'GlassMenuSeparator', type: '—', note: 'A hairline between items.' },
    ],
    notes: [
      'Keyboard: focus lands on the first item when the menu opens. Arrow keys, Home and End move between items; Escape closes one level at a time, submenu first.',
      'Hovering a submenu trigger waits 90ms and closing waits 190ms, so a diagonal pointer path does not slam the submenu shut.',
      'Submenus stay inside the main panel\u2019s DOM, so their glass samples the same backdrop and they never fight with page scroll.',
    ],
  },
]

export const DEMO_BY_SLUG = new Map(DEMOS.map((d) => [d.slug, d]))

export function demosInCategory(id: CategoryId): DemoEntry[] {
  return DEMOS.filter((d) => d.category === id)
}

export function neighbours(slug: string): { prev: DemoEntry | null; next: DemoEntry | null; index: number } {
  const index = DEMOS.findIndex((d) => d.slug === slug)
  return {
    index,
    prev: index > 0 ? DEMOS[index - 1] : null,
    next: index >= 0 && index < DEMOS.length - 1 ? DEMOS[index + 1] : null,
  }
}
