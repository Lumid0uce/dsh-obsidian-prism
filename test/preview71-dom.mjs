import assert from 'node:assert/strict'
import { flattenModelSnapshot } from '../src/client/features/model-picker.js'

const snapshot = {
  selection: { providerId: 'p', modelId: 'm' },
  providers: [{ providerId: 'p', providerName: 'Provider', items: [{ modelId: 'm', label: 'Model' }] }],
}
const flat = flattenModelSnapshot(snapshot)
assert.equal(flat.length, 1)
assert.equal(flat[0].providerId, 'p')
assert.equal(flat[0].modelId, 'm')
assert.equal(flat[0].selected, true)
console.log('preview.71 model provider snapshot aliases passed')
