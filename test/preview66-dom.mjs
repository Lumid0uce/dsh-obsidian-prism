import assert from 'node:assert/strict'
import { pickPathEditor } from '../src/client/features/reading-nav.js'

const a = { id: 'a' }
const b = { id: 'b' }
assert.equal(pickPathEditor([a, b], null, b), b)
assert.equal(pickPathEditor([a, b], a, b), a)
assert.equal(pickPathEditor([a, b], null, { id: 'gone' }), null)
assert.equal(pickPathEditor([a], null, b), a)
console.log('preview.66 remembered path editor passed')
