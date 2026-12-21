import type { HighlighterCore } from 'shiki/core'

let highlighter: Promise<HighlighterCore> | null = null

async function getHighlighter(): Promise<HighlighterCore> {
  highlighter ??= Promise.all([
    import('shiki/core'),
    import('shiki/engine/oniguruma'),
    import('shiki/wasm'),
    import('shiki/themes/github-dark-default.mjs'),
    import('shiki/langs/tsx.mjs'),
  ]).then(([core, engine, wasm, theme, tsx]) =>
    core.createHighlighterCore({
      themes: [theme.default],
      langs: [tsx.default],
      engine: engine.createOnigurumaEngine(wasm.default),
    }),
  )
  return highlighter
}

/** Highlights TSX with Shiki. Code panels are always ink, so one dark theme is enough. */
export async function highlightCode(code: string, lang: 'tsx' = 'tsx'): Promise<string> {
  const h = await getHighlighter()
  return h.codeToHtml(code.trimEnd(), { lang, theme: 'github-dark-default' })
}
