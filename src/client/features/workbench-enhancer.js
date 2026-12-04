/**
 * Phase 5 — Workbench & Reading Enhancements
 *
 * 1. Five-level ink streaming fade-in via `CSS.highlights` (`op-stream-f0..f4`),
 *    observing `childList` only (never full-page `characterData` broadcasts).
 * 2. Manual Collapse / Expand toggle for long code blocks (`>= 48` lines).
 *
 * Authored for DeepSeek Harness on 2026-12-04 (GPL-3.0-only).
 * Upstream inspiration: Obsidian Prism `stream-choreography.js` & `host-workbench-enhancer.js`.
 */
import { createTranslator } from '../../shared/i18n.js'

const HIGHLIGHT_BUCKETS = ['op-stream-f0', 'op-stream-f1', 'op-stream-f2', 'op-stream-f3', 'op-stream-f4']
const STREAM_STEP_MS = 60
const MAX_ACTIVE_RANGES = 48
const LONG_CODE_LINE_THRESHOLD = 48
const CODE_FOLD_BTN_CLASS = 'op-code-fold-btn'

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
  let fadeTimer = 0
  let scanTimer = 0
  let destroyed = false
  const activeRanges = []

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

  const clearHighlights = () => {
    activeRanges.length = 0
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
    if (!supportsHighlights()) return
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

  const enqueueTextFade = (textNode) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.streamFade || cfg.motionLevel === 'off' || reducedMotion() || !supportsHighlights()) return
    if (!textNode || textNode.nodeType !== 3 || !textNode.data || !textNode.data.trim()) return
    const parent = textNode.parentElement
    if (!parent || parent.closest('textarea, input, script, style, #dsh-prism-studio-host')) return
    if (!parent.closest('main, [role="main"], article, .markdown-body')) return
    try {
      const range = new Range()
      range.selectNodeContents(textNode)
      if (activeRanges.length >= MAX_ACTIVE_RANGES) activeRanges.shift()
      activeRanges.push({ range, node: textNode, born: Date.now() })
      flushHighlights()
      if (!fadeTimer) {
        fadeTimer = setInterval(flushHighlights, STREAM_STEP_MS)
      }
    } catch {
      // ignore detached text nodes
    }
  }

  const cleanupCodeFold = () => {
    try {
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
      if (pre.closest('#dsh-prism-studio-host')) continue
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
      pre.appendChild(btn)
    }
  }

  const scheduleCodeScan = () => {
    if (destroyed || scanTimer) return
    scanTimer = setTimeout(decorateCodeBlocks, 260)
  }

  const startObserver = () => {
    if (observer || typeof MutationObserver !== 'function') return
    observer = new MutationObserver((records) => {
      if (destroyed) return
      let sawCode = false
      for (let i = 0; i < records.length; i++) {
        const added = records[i].addedNodes
        if (!added || added.length === 0) continue
        for (let j = 0; j < added.length; j++) {
          const n = added[j]
          if (n.nodeType === 3) {
            enqueueTextFade(n)
          } else if (n.nodeType === 1) {
            if (n.tagName === 'PRE' || (typeof n.querySelector === 'function' && n.querySelector('pre'))) {
              sawCode = true
            }
            if (n.childNodes && n.childNodes.length <= 6) {
              for (let k = 0; k < n.childNodes.length; k++) {
                if (n.childNodes[k].nodeType === 3) enqueueTextFade(n.childNodes[k])
              }
            }
          }
        }
      }
      if (sawCode) scheduleCodeScan()
    })
    observer.observe(document.body, { childList: true, subtree: true })
  }

  const sync = () => {
    const cfg = store.get()
    if (!cfg.enabled) {
      clearHighlights()
      cleanupCodeFold()
      return
    }
    if (!cfg.streamFade) clearHighlights()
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
