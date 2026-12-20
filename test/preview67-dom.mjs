import assert from 'node:assert/strict'
import { orphanWallpaperIds } from '../src/client/features/wallpaper.js'

const keys = ['active', 'library_v2', 'item:keep', 'item:orphan-a', 'item:orphan-b', 'other']
assert.deepEqual(orphanWallpaperIds(keys, [{ id: 'keep' }]), ['item:orphan-a', 'item:orphan-b'])
assert.deepEqual(orphanWallpaperIds(keys, []), ['item:keep', 'item:orphan-a', 'item:orphan-b'])
assert.deepEqual(orphanWallpaperIds(null, []), [])
console.log('preview.67 wallpaper orphan cleanup passed')
