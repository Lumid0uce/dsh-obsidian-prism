import test from 'node:test'
import assert from 'node:assert/strict'
import {
  formatCompactTokens,
  pickBookEquivalent,
  extractSessionMetrics,
  aggregateAllSessions,
  findNativeFooterStrip,
  parseComposerStatusFallback,
} from '../src/client/features/session-telemetry.js'
import { createWaterVialPhysics, mountPhysicalWaterVial } from '../src/client/features/vial-core.js'

test('formatCompactTokens and pickBookEquivalent format cleanly in zh-CN and en', () => {
  assert.equal(formatCompactTokens(640), '640')
  assert.equal(formatCompactTokens(34400), '34.4k')
  assert.equal(formatCompactTokens(1300000), '1.3M')
  assert.equal(formatCompactTokens(NaN), '—')

  assert.equal(pickBookEquivalent(1200, 'zh-CN'), '')
  assert.match(pickBookEquivalent(220000, 'zh-CN'), /《三体》/)
  assert.match(pickBookEquivalent(220000, 'en'), /Three-Body/)
  assert.match(pickBookEquivalent(1500000, 'zh-CN'), /哈利·波特/)
})

test('extractSessionMetrics reads official DSH contextPressure, contextBreakdown, and tokenUsage', () => {
  const row = {
    displayTitle: 'Adding DSH Obsidian Prism',
    running: true,
    updatedAt: 1796370000000,
    projectionValues: {
      contextPressure: { projectedTokens: 34400, contextWindow: 200000 },
      contextBreakdown: { systemTokens: 8400, messageTokens: 16000, toolsTokens: 10000 },
      tokenUsage: {
        uncachedInputTokens: 280000,
        outputTokens: 60000,
        cacheReadTokens: 960000,
        cacheWriteTokens: 0,
      },
      contextTimeline: {
        counts: { turns: 2, steps: 7 },
        timing: { modelMs: 195000 },
        model: 'DeepSeek-V4.1-Flash',
      },
    },
  }

  const m = extractSessionMetrics(row, 200)
  assert.equal(m.exact, true)
  assert.equal(m.title, 'Adding DSH Obsidian Prism')
  assert.equal(m.running, true)
  assert.equal(m.usedTokens, 34400)
  assert.equal(m.contextWindow, 200000)
  assert.ok(Math.abs(m.usedFraction - 0.172) < 0.001)
  assert.equal(m.freeTokens, 165600)
  assert.equal(m.breakdown[0].tokens, 8400)
  assert.equal(m.breakdown[1].tokens, 16000)
  assert.equal(m.breakdown[2].tokens, 10000)
  assert.equal(m.billedTotal, 1300000)
  assert.ok(m.cacheHitRate > 0.77 && m.cacheHitRate < 0.78)
  assert.equal(m.turns, 2)
  assert.equal(m.steps, 7)
  assert.ok(m.tps > 300)
})

test('aggregateAllSessions rolls up non-blank sessions and filters by rangeDays', () => {
  const now = 1796370000000
  const byId = {
    s1: {
      title: 'Recent Big',
      running: true,
      updatedAt: now - 3600000,
      projectionValues: {
        contextPressure: { projectedTokens: 60000, contextWindow: 200000 },
        tokenUsage: { uncachedInputTokens: 100000, outputTokens: 20000, cacheReadTokens: 400000, cacheWriteTokens: 0 },
      },
    },
    s2: {
      title: 'Old Session',
      running: false,
      updatedAt: now - 40 * 86400000,
      projectionValues: {
        contextPressure: { projectedTokens: 20000, contextWindow: 200000 },
        tokenUsage: { uncachedInputTokens: 50000, outputTokens: 10000, cacheReadTokens: 50000, cacheWriteTokens: 0 },
      },
    },
    sBlank: {
      title: 'Empty',
      blank: true,
      updatedAt: now,
    },
  }

  const all = aggregateAllSessions(byId, 0, now)
  assert.equal(all.sessionCount, 2)
  assert.equal(all.activeCount, 1)
  assert.equal(all.totalBilled, 630000)
  assert.equal(all.topSessions[0].id, 's1')

  const week = aggregateAllSessions(byId, 7, now)
  assert.equal(week.sessionCount, 1)
  assert.equal(week.totalBilled, 520000)
})

