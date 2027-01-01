/**
 * Universal Plugin Coexistence & Conflict Guard for `dsh-obsidian-prism`.
 *
 * Designed for arbitrary user DSH Desktop environments with unknown third-party
 * plugin combinations:
 *   - Detects both well-known DSH ecosystem plugins (`dsh-theme-cyrene`,
 *     `@michengai/dsh-codex-ui`, `dsh-plugin-wallpaper-engine`, `dsh-pet`,
 *     `dsh-codex-effort-slider`, `dsh-better-sidebar`, `dsh-motion`, `dsh-unlag`,
 *     `dsh-context`) AND unknown third-party themes / wallpaper engines / sliders
 *     via generic DOM, stylesheet (`data-plugin-css` & `--dsw-alias-bg-base`),
 *     and runtime service heuristics.
 *   - Automatically sets non-destructive coordination attributes on `<html>`:
 *       • `data-dsh-prism-ext-theme="1"` when any external skin/theme is active
 *       • `data-dsh-prism-ext-theme-yield="1"` when `conflictMode === 'host-first'`
 *         and an external theme is detected (yields global `--dsw-*` automatically)
 *       • `data-dsh-prism-ext-glass="1"` when an external glass engine (e.g.
 *         `dsh-codex-ui`) is active so Prism avoids double Gaussian `backdrop-filter`
 *       • `data-dsh-prism-ext-wallpaper="1"` when an external wallpaper engine is active
 *   - Produces a clean, privacy-safe diagnostic report (zero user/session data)
 *     for the Studio Panel and GitHub issue debugging.
 */

const CG_ATTRS = Object.freeze([
  'data-dsh-prism-ext-theme',
  'data-dsh-prism-ext-theme-yield',
  'data-dsh-prism-ext-glass',
  'data-dsh-prism-ext-wallpaper',
])

const KNOWN_PLUGIN_CSS_PATTERNS = Object.freeze([
  { id: 'dsh-theme-cyrene', name: 'dsh-theme-cyrene', category: 'theme', re: /cyrene/i },
  { id: 'dsh-codex-ui', name: '@michengai/dsh-codex-ui', category: 'theme', re: /codex-ui/i },
  { id: 'dsh-claude-style', name: 'dsh-claude-style', category: 'theme', re: /claude-style/i },
  { id: 'dsh-ui-appearance', name: 'dsh-ui-appearance', category: 'theme', re: /dsh-ui-appearance|ui-appearance/i, hasGlass: true },
  { id: 'dsh-pretty-extension', name: 'dsh-pretty-extension', category: 'theme', re: /dsh-pretty-extension|pretty-theme/i, hasGlass: true },
  { id: 'dsh-client-ui-aqua', name: 'dsh-transparent-ui-plugin', category: 'theme', re: /dsh-transparent-ui-plugin|dsh-client-ui-aqua/i, hasGlass: true },
  { id: '@dshthemes/ui', name: '@dshthemes/ui', category: 'theme', re: /@dshthemes\/ui|dshthemes/i },
  { id: 'dsh-dream-skin', name: 'dsh-dream-skin', category: 'theme', re: /dsh-dream-skin/i },
  { id: 'dsh-deep-whale', name: 'dsh-deep-whale', category: 'theme', re: /dsh-deep-whale|abyssal-whale/i },
  { id: 'dsh-catppuccin-theme', name: 'dsh-catppuccin-theme', category: 'theme', re: /dsh-catppuccin-theme/i },
  { id: 'dsh-opencode-palette', name: 'dsh-opencode-palette', category: 'theme', re: /dsh-opencode-palette/i },
  { id: 'dsh-theme-cyberpunk2077', name: 'dsh-theme-cyberpunk2077', category: 'theme', re: /dsh-theme-cyberpunk2077/i },
  { id: 'dsh-plugin-wallpaper-engine', name: 'dsh-plugin-wallpaper-engine', category: 'wallpaper', re: /wallpaper-engine|we-wallpaper/i },
  { id: 'dsh-codex-effort-slider', name: 'dsh-codex-effort-slider', category: 'effort', re: /codex-effort-slider/i },
  { id: 'dsh-pet', name: 'dsh-pet', category: 'pet', re: /dsh-pet/i },
  { id: 'dsh-better-sidebar', name: 'dsh-better-sidebar', category: 'workbench', re: /better-sidebar/i },
  { id: 'dsh-motion', name: 'dsh-motion', category: 'motion', re: /dsh-motion/i },
  { id: 'dsh-unlag', name: 'dsh-unlag', category: 'motion', re: /dsh-unlag/i },
  { id: 'dsh-context', name: 'dsh-context', category: 'workbench', re: /dsh-context/i },
])

