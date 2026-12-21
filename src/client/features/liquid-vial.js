/**
 * Phase 4 — Lightweight 24-Node Shallow-Water Context Vial (`#dsh-prism-vial-hud`)
 *
 * Wave P3 optimized for DeepSeek Harness (v1.0.1, GPL-3.0-only):
 * - Compact 26x48px smoked-glass capsule tucked cleanly above bottom-right controls.
 * - Zero `main.textContent` full-DOM serialization loops: reads lightweight
 *   visible token counters or samples at most 32 message blocks on debounced updates.
 * - Automatic 0fps sleep once damped wave energy settles.
 */

import { createTranslator } from '../../shared/i18n.js'

const VIAL_HUD_ID = 'dsh-prism-vial-hud'
const VIAL_NODES = 24
const VIAL_FIXED_DT = 1 / 120

export function createShallowWaterVialPhysics(initialFill = 0.16) {
  const waveH = new Float32Array(VIAL_NODES)
  const waveV = new Float32Array(VIAL_NODES)
  let fill = Math.max(0.06, Math.min(0.95, Number.isFinite(initialFill) ? initialFill : 0.16))
  let targetFill = fill
  let tiltAngle = 0
  let tiltVel = 0
  let streaming = false
  let streamClock = 0
  let accumulator = 0
  const bubbles = []

  const spawnBubble = (normX = 0) => {
    if (bubbles.length >= 6) bubbles.shift()
    bubbles.push({
      nx: Math.max(-0.72, Math.min(0.72, normX + (Math.random() - 0.5) * 0.3)),
      ny: 0.90 - Math.random() * 0.12,
      vy: -(0.24 + Math.random() * 0.20),
      r: 0.9 + Math.random() * 0.9,
      alpha: 0.78,
    })
  }

  const injectSlosh = (impulse = 1.4) => {
    const s = Math.max(-3.6, Math.min(3.6, Number(impulse) || 0))
    tiltVel += s * 1.8
    for (let i = 0; i < VIAL_NODES; i++) {
      const nm = (i / (VIAL_NODES - 1)) * 2 - 1
      waveV[i] += nm * s * 16.0 + Math.sin(nm * 4.0) * Math.abs(s) * 3.5
    }
    if (Math.abs(s) > 0.7) spawnBubble(s > 0 ? 0.25 : -0.25)
  }

  const subStep = (dt) => {
    const df = targetFill - fill
    fill = Math.abs(df) < 0.0002 ? targetFill : fill + df * Math.min(1, dt * 5.5)

    const omega = 7.2
    const zeta = 0.42
    let torque = 0
    if (streaming) {
      streamClock += dt
      torque = Math.sin(streamClock * 1.6) * 0.20 + Math.sin(streamClock * 2.8 + 1.0) * 0.08
    }
    const acc = -2 * zeta * omega * tiltVel - omega * omega * tiltAngle + torque
    tiltVel += acc * dt
    tiltAngle = Math.max(-0.44, Math.min(0.44, tiltAngle + tiltVel * dt))
    if (!streaming && Math.abs(tiltAngle) < 0.0004 && Math.abs(tiltVel) < 0.0012) {
      tiltAngle = 0
      tiltVel = 0
    }

    const c2 = 360.0
    const damp = 2.75
    const restore = 26.0
    const pump = -acc * 0.28
    for (let i = 0; i < VIAL_NODES; i++) {
      const hL = i > 0 ? waveH[i - 1] : waveH[0]
      const hR = i < VIAL_NODES - 1 ? waveH[i + 1] : waveH[VIAL_NODES - 1]
      const lap = hL + hR - 2 * waveH[i]
      const norm = (i / (VIAL_NODES - 1)) * 2 - 1
      const a = c2 * lap - damp * waveV[i] - restore * waveH[i] + pump * norm
      waveV[i] = Math.max(-60, Math.min(60, waveV[i] + a * dt))
    }
    for (let i = 0; i < VIAL_NODES; i++) {
      waveH[i] = Math.max(-14, Math.min(14, waveH[i] + waveV[i] * dt))
    }

    const surfaceNy = 1 - fill
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i]
      b.ny += b.vy * dt
      b.alpha -= dt * 0.25
      if (b.ny <= surfaceNy + 0.04 || b.alpha <= 0.05) bubbles.splice(i, 1)
    }
  }

  const step = (dtSec) => {
    const clamped = Math.max(0, Math.min(0.05, Number(dtSec) || 0))
    accumulator += clamped
    let steps = 0
    while (accumulator >= VIAL_FIXED_DT && steps < 8) {
      subStep(VIAL_FIXED_DT)
      accumulator -= VIAL_FIXED_DT
      steps++
    }
  }

  const getEnergy = () => {
    let e = Math.abs(tiltAngle) * 12 + Math.abs(tiltVel) * 2 + Math.abs(targetFill - fill) * 20
    for (let i = 0; i < VIAL_NODES; i++) {
      e += Math.abs(waveH[i]) + Math.abs(waveV[i]) * 0.05
    }
    return e + bubbles.length * 0.4
  }

  return {
    waveH,
    bubbles,
    step,
    injectSlosh,
    spawnBubble,
    getEnergy,
    getFill: () => fill,
    getTilt: () => tiltAngle,
    setTargetFill: (v) => { targetFill = Math.max(0.06, Math.min(0.95, Number(v) || 0.06)) },
    setStreaming: (v) => { streaming = Boolean(v) },
    isStreaming: () => streaming,
  }
}

