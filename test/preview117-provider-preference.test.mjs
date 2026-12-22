import test from 'node:test'
import assert from 'node:assert/strict'
import { readModelProviderPreference, writeModelProviderPreference } from '../src/client/features/model-picker.js'

test('model picker provider filter preference round-trips locally', () => {
  const data = new Map()
  const storage = {
    getItem(key) { return data.get(key) ?? null },
    setItem(key, value) { data.set(key, value) },
  }
  assert.equal(readModelProviderPreference(storage), '__all__')
  assert.equal(writeModelProviderPreference(storage, 'openai'), true)
  assert.equal(readModelProviderPreference(storage), 'openai')
  assert.equal(writeModelProviderPreference(storage, ''), true)
  assert.equal(readModelProviderPreference(storage), '__all__')
})

test('model picker provider filter storage fails open', () => {
  assert.equal(readModelProviderPreference(null), '__all__')
  assert.equal(writeModelProviderPreference(null, 'deepseek'), false)
  assert.equal(readModelProviderPreference({ getItem() { throw new Error('blocked') } }), '__all__')
  assert.equal(writeModelProviderPreference({ setItem() { throw new Error('blocked') } }, 'deepseek'), false)
})
