import assert from 'node:assert/strict'
import { nativeTabPath } from '../src/client/features/native-artifacts.js'

const resource = 'dsh-resource://file/session/42/repo/src/a.ts'
const scope = { sessionId: 42, cwd: 'C:/dev' }
const tab = { sessionId: '42', tabId: 'tab-1', contentId: resource, title: 'a.ts' }
const path = nativeTabPath(tab, scope)
assert.equal(path, 'C:/dev/repo/src/a.ts')
assert.equal(nativeTabPath({ ...tab, sessionId: '43' }, scope), '')
assert.equal(nativeTabPath({ ...tab, contentId: 'dsh-resource://file/session/43/repo/src/a.ts' }, scope), '')
console.log(`mixed session identity tab path passed (${path})`)
