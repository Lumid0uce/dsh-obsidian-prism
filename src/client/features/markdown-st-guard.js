/**
 * Markdown Single-Tilde Strikethrough Guard (`markdown-st-guard.js`)
 *
 * Faithful community port of upstream RMvdesi/obsidian-prism
 * `src/runtime/markdown-single-tilde-guard.js`:
 *   - Prevents GFM single-tilde parsing from turning approximate numbers/ranges
 *     (`~100ms ~ 200ms`, `20~50 ... 1~2`, `~30s~`) or paired home paths
 *     (`~/a ... ~/b`) into accidental `<del>` strikethrough spans.
 *   - Marks false-positive `<del>` elements with `data-op-st="1"` so CSS
 *     restores `text-decoration: none` and `~` via `::before`/`::after`.
 *   - Pure DOM heuristics, zero React Fiber access, pure DOM construction,
 *     on-demand MutationObserver (disconnected when disabled), lossless teardown.
 */

const ST_ATTR = 'data-op-st'
const ST_SKIP_TAGS = new Set(['CODE', 'PRE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'SCRIPT', 'STYLE'])
const ST_INLINE_TAGS = new Set(['STRONG', 'EM', 'B', 'I', 'SPAN', 'A', 'SMALL'])
const ST_UNIT_SRC = '(?:ms|s|m|min|h|hr|hrs|k|b|kb|mb|gb|tb|%|px|rem|em|x|倍|秒|毫秒|分钟|小时)'
const ST_NUM_UNIT_ONLY_RE = new RegExp('^\\s*\\d[\\d.,]*(?:\\s*-\\s*\\d[\\d.,]*)?\\s*' + ST_UNIT_SRC + '\\s*$', 'i')
const ST_NUM_UNIT_LEAD_RE = new RegExp('^\\s*\\d[\\d.,]*\\s*' + ST_UNIT_SRC + '(?=$|[^A-Za-z0-9_])', 'i')
const ST_NEXT_RANGE_CUE_RE = /^\s*(?:[-–~≈至到]|\d|and(?=$|[^A-Za-z0-9_])|or(?=$|[^A-Za-z0-9_])|to(?=$|[^A-Za-z0-9_]))/i
const ST_OWN_CLS_RE = /(?:^|\s)op-/

function stHasAttr(el, name) {
  return Boolean(
    el && ((typeof el.hasAttribute === 'function' && el.hasAttribute(name))
      || (typeof el.getAttribute === 'function' && el.getAttribute(name) !== null))
  )
}

function stIsExcludedNode(el) {
  let cur = el
  for (let depth = 0; cur && cur.nodeType === 1 && depth < 24; depth += 1) {
    const tag = String(cur.tagName || '').toUpperCase()
    if (ST_SKIP_TAGS.has(tag)) return true
    if (stHasAttr(cur, 'contenteditable') && String(cur.getAttribute?.('contenteditable') || '').toLowerCase() !== 'false') {
      return true
    }
    if (stHasAttr(cur, 'data-prism-ignore')) return true
    if (typeof cur.id === 'string' && cur.id.startsWith('dsh-prism-')) return true
    const cls = String((typeof cur.className === 'string' ? cur.className : cur.getAttribute?.('class')) || '')
    if (cls && ST_OWN_CLS_RE.test(cls)) return true
    cur = cur.parentElement || null
  }
  return false
}

function stDirectSibling(node, dir) {
  const direct = dir < 0 ? node.previousSibling : node.nextSibling
  if (direct !== undefined && direct !== null) return direct
  const parent = node.parentElement
  if (!parent) return null
  const list = parent.childNodes?.length ? parent.childNodes : parent.children
  if (!list || !list.length) return null
  let idx = -1
  for (let i = 0; i < list.length; i += 1) {
    if (list[i] === node) { idx = i; break }
  }
  if (idx < 0) return null
  return list[idx + dir] || null
}

function stGetAdjText(el, dir) {
  let cur = el
  for (let hops = 0; cur && hops < 4; hops += 1) {
    const sib = stDirectSibling(cur, dir)
    if (sib) return String(sib.textContent ?? sib.nodeValue ?? '')
    const parent = cur.parentElement
    if (!parent || !ST_INLINE_TAGS.has(String(parent.tagName || '').toUpperCase())) break
    cur = parent
  }
  return ''
}

/**
 * Exact upstream 5-rule heuristic from `markdown-single-tilde-guard.js`.
 */
export function isLikelySingleTildeDel(el) {
  if (!el || el.nodeType !== 1 || String(el.tagName || '').toUpperCase() !== 'DEL') return false
  if (stIsExcludedNode(el)) return false
  const raw = String(el.textContent || '')
  const text = raw.trim()
  if (!text || text.length > 240 || /[\r\n]/.test(raw)) return false

  const prevText = stGetAdjText(el, -1)
  const nextText = stGetAdjText(el, 1)

  // 1. Home-directory or paired slash paths split by single tilde, e.g. ~/a ... ~/b
  if (text.startsWith('/') && (/^\s*\//.test(nextText) || (/\s+\/[^\s]/.test(text) && !/^\/\s*$/.test(text)))) {
    return true
  }

  // 2. Approximate numeric+unit token (~30s~, ~100ms ~ 200ms)
  if (ST_NUM_UNIT_ONLY_RE.test(text)) return true

  // 3. Leading numeric+unit split across approximate pair or range (~100ms to ~200ms, 2%~10%)
  if (ST_NUM_UNIT_LEAD_RE.test(text) && (ST_NEXT_RANGE_CUE_RE.test(nextText) || /[\d%]\s*$/.test(prevText))) {
    return true
  }

  // 4. Numeric range bridged across prose (e.g. 20~50 ... 1~2)
  if (/^\s*\d[\d.,]*/.test(text) && /\d\s*$/.test(text) && (/\d\s*$/.test(prevText) || /^\s*\d/.test(nextText))) {
    return true
  }

  // 5. Bare number followed by numeric+unit (~100 ~ 200ms)
  if (/^\s*\d[\d.,]*\s*$/.test(text) && ST_NUM_UNIT_LEAD_RE.test(nextText)) {
    return true
  }

  return false
}

export function scanSingleTildeRoot(root) {
  if (!root) return 0
  const targets = String(root.tagName || '').toUpperCase() === 'DEL'
    ? [root]
    : (typeof root.querySelectorAll === 'function' ? root.querySelectorAll('del') : [])
  let fixed = 0
  for (let i = 0; i < targets.length; i += 1) {
    const el = targets[i]
    try {
      const hit = isLikelySingleTildeDel(el)
      const marked = stHasAttr(el, ST_ATTR)
      if (hit !== marked) {
        if (hit) el.setAttribute(ST_ATTR, '1')
        else el.removeAttribute(ST_ATTR)
      }
      if (hit) fixed += 1
    } catch { /* ignore */ }
  }
  return fixed
}

export function createMarkdownSingleTildeController(store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  if (!doc?.querySelectorAll) {
    return { sync() {}, dispose() {}, getDebugState: () => ({ destroyed: false, observing: false }) }
  }

  let destroyed = false
  let observer = null
  let observing = false
  let scanTimer = 0

  const isEnabled = () => {
    const cfg = store?.get?.()
    return Boolean(cfg && cfg.enabled !== false && cfg.singleTildeGuard !== false)
  }

  const clearMarks = () => {
    try {
      const nodes = doc.querySelectorAll(`del[${ST_ATTR}]`)
      for (let i = 0; i < nodes.length; i += 1) nodes[i].removeAttribute(ST_ATTR)
    } catch { /* ignore */ }
  }

  const stopObserving = () => {
    if (scanTimer) { clearTimeout(scanTimer); scanTimer = 0 }
    if (observer && observing) {
      try { observer.disconnect() } catch { /* ignore */ }
      observing = false
    }
  }

  const startObserving = () => {
    if (destroyed || observing || typeof MutationObserver !== 'function') return
    const target = doc.getElementById?.('root') || doc.body
    if (!target) return
    try {
      if (!observer) {
        const pendingDelRoots = new Set()
        const flushDelRoots = () => {
          scanTimer = 0
          if (destroyed || !isEnabled()) {
            pendingDelRoots.clear()
            return
          }
          const roots = [...pendingDelRoots]
          pendingDelRoots.clear()
          if (roots.length === 0 || roots.length > 16) {
            scanSingleTildeRoot(doc)
            return
          }
          for (let k = 0; k < roots.length; k += 1) {
            if (roots[k]?.isConnected) scanSingleTildeRoot(roots[k])
          }
        }
        const scheduleScan = (rootEl) => {
          if (rootEl && rootEl.nodeType === 1) pendingDelRoots.add(rootEl)
          if (!scanTimer) {
            scanTimer = setTimeout(flushDelRoots, 120)
          }
        }
        observer = new MutationObserver((records) => {
          if (destroyed) return
          for (let i = 0; i < records.length; i += 1) {
            const rec = records[i]
            if (rec?.type !== 'childList') continue
            const tgt = rec.target
            if (String(tgt?.tagName || '').toUpperCase() === 'DEL') {
              scanSingleTildeRoot(tgt)
              continue
            }
            const ancDel = tgt?.nodeType === 1 ? tgt.closest?.('del') : null
            if (ancDel) {
              scheduleScan(ancDel)
              continue
            }
            const added = rec.addedNodes || []
            for (let j = 0; j < added.length; j += 1) {
              const n = added[j]
              if (n && n.nodeType === 1) {
                if (String(n.tagName || '').toUpperCase() === 'DEL' || (n.childElementCount > 0 && n.querySelector?.('del'))) {
                  scheduleScan(n)
                }
              }
            }
          }
        })
      }
      observer.observe(target, { childList: true, subtree: true })
      observing = true
    } catch { observer = null; observing = false }
  }

  const sync = () => {
    if (destroyed) return
    if (!isEnabled()) {
      stopObserving()
      clearMarks()
      return
    }
    startObserving()
    scanSingleTildeRoot(doc)
  }

  const unsub = store?.subscribe?.(() => sync())
  sync()

  return {
    sync,
    dispose() {
      if (destroyed) return
      destroyed = true
      stopObserving()
      try { unsub?.() } catch { /* ignore */ }
      observer = null
      clearMarks()
    },
    getDebugState: () => ({ destroyed, observing }),
  }
}
