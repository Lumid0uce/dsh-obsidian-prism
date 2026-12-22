import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const css = fs.readFileSync(new URL('../src/client/styles/context-annotations.css', import.meta.url), 'utf8')
const outline = fs.readFileSync(new URL('../src/client/features/turn-outline.js', import.meta.url), 'utf8')

test('Session Outline uses Prism optical surface classes and layered focus styling', () => {
  for (const token of ['.op-outline-dialog', '.op-outline-head', '.op-outline-search', '.op-outline-item', '.op-outline-index']) {
    assert.match(css, new RegExp(token.replace('.', '\\.'), 'i'))
  }
  assert.match(outline, /data-prism-surface.*outline/)
  assert.match(outline, /op-outline-item/)
  assert.match(outline, /op-outline-index/)
})
