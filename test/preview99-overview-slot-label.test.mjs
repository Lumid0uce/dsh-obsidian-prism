import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createTranslator } from '../src/shared/i18n.js'

const source = fs.readFileSync(new URL('../src/client/features/overview-card.js', import.meta.url), 'utf8')

test('overview header slot label follows the active locale', () => {
  assert.equal(createTranslator('zh-CN').t('ovSlotLabel'), 'Prism 会话总览')
  assert.equal(createTranslator('en').t('ovSlotLabel'), 'Prism Session Overview')
  assert.match(source, /label: \(\) => createTranslator\(store\.get\(\)\.language\)\.t\('ovSlotLabel'\)/)
  assert.doesNotMatch(source, /label: \(\) => 'Prism Session Overview'/)
})
