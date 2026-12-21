/**
 * CodexFlow low-risk subset.
 *
 * DSH already owns the process nodes.  Prism only classifies their reported
 * state and adds a namespaced visual rail; it never folds content, hijacks
 * scrolling, or changes the process text/handlers.
 */

const FLOW_SELECTOR = '[data-step-process], [data-turn-process]'
const OWN_ATTR = 'data-dsh-prism-codex-flow'
const STATE_ATTR = 'data-dsh-prism-codex-state'
const DEPTH_ATTR = 'data-dsh-prism-codex-depth'

function read(node, names) {
  if (!node || typeof node.getAttribute !== 'function') return ''
  for (const name of names) {
    const value = String(node.getAttribute(name) || '').trim().toLowerCase()
    if (value) return value
  }
  return ''
}

export function normalizeCodexFlowState(node) {
  const raw = read(node, ['data-status', 'data-state', 'data-step-status', 'data-turn-status', 'data-process-status'])
  const busy = read(node, ['aria-busy', 'data-streaming', 'data-chat-running'])
  if (busy === 'true' || busy === '1' || busy === 'running' || busy === 'active' || busy === 'streaming') return 'running'
  if (/^(running|active|queued|pending|working|streaming|in_progress)$/.test(raw)) return 'running'
  if (/^(error|failed|failure|rejected|cancelled|canceled|blocked)$/.test(raw)) return 'error'
  if (/^(done|complete|completed|success|succeeded|finished|approved)$/.test(raw)) return 'done'
  return 'idle'
}

export function codexFlowSnapshot(nodes) {
  const list = Array.isArray(nodes) ? nodes : []
  return list.map(node => ({ state: normalizeCodexFlowState(node), type: node?.matches?.('[data-turn-process]') ? 'turn' : 'step' }))
}

export function createCodexFlowController(store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  if (!doc?.querySelectorAll) return { dispose() {}, scan: () => 0, getDebugState: () => ({ destroyed: false, count: 0 }) }
  let destroyed = false
  let timer = null
  let observer = null
  let count = 0
  const owned = new Set()

  const cleanup = () => {
    for (const node of owned) {
      try {
        node.removeAttribute(OWN_ATTR)
        node.removeAttribute(STATE_ATTR)
        node.removeAttribute(DEPTH_ATTR)
      } catch { /* detached host node */ }
    }
    owned.clear()
    count = 0
  }

  const scan = () => {
    if (destroyed) return 0
    if (store?.get?.().codexFlow === false || store?.get?.().enabled === false) { cleanup(); return 0 }
    let nodes = []
    try { nodes = [...doc.querySelectorAll(FLOW_SELECTOR)] } catch { return 0 }
    const seen = new Set(nodes)
    for (const old of [...owned]) if (!seen.has(old)) owned.delete(old)
    for (const node of nodes) {
      const state = normalizeCodexFlowState(node)
      let depth = 0
      let parent = node.parentElement
      while (parent && depth < 8) {
        if (parent.matches?.(FLOW_SELECTOR)) depth++
        parent = parent.parentElement
      }
      node.setAttribute(OWN_ATTR, '1')
      node.setAttribute(STATE_ATTR, state)
      node.setAttribute(DEPTH_ATTR, String(depth))
      owned.add(node)
    }
    count = nodes.length
    return count
  }
  const schedule = () => { if (timer === null) timer = setTimeout(() => { timer = null; scan() }, 100) }
  try {
    observer = new MutationObserver(records => {
      if (destroyed) return
      for (const record of records) {
        if (record.type === 'attributes' || record.addedNodes.length || record.removedNodes.length) { schedule(); break }
      }
    })
    observer.observe(doc.body || doc.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-status', 'data-state', 'data-step-status', 'data-turn-status', 'data-process-status', 'aria-busy', 'data-streaming', 'data-chat-running'],
    })
  } catch { observer = null }
  const unsub = store?.subscribe?.(() => schedule())
  schedule()
  return {
    scan,
    dispose() {
      if (destroyed) return
      destroyed = true
      if (timer !== null) clearTimeout(timer)
      try { observer?.disconnect() } catch { /* ignore */ }
      try { unsub?.() } catch { /* ignore */ }
      cleanup()
    },
    getDebugState: () => ({ destroyed, count }),
  }
}
