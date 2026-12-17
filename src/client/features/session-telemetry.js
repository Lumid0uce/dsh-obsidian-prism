/**
 * Phase 5+: Obsidian Prism Context Vial & Session Telemetry HUD for DSH.
 *
 * Mirrors Antigravity Obsidian Prism's `pulse-vial-bridge.js` & `home-studio-panel.js`:
 *   - Inline compact smoked-glass telemetry pill in DSH's `conversation.input.right`
 *     toolbar (mini liquid fill bar + live context % + throughput / cache hit)
 *   - Clicking opens a smoked-glass popover floating cleanly above the composer:
 *       Tab 1 ("当前上下文"):
 *         • 24-node physical shallow-water glass vial canvas (toggleable `实体试管` / `极简长条`,
 *           click/drag-to-slosh, rising micro-bubbles, 0fps idle sleep)
 *         • Real DSH `contextPressure` & `contextBreakdown` 3-segment stacked bar
 *           (System & Rules / Messages / Tool Output) with 85% auto-compact threshold
 *         • One-click `/compact` insert/copy action
 *         • 4 real-data KPI tiles (Billed Tokens, Cache Hit Rate, Turns/Speed, Free Window)
 *         • Literary book token equivalent (`《道德经》`/`《三体》`/`《红楼梦》`…)
 *       Tab 2 ("全部会话统计"):
 *         • Cross-session usage rollup across DSH's `sessions.list` with range filter
 *           (`全部` / `30天` / `7天` / `今天`), global cache hit rate, book equivalent,
 *           and clickable top sessions list (`uiWorkspace.openSession`)
 *
 * Security & performance invariants:
 *   - No raw HTML string injection (pure createElement / createElementNS)
 *   - Zero `:has()` selectors, `corner-shape: round` safe
 *   - 100% fail-open via non-blocking Cordis `ctx.inject(['slots', 'sessions'], ...)`
 */
import { createTranslator } from '../../shared/i18n.js'
import { estimateDshContextTokens } from './liquid-vial.js'
import { mountPhysicalWaterVial } from './vial-core.js'

const VIAL_MODE_STORAGE_KEY = 'dsh.obsidianPrism.vialMode.v1'
const CACHE_MODE_STORAGE_KEY = 'dsh.obsidianPrism.cacheMode.v1'
const POPOVER_ID = 'dsh-prism-pulse-popover'

const BOOK_SCALE = Object.freeze([
  { tokens: 7607, zh: '《道德经》', en: 'Tao Te Ching' },
  { tokens: 27557, zh: '《变形记》', en: 'Metamorphosis' },
  { tokens: 39000, zh: '《动物农场》', en: 'Animal Farm' },
  { tokens: 65763, zh: '《了不起的盖茨比》', en: 'The Great Gatsby' },
  { tokens: 100000, zh: '《哈利·波特与魔法石》', en: 'Harry Potter & the Philosopher’s Stone' },
  { tokens: 136278, zh: '《一九八四》', en: 'Nineteen Eighty-Four' },
  { tokens: 202000, zh: '《三体》', en: 'The Three-Body Problem' },
  { tokens: 307000, zh: '《三体Ⅱ·黑暗森林》', en: 'The Dark Forest' },
  { tokens: 638009, zh: '《三国演义》', en: 'Romance of the Three Kingdoms' },
  { tokens: 783200, zh: '《西游记》', en: 'Journey to the West' },
  { tokens: 903956, zh: '《红楼梦》', en: 'Dream of the Red Chamber' },
  { tokens: 1409000, zh: '《哈利·波特》全集', en: 'the Harry Potter series' },
])

