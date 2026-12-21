import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createTranslator } from '../src/shared/i18n.js'

const read = name => fs.readFileSync(new URL(`../src/client/features/${name}`, import.meta.url), 'utf8')

test('companion accessibility labels are localized without changing their roles', () => {
  const zh = createTranslator('zh-CN').t
  const en = createTranslator('en').t
  assert.equal(zh('mpPeriodicGrid'), '周期模型网格')
  assert.equal(en('mpPeriodicGrid'), 'Periodic model grid')
  assert.equal(zh('vialAriaLabel'), 'Prism 浅水上下文瓶')
  assert.equal(en('vialAriaLabel'), 'Prism Shallow-Water Context Vial')
  assert.equal(zh('mascotStage'), 'Prism 像素吉祥物（可拖动）')
  assert.equal(en('mascotStage'), 'Prism Pixel Mascots (drag freely)')
  const modelPicker = read('model-picker.js')
  const vial = read('liquid-vial.js')
  const mascots = read('pixel-mascots.js')
  assert.match(modelPicker, /t\('mpPeriodicGrid'\)/)
  assert.match(vial, /t\('vialAriaLabel'\)/)
  assert.match(mascots, /t\('mascotStage'\)/)
  assert.doesNotMatch(modelPicker, /aria-label', 'Periodic model grid'/)
  assert.doesNotMatch(vial, /aria-label', 'Prism Shallow-Water Context Vial'/)
  assert.doesNotMatch(mascots, /aria-label', 'Prism Pixel Mascots \(drag freely\)'/)
})
