import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import {
  resolveFileLanguageBadge,
  classifyInlineCodeFilename,
  classifyGithubLink,
  parseChipFileTarget,
  isSafeChipPath,
  resolveChipWorkspacePath,
  buildSessionFileAddress,
  rankWorkspaceFileMatches,
  pickBestWorkspaceFileMatch,
  extractPathsAndRootsFromText,
  createChatFileChipsController,
} from '../src/client/features/chat-file-chips.js'
import { nativeTabPath } from '../src/client/features/native-artifacts.js'
import { DEFAULT_CONFIG } from '../src/shared/config-schema.js'

const require = createRequire(import.meta.url)
let JSDOM
try { ({ JSDOM } = require('jsdom')) } catch { /* optional dev dependency */ }
const domTest = (name, fn) => test(name, { skip: !JSDOM && 'jsdom not installed' }, fn)

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

test('chatFileChips defaults to enabled in CONFIG_SCHEMA', () => {
  assert.equal(DEFAULT_CONFIG.chatFileChips, true)
})

test('resolveFileLanguageBadge extracts language badges across URIs, Windows paths, and line anchors', () => {
  assert.deepEqual(resolveFileLanguageBadge('file:///C:/repo/src/client/features/reading-nav.js#L5-L42'), { badge: 'JS', tone: 'js' })
  assert.deepEqual(resolveFileLanguageBadge('C:\\Users\\demo\\audit-regressions.test.mjs:2326:5'), { badge: 'JS', tone: 'js' })
  assert.deepEqual(resolveFileLanguageBadge('src/components/Header.tsx#L12'), { badge: 'TSX', tone: 'ts' })
  assert.deepEqual(resolveFileLanguageBadge('src/client/styles/overview-card.css'), { badge: 'CSS', tone: 'css' })
  assert.deepEqual(resolveFileLanguageBadge('CHANGELOG.md'), { badge: 'MD', tone: 'md' })
  assert.deepEqual(resolveFileLanguageBadge('package.json'), { badge: 'JSON', tone: 'json' })
  assert.deepEqual(resolveFileLanguageBadge('scripts/deploy.py'), { badge: 'PY', tone: 'py' })
  assert.deepEqual(resolveFileLanguageBadge('crates/core/lib.rs'), { badge: 'RS', tone: 'rs' })
  assert.deepEqual(resolveFileLanguageBadge('cmd/server/main.go'), { badge: 'GO', tone: 'go' })
  assert.deepEqual(resolveFileLanguageBadge('Dockerfile'), { badge: 'DKR', tone: 'go' })
  assert.equal(resolveFileLanguageBadge('src/folder/'), null)
})

test('classifyInlineCodeFilename matches real filenames while rejecting expressions, versions, and brands', () => {
  assert.deepEqual(classifyInlineCodeFilename('reading-nav.js'), { badge: 'JS', tone: 'js' })
  assert.deepEqual(classifyInlineCodeFilename('audit-regressions.test.mjs'), { badge: 'JS', tone: 'js' })
  assert.deepEqual(classifyInlineCodeFilename('client.js'), { badge: 'JS', tone: 'js' })
  assert.deepEqual(classifyInlineCodeFilename('src/client/main.js#L12-L20'), { badge: 'JS', tone: 'js' })
  assert.deepEqual(classifyInlineCodeFilename('overview-card.css'), { badge: 'CSS', tone: 'css' })
  assert.deepEqual(classifyInlineCodeFilename('package.json'), { badge: 'JSON', tone: 'json' })
  assert.deepEqual(classifyInlineCodeFilename('unlag-reload.log'), { badge: 'LOG', tone: 'cfg' })
  assert.deepEqual(classifyInlineCodeFilename('src/native/bridge.c'), { badge: 'C', tone: 'cpp' })

  // Must NOT misclassify code expressions, versions, CLI commands, domains, or JS brands
  for (const token of [
    'npm run verify',
    'prismSessionId',
    'data-conversation-session',
    '--op-chip-bg',
    'v1.2.9',
    '0.4.0-rc.1',
    'Node.js',
    'Next.js',
    'React.js',
    'Vue.js',
    'console.log',
    'git.diff',
    'res.json()',
    'res.json',
    'el.html',
    'a.c',
    'rect.h',
    'history.go',
    'github.com',
    'https://github.com/Lumid0uce/dsh-obsidian-prism',
  ]) {
    assert.equal(classifyInlineCodeFilename(token), null, `Expected "${token}" not to be classified as a filename`)
  }
})

