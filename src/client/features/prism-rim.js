/**
 * Phase 2 — Wave P3 Upstream Per-Box Optical Prism Rim (`prism-rim-canvas.js` parity)
 *
 * Faithful community port of upstream `prism-rim-canvas.js` + send caustic sweep trigger
 * for DeepSeek Harness:
 * - Mounts lightweight per-box `<canvas class="op-prism-rim-cv">` directly inside
 *   each target card (`[data-composer-card]`, `[data-trigger-menu]`, `[data-menu-popup]`,
 *   `[data-context-menu]`) so portaled menus (`z-index: 1100`) and composers each render
 *   at their own exact stacking context with zero z-index clipping or full-viewport GPU waste.
 * - Exact CSS Borders Level 4 `corner-shape: superellipse(K)` path alignment.
 * - 3-layer optical chromatic bloom (outer 4.2px glow + mid 1.85px spectral stroke
 *   + 1.15px incandescent white core + clipped inner specular light spill).
 * - Strictly pointer-driven optics (zero resting / phantom edge glow when pointer is away):
 *   floating menus only illuminate while the pointer actively hovers inside them, and the
 *   composer illuminates only on near-field pointer approach.
 * - Triggers upstream one-shot send caustic sweep (`data-op-caustic="1"`) on submit.
 */

const RIM_CV_CLASS = 'op-prism-rim-cv'
const RIM_CV_ATTR = 'data-op-prism-cv'
const RIM_SCROLL_PIN_ATTR = 'data-op-rim-scroll-pinned'
const RIM_CAMP_HTML_ATTR = 'data-dsh-prism-camp'
const RIM_CAUSTIC_ATTR = 'data-op-caustic'
const COMPOSER_GLASS_CLASS = 'op-composer-glass-bg'
const COMPOSER_GLASS_ATTR = 'data-op-glass-host'
const RIM_MENU_SEL = '[data-trigger-menu], [data-menu-popup]:not([data-op-mp-enhanced="1"]), [data-context-menu], [data-model-menu]:not([data-op-mp-enhanced="1"]), [role="menu"]:not([data-op-mp-enhanced="1"]), .wcu-composer-menu'
const RIM_TAKEOVER_SEL = '[data-question-key] > section, [data-plan-review-key] > section, [data-approval-key] > [class*="_card"]'

const RIM_VALID_CAMPS = new Set([
  'deepseek', 'claude', 'gemini', 'openai', 'qwen', 'xiaomi', 'kimi', 'zcode',
])

const RIM_MASCOT_CAMP_ALIASES = Object.freeze({
  crab: 'claude',
  clawd: 'claude',
  cat: 'gemini',
  dragon: 'openai',
  whale: 'deepseek',
  deepy: 'deepseek',
})

const RIM_MODEL_TRIGGER_SELECTORS = Object.freeze([
  '[data-slot="conversation.input.model"]',
  'button[style*="--dsh-model-anchor"]',
  '[data-composer-card] [class*="_model"] button',
  '[data-composer-card] [data-op-mp-trigger]',
  '[data-composer-card] [data-testid="model-selector-trigger"]',
])

const RIM_SILVER_PALETTE = Object.freeze({
  dark: Object.freeze({
    stops: Object.freeze([
      [0, '#FFFFFF'],
      [0.24, '#FFFFFF'],
      [0.54, '#E5EDF8'],
      [0.82, '#C7D3E3'],
      [1, 'rgba(199,211,227,0)'],
    ]),
    spill: Object.freeze(['255,255,255', '229,237,248']),
  }),
  light: Object.freeze({
    stops: Object.freeze([
      [0, '#64748B'],
      [0.28, '#94A3B8'],
      [0.62, '#CBD5E1'],
      [0.88, '#94A3B8'],
      [1, 'rgba(203,213,225,0)'],
    ]),
    spill: Object.freeze(['100,116,139', '148,163,184']),
  }),
})

const RIM_CAMP_PALETTES = Object.freeze({
  deepseek: Object.freeze({
    dark: Object.freeze({
      stops: Object.freeze([
        [0, 'rgba(240,247,255,0.96)'],
        [0.24, '#7CC4FF'],
        [0.54, '#4D6BFE'],
        [0.84, '#2948D6'],
        [1, 'rgba(41,72,214,0)'],
      ]),
      spill: Object.freeze(['147,197,253', '77,107,254']),
    }),
    light: Object.freeze({
      stops: Object.freeze([
        [0, '#2563EB'],
        [0.30, '#3B5BFF'],
        [0.64, '#1D4ED8'],
        [0.88, '#60A5FA'],
        [1, 'rgba(37,99,235,0)'],
      ]),
      spill: Object.freeze(['37,99,235', '59,91,255']),
    }),
  }),
  claude: Object.freeze({
    dark: Object.freeze({
      stops: Object.freeze([
        [0, 'rgba(255,246,238,0.96)'],
        [0.24, '#F6B89E'],
        [0.54, '#D97757'],
        [0.84, '#B85437'],
        [1, 'rgba(184,84,55,0)'],
      ]),
      spill: Object.freeze(['246,184,158', '217,119,87']),
    }),
    light: Object.freeze({
      stops: Object.freeze([
        [0, '#C25934'],
        [0.30, '#D97757'],
        [0.64, '#EA580C'],
        [0.88, '#F0A37E'],
        [1, 'rgba(194,89,52,0)'],
      ]),
      spill: Object.freeze(['194,89,52', '217,119,87']),
    }),
  }),
  gemini: Object.freeze({
    dark: Object.freeze({
      stops: Object.freeze([
        [0, 'rgba(245,243,255,0.96)'],
        [0.24, '#93C5FD'],
        [0.54, '#8B7CF6'],
        [0.84, '#4285F4'],
        [1, 'rgba(66,133,244,0)'],
      ]),
      spill: Object.freeze(['165,180,252', '139,124,246']),
    }),
    light: Object.freeze({
      stops: Object.freeze([
        [0, '#4F46E5'],
        [0.30, '#2563EB'],
        [0.64, '#7C3AED'],
        [0.88, '#60A5FA'],
        [1, 'rgba(79,70,229,0)'],
      ]),
      spill: Object.freeze(['79,70,229', '124,58,237']),
    }),
  }),
  openai: Object.freeze({
    dark: Object.freeze({
      stops: Object.freeze([
        [0, 'rgba(236,253,245,0.96)'],
        [0.24, '#6EE7B7'],
        [0.54, '#10A37F'],
        [0.84, '#059669'],
        [1, 'rgba(5,150,105,0)'],
      ]),
      spill: Object.freeze(['110,231,183', '16,163,127']),
    }),
    light: Object.freeze({
      stops: Object.freeze([
        [0, '#047857'],
        [0.30, '#059669'],
        [0.64, '#10A37F'],
        [0.88, '#34D399'],
        [1, 'rgba(5,150,105,0)'],
      ]),
      spill: Object.freeze(['5,150,105', '16,163,127']),
    }),
  }),
  qwen: Object.freeze({
    dark: Object.freeze({
      stops: Object.freeze([
        [0, 'rgba(245,243,255,0.96)'],
        [0.24, '#C4B5FD'],
        [0.54, '#7C5CFF'],
        [0.84, '#6366F1'],
        [1, 'rgba(99,102,241,0)'],
      ]),
      spill: Object.freeze(['196,181,253', '124,92,255']),
    }),
    light: Object.freeze({
      stops: Object.freeze([
        [0, '#6D28D9'],
        [0.30, '#7C3AED'],
        [0.64, '#4F46E5'],
        [0.88, '#A78BFA'],
        [1, 'rgba(109,40,217,0)'],
      ]),
      spill: Object.freeze(['109,40,217', '124,58,237']),
    }),
  }),
  xiaomi: Object.freeze({
    dark: Object.freeze({
      stops: Object.freeze([
        [0, 'rgba(255,247,237,0.96)'],
        [0.24, '#FDBA74'],
        [0.54, '#FF6900'],
        [0.84, '#EA580C'],
        [1, 'rgba(234,88,12,0)'],
      ]),
      spill: Object.freeze(['253,186,116', '255,105,0']),
    }),
    light: Object.freeze({
      stops: Object.freeze([
        [0, '#C2410C'],
        [0.30, '#EA580C'],
        [0.64, '#FF6900'],
        [0.88, '#FB923C'],
        [1, 'rgba(234,88,12,0)'],
      ]),
      spill: Object.freeze(['234,88,12', '255,105,0']),
    }),
  }),
  kimi: Object.freeze({
    dark: Object.freeze({
      stops: Object.freeze([
        [0, 'rgba(240,249,255,0.96)'],
        [0.24, '#BAE6FD'],
        [0.54, '#38BDF8'],
        [0.84, '#0284C7'],
        [1, 'rgba(2,132,199,0)'],
      ]),
      spill: Object.freeze(['186,230,253', '56,189,248']),
    }),
    light: Object.freeze({
      stops: Object.freeze([
        [0, '#0369A1'],
        [0.30, '#0284C7'],
        [0.64, '#0EA5E9'],
        [0.88, '#7DD3FC'],
        [1, 'rgba(2,132,199,0)'],
      ]),
      spill: Object.freeze(['2,132,199', '14,165,233']),
    }),
  }),
  zcode: Object.freeze({
    dark: Object.freeze({
      stops: Object.freeze([
        [0, 'rgba(238,242,255,0.96)'],
        [0.24, '#93C5FD'],
        [0.54, '#3B82F6'],
        [0.84, '#1D4ED8'],
        [1, 'rgba(29,78,216,0)'],
      ]),
      spill: Object.freeze(['147,197,253', '59,130,246']),
    }),
    light: Object.freeze({
      stops: Object.freeze([
        [0, '#1E40AF'],
        [0.30, '#2563EB'],
        [0.64, '#3B82F6'],
        [0.88, '#60A5FA'],
        [1, 'rgba(37,99,235,0)'],
      ]),
      spill: Object.freeze(['29,78,216', '37,99,235']),
    }),
  }),
})

