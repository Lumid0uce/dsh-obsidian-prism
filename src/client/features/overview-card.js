/**
 * Top-Right On-Demand Volumetric Overview Card (`#dsh-prism-overview-card`) for DSH.
 *
 * Inspired by Antigravity Obsidian Prism's floating Overview panel (`style.css` L308-316):
 *   - On-demand by default (`overviewCardMode: 'auto'`): hidden in plain/blank chats,
 *     automatically appears when the active session has subagents, background tasks,
 *     or plans/artifacts; configurable to `always` or `off` in Prism Studio.
 *   - Automatically yields (hides) whenever DSH's native right sidebar is expanded
 *     or on narrow viewports (< 960px).
 *   - Volumetric top canopy light + cyan-violet breathing halo when running +
 *     1.5px glowing pulse bar on active subagents/tasks + pointer-proximity edge rim.
 *   - Wired strictly to real DSH services (`sessions`, `jobs`, `sidebarRight`,
 *     `betterSidebar`, `uiWorkspace`) and live DOM cards with zero synthetic items.
 *   - Pure DOM creation (zero raw HTML injection) and lossless teardown on dispose.
 */
import { createTranslator } from '../../shared/i18n.js'
import { prismSessionId, prismOwnsNode, explicitPrismPath, createArtifactPicker } from './reading-nav.js'
import { nativeArtifactActions, nativeTabPath, nativeSessionScope } from './native-artifacts.js'

const OV_CARD_ID = 'dsh-prism-overview-card'
const OV_HEADER_SLOT_NAME = 'conversation.session.header.utilities'
const OV_HEADER_SLOT_ID = 'dsh-obsidian-prism:overview-toggle'
const OV_SVG_NS = 'http://www.w3.org/2000/svg'

function ovIsSideThread(summary) {
  if (!summary || typeof summary !== 'object') return false
  const title = String(summary.displayTitle || summary.title || '').trim()
  return title.startsWith('Side: ')
}

function ovIsRunning(value) {
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    return normalized === 'true' || normalized === '1' || normalized === 'running' || normalized === 'stopping' || normalized === 'active'
  }
  return value === true || value === 1
}

export function collectSessionSubagents(byId, activeSessionId) {
  if (!byId || typeof byId !== 'object' || !activeSessionId) {
    return { items: [], runningCount: 0, treeIds: new Set(activeSessionId ? [activeSessionId] : []) }
  }
  const activeId = String(activeSessionId)
  const treeIds = new Set([activeId])
  // Iteratively expand uninterrupted subagent lineage under activeSessionId
  let grew = true
  // `treeIds` is the termination guard: every successful pass adds at least
  // one previously unseen session, so finite DSH snapshots always converge.
  // Do not cap depth; long-running plans can legitimately nest beyond 16.
  while (grew) {
    grew = false
    for (const [rawId, row] of Object.entries(byId)) {
      const id = String(rawId)
      if (!row || treeIds.has(id)) continue
      const parentId = row.parentId === undefined || row.parentId === null
        ? ''
        : String(row.parentId)
      if (row.origin === 'subagent' && parentId && treeIds.has(parentId) && !ovIsSideThread(row)) {
        treeIds.add(id)
        grew = true
      }
    }
  }

  const items = []
  let runningCount = 0
  for (const id of treeIds) {
    if (id === activeId) continue
    const row = byId[id]
    if (!row) continue
    const running = ovIsRunning(row.running)
    if (running) runningCount += 1
    items.push({
      id,
      title: String(row.displayTitle || row.title || id).trim(),
      running,
      updatedAt: Number(row.updatedAt) || 0,
    })
  }
  items.sort((a, b) => {
    if (a.running !== b.running) return a.running ? -1 : 1
    return b.updatedAt - a.updatedAt
  })
  return { items, runningCount, treeIds }
}

export function collectSessionJobs(jobsSnapshot, treeIds, byId = {}) {
  const rowsMap = jobsSnapshot && typeof jobsSnapshot === 'object' && jobsSnapshot.rows && typeof jobsSnapshot.rows === 'object'
    ? jobsSnapshot.rows
    : null
  if (!rowsMap || !treeIds || treeIds.size === 0) {
    return { items: [], runningCount: 0 }
  }
  const seen = new Set()
  const items = []
  let runningCount = 0
  for (const [watchedId, list] of Object.entries(rowsMap)) {
    if (!Array.isArray(list)) continue
    for (const job of list) {
      if (!job || job.id === undefined || job.id === null || String(job.id).trim() === '') continue
      const jobKey = String(job.id)
      if (seen.has(jobKey)) continue
      // DSH snapshots may omit owner, use null/empty owner, or serialize IDs
      // as numbers. The row key is the authoritative owner for unowned jobs;
      // normalize all accepted identities before checking the active tree.
      const owner = (job.owner === undefined || job.owner === null || String(job.owner).trim() === '')
        ? String(watchedId)
        : String(job.owner)
      if (!treeIds.has(owner)) continue
      seen.add(jobKey)
      const status = String(job.status || 'running').trim()
      const statusKey = status.toLowerCase()
      const running = statusKey === 'running' || statusKey === 'stopping'
        || statusKey === 'active' || statusKey === 'queued' || statusKey === 'pending'
      if (running) runningCount += 1
      const label = String(job.command || job.title || job.description || job.id).trim()
      const ownerLabel = String(byId[owner]?.displayTitle || '').trim()
      items.push({
        id: job.id,
        label,
        ownerLabel,
        status,
        running,
      })
    }
  }
  items.sort((a, b) => (a.running === b.running ? 0 : a.running ? -1 : 1))
  return { items, runningCount }
}

export function shouldShowOverviewCard({
  enabled,
  mode,
  rightSidebarOpen,
  nativeSessionPanelOpen = false,
  viewportWidth,
  inConversation,
  subagentCount,
  taskCount,
  artifactCount,
}) {
  if (!enabled || mode === 'off') return false
  if (rightSidebarOpen || nativeSessionPanelOpen) return false
  if (typeof viewportWidth === 'number' && viewportWidth > 0 && viewportWidth < 960) return false
  if (!inConversation) return false
  if (mode === 'always') return true
  return (Number(subagentCount) || 0) > 0 || (Number(taskCount) || 0) > 0 || (Number(artifactCount) || 0) > 0
}