test('findNativeFooterStrip locates DSH bottom 3-item status strip and extracts metrics', () => {
  const footerStrip = {
    nodeType: 1,
    textContent: '2 轮 7 步 · 307 tok/s   1.3M tok · 缓存命中 72%   17%',
    getAttribute: () => null,
    querySelector: () => null,
    nextElementSibling: null,
  }
  const composerCard = {
    nodeType: 1,
    getAttribute: (k) => (k === 'data-composer-card' ? '' : null),
    nextElementSibling: footerStrip,
    parentElement: null,
  }
  assert.equal(findNativeFooterStrip(composerCard), footerStrip)

  // DSH 0.3.0+ official [data-composer-dock] with [data-composer-stat] pills
  const dockEl = {
    nodeType: 1,
    textContent: '3 turns 8 steps · 92 tok/s   480K tok · Cache hit 86%   24%',
    getAttribute: (k) => (k === 'data-composer-dock' ? '' : null),
    querySelector: (sel) => (sel === '[data-composer-stat]' ? { nodeType: 1 } : null),
    nextElementSibling: null,
  }
  const composer030 = {
    nodeType: 1,
    getAttribute: (k) => (k === 'data-composer-card' ? '' : null),
    nextElementSibling: null,
    parentElement: {
      querySelector: (sel) => (sel === '[data-composer-dock]' ? dockEl : null),
    },
  }
  assert.equal(findNativeFooterStrip(composer030), dockEl)
  const parsedEn = parseComposerStatusFallback(composer030, dockEl)
  assert.equal(parsedEn.turns, 3)
  assert.equal(parsedEn.steps, 8)
  assert.equal(parsedEn.tps, 92)
  assert.equal(parsedEn.billedTotal, 480000)
  assert.ok(Math.abs(parsedEn.cacheHitRate - 0.86) < 0.001)
  assert.ok(Math.abs(parsedEn.pct - 0.24) < 0.001)

  // Deeply nested wrapper (3 levels up) is also discovered
  const deepFooter = {
    nodeType: 1,
    textContent: '2 轮 7 步 · 307 tok/s 1.3M tok · 缓存命中 72% 17%',
    getAttribute: () => null,
    querySelector: () => null,
    nextElementSibling: null,
  }
  const grandParent = { nodeType: 1, nextElementSibling: deepFooter, parentElement: null }
  const parent = { nodeType: 1, nextElementSibling: null, parentElement: grandParent }
  const nestedComposer = {
    nodeType: 1,
    getAttribute: (k) => (k === 'data-composer-card' ? '' : null),
    nextElementSibling: null,
    parentElement: parent,
  }
  assert.equal(findNativeFooterStrip(nestedComposer), deepFooter)

  const fb = parseComposerStatusFallback(composerCard, footerStrip)
  assert.equal(fb.turns, 2)
  assert.equal(fb.steps, 7)
  assert.equal(fb.tps, 307)
  assert.equal(fb.billedTotal, 1300000)
  assert.ok(Math.abs(fb.cacheHitRate - 0.72) < 0.001)
  assert.ok(Math.abs(fb.pct - 0.17) < 0.001)
})

test('WebGL2 vial-core physics simulates slosh, droplets, bubbles, and mounts clean 2D fallback in headless Node', () => {
  const phys = createWaterVialPhysics({ fill: 0.25, streaming: false })
  phys.injectSlosh(1.8)
  phys.spawnDropletNow()
  assert.equal(phys.fallingDrops.length, 1)
  for (let i = 0; i < 60; i += 1) phys.step(0.016)
  const snap = phys.getSnapshot()
  assert.ok(snap.waveEnergy >= 0)
  assert.ok(snap.fill >= 0.24 && snap.fill <= 0.26)

  // Headless 2D fallback canvas mock
  let drawOps = 0
  const gradStub = { addColorStop() {} }
  const ctx2dStub = {
    save() {},
    restore() {},
    setTransform() {},
    clearRect() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arcTo() {},
    ellipse() {},
    fill() { drawOps += 1 },
    stroke() { drawOps += 1 },
    fillRect() { drawOps += 1 },
    fillText() { drawOps += 1 },
    translate() {},
    rotate() {},
    createLinearGradient() { return gradStub },
  }
  const fakeCanvas = {
    width: 96,
    height: 220,
    style: {},
    getContext(kind) { return kind === '2d' ? ctx2dStub : null },
    getBoundingClientRect() { return { left: 0, top: 0, width: 96, height: 220 } },
    addEventListener() {},
    removeEventListener() {},
  }
  const inst = mountPhysicalWaterVial(fakeCanvas, { fill: 0.17, maxTokens: 1_000_000, isDark: true })
  assert.equal(inst.getDebugState().rendererMode, '2d')
  assert.ok(drawOps > 5, 'Expected initial 2D fallback render + scale ruler draw operations')
  inst.impulse(1.5)
  inst.spawnDroplet()
  inst.step(0.016)
  inst.dispose()
})
