import test from 'node:test'
import assert from 'node:assert/strict'
import {
  extractOmniPreviewPayload,
  findOmniPreviewProvider,
  isOmniPreviewablePath,
  isSensitiveOmniPath,
  normalizeOmniLocalPath,
  openOmniPreview,
} from '../src/client/features/omni-preview.js'

function node(attrs = {}, parent = null, tagName = 'DIV') {
  return {
    parentElement: parent,
    tagName,
    getAttribute(name) { return attrs[name] ?? null },
  }
}

test('Omni path gate accepts local text formats and rejects URLs, binaries, traversal, and secrets', () => {
  assert.equal(normalizeOmniLocalPath('file:///C:/work/notes.md'), 'C:/work/notes.md')
  assert.equal(isOmniPreviewablePath('C:/work/data.json'), true)
  assert.equal(isOmniPreviewablePath('C:/work/table.csv'), true)
  assert.equal(isOmniPreviewablePath('C:/work/image.png'), true)
  assert.equal(isOmniPreviewablePath('https://example.test/a.md'), false)
  assert.equal(isOmniPreviewablePath('C:/work/../secrets.md'), false)
  assert.equal(isSensitiveOmniPath('C:/work/.env'), true)
})

test('payload extraction requires explicit session metadata and preserves workspace scope', () => {
  const row = node({ 'data-file-path': 'C:/work/readme.md', 'data-session-id': 'session-9', 'data-workspace-root': 'C:/work' })
  const link = node({ href: 'file:///C:/ignored.txt' }, row, 'A')
  assert.deepEqual(extractOmniPreviewPayload(link, {}), {
    uri: 'C:/work/readme.md', sessionId: 'session-9', workspaceRoot: 'C:/work',
    sizeBytes: null, mimeType: '', descriptor: { extension: '.md', kind: 'text' },
  })
})

test('native provider discovery is passive and open is session-scoped', () => {
  const calls = []
  const sidebar = { openFile(scope, path) { calls.push([scope, path]) } }
  const provider = findOmniPreviewProvider(name => name === 'betterSidebar' ? sidebar : undefined)
  assert.equal(calls.length, 0)
  assert.equal(openOmniPreview(provider, { sessionId: 's', uri: 'C:/work/a.json', workspaceRoot: 'C:/work' }), true)
  assert.deepEqual(calls, [[{ sessionId: 's', cwd: 'C:/work' }, 'C:/work/a.json']])
})

test('native preview refuses missing identity and sensitive files before host call', () => {
  let called = false
  const provider = { target: { openFile() { called = true } } }
  assert.throws(() => openOmniPreview(provider, { uri: 'C:/work/a.md' }), /omniPreviewUnavailable/)
  assert.throws(() => openOmniPreview(provider, { sessionId: 's', uri: 'C:/work/.env' }), /omniPreviewUnavailable/)
  assert.equal(called, false)
})
