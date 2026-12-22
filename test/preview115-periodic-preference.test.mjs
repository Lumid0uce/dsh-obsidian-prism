import test from 'node:test'
import assert from 'node:assert/strict'
import { readPeriodicModelPreference, writePeriodicModelPreference } from '../src/client/features/model-picker.js'

test('Periodic model grid preference round-trips through local storage', () => {
  const data = new Map()
  const storage = {
    getItem(key) { return data.get(key) ?? null },
    setItem(key, value) { data.set(key, value) },
  }
  assert.equal(readPeriodicModelPreference(storage), false)
  assert.equal(writePeriodicModelPreference(storage, true), true)
  assert.equal(readPeriodicModelPreference(storage), true)
  assert.equal(writePeriodicModelPreference(storage, false), true)
  assert.equal(readPeriodicModelPreference(storage), false)
})

test('Periodic model grid preference fails open for unavailable storage', () => {
  assert.equal(readPeriodicModelPreference(null), false)
  assert.equal(writePeriodicModelPreference(null, true), false)
  assert.equal(readPeriodicModelPreference({ getItem() { throw new Error('blocked') } }), false)
  assert.equal(writePeriodicModelPreference({ setItem() { throw new Error('blocked') } }, true), false)
})
