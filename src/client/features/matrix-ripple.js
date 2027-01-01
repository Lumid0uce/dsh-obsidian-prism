/**
 * Phase 2 — High-Efficiency Character Matrix Ripple Canvas (`#dsh-prism-ripple`)
 *
 * Wave P3 optimized for DeepSeek Harness (v1.0.1, GPL-3.0-only):
 * - Off by default (`rippleMode: 'off'`) for 0% baseline CPU/GPU cost.
 * - Sparse 24x30 grid at dpr=1, batched base fillStyle, click-only ripple
 *   excitation (no pointermove storm), 30fps cap, and automatic 0fps idle sleep.
 */

const RIPPLE_CANVAS_ID = 'dsh-prism-ripple'
const RIPPLE_DIGITS = '0123456789'
const RIPPLE_LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
const RIPPLE_GLYPHS = RIPPLE_DIGITS + RIPPLE_LETTERS

const RIPPLE_SPECTRA_DARK = Object.freeze({
  default: [[66, 133, 244], [155, 114, 203], [234, 67, 53], [251, 188, 4]],
  warm: [[148, 74, 52], [217, 119, 87], [238, 155, 122], [246, 189, 96]],
  cobalt: [[27, 73, 178], [49, 134, 255], [92, 198, 252], [140, 224, 255]],
  iris: [[91, 33, 182], [139, 92, 246], [165, 138, 248], [221, 214, 254]],
  amber: [[146, 64, 14], [217, 119, 6], [242, 184, 75], [253, 230, 138]],
  mono: [[100, 116, 139], [148, 163, 184], [203, 213, 225], [241, 245, 249]],
})

const RIPPLE_SPECTRA_LIGHT = Object.freeze({
  default: [[37, 99, 235], [124, 58, 237], [234, 67, 53], [217, 119, 6]],
  warm: [[154, 52, 18], [194, 89, 52], [217, 119, 87], [217, 119, 6]],
  cobalt: [[29, 78, 216], [37, 99, 235], [2, 132, 199], [56, 189, 248]],
  iris: [[76, 29, 149], [109, 40, 217], [124, 58, 237], [147, 51, 234]],
  amber: [[120, 53, 15], [180, 83, 9], [217, 119, 6], [234, 88, 12]],
  mono: [[30, 41, 59], [51, 65, 85], [71, 85, 105], [100, 116, 139]],
})

const RIPPLE_INTENSITY_SCALE = Object.freeze({
  off: 0,
  subtle: 0.45,
  medium: 0.72,
  full: 1.0,
})

export function resolveRippleAmbientScale(cfg = {}) {
  const rawAmb = cfg?.ambientIntensity
  const ambNum = (rawAmb === undefined || rawAmb === null || rawAmb === '') ? 100 : Number(rawAmb)
  const amb = Number.isFinite(ambNum) ? Math.max(0, Math.min(100, ambNum)) / 100 : 1
  const modeScale = RIPPLE_INTENSITY_SCALE[cfg?.rippleMode] || 0
  const tierScale = cfg?.motionLevel === 'subtle' ? 0.55 : cfg?.motionLevel === 'standard' ? 0.82 : 1
  return amb * modeScale * tierScale
}