const RIM_PALETTES = Object.freeze({
  default: Object.freeze({
    dark: [
      [0, 'rgba(255,255,255,0.96)'],
      [0.24, '#4285F4'],
      [0.50, '#9B72CB'],
      [0.74, '#EA4335'],
      [0.92, '#FBBC04'],
      [1, 'rgba(251,188,4,0)'],
    ],
    light: [
      [0, '#0EA5E9'],
      [0.24, '#2563EB'],
      [0.50, '#7C3AED'],
      [0.76, '#E11D48'],
      [0.92, '#D97706'],
      [1, 'rgba(217,119,6,0)'],
    ],
  }),
  warm: Object.freeze({
    dark: [
      [0, 'rgba(255,246,238,0.95)'],
      [0.26, '#F6BD60'],
      [0.54, '#F0A37E'],
      [0.82, '#D97757'],
      [1, 'rgba(217,119,87,0)'],
    ],
    light: [
      [0, '#F59E0B'],
      [0.26, '#D97706'],
      [0.56, '#EA580C'],
      [0.84, '#C25934'],
      [1, 'rgba(194,89,52,0)'],
    ],
  }),
  cobalt: Object.freeze({
    dark: [
      [0, 'rgba(240,249,255,0.96)'],
      [0.26, '#7CE2FF'],
      [0.56, '#4285F4'],
      [0.86, '#1B49B2'],
      [1, 'rgba(27,73,178,0)'],
    ],
    light: [
      [0, '#0EA5E9'],
      [0.26, '#0284C7'],
      [0.56, '#2563EB'],
      [0.86, '#4F46E5'],
      [1, 'rgba(79,70,229,0)'],
    ],
  }),
  iris: Object.freeze({
    dark: [
      [0, 'rgba(245,243,255,0.95)'],
      [0.26, '#DDD6FE'],
      [0.56, '#A58AF8'],
      [0.86, '#6D28D9'],
      [1, 'rgba(109,40,217,0)'],
    ],
    light: [
      [0, '#8B5CF6'],
      [0.26, '#7C3AED'],
      [0.56, '#9333EA'],
      [0.86, '#DB2777'],
      [1, 'rgba(219,39,119,0)'],
    ],
  }),
  amber: Object.freeze({
    dark: [
      [0, 'rgba(255,251,235,0.95)'],
      [0.26, '#FDE68A'],
      [0.56, '#F2B84B'],
      [0.86, '#D97706'],
      [1, 'rgba(217,119,6,0)'],
    ],
    light: [
      [0, '#F59E0B'],
      [0.26, '#D97706'],
      [0.56, '#EA580C'],
      [0.86, '#B45309'],
      [1, 'rgba(180,83,9,0)'],
    ],
  }),
  mono: Object.freeze({
    dark: [
      [0, 'rgba(248,250,252,0.92)'],
      [0.28, '#E2E8F0'],
      [0.60, '#94A3B8'],
      [0.88, '#64748B'],
      [1, 'rgba(100,116,139,0)'],
    ],
    light: [
      [0, '#334155'],
      [0.28, '#475569'],
      [0.60, '#64748B'],
      [0.88, '#94A3B8'],
      [1, 'rgba(148,163,184,0)'],
    ],
  }),
})

export function parseCornerShapeK(raw) {
  const s = String(raw || '').trim().toLowerCase()
  if (!s || s === 'round') return 1
  if (s === 'squircle') return 2
  if (s === 'bevel') return 0
  if (s === 'scoop') return -1
  if (s === 'square' || s === 'notch') return Infinity
  const m = s.match(/superellipse\(\s*([+-]?(?:\d+\.?\d*|\.\d+|infinity))\s*\)/i)
  if (m) {
    if (m[1].toLowerCase() === 'infinity') return Infinity
    const v = parseFloat(m[1])
    if (Number.isFinite(v)) return v
  }
  return 1
}

export function drawPrismRimRectPath(ctx, x, y, w, h, r, shapeOrSquircle = 1) {
  const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5))
  const K = typeof shapeOrSquircle === 'boolean'
    ? (shapeOrSquircle ? 2 : 1)
    : (typeof shapeOrSquircle === 'number' ? shapeOrSquircle : parseCornerShapeK(shapeOrSquircle))

  if (!Number.isFinite(K) || rad < 1) {
    ctx.beginPath()
    ctx.rect(x, y, w, h)
    return
  }
  if (Math.abs(K - 1) < 0.01) {
    ctx.beginPath()
    ctx.moveTo(x + rad, y)
    ctx.arcTo(x + w, y, x + w, y + h, rad)
    ctx.arcTo(x + w, y + h, x, y + h, rad)
    ctx.arcTo(x, y + h, x, y, rad)
    ctx.arcTo(x, y, x + w, y, rad)
    ctx.closePath()
    return
  }
  // Exact CSS Borders Level 4 `corner-shape: superellipse(K)`:
  //   |x/r|^n + |y/r|^n = 1  where  n = 2^K
  const n = Math.pow(2, K)
  const exp = n > 0 ? 2 / n : 1
  const segs = 24
  const halfPi = Math.PI * 0.5
  const arcCorner = (cx, cy, sx, sy, startFromY) => {
    for (let i = 0; i <= segs; i += 1) {
      const t = (i / segs) * halfPi
      const a = startFromY ? halfPi - t : t
      const px = cx + sx * rad * Math.pow(Math.max(0, Math.cos(a)), exp)
      const py = cy + sy * rad * Math.pow(Math.max(0, Math.sin(a)), exp)
      ctx.lineTo(px, py)
    }
  }
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.lineTo(x + w - rad, y)
  arcCorner(x + w - rad, y + rad, 1, -1, true)
  ctx.lineTo(x + w, y + h - rad)
  arcCorner(x + w - rad, y + h - rad, 1, 1, false)
  ctx.lineTo(x + rad, y + h)
  arcCorner(x + rad, y + h - rad, -1, 1, true)
  ctx.lineTo(x, y + rad)
  arcCorner(x + rad, y + rad, -1, -1, false)
  ctx.closePath()
}

export function resolvePrismRimProfile(cfg, dark = true) {
  const vivid = cfg?.prismRimIntensity === 'vivid'
  if (vivid) {
    return {
      intensity: 'vivid',
      composerReach: 144,
      menuRadius: 168,
      composerGain: dark ? 1.0 : 0.74,
      menuGain: dark ? 0.96 : 0.66,
      bloomWidth: dark ? 5.4 : 4.0,
      bloomAlpha: dark ? 0.58 : 0.38,
      midWidth: dark ? 2.1 : 1.75,
      midAlpha: dark ? 1.14 : 0.96,
      coreWidth: 1.3,
      spillAlpha: dark ? 0.15 : 0.095,
      spillMidAlpha: dark ? 0.045 : 0.032,
    }
  }
  return {
    intensity: 'subtle',
    composerReach: 120,
    menuRadius: 140,
    composerGain: dark ? 0.94 : 0.60,
    menuGain: dark ? 0.84 : 0.52,
    bloomWidth: dark ? 4.2 : 3.2,
    bloomAlpha: dark ? 0.42 : 0.26,
    midWidth: dark ? 1.85 : 1.55,
    midAlpha: dark ? 1.04 : 0.88,
    coreWidth: 1.15,
    spillAlpha: dark ? 0.11 : 0.068,
    spillMidAlpha: dark ? 0.03 : 0.022,
  }
}

