import assert from 'node:assert/strict'
import { collectSessionSubagents } from '../src/client/features/overview-card.js'

const byId = {
  root: { id: 'root', displayTitle: 'Main' },
  active: { id: 'active', displayTitle: 'String true', origin: 'subagent', parentId: 'root', running: 'true' },
  stopped: { id: 'stopped', displayTitle: 'String false', origin: 'subagent', parentId: 'root', running: 'false' },
  numeric: { id: 'numeric', displayTitle: 'Numeric one', origin: 'subagent', parentId: 'root', running: 1 },
  idle: { id: 'idle', displayTitle: 'Numeric zero', origin: 'subagent', parentId: 'root', running: 0 },
}
const result = collectSessionSubagents(byId, 'root')
assert.equal(result.items.length, 4)
assert.equal(result.runningCount, 2)
assert.deepEqual(result.items.filter((item) => item.running).map((item) => item.id).sort(), ['active', 'numeric'])
assert.equal(result.items.find((item) => item.id === 'stopped').running, false)
assert.equal(result.items.find((item) => item.id === 'idle').running, false)
console.log(`mixed running flag passed (${result.runningCount} active, ${result.items.length - result.runningCount} idle)`)