function rippleHash(a, b) {
  let h = (a * 374761393 + b * 668265263) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function rippleNoise(x, y) {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const fx = x - x0
  const fy = y - y0
  const sx = fx * fx * (3 - 2 * fx)
  const sy = fy * fy * (3 - 2 * fy)
  const top = rippleHash(x0, y0) + (rippleHash(x0 + 1, y0) - rippleHash(x0, y0)) * sx
  const bot = rippleHash(x0, y0 + 1) + (rippleHash(x0 + 1, y0 + 1) - rippleHash(x0, y0 + 1)) * sx
  return top + (bot - top) * sy
}

function rippleGlyphAt(col, row, tick) {
  const isDigit = rippleHash(col * 7 + tick * 13, row * 11 + tick * 3) < 0.3
  const pick = rippleHash(col * 131 + tick, row * 197 + tick * 7)
  const idx = isDigit
    ? Math.floor(pick * RIPPLE_DIGITS.length)
    : RIPPLE_DIGITS.length + Math.floor(pick * RIPPLE_LETTERS.length)
  return RIPPLE_GLYPHS.charAt(idx)
}

function rippleSpectrumColor(t, dark, key) {
  const bank = dark ? RIPPLE_SPECTRA_DARK : RIPPLE_SPECTRA_LIGHT
  const stops = bank[key] || bank.default
  const wrapped = t - Math.floor(t)
  const scaled = wrapped * 4
  const i = Math.min(3, Math.floor(scaled))
  const f = scaled - i
  const a = stops[i]
  const b = stops[(i + 1) & 3]
  return `${Math.round(a[0] + (b[0] - a[0]) * f)},${Math.round(a[1] + (b[1] - a[1]) * f)},${Math.round(a[2] + (b[2] - a[2]) * f)}`
}

export function createMatrixRippleController(store) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {} }
  }

  let canvas = null
  let ctx = null
  let cols = 0
  let rows = 0
  let width = 0
  let height = 0
  let curH = null
  let prevH = null
  let nextH = null
  let mask = null
  let baseGlyphs = null
  let rafId = 0
  let lastFrameAt = 0
  let glyphTick = 0
  let hasEnergy = false
  let destroyed = false
  let blurred = false

  const CELL_W = 24
  const CELL_H = 30

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const isDark = () => Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme'))

  const toneKeyOf = (cfg, dark) => {
    if (cfg.accentTone && cfg.accentTone !== 'follow') return cfg.accentTone
    if (cfg.palette === 'warm' || (!dark && cfg.palette === 'obsidian' && cfg.lightPreset === 'alabaster')) return 'warm'
    return 'default'
  }

  const batterySaverActive = () => document.documentElement?.getAttribute('data-dsh-prism-battery-saver') === '1'

  const hasActiveWallpaper = () => {
    const html = document.documentElement
    if (!html) return false
    return html.getAttribute('data-dsh-prism-wallpaper') === 'on'
      || html.getAttribute('data-dsh-prism-ext-wallpaper') === '1'
  }

  const isEnabled = () => {
    const cfg = store.get()
    if (!cfg.enabled || batterySaverActive()) return false
    if (cfg.motionLevel === 'off' || cfg.rippleMode === 'off') return false
    if (cfg.ambientIntensity === 0 || cfg.ambientIntensity === '0') return false
    if (hasActiveWallpaper()) return false
    if (reducedMotion()) return false
    return true
  }

  const ambientScale = () => resolveRippleAmbientScale(store.get())

  const ensureCanvas = () => {
    if (canvas && canvas.isConnected) return Boolean(ctx)
    const existing = document.getElementById(RIPPLE_CANVAS_ID)
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
    canvas = document.createElement('canvas')
    canvas.id = RIPPLE_CANVAS_ID
    canvas.setAttribute('aria-hidden', 'true')
    document.body.appendChild(canvas)
    ctx = canvas.getContext ? canvas.getContext('2d', { alpha: true }) : null
    return Boolean(ctx)
  }

  const resize = () => {
    if (!canvas || !ctx) return
    const vw = Math.max(1, window.innerWidth || 1024)
    const vh = Math.max(1, window.innerHeight || 768)
    if (vw === width && vh === height && canvas.width === vw && canvas.height === vh && curH) return
    width = vw
    height = vh
    // dpr=1 keeps background glyph canvas fill-rate 4x lighter on HiDPI screens
    canvas.width = width
    canvas.height = height
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`

    const nextCols = Math.max(4, Math.ceil(width / CELL_W))
    const nextRows = Math.max(4, Math.ceil(height / CELL_H))
    if (nextCols !== cols || nextRows !== rows) {
      cols = nextCols
      rows = nextRows
      const len = cols * rows
      curH = new Float32Array(len)
      prevH = new Float32Array(len)
      nextH = new Float32Array(len)
      mask = new Float32Array(len)
      baseGlyphs = new Array(len)
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c
          const cloud = rippleNoise((c * CELL_W) / 130, (r * CELL_H) / 130)
          const edgeX = Math.min(c / 3, (cols - 1 - c) / 3, 1)
          const edgeY = Math.min(r / 2, (rows - 1 - r) / 2, 1)
          mask[i] = cloud > 0.36 ? (0.3 + 0.7 * cloud) * Math.min(edgeX, edgeY) : 0
          baseGlyphs[i] = rippleGlyphAt(c, r, 0)
        }
      }
    }
  }

  const injectPulse = (clientX, clientY, amplitude) => {
    if (!curH || cols < 4 || rows < 4) return
    const cx = clientX / CELL_W
    const cy = clientY / CELL_H
    const rad = 2.4
    const c0 = Math.max(1, Math.floor(cx - rad))
    const c1 = Math.min(cols - 2, Math.ceil(cx + rad))
    const r0 = Math.max(1, Math.floor(cy - rad))
    const r1 = Math.min(rows - 2, Math.ceil(cy + rad))
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const dx = c - cx
        const dy = r - cy
        const d2 = dx * dx + dy * dy
        if (d2 <= rad * rad) {
          const idx = r * cols + c
          curH[idx] = Math.max(-1.4, Math.min(1.4, curH[idx] + amplitude * Math.exp(-d2 / 2.2)))
        }
      }
    }
    hasEnergy = true
    scheduleFrame()
  }

  const stepWave = () => {
    if (!curH || !prevH || !nextH) return 0
    let maxAbs = 0
    const damping = 0.92
    const spread = 0.22
    for (let r = 1; r < rows - 1; r++) {
      const rowOff = r * cols
      for (let c = 1; c < cols - 1; c++) {
        const i = rowOff + c
        const lap = curH[i - 1] + curH[i + 1] + curH[i - cols] + curH[i + cols] - 4 * curH[i]
        const val = (2 * curH[i] - prevH[i] + spread * lap) * damping
        nextH[i] = val
        const a = val < 0 ? -val : val
        if (a > maxAbs) maxAbs = a
      }
    }
    const tmp = prevH
    prevH = curH
    curH = nextH
    nextH = tmp
    return maxAbs
  }

  const drawFrame = () => {
    if (!ctx || !canvas || !curH || !mask || !baseGlyphs) return
    const cfg = store.get()
    const scale = ambientScale()
    ctx.clearRect(0, 0, width, height)
    if (scale <= 0.001) return

    const dark = isDark()
    const toneKey = toneKeyOf(cfg, dark)
    const baseRgb = dark
      ? (cfg.palette === 'warm' ? '180,174,162' : '146,148,156')
      : (cfg.palette === 'warm' || cfg.lightPreset === 'alabaster' ? '102,92,78' : '85,102,130')
    const baseAlpha = ((dark ? 0.095 : 0.105) * scale).toFixed(3)

    ctx.font = '10px Consolas, ui-monospace, monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    // Pass 1: single batched fillStyle for all quiescent glyphs (1 state change total)
    ctx.fillStyle = `rgba(${baseRgb},${baseAlpha})`
    for (let r = 0; r < rows; r++) {
      const y = r * CELL_H + CELL_H * 0.5
      const rowOff = r * cols
      for (let c = 0; c < cols; c++) {
        const i = rowOff + c
        if (mask[i] <= 0) continue
        const w = curH[i]
        if (w > 0.035 || w < -0.035) continue
        ctx.fillText(baseGlyphs[i], c * CELL_W + CELL_W * 0.5, y)
      }
    }

    // Pass 2: only active wave-excited glyphs get spectral tinting
    if (!hasEnergy) return
    glyphTick = (glyphTick + 1) & 255
    for (let r = 0; r < rows; r++) {
      const y = r * CELL_H + CELL_H * 0.5
      const rowOff = r * cols
      for (let c = 0; c < cols; c++) {
        const i = rowOff + c
        const m = mask[i]
        if (m <= 0) continue
        const w = curH[i]
        const mag = w < 0 ? -w : w
        if (mag <= 0.035) continue
        const boost = Math.min(1, mag * 2.1)
        const specRgb = rippleSpectrumColor(0.2 + (c / cols) * 0.5 + w * 0.4, dark, toneKey)
        const alpha = Math.min(0.62, (0.1 + boost * 0.48 * scale) * m)
        ctx.fillStyle = `rgba(${specRgb},${alpha.toFixed(2)})`
        ctx.fillText(rippleGlyphAt(c, r, glyphTick), c * CELL_W + CELL_W * 0.5, y)
      }
    }
  }

  const cancelFrame = () => {
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    rafId = 0
  }

  const frame = (now) => {
    rafId = 0
    if (destroyed || document.hidden || blurred || !isEnabled()) return
    if (now - lastFrameAt < 33) {
      rafId = requestAnimationFrame(frame)
      return
    }
    lastFrameAt = now
    const maxAmp = hasEnergy ? stepWave() : 0
    drawFrame()
    if (maxAmp > 0.008) {
      rafId = requestAnimationFrame(frame)
    } else {
      hasEnergy = false
      drawFrame()
    }
  }

  const scheduleFrame = () => {
    if (destroyed || rafId || document.hidden || blurred || !isEnabled()) return
    if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(frame)
  }

  const syncState = () => {
    if (destroyed) return
    if (!isEnabled()) {
      cancelFrame()
      hasEnergy = false
      if (curH) curH.fill(0)
      if (prevH) prevH.fill(0)
      if (nextH) nextH.fill(0)
      if (canvas) {
        canvas.style.display = 'none'
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
      return
    }
    if (!ensureCanvas()) return
    canvas.style.display = 'block'
    resize()
    drawFrame()
  }

  // Click-only excitation: zero CPU work during normal mouse movement
  const onPointerDown = (ev) => {
    if (!isEnabled() || document.hidden || blurred) return
    injectPulse(ev.clientX, ev.clientY, 1.1)
  }

  let resizeTimer = 0
  const onResize = () => {
    if (!isEnabled()) return
    if (resizeTimer) clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => {
      resizeTimer = 0
      if (destroyed || !isEnabled()) return
      resize()
      drawFrame()
    }, 180)
  }

  const onVis = () => {
    if (document.hidden) cancelFrame()
    else if (hasEnergy) scheduleFrame()
  }
  const onBlur = () => { blurred = true; cancelFrame() }
  const onFocus = () => { blurred = false; if (hasEnergy) scheduleFrame() }
  const onBatterySaver = () => syncState()
  const onWallpaperOpticsChange = () => syncState()
  let wpAttrObs = null
  if (typeof MutationObserver === 'function' && document.documentElement) {
    try {
      wpAttrObs = new MutationObserver(() => {
        if (!destroyed) syncState()
      })
      wpAttrObs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-dsh-prism-wallpaper', 'data-dsh-prism-ext-wallpaper'],
      })
    } catch { wpAttrObs = null }
  }
  let themeAttrObs = null
  if (typeof MutationObserver === 'function' && document.body) {
    try {
      themeAttrObs = new MutationObserver(() => {
        if (!destroyed) syncState()
      })
      themeAttrObs.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-ds-dark-theme'],
      })
    } catch { themeAttrObs = null }
  }
  let reducedMotionMql = null
  const onReducedMotionChange = () => { if (!destroyed) syncState() }
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
      if (mql && typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', onReducedMotionChange)
        reducedMotionMql = mql
      } else if (mql && typeof mql.addListener === 'function') {
        mql.addListener(onReducedMotionChange)
        reducedMotionMql = mql
      }
    }
  } catch { reducedMotionMql = null }

  document.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  window.addEventListener('dsh-prism-battery-saver-change', onBatterySaver)
  window.addEventListener('dsh-prism-wp-optics-change', onWallpaperOpticsChange)

  const unsub = store.subscribe(syncState)
  syncState()

  return {
    sync: syncState,
    dispose() {
      destroyed = true
      cancelFrame()
      if (resizeTimer) clearTimeout(resizeTimer)
      unsub()
      if (wpAttrObs) {
        try { wpAttrObs.disconnect() } catch { /* ignore */ }
        wpAttrObs = null
      }
      if (themeAttrObs) {
        try { themeAttrObs.disconnect() } catch { /* ignore */ }
        themeAttrObs = null
      }
      if (reducedMotionMql) {
        try {
          if (typeof reducedMotionMql.removeEventListener === 'function') {
            reducedMotionMql.removeEventListener('change', onReducedMotionChange)
          } else if (typeof reducedMotionMql.removeListener === 'function') {
            reducedMotionMql.removeListener(onReducedMotionChange)
          }
        } catch { /* ignore */ }
        reducedMotionMql = null
      }
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('dsh-prism-battery-saver-change', onBatterySaver)
      window.removeEventListener('dsh-prism-wp-optics-change', onWallpaperOpticsChange)
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas)
      canvas = null
      ctx = null
      curH = prevH = nextH = mask = baseGlyphs = null
    },
  }
}
