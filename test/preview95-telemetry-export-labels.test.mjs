import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createTranslator } from '../src/shared/i18n.js'

const source = fs.readFileSync(new URL('../src/client/features/session-telemetry.js', import.meta.url), 'utf8')

test('session export buttons expose localized JSON and CSV labels', () => {
  const zh = createTranslator('zh-CN').t
  const en = createTranslator('en').t
  assert.equal(zh('pulseExportJson'), '复制 JSON 会话统计')
  assert.equal(zh('pulseExportCsv'), '复制 CSV 会话统计')
  assert.equal(en('pulseExportJson'), 'Copy JSON session statistics')
  assert.equal(en('pulseExportCsv'), 'Copy CSV session statistics')
  assert.match(source, /format === 'json' \? 'pulseExportJson' : 'pulseExportCsv'/)
  assert.doesNotMatch(source, /aria-label', `Copy \$\{format\.toUpperCase\(\)\} session statistics`/)
})
