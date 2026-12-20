import assert from 'node:assert/strict'
import { pinWallpaperItem, prioritizePinnedWallpaperItems } from '../src/client/features/wallpaper.js'

const items = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B', pinned: true }, { id: 'c', name: 'C' }]
assert.deepEqual(prioritizePinnedWallpaperItems(items).map((item) => item.id), ['b', 'a', 'c'])
const pinned = pinWallpaperItem(items, 'c', true)
assert.deepEqual(pinned.map((item) => item.id), ['b', 'c', 'a'])
assert.equal(pinned[1].pinned, true)
const unpinned = pinWallpaperItem(pinned, 'b', false)
assert.deepEqual(unpinned.map((item) => item.id), ['c', 'b', 'a'])
assert.equal(pinWallpaperItem(items, 'missing', true).length, 3)
console.log('preview.65 wallpaper pin ordering passed')
