import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createTranslator } from '../src/shared/i18n.js'

const studio = fs.readFileSync(new URL('../src/client/studio-panel.js', import.meta.url), 'utf8')
const wallpaper = fs.readFileSync(new URL('../src/client/features/wallpaper.js', import.meta.url), 'utf8')

test('wallpaper library supports localized batch selection and deletion', () => {
  const zh = createTranslator('zh-CN').t
  const en = createTranslator('en').t
  assert.equal(zh('wpSelectAll'), '全选壁纸')
  assert.equal(zh('wpDeleteSelected'), '删除所选壁纸')
  assert.equal(en('wpSelectAll'), 'Select all wallpapers')
  assert.equal(en('wpDeleteSelected'), 'Delete selected wallpapers')
  assert.match(studio, /selectedWallpaperIds = new Set\(\)/)
  assert.match(studio, /'aria-pressed': selectedWallpaperIds\.has\(item\.id\)/)
  assert.match(studio, /removeManyFromLibrary\(\[\.\.\.selectedWallpaperIds\]\)/)
  assert.match(studio, /wpDeleteSelectedConfirm/)
  assert.match(wallpaper, /const removeManyFromLibrary = async \(ids\) =>/)
  assert.match(wallpaper, /await idbDeleteKey\(`item:\$\{id\}`\)/)
  assert.match(wallpaper, /removeManyFromLibrary,/)
})
