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

test('Session Outline glass surface keeps the optical rim and content above the sheen', () => {
  assert.match(css, /#op-prism-outline::before\s*\{[\s\S]*?pointer-events:\s*none/i)
  assert.match(css, /#op-prism-outline::after\s*\{[\s\S]*?pointer-events:\s*none/i)
  assert.match(css, /backdrop-filter:\s*blur\(24px\)\s+saturate\(150%\)/i)
  assert.match(css, /#op-prism-outline\s*>\s*\.op-outline-head,[\s\S]*?z-index:\s*1/i)
  assert.match(css, /background-clip:\s*padding-box/i)
})

test('Session Outline keeps a visible fallback when color-mix is unavailable', () => {
  assert.match(css, /#op-prism-outline\s*\{[\s\S]*?border:\s*1px solid rgba\(153, 174, 224, \.46\)/i)
  assert.match(css, /#op-prism-outline::before[\s\S]*?rgba\(177, 209, 255, \.72\)/i)
  assert.match(css, /#op-prism-outline::after[\s\S]*?rgba\(102, 157, 246, \.12\)/i)
  assert.match(css, /#op-prism-outline\s*>\s*\.op-outline-search[\s\S]*?background:\s*rgba\(10, 14, 24, \.66\)/i)
})
