import assert from 'node:assert/strict'
import { collectSessionSubagents } from '../src/client/features/overview-card.js'

const byId = { root: { id: 'root', displayTitle: 'Main' } }
// DSH snapshots are not required to be parent-first; exercise the reverse
// insertion order that makes a fixed pass cap drop deep descendants.
for (let i = 24; i >= 1; i -= 1) {
  byId[`c${i}`] = {
    id: `c${i}`,
    displayTitle: `Worker ${i}`,
    origin: 'subagent',
    parentId: i === 1 ? 'root' : `c${i - 1}`,
    running: i === 24,
    updatedAt: i,
  }
}
const result = collectSessionSubagents(byId, 'root')
assert.equal(result.items.length, 24, 'all nested subagents must be retained')
assert.equal(result.runningCount, 1)
assert.equal(result.items[0].id, 'c24', 'running leaf remains first')
assert.equal(result.treeIds.has('c24'), true)
console.log(`deep subagent lineage passed (${result.items.length} levels)`)
