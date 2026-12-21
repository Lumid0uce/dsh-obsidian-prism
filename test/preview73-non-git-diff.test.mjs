import test from 'node:test'
import assert from 'node:assert/strict'
import {
  callNonGitDiff,
  extractNonGitDiffPayload,
  findNonGitDiffProvider,
  findNonGitNativePreview,
  isSensitiveDiffPath,
  normalizeNonGitDiffResponse,
  openNonGitNativePreview,
} from '../src/client/features/non-git-diff.js'

function node(attrs = {}, parent = null) {
  return {
    parentElement: parent,
    getAttribute(name) { return attrs[name] ?? null },
  }
}

test('non-Git path privacy gate rejects secrets and traversal but allows ordinary workspace files', () => {
  assert.equal(isSensitiveDiffPath('C:/work/.env.local'), true)
  assert.equal(isSensitiveDiffPath('C:/Users/me/.ssh/id_ed25519'), true)
  assert.equal(isSensitiveDiffPath('C:/work/../secrets.txt'), true)
  assert.equal(isSensitiveDiffPath('C:/work/src/app.js'), false)
})

test('payload extraction accepts DSH data attributes and exact zero step index', () => {
  const row = node({ 'data-cascade-id': 'cascade-7', 'data-step-index': '0', 'data-uri': 'C:/work/src/app.js' })
  const badge = node({}, row)
  assert.deepEqual(extractNonGitDiffPayload(badge, row, {}), {
    cascadeId: 'cascade-7', stepIndex: 0, uri: 'C:/work/src/app.js', fileName: 'app.js', workspaceRoot: '', sessionId: ''
  })
})

test('payload extraction accepts the host bridge metadata fallback', () => {
  const bridge = { readStepMeta: () => ({ cascadeId: 'bridge-c', stepIndex: 4, uri: 'C:/work/bridge.ts' }) }
  const payload = extractNonGitDiffPayload(node(), node(), { __dshHostLsBridge: bridge })
  assert.equal(payload.cascadeId, 'bridge-c')
  assert.equal(payload.stepIndex, 4)
  assert.equal(payload.fileName, 'bridge.ts')
})

test('unified response is normalized without exposing raw HTML', () => {
  const result = normalizeNonGitDiffResponse({ diff: '--- a/app.js\n+++ b/app.js\n@@ -1 +1 @@\n-old\n+new' })
  assert.equal(result.additions, 1)
  assert.equal(result.deletions, 1)
  assert.deepEqual(result.lines.map(line => line.kind), ['meta', 'meta', 'meta', 'del', 'add'])
  assert.equal(result.lines[4].text, 'new')
  assert.equal(result.lines[3].oldLine, 1)
  assert.equal(result.lines[4].newLine, 1)
})

test('DSH envelope and structured line variants are accepted, while empty diffs stay hidden', () => {
  const result = normalizeNonGitDiffResponse({ ok: true, value: { diff: { lines: [{ kind: 'add', text: 'x', newLine: 9 }] } } })
  assert.equal(result.additions, 1)
  assert.equal(result.lines[0].newLine, 9)
  assert.equal(normalizeNonGitDiffResponse({ ok: true, value: { lines: [] } }), null)
})

test('new-file responses and structured lines preserve bounded state', () => {
  const result = normalizeNonGitDiffResponse({ isNewFile: true, lines: [{ kind: 'add', text: '<b>safe text</b>' }] })
  assert.equal(result.isNewFile, true)
  assert.equal(result.lines[0].text, '<b>safe text</b>')
  assert.equal(result.lines.length, 1)
})

test('provider discovery is passive and prefers host service methods', () => {
  let calls = 0
  const service = { getCodeActionDiff() { calls++ } }
  const provider = findNonGitDiffProvider(name => name === 'languageService' ? service : undefined, {})
  assert.equal(provider.kind, 'service')
  assert.equal(calls, 0)
})

test('bridge invocation uses only cascadeId and stepIndex', async () => {
  const requests = []
  const provider = { kind: 'bridge', target: { callLs(name, payload) { requests.push([name, payload]); return { diff: '+line' } } } }
  const result = await callNonGitDiff(provider, { cascadeId: 'c', stepIndex: 2, uri: 'C:/work/a.js' })
  assert.deepEqual(requests, [['getCodeActionDiff', { cascadeId: 'c', stepIndex: 2 }]])
  assert.equal(result.additions, 1)
})

test('sensitive URI is blocked before bridge invocation', async () => {
  let called = false
  const provider = { kind: 'bridge', target: { callLs() { called = true; return { diff: '+secret' } } } }
  await assert.rejects(() => callNonGitDiff(provider, { cascadeId: 'c', stepIndex: 1, uri: 'C:/work/.env' }), /inlineDiffSensitive/)
  assert.equal(called, false)
})

test('native preview stays passive until clicked and passes session-scoped path', () => {
  const calls = []
  const sidebar = { openFile(scope, path) { calls.push([scope, path]) } }
  const provider = findNonGitNativePreview(name => name === 'betterSidebar' ? sidebar : undefined)
  assert.equal(calls.length, 0)
  assert.equal(openNonGitNativePreview(provider, { sessionId: 's-1', uri: 'C:/work/src/app.js', workspaceRoot: 'C:/work' }), true)
  assert.deepEqual(calls, [[{ sessionId: 's-1', cwd: 'C:/work' }, 'C:/work/src/app.js']])
})

test('native preview rejects missing session identity and sensitive files', () => {
  const provider = { target: { openFile() { throw new Error('must not call') } } }
  assert.throws(() => openNonGitNativePreview(provider, { uri: 'C:/work/app.js' }), /inlineDiffNativeUnavailable/)
  assert.throws(() => openNonGitNativePreview(provider, { sessionId: 's', uri: 'C:/work/.env' }), /inlineDiffNativeUnavailable/)
})
