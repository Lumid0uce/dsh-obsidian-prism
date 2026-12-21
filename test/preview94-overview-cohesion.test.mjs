import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { shouldStartOverviewCollapsed } from '../src/client/features/overview-card.js'

const css = fs.readFileSync(new URL('../src/client/styles/overview-card.css', import.meta.url), 'utf8')

test('overview card cohesion follows active Prism surface and accent tokens', () => {
  assert.match(css, /Cohesive page chrome/)
  assert.match(css, /--op-surface-2/)
  assert.match(css, /--op-accent/)
  assert.match(css, /color-mix\(in srgb, var\(--op-accent/)
  assert.match(css, /:not\(\[data-dsh-prism-palette="host"\]\) #dsh-prism-overview-card/)
  assert.match(css, /\.op-ov-head:hover[\s\S]*\.op-ov-item:hover/)
})

test('auto overview starts collapsed so it does not cover the conversation until opened', () => {
  assert.equal(shouldStartOverviewCollapsed('auto'), true)
  assert.equal(shouldStartOverviewCollapsed('always'), false)
  assert.equal(shouldStartOverviewCollapsed('off'), false)
})
