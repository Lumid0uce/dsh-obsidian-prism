import assert from 'node:assert/strict'
import { collectSessionSubagents } from '../src/client/features/overview-card.js'

const byId = {
  grand: { id: 'grand', displayTitle: 'Grandchild', origin: 'subagent', parentId: 'child', running: true },
  child: { id: 'child', displayTitle: 'Child', origin: 'subagent', parentId: 100, running: false },
  '100': { id: '100', displayTitle: 'Main' },
}
const result = collectSessionSubagents(byId, 100)
assert.deepEqual(result.items.map((item) => item.id), ['grand', 'child'])
assert.equal(result.runningCount, 1)
assert.equal(result.treeIds.has('100'), true)
assert.equal(result.treeIds.has('child'), true)
assert.equal(result.treeIds.has('grand'), true)
console.log(`numeric active lineage passed (${result.items.length} descendants)`)
