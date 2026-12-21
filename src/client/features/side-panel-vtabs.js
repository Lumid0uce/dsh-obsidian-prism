/**
 * Optional side-panel vertical tabs subset.
 *
 * This module only annotates an existing DSH right-sidebar tablist.  The host
 * remains responsible for tab identity, click handlers, and panel mounting.
 * It is off by default because sidebar markup differs between DSH releases.
 */

const VTABS_ROOT = 'data-dsh-prism-vtabs'
const VTABS_INDEX = 'data-dsh-prism-vtab-index'
const VTABS_SELECTORS = [
  '[data-sidebar-right] [role="tablist"]',
  '[data-sidebar-right-tabs]',
  '[data-testid="sidebar-right-tabs"]',
  '[role="tablist"][data-sidebar="right"]',
].join(', ')

function isTab(node) {
  const tag = String(node?.tagName || '').toUpperCase()
  return tag === 'BUTTON' || node?.getAttribute?.('role') === 'tab'
}

export function verticalTabsSnapshot(lists) {
  return (Array.isArray(lists) ? lists : []).map(list => ({
    tabCount: Array.from(list?.children || []).filter(isTab).length,
    marked: list?.getAttribute?.(VTABS_ROOT) === '1',
  }))
}

export function createSidePanelVtabsController(store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  if (!doc?.querySelectorAll) return { dispose() {}, scan: () => 0, getDebugState: () => ({ destroyed: false, lists: 0, tabs: 0 }) }
  let destroyed = false
  let timer = null
  let observer = null
  const ownedLists = new Set()
  const ownedTabs = new Set()
  const cleanup = () => {
    for (const tab of ownedTabs) { try { tab.removeAttribute(VTABS_INDEX) } catch { /* detached */ } }
    for (const list of ownedLists) { try { list.removeAttribute(VTABS_ROOT) } catch { /* detached */ } }
    ownedLists.clear(); ownedTabs.clear()
  }
  const scan = () => {
    if (destroyed) return 0
    if (store?.get?.().sidePanelVtabs !== true || store?.get?.().enabled === false) { cleanup(); return 0 }
    let lists = []
    try { lists = [...doc.querySelectorAll(VTABS_SELECTORS)] } catch { return 0 }
    cleanup()
    let tabs = 0
    for (const list of lists) {
      const candidates = Array.from(list.children || []).filter(isTab)
      if (!candidates.length) continue
      list.setAttribute(VTABS_ROOT, '1')
      ownedLists.add(list)
      candidates.forEach((tab, index) => {
        tab.setAttribute(VTABS_INDEX, String(index + 1))
        ownedTabs.add(tab)
        tabs++
      })
    }
    return lists.length
  }
  const schedule = () => { if (timer === null) timer = setTimeout(() => { timer = null; scan() }, 140) }
  try {
    observer = new MutationObserver(schedule)
    observer.observe(doc.body || doc.documentElement, { childList: true, subtree: true })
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
    getDebugState: () => ({ destroyed, lists: ownedLists.size, tabs: ownedTabs.size }),
  }
}
