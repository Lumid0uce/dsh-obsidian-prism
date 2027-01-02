/**
 * CodexFlow Enhanced Process Rail, Antigravity Minimalist Thinking Flow,
 * Consecutive Step Aggregation, Collapsible Process Image Filmstrip & Failure Guard (`codex-flow.js`).
 *
 * Adapted from upstream RMvdesi/obsidian-prism (`vendor/codex-flow`) and tailored for DSH 0.4.0-rc.2:
 *   - Classifies host `[data-step-process], [data-turn-process]` nodes (`running`/`done`/`error`/`idle`)
 *   - Antigravity Minimalist Flow (`thinkingFlowStyle: "antigravity"`):
 *       * Preserves 100% of native DSH SVG icons (`THINK_ICON`, tool icons, `StateDot`, chevrons)
 *       * Zero React DOM node moves — stamps pure `data-op-cf-*` attributes & managed sibling nodes only
 *       * Auto-expands live streaming `[data-variant="think"]` blocks and smoothly auto-collapses them
 *         into a compact localized elapsed-duration row (`思考了 34 秒` / `Thought for 34s`) once settled,
 *         always respecting manual user toggles
 *       * Auto-expands errored `[data-tool]` / `[data-program-call]` rows (`data-state="error"` / `data-error="true"`)
 *         and badges them (`执行失败` / `Failed`) while keeping completed tools clean single-line rows
 *       * Stamps concise localized step/subagent metadata on `button[data-turn-process]`
 *       * Attaches compact right-aligned mini thumbnails on image-bearing tool headers
 *   - Groups consecutive finished tool steps (>= 3) with a collapsible summary pill
 *   - Shows a calm consecutive-error frustration guard hint when >= 2 error steps stack in a turn
 *   - Renders a collapsible `过程图片 · N 张` horizontal filmstrip + `··· +M` overflow tile + multi-image
 *     frosted lightbox (`ArrowLeft` / `ArrowRight` / `Escape` + bottom thumbnail strip)
 *   - Complete zero-leak teardown of every observer, timer, listener, attribute, and owned node on disable/dispose.
 */
import { createTranslator } from '../../shared/i18n.js'

const CF_SVG_NS = 'http://www.w3.org/2000/svg'
const FLOW_SELECTOR = '[data-step-process], [data-turn-process]'
const THINK_SELECTOR = '[data-variant="think"]'
const TOOL_SELECTOR = '[data-tool], [data-program-call]'
const OWN_ATTR = 'data-dsh-prism-codex-flow'
const STATE_ATTR = 'data-dsh-prism-codex-state'
const DEPTH_ATTR = 'data-dsh-prism-codex-depth'
const CF_OWNED_ATTR = 'data-op-cf-owned'
const CF_COLLAPSED_ATTR = 'data-op-cf-collapsed'
const CF_GROUP_ATTR = 'data-op-cf-group'
const CF_THINK_LIVE_ATTR = 'data-op-cf-think-live'
const CF_THINK_BADGE_ATTR = 'data-op-cf-think-badge'
const CF_TOOL_STATE_ATTR = 'data-op-cf-tool-state'
const CF_TOOL_NOTICE_ATTR = 'data-op-cf-tool-notice'
const CF_ERROR_LABEL_ATTR = 'data-op-cf-error-label'
const CF_TURN_META_ATTR = 'data-op-cf-turn-meta'
const CF_LIGHTBOX_ID = 'dsh-prism-cf-lightbox'
const CF_MIN_FOLD_RUN = 3
const CF_MIN_ERROR_STREAK = 2
const CF_STRIP_VISIBLE_LIMIT = 5
const CF_MAX_COLLECTED_IMAGES = 36
const CF_NOTICE_TOOL_RE = /(?:background|subagent|task|schedule|wait|notify|async|job|agent_team|fleet)/i
const CF_RUNNING_RAW_RE = /^(?:running|active|queued|pending|working|streaming|in_progress|preparing|true|1)$/i
const CF_LIVE_TURN_SELECTOR = '[data-chat-running]:not([data-holding]), [data-tool][data-state="running"], [data-program-call][data-state="running"], [data-step-process][data-streaming]'
const CF_PROSE_ONLY_TAGS = new Set([
  'P', 'LI', 'UL', 'OL', 'SPAN', 'CODE', 'STRONG', 'EM', 'B', 'I', 'A', 'BR',
  'PRE', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  'BLOCKQUOTE', 'HR', 'SMALL', 'DEL', 'SUB', 'SUP',
])
const CF_PROSE_CONTAINER_SEL = '[class*="_thinkBody"], [class*="_markdown"], .markdown-body'

function cfRead(node, names) {
  if (!node || typeof node.getAttribute !== 'function') return ''
  for (const name of names) {
    const value = String(node.getAttribute(name) || '').trim().toLowerCase()
    if (value) return value
  }
  return ''
}

function cfSvg(doc, viewBox, paths, size = 14) {
  if (!doc || typeof doc.createElementNS !== 'function') return null
  const svg = doc.createElementNS(CF_SVG_NS, 'svg')
  svg.setAttribute('viewBox', viewBox)
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '1.8')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  svg.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < paths.length; i += 1) {
    const p = paths[i]
    const el = doc.createElementNS(CF_SVG_NS, p.tag || 'path')
    for (const [k, v] of Object.entries(p)) {
      if (k !== 'tag') el.setAttribute(k, String(v))
    }
    svg.appendChild(el)
  }
  return svg
}

export function normalizeCodexFlowState(node) {
  const raw = cfRead(node, ['data-status', 'data-state', 'data-step-status', 'data-turn-status', 'data-process-status'])
  const errFlag = cfRead(node, ['data-error'])
  if (errFlag === 'true' || errFlag === '1') return 'error'
  const busy = cfRead(node, ['aria-busy', 'data-streaming', 'data-chat-running'])
  if (busy === 'true' || busy === '1' || busy === 'running' || busy === 'active' || busy === 'streaming') return 'running'
  if (/^(running|active|queued|pending|working|streaming|in_progress|preparing)$/.test(raw)) return 'running'
  if (/^(error|failed|failure|rejected|cancelled|canceled|blocked)$/.test(raw)) return 'error'
  if (/^(done|complete|completed|success|succeeded|finished|approved|ok)$/.test(raw)) return 'done'
  return 'idle'
}

export function codexFlowSnapshot(nodes) {
  const list = Array.isArray(nodes) ? nodes : []
  return list.map(node => ({ state: normalizeCodexFlowState(node), type: node?.matches?.('[data-turn-process]') ? 'turn' : 'step' }))
}

/**
 * Format elapsed thinking duration using localized Chinese/English templates.
 */
export function formatThinkingDuration(ms, t) {
  const totalSec = Math.max(1, Math.round(Math.max(0, Number(ms) || 0) / 1000))
  if (totalSec < 60) {
    return (t ? t('cfDurationSec') : '{s}s').replace('{s}', String(totalSec))
  }
  const mins = Math.floor(totalSec / 60)
  const secs = totalSec % 60
  return (t ? t('cfDurationMinSec') : '{m}m {s}s')
    .replace('{m}', String(mins))
    .replace('{s}', String(secs))
}

/**
 * Read a host-provided thinking duration (in ms) from a `[data-variant="think"]` node if exposed.
 * Returns `null` when absent so pre-existing historical thoughts never receive invented durations.
 */
