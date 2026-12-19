/**
 * Phase 5+ — Velvet Stream Choreography & Workbench Enhancements
 *
 * Upgraded to align with upstream Obsidian Prism's `stream-choreography.js`:
 *   1. Five-level ink streaming feathering via `CSS.highlights` (`op-stream-f0..f4`)
 *      with 52ms coalesced batching and scoped `characterData` incremental slice
 *      tracking strictly inside active DSH `[data-streaming]` surfaces (so actual
 *      streamed tokens feather smoothly from opacity 0.16 → 1.0 over 300ms while
 *      keeping 0% CPU outside streaming turns).
 *   2. Manual Collapse / Expand toggle for long code blocks (`>= 48` lines).
 *
 * Authored for DeepSeek Harness (GPL-3.0-only).
 * Upstream inspiration: Obsidian Prism `stream-choreography.js` & `host-workbench-enhancer.js`.
 */
import { createTranslator } from '../../shared/i18n.js'

const HIGHLIGHT_BUCKETS = ['op-stream-f0', 'op-stream-f1', 'op-stream-f2', 'op-stream-f3', 'op-stream-f4']
const STREAM_STEP_MS = 60
const STREAM_BATCH_MS = 52
const MAX_ACTIVE_RANGES = 48
const LONG_CODE_LINE_THRESHOLD = 48
const CODE_FOLD_BTN_CLASS = 'op-code-fold-btn'
const STREAM_SKIP_SEL = 'textarea, input, script, style, pre, code, table, #dsh-prism-studio-host, #dsh-prism-pulse-popover, #dsh-prism-overview-card'
const STREAM_SCOPE_SEL = '[data-streaming], [data-chat-flow], [data-chat-turn], [data-text-interaction-surface], main, [role="main"], article, .markdown-body'

export function countCodeLines(text) {
  if (typeof text !== 'string' || text.length === 0) return 0
  let count = 1
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 10) count++
  }
  return count
}

