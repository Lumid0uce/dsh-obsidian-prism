import assert from 'node:assert/strict'
import { flattenModelSnapshot, normalizeModelIdentity } from '../src/client/features/model-picker.js'

const groups = [{ id: '7', name: 'Provider', models: [{ id: '42', name: 'Model' }] }]
assert.equal(flattenModelSnapshot({ current: { providerId: 7, modelId: 42 }, groups })[0].selected, true)
assert.equal(flattenModelSnapshot({ current: { provider: { id: 7 }, model: { id: 42 } }, groups })[0].selected, true)
assert.equal(normalizeModelIdentity({ value: 42 }), '42')
console.log('preview.68 model snapshot identity compatibility passed')
