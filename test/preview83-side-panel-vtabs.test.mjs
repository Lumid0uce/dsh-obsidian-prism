import test from 'node:test'
import assert from 'node:assert/strict'
import { verticalTabsSnapshot } from '../src/client/features/side-panel-vtabs.js'

function tab(role = 'tab') { return { tagName: 'BUTTON', getAttribute(name) { return name === 'role' ? role : null } } }
function list(children, marked = false) { return { children, getAttribute(name) { return marked && name === 'data-dsh-prism-vtabs' ? '1' : null } } }

test('vertical tab snapshot counts only actual tab buttons', () => {
  const snap = verticalTabsSnapshot([list([tab(), { tagName: 'DIV', getAttribute() { return null } }, tab()])])
  assert.deepEqual(snap, [{ tabCount: 2, marked: false }])
})

test('vertical tab snapshot preserves the opt-in marker state', () => {
  assert.deepEqual(verticalTabsSnapshot([list([tab()], true)]), [{ tabCount: 1, marked: true }])
})
