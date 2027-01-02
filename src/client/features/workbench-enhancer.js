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
const STREAM_SKIP_SEL = 'textarea, input, script, style, pre, code, table, [data-variant="think"], [data-step-process], [data-step-process-body], [data-tool], [data-program-call], #dsh-prism-studio-host, #dsh-prism-pulse-popover, #dsh-prism-overview-card'
const STREAM_SCOPE_SEL = '[data-streaming]:not([data-streaming="false"]):not([data-streaming="0"]), [data-chat-running]:not([data-chat-running="false"]):not([data-chat-running="0"])'
const STREAM_INLINE_NO_PRE_TAGS = new Set(['SPAN', 'CODE', 'STRONG', 'EM', 'A', 'BR', 'B', 'I', 'DEL', 'SUB', 'SUP', 'SMALL'])
const STREAM_NEW_NODE_MAX_CHARS = 48

export function streamFadeCapability({ enabled = true, streamFade = true, motionLevel = 'full', reducedMotion = false, highlights = true } = {}) {
  const active = Boolean(enabled && streamFade && motionLevel !== 'off' && !reducedMotion)
  const nativeHighlights = active && Boolean(highlights)
  return { active, nativeHighlights, fallback: active && !highlights, mode: !active ? 'off' : nativeHighlights ? 'native' : 'fallback' }
}

export function streamFadeMode(capability = {}) {
  if (!capability?.active) return 'off'
  return capability.nativeHighlights ? 'native' : 'fallback'
}

