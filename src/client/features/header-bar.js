/**
 * Antigravity-style Top-Right Header Bar (`[DSH/Plugins...]  [≡]  ☾  △  [◨]`) for DSH.
 *
 * Shows EVERY native DSH & third-party top-right utility button directly (no
 * overflow hiding), unifies their compact rounded-square visual rhythm, and
 * appends Antigravity + Obsidian Prism's quick icons at the right end:
 *   - `[≡]` Overview Card toggle (registered by `overview-card.js` at order 12)
 *   - `☾/☀` Native DSH Light/Dark quick toggle (`theme.setTheme`)
 *   - `△`  Prism Dock Control Center (`Ctrl+Alt+O`)
 *   - `[◨]` DSH native Right Sidebar toggle (`headerCorner`)
 *
 * Pure React/DOM creation, zero `:has()`, on-demand MutationObserver, lossless dispose.
 */
import { createTranslator } from '../../shared/i18n.js'

const AG_HEADER_SLOT = 'conversation.session.header.utilities'
const AG_SLOT_THEME = 'dsh-obsidian-prism:ag-theme'
const AG_SLOT_PRISM = 'dsh-obsidian-prism:ag-prism'
const AG_HDR_EXT_ATTR = 'data-op-hdr-ext'
const AG_BLEND_HTML_ATTR = 'data-dsh-prism-titlebar-blend'

