/**
 * Phase 4 — Free-Floating Pixel Mascots & `dsh-pet` Coexistence (`#dsh-prism-mascot-stage`)
 *
 * v1.0.2 (GPL-3.0-only):
 * - Auto-detects `PC2005-cloud/dsh-pet` via Cordis client service `ctx.get('petApi7340')`
 *   (zero network) and yields cleanly without adding any bounding/constraint box.
 * - Defaults to `mascot: 'off'` so `dsh-pet` works seamlessly out of the box.
 * - When built-in pixel mascots (`deepy` / `crab` / `quad`) are turned on, they float
 *   freely with ZERO constraint box and can be dragged anywhere on screen (position persisted).
 */

import { createTranslator } from '../../shared/i18n.js'

const MASCOT_STAGE_ID = 'dsh-prism-mascot-stage'
const MASCOT_POS_KEY = 'dsh.obsidianPrism.mascotPos.v1'
const MASCOT_PX = 2.5
const MASCOT_SPRITE_W = 16
const MASCOT_SPRITE_H = 10

const MASCOT_PALETTES = Object.freeze({
  deepy: Object.freeze({ '#': '#4e6fff', s: '#3450cf', o: '#141413', U: '#e5f0ff', X: '#38bdf8' }),
  crab: Object.freeze({ '#': '#d97757', s: '#bf684c', o: '#141413', U: '#f1cbbb', X: '#f6bd60' }),
  cat: Object.freeze({ '#': '#947fd6', s: '#735eb5', o: '#141413', U: '#d9cff6', X: '#cfe3ee' }),
  dragon: Object.freeze({ '#': '#d7dfef', s: '#95a1c2', o: '#1e1936', U: '#edf1fc', X: '#818ab2' }),
})

const MASCOT_SPRITES = Object.freeze({
  deepy: Object.freeze({
    open: [
      '.......XX.......',
      '.....X....X.....',
      '...##########...',
      '..############..',
      '.###o######o###.',
      '.###o######o###.',
      '################',
      '.##UUUUUUUUUU##.',
      '..ssUUUUUUUUss..',
      '....ssssssss....',
    ],
    blink: [
      '................',
      '................',
      '...##########...',
      '..############..',
      '.##############.',
      '.##oo######oo##.',
      '################',
      '.##UUUUUUUUUU##.',
      '..ssUUUUUUUUss..',
      '....ssssssss....',
    ],
    spout: [
      '.....X.XX.X.....',
      '......XXXX......',
      '...##########...',
      '..############..',
      '.###o######o###.',
      '.###o######o###.',
      '################',
      '.##UUUUUUUUUU##.',
      '..ssUUUUUUUUss..',
      '....ssssssss....',
    ],
  }),
  crab: Object.freeze({
    open: [
      '..############..',
      '..############..',
      '..##o######o##..',
      '..##o######o##..',
      '..############..',
      '################',
      '################',
      '..ss########ss..',
      '...s.s....s.s...',
      '...s.s....s.s...',
    ],
    blink: [
      '..############..',
      '..############..',
      '..############..',
      '..##oo####oo##..',
      '..############..',
      '################',
      '################',
      '..ss########ss..',
      '...s.s....s.s...',
      '...s.s....s.s...',
    ],
  }),
  cat: Object.freeze({
    open: [
      '..##........##..',
      '..####....####..',
      '..############..',
      '..##o######o##..',
      '..##o##UU##o##..',
      '..############..',
      '.###UUUUUUUU###.',
      '..ss########ss..',
      '...s.s....s.s...',
      '...s.s....s.s...',
    ],
    blink: [
      '..##........##..',
      '..####....####..',
      '..############..',
      '..############..',
      '..##oo#UU#oo##..',
      '..############..',
      '.###UUUUUUUU###.',
      '..ss########ss..',
      '...s.s....s.s...',
      '...s.s....s.s...',
    ],
  }),
  dragon: Object.freeze({
    open: [
      '..XX........XX..',
      '..####....####..',
      '.##############.',
      '..##o######o##..',
      '..##o######o##..',
      'X.############.X',
      'XX#UUUUUUUUUU#XX',
      '..ss########ss..',
      '...s.s....s.s...',
      '...s.s....s.s...',
    ],
    blink: [
      '..XX........XX..',
      '..####....####..',
      '.##############.',
      '..############..',
      '..##oo####oo##..',
      'X.############.X',
      'XX#UUUUUUUUUU#XX',
      '..ss########ss..',
      '...s.s....s.s...',
      '...s.s....s.s...',
    ],
  }),
})

