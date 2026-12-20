import assert from 'node:assert/strict'
import { collectSessionJobs } from '../src/client/features/overview-card.js'

const treeIds = new Set(['root', 'child', '123'])
const byId = {
  root: { id: 'root', displayTitle: 'Main' },
  child: { id: 'child', displayTitle: 'Worker' },
  '123': { id: '123', displayTitle: 'Numeric Worker' },
}
const snapshot = {
  rows: {
    root: [
      { id: 'j-null', owner: null, command: 'null-owner', status: 'running' },
      { id: 'j-empty', owner: '', command: 'empty-owner', status: 'done' },
      { id: 'j-num', owner: 123, command: 'numeric-owner', status: 'running' },
      { id: 'j-foreign', owner: 'foreign', command: 'foreign-owner', status: 'running' },
    ],
    child: [
      { id: 'j-undefined', command: 'row-owner', status: 'done' },
    ],
  },
}
const result = collectSessionJobs(snapshot, treeIds, byId)
const ids = result.items.map((item) => item.id)
assert.deepEqual(ids.sort(), ['j-empty', 'j-null', 'j-num', 'j-undefined'].sort())
assert.equal(result.runningCount, 2)
assert.equal(result.items.find((item) => item.id === 'j-null').ownerLabel, 'Main')
assert.equal(result.items.some((item) => item.id === 'j-foreign'), false)
console.log(`job owner normalization passed (${result.items.length} included, 1 foreign dropped)`)
