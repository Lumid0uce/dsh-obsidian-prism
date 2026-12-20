import assert from 'node:assert/strict'
import { safeResolveWallpaperFile, parseWallpaperRange } from '../src/host/index.js'
import { collectSessionJobs } from '../src/client/features/overview-card.js'

assert.doesNotThrow(() => safeResolveWallpaperFile('C:/wallpapers', '%ZZ.png'))
assert.equal(safeResolveWallpaperFile('C:/wallpapers', '%ZZ.png'), null)

assert.deepEqual(parseWallpaperRange('bytes=0-9', 100), { start: 0, end: 9 })
assert.deepEqual(parseWallpaperRange('bytes=-10', 100), { start: 90, end: 99 })
assert.deepEqual(parseWallpaperRange('bytes=10-', 100), { start: 10, end: 99 })
for (const value of ['bytes=abc-', 'bytes=10-abc', 'bytes=0-1,4-5', 'bytes=10-5', 'bytes=-0']) {
  assert.equal(parseWallpaperRange(value, 100), null, value)
}

const jobs = collectSessionJobs({
  rows: {
    root: [
      { id: 'upper', status: 'RUNNING', owner: 'root' },
      { id: 'active', status: 'active', owner: 'root' },
      { id: 'queued', status: 'QUEUED', owner: 'root' },
      { id: 'done', status: 'COMPLETED', owner: 'root' },
    ],
  },
}, new Set(['root']))
assert.equal(jobs.runningCount, 3)
assert.deepEqual(jobs.items.filter((item) => item.running).map((item) => item.id).sort(), ['active', 'queued', 'upper'])
console.log('preview.59 regressions passed (malformed URL, strict ranges, 3 active jobs)')
