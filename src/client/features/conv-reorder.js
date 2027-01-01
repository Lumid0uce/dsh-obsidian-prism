/**
 * Faithful Ch31 Sidebar Conversation Drag-to-Reorder (`conv-reorder.js`)
 *
 * Direct community port of upstream RMvdesi/obsidian-prism:
 *   `vendor/conv-reorder/conv-reorder-client.js`
 *
 * Lossless CSS `order` reordering (ZERO React DOM moves!), scoped to DSH's
 * `[data-sidebar-list-area]` + `[data-row-key]` conversation row groups:
 *   - 5px pointer drag threshold, floating smoked-glass `.op-conv-drag-ghost`,
 *     `.op-conv-drop-line` insertion hairline, 36px edge auto-scroll
 *   - 180ms post-drop click suppression, Escape cancel
 *   - Accessible `Alt+Shift+ArrowUp/Down` keyboard reorder + `aria-live` status
 *   - Bounded `localStorage` persistence (`64` groups / `120` IDs / `30`-day TTL)
 *   - Complete lossless teardown of all `style.order` and attributes on off/dispose
 */

export const CONV_REORDER_STORAGE_KEY = 'dsh.obsidianPrism.convOrder.v1'

const CR_DRAG_PX = 5
const CR_EDGE_PX = 36
const CR_CLICK_MS = 180
const CR_MAX_GROUPS = 64
const CR_MAX_IDS_PER_GROUP = 120
const CR_MAX_TOTAL_IDS = 600
const CR_STALE_TTL_MS = 30 * 24 * 60 * 60 * 1000

const CR_SB_SEL = '[data-sidebar-list-area]'
const CR_ROW_ATTR = 'data-row-key'
const CR_ROW_SEL = `[${CR_ROW_ATTR}]`
const CR_SUB_SEL = 'button, input, textarea, select, [role="menu"], [role="menuitem"], [data-sidebar-workspace-header]'

const CR_REO_ATTR = 'data-op-conv-reordered'
const CR_FC_ATTR = 'data-op-conv-flow'
const CR_OM_ATTR = 'data-op-conv-managed'
const CR_DRG_ATTR = 'data-op-conv-dragging'
const CR_DB_ATTR = 'data-op-conv-drop-before'
const CR_DA_ATTR = 'data-op-conv-drop-after'

export function crComputeOrderedList(items, savedIds) {
  if (!Array.isArray(items) || items.length < 2) return Array.isArray(items) ? items.slice() : []
  if (!Array.isArray(savedIds) || !savedIds.length) return items.slice()
  const rank = new Map()
  for (let i = 0; i < savedIds.length; i += 1) {
    const id = String(savedIds[i] || '').trim()
    if (id && !rank.has(id)) rank.set(id, i)
  }
  const known = items.filter((x) => rank.has(x.cid)).sort((a, b) => rank.get(a.cid) - rank.get(b.cid))
  if (known.length < 2) return items.slice()
  let ki = 0
  return items.map((x) => (rank.has(x.cid) ? known[ki++] : x))
}

function crCapState(state, nowFn) {
  const entries = Object.entries(state?.groups || {})
    .filter(([, g]) => Array.isArray(g?.ids) && g.ids.length > 1)
    .sort((a, b) => (Number(b[1].updatedAt) || 0) - (Number(a[1].updatedAt) || 0))
  const next = {}
  let total = 0
  for (let i = 0; i < entries.length && i < CR_MAX_GROUPS; i += 1) {
    const [k, g] = entries[i]
    const remain = CR_MAX_TOTAL_IDS - total
    if (remain < 2) break
    const ids = g.ids.slice(0, Math.min(CR_MAX_IDS_PER_GROUP, remain))
    const u = Number(g.updatedAt) || nowFn()
    const seen = {}
    for (let j = 0; j < ids.length; j += 1) seen[ids[j]] = Number(g.seen?.[ids[j]]) || u
    next[k] = { ids, seen, updatedAt: u }
    total += ids.length
  }
  return { v: 1, groups: next }
}