export function computePrismRimScrollOffset(host) {
  if (!host || typeof host !== 'object') {
    return { x: 0, y: 0, w: 0, h: 0, scrollable: false }
  }
  const toNonNeg = (v) => {
    const n = Number(v)
    return Number.isFinite(n) && n > 0 ? n : 0
  }
  let rect = null
  try {
    if (typeof host.getBoundingClientRect === 'function') rect = host.getBoundingClientRect()
  } catch { rect = null }
  const rectW = toNonNeg(rect?.width)
  const rectH = toNonNeg(rect?.height)
  const clientW = toNonNeg(host.clientWidth)
  const clientH = toNonNeg(host.clientHeight)
  const w = clientW > 0 ? clientW : rectW
  const h = clientH > 0 ? clientH : rectH
  const scrollW = toNonNeg(host.scrollWidth)
  const scrollH = toNonNeg(host.scrollHeight)
  const rawX = Number(host.scrollLeft)
  const rawY = Number(host.scrollTop)
  const safeX = Number.isFinite(rawX) && rawX > 0 ? rawX : 0
  const safeY = Number.isFinite(rawY) && rawY > 0 ? rawY : 0
  const scrollable = (scrollH > h + 1) || (scrollW > w + 1) || safeY > 0.5 || safeX > 0.5
  if (!scrollable) {
    return { x: 0, y: 0, w, h, scrollable: false }
  }
  const maxX = scrollW > w ? (scrollW - w) : safeX
  const maxY = scrollH > h ? (scrollH - h) : safeY
  return {
    x: Math.max(0, Math.min(maxX, safeX)),
    y: Math.max(0, Math.min(maxY, safeY)),
    w,
    h,
    scrollable: true,
  }
}

function classifyPrismRimCampText(raw) {
  const text = String(raw || '').trim()
  if (!text) return ''
  const low = text.toLowerCase()
  if (RIM_VALID_CAMPS.has(low)) return low
  if (RIM_MASCOT_CAMP_ALIASES[low]) return RIM_MASCOT_CAMP_ALIASES[low]
  if (/\bclaude\b/i.test(text)) return 'claude'
  if (/\bdeepseek[\w-]*|\bds-v\d|深度求索/i.test(text)) return 'deepseek'
  if (/\b(?:xiaomi|mimo[\w-]*)\b|小米/i.test(text)) return 'xiaomi'
  if (/\b(?:qwen[\w-]*|qwq|tongyi)\b|通义|千问/i.test(text)) return 'qwen'
  if (/\b(?:kimi[\w-]*|moonshot)\b/i.test(text)) return 'kimi'
  if (/\b(?:glm[\w-]*|zhipu|chatglm[\w-]*|zcode|z\.ai)\b|智谱/i.test(text)) return 'zcode'
  if (/\b(?:gpt[\w.-]*|chatgpt|openai|codex|o[134](?:[\s_-]?(?:mini|pro|preview|high))?)\b/i.test(text)) return 'openai'
  if (/\b(?:gemini[\w.-]*|google|neon|carbon|helium|hydrogen)\b/i.test(text)) return 'gemini'
  if (/\b(?:sonnet|opus|haiku|fable|anthropic)\b/i.test(text)) return 'claude'
  if (/(?:^|[\s/:_-])(?:r1|v3(?:\.\d+)?|v4(?:\.\d+)?)(?:$|[\s/:_-])/i.test(text)) return 'deepseek'
  return ''
}

export function detectPrismModelCamp(doc, opts = {}) {
  const d = doc || (typeof document !== 'undefined' ? document : null)
  if (!d) return 'prism'

  const queryNodes = (sel) => {
    try {
      if (typeof d.querySelectorAll === 'function') return d.querySelectorAll(sel) || []
      if (typeof d.querySelector === 'function') {
        const hit = d.querySelector(sel)
        return hit ? [hit] : []
      }
    } catch { /* ignore */ }
    return []
  }

  const readNodeCamp = (node) => {
    if (!node) return ''
    const parts = [
      node.getAttribute?.('data-model'),
      node.getAttribute?.('data-model-id'),
      node.getAttribute?.('data-op-mp-brand'),
      node.getAttribute?.('data-camp'),
      node.getAttribute?.('aria-label'),
      node.getAttribute?.('title'),
      node.textContent,
    ]
    for (let i = 0; i < parts.length; i += 1) {
      const hit = classifyPrismRimCampText(parts[i])
      if (hit) return hit
    }
    return ''
  }

  for (let i = 0; i < RIM_MODEL_TRIGGER_SELECTORS.length; i += 1) {
    const nodes = queryNodes(RIM_MODEL_TRIGGER_SELECTORS[i])
    for (let j = 0; j < nodes.length; j += 1) {
      const camp = readNodeCamp(nodes[j])
      if (camp) return camp
    }
  }

  const cards = queryNodes('[data-composer-card]')
  for (let i = 0; i < cards.length; i += 1) {
    const card = cards[i]
    const attrCamp = classifyPrismRimCampText(
      card?.getAttribute?.('data-model')
      || card?.getAttribute?.('data-model-id')
      || card?.getAttribute?.('data-camp')
      || ''
    )
    if (attrCamp) return attrCamp
  }

  const mascotMarkers = queryNodes('[data-ag-cs-camp], #dsh-prism-mascot-stage[data-camp]')
  for (let i = 0; i < mascotMarkers.length; i += 1) {
    const m = mascotMarkers[i]
    const camp = classifyPrismRimCampText(m?.getAttribute?.('data-ag-cs-camp') || m?.getAttribute?.('data-camp') || '')
    if (camp) return camp
  }

  if (opts?.allowHtmlFallback !== false) {
    const htmlCamp = classifyPrismRimCampText(d.documentElement?.getAttribute?.(RIM_CAMP_HTML_ATTR) || '')
    if (htmlCamp) return htmlCamp
  }

  return 'prism'
}

export function resolvePrismRimPalette(cfg, dark = true, camp = 'prism') {
  const mode = dark ? 'dark' : 'light'
  const rawTone = String(cfg?.prismRimTone || 'prism')
  const tone = rawTone === 'silver' || rawTone === 'camp' ? rawTone : 'prism'
  const normCamp = RIM_VALID_CAMPS.has(String(camp || '').toLowerCase())
    ? String(camp).toLowerCase()
    : 'prism'

  if (tone === 'silver') {
    const pal = RIM_SILVER_PALETTE[mode]
    return {
      tone: 'silver',
      camp: normCamp,
      dark: Boolean(dark),
      stops: pal.stops,
      spill: pal.spill,
    }
  }

  if (tone === 'camp' && normCamp !== 'prism' && RIM_CAMP_PALETTES[normCamp]) {
    const pal = RIM_CAMP_PALETTES[normCamp][mode]
    return {
      tone: 'camp',
      camp: normCamp,
      dark: Boolean(dark),
      stops: pal.stops,
      spill: pal.spill,
    }
  }

  const toneKey = (cfg?.accentTone && cfg.accentTone !== 'follow')
    ? cfg.accentTone
    : ((cfg?.palette === 'warm' || (!dark && cfg?.palette === 'obsidian' && cfg?.lightPreset === 'alabaster')) ? 'warm' : 'default')
  const stops = (RIM_PALETTES[toneKey] || RIM_PALETTES.default)[mode]
  const spill = dark ? ['255,255,255', '214,228,255'] : ['59,130,246', '124,58,237']
  return {
    tone,
    camp: normCamp,
    dark: Boolean(dark),
    stops,
    spill,
  }
}

export function computeFocusRimAnchors(box) {
  const x = Number(box?.x) || 0
  const y = Number(box?.y) || 0
  const w = Math.max(120, Number(box?.w) || 0)
  const h = Math.max(40, Number(box?.h) || 0)
  return {
    top: {
      gx: x + w * 0.42,
      gy: y - 14,
      radius: Math.max(190, Math.min(340, w * 0.46)),
      alphaMul: 1,
    },
    bottom: {
      gx: x + w * 0.22,
      gy: y + h + 16,
      radius: Math.max(150, Math.min(260, w * 0.34)),
      alphaMul: 0.72,
    },
  }
}

