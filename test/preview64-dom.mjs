import assert from 'node:assert/strict'
import { restartStreamFallback } from '../src/client/features/workbench-enhancer.js'

const calls = []
const scope = {
  offsetWidth: 320,
  removeAttribute(name) { calls.push(['remove', name]) },
  setAttribute(name, value) { calls.push(['set', name, value]) },
}
assert.equal(restartStreamFallback(scope), true)
assert.deepEqual(calls, [
  ['remove', 'data-dsh-prism-stream-fallback'],
  ['set', 'data-dsh-prism-stream-fallback', '1'],
])
assert.equal(restartStreamFallback(null), false)
console.log('preview.64 stream fade fallback restart passed')
