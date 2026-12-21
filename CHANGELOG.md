# Changelog

## 1.0.0 — 2026-12-21

First release.

### Components

- `GlassButton` — clear, frosted and tinted button with a real displacement lens, hover swell and press dip.
- `GlassActionButton` — async action button with a merging arrow droplet, per-letter label transitions, spinner, drawn check, error state, `resetKey` and an optional full-screen `sweep` wave.
- `GlassButtonGroup`, `GlassButtonGroupItem` — shared-glass toolbars, nested spacing groups, revealing words (`reveal`, `--glass-open`), automatic tinted groups, menu-trigger support.
- `GlassBadge` — glossy coloured badge.
- `GlassCard` — frosted pane that bends moving content behind it, with a `live` marker.
- `GlassTabs` + `GlassCounter` — segmented control with a draggable glass lens, crisp label overlay and rolling digit drums.
- `GlassSelect` — listbox with swell, neck-and-snap motion, staggered options and full keyboard support.
- `Switch` — tinted glass toggle with a stretching knob.
- `RangeSlider` — frosted slider with a clear glass bead thumb and built-in moon/sun icons.
- `GlassDropdownMenu` family — button that unfolds into a menu with a FLIP animation and folds back on close.
- `GlassMenu` family — round trigger, pour-down panel, items, separators and hover/keyboard submenus with edge flipping.
- `GlassSurface` — the low-level engine: `lensSample`, `buildLensMap` and the layered surface.

### Docs site

- Home page with a live hero, explanation, index and quick start.
- One page per component: live demo, exact source, props table, notes and pagination.
- Hash routing, light and dark themes, responsive layout down to 360px, Shiki-highlighted code panels with copy buttons.

### Quality

- 26 Vitest tests covering lens maths and component behaviour.
- Reduced-motion support throughout; keyboard and screen-reader semantics on every interactive component.