test('classifyGithubLink distinguishes PRs, comments, issues, releases, commits, and blob file links', () => {
  assert.deepEqual(
    classifyGithubLink('https://github.com/Lumid0uce/dsh-obsidian-prism/pull/10', '#10'),
    { kind: 'pr', number: '10' },
  )
  assert.deepEqual(
    classifyGithubLink('https://github.com/Lumid0uce/dsh-obsidian-prism/pull/10#issuecomment-8172201834', '评论'),
    { kind: 'pr-comment', number: '10' },
  )
  assert.deepEqual(
    classifyGithubLink('https://github.com/Lumid0uce/dsh-obsidian-prism/issues/9', '#9'),
    { kind: 'issue', number: '9' },
  )
  assert.deepEqual(
    classifyGithubLink('https://github.com/Lumid0uce/dsh-obsidian-prism/releases/tag/v1.2.8', 'v1.2.8'),
    { kind: 'release', tag: 'v1.2.8' },
  )
  assert.deepEqual(
    classifyGithubLink('https://github.com/Lumid0uce/dsh-obsidian-prism/commit/cf7b51c793a3083979c784f58d7749b2511980cf', 'cf7b51c'),
    { kind: 'commit', sha: 'cf7b51c' },
  )
  assert.deepEqual(
    classifyGithubLink('https://github.com/Lumid0uce/dsh-obsidian-prism/blob/main/src/client/features/reading-nav.js#L21', 'reading-nav.js'),
    { kind: 'blob-file', fileBadge: { badge: 'JS', tone: 'js' } },
  )
  assert.deepEqual(
    classifyGithubLink('https://github.com/RMvdesi/obsidian-prism', 'RMvdesi/obsidian-prism'),
    { kind: 'repo', repo: 'RMvdesi/obsidian-prism' },
  )
  assert.equal(classifyGithubLink('https://github.com/settings/tokens', 'tokens'), null)
})

test('parseChipFileTarget decodes file URIs and extracts line anchors across Windows and POSIX', () => {
  assert.deepEqual(
    parseChipFileTarget('file:///C:/repo/src/client/features/reading-nav.js#L21-L45'),
    { path: 'C:/repo/src/client/features/reading-nav.js', line: 21 },
  )
  assert.deepEqual(
    parseChipFileTarget('file:///Users/demo/project/src/main.ts#L9C3'),
    { path: '/Users/demo/project/src/main.ts', line: 9 },
  )
  assert.deepEqual(
    parseChipFileTarget('C:\\repo\\test\\audit-regressions.test.mjs:2326:5'),
    { path: 'C:\\repo\\test\\audit-regressions.test.mjs', line: 2326 },
  )
  assert.deepEqual(
    parseChipFileTarget('src/client/main.js:118'),
    { path: 'src/client/main.js', line: 118 },
  )
  assert.deepEqual(
    parseChipFileTarget('reading-nav.js'),
    { path: 'reading-nav.js', line: undefined },
  )
})

test('isSafeChipPath enforces traversal, UNC, and sensitive-file shields', () => {
  assert.equal(isSafeChipPath('reading-nav.js'), true)
  assert.equal(isSafeChipPath('src/client/features/reading-nav.js'), true)
  assert.equal(isSafeChipPath('C:\\repo\\client.js'), true)
  assert.equal(isSafeChipPath('/Users/demo/repo/package.json'), true)

  for (const unsafe of [
    '',
    '../secret.js',
    'src/../../etc/passwd',
    '\\\\evil-server\\share\\payload.js',
    '//evil-server/share/payload.js',
    '.env',
    '.env.production',
    'config/.env.local',
    '.npmrc',
    '.ssh/id_rsa',
    'keys/server.pem',
    'secrets.json',
    'C:\\Users\\demo\\state.vscdb',
    '/Users/demo/.dsh/conversations/abc.db',
    'https://example.com/a.js',
    'src/dir/',
  ]) {
    assert.equal(isSafeChipPath(unsafe), false, `Expected "${unsafe}" to be rejected by isSafeChipPath`)
  }
})

test('resolveChipWorkspacePath, buildSessionFileAddress, and pickBestWorkspaceFileMatch match DSH 0.4.0 semantics', () => {
  const resolvedWin = resolveChipWorkspacePath('C:\\Users\\demo\\repo', 'src/client/main.js')
  assert.equal(resolvedWin, 'C:\\Users\\demo\\repo\\src\\client\\main.js')

  const winAddr = buildSessionFileAddress('sess-42', resolvedWin)
  assert.equal(winAddr, 'dsh-resource://file/session/sess-42/C:/Users/demo/repo/src/client/main.js')
  assert.equal(
    nativeTabPath({ sessionId: 'sess-42', contentId: winAddr }, { sessionId: 'sess-42', cwd: 'C:\\Users\\demo\\repo' }),
    'C:/Users/demo/repo/src/client/main.js',
  )

  const posixAddr = buildSessionFileAddress('sess-42', '/Users/demo/repo/client.js', 'ssh-1')
  assert.equal(posixAddr, 'dsh-resource://file/session/sess-42//Users/demo/repo/client.js?host=ssh-1')

  const best = pickBestWorkspaceFileMatch([
    { path: 'src/client/features', kind: 'directory' },
    { path: 'src/client/features/prism-rim.js', type: 'directory' },
    { path: 'dist/nested/deep/reading-nav.js', kind: 'file' },
    { path: 'src/client/features/reading-nav.js', type: 'file' },
    { path: '.env', kind: 'file' },
  ], 'reading-nav.js')
  assert.equal(best, 'src/client/features/reading-nav.js')
})

test('extractPathsAndRootsFromText extracts external project roots, relative subpaths, and dsh-* package names', () => {
  const hints = extractPathsAndRootsFromText(
    "Set-Location 'C:\\Users\\demo\\scratch\\dsh-obsidian-prism'; git diff src/client/features/prism-rim.js",
    'C:\\Users\\demo',
  )
  assert.ok(hints.roots.includes('C:\\Users\\demo\\scratch\\dsh-obsidian-prism'))
  assert.ok(hints.files.includes('src/client/features/prism-rim.js'))
  assert.ok(hints.dshPackages.includes('dsh-obsidian-prism'))
})

