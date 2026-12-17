/**
 * Phase 2 — Wave P3 Zero-Thrash Pointer-Proximity Prism Rim (`#dsh-prism-rim-overlay`)
 *
 * Optimized for DeepSeek Harness (v1.0.1, GPL-3.0-only):
 * - Persistent dpr=1 viewport canvas (never thrashes GPU texture with width=0).
 * - Targets strictly DSH composer (`[class*="_seat"]`) + open menus/dialogs (<= 6 boxes).
 * - Rects cached for 1800ms and refreshed off hot path on debounced scroll/resize.
 */

const RIM_OVERLAY_ID = 'dsh-prism-rim-overlay'

const RIM_PALETTES = Object.freeze({
  default: Object.freeze({
    dark: [[0, 'rgba(255,255,255,0.90)'], [0.26, '#4285F4'], [0.54, '#9B72CB'], [0.80, '#EA4335'], [1, 'rgba(251,188,4,0)']],
    light: [[0, '#2563EB'], [0.35, '#7C3AED'], [0.70, '#EA4335'], [1, 'rgba(217,119,6,0)']],
  }),
  warm: Object.freeze({
    dark: [[0, 'rgba(255,246,238,0.88)'], [0.30, '#F6BD60'], [0.62, '#D97757'], [1, 'rgba(217,119,87,0)']],
    light: [[0, '#9A3412'], [0.38, '#C25934'], [0.74, '#D97757'], [1, 'rgba(217,119,6,0)']],
  }),
  cobalt: Object.freeze({
    dark: [[0, 'rgba(240,249,255,0.90)'], [0.30, '#7CE2FF'], [0.65, '#4285F4'], [1, 'rgba(27,73,178,0)']],
    light: [[0, '#1D4ED8'], [0.40, '#2563EB'], [0.75, '#0284C7'], [1, 'rgba(56,189,248,0)']],
  }),
  iris: Object.freeze({
    dark: [[0, 'rgba(245,243,255,0.90)'], [0.30, '#DDD6FE'], [0.65, '#A58AF8'], [1, 'rgba(109,40,217,0)']],
    light: [[0, '#5B21B6'], [0.40, '#7C3AED'], [0.75, '#8B5CF6'], [1, 'rgba(168,85,247,0)']],
  }),
  amber: Object.freeze({
    dark: [[0, 'rgba(255,251,235,0.90)'], [0.30, '#FDE68A'], [0.65, '#F2B84B'], [1, 'rgba(217,119,6,0)']],
    light: [[0, '#92400E'], [0.40, '#B45309'], [0.75, '#D97706'], [1, 'rgba(245,158,11,0)']],
  }),
  mono: Object.freeze({
    dark: [[0, 'rgba(248,250,252,0.85)'], [0.35, '#E2E8F0'], [0.70, '#94A3B8'], [1, 'rgba(100,116,139,0)']],
    light: [[0, '#1E293B'], [0.40, '#334155'], [0.75, '#64748B'], [1, 'rgba(148,163,184,0)']],
  }),
})

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5))
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.arcTo(x + w, y, x + w, y + h, rad)
  ctx.arcTo(x + w, y + h, x, y + h, rad)
  ctx.arcTo(x, y + h, x, y, rad)
  ctx.arcTo(x, y, x + w, y, rad)
  ctx.closePath()
}