export function createPrismRimController(store) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {} }
  }

  let rafId = 0
  let destroyed = false
  let blurred = false
  let hasAnyDrawn = false
  let ptrX = -9999
  let ptrY = -9999
  let lastDrawX = -9999
  let lastDrawY = -9999
  let ptrTarget = null
  let moveSeq = 0
  let boxesCache = []
  let boxesCacheAt = 0
  let boxesRectsDirty = true
  let boxResizeObs = null
  const observedBoxes = new Set()
  const path2dCache = new Map() // key -> Path2D (capped at 24)
  const getCachedRimPath = (rx, ry, rw, rh, rr, cornerK) => {
    if (typeof Path2D !== 'function') return null
    const key = `${rx}|${ry}|${rw}|${rh}|${rr}|${cornerK}`
    const hit = path2dCache.get(key)
    if (hit) return hit
    const p = new Path2D()
    drawPrismRimRectPath({
      beginPath() {},
      moveTo: (x, y) => p.moveTo(x, y),
      arcTo: (x1, y1, x2, y2, rad) => p.arcTo(x1, y1, x2, y2, rad),
      lineTo: (x, y) => p.lineTo(x, y),
      rect: (x, y, w, h) => p.rect(x, y, w, h),
      closePath: () => p.closePath(),
    }, rx, ry, rw, rh, rr, cornerK)
    if (path2dCache.size >= 24) path2dCache.clear()
    path2dCache.set(key, p)
    return p
  }
  const mountedCanvases = new Map() // el -> { cv, ctx, kind, drawn, onScroll, scrollPinned }
  const mountedGlassHosts = new Map() // cardEl -> glassDiv
  const causticTimers = new Map() // cardEl -> timerId
  const menuSeenMoveSeq = new WeakMap() // menuEl -> moveSeq when first observed
  const rimCardIds = new WeakMap()
  let nextRimCardId = 1
  let lastRimEventSig = '0'
  let campObs = null
  let campTimer = 0
  let currentCamp = 'prism'
  let lastCampScanAt = 0

  const fmtRimPx = (n) => (Number.isInteger(n) ? `${n}px` : `${Math.round(n * 100) / 100}px`)

  const setInlineImportant = (styleObj, prop, val) => {
    if (!styleObj) return
    if (typeof styleObj.setProperty === 'function') {
      styleObj.setProperty(prop, val, 'important')
    } else {
      styleObj[prop] = val
    }
  }

  const clearInlineProp = (styleObj, prop) => {
    if (!styleObj) return
    if (typeof styleObj.removeProperty === 'function') {
      styleObj.removeProperty(prop)
    } else {
      styleObj[prop] = ''
    }
  }

  const syncEntryScrollPin = (el, entry, precomputed = null) => {
    if (!el || !entry || !entry.cv) return { x: 0, y: 0, w: 0, h: 0, scrollable: false }
    const offset = precomputed || computePrismRimScrollOffset(el)
    const st = entry.cv.style
    if (offset.scrollable && offset.w > 0 && offset.h > 0) {
      entry.scrollPinned = true
      try { entry.cv.setAttribute(RIM_SCROLL_PIN_ATTR, '1') } catch { /* ignore */ }
      setInlineImportant(st, 'top', '0px')
      setInlineImportant(st, 'left', '0px')
      setInlineImportant(st, 'right', 'auto')
      setInlineImportant(st, 'bottom', 'auto')
      setInlineImportant(st, 'width', fmtRimPx(offset.w))
      setInlineImportant(st, 'height', fmtRimPx(offset.h))
      if (st) st.transform = `translate3d(${fmtRimPx(offset.x)}, ${fmtRimPx(offset.y)}, 0)`
    } else if (entry.scrollPinned) {
      entry.scrollPinned = false
      try { entry.cv.removeAttribute(RIM_SCROLL_PIN_ATTR) } catch { /* ignore */ }
      clearInlineProp(st, 'top')
      clearInlineProp(st, 'left')
      clearInlineProp(st, 'right')
      clearInlineProp(st, 'bottom')
      clearInlineProp(st, 'width')
      clearInlineProp(st, 'height')
      clearInlineProp(st, 'transform')
    }
    return offset
  }

  const needsCampSync = (cfg = store.get()) => Boolean(
    !destroyed && cfg && cfg.enabled && (cfg.prismRimTone === 'camp' || cfg.spinnerTone === 'camp')
  )

  const stopCampObserver = () => {
    if (campTimer) {
      clearTimeout(campTimer)
      campTimer = 0
    }
    if (campObs) {
      try { campObs.disconnect() } catch { /* ignore */ }
      campObs = null
    }
  }

  const syncModelCamp = () => {
    const cfg = store.get()
    const root = document.documentElement
    if (!needsCampSync(cfg)) {
      stopCampObserver()
      currentCamp = 'prism'
      if (root && typeof root.removeAttribute === 'function' && root.hasAttribute?.(RIM_CAMP_HTML_ATTR)) {
        try { root.removeAttribute(RIM_CAMP_HTML_ATTR) } catch { /* ignore */ }
      }
      return currentCamp
    }
    lastCampScanAt = typeof performance !== 'undefined' ? performance.now() : Date.now()
    const nextCamp = detectPrismModelCamp(document, { allowHtmlFallback: false })
    const changed = nextCamp !== currentCamp
    currentCamp = nextCamp
    if (root && typeof root.setAttribute === 'function' && root.getAttribute?.(RIM_CAMP_HTML_ATTR) !== nextCamp) {
      try { root.setAttribute(RIM_CAMP_HTML_ATTR, nextCamp) } catch { /* ignore */ }
    }
    if (!campObs && typeof MutationObserver === 'function' && document.body) {
      try {
        campObs = new MutationObserver(() => {
          if (destroyed || campTimer) return
          campTimer = setTimeout(() => {
            campTimer = 0
            if (destroyed) return
            const prev = currentCamp
            const updated = syncModelCamp()
            if (updated !== prev && ptrX >= -1000 && !blurred && !document.hidden && isEnabled()) {
              scheduleDraw()
            }
          }, 120)
        })
        campObs.observe(document.body, {
          childList: true,
          subtree: true,
          characterData: true,
          attributes: true,
          attributeFilter: ['data-model', 'data-model-id', 'data-op-mp-brand', 'data-ag-cs-camp', 'aria-label', 'title'],
        })
      } catch { campObs = null }
    }
    if (changed && ptrX >= -1000 && !blurred && !document.hidden && isEnabled()) {
      scheduleDraw()
    }
    return currentCamp
  }

  const rimCardKeyOf = (cardEl) => {
    if (!cardEl) return 0
    let id = rimCardIds.get(cardEl)
    if (!id) {
      id = nextRimCardId++
      rimCardIds.set(cardEl, id)
    }
    return id
  }

  const emitRimLight = (detail) => {
    const on = Boolean(detail && detail.active && detail.strength > 0.015)
    const sig = on
      ? `1|${rimCardKeyOf(detail.cardEl)}|${Math.round(detail.localX / 24)}|${Math.round(detail.strength * 6)}|${detail.toneKey}|${detail.intensity || 'subtle'}|${detail.dark ? 1 : 0}`
      : '0'
    if (sig === lastRimEventSig) return
    lastRimEventSig = sig
    try {
      if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('dsh-prism-rim-light', {
          detail: on ? detail : { active: false, localX: -9999, strength: 0, toneKey: 'default', intensity: 'subtle', dark: true },
        }))
      }
    } catch { /* ignore */ }
  }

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
    if (document.documentElement?.getAttribute('data-dsh-prism-battery-saver') === '1') return false
    if (reducedMotion()) return false
    return true
  }

  const isGlassBgEnabled = () => {
    const cfg = store.get()
    return Boolean(cfg && cfg.enabled && cfg.studioComposer)
  }

  let cyRimKey = ''
  let cyRimStops = null

  const resolveCyreneRimStops = (cfg, dark) => {
    const html = document.documentElement
    const hostDriven = cfg?.palette === 'host' || html?.getAttribute('data-dsh-prism-ext-theme-yield') === '1'
    if (!html || !hostDriven || html.getAttribute('data-cyrene') !== 'on') return null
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
      ? [[0, 'rgba(255,248,252,0.94)'], [0.30, a], [0.68, b], [1, 'rgba(255,255,255,0)']]
      : [[0, a], [0.46, b], [0.80, a], [1, 'rgba(255,255,255,0)']]
    return cyRimStops
  }

  let wpRimKey = ''
  let wpRimStops = null

  const resolveWallpaperRimStops = (cfg, dark) => {
    const html = document.documentElement
    if (!html) return null
    const yieldToExt = html.getAttribute('data-dsh-prism-ext-theme-yield') === '1'
      || (cfg?.palette === 'host' && html.getAttribute('data-dsh-prism-ext-theme') === '1')
    if (yieldToExt) return null
    if (html.getAttribute('data-dsh-prism-wallpaper') !== 'on') return null
    if (html.getAttribute('data-dsh-prism-wp-tint') !== '1' || html.getAttribute('data-dsh-prism-wp-brand') !== '1') return null
    const g0 = String(html.style?.getPropertyValue?.('--op-wp-glow-0') || html.style?.getPropertyValue?.('--op-wp-prism-0') || '').trim()
    const g1 = String(html.style?.getPropertyValue?.('--op-wp-glow-1') || html.style?.getPropertyValue?.('--op-wp-prism-1') || '').trim()
    const g2 = String(html.style?.getPropertyValue?.('--op-wp-glow-2') || html.style?.getPropertyValue?.('--op-wp-prism-2') || '').trim()
    const g3 = String(html.style?.getPropertyValue?.('--op-wp-glow-3') || html.style?.getPropertyValue?.('--op-wp-prism-3') || '').trim()
    if (!g0) return null
    const key = `${dark ? 'd' : 'l'}:${g0}:${g1}:${g2}:${g3}`
    if (key === wpRimKey && wpRimStops) return wpRimStops
    wpRimKey = key
    const c1 = g1 || g0
    const c2 = g2 || c1
    const c3 = g3 || c2
    wpRimStops = dark
      ? [[0, 'rgba(255,255,255,0.98)'], [0.10, g0], [0.34, c1], [0.60, c2], [0.85, c3], [1, 'rgba(255,255,255,0)']]
      : [[0, g0], [0.28, c1], [0.58, c2], [0.86, c3], [1, 'rgba(255,255,255,0)']]
    return wpRimStops
  }

  const toneKeyOf = (cfg, dark) => {
    if (cfg.accentTone && cfg.accentTone !== 'follow') return cfg.accentTone
    if (cfg.palette === 'warm' || (!dark && cfg.palette === 'obsidian' && cfg.lightPreset === 'alabaster')) return 'warm'
    return 'default'
  }

  const clearEntry = (entry) => {
    if (!entry) return
    if (entry.drawn && entry.ctx && entry.cv && entry.cv.width > 0 && entry.cv.height > 0) {
      try { entry.ctx.clearRect(0, 0, entry.cv.width, entry.cv.height) } catch { /* ignore */ }
    }
    entry.drawn = false
    if (entry.cv && entry.cv.style) entry.cv.style.display = 'none'
  }

  const removeEntry = (el, entry) => {
    if (entry) {
      if (entry.onScroll && el && typeof el.removeEventListener === 'function') {
        try { el.removeEventListener('scroll', entry.onScroll) } catch { /* ignore */ }
        entry.onScroll = null
      }
      clearEntry(entry)
      if (entry.cv && entry.cv.parentNode) {
        try { entry.cv.parentNode.removeChild(entry.cv) } catch { /* ignore */ }
      }
    }
    if (el && typeof el.removeAttribute === 'function') {
      try { el.removeAttribute(RIM_CV_ATTR) } catch { /* ignore */ }
    }
    mountedCanvases.delete(el)
  }

  const ensureBoxCanvas = (el, kind) => {
    if (!el || !el.isConnected) return null
    let entry = mountedCanvases.get(el)
    if (entry && entry.cv && entry.cv.parentNode === el) {
      entry.kind = kind
      return entry
    }
    if (entry) removeEntry(el, entry)
    // Remove any stale canvas on this host before mounting
    try {
      const existing = el.querySelector ? el.querySelector(`:scope > .${RIM_CV_CLASS}`) : null
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
    } catch { /* ignore */ }

    const cv = document.createElement('canvas')
    cv.className = RIM_CV_CLASS
    cv.setAttribute('aria-hidden', 'true')
    cv.setAttribute('data-op-rim-kind', kind)
    cv.style.display = 'none'
    try { el.appendChild(cv) } catch { return null }
    const ctx = typeof cv.getContext === 'function' ? cv.getContext('2d', { alpha: true }) : null
    if (!ctx) {
      try { cv.remove() } catch { /* ignore */ }
      return null
    }
    try { el.setAttribute(RIM_CV_ATTR, '1') } catch { /* ignore */ }
    entry = { cv, ctx, kind, drawn: false, w: 0, h: 0, dpr: 1, onScroll: null, scrollPinned: false }
    if (typeof el.addEventListener === 'function') {
      const onHostScroll = () => {
        if (destroyed) return
        syncEntryScrollPin(el, entry)
        if (entry.drawn && ptrX >= -1000 && !blurred && !document.hidden && isEnabled()) {
          scheduleDraw()
        }
      }
      try {
        el.addEventListener('scroll', onHostScroll, { passive: true })
        entry.onScroll = onHostScroll
      } catch { /* ignore */ }
    }
    mountedCanvases.set(el, entry)
    syncEntryScrollPin(el, entry)
    return entry
  }

  const clearAll = () => {
    for (const entry of mountedCanvases.values()) clearEntry(entry)
    hasAnyDrawn = false
    emitRimLight(null)
  }

  const ensureComposerGlassBg = (card) => {
    if (!card || !card.isConnected) return
    const existing = mountedGlassHosts.get(card)
    if (existing && existing.parentNode === card) return
    try {
      const stale = card.querySelector ? card.querySelector(`:scope > .${COMPOSER_GLASS_CLASS}`) : null
      if (stale && stale.parentNode) stale.parentNode.removeChild(stale)
    } catch { /* ignore */ }
    const bg = document.createElement('div')
    bg.className = COMPOSER_GLASS_CLASS
    bg.setAttribute('aria-hidden', 'true')
    try {
      card.insertBefore(bg, card.firstChild)
      card.setAttribute(COMPOSER_GLASS_ATTR, '1')
      mountedGlassHosts.set(card, bg)
    } catch { /* ignore */ }
  }

  const removeComposerGlassBg = (card, bg) => {
    if (bg && bg.parentNode) {
      try { bg.parentNode.removeChild(bg) } catch { /* ignore */ }
    }
    if (card && typeof card.removeAttribute === 'function') {
      try { card.removeAttribute(COMPOSER_GLASS_ATTR) } catch { /* ignore */ }
    }
    mountedGlassHosts.delete(card)
  }

  let lastGlassSyncAt = 0
  const syncAllComposerGlassBgs = () => {
    lastGlassSyncAt = typeof performance !== 'undefined' ? performance.now() : Date.now()
    const cfg = store.get()
    if (destroyed || !cfg.enabled || !cfg.studioComposer) {
      for (const [card, bg] of [...mountedGlassHosts.entries()]) removeComposerGlassBg(card, bg)
      return
    }
    const cards = document.querySelectorAll('[data-composer-card]')
    const live = new Set()
    for (let i = 0; i < cards.length; i += 1) {
      const c = cards[i]
      if (!c || !c.isConnected) continue
      live.add(c)
      ensureComposerGlassBg(c)
    }
    for (const [card, bg] of [...mountedGlassHosts.entries()]) {
      if (!live.has(card)) removeComposerGlassBg(card, bg)
    }
  }

  const pruneDetached = (keepEls) => {
    for (const [el, entry] of [...mountedCanvases.entries()]) {
      if (!el || !el.isConnected || (keepEls && !keepEls.has(el))) {
        removeEntry(el, entry)
      }
    }
    for (const [card, bg] of [...mountedGlassHosts.entries()]) {
      if (!card || !card.isConnected) removeComposerGlassBg(card, bg)
    }
  }

  const readBoxStyle = (el, fallbackRadius) => {
    let r = fallbackRadius
    let cornerK = 1
    let borderW = 0
    let hidden = false
    try {
      if (typeof getComputedStyle === 'function') {
        const cs = getComputedStyle(el)
        if (cs) {
          hidden = cs.display === 'none'
            || cs.visibility === 'hidden'
            || cs.pointerEvents === 'none'
            || (cs.opacity !== '' && cs.opacity !== undefined && parseFloat(cs.opacity) === 0)
          const parsed = parseFloat(cs.borderTopLeftRadius)
          if (Number.isFinite(parsed) && parsed >= 0) r = parsed
          const bw = parseFloat(cs.borderTopWidth)
          if (Number.isFinite(bw) && bw > 0) borderW = bw
          let shape = String(cs.cornerShape || cs.getPropertyValue?.('corner-shape') || '').trim().toLowerCase()
          if (!shape && typeof CSS !== 'undefined' && CSS.supports?.('corner-shape', 'superellipse(1.5)')) {
            shape = String(getComputedStyle(document.documentElement)?.getPropertyValue?.('--dsw-corner-shape') || '').trim().toLowerCase()
          }
          cornerK = parseCornerShapeK(shape)
        }
      }
    } catch { /* fallback to default radius */ }
    return { r, cornerK, borderW, hidden }
  }

  let boxesRectsAt = 0

  const collectTargetBoxes = (now) => {
    if (now - boxesCacheAt < 400 && boxesCache.length > 0) {
      const needRectRefresh = boxesRectsDirty || (now - boxesRectsAt >= 90)
      let allConnected = true
      for (let i = 0; i < boxesCache.length; i++) {
        const b = boxesCache[i]
        const el = b.el
        if (!el || !el.isConnected || el.hidden || el.offsetWidth === 0 || el.offsetHeight === 0) {
          allConnected = false
          break
        }
        if (needRectRefresh) {
          const rect = el.getBoundingClientRect()
          if (rect.width < 120 || rect.height < 36) {
            allConnected = false
            break
          }
          b.x = rect.left
          b.y = rect.top
          b.w = rect.width
          b.h = rect.height
        }
      }
      if (allConnected) {
        if (needRectRefresh) {
          boxesRectsDirty = false
          boxesRectsAt = now
        }
        return boxesCache
      }
    }
    boxesCacheAt = now
    boxesRectsAt = now
    boxesRectsDirty = false
    const seen = new Set()
    const next = []

    const addBox = (el, fallbackRadius, kind) => {
      if (!el || seen.has(el) || !el.isConnected || el.hidden || !el.getBoundingClientRect) return
      if (kind === 'composer' && typeof el.closest === 'function') {
        const rightPanel = el.closest('[data-sidebar-right-panel]')
        if (rightPanel && !el.closest('[data-dockkit-float]') && !rightPanel.hasAttribute?.('data-sidebar-right-open')) return
      }
      seen.add(el)
      const rect = el.getBoundingClientRect()
      if (rect.width < 120 || rect.height < 36) return
      if (rect.bottom < 0 || rect.top > (window.innerHeight || 900)) return
      const { r, cornerK, borderW, hidden } = readBoxStyle(el, fallbackRadius)
      if (hidden) return
      if (kind === 'menu' && !menuSeenMoveSeq.has(el)) {
        menuSeenMoveSeq.set(el, moveSeq)
      }
      next.push({ el, kind, x: rect.left, y: rect.top, w: rect.width, h: rect.height, r, cornerK, borderW })
    }

    const cards = document.querySelectorAll('[data-composer-card]')
    const seats = cards.length > 0 ? cards : document.querySelectorAll('div:is([class$="_seat"], [class*="_seat_"], [class*="_seat "])')
    const glassOn = isGlassBgEnabled()
    for (let i = 0; i < seats.length && next.length < 3; i++) {
      addBox(seats[i], 16, 'composer')
      if (cards.length > 0 && glassOn) ensureComposerGlassBg(seats[i])
    }

    const takeovers = document.querySelectorAll(RIM_TAKEOVER_SEL)
    for (let i = 0; i < takeovers.length && next.length < 4; i++) {
      addBox(takeovers[i], 14, 'takeover')
    }

    const popups = document.querySelectorAll(RIM_MENU_SEL)
    for (let i = 0; i < popups.length && next.length < 5; i++) {
      const popup = popups[i]
      if (next.some((b) => b.kind === 'menu' && typeof b.el?.contains === 'function' && b.el.contains(popup))) {
        continue
      }
      addBox(popup, 14, 'menu')
    }

    boxesCache = next
    const nextEls = new Set(next.map((b) => b.el))
    pruneDetached(nextEls)

    if (typeof ResizeObserver === 'function') {
      if (!boxResizeObs) {
        try {
          boxResizeObs = new ResizeObserver(() => {
            boxesRectsDirty = true
            if (!destroyed && !blurred && !document.hidden && hasAnyDrawn && ptrX >= -1000) {
              scheduleDraw()
            }
          })
        } catch { boxResizeObs = null }
      }
      if (boxResizeObs) {
        for (const oldEl of observedBoxes) {
          if (!nextEls.has(oldEl)) {
            try { boxResizeObs.unobserve(oldEl) } catch { /* ignore */ }
            observedBoxes.delete(oldEl)
          }
        }
        for (const el of nextEls) {
          if (!observedBoxes.has(el)) {
            try { boxResizeObs.observe(el); observedBoxes.add(el) } catch { /* ignore */ }
          }
        }
      }
    }
    return boxesCache
  }

  const paintLayeredPrismStroke = (ctx, pad, w, h, r, cornerK, borderW, lx, ly, radius, strength, stops, dark, withInnerSpill, profile, spill = null) => {
    if (strength < 0.02) return
    const p = profile || resolvePrismRimProfile(null, dark)
    const lwMid = p.midWidth
    const inset = pad > 0 ? 1 : (borderW > 0 ? Math.min(lwMid * 0.5, borderW * 0.5) : 0.75)
    const rx = inset
    const ry = inset
    const rw = Math.max(2, w + pad * 2 - inset * 2)
    const rh = Math.max(2, h + pad * 2 - inset * 2)
    const rr = Math.max(0, r - (pad > 0 ? 0 : 0.5))
    const gx = lx + pad
    const gy = ly + pad

    const cachedPath = getCachedRimPath(rx, ry, rw, rh, rr, cornerK)

    // Layer 0: Subtle clipped inner specular light spill
    if (withInnerSpill && typeof ctx.clip === 'function' && typeof ctx.fillRect === 'function') {
      const spillR = radius * 0.36
      const spillInner = (spill && spill[0]) || (dark ? '255,255,255' : '59,130,246')
      const spillMid = (spill && spill[1]) || (dark ? '214,228,255' : '124,58,237')
      ctx.save()
      if (cachedPath) ctx.clip(cachedPath)
      else {
        drawPrismRimRectPath(ctx, rx, ry, rw, rh, rr, cornerK)
        ctx.clip()
      }
      const spillGrad = ctx.createRadialGradient(gx, gy, 0, gx, gy, spillR)
      spillGrad.addColorStop(0, `rgba(${spillInner},${(p.spillAlpha * strength).toFixed(4)})`)
      spillGrad.addColorStop(0.55, `rgba(${spillMid},${(p.spillMidAlpha * strength).toFixed(4)})`)
      spillGrad.addColorStop(1, `rgba(${spillInner},0)`)
      ctx.fillStyle = spillGrad
      ctx.fillRect(rx, ry, rw, rh)
      ctx.restore()
    }

    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, radius)
    for (let s = 0; s < stops.length; s++) grad.addColorStop(stops[s][0], stops[s][1])

    ctx.save()
    if (!cachedPath) drawPrismRimRectPath(ctx, rx, ry, rw, rh, rr, cornerK)
    // Layer 1: Wide outer chromatic bloom (upstream 4.2px subtle / 5.4px vivid)
    ctx.strokeStyle = grad
    ctx.lineWidth = p.bloomWidth
    ctx.globalAlpha = Math.min(1, strength * p.bloomAlpha)
    if (cachedPath) ctx.stroke(cachedPath)
    else ctx.stroke()

    // Layer 2: Crisp mid spectral rim (upstream 1.85px subtle / 2.1px vivid)
    ctx.lineWidth = lwMid
    ctx.globalAlpha = Math.min(1, strength * p.midAlpha)
    if (cachedPath) ctx.stroke(cachedPath)
    else ctx.stroke()

    // Layer 3: Razor-sharp incandescent white specular core (upstream 1.15px subtle / 1.3px vivid)
    if (dark) {
      const coreR = radius * 0.54
      const coreGrad = ctx.createRadialGradient(gx, gy, 0, gx, gy, coreR)
      coreGrad.addColorStop(0, 'rgba(255,255,255,0.98)')
      coreGrad.addColorStop(0.26, 'rgba(250,253,255,0.88)')
      coreGrad.addColorStop(0.58, 'rgba(255,255,255,0.30)')
      coreGrad.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.strokeStyle = coreGrad
      ctx.lineWidth = p.coreWidth
      ctx.globalAlpha = Math.min(1, strength)
      if (cachedPath) ctx.stroke(cachedPath)
      else ctx.stroke()
    }
    ctx.restore()
  }

  const isPointerInBox = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h

  const isTargetInside = (el, target) => {
    if (!el || !target) return false
    if (el === target) return true
    if (typeof el.contains === 'function') {
      try { return Boolean(el.contains(target)) } catch { /* ignore */ }
    }
    return false
  }

  const isMenuHovered = (b) => {
    if (!isPointerInBox(b, ptrX, ptrY)) return false
    const hasElementTarget = Boolean(
      ptrTarget
      && ptrTarget !== document
      && ptrTarget !== document.documentElement
      && ptrTarget !== document.body,
    )
    if (hasElementTarget) return isTargetInside(b.el, ptrTarget)
    const seenAt = menuSeenMoveSeq.get(b.el)
    return seenAt !== undefined && moveSeq > seenAt
  }

  const isPointerOnForeignChrome = (target, composerEl = null) => {
    if (!target || typeof target.closest !== 'function') return false
    try {
      if (target.closest('[class*="_sidebarCol"], #dsh-prism-overview-card, [data-conversation-header-corner], [data-op-ag-utilities="1"]')) {
        return true
      }
      const targetDock = target.closest('[data-dockkit-pane], [data-dockkit-float]')
      const boxDock = composerEl && typeof composerEl.closest === 'function'
        ? composerEl.closest('[data-dockkit-pane], [data-dockkit-float]')
        : null
      if (targetDock !== boxDock) return true
      return false
    } catch {
      return false
    }
  }

  const draw = () => {
    rafId = 0
    if (destroyed || document.hidden || blurred || !isEnabled()) {
      clearAll()
      return
    }
    if ((typeof window !== 'undefined' && window.__dshPrismModelMenuOpen) || document.querySelector('[data-op-mp-enhanced="1"]')) {
      clearAll()
      return
    }

    if (ptrTarget && ptrTarget.isConnected === false) ptrTarget = null
    const ptrActive = ptrX >= -1000 && ptrY >= -1000
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now()
    const boxes = collectTargetBoxes(now)
    if (boxes.length === 0 || !ptrActive) {
      clearAll()
      return
    }

    const cfg = store.get()
    const dark = isDark()
    const profile = resolvePrismRimProfile(cfg, dark)
    const toneKey = toneKeyOf(cfg, dark)
    const rimTone = cfg.prismRimTone === 'silver' || cfg.prismRimTone === 'camp' ? cfg.prismRimTone : 'prism'
    if (needsCampSync(cfg) && now - lastCampScanAt >= 400) syncModelCamp()
    const resolvedPal = resolvePrismRimPalette(cfg, dark, currentCamp)
    const stops = rimTone === 'prism'
      ? (resolveCyreneRimStops(cfg, dark) || resolveWallpaperRimStops(cfg, dark) || resolvedPal.stops)
      : resolvedPal.stops
    const spill = resolvedPal.spill
    const composerReach = profile.composerReach
    const menuRadius = profile.menuRadius
    const dpr = Math.max(1, Math.min(1.5, Number(window.devicePixelRatio) || 1))

    lastDrawX = ptrX
    lastDrawY = ptrY

    let hoveredMenuEl = null
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i]
      if (b.kind === 'menu' && isMenuHovered(b)) {
        hoveredMenuEl = b.el
        break
      }
    }

    let anyLit = false
    let emittedComposer = false

    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i]
      const isComposer = b.kind === 'composer'
      const isTakeover = b.kind === 'takeover'
      const isMenu = b.kind === 'menu'

      let ptrStrength = 0
      let strokeRadius = composerReach
      if (isMenu) {
        if (b.el === hoveredMenuEl) {
          ptrStrength = profile.menuGain
          strokeRadius = menuRadius
        }
      } else if ((isComposer || isTakeover) && !hoveredMenuEl && !isPointerOnForeignChrome(ptrTarget, b.el)) {
        const cx = Math.max(b.x, Math.min(ptrX, b.x + b.w))
        const cy = Math.max(b.y, Math.min(ptrY, b.y + b.h))
        const dist = Math.hypot(ptrX - cx, ptrY - cy)
        if (dist <= composerReach) {
          ptrStrength = Math.pow(1 - dist / composerReach, 1.75) * profile.composerGain
        }
      }

      if (ptrStrength < 0.025) {
        const existing = mountedCanvases.get(b.el)
        if (existing) clearEntry(existing)
        continue
      }

      const entry = ensureBoxCanvas(b.el, b.kind)
      if (!entry) continue

      const scrollOffset = syncEntryScrollPin(b.el, entry)
      const pad = isComposer ? 1 : 0
      const frameW = scrollOffset.scrollable && scrollOffset.w > 0 ? scrollOffset.w : b.w
      const frameH = scrollOffset.scrollable && scrollOffset.h > 0 ? scrollOffset.h : b.h
      const cssW = Math.max(4, frameW + pad * 2)
      const cssH = Math.max(4, frameH + pad * 2)
      const pxW = Math.max(4, Math.round(cssW * dpr))
      const pxH = Math.max(4, Math.round(cssH * dpr))

      if (entry.cv.width !== pxW || entry.cv.height !== pxH) {
        entry.cv.width = pxW
        entry.cv.height = pxH
      }
      if (entry.cv.style.display === 'none') {
        entry.cv.style.display = 'block'
      }

      const ctx = entry.ctx
      if (typeof ctx.setTransform === 'function') ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cssW, cssH)
      entry.drawn = true
      anyLit = true

      paintLayeredPrismStroke(
        ctx, pad, frameW, frameH, b.r, b.cornerK, b.borderW,
        ptrX - b.x, ptrY - b.y, strokeRadius,
        ptrStrength, stops, dark, true, profile, spill,
      )
      if (isComposer && !emittedComposer) {
        emittedComposer = true
        emitRimLight({ active: true, localX: ptrX - b.x, strength: ptrStrength, toneKey, intensity: profile.intensity, dark, cardEl: b.el })
      }
    }

    hasAnyDrawn = anyLit
    if (!emittedComposer) emitRimLight(null)
  }

  const triggerComposerCaustic = (card) => {
    if (destroyed || !card || !card.isConnected || !isEnabled()) return
    const prev = causticTimers.get(card)
    if (prev) clearTimeout(prev)
    try {
      card.removeAttribute(RIM_CAUSTIC_ATTR)
      // Force single reflow only on explicit submit event to retrigger keyframe
      void card.offsetWidth
      card.setAttribute(RIM_CAUSTIC_ATTR, '1')
    } catch { /* ignore */ }
    const tid = setTimeout(() => {
      causticTimers.delete(card)
      if (card && card.isConnected) {
        try { card.removeAttribute(RIM_CAUSTIC_ATTR) } catch { /* ignore */ }
      }
    }, 920)
    causticTimers.set(card, tid)
  }

  let postActionTimer = 0
  const schedulePostActionScan = () => {
    const rimOn = isEnabled()
    const glassOn = isGlassBgEnabled()
    const campOn = needsCampSync()
    if (destroyed || (!rimOn && !glassOn && !campOn)) return
    if (postActionTimer) clearTimeout(postActionTimer)
    postActionTimer = setTimeout(() => {
      postActionTimer = 0
      if (destroyed) return
      const rimNow = isEnabled()
      const glassNow = isGlassBgEnabled()
      const campNow = needsCampSync()
      if (campNow) syncModelCamp()
      if (!rimNow && !glassNow) return
      invalidateCache()
      syncAllComposerGlassBgs()
      if (!rimNow) {
        pruneDetached(null)
        clearAll()
        return
      }
      if (ptrX >= -1000 && !blurred && !document.hidden) {
        scheduleDraw()
      } else {
        pruneDetached(null)
        clearAll()
      }
    }, 36)
  }

  const onDocumentClick = (ev) => {
    if (destroyed) return
    const rimOn = isEnabled()
    if (rimOn || isGlassBgEnabled() || needsCampSync()) schedulePostActionScan()
    if (!rimOn) return
    const target = ev?.target
    if (!target || typeof target.closest !== 'function') return
    const btn = target.closest('[data-composer-card] button[class*="_primary"]:not(:disabled)')
    if (!btn) return
    const label = String(btn.getAttribute('aria-label') || '')
    if (/停止|中断|stop|cancel/i.test(label)) return
    const card = btn.closest('[data-composer-card]')
    if (card) triggerComposerCaustic(card)
  }

  const isComposerEditorTarget = (target) => {
    if (!target || target.nodeType !== 1) return false
    if (typeof target.closest === 'function' && target.closest('button, [role="button"], a[href]')) return false
    const tag = String(target.tagName || '').toUpperCase()
    if (tag === 'TEXTAREA') return true
    if (tag === 'INPUT') {
      const type = String(target.type || target.getAttribute?.('type') || 'text').toLowerCase()
      return !/^(?:button|submit|reset|checkbox|radio|file|hidden|image|range|color)$/.test(type)
    }
    if (target.isContentEditable) return true
    const ce = target.getAttribute?.('contenteditable')
    if (ce === '' || ce === 'true' || ce === 'plaintext-only') return true
    if (typeof target.closest === 'function') {
      return Boolean(target.closest('[data-composer-input], textarea, [contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"], [role="textbox"]'))
    }
    return false
  }

  const hasOpenTriggerMenu = (card) => {
    const isVisibleMenu = (el) => {
      if (!el || el.isConnected === false || el.hidden) return false
      if (el.getAttribute?.('aria-hidden') === 'true' || el.getAttribute?.('data-state') === 'closed') return false
      if (el.style?.display === 'none' || el.style?.visibility === 'hidden') return false
      if (el.closest?.('[hidden], [inert], [aria-hidden="true"]')) return false
      return true
    }
    const checkList = (nodes) => {
      if (!nodes) return false
      for (let i = 0; i < nodes.length; i += 1) {
        if (isVisibleMenu(nodes[i])) return true
      }
      return false
    }
    try {
      if (card && typeof card.querySelectorAll === 'function') {
        if (checkList(card.querySelectorAll('[data-trigger-menu], [role="listbox"], [data-testid="slash-command-menu"]'))) return true
      }
      if (typeof document.querySelectorAll === 'function') {
        if (checkList(document.querySelectorAll('[data-trigger-menu], [role="listbox"], [data-testid="slash-command-menu"]'))) return true
      }
    } catch { /* ignore */ }
    return false
  }

  const onDocumentKeyDown = (ev) => {
    if (destroyed) return
    if (ev && (ev.key === '/' || ev.key === '@' || ev.key === 'Escape')) {
      schedulePostActionScan()
    }
    if (!isEnabled()) return
    if (!ev || ev.defaultPrevented || ev.key !== 'Enter' || ev.shiftKey || ev.ctrlKey || ev.altKey || ev.metaKey || ev.isComposing || ev.keyCode === 229) return
    const rawTarget = ev.target
    const target = rawTarget && rawTarget.nodeType === 3 ? rawTarget.parentElement : rawTarget
    if (!target || typeof target.closest !== 'function') return
    if (!isComposerEditorTarget(target)) return
    const card = target.closest('[data-composer-card]') || target.closest('div:is([class$="_seat"], [class*="_seat_"], [class*="_seat "])')
    if (!card) return
    if (hasOpenTriggerMenu(card)) return
    const editable = target.closest('[data-composer-input], textarea, input, [contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"], [role="textbox"]') || target
    const text = (typeof editable.value === 'string' ? editable.value : String(editable.textContent || '')).trim()
    if (!text) return
    triggerComposerCaustic(card)
  }

  const scheduleDraw = () => {
    if (destroyed || rafId || document.hidden || blurred || !isEnabled()) return
    if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(draw)
  }

  const invalidateCache = () => {
    boxesCacheAt = 0
    boxesCache = []
  }

  const resetPointer = () => {
    ptrX = -9999
    ptrY = -9999
    lastDrawX = -9999
    lastDrawY = -9999
    ptrTarget = null
  }

  const onScrollOrLayout = (ev) => {
    const tgt = ev && ev.target
    if (tgt && mountedCanvases.has(tgt)) {
      syncEntryScrollPin(tgt, mountedCanvases.get(tgt))
    }
    if (tgt && tgt !== document && tgt !== window && boxesCache.length > 0 && typeof tgt.contains === 'function') {
      let affectsTracked = false
      for (let i = 0; i < boxesCache.length; i++) {
        const b = boxesCache[i]
        const el = b.el
        if (b.kind === 'menu' || (el && (el === tgt || tgt.contains(el)))) {
          affectsTracked = true
          break
        }
      }
      if (!affectsTracked) return
    }
    boxesRectsDirty = true
    boxesRectsAt = 0
    invalidateCache()
    if (isGlassBgEnabled()) {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now()
      if (now - lastGlassSyncAt > 200) syncAllComposerGlassBgs()
    }
    if (!blurred && !document.hidden && ptrX >= -1000) scheduleDraw()
  }

  const onPointerMove = (ev) => {
    if (!isEnabled()) {
      if (hasAnyDrawn) clearAll()
      return
    }
    if (typeof window !== 'undefined' && window.__dshPrismModelMenuOpen) {
      if (hasAnyDrawn) clearAll()
      return
    }
    const nextTarget = ev && ev.target && typeof ev.target === 'object' ? ev.target : null
    const dx = ev.clientX - lastDrawX
    const dy = ev.clientY - lastDrawY
    if (dx * dx + dy * dy < 4 && nextTarget === ptrTarget) return
    ptrX = ev.clientX
    ptrY = ev.clientY
    ptrTarget = nextTarget
    moveSeq += 1
    if (nextTarget && typeof nextTarget.closest === 'function') {
      try {
        const dynamicHost = nextTarget.closest(RIM_MENU_SEL) || nextTarget.closest(RIM_TAKEOVER_SEL)
        if (dynamicHost && !boxesCache.some((b) => b.el === dynamicHost)) {
          invalidateCache()
        }
      } catch { /* ignore */ }
    }
    scheduleDraw()
  }

  const onPointerLeave = () => {
    resetPointer()
    clearAll()
  }

  const onDocMouseOut = (ev) => {
    if (!ev || ev.relatedTarget == null) onPointerLeave()
  }

  const onFocusChange = () => {
    invalidateCache()
    syncAllComposerGlassBgs()
    if (needsCampSync()) syncModelCamp()
    if (!isEnabled()) {
      clearAll()
      return
    }
    if (ptrX >= -1000 && !blurred && !document.hidden) {
      scheduleDraw()
    } else if (hasAnyDrawn) {
      clearAll()
    }
  }

  const onResize = () => {
    if (isGlassBgEnabled()) syncAllComposerGlassBgs()
    onScrollOrLayout()
  }
  const onBlur = () => { blurred = true; resetPointer(); clearAll() }
  const onFocus = () => { blurred = false; syncAllComposerGlassBgs() }
  const onVis = () => { if (document.hidden) { resetPointer(); clearAll() } else syncAllComposerGlassBgs() }
  const onBatterySaver = () => {
    syncAllComposerGlassBgs()
    if (!isEnabled()) clearAll()
    else onFocusChange()
  }

  document.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('pointerleave', onPointerLeave, { passive: true })
  document.addEventListener('pointercancel', onPointerLeave, { passive: true })
  document.addEventListener('mouseout', onDocMouseOut, { passive: true })
  document.addEventListener('focusin', onFocusChange, { passive: true })
  document.addEventListener('focusout', onFocusChange, { passive: true })
  document.addEventListener('click', onDocumentClick, { capture: true, passive: true })
  document.addEventListener('keydown', onDocumentKeyDown, { capture: true, passive: true })
  if (document.documentElement) {
    document.documentElement.addEventListener('mouseleave', onPointerLeave, { passive: true })
  }
  window.addEventListener('scroll', onScrollOrLayout, { capture: true, passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  window.addEventListener('dsh-prism-battery-saver-change', onBatterySaver)
  document.addEventListener('visibilitychange', onVis)

  const unsub = store.subscribe(() => {
    invalidateCache()
    syncAllComposerGlassBgs()
    syncModelCamp()
    if (!isEnabled()) clearAll()
    else if (ptrX >= -1000 && !blurred && !document.hidden) scheduleDraw()
    else if (hasAnyDrawn) clearAll()
  })

  syncAllComposerGlassBgs()
  syncModelCamp()

  return {
    dispose() {
      destroyed = true
      unsub()
      stopCampObserver()
      currentCamp = 'prism'
      if (document.documentElement && typeof document.documentElement.removeAttribute === 'function') {
        try { document.documentElement.removeAttribute(RIM_CAMP_HTML_ATTR) } catch { /* ignore */ }
      }
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
      rafId = 0
      if (postActionTimer) {
        clearTimeout(postActionTimer)
        postActionTimer = 0
      }
      for (const [card, tid] of causticTimers.entries()) {
        clearTimeout(tid)
        if (card && card.isConnected) {
          try { card.removeAttribute(RIM_CAUSTIC_ATTR) } catch { /* ignore */ }
        }
      }
      causticTimers.clear()
      for (const [el, entry] of [...mountedCanvases.entries()]) {
        removeEntry(el, entry)
      }
      mountedCanvases.clear()
      for (const [card, bg] of [...mountedGlassHosts.entries()]) {
        removeComposerGlassBg(card, bg)
      }
      mountedGlassHosts.clear()
      hasAnyDrawn = false
      resetPointer()
      emitRimLight(null)
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('pointercancel', onPointerLeave)
      document.removeEventListener('mouseout', onDocMouseOut)
      document.removeEventListener('focusin', onFocusChange)
      document.removeEventListener('focusout', onFocusChange)
      document.removeEventListener('click', onDocumentClick, true)
      document.removeEventListener('keydown', onDocumentKeyDown, true)
      if (document.documentElement) {
        document.documentElement.removeEventListener('mouseleave', onPointerLeave)
      }
      window.removeEventListener('scroll', onScrollOrLayout, true)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('dsh-prism-battery-saver-change', onBatterySaver)
      document.removeEventListener('visibilitychange', onVis)
      if (boxResizeObs) {
        try { boxResizeObs.disconnect() } catch { /* ignore */ }
        boxResizeObs = null
      }
      observedBoxes.clear()
      boxesCache = []
    },
  }
}
