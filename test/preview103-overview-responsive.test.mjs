import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const css = fs.readFileSync(new URL('../src/client/styles/overview-card.css', import.meta.url), 'utf8')

test('overview card scales and yields before compact viewport collisions', () => {
  assert.match(css, /@media \(max-width: 1240px\)/)
  assert.match(css, /width: min\(228px, calc\(100vw - 430px\)\)/)
  assert.match(css, /@media \(max-width: 1080px\)/)
  assert.match(css, /width: 196px/)
  assert.match(css, /@media \(max-width: 959px\)/)
  assert.match(css, /display: none !important/)
})