// Re-trigger the CSS fallback when another token batch lands before the prior
// animation has finished. Setting the same attribute value is not enough to
// restart a CSS animation in Chromium/WebKit.
export function restartStreamFallback(scope) {
  if (!scope || typeof scope.setAttribute !== 'function' || typeof scope.removeAttribute !== 'function') return false
  try {
    scope.removeAttribute('data-dsh-prism-stream-fallback')
    void scope.offsetWidth
    scope.setAttribute('data-dsh-prism-stream-fallback', '1')
    return true
  } catch {
    return false
  }
}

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
  // Track only our own mounts; removal records and teardown release entries.
  const foldControls = new Map()
  const pendingCode = new Set()
  let fadeTimer = 0
  let batchTimer = 0
  let scanTimer = 0
  let destroyed = false
  const activeRanges = []
  const pendingTextSlices = new Map()
  const knownTextLengths = new WeakMap()
  const fallbackScopes = new Set()
  let fallbackTimer = 0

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
    return streamFadeCapability({
      enabled: cfg.enabled,
      streamFade: cfg.streamFade,
      motionLevel: cfg.motionLevel,
      reducedMotion: reducedMotion(),
      highlights: supportsHighlights(),
    }).active
  }

  const clearHighlights = () => {
    activeRanges.length = 0
    pendingTextSlices.clear()
    for (const scope of fallbackScopes) {
      try {
        scope.removeAttribute('data-dsh-prism-stream-fallback')
        scope.removeAttribute('data-dsh-prism-stream-mode')
      } catch { /* ignore */ }
    }
    fallbackScopes.clear()
    if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = 0 }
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

  const queueTextSlice = (textNode, startOffset, isFreshNode = false) => {
    if (!canStreamFade() || document.hidden) return
    if (!textNode || textNode.nodeType !== 3 || !textNode.data || !textNode.data.trim()) return
    const parent = textNode.parentElement
    if (!parent || typeof parent.closest !== 'function') return
    if (parent.closest(STREAM_SKIP_SEL)) return
    const scope = parent.closest(STREAM_SCOPE_SEL)
    if (!scope) return
    // When React's streaming Markdown reconciler splits or replaces an existing paragraph/list item,
    // a newly inserted text node can carry an entire previously rendered block (>48 chars). Record its
    // length as already visible instead of flashing it back down to 22% alpha.
    if (isFreshNode && startOffset === 0 && textNode.data.length > STREAM_NEW_NODE_MAX_CHARS) {
      knownTextLengths.set(textNode, textNode.data.length)
      return
    }
    if (!supportsHighlights()) {
      restartStreamFallback(scope)
      try { scope.setAttribute('data-dsh-prism-stream-mode', 'fallback') } catch { /* ignore */ }
      fallbackScopes.add(scope)
      if (fallbackTimer) clearTimeout(fallbackTimer)
      fallbackTimer = setTimeout(() => {
        fallbackTimer = 0
        for (const item of fallbackScopes) {
          try {
            item.removeAttribute('data-dsh-prism-stream-fallback')
            item.removeAttribute('data-dsh-prism-stream-mode')
          } catch { /* ignore */ }
        }
        fallbackScopes.clear()
      }, 360)
      return
    }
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
        queueTextSlice(child, 0, true)
      } else if (child.nodeType === 1 && child.childNodes && child.childNodes.length <= 4) {
        for (let k = 0; k < child.childNodes.length; k++) {
          if (child.childNodes[k].nodeType === 3) queueTextSlice(child.childNodes[k], 0, true)
        }
      }
    }
  }

  const removeFold = (pre) => {
    const mount = foldControls.get(pre)
    if (!mount) return
    foldControls.delete(pre)
    mount.control.remove()
    mount.ownedBanner?.classList.remove('op-code-block-banner-sticky')
    pre.removeAttribute('data-dsh-prism-long-code')
    pre.removeAttribute('data-dsh-prism-collapsed')
  }

  const foldMountIsLive = (pre, mount) => {
    if (!mount?.control?.isConnected || !mount.button?.isConnected || !mount.control.contains(mount.button)) return false
    if (mount.banner) {
      return Boolean(
        mount.banner.isConnected
        && mount.banner.contains(mount.button)
        && mount.button.parentElement === mount.banner
        && mount.banner.parentElement === pre.parentElement
      )
    }
    return mount.control.parentElement === pre.parentElement && mount.control.previousSibling === pre
  }

  const findScrollContainer = (node) => {
    for (let p = node?.parentElement; p && p !== document.body; p = p.parentElement) {
      try {
        if (p.scrollHeight > p.clientHeight && /^(auto|scroll|overlay)$/.test(getComputedStyle(p).overflowY)) return p
      } catch { /* ignore */ }
    }
    return document.scrollingElement || document.documentElement
  }

  const captureScrollAnchor = (pre) => {
    try {
      const container = findScrollContainer(pre)
      return { container, top: pre.getBoundingClientRect().top }
    } catch {
      return null
    }
  }

  const restoreScrollAnchor = (anchor, pre) => {
    if (!anchor || !pre?.isConnected) return
    const apply = () => {
      try {
        const delta = pre.getBoundingClientRect().top - anchor.top
        if (!delta) return
        if (anchor.container === document.scrollingElement || anchor.container === document.documentElement) {
          window.scrollBy?.(0, delta)
        } else {
          anchor.container.scrollTop += delta
        }
      } catch { /* ignore */ }
    }
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(apply)
    else setTimeout(apply, 0)
  }

  const cleanupCodeFold = () => {
    clearTimeout(scanTimer)
    scanTimer = 0
    pendingCode.clear()
    for (const pre of foldControls.keys()) removeFold(pre)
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
    const pres = Array.from(pendingCode)
    pendingCode.clear()
    for (const pre of pres) {
      if (!pre.isConnected || pre.closest('#dsh-prism-studio-host, [data-diff-code], [data-composer-card]') ||
          pre.closest(STREAM_SCOPE_SEL)) {
        removeFold(pre)
        continue
      }
      const lines = countCodeLines(pre.textContent || '')
      const mount = foldControls.get(pre)
      const prev = mount?.control
      if (foldMountIsLive(pre, mount) && prev.dataset.lines === String(lines)
        && prev.dataset.lang === (cfg.language || '')) continue
      const collapsedBefore = pre.getAttribute('data-dsh-prism-collapsed') === '1'
      removeFold(pre)
      if (lines < LONG_CODE_LINE_THRESHOLD) continue

      pre.setAttribute('data-dsh-prism-long-code', '1')
      pre.setAttribute('data-dsh-prism-collapsed', collapsedBefore ? '1' : '0')

      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = CODE_FOLD_BTN_CLASS
      btn.setAttribute('aria-expanded', String(!collapsedBefore))
      btn.textContent = `${t(collapsedBefore ? 'btnCodeExpand' : 'btnCodeCollapse')} (${lines})`
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation()
        if (destroyed || !pre.isConnected || !btn.isConnected || foldControls.get(pre)?.button !== btn) return
        const anchor = captureScrollAnchor(pre)
        const collapsed = pre.getAttribute('data-dsh-prism-collapsed') === '1'
        const nextCollapsed = !collapsed
        pre.setAttribute('data-dsh-prism-collapsed', nextCollapsed ? '1' : '0')
        btn.setAttribute('aria-expanded', String(!nextCollapsed))
        restoreScrollAnchor(anchor, pre)
        const tr = createTranslator(store.get().language).t
        btn.textContent = `${nextCollapsed ? tr('btnCodeExpand') : tr('btnCodeCollapse')} (${lines})`
      })

      // NEVER append inside `<pre>` — keep `pre.textContent` 100% pure for DSH's Copy button
      // and avoid clipping the expand button under the collapsed fade mask!
      const parent = pre.parentElement
      const banner = parent && typeof parent.querySelector === 'function'
        ? parent.querySelector('[data-code-block-banner]')
        : null
      let control = btn
      let mountedBanner = null
      let ownedBanner = null
      if (banner && !banner.closest('pre') && !banner.contains(pre) && parent.querySelectorAll('pre').length === 1) {
        btn.classList.add('is-inline')
        mountedBanner = banner
        if (!banner.classList.contains('op-code-block-banner-sticky')) {
          banner.classList.add('op-code-block-banner-sticky')
          ownedBanner = banner
        }
        banner.appendChild(btn)
      } else if (parent) {
        const bar = document.createElement('div')
        control = bar
        bar.className = 'op-code-fold-bar'
        bar.appendChild(btn)
        if (pre.nextSibling) parent.insertBefore(bar, pre.nextSibling)
        else parent.appendChild(bar)
      }
      control.dataset.lines = String(lines)
      control.dataset.lang = cfg.language || ''
      foldControls.set(pre, { control, button: btn, banner: mountedBanner, ownedBanner })
    }
  }

  const scheduleCodeScan = (root = document) => {
    if (destroyed || !root) return
    if (root.tagName === 'PRE') pendingCode.add(root)
    else if (root.querySelectorAll) {
      for (const pre of root.querySelectorAll('pre')) pendingCode.add(pre)
    }
    if (!scanTimer && pendingCode.size) scanTimer = setTimeout(decorateCodeBlocks, 260)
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
      for (const node of document.querySelectorAll(STREAM_SCOPE_SEL)) {
        if (node === document.body || node === document.documentElement) continue
        if (node.closest?.(STREAM_SKIP_SEL)) continue
        // DSH 0.4.0 `[data-chat-running]` status bar hosts a `role="status"` live timer, never reply prose
        if (node.hasAttribute?.('data-chat-running') && !node.hasAttribute?.('data-streaming')
          && node.querySelector?.('[role="status"]')
          && !node.querySelector?.('[class*="_markdown"], .markdown-body, [data-message-bubble]')) continue
        const ancestor = node.parentElement?.closest(STREAM_SCOPE_SEL)
        if (!ancestor || ancestor === document.body || ancestor === document.documentElement) activeNodes.add(node)
      }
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
            if (tNode?.parentElement?.closest?.(STREAM_SKIP_SEL)) continue
            const oldLen = typeof rec.oldValue === 'string' ? rec.oldValue.length : 0
            const prevLen = Math.max(knownTextLengths.get(tNode) ?? 0, oldLen)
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
      const cfg = store.get()
      const fold = cfg.enabled && cfg.codeFold
      const fade = canStreamFade()
      let syncStreams = false
      for (const rec of records) {
        if (rec.type === 'attributes') {
          syncStreams = true
          // React often removes the streaming flag without replacing the <pre>.
          if (fold) scheduleCodeScan(rec.target)
          continue
        }
        if (fold && rec.target?.nodeType === 1) {
          const insidePre = rec.target.closest?.('pre')
          if (insidePre) {
            if (!insidePre.closest?.(STREAM_SCOPE_SEL)) scheduleCodeScan(insidePre)
          } else if (foldControls.size > 0 && rec.removedNodes?.length > 0) {
            const codeMount = rec.target.closest?.('[data-code-block-banner], .op-code-fold-bar')
            if (codeMount?.parentElement?.querySelector?.('pre')) scheduleCodeScan(codeMount.parentElement)
          }
        }
        for (const n of rec.removedNodes) {
          if (n.nodeType !== 1) continue
          if (streamObservers.size && !syncStreams) {
            for (const node of streamObservers.keys()) {
              if (!node.isConnected) { syncStreams = true; break }
            }
          }
          if (fold && foldControls.size && !n.isConnected) {
            if (n.tagName === 'PRE') removeFold(n)
            else if (n.matches?.('[data-code-block-banner], .op-code-fold-bar, .op-code-fold-btn')) {
              if (rec.target?.querySelector?.('pre')) scheduleCodeScan(rec.target)
            } else if (n.childElementCount) {
              for (const pre of n.querySelectorAll('pre')) removeFold(pre)
            }
          }
        }
        const targetInStream = Boolean(rec.target?.nodeType === 1 && rec.target.closest?.(STREAM_SCOPE_SEL))
        const targetSkipped = Boolean(rec.target?.nodeType === 1 && rec.target.closest?.(STREAM_SKIP_SEL))
        for (const n of rec.addedNodes) {
          if (n.nodeType === 3) {
            if (fade && !targetSkipped) queueTextSlice(n, 0, true)
          } else if (n.nodeType === 1) {
            if (fold && !targetInStream && !STREAM_INLINE_NO_PRE_TAGS.has(n.tagName)) {
              if (n.matches?.('[data-code-block-banner]')) {
                if (rec.target?.querySelector?.('pre')) scheduleCodeScan(rec.target)
              } else if (n.tagName === 'PRE' || n.childElementCount) {
                scheduleCodeScan(n)
                if (n.childElementCount && n.querySelector?.('[data-code-block-banner]') && rec.target?.querySelector?.('pre')) {
                  scheduleCodeScan(rec.target)
                }
              }
            }
            if (!fade || targetSkipped) continue
            if (!syncStreams && (n.matches(STREAM_SCOPE_SEL) ||
                (n.childElementCount && n.querySelector(STREAM_SCOPE_SEL)))) syncStreams = true
            if (targetInStream || n.closest(STREAM_SCOPE_SEL)) enqueueElementText(n)
          }
        }
      }
      if (syncStreams) syncStreamObservers()
    })
    // NEVER observe `characterData` on `document.body` — zero overhead on typing, timers, or terminals!
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-streaming', 'data-chat-running', 'data-diff-code'],
    })
  }

  const onVis = () => {
    if (document.hidden) {
      clearHighlights()
      detachAllStreamObservers()
    } else if (!destroyed && canStreamFade()) {
      syncStreamObservers()
    }
  }
  document.addEventListener('visibilitychange', onVis)

  const sync = () => {
    const cfg = store.get()
    if (!cfg.enabled || (!cfg.codeFold && !cfg.streamFade)) {
      observer?.disconnect()
      observer = null
      detachAllStreamObservers()
      clearHighlights()
      cleanupCodeFold()
      return
    }
    startObserver()
    if (!canStreamFade()) {
      detachAllStreamObservers()
      clearHighlights()
    } else {
      syncStreamObservers()
    }
    if (!cfg.codeFold) cleanupCodeFold()
    else scheduleCodeScan()
  }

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