export function estimateDshContextTokens() {
  if (typeof document === 'undefined' || !document.body) return { tokens: 0, exact: false }
  try {
    // 1. Check lightweight explicit token counters only (never full-DOM class wildcard scans)
    const explicit = document.querySelectorAll('[data-testid*="token"], [data-testid*="context"]')
    for (let i = 0; i < explicit.length && i < 8; i++) {
      const txt = (explicit[i].textContent || '').trim()
      const km = /(\d+(?:\.\d+)?)\s*k\b/i.exec(txt)
      if (km) return { tokens: Math.round(parseFloat(km[1]) * 1000), exact: true }
    }
    // 2. Sample at most 32 markdown/article blocks instead of serializing all of <main>
    const blocks = document.querySelectorAll('article, .markdown-body')
    if (blocks.length > 0) {
      let chars = 0
      const limit = Math.min(blocks.length, 32)
      for (let i = 0; i < limit; i++) chars += (blocks[i].textContent || '').length
      if (blocks.length > limit) chars = Math.round((chars / limit) * blocks.length)
      return { tokens: Math.max(400, Math.round(chars / 2.6)), exact: false }
    }
    return { tokens: 600, exact: false }
  } catch {
    return { tokens: 600, exact: false }
  }
}

export function createLiquidVialController(store) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {} }
  }

  const phys = createShallowWaterVialPhysics(0.14)
  let hud = null
  let canvas = null
  let ctx = null
  let labelEl = null
  let rafId = 0
  let pollTimer = 0
  let lastFrameAt = 0
  let destroyed = false
  let blurred = false
  let lastTokens = 600

  const W = 26
  const H = 48

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const isEnabled = () => {
    const cfg = store.get()
    return Boolean(cfg.enabled && cfg.vialEnabled)
  }

  const formatK = (tokens) => {
    if (tokens >= 1000) return `${(tokens / 1000).toFixed(tokens >= 10000 ? 0 : 1)}K`
    return `${tokens}`
  }

  const ensureHud = () => {
    if (hud && hud.isConnected) return Boolean(ctx)
    const existing = document.getElementById(VIAL_HUD_ID)
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
    hud = document.createElement('div')
    hud.id = VIAL_HUD_ID
    hud.setAttribute('role', 'button')
    hud.setAttribute('aria-label', createTranslator(store.get().language).t('vialAriaLabel'))
    hud.addEventListener('click', () => {
      phys.injectSlosh((Math.random() > 0.5 ? 1 : -1) * 1.9)
      scheduleFrame()
    })

    canvas = document.createElement('canvas')
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    canvas.style.width = `${W}px`
    canvas.style.height = `${H}px`
    ctx = canvas.getContext ? canvas.getContext('2d') : null

    labelEl = document.createElement('div')
    labelEl.className = 'op-vial-label'
    labelEl.textContent = '0.6K'

    hud.appendChild(canvas)
    hud.appendChild(labelEl)
    document.body.appendChild(hud)
    return Boolean(ctx)
  }

  const pickLiquidColors = (fill) => {
    const cfg = store.get()
    if (fill > 0.82) return ['#F59E0B', '#EF4444', 'rgba(254, 215, 170, 0.85)']
    if (fill > 0.60) return ['#8B5CF6', '#6366F1', 'rgba(221, 214, 254, 0.85)']
    if (cfg.palette === 'warm') return ['#F0A37E', '#D97757', 'rgba(255, 237, 213, 0.85)']
    return ['#5CC6FC', '#3186FF', 'rgba(224, 242, 254, 0.90)']
  }

  const draw = () => {
    if (!ctx || !canvas) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)

    const padX = 4
    const padY = 3
    const tubeW = W - padX * 2
    const tubeH = H - padY * 2
    const rad = tubeW * 0.45

    ctx.save()
    ctx.beginPath()
    ctx.moveTo(padX + rad, padY)
    ctx.arcTo(padX + tubeW, padY, padX + tubeW, padY + tubeH, rad)
    ctx.arcTo(padX + tubeW, padY + tubeH, padX, padY + tubeH, rad)
    ctx.arcTo(padX, padY + tubeH, padX, padY, rad)
    ctx.arcTo(padX, padY, padX + tubeW, padY, rad)
    ctx.closePath()
    ctx.clip()

    const fill = phys.getFill()
    const tilt = phys.getTilt()
    const baseY = padY + tubeH * (1 - fill)
    const [topCol, botCol, meniscusCol] = pickLiquidColors(fill)

    const grad = ctx.createLinearGradient(0, baseY - 4, 0, padY + tubeH)
    grad.addColorStop(0, topCol)
    grad.addColorStop(1, botCol)

    ctx.beginPath()
    ctx.moveTo(padX - 2, padY + tubeH + 2)
    for (let i = 0; i < VIAL_NODES; i++) {
      const frac = i / (VIAL_NODES - 1)
      const x = padX + frac * tubeW
      const offsetX = (frac - 0.5) * tubeW
      const y = baseY + Math.tan(tilt) * offsetX + phys.waveH[i] * 0.42
      ctx.lineTo(x, y)
    }
    ctx.lineTo(padX + tubeW + 2, padY + tubeH + 2)
    ctx.closePath()
    ctx.fillStyle = grad
    ctx.fill()

    ctx.beginPath()
    for (let i = 0; i < VIAL_NODES; i++) {
      const frac = i / (VIAL_NODES - 1)
      const x = padX + frac * tubeW
      const offsetX = (frac - 0.5) * tubeW
      const y = baseY + Math.tan(tilt) * offsetX + phys.waveH[i] * 0.42
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = meniscusCol
    ctx.lineWidth = 1.2
    ctx.stroke()

    for (let i = 0; i < phys.bubbles.length; i++) {
      const b = phys.bubbles[i]
      ctx.beginPath()
      ctx.arc(padX + tubeW * (0.5 + b.nx * 0.4), padY + tubeH * b.ny, b.r, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255,255,255,${(b.alpha * 0.65).toFixed(2)})`
      ctx.fill()
    }
    ctx.restore()

    ctx.beginPath()
    ctx.moveTo(padX + rad, padY)
    ctx.arcTo(padX + tubeW, padY, padX + tubeW, padY + tubeH, rad)
    ctx.arcTo(padX + tubeW, padY + tubeH, padX, padY + tubeH, rad)
    ctx.arcTo(padX, padY + tubeH, padX, padY, rad)
    ctx.arcTo(padX, padY, padX + tubeW, padY, rad)
    ctx.closePath()
    ctx.strokeStyle = document.body.hasAttribute('data-ds-dark-theme')
      ? 'rgba(218,228,255,0.26)'
      : 'rgba(15,23,42,0.22)'
    ctx.lineWidth = 1.1
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(padX + 3, padY + 7)
    ctx.lineTo(padX + 3, padY + tubeH - 9)
    ctx.strokeStyle = 'rgba(255,255,255,0.34)'
    ctx.lineWidth = 1.1
    ctx.lineCap = 'round'
    ctx.stroke()
  }

  const cancelFrame = () => {
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    rafId = 0
  }

  const frame = (now) => {
    rafId = 0
    if (destroyed || document.hidden || blurred || !isEnabled()) return
    const dt = lastFrameAt ? (now - lastFrameAt) / 1000 : 1 / 60
    lastFrameAt = now
    if (!reducedMotion() && store.get().motionLevel !== 'off') phys.step(dt)
    draw()
    if (!reducedMotion() && store.get().motionLevel !== 'off' && (phys.isStreaming() || phys.getEnergy() > 0.08)) {
      rafId = requestAnimationFrame(frame)
    }
  }

  const scheduleFrame = () => {
    if (destroyed || rafId || document.hidden || blurred || !isEnabled()) return
    lastFrameAt = typeof performance !== 'undefined' ? performance.now() : Date.now()
    if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(frame)
  }

  const pollContext = () => {
    if (destroyed || !isEnabled() || document.hidden || blurred) return
    const cfg = store.get()
    const ceiling = (Number(cfg.vialCeilingK) || 200) * 1000
    const { tokens } = estimateDshContextTokens()
    const fill = Math.max(0.08, Math.min(0.95, tokens / ceiling))
    const activeStream = Boolean(document.querySelector('[data-chat-running]'))

    phys.setStreaming(activeStream)
    if (Math.abs(tokens - lastTokens) > 150) {
      phys.injectSlosh(tokens > lastTokens ? 0.55 : -0.4)
      lastTokens = tokens
    }
    phys.setTargetFill(fill)
    if (labelEl) labelEl.textContent = formatK(tokens)
    if (hud) {
      hud.title = createTranslator(cfg.language).t('pulseVialUsage')
        .replace('{used}', formatK(tokens))
        .replace('{max}', String(cfg.vialCeilingK))
    }
    scheduleFrame()
  }

  const sync = () => {
    if (destroyed) return
    if (!isEnabled()) {
      cancelFrame()
      if (hud) hud.style.display = 'none'
      return
    }
    ensureHud()
    if (hud) hud.style.display = 'flex'
    pollContext()
    draw()
  }

  const onInput = () => {
    if (!isEnabled()) return
    phys.injectSlosh(0.35)
    scheduleFrame()
  }

  const onVis = () => { if (document.hidden) cancelFrame(); else scheduleFrame() }
  const onBlur = () => { blurred = true; cancelFrame() }
  const onFocus = () => { blurred = false; scheduleFrame() }

  document.addEventListener('input', onInput, true)
  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  pollTimer = setInterval(pollContext, 6000)

  const unsub = store.subscribe(sync)
  sync()

  return {
    physics: phys,
    dispose() {
      destroyed = true
      cancelFrame()
      if (pollTimer) clearInterval(pollTimer)
      pollTimer = 0
      unsub()
      document.removeEventListener('input', onInput, true)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      if (hud && hud.parentNode) hud.parentNode.removeChild(hud)
      hud = null
      canvas = null
      ctx = null
      labelEl = null
    },
  }
}