export function getMascotRoster(mode) {
  if (mode === 'deepy') return ['deepy']
  if (mode === 'crab') return ['crab', 'cat']
  if (mode === 'quad') return ['deepy', 'crab', 'cat', 'dragon']
  return []
}

export function detectDshPetService(ctx) {
  try {
    if (ctx && typeof ctx.get === 'function' && ctx.get('petApi7340')) return true
  } catch {
    // ignore Cordis lookup errors
  }
  try {
    if (typeof document !== 'undefined' && document.querySelector('[id*="dsh-pet"], [data-dsh-pet]')) return true
  } catch {
    // ignore DOM lookup errors
  }
  return false
}

function loadSavedPos() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(MASCOT_POS_KEY) : null
    if (!raw) return null
    const p = JSON.parse(raw)
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) return { x: p.x, y: p.y }
  } catch {
    // ignore
  }
  return null
}

function savePos(x, y) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(MASCOT_POS_KEY, JSON.stringify({ x, y }))
  } catch {
    // ignore
  }
}

export function createPixelMascotsController(store, hostCtx = null) {
  if (typeof document === 'undefined' || !document.body) {
    return { isDshPetPresent: () => false, dispose() {} }
  }

  let stage = null
  let canvas = null
  let ctx = null
  let nextTimer = 0
  let destroyed = false
  let blurred = false
  let tick = 0
  let lastActivityAt = Date.now()
  let lastTypingAt = 0
  let hopUntil = 0
  let pos = loadSavedPos()
  let dragging = false
  let movedDuringDrag = false
  let dragOffX = 0
  let dragOffY = 0

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const isDshPetPresent = () => detectDshPetService(hostCtx)

  const batterySaverActive = () => document.documentElement?.getAttribute('data-dsh-prism-battery-saver') === '1'

  const isEnabled = () => {
    const cfg = store.get()
    if (!cfg.enabled || cfg.mascot === 'off' || batterySaverActive()) return false
    if (isDshPetPresent()) return false
    return getMascotRoster(cfg.mascot).length > 0
  }

  const resolveMood = (now) => {
    if (now < hopUntil) return 'hop'
    if (now - lastTypingAt < 1100) return 'typing'
    try {
      if (document.querySelector('[data-chat-running]')) return 'thinking'
    } catch { /* ignore */ }
    if (now - lastActivityAt > 45000) return 'sleeping'
    return 'idle'
  }

  const applyPosition = () => {
    if (!stage) return
    const w = canvas ? canvas.width : 46
    const h = canvas ? canvas.height : 33
    const vw = window.innerWidth || 1280
    const vh = window.innerHeight || 800
    if (!pos) {
      pos = { x: Math.max(12, vw - w - 72), y: Math.max(12, vh - h - 22) }
    }
    const clampedX = Math.max(4, Math.min(vw - w - 4, pos.x))
    const clampedY = Math.max(4, Math.min(vh - h - 4, pos.y))
    stage.style.left = `${Math.round(clampedX)}px`
    stage.style.top = `${Math.round(clampedY)}px`
  }

  const ensureStage = (rosterLen) => {
    const cellW = Math.round(MASCOT_SPRITE_W * MASCOT_PX)
    const cellH = Math.round(MASCOT_SPRITE_H * MASCOT_PX)
    const w = rosterLen * (cellW + 6)
    const h = cellH + 8
    if (!stage || !stage.isConnected) {
      const existing = document.getElementById(MASCOT_STAGE_ID)
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
      stage = document.createElement('div')
      stage.id = MASCOT_STAGE_ID
      stage.setAttribute('role', 'button')
      stage.setAttribute('aria-label', createTranslator(store.get().language).t('mascotStage'))

      stage.addEventListener('pointerdown', (ev) => {
        if (ev.button !== 0) return
        dragging = true
        movedDuringDrag = false
        const rect = stage.getBoundingClientRect ? stage.getBoundingClientRect() : { left: pos?.x || 0, top: pos?.y || 0 }
        dragOffX = ev.clientX - rect.left
        dragOffY = ev.clientY - rect.top
        if (typeof stage.setPointerCapture === 'function') {
          try { stage.setPointerCapture(ev.pointerId) } catch { /* ignore */ }
        }
      })

      stage.addEventListener('pointermove', (ev) => {
        if (!dragging) return
        movedDuringDrag = true
        pos = { x: ev.clientX - dragOffX, y: ev.clientY - dragOffY }
        applyPosition()
      })

      stage.addEventListener('pointerup', () => {
        if (!dragging) return
        dragging = false
        if (movedDuringDrag && pos) {
          savePos(Math.round(pos.x), Math.round(pos.y))
        } else {
          const now = Date.now()
          lastActivityAt = now
          hopUntil = now + 720
          scheduleNext(0)
        }
      })

      canvas = document.createElement('canvas')
      stage.appendChild(canvas)
      document.body.appendChild(stage)
      ctx = canvas.getContext ? canvas.getContext('2d') : null
    }
    if (canvas && (canvas.width !== w || canvas.height !== h)) {
      canvas.width = w
      canvas.height = h
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
    }
    applyPosition()
  }

  const drawSprite = (species, xOff, yOff, mood, isBlink) => {
    const pal = MASCOT_PALETTES[species] || MASCOT_PALETTES.deepy
    const set = MASCOT_SPRITES[species] || MASCOT_SPRITES.deepy
    let grid = isBlink ? set.blink : set.open
    if (species === 'deepy' && (mood === 'thinking' || mood === 'hop') && set.spout && (tick % 4 < 2)) {
      grid = set.spout
    }
    for (let r = 0; r < grid.length; r++) {
      const row = grid[r]
      for (let c = 0; c < row.length; c++) {
        const ch = row[c]
        if (ch === '.') continue
        const color = pal[ch]
        if (!color) continue
        ctx.fillStyle = color
        ctx.fillRect(Math.round(xOff + c * MASCOT_PX), Math.round(yOff + r * MASCOT_PX), Math.ceil(MASCOT_PX), Math.ceil(MASCOT_PX))
      }
    }
  }

  const clearTimers = () => {
    if (nextTimer) { clearTimeout(nextTimer); nextTimer = 0 }
  }

  const renderAndPlan = () => {
    nextTimer = 0
    if (destroyed || document.hidden || blurred || !isEnabled()) return
    const roster = getMascotRoster(store.get().mascot)
    ensureStage(roster.length)
    if (!ctx || !canvas) return

    const now = Date.now()
    const mood = resolveMood(now)
    const rm = reducedMotion() || store.get().motionLevel === 'off'
    const slotW = Math.round(MASCOT_SPRITE_W * MASCOT_PX) + 6
    const isBlink = mood === 'sleeping' || (mood === 'idle' && (tick % 2 === 1))

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    for (let i = 0; i < roster.length; i++) {
      let bob = 0
      if (!rm) {
        if (mood === 'hop') bob = -Math.round(Math.abs(Math.sin((tick + i) * 0.9)) * 6)
        else if (mood === 'typing') bob = (tick + i) % 2 === 0 ? -2 : 0
        else if (mood === 'thinking') bob = Math.round(Math.sin((tick + i * 2) * 0.5) * 2)
      }
      drawSprite(roster[i], i * slotW + 3, 6 + bob, mood, isBlink)
    }

    tick = (tick + 1) & 1023
    if (rm) return
    const delay = (mood === 'hop' || mood === 'typing' || mood === 'thinking')
      ? 160
      : (mood === 'sleeping' ? 8000 : (isBlink ? 180 : 3600))
    nextTimer = setTimeout(renderAndPlan, delay)
  }

  const scheduleNext = (delayMs = 0) => {
    clearTimers()
    if (destroyed || document.hidden || blurred || !isEnabled()) return
    nextTimer = setTimeout(renderAndPlan, delayMs)
  }

  const sync = () => {
    if (destroyed) return
    if (!isEnabled()) {
      clearTimers()
      if (stage) stage.style.display = 'none'
      return
    }
    const roster = getMascotRoster(store.get().mascot)
    ensureStage(roster.length)
    if (stage) stage.style.display = 'block'
    scheduleNext(0)
  }

  const onInput = () => {
    const now = Date.now()
    lastActivityAt = now
    lastTypingAt = now
    if (!destroyed && isEnabled()) scheduleNext(0)
  }

  const onResize = () => { if (stage && isEnabled()) applyPosition() }
  const onVis = () => { if (document.hidden) clearTimers(); else sync() }
  const onBlur = () => { blurred = true; clearTimers() }
  const onFocus = () => { blurred = false; sync() }
  const onBatterySaver = () => { if (blurred) clearTimers(); else sync() }

  document.addEventListener('input', onInput, true)
  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  window.addEventListener('resize', onResize, { passive: true })
  window.addEventListener('dsh-prism-battery-saver-change', onBatterySaver)

  const unsub = store.subscribe(sync)
  sync()

  return {
    isDshPetPresent,
    dispose() {
      destroyed = true
      clearTimers()
      unsub()
      document.removeEventListener('input', onInput, true)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('dsh-prism-battery-saver-change', onBatterySaver)
      if (stage && stage.parentNode) stage.parentNode.removeChild(stage)
      stage = null
      canvas = null
      ctx = null
    },
  }
}
