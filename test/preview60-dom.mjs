import assert from 'node:assert/strict'
import { flattenModelSnapshot, modelPanelIsUsable, normalizeModelIdentity, periodicModelLayout } from '../src/client/features/model-picker.js'
import { restartStreamFallback, streamFadeCapability } from '../src/client/features/workbench-enhancer.js'
import { pickPathEditor } from '../src/client/features/reading-nav.js'
import { reorderWallpaperItems } from '../src/client/features/wallpaper.js'
import { aggregateAllSessions, serializeSessionStatsCsv, serializeSessionStatsJson } from '../src/client/features/session-telemetry.js'

assert.equal(normalizeModelIdentity(7), '7')
const snapshot = { current: { provider: 7, model: 42 }, groups: [{ id: '7', name: 'Provider', models: [{ id: '42', name: 'Model' }] }] }
assert.equal(flattenModelSnapshot(snapshot)[0].selected, true)
assert.deepEqual(periodicModelLayout([{ providerId: 'b', modelId: 'z' }, { providerId: 'a', modelId: 'z' }]).map((x) => x.providerId), ['a', 'b'])

const fakeRows = [{ getAttribute: () => null, hidden: false, textContent: 'Model' }]
const fakeList = { isConnected: true, querySelectorAll: () => fakeRows }
assert.equal(modelPanelIsUsable({ isConnected: true, hidden: false, getAttribute: () => null }, fakeList), true)
assert.equal(modelPanelIsUsable({ isConnected: true, hidden: true, getAttribute: () => null }, fakeList), false)

assert.deepEqual(streamFadeCapability({ highlights: false }), { active: true, nativeHighlights: false, fallback: true })
const fallbackOps = []
const fallbackScope = { offsetWidth: 1, removeAttribute: name => fallbackOps.push(`remove:${name}`), setAttribute: (name, value) => fallbackOps.push(`set:${name}=${value}`) }
assert.equal(restartStreamFallback(fallbackScope), true)
assert.deepEqual(fallbackOps, ['remove:data-dsh-prism-stream-fallback', 'set:data-dsh-prism-stream-fallback=1'])
assert.equal(pickPathEditor(['a', 'b'], 'b'), 'b')
assert.equal(pickPathEditor(['a', 'b'], 'c'), null)
assert.deepEqual(reorderWallpaperItems([{ id: 'a' }, { id: 'b' }, { id: 'c' }], 'c', -2).map((x) => x.id), ['c', 'a', 'b'])

const aggregate = aggregateAllSessions({ one: { title: 'One', projectionValues: { sessionStats: { billedTotal: 11 } } } })
assert.equal(typeof serializeSessionStatsJson(aggregate), 'string')
assert.match(serializeSessionStatsCsv(aggregate), /^id,title,model,provider,status,billedTotal/)
console.log('preview.60 regressions passed (model IDs, native fallback, stream fallback, editor choice, wallpaper order, stats export)')
