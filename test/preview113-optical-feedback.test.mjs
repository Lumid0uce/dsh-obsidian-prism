import test from 'node:test'
import assert from 'node:assert/strict'
import { diffPreviewTone } from '../src/client/features/non-git-diff.js'

test('inline diff tone distinguishes neutral, additions, deletions and mixed changes', () => {
  assert.equal(diffPreviewTone({}), 'neutral')
  assert.equal(diffPreviewTone({ additions: 4 }), 'additions')
  assert.equal(diffPreviewTone({ deletions: 2 }), 'deletions')
  assert.equal(diffPreviewTone({ additions: 4, deletions: 2 }), 'mixed')
})