function crIsEditable(el) {
  if (!el) return false
  const tag = String(el.tagName || '').toUpperCase()
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  if (el.isContentEditable) return true
  return Boolean(typeof el.closest === 'function' && el.closest('input, textarea, select, [contenteditable="true"], [role="textbox"]'))
}

function crRowTitle(el) {
  const raw = el?.getAttribute?.('aria-label') || el?.getAttribute?.('title') || el?.textContent || ''
  return String(raw).replace(/\s+/g, ' ').trim().slice(0, 48) || String(el?.getAttribute?.(CR_ROW_ATTR) || '').slice(0, 12)
}

function crIsConversationRow(el) {
  if (!el || el.nodeType !== 1) return false
  const key = String(el.getAttribute(CR_ROW_ATTR) || '').trim()
  if (!key) return false
  // Skip DSH 0.4.0 non-conversation rows (workspace headers, overflow buttons, empty placeholders)
  if (key.startsWith('workspace:') || key.startsWith('overflow:') || key === 'empty') return false
  // Skip workspace headers or group toggles
  if (el.hasAttribute('data-sidebar-workspace-header')) return false
  if (typeof el.querySelector === 'function' && el.querySelector('[data-sidebar-workspace-header]')) return false
  return true
}

export function createConvReorderController(store, opts = {}) {
  const win = opts.window || (typeof window !== 'undefined' ? window : null)
  const doc = opts.document || win?.document || (typeof document !== 'undefined' ? document : null)
  if (!doc || !doc.body) {
    return { applyNow() {}, dispose() {} }
  }

  const nowFn = typeof opts.now === 'function' ? opts.now : () => Date.now()
  const storage = opts.storage || (() => { try { return win?.localStorage || null } catch { return null } })()

  let disposed = false
  let enabled = false
  let busy = false
  let state = { v: 1, groups: {} }
  let drag = null
  let ghostEl = null
  let lineEl = null
  let liveEl = null
  let dropRow = null
  let scRaf = 0
  let scEl = null
  let scSpd = 0
  let mvRaf = 0
  let pendingMove = null
  let apRaf = 0
  let rootCheckRaf = 0
  let suppressClickUntil = 0
  let mutObs = null
  let rootObs = null
  let observedList = null
  const managedFlows = new Set()

  const caf = (id) => {
    if (id && win && typeof win.cancelAnimationFrame === 'function') {
      try { win.cancelAnimationFrame(id) } catch { /* ignore */ }
    }
    return 0
  }

  const rAF = (fn) => (win && typeof win.requestAnimationFrame === 'function' ? win.requestAnimationFrame(fn) : (fn(), 0))

  const readStorage = () => {
    const empty = { v: 1, groups: {} }
    try {
      const raw = storage?.getItem?.(CONV_REORDER_STORAGE_KEY)
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : null
      if (!parsed || !parsed.groups || typeof parsed.groups !== 'object') return empty
      const gs = {}
      const tn = nowFn()
      for (const [k, entry] of Object.entries(parsed.groups)) {
        if (!k || !Array.isArray(entry?.ids)) continue
        const ids = []
        const seen = {}
        const u = Number(entry.updatedAt) || tn
        for (let i = 0; i < entry.ids.length; i += 1) {
          const id = String(entry.ids[i] || '').trim()
          if (!id || seen[id]) continue
          const ts = Number(entry.seen?.[id]) || u
          if (tn - ts > CR_STALE_TTL_MS) continue
          ids.push(id)
          seen[id] = ts
          if (ids.length >= CR_MAX_IDS_PER_GROUP) break
        }
        if (ids.length > 1) gs[k] = { ids, seen, updatedAt: u }
      }
      return crCapState({ v: 1, groups: gs }, nowFn)
    } catch {
      return empty
    }
  }

  const saveStorage = () => {
    state = crCapState(state, nowFn)
    try {
      storage?.setItem?.(CONV_REORDER_STORAGE_KEY, JSON.stringify(state))
    } catch { /* ignore */ }
  }

  const announce = (msg) => {
    if (disposed || !doc.body || !msg) return
    if (!liveEl || !liveEl.isConnected) {
      liveEl = doc.createElement('div')
      liveEl.className = 'op-conv-sr-live'
      liveEl.setAttribute('role', 'status')
      liveEl.setAttribute('aria-live', 'polite')
      doc.body.appendChild(liveEl)
    }
    liveEl.textContent = String(msg)
  }

  const collectGroups = () => {
    const listArea = doc.querySelector(CR_SB_SEL)
    if (!listArea) return []
    const rows = Array.from(listArea.querySelectorAll(CR_ROW_SEL)).filter(crIsConversationRow)
    const byParent = new Map()
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i]
      const parent = row.parentElement
      if (!parent) continue
      const cid = String(row.getAttribute(CR_ROW_ATTR) || '').trim()
      if (!cid) continue
      let entry = byParent.get(parent)
      if (!entry) {
        const prevSib = parent.previousElementSibling
        const hdrText = String(prevSib?.textContent || parent.getAttribute('data-workspace-id') || parent.getAttribute('aria-label') || '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 64)
        const gk = `ws:${hdrText || byParent.size}`
        const children = Array.from(parent.children || [])
        const childIdx = new Map()
        for (let ci = 0; ci < children.length; ci += 1) childIdx.set(children[ci], ci)
        entry = { gk, ce: parent, items: [], seenIds: new Set(), childIdx }
        byParent.set(parent, entry)
      }
      if (!entry.seenIds.has(cid)) {
        entry.seenIds.add(cid)
        const ni = entry.childIdx.has(row) ? entry.childIdx.get(row) : entry.items.length
        entry.items.push({ el: row, cid, ni, title: crRowTitle(row) })
      }
    }
    const groups = []
    for (const entry of byParent.values()) {
      entry.items.sort((a, b) => a.ni - b.ni)
      groups.push({ gk: entry.gk, ce: entry.ce, items: entry.items })
    }
    return groups
  }

  const applyGroup = (g) => {
    const saved = state.groups[g.gk]
    const tn = nowFn()
    let dirty = false
    if (Array.isArray(saved?.ids)) {
      const liveSet = new Set(g.items.map((x) => x.cid))
      for (const id of liveSet) {
        if (saved.seen && saved.seen[id] !== undefined) saved.seen[id] = tn
      }
      const nextIds = saved.ids.filter((id) => {
        if (liveSet.has(id)) return true
        const age = tn - (Number(saved.seen?.[id]) || Number(saved.updatedAt) || tn)
        if (age <= CR_STALE_TTL_MS) return true
        dirty = true
        return false
      })
      if (dirty) {
        if (nextIds.length < 2) delete state.groups[g.gk]
        else saved.ids = nextIds
      }
    }
    const ordered = crComputeOrderedList(g.items, state.groups[g.gk]?.ids || null)
    const changed = ordered.some((it, i) => it.cid !== g.items[i].cid)
    const parent = g.ce
    const kids = Array.from(parent.children || [])

    if (changed) {
      parent.setAttribute(CR_FC_ATTR, '1')
      managedFlows.add(parent)
      const groupSet = new Set(g.items.map((x) => x.el))
      for (let i = 0; i < kids.length; i += 1) {
        const k = kids[i]
        if (!groupSet.has(k) && k && k.style) {
          if (k.style.order !== String(i)) k.style.order = String(i)
          k.setAttribute(CR_OM_ATTR, '1')
        }
      }
      for (let i = 0; i < ordered.length; i += 1) {
        const it = ordered[i]
        const o = String(g.items[i].ni)
        if (it.el.style && it.el.style.order !== o) it.el.style.order = o
        it.el.setAttribute(CR_REO_ATTR, '1')
      }
    } else if (parent.getAttribute(CR_FC_ATTR) === '1') {
      for (let i = 0; i < g.items.length; i += 1) {
        if (g.items[i].el.style) g.items[i].el.style.order = ''
        g.items[i].el.removeAttribute(CR_REO_ATTR)
      }
      if (!kids.some((c) => c.getAttribute?.(CR_REO_ATTR) === '1')) {
        for (let i = 0; i < kids.length; i += 1) {
          if (kids[i].getAttribute?.(CR_OM_ATTR) === '1') {
            if (kids[i].style) kids[i].style.order = ''
            kids[i].removeAttribute(CR_OM_ATTR)
          }
        }
        parent.removeAttribute(CR_FC_ATTR)
        managedFlows.delete(parent)
      }
    }
    if (dirty) saveStorage()
    return ordered
  }

  const bindObserver = () => {
    const listArea = doc.querySelector(CR_SB_SEL)
    if (!listArea) {
      if (mutObs) {
        try { mutObs.disconnect() } catch { /* ignore */ }
        mutObs = null
        observedList = null
      }
      return
    }
    if (observedList === listArea && mutObs) return
    if (mutObs) {
      try { mutObs.disconnect() } catch { /* ignore */ }
    }
    observedList = listArea
    const MO = win?.MutationObserver || (typeof MutationObserver === 'function' ? MutationObserver : null)
    if (typeof MO !== 'function') return
    mutObs = new MO(() => {
      if (!disposed && !busy && enabled) scheduleApply()
    })
    try { mutObs.observe(listArea, { childList: true, subtree: true }) } catch { /* ignore */ }
  }

  const bindRootObserver = () => {
    if (disposed || !enabled || rootObs) return
    const MO = win?.MutationObserver || (typeof MutationObserver === 'function' ? MutationObserver : null)
    if (typeof MO !== 'function') return
    const target = (typeof doc.getElementById === 'function' && doc.getElementById('root')) || doc.body
    if (!target) return
    rootObs = new MO(() => {
      if (disposed || busy || !enabled || rootCheckRaf) return
      if (observedList && observedList.isConnected) return
      rootCheckRaf = rAF(() => {
        rootCheckRaf = 0
        if (disposed || busy || !enabled) return
        const area = doc.querySelector(CR_SB_SEL)
        if (area !== observedList) {
          if (area) applyAll()
          else bindObserver()
        }
      })
    })
    try { rootObs.observe(target, { childList: true, subtree: true }) } catch { rootObs = null }
  }

  const applyAll = () => {
    if (disposed || !enabled) return []
    busy = true
    try {
      for (const p of managedFlows) {
        if (!p.isConnected) managedFlows.delete(p)
      }
      const groups = collectGroups()
      for (let i = 0; i < groups.length; i += 1) applyGroup(groups[i])
      bindObserver()
      return groups
    } finally {
      busy = false
    }
  }

  const scheduleApply = () => {
    if (!disposed && enabled && !busy && !apRaf) {
      apRaf = rAF(() => {
        apRaf = 0
        if (!disposed && enabled) applyAll()
      })
    }
  }

  const commitReorder = (gk, srcId, dstId, before) => {
    if (!gk || !srcId || !dstId || srcId === dstId) return false
    const g = collectGroups().find((x) => x.gk === gk)
    if (!g || g.items.length < 2) return false
    const prev = state.groups[gk]
    const cur = crComputeOrderedList(g.items, prev?.ids || null).map((x) => x.cid)
    const fi = cur.indexOf(srcId)
    const ti0 = cur.indexOf(dstId)
    if (fi < 0 || ti0 < 0 || fi === ti0) return false
    cur.splice(fi, 1)
    const dstPos = cur.indexOf(dstId)
    cur.splice(before ? dstPos : dstPos + 1, 0, srcId)
    const tn = nowFn()
    const seen = {}
    for (let i = 0; i < cur.length; i += 1) seen[cur[i]] = tn
    state.groups[gk] = { ids: cur.slice(0, CR_MAX_IDS_PER_GROUP), seen, updatedAt: tn }
    saveStorage()
    applyAll()
    return true
  }

  const stopScroll = () => {
    scSpd = 0
    scEl = null
    scRaf = caf(scRaf)
  }

  const stepScroll = () => {
    scRaf = 0
    if (disposed || !drag?.active || !scEl || !scSpd) return
    const prevTop = Number(scEl.scrollTop) || 0
    scEl.scrollTop = prevTop + scSpd
    if ((Number(scEl.scrollTop) || 0) !== prevTop) {
      drag.cache = makeDragCache(drag.gk)
    }
    scRaf = rAF(stepScroll)
  }

  const edgeScroll = (cy) => {
    const c = drag?.cache
    const r = c?.lr
    if (!c?.list || !r?.height) { stopScroll(); return }
    const speed = cy >= r.top && cy < r.top + CR_EDGE_PX
      ? -Math.max(3, Math.round(((r.top + CR_EDGE_PX - cy) / CR_EDGE_PX) * 10))
      : (cy <= r.bottom && cy > r.bottom - CR_EDGE_PX
        ? Math.max(3, Math.round(((cy - (r.bottom - CR_EDGE_PX)) / CR_EDGE_PX) * 10))
        : 0)
    if (!speed) { stopScroll(); return }
    scEl = c.list
    scSpd = speed
    if (!scRaf) scRaf = rAF(stepScroll)
  }

  const clearDropRow = () => {
    if (dropRow) {
      dropRow.removeAttribute(CR_DB_ATTR)
      dropRow.removeAttribute(CR_DA_ATTR)
      dropRow = null
    }
  }

  const setDropRow = (el, before) => {
    if (dropRow && dropRow !== el) clearDropRow()
    dropRow = el || null
    if (dropRow) {
      dropRow.removeAttribute(before ? CR_DA_ATTR : CR_DB_ATTR)
      dropRow.setAttribute(before ? CR_DB_ATTR : CR_DA_ATTR, '1')
    }
  }

  const clearVisuals = () => {
    mvRaf = caf(mvRaf)
    pendingMove = null
    stopScroll()
    clearDropRow()
    if (lineEl && lineEl.parentNode) lineEl.parentNode.removeChild(lineEl)
    lineEl = null
    if (ghostEl && ghostEl.parentNode) ghostEl.parentNode.removeChild(ghostEl)
    ghostEl = null
    if (drag?.src) drag.src.removeAttribute(CR_DRG_ATTR)
  }

  let dragListenersBound = false
  const bindDragListeners = () => {
    if (dragListenersBound || !win?.addEventListener) return
    dragListenersBound = true
    win.addEventListener('pointermove', onPointerMove, false)
    win.addEventListener('pointerup', onPointerUp, false)
    win.addEventListener('pointercancel', cancelDrag, false)
    win.addEventListener('blur', cancelDrag, false)
  }
  const unbindDragListeners = () => {
    if (!dragListenersBound || !win?.removeEventListener) return
    dragListenersBound = false
    win.removeEventListener('pointermove', onPointerMove, false)
    win.removeEventListener('pointerup', onPointerUp, false)
    win.removeEventListener('pointercancel', cancelDrag, false)
    win.removeEventListener('blur', cancelDrag, false)
  }

  const cancelDrag = () => {
    unbindDragListeners()
    clearVisuals()
    drag = null
  }

  const makeDragCache = (gk) => {
    const list = doc.querySelector(CR_SB_SEL)
    const g = collectGroups().find((x) => x.gk === gk)
    const rows = []
    if (g) {
      for (let i = 0; i < g.items.length; i += 1) {
        const it = g.items[i]
        if (it.cid === drag?.cid) continue
        const r = typeof it.el.getBoundingClientRect === 'function' ? it.el.getBoundingClientRect() : null
        if (r && r.height > 0) {
          rows.push({ it, r: { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height } })
        }
      }
    }
    return { list, lr: list && typeof list.getBoundingClientRect === 'function' ? list.getBoundingClientRect() : null, rows }
  }

  const hitRow = (cy) => {
    const rows = drag?.cache?.rows
    if (!rows || !rows.length) return null
    let best = null
    let bestDist = 1e9
    for (let i = 0; i < rows.length; i += 1) {
      const r = rows[i].r
      const d = cy >= r.top && cy <= r.bottom ? 0 : Math.min(Math.abs(cy - r.top), Math.abs(cy - r.bottom))
      if (d <= 28 && d < bestDist) {
        bestDist = d
        best = { it: rows[i].it, before: cy < r.top + r.height / 2, r }
      }
    }
    return best
  }

  const flushMove = () => {
    mvRaf = 0
    const m = pendingMove
    pendingMove = null
    if (disposed || !drag?.active || !m) return
    if (!drag.cache) drag.cache = makeDragCache(drag.gk)
    if (!ghostEl && doc.body) {
      drag.src.setAttribute(CR_DRG_ATTR, '1')
      ghostEl = doc.createElement('div')
      ghostEl.className = 'op-conv-drag-ghost'
      ghostEl.textContent = drag.title
      doc.body.appendChild(ghostEl)
    }
    if (ghostEl) {
      ghostEl.style.transform = `translate3d(${Math.round(m.cx + 12)}px, ${Math.round(m.cy)}px, 0) translateY(-50%)`
    }
    edgeScroll(m.cy)
    const hit = hitRow(m.cy)
    drag.drop = hit
    if (!hit) {
      clearDropRow()
      if (lineEl) lineEl.style.opacity = '0'
    } else {
      setDropRow(hit.it.el, hit.before)
      if (!lineEl && doc.body) {
        lineEl = doc.createElement('div')
        lineEl.className = 'op-conv-drop-line'
        doc.body.appendChild(lineEl)
      }
      if (lineEl) {
        lineEl.style.width = `${Math.max(48, Math.round(hit.r.width - 12))}px`
        lineEl.style.transform = `translate3d(${Math.round(hit.r.left + 6)}px, ${Math.round(hit.before ? hit.r.top : hit.r.bottom)}px, 0)`
        lineEl.style.opacity = '1'
      }
    }
  }

  const onPointerDown = (ev) => {
    if (disposed || !enabled || !ev || (ev.button !== undefined && ev.button !== 0)) return
    const t = ev.target
    if (!t || typeof t.closest !== 'function') return
    if (!t.closest(CR_SB_SEL)) return
    if (crIsEditable(t)) return
    const row = t.closest(CR_ROW_SEL)
    if (!row || !crIsConversationRow(row)) return
    const sub = t.closest(CR_SUB_SEL)
    if (sub && sub !== row && row.contains(sub)) return
    const cid = String(row.getAttribute(CR_ROW_ATTR) || '').trim()
    if (!cid) return
    const groups = collectGroups()
    for (let i = 0; i < groups.length; i += 1) {
      const g = groups[i]
      const hit = g.items.find((x) => x.cid === cid)
      if (hit && g.items.length > 1) {
        drag = {
          cid,
          src: hit.el,
          gk: g.gk,
          title: hit.title,
          sx: Number(ev.clientX) || 0,
          sy: Number(ev.clientY) || 0,
          active: false,
          drop: null,
          cache: null,
        }
        bindDragListeners()
        return
      }
    }
  }

  const onPointerMove = (ev) => {
    if (disposed || !drag || !ev) return
    const cx = Number(ev.clientX) || 0
    const cy = Number(ev.clientY) || 0
    if (!drag.active) {
      if (Math.hypot(cx - drag.sx, cy - drag.sy) <= CR_DRAG_PX) return
      drag.active = true
    }
    if (typeof ev.preventDefault === 'function') ev.preventDefault()
    pendingMove = { cx, cy }
    if (!mvRaf) mvRaf = rAF(flushMove)
  }

  const onPointerUp = (ev) => {
    if (!drag) return
    if (drag.active && Number.isFinite(ev?.clientX) && Number.isFinite(ev?.clientY)) {
      mvRaf = caf(mvRaf)
      pendingMove = { cx: ev.clientX, cy: ev.clientY }
      flushMove()
    }
    const d = drag
    const dp = d.drop
    unbindDragListeners()
    clearVisuals()
    drag = null
    if (!d.active) return
    suppressClickUntil = nowFn() + CR_CLICK_MS
    if (dp?.it) commitReorder(d.gk, d.cid, dp.it.cid, dp.before)
  }

  const onClickCapture = (ev) => {
    if (!suppressClickUntil) return
    if (nowFn() > suppressClickUntil) { suppressClickUntil = 0; return }
    if (!ev?.target?.closest?.(CR_SB_SEL)) return
    suppressClickUntil = 0
    ev.preventDefault?.()
    ev.stopPropagation?.()
  }

  const onKeyDown = (ev) => {
    if (disposed || !enabled || !ev) return
    if (ev.key === 'Escape' && drag) {
      ev.preventDefault?.()
      cancelDrag()
      return
    }
    if (!ev.altKey || !ev.shiftKey || ev.ctrlKey || ev.metaKey) return
    if (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown') return
    const focusNode = ev.target || doc.activeElement
    if (!focusNode || crIsEditable(focusNode) || typeof focusNode.closest !== 'function') return
    const row = focusNode.closest(CR_ROW_SEL)
    if (!row || !row.closest(CR_SB_SEL)) return
    const cid = String(row.getAttribute(CR_ROW_ATTR) || '').trim()
    const g = cid ? collectGroups().find((x) => x.items.some((y) => y.cid === cid)) : null
    if (!g || g.items.length < 2) return
    const ordered = crComputeOrderedList(g.items, state.groups[g.gk]?.ids || null)
    const idx = ordered.findIndex((x) => x.cid === cid)
    const delta = ev.key === 'ArrowUp' ? -1 : 1
    const nextIdx = idx + delta
    if (idx < 0 || nextIdx < 0 || nextIdx >= ordered.length) return
    ev.preventDefault?.()
    ev.stopPropagation?.()
    if (commitReorder(g.gk, cid, ordered[nextIdx].cid, delta < 0)) {
      announce(`${ordered[idx].title} ${nextIdx + 1}/${ordered.length}`)
    }
  }

  const restoreAll = () => {
    busy = true
    try {
      for (const p of managedFlows) {
        p.removeAttribute(CR_FC_ATTR)
        const kids = Array.from(p.children || [])
        for (let i = 0; i < kids.length; i += 1) {
          const c = kids[i]
          if (c.getAttribute?.(CR_REO_ATTR) === '1' || c.getAttribute?.(CR_OM_ATTR) === '1') {
            if (c.style) c.style.order = ''
            c.removeAttribute(CR_REO_ATTR)
            c.removeAttribute(CR_OM_ATTR)
          }
        }
      }
      managedFlows.clear()
    } finally {
      busy = false
    }
  }

  const activate = () => {
    if (disposed || enabled) return
    enabled = true
    state = readStorage()
    doc.addEventListener('pointerdown', onPointerDown, false)
    win?.addEventListener?.('click', onClickCapture, true)
    doc.addEventListener('keydown', onKeyDown, true)
    bindRootObserver()
    applyAll()
  }

  const deactivate = () => {
    if (!enabled) return
    enabled = false
    cancelDrag()
    apRaf = caf(apRaf)
    rootCheckRaf = caf(rootCheckRaf)
    if (rootObs) {
      try { rootObs.disconnect() } catch { /* ignore */ }
      rootObs = null
    }
    if (mutObs) {
      try { mutObs.disconnect() } catch { /* ignore */ }
      mutObs = null
      observedList = null
    }
    doc.removeEventListener('pointerdown', onPointerDown, false)
    win?.removeEventListener?.('click', onClickCapture, true)
    doc.removeEventListener('keydown', onKeyDown, true)
    restoreAll()
    if (liveEl && liveEl.parentNode) liveEl.parentNode.removeChild(liveEl)
    liveEl = null
  }

  const syncWithConfig = (cfg) => {
    if (disposed) return
    const want = Boolean(cfg && cfg.enabled && cfg.convReorder !== false)
    if (want) {
      if (!enabled) activate()
      else applyAll()
    } else {
      deactivate()
    }
  }

  const unsub = store.subscribe((next) => syncWithConfig(next))
  syncWithConfig(store.get())

  return {
    applyNow: applyAll,
    reorderById: commitReorder,
    getOrder: (gk) => (state.groups[gk] ? state.groups[gk].ids.slice() : []),
    isEnabled: () => enabled,
    dispose() {
      if (disposed) return
      disposed = true
      try { unsub?.() } catch { /* ignore */ }
      deactivate()
    },
  }
}
