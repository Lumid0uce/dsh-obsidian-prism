import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { DEFAULT_CONFIG, normalizeConfig } from '../src/shared/config-schema.js'
import {
  shouldSuppressAutoTaskSidebar,
  computeBgJobGlanceState,
  createOverviewCardController,
} from '../src/client/features/overview-card.js'

const require = createRequire(import.meta.url)
let JSDOM
try { ({ JSDOM } = require('jsdom')) } catch { /* optional dev dependency */ }
const domTest = (name, fn) => test(name, { skip: !JSDOM && 'jsdom not installed' }, fn)

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

test('calmBackgroundJobs defaults to true in CONFIG_SCHEMA and normalizes cleanly', () => {
  assert.equal(DEFAULT_CONFIG.calmBackgroundJobs, true)
  assert.equal(normalizeConfig({ calmBackgroundJobs: false }).calmBackgroundJobs, false)
  assert.equal(normalizeConfig({}).calmBackgroundJobs, true)
})

test('shouldSuppressAutoTaskSidebar blocks unsolicited subagent drawer auto-pops while preserving every manual open', () => {
  const now = 10_000
  // Unsolicited background transition collapsed -> expanded onto `subagent`
  assert.equal(shouldSuppressAutoTaskSidebar({
    enabled: true,
    calmBackgroundJobs: true,
    sessionChanged: false,
    prevExpanded: false,
    nowExpanded: true,
    activeTabKind: 'subagent',
    nowMs: now,
    lastSidebarGestureAt: now - 3000,
    manualOpenUntilMs: 0,
  }), true)

  // Manual click on sidebar/header/overview within 850ms MUST NOT be suppressed
  assert.equal(shouldSuppressAutoTaskSidebar({
    enabled: true,
    calmBackgroundJobs: true,
    sessionChanged: false,
    prevExpanded: false,
    nowExpanded: true,
    activeTabKind: 'subagent',
    nowMs: now,
    lastSidebarGestureAt: now - 150,
  }), false)

  // Explicit open from Prism Overview / Glance Pill MUST NOT be suppressed
  assert.equal(shouldSuppressAutoTaskSidebar({
    enabled: true,
    calmBackgroundJobs: true,
    sessionChanged: false,
    prevExpanded: false,
    nowExpanded: true,
    activeTabKind: 'subagent',
    nowMs: now,
    manualOpenUntilMs: now + 1000,
  }), false)

  // Non-subagent tabs (file preview, terminal, diff review, files) MUST NOT be suppressed
  for (const kind of ['documentpreview', 'files', 'terminal', 'changes-review', 'browser', '']) {
    assert.equal(shouldSuppressAutoTaskSidebar({
      enabled: true,
      calmBackgroundJobs: true,
      prevExpanded: false,
      nowExpanded: true,
      activeTabKind: kind,
      nowMs: now,
    }), false, `Tab kind "${kind}" must never be suppressed`)
  }

  // Initial mount (prevExpanded=null), already open (prevExpanded=true), session switch, or disabled setting
  assert.equal(shouldSuppressAutoTaskSidebar({ prevExpanded: null, nowExpanded: true, activeTabKind: 'subagent', nowMs: now }), false)
  assert.equal(shouldSuppressAutoTaskSidebar({ prevExpanded: true, nowExpanded: true, activeTabKind: 'subagent', nowMs: now }), false)
  assert.equal(shouldSuppressAutoTaskSidebar({ sessionChanged: true, prevExpanded: false, nowExpanded: true, activeTabKind: 'subagent', nowMs: now }), false)
  assert.equal(shouldSuppressAutoTaskSidebar({ calmBackgroundJobs: false, prevExpanded: false, nowExpanded: true, activeTabKind: 'subagent', nowMs: now }), false)
})

