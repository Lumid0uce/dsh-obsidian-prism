/**
 * Interactive UX & Power Enhancements for DSH (`dsh-obsidian-prism`):
 *   1. Custom `custom.css` Live Hot-Editor & Persistence (inspired by v1.0.9 Ch19)
 *   2. Windows Middle-Click Hold/Cruise Autoscroll (GPL-3.0 port of v1.0.9 `middle-autoscroll.js`)
 *   3. Strict Input Focus Anti-Steal Guard (inspired by v1.0.9 `strict-input-focus.js`)
 *   4. Low-Battery Transient Power Saver (inspired by v1.0.9 `battery-power-guard.js`)
 *
 * Pure DOM creation (zero raw HTML injection), zero `:has()`, lossless teardown.
 */

const UX_CUSTOM_CSS_KEY = 'dsh.obsidianPrism.customCss.v1'
const UX_CUSTOM_STYLE_ID = 'dsh-prism-custom-css'
const UX_RETICLE_ID = 'dsh-prism-mid-scroll-reticle'
const UX_BATTERY_ATTR = 'data-dsh-prism-battery-saver'
const UX_MAX_CUSTOM_CSS = 65536
const UX_DEADZONE_PX = 8
const UX_HOLD_DRAG_PX = 10
const UX_HOLD_MAX_CLICK_MS = 260
const UX_INTERACTIVE_SEL =
  'a[href],area[href],button,input,textarea,select,option,[contenteditable=""],[contenteditable="true"],[role="button"],[role="tab"],[role="link"],[role="menuitem"],[role="option"],[role="switch"],[role="slider"],summary'

export function computeAutoscrollVelocity(dy) {
  const abs = Math.abs(Number(dy) || 0) - UX_DEADZONE_PX
  if (abs <= 0) return 0
  const sign = dy > 0 ? 1 : -1
  const speed = Math.min(3200, abs * 4.2 + Math.pow(abs, 1.55) * 0.42)
  return sign * speed
}

export function evaluateBatterySaving({ enabled, batterySaver, charging, level }) {
  if (!enabled || !batterySaver) return false
  if (charging !== false) return false
  const lvl = Number(level)
  if (!Number.isFinite(lvl)) return true
  return lvl <= 0.35
}

export function loadCustomCssText(storage) {
  try {
    const raw = storage?.getItem?.(UX_CUSTOM_CSS_KEY)
    return typeof raw === 'string' ? raw.slice(0, UX_MAX_CUSTOM_CSS) : ''
  } catch {
    return ''
  }
}

export function saveCustomCssText(storage, text) {
  try {
    if (!storage || typeof storage.setItem !== 'function') return ''
    const clean = typeof text === 'string' ? text.slice(0, UX_MAX_CUSTOM_CSS) : ''
    if (!clean.trim()) {
      if (typeof storage.removeItem === 'function') storage.removeItem(UX_CUSTOM_CSS_KEY)
      else storage.setItem(UX_CUSTOM_CSS_KEY, '')
      return ''
    }
    storage.setItem(UX_CUSTOM_CSS_KEY, clean)
    return clean
  } catch {
    return ''
  }
}

function uxIsInteractive(node) {
  if (!node) return false
  const el = node.nodeType === 1 ? node : node.parentElement
  if (!el) return false
  if (el.isContentEditable) return true
  return Boolean(typeof el.closest === 'function' && el.closest(UX_INTERACTIVE_SEL))
}

function uxFindScrollContainer(startNode, doc, win) {
  let cur = startNode && startNode.nodeType === 1 ? startNode : startNode?.parentElement || null
  const gcs = typeof win?.getComputedStyle === 'function' ? win.getComputedStyle.bind(win) : null
  while (cur && cur.nodeType === 1) {
    const sh = Number(cur.scrollHeight) || 0
    const ch = Number(cur.clientHeight) || 0
    if (sh > ch + 4) {
      let oy = ''
      if (gcs) {
        try { oy = String(gcs(cur)?.overflowY || '').toLowerCase() } catch { /* ignore */ }
      }
      const isRoot = cur === doc?.documentElement || cur === doc?.body
      if (oy === 'auto' || oy === 'scroll' || oy === 'overlay' || (!gcs && !isRoot) || (isRoot && oy !== 'hidden' && oy !== 'clip')) {
        return cur
      }
    }
    if (cur === doc?.body || cur === doc?.documentElement) break
    cur = cur.parentElement
  }
  return null
}

