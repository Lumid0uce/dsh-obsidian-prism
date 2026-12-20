import assert from 'node:assert/strict'
import { collectSessionJobs } from '../src/client/features/overview-card.js'

const snapshot = {
  rows: {
    root: [
      { id: 7, command: 'same task', status: 'running', owner: 'root' },
      { id: '7', command: 'same task replay', status: 'completed', owner: 'root' },
      { id: '8', command: 'other task', status: 'done', owner: 'root' },
    ],
  },
}
const result = collectSessionJobs(snapshot, new Set(['root']), { root: { displayTitle: 'Main' } })
assert.equal(result.items.length, 2)
assert.deepEqual(result.items.map((item) => String(item.id)).sort(), ['7', '8'])
assert.equal(result.runningCount, 1)
console.log(`mixed job ID dedupe passed (${result.items.length} unique jobs)`)