export function shouldStartOverviewCollapsed(mode) {
  return String(mode || '').toLowerCase() === 'auto'
}

function ovClamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function ovRectArea(rect) {
  const width = Math.max(0, Number(rect?.right) - Number(rect?.left))
  const height = Math.max(0, Number(rect?.bottom) - Number(rect?.top))
  return width * height
}

function ovIntersectionArea(a, b) {
  const left = Math.max(Number(a.left) || 0, Number(b.left) || 0)
  const top = Math.max(Number(a.top) || 0, Number(b.top) || 0)
  const right = Math.min(Number(a.right) || 0, Number(b.right) || 0)
  const bottom = Math.min(Number(a.bottom) || 0, Number(b.bottom) || 0)
  return Math.max(0, right - left) * Math.max(0, bottom - top)
}

/**
 * Pick a fixed-card position that does not cover a known DSH floating surface.
 * The controller supplies only visible, top-right candidates, so this remains
 * deterministic and cheap while still allowing a bottom or left-shift fallback.
 */
export function computeOverviewCardPlacement(options = {}) {
  const viewportWidth = Math.max(320, Number(options.viewportWidth) || 1280)
  const viewportHeight = Math.max(240, Number(options.viewportHeight) || 900)
  const cardWidth = ovClamp(Number(options.cardWidth) || 228, 160, viewportWidth - 24)
  const cardHeight = ovClamp(Number(options.cardHeight) || 420, 120, viewportHeight - 24)
  const safeRight = Math.max(8, Number(options.safeRight) || 14)
  const safeBottom = Math.max(8, Number(options.safeBottom) || 16)
  const headerBottom = Math.max(Number(options.safeTop) || 48, Number(options.headerBottom) || 56)
  const gap = Math.max(6, Number(options.gap) || 10)
  const maxTop = Math.max(headerBottom, viewportHeight - cardHeight - safeBottom)
  const top = Math.min(headerBottom + gap, maxTop)
  const bottom = Math.max(headerBottom, viewportHeight - cardHeight - safeBottom)
  const shiftRight = safeRight + cardWidth + gap
  const rawOccluders = Array.isArray(options.occluders) ? options.occluders : []
  const occluders = rawOccluders.filter((rect) => ovRectArea(rect) > 0)
  const candidates = [
    { placement: 'top-right', top, right: safeRight },
    { placement: 'bottom-right', top: bottom, right: safeRight },
    { placement: 'top-right-shifted', top, right: shiftRight },
  ].map((candidate, order) => ({
    ...candidate,
    order,
    right: ovClamp(candidate.right, safeRight, Math.max(safeRight, viewportWidth - cardWidth - 12)),
  }))
  const scored = candidates.map((candidate) => {
    const left = viewportWidth - candidate.right - cardWidth
    const rect = { left, top: candidate.top, right: left + cardWidth, bottom: candidate.top + cardHeight }
    const collisionArea = occluders.reduce((sum, occluder) => sum + ovIntersectionArea(rect, occluder), 0)
    return { ...candidate, left, collisionArea }
  })
  scored.sort((a, b) => a.collisionArea - b.collisionArea || a.order - b.order)
  const chosen = scored[0]
  if (!chosen || chosen.collisionArea > 0) {
    return { hidden: true, placement: 'yield', top, right: safeRight, left: viewportWidth - safeRight - cardWidth, collisionArea: chosen?.collisionArea || 0 }
  }
  const { order, ...result } = chosen
  return { hidden: false, ...result }
}

export function isEditSummaryLabel(label) {
  return /^(?:已编辑\s*\d+\s*个文件|\d+\s*个文件已修改|edited\s+\d+\s+files?|\d+\s+files?\s+changed)$/i.test(label.trim())
}

function ovCreateSvgIcon(paths, className = 'op-ov-ico', size = 14) {
  const mk = (tag) => (typeof document.createElementNS === 'function'
    ? document.createElementNS(OV_SVG_NS, tag)
    : document.createElement(tag))
  const svg = mk('svg')
  svg.setAttribute('viewBox', '0 0 16 16')
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '1.4')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('class', className)
  for (const d of paths) {
    const p = mk('path')
    p.setAttribute('d', d)
    svg.appendChild(p)
  }
  return svg
}

const OV_ICONS = Object.freeze({
  review: ['M9.5 2H4a1.2 1.2 0 0 0-1.2 1.2v9.6A1.2 1.2 0 0 0 4 14h8a1.2 1.2 0 0 0 1.2-1.2V5.7L9.5 2z', 'M9.5 2v3.7h3.7', 'M5.5 9.4l1.6 1.6 3.4-3.4'],
  files: ['M4 2.2h5.2L12.8 5.8V13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1z', 'M9.2 2.2v3.6h3.6', 'M5.5 8.5h5', 'M5.5 11h3.4'],
  terminal: ['M2.2 3.2h11.6a1 1 0 0 1 1 1v7.6a1 1 0 0 1-1 1H2.2a1 1 0 0 1-1-1V4.2a1 1 0 0 1 1-1z', 'M4.8 6.4L7 8.4l-2.2 2', 'M8.5 10.4h2.8'],
  plugins: ['M6.3 2.5a1.5 1.5 0 0 1 3 0v1.1h2.4a1 1 0 0 1 1 1v2.4h1.1a1.5 1.5 0 0 1 0 3h-1.1v2.4a1 1 0 0 1-1 1H4.3a1 1 0 0 1-1-1V4.6a1 1 0 0 1 1-1h2V2.5z'],
  artifact: ['M4 2.2h5.2L12.8 5.8V13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1z', 'M9.2 2.2v3.6h3.6', 'M5.6 9.2h4.8'],
  chevronDown: ['M4.2 6.2L8 10l3.8-3.8'],
  chevronRight: ['M6.2 4.2L10 8l-3.8 3.8'],
  panelRightClose: ['M2.2 2.8h11.6a1 1 0 0 1 1 1v8.4a1 1 0 0 1-1 1H2.2a1 1 0 0 1-1-1V3.8a1 1 0 0 1 1-1z', 'M10.2 2.8v10.4', 'M5.4 6.2L7.4 8l-2 1.8'],
  panelRightOpen: ['M2.2 2.8h11.6a1 1 0 0 1 1 1v8.4a1 1 0 0 1-1 1H2.2a1 1 0 0 1-1-1V3.8a1 1 0 0 1 1-1z', 'M10.2 2.8v10.4', 'M7.4 6.2L5.4 8l2 1.8'],
})