export function formatCompactTokens(n) {
  if (!Number.isFinite(n) || n < 0) return '—'
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(n >= 1e5 ? 0 : 1).replace(/\.0$/, '')}k`
  return String(Math.round(n))
}

export function pickBookEquivalent(tokens, locale = 'zh-CN') {
  if (!Number.isFinite(tokens) || tokens < 3500) return ''
  let chosen = BOOK_SCALE[0]
  for (let i = 0; i < BOOK_SCALE.length; i += 1) {
    if (tokens >= BOOK_SCALE[i].tokens * 0.9) chosen = BOOK_SCALE[i]
  }
  const ratio = tokens / chosen.tokens
  const countStr = ratio >= 10
    ? String(Math.round(ratio))
    : ratio.toFixed(1).replace(/\.0$/, '')
  if (locale === 'en') {
    return `Equivalent to ~${countStr}× ${chosen.en}`
  }
  return `累计用量约等于 ${countStr} 本${chosen.zh}`
}

function toFiniteNonNeg(v) {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null
}

export function extractSessionMetrics(row, fallbackCeilingK = 200) {
  const fallbackWindow = (Number(fallbackCeilingK) || 200) * 1000
  const proj = row && typeof row === 'object' ? (row.projectionValues || row.projections || null) : null
  const cp = proj && typeof proj.contextPressure === 'object' ? proj.contextPressure : null
  const cb = proj && typeof proj.contextBreakdown === 'object' ? proj.contextBreakdown : null
  const tu = proj && typeof proj.tokenUsage === 'object' ? proj.tokenUsage : null
  const tl = proj && typeof proj.contextTimeline === 'object' ? proj.contextTimeline : null
  const ss = proj && typeof proj.sessionStats === 'object' ? proj.sessionStats : null

  const contextWindow = toFiniteNonNeg(cp?.contextWindow) || fallbackWindow
  let usedTokens = toFiniteNonNeg(cp?.projectedTokens)
  if (usedTokens === null) usedTokens = toFiniteNonNeg(cp?.pressureTokens)

  const sysTok = toFiniteNonNeg(cb?.systemTokens)
  const msgTok = toFiniteNonNeg(cb?.messageTokens)
  const toolTok = toFiniteNonNeg(cb?.toolsTokens)
  const hasExactBreakdown = sysTok !== null && msgTok !== null && toolTok !== null

  if (usedTokens === null && hasExactBreakdown) {
    usedTokens = sysTok + msgTok + toolTok
  }

  let exact = usedTokens !== null
  if (usedTokens === null) {
    usedTokens = 0
  }

  const usedFraction = contextWindow > 0
    ? Math.max(0, Math.min(1, usedTokens / contextWindow))
    : 0

  let breakdown
  if (hasExactBreakdown && contextWindow > 0) {
    breakdown = [
      { key: 'system', tokens: sysTok, ratio: Math.min(1, sysTok / contextWindow) },
      { key: 'messages', tokens: msgTok, ratio: Math.min(1, msgTok / contextWindow) },
      { key: 'tools', tokens: toolTok, ratio: Math.min(1, toolTok / contextWindow) },
    ]
  } else {
    // Proportional fallback matching Obsidian Prism's `computeLayerRatios`
    const sRatio = usedFraction > 0
      ? Math.min(usedFraction * 0.34, Math.max(0.02, Math.min(0.12, 14000 / contextWindow)))
      : 0
    const rem = Math.max(0, usedFraction - sRatio)
    const tRatio = rem * 0.28
    const mRatio = Math.max(0, rem - tRatio)
    breakdown = [
      { key: 'system', tokens: Math.round(sRatio * contextWindow), ratio: sRatio },
      { key: 'messages', tokens: Math.round(mRatio * contextWindow), ratio: mRatio },
      { key: 'tools', tokens: Math.round(tRatio * contextWindow), ratio: tRatio },
    ]
  }

  const uncachedIn = toFiniteNonNeg(tu?.uncachedInputTokens) || 0
  const outputTokens = toFiniteNonNeg(tu?.outputTokens) || 0
  const cacheRead = toFiniteNonNeg(tu?.cacheReadTokens) || 0
  const cacheWrite = toFiniteNonNeg(tu?.cacheWriteTokens) || 0
  const inputTotal = uncachedIn + cacheRead + cacheWrite
  const billedTotal = inputTotal + outputTokens
  const cacheHitRate = inputTotal > 0 ? cacheRead / inputTotal : null

  // Latest-turn cache hit rate from contextTimeline.requests (upstream v1.0.9 #365)
  let latestCacheHitRate = null
  let latestCacheRead = 0
  if (Array.isArray(tl?.requests) && tl.requests.length > 0) {
    for (let i = tl.requests.length - 1; i >= 0; i -= 1) {
      const req = tl.requests[i]
      if (!req || typeof req !== 'object') continue
      const u = req.usage || req.tokenUsage || req
      const rRead = toFiniteNonNeg(u.cacheReadTokens ?? u.cache_read_input_tokens)
      const rUncached = toFiniteNonNeg(u.uncachedInputTokens ?? u.inputTokens ?? u.input_tokens)
      const rWrite = toFiniteNonNeg(u.cacheWriteTokens ?? u.cache_creation_input_tokens) || 0
      if (rRead !== null || rUncached !== null) {
        const tot = (rRead || 0) + (rUncached || 0) + rWrite
        if (tot > 0) {
          latestCacheRead = rRead || 0
          latestCacheHitRate = latestCacheRead / tot
          break
        }
      }
    }
  }

  const turns = toFiniteNonNeg(ss?.turns)
    ?? toFiniteNonNeg(tl?.counts?.turns)
  const steps = toFiniteNonNeg(ss?.steps)
    ?? toFiniteNonNeg(tl?.counts?.steps)
    ?? (Array.isArray(tl?.requests) ? tl.requests.length : null)

  let tps = null
  const decodeMs = toFiniteNonNeg(ss?.decodeMs)
  const decodeTokens = toFiniteNonNeg(ss?.decodeTokens)
  if (decodeMs && decodeMs > 50 && decodeTokens && decodeTokens > 0) {
    tps = decodeTokens / (decodeMs / 1000)
  } else {
    const modelMs = toFiniteNonNeg(tl?.timing?.modelMs)
    if (modelMs && modelMs > 100 && outputTokens > 0) {
      tps = outputTokens / (modelMs / 1000)
    }
  }

  const ttftRawMs = toFiniteNonNeg(ss?.ttftMs)
  const ttftSteps = toFiniteNonNeg(ss?.ttftSteps)
  const ttftMs = (ttftRawMs !== null && ttftSteps && ttftSteps > 0)
    ? (ttftRawMs / ttftSteps)
    : null
  const llmMs = toFiniteNonNeg(ss?.llmMs) || 0
  const toolMs = toFiniteNonNeg(ss?.toolMs) || 0

  return {
    exact,
    title: String(row?.displayTitle || row?.title || '').trim(),
    running: Boolean(row?.running),
    updatedAt: toFiniteNonNeg(row?.updatedAt) || 0,
    usedTokens,
    contextWindow,
    usedFraction,
    freeTokens: Math.max(0, contextWindow - usedTokens),
    breakdown,
    billedTotal,
    inputTotal,
    outputTokens,
    cacheRead,
    cacheHitRate,
    latestCacheRead,
    latestCacheHitRate,
    turns,
    steps,
    tps,
    ttftMs,
    llmMs,
    toolMs,
    model: typeof tl?.model === 'string' ? tl.model : '',
  }
}

export function aggregateAllSessions(byId, rangeDays = 0, nowMs = Date.now()) {
  const rows = []
  const cutoff = rangeDays > 0 ? nowMs - rangeDays * 86400000 : 0
  if (byId && typeof byId === 'object') {
    const keys = Object.keys(byId)
    for (let i = 0; i < keys.length; i += 1) {
      const id = keys[i]
      const raw = byId[id]
      if (!raw || typeof raw !== 'object' || raw.blank === true) continue
      const m = extractSessionMetrics(raw)
      if (cutoff > 0 && m.updatedAt > 0 && m.updatedAt < cutoff) continue
      rows.push({ id, ...m })
    }
  }

  let totalBilled = 0
  let totalInput = 0
  let totalOutput = 0
  let totalCacheRead = 0
  let activeCount = 0

  for (let i = 0; i < rows.length; i += 1) {
    const r = rows[i]
    totalBilled += r.billedTotal
    totalInput += r.inputTotal
    totalOutput += r.outputTokens
    totalCacheRead += r.cacheRead
    if (r.running) activeCount += 1
  }

  rows.sort((a, b) => (b.billedTotal - a.billedTotal) || (b.updatedAt - a.updatedAt))

  return {
    sessionCount: rows.length,
    activeCount,
    totalBilled,
    totalInput,
    totalOutput,
    totalCacheRead,
    cacheHitRate: totalInput > 0 ? totalCacheRead / totalInput : null,
    topSessions: rows.slice(0, 12),
  }
}

export function findNativeFooterStrip(composerEl) {
  if (!composerEl || composerEl.nodeType !== 1) return null
  const STAT_RE = /(?:tok\/s|\btok(?:ens?)?\b|缓存(?:命中)?|cache|轮\s*(?:·\s*)?\d+\s*步|\bturns?\b|\bsteps?\b|\d+(?:\.\d+)?\s*%)/i
  const isCandidate = (node) => {
    if (!node || node.nodeType !== 1 || node === composerEl) return false
    if (node.getAttribute && node.getAttribute('data-composer-card') !== null) return false
    if (node.id === POPOVER_ID) return false
    const text = (node.textContent || '').replace(/\s+/g, ' ').trim()
    if (!text || text.length > 220) return false
    const hasOfficialStat = Boolean(node.querySelector && node.querySelector('[data-composer-stat]'))
    if (!hasOfficialStat && !STAT_RE.test(text)) return false
    if (node.querySelector && node.querySelector('textarea, [contenteditable="true"], article, [data-composer-card]')) return false
    return true
  }

  // 0. DSH 0.3.0+ official `[data-composer-dock]` directly beneath `[data-composer-card]`
  const parent = composerEl.parentElement
  if (parent && typeof parent.querySelector === 'function') {
    const dock = parent.querySelector('[data-composer-dock]')
    if (dock && isCandidate(dock)) return dock
  }

  // 1. Walk up to 5 ancestor levels from `[data-composer-card]` checking following siblings
  let cur = composerEl
  for (let depth = 0; depth < 5 && cur; depth += 1) {
    let sib = cur.nextElementSibling
    while (sib) {
      if (isCandidate(sib)) return sib
      sib = sib.nextElementSibling
    }
    cur = cur.parentElement
  }

  // 2. Geometric fallback: locate a compact stats strip directly beneath the composer card
  if (typeof composerEl.getBoundingClientRect === 'function') {
    try {
      const cr = composerEl.getBoundingClientRect()
      if (cr && cr.bottom > 0) {
        const scope = (composerEl.parentElement && composerEl.parentElement.parentElement && composerEl.parentElement.parentElement.parentElement)
          || (composerEl.parentElement && composerEl.parentElement.parentElement)
          || composerEl.parentElement
        if (scope && typeof scope.querySelectorAll === 'function') {
          const els = scope.querySelectorAll('div, footer, section')
          let best = null
          let bestSpan = 0
          for (let i = 0; i < els.length; i += 1) {
            const el = els[i]
            if (!isCandidate(el)) continue
            if (typeof el.getBoundingClientRect !== 'function') continue
            const r = el.getBoundingClientRect()
            if (!r || r.height <= 0 || r.height > 54) continue
            if (r.top < cr.bottom - 10 || r.top > cr.bottom + 84) continue
            if (r.width > bestSpan) {
              bestSpan = r.width
              best = el
            }
          }
          if (best) return best
        }
      }
    } catch { /* non-fatal */ }
  }
  return null
}

export function parseComposerStatusFallback(composerEl, footerEl = null) {
  const out = { turns: null, steps: null, tps: null, billedTotal: null, cacheHitRate: null, pct: null }
  const target = footerEl || (composerEl ? (composerEl.parentElement || composerEl) : null)
  if (!target) return out
  try {
    const text = (target.textContent || '').replace(/\s+/g, ' ')
    const turnMatch = /(\d+)\s*(?:轮|turns?)\s*(?:·\s*)?(\d+)\s*(?:步|steps?)/i.exec(text)
    if (turnMatch) {
      out.turns = Number(turnMatch[1])
      out.steps = Number(turnMatch[2])
    }
    const tpsMatch = /(\d+(?:\.\d+)?)\s*tok\/s/i.exec(text)
    if (tpsMatch) out.tps = parseFloat(tpsMatch[1])

    const tokMatch = /(\d+(?:\.\d+)?)\s*([kKmM])\s*tok(?:ens?)?\b/i.exec(text)
    if (tokMatch) {
      const val = parseFloat(tokMatch[1])
      out.billedTotal = Math.round(val * (tokMatch[2].toLowerCase() === 'm' ? 1e6 : 1e3))
    }
    const cacheMatch = /(?:缓存(?:命中)?\s*|cache(?:\s*hit)?[^0-9]{0,8})(\d+(?:\.\d+)?)\s*%/i.exec(text)
    if (cacheMatch) out.cacheHitRate = Math.min(1, parseFloat(cacheMatch[1]) / 100)

    // Extract trailing context percentage (avoid matching the cache hit percentage)
    const stripped = text.replace(/(?:缓存(?:命中)?\s*|cache(?:\s*hit)?[^0-9]{0,8})\d+(?:\.\d+)?\s*%/gi, '')
    const pctMatch = /(\d+(?:\.\d+)?)\s*%/.exec(stripped)
    if (pctMatch) out.pct = Math.max(0, Math.min(1, parseFloat(pctMatch[1]) / 100))
  } catch { /* ignore */ }
  return out
}

function loadSavedVialMode() {
  try {
    const v = typeof localStorage !== 'undefined' ? localStorage.getItem(VIAL_MODE_STORAGE_KEY) : null
    return v === 'bar' ? 'bar' : 'vial'
  } catch {
    return 'vial'
  }
}

function saveVialMode(mode) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(VIAL_MODE_STORAGE_KEY, mode)
  } catch { /* ignore */ }
}

function insertCompactIntoComposer(doc, composerEl) {
  const cmd = '/compact'
  let inserted = false
  try {
    const scope = composerEl || doc
    const editor = scope.querySelector('[data-composer-input][contenteditable="true"], textarea, [contenteditable="true"]')
      || doc.querySelector('[data-composer-input][contenteditable="true"], textarea, [contenteditable="true"]')
    if (editor) {
      if (typeof editor.focus === 'function') editor.focus()
      if (editor.tagName === 'TEXTAREA' || editor.tagName === 'INPUT') {
        editor.value = cmd
        editor.dispatchEvent(new Event('input', { bubbles: true }))
        inserted = true
      } else if (typeof doc.execCommand === 'function' && doc.execCommand('insertText', false, cmd)) {
        inserted = true
      }
    }
  } catch { /* ignore */ }
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(cmd).catch(() => {})
    }
  } catch { /* ignore */ }
  return inserted
}

/**
 * Mounts the Obsidian Prism Context Vial & Session Telemetry HUD into DSH's
 * `conversation.input.right` slot via non-blocking Cordis sub-injection.
 */
function formatWallMs(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return '—'
  if (ms < 1000) return `${Math.round(ms)}ms`
  const sec = ms / 1000
  if (sec < 60) return `${sec.toFixed(1)}s`
  const m = Math.floor(sec / 60)
  const r = Math.round(sec % 60)
  return `${m}m${r}s`
}

function renderSpeedSparklinePoints(samples, w = 220, h = 28) {
  if (!Array.isArray(samples) || samples.length === 0) return { line: '', area: '' }
  const vals = samples.length === 1 ? [samples[0], samples[0]] : samples
  const maxV = Math.max(1, ...vals)
  const minV = Math.min(...vals) * 0.65
  const span = Math.max(1, maxV - minV)
  const pts = vals.map((v, idx) => {
    const x = (idx / (vals.length - 1)) * (w - 4) + 2
    const y = h - 3 - ((v - minV) / span) * (h - 6)
    return [Number(x.toFixed(1)), Number(y.toFixed(1))]
  })
  const line = pts.map(([x, y]) => `${x},${y}`).join(' ')
  const area = `${pts[0][0]},${h} ${line} ${pts[pts.length - 1][0]},${h}`
  return { line, area }
}

export function attachSessionTelemetryController(ctx, React, store) {
  if (!React || typeof React.createElement !== 'function') return () => {}
  const h = React.createElement
  let registered = false
  let disposedRoot = false
  const rootDisposers = []

  function registerWithScope(scope) {
    if (registered || disposedRoot) return true
    let slots = null
    try {
      slots = scope && scope.slots
    } catch {
      slots = null
    }
    if (!slots || typeof slots.inject !== 'function' || typeof slots.register !== 'function') return false
    registered = true

    function SessionTelemetryBridge(props) {
      const anchorRef = React.useRef(null)
      const footerRef = React.useRef(null)
      const sessionId = props && props.sessionId

      const [cfg, setCfg] = React.useState(() => store.get())
      const [open, setOpen] = React.useState(false)

      React.useEffect(() => store.subscribe((next) => setCfg(next)), [])

      const findComposer = React.useCallback(() => {
        let cur = anchorRef.current
        while (cur && cur.nodeType === 1) {
          if (cur.getAttribute && cur.getAttribute('data-composer-card') !== null) return cur
          cur = cur.parentNode
        }
        return null
      }, [])

      const readLive = React.useCallback(() => {
        const currentCfg = store.get()
        let sessionsSvc = null
        try {
          sessionsSvc = (scope.get && scope.get('sessions')) || scope.sessions || null
        } catch {
          sessionsSvc = null
        }
        let byId = null
        try {
          const snap = sessionsSvc && sessionsSvc.list && typeof sessionsSvc.list.getSnapshot === 'function'
            ? sessionsSvc.list.getSnapshot()
            : null
          byId = snap && snap.byId ? snap.byId : null
        } catch {
          byId = null
        }
        const row = byId && sessionId ? byId[sessionId] : null
        // DSH 0.3.0+ excludes `sessionStats` from summary list rows (`SessionProjectionSummaryExcluded`);
        // enrich from the live per-session binding projections when available.
        let enrichedRow = row
        try {
          const binding = sessionId && sessionsSvc && typeof sessionsSvc.binding === 'function'
            ? sessionsSvc.binding(sessionId)
            : null
          const faces = binding && binding.session && binding.session.projections
          if (faces && typeof faces.faceOf === 'function') {
            const readFace = (key) => {
              try {
                const face = faces.faceOf(key)
                return face && typeof face.getSnapshot === 'function' ? face.getSnapshot() : undefined
              } catch {
                return undefined
              }
            }
            const liveStats = readFace('sessionStats')
            const livePressure = readFace('contextPressure')
            const liveBreakdown = readFace('contextBreakdown')
            const liveUsage = readFace('tokenUsage')
            if (liveStats !== undefined || livePressure !== undefined || liveBreakdown !== undefined || liveUsage !== undefined) {
              const baseProj = (row && (row.projectionValues || row.projections)) || {}
              enrichedRow = {
                ...(row || {}),
                projectionValues: {
                  ...baseProj,
                  ...(livePressure !== undefined ? { contextPressure: livePressure } : {}),
                  ...(liveBreakdown !== undefined ? { contextBreakdown: liveBreakdown } : {}),
                  ...(liveUsage !== undefined ? { tokenUsage: liveUsage } : {}),
                  ...(liveStats !== undefined ? { sessionStats: liveStats } : {}),
                },
              }
            }
          }
        } catch { /* ignore */ }
        const m = extractSessionMetrics(enrichedRow, currentCfg.vialCeilingK)

        const composer = findComposer()
        const footer = footerRef.current && footerRef.current.isConnected
          ? footerRef.current
          : findNativeFooterStrip(composer)
        const domFb = parseComposerStatusFallback(composer, footer)
        if (m.tps === null && domFb.tps !== null) m.tps = domFb.tps
        if (m.turns === null && domFb.turns !== null) m.turns = domFb.turns
        if (m.steps === null && domFb.steps !== null) m.steps = domFb.steps
        if (m.billedTotal === 0 && domFb.billedTotal !== null) m.billedTotal = domFb.billedTotal
        if (m.cacheHitRate === null && domFb.cacheHitRate !== null) m.cacheHitRate = domFb.cacheHitRate
        if (!m.exact && domFb.pct !== null) {
          m.usedFraction = domFb.pct
          m.usedTokens = Math.round(domFb.pct * m.contextWindow)
          m.freeTokens = Math.max(0, m.contextWindow - m.usedTokens)
        } else if (!m.exact && m.usedTokens === 0) {
          const est = estimateDshContextTokens()
          m.usedTokens = est.tokens
          m.usedFraction = Math.max(0, Math.min(1, est.tokens / m.contextWindow))
          m.freeTokens = Math.max(0, m.contextWindow - est.tokens)
        }
        return { metrics: m, byId, composer, footer, sessionsSvc }
      }, [sessionId, findComposer])

      // Attach click interception & subtle Obsidian Prism hover polish directly to DSH's native bottom 3-item strip
      React.useEffect(() => {
        if (!cfg.enabled || !cfg.vialEnabled || typeof document === 'undefined') {
          setOpen(false)
          return undefined
        }

        let boundFooter = null
        let observer = null
        let scanRaf = 0

        const onWindowClickCapture = (ev) => {
          if (!boundFooter || !boundFooter.isConnected) {
            bindIfFound()
          }
          if (!boundFooter) return
          const target = ev.target
          if (!target || !boundFooter.contains(target)) return
          // Shift+Click always falls through to DSH's native breakdown dialog
          if (ev.shiftKey) return
          // DSH 0.3.0+ native ActivityPill / UsagePill dialogs stay clickable natively!
          // Clicking the ContextMeter ring/% pill (or any non-stat area of the dock) opens Prism's Vial HUD.
          if (typeof target.closest === 'function') {
            const statPill = target.closest('[data-composer-stat="activity"], [data-composer-stat="usage"]')
            if (statPill && boundFooter.contains(statPill)) return
          }
          ev.preventDefault()
          ev.stopPropagation()
          if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation()
          setOpen((prev) => !prev)
        }

        const unbind = () => {
          if (!boundFooter) return
          try {
            boundFooter.removeAttribute('data-op-pulse-footer')
            boundFooter.removeAttribute('data-op-pulse-open')
            boundFooter.removeAttribute('title')
          } catch { /* ignore */ }
          boundFooter = null
          footerRef.current = null
        }

        const bindIfFound = () => {
          const composer = findComposer()
          const nextFooter = findNativeFooterStrip(composer)
          if (nextFooter === boundFooter) {
            if (boundFooter) boundFooter.setAttribute('data-op-pulse-open', open ? '1' : '0')
            return
          }
          unbind()
          if (!nextFooter) return
          boundFooter = nextFooter
          footerRef.current = nextFooter
          const { t } = createTranslator(store.get().language)
          boundFooter.setAttribute('data-op-pulse-footer', '1')
          boundFooter.setAttribute('data-op-pulse-open', open ? '1' : '0')
          boundFooter.setAttribute('title', t('pulseChipTip'))
        }

        const scheduleBind = () => {
          if (scanRaf) return
          if (typeof requestAnimationFrame === 'function') {
            scanRaf = requestAnimationFrame(() => {
              scanRaf = 0
              bindIfFound()
            })
          } else {
            bindIfFound()
          }
        }

        bindIfFound()
        window.addEventListener('click', onWindowClickCapture, true)

        const composer = findComposer()
        const observeRoot = (composer && composer.parentElement && composer.parentElement.parentElement && composer.parentElement.parentElement.parentElement)
          || (composer && composer.parentElement && composer.parentElement.parentElement)
          || (composer && composer.parentElement)
          || document.body
        if (typeof MutationObserver === 'function' && observeRoot) {
          observer = new MutationObserver(() => scheduleBind())
          observer.observe(observeRoot, { childList: true, subtree: true })
        }

        return () => {
          window.removeEventListener('click', onWindowClickCapture, true)
          if (scanRaf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(scanRaf)
          if (observer) {
            try { observer.disconnect() } catch { /* ignore */ }
          }
          unbind()
        }
      }, [cfg.enabled, cfg.vialEnabled, cfg.language, open, findComposer])

      // Popover portal (pure DOM, anchored cleanly above DSH's native bottom 3-item strip)
      React.useEffect(() => {
        if (!open || !cfg.enabled || !cfg.vialEnabled || typeof document === 'undefined') return undefined

        const doc = document
        const existing = doc.getElementById(POPOVER_ID)
        if (existing && existing.parentNode) existing.parentNode.removeChild(existing)

        let activeTab = 'current'
        let vialMode = loadSavedVialMode()
        let rangeDays = 0
        let hoveredSlice = -1
        let compactResetTimer = 0
        let rafId = 0
        let lastTs = 0
        let disposed = false
        let dragSlosh = false
        let dragLastX = 0

        const initialSnap = readLive()
        let latestMetrics = initialSnap.metrics
        let lastInteractionAt = Date.now()

        const pop = doc.createElement('div')
        pop.id = POPOVER_ID
        pop.className = 'op-pulse-pop'
        pop.setAttribute('role', 'dialog')
        pop.setAttribute('data-mode', vialMode)

        const stopRaf = () => {
          if (rafId && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(rafId)
            rafId = 0
          }
          lastTs = 0
        }

        let vialInst = null
        let hasBootSplashed = false
        const VIAL_W = 96
        const VIAL_H = 220

        const disposeVial = () => {
          stopRaf()
          if (vialInst) {
            try { vialInst.dispose() } catch { /* ignore */ }
            vialInst = null
          }
        }

        const renderVialFrame = (ts) => {
          rafId = 0
          if (disposed || !vialInst || activeTab !== 'current' || vialMode !== 'vial' || doc.hidden) {
            lastTs = 0
            return
          }
          // Run full frame rate while actively splashing/interacting/generating;
          // gently throttle ambient plasma/stardust shimmer to ~30fps when calm.
          const dbg = vialInst.getDebugState ? vialInst.getDebugState() : null
          const calm = !dragSlosh
            && hoveredSlice < 0
            && !latestMetrics.running
            && (Date.now() - lastInteractionAt > 900)
            && dbg
            && !dbg.fallingCount
            && dbg.waveEnergy < 0.35
          const minGapMs = calm ? 32 : 8
          if (lastTs > 0 && (ts - lastTs) < minGapMs) {
            if (!vialInst.isSettled()) rafId = requestAnimationFrame(renderVialFrame)
            else lastTs = 0
            return
          }
          const dt = lastTs > 0 ? Math.min(0.05, Math.max(0.004, (ts - lastTs) / 1000)) : 0.016
          lastTs = ts
          try { vialInst.step(dt) } catch { /* ignore */ }
          if (!vialInst.isSettled()) {
            rafId = requestAnimationFrame(renderVialFrame)
          } else {
            lastTs = 0
          }
        }

        const wakeVial = (markInteractive = false) => {
          if (markInteractive) lastInteractionAt = Date.now()
          if (disposed || !vialInst || activeTab !== 'current' || vialMode !== 'vial' || doc.hidden) return
          try { vialInst.wake() } catch { /* ignore */ }
          if (!rafId && typeof requestAnimationFrame === 'function') {
            lastTs = 0
            rafId = requestAnimationFrame(renderVialFrame)
          }
        }

        const positionPopover = () => {
          const anchor = (footerRef.current && footerRef.current.isConnected)
            ? footerRef.current
            : findComposer()
          if (!anchor || typeof anchor.getBoundingClientRect !== 'function') return
          const ar = anchor.getBoundingClientRect()
          const vw = window.innerWidth || 1280
          const vh = window.innerHeight || 800
          const width = activeTab === 'current' && vialMode === 'vial' ? 428 : 340
          const clampedW = Math.min(width, vw - 24)
          pop.style.width = `${clampedW}px`
          const centeredLeft = Math.round(ar.left + ar.width / 2 - clampedW / 2)
          const left = Math.max(12, Math.min(vw - clampedW - 12, centeredLeft))
          const bottom = Math.max(14, Math.round(vh - ar.top + 10))
          pop.style.left = `${left}px`
          pop.style.bottom = `${bottom}px`
          pop.style.top = 'auto'
        }

        let currentTabRefs = null
        const tpsHistory = []

        const updateCurrentTabInPlace = (m) => {
          if (!currentTabRefs) return false
          const curCfg = store.get()
          const { locale, t } = createTranslator(curCfg.language)
          const pctInt = Math.round(m.usedFraction * 100)
          const pctText = m.usedFraction < 0.1 && m.usedFraction > 0
            ? `${(m.usedFraction * 100).toFixed(1)}%`
            : `${pctInt}%`
          const warnLevel = m.usedFraction >= 0.85 ? 'crit' : m.usedFraction >= 0.70 ? 'warn' : 'ok'

          if (currentTabRefs.ctxPct) {
            currentTabRefs.ctxPct.setAttribute('data-warn', warnLevel)
            currentTabRefs.ctxPct.textContent = pctText
          }
          if (currentTabRefs.wellFt) {
            currentTabRefs.wellFt.textContent = m.tps
              ? `${m.tps.toFixed(0)} tok/s`
              : (m.running ? t('pulseRunning') : t('pulseIdle'))
          }
          if (currentTabRefs.heroLeft) {
            currentTabRefs.heroLeft.setAttribute('data-warn', warnLevel)
            currentTabRefs.heroLeft.textContent = pctText
          }
          if (currentTabRefs.capLine) {
            currentTabRefs.capLine.textContent = `${formatCompactTokens(m.usedTokens)} / ${formatCompactTokens(m.contextWindow)}`
          }
          if (currentTabRefs.statePill) {
            currentTabRefs.statePill.setAttribute('data-warn', warnLevel)
            currentTabRefs.statePill.textContent = warnLevel === 'crit'
              ? t('pulsePaceCrit')
              : warnLevel === 'warn'
                ? t('pulsePaceWarn')
                : t('pulsePaceOk')
          }
          const segNames = [t('pulseSegSystem'), t('pulseSegMessages'), t('pulseSegTools')]
          for (let s = 0; s < 3; s += 1) {
            const seg = m.breakdown[s]
            if (currentTabRefs.segEls[s]) {
              currentTabRefs.segEls[s].style.width = `${(Math.min(1, seg.ratio) * 100).toFixed(2)}%`
            }
            if (currentTabRefs.legendTxtEls[s]) {
              currentTabRefs.legendTxtEls[s].textContent = `${segNames[s]} ${formatCompactTokens(seg.tokens)}`
            }
          }
          if (typeof currentTabRefs.updateCaption === 'function') currentTabRefs.updateCaption()
          if (currentTabRefs.speedVal) {
            currentTabRefs.speedVal.textContent = (m.turns !== null || m.steps !== null)
              ? `${m.turns ?? 0} ${t('pulseTurns')} ${m.steps ?? 0} ${t('pulseSteps')}`
              : (m.tps !== null ? `${m.tps.toFixed(0)} tok/s` : '—')
          }
          if (currentTabRefs.speedSub) {
            currentTabRefs.speedSub.textContent = m.tps !== null
              ? `${m.tps.toFixed(0)} tok/s`
              : (m.running ? t('pulseRunning') : t('pulseIdle'))
          }
          if (currentTabRefs.billedVal) {
            currentTabRefs.billedVal.textContent = m.billedTotal > 0 ? formatCompactTokens(m.billedTotal) : '—'
          }
          if (currentTabRefs.billedSub) {
            currentTabRefs.billedSub.textContent = m.billedTotal > 0
              ? `${t('pulseIn')} ${formatCompactTokens(m.inputTotal)} · ${t('pulseOut')} ${formatCompactTokens(m.outputTokens)}`
              : t('pulseNoData')
          }
          let cacheMode = 'avg'
          try {
            if (typeof localStorage !== 'undefined' && localStorage.getItem(CACHE_MODE_STORAGE_KEY) === 'latest') {
              cacheMode = 'latest'
            }
          } catch { /* ignore */ }
          const useLatestCache = cacheMode === 'latest' && m.latestCacheHitRate !== null
          const shownCacheRate = useLatestCache ? m.latestCacheHitRate : m.cacheHitRate
          const shownCacheRead = useLatestCache ? m.latestCacheRead : m.cacheRead
          const cacheModeTag = useLatestCache ? t('pulseCacheLatest') : t('pulseCacheAvg')
          if (currentTabRefs.cLbl) currentTabRefs.cLbl.textContent = `${t('pulseKpiCache')} · ${cacheModeTag}`
          if (currentTabRefs.cVal) currentTabRefs.cVal.textContent = shownCacheRate !== null ? `${Math.round(shownCacheRate * 100)}%` : '—'
          if (currentTabRefs.cSub) {
            currentTabRefs.cSub.textContent = shownCacheRead > 0
              ? `${t('pulseCacheRead')} ${formatCompactTokens(shownCacheRead)}`
              : t('pulseCacheEmpty')
          }
          if (currentTabRefs.freeVal) currentTabRefs.freeVal.textContent = formatCompactTokens(m.freeTokens)
          if (currentTabRefs.freeSub) currentTabRefs.freeSub.textContent = `${t('pulseWindow')} ${formatCompactTokens(m.contextWindow)}`
          if (currentTabRefs.speedCard) {
            if (m.tps !== null && Number.isFinite(m.tps) && m.tps > 0) {
              const lastSample = tpsHistory[tpsHistory.length - 1]
              if (lastSample === undefined || Math.abs(lastSample - m.tps) >= 0.4 || m.running) {
                tpsHistory.push(m.tps)
                if (tpsHistory.length > 20) tpsHistory.shift()
              }
            }
            const showSpeed = curCfg.capsuleSkin !== false && (m.tps !== null || m.ttftMs !== null || m.llmMs > 0)
            currentTabRefs.speedCard.style.display = showSpeed ? '' : 'none'
            if (showSpeed) {
              const latestTps = tpsHistory.length ? tpsHistory[tpsHistory.length - 1] : m.tps
              const recent5 = tpsHistory.slice(-5)
              const avg5 = recent5.length ? recent5.reduce((a, b) => a + b, 0) / recent5.length : latestTps
              if (currentTabRefs.spLatest) currentTabRefs.spLatest.textContent = latestTps !== null ? `${latestTps.toFixed(0)} tok/s` : '—'
              if (currentTabRefs.spAvg5) currentTabRefs.spAvg5.textContent = avg5 !== null ? `${avg5.toFixed(0)} tok/s` : '—'
              if (currentTabRefs.spTtft) currentTabRefs.spTtft.textContent = formatWallMs(m.ttftMs)
              if (currentTabRefs.spWall) {
                currentTabRefs.spWall.textContent = m.llmMs > 0
                  ? `${formatWallMs(m.llmMs)}${m.toolMs > 0 ? ` / ${formatWallMs(m.toolMs)}` : ''}`
                  : '—'
              }
              if (currentTabRefs.spLine && currentTabRefs.spArea) {
                const geom = renderSpeedSparklinePoints(tpsHistory.length ? tpsHistory : (m.tps ? [m.tps] : []))
                currentTabRefs.spLine.setAttribute('points', geom.line)
                currentTabRefs.spArea.setAttribute('points', geom.area)
              }
            }
          }
          if (currentTabRefs.bookEl) {
            const bookText = pickBookEquivalent(m.billedTotal || m.usedTokens, locale)
            currentTabRefs.bookEl.textContent = bookText
            currentTabRefs.bookEl.style.display = bookText ? '' : 'none'
          }
          return true
        }

        const renderPopoverBody = () => {
          disposeVial()
          currentTabRefs = null
          while (pop.firstChild) pop.removeChild(pop.firstChild)

          const live = readLive()
          const m = live.metrics
          latestMetrics = m
          const curCfg = store.get()
          const { locale, t } = createTranslator(curCfg.language)

          pop.setAttribute('data-mode', activeTab === 'current' ? vialMode : 'all')

          // Top header bar (drag horizontally on header to slosh the liquid vial!)
          const head = doc.createElement('div')
          head.className = 'op-pulse-head'
          head.addEventListener('pointerdown', (ev) => {
            if (ev.target && ev.target.closest && ev.target.closest('button')) return
            if (activeTab !== 'current' || vialMode !== 'vial') return
            dragSlosh = true
            dragLastX = ev.clientX || 0
            head.setAttribute('data-dragging', '1')
          })

          const tabGroup = doc.createElement('div')
          tabGroup.className = 'op-pulse-tabs'
          tabGroup.setAttribute('role', 'tablist')

          const mkTab = (id, label) => {
            const btn = doc.createElement('button')
            btn.type = 'button'
            btn.className = 'op-pulse-tab'
            btn.setAttribute('role', 'tab')
            btn.setAttribute('aria-selected', activeTab === id ? 'true' : 'false')
            btn.setAttribute('data-active', activeTab === id ? '1' : '0')
            btn.textContent = label
            btn.addEventListener('click', (ev) => {
              ev.stopPropagation()
              if (activeTab === id) return
              activeTab = id
              renderPopoverBody()
            })
            return btn
          }
          tabGroup.appendChild(mkTab('current', t('pulseTabCurrent')))
          tabGroup.appendChild(mkTab('all', t('pulseTabAll')))
          head.appendChild(tabGroup)

          const acts = doc.createElement('div')
          acts.className = 'op-pulse-acts'

          if (activeTab === 'current') {
            const compactBtn = doc.createElement('button')
            compactBtn.type = 'button'
            compactBtn.className = 'op-pulse-act op-pulse-compact'
            compactBtn.textContent = '/compact'
            compactBtn.title = t('pulseCompactTip')
            compactBtn.addEventListener('click', (ev) => {
              ev.stopPropagation()
              const ok = insertCompactIntoComposer(doc, live.composer)
              compactBtn.textContent = ok ? `✓ ${t('pulseInserted')}` : `✓ ${t('pulseCopied')}`
              if (compactResetTimer) clearTimeout(compactResetTimer)
              compactResetTimer = setTimeout(() => {
                if (!disposed) compactBtn.textContent = '/compact'
              }, 1400)
            })
            acts.appendChild(compactBtn)

            const modeBtn = doc.createElement('button')
            modeBtn.type = 'button'
            modeBtn.className = 'op-pulse-act'
            modeBtn.textContent = vialMode === 'vial' ? t('pulseModeVial') : t('pulseModeBar')
            modeBtn.addEventListener('click', (ev) => {
              ev.stopPropagation()
              vialMode = vialMode === 'vial' ? 'bar' : 'vial'
              saveVialMode(vialMode)
              hasBootSplashed = false
              renderPopoverBody()
            })
            acts.appendChild(modeBtn)
          }
          head.appendChild(acts)
          pop.appendChild(head)

          if (activeTab === 'current') {
            const pctInt = Math.round(m.usedFraction * 100)
            const pctText = m.usedFraction < 0.1 && m.usedFraction > 0
              ? `${(m.usedFraction * 100).toFixed(1)}%`
              : `${pctInt}%`
            const warnLevel = m.usedFraction >= 0.85 ? 'crit' : m.usedFraction >= 0.70 ? 'warn' : 'ok'

            const grid = doc.createElement('div')
            grid.className = vialMode === 'vial' ? 'op-pulse-grid has-vial' : 'op-pulse-grid'

            let ctxPctEl = null
            let wellFtEl = null

            // Left Shallow-Water Physical Vial Rail
            if (vialMode === 'vial') {
              const rail = doc.createElement('aside')
              rail.className = 'op-pulse-rail'

              const well = doc.createElement('div')
              well.className = 'op-pulse-well'

              const wellHd = doc.createElement('div')
              wellHd.className = 'op-pulse-well-hd'
              const ctxLbl = doc.createElement('span')
              ctxLbl.textContent = 'CTX'
              const ctxPct = doc.createElement('strong')
              ctxPct.setAttribute('data-warn', warnLevel)
              ctxPct.textContent = pctText
              ctxPctEl = ctxPct
              wellHd.appendChild(ctxLbl)
              wellHd.appendChild(ctxPct)
              well.appendChild(wellHd)

              const cvWrap = doc.createElement('div')
              cvWrap.className = 'op-pulse-vial-slot'
              cvWrap.title = t('pulseSloshTip')
              const cv = doc.createElement('canvas')
              cv.className = 'op-pulse-vial-cv'
              cv.width = VIAL_W
              cv.height = VIAL_H
              cv.style.width = `${VIAL_W}px`
              cv.style.height = `${VIAL_H}px`
              cvWrap.appendChild(cv)
              well.appendChild(cvWrap)

              const isDarkNow = Boolean(doc.body && doc.body.hasAttribute('data-ds-dark-theme'))
              const reduceM = store.get().motionLevel === 'off'
              vialInst = mountPhysicalWaterVial(cv, {
                isDark: isDarkNow,
                streaming: !reduceM,
                fill: Math.max(0.06, Math.min(0.95, m.usedFraction)),
                maxTokens: m.contextWindow,
                reduceMotion: reduceM,
                onWake: () => wakeVial(true),
                getState: () => {
                  const cfgNow = store.get()
                  const darkNow = Boolean(doc.body && doc.body.hasAttribute('data-ds-dark-theme'))
                  const fNow = Math.max(0.06, Math.min(0.95, latestMetrics.usedFraction))
                  const modelTxt = (live.composer && live.composer.textContent) || ''
                  const campNow = /claude|anthropic/i.test(modelTxt) ? 'claude' : 'gemini'
                  return {
                    isDark: darkNow,
                    lightPreset: cfgNow.lightPreset || 'crystal',
                    accentTone: cfgNow.accentTone || 'follow',
                    palette: cfgNow.palette || 'obsidian',
                    camp: campNow,
                    critical: latestMetrics.usedFraction >= 0.85,
                    fill: fNow,
                    maxTokens: latestMetrics.contextWindow || 512000,
                    hoveredSlice,
                    streaming: cfgNow.motionLevel !== 'off',
                    ratios: latestMetrics.breakdown.map((b) => b.ratio),
                  }
                },
              })

              const wellFt = doc.createElement('div')
              wellFt.className = 'op-pulse-well-ft'
              wellFt.textContent = m.tps ? `${m.tps.toFixed(0)} tok/s` : (m.running ? t('pulseRunning') : t('pulseIdle'))
              wellFtEl = wellFt
              well.appendChild(wellFt)

              rail.appendChild(well)
              grid.appendChild(rail)
            }

            // Right Context & Session Telemetry Column
            const col = doc.createElement('div')
            col.className = 'op-pulse-main'

            // Hero readout
            const hero = doc.createElement('div')
            hero.className = 'op-pulse-hero'
            const heroLeft = doc.createElement('div')
            heroLeft.className = 'op-pulse-hero-pct'
            heroLeft.setAttribute('data-warn', warnLevel)
            heroLeft.textContent = pctText
            const heroRight = doc.createElement('div')
            heroRight.className = 'op-pulse-hero-meta'
            const capLine = doc.createElement('div')
            capLine.className = 'op-pulse-cap'
            capLine.textContent = `${formatCompactTokens(m.usedTokens)} / ${formatCompactTokens(m.contextWindow)}`
            const statePill = doc.createElement('span')
            statePill.className = 'op-pulse-pace'
            statePill.setAttribute('data-warn', warnLevel)
            statePill.textContent = warnLevel === 'crit'
              ? t('pulsePaceCrit')
              : warnLevel === 'warn'
                ? t('pulsePaceWarn')
                : t('pulsePaceOk')
            heroRight.appendChild(capLine)
            heroRight.appendChild(statePill)
            hero.appendChild(heroLeft)
            hero.appendChild(heroRight)
            col.appendChild(hero)

            // 3-Segment Stacked Context Breakdown Bar
            const segNames = [t('pulseSegSystem'), t('pulseSegMessages'), t('pulseSegTools')]
            const segWrap = doc.createElement('div')
            segWrap.className = 'op-pulse-bar-wrap'

            const trk = doc.createElement('div')
            trk.className = 'op-pulse-bar-trk'

            const caption = doc.createElement('div')
            caption.className = 'op-pulse-bar-cap'

            const updateCaption = () => {
              const cur = latestMetrics || m
              if (hoveredSlice >= 0 && hoveredSlice <= 2) {
                const seg = cur.breakdown[hoveredSlice]
                caption.textContent = `${segNames[hoveredSlice]} · ~${formatCompactTokens(seg.tokens)} (${(seg.ratio * 100).toFixed(1)}%)`
              } else {
                caption.textContent = `${t('pulseFreeWindow')} ${formatCompactTokens(cur.freeTokens)}`
              }
            }

            const segEls = []
            for (let s = 0; s < 3; s += 1) {
              const seg = m.breakdown[s]
              const segEl = doc.createElement('span')
              segEl.className = `op-pulse-seg is-s${s}`
              segEl.style.width = `${(Math.min(1, seg.ratio) * 100).toFixed(2)}%`
              segEl.addEventListener('pointerenter', () => {
                hoveredSlice = s
                updateCaption()
                wakeVial()
              })
              segEl.addEventListener('pointerleave', () => {
                if (hoveredSlice === s) {
                  hoveredSlice = -1
                  updateCaption()
                  wakeVial()
                }
              })
              trk.appendChild(segEl)
              segEls.push(segEl)
            }
            const thresh = doc.createElement('i')
            thresh.className = 'op-pulse-thresh'
            thresh.title = '85%'
            trk.appendChild(thresh)
            segWrap.appendChild(trk)

            const legendRow = doc.createElement('div')
            legendRow.className = 'op-pulse-legend'
            const legendTxtEls = []
            for (let s = 0; s < 3; s += 1) {
              const seg = m.breakdown[s]
              const item = doc.createElement('span')
              item.className = 'op-pulse-legend-item'
              const dot = doc.createElement('i')
              dot.className = `op-pulse-dot is-s${s}`
              const txt = doc.createElement('span')
              txt.textContent = `${segNames[s]} ${formatCompactTokens(seg.tokens)}`
              item.appendChild(dot)
              item.appendChild(txt)
              item.addEventListener('pointerenter', () => {
                hoveredSlice = s
                updateCaption()
                wakeVial()
              })
              item.addEventListener('pointerleave', () => {
                if (hoveredSlice === s) {
                  hoveredSlice = -1
                  updateCaption()
                  wakeVial()
                }
              })
              legendRow.appendChild(item)
              legendTxtEls.push(txt)
            }
            segWrap.appendChild(legendRow)
            updateCaption()
            segWrap.appendChild(caption)
            col.appendChild(segWrap)

            // 4-Tile Session KPI Grid
            const kpis = doc.createElement('div')
            kpis.className = 'op-pulse-kpis'

            const addKpi = (label, value, sub) => {
              const card = doc.createElement('div')
              card.className = 'op-pulse-kpi'
              const lblEl = doc.createElement('div')
              lblEl.className = 'op-pulse-kpi-lbl'
              lblEl.textContent = label
              const valEl = doc.createElement('div')
              valEl.className = 'op-pulse-kpi-val'
              valEl.textContent = value
              const subEl = doc.createElement('div')
              subEl.className = 'op-pulse-kpi-sub'
              subEl.textContent = sub
              card.appendChild(lblEl)
              card.appendChild(valEl)
              card.appendChild(subEl)
              kpis.appendChild(card)
              return { valEl, subEl }
            }

            const speedTile = addKpi(
              t('pulseKpiSpeed'),
              (m.turns !== null || m.steps !== null)
                ? `${m.turns ?? 0} ${t('pulseTurns')} ${m.steps ?? 0} ${t('pulseSteps')}`
                : (m.tps !== null ? `${m.tps.toFixed(0)} tok/s` : '—'),
              m.tps !== null
                ? `${m.tps.toFixed(0)} tok/s`
                : (m.running ? t('pulseRunning') : t('pulseIdle'))
            )
            const billedTile = addKpi(
              t('pulseKpiBilled'),
              m.billedTotal > 0 ? formatCompactTokens(m.billedTotal) : '—',
              m.billedTotal > 0
                ? `${t('pulseIn')} ${formatCompactTokens(m.inputTotal)} · ${t('pulseOut')} ${formatCompactTokens(m.outputTokens)}`
                : t('pulseNoData')
            )
            let cacheMode = 'avg'
            try {
              if (typeof localStorage !== 'undefined' && localStorage.getItem(CACHE_MODE_STORAGE_KEY) === 'latest') {
                cacheMode = 'latest'
              }
            } catch { /* ignore */ }
            const useLatestCache = cacheMode === 'latest' && m.latestCacheHitRate !== null
            const shownCacheRate = useLatestCache ? m.latestCacheHitRate : m.cacheHitRate
            const shownCacheRead = useLatestCache ? m.latestCacheRead : m.cacheRead
            const cacheModeTag = useLatestCache ? t('pulseCacheLatest') : t('pulseCacheAvg')

            const cacheCard = doc.createElement('button')
            cacheCard.type = 'button'
            cacheCard.className = 'op-pulse-kpi op-pulse-kpi-btn'
            cacheCard.title = t('pulseCacheToggleTip')
            const cLbl = doc.createElement('div')
            cLbl.className = 'op-pulse-kpi-lbl'
            cLbl.textContent = `${t('pulseKpiCache')} · ${cacheModeTag}`
            const cVal = doc.createElement('div')
            cVal.className = 'op-pulse-kpi-val'
            cVal.textContent = shownCacheRate !== null ? `${Math.round(shownCacheRate * 100)}%` : '—'
            const cSub = doc.createElement('div')
            cSub.className = 'op-pulse-kpi-sub'
            cSub.textContent = shownCacheRead > 0 ? `${t('pulseCacheRead')} ${formatCompactTokens(shownCacheRead)}` : t('pulseCacheEmpty')
            cacheCard.appendChild(cLbl)
            cacheCard.appendChild(cVal)
            cacheCard.appendChild(cSub)
            cacheCard.addEventListener('click', (ev) => {
              ev.stopPropagation()
              let curMode = 'avg'
              try {
                if (typeof localStorage !== 'undefined' && localStorage.getItem(CACHE_MODE_STORAGE_KEY) === 'latest') {
                  curMode = 'latest'
                }
              } catch { /* ignore */ }
              const nextMode = curMode === 'latest' ? 'avg' : 'latest'
              try {
                if (typeof localStorage !== 'undefined') localStorage.setItem(CACHE_MODE_STORAGE_KEY, nextMode)
              } catch { /* ignore */ }
              updateCurrentTabInPlace(latestMetrics || m)
            })
            kpis.appendChild(cacheCard)
            const freeTile = addKpi(
              t('pulseKpiFree'),
              formatCompactTokens(m.freeTokens),
              `${t('pulseWindow')} ${formatCompactTokens(m.contextWindow)}`
            )
            col.appendChild(kpis)

            // Throughput & Latency Sparkline Card (Ch13 Speed Card)
            if (m.tps !== null && Number.isFinite(m.tps) && m.tps > 0 && tpsHistory.length === 0) {
              tpsHistory.push(m.tps)
            }
            const showSpeedInit = curCfg.capsuleSkin !== false && (m.tps !== null || m.ttftMs !== null || m.llmMs > 0)
            const speedCard = doc.createElement('div')
            speedCard.className = 'op-pulse-speed-card'
            speedCard.style.display = showSpeedInit ? '' : 'none'

            const spHead = doc.createElement('div')
            spHead.className = 'op-pulse-speed-hd'
            const spTitle = doc.createElement('span')
            spTitle.textContent = t('pulseSpeedTitle')
            const spLatest = doc.createElement('strong')
            spLatest.textContent = m.tps !== null ? `${m.tps.toFixed(0)} tok/s` : '—'
            spHead.appendChild(spTitle)
            spHead.appendChild(spLatest)
            speedCard.appendChild(spHead)

            const SVG_NS = 'http://www.w3.org/2000/svg'
            const spSvg = doc.createElementNS(SVG_NS, 'svg')
            spSvg.setAttribute('class', 'op-pulse-spark')
            spSvg.setAttribute('viewBox', '0 0 220 28')
            spSvg.setAttribute('preserveAspectRatio', 'none')
            spSvg.setAttribute('aria-hidden', 'true')
            const spGeom = renderSpeedSparklinePoints(tpsHistory.length ? tpsHistory : (m.tps ? [m.tps] : []))
            const spArea = doc.createElementNS(SVG_NS, 'polygon')
            spArea.setAttribute('class', 'op-pulse-spark-area')
            spArea.setAttribute('points', spGeom.area)
            const spLine = doc.createElementNS(SVG_NS, 'polyline')
            spLine.setAttribute('class', 'op-pulse-spark-line')
            spLine.setAttribute('points', spGeom.line)
            spSvg.appendChild(spArea)
            spSvg.appendChild(spLine)
            speedCard.appendChild(spSvg)

            const spGrid = doc.createElement('div')
            spGrid.className = 'op-pulse-speed-meta'
            const mkSpStat = (lbl, val) => {
              const box = doc.createElement('div')
              box.className = 'op-pulse-speed-stat'
              const l = doc.createElement('span')
              l.textContent = lbl
              const v = doc.createElement('b')
              v.textContent = val
              box.appendChild(l)
              box.appendChild(v)
              spGrid.appendChild(box)
              return v
            }
            const recent5Init = tpsHistory.slice(-5)
            const avg5Init = recent5Init.length ? recent5Init.reduce((a, b) => a + b, 0) / recent5Init.length : m.tps
            const spAvg5 = mkSpStat(t('pulseSpeedAvg5'), avg5Init !== null ? `${avg5Init.toFixed(0)} tok/s` : '—')
            const spTtft = mkSpStat(t('pulseSpeedTtft'), formatWallMs(m.ttftMs))
            const spWall = mkSpStat(
              t('pulseSpeedLlm'),
              m.llmMs > 0 ? `${formatWallMs(m.llmMs)}${m.toolMs > 0 ? ` / ${formatWallMs(m.toolMs)}` : ''}` : '—'
            )
            speedCard.appendChild(spGrid)
            col.appendChild(speedCard)

            // Literary Book Equivalent
            const bookText = pickBookEquivalent(m.billedTotal || m.usedTokens, locale)
            const book = doc.createElement('div')
            book.className = 'op-pulse-book'
            book.textContent = bookText
            book.style.display = bookText ? '' : 'none'
            col.appendChild(book)

            currentTabRefs = {
              ctxPct: ctxPctEl,
              wellFt: wellFtEl,
              heroLeft,
              capLine,
              statePill,
              segEls,
              legendTxtEls,
              updateCaption,
              speedVal: speedTile.valEl,
              speedSub: speedTile.subEl,
              billedVal: billedTile.valEl,
              billedSub: billedTile.subEl,
              cLbl,
              cVal,
              cSub,
              freeVal: freeTile.valEl,
              freeSub: freeTile.subEl,
              speedCard,
              spLatest,
              spAvg5,
              spTtft,
              spWall,
              spLine,
              spArea,
              bookEl: book,
            }

            grid.appendChild(col)
            pop.appendChild(grid)

            if (vialInst) {
              if (!hasBootSplashed && store.get().motionLevel !== 'off') {
                hasBootSplashed = true
                vialInst.impulse(1.1)
                vialInst.spawnDroplet()
              }
              wakeVial(true)
            }
          } else {
            // Tab 2: All-Sessions Rollup (like Obsidian Prism Home Studio Panel)
            const agg = aggregateAllSessions(live.byId, rangeDays)

            const rangeBar = doc.createElement('div')
            rangeBar.className = 'op-pulse-ranges'
            const ranges = [
              [0, t('pulseRangeAll')],
              [30, t('pulseRange30d')],
              [7, t('pulseRange7d')],
              [1, t('pulseRangeToday')],
            ]
            for (let r = 0; r < ranges.length; r += 1) {
              const [days, label] = ranges[r]
              const btn = doc.createElement('button')
              btn.type = 'button'
              btn.className = 'op-pulse-range-pill'
              btn.setAttribute('data-active', rangeDays === days ? '1' : '0')
              btn.textContent = label
              btn.addEventListener('click', (ev) => {
                ev.stopPropagation()
                if (rangeDays === days) return
                rangeDays = days
                renderPopoverBody()
              })
              rangeBar.appendChild(btn)
            }
            pop.appendChild(rangeBar)

            const kpis = doc.createElement('div')
            kpis.className = 'op-pulse-kpis'
            const addGlobalKpi = (label, value, sub) => {
              const card = doc.createElement('div')
              card.className = 'op-pulse-kpi'
              const lEl = doc.createElement('div')
              lEl.className = 'op-pulse-kpi-lbl'
              lEl.textContent = label
              const vEl = doc.createElement('div')
              vEl.className = 'op-pulse-kpi-val'
              vEl.textContent = value
              const sEl = doc.createElement('div')
              sEl.className = 'op-pulse-kpi-sub'
              sEl.textContent = sub
              card.appendChild(lEl)
              card.appendChild(vEl)
              card.appendChild(sEl)
              kpis.appendChild(card)
            }

            addGlobalKpi(
              t('pulseGlobalSessions'),
              String(agg.sessionCount),
              agg.activeCount > 0 ? `${agg.activeCount} ${t('pulseRunning')}` : t('pulseLocalNote')
            )
            addGlobalKpi(
              t('pulseGlobalTokens'),
              agg.totalBilled > 0 ? formatCompactTokens(agg.totalBilled) : '—',
              `${t('pulseIn')} ${formatCompactTokens(agg.totalInput)} · ${t('pulseOut')} ${formatCompactTokens(agg.totalOutput)}`
            )
            addGlobalKpi(
              t('pulseKpiCache'),
              agg.cacheHitRate !== null ? `${Math.round(agg.cacheHitRate * 100)}%` : '—',
              `${t('pulseCacheRead')} ${formatCompactTokens(agg.totalCacheRead)}`
            )
            addGlobalKpi(
              t('pulseGlobalOut'),
              formatCompactTokens(agg.totalOutput),
              agg.totalBilled > 0
                ? `${((agg.totalOutput / agg.totalBilled) * 100).toFixed(1)}% ${t('pulseOfTotal')}`
                : '—'
            )
            pop.appendChild(kpis)

            const bookText = pickBookEquivalent(agg.totalBilled, locale)
            if (bookText) {
              const book = doc.createElement('div')
              book.className = 'op-pulse-book'
              book.textContent = bookText
              pop.appendChild(book)
            }

            // Clickable Top Sessions list
            const listWrap = doc.createElement('div')
            listWrap.className = 'op-pulse-sessions'
            if (!agg.topSessions.length) {
              const empty = doc.createElement('div')
              empty.className = 'op-pulse-empty'
              empty.textContent = t('pulseNoData')
              listWrap.appendChild(empty)
            } else {
              const peak = Math.max(1, agg.topSessions[0].billedTotal || 1)
              for (let i = 0; i < agg.topSessions.length; i += 1) {
                const item = agg.topSessions[i]
                const rowBtn = doc.createElement('button')
                rowBtn.type = 'button'
                rowBtn.className = 'op-pulse-sess-row'
                rowBtn.setAttribute('data-current', item.id === sessionId ? '1' : '0')

                const topLine = doc.createElement('div')
                topLine.className = 'op-pulse-sess-top'
                const titleEl = doc.createElement('span')
                titleEl.className = 'op-pulse-sess-title'
                titleEl.textContent = item.title || item.id.slice(0, 12)
                const valEl = doc.createElement('span')
                valEl.className = 'op-pulse-sess-val'
                valEl.textContent = `${formatCompactTokens(item.billedTotal)} · ${Math.round(item.usedFraction * 100)}%`
                topLine.appendChild(titleEl)
                topLine.appendChild(valEl)

                const bar = doc.createElement('div')
                bar.className = 'op-pulse-sess-bar'
                const barFill = doc.createElement('i')
                barFill.style.width = `${Math.max(4, Math.round((item.billedTotal / peak) * 100))}%`
                bar.appendChild(barFill)

                rowBtn.appendChild(topLine)
                rowBtn.appendChild(bar)

                rowBtn.addEventListener('click', (ev) => {
                  ev.stopPropagation()
                  try {
                    const ws = scope.get && scope.get('uiWorkspace')
                    if (ws && typeof ws.openSession === 'function') {
                      ws.openSession(item.id)
                      setOpen(false)
                    }
                  } catch { /* ignore */ }
                })
                listWrap.appendChild(rowBtn)
              }
            }
            pop.appendChild(listWrap)
          }

          positionPopover()
        }

        const onWindowMove = (ev) => {
          if (!dragSlosh) return
          const x = ev.clientX || 0
          const dx = x - dragLastX
          dragLastX = x
          if (Math.abs(dx) >= 1 && vialInst) {
            vialInst.impulse(Math.max(-3.2, Math.min(3.2, dx * 0.16)))
            wakeVial(true)
          }
        }
        const onWindowUp = () => {
          if (!dragSlosh) return
          dragSlosh = false
          const hd = pop.querySelector('.op-pulse-head')
          if (hd) hd.removeAttribute('data-dragging')
        }
        const onOutsideDown = (ev) => {
          const target = ev.target
          if (pop.contains(target)) return
          if (footerRef.current && footerRef.current.contains(target)) return
          setOpen(false)
        }
        const onKey = (ev) => {
          if (ev.key === 'Escape') setOpen(false)
        }

        doc.body.appendChild(pop)
        renderPopoverBody()
        try {
          window.__dshPrismSlosh = (imp = 1.6) => {
            if (vialInst) {
              vialInst.impulse(imp)
              wakeVial(true)
            }
          }
        } catch { /* ignore */ }

        window.addEventListener('pointermove', onWindowMove, true)
        window.addEventListener('pointerup', onWindowUp, true)
        window.addEventListener('pointercancel', onWindowUp, true)
        window.addEventListener('resize', positionPopover, { passive: true })
        doc.addEventListener('pointerdown', onOutsideDown, true)
        doc.addEventListener('keydown', onKey, true)

        const refreshTimer = setInterval(() => {
          if (!disposed && !doc.hidden && !dragSlosh && activeTab === 'current') {
            const live = readLive()
            if (Math.abs(live.metrics.usedFraction - latestMetrics.usedFraction) > 0.004
              || live.metrics.billedTotal !== latestMetrics.billedTotal
              || live.metrics.running !== latestMetrics.running
              || live.metrics.turns !== latestMetrics.turns
              || live.metrics.steps !== latestMetrics.steps) {
              latestMetrics = live.metrics
              if (vialInst) {
                vialInst.setLevel(Math.max(0.06, Math.min(0.95, live.metrics.usedFraction)))
                if (live.metrics.running) vialInst.impulse(0.35)
                wakeVial(true)
              }
              // Update labels, bars, and KPI tiles in-place — NEVER destroy/recreate WebGL2 canvas!
              if (!updateCurrentTabInPlace(live.metrics)) {
                renderPopoverBody()
              }
            }
          }
        }, 2200)

        return () => {
          disposed = true
          disposeVial()
          clearInterval(refreshTimer)
          if (compactResetTimer) clearTimeout(compactResetTimer)
          window.removeEventListener('pointermove', onWindowMove, true)
          window.removeEventListener('pointerup', onWindowUp, true)
          window.removeEventListener('pointercancel', onWindowUp, true)
          window.removeEventListener('resize', positionPopover)
          doc.removeEventListener('pointerdown', onOutsideDown, true)
          doc.removeEventListener('keydown', onKey, true)
          try { delete window.__dshPrismSlosh } catch { /* ignore */ }
          if (pop.parentNode) pop.parentNode.removeChild(pop)
        }
      }, [open, cfg.enabled, cfg.vialEnabled, readLive, findComposer])

      // Invisible session anchor — ZERO extra button inside the composer toolbar!
      // Clicking DSH's own bottom 3-item status bar directly opens our unified Obsidian Prism popover.
      return h('span', {
        ref: anchorRef,
        hidden: true,
        'aria-hidden': 'true',
        'data-op-pulse-anchor': '1',
        'data-op-session-id': sessionId || '',
      })
    }

    try {
      const disposeSlot = slots.inject('conversation.input.right', () => slots.register({
        name: 'conversation.input.right',
        id: 'dsh-prism-session-telemetry',
        order: 36,
        label: () => 'Prism Context & Session Telemetry',
        inject: (sessionId) => ({ sessionId }),
      }, SessionTelemetryBridge))
      if (typeof disposeSlot === 'function') rootDisposers.push(disposeSlot)
      return true
    } catch {
      registered = false
      return false
    }
  }

  try {
    if (!registerWithScope(ctx) && ctx && typeof ctx.inject === 'function') {
      const disposeInject = ctx.inject(['slots', 'sessions'], (child) => {
        try { registerWithScope(child) } catch { /* fail-open */ }
      })
      if (typeof disposeInject === 'function') rootDisposers.push(disposeInject)
    }
  } catch {
    // Non-fatal: fail-open cleanly.
  }

  return () => {
    disposedRoot = true
    while (rootDisposers.length > 0) {
      const fn = rootDisposers.pop()
      try { if (typeof fn === 'function') fn() } catch { /* ignore */ }
    }
  }
}