test('extractPathsAndRootsFromText recognizes DSH desktop profile context, node_modules/.local-deps roots, and escaped Windows paths', () => {
  assert.deepEqual(classifyInlineCodeFilename('pnpm-workspace.yaml'), { badge: 'YML', tone: 'yml' })
  assert.equal(isSafeChipPath('pnpm-workspace.yaml'), true)

  const profileTurn = extractPathsAndRootsFromText(
    '更新已完成：dsh-purge-community 1.7.11 -> 1.9.3，已安装到 desktop profile。原因：pnpm-workspace.yaml 里有一条 override，而 package.json 里写的已经是 1.9.3。',
    'C:\\Users\\demo',
  )
  assert.equal(profileTurn.mentionsDesktopProfile, true)
  assert.ok(profileTurn.dshPackages.includes('dsh-purge-community'))

  const escaped = extractPathsAndRootsFromText(
    '{"path":"C:\\\\Users\\\\demo\\\\.dsh\\\\profiles\\\\desktop\\\\node_modules\\\\dsh-purge-community\\\\package.json"}',
    'C:\\Users\\demo',
  )
  assert.ok(
    escaped.roots.some((r) => r.replace(/\\/g, '/').toLowerCase() === 'c:/users/demo/.dsh/profiles/desktop'),
    `expected desktop profile root in ${JSON.stringify(escaped.roots)}`,
  )
})

