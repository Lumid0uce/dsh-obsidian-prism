import test from 'node:test'
import assert from 'node:assert/strict'
import { extractQuotaSnapshot, extractSessionMetrics, normalizeQuotaWindow } from '../src/client/features/session-telemetry.js'

test('Context Vial normalizes provider quota windows safely', () => {
  assert.deepEqual(normalizeQuotaWindow({ usedTokens: 250, limitTokens: 1000 }), {
    used: 250, limit: 1000, remaining: 750, fraction: 0.25, resetAt: null,
  })
  assert.equal(normalizeQuotaWindow({ used: 2, limit: 0 }), null)
  assert.equal(normalizeQuotaWindow(null), null)
})

test('Context Vial extracts optional five-hour and weekly quota snapshots', () => {
  const row = { projectionValues: { quota: {
    fiveHour: { used: 50, limit: 100 },
    weekly: { consumedTokens: 400, capacity: 1000, resetTimestamp: 1234 },
  } } }
  assert.deepEqual(extractQuotaSnapshot(row), {
    fiveHour: { used: 50, limit: 100, remaining: 50, fraction: 0.5, resetAt: null },
    weekly: { used: 400, limit: 1000, remaining: 600, fraction: 0.4, resetAt: 1234 },
  })
  assert.deepEqual(extractSessionMetrics(row).quota, extractQuotaSnapshot(row))
})

test('Context Vial remains fail-open when DSH has no quota projection', () => {
  assert.equal(extractQuotaSnapshot({ projectionValues: {} }), null)
  assert.equal(extractSessionMetrics({ projectionValues: {} }).quota, null)
})