test('computeBgJobGlanceState handles running commands, dismiss-until-new-job, suppressed auto-pop, completion fade, and yield', () => {
  const j1 = { id: 'job-1', label: 'python probe_showstart.py', running: true }
  const j2 = { id: 'job-2', label: 'npm run build', running: true }

  const one = computeBgJobGlanceState({
    inConversation: true,
    runningJobs: [j1],
  })
  assert.equal(one.visible, true)
  assert.equal(one.mode, 'running')
  assert.equal(one.runningCount, 1)
  assert.equal(one.primaryLabel, 'python probe_showstart.py')
  assert.equal(one.extraCount, 0)

  // Dismissing current job signature hides the pill
  const dismissed = computeBgJobGlanceState({
    inConversation: true,
    runningJobs: [j1],
    dismissedSig: one.sig,
  })
  assert.equal(dismissed.visible, false)

  // A new concurrent job changes signature and wakes the glance pill cleanly
  const two = computeBgJobGlanceState({
    inConversation: true,
    runningJobs: [j1, j2],
    dismissedSig: one.sig,
  })
  assert.equal(two.visible, true)
  assert.equal(two.runningCount, 2)
  assert.equal(two.extraCount, 1)

  // Yields whenever Overview Card or Right Sidebar is already open
  assert.equal(computeBgJobGlanceState({ inConversation: true, runningJobs: [j1], overviewCardOpen: true }).visible, false)
  assert.equal(computeBgJobGlanceState({ inConversation: true, runningJobs: [j1], rightSidebarOpen: true }).visible, false)

  // Completion fade shows briefly until doneUntilMs expires
  assert.equal(computeBgJobGlanceState({ inConversation: true, doneUntilMs: 5000, nowMs: 4000 }).mode, 'done')
  assert.equal(computeBgJobGlanceState({ inConversation: true, doneUntilMs: 5000, nowMs: 5500 }).visible, false)
})

