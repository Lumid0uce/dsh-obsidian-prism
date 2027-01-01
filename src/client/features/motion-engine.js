/**
 * Phase 2 — 4-Tier Damped-Spring Choreography Engine
 *
 * Analytical damped harmonic oscillator solver + WAAPI spring driver adapted
 * for DeepSeek Harness from Obsidian Prism's `motion-engine.js` (GPL-3.0-only,
 * 2026-12-04). Computes CSS `linear(...)` spring curves with LRU caching and
 * applies subtle delegated tactile press/rebound choreography to controls.
 */

export const SPRING_PRESETS = Object.freeze({
  snappy: Object.freeze({ stiffness: 420, damping: 30, mass: 0.9 }),
  bouncy: Object.freeze({ stiffness: 380, damping: 20, mass: 1.0 }),
  default: Object.freeze({ stiffness: 380, damping: 26, mass: 1.0 }),
  gentle: Object.freeze({ stiffness: 260, damping: 26, mass: 1.05 }),
  micro: Object.freeze({ stiffness: 440, damping: 24, mass: 0.85 }),
  indicator: Object.freeze({ stiffness: 430, damping: 32, mass: 0.9 }),
})

const SPRING_CACHE = new Map()
const FALLBACK_BEZIER = 'cubic-bezier(0.22, 1.25, 0.36, 1)'

function clampNum(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v))
}

export function springLinear(opts = {}) {
  const preset = typeof opts === 'string'
    ? SPRING_PRESETS[opts]
    : (opts && opts.preset ? SPRING_PRESETS[opts.preset] : null)
  const k = clampNum(Number((opts && opts.stiffness) ?? (preset && preset.stiffness) ?? 380), 20, 3000)
  const c = clampNum(Number((opts && opts.damping) ?? (preset && preset.damping) ?? 26), 1, 400)
  const m = clampNum(Number((opts && opts.mass) ?? (preset && preset.mass) ?? 1), 0.05, 20)
  const v0 = clampNum(Number((opts && opts.velocity) ?? 0), -50, 50)
  const n = Math.round(clampNum(Number((opts && opts.sampleCount) ?? 36), 12, 96))

  const key = `${k}|${c}|${m}|${v0}|${n}`
  if (SPRING_CACHE.has(key)) return SPRING_CACHE.get(key)

  const w0 = Math.sqrt(k / m)
  const zeta = c / (2 * Math.sqrt(k * m))
  let pos
  let vel
  if (zeta < 1 - 1e-5) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta)
    const b = (v0 - zeta * w0) / wd
    pos = (t) => (t <= 0 ? 0 : 1 + Math.exp(-zeta * w0 * t) * (-Math.cos(wd * t) + b * Math.sin(wd * t)))
    vel = (t) => {
      if (t <= 0) return v0
      const cv = Math.cos(wd * t)
      const sv = Math.sin(wd * t)
      return Math.exp(-zeta * w0 * t) * (-zeta * w0 * (-cv + b * sv) + wd * sv + b * wd * cv)
    }
  } else if (zeta > 1 + 1e-5) {
    const g = w0 * Math.sqrt(zeta * zeta - 1)
    const r1 = -zeta * w0 + g
    const r2 = -zeta * w0 - g
    const c1 = (v0 + r2) / (2 * g)
    const c2 = -1 - c1
    pos = (t) => (t <= 0 ? 0 : 1 + c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t))
    vel = (t) => (t <= 0 ? v0 : c1 * r1 * Math.exp(r1 * t) + c2 * r2 * Math.exp(r2 * t))
  } else {
    const b = v0 - w0
    pos = (t) => (t <= 0 ? 0 : 1 + Math.exp(-w0 * t) * (-1 + b * t))
    vel = (t) => (t <= 0 ? v0 : Math.exp(-w0 * t) * (-w0 * (-1 + b * t) + b))
  }

  const dt = 1 / 240
  let endT = 0.08
  for (let t = dt; t <= 3.0; t += dt) {
    if (Math.abs(1 - pos(t)) > 0.001 || Math.abs(vel(t)) > 0.001) endT = t
  }
  const sec = clampNum(endT + dt, 0.08, 3.0)
  const samples = new Array(n)
  samples[0] = 0
  for (let i = 1; i < n - 1; i++) {
    samples[i] = Number(pos((i / (n - 1)) * sec).toFixed(4))
  }
  samples[n - 1] = 1

  const result = Object.freeze({
    easing: `linear(${samples.join(', ')})`,
    durationMs: Math.round(sec * 1000),
    samples: Object.freeze(samples),
  })
  if (SPRING_CACHE.size >= 64) SPRING_CACHE.delete(SPRING_CACHE.keys().next().value)
  SPRING_CACHE.set(key, result)
  return result
}

let cachedSupportsCssLinear = null

