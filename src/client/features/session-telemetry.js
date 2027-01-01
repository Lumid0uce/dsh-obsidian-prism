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
 *           (System & Rules / Messages / Tool Output) with separate capacity and reminder marks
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
import { estimateDshContextTokens } from './context-estimator.js'
import { mountPhysicalWaterVial } from './vial-core.js'
import { prismMotionQuery, prismMotionReduced } from './motion-engine.js'
import { findPrismComposer, prismComposerHasCaret } from './composer-target.js'
import { prismSessionId } from './reading-nav.js'

// The color scale is about capacity; it is not the user's /compact reminder.
const PULSE_CAPACITY_PCT = 85

// These projections can arrive after the usage counters, without another turn.
const PULSE_DETAIL_FIELDS = [
  'tps', 'ttftMs', 'llmMs', 'toolMs', 'model', 'cacheRead', 'cacheHitRate',
  'latestCacheRead', 'latestCacheHitRate', 'usedTokens', 'contextWindow',
]

function pulseDetailsChanged(prev, next) {
  if (PULSE_DETAIL_FIELDS.some(key => prev[key] !== next[key])) return true
  if (next.breakdown.some((seg, i) => seg.tokens !== prev.breakdown[i].tokens || seg.ratio !== prev.breakdown[i].ratio)) return true
  const pq = prev.quota
  const nq = next.quota
  if (Boolean(pq?.fiveHour) !== Boolean(nq?.fiveHour) || Boolean(pq?.weekly) !== Boolean(nq?.weekly)) return true
  if (pq?.fiveHour && nq?.fiveHour && (pq.fiveHour.fraction !== nq.fiveHour.fraction || pq.fiveHour.remaining !== nq.fiveHour.remaining)) return true
  if (pq?.weekly && nq?.weekly && (pq.weekly.fraction !== nq.weekly.fraction || pq.weekly.remaining !== nq.weekly.remaining)) return true
  return false
}

export function contextReminderPercent(value) {
  const n = Number(value)
  return Number.isFinite(n) && n > 1 ? Math.max(60, Math.min(95, Math.round(n))) : 85
}

export function contextCapacityBand(fraction) {
  return fraction >= PULSE_CAPACITY_PCT / 100 ? 'crit' : fraction >= 0.70 ? 'warn' : 'ok'
}

function pulseBooleanFlag(value) {
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    return normalized === 'true' || normalized === '1' || normalized === 'running' || normalized === 'stopping' || normalized === 'active'
  }
  return value === true || value === 1
}

function paintContextLimits(track, legend, cfg) {
  const { t } = createTranslator(cfg.language)
  const reminder = cfg.contextGuard ? contextReminderPercent(cfg.contextGuardThreshold) : null
  const together = reminder === PULSE_CAPACITY_PCT
  const capacity = t(together ? 'pulseSharedLimit' : 'pulseCapacityLimit') + ' ' + PULSE_CAPACITY_PCT + '%'
  const notice = reminder === null ? t('pulseReminderOff') : t('pulseReminder') + ' ' + reminder + '%'
  const text = together ? capacity : capacity + ' · ' + notice
  if (legend.textContent === text) return
  legend.textContent = text
  for (const old of track.querySelectorAll('.op-pulse-thresh')) old.remove()
  const mark = (value, kind) => {
    const tick = track.ownerDocument.createElement('i')
    tick.className = 'op-pulse-thresh'
    tick.dataset.kind = kind
    tick.style.left = value + '%'
    tick.setAttribute('aria-hidden', 'true')
    track.appendChild(tick)
  }
  mark(PULSE_CAPACITY_PCT, 'capacity')
  if (!together && reminder !== null) mark(reminder, 'reminder')
}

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

export function normalizeQuotaWindow(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const used = toFiniteNonNeg(source.usedTokens ?? source.used ?? source.consumed ?? source.consumedTokens)
  const limit = toFiniteNonNeg(source.limitTokens ?? source.limit ?? source.capacity ?? source.maxTokens)
  if (used === null || limit === null || limit <= 0) return null
  const fraction = Math.max(0, Math.min(1, used / limit))
  const resetAt = toFiniteNonNeg(source.resetAt ?? source.resetAtMs ?? source.resetTimestamp)
  return { used, limit, remaining: Math.max(0, limit - used), fraction, resetAt }
}

export function extractQuotaSnapshot(row) {
  const proj = row && typeof row === 'object' ? (row.projectionValues || row.projections || row) : null
  const raw = proj && typeof proj === 'object' ? (proj.quota || proj.quotaUsage || proj.usageQuota) : null
  if (!raw || typeof raw !== 'object') return null
  const fiveHour = normalizeQuotaWindow(raw.fiveHour || raw['5h'] || raw.short || raw.hourly)
  const weekly = normalizeQuotaWindow(raw.weekly || raw['7d'] || raw.week || raw.long)
  return fiveHour || weekly ? { fiveHour, weekly } : null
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
    running: pulseBooleanFlag(row?.running),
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
    provider: String(tl?.provider || tl?.providerId || row?.provider || row?.providerId || '').trim(),
    status: String(row?.status || (pulseBooleanFlag(row?.running) ? 'running' : 'idle')).trim().toLowerCase(),
    quota: extractQuotaSnapshot(row),
  }
}

export function filterSessionStatsRows(rows, filters = {}) {
  const list = Array.isArray(rows) ? rows : []
  const model = String(filters.model || '').trim().toLowerCase()
  const provider = String(filters.provider || '').trim().toLowerCase()
  const status = String(filters.status || '').trim().toLowerCase()
  return list.filter((row) => {
    const rowModel = String(row?.model || '').trim().toLowerCase()
    const rowProvider = String(row?.provider || '').trim().toLowerCase()
    const rowStatus = String(row?.status || (row?.running ? 'running' : 'idle')).trim().toLowerCase()
    return (!model || rowModel === model) && (!provider || rowProvider === provider) && (!status || rowStatus === status)
  })
}

export function normalizeSessionStatsFilters(filters = {}, facets = {}) {
  const selectFacet = (value, values) => {
    const needle = String(value || '').trim().toLowerCase()
    if (!needle || !Array.isArray(values)) return ''
    return values.find((entry) => String(entry).toLowerCase() === needle) || ''
  }
  return {
    model: selectFacet(filters.model, facets.models),
    provider: selectFacet(filters.provider, facets.providers),
    status: selectFacet(filters.status, facets.statuses),
  }
}

export function clearSessionStatsFilters() {
  return { model: '', provider: '', status: '' }
}

export const SESSION_STATS_FILTERS_KEY = 'dsh.obsidianPrism.sessionStatsFilters.v1'

export function loadSessionStatsFilters(storage = (typeof globalThis !== 'undefined' ? globalThis.localStorage : null)) {
  try {
    if (!storage || typeof storage.getItem !== 'function') return clearSessionStatsFilters()
    const raw = JSON.parse(storage.getItem(SESSION_STATS_FILTERS_KEY) || '{}')
    return {
      model: String(raw?.model || '').trim(),
      provider: String(raw?.provider || '').trim(),
      status: String(raw?.status || '').trim(),
    }
  } catch {
    return clearSessionStatsFilters()
  }
}

export function saveSessionStatsFilters(filters = {}, storage = (typeof globalThis !== 'undefined' ? globalThis.localStorage : null)) {
  const next = {
    model: String(filters.model || '').trim(),
    provider: String(filters.provider || '').trim(),
    status: String(filters.status || '').trim(),
  }
  try { if (storage && typeof storage.setItem === 'function') storage.setItem(SESSION_STATS_FILTERS_KEY, JSON.stringify(next)) } catch { /* storage is optional */ }
  return next
}

// DSH session bindings can expose numeric IDs while aggregate keys are always
// strings (Object.keys). Compare the identity, not the transport type.
export function sameSessionId(left, right) {
  if (left === undefined || left === null || right === undefined || right === null) return false
  const a = String(left).trim()
  const b = String(right).trim()
  return Boolean(a) && a === b
}

