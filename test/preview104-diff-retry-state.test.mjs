import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const source = fs.readFileSync(new URL('../src/client/features/non-git-diff.js', import.meta.url), 'utf8')

test('Diff and native preview errors return to retryable labels', () => {
  assert.match(source, /setTimeout\(\(\) => \{\s*if \(button\.isConnected\) button\.textContent = translate\(\)\('inlineDiffOpen'\)/)
  assert.match(source, /setTimeout\(\(\) => \{ if \(preview\.isConnected\) preview\.textContent = translate\(\)\('inlineDiffNativePreview'\)/)
  assert.match(source, /inlineDiffStale/)
  assert.match(source, /inlineDiffNativeFailed/)
})
