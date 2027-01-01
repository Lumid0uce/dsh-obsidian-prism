/**
 * Antigravity In-Chat Collapsible Task Checklist (`todo-inline.js`).
 *
 * Bridges DSH 0.4.0's live `todos` projection via a lightweight headless React component
 * in `conversation.input.dock` (returning `null`), with a fallback DOM reader for
 * `section[data-testid="todo-panel"] li[data-status]`.
 *
 * Policy A expand / collapse semantics:
 *   - Auto-expands whenever any item is `in_progress` (unless the user manually collapsed
 *     the checklist during this running phase).
 *   - Auto-collapses smoothly into the compact `[ ✓ N/N 步 ]` progress pill once all items
 *     reach `completed` (unless the user manually expanded it after completion).
 *   - Clicking the pill anytime toggles expansion with `aria-expanded` and remembers the
 *     user's manual intent for the current phase (`running` vs `done` vs `pending`).
 *   - Preserves per-turn completed snapshots across multiple turns within the same session
 *     (bounded LRU, cleared on session switch or dispose).
 *
 * Hard invariants:
 *   - Zero raw HTML string injection (pure createElement / createElementNS / textContent)
 *   - Zero React DOM node moves/reparenting of DSH-owned nodes
 *   - Every top-level binding prefixed with `TI_` / `ti*` (single factory-scope bundle safe)
 *   - 100% lossless teardown on disable, mode switch to `native`, or `dispose()`.
 */
import { createTranslator } from '../../shared/i18n.js'
import { prismOwnsNode, prismSessionId } from './reading-nav.js'

const TI_SVG_NS = 'http://www.w3.org/2000/svg'
const TI_OWNED_ATTR = 'data-op-ti-owned'
const TI_PART_ATTR = 'data-op-ti-part'
const TI_TURN_ATTR = 'data-op-ti-turn'
const TI_STATE_ATTR = 'data-op-ti-state'
const TI_OPEN_ATTR = 'data-op-ti-open'
const TI_HEADER_ROW_ATTR = 'data-op-ti-header-row'
const TI_INLINE_BTN_ATTR = 'data-op-ti-inline-btn'
const TI_SLOT_NAME = 'conversation.input.dock'
const TI_SLOT_ID = 'obsidian-prism-todo-bridge'
const TI_PENDING_TURN_KEY = '__ti_pending__'
const TI_MAX_TURNS_PER_SESSION = 24
const TI_MAX_PROJECTION_CACHE = 12
const TI_SCAN_DEBOUNCE_MS = 80
const TI_VALID_STATUSES = Object.freeze({
  in_progress: 'in_progress',
  completed: 'completed',
  pending: 'pending',
})

function tiNormalizeStatus(raw) {
  const s = String(raw || '').trim().toLowerCase()
  if (s === 'in_progress' || s === 'in-progress' || s === 'running' || s === 'active' || s === 'ongoing') {
    return TI_VALID_STATUSES.in_progress
  }
  if (s === 'completed' || s === 'done' || s === 'finished') {
    return TI_VALID_STATUSES.completed
  }
  return TI_VALID_STATUSES.pending
}

export function tiNormalizeTodoItems(raw) {
  if (!Array.isArray(raw)) return []
  const out = []
  for (let i = 0; i < raw.length; i += 1) {
    const item = raw[i]
    if (!item || typeof item !== 'object') continue
    const content = String(item.content ?? item.title ?? item.text ?? item.label ?? '').trim()
    if (!content) continue
    out.push({
      content,
      status: tiNormalizeStatus(item.status),
    })
  }
  return out
}

export function tiSerializeTodos(raw) {
  const list = tiNormalizeTodoItems(raw)
  if (!list.length) return ''
  let out = ''
  for (let i = 0; i < list.length; i += 1) {
    if (i > 0) out += '\x1e'
    out += list[i].status + '\x1f' + list[i].content
  }
  return out
}

export function tiComputeTodoStats(items) {
  const list = Array.isArray(items) ? items : []
  const total = list.length
  let done = 0
  let inProgress = 0
  let pending = 0
  for (let i = 0; i < total; i += 1) {
    const st = list[i]?.status
    if (st === 'completed') done += 1
    else if (st === 'in_progress') inProgress += 1
    else pending += 1
  }
  const phase = inProgress > 0
    ? 'running'
    : (total > 0 && done === total ? 'done' : 'pending')
  return { total, done, inProgress, pending, phase }
}

/**
 * Pure Policy A expansion resolver:
 *   - `running` (any `in_progress`): auto-expand unless manually toggled during `running`
 *   - `done` (all `completed`): auto-collapse unless manually toggled during `done`
 *   - `pending`: preserve prior expansion state if any, otherwise start collapsed
 */