export function readHostThinkingDurationMs(el) {
  if (!el || typeof el.getAttribute !== 'function') return null
  for (const attr of ['data-duration-ms', 'data-elapsed-ms', 'data-think-duration-ms']) {
    const raw = String(el.getAttribute(attr) || '').trim()
    if (!raw) continue
    const num = Number(raw)
    if (Number.isFinite(num) && num > 0) return Math.max(1000, Math.round(num))
  }
  for (const attr of ['data-duration-sec', 'data-duration']) {
    const raw = String(el.getAttribute(attr) || '').trim().toLowerCase()
    if (!raw) continue
    const msMatch = /^(\d+(?:\.\d+)?)\s*ms$/.exec(raw)
    if (msMatch) {
      const ms = Number(msMatch[1])
      if (Number.isFinite(ms) && ms > 0) return Math.max(1000, Math.round(ms))
    }
    const minSecMatch = /^(\d+)\s*m(?:\s*(\d+(?:\.\d+)?)\s*s)?$/.exec(raw)
    if (minSecMatch) {
      const totalMs = (Number(minSecMatch[1]) * 60 + Number(minSecMatch[2] || 0)) * 1000
      if (Number.isFinite(totalMs) && totalMs > 0) return Math.max(1000, Math.round(totalMs))
    }
    const secMatch = /^(\d+(?:\.\d+)?)\s*s?$/.exec(raw)
    if (secMatch) {
      const sec = Number(secMatch[1])
      if (Number.isFinite(sec) && sec > 0) return Math.max(1000, Math.round(sec * 1000))
    }
  }
  return null
}

/**
 * Build concise localized step/subagent summary metadata from DSH's `button[data-turn-process]`.
 */
export function formatTurnProcessMeta(el, t) {
  if (!el || typeof el.getAttribute !== 'function') return ''
  const toolCount = Number(el.getAttribute('data-turn-process-tool-calls') || 0)
  const subCount = Number(el.getAttribute('data-turn-process-subagents') || 0)
  const parts = []
  if (Number.isFinite(toolCount) && toolCount > 0) {
    parts.push((t ? t('cfTurnStepsMeta') : '· {n} tools').replace('{n}', String(Math.round(toolCount))))
  }
  if (Number.isFinite(subCount) && subCount > 0) {
    parts.push((t ? t('cfTurnSubagentsMeta') : '· {n} subagents').replace('{n}', String(Math.round(subCount))))
  }
  return parts.join(' ')
}

/**
 * Detect whether a finished tool row represents an async/background/subagent completion notice.
 */
export function isNoticeToolRow(el) {
  if (!el || typeof el.getAttribute !== 'function') return false
  const state = normalizeCodexFlowState(el)
  if (state !== 'done') return false
  const toolName = String(el.getAttribute('data-tool') || el.getAttribute('data-program-call') || '')
  if (toolName && CF_NOTICE_TOOL_RE.test(toolName)) return true
  if (el.getAttribute('data-chat-flow-kind') === 'command') return true
  return false
}

/**
 * Locate DSH's native DisclosureRow toggle button and expanded state inside a think/tool node.
 */
export function findDisclosureToggle(el) {
  if (!el || typeof el.querySelector !== 'function') return { button: null, row: null, header: null, expanded: false }
  const header = el.querySelector('[data-disclosure-header]')
  const row = el.querySelector('[data-disclosure-row]')
  const button = el.querySelector('[data-disclosure-row][data-expandable]')
    || el.querySelector('[data-disclosure-header] button[aria-expanded]')
    || el.querySelector('button[aria-expanded]')
    || (row && row.hasAttribute?.('aria-expanded') ? row : null)
  const expanded = el.hasAttribute?.('data-expanded')
    || Boolean(el.querySelector?.('[data-open]'))
    || button?.getAttribute?.('aria-expanded') === 'true'
  return { button, row: row || button, header, expanded }
}

/**
 * Pure helper summarizing step states, foldable finished runs (>= 3), and trailing error streaks.
 */
export function cfAnalyzeStepRuns(nodes) {
  const list = Array.isArray(nodes) ? nodes : []
  const foldableRuns = []
  let doneCount = 0
  let runningCount = 0
  let errorCount = 0
  let trailingErrorStreak = 0
  let curDoneRun = []

  const flushDone = () => {
    if (curDoneRun.length >= CF_MIN_FOLD_RUN) foldableRuns.push(curDoneRun.slice())
    curDoneRun = []
  }

  for (let i = 0; i < list.length; i += 1) {
    const node = list[i]
    const st = normalizeCodexFlowState(node)
    if (st === 'done') {
      doneCount += 1
      trailingErrorStreak = 0
      curDoneRun.push(node)
    } else {
      flushDone()
      if (st === 'running') {
        runningCount += 1
        trailingErrorStreak = 0
      } else if (st === 'error') {
        errorCount += 1
        trailingErrorStreak += 1
      } else {
        trailingErrorStreak = 0
      }
    }
  }
  flushDone()

  return {
    total: list.length,
    doneCount,
    runningCount,
    errorCount,
    trailingErrorStreak,
    foldableRuns,
  }
}

export function cfCollectTurnMedia(turnEl, options = {}) {
  if (!turnEl || typeof turnEl.querySelectorAll !== 'function') return []
  const maxItems = Math.max(1, Number(options.maxItems) || CF_MAX_COLLECTED_IMAGES)
  const imgs = turnEl.querySelectorAll('img')
  const out = []
  const seen = new Set()
  for (let i = 0; i < imgs.length; i += 1) {
    const img = imgs[i]
    if (!img || img.closest?.(`[${CF_OWNED_ATTR}="1"], [data-chat-flow-kind="user"], [data-testid="user-message"]`)) continue
    const src = String(img.getAttribute?.('src') || img.currentSrc || '').trim()
    if (!src || !/^(?:https?:|blob:|data:image\/|dsh-resource:)/i.test(src) || seen.has(src)) continue
    const w = Number(img.naturalWidth || img.width || 0)
    const h = Number(img.naturalHeight || img.height || 0)
    if ((w > 0 && w < 48) || (h > 0 && h < 48)) continue
    seen.add(src)
    const rowEl = img.closest?.('[data-tool], [data-program-call], [data-step-process]') || null
    out.push({
      src,
      alt: String(img.getAttribute?.('alt') || `Image ${out.length + 1}`).slice(0, 80),
      rowEl,
    })
    if (out.length >= maxItems) break
  }
  return out
}

