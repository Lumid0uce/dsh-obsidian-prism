import assert from 'node:assert/strict'
import {
  aggregateAllSessions,
  filterSessionStatsRows,
  serializeSessionStatsCsv,
  serializeSessionStatsJson,
} from '../src/client/features/session-telemetry.js'

const now = 1796370000000
const byId = {}
for (let i = 0; i < 13; i += 1) {
  const running = i % 2 === 0
  byId[`session-${i}`] = {
    displayTitle: `Session ${i}`,
    running,
    provider: i % 3 === 0 ? 'openai' : 'anthropic',
    updatedAt: now - i * 60_000,
    projectionValues: {
      contextPressure: { projectedTokens: 10_000 + i, contextWindow: 100_000 },
      tokenUsage: { uncachedInputTokens: 100 + i, outputTokens: 20, cacheReadTokens: 50, cacheWriteTokens: 0 },
      contextTimeline: { model: i % 2 === 0 ? 'alpha' : 'beta' },
    },
  }
}

const all = aggregateAllSessions(byId, 0, now)
assert.equal(all.sessionCount, 13)
assert.equal(all.sessions.length, 13, 'full session rows must be retained for export')
assert.equal(all.topSessions.length, 12, 'topSessions remains a display compatibility view')
assert.deepEqual(all.facets.models, ['alpha', 'beta'])
assert.deepEqual(all.facets.providers, ['anthropic', 'openai'])
assert.deepEqual(all.facets.statuses, ['idle', 'running'])

const filtered = aggregateAllSessions(byId, 0, now, { model: 'alpha', provider: 'openai', status: 'running' })
assert.equal(filtered.sessionCount, 3)
assert.ok(filtered.sessions.every((row) => row.model === 'alpha' && row.provider === 'openai' && row.status === 'running'))
assert.equal(filterSessionStatsRows(all.sessions, { status: 'idle' }).length, 6)

const csv = serializeSessionStatsCsv(all)
assert.match(csv, /^id,title,model,provider,status,billedTotal,usedFraction,running,updatedAt/)
assert.equal(csv.split('\n').length, 14, 'CSV export includes every session, not just top 12')
assert.match(csv, /session-12/)
const json = JSON.parse(serializeSessionStatsJson(filtered))
assert.equal(json.sessions.length, 3)
assert.deepEqual(json.facets.models, ['alpha', 'beta'])
console.log('preview.62 session stats filters and full export passed')
