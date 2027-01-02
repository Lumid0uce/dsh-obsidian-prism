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
import { prismMotionReduced } from './motion-engine.js'
import { prismSessionId, prismOwnsNode, explicitPrismPath, createArtifactPicker } from './reading-nav.js'
import { nativeArtifactActions, nativeTabPath, nativeSessionScope } from './native-artifacts.js'

const OV_CARD_ID = 'dsh-prism-overview-card'
const OV_BG_JOB_PILL_ID = 'dsh-prism-bg-job-pill'
const OV_HEADER_SLOT_NAME = 'conversation.session.header.utilities'
const OV_HEADER_SLOT_ID = 'dsh-obsidian-prism:overview-toggle'
const OV_TRAJECTORY_TAB_ID = 'dsh-obsidian-prism:trajectory'
const OV_TRAJECTORY_TAB_KIND = 'prism-trajectory'
const OV_SVG_NS = 'http://www.w3.org/2000/svg'
const OV_MANUAL_SIDEBAR_GESTURE_SEL = [
  '[data-sidebar-right-panel]',
  '[data-sidebar-right-expand]',
  '[data-sidebar-right-toggle]',
  '[data-conversation-header-corner]',
  '[data-slot="conversation.session.header.utilities"]',
  '[data-session-panel]',
  '#dsh-prism-overview-card',
  '#dsh-prism-bg-job-pill',
  '[data-dockkit-pane]',
  '[data-dockkit-tab]',
  '[data-dockkit-rail]',
  '[data-menu-material]',
  '[role="menu"]',
  '[data-subagent]',
  '[data-job-id]',
].join(',')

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

const OV_MIN_VIEWPORT = 960
const OV_MIN_CENTER = 400 // DSH layout's minimum conversation track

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
  if (typeof viewportWidth === 'number' && viewportWidth > 0 && viewportWidth < OV_MIN_VIEWPORT) return false
  if (!inConversation) return false
  if (mode === 'always') return true
  return (Number(subagentCount) || 0) > 0 || (Number(taskCount) || 0) > 0 || (Number(artifactCount) || 0) > 0
}

export function shouldStartOverviewCollapsed(mode) {
  return String(mode || '').toLowerCase() === 'auto'
}

/**
 * Pure decision guard for unsolicited half-screen Task Manager (`subagent` tab) auto-opens
 * triggered by background commands / subagents (e.g. `dsh-better-sidebar` defaults).
 * Returns `true` ONLY on a `false -> true` right-sidebar transition onto `kind === 'subagent'`
 * with no recent manual sidebar/header/overview user gesture.
 */
export function shouldSuppressAutoTaskSidebar({
  enabled = true,
  calmBackgroundJobs = true,
  sessionChanged = false,
  prevExpanded = null,
  nowExpanded = false,
  activeTabKind = '',
  nowMs = Date.now(),
  lastSidebarGestureAt = 0,
  manualOpenUntilMs = 0,
  gestureGraceMs = 850,
} = {}) {
  if (!enabled || !calmBackgroundJobs || sessionChanged) return false
  if (prevExpanded !== false || nowExpanded !== true) return false
  if (String(activeTabKind || '').trim().toLowerCase() !== 'subagent') return false
  if (nowMs <= manualOpenUntilMs) return false
  if (lastSidebarGestureAt > 0 && nowMs - lastSidebarGestureAt <= gestureGraceMs) return false
  return true
}

/**
 * Compute calm top-right Background Command Glance Pill presentation state.
 */
export function computeBgJobGlanceState({
  enabled = true,
  calmBackgroundJobs = true,
  inConversation = false,
  rightSidebarOpen = false,
  overviewCardOpen = false,
  runningJobs = [],
  suppressedActive = false,
  dismissedSig = '',
  doneUntilMs = 0,
  nowMs = Date.now(),
} = {}) {
  if (!enabled || !calmBackgroundJobs || !inConversation || rightSidebarOpen || overviewCardOpen) {
    return { visible: false, mode: 'hidden', sig: '', runningCount: 0, primaryLabel: '', extraCount: 0 }
  }
  const active = Array.isArray(runningJobs) ? runningJobs.filter((j) => j && j.running) : []
  if (active.length > 0) {
    const sig = active.map((j) => String(j.id ?? j.label ?? '')).sort().join('|')
    if (dismissedSig && dismissedSig === sig) {
      return { visible: false, mode: 'dismissed', sig, runningCount: active.length, primaryLabel: '', extraCount: 0 }
    }
    return {
      visible: true,
      mode: 'running',
      sig,
      runningCount: active.length,
      primaryLabel: String(active[0]?.label || '').trim(),
      extraCount: Math.max(0, active.length - 1),
    }
  }
  if (suppressedActive) {
    const sig = '__suppressed__'
    if (dismissedSig === sig) {
      return { visible: false, mode: 'dismissed', sig, runningCount: 0, primaryLabel: '', extraCount: 0 }
    }
    return { visible: true, mode: 'suppressed', sig, runningCount: 0, primaryLabel: '', extraCount: 0 }
  }
  if (doneUntilMs > nowMs) {
    return { visible: true, mode: 'done', sig: '__done__', runningCount: 0, primaryLabel: '', extraCount: 0 }
  }
  return { visible: false, mode: 'hidden', sig: '', runningCount: 0, primaryLabel: '', extraCount: 0 }
}

export function shouldPushOverviewLayout({
  enabled = true,
  pushEnabled = true,
  cardOpen = false,
  nativePanelOpen = false,
  rightSidebarOpen = false,
  viewportWidth = 1280,
} = {}) {
  if (!enabled || !pushEnabled || !cardOpen) return false
  if (nativePanelOpen || rightSidebarOpen) return false
  if (typeof viewportWidth === 'number' && viewportWidth > 0 && viewportWidth < OV_MIN_VIEWPORT) return false
  return true
}

export function computeOverviewPushPadding({
  scrollLeft = 0,
  scrollRight = 0,
  contentWidth = 0,
  cardLeft = null,
  viewportWidth = 1280,
  rightPx = 16,
  cardWidth = 260,
  clearance = 20,
} = {}) {
  const sLeft = Number.isFinite(scrollLeft) ? scrollLeft : 0
  const sRight = Number.isFinite(scrollRight) ? scrollRight : 0
  const scrollWidth = sRight - sLeft
  if (scrollWidth <= 0) return 0

  const fallbackContentWidth = Math.max(680, Math.min(880, scrollWidth * 0.64)) + 32
  const resolvedContentWidth = (typeof contentWidth === 'number' && Number.isFinite(contentWidth) && contentWidth > 0)
    ? contentWidth
    : fallbackContentWidth

  const vw = (typeof viewportWidth === 'number' && Number.isFinite(viewportWidth) && viewportWidth > 0)
    ? viewportWidth
    : sRight
  const resolvedCardLeft = (typeof cardLeft === 'number' && Number.isFinite(cardLeft))
    ? cardLeft
    : (vw - rightPx - cardWidth)

  const safeClearance = (typeof clearance === 'number' && Number.isFinite(clearance)) ? clearance : 20
  const naturalContentRight = (sLeft + sRight) / 2 + resolvedContentWidth / 2
  const overlap = naturalContentRight + safeClearance - resolvedCardLeft
  if (overlap <= 0) return 0

  const maxPad = Math.max(0, Math.ceil(sRight - resolvedCardLeft + safeClearance))
  if (maxPad <= 0) return 0
  const pad = Math.min(maxPad, Math.ceil(overlap * 2))
  // A left-shifted card or wide sidebar can leave too little room even on a wide screen.
  return scrollWidth - pad >= OV_MIN_CENTER ? pad : null
}

const OV_RESOURCE_ONLY_TAB_KINDS = new Set(['changes-review', 'plan', 'subagentchat'])

