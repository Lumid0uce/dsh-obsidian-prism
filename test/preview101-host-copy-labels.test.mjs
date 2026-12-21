import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createTranslator } from '../src/shared/i18n.js'

const read = name => fs.readFileSync(new URL(`../src/client/features/${name}`, import.meta.url), 'utf8')

test('host-facing fallback labels use the active locale', () => {
  assert.equal(createTranslator('zh-CN').t('inlineDiffTitle'), 'Diff 预览')
  assert.equal(createTranslator('en').t('inlineDiffTitle'), 'Diff Preview')
  assert.equal(createTranslator('zh-CN').t('pulseCopyPrompt'), '复制会话统计')
  assert.equal(createTranslator('en').t('pulseCopyPrompt'), 'Copy session statistics')
  const diff = read('non-git-diff.js')
  const telemetry = read('session-telemetry.js')
  assert.match(diff, /translate\(\)\('inlineDiffTitle'\)/)
  assert.match(telemetry, /window\.prompt\(t\('pulseCopyPrompt'\)/)
  assert.doesNotMatch(diff, /\|\| 'Diff Preview'/)
  assert.doesNotMatch(telemetry, /window\.prompt\('Copy session statistics'/)
})
