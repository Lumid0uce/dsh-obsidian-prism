import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { SESSION_STATS_FILTERS_KEY, loadSessionStatsFilters, saveSessionStatsFilters } from '../src/client/features/session-telemetry.js'

const source = fs.readFileSync(new URL('../src/client/features/session-telemetry.js', import.meta.url), 'utf8')

test('session statistics filters persist locally and tolerate corrupt storage', () => {
  const values = new Map()
  const storage = { getItem: key => values.get(key) || null, setItem: (key, value) => values.set(key, value) }
  assert.deepEqual(loadSessionStatsFilters(storage), { model: '', provider: '', status: '' })
  assert.deepEqual(saveSessionStatsFilters({ model: '  DeepSeek ', provider: 'OpenAI', status: 'running' }, storage), { model: 'DeepSeek', provider: 'OpenAI', status: 'running' })
  assert.deepEqual(loadSessionStatsFilters(storage), { model: 'DeepSeek', provider: 'OpenAI', status: 'running' })
  values.set(SESSION_STATS_FILTERS_KEY, '{broken')
  assert.deepEqual(loadSessionStatsFilters(storage), { model: '', provider: '', status: '' })
  assert.match(source, /const rememberedStatsFilters = loadSessionStatsFilters\(\)/)
  assert.match(source, /saveSessionStatsFilters\(\{ model: statsModelFilter, provider: statsProviderFilter, status: statsStatusFilter \}\)/)
})