export function tiResolveTodoExpansion(prevEntry, nextItems) {
  const items = tiNormalizeTodoItems(nextItems)
  const stats = tiComputeTodoStats(items)
  const prevPhase = prevEntry?.phase || null
  const phaseChanged = Boolean(prevPhase && prevPhase !== stats.phase)

  let manualOverridePhase = prevEntry?.manualOverridePhase || null
  let manualExpanded = typeof prevEntry?.manualExpanded === 'boolean' ? prevEntry.manualExpanded : null

  if (phaseChanged && manualOverridePhase !== stats.phase) {
    manualOverridePhase = null
    manualExpanded = null
  }

  let expanded
  if (manualOverridePhase === stats.phase && typeof manualExpanded === 'boolean') {
    expanded = manualExpanded
  } else if (stats.phase === 'running') {
    expanded = true
  } else if (stats.phase === 'done') {
    expanded = false
  } else if (prevEntry && typeof prevEntry.expanded === 'boolean') {
    expanded = prevEntry.expanded
  } else {
    expanded = false
  }

  return {
    items,
    stats,
    phase: stats.phase,
    expanded,
    manualOverridePhase,
    manualExpanded,
  }
}

/**
 * Fallback DOM reader for hosts or JSDOM tests without React projection slots.
 */
export function tiReadTodosFromDom(root) {
  if (!root || typeof root.querySelectorAll !== 'function') return []
  const panels = root.querySelectorAll('section[data-testid="todo-panel"]')
  if (!panels || !panels.length) return []
  const out = []
  for (let p = 0; p < panels.length; p += 1) {
    const panel = panels[p]
    const lis = panel?.querySelectorAll?.('li[data-status]') || []
    if (!lis.length) continue
    for (let i = 0; i < lis.length; i += 1) {
      const li = lis[i]
      const contentEl = li.querySelector?.('[class*="_content"]') || null
      const content = String(contentEl ? contentEl.textContent : li.textContent || '').trim()
      if (!content) continue
      out.push({
        content,
        status: tiNormalizeStatus(li.getAttribute?.('data-status')),
      })
    }
    if (out.length > 0) break
  }
  return out
}

function tiSvgEl(doc, tag, attrs) {
  const el = doc.createElementNS(TI_SVG_NS, tag)
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v))
  }
  return el
}

function tiBuildStatusSvg(doc, status, size = 14) {
  if (!doc || typeof doc.createElementNS !== 'function') return null
  const svg = tiSvgEl(doc, 'svg', {
    viewBox: '0 0 16 16',
    width: size,
    height: size,
    fill: 'none',
    'aria-hidden': 'true',
  })
  if (status === 'running' || status === 'in_progress') {
    svg.appendChild(tiSvgEl(doc, 'circle', {
      cx: '8',
      cy: '8',
      r: '6',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      opacity: '0.38',
    }))
    svg.appendChild(tiSvgEl(doc, 'circle', {
      cx: '8',
      cy: '8',
      r: '3.2',
      stroke: 'currentColor',
      'stroke-width': '1.8',
    }))
  } else if (status === 'done' || status === 'completed') {
    svg.appendChild(tiSvgEl(doc, 'circle', {
      cx: '8',
      cy: '8',
      r: '6.2',
      stroke: 'currentColor',
      'stroke-width': '1.5',
    }))
    svg.appendChild(tiSvgEl(doc, 'path', {
      d: 'M5.2 8.2L7.1 10.1L10.9 6.1',
      stroke: 'currentColor',
      'stroke-width': '1.6',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }))
  } else {
    svg.appendChild(tiSvgEl(doc, 'circle', {
      cx: '8',
      cy: '8',
      r: '5.5',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      opacity: '0.62',
    }))
    svg.appendChild(tiSvgEl(doc, 'circle', {
      cx: '8',
      cy: '8',
      r: '1.6',
      fill: 'currentColor',
      opacity: '0.52',
    }))
  }
  return svg
}

function tiIsOwnedNode(node) {
  if (!node || node.nodeType !== 1) return false
  if (node.getAttribute?.(TI_OWNED_ATTR) === '1') return true
  return Boolean(node.closest?.(`[${TI_OWNED_ATTR}="1"]`))
}

function tiIsUserFlowNode(node) {
  if (!node || node.nodeType !== 1) return false
  const kind = String(node.getAttribute?.('data-chat-flow-kind') || '').trim().toLowerCase()
  if (kind === 'input' || kind === 'user' || kind === 'steering' || kind === 'pending-input') return true
  if (node.matches?.('[data-testid="user-message"], [data-message-bubble]')) return true
  if (!node.querySelector?.('button[data-turn-process], [data-step-process], [data-variant="think"], [data-tool], [data-program-call]')
    && node.querySelector?.('[data-testid="user-message"], [data-message-bubble]')) {
    return true
  }
  return false
}

function tiIsDedicatedHeaderRow(parent, btn) {
  if (!parent || !btn) return false
  if (parent.getAttribute?.('data-chat-flow-kind') === 'turn-process') return true
  const kids = parent.children
  if (!kids || typeof kids.length !== 'number') return false
  for (let i = 0; i < kids.length; i += 1) {
    const ch = kids[i]
    if (!ch || ch === btn || tiIsOwnedNode(ch)) continue
    if (ch.getAttribute?.('role') === 'status') continue
    const cls = typeof ch.className === 'string' ? ch.className : ''
    if (/visuallyHidden|sr-only/i.test(cls)) continue
    return false
  }
  return true
}