export function aggregateAllSessions(byId, rangeDays = 0, nowMs = Date.now(), filters = {}) {
  const rows = []
  const cutoff = rangeDays > 0 ? nowMs - rangeDays * 86400000 : 0
  if (byId && typeof byId === 'object') {
    const keys = Object.keys(byId)
    for (let i = 0; i < keys.length; i += 1) {
      const id = keys[i]
      const raw = byId[id]
      if (!raw || typeof raw !== 'object' || pulseBooleanFlag(raw.blank)) continue
      const m = extractSessionMetrics(raw)
      if (cutoff > 0 && !(m.updatedAt >= cutoff)) continue
      rows.push({ id, ...m })
    }
  }

  const facets = {
    models: [...new Set(rows.map((row) => row.model).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    providers: [...new Set(rows.map((row) => row.provider).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    statuses: [...new Set(rows.map((row) => row.status || (row.running ? 'running' : 'idle')).filter(Boolean))].sort(),
  }
  const normalizedFilters = normalizeSessionStatsFilters(filters, facets)
  const selectedRows = filterSessionStatsRows(rows, normalizedFilters)
  let totalBilled = 0
  let totalInput = 0
  let totalOutput = 0
  let totalCacheRead = 0
  let activeCount = 0

  for (let i = 0; i < selectedRows.length; i += 1) {
    const r = selectedRows[i]
    totalBilled += r.billedTotal
    totalInput += r.inputTotal
    totalOutput += r.outputTokens
    totalCacheRead += r.cacheRead
    if (r.running) activeCount += 1
  }

  selectedRows.sort((a, b) => (b.billedTotal - a.billedTotal) || (b.updatedAt - a.updatedAt))

  return {
    sessionCount: selectedRows.length,
    activeCount,
    totalBilled,
    totalInput,
    totalOutput,
    totalCacheRead,
    cacheHitRate: totalInput > 0 ? totalCacheRead / totalInput : null,
    sessions: selectedRows,
    topSessions: selectedRows.slice(0, 12),
    facets,
    filters: normalizedFilters,
  }
}

export function serializeSessionStatsJson(aggregate) {
  return JSON.stringify(aggregate && typeof aggregate === 'object' ? aggregate : {}, null, 2)
}

export function serializeSessionStatsCsv(aggregate) {
  const rows = Array.isArray(aggregate?.sessions)
    ? aggregate.sessions
    : (Array.isArray(aggregate?.topSessions) ? aggregate.topSessions : [])
  const esc = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`
  const lines = ['id,title,model,provider,status,billedTotal,usedFraction,running,updatedAt']
  for (const row of rows) {
    lines.push([row.id, row.title || '', row.model || '', row.provider || '', row.status || (row.running ? 'running' : 'idle'), row.billedTotal, row.usedFraction, row.running, row.updatedAt].map(esc).join(','))
  }
  return lines.join('\n')
}

export function findNativeFooterStrip(composerEl) {
  if (!composerEl || composerEl.nodeType !== 1) return null
  // A percentage alone can be a warning or upload progress, not the DSH dock.
  const STAT_RE = /(?:tok\/s|\btok(?:ens?)?\b|缓存(?:命中)?|cache|轮\s*(?:·\s*)?\d+\s*步|\bturns?\b|\bsteps?\b)/i
  const excluded = node => node.closest?.(
    `#${POPOVER_ID}, #dsh-prism-context-guard, [hidden], [inert], [aria-hidden="true"], [role="dialog"], [role="menu"]`
  )
  const isCandidate = (node) => {
    if (!node || node.nodeType !== 1 || node === composerEl) return false
    if (node.getAttribute && node.getAttribute('data-composer-card') !== null) return false
    if (node.id === POPOVER_ID || excluded(node)) return false
    const text = (node.textContent || '').replace(/\s+/g, ' ').trim()
    if (!text || text.length > 220) return false
    const hasOfficialStat = Boolean(node.querySelector && node.querySelector('[data-composer-stat]'))
    if (!hasOfficialStat && !node.hasAttribute?.('data-composer-dock') && !STAT_RE.test(text)) return false
    if (node.querySelector && node.querySelector('textarea, [contenteditable="true"], article, [data-composer-card]')) return false
    return true
  }

  // 0. DSH 0.3.0+ official `[data-composer-dock]` directly beneath `[data-composer-card]`
  const parent = composerEl.parentElement
  if (parent && typeof parent.querySelector === 'function') {
    const dock = parent.querySelector('[data-composer-dock]')
    if (dock && !excluded(dock) && (isCandidate(dock) || (dock.querySelector && dock.querySelector('[data-composer-stat], button')))) {
      return dock
    }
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

export async function insertCompactIntoComposer(doc, composerEl, sessionId, readSession) {
  const cmd = '/compact'
  const stale = () => Boolean(readSession && (readSession() !== sessionId && !sameSessionId(readSession(), sessionId)))
  if (stale()) return 'stale'
  try {
    const emptyComposer = () => {
      const el = findPrismComposer(doc, sessionId)
      if (!el || (composerEl && !composerEl.contains(el))) return null
      const draft = el.value ?? el.innerText ?? el.textContent ?? ''
      return String(draft).replace(/\u200b/g, '').trim() ? null : el
    }
    const editor = emptyComposer()
    if (editor) {
      editor.focus({ preventScroll: true })
      // DSH may restore an unsent draft, switch sessions or replace the
      // editor synchronously on focus. Never overwrite that new state.
      if (stale()) return 'stale'
      if (emptyComposer() === editor) {
        if (editor.tagName === 'TEXTAREA') {
          const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set
          if (setter) setter.call(editor, cmd)
          else editor.value = cmd
          editor.dispatchEvent(new Event('input', { bubbles: true }))
          return 'inserted'
        }
        if (prismComposerHasCaret(doc, editor) && doc.execCommand?.('insertText', false, cmd)) return 'inserted'
      }
    }
  } catch { /* fall back to clipboard */ }
  if (stale()) return 'stale'
  try {
    await navigator.clipboard.writeText(cmd)
    return 'copied'
  } catch { return 'failed' }
}

/**
 * Mounts the Obsidian Prism Context Vial & Session Telemetry HUD into DSH's
 * `conversation.input.right` slot via non-blocking Cordis sub-injection.
 */
function detectComposerModelName(composerEl) {
  if (!composerEl || typeof composerEl.querySelectorAll !== 'function') return ''
  try {
    const btns = composerEl.querySelectorAll('button')
    for (let i = 0; i < btns.length; i += 1) {
      const btn = btns[i]
      const txt = (btn.textContent || '').replace(/\s+/g, ' ').trim()
      if (!txt || txt.length < 3 || txt.length > 64) continue
      if (/(?:claude|deepseek|gemini|gpt|o1|o3|o4|qwen|kimi|glm|minimax|llama|mistral|sonnet|opus|haiku|flash|pro|codex)/i.test(txt)) {
        return txt.replace(/\s+(?:Max|High|Medium|Low|Off|Minimal|None)$/i, '').trim()
      }
    }
  } catch { /* ignore */ }
  return ''
}

function formatWallMs(ms) {
  const { num, unit } = formatLatencySplit(ms)
  return num + unit
}

function formatLatencySplit(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return { num: '—', unit: '' }
  const millis = Math.round(ms)
  if (millis < 1000) return { num: String(millis), unit: 'ms' }
  const tenths = Math.round(ms / 100)
  if (tenths < 600) return { num: (tenths / 10).toFixed(1), unit: 's' }
  // Round the whole duration first so seconds carry into the next minute.
  const seconds = Math.round(ms / 1000)
  return { num: `${Math.floor(seconds / 60)}m${seconds % 60}`, unit: 's' }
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
            const liveQuota = readFace('quota') ?? readFace('quotaUsage')
            if (liveStats !== undefined || livePressure !== undefined || liveBreakdown !== undefined || liveUsage !== undefined || liveQuota !== undefined) {
              const baseProj = (row && (row.projectionValues || row.projections)) || {}
              enrichedRow = {
                ...(row || {}),
                projectionValues: {
                  ...baseProj,
                  ...(livePressure !== undefined ? { contextPressure: livePressure } : {}),
                  ...(liveBreakdown !== undefined ? { contextBreakdown: liveBreakdown } : {}),
                  ...(liveUsage !== undefined ? { tokenUsage: liveUsage } : {}),
                  ...(liveStats !== undefined ? { sessionStats: liveStats } : {}),
                  ...(liveQuota !== undefined ? { quota: liveQuota } : {}),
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
        if (!m.model) {
          const detectedModel = detectComposerModelName(composer)
          if (detectedModel) m.model = detectedModel
        }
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
        let previousTitle = null
        let observer = null
        let scanRaf = 0

        const onWindowClickCapture = (ev) => {
          if (!boundFooter || !boundFooter.isConnected) {
            bindIfFound()
          }
          if (!boundFooter) return
          const target = ev.target
          if (!target || !boundFooter.contains(target)) return
          // Shift+Click always falls through to DSH's native Activity/Usage/ContextMeter dialog;
          // normal left-click anywhere on the bottom dock opens Prism's unified WebGL2 Vial & Telemetry HUD.
          if (ev.shiftKey) return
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
            if (previousTitle === null) boundFooter.removeAttribute('title')
            else boundFooter.setAttribute('title', previousTitle)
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
          previousTitle = boundFooter.getAttribute('title')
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
          observer = new MutationObserver(() => {
            if (!boundFooter?.isConnected) scheduleBind()
          })
          // Rebinding needs structural changes only, never a whole-page text observer.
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
      }, [cfg.enabled, cfg.vialEnabled, cfg.language, open, sessionId, findComposer])

      // Popover portal (pure DOM, anchored cleanly above DSH's native bottom 3-item strip)
      React.useEffect(() => {
        if (!open || !cfg.enabled || !cfg.vialEnabled || typeof document === 'undefined') return undefined

        const doc = document
        const existing = doc.getElementById(POPOVER_ID)
        if (existing && existing.parentNode) existing.parentNode.removeChild(existing)

        let activeTab = 'current'
        let vialMode = loadSavedVialMode()
        let rangeDays = 0
        const rememberedStatsFilters = loadSessionStatsFilters()
        let statsModelFilter = rememberedStatsFilters.model
        let statsProviderFilter = rememberedStatsFilters.provider
        let statsStatusFilter = rememberedStatsFilters.status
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

        const motionMedia = prismMotionQuery()
        const isReducedMotion = () => prismMotionReduced(store.get(), motionMedia)
        let vialInst = null
        let hasBootSplashed = false
        let gridEl = null
        let railEl = null
        const VIAL_W = 94
        const VIAL_H = 204

        const isVialVisible = () => vialMode === 'vial' || Boolean(railEl && railEl.isConnected)

        const disposeVial = () => {
          stopRaf()
          if (vialInst) {
            try { vialInst.dispose() } catch { /* ignore */ }
            vialInst = null
          }
        }

        let winBlurred = false
        const isDocBgHidden = () => Boolean(doc && doc.hidden && doc.visibilityState !== 'prerender')

        const renderVialFrame = (ts) => {
          rafId = 0
          if (disposed || !vialInst || !isVialVisible() || isDocBgHidden() || winBlurred) {
            lastTs = 0
            return
          }
          // Keep 60fps strictly for active pointer drag/slosh; use ~30fps for calm/streaming ambient shimmer.
          // Thresholds sit below 1x (16.67ms) and 2x (33.33ms) 60Hz vsync intervals to avoid frame-skip judder.
          const interactive = Boolean(dragSlosh || hoveredSlice >= 0 || (Date.now() - lastInteractionAt <= 900))
          const minGapMs = interactive ? 12 : 28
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

        const scheduleVialFrame = (markInteractive = false) => {
          if (markInteractive) lastInteractionAt = Date.now()
          if (disposed || !vialInst || !isVialVisible() || isDocBgHidden() || winBlurred) return
          if (isReducedMotion()) {
            if (!vialInst.isSettled()) vialInst.step(0.016)
            return
          }
          if (!rafId && typeof requestAnimationFrame === 'function') {
            lastTs = 0
            rafId = requestAnimationFrame(renderVialFrame)
          }
        }

        const wakeVial = (markInteractive = false) => {
          if (markInteractive) lastInteractionAt = Date.now()
          if (disposed || !vialInst || !isVialVisible() || isDocBgHidden()) return
          try { vialInst.wake() } catch { /* ignore */ }
          scheduleVialFrame(false)
        }

        const positionPopover = () => {
          const anchor = (footerRef.current && footerRef.current.isConnected)
            ? footerRef.current
            : findComposer()
          if (!anchor || typeof anchor.getBoundingClientRect !== 'function') return
          const ar = anchor.getBoundingClientRect()
          const vw = window.innerWidth || 1280
          const vh = window.innerHeight || 800
          const width = vialMode === 'vial' ? 452 : 348
          const clampedW = Math.min(width, vw - 24)
          pop.style.width = `${clampedW}px`
          const centeredLeft = Math.round(ar.left + ar.width / 2 - clampedW / 2)
          const left = Math.max(12, Math.min(vw - clampedW - 12, centeredLeft))
          // Keep a usable scrollport when the composer occupies most of a
          // short window. The bottom edge may then overlap the composer.
          const minSpace = Math.min(180, Math.max(0, vh - 26))
          const bottom = Math.max(14, Math.min(vh - minSpace - 12, Math.round(vh - ar.top + 10)))
          pop.style.maxHeight = Math.max(0, vh - bottom - 12) + 'px'
          pop.style.left = `${left}px`
          pop.style.bottom = `${bottom}px`
          pop.style.top = 'auto'
        }

        let currentTabRefs = null

        const MODE_ANIM_MS = 260
        const MODE_PATH_TO_BAR = 'M2 5h12M2 8h8M2 11h10'
        const MODE_PATH_TO_VIAL = 'M5.5 2.5h5v9.5a2.5 2.5 0 0 1-5 0V2.5zM5.5 8h5'

        let modeAnimCleanup = null
        let modeBtnAnimTimer = 0
        let modeBtnAnimEl = null

        const clearModeBtnAnim = () => {
          if (modeBtnAnimTimer) {
            clearTimeout(modeBtnAnimTimer)
            modeBtnAnimTimer = 0
          }
          if (modeBtnAnimEl) {
            modeBtnAnimEl.classList.remove('is-flipping')
            modeBtnAnimEl = null
          }
        }

        const clearModeAnim = (opts = {}) => {
          if (modeAnimCleanup) {
            const fn = modeAnimCleanup
            modeAnimCleanup = null
            try { fn() } catch { /* ignore */ }
          }
          if (!opts.keepAttr) {
            pop.removeAttribute('data-mode-anim')
          }
        }

        const buildVialRail = (live, m, t) => {
          disposeVial()

          const pctInt = Math.round(m.usedFraction * 100)
          const pctText = m.usedFraction < 0.1 && m.usedFraction > 0
            ? `${(m.usedFraction * 100).toFixed(1)}%`
            : `${pctInt}%`
          const warnLevel = contextCapacityBand(m.usedFraction)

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
          const reduceM = isReducedMotion()
          vialInst = mountPhysicalWaterVial(cv, {
            isDark: isDarkNow,
            streaming: Boolean(!reduceM && m.running),
            fill: Math.max(0.06, Math.min(0.95, m.usedFraction)),
            maxTokens: m.contextWindow,
            reduceMotion: reduceM,
            onWake: () => scheduleVialFrame(true),
            getState: () => {
              const cfgNow = store.get()
              const darkNow = Boolean(doc.body && doc.body.hasAttribute('data-ds-dark-theme'))
              const fNow = Math.max(0.06, Math.min(0.95, latestMetrics.usedFraction))
              const modelTxt = latestMetrics.model || (live.composer && live.composer.textContent) || ''
              const campNow = /claude|anthropic/i.test(modelTxt) ? 'claude' : 'gemini'
              return {
                isDark: darkNow,
                lightPreset: cfgNow.lightPreset || 'crystal',
                accentTone: cfgNow.accentTone || 'follow',
                palette: cfgNow.palette || 'obsidian',
                camp: campNow,
                critical: contextCapacityBand(latestMetrics.usedFraction) === 'crit',
                fill: fNow,
                maxTokens: latestMetrics.contextWindow || 512000,
                hoveredSlice,
                streaming: Boolean(!isReducedMotion() && latestMetrics.running),
                ratios: latestMetrics.breakdown.map((b) => b.ratio),
              }
            },
          })

          if (vialInst.getRendererMode() === 'none') {
            // Keep percentage updates even when the webview has no drawing backend.
            disposeVial()
            cv.style.display = 'none'
            cvWrap.removeAttribute('title')
            cvWrap.classList.add('is-static')
            rail.style.setProperty('--op-pulse-level', pctText)
          }

          const wellFt = doc.createElement('div')
          wellFt.className = 'op-pulse-well-ft'
          wellFt.textContent = m.tps !== null
            ? `${m.tps >= 100 ? m.tps.toFixed(0) : m.tps.toFixed(1)} tok/s`
            : (m.running ? t('pulseRunning') : t('pulseIdle'))
          well.appendChild(wellFt)

          rail.appendChild(well)
          return { rail, ctxPct, wellFt }
        }

        const updateModeButtonUi = (btn, pathEl, t, animate) => {
          const nextTitle = vialMode === 'vial' ? t('pulseModeBar') : t('pulseModeVial')
          btn.title = nextTitle
          btn.setAttribute('aria-label', nextTitle)
          pathEl.setAttribute('d', vialMode === 'vial' ? MODE_PATH_TO_BAR : MODE_PATH_TO_VIAL)
          clearModeBtnAnim()
          if (animate && !isReducedMotion()) {
            void btn.offsetWidth
            btn.classList.add('is-flipping')
            modeBtnAnimEl = btn
            modeBtnAnimTimer = setTimeout(() => {
              if (modeBtnAnimEl === btn) {
                btn.classList.remove('is-flipping')
                modeBtnAnimEl = null
              }
              modeBtnAnimTimer = 0
            }, 200)
          }
        }

        const toggleVialModeAnimated = (btn, pathEl) => {
          if (disposed || !pop.isConnected || !gridEl || !gridEl.isConnected) {
            vialMode = vialMode === 'vial' ? 'bar' : 'vial'
            saveVialMode(vialMode)
            hasBootSplashed = false
            renderPopoverBody()
            return
          }

          const targetMode = vialMode === 'vial' ? 'bar' : 'vial'
          vialMode = targetMode
          saveVialMode(vialMode)

          const live = readLive()
          const m = live.metrics
          latestMetrics = m
          const curCfg = store.get()
          const { t } = createTranslator(curCfg.language)

          updateModeButtonUi(btn, pathEl, t, true)

          // Reduced motion fallback: synchronous in-place switch without transition
          if (isReducedMotion()) {
            clearModeAnim()
            pop.setAttribute('data-mode', targetMode)
            if (targetMode === 'vial') {
              if (!railEl || !railEl.isConnected) {
                const built = buildVialRail(live, m, t)
                railEl = built.rail
                gridEl.insertBefore(railEl, gridEl.firstChild)
                if (currentTabRefs) {
                  currentTabRefs.ctxPct = built.ctxPct
                  currentTabRefs.wellFt = built.wellFt
                }
              }
              railEl.removeAttribute('data-collapsed')
              gridEl.classList.add('has-vial')
              if (vialInst) {
                hasBootSplashed = true
                wakeVial(true)
              }
            } else {
              disposeVial()
              if (railEl && railEl.parentNode) {
                railEl.parentNode.removeChild(railEl)
              }
              railEl = null
              if (currentTabRefs) {
                currentTabRefs.ctxPct = null
                currentTabRefs.wellFt = null
              }
              gridEl.classList.remove('has-vial')
            }
            positionPopover()
            return
          }

          const wasAnimating = Boolean(modeAnimCleanup) || pop.hasAttribute('data-mode-anim')
          clearModeAnim({ keepAttr: wasAnimating })

          if (targetMode === 'vial') {
            // Expand ('bar' -> 'vial') or seamlessly reverse an in-flight collapse
            let rail = (railEl && railEl.isConnected) ? railEl : null
            if (!rail) {
              const built = buildVialRail(live, m, t)
              rail = built.rail
              railEl = rail
              rail.setAttribute('data-collapsed', '1')
              gridEl.insertBefore(rail, gridEl.firstChild)
              if (currentTabRefs) {
                currentTabRefs.ctxPct = built.ctxPct
                currentTabRefs.wellFt = built.wellFt
              }
              // Commit collapsed geometry before enabling transitions
              void rail.offsetWidth
              void pop.offsetWidth
            }

            pop.setAttribute('data-mode-anim', '1')
            pop.setAttribute('data-mode', 'vial')
            gridEl.classList.add('has-vial')
            rail.removeAttribute('data-collapsed')
            positionPopover()

            if (vialInst) {
              hasBootSplashed = true
              vialInst.impulse(1.35)
              vialInst.spawnDroplet()
              wakeVial(true)
            }

            let finished = false
            let timer = 0
            const onEnd = (ev) => {
              if (ev.target !== rail || ev.propertyName !== 'width') return
              finishExpand()
            }
            const detach = () => {
              if (timer) {
                clearTimeout(timer)
                timer = 0
              }
              rail.removeEventListener('transitionend', onEnd)
            }
            const finishExpand = () => {
              if (finished) return
              finished = true
              detach()
              if (modeAnimCleanup === detach) modeAnimCleanup = null
              if (disposed || !pop.isConnected) return
              pop.removeAttribute('data-mode-anim')
            }
            modeAnimCleanup = detach
            rail.addEventListener('transitionend', onEnd)
            timer = setTimeout(finishExpand, MODE_ANIM_MS + 60)
            return
          }

          // Collapse ('vial' -> 'bar') or seamlessly reverse an in-flight expand
          const rail = (railEl && railEl.isConnected) ? railEl : null
          if (!rail) {
            clearModeAnim()
            pop.setAttribute('data-mode', 'bar')
            gridEl.classList.remove('has-vial')
            positionPopover()
            return
          }

          if (vialInst) {
            vialInst.impulse(-1.2)
            wakeVial(true)
          }

          if (!wasAnimating) {
            void rail.offsetWidth
            void pop.offsetWidth
          }

          pop.setAttribute('data-mode-anim', '1')
          pop.setAttribute('data-mode', 'bar')
          gridEl.classList.remove('has-vial')
          rail.setAttribute('data-collapsed', '1')
          positionPopover()

          let finished = false
          let timer = 0
          const onEnd = (ev) => {
            if (ev.target !== rail || ev.propertyName !== 'width') return
            finishCollapse()
          }
          const detach = () => {
            if (timer) {
              clearTimeout(timer)
              timer = 0
            }
            rail.removeEventListener('transitionend', onEnd)
          }
          const finishCollapse = () => {
            if (finished) return
            finished = true
            detach()
            if (modeAnimCleanup === detach) modeAnimCleanup = null
            if (disposed) return
            pop.removeAttribute('data-mode-anim')
            if (vialMode !== 'bar') return
            disposeVial()
            if (rail.parentNode) {
              rail.parentNode.removeChild(rail)
            }
            if (railEl === rail) railEl = null
            if (currentTabRefs) {
              currentTabRefs.ctxPct = null
              currentTabRefs.wellFt = null
            }
          }
          modeAnimCleanup = detach
          rail.addEventListener('transitionend', onEnd)
          timer = setTimeout(finishCollapse, MODE_ANIM_MS + 60)
        }

        const readCacheMode = () => {
          try {
            if (typeof localStorage !== 'undefined' && localStorage.getItem(CACHE_MODE_STORAGE_KEY) === 'latest') {
              return 'latest'
            }
          } catch { /* ignore */ }
          return 'avg'
        }

        const updateCurrentTabInPlace = (m) => {
          if (!currentTabRefs) return false
          const curCfg = store.get()
          const { locale, t } = createTranslator(curCfg.language)
          const pctInt = Math.round(m.usedFraction * 100)
          const pctText = m.usedFraction < 0.1 && m.usedFraction > 0
            ? `${(m.usedFraction * 100).toFixed(1)}%`
            : `${pctInt}%`
          const remInt = Math.max(0, 100 - pctInt)
          const warnLevel = contextCapacityBand(m.usedFraction)

          if (currentTabRefs.ctxPct) {
            currentTabRefs.ctxPct.setAttribute('data-warn', warnLevel)
            currentTabRefs.ctxPct.textContent = pctText
            if (railEl && !vialInst) railEl.style.setProperty('--op-pulse-level', pctText)
          }
          if (currentTabRefs.wellFt) {
            currentTabRefs.wellFt.textContent = m.tps !== null
              ? `${m.tps >= 100 ? m.tps.toFixed(0) : m.tps.toFixed(1)} tok/s`
              : (m.running ? t('pulseRunning') : t('pulseIdle'))
          }
          if (currentTabRefs.heroPct) {
            currentTabRefs.heroPct.setAttribute('data-warn', warnLevel)
            currentTabRefs.heroPct.textContent = pctText
          }
          if (currentTabRefs.heroSub) {
            currentTabRefs.heroSub.textContent = `${t('pulseUsed')} · ${remInt}% ${t('pulseRemaining')}`
          }
          if (currentTabRefs.capLine) {
            currentTabRefs.capLine.textContent = `${formatCompactTokens(m.usedTokens)} / ${formatCompactTokens(m.contextWindow)}`
          }
          for (let s = 0; s < 3; s += 1) {
            const seg = m.breakdown[s]
            if (currentTabRefs.segEls[s]) {
              currentTabRefs.segEls[s].style.width = `${(Math.min(1, seg.ratio) * 100).toFixed(2)}%`
            }
          }
          if (typeof currentTabRefs.updateModelLine === 'function') currentTabRefs.updateModelLine()

          // Row 4: 3-column horizontal metric strip
          if (currentTabRefs.speedNum) {
            currentTabRefs.speedNum.textContent = m.tps !== null
              ? (m.tps >= 100 ? m.tps.toFixed(0) : m.tps.toFixed(1))
              : '—'
          }
          if (currentTabRefs.speedUnit) {
            currentTabRefs.speedUnit.textContent = m.tps !== null ? 'tok/s' : ''
          }
          if (currentTabRefs.speedSub) {
            currentTabRefs.speedSub.textContent = (m.turns !== null || m.steps !== null)
              ? `${m.turns ?? 0} ${t('pulseTurns')} ${m.steps ?? 0} ${t('pulseSteps')}`
              : (m.running ? t('pulseRunning') : t('pulseIdle'))
          }

          const latPrimary = m.ttftMs !== null ? formatLatencySplit(m.ttftMs) : formatLatencySplit(m.llmMs)
          if (currentTabRefs.latNum) currentTabRefs.latNum.textContent = latPrimary.num
          if (currentTabRefs.latUnit) currentTabRefs.latUnit.textContent = latPrimary.unit
          if (currentTabRefs.latSub) {
            if (m.llmMs > 0) {
              currentTabRefs.latSub.textContent = m.toolMs > 0
                ? `${t('pulseModelTime')} ${formatWallMs(m.llmMs)} · ${t('pulseToolTime')} ${formatWallMs(m.toolMs)}`
                : `${t('pulseModelTime')} ${formatWallMs(m.llmMs)}`
            } else {
              currentTabRefs.latSub.textContent = m.running ? t('pulseRunning') : t('pulseIdle')
            }
          }

          const cacheMode = readCacheMode()
          const useLatestCache = cacheMode === 'latest' && m.latestCacheHitRate !== null
          const shownCacheRate = useLatestCache ? m.latestCacheHitRate : m.cacheHitRate
          const shownCacheRead = useLatestCache ? m.latestCacheRead : m.cacheRead
          const cacheModeTag = useLatestCache ? t('pulseCacheLatest') : t('pulseCacheAvg')
          if (currentTabRefs.cacheTag) currentTabRefs.cacheTag.textContent = cacheModeTag
          if (currentTabRefs.cacheVal) {
            currentTabRefs.cacheVal.textContent = shownCacheRate !== null
              ? `${(shownCacheRate * 100).toFixed(shownCacheRate >= 0.995 || shownCacheRate === 0 ? 0 : 1)}%`
              : '—'
          }
          if (currentTabRefs.cacheSub) {
            if (useLatestCache && m.cacheHitRate !== null) {
              currentTabRefs.cacheSub.textContent = `${t('pulseCacheAvg')} ${Math.round(m.cacheHitRate * 100)}%`
            } else {
              currentTabRefs.cacheSub.textContent = shownCacheRead > 0
                ? `${t('pulseCacheRead')} ${formatCompactTokens(shownCacheRead)}`
                : t('pulseCacheEmpty')
            }
          }

          // Row 5: Bottom compact usage bars (when in 'current' sub-view)
          if (currentTabRefs.usageBadge && activeTab === 'current') {
            currentTabRefs.usageBadge.textContent = m.billedTotal > 0
              ? `${formatCompactTokens(m.billedTotal)} tok`
              : t('pulseIdle')
          }
          if (activeTab === 'current') {
            if (currentTabRefs.barCacheFill) {
              const cPct = m.cacheHitRate !== null ? Math.round(m.cacheHitRate * 100) : 0
              currentTabRefs.barCacheFill.style.width = `${Math.max(0, Math.min(100, cPct))}%`
              if (currentTabRefs.barCacheVal) {
                currentTabRefs.barCacheVal.textContent = m.cacheHitRate !== null
                  ? `${cPct}% · ${formatCompactTokens(m.cacheRead)}`
                  : '—'
              }
            }
            if (currentTabRefs.barWinFill) {
              currentTabRefs.barWinFill.style.width = `${remInt}%`
              if (currentTabRefs.barWinVal) {
                currentTabRefs.barWinVal.textContent = `${remInt}% · ${formatCompactTokens(m.freeTokens)}`
              }
              const bookTip = pickBookEquivalent(m.billedTotal || m.usedTokens, locale)
              if (bookTip && currentTabRefs.usageWrap) currentTabRefs.usageWrap.title = bookTip
            }
            const qRefs = currentTabRefs.quotaRefs || {}
            if (Boolean(qRefs.fiveHour) !== Boolean(m.quota?.fiveHour) || Boolean(qRefs.weekly) !== Boolean(m.quota?.weekly)) {
              return false
            }
            for (const [k, winQuota] of [['fiveHour', m.quota?.fiveHour], ['weekly', m.quota?.weekly]]) {
              const ref = qRefs[k]
              if (ref && winQuota) {
                const usedPct = Math.round(winQuota.fraction * 100)
                ref.fill.style.width = `${Math.max(0, Math.min(100, usedPct))}%`
                ref.vEl.textContent = `${usedPct}% · ${formatCompactTokens(winQuota.remaining)} ${t('pulseQuotaRemaining')}`
              }
            }
          }
          return true
        }

        const renderPopoverBody = () => {
          clearModeAnim()
          clearModeBtnAnim()
          disposeVial()
          currentTabRefs = null
          gridEl = null
          railEl = null
          while (pop.firstChild) pop.removeChild(pop.firstChild)

          const live = readLive()
          const m = live.metrics
          latestMetrics = m
          const curCfg = store.get()
          const { locale, t } = createTranslator(curCfg.language)

          pop.setAttribute('data-mode', vialMode)

          const pctInt = Math.round(m.usedFraction * 100)
          const pctText = m.usedFraction < 0.1 && m.usedFraction > 0
            ? `${(m.usedFraction * 100).toFixed(1)}%`
            : `${pctInt}%`
          const remInt = Math.max(0, 100 - pctInt)
          const warnLevel = contextCapacityBand(m.usedFraction)

          const grid = doc.createElement('div')
          grid.className = vialMode === 'vial' ? 'op-pulse-grid has-vial' : 'op-pulse-grid'
          gridEl = grid

          let ctxPctEl = null
          let wellFtEl = null

          // Left Full-Height Shallow-Water Physical Vial Rail (1:1 Antigravity Obsidian Prism geometry)
          if (vialMode === 'vial') {
            const built = buildVialRail(live, m, t)
            railEl = built.rail
            ctxPctEl = built.ctxPct
            wellFtEl = built.wellFt
            grid.appendChild(railEl)
          }

          // Right Compact Swiss Dashboard Column
          const col = doc.createElement('div')
          col.className = 'op-pulse-main'

          // Row 1: Title Bar + Mode icon + Compact pill (drag horizontally to slosh!)
          const head = doc.createElement('div')
          head.className = 'op-pulse-head'
          head.addEventListener('pointerdown', (ev) => {
            if (ev.target && ev.target.closest && ev.target.closest('button')) return
            if (vialMode !== 'vial' || !vialInst || isReducedMotion()) return
            dragSlosh = true
            dragLastX = ev.clientX || 0
            head.setAttribute('data-dragging', '1')
          })

          const titleEl = doc.createElement('div')
          titleEl.className = 'op-pulse-title'
          titleEl.textContent = t('pulseWindowTitle')
          head.appendChild(titleEl)

          const acts = doc.createElement('div')
          acts.className = 'op-pulse-acts'

          const modeBtn = doc.createElement('button')
          modeBtn.type = 'button'
          modeBtn.className = 'op-pulse-act op-pulse-icon-btn'
          modeBtn.title = vialMode === 'vial' ? t('pulseModeBar') : t('pulseModeVial')
          modeBtn.setAttribute('aria-label', modeBtn.title)
          const SVG_NS = 'http://www.w3.org/2000/svg'
          const modeSvg = doc.createElementNS(SVG_NS, 'svg')
          modeSvg.setAttribute('width', '12')
          modeSvg.setAttribute('height', '12')
          modeSvg.setAttribute('viewBox', '0 0 16 16')
          modeSvg.setAttribute('fill', 'none')
          modeSvg.setAttribute('stroke', 'currentColor')
          modeSvg.setAttribute('stroke-width', '1.5')
          const modePath = doc.createElementNS(SVG_NS, 'path')
          modePath.setAttribute('d', vialMode === 'vial' ? MODE_PATH_TO_BAR : MODE_PATH_TO_VIAL)
          modePath.setAttribute('stroke-linecap', 'round')
          modePath.setAttribute('stroke-linejoin', 'round')
          modeSvg.appendChild(modePath)
          modeBtn.appendChild(modeSvg)
          modeBtn.addEventListener('click', (ev) => {
            ev.stopPropagation()
            toggleVialModeAnimated(modeBtn, modePath)
          })
          acts.appendChild(modeBtn)

          const compactBtn = doc.createElement('button')
          compactBtn.type = 'button'
          compactBtn.className = 'op-pulse-act op-pulse-compact'
          compactBtn.textContent = `✦ ${t('pulseCompactShort')}`
          compactBtn.title = t('pulseCompactTip')
          compactBtn.addEventListener('click', async (ev) => {
            ev.stopPropagation()
            if (disposed || !compactBtn.isConnected) return
            compactBtn.disabled = true
            const readSession = () => prismSessionId(scope) || sessionId
            const result = await insertCompactIntoComposer(doc, live.composer, sessionId, readSession)
            if (disposed || !compactBtn.isConnected) return
            compactBtn.disabled = false
            if (result === 'stale' || (readSession() !== sessionId && !sameSessionId(readSession(), sessionId))) return
            compactBtn.textContent = result === 'failed' ? t('annCopyFailed')
              : '✓ ' + t(result === 'inserted' ? 'pulseInserted' : 'pulseCopied')
            if (compactResetTimer) clearTimeout(compactResetTimer)
            compactResetTimer = setTimeout(() => {
              if (!disposed) compactBtn.textContent = `✦ ${t('pulseCompactShort')}`
            }, 1400)
          })
          acts.appendChild(compactBtn)
          head.appendChild(acts)
          col.appendChild(head)

          // Row 2: Hero Stat Line (`52%  已用 · 48% 剩余`  + right-aligned `266.8k / 512k`)
          const hero = doc.createElement('div')
          hero.className = 'op-pulse-hero'
          const heroLeftWrap = doc.createElement('div')
          heroLeftWrap.className = 'op-pulse-hero-left'
          const heroPct = doc.createElement('span')
          heroPct.className = 'op-pulse-hero-pct'
          heroPct.setAttribute('data-warn', warnLevel)
          heroPct.textContent = pctText
          const heroSub = doc.createElement('span')
          heroSub.className = 'op-pulse-hero-sub'
          heroSub.textContent = `${t('pulseUsed')} · ${remInt}% ${t('pulseRemaining')}`
          heroLeftWrap.appendChild(heroPct)
          heroLeftWrap.appendChild(heroSub)

          const capLine = doc.createElement('div')
          capLine.className = 'op-pulse-cap'
          capLine.textContent = `${formatCompactTokens(m.usedTokens)} / ${formatCompactTokens(m.contextWindow)}`
          hero.appendChild(heroLeftWrap)
          hero.appendChild(capLine)
          col.appendChild(hero)

          // Row 3: Active Model Indicator + 3-Segment Breakdown Bar + Compact Dot Legend
          const segNamesFull = [t('pulseSegSystem'), t('pulseSegMessages'), t('pulseSegTools')]
          const segNamesShort = [t('pulseSegSysShort'), t('pulseSegMsgShort'), t('pulseSegToolShort')]
          const segWrap = doc.createElement('div')
          segWrap.className = 'op-pulse-bar-wrap'

          const modelLine = doc.createElement('div')
          modelLine.className = 'op-pulse-model-line'
          const modelDot = doc.createElement('i')
          modelDot.className = 'op-pulse-model-dot'
          const modelText = doc.createElement('span')
          modelText.className = 'op-pulse-model-text'
          modelLine.appendChild(modelDot)
          modelLine.appendChild(modelText)

          const updateModelLine = () => {
            const cur = latestMetrics || m
            if (hoveredSlice >= 0 && hoveredSlice <= 2) {
              const seg = cur.breakdown[hoveredSlice]
              modelLine.setAttribute('data-hover', String(hoveredSlice))
              modelText.textContent = `${segNamesFull[hoveredSlice]} · ${formatCompactTokens(seg.tokens)} (${(seg.ratio * 100).toFixed(1)}%)`
            } else {
              modelLine.removeAttribute('data-hover')
              modelText.textContent = cur.model || `${t('pulseFreeWindow')} ${formatCompactTokens(cur.freeTokens)}`
            }
          }
          updateModelLine()
          segWrap.appendChild(modelLine)

          const trk = doc.createElement('div')
          trk.className = 'op-pulse-bar-trk'
          const segEls = []
          for (let s = 0; s < 3; s += 1) {
            const seg = m.breakdown[s]
            const segEl = doc.createElement('span')
            segEl.className = `op-pulse-seg is-s${s}`
            segEl.style.width = `${(Math.min(1, seg.ratio) * 100).toFixed(2)}%`
            segEl.addEventListener('pointerenter', () => {
              hoveredSlice = s
              updateModelLine()
              wakeVial()
            })
            segEl.addEventListener('pointerleave', () => {
              if (hoveredSlice === s) {
                hoveredSlice = -1
                updateModelLine()
                wakeVial()
              }
            })
            trk.appendChild(segEl)
            segEls.push(segEl)
          }
          const limits = doc.createElement('div')
          limits.className = 'op-pulse-limits'
          paintContextLimits(trk, limits, curCfg)
          segWrap.appendChild(trk)
          segWrap.appendChild(limits)

          const legendRow = doc.createElement('div')
          legendRow.className = 'op-pulse-legend'
          for (let s = 0; s < 3; s += 1) {
            const item = doc.createElement('span')
            item.className = 'op-pulse-legend-item'
            const dot = doc.createElement('i')
            dot.className = `op-pulse-dot is-s${s}`
            const txt = doc.createElement('span')
            txt.textContent = segNamesShort[s]
            item.appendChild(dot)
            item.appendChild(txt)
            item.addEventListener('pointerenter', () => {
              hoveredSlice = s
              updateModelLine()
              wakeVial()
            })
            item.addEventListener('pointerleave', () => {
              if (hoveredSlice === s) {
                hoveredSlice = -1
                updateModelLine()
                wakeVial()
              }
            })
            legendRow.appendChild(item)
          }
          segWrap.appendChild(legendRow)
          col.appendChild(segWrap)

          // Row 4: 3-Column Horizontal Metric Strip (`速度` | `延迟` | `缓存`) — 1:1 Antigravity layout
          const strip = doc.createElement('div')
          strip.className = 'op-pulse-metrics-3 op-pulse-speed-card'

          // Metric 1: Speed
          const mSpeed = doc.createElement('div')
          mSpeed.className = 'op-pulse-mcard'
          const mSpeedLbl = doc.createElement('div')
          mSpeedLbl.className = 'op-pulse-mcard-hd'
          mSpeedLbl.textContent = t('pulseMetricSpeed')
          const mSpeedVal = doc.createElement('div')
          mSpeedVal.className = 'op-pulse-mcard-val'
          const speedNum = doc.createElement('b')
          speedNum.textContent = m.tps !== null ? (m.tps >= 100 ? m.tps.toFixed(0) : m.tps.toFixed(1)) : '—'
          const speedUnit = doc.createElement('span')
          speedUnit.textContent = m.tps !== null ? 'tok/s' : ''
          mSpeedVal.appendChild(speedNum)
          mSpeedVal.appendChild(speedUnit)
          const speedSub = doc.createElement('div')
          speedSub.className = 'op-pulse-mcard-sub'
          speedSub.textContent = (m.turns !== null || m.steps !== null)
            ? `${m.turns ?? 0} ${t('pulseTurns')} ${m.steps ?? 0} ${t('pulseSteps')}`
            : (m.running ? t('pulseRunning') : t('pulseIdle'))
          mSpeed.appendChild(mSpeedLbl)
          mSpeed.appendChild(mSpeedVal)
          mSpeed.appendChild(speedSub)

          // Metric 2: Latency (TTFT + LLM/Tool wall time)
          const mLat = doc.createElement('div')
          mLat.className = 'op-pulse-mcard'
          const mLatLbl = doc.createElement('div')
          mLatLbl.className = 'op-pulse-mcard-hd'
          mLatLbl.textContent = t('pulseMetricLatency')
          const latInit = m.ttftMs !== null ? formatLatencySplit(m.ttftMs) : formatLatencySplit(m.llmMs)
          const mLatVal = doc.createElement('div')
          mLatVal.className = 'op-pulse-mcard-val'
          const latNum = doc.createElement('b')
          latNum.textContent = latInit.num
          const latUnit = doc.createElement('span')
          latUnit.textContent = latInit.unit
          mLatVal.appendChild(latNum)
          mLatVal.appendChild(latUnit)
          const latSub = doc.createElement('div')
          latSub.className = 'op-pulse-mcard-sub'
          latSub.textContent = m.llmMs > 0
            ? (m.toolMs > 0
              ? `${t('pulseModelTime')} ${formatWallMs(m.llmMs)} · ${t('pulseToolTime')} ${formatWallMs(m.toolMs)}`
              : `${t('pulseModelTime')} ${formatWallMs(m.llmMs)}`)
            : (m.running ? t('pulseRunning') : t('pulseIdle'))
          mLat.appendChild(mLatLbl)
          mLat.appendChild(mLatVal)
          mLat.appendChild(latSub)

          // Metric 3: Cache Hit (clickable toggle Avg / Latest)
          const cacheMode = readCacheMode()
          const useLatestCache = cacheMode === 'latest' && m.latestCacheHitRate !== null
          const shownCacheRate = useLatestCache ? m.latestCacheHitRate : m.cacheHitRate
          const shownCacheRead = useLatestCache ? m.latestCacheRead : m.cacheRead
          const cacheModeTag = useLatestCache ? t('pulseCacheLatest') : t('pulseCacheAvg')

          const mCache = doc.createElement('button')
          mCache.type = 'button'
          mCache.className = 'op-pulse-mcard op-pulse-mcard-btn'
          mCache.title = t('pulseCacheToggleTip')
          const mCacheHd = doc.createElement('div')
          mCacheHd.className = 'op-pulse-mcard-hd'
          const cacheLblTxt = doc.createElement('span')
          cacheLblTxt.textContent = t('pulseMetricCache')
          const cacheTag = doc.createElement('em')
          cacheTag.className = 'op-pulse-mcard-tag'
          cacheTag.textContent = cacheModeTag
          mCacheHd.appendChild(cacheLblTxt)
          mCacheHd.appendChild(cacheTag)
          const mCacheVal = doc.createElement('div')
          mCacheVal.className = 'op-pulse-mcard-val'
          const cacheVal = doc.createElement('b')
          cacheVal.textContent = shownCacheRate !== null
            ? `${(shownCacheRate * 100).toFixed(shownCacheRate >= 0.995 || shownCacheRate === 0 ? 0 : 1)}%`
            : '—'
          mCacheVal.appendChild(cacheVal)
          const cacheSub = doc.createElement('div')
          cacheSub.className = 'op-pulse-mcard-sub'
          cacheSub.textContent = (useLatestCache && m.cacheHitRate !== null)
            ? `${t('pulseCacheAvg')} ${Math.round(m.cacheHitRate * 100)}%`
            : (shownCacheRead > 0 ? `${t('pulseCacheRead')} ${formatCompactTokens(shownCacheRead)}` : t('pulseCacheEmpty'))
          mCache.appendChild(mCacheHd)
          mCache.appendChild(mCacheVal)
          mCache.appendChild(cacheSub)
          mCache.addEventListener('click', (ev) => {
            ev.stopPropagation()
            const nextMode = readCacheMode() === 'latest' ? 'avg' : 'latest'
            try {
              if (typeof localStorage !== 'undefined') localStorage.setItem(CACHE_MODE_STORAGE_KEY, nextMode)
            } catch { /* ignore */ }
            updateCurrentTabInPlace(latestMetrics || m)
          })
          const curTelemetryCfg = store.get()
          const metricCards = { speed: mSpeed, latency: mLat, cache: mCache }
          const hiddenMetrics = new Set([
            curTelemetryCfg.hideTelemetrySpeed ? 'speed' : '',
            curTelemetryCfg.hideTelemetryLatency ? 'latency' : '',
            curTelemetryCfg.hideTelemetryCache ? 'cache' : '',
          ])
          const metricOrder = String(curTelemetryCfg.telemetryCardOrder || 'speed,latency,cache')
            .split(',')
            .map((x) => x.trim())
            .filter((x, i, all) => metricCards[x] && all.indexOf(x) === i)
          for (const id of ['speed', 'latency', 'cache']) {
            if (!metricOrder.includes(id)) metricOrder.push(id)
          }
          for (const id of metricOrder) {
            if (!hiddenMetrics.has(id)) {
              metricCards[id].setAttribute('data-op-metric', id)
              strip.appendChild(metricCards[id])
            }
          }
          col.appendChild(strip)

          // Row 5: Bottom Compact Usage / All-Sessions Section (mirrors Antigravity bottom Quota block!)
          const usageWrap = doc.createElement('div')
          usageWrap.className = 'op-pulse-usage'
          const bookTipInit = pickBookEquivalent(m.billedTotal || m.usedTokens, locale)
          if (bookTipInit) usageWrap.title = bookTipInit

          const usageHd = doc.createElement('div')
          usageHd.className = 'op-pulse-usage-hd'
          const usageLeft = doc.createElement('div')
          usageLeft.className = 'op-pulse-usage-left'
          const usageTitle = doc.createElement('span')
          usageTitle.className = 'op-pulse-usage-title'
          usageTitle.textContent = t('pulseUsageTitle')
          const usageBadge = doc.createElement('span')
          usageBadge.className = 'op-pulse-usage-badge'
          usageLeft.appendChild(usageTitle)
          usageLeft.appendChild(usageBadge)

          const segSwitch = doc.createElement('div')
          segSwitch.className = 'op-pulse-tabs'
          segSwitch.setAttribute('role', 'tablist')
          const mkSubTab = (id, label) => {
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
          segSwitch.appendChild(mkSubTab('current', t('pulseTabThis')))
          segSwitch.appendChild(mkSubTab('all', t('pulseTabAllShort')))

          usageHd.appendChild(usageLeft)
          usageHd.appendChild(segSwitch)
          usageWrap.appendChild(usageHd)

          let barCacheFill = null
          let barCacheVal = null
          let barWinFill = null
          let barWinVal = null
          let quotaRefsCurrent = null

          if (activeTab === 'current') {
            usageBadge.textContent = m.billedTotal > 0 ? `${formatCompactTokens(m.billedTotal)} tok` : t('pulseIdle')

            const mkQuotaRow = (lbl, pct, valText, toneCls) => {
              const rowEl = doc.createElement('div')
              rowEl.className = 'op-pulse-qrow'
              const lEl = doc.createElement('span')
              lEl.className = 'op-pulse-qrow-lbl'
              lEl.textContent = lbl
              const barTrk = doc.createElement('div')
              barTrk.className = 'op-pulse-qrow-trk'
              const fill = doc.createElement('i')
              fill.className = toneCls
              fill.style.width = `${Math.max(0, Math.min(100, pct))}%`
              barTrk.appendChild(fill)
              const vEl = doc.createElement('span')
              vEl.className = 'op-pulse-qrow-val'
              vEl.textContent = valText
              rowEl.appendChild(lEl)
              rowEl.appendChild(barTrk)
              rowEl.appendChild(vEl)
              usageWrap.appendChild(rowEl)
              return { fill, vEl }
            }

            const cPct = m.cacheHitRate !== null ? Math.round(m.cacheHitRate * 100) : 0
            const r1 = mkQuotaRow(
              t('pulseBarCache'),
              cPct,
              m.cacheHitRate !== null ? `${cPct}% · ${formatCompactTokens(m.cacheRead)}` : '—',
              'is-cyan'
            )
            barCacheFill = r1.fill
            barCacheVal = r1.vEl

            const r2 = mkQuotaRow(
              t('pulseBarWindow'),
              remInt,
              `${remInt}% · ${formatCompactTokens(m.freeTokens)}`,
              'is-blue'
            )
            barWinFill = r2.fill
            barWinVal = r2.vEl

            const quotaRefs = { fiveHour: null, weekly: null }
            const quotaRows = [
              ['fiveHour', m.quota?.fiveHour, t('pulseQuotaFiveHour')],
              ['weekly', m.quota?.weekly, t('pulseQuotaWeekly')],
            ]
            for (const [qKey, window, label] of quotaRows) {
              if (!window) continue
              const usedPct = Math.round(window.fraction * 100)
              quotaRefs[qKey] = mkQuotaRow(label, usedPct, `${usedPct}% · ${formatCompactTokens(window.remaining)} ${t('pulseQuotaRemaining')}`, 'is-amber')
            }
            quotaRefsCurrent = quotaRefs
          } else {
            const agg = aggregateAllSessions(live.byId, rangeDays, Date.now(), {
              model: statsModelFilter,
              provider: statsProviderFilter,
              status: statsStatusFilter,
            })
            statsModelFilter = agg.filters.model
            statsProviderFilter = agg.filters.provider
            statsStatusFilter = agg.filters.status
            saveSessionStatsFilters({ model: statsModelFilter, provider: statsProviderFilter, status: statsStatusFilter })
            usageBadge.textContent = agg.totalBilled > 0
              ? `${formatCompactTokens(agg.totalBilled)} · ${agg.sessionCount}`
              : String(agg.sessionCount)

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
            if (agg.cacheHitRate !== null) {
              const gCache = doc.createElement('span')
              gCache.className = 'op-pulse-range-meta'
              gCache.textContent = `${t('pulseChipCache')} ${Math.round(agg.cacheHitRate * 100)}%`
              rangeBar.appendChild(gCache)
            }
            const filterSelect = (label, value, values, onChange, display = x => x) => {
              const select = doc.createElement('select')
              select.className = 'op-pulse-filter-select'
              select.setAttribute('aria-label', label)
              const all = doc.createElement('option')
              all.value = ''
              all.textContent = `${label}: ${t('pulseFilterAll')}`
              select.appendChild(all)
              for (const optionValue of values) {
                const option = doc.createElement('option')
                option.value = optionValue
                option.textContent = display(optionValue)
                select.appendChild(option)
              }
              select.value = values.includes(value) ? value : ''
              select.addEventListener('change', (ev) => {
                ev.stopPropagation()
                onChange(select.value)
                renderPopoverBody()
              })
              return select
            }
            rangeBar.appendChild(filterSelect(t('pulseFilterModel'), statsModelFilter, agg.facets.models, value => { statsModelFilter = value; saveSessionStatsFilters({ model: statsModelFilter, provider: statsProviderFilter, status: statsStatusFilter }) }))
            rangeBar.appendChild(filterSelect(t('pulseFilterProvider'), statsProviderFilter, agg.facets.providers, value => { statsProviderFilter = value; saveSessionStatsFilters({ model: statsModelFilter, provider: statsProviderFilter, status: statsStatusFilter }) }))
            rangeBar.appendChild(filterSelect(
              t('pulseFilterStatus'),
              statsStatusFilter,
              agg.facets.statuses,
              value => { statsStatusFilter = value; saveSessionStatsFilters({ model: statsModelFilter, provider: statsProviderFilter, status: statsStatusFilter }) },
              value => value === 'running' ? t('pulseStatusRunning') : value === 'idle' ? t('pulseStatusIdle') : value
            ))
            const clearFilters = doc.createElement('button')
            clearFilters.type = 'button'
            clearFilters.className = 'op-pulse-filter-clear'
            clearFilters.textContent = t('pulseFilterClear')
            clearFilters.setAttribute('aria-label', t('pulseFilterClear'))
            clearFilters.disabled = !statsModelFilter && !statsProviderFilter && !statsStatusFilter
            clearFilters.onclick = (ev) => {
              ev.stopPropagation()
              const cleared = clearSessionStatsFilters()
              statsModelFilter = cleared.model
              statsProviderFilter = cleared.provider
              statsStatusFilter = cleared.status
              saveSessionStatsFilters(cleared)
              renderPopoverBody()
            }
            rangeBar.appendChild(clearFilters)
            const exportStats = async (format) => {
              const text = format === 'csv' ? serializeSessionStatsCsv(agg) : serializeSessionStatsJson(agg)
              try {
                if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text)
                else throw new Error('clipboard unavailable')
              } catch {
                try { window.prompt(t('pulseCopyPrompt'), text) } catch { /* ignore */ }
              }
            }
            for (const format of ['json', 'csv']) {
              const btn = doc.createElement('button')
              btn.type = 'button'
              btn.className = 'op-pulse-export-btn'
              btn.textContent = format.toUpperCase()
              btn.setAttribute('aria-label', t(format === 'json' ? 'pulseExportJson' : 'pulseExportCsv'))
              btn.onclick = (ev) => { ev.stopPropagation(); void exportStats(format) }
              rangeBar.appendChild(btn)
            }
            usageWrap.appendChild(rangeBar)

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
                rowBtn.setAttribute('data-current', sameSessionId(item.id, sessionId) ? '1' : '0')

                const topLine = doc.createElement('div')
                topLine.className = 'op-pulse-sess-top'
                const sTitle = doc.createElement('span')
                sTitle.className = 'op-pulse-sess-title'
                sTitle.textContent = item.title || item.id.slice(0, 12)
                const sVal = doc.createElement('span')
                sVal.className = 'op-pulse-sess-val'
                sVal.textContent = `${formatCompactTokens(item.billedTotal)} · ${Math.round(item.usedFraction * 100)}%`
                topLine.appendChild(sTitle)
                topLine.appendChild(sVal)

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
            usageWrap.appendChild(listWrap)
          }

          col.appendChild(usageWrap)
          grid.appendChild(col)
          pop.appendChild(grid)

          currentTabRefs = {
            ctxPct: ctxPctEl,
            wellFt: wellFtEl,
            heroPct,
            heroSub,
            capLine,
            segEls,
            trk, limits,
            updateModelLine,
            speedNum,
            speedUnit,
            speedSub,
            latNum,
            latUnit,
            latSub,
            cacheTag,
            cacheVal,
            cacheSub,
            usageWrap,
            usageBadge,
            barCacheFill,
            barCacheVal,
            barWinFill,
            barWinVal,
            quotaRefs: quotaRefsCurrent,
          }

          if (vialInst) {
            if (!hasBootSplashed && !isReducedMotion()) {
              hasBootSplashed = true
              vialInst.impulse(1.1)
              vialInst.spawnDroplet()
            }
            wakeVial(true)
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
          if (ev.isComposing || ev.keyCode === 229) return
          if (ev.key === 'Escape') setOpen(false)
        }

        doc.body.appendChild(pop)
        renderPopoverBody()
        try {
          window.__dshPrismSlosh = (imp = 1.6) => {
            if (vialInst && !isReducedMotion()) {
              vialInst.impulse(imp)
              wakeVial(true)
            }
          }
        } catch { /* ignore */ }

        window.addEventListener('pointermove', onWindowMove, { capture: true, passive: true })
        window.addEventListener('pointerup', onWindowUp, true)
        window.addEventListener('pointercancel', onWindowUp, true)
        window.addEventListener('resize', positionPopover, { passive: true })
        doc.addEventListener('pointerdown', onOutsideDown, true)
        doc.addEventListener('keydown', onKey, true)

        // A preference change should not remount the popover or its WebGL context.
        let reduced = isReducedMotion()
        const syncMotion = () => {
          const next = isReducedMotion()
          if (disposed || next === reduced) return
          reduced = next
          stopRaf()
          onWindowUp()
          vialInst?.setReducedMotion(reduced)
          if (!reduced) wakeVial()
        }
        motionMedia?.addEventListener?.('change', syncMotion)

        // Preserve the canvas, hover targets and open tab when only the reminder or visual theme changes.
        let lastVisualKey = `${store.get().palette}|${store.get().accentTone}|${store.get().lightPreset}|${store.get().borealisStudio}`
        const stopLimits = store.subscribe(next => {
          syncMotion()
          if (!disposed && currentTabRefs) {
            paintContextLimits(currentTabRefs.trk, currentTabRefs.limits, next)
          }
          const nextVisKey = `${next.palette}|${next.accentTone}|${next.lightPreset}|${next.borealisStudio}`
          if (!disposed && nextVisKey !== lastVisualKey) {
            lastVisualKey = nextVisKey
            if (!isDocBgHidden() && !winBlurred && isVialVisible()) wakeVial()
          }
        })
        const refreshLiveNow = () => {
          if (disposed || isDocBgHidden() || winBlurred || dragSlosh) return
          const { metrics: next } = readLive()
          const activity = next.billedTotal !== latestMetrics.billedTotal
            || next.running !== latestMetrics.running
            || next.turns !== latestMetrics.turns
            || next.steps !== latestMetrics.steps
          const levelChanged = next.usedFraction !== latestMetrics.usedFraction
          if (activity || levelChanged || pulseDetailsChanged(latestMetrics, next)) {
            latestMetrics = next
            // A late timing or cache update should not wake a sleeping vial.
            if (vialInst && (activity || levelChanged)) {
              vialInst.setLevel(Math.max(0.06, Math.min(0.95, next.usedFraction)))
              if (!isReducedMotion()) {
                if (activity && next.running) vialInst.impulse(0.35)
                wakeVial(true)
              }
            }
            // Update labels, bars, and KPI tiles in-place — NEVER destroy/recreate WebGL2 canvas!
            if (!updateCurrentTabInPlace(next)) {
              renderPopoverBody()
            }
          }
        }

        const onWinBlur = () => {
          winBlurred = true
          onWindowUp()
          stopRaf()
        }
        const onWinFocus = () => {
          winBlurred = false
          refreshLiveNow()
          if (!disposed && !isDocBgHidden() && isVialVisible() && !isReducedMotion()) wakeVial()
        }
        const onVis = () => {
          if (isDocBgHidden()) {
            onWindowUp()
            stopRaf()
          } else {
            try {
              if (winBlurred && typeof doc.hasFocus === 'function' && doc.hasFocus()) winBlurred = false
            } catch { /* ignore */ }
            refreshLiveNow()
            if (!disposed && !winBlurred && isVialVisible() && !isReducedMotion()) wakeVial()
          }
        }
        const onPopInteract = () => {
          if (winBlurred) {
            winBlurred = false
            refreshLiveNow()
            if (!disposed && !isDocBgHidden() && isVialVisible() && !isReducedMotion()) wakeVial(true)
          }
        }
        const onWpOpticsChange = () => {
          if (!disposed && !isDocBgHidden() && !winBlurred && isVialVisible()) wakeVial()
        }
        window?.addEventListener?.('blur', onWinBlur, { passive: true })
        window?.addEventListener?.('focus', onWinFocus, { passive: true })
        window?.addEventListener?.('dsh-prism-wp-optics-change', onWpOpticsChange, { passive: true })
        doc.addEventListener?.('visibilitychange', onVis)
        pop.addEventListener?.('pointerdown', onPopInteract, { capture: true, passive: true })

        const refreshTimer = setInterval(refreshLiveNow, 2200)

        return () => {
          disposed = true
          clearModeAnim()
          clearModeBtnAnim()
          disposeVial()
          stopLimits()
          motionMedia?.removeEventListener?.('change', syncMotion)
          window?.removeEventListener?.('blur', onWinBlur)
          window?.removeEventListener?.('focus', onWinFocus)
          window?.removeEventListener?.('dsh-prism-wp-optics-change', onWpOpticsChange)
          doc.removeEventListener?.('visibilitychange', onVis)
          pop.removeEventListener?.('pointerdown', onPopInteract, true)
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
        label: () => createTranslator(store.get().language).t('pulseSlotLabel'),
        inject: (sessionId) => ({ sessionId }),
      }, SessionTelemetryBridge))
      if (typeof disposeSlot === 'function') rootDisposers.push(disposeSlot)
      else if (disposeSlot && typeof disposeSlot.dispose === 'function') rootDisposers.push(() => disposeSlot.dispose())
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
      else if (disposeInject && typeof disposeInject.dispose === 'function') rootDisposers.push(() => disposeInject.dispose())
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