export function createWorkbenchEnhancer(store) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {} }
  }

  let observer = null
  const streamObservers = new Map()
  let fadeTimer = 0
  let batchTimer = 0
  let scanTimer = 0
  let destroyed = false
  const activeRanges = []
  const pendingTextSlices = new Map()
  const knownTextLengths = new WeakMap()

  const supportsHighlights = () => {
    try {
      return Boolean(typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight === 'function' && typeof Range === 'function')
    } catch {
      return false
    }
  }

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const canStreamFade = () => {
    const cfg = store.get()
    return Boolean(cfg.enabled && cfg.streamFade && cfg.motionLevel !== 'off' && !reducedMotion() && supportsHighlights())
  }

  const clearHighlights = () => {
    activeRanges.length = 0
    pendingTextSlices.clear()
    if (batchTimer) {
      clearTimeout(batchTimer)
      batchTimer = 0
    }
    if (fadeTimer) {
      clearInterval(fadeTimer)
      fadeTimer = 0
    }
    if (!supportsHighlights()) return
    for (let i = 0; i < HIGHLIGHT_BUCKETS.length; i++) {
      try { CSS.highlights.delete(HIGHLIGHT_BUCKETS[i]) } catch { /* ignore */ }
    }
  }

  const flushHighlights = () => {
    if (!supportsHighlights() || document.hidden) return
    const now = Date.now()
    const buckets = [[], [], [], [], []]
    for (let i = activeRanges.length - 1; i >= 0; i--) {
      const item = activeRanges[i]
      const age = now - item.born
      const step = Math.floor(age / STREAM_STEP_MS)
      if (step >= HIGHLIGHT_BUCKETS.length || !item.node || !item.node.isConnected) {
        activeRanges.splice(i, 1)
      } else {
        buckets[step].push(item.range)
      }
    }
    for (let b = 0; b < HIGHLIGHT_BUCKETS.length; b++) {
      try {
        if (buckets[b].length > 0) CSS.highlights.set(HIGHLIGHT_BUCKETS[b], new Highlight(...buckets[b]))
        else CSS.highlights.delete(HIGHLIGHT_BUCKETS[b])
      } catch {
        // ignore invalid range
      }
    }
    if (activeRanges.length === 0 && fadeTimer) {
      clearInterval(fadeTimer)
      fadeTimer = 0
    }
  }

  const commitPendingSlices = () => {
    batchTimer = 0
    if (destroyed || !canStreamFade()) {
      pendingTextSlices.clear()
      return
    }
    const now = Date.now()
    let addedAny = false
    for (const [textNode, startOffset] of pendingTextSlices.entries()) {
      if (!textNode || !textNode.isConnected || textNode.nodeType !== 3) continue
      const len = textNode.data ? textNode.data.length : 0
      const clampedStart = Math.max(0, Math.min(startOffset, len))
      if (len <= clampedStart) continue
      const sliceText = textNode.data.slice(clampedStart, len)
      if (!sliceText.trim()) continue
      try {
        const range = new Range()
        range.setStart(textNode, clampedStart)
        range.setEnd(textNode, len)
        if (activeRanges.length >= MAX_ACTIVE_RANGES) activeRanges.shift()
        activeRanges.push({ range, node: textNode, born: now })
        knownTextLengths.set(textNode, len)
        addedAny = true
      } catch {
        // ignore detached text nodes
      }
    }
    pendingTextSlices.clear()
    if (addedAny) {
      flushHighlights()
      if (!fadeTimer) {
        fadeTimer = setInterval(flushHighlights, STREAM_STEP_MS)
      }
    }
  }

  const queueTextSlice = (textNode, startOffset) => {
    if (!canStreamFade() || document.hidden) return
    if (!textNode || textNode.nodeType !== 3 || !textNode.data || !textNode.data.trim()) return
    const parent = textNode.parentElement
    if (!parent || typeof parent.closest !== 'function') return
    if (parent.closest(STREAM_SKIP_SEL)) return
    if (!parent.closest(STREAM_SCOPE_SEL)) return
    const prev = pendingTextSlices.has(textNode) ? pendingTextSlices.get(textNode) : startOffset
    pendingTextSlices.set(textNode, Math.min(prev, startOffset))
    if (!batchTimer) {
      batchTimer = setTimeout(commitPendingSlices, STREAM_BATCH_MS)
    }
  }

  const enqueueElementText = (el) => {
    if (!el || el.nodeType !== 1) return
    if (typeof el.closest === 'function' && el.closest(STREAM_SKIP_SEL)) return
    const kids = el.childNodes
    if (!kids || kids.length === 0) return
    const limit = Math.min(kids.length, 12)
    for (let i = 0; i < limit; i++) {
      const child = kids[i]
      if (child.nodeType === 3) {
        queueTextSlice(child, 0)
      } else if (child.nodeType === 1 && child.childNodes && child.childNodes.length <= 4) {
        for (let k = 0; k < child.childNodes.length; k++) {
          if (child.childNodes[k].nodeType === 3) queueTextSlice(child.childNodes[k], 0)
        }
      }
    }
  }

  const cleanupCodeFold = () => {
    try {
      const bars = document.querySelectorAll('.op-code-fold-bar')
      for (let i = 0; i < bars.length; i++) {
        if (bars[i].parentNode) bars[i].parentNode.removeChild(bars[i])
      }
      const btns = document.querySelectorAll(`.${CODE_FOLD_BTN_CLASS}`)
      for (let i = 0; i < btns.length; i++) {
        if (btns[i].parentNode) btns[i].parentNode.removeChild(btns[i])
      }
      const pres = document.querySelectorAll('[data-dsh-prism-long-code]')
      for (let i = 0; i < pres.length; i++) {
        pres[i].removeAttribute('data-dsh-prism-long-code')
        pres[i].removeAttribute('data-dsh-prism-collapsed')
      }
    } catch {
      // ignore teardown errors
    }
  }

  const decorateCodeBlocks = () => {
    scanTimer = 0
    if (destroyed) return
    const cfg = store.get()
    if (!cfg.enabled || !cfg.codeFold) {
      cleanupCodeFold()
      return
    }
    const { t } = createTranslator(cfg.language)
    const pres = document.querySelectorAll('pre')
    for (let i = 0; i < pres.length; i++) {
      const pre = pres[i]
      if (!pre || pre.hasAttribute('data-dsh-prism-long-code')) continue
      if (pre.closest('#dsh-prism-studio-host, [data-diff-code], [data-streaming], [data-composer-card]')) continue
      const lines = countCodeLines(pre.textContent || '')
      if (lines < LONG_CODE_LINE_THRESHOLD) continue

      pre.setAttribute('data-dsh-prism-long-code', '1')
      pre.setAttribute('data-dsh-prism-collapsed', '0')

      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = CODE_FOLD_BTN_CLASS
      btn.textContent = `${t('btnCodeCollapse')} (${lines})`
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation()
        const collapsed = pre.getAttribute('data-dsh-prism-collapsed') === '1'
        const nextCollapsed = !collapsed
        pre.setAttribute('data-dsh-prism-collapsed', nextCollapsed ? '1' : '0')
        const tr = createTranslator(store.get().language).t
        btn.textContent = `${nextCollapsed ? tr('btnCodeExpand') : tr('btnCodeCollapse')} (${lines})`
      })

      // NEVER append inside `<pre>` — keep `pre.textContent` 100% pure for DSH's Copy button
      // and avoid clipping the expand button under the collapsed fade mask!
      const parent = pre.parentElement
      const banner = parent && typeof parent.querySelector === 'function'
        ? parent.querySelector('[data-code-block-banner]')
        : null
      if (banner && !banner.contains(pre)) {
        btn.classList.add('is-inline')
        banner.appendChild(btn)
      } else if (parent) {
        const bar = document.createElement('div')
        bar.className = 'op-code-fold-bar'
        bar.appendChild(btn)
        if (pre.nextSibling) parent.insertBefore(bar, pre.nextSibling)
        else parent.appendChild(bar)
      }
    }
  }

  const scheduleCodeScan = () => {
    if (destroyed || scanTimer) return
    scanTimer = setTimeout(decorateCodeBlocks, 260)
  }

  const detachAllStreamObservers = () => {
    for (const obs of streamObservers.values()) {
      try { obs.disconnect() } catch { /* ignore */ }
    }
    streamObservers.clear()
  }

  const syncStreamObservers = () => {
    if (destroyed || !canStreamFade() || typeof MutationObserver !== 'function') {
      detachAllStreamObservers()
      return
    }
    const activeNodes = new Set()
    try {
      const found = document.querySelectorAll('[data-streaming], [data-chat-running]')
      for (let i = 0; i < found.length; i += 1) activeNodes.add(found[i])
    } catch { /* ignore */ }

    for (const [node, obs] of streamObservers.entries()) {
      if (!node.isConnected || !activeNodes.has(node)) {
        try { obs.disconnect() } catch { /* ignore */ }
        streamObservers.delete(node)
      }
    }
    for (const node of activeNodes) {
      if (streamObservers.has(node)) continue
      const subObs = new MutationObserver((records) => {
        if (destroyed || !canStreamFade()) return
        for (let i = 0; i < records.length; i += 1) {
          const rec = records[i]
          if (rec.type === 'characterData') {
            const tNode = rec.target
            const prevLen = knownTextLengths.get(tNode) ?? (typeof rec.oldValue === 'string' ? rec.oldValue.length : 0)
            const curLen = tNode && tNode.data ? tNode.data.length : 0
            if (curLen > prevLen) queueTextSlice(tNode, prevLen)
            else if (tNode) knownTextLengths.set(tNode, curLen)
          }
        }
      })
      try {
        subObs.observe(node, { characterData: true, characterDataOldValue: true, subtree: true })
        streamObservers.set(node, subObs)
      } catch { /* ignore */ }
    }
  }

  const startObserver = () => {
    if (observer || typeof MutationObserver !== 'function') return
    observer = new MutationObserver((records) => {
      if (destroyed) return
      let sawCode = false
      let sawStreamAttr = false
      const fadeActive = canStreamFade()
      for (let i = 0; i < records.length; i++) {
        const rec = records[i]
        if (rec.type === 'attributes') {
          sawStreamAttr = true
          continue
        }
        const added = rec.addedNodes
        if (!added || added.length === 0) continue
        for (let j = 0; j < added.length; j++) {
          const n = added[j]
          if (n.nodeType === 3) {
            if (fadeActive) queueTextSlice(n, 0)
          } else if (n.nodeType === 1) {
            if (n.hasAttribute && (n.hasAttribute('data-streaming') || n.hasAttribute('data-chat-running'))) {
              sawStreamAttr = true
            }
            if (n.tagName === 'PRE' || (typeof n.querySelector === 'function' && n.querySelector('pre'))) {
              sawCode = true
            }
            if (fadeActive) enqueueElementText(n)
          }
        }
      }
      if (sawStreamAttr) syncStreamObservers()
      if (sawCode) scheduleCodeScan()
    })
    // NEVER observe `characterData` on `document.body` — zero overhead on typing, timers, or terminals!
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-streaming', 'data-chat-running'],
    })
    syncStreamObservers()
  }

  const onVis = () => {
    if (document.hidden) clearHighlights()
  }
  document.addEventListener('visibilitychange', onVis)

  const sync = () => {
    const cfg = store.get()
    if (!cfg.enabled) {
      detachAllStreamObservers()
      clearHighlights()
      cleanupCodeFold()
      return
    }
    if (!cfg.streamFade) {
      detachAllStreamObservers()
      clearHighlights()
    } else {
      syncStreamObservers()
    }
    if (!cfg.codeFold) cleanupCodeFold()
    else scheduleCodeScan()
  }

  startObserver()
  const unsub = store.subscribe(sync)
  sync()

  return {
    dispose() {
      destroyed = true
      unsub()
      document.removeEventListener('visibilitychange', onVis)
      detachAllStreamObservers()
      if (observer) {
        observer.disconnect()
        observer = null
      }
      if (scanTimer) {
        clearTimeout(scanTimer)
        scanTimer = 0
      }
      clearHighlights()
      cleanupCodeFold()
    },
  }
}