function tiResolveActiveSessionId(ctx, doc, win) {
  try {
    const sessSvc = typeof ctx?.get === 'function' ? ctx.get('sessions') : ctx?.sessions
    const active = sessSvc?.active?.getSnapshot?.() ?? sessSvc?.currentId ?? null
    if (active !== null && active !== undefined && String(active).trim() !== '') {
      return String(active).trim()
    }
  } catch { /* optional desktop service */ }
  try {
    const navSid = prismSessionId(ctx)
    if (navSid !== null && navSid !== undefined && String(navSid).trim() !== '') {
      return String(navSid).trim()
    }
  } catch { /* ignore */ }
  try {
    const conv = doc?.querySelector?.('[data-conversation-content]:not([data-conversation-variant="embedded"])[data-conversation-session]')
    const attrSid = conv?.getAttribute?.('data-conversation-session')
    if (attrSid && String(attrSid).trim()) return String(attrSid).trim()
  } catch { /* ignore */ }
  try {
    const loc = win?.location || (typeof location !== 'undefined' ? location : null)
    const m = loc ? /\/sessions?\/([^/?#]+)/i.exec(String(loc.pathname || '') + String(loc.hash || '')) : null
    if (m) return decodeURIComponent(m[1])
  } catch { /* ignore */ }
  return '__default__'
}

function tiFindConversationRoot(doc, sid) {
  if (!doc || typeof doc.querySelectorAll !== 'function') return null
  const all = [...doc.querySelectorAll('[data-conversation-content]')]
  const isVisible = (el) => Boolean(
    el
    && el.isConnected !== false
    && !el.hidden
    && el.getAttribute?.('aria-hidden') !== 'true'
    && !el.closest?.('[hidden], [inert], [aria-hidden="true"]')
  )
  const primary = all.filter((el) => isVisible(el) && el.getAttribute?.('data-conversation-variant') !== 'embedded')
  if (sid && sid !== '__default__') {
    const exact = primary.find((el) => el.getAttribute?.('data-conversation-session') === sid)
    if (exact) return exact
    const owned = primary.find((el) => prismOwnsNode(el, sid))
    if (owned) return owned
  }
  if (primary.length > 0) return primary[0]
  if (all.length > 0) {
    const vis = all.find(isVisible)
    if (vis) return vis
  }
  return doc.body || doc.documentElement || null
}

function tiCollectConversationTurns(convRoot) {
  const order = []
  const byKey = new Map()
  let lastUserNode = null
  if (!convRoot || typeof convRoot.querySelectorAll !== 'function') {
    return { turns: order, byKey, lastUserNode }
  }

  const ensureTurn = (key) => {
    let rec = byKey.get(key)
    if (!rec) {
      rec = { turnKey: key, turnProcessBtn: null, firstAssistantNode: null }
      byKey.set(key, rec)
      order.push(rec)
    }
    return rec
  }

  const nodes = convRoot.querySelectorAll('[data-chat-turn], button[data-turn-process]')
  for (let i = 0; i < nodes.length; i += 1) {
    const el = nodes[i]
    if (!el || tiIsOwnedNode(el)) continue
    if (el.closest?.('[data-conversation-variant="embedded"]') && convRoot.getAttribute?.('data-conversation-variant') !== 'embedded') {
      continue
    }
    if (el.matches?.('button[data-turn-process]')) {
      const key = String(
        el.getAttribute?.('data-turn-process')
        || el.closest?.('[data-chat-turn]')?.getAttribute?.('data-chat-turn')
        || 'turn-0'
      ).trim() || 'turn-0'
      const rec = ensureTurn(key)
      rec.turnProcessBtn = el
      continue
    }
    const turnAttr = String(el.getAttribute?.('data-chat-turn') || '').trim()
    if (!turnAttr) continue
    if (tiIsUserFlowNode(el)) {
      lastUserNode = el
      continue
    }
    const rec = ensureTurn(turnAttr)
    if (!rec.firstAssistantNode) rec.firstAssistantNode = el
    if (!rec.turnProcessBtn) {
      const nestedBtn = el.querySelector?.('button[data-turn-process]') || null
      if (nestedBtn) rec.turnProcessBtn = nestedBtn
    }
  }

  if (!lastUserNode) {
    const userNodes = convRoot.querySelectorAll('[data-chat-flow-kind="input"], [data-chat-flow-kind="user"], [data-testid="user-message"]')
    if (userNodes && userNodes.length > 0) {
      lastUserNode = userNodes[userNodes.length - 1]
    }
  }

  return { turns: order, byKey, lastUserNode }
}

function tiCardDomId(turnKey) {
  return 'op-ti-card-' + String(turnKey || '0').replace(/[^a-zA-Z0-9_-]/g, '_')
}

function tiStatusAriaLabel(status, t) {
  if (status === 'in_progress') return t('tiStatusInProgress')
  if (status === 'completed') return t('tiStatusCompleted')
  return t('tiStatusPending')
}

function tiPlaceSiblingPair(parent, refNode, mode, pillEl, cardEl) {
  if (!parent || !refNode || !pillEl || !cardEl) return false
  try {
    if (mode === 'after') {
      if (pillEl.parentNode !== parent || pillEl.previousSibling !== refNode) {
        parent.insertBefore(pillEl, refNode.nextSibling || null)
      }
      if (cardEl.parentNode !== parent || cardEl.previousSibling !== pillEl) {
        parent.insertBefore(cardEl, pillEl.nextSibling || null)
      }
    } else {
      if (cardEl.parentNode !== parent || cardEl.nextSibling !== refNode) {
        parent.insertBefore(cardEl, refNode)
      }
      if (pillEl.parentNode !== parent || pillEl.nextSibling !== cardEl) {
        parent.insertBefore(pillEl, cardEl)
      }
    }
    return true
  } catch {
    return false
  }
}

export function createTodoInlineController(store, ctx = null, React = null, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  const win = options.window || (typeof window !== 'undefined' ? window : null)
  if (!doc || typeof doc.createElement !== 'function') {
    return {
      setTodos() {},
      scan() {},
      getDebugState: () => ({
        destroyed: false,
        active: false,
        sessionKey: null,
        turnCount: 0,
        mountedPills: 0,
        mountedCards: 0,
      }),
      dispose() {},
    }
  }

  let destroyed = false
  let observer = null
  let observing = false
  let scanTimer = null
  let bridgeRegistered = false
  let activeSessionKey = tiResolveActiveSessionId(ctx, doc, win)
  let lastLiveSig = ''
  let lastLiveTurnKey = null

  const bridgeDisposers = []
  const turnSnapshots = new Map()
  const latestProjectionBySession = new Map()
  const projectionSeenSessions = new Set()
  const stampedHeaderRows = new Set()
  const stampedInlineBtns = new Set()

  const isActive = () => {
    const cfg = store?.get?.()
    if (!cfg) return false
    return cfg.enabled !== false && (cfg.todoDisplayMode || 'antigravity') === 'antigravity'
  }

  const tr = () => createTranslator(store?.get?.().language || 'auto').t

  const clearStampedAttrs = () => {
    for (const el of stampedHeaderRows) {
      try { el.removeAttribute?.(TI_HEADER_ROW_ATTR) } catch { /* detached */ }
    }
    stampedHeaderRows.clear()
    for (const el of stampedInlineBtns) {
      try { el.removeAttribute?.(TI_INLINE_BTN_ATTR) } catch { /* detached */ }
    }
    stampedInlineBtns.clear()
  }

  const unmountEntryDom = (entry) => {
    if (!entry) return
    try {
      if (entry.pillEl?.parentNode) entry.pillEl.parentNode.removeChild(entry.pillEl)
    } catch { /* ignore */ }
    try {
      if (entry.cardEl?.parentNode) entry.cardEl.parentNode.removeChild(entry.cardEl)
    } catch { /* ignore */ }
    entry.pillEl = null
    entry.cardEl = null
    entry.renderedSig = ''
    entry.renderedLocale = ''
    entry.renderedIconState = ''
  }

  const unmountAllDom = () => {
    for (const entry of turnSnapshots.values()) {
      unmountEntryDom(entry)
    }
    clearStampedAttrs()
    try {
      const leftovers = doc.querySelectorAll?.(`[${TI_OWNED_ATTR}="1"]`) || []
      for (let i = 0; i < leftovers.length; i += 1) {
        const node = leftovers[i]
        if (node?.parentNode) node.parentNode.removeChild(node)
      }
    } catch { /* ignore */ }
  }

  const stopObserving = () => {
    if (scanTimer !== null) {
      clearTimeout(scanTimer)
      scanTimer = null
    }
    if (observer && observing) {
      try { observer.disconnect() } catch { /* ignore */ }
      observing = false
    }
  }

  const scheduleScan = () => {
    if (destroyed || !isActive() || scanTimer !== null) return
    scanTimer = setTimeout(() => {
      scanTimer = null
      if (!destroyed && isActive()) scan()
    }, TI_SCAN_DEBOUNCE_MS)
  }

  const startObserving = () => {
    if (destroyed || observing || typeof MutationObserver !== 'function') return
    const target = doc.body || doc.documentElement
    if (!target) return
    try {
      if (!observer) {
        observer = new MutationObserver((records) => {
          if (destroyed || !isActive()) return
          for (let i = 0; i < records.length; i += 1) {
            const rec = records[i]
            if (tiIsOwnedNode(rec.target)) continue
            if (rec.type === 'attributes') {
              scheduleScan()
              return
            }
            if (rec.type === 'childList') {
              const checkList = (nodes) => {
                if (!nodes) return false
                for (let j = 0; j < nodes.length; j += 1) {
                  const n = nodes[j]
                  if (!n || n.nodeType !== 1 || tiIsOwnedNode(n)) continue
                  if (
                    n.hasAttribute?.('data-chat-turn')
                    || n.hasAttribute?.('data-turn-process')
                    || n.hasAttribute?.('data-conversation-content')
                    || n.hasAttribute?.('data-conversation-session')
                    || n.getAttribute?.('data-testid') === 'todo-panel'
                    || n.hasAttribute?.('data-status')
                    || n.querySelector?.('[data-chat-turn], button[data-turn-process], section[data-testid="todo-panel"]')
                  ) return true
                }
                return false
              }
              if (checkList(rec.addedNodes) || checkList(rec.removedNodes)) {
                scheduleScan()
                return
              }
            }
          }
        })
      }
      observer.observe(target, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-conversation-session', 'data-status', 'data-turn-process'],
      })
      observing = true
    } catch {
      observer = null
      observing = false
    }
  }

  const pruneTurnSnapshots = () => {
    while (turnSnapshots.size > TI_MAX_TURNS_PER_SESSION) {
      const oldestKey = turnSnapshots.keys().next().value
      if (oldestKey === undefined) break
      const old = turnSnapshots.get(oldestKey)
      unmountEntryDom(old)
      turnSnapshots.delete(oldestKey)
    }
  }

  const resetForSessionSwitch = (nextSid) => {
    unmountAllDom()
    turnSnapshots.clear()
    lastLiveSig = ''
    lastLiveTurnKey = null
    activeSessionKey = nextSid
  }

  const buildEntryDom = (turnKey, entry) => {
    const cardId = tiCardDomId(turnKey)

    const pill = doc.createElement('button')
    pill.type = 'button'
    pill.className = 'op-ti-pill'
    pill.setAttribute(TI_OWNED_ATTR, '1')
    pill.setAttribute(TI_PART_ATTR, 'pill')
    pill.setAttribute(TI_TURN_ATTR, String(turnKey))
    pill.setAttribute('aria-controls', cardId)

    const pillIcon = doc.createElement('span')
    pillIcon.className = 'op-ti-pill-icon'
    pillIcon.setAttribute('aria-hidden', 'true')
    const pillLabel = doc.createElement('span')
    pillLabel.className = 'op-ti-pill-label'
    pill.appendChild(pillIcon)
    pill.appendChild(pillLabel)

    pill.addEventListener('click', (ev) => {
      ev.stopPropagation()
      if (destroyed) return
      const cur = turnSnapshots.get(entry.turnKey)
      if (!cur) return
      cur.expanded = !cur.expanded
      cur.manualOverridePhase = cur.phase
      cur.manualExpanded = cur.expanded
      syncEntryVisuals(cur)
    })

    const card = doc.createElement('div')
    card.id = cardId
    card.className = 'op-ti-card'
    card.setAttribute('role', 'region')
    card.setAttribute(TI_OWNED_ATTR, '1')
    card.setAttribute(TI_PART_ATTR, 'card')
    card.setAttribute(TI_TURN_ATTR, String(turnKey))

    const inner = doc.createElement('div')
    inner.className = 'op-ti-card-inner'
    const surface = doc.createElement('div')
    surface.className = 'op-ti-card-surface'
    const list = doc.createElement('ul')
    list.className = 'op-ti-list'
    surface.appendChild(list)
    inner.appendChild(surface)
    card.appendChild(inner)

    entry.pillEl = pill
    entry.cardEl = card
    entry.renderedSig = ''
    entry.renderedLocale = ''
    entry.renderedIconState = ''
  }

  const syncEntryVisuals = (entry) => {
    if (!entry || !entry.pillEl || !entry.cardEl) return
    const { t, locale } = createTranslator(store?.get?.().language || 'auto')
    const { total, done, phase } = entry.stats
    const countText = t('tiStepsCount')
      .replace('{done}', String(done))
      .replace('{total}', String(total))
    const actionLabel = entry.expanded ? t('tiCollapseChecklist') : t('tiExpandChecklist')

    entry.pillEl.setAttribute(TI_STATE_ATTR, phase)
    entry.pillEl.setAttribute(TI_TURN_ATTR, String(entry.turnKey))
    entry.pillEl.setAttribute('aria-expanded', entry.expanded ? 'true' : 'false')
    entry.pillEl.setAttribute('aria-label', `${actionLabel} (${countText})`)
    entry.pillEl.title = actionLabel

    const iconWrap = entry.pillEl.querySelector?.('.op-ti-pill-icon') || entry.pillEl.children?.[0]
    if (iconWrap && entry.renderedIconState !== phase) {
      while (iconWrap.firstChild) iconWrap.removeChild(iconWrap.firstChild)
      const svg = tiBuildStatusSvg(doc, phase, 13)
      if (svg) iconWrap.appendChild(svg)
      entry.renderedIconState = phase
    }

    const labelEl = entry.pillEl.querySelector?.('.op-ti-pill-label') || entry.pillEl.children?.[1]
    if (labelEl && labelEl.textContent !== countText) {
      labelEl.textContent = countText
    }

    entry.cardEl.id = tiCardDomId(entry.turnKey)
    entry.pillEl.setAttribute('aria-controls', entry.cardEl.id)
    entry.cardEl.setAttribute(TI_TURN_ATTR, String(entry.turnKey))
    entry.cardEl.setAttribute(TI_OPEN_ATTR, entry.expanded ? '1' : '0')
    entry.cardEl.setAttribute('aria-label', t('tiCardTitle'))

    const sig = tiSerializeTodos(entry.items)
    if (entry.renderedSig !== sig || entry.renderedLocale !== locale) {
      const listEl = entry.cardEl.querySelector?.('.op-ti-list')
      if (listEl) {
        while (listEl.firstChild) listEl.removeChild(listEl.firstChild)
        for (let i = 0; i < entry.items.length; i += 1) {
          const item = entry.items[i]
          const li = doc.createElement('li')
          li.className = 'op-ti-item'
          li.setAttribute('data-status', item.status)

          const icon = doc.createElement('span')
          icon.className = 'op-ti-item-icon'
          icon.setAttribute('role', 'img')
          icon.setAttribute('aria-label', tiStatusAriaLabel(item.status, t))
          const itemSvg = tiBuildStatusSvg(doc, item.status, 14)
          if (itemSvg) icon.appendChild(itemSvg)

          const text = doc.createElement('span')
          text.className = 'op-ti-item-text'
          text.textContent = item.content

          li.appendChild(icon)
          li.appendChild(text)
          listEl.appendChild(li)
        }
      }
      entry.renderedSig = sig
      entry.renderedLocale = locale
    }
  }

  const reconcileDom = () => {
    if (destroyed) return
    if (!isActive()) {
      unmountAllDom()
      return
    }
    const convRoot = tiFindConversationRoot(doc, activeSessionKey)
    if (!convRoot) {
      unmountAllDom()
      return
    }
    const { turns, byKey, lastUserNode } = tiCollectConversationTurns(convRoot)

    // Promote an early pending-turn snapshot once a real assistant turn mounts in DOM
    if (turnSnapshots.has(TI_PENDING_TURN_KEY) && turns.length > 0) {
      const latestTurn = turns[turns.length - 1]
      if (!turnSnapshots.has(latestTurn.turnKey)) {
        const pendingEntry = turnSnapshots.get(TI_PENDING_TURN_KEY)
        turnSnapshots.delete(TI_PENDING_TURN_KEY)
        pendingEntry.turnKey = latestTurn.turnKey
        turnSnapshots.set(latestTurn.turnKey, pendingEntry)
        if (lastLiveTurnKey === TI_PENDING_TURN_KEY) lastLiveTurnKey = latestTurn.turnKey
      }
    }

    const nextHeaderRows = new Set()
    const nextInlineBtns = new Set()
    const activeOwnedNodes = new Set()

    for (const [turnKey, entry] of turnSnapshots.entries()) {
      if (!entry.items || entry.items.length === 0) {
        unmountEntryDom(entry)
        continue
      }
      const turnInfo = byKey.get(turnKey) || null
      let anchorParent = null
      let anchorRef = null
      let placeMode = 'after'

      if (turnInfo?.turnProcessBtn && turnInfo.turnProcessBtn.parentNode) {
        const btn = turnInfo.turnProcessBtn
        anchorParent = btn.parentNode
        anchorRef = btn
        placeMode = 'after'
        if (tiIsDedicatedHeaderRow(anchorParent, btn)) {
          nextHeaderRows.add(anchorParent)
        } else {
          nextInlineBtns.add(btn)
        }
      } else if (turnInfo?.firstAssistantNode && turnInfo.firstAssistantNode.parentNode) {
        anchorParent = turnInfo.firstAssistantNode.parentNode
        anchorRef = turnInfo.firstAssistantNode
        placeMode = 'before'
      } else if (turnKey === TI_PENDING_TURN_KEY && lastUserNode && lastUserNode.parentNode) {
        anchorParent = lastUserNode.parentNode
        anchorRef = lastUserNode
        placeMode = 'after'
      }

      if (!anchorParent || !anchorRef) {
        unmountEntryDom(entry)
        continue
      }

      if (!entry.pillEl || !entry.cardEl) {
        buildEntryDom(turnKey, entry)
      }
      syncEntryVisuals(entry)
      tiPlaceSiblingPair(anchorParent, anchorRef, placeMode, entry.pillEl, entry.cardEl)
      activeOwnedNodes.add(entry.pillEl)
      activeOwnedNodes.add(entry.cardEl)
    }

    // Sync managed host header/button layout attributes
    for (const el of [...stampedHeaderRows]) {
      if (!nextHeaderRows.has(el)) {
        try { el.removeAttribute?.(TI_HEADER_ROW_ATTR) } catch { /* ignore */ }
        stampedHeaderRows.delete(el)
      }
    }
    for (const el of nextHeaderRows) {
      if (el.getAttribute?.(TI_HEADER_ROW_ATTR) !== '1') {
        try { el.setAttribute?.(TI_HEADER_ROW_ATTR, '1') } catch { /* ignore */ }
      }
      stampedHeaderRows.add(el)
    }
    for (const el of [...stampedInlineBtns]) {
      if (!nextInlineBtns.has(el)) {
        try { el.removeAttribute?.(TI_INLINE_BTN_ATTR) } catch { /* ignore */ }
        stampedInlineBtns.delete(el)
      }
    }
    for (const el of nextInlineBtns) {
      if (el.getAttribute?.(TI_INLINE_BTN_ATTR) !== '1') {
        try { el.setAttribute?.(TI_INLINE_BTN_ATTR, '1') } catch { /* ignore */ }
      }
      stampedInlineBtns.add(el)
    }

    // Sweep any orphaned owned nodes
    try {
      const owned = doc.querySelectorAll?.(`[${TI_OWNED_ATTR}="1"]`) || []
      for (let i = 0; i < owned.length; i += 1) {
        const node = owned[i]
        if (!activeOwnedNodes.has(node) && node.parentNode) {
          node.parentNode.removeChild(node)
        }
      }
    } catch { /* ignore */ }
  }

  const applyTodosToActiveSession = (rawTodos, opts = {}) => {
    const items = tiNormalizeTodoItems(rawTodos)
    const sig = tiSerializeTodos(items)
    const convRoot = tiFindConversationRoot(doc, activeSessionKey)
    const { turns, lastUserNode } = tiCollectConversationTurns(convRoot)

    if (items.length === 0) {
      if (lastLiveTurnKey && turnSnapshots.has(lastLiveTurnKey)) {
        const cur = turnSnapshots.get(lastLiveTurnKey)
        if (cur && cur.phase !== 'done') {
          unmountEntryDom(cur)
          turnSnapshots.delete(lastLiveTurnKey)
        }
      }
      lastLiveSig = ''
      return
    }

    let targetTurnKey = opts.turnKey ? String(opts.turnKey) : null
    if (!targetTurnKey) {
      if (sig === lastLiveSig && lastLiveTurnKey && turnSnapshots.has(lastLiveTurnKey)) {
        targetTurnKey = lastLiveTurnKey
      } else if (turns.length > 0) {
        targetTurnKey = turns[turns.length - 1].turnKey
      } else if (lastUserNode) {
        targetTurnKey = TI_PENDING_TURN_KEY
      } else {
        return
      }
    }

    const prevEntry = turnSnapshots.get(targetTurnKey) || null
    const resolved = tiResolveTodoExpansion(prevEntry, items)
    if (prevEntry) {
      prevEntry.items = resolved.items
      prevEntry.stats = resolved.stats
      prevEntry.phase = resolved.phase
      prevEntry.expanded = resolved.expanded
      prevEntry.manualOverridePhase = resolved.manualOverridePhase
      prevEntry.manualExpanded = resolved.manualExpanded
      prevEntry.updatedAt = Date.now()
      // Refresh LRU order
      turnSnapshots.delete(targetTurnKey)
      turnSnapshots.set(targetTurnKey, prevEntry)
    } else {
      turnSnapshots.set(targetTurnKey, {
        turnKey: targetTurnKey,
        items: resolved.items,
        stats: resolved.stats,
        phase: resolved.phase,
        expanded: resolved.expanded,
        manualOverridePhase: resolved.manualOverridePhase,
        manualExpanded: resolved.manualExpanded,
        updatedAt: Date.now(),
        pillEl: null,
        cardEl: null,
        renderedSig: '',
        renderedLocale: '',
        renderedIconState: '',
      })
      pruneTurnSnapshots()
    }

    lastLiveSig = sig
    lastLiveTurnKey = targetTurnKey
  }

  const receiveTodos = (rawTodos, opts = {}) => {
    if (destroyed) return
    const items = tiNormalizeTodoItems(rawTodos)
    const liveMainSid = tiResolveActiveSessionId(ctx, doc, win)
    const incomingSid = opts.sessionId ? String(opts.sessionId).trim() : liveMainSid

    if (opts.source === 'projection') {
      projectionSeenSessions.add(incomingSid)
      latestProjectionBySession.delete(incomingSid)
      latestProjectionBySession.set(incomingSid, items)
      while (latestProjectionBySession.size > TI_MAX_PROJECTION_CACHE) {
        const oldest = latestProjectionBySession.keys().next().value
        if (oldest === undefined) break
        latestProjectionBySession.delete(oldest)
        projectionSeenSessions.delete(oldest)
      }
      // Ignore projection updates belonging to an embedded subagent session when main session differs
      if (liveMainSid && liveMainSid !== '__default__' && incomingSid !== liveMainSid) {
        return
      }
    }

    if (incomingSid !== activeSessionKey) {
      resetForSessionSwitch(incomingSid)
    }

    applyTodosToActiveSession(items, opts)
    if (isActive()) reconcileDom()
  }

  function scan() {
    if (destroyed) return
    if (!isActive()) {
      stopObserving()
      unmountAllDom()
      return
    }
    const nextSid = tiResolveActiveSessionId(ctx, doc, win)
    if (nextSid !== activeSessionKey) {
      resetForSessionSwitch(nextSid)
      if (latestProjectionBySession.has(nextSid)) {
        applyTodosToActiveSession(latestProjectionBySession.get(nextSid), {})
      }
    }

    // Fallback DOM reader when no projection bridge has delivered data for this session
    if (!projectionSeenSessions.has(activeSessionKey)) {
      const convRoot = tiFindConversationRoot(doc, activeSessionKey)
      const domTodos = tiReadTodosFromDom(convRoot || doc)
      if (domTodos.length > 0) {
        const sig = tiSerializeTodos(domTodos)
        if (sig !== lastLiveSig) {
          applyTodosToActiveSession(domTodos, {})
        }
      }
    } else if (turnSnapshots.size === 0 && latestProjectionBySession.has(activeSessionKey)) {
      const cached = latestProjectionBySession.get(activeSessionKey)
      if (cached && cached.length > 0) {
        applyTodosToActiveSession(cached, {})
      }
    }

    reconcileDom()
  }

  // Headless React slot bridge in `conversation.input.dock` reading live `useProjection('todos')`
  function TiTodoProjectionBridge(props) {
    const rawTodos = typeof props?.useProjection === 'function'
      ? (props.useProjection('todos') ?? [])
      : []
    const slotSid = String(
      props?.sessionId
      || props?.session?.id
      || props?.session?.sessionId
      || ''
    ).trim() || null
    const sig = tiSerializeTodos(rawTodos)
    React.useEffect(() => {
      if (destroyed) return
      receiveTodos(rawTodos, { sessionId: slotSid, source: 'projection' })
    }, [slotSid, sig])
    return null
  }

  const pushBridgeDisposer = (d) => {
    if (typeof d === 'function') bridgeDisposers.push(d)
    else if (d && typeof d.dispose === 'function') bridgeDisposers.push(() => d.dispose())
  }

  const registerBridgeWithScope = (scope) => {
    if (bridgeRegistered || destroyed) return true
    let slots = null
    try {
      slots = typeof scope?.get === 'function' ? scope.get('slots') : scope?.slots
    } catch {
      return false
    }
    if (!slots || typeof slots.inject !== 'function' || typeof slots.register !== 'function') return false
    bridgeRegistered = true
    try {
      const disposeSlot = slots.inject(TI_SLOT_NAME, () =>
        slots.register({ name: TI_SLOT_NAME, id: TI_SLOT_ID, order: 99 }, TiTodoProjectionBridge)
      )
      pushBridgeDisposer(disposeSlot)
      return true
    } catch {
      bridgeRegistered = false
      return false
    }
  }

  if (React && typeof React.useEffect === 'function' && ctx) {
    try {
      if (!registerBridgeWithScope(ctx) && typeof ctx.inject === 'function') {
        const disposeInject = ctx.inject(['slots'], (child) => {
          try { registerBridgeWithScope(child) } catch { /* fail-open */ }
        })
        pushBridgeDisposer(disposeInject)
      }
    } catch { /* fail-open */ }
  }

  const syncMode = () => {
    if (destroyed) return
    if (!isActive()) {
      stopObserving()
      unmountAllDom()
      return
    }
    startObserving()
    scan()
  }

  const unsubStore = store?.subscribe?.(() => syncMode())

  let unsubSessions = null
  let unsubSidebar = null
  try {
    const sessSvc = typeof ctx?.get === 'function' ? ctx.get('sessions') : ctx?.sessions
    if (typeof sessSvc?.active?.subscribe === 'function') {
      unsubSessions = sessSvc.active.subscribe(() => { if (!destroyed && isActive()) scan() })
    } else if (typeof sessSvc?.list?.subscribe === 'function') {
      unsubSessions = sessSvc.list.subscribe(() => { if (!destroyed && isActive()) scan() })
    }
  } catch { /* optional desktop service */ }
  try {
    const sidebar = typeof ctx?.get === 'function' ? ctx.get('sidebarRight') : ctx?.sidebarRight
    if (typeof sidebar?.mounted?.subscribe === 'function') {
      unsubSidebar = sidebar.mounted.subscribe(() => { if (!destroyed && isActive()) scan() })
    }
  } catch { /* optional desktop service */ }

  syncMode()

  return {
    setTodos(todos, opts = {}) {
      receiveTodos(todos, { source: 'projection', ...opts })
    },
    scan,
    getDebugState() {
      let mountedPills = 0
      let mountedCards = 0
      const turns = {}
      for (const [k, entry] of turnSnapshots.entries()) {
        if (entry.pillEl?.isConnected) mountedPills += 1
        if (entry.cardEl?.isConnected) mountedCards += 1
        turns[k] = {
          phase: entry.phase,
          expanded: entry.expanded,
          total: entry.stats.total,
          done: entry.stats.done,
          inProgress: entry.stats.inProgress,
          manualOverridePhase: entry.manualOverridePhase,
        }
      }
      return {
        destroyed,
        active: isActive(),
        observing,
        bridgeRegistered,
        sessionKey: activeSessionKey,
        turnCount: turnSnapshots.size,
        mountedPills,
        mountedCards,
        turns,
      }
    },
    dispose() {
      if (destroyed) return
      destroyed = true
      stopObserving()
      observer = null
      try { unsubStore?.() } catch { /* ignore */ }
      try { unsubSessions?.() } catch { /* ignore */ }
      try { unsubSidebar?.() } catch { /* ignore */ }
      unsubSessions = null
      unsubSidebar = null
      while (bridgeDisposers.length > 0) {
        const fn = bridgeDisposers.pop()
        try { if (typeof fn === 'function') fn() } catch { /* ignore */ }
      }
      unmountAllDom()
      turnSnapshots.clear()
      latestProjectionBySession.clear()
      projectionSeenSessions.clear()
      lastLiveSig = ''
      lastLiveTurnKey = null
    },
  }
}