export function createCodexFlowController(store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  if (!doc?.querySelectorAll) return { dispose() {}, scan: () => 0, getDebugState: () => ({ destroyed: false, count: 0 }) }
  const collapseDelayMs = Number.isFinite(Number(options.thinkCollapseDelayMs))
    ? Math.max(0, Number(options.thinkCollapseDelayMs))
    : 420

  let destroyed = false
  let timer = null
  let liveTickTimer = null
  let observer = null
  let observing = false
  let count = 0
  let programmaticClicking = false
  let lightboxEl = null
  let lightboxMedia = []
  let lightboxIndex = 0
  let mediaDirty = true
  let settledToolCache = new WeakMap()
  let settledThinkCache = new WeakMap()

  const owned = new Set()
  const stampedAttrEls = new Set()
  let expandedGroups = new WeakSet()
  const trackedParents = new Set()
  const runningThinkEls = new Set()
  const collapseTimers = new Map()
  const pillStateByEl = new WeakMap()
  const rowThumbStateByEl = new WeakMap()
  const userTouched = new WeakSet()
  const thinkStartMs = new WeakMap()
  const thinkDurationMs = new WeakMap()
  const autoExpandedThink = new WeakSet()
  const autoCollapsedThink = new WeakSet()
  const autoExpandedError = new WeakSet()
  const collapsedGalleries = new WeakSet()

  const isActive = () => store?.get?.().codexFlow !== false && store?.get?.().enabled !== false
  const isAntigravityMode = () => isActive() && (store?.get?.().thinkingFlowStyle || 'antigravity') !== 'native'
  const tr = () => createTranslator(store?.get?.().language || 'auto').t
  const isOwnedNode = (node) => Boolean(
    node && (
      node.getAttribute?.(CF_OWNED_ATTR) === '1'
      || node.closest?.(`[${CF_OWNED_ATTR}="1"]`)
    )
  )

  const setManagedAttr = (el, name, value) => {
    if (!el || typeof el.setAttribute !== 'function') return
    if (el.getAttribute(name) !== value) el.setAttribute(name, value)
    stampedAttrEls.add(el)
  }

  const removeManagedAttr = (el, name) => {
    if (!el || typeof el.removeAttribute !== 'function') return
    if (el.hasAttribute?.(name)) el.removeAttribute(name)
  }

  const clearCollapseTimer = (el) => {
    const id = collapseTimers.get(el)
    if (id !== undefined) {
      clearTimeout(id)
      collapseTimers.delete(el)
    }
  }

  const clearAllCollapseTimers = () => {
    for (const id of collapseTimers.values()) clearTimeout(id)
    collapseTimers.clear()
  }

  const stopLiveTicker = () => {
    if (liveTickTimer !== null) {
      clearInterval(liveTickTimer)
      liveTickTimer = null
    }
  }

  const clickNativeToggle = (button) => {
    if (!button || typeof button.click !== 'function') return false
    programmaticClicking = true
    try {
      button.click()
      return true
    } catch {
      return false
    } finally {
      programmaticClicking = false
    }
  }

  const closeLightbox = () => {
    if (lightboxEl && lightboxEl.parentNode) lightboxEl.parentNode.removeChild(lightboxEl)
    lightboxEl = null
    lightboxMedia = []
    lightboxIndex = 0
    const leftover = doc.getElementById?.(CF_LIGHTBOX_ID)
    if (leftover && leftover.parentNode) leftover.parentNode.removeChild(leftover)
  }

  const renderLightboxFrame = () => {
    if (!lightboxEl || !lightboxMedia.length) return
    const item = lightboxMedia[lightboxIndex] || lightboxMedia[0]
    const img = lightboxEl.querySelector('.op-cf-lightbox-img')
    const caption = lightboxEl.querySelector('.op-cf-lightbox-caption')
    const counter = lightboxEl.querySelector('.op-cf-lightbox-counter')
    const prevBtn = lightboxEl.querySelector('.op-cf-lightbox-prev')
    const nextBtn = lightboxEl.querySelector('.op-cf-lightbox-next')
    const t = tr()
    if (img) {
      img.src = item.src
      img.alt = item.alt || ''
    }
    if (caption) caption.textContent = item.alt || ''
    if (counter) {
      counter.textContent = t('cfLightboxCounter')
        .replace('{i}', String(lightboxIndex + 1))
        .replace('{n}', String(lightboxMedia.length))
    }
    if (prevBtn) prevBtn.disabled = lightboxMedia.length <= 1
    if (nextBtn) nextBtn.disabled = lightboxMedia.length <= 1
    const thumbs = lightboxEl.querySelectorAll('.op-cf-lightbox-thumb')
    for (let i = 0; i < thumbs.length; i += 1) {
      thumbs[i].setAttribute('data-active', i === lightboxIndex ? '1' : '0')
    }
  }

  const stepLightbox = (delta) => {
    if (!lightboxEl || lightboxMedia.length <= 1) return
    lightboxIndex = (lightboxIndex + delta + lightboxMedia.length) % lightboxMedia.length
    renderLightboxFrame()
  }

  const openLightbox = (mediaOrSrc, startIndexOrAlt = 0) => {
    if (!doc.body || !doc.createElement) return
    closeLightbox()
    const list = Array.isArray(mediaOrSrc)
      ? mediaOrSrc.filter((m) => m && m.src)
      : [{ src: String(mediaOrSrc || ''), alt: typeof startIndexOrAlt === 'string' ? startIndexOrAlt : '' }]
    if (!list.length || !list[0].src) return
    lightboxMedia = list
    lightboxIndex = typeof startIndexOrAlt === 'number'
      ? Math.max(0, Math.min(list.length - 1, startIndexOrAlt))
      : 0

    const t = tr()
    const overlay = doc.createElement('div')
    overlay.id = CF_LIGHTBOX_ID
    overlay.className = 'op-cf-lightbox'
    overlay.setAttribute(CF_OWNED_ATTR, '1')
    overlay.setAttribute('role', 'dialog')
    overlay.setAttribute('aria-modal', 'true')
    overlay.setAttribute('aria-label', list[lightboxIndex].alt || 'Image preview')
    overlay.addEventListener('click', (ev) => { if (ev.target === overlay) closeLightbox() })

    const topbar = doc.createElement('div')
    topbar.className = 'op-cf-lightbox-bar'
    const caption = doc.createElement('span')
    caption.className = 'op-cf-lightbox-caption'
    const counter = doc.createElement('span')
    counter.className = 'op-cf-lightbox-counter'
    const closeBtn = doc.createElement('button')
    closeBtn.type = 'button'
    closeBtn.className = 'op-cf-lightbox-close'
    closeBtn.textContent = '×'
    closeBtn.setAttribute('aria-label', t('btnClose'))
    closeBtn.addEventListener('click', (ev) => { ev.stopPropagation(); closeLightbox() })
    topbar.appendChild(caption)
    topbar.appendChild(counter)
    topbar.appendChild(closeBtn)
    overlay.appendChild(topbar)

    const stage = doc.createElement('div')
    stage.className = 'op-cf-lightbox-stage'
    if (list.length > 1) {
      const prevBtn = doc.createElement('button')
      prevBtn.type = 'button'
      prevBtn.className = 'op-cf-lightbox-nav op-cf-lightbox-prev'
      prevBtn.textContent = '‹'
      prevBtn.setAttribute('aria-label', t('cfLightboxPrev'))
      prevBtn.addEventListener('click', (ev) => { ev.stopPropagation(); stepLightbox(-1) })
      stage.appendChild(prevBtn)
    }

    const img = doc.createElement('img')
    img.className = 'op-cf-lightbox-img'
    stage.appendChild(img)

    if (list.length > 1) {
      const nextBtn = doc.createElement('button')
      nextBtn.type = 'button'
      nextBtn.className = 'op-cf-lightbox-nav op-cf-lightbox-next'
      nextBtn.textContent = '›'
      nextBtn.setAttribute('aria-label', t('cfLightboxNext'))
      nextBtn.addEventListener('click', (ev) => { ev.stopPropagation(); stepLightbox(1) })
      stage.appendChild(nextBtn)
    }
    overlay.appendChild(stage)

    if (list.length > 1) {
      const rail = doc.createElement('div')
      rail.className = 'op-cf-lightbox-rail'
      for (let i = 0; i < list.length; i += 1) {
        const tb = doc.createElement('button')
        tb.type = 'button'
        tb.className = 'op-cf-lightbox-thumb'
        tb.setAttribute('aria-label', list[i].alt || `Image ${i + 1}`)
        const ti = doc.createElement('img')
        ti.src = list[i].src
        ti.alt = list[i].alt || ''
        ti.loading = 'lazy'
        tb.appendChild(ti)
        tb.addEventListener('click', (ev) => {
          ev.stopPropagation()
          lightboxIndex = i
          renderLightboxFrame()
        })
        rail.appendChild(tb)
      }
      overlay.appendChild(rail)
    }

    doc.body.appendChild(overlay)
    lightboxEl = overlay
    renderLightboxFrame()
  }

  const markUserInteraction = (ev) => {
    if (programmaticClicking) return
    const target = ev?.target
    if (!target || typeof target.closest !== 'function') return
    if (isOwnedNode(target)) return
    const think = target.closest(THINK_SELECTOR)
    if (think && target.closest('[data-disclosure-header], [data-disclosure-row], button[aria-expanded]')) {
      userTouched.add(think)
      clearCollapseTimer(think)
      return
    }
    const tool = target.closest(TOOL_SELECTOR)
    if (tool && target.closest('[data-disclosure-header], [data-disclosure-row], button[aria-expanded]')) {
      userTouched.add(tool)
    }
  }

  const onKeyDown = (ev) => {
    if (lightboxEl) {
      if (ev.key === 'Escape') {
        ev.preventDefault()
        closeLightbox()
        return
      }
      if (ev.key === 'ArrowLeft') {
        ev.preventDefault()
        stepLightbox(-1)
        return
      }
      if (ev.key === 'ArrowRight') {
        ev.preventDefault()
        stepLightbox(1)
        return
      }
    }
    if (ev.key === 'Enter' || ev.key === ' ') markUserInteraction(ev)
  }

  const onVisibilityChange = () => {
    if (destroyed) return
    if (doc.hidden) {
      stopLiveTicker()
    } else if (runningThinkEls.size > 0 && isAntigravityMode()) {
      ensureLiveTicker()
      updateLiveThinkingBadges()
    }
  }

  const updateLiveThinkingBadges = () => {
    if (destroyed || !isAntigravityMode() || doc.hidden) {
      stopLiveTicker()
      return
    }
    const t = tr()
    const now = Date.now()
    for (const el of [...runningThinkEls]) {
      if (!el || el.isConnected === false || normalizeCodexFlowState(el) !== 'running') {
        runningThinkEls.delete(el)
        continue
      }
      const start = thinkStartMs.get(el) || now
      const { row } = findDisclosureToggle(el)
      const label = t('cfThinkingLive').replace('{t}', formatThinkingDuration(now - start, t))
      setManagedAttr(row || el, CF_THINK_BADGE_ATTR, label)
    }
    if (runningThinkEls.size === 0) stopLiveTicker()
  }

  const ensureLiveTicker = () => {
    if (liveTickTimer !== null || destroyed || doc.hidden || runningThinkEls.size === 0) return
    liveTickTimer = setInterval(updateLiveThinkingBadges, 1000)
  }

  const stopObserving = () => {
    if (timer !== null) { clearTimeout(timer); timer = null }
    stopLiveTicker()
    if (observer && observing) {
      try { observer.disconnect() } catch { /* ignore */ }
      observing = false
    }
  }

  const stampThinkRunning = (el, now) => {
    if (!el) return
    clearCollapseTimer(el)
    thinkDurationMs.delete(el)
    if (!thinkStartMs.has(el)) thinkStartMs.set(el, now)
  }

  const stampThinkSettled = (el, now, { prevRunning = false, liveAppend = false } = {}) => {
    if (!el || thinkDurationMs.has(el)) return
    if (thinkStartMs.has(el)) {
      thinkDurationMs.set(el, Math.max(1000, now - (thinkStartMs.get(el) || now)))
      return
    }
    if (prevRunning || liveAppend) {
      thinkStartMs.set(el, now)
      thinkDurationMs.set(el, 1000)
    }
  }

  const isLiveTurnAppendedThink = (thinkEl, record, batchSettledCount, batchTurns) => {
    if (!thinkEl || batchSettledCount !== 1 || batchTurns.size > 1) return false
    const target = record?.target
    if (!target || target === doc.body || target === doc.documentElement) return false
    if (record.addedNodes) {
      for (let i = 0; i < record.addedNodes.length; i += 1) {
        const an = record.addedNodes[i]
        if (an?.nodeType === 1 && (an.hasAttribute?.('data-conversation-content') || an.querySelector?.('[data-conversation-content]'))) {
          return false
        }
      }
    }
    const scope = thinkEl.closest?.('[data-conversation-content]') || doc
    if (!scope?.querySelector?.(CF_LIVE_TURN_SELECTOR)) return false
    const ownTurnEl = thinkEl.closest?.('[data-chat-turn]')
    const ownTurn = ownTurnEl?.getAttribute?.('data-chat-turn')
    if (ownTurn) {
      const allTurnEls = scope.querySelectorAll?.('[data-chat-turn]')
      if (allTurnEls && allTurnEls.length > 0) {
        const lastTurn = allTurnEls[allTurnEls.length - 1]?.getAttribute?.('data-chat-turn')
        if (lastTurn && ownTurn !== lastTurn) return false
      }
    }
    return true
  }

  const captureThinkMutations = (records) => {
    if (destroyed || !isAntigravityMode() || !Array.isArray(records) || records.length === 0) return
    const now = Date.now()
    for (let i = 0; i < records.length; i += 1) {
      const record = records[i]
      if (!record || isOwnedNode(record.target)) continue
      if (record.type === 'attributes') {
        const thinkEl = record.target?.matches?.(THINK_SELECTOR) ? record.target : null
        if (!thinkEl) continue
        const st = normalizeCodexFlowState(thinkEl)
        if (st === 'running') {
          stampThinkRunning(thinkEl, now)
        } else if (st === 'done') {
          const prevRunning = CF_RUNNING_RAW_RE.test(String(record.oldValue || '').trim())
          stampThinkSettled(thinkEl, now, { prevRunning })
        }
      } else if (record.type === 'childList' && record.addedNodes && record.addedNodes.length > 0) {
        // Fast-skip streaming Markdown prose mutations inside `[class*="_thinkBody"]` or `.markdown-body`
        if (record.target?.nodeType === 1 && record.target.closest?.(CF_PROSE_CONTAINER_SEL)) continue
        const addedThinks = new Set()
        const batchTurns = new Set()
        for (let j = 0; j < record.addedNodes.length; j += 1) {
          const an = record.addedNodes[j]
          if (!an || an.nodeType !== 1 || isOwnedNode(an)) continue
          if (CF_PROSE_ONLY_TAGS.has(an.tagName)) continue
          const anTurn = an.getAttribute?.('data-chat-turn') || an.closest?.('[data-chat-turn]')?.getAttribute?.('data-chat-turn')
          if (anTurn) batchTurns.add(anTurn)
          if (an.matches?.(THINK_SELECTOR)) addedThinks.add(an)
          if (an.childElementCount > 0 && typeof an.querySelectorAll === 'function') {
            const nestedTurns = an.querySelectorAll('[data-chat-turn]')
            for (let k = 0; k < nestedTurns.length; k += 1) {
              const tv = nestedTurns[k].getAttribute?.('data-chat-turn')
              if (tv) batchTurns.add(tv)
            }
            const nestedThinks = an.querySelectorAll(THINK_SELECTOR)
            for (let k = 0; k < nestedThinks.length; k += 1) addedThinks.add(nestedThinks[k])
          }
        }
        if (addedThinks.size === 0) continue
        const settled = []
        for (const thinkEl of addedThinks) {
          const st = normalizeCodexFlowState(thinkEl)
          if (st === 'running') stampThinkRunning(thinkEl, now)
          else if (st === 'done') settled.push(thinkEl)
        }
        if (settled.length === 1 && isLiveTurnAppendedThink(settled[0], record, settled.length, batchTurns)) {
          stampThinkSettled(settled[0], now, { liveAppend: true })
        }
      }
    }
  }

  const startObserving = () => {
    if (destroyed || observing || typeof MutationObserver !== 'function') return
    const target = doc.body || doc.documentElement
    if (!target) return
    try {
      if (!observer) {
        observer = new MutationObserver(records => {
          if (destroyed) return
          // Capture fast (<160ms) thinking start/end timestamps synchronously BEFORE debounced scan()
          captureThinkMutations(records)
          const mayAffectFlow = (n, inProse) => {
            if (!n || n.nodeType !== 1 || isOwnedNode(n)) return false
            if (n.tagName === 'IMG') { mediaDirty = true; return true }
            if (inProse && CF_PROSE_ONLY_TAGS.has(n.tagName)) {
              if (n.childElementCount > 0 && n.querySelector?.('img')) { mediaDirty = true; return true }
              return false
            }
            if (n.hasAttribute?.('data-chat-turn')) { mediaDirty = true; return true }
            if (
              n.matches?.(FLOW_SELECTOR)
              || n.matches?.(THINK_SELECTOR)
              || n.matches?.(TOOL_SELECTOR)
            ) return true
            if (n.childElementCount > 0) {
              if (n.querySelector?.('img')) { mediaDirty = true; return true }
              if (
                n.querySelector?.(FLOW_SELECTOR)
                || n.querySelector?.(THINK_SELECTOR)
                || n.querySelector?.(TOOL_SELECTOR)
              ) return true
            }
            return false
          }
          let needSchedule = false
          for (let i = 0; i < records.length; i += 1) {
            const record = records[i]
            if (isOwnedNode(record.target)) continue
            if (record.type === 'attributes') { needSchedule = true; break }
            if (record.type === 'childList') {
              const inProse = Boolean(record.target?.nodeType === 1 && record.target.closest?.(CF_PROSE_CONTAINER_SEL))
              let hit = false
              const added = record.addedNodes
              if (added) {
                for (let j = 0; j < added.length; j += 1) {
                  if (mayAffectFlow(added[j], inProse)) { hit = true; break }
                }
              }
              if (!hit && !inProse && record.removedNodes && record.removedNodes.length > 0) {
                const checkRemoved = owned.size > 0
                  || Boolean(record.target?.matches?.(FLOW_SELECTOR))
                  || Boolean(doc.querySelector?.('.op-cf-gallery'))
                if (checkRemoved) {
                  for (let j = 0; j < record.removedNodes.length; j += 1) {
                    const rn = record.removedNodes[j]
                    if (!rn || rn.nodeType !== 1) continue
                    if (rn.tagName === 'IMG' || rn.hasAttribute?.('data-chat-turn') || (rn.childElementCount > 0 && rn.querySelector?.('img'))) {
                      mediaDirty = true
                    }
                    if (!isOwnedNode(rn)) { hit = true; break }
                    if (rn.getAttribute?.(CF_OWNED_ATTR) === '1' && record.target?.isConnected) { hit = true; break }
                  }
                }
              }
              if (hit) { needSchedule = true; break }
            }
          }
          if (needSchedule) schedule()
        })
      }
      observer.observe(target, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeOldValue: true,
        attributeFilter: [
          'data-status', 'data-state', 'data-step-status', 'data-turn-status',
          'data-process-status', 'aria-busy', 'data-streaming', 'data-chat-running',
          'data-expanded', 'data-error', 'data-open',
          'data-turn-process-tool-calls', 'data-turn-process-subagents',
        ],
      })
      observing = true
    } catch { observer = null; observing = false }
  }

  const clearAntigravityDecorations = () => {
    clearAllCollapseTimers()
    stopLiveTicker()
    runningThinkEls.clear()
    settledToolCache = new WeakMap()
    settledThinkCache = new WeakMap()
    mediaDirty = true
    for (const el of stampedAttrEls) {
      removeManagedAttr(el, CF_THINK_LIVE_ATTR)
      removeManagedAttr(el, CF_THINK_BADGE_ATTR)
      removeManagedAttr(el, CF_TOOL_STATE_ATTR)
      removeManagedAttr(el, CF_TOOL_NOTICE_ATTR)
      removeManagedAttr(el, CF_ERROR_LABEL_ATTR)
      removeManagedAttr(el, CF_TURN_META_ATTR)
    }
    stampedAttrEls.clear()
    try {
      for (const el of doc.querySelectorAll(`[${CF_OWNED_ATTR}="1"][data-op-cf-row-thumb="1"]`)) el.remove()
    } catch { /* optional DOM */ }
  }

  const cleanupOwnedExtras = () => {
    clearAntigravityDecorations()
    try {
      for (const el of doc.querySelectorAll(`[${CF_OWNED_ATTR}="1"]`)) el.remove()
      for (const el of doc.querySelectorAll(`[${CF_COLLAPSED_ATTR}]`)) el.removeAttribute(CF_COLLAPSED_ATTR)
      for (const el of doc.querySelectorAll(`[${CF_GROUP_ATTR}]`)) el.removeAttribute(CF_GROUP_ATTR)
    } catch { /* optional DOM */ }
  }

  const cleanup = () => {
    closeLightbox()
    cleanupOwnedExtras()
    for (const node of owned) {
      try {
        node.removeAttribute(OWN_ATTR)
        node.removeAttribute(STATE_ATTR)
        node.removeAttribute(DEPTH_ATTR)
      } catch { /* detached host node */ }
    }
    owned.clear()
    expandedGroups = new WeakSet()
    trackedParents.clear()
    count = 0
  }

  const getDirectOwnedExtras = (parent) => {
    const out = []
    if (parent?.children && typeof parent.children.length === 'number') {
      for (let i = 0; i < parent.children.length; i += 1) {
        const ch = parent.children[i]
        if (
          ch?.getAttribute?.(CF_OWNED_ATTR) === '1'
          && ch.getAttribute?.('data-op-cf-gallery') !== '1'
          && ch.getAttribute?.('data-op-cf-row-thumb') !== '1'
        ) {
          out.push(ch)
        }
      }
      return out
    }
    for (const el of parent?.querySelectorAll?.(`:scope > [${CF_OWNED_ATTR}="1"]`) || []) {
      if (el.getAttribute?.('data-op-cf-gallery') !== '1' && el.getAttribute?.('data-op-cf-row-thumb') !== '1') {
        out.push(el)
      }
    }
    return out
  }

  const enhanceThinkingAndTools = () => {
    if (!isAntigravityMode()) {
      clearAntigravityDecorations()
      return
    }
    const t = tr()
    const now = Date.now()

    // 1. Enhance `button[data-turn-process]` with concise localized tool/subagent meta
    let turnBtns = []
    try { turnBtns = [...doc.querySelectorAll('button[data-turn-process]')] } catch { turnBtns = [] }
    for (let i = 0; i < turnBtns.length; i += 1) {
      const btn = turnBtns[i]
      const meta = formatTurnProcessMeta(btn, t)
      if (meta) setManagedAttr(btn, CF_TURN_META_ATTR, meta)
      else removeManagedAttr(btn, CF_TURN_META_ATTR)
    }

    const langKey = store?.get?.().language || 'auto'

    // 2. Enhance `[data-variant="think"]` reasoning rows:
    //    - Auto-expand while live streaming (`data-state="running"`)
    //    - Live Chinese/English elapsed duration badge (zero React child mutations!)
    //    - Graceful auto-collapse to `思考了 Xs` once settled unless user interacted
    let thinkNodes = []
    try { thinkNodes = [...doc.querySelectorAll(THINK_SELECTOR)] } catch { thinkNodes = [] }
    const activeRunning = new Set()
    for (let i = 0; i < thinkNodes.length; i += 1) {
      const el = thinkNodes[i]
      const state = normalizeCodexFlowState(el)
      if (state !== 'running') {
        const cachedThinkKey = settledThinkCache.get(el)
        const wantThinkKey = `${state}\0${langKey}\0${el.hasAttribute?.('data-expanded') ? 1 : 0}\0${thinkDurationMs.get(el) ?? ''}`
        if (cachedThinkKey === wantThinkKey && !collapseTimers.has(el)) continue
      }
      const { button, row, expanded } = findDisclosureToggle(el)
      const badgeTarget = row || el

      if (state === 'running') {
        settledThinkCache.delete(el)
        activeRunning.add(el)
        stampThinkRunning(el, now)
        setManagedAttr(el, CF_THINK_LIVE_ATTR, '1')
        const elapsed = now - (thinkStartMs.get(el) || now)
        setManagedAttr(badgeTarget, CF_THINK_BADGE_ATTR, t('cfThinkingLive').replace('{t}', formatThinkingDuration(elapsed, t)))
        if (button && !expanded && !userTouched.has(el) && !autoExpandedThink.has(el)) {
          autoExpandedThink.add(el)
          clickNativeToggle(button)
        }
      } else {
        removeManagedAttr(el, CF_THINK_LIVE_ATTR)
        let resolvedMs = null
        if (thinkDurationMs.has(el)) {
          resolvedMs = thinkDurationMs.get(el)
        } else if (thinkStartMs.has(el)) {
          resolvedMs = Math.max(1000, now - (thinkStartMs.get(el) || now))
          thinkDurationMs.set(el, resolvedMs)
        } else {
          const hostMs = readHostThinkingDurationMs(el)
          if (hostMs !== null) {
            resolvedMs = hostMs
            thinkDurationMs.set(el, hostMs)
          }
        }
        if (resolvedMs !== null) {
          setManagedAttr(badgeTarget, CF_THINK_BADGE_ATTR, t('cfThoughtFor').replace('{t}', formatThinkingDuration(resolvedMs, t)))
        } else {
          removeManagedAttr(badgeTarget, CF_THINK_BADGE_ATTR)
        }
        if (
          button
          && expanded
          && autoExpandedThink.has(el)
          && !autoCollapsedThink.has(el)
          && !userTouched.has(el)
          && !collapseTimers.has(el)
        ) {
          const tid = setTimeout(() => {
            collapseTimers.delete(el)
            if (destroyed || !isAntigravityMode() || !el.isConnected) return
            if (userTouched.has(el) || normalizeCodexFlowState(el) === 'running') return
            const cur = findDisclosureToggle(el)
            if (cur.button && cur.expanded) {
              autoCollapsedThink.add(el)
              clickNativeToggle(cur.button)
            }
          }, collapseDelayMs)
          collapseTimers.set(el, tid)
        } else {
          settledThinkCache.set(el, `${state}\0${langKey}\0${el.hasAttribute?.('data-expanded') ? 1 : 0}\0${thinkDurationMs.get(el) ?? ''}`)
        }
      }
    }
    runningThinkEls.clear()
    for (const el of activeRunning) runningThinkEls.add(el)
    if (runningThinkEls.size > 0 && !doc.hidden) ensureLiveTicker()
    else stopLiveTicker()

    // 3. Enhance `[data-tool]` & `[data-program-call]` rows:
    //    - Preserve DSH native icons
    //    - Auto-expand failed/errored tools (`data-state="error"` / `data-error="true"`) + localized badge
    //    - Mark background/task/command completion notice rows with hairline styling
    let toolNodes = []
    try { toolNodes = [...doc.querySelectorAll(TOOL_SELECTOR)] } catch { toolNodes = [] }
    for (let i = 0; i < toolNodes.length; i += 1) {
      const el = toolNodes[i]
      const state = normalizeCodexFlowState(el)
      const toolKey = `${state}\0${langKey}`
      if ((state === 'done' || state === 'idle') && settledToolCache.get(el) === toolKey && el.getAttribute?.(CF_TOOL_STATE_ATTR) === state) {
        continue
      }
      setManagedAttr(el, CF_TOOL_STATE_ATTR, state)
      if (isNoticeToolRow(el)) setManagedAttr(el, CF_TOOL_NOTICE_ATTR, '1')
      else removeManagedAttr(el, CF_TOOL_NOTICE_ATTR)

      const { button, row, expanded } = findDisclosureToggle(el)
      const badgeTarget = row || el
      if (state === 'error') {
        settledToolCache.delete(el)
        setManagedAttr(badgeTarget, CF_ERROR_LABEL_ATTR, t('cfToolErrorTag'))
        if (button && !expanded && !userTouched.has(el) && !autoExpandedError.has(el)) {
          autoExpandedError.add(el)
          clickNativeToggle(button)
        }
      } else {
        removeManagedAttr(badgeTarget, CF_ERROR_LABEL_ATTR)
        if (state === 'done' || state === 'idle') settledToolCache.set(el, toolKey)
        else settledToolCache.delete(el)
      }
    }
  }

  const buildGalleryStrip = (turn, media, t, antigravity) => {
    const isCollapsed = collapsedGalleries.has(turn)
    const wrap = doc.createElement('div')
    wrap.className = antigravity ? 'op-cf-gallery op-cf-gallery-ag' : 'op-cf-gallery'
    wrap.setAttribute(CF_OWNED_ATTR, '1')
    wrap.setAttribute('data-op-cf-gallery', '1')
    wrap.setAttribute('data-sig', `${antigravity ? 'ag' : 'nat'}:${media.map((m) => m.src).join('|')}`)
    wrap.setAttribute('data-collapsed', isCollapsed ? '1' : '0')

    if (antigravity) {
      const head = doc.createElement('button')
      head.type = 'button'
      head.className = 'op-cf-gallery-head'
      head.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true')
      head.setAttribute('aria-label', isCollapsed ? t('cfProcessImagesExpand') : t('cfProcessImagesCollapse'))
      const icon = cfSvg(doc, '0 0 24 24', [
        { tag: 'rect', x: '3', y: '4', width: '18', height: '16', rx: '2.5' },
        { tag: 'circle', cx: '8.5', cy: '9.5', r: '1.5' },
        { tag: 'path', d: 'M21 15l-4.5-4.5L7 20' },
      ], 14)
      if (icon) head.appendChild(icon)
      const label = doc.createElement('span')
      label.className = 'op-cf-gallery-title'
      label.textContent = t('cfProcessImagesTitle').replace('{n}', String(media.length))
      head.appendChild(label)
      const chev = cfSvg(doc, '0 0 24 24', [{ d: 'M6 15l6-6 6 6' }], 13)
      if (chev) {
        chev.setAttribute('class', 'op-cf-gallery-chev')
        head.appendChild(chev)
      }
      head.addEventListener('click', (ev) => {
        ev.preventDefault()
        ev.stopPropagation()
        if (collapsedGalleries.has(turn)) collapsedGalleries.delete(turn)
        else collapsedGalleries.add(turn)
        const nextCol = collapsedGalleries.has(turn)
        wrap.setAttribute('data-collapsed', nextCol ? '1' : '0')
        head.setAttribute('aria-expanded', nextCol ? 'false' : 'true')
        head.setAttribute('aria-label', nextCol ? t('cfProcessImagesExpand') : t('cfProcessImagesCollapse'))
      })
      wrap.appendChild(head)
    }

    const strip = doc.createElement('div')
    strip.className = 'op-cf-gallery-strip'
    const limit = antigravity ? CF_STRIP_VISIBLE_LIMIT : Math.min(6, media.length)
    const shown = Math.min(media.length, limit)
    for (let m = 0; m < shown; m += 1) {
      const item = media[m]
      const btn = doc.createElement('button')
      btn.type = 'button'
      btn.className = 'op-cf-gallery-thumb'
      btn.setAttribute('aria-label', item.alt)
      const thumb = doc.createElement('img')
      thumb.src = item.src
      thumb.alt = item.alt
      thumb.loading = 'lazy'
      btn.appendChild(thumb)
      btn.addEventListener('click', (ev) => {
        ev.preventDefault()
        ev.stopPropagation()
        openLightbox(media, m)
      })
      strip.appendChild(btn)
    }
    if (antigravity && media.length > limit) {
      const moreCount = media.length - limit
      const moreBtn = doc.createElement('button')
      moreBtn.type = 'button'
      moreBtn.className = 'op-cf-gallery-more'
      moreBtn.textContent = `··· +${moreCount}`
      moreBtn.setAttribute('aria-label', t('cfProcessImagesTitle').replace('{n}', String(media.length)))
      moreBtn.addEventListener('click', (ev) => {
        ev.preventDefault()
        ev.stopPropagation()
        openLightbox(media, limit)
      })
      strip.appendChild(moreBtn)
    }
    wrap.appendChild(strip)
    return wrap
  }

  const syncRowThumbnails = (turn, media, antigravity, t) => {
    if (!antigravity || !doc.createElement) return
    const byRow = new Map()
    for (let i = 0; i < media.length; i += 1) {
      const item = media[i]
      if (item.rowEl && !byRow.has(item.rowEl)) byRow.set(item.rowEl, { item, idx: i })
    }
    const existingThumbs = turn?.querySelectorAll?.(`[${CF_OWNED_ATTR}="1"][data-op-cf-row-thumb="1"]`) || []
    for (let i = 0; i < existingThumbs.length; i += 1) {
      const thumb = existingThumbs[i]
      const ownerRow = thumb.closest?.('[data-tool], [data-program-call], [data-step-process]')
      const matched = ownerRow ? byRow.get(ownerRow) : null
      if (!matched || thumb.getAttribute('data-src') !== matched.item.src) {
        try { thumb.remove() } catch { /* ignore */ }
      }
    }
    for (const [rowEl, { item, idx }] of byRow.entries()) {
      const header = rowEl.querySelector?.('[data-disclosure-header]')
      if (!header) continue
      const existing = header.querySelector?.(`[${CF_OWNED_ATTR}="1"][data-op-cf-row-thumb="1"]`)
      if (existing && existing.getAttribute('data-src') === item.src) {
        rowThumbStateByEl.set(existing, { media, idx })
        continue
      }
      if (existing) existing.remove()
      const btn = doc.createElement('button')
      btn.type = 'button'
      btn.className = 'op-cf-row-thumb'
      btn.setAttribute(CF_OWNED_ATTR, '1')
      btn.setAttribute('data-op-cf-row-thumb', '1')
      btn.setAttribute('data-src', item.src)
      btn.setAttribute('aria-label', t('cfRowThumbLabel').replace('{name}', item.alt || 'image'))
      const img = doc.createElement('img')
      img.src = item.src
      img.alt = item.alt || ''
      img.loading = 'lazy'
      btn.appendChild(img)
      rowThumbStateByEl.set(btn, { media, idx })
      btn.addEventListener('click', (ev) => {
        ev.preventDefault()
        ev.stopPropagation()
        const st = rowThumbStateByEl.get(btn)
        if (st) openLightbox(st.media, st.idx)
      })
      header.appendChild(btn)
    }
  }

  const enhanceParents = (nodes) => {
    if (!doc.createElement) return
    const t = tr()
    const antigravity = isAntigravityMode()
    const byParent = new Map()
    for (let i = 0; i < nodes.length; i += 1) {
      const node = nodes[i]
      if (!node.matches?.('[data-step-process]') || !node.parentElement) continue
      let list = byParent.get(node.parentElement)
      if (!list) {
        list = []
        byParent.set(node.parentElement, list)
      }
      list.push(node)
    }

    for (const oldParent of [...trackedParents]) {
      if (!byParent.has(oldParent)) {
        for (const extra of getDirectOwnedExtras(oldParent)) extra.remove()
        trackedParents.delete(oldParent)
      }
    }

    let groupSeq = 0
    for (const [parent, stepList] of byParent.entries()) {
      trackedParents.add(parent)
      const analysis = cfAnalyzeStepRuns(stepList)
      const desiredGroup = new Map()
      const desiredCollapsed = new Set()
      const keptOwned = new Set()
      const existingOwned = getDirectOwnedExtras(parent)
      const existingGuard = existingOwned.find((el) => el.getAttribute?.('data-op-cf-guard') === '1' || el.classList?.contains?.('op-cf-error-guard')) || null

      for (let r = 0; r < analysis.foldableRuns.length; r += 1) {
        const run = analysis.foldableRuns[r]
        const first = run[0]
        const groupId = `cf-g-${groupSeq++}-${run.length}`
        const isExpanded = expandedGroups.has(first)
        for (let k = 0; k < run.length; k += 1) {
          desiredGroup.set(run[k], groupId)
          if (!isExpanded) desiredCollapsed.add(run[k])
        }

        const wantExpanded = isExpanded ? 'true' : 'false'
        const wantText = (isExpanded ? t('cfCollapseSteps') : t('cfExpandSteps')).replace('{n}', String(run.length))
        const prevSib = first.previousElementSibling
        let pill = (
          prevSib
          && prevSib.getAttribute?.(CF_OWNED_ATTR) === '1'
          && (prevSib.getAttribute?.('data-op-cf-pill') === '1' || prevSib.classList?.contains?.('op-cf-summary-pill'))
          && !keptOwned.has(prevSib)
        ) ? prevSib : null

        if (pill) {
          pillStateByEl.set(pill, { anchor: first, groupId, run })
          if (pill.getAttribute?.('data-op-cf-group-id') !== groupId) pill.setAttribute('data-op-cf-group-id', groupId)
          if (pill.getAttribute?.('aria-expanded') !== wantExpanded) pill.setAttribute('aria-expanded', wantExpanded)
          if (pill.textContent !== wantText) pill.textContent = wantText
          keptOwned.add(pill)
        } else {
          pill = doc.createElement('button')
          pill.type = 'button'
          pill.className = 'op-cf-summary-pill'
          pill.setAttribute(CF_OWNED_ATTR, '1')
          pill.setAttribute('data-op-cf-pill', '1')
          pill.setAttribute('data-op-cf-group-id', groupId)
          pill.setAttribute('aria-expanded', wantExpanded)
          pill.textContent = wantText
          pillStateByEl.set(pill, { anchor: first, groupId, run })
          pill.addEventListener('click', (ev) => {
            ev.preventDefault()
            ev.stopPropagation()
            const st = pillStateByEl.get(pill)
            if (!st) return
            const curT = tr()
            if (expandedGroups.has(st.anchor)) expandedGroups.delete(st.anchor)
            else expandedGroups.add(st.anchor)
            const nowOpen = expandedGroups.has(st.anchor)
            pill.setAttribute('aria-expanded', nowOpen ? 'true' : 'false')
            pill.textContent = (nowOpen ? curT('cfCollapseSteps') : curT('cfExpandSteps')).replace('{n}', String(st.run.length))
            for (let k = 0; k < st.run.length; k += 1) {
              if (nowOpen) st.run[k].removeAttribute(CF_COLLAPSED_ATTR)
              else st.run[k].setAttribute(CF_COLLAPSED_ATTR, '1')
            }
          })
          if (first.parentNode === parent && typeof parent.insertBefore === 'function') {
            parent.insertBefore(pill, first)
            keptOwned.add(pill)
          }
        }
      }

      for (let i = 0; i < stepList.length; i += 1) {
        const st = stepList[i]
        const gid = desiredGroup.get(st)
        if (gid) {
          if (st.getAttribute?.(CF_GROUP_ATTR) !== gid) st.setAttribute(CF_GROUP_ATTR, gid)
        } else if (st.hasAttribute?.(CF_GROUP_ATTR)) {
          st.removeAttribute(CF_GROUP_ATTR)
        }
        if (desiredCollapsed.has(st)) {
          if (st.getAttribute?.(CF_COLLAPSED_ATTR) !== '1') st.setAttribute(CF_COLLAPSED_ATTR, '1')
        } else if (st.hasAttribute?.(CF_COLLAPSED_ATTR)) {
          st.removeAttribute(CF_COLLAPSED_ATTR)
        }
      }

      if (analysis.trailingErrorStreak >= CF_MIN_ERROR_STREAK) {
        const wantGuardText = t('cfErrorStreakGuard').replace('{n}', String(analysis.trailingErrorStreak))
        const wantGuardSig = String(analysis.trailingErrorStreak)
        if (existingGuard) {
          if (existingGuard.getAttribute?.('data-op-cf-streak') !== wantGuardSig) {
            existingGuard.setAttribute('data-op-cf-streak', wantGuardSig)
          }
          if (existingGuard.textContent !== wantGuardText) existingGuard.textContent = wantGuardText
          if (parent.lastElementChild !== existingGuard) parent.appendChild(existingGuard)
          keptOwned.add(existingGuard)
        } else {
          const guard = doc.createElement('div')
          guard.className = 'op-cf-error-guard'
          guard.setAttribute(CF_OWNED_ATTR, '1')
          guard.setAttribute('data-op-cf-guard', '1')
          guard.setAttribute('data-op-cf-streak', wantGuardSig)
          guard.setAttribute('role', 'status')
          guard.textContent = wantGuardText
          parent.appendChild(guard)
          keptOwned.add(guard)
        }
      }

      for (let i = 0; i < existingOwned.length; i += 1) {
        if (!keptOwned.has(existingOwned[i])) existingOwned[i].remove()
      }
    }

    // Inline process media gallery strip (`过程图片 · N 张`) & right-aligned tool row thumbnails.
    // Only re-scan turn `<img>` nodes when media/turns actually mutated or an explicit scan ran.
    if (mediaDirty) {
      mediaDirty = false
      try {
        const minImages = antigravity ? 1 : 2
        const turns = doc.querySelectorAll('[data-chat-turn]:not([data-chat-flow-kind="user"])')
        for (let i = 0; i < turns.length; i += 1) {
          const turn = turns[i]
          const media = cfCollectTurnMedia(turn)
          syncRowThumbnails(turn, media, antigravity, t)
          const existing = turn.querySelector?.(`[data-op-cf-gallery="1"]`)
          if (media.length < minImages) {
            if (existing) existing.remove()
            continue
          }
          const sig = `${antigravity ? 'ag' : 'nat'}:${media.map((m) => m.src).join('|')}`
          if (existing && existing.getAttribute('data-sig') === sig) continue
          if (existing) existing.remove()
          turn.appendChild(buildGalleryStrip(turn, media, t, antigravity))
        }
      } catch { /* optional DOM */ }
    }
  }

  const scan = (fromSchedule = false) => {
    if (destroyed) return 0
    if (timer !== null) { clearTimeout(timer); timer = null }
    if (!isActive()) { stopObserving(); cleanup(); return 0 }
    if (!fromSchedule) mediaDirty = true
    startObserving()
    let nodes = []
    try { nodes = [...doc.querySelectorAll(FLOW_SELECTOR)] } catch { return 0 }
    const seen = new Set(nodes)
    for (const old of [...owned]) if (!seen.has(old)) owned.delete(old)
    for (const el of stampedAttrEls) {
      if (!el.isConnected) stampedAttrEls.delete(el)
    }
    for (const node of nodes) {
      const state = normalizeCodexFlowState(node)
      let depth = 0
      let parent = node.parentElement
      while (parent && depth < 8) {
        if (parent.matches?.(FLOW_SELECTOR)) depth++
        parent = parent.parentElement
      }
      const depthStr = String(depth)
      if (node.getAttribute?.(OWN_ATTR) !== '1') node.setAttribute(OWN_ATTR, '1')
      if (node.getAttribute?.(STATE_ATTR) !== state) node.setAttribute(STATE_ATTR, state)
      if (node.getAttribute?.(DEPTH_ATTR) !== depthStr) node.setAttribute(DEPTH_ATTR, depthStr)
      owned.add(node)
    }
    try { enhanceThinkingAndTools() } catch { /* non-fatal */ }
    try { enhanceParents(nodes) } catch { /* non-fatal */ }
    count = nodes.length
    return count
  }

  const schedule = () => {
    if (destroyed || !isActive()) { stopObserving(); cleanup(); return }
    if (timer === null) timer = setTimeout(() => { timer = null; scan(true) }, 160)
  }

  const syncMode = () => {
    if (destroyed) return
    if (!isActive()) { stopObserving(); cleanup(); return }
    mediaDirty = true
    settledToolCache = new WeakMap()
    settledThinkCache = new WeakMap()
    if (!isAntigravityMode()) clearAntigravityDecorations()
    startObserving()
    schedule()
  }

  doc.addEventListener?.('pointerdown', markUserInteraction, true)
  doc.addEventListener?.('keydown', onKeyDown, true)
  doc.addEventListener?.('visibilitychange', onVisibilityChange)
  const unsub = store?.subscribe?.(syncMode)
  syncMode()

  return {
    scan,
    dispose() {
      if (destroyed) return
      destroyed = true
      stopObserving()
      observer = null
      doc.removeEventListener?.('pointerdown', markUserInteraction, true)
      doc.removeEventListener?.('keydown', onKeyDown, true)
      doc.removeEventListener?.('visibilitychange', onVisibilityChange)
      try { unsub?.() } catch { /* ignore */ }
      cleanup()
    },
    getDebugState: () => ({
      destroyed,
      observing,
      count,
      antigravity: isAntigravityMode(),
      liveThinkingCount: runningThinkEls.size,
      pendingAutoCollapses: collapseTimers.size,
    }),
  }
}