function supportsCssLinear() {
  if (cachedSupportsCssLinear !== null) return cachedSupportsCssLinear
  try {
    cachedSupportsCssLinear = Boolean(typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timing-function', 'linear(0, 1)'))
  } catch {
    cachedSupportsCssLinear = false
  }
  return cachedSupportsCssLinear
}

export function prismMotionQuery(win = globalThis.window) {
  try { return win?.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null }
  catch { return null }
}

export function prismMotionReduced(cfg, media = prismMotionQuery()) {
  return cfg?.motionLevel === 'off' || Boolean(media?.matches)
}

export function createSpringChoreography(store) {
  const activeAnims = new Map()
  const motionMedia = prismMotionQuery()
  let disposed = false

  const activeTier = () => {
    const cfg = store.get()
    if (disposed || !cfg.enabled || !cfg.springMotion || prismMotionReduced(cfg, motionMedia)) return 'off'
    return cfg.motionLevel
  }

  const spring = (el, keyframes, opts = {}) => {
    const tier = activeTier()
    if (!el || typeof el.animate !== 'function' || tier === 'off') return null
    const prev = activeAnims.get(el)
    if (prev) {
      try { prev.cancel() } catch { /* ignore */ }
    }
    const solved = tier === 'subtle' ? null : springLinear(opts)
    const duration = tier === 'subtle' ? 120 : (opts.durationMs || solved.durationMs)
    const easing = tier === 'subtle' ? 'ease-out' : (supportsCssLinear() ? solved.easing : FALLBACK_BEZIER)
    try {
      const anim = el.animate(keyframes, { duration, easing, fill: opts.fill || 'none' })
      activeAnims.set(el, anim)
      const forget = () => {
        if (activeAnims.get(el) === anim) activeAnims.delete(el)
      }
      anim.onfinish = anim.oncancel = forget
      return anim
    } catch {
      return null
    }
  }

  let pressedEl = null
  const cancelActive = () => {
    pressedEl = null
    for (const anim of activeAnims.values()) {
      try { anim.cancel() } catch { /* already detached */ }
    }
    activeAnims.clear()
  }

  if (typeof document === 'undefined') {
    return { spring, springLinear, dispose() { disposed = true; cancelActive() } }
  }

  const findControl = (target) => {
    if (!target || typeof target.closest !== 'function') return null
    const ctl = target.closest('button, [role="button"], [role="tab"]')
    if (!ctl || ctl.disabled || ctl.getAttribute('aria-disabled') === 'true') return null
    // Only animate Prism surfaces and known native DSH controls. A foreign slot
    // can be nested inside the composer, so check ownership before the allowlist.
    if (ctl.closest('[data-dsh-motion-pop]')) return null
    const owner = ctl.closest('[data-plugin], [data-plugin-id]')
    const plugin = owner?.getAttribute('data-plugin') || owner?.getAttribute('data-plugin-id')
    if (plugin && plugin !== 'dsh-obsidian-prism' && !plugin.startsWith('@deepseek-ai/dsh-client-')) return null
    const own = ctl.closest('[id^="dsh-prism-"], [data-op-nav-owned], .op-ag-header-btn, .op-ov-header-toggle')
    if (!own) {
      if (ctl.closest('[role="dialog"], dialog, [popover], [role="listbox"]')) return null
      if (!ctl.closest('[data-composer-card], [data-sidebar-list-area], [data-sidebar-toggle], [data-sidebar-right-expand], [data-conversation-header-corner]')) return null
    }
    // Avoid scaling CSS-anchored popover triggers or menu items, where transient transform/scale
    // layers can jitter portaled anchor positioning in DSH 0.3.0+.
    const hasPopup = ctl.getAttribute('aria-haspopup')
    if (hasPopup === 'menu' || hasPopup === 'dialog') return null
    if (ctl.closest('[role="menu"], [data-model-menu], [data-op-mp-panel="1"], [role="slider"]')) return null
    return ctl
  }

  const onPointerDown = (ev) => {
    pressedEl = null
    if (ev.button !== 0 || activeTier() === 'off') return
    const ctl = findControl(ev.target)
    if (!ctl) return
    pressedEl = ctl
    spring(ctl, [{ scale: '1' }, { scale: '0.94' }], { preset: 'micro', durationMs: 65, fill: 'none' })
  }

  const releasePressed = () => {
    if (!pressedEl) return
    const ctl = pressedEl
    pressedEl = null
    if (!ctl.isConnected || activeTier() === 'off') return
    spring(ctl, [{ scale: '0.94' }, { scale: '1' }], { preset: 'snappy' })
  }

  const onWindowBlur = () => { pressedEl = null }

  const onMotionChange = () => {
    if (activeTier() === 'off') cancelActive()
  }
  const unsub = store.subscribe?.(onMotionChange)
  motionMedia?.addEventListener?.('change', onMotionChange)
  window.addEventListener?.('blur', onWindowBlur, { passive: true })
  document.addEventListener('pointerdown', onPointerDown, { passive: true })
  document.addEventListener('pointerup', releasePressed, { passive: true })
  document.addEventListener('pointercancel', releasePressed, { passive: true })

  return {
    spring,
    springLinear,
    dispose() {
      disposed = true
      pressedEl = null
      cancelActive()
      unsub?.()
      motionMedia?.removeEventListener?.('change', onMotionChange)
      window.removeEventListener?.('blur', onWindowBlur)
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('pointerup', releasePressed)
      document.removeEventListener('pointercancel', releasePressed)
    },
  }
}
