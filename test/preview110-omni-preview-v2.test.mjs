import test from 'node:test'
import assert from 'node:assert/strict'
import {
  extractOmniPreviewPayload,
  getOmniPreviewDescriptor,
  isOmniPreviewablePath,
  openOmniPreview,
} from '../src/client/features/omni-preview.js'

function node(attrs = {}, parent = null, tagName = 'DIV') {
  return { parentElement: parent, tagName, getAttribute(name) { return attrs[name] ?? null } }
}

test('Omni v2 classifies native-safe text, image, media, and document formats', () => {
  assert.deepEqual(getOmniPreviewDescriptor('C:/work/readme.md'), { extension: '.md', kind: 'text' })
  assert.deepEqual(getOmniPreviewDescriptor('C:/work/diagram.png'), { extension: '.png', kind: 'image' })
  assert.deepEqual(getOmniPreviewDescriptor('C:/work/demo.webm'), { extension: '.webm', kind: 'media' })
  assert.deepEqual(getOmniPreviewDescriptor('C:/work/spec.pdf'), { extension: '.pdf', kind: 'document' })
  assert.equal(isOmniPreviewablePath('C:/work/demo.mp4'), true)
  assert.equal(isOmniPreviewablePath('C:/work/app.exe'), false)
})

test('Omni v2 enforces the 200 MiB host-preview size guard without reading files', () => {
  assert.equal(isOmniPreviewablePath('C:/work/large.mp4', { sizeBytes: 200 * 1024 * 1024 }), true)
  assert.equal(isOmniPreviewablePath('C:/work/too-large.mp4', { sizeBytes: 200 * 1024 * 1024 + 1 }), false)
  assert.equal(isOmniPreviewablePath('C:/work/unknown.mp4', { sizeBytes: 'unknown' }), true)
})

test('Omni v2 carries host size and format metadata into the session-scoped open call', () => {
  const row = node({
    'data-file-path': 'C:/work/report.pdf',
    'data-session-id': 'session-11',
    'data-workspace-root': 'C:/work',
    'data-file-size': '8192',
    'data-mime-type': 'application/pdf',
  })
  const link = node({ href: 'file:///C:/ignored.txt' }, row, 'A')
  const payload = extractOmniPreviewPayload(link, {})
  assert.equal(payload.sizeBytes, 8192)
  assert.equal(payload.mimeType, 'application/pdf')
  assert.deepEqual(payload.descriptor, { extension: '.pdf', kind: 'document' })
  const calls = []
  openOmniPreview({ target: { openFile(scope, path) { calls.push([scope, path]) } } }, payload)
  assert.deepEqual(calls, [[{ sessionId: 'session-11', cwd: 'C:/work' }, 'C:/work/report.pdf']])
})

test('Omni v2 blocks oversized native media before the host provider is called', () => {
  let called = false
  assert.throws(() => openOmniPreview({ target: { openFile() { called = true } } }, {
    sessionId: 'session-11', uri: 'C:/work/huge.mp4', sizeBytes: 200 * 1024 * 1024 + 1,
  }), /omniPreviewUnavailable/)
  assert.equal(called, false)
})
