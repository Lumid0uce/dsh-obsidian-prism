import assert from 'node:assert/strict'
import { aggregateAllSessions } from '../src/client/features/session-telemetry.js'

const result = aggregateAllSessions({
  blankString: { blank: 'true', displayTitle: 'Blank string' },
  blankNumber: { blank: 1, displayTitle: 'Blank number' },
  valid: { blank: 'false', displayTitle: 'Valid', running: 'false', updatedAt: 100 },
})

assert.equal(result.sessionCount, 1)
assert.equal(result.topSessions.length, 1)
assert.equal(result.topSessions[0].id, 'valid')
console.log(`serialized blank session filter passed (${result.sessionCount} session)`)
