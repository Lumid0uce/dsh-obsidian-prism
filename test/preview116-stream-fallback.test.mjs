import test from 'node:test'
import assert from 'node:assert/strict'
import { restartStreamFallback, streamFadeCapability, streamFadeMode } from '../src/client/features/workbench-enhancer.js'

test('stream fade exposes native, fallback and off modes', () => {
  const native = streamFadeCapability({ highlights: true })
  const fallback = streamFadeCapability({ highlights: false })
  const off = streamFadeCapability({ motionLevel: 'off', highlights: true })
  assert.equal(native.mode, 'native')
  assert.equal(fallback.mode, 'fallback')
  assert.equal(off.mode, 'off')
  assert.equal(streamFadeMode(native), 'native')
  assert.equal(streamFadeMode(fallback), 'fallback')
  assert.equal(streamFadeMode(off), 'off')
})

test('stream fallback restart remains safe for DOM-like scopes', () => {
  const attrs = new Map()
  const scope = {
    offsetWidth: 10,
    setAttribute(key, value) { attrs.set(key, value) },
    removeAttribute(key) { attrs.delete(key) },
  }
  assert.equal(restartStreamFallback(scope), true)
  assert.equal(attrs.get('data-dsh-prism-stream-fallback'), '1')
  assert.equal(restartStreamFallback(null), false)
})
