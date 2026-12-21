import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const source = fs.readFileSync(new URL('../src/client/features/non-git-diff.js', import.meta.url), 'utf8')

test('inline Diff focuses close and restores the trigger focus', () => {
  assert.match(source, /const previousFocus = doc\.activeElement/)
  assert.match(source, /close\.focus\(\{ preventScroll: true \}\)/)
  assert.match(source, /previousFocus\?\.isConnected && typeof previousFocus\.focus === 'function'/)
  assert.match(source, /previousFocus\.focus\(\{ preventScroll: true \}\)/)
})
