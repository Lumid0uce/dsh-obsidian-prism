import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { formatAnnotationBasketPrompt, renderShareCardToCanvas } from '../src/client/features/context-annotations.js'
import { evaluateContextGuard } from '../src/client/features/session-guards.js'
import { loadedQuestions } from '../src/client/features/turn-outline.js'
import { DEFAULT_CONFIG } from '../src/shared/config-schema.js'

test('preview.30 keeps full annotation source and preserves line breaks', () => {
  const quote = '  first line\n    ' + 'x'.repeat(600) + 'TAIL'
  const prompt = formatAnnotationBasketPrompt([{ quote, note: 'keep' }])
  assert.match(prompt, /first line\n/)
  assert.ok(prompt.includes('TAIL'))
})

test('preview.30 paginates long share cards without dropping the tail', () => {
  const painted = []
  const ctx = new Proxy({
    measureText: (s) => ({ width: String(s).length * 7 }),
    fillText: (s) => painted.push(String(s)),
    createLinearGradient: () => ({ addColorStop() {} }),
  }, { get: (o, k) => o[k] || (() => {}) })
  const canvas = { width: 0, height: 0, style: {}, getContext: () => ctx }
  const text = Array.from({ length: 80 }, (_, i) => 'row-' + (i + 1)).join('\n')
  const first = renderShareCardToCanvas(canvas, { text, page: 1 }, 'obsidian')
  const second = renderShareCardToCanvas(canvas, { text, page: 2, layout: first.layout }, 'obsidian')
  assert.equal(first.pages, 2)
  assert.equal(second.page, 2)
  assert.ok(painted.includes('row-80'))
})

test('preview.31 context reminder accepts a configured threshold', () => {
  assert.equal(DEFAULT_CONFIG.contextGuardThreshold, 85)
  assert.equal(DEFAULT_CONFIG.telemetryCardOrder, 'speed,latency,cache')
  assert.equal(DEFAULT_CONFIG.hideTelemetryCache, false)
  assert.equal(evaluateContextGuard({ enabled: true, contextGuard: true, sessionId: 'a', usedFraction: .749, threshold: 75 }), false)
  assert.equal(evaluateContextGuard({ enabled: true, contextGuard: true, sessionId: 'a', usedFraction: .75, threshold: 75 }), true)
})

test('preview.31 outline only includes explicit user message nodes', () => {
  const oldDocument = globalThis.document
  globalThis.document = {
    querySelectorAll: (selector) => selector.includes('[data-user-message]')
      ? [{ parentElement: null, textContent: 'first question', closest: () => null }]
      : [],
  }
  try {
    const found = loadedQuestions(globalThis.document)
    assert.equal(found.length, 1)
    assert.equal(found[0].prompt, 'first question')
  } finally {
    globalThis.document = oldDocument
  }
})

test('preview.30/31 build and wire the new runtime modules', () => {
  const build = fs.readFileSync(new URL('../scripts/build.mjs', import.meta.url), 'utf8')
  const main = fs.readFileSync(new URL('../src/client/main.js', import.meta.url), 'utf8')
  const css = fs.readFileSync(new URL('../src/client/styles/workbench.css', import.meta.url), 'utf8')
  assert.match(build, /features\/turn-outline\.js/)
  assert.match(main, /createTurnOutline/)
  assert.match(main, /turnOutline\.dispose/)
  assert.match(css, /\.op-code-block-banner-sticky[\s\S]*position: sticky/)
  const telemetry = fs.readFileSync(new URL('../src/client/features/session-telemetry.js', import.meta.url), 'utf8')
  assert.match(telemetry, /telemetryCardOrder/)
  assert.match(telemetry, /hideTelemetryCache/)
})
