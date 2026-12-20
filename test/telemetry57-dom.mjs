import assert from 'node:assert/strict'
import { extractSessionMetrics } from '../src/client/features/session-telemetry.js'

const idle = extractSessionMetrics({ running: 'false', displayTitle: 'Idle' })
const active = extractSessionMetrics({ running: 'true', displayTitle: 'Active' })
const numericIdle = extractSessionMetrics({ running: 0 })
const numericActive = extractSessionMetrics({ running: 1 })
assert.equal(idle.running, false)
assert.equal(active.running, true)
assert.equal(numericIdle.running, false)
assert.equal(numericActive.running, true)
console.log('telemetry running flag passed (2 active, 2 idle)')
