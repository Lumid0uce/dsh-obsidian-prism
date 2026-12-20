import assert from 'node:assert/strict'
import { aggregateAllSessions, normalizeSessionStatsFilters } from '../src/client/features/session-telemetry.js'

const now = 1796370000000
const byId = {
  old: { provider: 'openai', updatedAt: now - 40 * 86400000, projectionValues: { contextTimeline: { model: 'alpha' } } },
  fresh: { provider: 'anthropic', updatedAt: now, projectionValues: { contextTimeline: { model: 'beta' } } },
}
assert.deepEqual(normalizeSessionStatsFilters({ model: 'missing' }, { models: ['alpha'] }), { model: '', provider: '', status: '' })
const range = aggregateAllSessions(byId, 7, now, { model: 'alpha' })
assert.equal(range.sessionCount, 1)
assert.equal(range.filters.model, '')
assert.equal(range.sessions[0].id, 'fresh')
console.log('preview.69 session filter normalization passed')
