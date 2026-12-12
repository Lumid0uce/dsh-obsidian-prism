import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_CONFIG, normalizeConfig, validateEntry } from '../src/shared/config-schema.js'
import { computeHorizonAuraOptics } from '../src/client/features/horizon-aura.js'
import { extractSessionMetrics } from '../src/client/features/session-telemetry.js'
import {
  clearComposerDraft,
  evaluateContextGuard,
  loadComposerDraft,
  saveComposerDraft,
} from '../src/client/features/session-guards.js'
import {
  computeAutoscrollVelocity,
  evaluateBatterySaving,
  loadCustomCssText,
  saveCustomCssText,
} from '../src/client/features/ux-enhancements.js'

test('v1.0.9 ported config keys have safe defaults and strict validation', () => {
  assert.equal(DEFAULT_CONFIG.bubbleStyle, 'classic')
  assert.equal(DEFAULT_CONFIG.composerDrafts, true)
  assert.equal(DEFAULT_CONFIG.contextGuard, true)
  assert.equal(DEFAULT_CONFIG.middleAutoscroll, true)
  assert.equal(DEFAULT_CONFIG.strictInputFocus, false)
  assert.equal(DEFAULT_CONFIG.batterySaver, true)

  assert.equal(validateEntry('bubbleStyle', 'prism'), true)
  assert.equal(validateEntry('bubbleStyle', 'aura'), true)
  assert.equal(validateEntry('bubbleStyle', 'glow'), false)
  assert.equal(normalizeConfig({ bubbleStyle: 'prism', strictInputFocus: true }).bubbleStyle, 'prism')
  assert.equal(normalizeConfig({ bubbleStyle: 'bad' }).bubbleStyle, 'classic')
})

test('horizon aura idle phase applies gentle dual-harmonic micro-motion', () => {
  const t1 = computeHorizonAuraOptics('idle', 0, 0, true, false, 'balanced')
  const t2 = computeHorizonAuraOptics('idle', 0, 1200, true, false, 'balanced')
  assert.notEqual(t1.strength, t2.strength, 'idle foreground strength should breathe gently across time')
  assert.ok(Math.abs(t1.strength - t2.strength) < 0.08, 'idle breath amplitude stays subtle')
})

test('extractSessionMetrics computes both average and latest-turn cache hit rates', () => {
  const m = extractSessionMetrics({
    projectionValues: {
      tokenUsage: {
        uncachedInputTokens: 5000,
        cacheReadTokens: 5000,
        cacheWriteTokens: 0,
        outputTokens: 1000,
      },
      contextTimeline: {
        requests: [
          { usage: { uncachedInputTokens: 4000, cacheReadTokens: 1000 } },
          { usage: { uncachedInputTokens: 1000, cacheReadTokens: 4000 } },
        ],
      },
    },
  }, 200)
  assert.equal(Math.round(m.cacheHitRate * 100), 50)
  assert.equal(Math.round(m.latestCacheHitRate * 100), 80)
  assert.equal(m.latestCacheRead, 4000)
})

test('composer drafts save, load, prune whitespace, and clear per session cleanly', () => {
  const map = new Map()
  const storage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  }
  assert.equal(saveComposerDraft(storage, 'sess-1', 'Unsent long prompt'), true)
  assert.equal(loadComposerDraft(storage, 'sess-1'), 'Unsent long prompt')
  assert.equal(loadComposerDraft(storage, 'sess-2'), '')
  assert.equal(saveComposerDraft(storage, 'sess-1', '   '), false)
  assert.equal(loadComposerDraft(storage, 'sess-1'), '')

  saveComposerDraft(storage, 'sess-3', 'Keep me')
  assert.equal(clearComposerDraft(storage, 'sess-3'), true)
  assert.equal(loadComposerDraft(storage, 'sess-3'), '')
})

test('context guard triggers at >= 85% and respects per-session dismissal', () => {
  const dismissed = new Set()
  assert.equal(evaluateContextGuard({ enabled: true, contextGuard: true, sessionId: 's1', usedFraction: 0.84, dismissedSessions: dismissed }), false)
  assert.equal(evaluateContextGuard({ enabled: true, contextGuard: true, sessionId: 's1', usedFraction: 0.86, dismissedSessions: dismissed }), true)
  dismissed.add('s1')
  assert.equal(evaluateContextGuard({ enabled: true, contextGuard: true, sessionId: 's1', usedFraction: 0.92, dismissedSessions: dismissed }), false)
  assert.equal(evaluateContextGuard({ enabled: true, contextGuard: false, sessionId: 's2', usedFraction: 0.95, dismissedSessions: dismissed }), false)
})

test('custom CSS persistence, middle autoscroll velocity curve, and low-battery saver work reliably', () => {
  const map = new Map()
  const storage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  }
  assert.equal(saveCustomCssText(storage, 'body { --op-accent: #fff; }'), 'body { --op-accent: #fff; }')
  assert.equal(loadCustomCssText(storage), 'body { --op-accent: #fff; }')
  assert.equal(saveCustomCssText(storage, '   '), '')
  assert.equal(loadCustomCssText(storage), '')

  assert.equal(computeAutoscrollVelocity(5), 0, 'inside 8px deadzone yields zero velocity')
  assert.ok(computeAutoscrollVelocity(60) > 100, 'downward delta produces positive scroll speed')
  assert.ok(computeAutoscrollVelocity(-60) < -100, 'upward delta produces negative scroll speed')
  assert.equal(computeAutoscrollVelocity(9999), 3200, 'velocity is safely capped at 3200 px/s')

  assert.equal(evaluateBatterySaving({ enabled: true, batterySaver: true, charging: true, level: 0.15 }), false)
  assert.equal(evaluateBatterySaving({ enabled: true, batterySaver: true, charging: false, level: 0.60 }), false)
  assert.equal(evaluateBatterySaving({ enabled: true, batterySaver: true, charging: false, level: 0.25 }), true)
  assert.equal(evaluateBatterySaving({ enabled: true, batterySaver: false, charging: false, level: 0.10 }), false)
})
