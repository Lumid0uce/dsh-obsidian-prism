import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createTranslator } from '../src/shared/i18n.js'

const source = fs.readFileSync(new URL('../src/client/features/liquid-vial.js', import.meta.url), 'utf8')

test('context vial usage tooltip is localized and preserves both values', () => {
  const zh = createTranslator('zh-CN').t
  const en = createTranslator('en').t
  assert.equal(zh('pulseVialUsage').replace('{used}', '12K').replace('{max}', '200'), '上下文 ~12K / 200K')
  assert.equal(en('pulseVialUsage').replace('{used}', '12K').replace('{max}', '200'), 'Context ~12K / 200K')
  assert.match(source, /t\('pulseVialUsage'\)/)
  assert.match(source, /replace\('\{used\}', formatK\(tokens\)\)/)
  assert.match(source, /replace\('\{max\}', String\(cfg\.vialCeilingK\)\)/)
  assert.doesNotMatch(source, /hud\.title = `Context ~\$\{formatK\(tokens\)\} \/ \$\{cfg\.vialCeilingK\}K`/)
})