export function invokeSidebarTabOpen({
  sidebarRight,
  betterSidebar,
  querySelector,
  activeSessionId = null,
  type,
  fallbackLabel,
  dshTabKinds = [type],
} = {}) {
  // 1. Prefer official DSH sidebarRight (`openTabFromTarget` handles guide replacement, focus, and expand on DSH 0.4.0+)
  // Never pass resource-only tab kinds (e.g. `changes-review`, which require a `dsh-resource://` address)
  // to bare `openTab*` APIs — doing so throws inside DSH's ReviewTab and permanently abdicates the slot!
  if (sidebarRight) {
    let target
    if (typeof sidebarRight.commandTarget === 'function') {
      try { target = sidebarRight.commandTarget(null) } catch { target = undefined }
    }
    for (const kind of dshTabKinds) {
      if (OV_RESOURCE_ONLY_TAB_KINDS.has(kind)) continue
      if (target !== undefined && typeof sidebarRight.openTabFromTarget === 'function') {
        try {
          sidebarRight.openTabFromTarget(kind, target)
          return true
        } catch { /* fall through to openTab */ }
      }
      if (typeof sidebarRight.openTab === 'function') {
        try {
          sidebarRight.openTab(kind)
          if (typeof sidebarRight.isExpanded === 'function' && !sidebarRight.isExpanded()) {
            try { sidebarRight.toggleExpanded?.() } catch { /* ignore */ }
          }
          return true
        } catch { /* try openTabIn or next kind */ }
      }
      if (activeSessionId && typeof sidebarRight.openTabIn === 'function') {
        try {
          sidebarRight.openTabIn(activeSessionId, kind)
          if (typeof sidebarRight.isExpanded === 'function' && !sidebarRight.isExpanded()) {
            try { sidebarRight.toggleExpanded?.() } catch { /* ignore */ }
          }
          return true
        } catch { /* try next kind */ }
      }
    }
  }
  // 2. Fallback to third-party betterSidebar (e.g. DSH 0.2.x) only when official sidebarRight did not handle the tab
  if (betterSidebar && typeof betterSidebar.openTab === 'function') {
    try {
      betterSidebar.openTab({ type, title: fallbackLabel })
      return true
    } catch { /* ignore */ }
  }
  // 3. Last-resort DOM fallback on DSH's right-sidebar expand button
  if (typeof querySelector === 'function') {
    try {
      const expandBtn = querySelector('[data-sidebar-right-expand]')
      if (expandBtn && typeof expandBtn.click === 'function') {
        expandBtn.click()
        return true
      }
    } catch { /* ignore */ }
  }
  return false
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
  const cardWidth = ovClamp(Number(options.cardWidth) || 260, 160, viewportWidth - 24)
  const cardHeight = ovClamp(Number(options.cardHeight) || 420, 120, viewportHeight - 24)
  const safeRight = Math.max(8, Number(options.safeRight) || 16)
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

const OV_CODE_EXT_RE = /\.(?:html?|jsx?|mjs|cjs|tsx?|css|scss|less|json|ya?ml|toml|py|rb|go|rs|java|c|cpp|h|hpp|sh|ps1|sql|xml|svg)$/i

export function pickArtifactIconKey(art) {
  const probe = `${String(art?.path || '')} ${String(art?.label || '')}`.trim()
  if (OV_CODE_EXT_RE.test(String(art?.path || '').trim()) || OV_CODE_EXT_RE.test(String(art?.label || '').trim())) {
    return 'artifactCode'
  }
  if (/\b(?:gallery|preview|playground|demo|sandbox|widget|canvas|component|script)\b/i.test(probe)) {
    return 'artifactCode'
  }
  return 'artifactDoc'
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
  browser: [
    'M8 1.8a6.2 6.2 0 1 0 0 12.4A6.2 6.2 0 0 0 8 1.8z',
    'M1.8 8h12.4',
    'M8 1.8c1.9 1.7 2.8 3.8 2.8 6.2S9.9 12.5 8 14.2C6.1 12.5 5.2 10.4 5.2 8S6.1 3.5 8 1.8z',
  ],
  plugins: ['M6.3 2.5a1.5 1.5 0 0 1 3 0v1.1h2.4a1 1 0 0 1 1 1v2.4h1.1a1.5 1.5 0 0 1 0 3h-1.1v2.4a1 1 0 0 1-1 1H4.3a1 1 0 0 1-1-1V4.6a1 1 0 0 1 1-1h2V2.5z'],
  artifact: ['M5.4 5.2L2.6 8l2.8 2.8', 'M10.6 5.2L13.4 8l-2.8 2.8', 'M8.8 3.6L7.2 12.4'],
  artifactCode: ['M5.4 5.2L2.6 8l2.8 2.8', 'M10.6 5.2L13.4 8l-2.8 2.8', 'M8.8 3.6L7.2 12.4'],
  artifactDoc: [
    'M4 2.2h5.2L12.8 5.8V13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1z',
    'M9.2 2.2v3.6h3.6',
    'M5.4 8.4h5.2',
    'M5.4 11h3.6',
  ],
  moreVertical: [
    'M8 3.1a.65.65 0 1 0 0 1.3.65.65 0 0 0 0-1.3z',
    'M8 7.35a.65.65 0 1 0 0 1.3.65.65 0 0 0 0-1.3z',
    'M8 11.6a.65.65 0 1 0 0 1.3.65.65 0 0 0 0-1.3z',
  ],
  check: ['M3.4 8.2l3 3 6.2-6.4'],
  taskFailed: ['M8 1.8a6.2 6.2 0 1 0 0 12.4A6.2 6.2 0 0 0 8 1.8z', 'M5.8 5.8l4.4 4.4', 'M10.2 5.8l-4.4 4.4'],
  taskDone: ['M8 1.8a6.2 6.2 0 1 0 0 12.4A6.2 6.2 0 0 0 8 1.8z', 'M5.4 8.2l1.8 1.8 3.6-3.8'],
  chevronDown: ['M4.2 6.2L8 10l3.8-3.8'],
  chevronRight: ['M6.2 4.2L10 8l-3.8 3.8'],
  panelRightClose: ['M3.2 2.4h9.6a1.2 1.2 0 0 1 1.2 1.2v8.8a1.2 1.2 0 0 1-1.2 1.2H3.2A1.2 1.2 0 0 1 2 12.4V3.6a1.2 1.2 0 0 1 1.2-1.2z', 'M4.8 5.4h6.4', 'M4.8 8h6.4', 'M4.8 10.6h4.2'],
  panelRightOpen: ['M3.2 2.4h9.6a1.2 1.2 0 0 1 1.2 1.2v8.8a1.2 1.2 0 0 1-1.2 1.2H3.2A1.2 1.2 0 0 1 2 12.4V3.6a1.2 1.2 0 0 1 1.2-1.2z', 'M4.8 5.4h6.4', 'M4.8 8h6.4', 'M4.8 10.6h4.2'],
})

export function ovIsElementVisible(el) {
  if (!el || !el.isConnected) return false
  try {
    if (el.hidden || el.getAttribute?.('aria-hidden') === 'true' || el.hasAttribute?.('hidden') || el.hasAttribute?.('inert')) return false
    if (el.style && (el.style.display === 'none' || el.style.visibility === 'hidden' || el.style.opacity === '0')) return false
    if (typeof el.closest === 'function' && el.closest('[hidden], [inert], [aria-hidden="true"]')) return false
    const rect = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null
    if (rect && (rect.width <= 0 || rect.height <= 0)) return false
    if (typeof el.checkVisibility === 'function') {
      return el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
    }
    if (typeof getComputedStyle === 'function') {
      const st = getComputedStyle(el)
      if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') return false
    }
    return true
  } catch {
    return false
  }
}

export function hasVisibleGlobalPanel(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || typeof doc.querySelectorAll !== 'function') return false
  try {
    const panels = doc.querySelectorAll('[data-global-panel]')
    for (let i = 0; i < panels.length; i += 1) {
      const el = panels[i]
      if (!el) continue
      const val = typeof el.getAttribute === 'function' ? el.getAttribute('data-global-panel') : null
      if (val === 'false' || val === '0') continue
      if (ovIsElementVisible(el)) return true
    }
  } catch { /* ignore */ }
  return false
}

export function resolveTrajectoryEntryInject(entry, sessionId) {
  if (!entry) return {}
  const injectFn = typeof entry.inject === 'function'
    ? entry.inject
    : (typeof entry.options?.inject === 'function' ? entry.options.inject : null)
  if (!injectFn) return {}
  try {
    const out = injectFn(sessionId)
    return (out && typeof out === 'object') ? out : {}
  } catch {
    return {}
  }
}

