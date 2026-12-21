# Zujaj · زجاج

[![CI](https://github.com/iiMoath/zujaj/actions/workflows/ci.yml/badge.svg)](https://github.com/iiMoath/zujaj/actions/workflows/ci.yml)
[![Docs site](https://github.com/iiMoath/zujaj/actions/workflows/pages.yml/badge.svg)](https://github.com/iiMoath/zujaj/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Liquid glass components for React, drawn with CSS and SVG filters.**

[Live demos](https://iimoath.github.io/zujaj/) · [Components](https://iimoath.github.io/zujaj/#/components/press) · [How it works](https://iimoath.github.io/zujaj/#/how)

![Zujaj home page: a clear glass Play button bending moving colour behind it](docs/home-light.png)

Zujaj (زجاج, Arabic for *glass*) is a small set of React components that treat the page like light. Buttons, tabs, cards, selects and menus **refract whatever sits behind them** — not just blur it — using `backdrop-filter` and a displacement map built from each element's own shape.

No WebGL. No canvas snapshots. No runtime dependencies beyond React.

- **A real lens, not a frosted div.** Every surface measures its own width, height and border radius, paints a displacement map from that rounded shape, and hands it to an SVG filter. Pixels near the rim are sampled further in, so lines and colour bend where they meet the glass.
- **The page is the backdrop.** Whatever is behind the glass stays live: moving colour rows, photos, text. Backdrop filters repaint every frame, so nothing is recorded or copied.
- **Copy the folder, own the code.** Components are plain TSX plus one shared CSS file. Drop `src/components/liquid-glass` into your project, keep what you like, rename what you don't.

## The components

Every component is named for what it does to the glass. Pick by the verb.

| Verb | Component | What it does |
| --- | --- | --- |
| **Press** | `GlassButton` | Clear, frosted or tinted button that swells under the pointer; bends its backdrop at the rim. |
| **Merge** | `GlassActionButton` | One async action: an arrow droplet melts into the body, the label morphs through pending and success, and success can open a full-screen wave. |
| **Gather** | `GlassButtonGroup`, `GlassButtonGroupItem` | A toolbar sharing one body of glass; icon-only items unfold their word on hover or focus; turns tinted when you give it a `bg-*` class. |
| **Mark** | `GlassBadge` | A coloured pill with gloss, rim and soft shadow; pin one to the corner of a card. |
| **Glide** | `GlassCard` | A frosted pane that blurs and bends moving content behind it, live. |
| **Travel** | `GlassTabs`, `GlassCounter` | Segmented control whose selection is a glass lens you can click or drag; digits roll on drums. |
| **Choose** | `GlassSelect` | A select whose list swells out of the field, stretches a short neck and snaps it; options arrive one by one. |
| **Toggle** | `Switch` | A glass switch whose knob stretches under your press and springs across. |
| **Slide** | `RangeSlider` | A frosted slider whose clear glass thumb bends the blue fill beneath it. |
| **Unfold** | `GlassDropdownMenu` | A button that unfolds itself into a menu, settles over it, and folds back on close. |
| **Pour** | `GlassMenu` | A round trigger whose glass pours down into a menu, with submenus that fly out beside it. |

![GlassButtonGroup demo with the Snooze item revealing its word](docs/demo-group.png)

![GlassCard demo: two cards over moving colour rows](docs/demo-cards.png)

More screenshots: [dark hero](docs/home-dark.png) · [GlassMenu with submenu](docs/demo-pour.png) · [GlassTabs and GlassCounter](docs/demo-travel.png)

## How the glass works

Each `z-surface` keeps its content in flow and paints five layers behind it at negative z-index:

| Layer | What it adds |
| --- | --- |
| `.z-blur` | `backdrop-filter: blur() saturate() brightness()` — chosen by material. |
| `.z-refract` | `backdrop-filter: url(#lens)` — an SVG `feImage` + `feDisplacementMap` filter. |
| `.z-veil` | The material's colour: milky white for frosted, a tint for clear, gloss for tinted. |
| `.z-sheen` | Specular highlight, inner bevels and the drop shadow. |
| `.z-rim` | A 1px prismatic hairline edge. |

The displacement map is built on a tiny offscreen canvas whenever an element mounts or resizes. For a box `w × h` with corner radius `r`, each map pixel stores how far the lens should pull its sample inward (red = horizontal, green = vertical), following the signed distance to the rounded rectangle. The pull is strongest at the rim and fades to zero one rim-width in, which is why lines flatten again in the middle of a wide pane.

Because the lens lives in CSS (`backdrop-filter: url(#…)`), it travels with the element: hover scales, FLIP unfolds, portal panels and resizing all keep bending whatever is behind them.

> **Browsers.** Chrome, Edge and Firefox apply SVG filters inside `backdrop-filter`, so the bend is visible there. Safari ignores `url()` in backdrop filters; it keeps the blur, tint, gloss, rims and every interaction, just without the bend. The CSS is written as two layers (a plain blur layer plus the refraction layer) so unsupported browsers degrade cleanly.

## Quick start

### Try the docs locally

```bash
git clone https://github.com/iiMoath/zujaj.git
cd zujaj
npm install
npm run dev
```

Open the printed URL. `npm test` runs the unit and component tests, and `npm run build` produces the static docs site in `dist/`.

### Use the components in your app

Zujaj is copy-in source, in the spirit of shadcn/ui: there is no package to install and nothing to keep in sync.

1. **Copy the folder.** Take [`src/components/liquid-glass`](src/components/liquid-glass) from this repository and place it at `src/components/liquid-glass` in your app. It includes `glass.css` and every component file.
2. **Keep the `@/` alias.** Components import each other as `@/components/liquid-glass/...`. If your project already aliases `@/` to `src/` (shadcn/ui does), nothing else is needed; otherwise add the alias or rewrite the few imports.
3. **Use them.** You need React 19 and Tailwind CSS v4. Your classes set layout, size, radius and colour; the glass brings the rest.

```tsx
import { useState } from 'react'
import { GlassButton, GlassCard, GlassTabs } from '@/components/liquid-glass'

export function RangePanel() {
  const [range, setRange] = useState('week')

  return (
    <GlassCard className="flex flex-col gap-5 p-6">
      <GlassTabs
        aria-label="Range"
        value={range}
        onValueChange={setRange}
        options={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
        ]}
      />
      <GlassButton size="lg" material="tinted" className="bg-sky-500 text-white">
        Save changes
      </GlassButton>
    </GlassCard>
  )
}
```

The docs site has a live demo, the exact demo file and a props table for every component. Start with [Press](https://iimoath.github.io/zujaj/#/components/press).

### Materials and theming

- `material="clear"` is optical glass: barely any blur, a strong lens, a faint white tint (`tint` 0–1 controls how milky it is).
- `material="frosted"` is milky glass: blur, lens, white veil. `tint` defaults to `0.66`.
- `material="tinted"` lets a normal Tailwind class colour the glass (`bg-[#0a6cff] text-white`); gloss, bevels, rims and shadow are added on top.
- Dark mode follows the `.dark` class on an ancestor (`@custom-variant dark (&:where(.dark, .dark *))`), the same convention Tailwind and shadcn/ui use.
- The lens strength is `refraction` (0–0.62); `refraction={false}` keeps the blur and rims without the bend.
- Any `rounded-*` class works: the lens measures the computed corner radius and reshapes itself.

## Accessibility

- **Keyboard first.** Tabs move with arrow keys, Home and End and keep a single tab stop. The select opens from the keyboard and uses `aria-activedescendant`; menus focus their first item, move with arrows, open submenus with ArrowRight and close one level per Escape. The slider supports arrows, Page Up/Down, Home and End.
- **Correct roles.** `role="switch"` with `aria-checked`, `role="slider"` with value attributes, `role="tablist"`/`tab`, `listbox`/`option`, `menu`/`menuitem`, `combobox`-style expanded state on the select trigger, and a polite live region for the action button's state.
- **Focus is managed.** Closing a menu, select or dropdown returns focus to its trigger; picking an option does the same.
- **Reduced motion.** `prefers-reduced-motion: reduce` removes springs, marquees and reveals, hides the sweep overlay (its `change` callback still runs) and shows final states immediately.
- **Readable numbers and labels.** `GlassCounter` exposes the formatted number as text and hides the drums from assistive tech; icon-only toolbar items accept `aria-label`.

## Project layout

```text
src/
  components/liquid-glass/     the library — copy this folder
    glass-core.tsx             lens maths, map builder, GlassSurface
    glass.css                  layers, materials, motion, reduced-motion rules
    glass-button.tsx           GlassButton
    glass-action-button.tsx    GlassActionButton + sweep
    glass-button-group.tsx     GlassButtonGroup, GlassButtonGroupItem
    glass-badge.tsx            GlassBadge
    glass-card.tsx             GlassCard
    glass-tabs.tsx             GlassTabs
    glass-counter.tsx          GlassCounter
    glass-select.tsx           GlassSelect
    glass-menu.tsx             GlassMenu + submenus, items, separator
    glass-dropdown-menu.tsx    GlassDropdownMenu family
    controls/                  RangeSlider, Switch
    slot.tsx, position.ts      small shared helpers
  demos/                       one file per demo + registry
  site/                        docs site chrome (Home, DemoPage, CodeBlock, …)
  lib/                         hash router, theme, Shiki highlighting
  test/                        Vitest tests
docs/                          screenshots used in this README
```

## Development

```bash
npm run dev        # docs site with hot reload
npm run typecheck  # tsc --noEmit
npm test           # Vitest: lens maths + component behaviour
npm run build      # typecheck and build the docs site into dist/
npm run preview    # serve dist/
```

Set `BASE_PATH=/zujaj/` when building for a GitHub Pages project site; the default is `/`.

The test suite covers the lens maths (symmetry, falloff, bounds, square and round shapes) and the behaviour of every component: tab selection and keyboard wrapping, select active-option skipping, submenu Escape handling, dropdown focus, the action button's state machine and reset, slider keyboard steps, and more.

## Contributing

Bug reports and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © Moath Albaqawi

---

## عربي

**زجاج** مكتبة صغيرة ومفتوحة المصدر لمكوّنات React بواجهة «الزجاج السائل»: أزرار، وبطاقات، وتبويبات، وقوائم، ومنتقي تاريخ — كلها **تكسر ما وراءها** بدلًا من الاكتفاء بتمويته.

- **المكوّنات:** ١١ مكوّنًا تغطي الأزرار والشارات والبطاقات والتبويبات والعداد والقوائم المنسدلة والمنتقي والتبديل والمنزلق.
- **كيف تعمل:** كل سطح يقيس أبعاده وزواياه، يرسم خريطة إزاحة منحنية، ويمرّرها إلى فلتر SVG عبر `backdrop-filter`. لا WebGL ولا لقطات شاشة: ما وراء الزجاج يبقى حيًّا.
- **التركيب:** انسخ المجلد `src/components/liquid-glass` إلى مشروعك (React 19 وTailwind CSS v4 مع اختصار `@/`). لا توجد مكتبات إضافية وقت التشغيل.
- **التوافق:** كروم وإيدج وفايرفوكس تعرض الانحناء كاملًا. سفاري يحتفظ بالتمويه والتلوين واللمعة والإطارات دون الانحناء.
- **جرّب:** [العروض الحية](https://iimoath.github.io/zujaj/) — كل صفحة فيها عرض تفاعلي، وملف الكود كما هو، وجدول الخصائص.

الترخيص MIT — صُنع بواسطة معاذ البقعاوي.
