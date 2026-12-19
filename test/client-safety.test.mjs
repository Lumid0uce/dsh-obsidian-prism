import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isEditSummaryLabel } from '../src/client/features/overview-card.js'
import { insertCompactIntoComposer } from '../src/client/features/session-telemetry.js'
import { createClientPlugin } from '../src/client/main.js'

test('edit counts are not filename prefixes', () => {
  for (const label of ['已编辑 3 个文件', '9 个文件已修改', 'Edited 1 file', '2 files changed']) {
    assert.equal(isEditSummaryLabel(label), true, label)
  }
  for (const label of ['Edited 2026.md', '已编辑 3 个文件.md', '已编辑2026计划', 'Edited 5 files.txt']) {
    assert.equal(isEditSummaryLabel(label), false, label)
  }
})

test('compact does not overwrite a draft or report success on clipboard failure', async () => {
  const orig = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  const editor = { tagName: 'TEXTAREA', value: 'unsent' }
  const scope = { querySelector: () => editor }
  const writes = []
  const navigator = { clipboard: { writeText: async (text) => { writes.push(text) } } }
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: navigator })
  try {
    assert.equal(await insertCompactIntoComposer({}, scope), 'copied')
    assert.equal(editor.value, 'unsent')
    assert.deepEqual(writes, ['/compact'])
    navigator.clipboard.writeText = async () => { throw new Error('blocked') }
    assert.equal(await insertCompactIntoComposer({}, scope), 'failed')
    assert.equal(editor.value, 'unsent')
  } finally {
    if (orig) Object.defineProperty(globalThis, 'navigator', orig)
    else delete globalThis.navigator
  }
})

test('disposing before DOMContentLoaded prevents a late mount', () => {
  const events = new Map()
  let stop
  globalThis.document = {
    readyState: 'loading',
    addEventListener: (event, cb) => events.set(event, cb),
    removeEventListener: (event, cb) => { if (events.get(event) === cb) events.delete(event) },
  }
  try {
    createClientPlugin(null, '', 'test').apply({ effect: (fn) => { stop = fn() } })
    assert.equal(events.size, 1)
    stop()
    assert.equal(events.size, 0)
  } finally {
    delete globalThis.document
  }
})
