import assert from 'node:assert/strict'
import { modelPanelIsUsable } from '../src/client/features/model-picker.js'

const row = (overrides = {}) => ({
  hidden: false,
  disabled: false,
  textContent: 'DeepSeek V4',
  getAttribute: () => null,
  getClientRects: () => [{}],
  ...overrides,
})
const root = { isConnected: true, hidden: false, getAttribute: () => null }
const list = (rows, rect = { left: 10, top: 10, right: 250, bottom: 320, width: 240, height: 310 }) => ({
  isConnected: true,
  querySelectorAll: () => rows,
  getBoundingClientRect: () => rect,
})

assert.equal(modelPanelIsUsable(root, list([row()])), true)
assert.equal(modelPanelIsUsable(root, list([row({ textContent: '' })])), false)
assert.equal(modelPanelIsUsable(root, list([row({ disabled: true })])), false)
assert.equal(modelPanelIsUsable(root, list([row({ getClientRects: () => [] })])), false)
assert.equal(modelPanelIsUsable(root, list([row()], { left: 0, top: -500, right: 240, bottom: -1, width: 240, height: 499 }), { innerWidth: 800, innerHeight: 600 }), false)
assert.equal(modelPanelIsUsable(root, list([row()]), { innerWidth: 800, innerHeight: 600 }), true)
console.log('preview.63 native model fallback usability passed')
