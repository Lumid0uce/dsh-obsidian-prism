import test from 'node:test'
import assert from 'node:assert/strict'
import { collectSideStageLines, formatSideStageText } from '../src/client/features/side-stage.js'

test('Side Stage copies only bounded rendered line text with Diff prefixes', () => {
  const lines = collectSideStageLines([
    { kind: 'del', text: 'old' },
    { kind: 'add', text: 'new' },
    { kind: 'context', text: 'same' },
  ])
  assert.deepEqual(lines.map(line => line.kind), ['del', 'add', 'context'])
  assert.equal(formatSideStageText(lines), '-old\n+new\n same')
})

test('Side Stage truncates each line and caps the number of lines', () => {
  const lines = collectSideStageLines(Array.from({ length: 1_205 }, (_, i) => ({ kind: 'context', text: `${i}-${'x'.repeat(400)}` })))
  assert.equal(lines.length, 1_200)
  assert.equal(lines[0].text.length, 240)
})

test('Side Stage normalizes DOM-like rendered spans without using HTML', () => {
  const span = { textContent: '<b>safe</b>', getAttribute(name) { return name === 'data-kind' ? 'add' : null } }
  assert.deepEqual(collectSideStageLines([span]), [{ kind: 'add', text: '<b>safe</b>' }])
})