function ovIsElementVisible(el) {
  if (!el || !el.isConnected) return false
  try {
    const rect = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null
    if (rect && (rect.width <= 0 || rect.height <= 0)) return false
    if (typeof getComputedStyle === 'function') {
      const st = getComputedStyle(el)
      if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') return false
    }
    return true
  } catch {
    return false
  }
}

export function createOverviewCardController(store, ctx, deps = {}) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {}, refresh() {} }
  }

  let disposed = false
  let collapsed = false
  let subExpanded = false
  let taskExpanded = false
  let artExpanded = true
  let watchedSessionId = null
  let lastSessionId = null
  let lastOverviewMode = null
  let releaseJobWatch = null
  let pollTimer = null
  let revealRafId = 0
  let wantsCardVisible = false
  let hasAnimatedEntry = false
  let lastRenderSig = ''
  let shownNodes = []
  const headerListeners = new Set()
  let headerSnap = { showButton: false, open: false, running: false, totalCount: 0, label: 'Overview' }

  const publishHeaderSnap = (next) => {
    if (
      next.showButton === headerSnap.showButton
      && next.open === headerSnap.open
      && next.running === headerSnap.running
      && next.totalCount === headerSnap.totalCount
      && next.label === headerSnap.label
    ) return
    headerSnap = next
    for (const fn of headerListeners) {
      try { fn(headerSnap) } catch { /* ignore */ }
    }
  }

  const card = document.createElement('aside')
  card.id = OV_CARD_ID
  card.setAttribute('aria-label', createTranslator(store.get().language).t('ovAriaLabel'))
  card.setAttribute('data-visible', '0')
  card.setAttribute('data-collapsed', '0')
  card.setAttribute('data-running', '0')

  const rim = document.createElement('div')
  rim.className = 'op-ov-rim'
  rim.setAttribute('aria-hidden', 'true')
  card.appendChild(rim)

  const inner = document.createElement('div')
  inner.className = 'op-ov-inner'
  card.appendChild(inner)

  // Header
  const headBtn = document.createElement('button')
  headBtn.type = 'button'
  headBtn.className = 'op-ov-head'
  const titleWrap = document.createElement('span')
  titleWrap.className = 'op-ov-title-wrap'
  const liveDot = document.createElement('span')
  liveDot.className = 'op-ov-live-dot'
  const titleSpan = document.createElement('span')
  titleSpan.className = 'op-ov-title'
  titleWrap.appendChild(liveDot)
  titleWrap.appendChild(titleSpan)

  const headRight = document.createElement('span')
  headRight.className = 'op-ov-head-right'
  const pillCount = document.createElement('span')
  pillCount.className = 'op-ov-pill-count'
  const headChev = ovCreateSvgIcon(OV_ICONS.panelRightClose, 'op-ov-chevron')
  headRight.appendChild(pillCount)
  headRight.appendChild(headChev)
  headBtn.appendChild(titleWrap)
  headBtn.appendChild(headRight)
  inner.appendChild(headBtn)

  const body = document.createElement('div')
  body.className = 'op-ov-body'
  inner.appendChild(body)

  // Quick actions group
  const actionsGroup = document.createElement('div')
  actionsGroup.className = 'op-ov-group'
  body.appendChild(actionsGroup)

  const mkActionRow = (iconKey, onClick) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'op-ov-row'
    const ico = ovCreateSvgIcon(OV_ICONS[iconKey])
    const lbl = document.createElement('span')
    lbl.className = 'op-ov-row-label'
    btn.appendChild(ico)
    btn.appendChild(lbl)
    btn.addEventListener('click', (e) => {
      e.stopPropagation()
      onClick()
    })
    return { btn, lbl }
  }

  const getService = (name) => {
    try {
      if (ctx && typeof ctx.get === 'function') return ctx.get(name)
      return ctx?.[name]
    } catch {
      return undefined
    }
  }

  const openSidebarTab = (type, fallbackLabel, dshTabKinds = [type]) => {
    try {
      const bs = getService('betterSidebar')
      if (bs && typeof bs.openTab === 'function') {
        bs.openTab({ type, title: fallbackLabel })
        return true
      }
    } catch { /* ignore */ }
    try {
      const sr = getService('sidebarRight')
      if (sr && typeof sr.openTab === 'function') {
        for (const kind of dshTabKinds) {
          try {
            sr.openTab(kind)
            return true
          } catch { /* try next registered kind */ }
        }
      }
    } catch { /* ignore */ }
    try {
      const expandBtn = document.querySelector('[data-sidebar-right-expand]')
      if (expandBtn && typeof expandBtn.click === 'function') {
        expandBtn.click()
        return true
      }
    } catch { /* ignore */ }
    return false
  }

  const openPluginsView = () => {
    try {
      const navCandidates = document.querySelectorAll('nav button, nav a, aside button, aside a, [role="navigation"] button, [role="navigation"] a')
      for (const node of navCandidates) {
        if (!ovIsElementVisible(node)) continue
        const txt = String(node.textContent || '').trim()
        if (txt === '插件' || txt === 'Plugins') {
          node.click()
          return true
        }
      }
    } catch { /* ignore */ }
    try {
      if (deps.studio && typeof deps.studio.open === 'function') {
        deps.studio.open()
        return true
      }
    } catch { /* ignore */ }
    return false
  }

  const rowReview = mkActionRow('review', () => openSidebarTab('git', 'Git', ['changes-review', 'git']))
  const rowFiles = mkActionRow('files', () => openSidebarTab('editor', 'Files', ['files', 'editor']))
  const rowTerminal = mkActionRow('terminal', () => openSidebarTab('terminal', 'Terminal', ['terminal']))
  const rowPlugins = mkActionRow('plugins', openPluginsView)
  const rowOutline = mkActionRow('artifact', () => deps.turnOutline?.open())
  rowOutline.btn.className += ' op-ov-outline'
  actionsGroup.appendChild(rowOutline.btn)
  actionsGroup.appendChild(rowReview.btn)
  actionsGroup.appendChild(rowFiles.btn)
  actionsGroup.appendChild(rowTerminal.btn)
  actionsGroup.appendChild(rowPlugins.btn)

  const mkDivider = () => {
    const d = document.createElement('div')
    d.className = 'op-ov-divider'
    d.setAttribute('aria-hidden', 'true')
    return d
  }

  const mkAccordion = (initialExpanded, onToggle) => {
    const wrap = document.createElement('div')
    wrap.className = 'op-ov-group'
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'op-ov-sec-head'
    btn.setAttribute('aria-expanded', initialExpanded ? 'true' : 'false')
    const lbl = document.createElement('span')
    const count = document.createElement('span')
    count.className = 'op-ov-sec-count'
    count.textContent = '0'
    const chev = ovCreateSvgIcon(OV_ICONS.chevronRight, 'op-ov-sec-chev')
    btn.appendChild(lbl)
    btn.appendChild(count)
    btn.appendChild(chev)

    const list = document.createElement('div')
    list.className = 'op-ov-sec-list'
    if (!initialExpanded) list.hidden = true

    btn.addEventListener('click', (e) => {
      e.stopPropagation()
      onToggle()
    })
    wrap.appendChild(btn)
    wrap.appendChild(list)
    return { wrap, btn, lbl, count, list }
  }

  body.appendChild(mkDivider())
  const secSubagents = mkAccordion(subExpanded, () => {
    subExpanded = !subExpanded
    secSubagents.btn.setAttribute('aria-expanded', subExpanded ? 'true' : 'false')
    secSubagents.list.hidden = !subExpanded
  })
  body.appendChild(secSubagents.wrap)

  body.appendChild(mkDivider())
  const secTasks = mkAccordion(taskExpanded, () => {
    taskExpanded = !taskExpanded
    secTasks.btn.setAttribute('aria-expanded', taskExpanded ? 'true' : 'false')
    secTasks.list.hidden = !taskExpanded
  })
  body.appendChild(secTasks.wrap)

  body.appendChild(mkDivider())
  const secArtifacts = mkAccordion(artExpanded, () => {
    artExpanded = !artExpanded
    secArtifacts.btn.setAttribute('aria-expanded', artExpanded ? 'true' : 'false')
    secArtifacts.list.hidden = !artExpanded
  })
  body.appendChild(secArtifacts.wrap)

  const setCardVisible = (nextVisible, animateFromRight = false) => {
    wantsCardVisible = nextVisible
    if (revealRafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(revealRafId)
      revealRafId = 0
    }
    if (!nextVisible) {
      card.setAttribute('data-visible', '0')
      return
    }
    const alreadyOpen = card.getAttribute('data-visible') === '1'
    if (alreadyOpen && !animateFromRight) return
    if (typeof requestAnimationFrame === 'function' && (!hasAnimatedEntry || animateFromRight)) {
      hasAnimatedEntry = true
      card.setAttribute('data-visible', '0')
      revealRafId = requestAnimationFrame(() => {
        revealRafId = requestAnimationFrame(() => {
          revealRafId = 0
          if (!disposed && wantsCardVisible) {
            card.setAttribute('data-visible', '1')
          }
        })
      })
    } else {
      hasAnimatedEntry = true
      card.setAttribute('data-visible', '1')
    }
  }

  const toggleCollapsed = () => {
    collapsed = !collapsed
    card.setAttribute('data-collapsed', collapsed ? '1' : '0')
    headBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true')
    if (collapsed) {
      setCardVisible(false)
    } else {
      setCardVisible(true, true)
    }
    const cfg = store.get()
    const { t } = createTranslator(cfg.language)
    card.setAttribute('aria-label', t('ovAriaLabel'))
    publishHeaderSnap({
      ...headerSnap,
      open: headerSnap.showButton && !collapsed,
      label: collapsed ? t('ovToggleOpen') : t('ovToggleClose'),
    })
  }

  headBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    if (!collapsed) toggleCollapsed()
  })

  // Pointer-proximity optical rim inside card (zero animation loop)
  const onPointerMove = (e) => {
    try {
      const rect = card.getBoundingClientRect()
      card.style.setProperty('--op-ov-px', `${(e.clientX - rect.left).toFixed(1)}px`)
      card.style.setProperty('--op-ov-py', `${(e.clientY - rect.top).toFixed(1)}px`)
      card.style.setProperty('--op-ov-hover', '1')
    } catch { /* ignore */ }
  }
  const onPointerLeave = () => {
    try {
      card.style.setProperty('--op-ov-hover', '0')
    } catch { /* ignore */ }
  }
  card.addEventListener('pointermove', onPointerMove, { passive: true })
  card.addEventListener('pointerleave', onPointerLeave, { passive: true })

  document.body.appendChild(card)

  // Integrate toggle button directly into DSH's native top-right session header bar
  const React = deps.React || null
  let disposeHeaderSlot = null
  const registerHeaderSlot = (scope) => {
    if (disposeHeaderSlot || !React || !scope) return false
    const slots = typeof scope.get === 'function' ? (scope.get('slots') || scope.slots) : scope.slots
    if (!slots || typeof slots.register !== 'function' || typeof slots.inject !== 'function') return false
    const h = React.createElement
    const OverviewHeaderToggle = () => {
      const [snap, setSnap] = React.useState(() => headerSnap)
      React.useEffect(() => {
        setSnap(headerSnap)
        headerListeners.add(setSnap)
        return () => { headerListeners.delete(setSnap) }
      }, [])
      if (!snap.showButton) return null
      const iconPaths = snap.open ? OV_ICONS.panelRightClose : OV_ICONS.panelRightOpen
      return h(
        'button',
        {
          type: 'button',
          className: 'op-ov-header-toggle',
          'data-op-ov-header-toggle': '1',
          'data-active': snap.open ? '1' : '0',
          'data-running': snap.running ? '1' : '0',
          'aria-label': snap.label,
          'aria-pressed': snap.open,
          title: snap.label,
          onClick: (ev) => {
            if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation()
            toggleCollapsed()
          },
        },
        h(
          'svg',
          {
            viewBox: '0 0 16 16',
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: '1.45',
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
            'aria-hidden': 'true',
          },
          iconPaths.map((d, idx) => h('path', { key: idx, d }))
        ),
        snap.running ? h('span', { className: 'op-ov-header-dot', 'aria-hidden': 'true' }) : null
      )
    }
    try {
      disposeHeaderSlot = slots.inject(OV_HEADER_SLOT_NAME, () => slots.register({
        name: OV_HEADER_SLOT_NAME,
        id: OV_HEADER_SLOT_ID,
        order: 12,
        label: () => createTranslator(store.get().language).t('ovSlotLabel'),
        registrant: 'dsh-obsidian-prism',
      }, OverviewHeaderToggle))
      return true
    } catch {
      disposeHeaderSlot = null
      return false
    }
  }
  let disposeHeaderInject = null
  try {
    if (!registerHeaderSlot(ctx) && ctx && typeof ctx.inject === 'function') {
      disposeHeaderInject = ctx.inject(['slots'], (child) => {
        try { registerHeaderSlot(child) } catch { /* fail-open */ }
      })
    }
  } catch { /* fail-open */ }

  const readRightSidebarOpen = () => {
    try {
      // DSH 0.3.0+ DockKit SidebarPanel sets boolean `data-sidebar-right-open` (value "" or "true") when expanded
      for (const el of document.querySelectorAll('[data-sidebar-right-open]')) {
        const val = el.getAttribute ? el.getAttribute('data-sidebar-right-open') : null
        if (val !== 'false' && ovIsElementVisible(el)) return true
      }
      for (const el of document.querySelectorAll('[data-sidebar-right-expand]')) {
        if (ovIsElementVisible(el)) return false
      }
      for (const el of document.querySelectorAll('[data-sidebar-right-toggle]')) {
        if (ovIsElementVisible(el)) return true
      }
      const sr = getService('sidebarRight')
      if (typeof sr?.isExpanded === 'function') return Boolean(sr.isExpanded())
    } catch { /* ignore */ }
    return false
  }

  // DSH 0.3.0+ ships a native top-right floating/docked Session Panel (`[data-session-panel]`).
  // Auto-yield Prism's Overview card whenever the native panel is open so the two never overlap.
  const readNativeSessionPanelOpen = () => {
    try {
      for (const el of document.querySelectorAll('[data-session-panel]')) {
        if (el.getAttribute && el.getAttribute('data-session-panel-motion') === 'exit') continue
        if (ovIsElementVisible(el)) return true
      }
    } catch { /* ignore */ }
    return false
  }

  const readActiveSessionId = () => prismSessionId(ctx)

  const detectInConversation = (activeSessionId) => {
    if (activeSessionId) return true
    try {
      const composer = document.querySelector('[data-composer-card], [contenteditable="true"], textarea')
      return Boolean(composer && ovIsElementVisible(composer))
    } catch {
      return false
    }
  }

  const scanDomSubagentBadge = () => {
    try {
      const candidates = document.querySelectorAll('header button, header span, [class*="header"] button, [class*="topBar"] button')
      for (const el of candidates) {
        if (!ovIsElementVisible(el)) continue
        const txt = String(el.textContent || '').trim()
        if (!txt || txt.length > 40) continue
        const m = /(\d+)\s*(?:个子智能体|subagents?)/i.exec(txt)
        if (m) return Number(m[1]) || 0
      }
    } catch { /* ignore */ }
    return 0
  }

  const nodeIds = new WeakMap()
  let nextId = 0
  const scanArtifacts = (activeSessionId) => {
    const results = []
    const seenKeys = new Set()

    // 1. Live DSH plan / artifact / deliverable DOM cards in current conversation
    // Exclude `[data-changed-files]` edit-count summary bars (`已编辑 N 个文件`) so only
    // genuine artifact/plan/presented document cards appear in Artifacts.
    try {
      const nodes = document.querySelectorAll('[data-plan-card], [data-plan-artifacts] button, [data-presented-file], [data-testid*="artifact-card"], [class*="planCard"]')
      for (const node of nodes) {
        if (!ovIsElementVisible(node) || !prismOwnsNode(node, activeSessionId) ||
          node.closest('[hidden],[inert],[aria-hidden="true"],[role="dialog"],[data-changed-files]')) continue
        const heading = node.querySelector('h1, h2, h3, h4, strong, [class*="title"]')
        const rawLabel = String(heading?.textContent || node.getAttribute('aria-label') || node.textContent || '').trim()
        const label = rawLabel.split('\n')[0].trim()
        if (!label || isEditSummaryLabel(label)) continue
        // Titles are display text only. Never collapse unnamed nodes by text.
        const id = node.getAttribute('data-artifact-id') || node.getAttribute('data-document-id')
        if (!id && !nodeIds.has(node)) nodeIds.set(node, ++nextId)
        const key = JSON.stringify([activeSessionId, id ? 'doc' : 'node', id || nodeIds.get(node)])
        if (seenKeys.has(key)) continue
        seenKeys.add(key)
        const path = activeSessionId ? explicitPrismPath(node.getAttribute('data-file-path')) : ''
        results.push({ key, label, kind: 'dom', node, path })
      }
    } catch { /* ignore */ }

    // 2. Open right-sidebar tabs bound to the active session (files/diffs/previews)
    try {
      const sr = getService('sidebarRight')
      const openTabs = typeof sr?.openTabs?.getSnapshot === 'function' ? sr.openTabs.getSnapshot() : null
      if (Array.isArray(openTabs)) {
        const activeId = activeSessionId === undefined || activeSessionId === null ? '' : String(activeSessionId)
        const scope = nativeSessionScope(getService, activeId)
        for (const tab of openTabs) {
          if (!tab?.tabId || (tab.sessionId !== undefined && tab.sessionId !== null && String(tab.sessionId) !== activeId)) continue
          if (tab.kind === 'subagent' || tab.kind === 'terminal') continue
          const path = nativeTabPath(tab, scope)
          const label = String(tab.title || path.split(/[\\/]/).pop() || tab.contentId || tab.kind || '').trim()
          if (!label) continue
          const key = JSON.stringify([activeId, 'tab', tab.tabId, tab.contentId || ''])
          if (seenKeys.has(key)) continue
          seenKeys.add(key)
          results.push({ key, label, kind: 'tab', tabId: tab.tabId, path })
        }
      }
    } catch { /* ignore */ }

    return results
  }

  const resolveArtifact = (art, session) => {
    if (disposed || session !== readActiveSessionId()) return null
    return scanArtifacts(session).find(x => x.key === art.key && x.label === art.label && x.path === art.path)
  }
  const activateArtifact = (art, session) => {
    const current = resolveArtifact(art, session)
    if (!current) { render(); return }
    if (current.kind === 'dom') {
      deps.reading?.remember(current.node)
      current.node.scrollIntoView?.({ behavior: 'instant', block: 'center' })
    } else {
      try { getService('sidebarRight')?.focus?.(current.tabId) } catch { /* tab just closed */ }
    }
  }
  const picker = createArtifactPicker({
    read: readActiveSessionId, scan: scanArtifacts, resolve: resolveArtifact, activate: activateArtifact, store,
    nativeActions: (art, session) => nativeArtifactActions(getService, art, session),
  })
  let outlineOnly = false

  const syncJobWatcher = (activeSessionId, visible) => {
    const targetId = visible && activeSessionId ? activeSessionId : null
    if (targetId === watchedSessionId) return
    if (typeof releaseJobWatch === 'function') {
      try { releaseJobWatch() } catch { /* ignore */ }
      releaseJobWatch = null
    }
    watchedSessionId = targetId
    if (!targetId) return
    try {
      const jobsSvc = getService('jobs')
      if (jobsSvc && typeof jobsSvc.watchRows === 'function') {
        releaseJobWatch = jobsSvc.watchRows(targetId)
      }
    } catch { /* ignore */ }
  }

  let lastTopPx = -1
  let lastRightPx = -1
  let needTopSync = true

  const readHeaderBottom = () => {
    let bottom = 56
    try {
      const nodes = document.querySelectorAll(
        'header, [role="banner"], [data-topbar], [data-sidebar-right-expand], [data-op-ov-header-toggle="1"]',
      )
      for (const el of nodes) {
        if (!ovIsElementVisible(el)) continue
        const rect = el.getBoundingClientRect?.()
        if (!rect || rect.top > 180 || rect.height > 180) continue
        bottom = Math.max(bottom, Number(rect.bottom) || 0)
      }
    } catch { /* ignore */ }
    return bottom
  }

  const readTopRightOccluders = () => {
    const result = []
    try {
      const nodes = document.querySelectorAll([
        '[data-session-panel]',
        '[data-dsh-plugin-panel]',
        '[data-dsh-floating-panel]',
        '[data-dsh-modal]',
        '[data-sidebar-right-panel]',
        '[role="dialog"]',
      ].join(','))
      for (const el of nodes) {
        if (el === card || card.contains?.(el) || !ovIsElementVisible(el)) continue
        const rect = el.getBoundingClientRect?.()
        if (!rect || rect.width < 120 || rect.height < 48 || rect.top > (window.innerHeight || 900) * 0.78) continue
        if (rect.right < (window.innerWidth || 1280) * 0.52) continue
        result.push({ left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom })
      }
    } catch { /* ignore */ }
    return result
  }

  const syncTopOffset = (force = false) => {
    if (!force && !needTopSync) return
    needTopSync = false
    const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1280
    const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 900
    const cardRect = card.getBoundingClientRect?.()
    const placement = computeOverviewCardPlacement({
      viewportWidth,
      viewportHeight,
      cardWidth: cardRect?.width || 228,
      cardHeight: cardRect?.height || 420,
      headerBottom: readHeaderBottom(),
      occluders: readTopRightOccluders(),
    })
    const topPx = Math.round(placement.top)
    const rightPx = Math.round(placement.right)
    try {
      card.style.setProperty('--op-ov-top', `${topPx}px`)
      card.style.setProperty('--op-ov-right', `${rightPx}px`)
      card.setAttribute('data-collision', placement.hidden ? '1' : '0')
    } catch { /* ignore */ }
    if (topPx !== lastTopPx || rightPx !== lastRightPx) {
      lastTopPx = topPx
      lastRightPx = rightPx
      card.style.top = `${topPx}px`
      card.style.right = `${rightPx}px`
    }
    return placement
  }

  const clearChildren = (node) => {
    while (node.firstChild) node.removeChild(node.firstChild)
  }

  const render = () => {
    if (disposed) return
    deps.turnOutline?.sync()
    deps.reading?.sync()
    const cfg = store.get()
    const { t } = createTranslator(cfg.language)

    if (!cfg.enabled || cfg.overviewCardMode === 'off' || document.hidden) {
      picker.sync()
      if (pollTimer) clearInterval(pollTimer)
      pollTimer = null
      syncJobWatcher(null, false)
      setCardVisible(false)
      publishHeaderSnap({ showButton: false, open: false, running: false, totalCount: 0, label: t('ovToggleOpen') })
      return
    }
    if (!pollTimer) pollTimer = setInterval(render, 650)
    const rightOpen = readRightSidebarOpen()
    const nativePanelOpen = readNativeSessionPanelOpen()
    const activeSessionId = readActiveSessionId()
    const inConversation = detectInConversation(activeSessionId)

    const sessSvc = getService('sessions')
    const sessSnap = typeof sessSvc?.list?.getSnapshot === 'function' ? sessSvc.list.getSnapshot() : null
    const byId = sessSnap?.byId || {}
    const activeRow = activeSessionId ? byId[activeSessionId] : null

    const subData = collectSessionSubagents(byId, activeSessionId)
    const domSubCount = subData.items.length === 0 ? scanDomSubagentBadge() : 0
    const subagentCount = Math.max(subData.items.length, domSubCount)

    const jobsSvc = getService('jobs')
    const jobsSnap = typeof jobsSvc?.state?.getSnapshot === 'function' ? jobsSvc.state.getSnapshot() : null
    const jobData = collectSessionJobs(jobsSnap, subData.treeIds, byId)
    const taskCount = jobData.items.length

    const artifacts = scanArtifacts(activeSessionId)
    picker.sync(artifacts)
    const artifactCount = artifacts.length

    const sessionChanged = activeSessionId !== lastSessionId
    const modeChanged = cfg.overviewCardMode !== lastOverviewMode
    if (sessionChanged || modeChanged) {
      lastSessionId = activeSessionId
      lastOverviewMode = cfg.overviewCardMode
      collapsed = shouldStartOverviewCollapsed(cfg.overviewCardMode)
      card.setAttribute('data-collapsed', collapsed ? '1' : '0')
      headBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true')
    }

    // Keep plain chats quiet, but let the user explicitly open the overview via its native header toggle.
    const quiet = cfg.overviewCardMode === 'auto' && !!deps.turnOutline && cfg.turnOutline &&
      !artifactCount && !subagentCount && !taskCount && !!document.querySelector('[data-user-message],[data-message-bubble],[data-message-role="user"]')
    if (quiet && (!outlineOnly || sessionChanged)) {
      collapsed = true
      card.setAttribute('data-collapsed', '1')
      headBtn.setAttribute('aria-expanded', 'false')
    } else if (outlineOnly && !quiet) {
      collapsed = false
      card.setAttribute('data-collapsed', '0')
      headBtn.setAttribute('aria-expanded', 'true')
    }
    outlineOnly = quiet
    const eligible = shouldShowOverviewCard({
      enabled: cfg.enabled,
      mode: quiet ? 'always' : cfg.overviewCardMode || 'auto',
      rightSidebarOpen: rightOpen,
      nativeSessionPanelOpen: nativePanelOpen,
      viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 1280,
      inConversation,
      subagentCount,
      taskCount,
      artifactCount,
    })

    syncJobWatcher(activeSessionId, eligible)
    if (!eligible) {
      setCardVisible(false)
      publishHeaderSnap({
        showButton: false,
        open: false,
        running: false,
        totalCount: 0,
        label: t('ovToggleOpen'),
      })
      return
    }

    const placement = syncTopOffset(sessionChanged || !wantsCardVisible)
    if (placement?.hidden) {
      setCardVisible(false)
      publishHeaderSnap({
        showButton: false,
        open: false,
        running: false,
        totalCount: 0,
        label: t('ovToggleOpen'),
      })
      return
    }

    const isRunning = Boolean(activeRow?.running) || subData.runningCount > 0 || jobData.runningCount > 0
    card.setAttribute('data-running', isRunning ? '1' : '0')

    const totalCount = subagentCount + taskCount + artifactCount
    const isOpen = !collapsed

    publishHeaderSnap({
      showButton: true,
      open: isOpen,
      running: isRunning,
      totalCount,
      label: isOpen ? t('ovToggleClose') : t('ovToggleOpen'),
    })

    if (collapsed) {
      setCardVisible(false)
    } else {
      setCardVisible(true, sessionChanged)
    }
    const sig = [
      cfg.turnOutline,
      cfg.language,
      isRunning ? 1 : 0,
      subagentCount,
      subData.runningCount,
      taskCount,
      jobData.runningCount,
      artifactCount,
      activeSessionId,
      subData.items.slice(0, 8).map((x) => `${x.id}:${x.running ? 1 : 0}:${x.title}`).join('|'),
      jobData.items.slice(0, 8).map((x) => `${x.id}:${x.status}:${x.label}`).join('|'),
      JSON.stringify(artifacts.slice(0, 8).map(x => [x.key, x.label, x.path])),
    ].join('::')

    // Virtualized cards may be replaced in place without a change to their labels.
    const nodes = artifacts.slice(0, 8).map((a) => a.node)
    if (sig === lastRenderSig && nodes.every((n, i) => shownNodes[i] === n)) return
    shownNodes = nodes
    lastRenderSig = sig

    // Labels
    titleSpan.textContent = t('ovTitle')
    pillCount.textContent = String(totalCount)
    pillCount.setAttribute('data-nonzero', totalCount > 0 ? '1' : '0')
    rowReview.lbl.textContent = t('ovReview')
    rowFiles.lbl.textContent = t('ovFiles')
    rowTerminal.lbl.textContent = t('ovTerminal')
    rowPlugins.lbl.textContent = t('ovPlugins')
    rowOutline.lbl.textContent = t('turnOutline')
    rowOutline.btn.hidden = !deps.turnOutline || !cfg.turnOutline
    rowOutline.btn.title = t('outlineDesc')

    secSubagents.lbl.textContent = t('ovSubagents')
    secSubagents.count.textContent = String(subagentCount)
    secSubagents.btn.setAttribute('data-sec-running', subData.runningCount > 0 ? '1' : '0')

    secTasks.lbl.textContent = t('ovTasks')
    secTasks.count.textContent = String(taskCount)
    secTasks.btn.setAttribute('data-sec-running', jobData.runningCount > 0 ? '1' : '0')

    secArtifacts.lbl.textContent = t('ovArtifacts')
    secArtifacts.count.textContent = String(artifactCount)

    // Render subagent rows
    clearChildren(secSubagents.list)
    if (subData.items.length === 0) {
      if (domSubCount > 0) {
        const openRow = document.createElement('button')
        openRow.type = 'button'
        openRow.className = 'op-ov-item'
        const dot = document.createElement('span')
        dot.className = 'op-ov-item-dot'
        const txt = document.createElement('span')
        txt.className = 'op-ov-item-text'
        txt.textContent = t('ovOpenSubagentPanel')
        openRow.appendChild(dot)
        openRow.appendChild(txt)
        openRow.addEventListener('click', () => openSidebarTab('subagent', t('ovSubagents')))
        secSubagents.list.appendChild(openRow)
      } else {
        const empty = document.createElement('div')
        empty.className = 'op-ov-empty'
        empty.textContent = t('ovEmpty')
        secSubagents.list.appendChild(empty)
      }
    } else {
      for (const item of subData.items.slice(0, 8)) {
        const rowBtn = document.createElement('button')
        rowBtn.type = 'button'
        rowBtn.className = 'op-ov-item'
        rowBtn.setAttribute('data-row-running', item.running ? '1' : '0')
        rowBtn.title = item.title
        const dot = document.createElement('span')
        dot.className = 'op-ov-item-dot'
        const txt = document.createElement('span')
        txt.className = 'op-ov-item-text'
        txt.textContent = item.title
        rowBtn.appendChild(dot)
        rowBtn.appendChild(txt)
        rowBtn.addEventListener('click', () => {
          try {
            const ws = getService('uiWorkspace')
            if (ws && typeof ws.openSession === 'function') {
              ws.openSession(item.id)
              return
            }
          } catch { /* ignore */ }
          openSidebarTab('subagent', t('ovSubagents'))
        })
        secSubagents.list.appendChild(rowBtn)
      }
    }

    // Render background task rows
    clearChildren(secTasks.list)
    if (jobData.items.length === 0) {
      const empty = document.createElement('div')
      empty.className = 'op-ov-empty'
      empty.textContent = t('ovEmpty')
      secTasks.list.appendChild(empty)
    } else {
      for (const job of jobData.items.slice(0, 8)) {
        const rowBtn = document.createElement('button')
        rowBtn.type = 'button'
        rowBtn.className = 'op-ov-item'
        rowBtn.setAttribute('data-row-running', job.running ? '1' : '0')
        rowBtn.setAttribute('data-row-status', job.status)
        rowBtn.title = job.label
        const dot = document.createElement('span')
        dot.className = 'op-ov-item-dot'
        const txt = document.createElement('span')
        txt.className = 'op-ov-item-text'
        txt.textContent = job.label
        rowBtn.appendChild(dot)
        rowBtn.appendChild(txt)
        rowBtn.addEventListener('click', () => openSidebarTab('subagent', t('ovTasks')))
        secTasks.list.appendChild(rowBtn)
      }
    }

    // Render artifact rows
    clearChildren(secArtifacts.list)
    if (artifacts.length === 0) {
      const empty = document.createElement('div')
      empty.className = 'op-ov-empty'
      empty.textContent = t('ovEmpty')
      secArtifacts.list.appendChild(empty)
    } else {
      for (const art of artifacts.slice(0, 8)) {
        const rowBtn = document.createElement('button')
        rowBtn.type = 'button'
        rowBtn.className = 'op-ov-item'
        rowBtn.title = art.path || art.label
        const ico = ovCreateSvgIcon(OV_ICONS.artifact)
        const txt = document.createElement('span')
        txt.className = 'op-ov-item-text'
        txt.textContent = art.label
        rowBtn.appendChild(ico)
        rowBtn.appendChild(txt)
        rowBtn.addEventListener('click', () => activateArtifact(art,activeSessionId))
        secArtifacts.list.appendChild(rowBtn)
      }
      const more = document.createElement('button')
      more.type = 'button'
      more.className = 'op-ov-row op-ov-all'
      more.textContent = t('artifactAll') + ' · ' + artifactCount
      more.addEventListener('click', () => {
        if (activeSessionId === readActiveSessionId()) picker.open()
        else render()
      })
      secArtifacts.list.appendChild(more)
    }
  }

  // Event-driven subscriptions
  const unsubs = []
  unsubs.push(store.subscribe(() => render()))

  try {
    const sessSvc = getService('sessions')
    if (typeof sessSvc?.list?.subscribe === 'function') {
      unsubs.push(sessSvc.list.subscribe(() => render()))
    }
  } catch { /* ignore */ }

  try {
    const srSvc = getService('sidebarRight')
    if (typeof srSvc?.mounted?.subscribe === 'function') {
      unsubs.push(srSvc.mounted.subscribe(() => render()))
    }
    if (typeof srSvc?.openTabs?.subscribe === 'function') {
      unsubs.push(srSvc.openTabs.subscribe(() => render()))
    }
  } catch { /* ignore */ }

  try {
    const jobsSvc = getService('jobs')
    if (typeof jobsSvc?.state?.subscribe === 'function') {
      unsubs.push(jobsSvc.state.subscribe(() => render()))
    }
  } catch { /* ignore */ }

  const onResize = () => {
    needTopSync = true
    render()
  }
  const onVis = () => render()
  window.addEventListener('resize', onResize, { passive: true })
  document.addEventListener('visibilitychange', onVis)

  render()

  return {
    refresh: render,
    toggle: toggleCollapsed,
    getHeaderState: () => headerSnap,
    dispose() {
      disposed = true
      if (typeof picker.dispose === 'function') picker.dispose()
      else picker.close()
      if (pollTimer) clearInterval(pollTimer)
      if (revealRafId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(revealRafId)
        revealRafId = 0
      }
      if (typeof disposeHeaderSlot === 'function') {
        try { disposeHeaderSlot() } catch { /* ignore */ }
        disposeHeaderSlot = null
      }
      if (typeof disposeHeaderInject === 'function') {
        try { disposeHeaderInject() } catch { /* ignore */ }
        disposeHeaderInject = null
      }
      headerListeners.clear()
      if (typeof releaseJobWatch === 'function') {
        try { releaseJobWatch() } catch { /* ignore */ }
        releaseJobWatch = null
      }
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
      card.removeEventListener('pointermove', onPointerMove)
      card.removeEventListener('pointerleave', onPointerLeave)
      for (const u of unsubs) {
        try { if (typeof u === 'function') u() } catch { /* ignore */ }
      }
      try {
        if (card.parentNode) card.parentNode.removeChild(card)
      } catch { /* ignore */ }
    },
  }
}
