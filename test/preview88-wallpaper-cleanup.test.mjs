import test from 'node:test'
import assert from 'node:assert/strict'
import { formatWallpaperCleanupNotice, orphanWallpaperIds } from '../src/client/features/wallpaper.js'

test('wallpaper cleanup notice is localized and clamps invalid counts', () => {
  const t = key => key === 'wpCleanupDone' ? '已清理 {n} 个失效素材' : key
  assert.equal(formatWallpaperCleanupNotice(2, t), '已清理 2 个失效素材')
  assert.equal(formatWallpaperCleanupNotice(-1, t), '已清理 0 个失效素材')
  assert.equal(formatWallpaperCleanupNotice('bad', t), '已清理 0 个失效素材')
})

test('orphan cleanup remains scoped to unindexed wallpaper blobs', () => {
  assert.deepEqual(orphanWallpaperIds(['active', 'item:keep', 'item:stale'], [{ id: 'keep' }]), ['item:stale'])
})
