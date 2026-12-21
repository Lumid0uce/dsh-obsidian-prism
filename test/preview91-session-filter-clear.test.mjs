import test from 'node:test'
import assert from 'node:assert/strict'
import { aggregateAllSessions, clearSessionStatsFilters } from '../src/client/features/session-telemetry.js'

test('session statistics clear action returns a fresh empty filter set', () => {
  const first = clearSessionStatsFilters()
  first.model = 'mutated'
  const second = clearSessionStatsFilters()
  assert.deepEqual(second, { model: '', provider: '', status: '' })
  assert.notEqual(first, second)
})

test('cleared session statistics filters restore the complete export set', () => {
  const byId = {
    a: { provider: 'openai', updatedAt: 100, projectionValues: { contextTimeline: { model: 'alpha' } } },
    b: { provider: 'anthropic', updatedAt: 100, projectionValues: { contextTimeline: { model: 'beta' } } },
  }
  const filtered = aggregateAllSessions(byId, 0, 100, { model: 'alpha' })
  assert.equal(filtered.sessionCount, 1)
  const cleared = aggregateAllSessions(byId, 0, 100, clearSessionStatsFilters())
  assert.equal(cleared.sessionCount, 2)
  assert.deepEqual(cleared.filters, { model: '', provider: '', status: '' })
})
