import test from 'node:test'
import assert from 'node:assert/strict'
import { attachPageReloadLifecycle, createHostHotReloadBridge } from '../src/client/hot-reload.js'

test('pagehide performs one complete client teardown and cleanup detaches the hook', () => {
  const listeners = new Map()
  const fakeWindow = {
    addEventListener(type, fn, options) { listeners.set(type, { fn, options }) },
    removeEventListener(type, fn) {
      if (listeners.get(type)?.fn === fn) listeners.delete(type)
    },
  }
  let disposed = 0
  const cleanup = attachPageReloadLifecycle(fakeWindow, () => { disposed += 1 })
  assert.equal(listeners.get('pagehide').options.once, true)
  const pagehide = listeners.get('pagehide')
  pagehide.fn()
  if (pagehide.options.once) listeners.delete('pagehide')
  listeners.get('pagehide')?.fn()
  assert.equal(disposed, 1)
  cleanup()
  assert.equal(listeners.has('pagehide'), false)
})

test('Ctrl+R asks the host to replace plugins before refreshing the page', async () => {
  const listeners = new Map()
  const fakeWindow = {
    addEventListener(type, fn) { listeners.set(type, fn) },
    removeEventListener(type, fn) { if (listeners.get(type) === fn) listeners.delete(type) },
  }
  const fakeLocation = { reloadCalls: 0, reload() { this.reloadCalls += 1 } }
  let hostCalls = 0
  const hotReload = { reloadHost: async () => { hostCalls += 1; return { ok: true, reloaded: true } } }
  const cleanup = attachPageReloadLifecycle(fakeWindow, () => {}, { hotReload, locationLike: fakeLocation })
  const event = { key: 'r', ctrlKey: true, metaKey: false, altKey: false, shiftKey: false, defaultPrevented: false, preventDefault() { this.prevented = true } }
  listeners.get('keydown')(event)
  await new Promise(resolve => setTimeout(resolve, 0))
  assert.equal(event.prevented, true)
  assert.equal(hostCalls, 1)
  assert.equal(fakeLocation.reloadCalls, 0, 'the host bridge owns the successful refresh')
  cleanup()
})

test('host hot reload posts to dsh-unlag and refreshes only after a replaceable response', async () => {
  const calls = []
  const fakeLocation = { reloadCalls: 0, reload() { this.reloadCalls += 1 } }
  const bridge = createHostHotReloadBridge({
    now: () => 123,
    locationLike: fakeLocation,
    fetchImpl: async (url, options) => {
      calls.push({ url, options })
      return { ok: true, status: 200, async json() { return { status: 'done', operationId: 7 } } }
    },
  })

  const result = await bridge.reloadHost()
  assert.equal(result.ok, true)
  assert.equal(result.replaceable, true)
  assert.equal(result.reloaded, true)
  assert.equal(fakeLocation.reloadCalls, 1)
  assert.equal(calls.length, 1)
  assert.match(calls[0].url, /^\/dsh-unlag\/reload\?requestId=dsh-obsidian-prism%3A123$/)
  assert.equal(calls[0].options.method, 'POST')
  assert.equal(calls[0].options.cache, 'no-store')
  assert.equal(calls[0].options.headers['x-dsh-unlag'], '1')
  assert.deepEqual(JSON.parse(calls[0].options.body), { plugins: true, page: true })
})

test('host hot reload leaves the page intact when DSH reports pending plugins', async () => {
  let reloadCalls = 0
  const bridge = createHostHotReloadBridge({
    locationLike: { reload() { reloadCalls += 1 } },
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      async json() { return { status: 'done', pending: ['dsh-obsidian-prism'] } },
    }),
  })
  const result = await bridge.reloadHost()
  assert.equal(result.ok, true)
  assert.equal(result.replaceable, false)
  assert.deepEqual(result.pending, ['dsh-obsidian-prism'])
  assert.equal(reloadCalls, 0)
})

test('disposed host bridge refuses a later reload request', async () => {
  let fetchCalls = 0
  const bridge = createHostHotReloadBridge({ fetchImpl: async () => { fetchCalls += 1 } })
  bridge.dispose()
  const result = await bridge.reloadHost()
  assert.deepEqual(result, { ok: false, status: 'disposed' })
  assert.equal(fetchCalls, 0)
})

