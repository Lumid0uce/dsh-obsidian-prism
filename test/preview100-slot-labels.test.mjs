import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createTranslator } from '../src/shared/i18n.js'

const read = name => fs.readFileSync(new URL(`../src/client/features/${name}`, import.meta.url), 'utf8')

test('model and telemetry host slot labels follow the active locale', () => {
  assert.equal(createTranslator('zh-CN').t('mpSlotLabel'), 'Prism 模型选择器')
  assert.equal(createTranslator('en').t('mpSlotLabel'), 'Prism Model Selector')
  assert.equal(createTranslator('zh-CN').t('pulseSlotLabel'), 'Prism 上下文与会话统计')
  assert.equal(createTranslator('en').t('pulseSlotLabel'), 'Prism Context & Session Telemetry')
  const modelPicker = read('model-picker.js')
  const telemetry = read('session-telemetry.js')
  assert.match(modelPicker, /label: \(\) => createTranslator\(store\.get\(\)\.language\)\.t\('mpSlotLabel'\)/)
  assert.match(telemetry, /label: \(\) => createTranslator\(store\.get\(\)\.language\)\.t\('pulseSlotLabel'\)/)
  assert.doesNotMatch(modelPicker, /label: \(\) => 'Prism Model Selector'/)
  assert.doesNotMatch(telemetry, /label: \(\) => 'Prism Context & Session Telemetry'/)
})
