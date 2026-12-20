import assert from 'node:assert/strict'
import { duplicateWallpaperIds, normalizeWallpaperName } from '../src/client/features/wallpaper.js'

assert.equal(normalizeWallpaperName('  Scene.PNG '), 'scene.png')
assert.deepEqual(duplicateWallpaperIds([
  { id: 'a', name: 'Scene.PNG' },
  { id: 'b', name: 'scene.png' },
  { id: 'c', name: 'other.png' },
], ' SCENE.PNG '), ['a', 'b'])
console.log('preview.70 wallpaper duplicate normalization passed')
