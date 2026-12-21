import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createTranslator } from '../src/shared/i18n.js'

const source = fs.readFileSync(new URL('../src/client/studio-panel.js', import.meta.url), 'utf8')

test('wallpaper library controls expose localized accessible labels', () => {
  const zh = createTranslator('zh-CN').t
  const en = createTranslator('en').t
  assert.equal(zh('wpMoveUp'), '上移壁纸')
  assert.equal(zh('wpMoveDown'), '下移壁纸')
  assert.equal(zh('wpDelete'), '删除壁纸')
  assert.equal(en('wpMoveUp'), 'Move wallpaper up')
  assert.equal(en('wpMoveDown'), 'Move wallpaper down')
  assert.equal(en('wpDelete'), 'Delete wallpaper')
  assert.match(source, /'aria-label': t\('wpMoveUp'\)/)
  assert.match(source, /'aria-label': t\('wpMoveDown'\)/)
  assert.match(source, /'aria-label': t\('wpDelete'\)/)
})