const AG_NATIVE_SLOT_ITEM_RE = /^(?:@?deepseek-ai\/|dsh-(?:core(?:[:/-]|$)|client-|builtin(?:[:/-]|$)|native(?:[:/-]|$)|header-|session-|conversation-|copy(?:[:/-]|$)|share(?:[:/-]|$)|more(?:[:/-]|$)|export(?:[:/-]|$)|sidebar)|(?:session-(?:panel|info|more|share|copy)|copy|share|more|export|context-?menu(?:\.button)?|header-?corner|right-sidebar|sidebar-right|pin|search|settings)$)/i
const AG_SVG_NEUTRAL_PAINT_RE = /^(?:none|currentcolor|transparent|inherit|initial|unset|revert|revert-layer|context-fill|context-stroke)$/i
const AG_SVG_EXPLICIT_COLOR_RE = /^(?:#[0-9a-f]{3,8}|(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix)\s*\(|url\s*\(\s*['"]?#)/i
const AG_SVG_NAMED_COLOR_RE = /^[a-z]{3,20}$/i
const AG_SVG_INLINE_PAINT_RE = /(?:^|[;{\s])(?:fill|stroke|stop-color)\s*:\s*([^;}\n]+)/gi

const AG_ICONS = Object.freeze({
  moon: 'M20.2 12A6.2 6.2 0 0 1 12.4 4.2a7.8 7.8 0 1 0 7.8 7.8z',
  sunCore: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  sunRays: 'M12 4v1.8m0 12.4V20M4 12h1.8m12.4 0H20M6.3 6.3l1.3 1.3m8.8 8.8 1.3 1.3m0-11.4-1.3 1.3M7.6 16.4l-1.3 1.3',
  prism: [
    'M8 2.6L13.4 12.4H2.6L8 2.6z',
    'M8 2.6v9.8',
  ],
})

const AG_THEME_SW_CLASS = 'op-th-sw'

/**
 * Pure upstream ViewTransition circular ripple geometry from `src/runtime/theme-toggle.js`.
 */
export function computeThemeRippleClip(x, y, vw = 1280, vh = 800) {
  const iw = Math.max(1, Number(vw) || 1280)
  const ih = Math.max(1, Number(vh) || 800)
  const cx = Number.isFinite(x) ? Math.max(0, Math.min(iw, x)) : iw - 110
  const cy = Number.isFinite(y) ? Math.max(0, Math.min(ih, y)) : 48
  const xp = ((cx / iw) * 100).toFixed(2)
  const yp = ((cy / ih) * 100).toFixed(2)
  const maxDist = Math.hypot(Math.max(cx, iw - cx), Math.max(cy, ih - cy))
  const diagRef = Math.hypot(iw, ih) / Math.SQRT2
  const rp = ((maxDist / Math.max(1, diagRef)) * 100).toFixed(2)
  return {
    xp,
    yp,
    rp,
    from: `circle(0% at ${xp}% ${yp}%)`,
    to: `circle(${rp}% at ${xp}% ${yp}%)`,
  }
}

function agHeaderPrismRole(node) {
  if (!node || typeof node.getAttribute !== 'function') return null
  const slotItem = node.getAttribute('data-slot-item') || ''
  if (slotItem.endsWith(':overview-toggle') || node.getAttribute('data-op-ov-header-toggle') === '1' || node.querySelector?.('[data-op-ov-header-toggle="1"]')) return 'overview'
  if (slotItem.endsWith(':ag-theme') || node.getAttribute('data-op-ag-theme') === '1' || node.querySelector?.('[data-op-ag-theme="1"]')) return 'theme'
  if (slotItem.endsWith(':ag-prism') || node.getAttribute('data-op-ag-prism') === '1' || node.querySelector?.('[data-op-ag-prism="1"]')) return 'prism'
  if (slotItem.startsWith('dsh-obsidian-prism:') || node.getAttribute('data-op-ag-btn') === '1' || node.querySelector?.('[data-op-ag-btn="1"]')) return 'prism'
  return null
}

export function tagAntigravityHeaderUtilities(doc, enabled) {
  if (!doc || typeof doc.querySelectorAll !== 'function') return 0
  let hostCount = 0
  const corners = doc.querySelectorAll('[data-conversation-header-corner]')
  for (const corner of corners) {
    const parent = corner?.parentElement
    if (!parent) continue
    let utilities = corner.previousElementSibling
    if (!utilities || utilities === corner) {
      utilities = parent.querySelector?.('[class*="headerUtilities"]') || null
    }
    if (!utilities) continue
    const hasAttr = (node, name) => (typeof node.hasAttribute === 'function' ? node.hasAttribute(name) : node.getAttribute?.(name) != null)
    if (!enabled) {
      if (hasAttr(utilities, 'data-op-ag-utilities')) utilities.removeAttribute('data-op-ag-utilities')
      const tagged = utilities.querySelectorAll?.('[data-op-ag-extra],[data-op-ag-role]') || []
      for (const el of tagged) {
        if (hasAttr(el, 'data-op-ag-extra')) el.removeAttribute('data-op-ag-extra')
        if (hasAttr(el, 'data-op-ag-role')) el.removeAttribute('data-op-ag-role')
      }
      continue
    }
    if (utilities.getAttribute?.('data-op-ag-utilities') !== '1') utilities.setAttribute('data-op-ag-utilities', '1')
    const slotWrap = utilities.querySelector?.('[data-slot="conversation.session.header.utilities"]')
    const tagItem = (el) => {
      const role = agHeaderPrismRole(el)
      if (role) {
        if (hasAttr(el, 'data-op-ag-extra')) el.removeAttribute('data-op-ag-extra')
        if (el.getAttribute?.('data-op-ag-role') !== role) el.setAttribute('data-op-ag-role', role)
      } else {
        if (hasAttr(el, 'data-op-ag-role')) el.removeAttribute('data-op-ag-role')
        if (el.getAttribute?.('data-op-ag-extra') !== '1') el.setAttribute('data-op-ag-extra', '1')
        hostCount += 1
      }
    }
    for (const child of Array.from(utilities.children || [])) {
      if (child === slotWrap) {
        for (const item of Array.from(slotWrap.children || [])) tagItem(item)
      } else {
        tagItem(child)
      }
    }
  }
  return hostCount
}

function agHasAttr(node, name) {
  if (!node) return false
  return typeof node.hasAttribute === 'function' ? node.hasAttribute(name) : node.getAttribute?.(name) != null
}

function agIsExplicitSvgPaint(raw) {
  if (typeof raw !== 'string') return false
  const val = raw.trim().replace(/\s*!important\s*$/i, '')
  if (!val || AG_SVG_NEUTRAL_PAINT_RE.test(val)) return false
  if (AG_SVG_EXPLICIT_COLOR_RE.test(val)) return true
  if (AG_SVG_NAMED_COLOR_RE.test(val)) return true
  return false
}

function agElementHasExplicitSvgPaint(el) {
  if (!el || typeof el.getAttribute !== 'function') return false
  if (agIsExplicitSvgPaint(el.getAttribute('fill'))) return true
  if (agIsExplicitSvgPaint(el.getAttribute('stroke'))) return true
  if (agIsExplicitSvgPaint(el.getAttribute('stop-color'))) return true
  const inlineStyle = el.getAttribute('style')
  if (typeof inlineStyle === 'string' && inlineStyle) {
    AG_SVG_INLINE_PAINT_RE.lastIndex = 0
    let match
    while ((match = AG_SVG_INLINE_PAINT_RE.exec(inlineStyle)) !== null) {
      if (agIsExplicitSvgPaint(match[1])) return true
    }
  }
  if (el.style && typeof el.style === 'object') {
    if (agIsExplicitSvgPaint(el.style.fill)) return true
    if (agIsExplicitSvgPaint(el.style.stroke)) return true
    if (agIsExplicitSvgPaint(el.style.stopColor)) return true
  }
  return false
}

function agIsInsideSvgMaskOrClip(el, svgRoot) {
  let cur = el
  while (cur && cur !== svgRoot) {
    const tag = String(cur.localName || cur.tagName || '').toLowerCase()
    if (tag === 'mask' || tag === 'clippath') return true
    cur = cur.parentElement || cur.parentNode || null
  }
  return false
}

function agHasImgIcon(node) {
  if (!node) return false
  const tag = String(node.localName || node.tagName || '').toLowerCase()
  if (tag === 'img') return true
  if (typeof node.querySelector === 'function' && node.querySelector('img')) return true
  return false
}

function agHasColoredSvg(node) {
  if (!node) return false
  const svgs = []
  const nodeTag = String(node.localName || node.tagName || '').toLowerCase()
  if (nodeTag === 'svg') svgs.push(node)
  if (typeof node.querySelectorAll === 'function') {
    for (const s of node.querySelectorAll('svg')) svgs.push(s)
  }
  for (const svg of svgs) {
    if (agElementHasExplicitSvgPaint(svg)) return true
    if (typeof svg.querySelectorAll === 'function') {
      const styleTags = svg.querySelectorAll('style')
      for (const st of styleTags) {
        const css = String(st.textContent || '')
        if (!css) continue
        AG_SVG_INLINE_PAINT_RE.lastIndex = 0
        let match
        while ((match = AG_SVG_INLINE_PAINT_RE.exec(css)) !== null) {
          if (agIsExplicitSvgPaint(match[1])) return true
        }
      }
      const shapes = svg.querySelectorAll('path, circle, ellipse, rect, polygon, polyline, line, g, use, text, stop')
      for (const shape of shapes) {
        if (agIsInsideSvgMaskOrClip(shape, svg)) continue
        if (agElementHasExplicitSvgPaint(shape)) return true
      }
    }
  }
  return false
}

/**
 * Pure classifier for top-right header utility items (Upstream #552).
 * Returns `true` for third-party plugin utility buttons/wrappers and `false`
 * for Prism's own buttons and DSH built-in monochrome controls.
 */
export function agIsThirdPartyHeaderUtility(node) {
  if (!node || typeof node.getAttribute !== 'function') return false
  if (node.getAttribute('data-slot') === AG_HEADER_SLOT) return false

  // 1. Never tag Prism's own controls (`[≡]` overview, `☾/☀` theme, `△` prism dock)
  if (agHeaderPrismRole(node) !== null) return false
  if (typeof node.closest === 'function' && node.closest('[data-op-ag-role], [data-op-ag-btn="1"], [data-op-ov-header-toggle="1"], [data-slot-item^="dsh-obsidian-prism:"]')) {
    return false
  }

  // 2. Never tag DSH built-in right-sidebar toggle (`headerCorner`)
  if (agHasAttr(node, 'data-conversation-header-corner') || Boolean(node.closest?.('[data-conversation-header-corner]'))) {
    return false
  }

  // 3. Explicit extension shortcut testid
  if (
    node.getAttribute('data-testid') === 'titlebar-extension-shortcut'
    || Boolean(node.querySelector?.('[data-testid="titlebar-extension-shortcut"]'))
    || Boolean(node.closest?.('[data-testid="titlebar-extension-shortcut"]'))
  ) {
    return true
  }

  // 4. Non-Prism utility rendering an `<img>` raster/data-URI icon
  if (agHasImgIcon(node)) return true

  // 5. Slot item identity (third-party vs DSH built-in/core `@deepseek-ai/` / `dsh-` core)
  const ownSlotItem = String(node.getAttribute('data-slot-item') || '').trim()
  const slotItem = ownSlotItem || String(node.closest?.('[data-slot-item]')?.getAttribute?.('data-slot-item') || '').trim()
  if (slotItem) {
    if (slotItem.startsWith('dsh-obsidian-prism:')) return false
    if (AG_NATIVE_SLOT_ITEM_RE.test(slotItem)) return false
    return true
  }

  // 6. Multi-color / explicitly colored `<svg>` icon
  return agHasColoredSvg(node)
}

export function agClearThirdPartyHeaderTags(doc) {
  if (!doc || typeof doc.querySelectorAll !== 'function') return
  for (const el of doc.querySelectorAll(`[${AG_HDR_EXT_ATTR}]`)) {
    el.removeAttribute(AG_HDR_EXT_ATTR)
  }
}

function agHasMatchedAncestor(node, matched) {
  let cur = node?.parentElement || null
  while (cur) {
    if (matched.has(cur)) return true
    cur = cur.parentElement || null
  }
  return false
}

function agCollectHeaderUtilityCandidates(doc) {
  const candidates = new Set()
  const addCandidate = (el) => {
    if (!el || typeof el.getAttribute !== 'function') return
    const tag = String(el.localName || el.tagName || '').toLowerCase()
    const isInteractive = tag === 'button' || tag === 'a' || el.getAttribute('role') === 'button'
    const hasSlotItem = Boolean(String(el.getAttribute('data-slot-item') || '').trim())
    if (!isInteractive && !hasSlotItem && typeof el.querySelectorAll === 'function') {
      const innerControls = el.querySelectorAll('button, a, [role="button"]')
      if (innerControls.length > 1) {
        for (const ctrl of innerControls) candidates.add(ctrl)
        return
      }
    }
    candidates.add(el)
  }
  const addContainerChildren = (container) => {
    if (!container) return
    const slotWrap = container.querySelector?.(`[data-slot="${AG_HEADER_SLOT}"]`) || null
    for (const child of Array.from(container.children || [])) {
      if (child === slotWrap) {
        for (const item of Array.from(slotWrap.children || [])) addCandidate(item)
      } else {
        addCandidate(child)
      }
    }
  }

  for (const corner of doc.querySelectorAll('[data-conversation-header-corner]')) {
    const parent = corner?.parentElement
    if (!parent) continue
    let utilities = corner.previousElementSibling
    if (!utilities || utilities === corner) {
      utilities = parent.querySelector?.('[class*="headerUtilities"]') || null
    }
    if (utilities) addContainerChildren(utilities)
  }

  for (const utilities of doc.querySelectorAll('[class*="headerUtilities"]')) {
    addContainerChildren(utilities)
  }

  for (const slotWrap of doc.querySelectorAll(`[data-slot="${AG_HEADER_SLOT}"]`)) {
    for (const item of Array.from(slotWrap.children || [])) addCandidate(item)
  }

  return candidates
}

export function agSyncThirdPartyHeaderUtilities(doc, enabled) {
  if (!doc || typeof doc.querySelectorAll !== 'function') return 0
  if (!enabled) {
    agClearThirdPartyHeaderTags(doc)
    return 0
  }

  const matched = new Set()
  const candidates = agCollectHeaderUtilityCandidates(doc)
  for (const el of candidates) {
    if (agIsThirdPartyHeaderUtility(el)) matched.add(el)
  }
  for (const shortcut of doc.querySelectorAll('[data-testid="titlebar-extension-shortcut"]')) {
    if (!agHasMatchedAncestor(shortcut, matched) && agIsThirdPartyHeaderUtility(shortcut)) {
      matched.add(shortcut)
    }
  }

  for (const existing of doc.querySelectorAll(`[${AG_HDR_EXT_ATTR}]`)) {
    if (!matched.has(existing)) existing.removeAttribute(AG_HDR_EXT_ATTR)
  }
  for (const el of matched) {
    if (el.getAttribute?.(AG_HDR_EXT_ATTR) !== '1') el.setAttribute(AG_HDR_EXT_ATTR, '1')
  }
  return matched.size
}

function agClearAntigravityOrderTags(doc) {
  if (!doc || typeof doc.querySelectorAll !== 'function') return
  for (const el of doc.querySelectorAll('[data-op-ag-utilities]')) {
    el.removeAttribute('data-op-ag-utilities')
  }
  for (const el of doc.querySelectorAll('[data-op-ag-extra]')) {
    el.removeAttribute('data-op-ag-extra')
  }
  for (const el of doc.querySelectorAll('[data-op-ag-role]')) {
    el.removeAttribute('data-op-ag-role')
  }
}

export function clearAntigravityHeaderTags(doc) {
  agClearAntigravityOrderTags(doc)
  agClearThirdPartyHeaderTags(doc)
}

export function createHeaderBarController(store, ctx, deps = {}) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {}, refresh() {} }
  }

  let disposed = false
  let observer = null
  let themeObserver = null
  let syncRaf = 0
  let vtGen = 0
  let vtGuardTimer = 0
  const listeners = new Set()

  const readIsDark = () => {
    try { return Boolean(document.body?.hasAttribute?.('data-ds-dark-theme')) } catch { return true }
  }

  const prefersReducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
    } catch {
      return false
    }
  }

  const clearThemeTransition = () => {
    if (vtGuardTimer) { clearTimeout(vtGuardTimer); vtGuardTimer = 0 }
    try { document.documentElement?.classList?.remove?.(AG_THEME_SW_CLASS) } catch { /* ignore */ }
  }

  const readStudioOpen = () => {
    try {
      if (typeof deps.studio?.isOpen === 'function') return Boolean(deps.studio.isOpen())
      return document.documentElement?.getAttribute?.('data-dsh-prism-dock-open') === '1'
    } catch {
      return false
    }
  }

  const readSnap = () => {
    const cfg = store.get()
    const { t } = createTranslator(cfg.language)
    return {
      active: Boolean(cfg.enabled) && cfg.antigravityHeader !== false,
      dark: readIsDark(),
      studioOpen: readStudioOpen(),
      themeLabel: readIsDark() ? t('agHeaderSwitchLight') : t('agHeaderSwitchDark'),
      prismLabel: t('agHeaderPrismStudio'),
    }
  }

  let snap = readSnap()
  const publish = () => {
    const next = readSnap()
    if (
      next.active === snap.active
      && next.dark === snap.dark
      && next.studioOpen === snap.studioOpen
      && next.themeLabel === snap.themeLabel
      && next.prismLabel === snap.prismLabel
    ) return
    snap = next
    for (const fn of listeners) {
      try { fn(snap) } catch { /* ignore */ }
    }
  }

  const getService = (name) => {
    try {
      if (ctx && typeof ctx.get === 'function') return ctx.get(name)
      return ctx?.[name]
    } catch {
      return undefined
    }
  }

  const applyThemeInsideVt = (themeSvc, nextTheme, expectDark, btnEl) => {
    try {
      themeSvc.setTheme(nextTheme)
    } catch {
      return
    }
    const syncNow = () => {
      const darkNow = readIsDark()
      if (btnEl && typeof btnEl.setAttribute === 'function') {
        try { btnEl.setAttribute('data-dark', darkNow ? '1' : '0') } catch { /* ignore */ }
      }
      publish()
    }
    // DSH ThemeRuntime.setTheme() -> ThemePresenter.apply() flips body[data-ds-dark-theme]
    // synchronously. Returning synchronously avoids Chromium's startViewTransition rAF deadlock
    // (Chromium pauses requestAnimationFrame until the update callback resolves).
    if (expectDark === null || readIsDark() === expectDark) {
      syncNow()
      return
    }
    return new Promise((resolve) => {
      let settled = false
      let waitObs = null
      let waitTimer = 0
      const finish = () => {
        if (settled) return
        settled = true
        if (waitTimer) { clearTimeout(waitTimer); waitTimer = 0 }
        if (waitObs) { try { waitObs.disconnect() } catch { /* ignore */ } waitObs = null }
        syncNow()
        resolve()
      }
      if (typeof MutationObserver === 'function' && document.body) {
        waitObs = new MutationObserver(() => {
          if (readIsDark() === expectDark) finish()
        })
        try { waitObs.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] }) } catch { /* ignore */ }
      }
      waitTimer = setTimeout(finish, 120)
    })
  }

  const toggleHostTheme = (ev, explicitMode = 'toggle') => {
    const curDark = readIsDark()
    const nextTheme = explicitMode === 'system' ? 'system' : (curDark ? 'light' : 'dark')
    const expectDark = nextTheme === 'system'
      ? (typeof window !== 'undefined' && window.matchMedia ? Boolean(window.matchMedia('(prefers-color-scheme: dark)').matches) : null)
      : nextTheme === 'dark'

    const themeSvc = getService('theme')
    if (!themeSvc || typeof themeSvc.setTheme !== 'function') {
      try { deps.studio?.open?.() } catch { /* ignore */ }
      return
    }

    const cfg = store.get()
    const useVt = typeof document.startViewTransition === 'function'
      && cfg.motionLevel !== 'off'
      && !prefersReducedMotion()
      && typeof document.documentElement?.animate === 'function'

    if (!useVt) {
      try { themeSvc.setTheme(nextTheme) } catch { /* ignore */ }
      return
    }

    const gen = ++vtGen
    const btnEl = ev?.currentTarget
    const rect = btnEl && typeof btnEl.getBoundingClientRect === 'function' ? btnEl.getBoundingClientRect() : null
    const iw = (typeof window !== 'undefined' && window.innerWidth) || 1280
    const ih = (typeof window !== 'undefined' && window.innerHeight) || 800
    const ox = rect && rect.width > 0 ? rect.left + rect.width / 2 : (Number.isFinite(ev?.clientX) ? ev.clientX : iw - 110)
    const oy = rect && rect.height > 0 ? rect.top + rect.height / 2 : (Number.isFinite(ev?.clientY) ? ev.clientY : 48)
    const clip = computeThemeRippleClip(ox, oy, iw, ih)

    clearThemeTransition()
    const root = document.documentElement
    root?.classList?.add?.(AG_THEME_SW_CLASS)

    const done = () => {
      if (gen !== vtGen) return
      clearThemeTransition()
    }

    let vt = null
    try {
      vt = document.startViewTransition(() => applyThemeInsideVt(themeSvc, nextTheme, expectDark, btnEl))
    } catch {
      try { themeSvc.setTheme(nextTheme) } catch { /* ignore */ }
      done()
      return
    }

    if (vt?.ready && typeof vt.ready.then === 'function') {
      vt.ready.then(() => {
        if (disposed || gen !== vtGen) return
        try {
          root.animate(
            { clipPath: [clip.from, clip.to] },
            {
              duration: 360,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          )
        } catch { /* ignore */ }
      }).catch(() => {})
      if (vt.finished && typeof vt.finished.then === 'function') {
        vt.finished.then(done, done)
        vtGuardTimer = setTimeout(done, 900)
      } else {
        vtGuardTimer = setTimeout(done, 420)
      }
    } else {
      done()
    }
  }

  const isTitlebarBlendActive = (cfg) => {
    if (!cfg?.enabled) return false
    const mode = cfg.titlebarIconBlend
    if (mode === 'subtle' || mode === 'mono') return true
    const htmlAttr = document.documentElement?.getAttribute?.(AG_BLEND_HTML_ATTR)
    return htmlAttr === 'subtle' || htmlAttr === 'mono'
  }

  const syncDom = () => {
    if (disposed) return
    const cfg = store.get()
    const agActive = Boolean(cfg?.enabled) && cfg?.antigravityHeader !== false
    const blendActive = isTitlebarBlendActive(cfg)
    if (agActive) {
      tagAntigravityHeaderUtilities(document, true)
    } else {
      agClearAntigravityOrderTags(document)
    }
    agSyncThirdPartyHeaderUtilities(document, blendActive)
    publish()
  }

  const scheduleSync = () => {
    if (disposed || syncRaf) return
    if (typeof requestAnimationFrame === 'function') {
      syncRaf = requestAnimationFrame(() => {
        syncRaf = 0
        syncDom()
      })
    } else {
      syncDom()
    }
  }

  const syncObservers = () => {
    const cfg = store.get()
    const agActive = Boolean(cfg?.enabled) && cfg?.antigravityHeader !== false
    const blendActive = isTitlebarBlendActive(cfg)
    if (!agActive && !blendActive) {
      if (observer) { try { observer.disconnect() } catch { /* ignore */ } observer = null }
    } else if (!observer && typeof MutationObserver === 'function') {
      observer = new MutationObserver((records) => {
        if (disposed || syncRaf) return
        for (let i = 0; i < records.length; i += 1) {
          const r = records[i]
          if (r.type !== 'childList' || (!r.addedNodes.length && !r.removedNodes.length)) continue
          const tgt = r.target
          if (tgt && tgt.nodeType === 1 && tgt.closest?.('[data-conversation-scroll], [data-sidebar-list-area]')) continue
          scheduleSync()
          return
        }
      })
      try { observer.observe(document.body, { childList: true, subtree: true }) } catch { /* ignore */ }
    }
    if (!agActive) {
      if (themeObserver) { try { themeObserver.disconnect() } catch { /* ignore */ } themeObserver = null }
    } else if (!themeObserver && typeof MutationObserver === 'function' && document.body) {
      themeObserver = new MutationObserver(() => publish())
      try { themeObserver.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] }) } catch { /* ignore */ }
    }
  }

  const React = deps.React || null
  const slotDisposers = []
  let disposeInject = null

  const renderSvg = (h, paths) => h(
    'svg',
    {
      viewBox: '0 0 16 16',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '1.3',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': 'true',
    },
    paths.map((d, idx) => h('path', { key: idx, d })),
  )

  const useHeaderSnap = () => {
    const [cur, setCur] = React.useState(() => snap)
    React.useEffect(() => {
      setCur(snap)
      listeners.add(setCur)
      return () => { listeners.delete(setCur) }
    }, [])
    return cur
  }

  const registerSlots = (scope) => {
    if (disposed || slotDisposers.length > 0 || !React || !scope) return false
    let slots = null
    try {
      slots = typeof scope.get === 'function' ? scope.get('slots') : scope.slots
    } catch {
      return false
    }
    if (!slots || typeof slots.register !== 'function' || typeof slots.inject !== 'function') return false
    const h = React.createElement

    const ThemeBtn = () => {
      const s = useHeaderSnap()
      if (!s.active) return null
      return h(
        'button',
        {
          type: 'button',
          className: 'op-ag-header-btn op-ag-theme-toggle',
          'data-op-ag-btn': '1',
          'data-op-ag-theme': '1',
          'data-dark': s.dark ? '1' : '0',
          'aria-label': s.themeLabel,
          title: s.themeLabel,
          onClick: (ev) => {
            if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation()
            toggleHostTheme(ev, 'toggle')
          },
          onContextMenu: (ev) => {
            if (ev && typeof ev.preventDefault === 'function') ev.preventDefault()
            if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation()
            toggleHostTheme(ev, 'system')
          },
        },
        h(
          'svg',
          {
            className: 'op-ag-theme-svg',
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: '1.8',
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
            'aria-hidden': 'true',
          },
          h('path', { className: 'op-th-moon', d: AG_ICONS.moon }),
          h(
            'g',
            { className: 'op-th-sun' },
            h('path', { className: 'op-th-sun-core', d: AG_ICONS.sunCore }),
            h('path', { className: 'op-th-sun-rays', d: AG_ICONS.sunRays }),
          ),
        ),
      )
    }

    const PrismBtn = () => {
      const s = useHeaderSnap()
      if (!s.active) return null
      return h(
        'button',
        {
          type: 'button',
          className: 'op-ag-header-btn',
          'data-op-ag-btn': '1',
          'data-op-ag-prism': '1',
          'data-active': s.studioOpen ? '1' : '0',
          'aria-expanded': s.studioOpen ? 'true' : 'false',
          'aria-label': s.prismLabel,
          title: s.prismLabel,
          onClick: (ev) => {
            if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation()
            try { deps.studio?.toggle?.() } catch { /* ignore */ }
          },
        },
        renderSvg(h, AG_ICONS.prism),
      )
    }

    const pushDisposer = (d) => {
      if (typeof d === 'function') slotDisposers.push(d)
      else if (d && typeof d.dispose === 'function') slotDisposers.push(() => d.dispose())
    }
    const specs = [
      { id: AG_SLOT_THEME, order: 14, Comp: ThemeBtn, labelKey: 'agHeaderSwitchLight' },
      { id: AG_SLOT_PRISM, order: 16, Comp: PrismBtn, labelKey: 'agHeaderPrismStudio' },
    ]
    let slotsRegistered = false
    for (const item of specs) {
      try {
        const d = slots.inject(AG_HEADER_SLOT, () => slots.register({
          name: AG_HEADER_SLOT,
          id: item.id,
          order: item.order,
          label: () => createTranslator(store.get().language).t(item.labelKey),
          registrant: 'dsh-obsidian-prism',
        }, item.Comp))
        slotsRegistered = true
        pushDisposer(d)
      } catch { /* fail-open */ }
    }
    return slotsRegistered
  }

  try {
    if (!registerSlots(ctx) && ctx && typeof ctx.inject === 'function') {
      disposeInject = ctx.inject(['slots'], (child) => {
        if (disposed) return
        try { registerSlots(child) } catch { /* fail-open */ }
      })
    }
  } catch { /* fail-open */ }

  const onStudioState = () => publish()
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('dsh-prism-studio-state', onStudioState)
  }

  const unsubStore = store.subscribe(() => {
    syncObservers()
    syncDom()
  })

  syncObservers()
  syncDom()

  return {
    refresh: () => {
      syncObservers()
      syncDom()
    },
    dispose() {
      disposed = true
      ++vtGen
      clearThemeTransition()
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('dsh-prism-studio-state', onStudioState)
      }
      if (syncRaf && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(syncRaf)
        syncRaf = 0
      }
      try { unsubStore() } catch { /* ignore */ }
      if (observer) { try { observer.disconnect() } catch { /* ignore */ } observer = null }
      if (themeObserver) { try { themeObserver.disconnect() } catch { /* ignore */ } themeObserver = null }
      if (disposeInject) {
        try {
          if (typeof disposeInject === 'function') disposeInject()
          else if (typeof disposeInject.dispose === 'function') disposeInject.dispose()
        } catch { /* ignore */ }
        disposeInject = null
      }
      for (const d of slotDisposers.splice(0)) {
        try { d() } catch { /* ignore */ }
      }
      listeners.clear()
      clearAntigravityHeaderTags(document)
    },
  }
}