function uxIsComposerInput(el) {
  if (!el || typeof el !== 'object') return false
  const tag = String(el.tagName || '').toUpperCase()
  const isComposerAttr = el.getAttribute?.('data-composer-input') !== null && el.getAttribute?.('data-composer-input') !== undefined
  const isEditable = tag === 'TEXTAREA'
    || isComposerAttr
    || el.isContentEditable === true
    || el.getAttribute?.('contenteditable') === 'true'
    || el.getAttribute?.('data-lexical-editor') === 'true'
  if (!isEditable) return false
  if (typeof el.closest === 'function') {
    if (el.closest('[role="dialog"], #dsh-prism-studio-host, [role="menu"]')) return false
    if (el.closest('[data-composer-card], [data-composer-input], [class*="_seat"], form')) return true
  }
  return isComposerAttr || el.getAttribute?.('data-lexical-editor') === 'true'
}

export function createUxEnhancementsController(store) {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return {
      getCustomCss: () => '',
      setCustomCss: () => '',
      clearCustomCss: () => {},
      isBatterySaving: () => false,
      dispose() {},
    }
  }

  let disposed = false
  let storage = null
  try { storage = typeof localStorage !== 'undefined' ? localStorage : null } catch { /* storage blocked */ }

  // =========================================================================
  // 1. Custom CSS Live Hot-Injection
  // =========================================================================
  let customCss = loadCustomCssText(storage)

  const syncCustomCss = () => {
    const cfg = store.get()
    const existing = document.getElementById(UX_CUSTOM_STYLE_ID)
    if (!cfg.enabled || !customCss.trim()) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
      return
    }
    let styleEl = existing
    if (!styleEl) {
      styleEl = document.createElement('style')
      styleEl.id = UX_CUSTOM_STYLE_ID
      ;(document.head || document.documentElement).appendChild(styleEl)
    }
    styleEl.textContent = customCss
  }

  const setCustomCss = (nextText) => {
    customCss = saveCustomCssText(storage, nextText)
    syncCustomCss()
    return customCss
  }

  const clearCustomCss = () => {
    customCss = saveCustomCssText(storage, '')
    syncCustomCss()
  }

  // =========================================================================
  // 2. Windows Middle-Click Hold / Cruise Autoscroll
  // =========================================================================
  let midActive = false
  let midMode = ''
  let midScrollEl = null
  let midAnchorX = 0
  let midAnchorY = 0
  let midCurX = 0
  let midCurY = 0
  let midDownAt = 0
  let midRafId = 0
  let midLastTs = 0
  let midReticle = null
  let midUpArrow = null
  let midDnArrow = null
  let midBound = false

  const nowMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now())

  const removeReticle = () => {
    try {
      if (midReticle && midReticle.parentNode) midReticle.parentNode.removeChild(midReticle)
    } catch { /* ignore */ }
    midReticle = null
    midUpArrow = null
    midDnArrow = null
  }

  const mountReticle = (x, y) => {
    if (!document.body) return
    removeReticle()
    const dark = Boolean(document.body.hasAttribute('data-ds-dark-theme'))
    const ring = document.createElement('div')
    ring.id = UX_RETICLE_ID
    ring.setAttribute('aria-hidden', 'true')
    ring.style.cssText =
      `position:fixed;left:${Math.round(x - 13)}px;top:${Math.round(y - 13)}px;width:26px;height:26px;border-radius:999px;corner-shape:round;` +
      'pointer-events:none;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:space-between;' +
      'padding:3px 0;box-sizing:border-box;backdrop-filter:blur(8px);' +
      (dark
        ? 'background:rgba(16,19,27,0.84);border:1px solid rgba(180,205,255,0.34);box-shadow:0 4px 16px rgba(0,0,0,0.48),inset 0 1px 0 rgba(255,255,255,0.16);'
        : 'background:rgba(248,250,254,0.92);border:1px solid rgba(15,23,42,0.22);box-shadow:0 4px 14px rgba(15,23,42,0.18),inset 0 1px 0 rgba(255,255,255,0.9);')

    const mkArrow = (up) => {
      const sp = document.createElement('span')
      sp.style.cssText =
        'width:0;height:0;border-left:3.5px solid transparent;border-right:3.5px solid transparent;opacity:0.36;transition:opacity 90ms ease;' +
        (up
          ? `border-bottom:4px solid ${dark ? '#d9e6ff' : '#1e293b'};`
          : `border-top:4px solid ${dark ? '#d9e6ff' : '#1e293b'};`)
      return sp
    }
    const dot = document.createElement('span')
    dot.style.cssText = `width:4px;height:4px;border-radius:999px;corner-shape:round;background:${dark ? '#8ab4f8' : '#2563eb'};`
    midUpArrow = mkArrow(true)
    midDnArrow = mkArrow(false)
    ring.appendChild(midUpArrow)
    ring.appendChild(dot)
    ring.appendChild(midDnArrow)
    document.body.appendChild(ring)
    midReticle = ring
  }

  const updateReticleArrows = (dy) => {
    if (!midUpArrow || !midDnArrow) return
    midUpArrow.style.opacity = dy < -UX_DEADZONE_PX ? '0.96' : '0.32'
    midDnArrow.style.opacity = dy > UX_DEADZONE_PX ? '0.96' : '0.32'
  }

  const stopAutoscroll = () => {
    if (midRafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(midRafId)
      midRafId = 0
    }
    midLastTs = 0
    midActive = false
    midMode = ''
    midScrollEl = null
    removeReticle()
    if (midBound) {
      midBound = false
      window.removeEventListener('pointermove', onMidMove, true)
      window.removeEventListener('pointerup', onMidUp, true)
      window.removeEventListener('pointercancel', onMidPointerCancel, true)
      document.removeEventListener('visibilitychange', onMidVisibility)
      window.removeEventListener('wheel', onMidCancel, true)
      window.removeEventListener('keydown', onMidKey, true)
      window.removeEventListener('blur', stopAutoscroll)
    }
  }

  const stepAutoscroll = (ts) => {
    midRafId = 0
    if (disposed || !midActive || !midScrollEl || !midScrollEl.isConnected) {
      stopAutoscroll()
      return
    }
    const dt = midLastTs ? Math.min(0.05, Math.max(0, (ts - midLastTs) / 1000)) : 0.016
    midLastTs = ts
    const dy = midCurY - midAnchorY
    updateReticleArrows(dy)
    const vel = computeAutoscrollVelocity(dy)
    if (vel !== 0) {
      midScrollEl.scrollTop += vel * dt
    }
    midRafId = requestAnimationFrame(stepAutoscroll)
  }

  const onMidMove = (ev) => {
    if (!midActive || ev.pointerType === 'touch') return
    midCurX = ev.clientX
    midCurY = ev.clientY
    const dist = Math.hypot(midCurX - midAnchorX, midCurY - midAnchorY)
    if (midMode === 'pending' && dist >= UX_HOLD_DRAG_PX) {
      midMode = 'hold'
    }
    updateReticleArrows(midCurY - midAnchorY)
  }

  const onMidUp = (ev) => {
    if (!midActive || ev.pointerType === 'touch' || ev.button !== 1) return
    const elapsed = nowMs() - midDownAt
    if (midMode === 'hold' || elapsed > UX_HOLD_MAX_CLICK_MS) {
      stopAutoscroll()
    } else if (midMode === 'pending') {
      midMode = 'cruise'
    }
  }

  const onMidPointerCancel = (ev) => { if (ev.pointerType !== 'touch') stopAutoscroll() }
  const onMidVisibility = () => { if (document.hidden) stopAutoscroll() }
  const onMidCancel = () => stopAutoscroll()
  const onMidKey = (ev) => {
    if (ev.key === 'Escape') stopAutoscroll()
  }

  const onMidDown = (ev) => {
    if (disposed || (!midActive && ev.button !== 1)) return
    const target = ev.composedPath?.()[0] || ev.target
    // One handler must own both transitions. A window capture listener used
    // to stop cruise before this handler restarted it from the very same event.
    if (midActive) {
      if (ev.button === 1 && !uxIsInteractive(target)) ev.preventDefault()
      stopAutoscroll()
      return
    }
    const cfg = store.get()
    if (!cfg.enabled || !cfg.middleAutoscroll || document.hidden || ev.defaultPrevented || uxIsInteractive(target)) return
    const scroller = uxFindScrollContainer(ev.target, document, window)
    if (!scroller) return
    ev.preventDefault()
    midActive = true
    midMode = 'pending'
    midScrollEl = scroller
    midAnchorX = midCurX = ev.clientX
    midAnchorY = midCurY = ev.clientY
    midDownAt = nowMs()
    mountReticle(midAnchorX, midAnchorY)
    if (!midBound) {
      midBound = true
      window.addEventListener('pointermove', onMidMove, true)
      window.addEventListener('pointerup', onMidUp, true)
      window.addEventListener('pointercancel', onMidPointerCancel, true)
      document.addEventListener('visibilitychange', onMidVisibility)
      window.addEventListener('wheel', onMidCancel, true)
      window.addEventListener('keydown', onMidKey, true)
      window.addEventListener('blur', stopAutoscroll)
    }
    if (typeof requestAnimationFrame === 'function') {
      midRafId = requestAnimationFrame(stepAutoscroll)
    }
  }

  document.addEventListener('mousedown', onMidDown, true)

  // =========================================================================
  // 3. Strict Input Focus Anti-Steal Guard
  // =========================================================================
  let focusAuthUntil = 0
  let postSendBlockUntil = 0

  const onFocusPointerDown = (ev) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.strictInputFocus) return
    const now = nowMs()
    const t = ev.target
    if (uxIsComposerInput(t) || (typeof t?.closest === 'function' && t.closest('[data-composer-input], [data-composer-card] [contenteditable="true"], [data-composer-card] textarea, [class*="_seat"] [contenteditable="true"]'))) {
      focusAuthUntil = now + 900
      postSendBlockUntil = 0
      return
    }
    const btn = typeof t?.closest === 'function' ? t.closest('button') : null
    if (btn && (btn.type === 'submit' || /\b(?:send|submit)\b|发送/i.test(String(btn.getAttribute('aria-label') || '')))) {
      focusAuthUntil = 0
      postSendBlockUntil = now + 1200
    } else {
      focusAuthUntil = 0
    }
  }

  const onFocusKeyDown = (ev) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.strictInputFocus) return
    const now = nowMs()
    if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && ['l', 'k', 'i', '/'].includes(String(ev.key || '').toLowerCase())) {
      focusAuthUntil = now + 600
      postSendBlockUntil = 0
    } else if (ev.key === 'Tab') {
      focusAuthUntil = now + 350
    } else if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing && ev.keyCode !== 229 && uxIsComposerInput(ev.target)) {
      focusAuthUntil = 0
      postSendBlockUntil = now + 1200
    }
  }

  const onFocusIn = (ev) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.strictInputFocus) return
    const target = ev.target
    if (!uxIsComposerInput(target)) return
    const now = nowMs()
    if (now <= postSendBlockUntil || now > focusAuthUntil) {
      try {
        if (typeof target.blur === 'function') target.blur()
      } catch { /* ignore */ }
    }
  }

  document.addEventListener('pointerdown', onFocusPointerDown, true)
  document.addEventListener('keydown', onFocusKeyDown, true)
  document.addEventListener('focusin', onFocusIn, true)

  // =========================================================================
  // 4. Laptop Low-Battery Transient Power Saver
  // =========================================================================
  let batteryMgr = null
  let batteryCharging = null
  let batteryLevel = null
  let batterySaving = false

  const syncBatteryState = () => {
    if (disposed) return
    const cfg = store.get()
    const nextSaving = evaluateBatterySaving({
      enabled: cfg.enabled,
      batterySaver: cfg.batterySaver,
      charging: batteryCharging,
      level: batteryLevel,
    })
    const changed = batterySaving !== nextSaving
    batterySaving = nextSaving
    const root = document.documentElement
    if (!root) return
    if (nextSaving) root.setAttribute(UX_BATTERY_ATTR, '1')
    else root.removeAttribute(UX_BATTERY_ATTR)
    if (changed) {
      try {
        window.dispatchEvent(new CustomEvent('dsh-prism-battery-saver-change', {
          detail: { active: nextSaving },
        }))
      } catch { /* optional host event */ }
    }
  }

  const onBatteryChange = () => {
    if (!batteryMgr || disposed) return
    batteryCharging = Boolean(batteryMgr.charging)
    batteryLevel = Number(batteryMgr.level)
    syncBatteryState()
  }

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.getBattery === 'function') {
      Promise.resolve(navigator.getBattery()).then((mgr) => {
        if (disposed || !mgr) return
        batteryMgr = mgr
        batteryCharging = Boolean(mgr.charging)
        batteryLevel = Number(mgr.level)
        if (typeof mgr.addEventListener === 'function') {
          mgr.addEventListener('chargingchange', onBatteryChange)
          mgr.addEventListener('levelchange', onBatteryChange)
        }
        syncBatteryState()
      }).catch(() => { /* ignore */ })
    }
  } catch { /* ignore */ }

  const unsubStore = store.subscribe(() => {
    syncCustomCss()
    syncBatteryState()
    const cfg = store.get()
    if (!cfg.enabled || !cfg.middleAutoscroll) stopAutoscroll()
  })

  syncCustomCss()
  syncBatteryState()

  return {
    getCustomCss: () => customCss,
    setCustomCss,
    clearCustomCss,
    isBatterySaving: () => batterySaving,
    dispose() {
      disposed = true
      stopAutoscroll()
      document.removeEventListener('mousedown', onMidDown, true)
      document.removeEventListener('pointerdown', onFocusPointerDown, true)
      document.removeEventListener('keydown', onFocusKeyDown, true)
      document.removeEventListener('focusin', onFocusIn, true)
      if (batteryMgr && typeof batteryMgr.removeEventListener === 'function') {
        batteryMgr.removeEventListener('chargingchange', onBatteryChange)
        batteryMgr.removeEventListener('levelchange', onBatteryChange)
      }
      try { if (typeof unsubStore === 'function') unsubStore() } catch { /* ignore */ }
      try {
        const st = document.getElementById(UX_CUSTOM_STYLE_ID)
        if (st && st.parentNode) st.parentNode.removeChild(st)
        document.documentElement?.removeAttribute(UX_BATTERY_ATTR)
      } catch { /* ignore */ }
    },
  }
}