// Built-in official DeepSeek Harness core styles must NEVER be misclassified as third-party themes!
const OFFICIAL_CORE_STYLE_RE = /^@?deepseek-ai\/|^dsh-client-ui-(?!aqua\b)|^dsh-theme-default|^dsh-core-|^vite-dev-id/i

function cgLooksLikeExternalThemeCss(cssText) {
  if (typeof cssText !== 'string' || cssText.length < 40) return false
  if (cssText.indexOf('--dsw-') === -1) return false
  // Only flag stylesheets that DEFINE DSH theme tokens (`--dsw-...:`), NEVER ordinary
  // UI plugins (e.g. dsh-homepage, dshmarket, dsh-better-sidebar) that merely READ
  // them via `var(--dsw-...)`!
  let hits = 0
  if (/(?:^|[;{\s])--dsw-alias-bg-base\s*:/.test(cssText)) hits += 1
  if (/(?:^|[;{\s])--dsw-alias-label-primary\s*:/.test(cssText)) hits += 1
  if (/(?:^|[;{\s])--dsw-alias-brand-primary\s*:/.test(cssText)) hits += 1
  if (/(?:^|[;{\s])--dsw-specific-sidebar-fill\s*:/.test(cssText)) hits += 1
  return hits >= 3
}

/**
 * Pure, headless-testable environment analyzer.
 * Accepts a plain snapshot of DOM/window/service signals and current Prism config.
 */
export function analyzePluginConflicts(signals, cfg = {}) {
  const s = signals && typeof signals === 'object' ? signals : {}
  const detected = new Map()
  const add = (id, entry) => {
    if (!detected.has(id)) detected.set(id, { id, ...entry })
  }

  // 1. Known theme / glass / wallpaper / companion signals
  if (s.cyreneActive) {
    add('dsh-theme-cyrene', {
      name: 'dsh-theme-cyrene',
      category: 'theme',
      active: true,
      hasGlass: false,
    })
  }
  if (s.codexUiActive) {
    add('dsh-codex-ui', {
      name: '@michengai/dsh-codex-ui',
      category: 'theme',
      active: true,
      hasGlass: true,
    })
  }
  if (s.uiAppearanceActive) {
    add('dsh-ui-appearance', {
      name: 'dsh-ui-appearance',
      category: 'theme',
      active: true,
      hasGlass: true,
    })
  }
  if (s.prettyExtensionActive) {
    add('dsh-pretty-extension', {
      name: 'dsh-pretty-extension',
      category: 'theme',
      active: true,
      hasGlass: true,
    })
  }
  if (s.aquaThemeActive) {
    add('dsh-client-ui-aqua', {
      name: 'dsh-transparent-ui-plugin',
      category: 'theme',
      active: true,
      hasGlass: true,
    })
  }
  if (s.extWallpaperActive) {
    add('dsh-plugin-wallpaper-engine', {
      name: s.extWallpaperName || 'External Wallpaper Plugin',
      category: 'wallpaper',
      active: true,
      hasGlass: s.extWallpaperGlassActive === true,
    })
  }
  if (s.effortSliderActive) {
    add('dsh-codex-effort-slider', {
      name: 'dsh-codex-effort-slider',
      category: 'effort',
      active: true,
    })
  }
  if (s.dshPetActive) {
    add('dsh-pet', {
      name: 'dsh-pet',
      category: 'pet',
      active: true,
    })
  }
  if (s.betterSidebarActive) {
    add('dsh-better-sidebar', {
      name: 'dsh-better-sidebar',
      category: 'workbench',
      active: true,
    })
  }
  if (s.dshMotionActive) {
    add('dsh-motion', {
      name: 'dsh-motion',
      category: 'motion',
      active: true,
    })
  }
  if (s.dshUnlagActive) {
    add('dsh-unlag', {
      name: 'dsh-unlag',
      category: 'motion',
      active: true,
    })
  }
  if (s.dshContextActive) {
    add('dsh-context', {
      name: 'dsh-context',
      category: 'workbench',
      active: true,
    })
  }

  // 2. Generic stylesheet scan (catches arbitrary unknown third-party skins/plugins!)
  const styles = Array.isArray(s.styles) ? s.styles : []
  for (const st of styles) {
    if (!st || typeof st !== 'object') continue
    const id = String(st.id || '')
    const pluginCss = String(st.pluginCss || '')
    const text = String(st.text || '')
    if (id === 'dsh-obsidian-prism-styles' || id === 'dsh-prism-custom-css') continue
    if (/obsidian-prism/i.test(pluginCss)) continue
    if (OFFICIAL_CORE_STYLE_RE.test(pluginCss) || OFFICIAL_CORE_STYLE_RE.test(id)) continue

    let matchedKnown = false
    for (const spec of KNOWN_PLUGIN_CSS_PATTERNS) {
      if (spec.re.test(pluginCss) || spec.re.test(id)) {
        matchedKnown = true
        add(spec.id, {
          name: spec.name,
          category: spec.category,
          active: true,
          hasGlass: spec.hasGlass === true || spec.id === 'dsh-codex-ui',
        })
        break
      }
    }
    if (!matchedKnown && cgLooksLikeExternalThemeCss(text)) {
      const label = pluginCss || id || 'unknown-dsh-theme'
      add(`ext-theme:${label}`, {
        name: label,
        category: 'theme',
        active: true,
        generic: true,
        hasGlass: /backdrop-filter\s*:\s*blur/i.test(text),
      })
    }
  }

  const items = Array.from(detected.values())
  const hasExternalTheme = items.some((x) => x.category === 'theme')
  const hasExternalGlass = items.some((x) => x.hasGlass === true) || Boolean(s.extWallpaperGlassActive)
  const hasExternalWallpaper = items.some((x) => x.category === 'wallpaper')

  const conflictMode = cfg.conflictMode || 'smart'
  const shouldYieldTheme = Boolean(cfg.enabled) && hasExternalTheme && (conflictMode === 'host-first' || cfg.palette === 'host')
  const shouldYieldGlass = Boolean(cfg.enabled) && hasExternalGlass && conflictMode !== 'prism-first'

  // Build actionable per-plugin status & quick-fix suggestions
  const prismDisabled = cfg.enabled === false
  const entries = items.map((item) => {
    let severity = 'ok'
    let statusKey = 'cgStatusSynced'
    let fixAction = null

    if (prismDisabled) {
      severity = 'ok'
      statusKey = 'cgStatusSynced'
      fixAction = null
    } else if (item.category === 'theme') {
      if (shouldYieldTheme) {
        severity = 'ok'
        statusKey = 'cgStatusThemeYielded'
      } else if (item.id === 'dsh-theme-cyrene') {
        severity = 'ok'
        statusKey = 'cgStatusCyreneHybrid'
        fixAction = { id: 'yield-theme', patch: { palette: 'host' }, labelKey: 'cgFixUseExtTheme' }
      } else {
        severity = 'warn'
        statusKey = 'cgStatusThemeOverlap'
        fixAction = { id: 'yield-theme', patch: { palette: 'host' }, labelKey: 'cgFixUseExtTheme' }
      }
    } else if (item.category === 'wallpaper') {
      if (cfg.wallpaperEnabled) {
        severity = 'warn'
        statusKey = 'cgStatusWallpaperDup'
        fixAction = { id: 'disable-prism-wallpaper', patch: { wallpaperEnabled: false }, labelKey: 'cgFixDisablePrismWp' }
      } else {
        severity = 'ok'
        statusKey = 'cgStatusWallpaperYielded'
      }
    } else if (item.category === 'effort') {
      severity = 'ok'
      statusKey = 'cgStatusEffortYielded'
    } else if (item.category === 'pet') {
      if (cfg.mascot && cfg.mascot !== 'off') {
        severity = 'ok'
        statusKey = 'cgStatusPetYielded'
      } else {
        severity = 'ok'
        statusKey = 'cgStatusPetCoexist'
      }
    } else if (item.category === 'motion') {
      severity = 'ok'
      statusKey = 'cgStatusMotionCoexist'
    } else if (item.category === 'workbench') {
      severity = 'ok'
      statusKey = 'cgStatusWorkbenchCoexist'
    }

    return {
      ...item,
      severity,
      statusKey,
      fixAction,
    }
  })

  const warningCount = entries.filter((e) => e.severity === 'warn').length
  return {
    entries,
    count: entries.length,
    warningCount,
    hasExternalTheme,
    hasExternalGlass,
    hasExternalWallpaper,
    shouldYieldTheme,
    shouldYieldGlass,
  }
}

function cgCollectDomSignals(ctx) {
  const html = typeof document !== 'undefined' ? document.documentElement : null
  const body = typeof document !== 'undefined' ? document.body : null
  const win = typeof window !== 'undefined' ? window : null

  const hasSel = (sel) => {
    try {
      return Boolean(typeof document !== 'undefined' && document.querySelector(sel))
    } catch {
      return false
    }
  }

  const getSvc = (name) => {
    try {
      return ctx && typeof ctx.get === 'function' ? ctx.get(name) : ctx?.[name]
    } catch {
      return undefined
    }
  }

  const styles = []
  try {
    if (typeof document !== 'undefined' && document.querySelectorAll) {
      for (const el of document.querySelectorAll('style')) {
        const id = el.id || ''
        const pluginCss = el.getAttribute?.('data-plugin-css') || ''
        if (id === 'dsh-obsidian-prism-styles' || id === 'dsh-prism-custom-css') continue
        if (OFFICIAL_CORE_STYLE_RE.test(pluginCss) || OFFICIAL_CORE_STYLE_RE.test(id)) continue
        // Scan full stylesheet text so large themes placing tokens past 6KB are never missed
        const text = pluginCss || id ? String(el.textContent || '') : ''
        if (pluginCss || id) styles.push({ id, pluginCss, text })
      }
    }
  } catch { /* ignore */ }

  const cyreneActive = Boolean(
    html?.getAttribute?.('data-cyrene') === 'on'
    || win?.__cyrene
    || hasSel('#cy-theme-styles')
  )
  const codexUiActive = Boolean(
    html?.hasAttribute?.('data-dsh-glass')
    || body?.hasAttribute?.('data-dsh-glass')
    || hasSel('[data-dsh-glass-frame]')
  )
  const extWallpaperActive = Boolean(
    hasSel('[data-we-wallpaper], [data-cyrene-wallpaper]')
    || hasSel('#dsw-appearance-bg, [data-dsh-ui-appearance-wallpaper], [data-ui-appearance-wallpaper]')
    || hasSel('[id*="wallpaper-layer"]:not(#dsh-prism-wallpaper-layer), [id*="wallpaper-bg"]:not(#dsh-prism-wallpaper-layer), .dsh-wallpaper-layer:not(#dsh-prism-wallpaper-layer)')
  )
  const extWallpaperGlassActive = Boolean(
    hasSel('[data-we-glass-page], [data-we-glass-frame], [data-dsh-glass-frame]')
  )
  const uiAppearanceActive = Boolean(
    hasSel('[data-dsh-ui-appearance], [data-ui-appearance], style[data-plugin-css*="dsh-ui-appearance"], style[data-plugin-css*="ui-appearance"]')
  )
  const prettyExtensionActive = Boolean(
    hasSel('[data-dsh-pretty], [data-pretty-theme], style[data-plugin-css*="dsh-pretty-extension"], style[data-plugin-css*="pretty-theme"]')
  )
  const aquaThemeActive = Boolean(
    hasSel('[data-dsh-aqua], [data-dsh-transparent-ui], style[data-plugin-css*="dsh-client-ui-aqua"], style[data-plugin-css*="transparent-ui-plugin"]')
  )
  const effortSliderActive = Boolean(
    hasSel('[data-ces-key], style[data-plugin-css*="codex-effort-slider"]')
  )
  const dshPetActive = Boolean(
    win?.petApi7340
    || hasSel('[data-dsh-pet-alpha-fix], style[data-plugin-css*="dsh-pet"]')
  )
  const betterSidebarActive = Boolean(
    getSvc('betterSidebar')
    || hasSel('[data-dsh-better-sidebar], style[data-plugin-css*="better-sidebar"]')
  )
  const dshMotionActive = Boolean(
    hasSel('[data-dsh-motion], style[data-plugin-css*="dsh-motion"]')
  )
  const dshUnlagActive = Boolean(
    win?.__DSH_UNLAG_SLOW_POLL_MS__ !== undefined
    || hasSel('style[data-plugin-css*="dsh-unlag"]')
  )
  const dshContextActive = Boolean(
    hasSel('[data-lc-surface], style[data-plugin-css*="dsh-context"]')
  )

  return {
    cyreneActive,
    codexUiActive,
    extWallpaperActive,
    extWallpaperGlassActive,
    extWallpaperName: hasSel('[data-we-wallpaper]')
      ? 'dsh-plugin-wallpaper-engine'
      : hasSel('#dsw-appearance-bg, [data-dsh-ui-appearance-wallpaper], [data-ui-appearance-wallpaper]')
        ? 'dsh-ui-appearance'
        : '',
    uiAppearanceActive,
    prettyExtensionActive,
    aquaThemeActive,
    effortSliderActive,
    dshPetActive,
    betterSidebarActive,
    dshMotionActive,
    dshUnlagActive,
    dshContextActive,
    styles,
  }
}

export function createConflictGuardController(store, ctx, version = '1.0.0') {
  if (typeof document === 'undefined') {
    return {
      getReport: () => analyzePluginConflicts({}, store.get()),
      getDiagnosticsJson: () => '{}',
      scan: () => {},
      dispose() {},
    }
  }

  let disposed = false
  let debounceTimer = null
  let latestReport = analyzePluginConflicts({}, store.get())
  const listeners = new Set()

  const applyRootAttrs = (report, cfg) => {
    const html = document.documentElement
    if (!html) return
    if (cfg?.enabled === false) {
      for (const attr of CG_ATTRS) html.removeAttribute(attr)
      return
    }
    const setOrDel = (attr, on) => {
      if (on) html.setAttribute(attr, '1')
      else html.removeAttribute(attr)
    }
    setOrDel('data-dsh-prism-ext-theme', report.hasExternalTheme)
    setOrDel('data-dsh-prism-ext-theme-yield', report.shouldYieldTheme)
    setOrDel('data-dsh-prism-ext-glass', report.shouldYieldGlass)
    setOrDel('data-dsh-prism-ext-wallpaper', report.hasExternalWallpaper)
  }

  const scan = () => {
    if (disposed) return latestReport
    const cfg = store.get()
    const next = analyzePluginConflicts(cgCollectDomSignals(ctx), cfg)
    const prevSig = JSON.stringify(latestReport.entries.map((e) => `${e.id}:${e.severity}:${e.statusKey}`))
      + `|${latestReport.shouldYieldTheme}|${latestReport.shouldYieldGlass}`
    const nextSig = JSON.stringify(next.entries.map((e) => `${e.id}:${e.severity}:${e.statusKey}`))
      + `|${next.shouldYieldTheme}|${next.shouldYieldGlass}`
    latestReport = next
    applyRootAttrs(next, cfg)
    if (prevSig !== nextSig) {
      for (const fn of listeners) {
        try { fn(latestReport) } catch { /* ignore */ }
      }
    }
    return latestReport
  }

  const scheduleScan = () => {
    if (disposed) return
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      debounceTimer = null
      scan()
    }, 280)
  }

  let headObs = null
  let htmlObs = null
  if (typeof MutationObserver === 'function') {
    if (document.head) {
      headObs = new MutationObserver(scheduleScan)
      headObs.observe(document.head, { childList: true })
    }
    if (document.documentElement) {
      htmlObs = new MutationObserver(scheduleScan)
      htmlObs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: [
          'data-cyrene',
          'data-dsh-glass',
          'data-we-wallpaper',
          'data-we-glass-page',
          'data-we-surface-preserve',
          'data-dsh-skin',
        ],
      })
    }
  }

  const unsubStore = store.subscribe(() => scan())

  // Initial scan + 1 delayed scan after sibling plugins finish hydrating
  scan()
  const lateTimer = setTimeout(() => {
    if (!disposed) scan()
  }, 1800)

  return {
    getReport: () => latestReport,
    scan,
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    getDiagnosticsJson() {
      const cfg = store.get()
      return JSON.stringify({
        plugin: 'dsh-obsidian-prism',
        version,
        conflictMode: cfg.conflictMode || 'smart',
        palette: cfg.palette,
        enabled: cfg.enabled,
        darkTheme: Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme')),
        detectedCount: latestReport.count,
        warningCount: latestReport.warningCount,
        shouldYieldTheme: latestReport.shouldYieldTheme,
        shouldYieldGlass: latestReport.shouldYieldGlass,
        detectedPlugins: latestReport.entries.map((e) => ({
          id: e.id,
          name: e.name,
          category: e.category,
          severity: e.severity,
          status: e.statusKey,
          generic: Boolean(e.generic),
        })),
      }, null, 2)
    },
    dispose() {
      disposed = true
      if (debounceTimer) clearTimeout(debounceTimer)
      clearTimeout(lateTimer)
      listeners.clear()
      try { if (headObs) headObs.disconnect() } catch { /* ignore */ }
      try { if (htmlObs) htmlObs.disconnect() } catch { /* ignore */ }
      try { if (typeof unsubStore === 'function') unsubStore() } catch { /* ignore */ }
      try {
        const html = document.documentElement
        if (html) {
          for (const attr of CG_ATTRS) html.removeAttribute(attr)
        }
      } catch { /* ignore */ }
    },
  }
}
