import test from 'node:test'
import assert from 'node:assert/strict'
import { computeOverviewCardPlacement } from '../src/client/features/overview-card.js'

test('overview card starts below the measured DSH header instead of a fixed top offset', () => {
  const placement = computeOverviewCardPlacement({
    viewportWidth: 1440,
    viewportHeight: 900,
    cardWidth: 228,
    cardHeight: 420,
    headerBottom: 112,
  })
  assert.equal(placement.hidden, false)
  assert.equal(placement.placement, 'top-right')
  assert.equal(placement.top, 122)
  assert.equal(placement.right, 14)
})

test('a top-right occluder moves the card to the bottom when space remains clear', () => {
  const placement = computeOverviewCardPlacement({
    viewportWidth: 1440,
    viewportHeight: 900,
    cardWidth: 228,
    cardHeight: 360,
    headerBottom: 96,
    occluders: [{ left: 1180, top: 90, right: 1440, bottom: 300 }],
  })
  assert.equal(placement.hidden, false)
  assert.equal(placement.placement, 'bottom-right')
  assert.equal(placement.top, 524)
})

test('a tall right-side occluder yields instead of covering the host UI', () => {
  const placement = computeOverviewCardPlacement({
    viewportWidth: 1440,
    viewportHeight: 900,
    cardWidth: 228,
    cardHeight: 420,
    headerBottom: 96,
    occluders: [{ left: 980, top: 80, right: 1440, bottom: 900 }],
  })
  assert.equal(placement.hidden, true)
  assert.equal(placement.placement, 'yield')
})

test('the left-shift fallback is selected when the right edge is occupied', () => {
  const placement = computeOverviewCardPlacement({
    viewportWidth: 1440,
    viewportHeight: 900,
    cardWidth: 228,
    cardHeight: 360,
    headerBottom: 96,
    occluders: [{ left: 1190, top: 90, right: 1440, bottom: 610 }],
  })
  assert.equal(placement.hidden, false)
  assert.equal(placement.placement, 'top-right-shifted')
  assert.equal(placement.right, 252)
})