domTest('createOverviewCardController suppresses unsolicited Task Manager auto-pop, shows calm glance pill, allows explicit open, and disposes cleanly', async () => {
  const dom = new JSDOM(`<!doctype html><body>
    <header style="height:48px"></header>
    <div data-conversation-content data-conversation-session="sess-bg">
      <div data-composer-card></div>
    </div>
    <div data-sidebar-right-panel></div>
  </body>`, { url: 'https://example.invalid/' })

  const prevDoc = globalThis.document
  const prevWin = globalThis.window
  const prevRaf = globalThis.requestAnimationFrame
  const prevCaf = globalThis.cancelAnimationFrame
  const prevMO = globalThis.MutationObserver
  globalThis.document = dom.window.document
  globalThis.window = dom.window
  Object.defineProperty(dom.window.document, 'hidden', { configurable: true, value: false })
  globalThis.requestAnimationFrame = (cb) => { cb(Date.now()); return 1 }
  globalThis.cancelAnimationFrame = () => {}
  globalThis.MutationObserver = dom.window.MutationObserver

  let ctrl = null
  try {
    let srExpanded = false
    let srActiveKind = ''
    let toggleCalls = 0
    let openTabCalls = 0
    const openTabSubs = new Set()
    const jobSubs = new Set()
    let jobRows = []

    const sidebarRight = {
      mounted: { getSnapshot: () => 'sess-bg', subscribe: () => () => {} },
      openTabs: {
        getSnapshot: () => (srActiveKind ? [{ tabId: 'tab-sub', kind: srActiveKind, sessionId: 'sess-bg', title: '任务管理' }] : []),
        subscribe: (fn) => { openTabSubs.add(fn); return () => openTabSubs.delete(fn) },
      },
      isExpanded: () => srExpanded,
      active: () => (srActiveKind ? { id: 'tab-sub', kind: srActiveKind } : undefined),
      toggleExpanded: () => {
        toggleCalls += 1
        srExpanded = !srExpanded
      },
      openTab: (kind) => {
        openTabCalls += 1
        srActiveKind = kind
        srExpanded = true
        for (const fn of openTabSubs) fn()
      },
    }
    const jobs = {
      state: {
        getSnapshot: () => ({ rows: { 'sess-bg': jobRows } }),
        subscribe: (fn) => { jobSubs.add(fn); return () => jobSubs.delete(fn) },
      },
      watchRows: () => () => {},
    }
    const sessions = {
      list: {
        getSnapshot: () => ({ byId: { 'sess-bg': { id: 'sess-bg', running: true } } }),
        subscribe: () => () => {},
      },
    }
    const ctx = {
      get(name) {
        if (name === 'sidebarRight') return sidebarRight
        if (name === 'jobs') return jobs
        if (name === 'sessions') return sessions
        return undefined
      },
    }

    const cfg = normalizeConfig({ language: 'zh-CN', enabled: true, overviewCardMode: 'auto', calmBackgroundJobs: true })
    const store = { get: () => cfg, subscribe: () => () => {} }
    ctrl = createOverviewCardController(store, ctx)

    // Initially no background jobs and pill is not mounted in DOM
    assert.equal(dom.window.document.getElementById('dsh-prism-bg-job-pill'), null)

    // Simulate dsh-better-sidebar auto-opening `任务管理` on a new background command with NO user click
    jobRows = [{ id: 'j-1', owner: 'sess-bg', status: 'running', command: 'python scripts/probe_showstart.py' }]
    srActiveKind = 'subagent'
    srExpanded = true
    for (const fn of openTabSubs) fn()

    assert.equal(toggleCalls, 1, 'Unsolicited Task Manager auto-pop must be collapsed immediately')
    assert.equal(srExpanded, false, 'Right sidebar must return to collapsed state')

    const pill = dom.window.document.getElementById('dsh-prism-bg-job-pill')
    assert.ok(pill, 'Calm background job glance pill must mount')
    assert.equal(pill.getAttribute('data-visible'), '1')
    assert.equal(pill.getAttribute('data-state'), 'running')
    assert.match(pill.textContent, /后台正在执行命令/)
    assert.match(pill.textContent, /python scripts\/probe_showstart\.py/)

    // Clicking the pill's explicit `任务管理` button opens the sidebar AND is NOT suppressed
    const tasksBtn = pill.querySelector('.op-bgjob-btn-tasks')
    assert.ok(tasksBtn)
    tasksBtn.click()
    assert.equal(openTabCalls, 1)
    assert.equal(srExpanded, true, 'Manual click on Tasks button must keep right sidebar open')
    assert.equal(toggleCalls, 1, 'Manual open must not trigger suppression toggle')
    assert.equal(pill.getAttribute('data-visible'), '0', 'Glance pill yields once user opens right sidebar')

    // Lossless teardown removes both cards from DOM
    ctrl.dispose()
    ctrl = null
    assert.equal(dom.window.document.getElementById('dsh-prism-bg-job-pill'), null)
    assert.equal(dom.window.document.getElementById('dsh-prism-overview-card'), null)
  } finally {
    try { ctrl?.dispose() } catch { /* ignore */ }
    globalThis.document = prevDoc
    globalThis.window = prevWin
    globalThis.requestAnimationFrame = prevRaf
    globalThis.cancelAnimationFrame = prevCaf
    globalThis.MutationObserver = prevMO
    dom.window.close()
  }
})

test('static CSS contracts: #dsh-prism-bg-job-pill stays :has()-free, consumes unified glass tokens, and aligns with wallpaper & controls', () => {
  const ovCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/overview-card.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const wpCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/wallpaper-optics.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const ctrlCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/controls.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

  assert.equal(ovCss.includes(':has('), false)
  assert.match(ovCss, /#dsh-prism-bg-job-pill\s*\{[^}]*backdrop-filter:\s*var\(--op-blur-float/)
  assert.match(ovCss, /#dsh-prism-bg-job-pill\s+\.op-bgjob-dot\s*\{[^}]*corner-shape:\s*round\s*!important/)
  assert.match(ovCss, /html\[data-dsh-prism-dock-open="1"\]\s+#dsh-prism-overview-card,\s*html\[data-dsh-prism-dock-open="1"\]\s+#dsh-prism-bg-job-pill/)
  assert.ok(wpCss.includes('#dsh-prism-bg-job-pill'))
  assert.ok(ctrlCss.includes('.op-bgjob-btn'))
  assert.ok(ctrlCss.includes('.op-bgjob-close'))
})
