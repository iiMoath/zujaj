# Contributing

Bug reports and pull requests are welcome.

## Before you open a pull request

Run all three:

```bash
npm run typecheck
npm test
npm run build
```

No extra install steps are needed beyond `npm install`.

## Ground rules

- **Keep the library self-contained.** `src/components/liquid-glass` must not import anything from `src/site`, `src/demos` or any icon library. Icons are passed in as children or props; the few interface glyphs the components need (chevrons, a check, the slider's moon and sun) are drawn inline.
- **Behaviour should be accessible.** New controls need a role, a keyboard path, visible focus and the right ARIA state. Run the existing tests before you change focus handling.
- **Respect reduced motion.** New motion belongs in CSS behind `prefers-reduced-motion: reduce`, or behind a `prefersReducedMotion()` check for scripted animation.
- **If a date, number or label can be read, it should be text.** Decorative layers stay `aria-hidden`; real values get an accessible text equivalent.

## Changing the docs

Each demo lives in `src/demos/<slug>.tsx` and is registered in `src/demos/registry.ts` with its description, props and notes. The docs page shows the demo file verbatim, so keep the comment at the top short and useful: it is the first thing readers see in the code panel.

## Screenshots

Images in `docs/` are taken from the running docs site in light and dark mode (1440×900 for pages, 2× clips for stages). If a visual change alters one of them noticeably, refresh the image in the same pull request.