export function createPrismRimController(store) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {} }
  }

  let canvas = null
  let ctx = null
  let width = 0
  let height = 0
  let rafId = 0
  let idleTimer = 0
  let destroyed = false
  let blurred = false
  let hasDrawn = false
  let ptrX = -9999
  let ptrY = -9999
  let lastDrawX = -9999
  let lastDrawY = -9999
  let boxesCache = []
  let boxesCacheAt = 0

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const isDark = () => Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme'))

  const isEnabled = () => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.prismRim) return false
    if (cfg.motionLevel === 'off' || cfg.motionLevel === 'subtle') return false
    if (reducedMotion()) return false
    return true
  }

  let cyRimKey = ''
  let cyRimStops = null

  const resolveCyreneRimStops = (cfg, dark) => {
    const html = document.documentElement
    if (!html || cfg?.palette !== 'host' || html.getAttribute('data-cyrene') !== 'on') return null
    const preset = String(html.getAttribute('data-cyrene-preset') || 'yuebai')
    const cacheKey = `${dark ? 'd' : 'l'}:${preset}`
    if (cacheKey === cyRimKey && cyRimStops) return cyRimStops
    cyRimKey = cacheKey
    let accent = ''
    let brand = ''
    try {
      const cs = typeof getComputedStyle === 'function' ? getComputedStyle(document.body || html) : null
      if (cs) {
        accent = String(cs.getPropertyValue('--cy-accent') || '').trim()
        brand = String(cs.getPropertyValue('--cy-brand') || cs.getPropertyValue('--cy-accent-deep') || '').trim()
      }
    } catch { /* ignore */ }
    const a = accent || (dark ? '#E8A5C8' : '#C86D9E')
    const b = brand || (dark ? '#A98BE8' : '#8A6BC4')
    cyRimStops = dark
      ? [[0, 'rgba(255,248,252,0.88)'], [0.34, a], [0.72, b], [1, 'rgba(255,255,255,0)']]
      : [[0, a], [0.46, b], [0.80, a], [1, 'rgba(255,255,255,0)']]
    return cyRimStops
  }

  const toneKeyOf = (cfg, dark) => {
    if (cfg.accentTone && cfg.accentTone !== 'follow') return cfg.accentTone
    if (cfg.palette === 'warm' || (!dark && cfg.palette === 'obsidian' && cfg.lightPreset === 'alabaster')) return 'warm'
    return 'default'
  }

  const ensureCanvas = () => {
    if (canvas && canvas.isConnected) return Boolean(ctx)
    const existing = document.getElementById(RIM_OVERLAY_ID)
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
    canvas = document.createElement('canvas')
    canvas.id = RIM_OVERLAY_ID
    canvas.setAttribute('aria-hidden', 'true')
    document.body.appendChild(canvas)
    ctx = canvas.getContext ? canvas.getContext('2d', { alpha: true }) : null
    syncSize()
    return Boolean(ctx)
  }

  const syncSize = () => {
    if (!canvas) return
    const nextW = Math.max(1, window.innerWidth || 1024)
    const nextH = Math.max(1, window.innerHeight || 768)
    if (width !== nextW || height !== nextH) {
      width = nextW
      height = nextH
      canvas.width = width
      canvas.height = height
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
    }
  }

  const clearOverlay = () => {
    if (idleTimer) {
      clearTimeout(idleTimer)
      idleTimer = 0
    }
    if (hasDrawn && ctx && width > 0 && height > 0) {
      ctx.clearRect(0, 0, width, height)
      hasDrawn = false
    }
    if (canvas) canvas.style.display = 'none'
  }

  const collectTargetBoxes = (now) => {
    if (now - boxesCacheAt < 900 && boxesCache.length > 0) {
      let allConnected = true
      for (let i = 0; i < boxesCache.length; i++) {
        const el = boxesCache[i].el
        if (!el || !el.isConnected || el.offsetWidth === 0 || el.offsetHeight === 0) {
          allConnected = false
          break
        }
      }
      if (allConnected) return boxesCache
    }
    boxesCacheAt = now
    const seen = new Set()
    const next = []

    const addBox = (el, radius) => {
      if (!el || seen.has(el) || !el.isConnected || !el.getBoundingClientRect) return
      seen.add(el)
      const rect = el.getBoundingClientRect()
      if (rect.width < 160 || rect.height < 40) return
      if (rect.bottom < 0 || rect.top > (window.innerHeight || 900)) return
      next.push({ el, x: rect.left, y: rect.top, w: rect.width, h: rect.height, r: radius })
    }

    // Prefer DSH 0.3.0+ `[data-composer-card]` exclusively when present so unrelated legacy
    // `[class*="_seat"]` slot wrappers never receive stray ghost borders.
    const cards = document.querySelectorAll('[data-composer-card]')
    const seats = cards.length > 0 ? cards : document.querySelectorAll('[class*="_seat"]')
    for (let i = 0; i < seats.length && next.length < 4; i++) {
      addBox(seats[i], 14)
    }

    boxesCache = next
    return boxesCache
  }

  const draw = () => {
    rafId = 0
    if (destroyed || document.hidden || blurred || !isEnabled() || ptrX < -1000) {
      clearOverlay()
      return
    }
    // Yield frame budget completely while the interactive model picker popover is open
    if ((typeof window !== 'undefined' && window.__dshPrismModelMenuOpen) || document.querySelector('[data-op-mp-enhanced="1"]')) {
      clearOverlay()
      return
    }
    if (!ensureCanvas()) return

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now()
    const boxes = collectTargetBoxes(now)
    if (boxes.length === 0) {
      clearOverlay()
      return
    }

    const cfg = store.get()
    const dark = isDark()
    const toneKey = toneKeyOf(cfg, dark)
    const stops = resolveCyreneRimStops(cfg, dark) || (RIM_PALETTES[toneKey] || RIM_PALETTES.default)[dark ? 'dark' : 'light']
    const reach = 130

    let anyLit = false
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i]
      const cx = Math.max(b.x, Math.min(ptrX, b.x + b.w))
      const cy = Math.max(b.y, Math.min(ptrY, b.y + b.h))
      if (Math.hypot(ptrX - cx, ptrY - cy) <= reach) {
        anyLit = true
        break
      }
    }

    if (!anyLit) {
      clearOverlay()
      return
    }

    canvas.style.display = 'block'
    ctx.clearRect(0, 0, width, height)
    hasDrawn = true
    lastDrawX = ptrX
    lastDrawY = ptrY

    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i]
      const cx = Math.max(b.x, Math.min(ptrX, b.x + b.w))
      const cy = Math.max(b.y, Math.min(ptrY, b.y + b.h))
      const dist = Math.hypot(ptrX - cx, ptrY - cy)
      if (dist > reach) continue
      const strength = Math.pow(1 - dist / reach, 1.5) * (dark ? 0.85 : 0.65)
      if (strength < 0.025) continue

      const grad = ctx.createRadialGradient(ptrX, ptrY, 0, ptrX, ptrY, reach)
      for (let s = 0; s < stops.length; s++) grad.addColorStop(stops[s][0], stops[s][1])
      ctx.save()
      ctx.globalAlpha = strength
      ctx.strokeStyle = grad
      ctx.lineWidth = 1.5
      drawRoundedRectPath(ctx, b.x + 0.75, b.y + 0.75, b.w - 1.5, b.h - 1.5, b.r)
      ctx.stroke()
      ctx.restore()
    }

    // Static canvas while pointer stays still costs 0fps/0 CPU — keep the proximity rim
    // cleanly visible until pointer moves away, leaves the window, or the window blurs.
    if (idleTimer) {
      clearTimeout(idleTimer)
      idleTimer = 0
    }
  }

  const scheduleDraw = () => {
    if (destroyed || rafId || document.hidden || blurred || !isEnabled()) return
    if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(draw)
  }

  const invalidateCache = () => {
    boxesCacheAt = 0
    boxesCache = []
  }

  const onScrollOrLayout = () => {
    invalidateCache()
    if (ptrX >= -1000 && !blurred && !document.hidden) scheduleDraw()
  }

  const onPointerMove = (ev) => {
    if (typeof window !== 'undefined' && window.__dshPrismModelMenuOpen) {
      if (hasDrawn) clearOverlay()
      return
    }
    const dx = ev.clientX - lastDrawX
    const dy = ev.clientY - lastDrawY
    if (dx * dx + dy * dy < 4) return
    ptrX = ev.clientX
    ptrY = ev.clientY
    scheduleDraw()
  }

  const onPointerLeave = () => {
    ptrX = -9999
    ptrY = -9999
    clearOverlay()
  }

  const onResize = () => { syncSize(); onScrollOrLayout() }
  const onBlur = () => { blurred = true; clearOverlay() }
  const onFocus = () => { blurred = false }
  const onVis = () => { if (document.hidden) clearOverlay() }

  document.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('pointerleave', onPointerLeave, { passive: true })
  document.addEventListener('pointercancel', onPointerLeave, { passive: true })
  if (document.documentElement) {
    document.documentElement.addEventListener('mouseleave', onPointerLeave, { passive: true })
  }
  window.addEventListener('scroll', onScrollOrLayout, { capture: true, passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  document.addEventListener('visibilitychange', onVis)

  const unsub = store.subscribe(() => {
    invalidateCache()
    if (!isEnabled()) clearOverlay()
  })

  return {
    dispose() {
      destroyed = true
      unsub()
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
      rafId = 0
      clearOverlay()
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('pointercancel', onPointerLeave)
      if (document.documentElement) {
        document.documentElement.removeEventListener('mouseleave', onPointerLeave)
      }
      window.removeEventListener('scroll', onScrollOrLayout, true)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVis)
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas)
      canvas = null
      ctx = null
      boxesCache = []
    },
  }
}
