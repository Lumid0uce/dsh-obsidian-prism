import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createTranslator } from '../src/shared/i18n.js'

const source = fs.readFileSync(new URL('../src/client/features/overview-card.js', import.meta.url), 'utf8')

test('overview card aria-label follows the active locale', () => {
  assert.equal(createTranslator('zh-CN').t('ovAriaLabel'), '会话总览')
  assert.equal(createTranslator('en').t('ovAriaLabel'), 'Session Overview')
  assert.match(source, /t\('ovAriaLabel'\)/)
  assert.doesNotMatch(source, /setAttribute\('aria-label', 'Session Overview'\)/)
})