export function createOverviewCardController(store, ctx, deps = {}) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {}, refresh() {} }
  }

  let disposed = false
  let collapsed = false
  let userPinnedOpen = false
  let subExpanded = false
  let taskExpanded = false
  let artExpanded = true
  let subUserToggled = false
  let taskUserToggled = false
  let menuOpen = false
  let watchedSessionId = null
  let lastSessionId = null
  let lastOverviewMode = null
  let lastNativePanelOpen = false
  let releaseJobWatch = null
  let pollTimer = null
  let revealRafId = 0
  let pushAnimTimer = null
  let lastPushOpen = false
  let wantsCardVisible = false
  let hasAnimatedEntry = false
  let lastRenderSig = ''
  let shownNodes = []
  const secAnimTimers = new Set()
  const OV_HIDDEN_STORAGE_KEY = 'dsh.obsidianPrism.ovHidden.v1'
  const readHiddenSections = () => {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(OV_HIDDEN_STORAGE_KEY) : null
      const parsed = raw ? JSON.parse(raw) : null
      return new Set(Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [])
    } catch {
      return new Set()
    }
  }
  const hiddenSections = readHiddenSections()
  const saveHiddenSections = () => {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(OV_HIDDEN_STORAGE_KEY, JSON.stringify([...hiddenSections]))
      }
    } catch { /* ignore */ }
  }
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

  // Collapse and customize are independent keyboard targets.
  const headRow = document.createElement('div')
  headRow.className = 'op-ov-heading'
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
  const menuBtn = document.createElement('button')
  menuBtn.type = 'button'
  menuBtn.id = OV_CARD_ID + '-customize'
  menuBtn.className = 'op-ov-menu-btn'
  menuBtn.setAttribute('aria-controls', OV_CARD_ID + '-menu')
  menuBtn.setAttribute('aria-haspopup', 'menu')
  menuBtn.setAttribute('aria-expanded', 'false')
  menuBtn.setAttribute('data-testid', 'overview-panel-customize-trigger')
  menuBtn.appendChild(ovCreateSvgIcon(OV_ICONS.moreVertical, 'op-ov-menu-ico', 14))
  headRight.appendChild(pillCount)
  headBtn.appendChild(titleWrap)
  headBtn.appendChild(headRight)
  headRow.appendChild(headBtn)
  headRow.appendChild(menuBtn)
  inner.appendChild(headRow)

  const menuEl = document.createElement('div')
  menuEl.id = OV_CARD_ID + '-menu'
  menuEl.className = 'op-ov-menu'
  menuEl.setAttribute('aria-labelledby', menuBtn.id)
  menuEl.setAttribute('role', 'menu')
  menuEl.hidden = true
  inner.appendChild(menuEl)

  const collapseFromCard = ev => {
    ev.stopPropagation()
    if (!collapsed) toggleCollapsed()
    document.querySelector('[data-op-ov-header-toggle="1"]')?.focus?.()
  }
  headBtn.addEventListener('click', collapseFromCard)

  const inCustomizeMenu = target => target?.nodeType && (menuEl.contains(target) || menuBtn.contains(target))
  const onOutsidePress = ev => {
    if (!inCustomizeMenu(ev.target)) closeCustomizeMenu()
  }
  const closeCustomizeMenu = (restoreFocus = false) => {
    if (!menuOpen) return
    menuOpen = false
    document.removeEventListener('pointerdown', onOutsidePress, true)
    menuEl.hidden = true
    menuBtn.setAttribute('aria-expanded', 'false')
    if (restoreFocus) menuBtn.focus()
  }
  inner.addEventListener('focusout', ev => {
    if (menuOpen && !inCustomizeMenu(ev.relatedTarget)) closeCustomizeMenu()
  })

  const renderCustomizeMenu = () => {
    const { t } = createTranslator(store.get().language)
    while (menuEl.firstChild) menuEl.removeChild(menuEl.firstChild)
    const entries = [
      ['review', t('ovReview')],
      ['files', t('ovFiles')],
      ['terminal', t('ovTerminal')],
      ['browser', t('ovBrowser')],
      ['plugins', t('ovPlugins')],
      ['subagents', t('ovSubagents')],
      ['tasks', t('ovTasks')],
      ['artifacts', t('ovArtifacts')],
    ]
    for (const [id, label] of entries) {
      const checked = !hiddenSections.has(id)
      const item = document.createElement('button')
      item.type = 'button'
      item.className = 'op-ov-menu-item'
      item.tabIndex = -1
      item.setAttribute('role', 'menuitemcheckbox')
      item.setAttribute('aria-checked', checked ? 'true' : 'false')
      const chk = document.createElement('span')
      chk.className = 'op-ov-menu-check'
      if (checked) chk.appendChild(ovCreateSvgIcon(OV_ICONS.check, 'op-ov-menu-check-ico', 12))
      const txt = document.createElement('span')
      txt.textContent = label
      item.append(chk, txt)
      item.addEventListener('click', (ev) => {
        ev.stopPropagation()
        if (hiddenSections.has(id)) hiddenSections.delete(id)
        else hiddenSections.add(id)
        // Keep the focused button and menu scroll position across changes.
        item.setAttribute('aria-checked', String(!hiddenSections.has(id)))
        if (chk.firstChild) chk.removeChild(chk.firstChild)
        else chk.appendChild(ovCreateSvgIcon(OV_ICONS.check, 'op-ov-menu-check-ico', 12))
        saveHiddenSections()
        lastRenderSig = ''
        render()
      })
      menuEl.appendChild(item)
    }
    const sep = document.createElement('div')
    sep.className = 'op-ov-menu-sep'
    sep.setAttribute('role', 'separator')
    menuEl.appendChild(sep)
    const collapseItem = document.createElement('button')
    collapseItem.type = 'button'
    collapseItem.tabIndex = -1
    collapseItem.className = 'op-ov-menu-item'
    collapseItem.setAttribute('role', 'menuitem')
    const sp = document.createElement('span')
    sp.className = 'op-ov-menu-check'
    const ctxt = document.createElement('span')
    ctxt.textContent = t('ovCollapseCard')
    collapseItem.append(sp, ctxt)
    collapseItem.addEventListener('click', collapseFromCard)
    menuEl.appendChild(collapseItem)
  }

  const openCustomizeMenu = (last = false) => {
    if (disposed || !wantsCardVisible) return
    if (!menuOpen) {
      renderCustomizeMenu()
      menuOpen = true
      menuEl.hidden = false
      menuBtn.setAttribute('aria-expanded', 'true')
      document.addEventListener('pointerdown', onOutsidePress, true)
    }
    const target = last ? menuEl.lastElementChild : menuEl.firstElementChild
    target.focus()
  }
  menuBtn.addEventListener('click', ev => {
    ev.stopPropagation()
    if (menuOpen) closeCustomizeMenu(true)
    else openCustomizeMenu()
  })
  menuBtn.addEventListener('keydown', ev => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.stopPropagation() // Native button activation dispatches the click.
      return
    }
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.stopPropagation()
      ev.preventDefault()
      openCustomizeMenu(ev.key === 'ArrowUp')
    } else if (ev.key === 'Escape' && menuOpen) {
      ev.stopPropagation()
      ev.preventDefault()
      closeCustomizeMenu(true)
    }
  })
  menuEl.addEventListener('keydown', ev => {
    ev.stopPropagation()
    if (ev.key === 'Escape') {
      ev.preventDefault()
      closeCustomizeMenu(true)
      return
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(ev.key)) return
    ev.preventDefault()
    const items = Array.from(menuEl.querySelectorAll('button'))
    const index = items.indexOf(document.activeElement)
    const step = ev.key === 'ArrowDown' ? 1 : -1
    const next = ev.key === 'Home' ? 0 : ev.key === 'End' ? items.length - 1
      : (index + step + items.length) % items.length
    items[next].focus()
  })

  const body = document.createElement('div')
  body.className = 'op-ov-body'
  inner.appendChild(body)

  // Quick actions group
  const actionsGroup = document.createElement('div')
  actionsGroup.className = 'op-ov-group'
  body.appendChild(actionsGroup)

  const mkActionRow = (iconKey, onClick, withChevron = false) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'op-ov-row'
    const ico = ovCreateSvgIcon(OV_ICONS[iconKey])
    const lbl = document.createElement('span')
    lbl.className = 'op-ov-row-label'
    btn.appendChild(ico)
    btn.appendChild(lbl)
    if (withChevron) {
      btn.appendChild(ovCreateSvgIcon(OV_ICONS.chevronRight, 'op-ov-row-chev', 12))
    }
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

  let trajectoryTabRegistered = false
  let lastSidebarGestureAt = 0
  let manualOpenUntilMs = 0
  let lastGuardSessionId = null
  let lastGuardExpanded = null
  let suppressedUntilMs = 0
  let suppressedClearTimer = null
  let dismissedBgJobSig = ''
  let lastBgRunningCount = 0
  let lastBgPrimaryLabel = ''
  let bgJobDoneUntilMs = 0
  let bgJobDoneTimer = null
  let srPanelObservedEl = null
  let srPanelObserver = null

  const markManualSidebarOpen = (graceMs = 1600) => {
    manualOpenUntilMs = Math.max(manualOpenUntilMs, Date.now() + graceMs)
  }

  const openSidebarTab = (type, fallbackLabel, dshTabKinds = [type]) => {
    markManualSidebarOpen()
    return invokeSidebarTabOpen({
      sidebarRight: getService('sidebarRight'),
      betterSidebar: getService('betterSidebar'),
      querySelector: (sel) => document.querySelector(sel),
      activeSessionId: readActiveSessionId(),
      type,
      fallbackLabel,
      dshTabKinds,
    })
  }

  const clickMainTrajectoryTab = () => {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return false
    const candidates = document.querySelectorAll('[role="tab"], button')
    for (let i = 0; i < candidates.length; i += 1) {
      const el = candidates[i]
      if (!el || typeof el.click !== 'function') continue
      if (typeof el.closest === 'function' && el.closest(`#${OV_CARD_ID}`)) continue
      if (el.disabled || (typeof el.getAttribute === 'function' && el.getAttribute('aria-disabled') === 'true')) continue
      const label = String(
        (typeof el.getAttribute === 'function' && el.getAttribute('aria-label')) || el.textContent || ''
      ).trim()
      if (label === '轨迹' || /^trajectory$/i.test(label)) {
        try {
          el.click()
          return true
        } catch { /* ignore */ }
      }
    }
    return false
  }

  const openTrajectoryAction = () => {
    if (trajectoryTabRegistered) {
      const title = createTranslator(store.get().language).t('ovTrajectory')
      return openSidebarTab(OV_TRAJECTORY_TAB_KIND, title, [OV_TRAJECTORY_TAB_KIND])
    }
    if (clickMainTrajectoryTab()) return true
    return openSidebarTab('git', 'Git', ['git'])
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

  const rowReview = mkActionRow('review', openTrajectoryAction)
  const rowFiles = mkActionRow('files', () => openSidebarTab('editor', 'Files', ['files', 'editor']))
  const rowTerminal = mkActionRow('terminal', () => openSidebarTab('terminal', 'Terminal', ['terminal']))
  const rowBrowser = mkActionRow('browser', () => openSidebarTab('browser', 'Browser', ['browser']))
  const rowPlugins = mkActionRow('plugins', openPluginsView, true)
  const rowOutline = mkActionRow('artifact', () => deps.turnOutline?.open())
  rowOutline.btn.className += ' op-ov-outline'
  rowOutline.btn.hidden = true
  actionsGroup.appendChild(rowReview.btn)
  actionsGroup.appendChild(rowFiles.btn)
  actionsGroup.appendChild(rowTerminal.btn)
  actionsGroup.appendChild(rowBrowser.btn)
  actionsGroup.appendChild(rowPlugins.btn)
  actionsGroup.appendChild(rowOutline.btn)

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
    return { wrap, btn, lbl, count, list, animTimer: 0 }
  }

  // Upstream `host-workbench-enhancer.js` L1445-1484 smooth unfold/fold choreography
  const setAccordionState = (sec, expanded, animate = true) => {
    if (sec.animTimer) {
      clearTimeout(sec.animTimer)
      secAnimTimers.delete(sec.animTimer)
      sec.animTimer = 0
    }
    sec.btn.setAttribute('aria-expanded', expanded ? 'true' : 'false')
    const canAnim = animate && !prismMotionReduced(store.get())
    if (expanded) {
      sec.list.hidden = false
      if (canAnim) {
        sec.list.setAttribute('data-op-ov-sec-anim', 'open')
        const tid = setTimeout(() => {
          secAnimTimers.delete(tid)
          sec.animTimer = 0
          if (!disposed) sec.list.removeAttribute('data-op-ov-sec-anim')
        }, 165)
        sec.animTimer = tid
        secAnimTimers.add(tid)
      } else {
        sec.list.removeAttribute('data-op-ov-sec-anim')
      }
      return
    }
    if (canAnim && !sec.list.hidden) {
      sec.list.setAttribute('data-op-ov-sec-anim', 'closing')
      const tid = setTimeout(() => {
        secAnimTimers.delete(tid)
        sec.animTimer = 0
        if (!disposed) {
          sec.list.removeAttribute('data-op-ov-sec-anim')
          sec.list.hidden = true
        }
      }, 130)
      sec.animTimer = tid
      secAnimTimers.add(tid)
    } else {
      sec.list.removeAttribute('data-op-ov-sec-anim')
      sec.list.hidden = true
    }
  }

  const divSubagents = mkDivider()
  body.appendChild(divSubagents)
  const secSubagents = mkAccordion(subExpanded, () => {
    subUserToggled = true
    subExpanded = !subExpanded
    setAccordionState(secSubagents, subExpanded, true)
  })
  body.appendChild(secSubagents.wrap)

  const divTasks = mkDivider()
  body.appendChild(divTasks)
  const secTasks = mkAccordion(taskExpanded, () => {
    taskUserToggled = true
    taskExpanded = !taskExpanded
    setAccordionState(secTasks, taskExpanded, true)
  })
  body.appendChild(secTasks.wrap)

  const divArtifacts = mkDivider()
  body.appendChild(divArtifacts)
  const secArtifacts = mkAccordion(artExpanded, () => {
    artExpanded = !artExpanded
    setAccordionState(secArtifacts, artExpanded, true)
  })
  body.appendChild(secArtifacts.wrap)

  let lastPushPad = 0
  let pushTarget = null
  let pushObserver = null

  const watchPushTarget = (target) => {
    if (pushTarget === target) return
    pushObserver?.disconnect()
    pushObserver = null
    pushTarget = target
    if (target && typeof ResizeObserver === 'function') {
      // The left splitter changes the conversation track without a window resize.
      // Watch its border box so that our own padding never feeds back into this observer.
      pushObserver = new ResizeObserver(() => {
        if (!disposed && pushTarget === target) render()
      })
      pushObserver.observe(target, { box: 'border-box' })
    }
  }

  const measureOverviewPushPadding = () => {
    const scrollEl = document.querySelector(
      '[data-conversation-content]:not([data-conversation-variant="embedded"]) [data-conversation-scroll]'
    ) || document.querySelector('[data-conversation-scroll]')
    if (!scrollEl?.getBoundingClientRect) return 0
    const convRoot = scrollEl.closest?.('[data-conversation-content]')
    if (convRoot?.getAttribute('data-conversation-variant') === 'embedded') return 0
    watchPushTarget(scrollEl)
    const sr = scrollEl.getBoundingClientRect()
    if (!sr || sr.width <= 0) return 0

    // Read DSH's unpadded width axis, including the user's drag preference. The
    // rendered composer is already constrained by the previous layout pass.
    const axis = convRoot && window.getComputedStyle?.(convRoot)
    const resolved = parseFloat(axis?.getPropertyValue?.('--dsh-chat-content-width-resolved'))
    const preferred = parseFloat(axis?.getPropertyValue?.('--dsh-chat-user-width'))
    const chatWidth = resolved > 0 ? resolved : preferred
    const viewport = window.innerWidth || sr.right
    return computeOverviewPushPadding({
      scrollLeft: sr.left,
      scrollRight: sr.right,
      contentWidth: chatWidth > 0 ? chatWidth + 32 : 0,
      // offsetWidth includes borders but ignores the card's entrance transform.
      cardLeft: viewport - (lastRightPx >= 0 ? lastRightPx : 16) - (card.offsetWidth || 260),
    })
  }

  const clearLayoutPush = () => {
    if (pushAnimTimer) {
      clearTimeout(pushAnimTimer)
      pushAnimTimer = null
    }
    watchPushTarget(null)
    lastPushOpen = false
    lastPushPad = 0
    const root = typeof document !== 'undefined' ? document.documentElement : null
    if (root) {
      root.removeAttribute('data-dsh-prism-ov-open')
      root.removeAttribute('data-dsh-prism-ov-animating')
      root.style?.removeProperty?.('--op-ov-push-pad')
    }
  }

  const syncLayoutPush = (pushPx, animate = false) => {
    const root = typeof document !== 'undefined' ? document.documentElement : null
    if (!root) return
    const nextPushOpen = pushPx > 0
    const openChanged = nextPushOpen !== lastPushOpen || pushPx !== lastPushPad
    if (!openChanged) return
    lastPushOpen = nextPushOpen
    lastPushPad = pushPx

    if (animate) {
      root.setAttribute('data-dsh-prism-ov-animating', '1')
      if (pushAnimTimer) clearTimeout(pushAnimTimer)
      pushAnimTimer = setTimeout(() => {
        pushAnimTimer = null
        if (!disposed && document.documentElement) {
          document.documentElement.removeAttribute('data-dsh-prism-ov-animating')
        }
      }, 220)
    }

    if (nextPushOpen) {
      root.style?.setProperty?.('--op-ov-push-pad', `${pushPx}px`)
      root.setAttribute('data-dsh-prism-ov-open', '1')
    } else {
      root.style?.setProperty?.('--op-ov-push-pad', '0px')
      root.removeAttribute('data-dsh-prism-ov-open')
    }
  }

  const setCardVisible = (nextVisible, animateFromRight = false) => {
    wantsCardVisible = nextVisible
    // CSS delays visibility:hidden until the slide-out is complete.
    const hidden = !nextVisible
    if (card.inert !== hidden) card.inert = hidden
    if (!nextVisible) {
      closeCustomizeMenu()
      watchPushTarget(null)
      syncLayoutPush(0, animateFromRight || lastPushOpen)
    }
    if (nextVisible && !animateFromRight && (card.getAttribute('data-visible') === '1' || revealRafId)) return
    if (revealRafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(revealRafId)
      revealRafId = 0
    }
    if (!nextVisible) {
      card.setAttribute('data-visible', '0')
      try { card.style.setProperty('--op-ov-hover', '0') } catch { /* ignore */ }
      return
    }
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
    const effectiveOpen = headerSnap.showButton ? headerSnap.open : !collapsed
    collapsed = effectiveOpen
    userPinnedOpen = !collapsed
    card.setAttribute('data-collapsed', collapsed ? '1' : '0')
    headBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true')
    if (collapsed) {
      setCardVisible(false)
    } else {
      needTopSync = true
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
    if (!collapsed) {
      try { render() } catch { /* ignore */ }
    }
  }

  // Pointer-proximity optical rim inside card (zero animation loop; rAF-coalesced + TTL-cached rect)
  let cardHoverRect = null
  let cardHoverRectAt = 0
  let cardHoverRaf = 0
  let cardHoverX = 0
  let cardHoverY = 0
  const refreshCardHoverRect = () => {
    try {
      cardHoverRect = card.getBoundingClientRect()
      cardHoverRectAt = Date.now()
    } catch {
      cardHoverRect = null
      cardHoverRectAt = 0
    }
  }
  const flushCardHover = () => {
    cardHoverRaf = 0
    if (disposed || !cardHoverRect) return
    try {
      card.style.setProperty('--op-ov-px', `${(cardHoverX - cardHoverRect.left).toFixed(1)}px`)
      card.style.setProperty('--op-ov-py', `${(cardHoverY - cardHoverRect.top).toFixed(1)}px`)
      card.style.setProperty('--op-ov-hover', '1')
    } catch { /* ignore */ }
  }
  const onPointerEnter = () => {
    if (winBlurred) {
      try { if (typeof document.hasFocus === 'function' && document.hasFocus()) winBlurred = false } catch { /* ignore */ }
    }
    refreshCardHoverRect()
  }
  const onPointerMove = (e) => {
    if (!cardHoverRect || (Date.now() - cardHoverRectAt) > 200) {
      refreshCardHoverRect()
      if (!cardHoverRect) return
    }
    cardHoverX = e.clientX
    cardHoverY = e.clientY
    if (typeof requestAnimationFrame === 'function') {
      if (!cardHoverRaf) cardHoverRaf = requestAnimationFrame(flushCardHover)
    } else {
      flushCardHover()
    }
  }
  const onPointerLeave = () => {
    cardHoverRect = null
    cardHoverRectAt = 0
    if (cardHoverRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(cardHoverRaf)
      cardHoverRaf = 0
    }
    try {
      card.style.setProperty('--op-ov-hover', '0')
    } catch { /* ignore */ }
  }
  card.addEventListener('pointerenter', onPointerEnter, { passive: true })
  card.addEventListener('pointermove', onPointerMove, { passive: true })
  card.addEventListener('pointerleave', onPointerLeave, { passive: true })
  card.addEventListener('pointercancel', onPointerLeave, { passive: true })

  document.body.appendChild(card)

  // Compact top-right Background Command Glance Pill (`#dsh-prism-bg-job-pill`),
  // lazily appended to `document.body` only when a background command runs or an
  // unsolicited Task Manager auto-pop is suppressed. Pure DOM creation, zero HTML injection.
  const bgJobPill = document.createElement('aside')
  bgJobPill.id = OV_BG_JOB_PILL_ID
  bgJobPill.setAttribute('role', 'status')
  bgJobPill.setAttribute('aria-live', 'polite')
  bgJobPill.setAttribute('data-visible', '0')
  bgJobPill.setAttribute('data-state', 'running')

  const bgJobHead = document.createElement('div')
  bgJobHead.className = 'op-bgjob-head'
  const bgJobDot = document.createElement('span')
  bgJobDot.className = 'op-bgjob-dot'
  bgJobDot.setAttribute('aria-hidden', 'true')
  const bgJobIco = ovCreateSvgIcon(OV_ICONS.terminal, 'op-bgjob-ico', 14)
  const bgJobTitle = document.createElement('span')
  bgJobTitle.className = 'op-bgjob-title'
  const bgJobClose = document.createElement('button')
  bgJobClose.type = 'button'
  bgJobClose.className = 'op-bgjob-close'
  bgJobClose.textContent = '×'
  bgJobHead.appendChild(bgJobDot)
  bgJobHead.appendChild(bgJobIco)
  bgJobHead.appendChild(bgJobTitle)
  bgJobHead.appendChild(bgJobClose)

  const bgJobCmd = document.createElement('div')
  bgJobCmd.className = 'op-bgjob-cmd'
  const bgJobSub = document.createElement('div')
  bgJobSub.className = 'op-bgjob-sub'
  bgJobSub.hidden = true

  const bgJobActions = document.createElement('div')
  bgJobActions.className = 'op-bgjob-actions'
  const bgJobOvBtn = document.createElement('button')
  bgJobOvBtn.type = 'button'
  bgJobOvBtn.className = 'op-bgjob-btn op-bgjob-btn-ov'
  const bgJobTasksBtn = document.createElement('button')
  bgJobTasksBtn.type = 'button'
  bgJobTasksBtn.className = 'op-bgjob-btn op-bgjob-btn-tasks'
  bgJobActions.appendChild(bgJobOvBtn)
  bgJobActions.appendChild(bgJobTasksBtn)

  bgJobPill.appendChild(bgJobHead)
  bgJobPill.appendChild(bgJobCmd)
  bgJobPill.appendChild(bgJobSub)
  bgJobPill.appendChild(bgJobActions)

  let activeBgJobSig = ''
  const hideBgJobPill = () => {
    if (bgJobPill.getAttribute('data-visible') !== '0') {
      bgJobPill.setAttribute('data-visible', '0')
    }
    if (bgJobPill.inert !== true) bgJobPill.inert = true
  }

  const openOverviewForTasks = () => {
    const cfg = store.get()
    if (cfg.overviewCardMode === 'off') {
      openSidebarTab('subagent', createTranslator(cfg.language).t('ovTasks'))
      return
    }
    taskUserToggled = true
    taskExpanded = true
    setAccordionState(secTasks, true, false)
    if (collapsed) toggleCollapsed()
    else render()
  }

  bgJobClose.addEventListener('click', (e) => {
    e.stopPropagation()
    dismissedBgJobSig = activeBgJobSig || '__dismissed__'
    bgJobDoneUntilMs = 0
    suppressedUntilMs = 0
    hideBgJobPill()
  })
  bgJobOvBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    openOverviewForTasks()
  })
  bgJobTasksBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    dismissedBgJobSig = activeBgJobSig || dismissedBgJobSig
    hideBgJobPill()
    openSidebarTab('subagent', createTranslator(store.get().language).t('ovTasks'))
  })
  bgJobPill.addEventListener('click', (e) => {
    if (e.target && typeof e.target.closest === 'function' && e.target.closest('button')) return
    openOverviewForTasks()
  })

  const onManualSidebarPointer = (ev) => {
    if (disposed || !ev) return
    const tgt = ev.target
    if (!tgt || typeof tgt.closest !== 'function') return
    try {
      if (tgt.closest(OV_MANUAL_SIDEBAR_GESTURE_SEL)) {
        lastSidebarGestureAt = Date.now()
      }
    } catch { /* ignore */ }
  }
  const onManualSidebarKey = (ev) => {
    if (disposed || !ev) return
    if (ev.ctrlKey || ev.metaKey || ev.altKey) {
      lastSidebarGestureAt = Date.now()
      return
    }
    const tgt = ev.target
    if (tgt && typeof tgt.closest === 'function') {
      try {
        if (tgt.closest(OV_MANUAL_SIDEBAR_GESTURE_SEL)) lastSidebarGestureAt = Date.now()
      } catch { /* ignore */ }
    }
  }
  document.addEventListener('pointerdown', onManualSidebarPointer, { capture: true, passive: true })
  document.addEventListener('keydown', onManualSidebarKey, { capture: true, passive: true })

  const syncSidebarPanelObserver = () => {
    if (disposed || typeof MutationObserver !== 'function') return
    const panel = document.querySelector('[data-sidebar-right-panel]')
    if (panel === srPanelObservedEl) return
    if (srPanelObserver) {
      try { srPanelObserver.disconnect() } catch { /* ignore */ }
      srPanelObserver = null
    }
    srPanelObservedEl = panel || null
    if (!panel) return
    try {
      srPanelObserver = new MutationObserver(() => {
        if (!disposed) render()
      })
      srPanelObserver.observe(panel, { attributes: true, attributeFilter: ['data-sidebar-right-open'] })
    } catch {
      srPanelObserver = null
    }
  }

  const checkAutoTaskSidebarGuard = (cfg, activeSessionId) => {
    const sr = getService('sidebarRight')
    const nowExpanded = readRightSidebarOpen()
    const sessionChanged = activeSessionId !== lastGuardSessionId
    const prevExpanded = sessionChanged ? null : lastGuardExpanded
    let activeTabKind = ''
    try { activeTabKind = String(sr?.active?.()?.kind || '') } catch { activeTabKind = '' }
    const nowMs = Date.now()
    const suppress = shouldSuppressAutoTaskSidebar({
      enabled: Boolean(cfg?.enabled),
      calmBackgroundJobs: cfg?.calmBackgroundJobs !== false,
      sessionChanged,
      prevExpanded,
      nowExpanded,
      activeTabKind,
      nowMs,
      lastSidebarGestureAt,
      manualOpenUntilMs,
    })
    lastGuardSessionId = activeSessionId
    if (suppress && typeof sr?.toggleExpanded === 'function') {
      try {
        sr.toggleExpanded()
        lastGuardExpanded = false
        suppressedUntilMs = nowMs + 5500
        if (dismissedBgJobSig === '__suppressed__') dismissedBgJobSig = ''
        if (suppressedClearTimer) clearTimeout(suppressedClearTimer)
        suppressedClearTimer = setTimeout(() => {
          suppressedClearTimer = null
          if (!disposed) scheduleRender()
        }, 5600)
        return { rightOpen: false, suppressed: true }
      } catch { /* fail-open if toggle throws */ }
    }
    lastGuardExpanded = nowExpanded
    return { rightOpen: nowExpanded, suppressed: false }
  }

  const syncBgJobPill = ({ cfg, t, inConversation, rightOpen, overviewOpen, jobData, nativePanelRect }) => {
    const nowMs = Date.now()
    const runningJobs = Array.isArray(jobData?.items) ? jobData.items.filter((j) => j.running) : []
    const prevRunning = lastBgRunningCount
    if (runningJobs.length > 0) {
      lastBgPrimaryLabel = String(runningJobs[0]?.label || '').trim() || lastBgPrimaryLabel
      bgJobDoneUntilMs = 0
      if (bgJobDoneTimer) {
        clearTimeout(bgJobDoneTimer)
        bgJobDoneTimer = null
      }
    } else if (prevRunning > 0 && cfg.enabled && cfg.calmBackgroundJobs !== false && inConversation && !rightOpen && !overviewOpen) {
      const wasDismissed = Boolean(dismissedBgJobSig && dismissedBgJobSig === activeBgJobSig)
      if (!wasDismissed) {
        bgJobDoneUntilMs = nowMs + 2800
        if (bgJobDoneTimer) clearTimeout(bgJobDoneTimer)
        bgJobDoneTimer = setTimeout(() => {
          bgJobDoneTimer = null
          bgJobDoneUntilMs = 0
          if (!disposed) scheduleRender()
        }, 2900)
      }
    }
    lastBgRunningCount = runningJobs.length

    const state = computeBgJobGlanceState({
      enabled: Boolean(cfg.enabled),
      calmBackgroundJobs: cfg.calmBackgroundJobs !== false,
      inConversation,
      rightSidebarOpen: rightOpen,
      overviewCardOpen: overviewOpen,
      runningJobs,
      suppressedActive: suppressedUntilMs > nowMs,
      dismissedSig: dismissedBgJobSig,
      doneUntilMs: bgJobDoneUntilMs,
      nowMs,
    })

    if (state.sig && state.mode === 'running' && state.sig !== dismissedBgJobSig) {
      activeBgJobSig = state.sig
    } else if (state.mode === 'suppressed') {
      activeBgJobSig = '__suppressed__'
    }

    if (!state.visible) {
      hideBgJobPill()
      return
    }

    if (!bgJobPill.parentNode && document.body) {
      document.body.appendChild(bgJobPill)
    }

    const baseTop = nativePanelRect && nativePanelRect.bottom > 0
      ? Math.round(nativePanelRect.bottom + 10)
      : Math.round(readHeaderBottom() + 10)
    const rightPx = lastRightPx >= 0 ? lastRightPx : 16
    bgJobPill.style.top = `${baseTop}px`
    bgJobPill.style.right = `${rightPx}px`
    bgJobPill.setAttribute('data-state', state.mode === 'done' ? 'done' : 'running')
    bgJobPill.setAttribute('aria-label', state.mode === 'done' ? t('bgJobDoneTitle') : t('bgJobRunningTitle'))
    bgJobClose.setAttribute('aria-label', t('bgJobDismiss'))
    bgJobClose.title = t('bgJobDismiss')
    bgJobOvBtn.textContent = t('bgJobOpenOverview')
    bgJobOvBtn.hidden = cfg.overviewCardMode === 'off'
    bgJobTasksBtn.textContent = t('bgJobOpenTasks')

    if (state.mode === 'done') {
      bgJobTitle.textContent = t('bgJobDoneTitle')
      bgJobCmd.textContent = lastBgPrimaryLabel || t('bgJobFallbackDesc')
      bgJobSub.hidden = true
    } else if (state.mode === 'running') {
      bgJobTitle.textContent = state.runningCount > 1
        ? t('bgJobRunningMulti').replace('{n}', String(state.runningCount))
        : t('bgJobRunningTitle')
      bgJobCmd.textContent = state.primaryLabel || t('bgJobFallbackDesc')
      if (state.extraCount > 0) {
        bgJobSub.textContent = t('bgJobMore').replace('{n}', String(state.extraCount))
        bgJobSub.hidden = false
      } else {
        bgJobSub.hidden = true
      }
    } else {
      bgJobTitle.textContent = t('bgJobSubagentTitle')
      bgJobCmd.textContent = t('bgJobFallbackDesc')
      bgJobSub.hidden = true
    }

    if (bgJobPill.inert !== false) bgJobPill.inert = false
    bgJobPill.setAttribute('data-visible', '1')
  }

  // Integrate toggle button directly into DSH's native top-right session header bar
  const React = deps.React || null
  let disposeHeaderSlot = null
  const registerHeaderSlot = (scope) => {
    if (disposed || disposeHeaderSlot || !React || !scope) return false
    let slots = null
    try {
      slots = typeof scope.get === 'function' ? scope.get('slots') : scope.slots
    } catch {
      return false
    }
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
            strokeWidth: '1.3',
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
        if (disposed) return
        try { registerHeaderSlot(child) } catch { /* fail-open */ }
      })
    }
  } catch { /* fail-open */ }

  // Register a native right-sidebar split tab that hosts DSH's official TrajectoryView
  const noopCompleteViewRequest = () => {}

  const findTrajectoryViewEntry = (slots) => {
    if (!slots) return null
    let list = null
    try {
      if (typeof slots.entriesOfSlot === 'function') {
        list = slots.entriesOfSlot('conversation.view')
      }
    } catch { list = null }
    if (!Array.isArray(list) || !list.length) {
      try {
        if (typeof slots.entries === 'function') {
          list = slots.entries('conversation.view')
        }
      } catch { list = null }
    }
    if (!Array.isArray(list)) return null
    for (let i = 0; i < list.length; i += 1) {
      const entry = list[i]
      if (entry && entry.options && entry.options.id === 'trajectory') {
        return entry
      }
    }
    return null
  }

  const findTrajectoryImagesComponent = (slots) => {
    if (!slots) return null
    let list = null
    try {
      if (typeof slots.entriesOfSlot === 'function') {
        list = slots.entriesOfSlot('conversation.trajectory.images')
      }
    } catch { list = null }
    if (!Array.isArray(list) || !list.length) {
      try {
        if (typeof slots.entries === 'function') {
          list = slots.entries('conversation.trajectory.images')
        }
      } catch { list = null }
    }
    if (!Array.isArray(list)) return null
    const first = list[0]
    return first && first.component ? first.component : null
  }

  const createPrismTrajectoryTabBody = (h) => function PrismTrajectoryTabBody(props) {
    const {
      prismTrajectoryComponent: TrajectoryComp,
      prismSlots,
      renderSlot: _ignoredRenderSlot,
      ...rest
    } = props || {}

    if (!TrajectoryComp || typeof rest.useTrajectory !== 'function' || typeof rest.useDuration !== 'function') {
      const emptyText = createTranslator(store.get().language).t('ovTrajectoryUnavailable')
      return h(
        'div',
        { className: 'op-ov-traj-pane op-ov-traj-pane-empty' },
        h('div', { className: 'op-ov-traj-empty' }, emptyText),
      )
    }

    const safeRenderSlot = (slotKey, ownerProps) => {
      if (slotKey === 'conversation.trajectory.images') {
        const ImagesComp = findTrajectoryImagesComponent(prismSlots)
        if (!ImagesComp) return null
        return h(ImagesComp, {
          ...(ownerProps || {}),
          useSession: rest.useSession,
          sessionId: rest.sessionId,
          t: rest.t,
        })
      }
      return null
    }

    return h(
      'div',
      { className: 'op-ov-traj-pane' },
      h(TrajectoryComp, {
        ...rest,
        viewRequest: null,
        completeViewRequest: noopCompleteViewRequest,
        renderSlot: safeRenderSlot,
      }),
    )
  }

  let disposeTrajectoryTab = null
  let disposeTrajectorySlot = null
  let disposeTrajectoryInject = null

  const runDisposer = (d) => {
    if (!d) return
    try {
      if (typeof d === 'function') d()
      else if (typeof d.dispose === 'function') d.dispose()
    } catch { /* ignore */ }
  }

  const registerTrajectoryTab = (scope) => {
    if (disposed || trajectoryTabRegistered || !React || !scope) return false
    let slots = null
    let sidebarRightTabs = null
    try {
      slots = typeof scope.get === 'function' ? scope.get('slots') : scope.slots
      sidebarRightTabs = typeof scope.get === 'function' ? scope.get('sidebarRightTabs') : scope.sidebarRightTabs
    } catch {
      return false
    }
    if (
      !slots ||
      typeof slots.register !== 'function' ||
      typeof slots.inject !== 'function' ||
      !sidebarRightTabs ||
      typeof sidebarRightTabs.register !== 'function'
    ) {
      return false
    }

    const h = React.createElement
    const PrismTrajectoryTabBody = createPrismTrajectoryTabBody(h)
    let tabDisposer = null
    let slotDisposer = null
    try {
      tabDisposer = sidebarRightTabs.register({
        id: OV_TRAJECTORY_TAB_ID,
        kind: OV_TRAJECTORY_TAB_KIND,
        multiple: false,
        title: () => createTranslator(store.get().language).t('ovTrajectory'),
      })
      slotDisposer = slots.inject('sidebar.right.pane.tab', () => slots.register({
        name: 'sidebar.right.pane.tab',
        key: OV_TRAJECTORY_TAB_ID,
        locale: 'trajectory',
        inject: (sessionId) => {
          const entry = findTrajectoryViewEntry(slots)
          const injected = resolveTrajectoryEntryInject(entry, sessionId)
          return {
            ...injected,
            prismTrajectoryComponent: entry?.component || null,
            prismSlots: slots,
          }
        },
      }, PrismTrajectoryTabBody))
    } catch {
      runDisposer(slotDisposer)
      runDisposer(tabDisposer)
      return false
    }

    disposeTrajectoryTab = tabDisposer
    disposeTrajectorySlot = slotDisposer
    trajectoryTabRegistered = true
    return true
  }

  try {
    if (!registerTrajectoryTab(ctx) && ctx && typeof ctx.inject === 'function') {
      disposeTrajectoryInject = ctx.inject(['slots', 'sidebarRightTabs'], (child) => {
        if (disposed) return
        try { registerTrajectoryTab(child) } catch { /* fail-open */ }
      })
    }
  } catch { /* fail-open */ }

  const readRightSidebarOpen = () => {
    try {
      // Check DSH's reactive sidebarRight state first so synchronous openTabs notifications
      // (fired before React commits `[data-sidebar-right-open]`) never flash the Overview card.
      const sr = getService('sidebarRight')
      if (typeof sr?.isExpanded === 'function' && sr.isExpanded()) return true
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
    } catch { /* ignore */ }
    return false
  }

  // DSH 0.3.0+ ships a native top-right floating/docked Session Panel (`[data-session-panel]`).
  // Track its live bounding box so Prism keeps the header toggle accessible and stacks cleanly below it when opened.
  const readNativeSessionPanelRect = () => {
    try {
      for (const el of document.querySelectorAll('[data-session-panel]')) {
        if (el.getAttribute && el.getAttribute('data-session-panel-motion') === 'exit') continue
        if (!ovIsElementVisible(el)) continue
        const rect = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null
        if (rect && rect.width > 0 && rect.height > 0) return rect
        return { left: 0, top: 0, right: 0, bottom: 0, width: 1, height: 1 }
      }
    } catch { /* ignore */ }
    return null
  }
  const readNativeSessionPanelOpen = () => Boolean(readNativeSessionPanelRect())

  const readActiveSessionId = () => prismSessionId(ctx)

  const detectInConversation = (activeSessionId) => {
    if (hasVisibleGlobalPanel(document)) return false
    if (activeSessionId) return true
    try {
      const composer = document.querySelector('[data-composer-card], [contenteditable="true"], textarea')
      return Boolean(composer && ovIsElementVisible(composer))
    } catch {
      return false
    }
  }

  const SUBAGENT_BADGE_RE = /(\d+)\s*(?:个子智能体|subagents?)/i
  const scanDomSubagentBadge = () => {
    try {
      const candidates = document.querySelectorAll('header button, header span, [class*="header"] button, [class*="topBar"] button')
      for (const el of candidates) {
        const txt = String(el.textContent || '').trim()
        if (!txt || txt.length > 40) continue
        const m = SUBAGENT_BADGE_RE.exec(txt)
        if (!m) continue
        if (ovIsElementVisible(el)) return Number(m[1]) || 0
      }
    } catch { /* ignore */ }
    return 0
  }

  const nodeIds = new WeakMap()
  let nextId = 0
  const extractDomArtifact = (node, activeSessionId) => {
    if (!node || !ovIsElementVisible(node) || !prismOwnsNode(node, activeSessionId)
      || node.closest?.('[hidden],[inert],[aria-hidden="true"],[role="dialog"],[data-changed-files]')) {
      return null
    }
    const heading = node.querySelector?.('h1, h2, h3, h4, strong, [class*="title"]')
    const rawLabel = String(heading?.textContent || node.getAttribute?.('aria-label') || node.textContent || '').trim()
    const label = rawLabel.split('\n')[0].trim()
    if (!label || isEditSummaryLabel(label)) return null
    // Titles are display text only. Never collapse unnamed nodes by text.
    const id = node.getAttribute?.('data-artifact-id') || node.getAttribute?.('data-document-id')
    if (!id && !nodeIds.has(node)) nodeIds.set(node, ++nextId)
    const key = JSON.stringify([activeSessionId, id ? 'doc' : 'node', id || nodeIds.get(node)])
    const path = activeSessionId ? explicitPrismPath(node.getAttribute?.('data-file-path')) : ''
    return { key, label, kind: 'dom', node, path, docId: id || '' }
  }

  const scanTabArtifacts = (activeSessionId, seenKeys = new Set()) => {
    const results = []
    try {
      const sr = getService('sidebarRight')
      const openTabs = typeof sr?.openTabs?.getSnapshot === 'function' ? sr.openTabs.getSnapshot() : null
      if (Array.isArray(openTabs)) {
        const activeId = activeSessionId === undefined || activeSessionId === null ? '' : String(activeSessionId)
        const scope = nativeSessionScope(getService, activeId)
        for (const tab of openTabs) {
          if (!tab?.tabId || (tab.sessionId !== undefined && tab.sessionId !== null && String(tab.sessionId) !== activeId)) continue
          if (tab.kind === 'subagent' || tab.kind === 'terminal' || tab.kind === 'changes-review' || tab.kind === OV_TRAJECTORY_TAB_KIND) continue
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

  const scanArtifacts = (activeSessionId) => {
    const results = []
    const seenKeys = new Set()

    // 1. Live DSH plan / artifact / deliverable DOM cards in current conversation
    // Exclude `[data-changed-files]` edit-count summary bars (`已编辑 N 个文件`) so only
    // genuine artifact/plan/presented document cards appear in Artifacts.
    try {
      const nodes = document.querySelectorAll('[data-plan-card], [data-plan-artifacts] button, [data-presented-file], [data-testid*="artifact-card"], [class*="planCard"]')
      for (const node of nodes) {
        const item = extractDomArtifact(node, activeSessionId)
        if (!item || seenKeys.has(item.key)) continue
        seenKeys.add(item.key)
        results.push(item)
      }
    } catch { /* ignore */ }

    // 2. Open right-sidebar tabs bound to the active session (files/diffs/previews)
    for (const tabItem of scanTabArtifacts(activeSessionId, seenKeys)) {
      results.push(tabItem)
    }

    return results
  }

  const resolveArtifact = (art, session) => {
    if (disposed || !art || session !== readActiveSessionId()) return null
    if (art.kind === 'tab') {
      return scanTabArtifacts(session).find(x => x.key === art.key && x.label === art.label && x.path === art.path) || null
    }
    if (art.kind === 'dom') {
      if (art.node && art.node.isConnected) {
        const direct = extractDomArtifact(art.node, session)
        if (direct && direct.key === art.key && direct.label === art.label && direct.path === art.path) {
          return direct
        }
        if (!art.docId) return null
      }
      if (art.docId) {
        try {
          const candidates = document.querySelectorAll('[data-artifact-id], [data-document-id]')
          for (const node of candidates) {
            const id = node.getAttribute?.('data-artifact-id') || node.getAttribute?.('data-document-id')
            if (id !== art.docId) continue
            const item = extractDomArtifact(node, session)
            if (item && item.key === art.key && item.label === art.label && item.path === art.path) return item
          }
        } catch { /* ignore */ }
        return null
      }
      return null
    }
    return scanArtifacts(session).find(x => x.key === art.key && x.label === art.label && x.path === art.path) || null
  }
  const activateArtifact = (art, session, preResolved = false) => {
    const current = preResolved ? (disposed || session !== readActiveSessionId() ? null : art) : resolveArtifact(art, session)
    if (!current) { render(); return }
    if (current.kind === 'dom') {
      deps.reading?.remember(current.node)
      current.node.scrollIntoView?.({ behavior: 'instant', block: 'center' })
    } else {
      try { getService('sidebarRight')?.focus?.(current.tabId) } catch { /* tab just closed */ }
    }
  }
  const picker = createArtifactPicker({
    read: readActiveSessionId, scan: scanArtifacts, resolve: resolveArtifact,
    activate: (fresh, session) => activateArtifact(fresh, session, true),
    store,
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
      const vw = typeof window !== 'undefined' ? (window.innerWidth || 1280) : 1280
      const vh = typeof window !== 'undefined' ? (window.innerHeight || 900) : 900
      const nodes = document.querySelectorAll([
        '[data-session-panel]:not([data-session-panel-motion="exit"])',
        '[data-dsh-plugin-panel]',
        '[data-dsh-floating-panel]',
        '[data-dsh-modal]',
        // DSH 0.3.0 keeps [data-sidebar-right-panel] mounted with full width even when collapsed;
        // only treat it as an occluder when explicitly expanded.
        '[data-sidebar-right-panel][data-sidebar-right-open]:not([data-sidebar-right-open="false"])',
        '[role="dialog"]',
      ].join(','))
      for (const el of nodes) {
        if (el === card || card.contains?.(el) || !ovIsElementVisible(el)) continue
        if (el.getAttribute?.('aria-hidden') === 'true') continue
        const rect = el.getBoundingClientRect?.()
        if (!rect || rect.width < 120 || rect.height < 48 || rect.top > vh * 0.78) continue
        // Ignore offscreen / translated-away drawers (e.g. collapsed right panels shifted past viewport)
        if (rect.left >= vw - 4 || rect.right <= 4) continue
        if (rect.right < vw * 0.52) continue
        result.push({ left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom })
      }
    } catch { /* ignore */ }
    return result
  }

  const syncTopOffset = (force = false, nativePanelRect = null) => {
    if (!force && !needTopSync) return
    needTopSync = false
    const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1280
    const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 900
    const cardRect = card.getBoundingClientRect?.()
    let placement = null
    // When DSH 0.3.0's native Session Panel is open and the user opened Prism's Overview Card,
    // stack neatly directly beneath the native panel so both remain usable with zero overlap.
    if (nativePanelRect && nativePanelRect.bottom > 0) {
      const belowTop = Math.round(nativePanelRect.bottom + 10)
      const rightEdge = Math.max(14, Math.round(viewportWidth - (nativePanelRect.right || (viewportWidth - 14))))
      const availHeight = viewportHeight - belowTop - 28
      if (availHeight >= 160) {
        placement = {
          hidden: false,
          placement: 'below-native-panel',
          top: belowTop,
          right: Math.min(28, rightEdge),
        }
      }
    }
    if (!placement) {
      placement = computeOverviewCardPlacement({
        viewportWidth,
        viewportHeight,
        cardWidth: card.offsetWidth || cardRect?.width || 260,
        cardHeight: cardRect?.height || 420,
        headerBottom: readHeaderBottom(),
        occluders: readTopRightOccluders(),
      })
    }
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
      cardHoverRect = null
      cardHoverRectAt = 0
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

    const calmBgOn = cfg.calmBackgroundJobs !== false
    if (!cfg.enabled || (cfg.overviewCardMode === 'off' && !calmBgOn) || document.hidden) {
      picker.sync()
      if (pollTimer) clearInterval(pollTimer)
      clearLayoutPush()
      pollTimer = null
      syncJobWatcher(null, false)
      setCardVisible(false)
      hideBgJobPill()
      publishHeaderSnap({ showButton: false, open: false, running: false, totalCount: 0, label: t('ovToggleOpen') })
      return
    }
    syncSidebarPanelObserver()
    if (!pollTimer) {
      pollTimer = setInterval(() => {
        if (disposed || document.hidden) return
        if (winBlurred) {
          try { if (typeof document.hasFocus === 'function' && document.hasFocus()) winBlurred = false } catch { /* ignore */ }
        }
        if (!winBlurred) render()
      }, 2000)
    }
    const activeSessionId = readActiveSessionId()
    const guardOutcome = checkAutoTaskSidebarGuard(cfg, activeSessionId)
    const rightOpen = guardOutcome.rightOpen
    const nativePanelRect = readNativeSessionPanelRect()
    const nativePanelOpen = Boolean(nativePanelRect)
    const nativePanelChanged = nativePanelOpen !== lastNativePanelOpen
    lastNativePanelOpen = nativePanelOpen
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
      userPinnedOpen = false
      subUserToggled = false
      taskUserToggled = false
      subExpanded = false
      taskExpanded = false
      artExpanded = true
      if (sessionChanged) {
        dismissedBgJobSig = ''
        activeBgJobSig = ''
        lastBgRunningCount = 0
        lastBgPrimaryLabel = ''
        bgJobDoneUntilMs = 0
        suppressedUntilMs = 0
      }
      setAccordionState(secSubagents, false, false)
      setAccordionState(secTasks, false, false)
      setAccordionState(secArtifacts, true, false)
      closeCustomizeMenu()
      collapsed = shouldStartOverviewCollapsed(cfg.overviewCardMode)
      card.setAttribute('data-collapsed', collapsed ? '1' : '0')
      headBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true')
    }

    if (subData.runningCount > 0 && !subUserToggled && !subExpanded) {
      subExpanded = true
      setAccordionState(secSubagents, true, false)
    }
    if (jobData.runningCount > 0 && !taskUserToggled && !taskExpanded) {
      taskExpanded = true
      setAccordionState(secTasks, true, false)
    }

    // Keep plain chats quiet (collapsed until opened from header toggle), without requiring Session Outline.
    // Never auto-pop the card open in `auto` mode just because a right-sidebar tab or item count changed.
    const quiet = cfg.overviewCardMode === 'auto' &&
      !artifactCount && !subagentCount && !taskCount && !!document.querySelector('[data-user-message],[data-message-bubble],[data-message-role="user"],[data-role="user"],[data-chat-flow-kind="user"],[data-chat-turn]')
    if (quiet && (!outlineOnly || sessionChanged) && !userPinnedOpen) {
      collapsed = true
      card.setAttribute('data-collapsed', '1')
      headBtn.setAttribute('aria-expanded', 'false')
    }
    outlineOnly = quiet
    const baseEligible = shouldShowOverviewCard({
      enabled: cfg.enabled,
      mode: quiet ? 'always' : cfg.overviewCardMode || 'auto',
      rightSidebarOpen: rightOpen,
      nativeSessionPanelOpen: false,
      viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 1280,
      inConversation,
      subagentCount,
      taskCount,
      artifactCount,
    })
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
    const allowStackWithNative = baseEligible && nativePanelOpen && (userPinnedOpen || cfg.overviewCardMode === 'always')
    const isRunning = Boolean(activeRow?.running) || subData.runningCount > 0 || jobData.runningCount > 0
    const totalCount = subagentCount + taskCount + artifactCount

    syncJobWatcher(activeSessionId, eligible || allowStackWithNative || (calmBgOn && inConversation))
    if (!eligible && !allowStackWithNative) {
      setCardVisible(false)
      syncBgJobPill({
        cfg,
        t,
        inConversation,
        rightOpen,
        overviewOpen: false,
        jobData,
        nativePanelRect: nativePanelOpen ? nativePanelRect : null,
      })
      // Keep the native topbar toggle button accessible when only DSH's Session Panel is occupying top-right.
      const keepToggleForNative = baseEligible && nativePanelOpen
      if (keepToggleForNative) collapsed = true
      publishHeaderSnap({
        showButton: keepToggleForNative,
        open: false,
        running: keepToggleForNative ? isRunning : false,
        totalCount: keepToggleForNative ? totalCount : 0,
        label: t('ovToggleOpen'),
      })
      return
    }

    let pushPx = 0
    if (!collapsed) {
      const placement = syncTopOffset(
        sessionChanged || !wantsCardVisible || nativePanelOpen || nativePanelChanged,
        nativePanelOpen ? nativePanelRect : null,
      )
      if (!placement?.hidden && shouldPushOverviewLayout({
        enabled: cfg.enabled,
        pushEnabled: cfg.overviewLayoutPush !== false,
        cardOpen: true,
        nativePanelOpen,
        rightSidebarOpen: rightOpen,
        viewportWidth: window.innerWidth,
      })) {
        pushPx = measureOverviewPushPadding()
      } else {
        watchPushTarget(null)
      }
      if (placement?.hidden || pushPx === null) {
        setCardVisible(false)
        // Never hide the header toggle just because the floating card yielded to a temporary corner surface.
        publishHeaderSnap({
          showButton: baseEligible && pushPx !== null,
          open: false,
          running: baseEligible ? isRunning : false,
          totalCount: baseEligible ? totalCount : 0,
          label: t('ovToggleOpen'),
        })
        return
      }
    }

    card.setAttribute('data-running', isRunning ? '1' : '0')
    const isOpen = !collapsed
    syncBgJobPill({
      cfg,
      t,
      inConversation,
      rightOpen,
      overviewOpen: isOpen,
      jobData,
      nativePanelRect: nativePanelOpen ? nativePanelRect : null,
    })

    publishHeaderSnap({
      showButton: true,
      open: isOpen,
      running: isRunning,
      totalCount,
      label: isOpen ? t('ovToggleClose') : t('ovToggleOpen'),
    })

    setCardVisible(isOpen, sessionChanged)
    if (isOpen) syncLayoutPush(pushPx, !lastPushOpen)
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

    // Labels (matches Antigravity Overview card: Review / Files / Terminal / Browser / Plugins)
    titleSpan.textContent = t('ovTitle')
    menuBtn.setAttribute('aria-label', t('ovCustomize'))
    if (menuOpen && menuBtn.title !== t('ovCustomize')) closeCustomizeMenu(true)
    menuBtn.title = t('ovCustomize')
    pillCount.textContent = String(totalCount)
    pillCount.setAttribute('data-nonzero', totalCount > 0 ? '1' : '0')
    rowReview.lbl.textContent = t('ovReview')
    rowFiles.lbl.textContent = t('ovFiles')
    rowTerminal.lbl.textContent = t('ovTerminal')
    rowBrowser.lbl.textContent = t('ovBrowser')
    rowPlugins.lbl.textContent = t('ovPlugins')
    rowOutline.lbl.textContent = t('turnOutline')
    rowReview.btn.hidden = hiddenSections.has('review')
    rowFiles.btn.hidden = hiddenSections.has('files')
    rowTerminal.btn.hidden = hiddenSections.has('terminal')
    rowBrowser.btn.hidden = hiddenSections.has('browser')
    rowPlugins.btn.hidden = hiddenSections.has('plugins')
    rowOutline.btn.hidden = true
    const anyQuickVisible = !rowReview.btn.hidden || !rowFiles.btn.hidden || !rowTerminal.btn.hidden || !rowBrowser.btn.hidden || !rowPlugins.btn.hidden
    actionsGroup.hidden = !anyQuickVisible

    secSubagents.lbl.textContent = t('ovSubagents')
    secSubagents.count.textContent = String(subagentCount)
    secSubagents.btn.setAttribute('data-sec-running', subData.runningCount > 0 ? '1' : '0')
    divSubagents.hidden = secSubagents.wrap.hidden = subagentCount === 0 || hiddenSections.has('subagents')

    secTasks.lbl.textContent = t('ovTasks')
    secTasks.count.textContent = String(taskCount)
    secTasks.btn.setAttribute('data-sec-running', jobData.runningCount > 0 ? '1' : '0')
    divTasks.hidden = secTasks.wrap.hidden = taskCount === 0 || hiddenSections.has('tasks')

    secArtifacts.lbl.textContent = t('ovArtifacts')
    secArtifacts.count.textContent = String(artifactCount)
    divArtifacts.hidden = secArtifacts.wrap.hidden = artifactCount === 0 || hiddenSections.has('artifacts')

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
        const st = String(job.status || '').toLowerCase()
        const icoKey = job.running
          ? 'terminal'
          : (st === 'failed' || st === 'killed' || st === 'stopped' || st === 'error' ? 'taskFailed' : 'terminal')
        const ico = ovCreateSvgIcon(OV_ICONS[icoKey], 'op-ov-ico', 13)
        const txt = document.createElement('span')
        txt.className = 'op-ov-item-text'
        txt.textContent = job.label
        rowBtn.appendChild(ico)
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
        const ico = ovCreateSvgIcon(OV_ICONS[pickArtifactIconKey(art)])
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

  // Event-driven subscriptions (leading+trailing throttle on high-frequency streaming list/job updates)
  let renderRaf = 0
  let throttledRenderTimer = null
  let lastStreamRenderAt = 0
  let winBlurred = false
  const STREAM_RENDER_THROTTLE_MS = 260
  const scheduleRender = () => {
    if (disposed) return
    if (typeof requestAnimationFrame === 'function') {
      if (!renderRaf) {
        renderRaf = requestAnimationFrame(() => {
          renderRaf = 0
          lastStreamRenderAt = Date.now()
          if (!disposed) render()
        })
      }
    } else {
      lastStreamRenderAt = Date.now()
      render()
    }
  }
  const scheduleThrottledRender = () => {
    if (disposed) return
    const elapsed = Date.now() - lastStreamRenderAt
    if (elapsed >= STREAM_RENDER_THROTTLE_MS) {
      if (throttledRenderTimer) {
        clearTimeout(throttledRenderTimer)
        throttledRenderTimer = null
      }
      scheduleRender()
      return
    }
    if (!throttledRenderTimer) {
      throttledRenderTimer = setTimeout(() => {
        throttledRenderTimer = null
        if (!disposed) scheduleRender()
      }, Math.max(16, STREAM_RENDER_THROTTLE_MS - elapsed))
    }
  }

  const unsubs = []
  unsubs.push(store.subscribe(() => render()))

  try {
    const sessSvc = getService('sessions')
    if (typeof sessSvc?.list?.subscribe === 'function') {
      unsubs.push(sessSvc.list.subscribe(() => scheduleThrottledRender()))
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
      unsubs.push(jobsSvc.state.subscribe(() => scheduleThrottledRender()))
    }
  } catch { /* ignore */ }

  const onResize = () => {
    needTopSync = true
    cardHoverRect = null
    scheduleRender()
  }
  const onVis = () => {
    if (document.hidden) onPointerLeave()
    else if (winBlurred) {
      try { if (typeof document.hasFocus === 'function' && document.hasFocus()) winBlurred = false } catch { /* ignore */ }
    }
    render()
  }
  const onWinBlur = () => {
    winBlurred = true
    closeCustomizeMenu()
    onPointerLeave()
  }
  const onWinFocus = () => {
    winBlurred = false
    if (!disposed && !document.hidden) scheduleRender()
  }
  window.addEventListener('resize', onResize, { passive: true })
  window.addEventListener('blur', onWinBlur)
  window.addEventListener('focus', onWinFocus, { passive: true })
  document.addEventListener('visibilitychange', onVis)

  render()

  return {
    refresh: render,
    toggle: toggleCollapsed,
    getHeaderState: () => headerSnap,
    dispose() {
      if (disposed) return
      disposed = true
      if (pollTimer) { clearInterval(pollTimer); pollTimer = null }
      if (renderRaf && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(renderRaf); renderRaf = 0 }
      if (throttledRenderTimer) { clearTimeout(throttledRenderTimer); throttledRenderTimer = null }
      if (cardHoverRaf && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(cardHoverRaf); cardHoverRaf = 0 }
      if (revealRafId && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(revealRafId); revealRafId = 0 }
      if (bgJobDoneTimer) { clearTimeout(bgJobDoneTimer); bgJobDoneTimer = null }
      if (suppressedClearTimer) { clearTimeout(suppressedClearTimer); suppressedClearTimer = null }
      for (const tid of secAnimTimers) clearTimeout(tid)
      secAnimTimers.clear()
      if (srPanelObserver) {
        try { srPanelObserver.disconnect() } catch { /* ignore */ }
        srPanelObserver = null
      }
      srPanelObservedEl = null
      if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
        document.removeEventListener('pointerdown', onManualSidebarPointer, true)
        document.removeEventListener('keydown', onManualSidebarKey, true)
        document.removeEventListener('visibilitychange', onVis)
      }
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('focus', onWinFocus)
        window.removeEventListener('resize', onResize)
        window.removeEventListener('blur', onWinBlur)
      }
      try { closeCustomizeMenu() } catch { /* ignore */ }
      try {
        if (typeof picker.dispose === 'function') picker.dispose()
        else picker.close()
      } catch { /* ignore */ }
      clearLayoutPush()
      if (disposeHeaderSlot) {
        runDisposer(disposeHeaderSlot)
        disposeHeaderSlot = null
      }
      if (disposeHeaderInject) {
        runDisposer(disposeHeaderInject)
        disposeHeaderInject = null
      }
      if (disposeTrajectorySlot) {
        runDisposer(disposeTrajectorySlot)
        disposeTrajectorySlot = null
      }
      if (disposeTrajectoryTab) {
        runDisposer(disposeTrajectoryTab)
        disposeTrajectoryTab = null
      }
      if (disposeTrajectoryInject) {
        runDisposer(disposeTrajectoryInject)
        disposeTrajectoryInject = null
      }
      trajectoryTabRegistered = false
      headerListeners.clear()
      if (typeof releaseJobWatch === 'function') {
        try { releaseJobWatch() } catch { /* ignore */ }
        releaseJobWatch = null
      }
      card.removeEventListener('pointerenter', onPointerEnter)
      card.removeEventListener('pointermove', onPointerMove)
      card.removeEventListener('pointerleave', onPointerLeave)
      card.removeEventListener('pointercancel', onPointerLeave)
      for (const u of unsubs) {
        try { if (typeof u === 'function') u() } catch { /* ignore */ }
      }
      try {
        if (card.parentNode) card.parentNode.removeChild(card)
      } catch { /* ignore */ }
      try {
        if (bgJobPill.parentNode) bgJobPill.parentNode.removeChild(bgJobPill)
      } catch { /* ignore */ }
    },
  }
}