test('wallpaper-optics dark inline-code rule never overrides file-chip hover/missing states and chip toast respects CSS contracts', () => {
  const wpCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/wallpaper-optics.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const chipCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/chat-file-chips.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

  assert.equal(chipCss.includes(':has('), false, 'chat-file-chips.css must not use :has()')
  assert.match(
    wpCss,
    /:not\(pre\)\s*>\s*code:not\(\[data-op-file-chip\]\):not\(\[data-op-chip-wrapper\]\)/,
    'wallpaper-optics.css dark inline-code !important rule must exclude [data-op-file-chip] and [data-op-chip-wrapper]',
  )
  assert.match(
    chipCss,
    /#dsh-prism-chip-toast\s*\{[^}]*corner-shape:\s*round\s*!important;[^}]*pointer-events:\s*none;/,
    'chat-file-chips.css must style #dsh-prism-chip-toast with explicit superellipse-safe corner-shape and pointer-events: none',
  )
  assert.match(chipCss, /var\(--op-blur-float/, 'chat-file-chips.css toast must consume --op-blur-float')
})

test('extractPathsAndRootsFromText harvests arbitrary relative asset paths and dir hints while filtering URLs and prose', () => {
  const hints = extractPathsAndRootsFromText(
    '查看 `_upstream-obsidian-prism/assets/screenshots/optics.webp`，以及目录（_upstream-obsidian-prism/assets/screenshots/）和 assets/icons/；忽略 https://example.com/assets/fake.webp、HTTP/1.1、image/webp、2026/12/30、read/write、<br/> 和 ../secret/leak.js。',
    'C:\\Users\\demo',
  )
  assert.ok(hints.files.includes('_upstream-obsidian-prism/assets/screenshots/optics.webp'))
  assert.ok(hints.dirs.includes('_upstream-obsidian-prism/assets/screenshots'))
  assert.ok(hints.dirs.includes('assets/icons'))
  assert.equal(hints.files.some((f) => f.includes('fake.webp') || f.includes('leak.js') || f.includes('HTTP')), false)
  assert.equal(hints.dirs.some((d) => ['image/webp', '2026/12/30', 'read/write', 'br', '../secret'].includes(d)), false)

  const ranked = rankWorkspaceFileMatches([
    '_upstream-obsidian-prism/assets/screenshots/optics.webp',
    'dist/optics.webp',
    'docs/optics.webp',
  ], 'optics.webp', { limit: 6, preferRecency: true })
  assert.deepEqual(ranked, [
    '_upstream-obsidian-prism/assets/screenshots/optics.webp',
    'docs/optics.webp',
    'dist/optics.webp',
  ])
})

domTest('fast path: memoryHints file & dir hints resolve optics.webp via stat with 0 workspaceFiles.search and 0 fileReferences.list calls', async (t) => {
  const dom = new JSDOM(`<!doctype html><body>
    <div data-conversation-content data-conversation-session="sess-fast">
      <article class="GRA1Wq_markdown" data-message-bubble>
        <p>对比图 <code id="chip-file-hint">optics.webp</code>，以及目录 <code>_upstream-obsidian-prism/assets/screenshots/</code> 下的 <code id="chip-dir-hint">palette.webp</code>。</p>
      </article>
    </div>
  </body>`, { url: 'https://example.invalid/' })
  t.after(() => dom.window.close())

  const opened = []
  let searchCalls = 0
  let listCalls = 0
  const statPaths = []
  const existing = new Set([
    'c:/repo/_upstream-obsidian-prism/assets/screenshots/optics.webp',
    'c:/repo/_upstream-obsidian-prism/assets/screenshots/palette.webp',
  ])
  const mockBinding = { sessionId: 'sess-fast' }
  const ctx = {
    get(name) {
      if (name === 'sidebarRight') {
        return {
          mounted: { getSnapshot: () => 'sess-fast' },
          openTabs: { getSnapshot: () => [] },
          openResource(url) { opened.push(url) },
        }
      }
      if (name === 'sessions') {
        return {
          list: { getSnapshot: () => ({ byId: { 'sess-fast': { cwd: 'C:\\repo' } } }) },
          binding: (sid) => (sid === 'sess-fast' ? mockBinding : undefined),
        }
      }
      if (name === 'uiConversation') {
        return {
          binding: (b) => b === mockBinding ? {
            target: (k) => k === 'chat' ? {
              getSnapshot: () => ({
                nodes: {
                  values: () => [
                    {
                      kind: 'tool-call',
                      data: {
                        root: {
                          name: 'read_file',
                          call: {
                            name: 'read_file',
                            argsRaw: JSON.stringify({
                              path: '_upstream-obsidian-prism/assets/screenshots/optics.webp',
                            }),
                          },
                          content: [{ type: 'text', text: 'image loaded' }],
                          subCalls: [],
                        },
                      },
                    },
                  ],
                },
              }),
            } : null,
          } : null,
        }
      }
      if (name === 'remote:workspaceFiles') {
        return {
          async stat(_sid, loc) {
            const norm = String(loc?.path || '').replace(/\\/g, '/').toLowerCase()
            statPaths.push(norm)
            return existing.has(norm) ? { ok: true, value: { size: 4096 } } : { ok: false, error: { code: 'workspace-file/not-found' } }
          },
          async search() {
            searchCalls += 1
            return { ok: true, value: { matches: [] } }
          },
        }
      }
      if (name === 'remote:fileReferences') {
        return {
          async list() {
            listCalls += 1
            return { ok: true, value: [] }
          },
        }
      }
      return undefined
    },
  }

  const store = { get: () => ({ enabled: true, chatFileChips: true }), subscribe: () => () => {} }
  const ctrl = createChatFileChipsController(store, { document: dom.window.document, ctx })
  t.after(() => ctrl.dispose())

  // 1. Resolved directly via `memoryHints.files` (from tool call args)
  const okFile = await ctrl.activateChipPreview(dom.window.document.getElementById('chip-file-hint'))
  assert.equal(okFile, true)
  assert.equal(opened[0], 'dsh-resource://file/session/sess-fast/C:/repo/_upstream-obsidian-prism/assets/screenshots/optics.webp')
  assert.equal(searchCalls, 0, 'memoryHints.files stat hit must call workspaceFiles.search 0 times')
  assert.equal(listCalls, 0, 'memoryHints.files stat hit must call fileReferences.list 0 times')

  // 2. Resolved directly via `memoryHints.dirs` + basename (`_upstream-obsidian-prism/assets/screenshots/` + `palette.webp`)
  const okDir = await ctrl.activateChipPreview(dom.window.document.getElementById('chip-dir-hint'))
  assert.equal(okDir, true)
  assert.equal(opened[1], 'dsh-resource://file/session/sess-fast/C:/repo/_upstream-obsidian-prism/assets/screenshots/palette.webp')
  assert.equal(searchCalls, 0, 'memoryHints.dirs stat hit must call workspaceFiles.search 0 times')
  assert.equal(listCalls, 0, 'memoryHints.dirs stat hit must call fileReferences.list 0 times')
  assert.ok(statPaths.includes('c:/repo/_upstream-obsidian-prism/assets/screenshots/optics.webp'))
  assert.ok(statPaths.includes('c:/repo/_upstream-obsidian-prism/assets/screenshots/palette.webp'))
})

domTest('fast path: rendered DSH tool rows ([class*="_fileTargetLink"]) resolve target and sibling files with 0 search/list calls', async (t) => {
  const dom = new JSDOM(`<!doctype html><body>
    <div data-conversation-content data-conversation-session="sess-tool">
      <div data-tool>
        <button type="button" class="xyz_fileTargetLink" title="_upstream-obsidian-prism/assets/screenshots/optics.webp">optics.webp</button>
      </div>
      <article class="GRA1Wq_markdown" data-message-bubble>
        <p>原图 <code id="chip-direct">optics.webp</code>，同目录另一张 <code id="chip-sibling">hero.webp</code>。</p>
      </article>
    </div>
  </body>`, { url: 'https://example.invalid/' })
  t.after(() => dom.window.close())

  const opened = []
  let searchCalls = 0
  let listCalls = 0
  const existing = new Set([
    'c:/repo/_upstream-obsidian-prism/assets/screenshots/optics.webp',
    'c:/repo/_upstream-obsidian-prism/assets/screenshots/hero.webp',
  ])
  const ctx = {
    get(name) {
      if (name === 'sidebarRight') {
        return {
          mounted: { getSnapshot: () => 'sess-tool' },
          openTabs: { getSnapshot: () => [] },
          openResource(url) { opened.push(url) },
        }
      }
      if (name === 'sessions') {
        return { list: { getSnapshot: () => ({ byId: { 'sess-tool': { cwd: 'C:\\repo' } } }) } }
      }
      if (name === 'remote:workspaceFiles') {
        return {
          async stat(_sid, loc) {
            const norm = String(loc?.path || '').replace(/\\/g, '/').toLowerCase()
            return existing.has(norm) ? { ok: true, value: { size: 1024 } } : { ok: false }
          },
          async search() {
            searchCalls += 1
            return { ok: true, value: { matches: [] } }
          },
        }
      }
      if (name === 'remote:fileReferences') {
        return {
          async list() {
            listCalls += 1
            return { ok: true, value: [] }
          },
        }
      }
      return undefined
    },
  }

  const store = { get: () => ({ enabled: true, chatFileChips: true }), subscribe: () => () => {} }
  const ctrl = createChatFileChipsController(store, { document: dom.window.document, ctx })
  t.after(() => ctrl.dispose())

  assert.equal(await ctrl.activateChipPreview(dom.window.document.getElementById('chip-direct')), true)
  assert.equal(opened[0], 'dsh-resource://file/session/sess-tool/C:/repo/_upstream-obsidian-prism/assets/screenshots/optics.webp')
  assert.equal(await ctrl.activateChipPreview(dom.window.document.getElementById('chip-sibling')), true)
  assert.equal(opened[1], 'dsh-resource://file/session/sess-tool/C:/repo/_upstream-obsidian-prism/assets/screenshots/hero.webp')
  assert.equal(searchCalls, 0)
  assert.equal(listCalls, 0)
})

domTest('stale/deleted memoryHints paths cleanly fall through to workspaceFiles.search and fileReferences.list', async (t) => {
  const dom = new JSDOM(`<!doctype html><body>
    <div data-conversation-content data-conversation-session="sess-stale">
      <article class="GRA1Wq_markdown" data-message-bubble>
        <p>已移动文件 <code id="chip-rg">optics.webp</code> 和索引文件 <code id="chip-list">theme.css</code>。</p>
      </article>
    </div>
  </body>`, { url: 'https://example.invalid/' })
  t.after(() => dom.window.close())

  const opened = []
  let searchCalls = 0
  let listCalls = 0
  const mockBinding = { sessionId: 'sess-stale' }
  const ctx = {
    get(name) {
      if (name === 'sidebarRight') {
        return {
          mounted: { getSnapshot: () => 'sess-stale' },
          openTabs: { getSnapshot: () => [] },
          openResource(url) { opened.push(url) },
        }
      }
      if (name === 'sessions') {
        return {
          list: { getSnapshot: () => ({ byId: { 'sess-stale': { cwd: 'C:\\repo' } } }) },
          binding: (sid) => (sid === 'sess-stale' ? mockBinding : undefined),
        }
      }
      if (name === 'uiConversation') {
        return {
          binding: (b) => b === mockBinding ? {
            target: (k) => k === 'chat' ? {
              getSnapshot: () => ({
                nodes: {
                  values: () => [
                    {
                      kind: 'tool-call',
                      data: {
                        root: {
                          name: 'read_file',
                          call: {
                            argsRaw: JSON.stringify({
                              paths: ['deleted/old/optics.webp', 'removed/legacy/theme.css'],
                            }),
                          },
                          subCalls: [],
                        },
                      },
                    },
                  ],
                },
              }),
            } : null,
          } : null,
        }
      }
      if (name === 'remote:workspaceFiles') {
        return {
          async stat(_sid, loc) {
            const p = String(loc?.path || '').replace(/\\/g, '/').toLowerCase()
            // Simulate stat throwing on one stale path and returning null on another
            if (p.includes('deleted/old/optics.webp')) throw new Error('ENOENT')
            if (p.includes('removed/legacy/theme.css')) return null
            return { ok: false, error: { code: 'workspace-file/not-found' } }
          },
          async search(_sid, _loc, req) {
            searchCalls += 1
            if (req?.query === 'optics.webp') {
              return { ok: true, value: { matches: [{ path: 'assets/v2/optics.webp', type: 'file' }] } }
            }
            return { ok: true, value: { matches: [] } }
          },
        }
      }
      if (name === 'remote:fileReferences') {
        return {
          async list(_sid, q) {
            listCalls += 1
            if (q === 'theme.css') {
              return { ok: true, value: [{ path: 'src/styles/theme.css', kind: 'file' }] }
            }
            return { ok: true, value: [] }
          },
        }
      }
      return undefined
    },
  }

  const store = { get: () => ({ enabled: true, chatFileChips: true }), subscribe: () => () => {} }
  const ctrl = createChatFileChipsController(store, { document: dom.window.document, ctx })
  t.after(() => ctrl.dispose())

  assert.equal(await ctrl.activateChipPreview(dom.window.document.getElementById('chip-rg')), true)
  assert.equal(opened[0], 'dsh-resource://file/session/sess-stale/C:/repo/assets/v2/optics.webp')
  assert.equal(searchCalls, 1)
  assert.equal(listCalls, 0)

  assert.equal(await ctrl.activateChipPreview(dom.window.document.getElementById('chip-list')), true)
  assert.equal(opened[1], 'dsh-resource://file/session/sess-stale/C:/repo/src/styles/theme.css')
  assert.equal(searchCalls, 2)
  assert.equal(listCalls, 1)
})

domTest('fast path: cross-workspace ~/.dsh/profiles/desktop resolves immediately even when workspaceFiles.search hangs indefinitely', async (t) => {
  const dom = new JSDOM(`<!doctype html><body>
    <div data-conversation-content data-conversation-session="sess-prof">
      <article class="GRA1Wq_markdown" data-message-bubble>
        <p>已更新 desktop profile 里的 <code id="chip-pnpm">pnpm-workspace.yaml</code> 和 <code id="chip-pkg">package.json</code>。</p>
      </article>
    </div>
  </body>`, { url: 'https://example.invalid/' })
  t.after(() => dom.window.close())

  const opened = []
  let searchCalls = 0
  const existing = new Set([
    'c:/users/demo/.dsh/profiles/desktop/pnpm-workspace.yaml',
    'c:/users/demo/.dsh/profiles/desktop/package.json',
  ])
  const ctx = {
    get(name) {
      if (name === 'sidebarRight') {
        return {
          mounted: { getSnapshot: () => 'sess-prof' },
          openTabs: { getSnapshot: () => [] },
          openResource(url) { opened.push(url) },
        }
      }
      if (name === 'sessions') {
        return { list: { getSnapshot: () => ({ byId: { 'sess-prof': { cwd: 'E:\\HugeWorkspace' } } }) } }
      }
      if (name === 'connection') {
        return { generation: { getSnapshot: () => ({ id: 1, host: { home: 'C:\\Users\\demo' } }) } }
      }
      if (name === 'remote:workspaceFiles') {
        return {
          async stat(_sid, loc) {
            const norm = String(loc?.path || '').replace(/\\/g, '/').toLowerCase()
            return existing.has(norm) ? { ok: true, value: { size: 256 } } : { ok: false }
          },
          search() {
            searchCalls += 1
            return new Promise(() => {})
          },
        }
      }
      return undefined
    },
  }

  const store = { get: () => ({ enabled: true, chatFileChips: true }), subscribe: () => () => {} }
  const ctrl = createChatFileChipsController(store, { document: dom.window.document, ctx })
  t.after(() => ctrl.dispose())

  const t0 = Date.now()
  assert.equal(await ctrl.activateChipPreview(dom.window.document.getElementById('chip-pnpm')), true)
  const elapsedMs = Date.now() - t0
  assert.equal(opened[0], 'dsh-resource://file/session/sess-prof/C:/Users/demo/.dsh/profiles/desktop/pnpm-workspace.yaml')
  assert.equal(searchCalls, 0, 'desktop profile directRoots stat must resolve before invoking hanging search')
  assert.ok(elapsedMs < 300, `expected < 300ms fast resolution, took ${elapsedMs}ms`)
})

domTest('resolvedCache scopes by session, cwd, and connection generation so workspace or host switches never reuse stale paths', async (t) => {
  const dom = new JSDOM(`<!doctype html><body>
    <div data-conversation-content data-conversation-session="sess-cache">
      <article class="GRA1Wq_markdown" data-message-bubble>
        <p>入口 <code id="chip-cached">optics.webp</code>（目录 <code>assets/screenshots/</code>）</p>
      </article>
    </div>
  </body>`, { url: 'https://example.invalid/' })
  t.after(() => dom.window.close())

  let currentCwd = 'C:\\repo-a'
  let currentGen = 1
  let searchCalls = 0
  const opened = []
  const existing = new Set([
    'c:/repo-a/assets/screenshots/optics.webp',
    'c:/repo-b/assets/screenshots/optics.webp',
  ])
  const ctx = {
    get(name) {
      if (name === 'sidebarRight') {
        return {
          mounted: { getSnapshot: () => 'sess-cache' },
          openTabs: { getSnapshot: () => [] },
          openResource(url) { opened.push(url) },
        }
      }
      if (name === 'sessions') {
        return { list: { getSnapshot: () => ({ byId: { 'sess-cache': { cwd: currentCwd } } }) } }
      }
      if (name === 'connection') {
        return { generation: { getSnapshot: () => ({ id: currentGen }) } }
      }
      if (name === 'remote:workspaceFiles') {
        return {
          async stat(_sid, loc) {
            const norm = String(loc?.path || '').replace(/\\/g, '/').toLowerCase()
            return existing.has(norm) ? { ok: true, value: { size: 128 } } : { ok: false }
          },
          async search() {
            searchCalls += 1
            return { ok: true, value: { matches: [] } }
          },
        }
      }
      return undefined
    },
  }

  const store = { get: () => ({ enabled: true, chatFileChips: true }), subscribe: () => () => {} }
  const ctrl = createChatFileChipsController(store, { document: dom.window.document, ctx })
  t.after(() => ctrl.dispose())

  const chip = dom.window.document.getElementById('chip-cached')
  assert.equal(await ctrl.activateChipPreview(chip), true)
  assert.equal(opened[0], 'dsh-resource://file/session/sess-cache/C:/repo-a/assets/screenshots/optics.webp')

  // Switch cwd + generation: must NOT return cached repo-a path!
  currentCwd = 'C:\\repo-b'
  currentGen = 2
  assert.equal(await ctrl.activateChipPreview(chip), true)
  assert.equal(opened[1], 'dsh-resource://file/session/sess-cache/C:/repo-b/assets/screenshots/optics.webp')
  assert.equal(searchCalls, 0)
})

test('extractPathsAndRootsFromText handles MSYS2 drive paths, JSON \\n escapes, expanded repo boundaries, and >20 roots', () => {
  // 1. MSYS2 / Git Bash POSIX drive paths in Windows context + expanded repo boundaries (`.deploy`, `frontend`)
  const msys = extractPathsAndRootsFromText(
    [
      'cat > /e/Develop/Project/ticket-hub/.deploy/step6.ps1 <<EOF',
      'tar -tzf /e/Develop/Project/ticket-hub/.deploy/deploy.tar.gz',
      'grep foo "/d/Work/demo-app/frontend/src/App.tsx"',
      'https://ticket.lumidouce.net/e/fake/path.js',
      '//e/unc-share/evil.js',
      'foo/e/not-a-drive.js',
      '/e/Develop/Project/ticket-hub/.env',
      '/e/Develop/Project/ticket-hub/notes.txt:ads',
      '/e/../../etc/passwd',
    ].join('\n'),
    'C:\\Users\\demo',
  )
  assert.ok(
    msys.roots.some((r) => r.replace(/\\/g, '/').toLowerCase() === 'e:/develop/project/ticket-hub'),
    `expected promoted repo root E:/Develop/Project/ticket-hub in ${JSON.stringify(msys.roots)}`,
  )
  assert.ok(
    msys.roots.some((r) => r.replace(/\\/g, '/').toLowerCase() === 'd:/work/demo-app'),
    `expected promoted repo root D:/Work/demo-app in ${JSON.stringify(msys.roots)}`,
  )
  assert.ok(msys.files.some((f) => f.replace(/\\/g, '/').toLowerCase() === 'd:/work/demo-app/frontend/src/app.tsx'))
  // URLs, UNC, sensitive files, ADS, and traversal must NEVER leak; mid-path `foo/e/...` must stay relative, never `E:/...`
  for (const bad of ['fake/path.js', 'unc-share', '.env', ':ads', 'passwd']) {
    assert.equal(msys.files.some((f) => f.includes(bad)), false, `unsafe/non-path "${bad}" leaked into files`)
    assert.equal(msys.roots.some((r) => r.includes(bad)), false, `unsafe/non-path "${bad}" leaked into roots`)
  }
  assert.equal(
    msys.files.some((f) => /^e:\/not-a-drive\.js$/i.test(f)),
    false,
    'mid-path foo/e/not-a-drive.js must never be rewritten as Windows drive E:/not-a-drive.js',
  )
  assert.ok(msys.files.includes('foo/e/not-a-drive.js'))

  // 2. Non-Windows context must NOT rewrite `/e/...` into a Windows drive path
  const posixOnly = extractPathsAndRootsFromText('cd /e/Develop/Project/ticket-hub', '/home/alice')
  assert.equal(posixOnly.roots.some((r) => /^[A-Za-z]:/.test(r)), false)

  // 3. JSON-escaped double-backslash paths stop cleanly at single `\n`/`\r`/`\t` and still capture back-to-back paths
  const rawJson = String.raw`{"command":"Get-Content C:\\ticket-hub\\src\\buy.py\nTest-Path C:\\ticket-hub\\vendor\\app.py\nC:\\ticket-hub\\dist\\bundle.js\tC:\\repo\\node_modules\\pkg\\index.js"}`
  const jsonHints = extractPathsAndRootsFromText(rawJson, 'C:\\Users\\demo')
  assert.equal(
    jsonHints.roots.some((r) => r.includes('nTest-Path') || r.includes('buy.py')),
    false,
    `JSON \\n escape must not pollute roots: ${JSON.stringify(jsonHints.roots)}`,
  )
  assert.ok(jsonHints.files.some((f) => f.replace(/\\/g, '/').toLowerCase() === 'c:/ticket-hub/src/buy.py'))
  assert.ok(jsonHints.files.some((f) => f.replace(/\\/g, '/').toLowerCase() === 'c:/ticket-hub/vendor/app.py'))
  assert.ok(jsonHints.files.some((f) => f.replace(/\\/g, '/').toLowerCase() === 'c:/ticket-hub/dist/bundle.js'))
  assert.ok(jsonHints.files.some((f) => f.replace(/\\/g, '/').toLowerCase() === 'c:/repo/node_modules/pkg/index.js'))

  // Regular single-backslash Windows paths with `\n`, `\r`, `\t` folder names remain intact
  const winSingle = extractPathsAndRootsFromText('C:\\repo\\node_modules\\react\\test.js', 'C:\\Users\\demo')
  assert.ok(winSingle.files.includes('C:\\repo\\node_modules\\react\\test.js'))

  // 4. Roots cap accommodates >20 roots so earlier remote paths don't evict local project roots
  const manyRootsText = Array.from({ length: 26 }, (_, i) => `C:\\remote-box\\dir-${i}\\`).join(' ')
  const manyHints = extractPathsAndRootsFromText(manyRootsText, 'C:\\Users\\demo')
  assert.ok(manyHints.roots.length >= 26, `expected >= 26 roots, got ${manyHints.roots.length}`)
})

domTest('deploy regression: MSYS2 local repo root resolves gitignored bundle even after many remote C:\\ paths', async (t) => {
  const dom = new JSDOM(`<!doctype html><body>
    <div data-conversation-content data-conversation-session="sess-deploy">
      <article class="GRA1Wq_markdown" data-message-bubble>
        <p>已同步 <code>src/</code> 到 <code>C:\\ticket-hub\\src</code>，<code>vendor/biliTickerBuy</code> 到 <code>C:\\ticket-hub\\vendor\\biliTickerBuy</code>，虚拟环境 <code>C:\\ticket-hub\\.venv-btb</code>，备份到 <code>C:\\ticket-hub\\.deploy\\src-backup.zip</code>，数据 <code>C:\\ticket-hub\\data\\btb_runs</code>，日志 <code>C:\\ticket-hub\\logs\\daemon.log</code>，加载新版前端 <code id="chip-bundle">index-CTh3DwXL.js</code> 与直接 MSYS2 路径 <code id="chip-msys">/e/Develop/Project/ticket-hub/src/app.py</code>。</p>
      </article>
    </div>
  </body>`, { url: 'https://example.invalid/' })
  t.after(() => dom.window.close())

  const opened = []
  let searchCalls = 0
  const existing = new Set([
    'e:/develop/project/ticket-hub/src/ticket_hub/web/dist/assets/index-cth3dwxl.js',
    'e:/develop/project/ticket-hub/src/app.py',
  ])
  const mockBinding = { sessionId: 'sess-deploy' }
  const ctx = {
    get(name) {
      if (name === 'sidebarRight') {
        return {
          mounted: { getSnapshot: () => 'sess-deploy' },
          openTabs: { getSnapshot: () => [] },
          openResource(url) { opened.push(url) },
        }
      }
      if (name === 'sessions') {
        return {
          list: { getSnapshot: () => ({ byId: { 'sess-deploy': { cwd: 'E:\\Develop\\ARG' } } }) },
          binding: (sid) => (sid === 'sess-deploy' ? mockBinding : undefined),
        }
      }
      if (name === 'uiConversation') {
        return {
          binding: (b) => b === mockBinding ? {
            target: (k) => k === 'chat' ? {
              getSnapshot: () => ({
                nodes: {
                  values: () => [
                    {
                      kind: 'tool-call',
                      data: {
                        root: {
                          name: 'ops_bash',
                          call: {
                            argsRaw: JSON.stringify({
                              command: 'tar -tzf /e/Develop/Project/ticket-hub/.deploy/deploy.tar.gz | grep index-',
                            }),
                          },
                          content: [{
                            type: 'text',
                            text: 'src/ticket_hub/web/dist/assets/index-CTh3DwXL.js\nassets/index-CTh3DwXL.js\n',
                          }],
                          subCalls: [],
                        },
                      },
                    },
                  ],
                },
              }),
            } : null,
          } : null,
        }
      }
      if (name === 'remote:workspaceFiles') {
        return {
          async stat(_sid, loc) {
            const norm = String(loc?.path || '').replace(/\\/g, '/').toLowerCase()
            return existing.has(norm) ? { ok: true, value: { size: 371621 } } : { ok: false, error: { code: 'workspace-file/not-found' } }
          },
          async search() {
            searchCalls += 1
            return { ok: true, value: { matches: [] } }
          },
        }
      }
      return undefined
    },
  }

  const store = { get: () => ({ enabled: true, chatFileChips: true }), subscribe: () => () => {} }
  const ctrl = createChatFileChipsController(store, { document: dom.window.document, ctx })
  t.after(() => ctrl.dispose())

  assert.equal(await ctrl.activateChipPreview(dom.window.document.getElementById('chip-bundle')), true)
  assert.equal(
    opened[0],
    'dsh-resource://file/session/sess-deploy/E:/Develop/Project/ticket-hub/src/ticket_hub/web/dist/assets/index-CTh3DwXL.js',
  )
  assert.equal(searchCalls, 0, 'cross-workspace MSYS2 repo root + relative file hint must resolve via fast stat')

  assert.equal(await ctrl.activateChipPreview(dom.window.document.getElementById('chip-msys')), true)
  assert.equal(opened[1], 'dsh-resource://file/session/sess-deploy/E:/Develop/Project/ticket-hub/src/app.py')
})

domTest('workspaceFiles.search falls back to respectGitignore: false for gitignored build outputs inside cwd', async (t) => {
  const dom = new JSDOM(`<!doctype html><body>
    <div data-conversation-content data-conversation-session="sess-dist">
      <article class="GRA1Wq_markdown" data-message-bubble>
        <p>构建产物 <code id="chip-dist">index-CTh3DwXL.js</code> 已生成。</p>
      </article>
    </div>
  </body>`, { url: 'https://example.invalid/' })
  t.after(() => dom.window.close())

  const opened = []
  const searchReqs = []
  const ctx = {
    get(name) {
      if (name === 'sidebarRight') {
        return {
          mounted: { getSnapshot: () => 'sess-dist' },
          openTabs: { getSnapshot: () => [] },
          openResource(url) { opened.push(url) },
        }
      }
      if (name === 'sessions') {
        return { list: { getSnapshot: () => ({ byId: { 'sess-dist': { cwd: 'E:\\Develop\\Project\\ticket-hub' } } }) } }
      }
      if (name === 'remote:workspaceFiles') {
        return {
          async stat() {
            return { ok: false, error: { code: 'workspace-file/not-found' } }
          },
          async search(_sid, _loc, req) {
            searchReqs.push(req)
            if (req?.respectGitignore === false) {
              return {
                ok: true,
                value: {
                  matches: [{ path: 'src/ticket_hub/web/dist/assets/index-CTh3DwXL.js', type: 'file' }],
                },
              }
            }
            return { ok: true, value: { matches: [] } }
          },
        }
      }
      if (name === 'remote:fileReferences') {
        return { async list() { return { ok: true, value: [] } } }
      }
      return undefined
    },
  }

  const store = { get: () => ({ enabled: true, chatFileChips: true }), subscribe: () => () => {} }
  const ctrl = createChatFileChipsController(store, { document: dom.window.document, ctx })
  t.after(() => ctrl.dispose())

  assert.equal(await ctrl.activateChipPreview(dom.window.document.getElementById('chip-dist')), true)
  assert.equal(
    opened[0],
    'dsh-resource://file/session/sess-dist/E:/Develop/Project/ticket-hub/src/ticket_hub/web/dist/assets/index-CTh3DwXL.js',
  )
  assert.equal(searchReqs.length, 2)
  assert.equal(searchReqs[0].respectGitignore, true)
  assert.equal(searchReqs[1].respectGitignore, false)
  assert.ok(searchReqs[1].excludedPaths.includes('node_modules'))
  assert.ok(searchReqs[1].excludedPaths.includes('.git'))
})
