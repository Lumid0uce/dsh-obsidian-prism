import test from 'node:test'
import assert from 'node:assert/strict'
import { collectSideStagePanels, formatSideStageText } from '../src/client/features/side-stage.js'

test('Side Stage preserves default text and prefixes annotated review lines', () => {
  const lines = [{ kind: 'add', text: 'new line' }, { kind: 'del', text: 'old line' }]
  assert.equal(formatSideStageText(lines), '+new line\n-old line')
  assert.equal(formatSideStageText(lines, { annotated: [1] }), '+new line\n> -old line')
})

test('Side Stage discovers existing inline diff panels without touching their contents', () => {
  const panel = { querySelectorAll: selector => selector.includes('inline-diff') ? ['a', 'b'] : [] }
  assert.deepEqual(collectSideStagePanels(panel), ['a', 'b'])
  assert.deepEqual(collectSideStagePanels(null), [])
})
