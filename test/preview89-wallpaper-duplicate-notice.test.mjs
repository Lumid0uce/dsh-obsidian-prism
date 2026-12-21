import test from 'node:test'
import assert from 'node:assert/strict'
import { duplicateWallpaperIds, formatWallpaperSaveNotice } from '../src/client/features/wallpaper.js'

test('duplicate wallpaper notice distinguishes replacement from a new save', () => {
  const t = key => ({ msgWallpaperSaved: '已保存', msgWallpaperReplaced: '已替换同名壁纸' }[key] || key)
  assert.equal(formatWallpaperSaveNotice(false, t), '已保存')
  assert.equal(formatWallpaperSaveNotice(true, t), '已替换同名壁纸')
})

test('duplicate detection uses normalized names and ignores missing IDs', () => {
  assert.deepEqual(duplicateWallpaperIds([
    { id: 'old', name: '  Scene.PNG ' },
    { name: 'scene.png' },
    { id: 'other', name: 'other.png' },
  ], 'scene.png'), ['old'])
})
