/**
 * Chat Inline File Chips, Inline-Code Filename Pills & GitHub Reference Chips (`chat-file-chips.js`)
 *
 * Brings 1:1 Antigravity + upstream Obsidian Prism optical reference chips to DSH chat markdown:
 *   1. Native DSH file links & mentions (`button[class*="_fileLink"]`, `button[class*="_fileMention"]`, `a[href^="file:"]`)
 *      -> Smoked-glass capsule with colored language badge (`JS`, `TS`, `CSS`, `MD`, `PY`, `RS`, `GO`, etc.)
 *         while preserving DSH's native click-to-open-sidebar handler.
 *   2. Unambiguous inline-code filenames (`<code>reading-nav.js</code>`, `<code>src/client/main.js#L12</code>`)
 *      -> Matching colored language-badge capsules WITH 1-click right-sidebar Document Preview
 *         (3-tier workspace file resolution: session DOM/openTabs -> DSH `remote.workspaceFiles.stat` /
 *         `remote.fileReferences.list` -> session `cwd` fallback, with selection-drag guard and sensitive-path shield).
 *   3. GitHub PR / Issue / Comment / Release / Commit / Repo links (`a[href*="github.com/"]`)
 *      -> Smoked-glass GitHub reference capsules with crisp PR-branch / GitHub-mark / Tag / Commit icons.
 *
 * Architecture guarantees:
 *   - Pure `data-op-*` attribute decoration + CSS `::before` rendering (ZERO child DOM node insertions inside
 *     React-owned `<button>`, `<a>`, or `<code>` elements).
 *   - 100% safe during 60fps React streaming reconciliation and 100% invisible to `Selection` / `Ctrl+C` copy.
 *   - On-demand `MutationObserver` + delegated listeners (disconnected when disabled) and 100% lossless teardown.
 */
import { createTranslator } from '../../shared/i18n.js'
import { prismOwnsNode, prismSessionId } from './reading-nav.js'
import { nativeTabPath } from './native-artifacts.js'

const CFC_FILE_ATTR = 'data-op-file-chip'
const CFC_GH_ATTR = 'data-op-gh-chip'
const CFC_LANG_ATTR = 'data-op-lang'
const CFC_TONE_ATTR = 'data-op-tone'
const CFC_CLICK_ATTR = 'data-op-chip-clickable'
const CFC_WRAP_ATTR = 'data-op-chip-wrapper'
const CFC_TAB_ATTR = 'data-op-chip-tabindex'
const CFC_BUSY_ATTR = 'data-op-chip-opening'
const CFC_MISS_ATTR = 'data-op-chip-missing'
const CFC_BLOCKED_ATTR = 'data-op-chip-blocked'
const CFC_AUTOTITLE_ATTR = 'data-op-chip-autotitle'
const CFC_ORIG_PATH_ATTR = 'data-op-chip-orig-path'

const CFC_MARKDOWN_SEL = '[class*="_markdown"], .markdown-body, [data-message-bubble], [data-chat-turn], .ag-prism-thought-body'
const CFC_EXCLUDED_ANCESTOR_SEL = '[data-composer-card], [data-composer-input], pre, [data-op-mp-root="1"], #dsh-prism-overview-card, #dsh-prism-pulse-popover, #dsh-prism-home-dashboard, [data-ref-chip="browser-tab"]'
const CFC_LIVE_STREAM_ANCESTOR_SEL = '[data-variant="think"][data-state="running"], [data-streaming]:not([data-streaming="false"]):not([data-streaming="0"])'
const CFC_SESSION_OWNER_SEL = '[data-session-id], [data-op-session-id], [data-conversation-session], [data-composer-session]'
const CFC_TOAST_ID = 'dsh-prism-chip-toast'

const FILE_ADDRESS_PREFIX = 'dsh-resource://file/'
const CFC_MAX_PATH_LEN = 1024
const CFC_SEARCH_TIMEOUT_MS = 1200
const CFC_REMOTE_TIMEOUT_MS = 3500
const CFC_CACHE_LIMIT = 128

const CFC_NON_FS_SCHEME_RE = /^(?:https?:\/\/|dsh-resource:|blob:|data:|mailto:|javascript:|sidebar:|about:)/i
const CFC_SENSITIVE_PATH_RE = /(?:^|[\\/])(?:\.env(?:\.[^\\/]*)?|id_(?:rsa|ed25519|dsa|ecdsa)(?:\.pub)?|credentials(?:\.json)?|secrets?(?:\.(?:json|ya?ml|toml|env))?|\.npmrc|\.netrc|\.pypirc|state\.vscdb(?:-wal|-shm)?)(?:$|[\\/])|\.(?:pem|key|p12|pfx|jks|keystore)$|(?:^|[\\/])\.(?:ssh|aws|kube|gnupg)(?:[\\/]|$)|[\\/]conversations[\\/][^\\/]+\.db(?:-wal|-shm)?$/i

const EXT_BADGE_MAP = Object.freeze({
  js: Object.freeze({ badge: 'JS', tone: 'js' }),
  mjs: Object.freeze({ badge: 'JS', tone: 'js' }),
  cjs: Object.freeze({ badge: 'JS', tone: 'js' }),
  jsx: Object.freeze({ badge: 'JSX', tone: 'react' }),
  ts: Object.freeze({ badge: 'TS', tone: 'ts' }),
  mts: Object.freeze({ badge: 'TS', tone: 'ts' }),
  cts: Object.freeze({ badge: 'TS', tone: 'ts' }),
  tsx: Object.freeze({ badge: 'TSX', tone: 'ts' }),
  css: Object.freeze({ badge: 'CSS', tone: 'css' }),
  scss: Object.freeze({ badge: 'SCSS', tone: 'css' }),
  sass: Object.freeze({ badge: 'SASS', tone: 'css' }),
  less: Object.freeze({ badge: 'LESS', tone: 'css' }),
  html: Object.freeze({ badge: 'HTML', tone: 'html' }),
  htm: Object.freeze({ badge: 'HTML', tone: 'html' }),
  vue: Object.freeze({ badge: 'VUE', tone: 'vue' }),
  svelte: Object.freeze({ badge: 'SV', tone: 'html' }),
  astro: Object.freeze({ badge: 'AST', tone: 'html' }),
  json: Object.freeze({ badge: 'JSON', tone: 'json' }),
  jsonc: Object.freeze({ badge: 'JSON', tone: 'json' }),
  json5: Object.freeze({ badge: 'JSON', tone: 'json' }),
  md: Object.freeze({ badge: 'MD', tone: 'md' }),
  mdx: Object.freeze({ badge: 'MDX', tone: 'md' }),
  markdown: Object.freeze({ badge: 'MD', tone: 'md' }),
  yml: Object.freeze({ badge: 'YML', tone: 'yml' }),
  yaml: Object.freeze({ badge: 'YML', tone: 'yml' }),
  toml: Object.freeze({ badge: 'TOML', tone: 'cfg' }),
  ini: Object.freeze({ badge: 'INI', tone: 'cfg' }),
  conf: Object.freeze({ badge: 'CFG', tone: 'cfg' }),
  cfg: Object.freeze({ badge: 'CFG', tone: 'cfg' }),
  env: Object.freeze({ badge: 'ENV', tone: 'cfg' }),
  lock: Object.freeze({ badge: 'LOCK', tone: 'cfg' }),
  py: Object.freeze({ badge: 'PY', tone: 'py' }),
  pyi: Object.freeze({ badge: 'PY', tone: 'py' }),
  pyw: Object.freeze({ badge: 'PY', tone: 'py' }),
  ipynb: Object.freeze({ badge: 'NB', tone: 'py' }),
  rs: Object.freeze({ badge: 'RS', tone: 'rs' }),
  go: Object.freeze({ badge: 'GO', tone: 'go' }),
  mod: Object.freeze({ badge: 'GO', tone: 'go' }),
  sh: Object.freeze({ badge: 'SH', tone: 'sh' }),
  bash: Object.freeze({ badge: 'SH', tone: 'sh' }),
  zsh: Object.freeze({ badge: 'SH', tone: 'sh' }),
  fish: Object.freeze({ badge: 'SH', tone: 'sh' }),
  ps1: Object.freeze({ badge: 'PS', tone: 'ts' }),
  psm1: Object.freeze({ badge: 'PS', tone: 'ts' }),
  bat: Object.freeze({ badge: 'BAT', tone: 'sh' }),
  cmd: Object.freeze({ badge: 'CMD', tone: 'sh' }),
  sql: Object.freeze({ badge: 'SQL', tone: 'sql' }),
  sqlite: Object.freeze({ badge: 'SQL', tone: 'sql' }),
  java: Object.freeze({ badge: 'JAVA', tone: 'java' }),
  kt: Object.freeze({ badge: 'KT', tone: 'css' }),
  kts: Object.freeze({ badge: 'KT', tone: 'css' }),
  c: Object.freeze({ badge: 'C', tone: 'cpp' }),
  h: Object.freeze({ badge: 'H', tone: 'cpp' }),
  cpp: Object.freeze({ badge: 'C++', tone: 'cpp' }),
  hpp: Object.freeze({ badge: 'C++', tone: 'cpp' }),
  cc: Object.freeze({ badge: 'C++', tone: 'cpp' }),
  cxx: Object.freeze({ badge: 'C++', tone: 'cpp' }),
  cs: Object.freeze({ badge: 'C#', tone: 'css' }),
  rb: Object.freeze({ badge: 'RB', tone: 'java' }),
  php: Object.freeze({ badge: 'PHP', tone: 'css' }),
  swift: Object.freeze({ badge: 'SW', tone: 'rs' }),
  lua: Object.freeze({ badge: 'LUA', tone: 'ts' }),
  xml: Object.freeze({ badge: 'XML', tone: 'cfg' }),
  plist: Object.freeze({ badge: 'XML', tone: 'cfg' }),
  svg: Object.freeze({ badge: 'SVG', tone: 'yml' }),
  png: Object.freeze({ badge: 'IMG', tone: 'yml' }),
  jpg: Object.freeze({ badge: 'IMG', tone: 'yml' }),
  jpeg: Object.freeze({ badge: 'IMG', tone: 'yml' }),
  webp: Object.freeze({ badge: 'IMG', tone: 'yml' }),
  gif: Object.freeze({ badge: 'IMG', tone: 'yml' }),
  ico: Object.freeze({ badge: 'IMG', tone: 'yml' }),
  pdf: Object.freeze({ badge: 'PDF', tone: 'java' }),
  csv: Object.freeze({ badge: 'CSV', tone: 'sh' }),
  tsv: Object.freeze({ badge: 'TSV', tone: 'sh' }),
  txt: Object.freeze({ badge: 'TXT', tone: 'cfg' }),
  log: Object.freeze({ badge: 'LOG', tone: 'cfg' }),
  diff: Object.freeze({ badge: 'DIFF', tone: 'sh' }),
  patch: Object.freeze({ badge: 'DIFF', tone: 'sh' }),
  proto: Object.freeze({ badge: 'PB', tone: 'cfg' }),
  graphql: Object.freeze({ badge: 'GQL', tone: 'yml' }),
  gql: Object.freeze({ badge: 'GQL', tone: 'yml' }),
  prisma: Object.freeze({ badge: 'PRM', tone: 'go' }),
  wasm: Object.freeze({ badge: 'WASM', tone: 'css' }),
  tgz: Object.freeze({ badge: 'PKG', tone: 'json' }),
  gz: Object.freeze({ badge: 'PKG', tone: 'json' }),
  zip: Object.freeze({ badge: 'ZIP', tone: 'json' }),
  asar: Object.freeze({ badge: 'ASAR', tone: 'cfg' }),
})

const EXACT_BASENAME_MAP = Object.freeze({
  dockerfile: Object.freeze({ badge: 'DKR', tone: 'go' }),
  makefile: Object.freeze({ badge: 'MK', tone: 'cfg' }),
  'cmakelists.txt': Object.freeze({ badge: 'CMK', tone: 'cfg' }),
  license: Object.freeze({ badge: 'LIC', tone: 'cfg' }),
  notice: Object.freeze({ badge: 'DOC', tone: 'cfg' }),
  '.gitignore': Object.freeze({ badge: 'GIT', tone: 'rs' }),
  '.gitattributes': Object.freeze({ badge: 'GIT', tone: 'rs' }),
  '.npmrc': Object.freeze({ badge: 'NPM', tone: 'java' }),
  '.editorconfig': Object.freeze({ badge: 'CFG', tone: 'cfg' }),
  '.env': Object.freeze({ badge: 'ENV', tone: 'cfg' }),
})

// Brand / library names ending in `.js` or `.css` that are prose terms, NOT filenames
const BRAND_NAME_SET = new Set([
  'node.js', 'next.js', 'nuxt.js', 'vue.js', 'react.js', 'electron.js', 'bun.js', 'deno.js',
  'three.js', 'chart.js', 'd3.js', 'p5.js', 'prism.js', 'highlight.js', 'hljs.js', 'pdf.js',
  'hls.js', 'zone.js', 'express.js', 'nest.js', 'solid.js', 'alpine.js', 'anime.js',
  'ember.js', 'backbone.js', 'babylon.js', 'pixi.js', 'matter.js', 'paper.js', 'fabric.js',
  'normalize.css', 'tailwind.css', 'animate.css',
  'console.log', 'math.log', 'git.log', 'git.diff',
])

// Extensions that could collide with bare `obj.prop` identifiers when there is no path separator
const AMBIGUOUS_BARE_EXTS = new Set(['c', 'h', 'go', 'py', 'sh', 'cmd', 'mod', 'lock', 'html', 'xml', 'txt', 'json', 'env'])

// Well-known bare config filenames allowed even when their extension is in AMBIGUOUS_BARE_EXTS
const KNOWN_BARE_FILENAMES = new Set([
  'package.json', 'package-lock.json', 'tsconfig.json', 'jsconfig.json', 'skin.json',
  'manifest.json', 'composer.json', 'deno.json', 'biome.json', 'vercel.json', 'turbo.json',
  'workflow.json', 'settings.json', 'launch.json', 'tasks.json',
  'index.html', 'app.html', 'template.html',
  'go.mod', 'cargo.lock', 'bun.lock', 'flake.lock',
  'robots.txt', 'requirements.txt', 'cmakelists.txt', 'third_party_notices.txt',
  '.env',
])

/**
 * Parse a raw file token / `file://` URL into `{ path, line }`, preserving
 * POSIX leading `/` (`file:///Users/...` -> `/Users/...`) and Windows drives
 * (`file:///C:/...` -> `C:/...`), and extracting `#L12`, `#L12-L34`, or `:12:5`.
 */
export function parseChipFileTarget(raw) {
  const rawStr = typeof raw === 'string' ? raw : String(raw || '')
  if (!rawStr.trim()) return { path: '', line: undefined }
  let s = rawStr.replace(/^[ \t\r\n]+/, '').replace(/[\t\r\n]+$/, '')

  if (/^file:\/\//i.test(s)) {
    let rest = s.slice(7)
    if (/^localhost\//i.test(rest)) rest = rest.slice(9)
    try {
      rest = decodeURIComponent(rest)
    } catch { /* keep undecoded */ }
    if (/^\/[A-Za-z]:[\\/]/.test(rest)) {
      s = rest.slice(1)
    } else if (!rest.startsWith('/') && !/^[A-Za-z]:[\\/]/.test(rest)) {
      // Preserve non-localhost authority (file://host/share/...) as UNC so security gates reject it
      s = '//' + rest
    } else {
      s = rest
    }
  } else if (/^file:(?=[A-Za-z]:[\\/]|\/)/i.test(s)) {
    s = s.slice(5)
    try {
      s = decodeURIComponent(s)
    } catch { /* keep undecoded */ }
  }

  let line
  const hashLineMatch = /#L?(\d+)(?:C\d+)?(?:-L?\d+(?:C\d+)?)?$/i.exec(s)
  if (hashLineMatch) {
    const parsed = Number(hashLineMatch[1])
    if (Number.isInteger(parsed) && parsed >= 1) line = parsed
    s = s.slice(0, hashLineMatch.index)
  } else {
    const hashIdx = s.indexOf('#')
    if (hashIdx !== -1) s = s.slice(0, hashIdx)
  }

  const qIdx = s.indexOf('?')
  if (qIdx !== -1) s = s.slice(0, qIdx)

  // Extract trailing `:line` or `:line:col` while preserving Windows `C:\...` drive prefix
  // and refusing to strip `:digits` off a bare single-letter drive prefix like `C:42`.
  const colonMatch = /^([a-zA-Z]:[\\/][^:]+|[^:]+):(\d+)(?::\d+)?$/.exec(s)
  if (colonMatch && !/^[a-zA-Z]$/.test(colonMatch[1])) {
    s = colonMatch[1]
    if (line === undefined) {
      const parsed = Number(colonMatch[2])
      if (Number.isInteger(parsed) && parsed >= 1) line = parsed
    }
  }

  return { path: s, line }
}

function stripFileAnchorAndLine(raw) {
  return parseChipFileTarget(raw).path
}

function cfcStripFileScheme(raw) {
  let s = typeof raw === 'string' ? raw : String(raw || '')
  s = s.replace(/^[ \t\r\n]+/, '')
  if (!s) return ''
  if (/^file:\/\//i.test(s)) {
    s = s.slice(7)
    if (/^localhost(?=[\\/])/i.test(s)) s = s.slice(9)
    try { s = decodeURIComponent(s) } catch { /* keep undecoded */ }
    if (/^\/[A-Za-z]:[\\/]/.test(s)) s = s.slice(1)
    return s
  }
  if (/^file:(?=[A-Za-z]:[\\/]|\/)/i.test(s)) {
    s = s.slice(5)
    try { s = decodeURIComponent(s) } catch { /* keep undecoded */ }
    return s
  }
  if (s.includes('%')) {
    try { s = decodeURIComponent(s) } catch { /* keep undecoded */ }
  }
  if (/^\/[A-Za-z]:[\\/]/.test(s)) s = s.slice(1)
  return s
}

export function cfcHasNonDriveColonPath(raw) {
  const trimmed = String(raw || '').trim()
  if (!trimmed || CFC_NON_FS_SCHEME_RE.test(trimmed)) return false
  const value = cfcStripFileScheme(raw)
  if (!value) return false
  const rawSegs = value.replace(/\\/g, '/').split('/').filter(Boolean)
  for (let idx = 0; idx < rawSegs.length; idx += 1) {
    const seg = rawSegs[idx]
    if (seg.includes(':') && !(idx === 0 && /^[a-zA-Z]:$/.test(seg))) return true
  }
  return false
}

export function cfcHasTrailingDotOrSpaceSegment(raw) {
  const trimmed = String(raw || '').trim()
  if (!trimmed || CFC_NON_FS_SCHEME_RE.test(trimmed)) return false
  const value = cfcStripFileScheme(raw)
  if (!value) return false
  const rawSegs = value.replace(/\\/g, '/').split('/').filter(Boolean)
  for (let idx = 0; idx < rawSegs.length; idx += 1) {
    const seg = rawSegs[idx]
    if (seg !== '.' && seg !== '..' && /[. ]$/.test(seg)) return true
  }
  return false
}

export function isAbsoluteWorkspacePath(filePath) {
  const s = String(filePath || '')
  return s.startsWith('/') || /^[A-Za-z]:[\\/]/.test(s)
}

/**
 * Classifies whether a chip path is rejected by security policy (NTFS ADS colon,
 * traversal/UNC, control chars, sensitive credential/key/DB file, or trailing dot/space
 * segment obfuscation) AFTER stripping legitimate numeric `:line(:col)` suffixes.
 * Returns `''` when not security-blocked.
 */
export function cfcClassifyChipPathSecurity(rawPath) {
  const p = stripFileAnchorAndLine(rawPath)
  if (!p) return ''
  if (CFC_NON_FS_SCHEME_RE.test(p.trim())) return ''
  if (/[\u0000-\u001f\u007f]/.test(p)) return 'control'
  if (/^(?:\\\\|\/\/)/.test(p)) return 'traversal'
  const segments = p.split(/[\\/]/)
  for (let i = 0; i < segments.length; i += 1) {
    if (segments[i] === '..') return 'traversal'
  }
  if (cfcHasNonDriveColonPath(p)) return 'ads'
  const cleanedForSensitive = p
    .replace(/\\/g, '/')
    .split('/')
    .map((seg) => (seg === '.' || seg === '..' ? seg : seg.replace(/[. ]+$/, '')))
    .join('/')
  if (CFC_SENSITIVE_PATH_RE.test(p) || CFC_SENSITIVE_PATH_RE.test(cleanedForSensitive)) return 'sensitive'
  if (cfcHasTrailingDotOrSpaceSegment(p)) return 'obfuscated'
  return ''
}

/**
 * Security gate: rejects traversal (`..`), UNC/network shares, NTFS ADS non-drive colons,
 * trailing dot/space obfuscated segments, control chars, non-file URL schemes, directories,
 * and sensitive credential/key/database files.
 */
export function isSafeChipPath(rawPath) {
  const p = stripFileAnchorAndLine(rawPath)
  if (!p || p.length > CFC_MAX_PATH_LEN) return false
  if (CFC_NON_FS_SCHEME_RE.test(p.trim())) return false
  if (p.endsWith('/') || p.endsWith('\\') || /^[A-Za-z]:$/.test(p)) return false
  if (cfcClassifyChipPathSecurity(rawPath)) return false
  return true
}

/**
 * Expand `~/...` or `~\...` against a known user home directory.
 */
export function expandChipHomePath(filePath, homeDir) {
  const raw = String(filePath || '').trim()
  const home = String(homeDir || '').trim()
  if (!home || !/^~(?:[\\/]|$)/.test(raw)) return raw
  const tail = raw.slice(1).replace(/^[\\/]+/, '')
  if (!tail) return home.replace(/[\\/]+$/, '')
  const sep = /^[A-Za-z]:[\\/]/.test(home) && home.includes('\\') ? '\\' : '/'
  const normalizedTail = sep === '\\' ? tail.replace(/\//g, '\\') : tail.replace(/\\/g, '/')
  return `${home.replace(/[\\/]+$/, '')}${sep}${normalizedTail}`
}

function inferHomeDirFromPath(samplePath) {
  const s = String(samplePath || '').trim()
  if (!s) return ''
  const winMatch = /^([A-Za-z]:[\\/]Users[\\/][^\\/]+)(?:[\\/]|$)/i.exec(s)
  if (winMatch) return winMatch[1]
  const macMatch = /^(\/Users\/[^/]+)(?:\/|$)/.exec(s)
  if (macMatch) return macMatch[1]
  const linuxMatch = /^(\/home\/[^/]+)(?:\/|$)/.exec(s)
  if (linuxMatch) return linuxMatch[1]
  return ''
}

/**
 * Resolve a relative or bare path against a session working directory `cwd`,
 * matching DSH 0.4.0's `resolveWorkspacePath` separator semantics.
 */
export function resolveChipWorkspacePath(cwd, filePath, homeDir = '') {
  const expanded = expandChipHomePath(filePath, homeDir || inferHomeDirFromPath(cwd))
  const raw = String(expanded || '').trim()
  if (!raw) return ''
  if (isAbsoluteWorkspacePath(raw)) return raw
  const cleanRel = raw.replace(/^(?:\.?[\\/])+/, '')
  const base = String(cwd || '').trim()
  if (!base) return cleanRel
  const sep = /^[A-Za-z]:[\\/]/.test(base) && base.includes('\\') ? '\\' : '/'
  const normalizedRel = sep === '\\' ? cleanRel.replace(/\//g, '\\') : cleanRel.replace(/\\/g, '/')
  return `${base.replace(/[\\/]+$/, '')}${sep}${normalizedRel}`
}

function encodeFileSegment(segment) {
  return encodeURIComponent(segment).replace(/%3A/gi, ':')
}

function encodeFilePath(filePath) {
  return filePath.split('/').map(encodeFileSegment).join('/')
}

/**
 * Construct a DSH 0.4.0 `dsh-resource://file/session/<sessionId>/<path>` URI
 * byte-for-byte compatible with `@deepseek-ai/dsh-client-ui-sidebar-documentpreview`.
 */
export function buildSessionFileAddress(sessionId, filePath, hostId) {
  const sid = String(sessionId ?? '').trim()
  const raw = String(filePath ?? '').trim()
  if (!sid || !raw) return ''
  const normalized = raw.replace(/\\/g, '/').replace(/^(?:\.\/)+/, '')
  if (!normalized) return ''
  const query = typeof hostId === 'string' && hostId.length > 0
    ? `?host=${encodeURIComponent(hostId)}`
    : ''
  return `${FILE_ADDRESS_PREFIX}session/${encodeFileSegment(sid)}/${encodeFilePath(normalized)}${query}`
}

const CFC_GENERATED_DIR_RE = /(?:^|\/)(?:dist|build|out|coverage|node_modules|\.next|\.nuxt|\.output|\.cache|target|tmp|temp)(?:\/|$)/i

/**
 * Rank candidate workspace file paths (`[{ path, kind }]` or string paths) against
 * a queried relative/bare filename (`reading-nav.js` or `features/reading-nav.js`).
 * Prefers exact path match -> primary source directories over `dist/`/`build/`/`node_modules/`
 * -> recency (when `preferRecency: true`) or shallower depth.
 */
export function rankWorkspaceFileMatches(candidates, rawQueryPath, options = {}) {
  const queryNorm = String(rawQueryPath || '').trim().replace(/\\/g, '/').replace(/^(?:\.\/)+/, '').replace(/^\/+/, '')
  if (!queryNorm || !Array.isArray(candidates) || candidates.length === 0) return []
  const limit = Number.isInteger(options.limit) && options.limit > 0 ? options.limit : 8
  const preferRecency = Boolean(options.preferRecency)
  const queryLower = queryNorm.toLowerCase()
  const suffixLower = '/' + queryLower

  const scored = []
  const seen = new Set()
  for (let i = 0; i < candidates.length; i += 1) {
    const entry = candidates[i]
    if (!entry) continue
    if (typeof entry === 'object' && (entry.kind === 'directory' || entry.type === 'directory')) continue
    const rawCand = typeof entry === 'string' ? entry : String(entry.path || '')
    const candPath = stripFileAnchorAndLine(rawCand)
    if (!candPath || !isSafeChipPath(candPath)) continue
    const candNorm = candPath.replace(/\\/g, '/').replace(/^(?:\.\/)+/, '')
    const candLower = candNorm.toLowerCase()
    if (seen.has(candLower)) continue
    const isExact = candLower === queryLower ? 1 : 0
    if (!isExact && !candLower.endsWith(suffixLower)) continue
    seen.add(candLower)
    const sourceRank = CFC_GENERATED_DIR_RE.test(candNorm) ? 0 : 1
    const depth = candNorm.split('/').length
    scored.push({ path: candPath, isExact, sourceRank, depth, len: candNorm.length, idx: i })
  }

  scored.sort((a, b) => {
    if (b.isExact !== a.isExact) return b.isExact - a.isExact
    if (b.sourceRank !== a.sourceRank) return b.sourceRank - a.sourceRank
    if (preferRecency) {
      if (a.idx !== b.idx) return a.idx - b.idx
      if (a.depth !== b.depth) return a.depth - b.depth
      return a.len - b.len
    }
    if (a.depth !== b.depth) return a.depth - b.depth
    if (a.len !== b.len) return a.len - b.len
    return a.idx - b.idx
  })

  return scored.slice(0, limit).map((item) => item.path)
}

export function pickBestWorkspaceFileMatch(candidates, rawQueryPath) {
  return rankWorkspaceFileMatches(candidates, rawQueryPath, { limit: 1, preferRecency: false })[0] || ''
}

/**
 * Resolve `{ badge, tone }` from a file path or filename (used for explicit file links/mentions).
 */
export function resolveFileLanguageBadge(rawPath) {
  const cleaned = stripFileAnchorAndLine(rawPath)
  if (!cleaned) return null
  const normalized = cleaned.replace(/\\/g, '/').replace(/\/+$/, '')
  if (!normalized) return null
  const base = (normalized.split('/').pop() || '').trim()
  if (!base) return null
  const lowerBase = base.toLowerCase()
  if (Object.prototype.hasOwnProperty.call(EXACT_BASENAME_MAP, lowerBase)) {
    return EXACT_BASENAME_MAP[lowerBase]
  }
  if (lowerBase.startsWith('.env.')) {
    return EXT_BADGE_MAP.env
  }
  const dotIdx = lowerBase.lastIndexOf('.')
  if (dotIdx <= 0 || dotIdx === lowerBase.length - 1) return null
  const ext = lowerBase.slice(dotIdx + 1)
  return Object.prototype.hasOwnProperty.call(EXT_BADGE_MAP, ext) ? EXT_BADGE_MAP[ext] : null
}

/**
 * Conservative classifier for plain inline `<code>...</code>` spans so real filenames
 * (`reading-nav.js`, `audit-regressions.test.mjs`, `src/client/main.js`, `package.json`)
 * become colored language chips while code expressions (`res.json()`, `a.value`, `Node.js`,
 * `v1.2.8`, `prismSessionId`) remain regular inline code pills.
 */
export function classifyInlineCodeFilename(rawText) {
  if (typeof rawText !== 'string') return null
  const trimmed = rawText.trim()
  if (trimmed.length < 3 || trimmed.length > 160) return null
  if (/\s/.test(trimmed)) return null
  if (/[()[\]{}=;,<>"'`$|&*?]/.test(trimmed)) return null
  if (/^(?:https?:|mailto:|sidebar:|dsh-resource:|--|data-)/i.test(trimmed)) return null
  if (/^v?\d+\.\d+(?:\.\d+)?(?:[-+][a-z0-9.-]+)?$/i.test(trimmed)) return null

  const cleaned = stripFileAnchorAndLine(trimmed)
  if (!cleaned || cleaned.endsWith('/') || cleaned.endsWith('\\')) return null
  const lowerCleaned = cleaned.toLowerCase()
  if (BRAND_NAME_SET.has(lowerCleaned)) return null

  const hasSlash = cleaned.includes('/') || cleaned.includes('\\')
  // Reject bare domain-like tokens (`github.com`, `api.deepseek.com`, `npmjs.com`)
  if (!hasSlash && /\.(?:com|org|net|io|dev|ai|app|cn|edu|gov)$/i.test(lowerCleaned)) return null

  const base = (cleaned.replace(/\\/g, '/').split('/').pop() || '').trim()
  if (!base) return null
  const lowerBase = base.toLowerCase()

  if (Object.prototype.hasOwnProperty.call(EXACT_BASENAME_MAP, lowerBase)) {
    if (!hasSlash && (lowerBase === 'license' || lowerBase === 'notice') && base !== base.toUpperCase()) {
      return null
    }
    return EXACT_BASENAME_MAP[lowerBase]
  }
  if (lowerBase.startsWith('.env.') && lowerBase.length > 5) {
    return EXT_BADGE_MAP.env
  }

  const dotIdx = lowerBase.lastIndexOf('.')
  if (dotIdx <= 0 || dotIdx === lowerBase.length - 1) return null
  const stem = lowerBase.slice(0, dotIdx)
  const ext = lowerBase.slice(dotIdx + 1)
  if (!Object.prototype.hasOwnProperty.call(EXT_BADGE_MAP, ext)) return null

  if (!hasSlash) {
    if (BRAND_NAME_SET.has(lowerBase)) return null
    if (AMBIGUOUS_BARE_EXTS.has(ext) && !KNOWN_BARE_FILENAMES.has(lowerBase)) {
      return null
    }
    if (!/^[a-z0-9_@][a-z0-9_.-]*$/i.test(stem)) return null
  }

  return EXT_BADGE_MAP[ext]
}

/**
 * Classify a GitHub anchor URL (`https://github.com/<owner>/<repo>/...`) into an
 * Antigravity-style reference chip kind (or file badge for `/blob/` links with filename labels).
 */
export function classifyGithubLink(rawHref, labelText = '') {
  if (typeof rawHref !== 'string' || !rawHref) return null
  const trimmedLabel = String(labelText || '').trim()
  if (!trimmedLabel || trimmedLabel.length > 96) return null

  let parsed = null
  try {
    parsed = new URL(rawHref, 'https://example.invalid')
  } catch {
    return null
  }
  const host = String(parsed.hostname || '').toLowerCase()
  if (host !== 'github.com' && host !== 'www.github.com') return null

  const parts = parsed.pathname.split('/').filter(Boolean)
  if (parts.length < 2) return null
  const [owner, repo, section, id] = parts
  if (!owner || !repo) return null
  const reservedOwners = new Set(['settings', 'orgs', 'organizations', 'apps', 'marketplace', 'features', 'pricing', 'login', 'signup', 'about', 'topics', 'trending', 'search', 'notifications'])
  if (reservedOwners.has(owner.toLowerCase())) return null

  const hash = String(parsed.hash || '').toLowerCase()
  const isCommentHash = hash.startsWith('#issuecomment-')
    || hash.startsWith('#discussion_r')
    || hash.startsWith('#pullrequestreview-')
    || hash.startsWith('#commitcomment-')

  if (section === 'pull' && id && /^\d+$/.test(id)) {
    return { kind: isCommentHash ? 'pr-comment' : 'pr', number: id }
  }
  if (section === 'issues' && id && /^\d+$/.test(id)) {
    return { kind: isCommentHash ? 'issue-comment' : 'issue', number: id }
  }
  if (section === 'releases') {
    return { kind: 'release', tag: parts[3] === 'tag' ? (parts[4] || '') : '' }
  }
  if (section === 'commit' && id && /^[0-9a-f]{7,40}$/i.test(id)) {
    return { kind: 'commit', sha: id.slice(0, 7) }
  }
  if ((section === 'blob' || section === 'tree') && parts.length >= 4) {
    const labelFileBadge = classifyInlineCodeFilename(trimmedLabel)
    if (labelFileBadge) {
      return { kind: 'blob-file', fileBadge: labelFileBadge }
    }
    return { kind: 'github' }
  }
  if (parts.length === 2) {
    return { kind: 'repo', repo: `${owner}/${repo}` }
  }
  return { kind: 'github' }
}

function cfcSetAttr(el, name, val) {
  if (el.getAttribute(name) !== val) el.setAttribute(name, val)
}

// A missing-file tooltip belongs to one target, not to the lifetime of the DOM node.
function cfcHostTitle(el) {
  const title = el.getAttribute?.('title')
  return title && title !== el.getAttribute?.(CFC_AUTOTITLE_ATTR) ? title : ''
}

function cfcClearMissing(el) {
  el.removeAttribute(CFC_ORIG_PATH_ATTR)
  el.removeAttribute(CFC_MISS_ATTR)
  el.removeAttribute(CFC_BLOCKED_ATTR)
  if (el.hasAttribute(CFC_AUTOTITLE_ATTR)) {
    if (el.getAttribute('title') === el.getAttribute(CFC_AUTOTITLE_ATTR)) el.removeAttribute('title')
    el.removeAttribute(CFC_AUTOTITLE_ATTR)
  }
}

function cfcLiveTarget(el) {
  const path = el.getAttribute('data-file-path')
  if (path) return path
  if (String(el.tagName).toUpperCase() === 'CODE') return el.textContent || ''
  return el.getAttribute('href') || cfcHostTitle(el) || el.textContent || ''
}

function cfcClearClickableAttrs(el) {
  if (!el || typeof el.removeAttribute !== 'function') return
  el.removeAttribute(CFC_CLICK_ATTR)
  el.removeAttribute(CFC_BUSY_ATTR)
  cfcClearMissing(el)
  if (el.getAttribute(CFC_TAB_ATTR) === '1') {
    el.removeAttribute(CFC_TAB_ATTR)
    el.removeAttribute('tabindex')
    el.removeAttribute('role')
  }
}

function cfcApplyClickableAttrs(el, makeKeyboardFocusable) {
  const missed = el.getAttribute(CFC_ORIG_PATH_ATTR)
  if (missed && missed !== cfcLiveTarget(el)) cfcClearMissing(el)
  cfcSetAttr(el, CFC_CLICK_ATTR, '1')
  if (makeKeyboardFocusable && !el.hasAttribute('tabindex')) {
    el.setAttribute('tabindex', '0')
    el.setAttribute('role', 'button')
    el.setAttribute(CFC_TAB_ATTR, '1')
  }
}

function cfcRemoveChipAttrs(el) {
  if (!el || typeof el.removeAttribute !== 'function') return
  el.removeAttribute(CFC_FILE_ATTR)
  el.removeAttribute(CFC_GH_ATTR)
  el.removeAttribute(CFC_LANG_ATTR)
  el.removeAttribute(CFC_TONE_ATTR)
  el.removeAttribute(CFC_WRAP_ATTR)
  cfcClearClickableAttrs(el)
}

const cfcCodeNegCache = new WeakMap() // codeEl -> last rawText that did not classify as filename
const cfcCodePosCache = new WeakMap() // codeEl -> `${clickable?1:0}\0${dataFilePath}\0${rawText}` for O(1) settled skip

export function decorateChatMarkdownChips(root, options = {}) {
  if (!root || typeof root.querySelectorAll !== 'function') return 0
  const clickable = Boolean(options.clickable)
  let count = 0

  // A recycled link may no longer match either the file: or GitHub selectors.
  // Clear stale badges before checking wrappers that depend on these badges.
  const staleLinks = new Set(root.querySelectorAll(
    `[${CFC_FILE_ATTR}="link"], [${CFC_GH_ATTR}], a[${CFC_CLICK_ATTR}]`
  ))

  // 1. Native DSH file links & workspace file mentions
  const fileBtns = root.querySelectorAll(
    'button[class*="_fileLink"], button[class*="_fileMention"], a[href^="file:"]'
  )
  for (let i = 0; i < fileBtns.length; i += 1) {
    const el = fileBtns[i]
    if (!el || el.closest?.(CFC_EXCLUDED_ANCESTOR_SEL)) continue
    // Preserve non-file ReferenceChips (`@session`, `@folder`, `/skill`, `/command`, `browser-tab`)
    const refChipKind = el.getAttribute?.('data-ref-chip')
    if (refChipKind && refChipKind !== 'file') continue
    if (!el.closest?.(CFC_MARKDOWN_SEL)) continue
    staleLinks.delete(el)
    el.removeAttribute(CFC_GH_ATTR)
    const rawTarget = cfcLiveTarget(el)
    const info = resolveFileLanguageBadge(rawTarget) || resolveFileLanguageBadge(el.textContent || '')
    if (info) {
      cfcSetAttr(el, CFC_FILE_ATTR, 'link')
      cfcSetAttr(el, CFC_LANG_ATTR, info.badge)
      cfcSetAttr(el, CFC_TONE_ATTR, info.tone)
    } else {
      cfcSetAttr(el, CFC_FILE_ATTR, 'link')
      el.removeAttribute(CFC_LANG_ATTR)
      el.removeAttribute(CFC_TONE_ATTR)
    }
    if (String(el.tagName || '').toUpperCase() === 'A') {
      const parsed = parseChipFileTarget(rawTarget)
      if (clickable && parsed.path && isSafeChipPath(parsed.path)) {
        cfcApplyClickableAttrs(el, false)
      } else {
        cfcClearClickableAttrs(el)
      }
    }
    count += 1
  }

  // 2. GitHub PR / Issue / Comment / Release / Commit / Blob links
  const ghLinks = root.querySelectorAll('a[href*="github.com/"]')
  for (let i = 0; i < ghLinks.length; i += 1) {
    const a = ghLinks[i]
    if (!a || a.closest?.(CFC_EXCLUDED_ANCESTOR_SEL)) continue
    if (!a.closest?.(CFC_MARKDOWN_SEL)) continue
    if (a.querySelector?.('img, picture')) continue
    const href = a.getAttribute('href') || ''
    const label = a.textContent || ''
    const gh = classifyGithubLink(href, label)
    if (!gh) continue
    staleLinks.delete(a)
    cfcClearClickableAttrs(a)
    if (gh.kind === 'blob-file' && gh.fileBadge) {
      a.removeAttribute(CFC_GH_ATTR)
      cfcSetAttr(a, CFC_FILE_ATTR, 'link')
      cfcSetAttr(a, CFC_LANG_ATTR, gh.fileBadge.badge)
      cfcSetAttr(a, CFC_TONE_ATTR, gh.fileBadge.tone)
    } else {
      a.removeAttribute(CFC_FILE_ATTR)
      a.removeAttribute(CFC_LANG_ATTR)
      a.removeAttribute(CFC_TONE_ATTR)
      cfcSetAttr(a, CFC_GH_ATTR, gh.kind)
    }
    count += 1
  }

  for (const el of staleLinks) cfcRemoveChipAttrs(el)

  // 3. Plain inline `<code>` spans representing filenames (`client.js`, `src/client/main.js`, etc.)
  const codes = root.querySelectorAll('code')
  for (let i = 0; i < codes.length; i += 1) {
    const codeEl = codes[i]
    if (!codeEl) continue
    // Fast O(1) skip for already-decorated settled chips (zero closest()/regex/parser overhead on 400+ step chats)
    if (codeEl.childElementCount === 0) {
      const rawFast = codeEl.textContent || ''
      const hasFileAttr = codeEl.hasAttribute(CFC_FILE_ATTR)
      if (!hasFileAttr && !codeEl.hasAttribute(CFC_WRAP_ATTR) && cfcCodeNegCache.get(codeEl) === rawFast) {
        continue
      }
      if (hasFileAttr) {
        const fastKey = `${clickable ? 1 : 0}\0${codeEl.getAttribute('data-file-path') || ''}\0${rawFast}`
        if (cfcCodePosCache.get(codeEl) === fastKey) {
          count += 1
          continue
        }
      }
    }
    // Never mutate inline `<code>` while its parent thinking/assistant block is actively streaming
    // (avoids mid-token badge pop-in reflow flicker and redundant scans at 200+ tok/s).
    if (codeEl.closest?.(CFC_LIVE_STREAM_ANCESTOR_SEL)) continue
    // Never double-wrap `<code>` already inside a link, button, or heading
    if (codeEl.closest?.(CFC_EXCLUDED_ANCESTOR_SEL) || !codeEl.closest?.(CFC_MARKDOWN_SEL)
      || codeEl.closest?.('a, button, h1, h2, h3, h4, h5, h6')) {
      cfcCodePosCache.delete(codeEl)
      if (codeEl.hasAttribute(CFC_FILE_ATTR) || codeEl.hasAttribute(CFC_WRAP_ATTR)) cfcRemoveChipAttrs(codeEl)
      continue
    }
    // Strip outer `<code>` chrome when DSH wraps `<button class="*_fileMention">` inside `<code>`
    if (codeEl.childElementCount > 0 && codeEl.querySelector?.('button[class*="_fileMention"], button[class*="_fileLink"], a[data-op-file-chip], a[data-op-gh-chip]')) {
      cfcCodePosCache.delete(codeEl)
      codeEl.removeAttribute(CFC_FILE_ATTR)
      codeEl.removeAttribute(CFC_LANG_ATTR)
      codeEl.removeAttribute(CFC_TONE_ATTR)
      cfcClearClickableAttrs(codeEl)
      cfcSetAttr(codeEl, CFC_WRAP_ATTR, '1')
      continue
    }
    if (codeEl.childElementCount > 0 && codeEl.querySelector?.('a, button')) {
      cfcCodePosCache.delete(codeEl)
      cfcRemoveChipAttrs(codeEl)
      continue
    }
    if (codeEl.hasAttribute(CFC_WRAP_ATTR)) codeEl.removeAttribute(CFC_WRAP_ATTR)

    const rawText = codeEl.textContent || ''
    if (!codeEl.hasAttribute(CFC_FILE_ATTR) && cfcCodeNegCache.get(codeEl) === rawText) continue
    const info = classifyInlineCodeFilename(rawText)
    if (info) {
      cfcCodeNegCache.delete(codeEl)
      cfcSetAttr(codeEl, CFC_FILE_ATTR, 'code')
      cfcSetAttr(codeEl, CFC_LANG_ATTR, info.badge)
      cfcSetAttr(codeEl, CFC_TONE_ATTR, info.tone)
      const dataFilePath = codeEl.getAttribute('data-file-path') || ''
      const parsed = parseChipFileTarget(dataFilePath || rawText)
      if (clickable && parsed.path && isSafeChipPath(parsed.path)) {
        cfcApplyClickableAttrs(codeEl, true)
      } else {
        cfcClearClickableAttrs(codeEl)
      }
      cfcCodePosCache.set(codeEl, `${clickable ? 1 : 0}\0${dataFilePath}\0${rawText}`)
      count += 1
    } else {
      cfcCodePosCache.delete(codeEl)
      cfcCodeNegCache.set(codeEl, rawText)
      if (codeEl.hasAttribute(CFC_FILE_ATTR) || codeEl.hasAttribute(CFC_CLICK_ATTR)) {
        cfcRemoveChipAttrs(codeEl)
      }
    }
  }

  return count
}

export function clearChatMarkdownChips(root) {
  if (!root || typeof root.querySelectorAll !== 'function') return
  try {
    const decorated = root.querySelectorAll(
      `[${CFC_FILE_ATTR}], [${CFC_GH_ATTR}], [${CFC_WRAP_ATTR}], [${CFC_CLICK_ATTR}], [${CFC_TAB_ATTR}], [${CFC_BUSY_ATTR}], [${CFC_MISS_ATTR}], [${CFC_BLOCKED_ATTR}], [${CFC_AUTOTITLE_ATTR}], [${CFC_ORIG_PATH_ATTR}]`
    )
    for (let i = 0; i < decorated.length; i += 1) {
      cfcRemoveChipAttrs(decorated[i])
    }
  } catch { /* optional DOM */ }
}

function readSessionWorkspace(getService, sessionId) {
  const sid = sessionId == null ? '' : String(sessionId).trim()
  if (!sid) return { cwd: '', hostId: undefined }
  const sessions = getService('sessions')
  let execHost
  let bindingCwd
  try {
    const binding = sessions?.binding?.(sid)
    execHost = binding?.session?.projections?.faceOf?.('workingDirectoryHost')?.getSnapshot?.()
    if (typeof binding?.session?.executionWorkingDirectory === 'function') {
      bindingCwd = binding.session.executionWorkingDirectory()
    } else if (typeof binding?.session?.workingDirectory === 'function') {
      bindingCwd = binding.session.workingDirectory()
    }
  } catch { /* optional session binding */ }

  let listedCwd
  try {
    const byId = sessions?.list?.getSnapshot?.()?.byId
    const row = byId && Object.prototype.hasOwnProperty.call(byId, sid) ? byId[sid] : undefined
    if (typeof row?.projectionValues?.workingDirectory === 'string') {
      listedCwd = row.projectionValues.workingDirectory
    } else if (typeof row?.cwd === 'string') {
      listedCwd = row.cwd
    }
  } catch { /* optional session list */ }

  const cwd = (typeof execHost?.cwd === 'string' && execHost.cwd)
    || (typeof bindingCwd === 'string' && bindingCwd)
    || (typeof listedCwd === 'string' && listedCwd)
    || ''
  const hostId = typeof execHost?.id === 'string' && execHost.id.length > 0 ? execHost.id : undefined
  return { cwd, hostId }
}

function findKnownPathInSessionContext(doc, chipEl, cleanPath, sessionId, cwd, homeDir, getService) {
  const collectFromScope = (scopeRoot, includePathedCodeChips = false) => {
    if (!scopeRoot || typeof scopeRoot.querySelectorAll !== 'function') return []
    const out = []
    const selector = includePathedCodeChips
      ? '[class*="_fileTargetLink"], button[class*="_fileLink"], button[class*="_fileMention"], [data-file-path], [data-presented-file], a[href^="file:"], code[data-op-file-chip="code"]'
      : '[class*="_fileTargetLink"], button[class*="_fileLink"], button[class*="_fileMention"], [data-file-path], [data-presented-file], a[href^="file:"]'
    const nodes = scopeRoot.querySelectorAll(selector)
    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i]
      if (!n || n === chipEl) continue
      const refKind = n.getAttribute?.('data-ref-chip')
      if (refKind && refKind !== 'file') continue
      if (!prismOwnsNode(n, sessionId)) continue
      const isCodeChip = String(n.tagName || '').toUpperCase() === 'CODE'
      const isLinkNode = String(n.tagName || '').toUpperCase() === 'A' || Boolean(n.getAttribute?.('href'))
      const safeTitle = cfcHostTitle(n)
      const rawCandidates = isCodeChip
        ? [n.getAttribute?.('data-file-path'), n.textContent]
        : isLinkNode
          ? [
            n.getAttribute?.('data-file-path'),
            n.getAttribute?.('data-presented-file'),
            n.getAttribute?.('href'),
            safeTitle,
            n.textContent,
          ]
          : [
            n.getAttribute?.('data-file-path'),
            n.getAttribute?.('data-presented-file'),
            safeTitle,
            n.getAttribute?.('href'),
            n.textContent,
          ]
      for (let c = 0; c < rawCandidates.length; c += 1) {
        const cand = String(rawCandidates[c] || '').trim()
        if (!cand) continue
        const parsed = parseChipFileTarget(cand)
        if (!parsed.path) continue
        // Only borrow context from candidates that carry an actual directory path so bare labels never shadow pathed matches
        if (!parsed.path.includes('/') && !parsed.path.includes('\\')) continue
        if (/\s/.test(parsed.path) && !isAbsoluteWorkspacePath(parsed.path)) {
          const extracted = extractPathsAndRootsFromText(cand, homeDir)
          let pushed = false
          for (let e = 0; e < extracted.files.length; e += 1) {
            out.push(extracted.files[e])
            pushed = true
          }
          if (pushed) break
          continue
        }
        const expanded = expandChipHomePath(parsed.path, homeDir)
        if (expanded && isSafeChipPath(expanded)) {
          out.push(expanded)
          break
        }
      }
    }
    return out
  }

  // 1. Prefer an explicit file mention/link or pathed sibling chip inside the same message bubble or turn
  const turnRoot = chipEl?.closest?.('[data-message-bubble], [data-chat-turn], article')
  if (turnRoot) {
    const turnMatch = pickBestWorkspaceFileMatch(collectFromScope(turnRoot, true), cleanPath)
    if (turnMatch) return resolveChipWorkspacePath(cwd, turnMatch, homeDir)
  }

  // 2. Check explicit file mentions across the session + open tabs in DSH right sidebar
  const sessionCands = collectFromScope(doc, false)
  try {
    const sr = getService('sidebarRight')
    const openTabs = sr?.openTabs?.getSnapshot?.()
    if (Array.isArray(openTabs)) {
      const scope = { sessionId, cwd }
      for (let i = 0; i < openTabs.length; i += 1) {
        const tabPath = nativeTabPath(openTabs[i], scope)
        if (tabPath && isSafeChipPath(tabPath)) sessionCands.push(tabPath)
      }
    }
  } catch { /* optional sidebarRight */ }

  const sessionMatch = pickBestWorkspaceFileMatch(sessionCands, cleanPath)
  if (sessionMatch) return resolveChipWorkspacePath(cwd, sessionMatch, homeDir)

  // 3. Fallback to pathed inline-code chips elsewhere in the same session
  const pathedCodeMatch = pickBestWorkspaceFileMatch(collectFromScope(doc, true), cleanPath)
  return pathedCodeMatch ? resolveChipWorkspacePath(cwd, pathedCodeMatch, homeDir) : ''
}

const CFC_COMMON_SOURCE_SUBDIRS = Object.freeze([
  '',
  'src',
  'src/client',
  'src/client/features',
  'src/client/styles',
  'src/client/components',
  'src/host',
  'src/server',
  'src/shared',
  'lib',
  'scripts',
  'test',
  'tests',
  'docs',
])

const CFC_REPO_BOUNDARY_RE = /^([A-Za-z]:[\\/][^\r\n]+?|\/[^\r\n]+?)[\\/](?:src|test|tests|scripts|lib|packages|docs|client|server|host|node_modules|\.local-deps|\.deploy|\.github|\.vscode|\.venv(?:-[A-Za-z0-9_.-]+)?|dist|build|frontend|backend|vendor)(?:[\\/]|$)/i
const CFC_DSH_PROFILE_DIR_RE = /^([A-Za-z]:[\\/][^\r\n]+?[\\/]\.dsh[\\/]profiles[\\/][^\\/\r\n]+|\/[^\r\n]+?\/\.dsh\/profiles\/[^/\r\n]+)(?:[\\/]|$)/i
const CFC_DESKTOP_PROFILE_HINT_RE = /\b(?:desktop\s+profile|profiles[\\/]desktop|pnpm-workspace\.yaml|pnpm-lock\.yaml|cordis(?:\.patch)?\.yml|\.local-deps)\b|profile\s*目录/i
const CFC_KNOWN_REL_DIR_HEADS = new Set([
  'src', 'lib', 'app', 'apps', 'assets', 'public', 'static', 'resources', 'media',
  'images', 'img', 'icons', 'screenshots', 'packages', 'plugins', 'test', 'tests',
  'spec', 'specs', 'scripts', 'docs', 'doc', 'config', 'configs', 'client', 'server',
  'shared', 'host', 'styles', 'components', 'features', 'utils', 'tools', 'examples',
  'fixtures', 'locales', 'i18n', 'themes', 'templates', 'bin', 'cmd', 'internal', 'pkg',
])
const CFC_DOMAIN_TLD_RE = /\.(?:com|org|net|io|dev|ai|app|cn|edu|gov|co|me|gg|xyz)$/i
const CFC_FILE_EXT_RE = /\.[A-Za-z][A-Za-z0-9]{0,9}$/
const CFC_URL_SCHEME_BEFORE_COLON_RE = /(?:^|[^A-Za-z0-9_.-])(?:https?|ftp|mailto|javascript|data|blob|dsh-resource|sidebar|about|file)$/i

function normalizeExtractedWinPath(raw) {
  let s = String(raw || '')
  if (/^(?:[A-Za-z]:|~)\\\\/.test(s)) {
    // In JSON-encoded strings, path separators are doubled (`\\`), whereas a single
    // unescaped `\n`, `\r`, or `\t` (odd backslash count) terminates the path token.
    const esc = /(?:^|[^\\])(?:\\\\)*\\[nrt]/.exec(s)
    if (esc) s = s.slice(0, esc.index + esc[0].length - 2)
    return s.replace(/\\\\+/g, '\\')
  }
  return s
}

function normalizeMsysDrivePath(raw, isWinHost) {
  const s = String(raw || '')
  if (!isWinHost) return s
  const m = /^\/([A-Za-z])\/(.+)$/.exec(s)
  return m ? `${m[1].toUpperCase()}:/${m[2]}` : s
}

function normalizeRelDirPath(raw) {
  let s = String(raw || '').trim()
  if (/\\\\/.test(s)) s = s.replace(/\\\\+/g, '/')
  return s.replace(/\\/g, '/').replace(/^(?:\.\/)+/, '').replace(/\/+$/, '')
}

function isSafeDirectoryRoot(dirPath) {
  const s = String(dirPath || '').trim().replace(/[\\/]+$/, '')
  if (!s || s.length > CFC_MAX_PATH_LEN) return false
  if (!isAbsoluteWorkspacePath(s)) return false
  if (/[\u0000-\u001f\u007f]/.test(s)) return false
  if (/^(?:\\\\|\/\/)/.test(s)) return false
  if (cfcHasNonDriveColonPath(s) || cfcHasTrailingDotOrSpaceSegment(s)) return false
  const parts = s.split(/[\\/]/)
  for (let i = 0; i < parts.length; i += 1) {
    if (parts[i] === '..') return false
  }
  if (/(?:^|[\\/])\.(?:ssh|aws|kube|gnupg)(?:[\\/]|$)/i.test(s)) return false
  return true
}

function isSafeRelativeDir(dirPath) {
  const s = normalizeRelDirPath(dirPath)
  if (!s || s.length > CFC_MAX_PATH_LEN) return false
  if (isAbsoluteWorkspacePath(s)) return false
  if (/[\u0000-\u001f\u007f]/.test(s)) return false
  if (/^(?:https?|mailto|javascript|data|blob|dsh-resource|sidebar|about):/i.test(s)) return false
  if (s.startsWith('/')) return false
  if (cfcHasNonDriveColonPath(s) || cfcHasTrailingDotOrSpaceSegment(s)) return false
  const parts = s.split('/')
  if (parts.length > 16) return false
  if (CFC_DOMAIN_TLD_RE.test(parts[0])) return false
  if (parts.length === 1 && parts[0].length < 2) return false
  for (let i = 0; i < parts.length; i += 1) {
    if (!parts[i] || parts[i] === '..' || parts[i] === '.') return false
  }
  if (/^\d+(?:\/\d+)*$/.test(s)) return false
  if (/(?:^|\/)\.(?:ssh|aws|kube|gnupg)(?:\/|$)/i.test(s)) return false
  return true
}

function cleanExtractedToken(raw) {
  return String(raw || '').trim().replace(/^[("'`,;:[{]+|[)"'`,;:\]}.!?]+$/g, '')
}

function addMemoryPathHint(out, rawToken, homeDir = '', opts = {}) {
  if (!out || !rawToken) return
  if (!Array.isArray(out.dirs)) out.dirs = []
  if (!(out._dirSet instanceof Set)) out._dirSet = new Set()
  const isWinHost = Boolean(opts.isWindowsHost || out._isWinCtx || /^[A-Za-z]:[\\/]/.test(String(homeDir || '')))

  const addRoot = (rawDir, front = false) => {
    if (!front && out.roots.length >= 40) return
    const expanded = normalizeExtractedWinPath(
      expandChipHomePath(normalizeMsysDrivePath(cleanExtractedToken(rawDir), isWinHost), homeDir)
    ).replace(/[\\/]+$/, '')
    if (!isSafeDirectoryRoot(expanded)) return
    const key = expanded.replace(/\\/g, '/').toLowerCase()
    if (!out._rootSet.has(key)) {
      out._rootSet.add(key)
      if (front) out.roots.unshift(expanded)
      else out.roots.push(expanded)
    }
  }

  const addDir = (rawDir) => {
    if (out.dirs.length >= 64) return
    const cleanedDir = normalizeRelDirPath(cleanExtractedToken(rawDir))
    if (!isSafeRelativeDir(cleanedDir)) return
    const key = cleanedDir.toLowerCase()
    if (!out._dirSet.has(key)) {
      out._dirSet.add(key)
      out.dirs.push(cleanedDir)
    }
  }

  const cleanedRaw = cleanExtractedToken(rawToken)
  if (!cleanedRaw || cleanedRaw.length < 2) return
  const normalizedToken = normalizeExtractedWinPath(
    /^(?:[A-Za-z]:|~)\\\\/.test(cleanedRaw) ? cleanedRaw : cleanedRaw.replace(/\\\\+/g, '/')
  )
  if (!normalizedToken || normalizedToken.length < 2 || normalizedToken.length > 320) return
  const hadTrailingSlash = /[\\/]$/.test(normalizedToken)
  const parsed = parseChipFileTarget(normalizedToken)
  const msysNormalized = normalizeMsysDrivePath(parsed.path, isWinHost)
  const expanded = normalizeExtractedWinPath(expandChipHomePath(msysNormalized, homeDir))
  if (!expanded) return

  if (isAbsoluteWorkspacePath(expanded)) {
    const profileMatch = CFC_DSH_PROFILE_DIR_RE.exec(expanded)
    if (profileMatch && profileMatch[1]) addRoot(profileMatch[1])
    const boundary = CFC_REPO_BOUNDARY_RE.exec(expanded)
    if (boundary && boundary[1]) addRoot(boundary[1])
    if (opts.forceDir || hadTrailingSlash) {
      addRoot(expanded)
      return
    }
    const lastSegment = expanded.replace(/\\/g, '/').split('/').pop() || ''
    const looksLikeFile = resolveFileLanguageBadge(expanded) !== null || CFC_FILE_EXT_RE.test(lastSegment)
    if (looksLikeFile) {
      if (isSafeChipPath(expanded)) {
        const fKey = expanded.replace(/\\/g, '/').toLowerCase()
        if (!out._fileSet.has(fKey) && out.files.length < 160) {
          out._fileSet.add(fKey)
          out.files.push(expanded)
        }
        const lastSep = Math.max(expanded.lastIndexOf('/'), expanded.lastIndexOf('\\'))
        if (lastSep > 2) addRoot(expanded.slice(0, lastSep))
      }
      return
    }
    addRoot(expanded)
    return
  }

  if (opts.forceDir || hadTrailingSlash) {
    addDir(expanded)
    return
  }

  const normRel = expanded.replace(/\\/g, '/').replace(/^(?:\.\/)+/, '')
  const segments = normRel.split('/').filter(Boolean)
  if (segments.length === 0) return
  if (CFC_DOMAIN_TLD_RE.test(segments[0])) return
  if (segments.length === 1) {
    if (opts.allowBareRelDir && !CFC_FILE_EXT_RE.test(segments[0]) && resolveFileLanguageBadge(segments[0]) === null) {
      addDir(normRel)
    }
    return
  }

  const lastSegment = segments[segments.length - 1]
  const looksLikeFile = resolveFileLanguageBadge(normRel) !== null || CFC_FILE_EXT_RE.test(lastSegment)
  if (looksLikeFile) {
    if (isSafeChipPath(expanded)) {
      const fKey = normRel.toLowerCase()
      if (!out._fileSet.has(fKey) && out.files.length < 160) {
        out._fileSet.add(fKey)
        out.files.push(expanded)
      }
      const parentDir = segments.slice(0, -1).join('/')
      if (parentDir) addDir(parentDir)
    }
    return
  }

  if (
    opts.allowBareRelDir
    || segments.length >= 3
    || CFC_KNOWN_REL_DIR_HEADS.has(segments[0].toLowerCase())
    || segments[0].startsWith('_')
    || segments[0].startsWith('.')
  ) {
    addDir(normRel)
  }
}

/**
 * Extract file path candidates, relative directory hints, and referenced external project roots
 * from raw session text / tool arguments / tool outputs (`uiConversation` memory).
 */
export function extractPathsAndRootsFromText(text, homeDir = '', acc = null) {
  const out = acc || {
    files: [],
    dirs: [],
    roots: [],
    dshPackages: [],
    mentionsDesktopProfile: false,
    _fileSet: new Set(),
    _dirSet: new Set(),
    _rootSet: new Set(),
    _pkgSet: new Set(),
    _isWinCtx: false,
  }
  if (!Array.isArray(out.dirs)) out.dirs = []
  if (!(out._dirSet instanceof Set)) out._dirSet = new Set()
  const src = String(text || '')
  if (!src) return out

  if (!out._isWinCtx && (/^[A-Za-z]:[\\/]/.test(String(homeDir || '')) || /(?:^|[^A-Za-z0-9_])[A-Za-z]:[\\/]/.test(src))) {
    out._isWinCtx = true
  }

  if (!out.mentionsDesktopProfile && CFC_DESKTOP_PROFILE_HINT_RE.test(src)) {
    out.mentionsDesktopProfile = true
  }

  // 1A. JSON-escaped double-backslash Windows/home paths (`C:\\...`, `~\\...`).
  //     Only `\\` or `/` is allowed as separator so single JSON escapes (`\n`, `\r`, `\t`, `\"`)
  //     cleanly terminate each path token without contaminating roots or swallowing the next path.
  const absWinJsonEscRe = /(?:^|[^A-Za-z0-9_]|\\[nrt])((?:[A-Za-z]:|~)\\\\(?:[^\s"'`<>|*?:;\r\n(),[\]{}\\/，。、；：！？（）【】《》「」『』]+(?:\/|\\\\))*[^\s"'`<>|*?:;\r\n(),[\]{}\\/，。、；：！？（）【】《》「」『』]+(?:\/|\\\\)?)/g
  let m
  while ((m = absWinJsonEscRe.exec(src)) !== null) {
    addMemoryPathHint(out, m[1], homeDir)
  }

  // 1B. Regular Windows absolute paths (`C:\...`, `C:/...`) & home paths (`~/...`, `~\...`).
  //     Boundary-guarded so URL schemes (`https://`) never match `s://`, skips `\\` (handled by 1A),
  //     and strictly linear O(N) disjoint character classes to avoid catastrophic backtracking.
  const absWinOrTildeRe = /(?:^|[^A-Za-z0-9_])((?:[A-Za-z]:|~)(?:\/|\\(?!\\))(?:[^\s"'`<>|*?:;\r\n(),[\]{}\\/，。、；：！？（）【】《》「」『』]+(?:\/|\\(?!\\)))*[^\s"'`<>|*?:;\r\n(),[\]{}\\/，。、；：！？（）【】《》「」『』]+(?:\/|\\(?!\\))?)/g
  while ((m = absWinOrTildeRe.exec(src)) !== null) {
    addMemoryPathHint(out, m[1], homeDir)
  }

  // 2A. POSIX absolute paths (`/Users/...`, `/home/...`, `/workspace/...`)
  const posixAbsRe = /(?:^|[^A-Za-z0-9_./\\:-])(\/(?:Users|home|workspace|opt|var|srv|tmp|etc|mnt|Volumes)\/[A-Za-z0-9_.~@+-]+(?:\/[A-Za-z0-9_.~@+-]+)*\/?)/g
  while ((m = posixAbsRe.exec(src)) !== null) {
    addMemoryPathHint(out, m[1], homeDir)
  }

  // 2A-win. Git Bash / MSYS2 POSIX drive paths (`/e/Develop/Project/ticket-hub/...`, `/c/Users/...`).
  //         Active only in Windows context; boundary-guarded against URLs (`https://host/e/foo`) and UNC (`//e/foo`).
  if (out._isWinCtx) {
    const msysDriveRe = /(?:^|[\s"'`(=,;:[{<>，。、；：！？（）【】《》「」『』]|\\[nrt])\/([A-Za-z])\/([A-Za-z0-9_.~@+-]+(?:\/[A-Za-z0-9_.~@+-]+)*\/?)(?=$|[\s"'`),;:\]}!?<>，。、；：！？（）【】《》「」『』]|\\[nrt"'])/g
    while ((m = msysDriveRe.exec(src)) !== null) {
      addMemoryPathHint(out, `${m[1].toUpperCase()}:/${m[2]}`, homeDir, { isWindowsHost: true })
    }
  }

  // 2B. Relative multi-segment file/dir paths (`_upstream-obsidian-prism/assets/screenshots/optics.webp`,
  //     `assets/screenshots/`, `src/client/main.js`, `.github/workflows/ci.yml`) & explicit trailing-slash dirs
  const relPathRe = /(?:^|[^A-Za-z0-9_./\\@:-])((?:\.(?:\/|\\{1,2}))?[A-Za-z0-9_.-]+(?:(?:\/|\\{1,2})[A-Za-z0-9_.@+-]+)+(?:\/|\\{1,2})?|[A-Za-z0-9_.-]{2,}(?:\/|\\{1,2}))(?=$|[^A-Za-z0-9_./\\-])/g
  while ((m = relPathRe.exec(src)) !== null) {
    const token = m[1]
    const prefixChar = m[0].length > token.length ? m[0][0] : ''
    const afterChar = src[m.index + m[0].length] || ''
    if ((prefixChar === '<' || afterChar === '>') && /[\\/]$/.test(token)) continue
    if (prefixChar === ':' && CFC_URL_SCHEME_BEFORE_COLON_RE.test(src.slice(Math.max(0, m.index - 16), m.index))) continue
    addMemoryPathHint(out, token, homeDir)
  }

  // 3. Installed DSH plugin package identifiers (`dsh-obsidian-prism`, `dsh-ops`, etc.)
  const dshPkgRe = /\bdsh-[a-z0-9][a-z0-9-]{1,48}\b/gi
  while ((m = dshPkgRe.exec(src)) !== null) {
    const pkg = m[0].toLowerCase()
    if (!out._pkgSet.has(pkg) && out.dshPackages.length < 8) {
      out._pkgSet.add(pkg)
      out.dshPackages.push(pkg)
    }
  }

  return out
}

const CFC_ARG_DIR_KEYS = Object.freeze([
  'cwd', 'workdir', 'working_directory', 'workingDirectory', 'directory', 'dir',
  'root', 'rootDir', 'baseDir', 'base_dir', 'folder', 'Cwd', 'DirectoryPath',
  'SearchPath', 'search_path', 'searchPath',
])
const CFC_ARG_PATH_KEYS = Object.freeze([
  'file_path', 'filePath', 'file', 'path', 'Path', 'target_file', 'TargetFile',
  'target', 'AbsolutePath', 'absolutePath', 'absolute_path', 'uri',
  'source', 'dest', 'destination', 'old_path', 'new_path', 'from', 'to',
])
const CFC_ARG_PATH_LIST_KEYS = Object.freeze([
  'paths', 'files', 'file_paths', 'filePaths', 'targets', 'dirs', 'directories',
])
const CFC_ARG_TEXT_KEYS = Object.freeze([
  'command', 'CommandLine', 'cmd', 'script', 'text', 'query', 'pattern',
])

function extractSessionMemoryHints(getService, doc, chipEl, sessionId, homeDir, cwd = '') {
  const acc = extractPathsAndRootsFromText('', homeDir)
  acc._isWinCtx = Boolean(cwd ? /^[A-Za-z]:[\\/]/.test(cwd) : /^[A-Za-z]:[\\/]/.test(String(homeDir || '')))
  acc.fallbackRoots = []
  const fallbackRootSet = new Set()

  const harvestDomLinks = (scopeRoot, reverse = false) => {
    if (!scopeRoot || typeof scopeRoot.querySelectorAll !== 'function') return
    const nodes = scopeRoot.querySelectorAll(
      '[class*="_fileTargetLink"], button[class*="_fileLink"], button[class*="_fileMention"], [data-file-path], [data-presented-file], a[href^="file:"]'
    )
    const start = reverse ? nodes.length - 1 : 0
    const end = reverse ? -1 : nodes.length
    const step = reverse ? -1 : 1
    for (let i = start; i !== end; i += step) {
      const n = nodes[i]
      if (!n || n === chipEl) continue
      const refKind = n.getAttribute?.('data-ref-chip')
      if (refKind && refKind !== 'file') continue
      if (!prismOwnsNode(n, sessionId)) continue
      const structuredAttrs = [
        n.getAttribute?.('data-file-path'),
        n.getAttribute?.('data-presented-file'),
        n.getAttribute?.('href'),
      ]
      for (let a = 0; a < structuredAttrs.length; a += 1) {
        const raw = String(structuredAttrs[a] || '').trim()
        if (!raw || raw.length > 320) continue
        if (raw.includes('/') || raw.includes('\\') || /^file:/i.test(raw)) {
          addMemoryPathHint(acc, raw, homeDir, { allowBareRelDir: true })
        }
      }
      const labelAttrs = [cfcHostTitle(n), n.textContent]
      for (let a = 0; a < labelAttrs.length; a += 1) {
        const raw = String(labelAttrs[a] || '').trim()
        if (!raw || raw.length > 320) continue
        if (!raw.includes('/') && !raw.includes('\\')) continue
        if (/\s/.test(raw) && !isAbsoluteWorkspacePath(raw)) {
          extractPathsAndRootsFromText(raw, homeDir, acc)
        } else {
          addMemoryPathHint(acc, raw, homeDir, { allowBareRelDir: true })
        }
      }
    }
  }

  // First scan the current turn's tool/file links & visible text so local turn references rank first
  const turnRoot = chipEl?.closest?.('[data-message-bubble], [data-chat-turn], article')
  if (turnRoot) harvestDomLinks(turnRoot, true)
  const turnText = turnRoot && typeof turnRoot.textContent === 'string' ? turnRoot.textContent.slice(0, 24000) : ''
  const turnMentionsProfile = Boolean(turnText && CFC_DESKTOP_PROFILE_HINT_RE.test(turnText))
  if (turnText) {
    extractPathsAndRootsFromText(turnText, homeDir, acc)
  }

  // Next scan DSH 0.4.0's in-memory `uiConversation` chat node store (includes collapsed tool calls, compacted summaries & scrolled-off turns!)
  try {
    const sessions = getService('sessions')
    const uiConversation = getService('uiConversation')
    const binding = sessions?.binding?.(sessionId)
    const chatTarget = binding && typeof uiConversation?.binding === 'function'
      ? uiConversation.binding(binding)?.target?.('chat')
      : null
    const snapshot = chatTarget?.getSnapshot?.()
    const valuesIter = typeof snapshot?.nodes?.values === 'function' ? snapshot.nodes.values() : null
    if (valuesIter) {
      const nodes = Array.from(valuesIter)
      let budget = 360000
      const scanChunk = (chunk) => {
        if (!chunk || typeof chunk !== 'string' || budget <= 0) return
        const slice = chunk.length > budget ? chunk.slice(0, budget) : chunk
        budget -= slice.length
        extractPathsAndRootsFromText(slice, homeDir, acc)
      }
      const scanArgsObject = (parsedArgs) => {
        if (!parsedArgs || typeof parsedArgs !== 'object' || budget <= 0) return
        for (let i = 0; i < CFC_ARG_DIR_KEYS.length; i += 1) {
          const val = parsedArgs[CFC_ARG_DIR_KEYS[i]]
          if (typeof val === 'string' && val) {
            budget -= Math.min(budget, val.length)
            addMemoryPathHint(acc, val, homeDir, { forceDir: true })
          }
        }
        for (let i = 0; i < CFC_ARG_PATH_KEYS.length; i += 1) {
          const val = parsedArgs[CFC_ARG_PATH_KEYS[i]]
          if (typeof val === 'string' && val) {
            budget -= Math.min(budget, val.length)
            addMemoryPathHint(acc, val, homeDir, { allowBareRelDir: true })
          }
        }
        for (let i = 0; i < CFC_ARG_PATH_LIST_KEYS.length; i += 1) {
          const list = parsedArgs[CFC_ARG_PATH_LIST_KEYS[i]]
          if (Array.isArray(list)) {
            const isDirList = CFC_ARG_PATH_LIST_KEYS[i] === 'dirs' || CFC_ARG_PATH_LIST_KEYS[i] === 'directories'
            for (let j = 0; j < list.length && j < 32 && budget > 0; j += 1) {
              const val = list[j]
              if (typeof val === 'string' && val) {
                budget -= Math.min(budget, val.length)
                addMemoryPathHint(acc, val, homeDir, isDirList ? { forceDir: true } : { allowBareRelDir: true })
              }
            }
          }
        }
        for (let i = 0; i < CFC_ARG_TEXT_KEYS.length; i += 1) {
          const val = parsedArgs[CFC_ARG_TEXT_KEYS[i]]
          if (typeof val === 'string' && val) scanChunk(val)
        }
      }
      const visitTool = (tool) => {
        if (!tool || typeof tool !== 'object' || budget <= 0) return
        const rawArgs = tool.call?.argsRaw ?? tool.argsRaw
        if (typeof rawArgs === 'string' && rawArgs) {
          try {
            scanArgsObject(JSON.parse(rawArgs))
          } catch {
            scanChunk(rawArgs)
          }
        } else {
          scanArgsObject(tool.call?.args ?? tool.args)
        }
        if (typeof tool.content === 'string') {
          scanChunk(tool.content)
        } else if (Array.isArray(tool.content)) {
          for (let c = 0; c < tool.content.length && budget > 0; c += 1) {
            const item = tool.content[c]
            if (typeof item?.text === 'string') scanChunk(item.text)
          }
        }
        if (typeof tool.output === 'string') scanChunk(tool.output)
        if (typeof tool.result === 'string') scanChunk(tool.result)
        else if (typeof tool.result?.text === 'string') scanChunk(tool.result.text)
        if (Array.isArray(tool.subCalls)) {
          for (let s = 0; s < tool.subCalls.length && budget > 0; s += 1) visitTool(tool.subCalls[s])
        }
      }

      for (let i = nodes.length - 1; i >= 0 && i >= nodes.length - 400 && budget > 0; i -= 1) {
        const node = nodes[i]
        if (!node || typeof node !== 'object') continue
        if (node.kind === 'tool-call' && node.data?.root) {
          visitTool(node.data.root)
        } else if (node.kind === 'assistant-step' && Array.isArray(node.data?.blocks)) {
          for (let b = 0; b < node.data.blocks.length && budget > 0; b += 1) {
            const blk = node.data.blocks[b]
            if (typeof blk?.text === 'string') scanChunk(blk.text)
          }
        } else if ((node.kind === 'user' || node.kind === 'steering') && node.data?.content) {
          if (typeof node.data.content === 'string') {
            scanChunk(node.data.content)
          } else if (Array.isArray(node.data.content)) {
            for (let b = 0; b < node.data.content.length && budget > 0; b += 1) {
              const blk = node.data.content[b]
              if (typeof blk?.text === 'string') scanChunk(blk.text)
            }
          }
        } else if (
          node.kind === 'compaction'
          || node.kind === 'manual-compaction'
          || node.kind === 'inherited-history'
          || node.kind === 'command'
        ) {
          const d = node.data
          if (typeof d?.summary === 'string') scanChunk(d.summary)
          if (typeof d?.text === 'string') scanChunk(d.text)
          if (typeof d?.outcome?.text === 'string') scanChunk(d.outcome.text)
          if (typeof d?.compaction?.summary === 'string') scanChunk(d.compaction.summary)
          if (typeof d?.compaction?.text === 'string') scanChunk(d.compaction.text)
          if (typeof d?.command?.outcome?.text === 'string') scanChunk(d.command.outcome.text)
        }
      }
    }
  } catch { /* optional uiConversation memory */ }

  // Also scan rendered tool rows (`_fileTargetLink`) and conversation text (most recent tail first, then head)
  if (doc && typeof doc.querySelector === 'function') {
    try {
      const convEl = chipEl?.closest?.('[data-conversation-content]') || doc.querySelector('[data-conversation-content]')
      if (convEl) {
        harvestDomLinks(convEl, true)
        if (typeof convEl.textContent === 'string' && convEl.textContent.length > 0) {
          const fullText = convEl.textContent
          if (fullText.length <= 24000) {
            extractPathsAndRootsFromText(fullText, homeDir, acc)
          } else {
            extractPathsAndRootsFromText(fullText.slice(-20000), homeDir, acc)
            extractPathsAndRootsFromText(fullText.slice(0, 6000), homeDir, acc)
          }
        }
      }
    } catch { /* ignore */ }
  }

  // If the conversation discusses DSH desktop profile files or installed `dsh-*` plugins and `homeDir` is known:
  //   - When desktop profile is explicitly mentioned, promote `~/.dsh/profiles/desktop` to high-confidence `roots`
  //     so root-level config files (`pnpm-workspace.yaml`, `package.json`) resolve via fast O(1) stat before ripgrep.
  //   - Keep speculative `node_modules/<dsh-*>` and non-mentioned desktop profile roots in `fallbackRoots` so they
  //     never hijack workspace files during fast pre-search probing.
  const pushFallbackRoot = (dir) => {
    if (!isSafeDirectoryRoot(dir)) return
    const key = dir.replace(/\\/g, '/').toLowerCase()
    if (!acc._rootSet.has(key) && !fallbackRootSet.has(key) && acc.fallbackRoots.length < 12) {
      fallbackRootSet.add(key)
      acc.fallbackRoots.push(dir)
    }
  }
  if (homeDir && (acc.mentionsDesktopProfile || acc.dshPackages.length > 0)) {
    const desktopProfileDir = resolveChipWorkspacePath(homeDir, '.dsh/profiles/desktop', homeDir)
    if (acc.mentionsDesktopProfile && isSafeDirectoryRoot(desktopProfileDir)) {
      const key = desktopProfileDir.replace(/\\/g, '/').toLowerCase()
      if (!acc._rootSet.has(key)) {
        acc._rootSet.add(key)
        if (turnMentionsProfile) acc.roots.unshift(desktopProfileDir)
        else if (acc.roots.length < 40) acc.roots.push(desktopProfileDir)
      } else if (turnMentionsProfile) {
        const idx = acc.roots.findIndex((r) => r.replace(/\\/g, '/').toLowerCase() === key)
        if (idx > 0) {
          acc.roots.splice(idx, 1)
          acc.roots.unshift(desktopProfileDir)
        }
      }
    } else {
      pushFallbackRoot(desktopProfileDir)
    }
    for (let i = 0; i < acc.dshPackages.length; i += 1) {
      const pkg = acc.dshPackages[i]
      const profilePkgDir = resolveChipWorkspacePath(
        homeDir,
        `.dsh/profiles/desktop/node_modules/${pkg}`,
        homeDir,
      )
      pushFallbackRoot(profilePkgDir)
    }
  }

  return acc
}

function collectTurnDirectoryHints(turnRoot, chipEl, sessionId, homeDir) {
  if (!turnRoot || typeof turnRoot.querySelectorAll !== 'function') return []
  const seen = new Set()
  const dirs = []
  const nodes = turnRoot.querySelectorAll(
    '[class*="_fileTargetLink"], button[class*="_fileLink"], button[class*="_fileMention"], [data-file-path], [data-presented-file], a[href^="file:"], code[data-op-file-chip="code"]'
  )
  for (let i = 0; i < nodes.length; i += 1) {
    const n = nodes[i]
    if (!n || n === chipEl || !prismOwnsNode(n, sessionId)) continue
    const raw = n.getAttribute?.('data-file-path')
      || n.getAttribute?.('data-presented-file')
      || n.getAttribute?.('href')
      || cfcHostTitle(n)
      || n.textContent
      || ''
    const parsed = parseChipFileTarget(raw)
    const expanded = expandChipHomePath(parsed.path, homeDir)
    if (!expanded || !isAbsoluteWorkspacePath(expanded) || !isSafeChipPath(expanded)) continue
    const lastSep = Math.max(expanded.lastIndexOf('/'), expanded.lastIndexOf('\\'))
    if (lastSep <= 0) continue
    const dir = expanded.slice(0, lastSep)
    const key = dir.replace(/\\/g, '/').toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      dirs.push(dir)
      if (dirs.length >= 4) break
    }
  }
  return dirs
}

function runDisposer(handle) {
  if (!handle) return
  try {
    if (typeof handle === 'function') handle()
    else if (typeof handle.dispose === 'function') handle.dispose()
  } catch { /* ignore */ }
}

export function createChatFileChipsController(store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  const ctx = options.ctx || null
  if (!doc?.querySelectorAll) {
    return {
      scan: () => 0,
      dispose() {},
      getDebugState: () => ({ destroyed: false, observing: false, clickable: false }),
    }
  }

  let destroyed = false
  let observer = null
  let observing = false
  let timer = null
  let listenersBound = false
  let pointerOrigin = null
  let injectedWorkspaceFiles = null
  let injectedFileReferences = null
  let injectedRemote = null
  let injectedSidebarRight = null
  const injectDisposers = []
  const resolvedCache = new Map()
  const inflightAborts = new Set()
  const missingTimers = new Set()
  let toastEl = null
  let toastTimer = null
  let toastHideTimer = null

  // CRITICAL (Cordis 4.3): NEVER fall back to `ctx[name]` when `typeof ctx.get === 'function'`.
  // Direct property access on a Cordis Context proxy throws `cannot get property "..." without inject`,
  // and `ctx.remote` returns a NamespaceHandler proxy whose `.workspaceFiles` / `.fileReferences` traps throw!
  // Always query Cordis's service store via `ctx.get('remote:workspaceFiles')` / `ctx.get('remote:fileReferences')`.
  const getService = (name) => {
    try {
      if (ctx && typeof ctx.get === 'function') {
        const direct = ctx.get(name)
        if (direct !== undefined) return direct
      } else if (ctx && typeof ctx === 'object') {
        const direct = ctx[name]
        if (direct !== undefined) return direct
      }
    } catch { /* optional Cordis lookup */ }
    if (name === 'remote:workspaceFiles' && injectedWorkspaceFiles) return injectedWorkspaceFiles
    if (name === 'remote:fileReferences' && injectedFileReferences) return injectedFileReferences
    if (name === 'remote' && injectedRemote) return injectedRemote
    if (name === 'sidebarRight' && injectedSidebarRight) return injectedSidebarRight
    return undefined
  }

  const getWorkspaceFilesService = () => {
    const direct = getService('remote:workspaceFiles')
    if (direct) return direct
    try {
      const legacyRemote = getService('remote')
      return legacyRemote?.workspaceFiles
    } catch {
      return undefined
    }
  }

  const getFileReferencesService = () => {
    const direct = getService('remote:fileReferences')
    if (direct) return direct
    try {
      const legacyRemote = getService('remote')
      return legacyRemote?.fileReferences
    } catch {
      return undefined
    }
  }

  const resolveHomeDir = (cwd) => {
    try {
      const remoteSvc = getService('remote')
      if (typeof remoteSvc?.$host?.home === 'string' && remoteSvc.$host.home) return remoteSvc.$host.home
    } catch { /* optional */ }
    try {
      const connHome = getService('connection')?.generation?.getSnapshot?.()?.host?.home
      if (typeof connHome === 'string' && connHome) return connHome
    } catch { /* optional */ }
    try {
      const hostInfo = getService('remote:$host')
      if (typeof hostInfo?.home === 'string' && hostInfo.home) return hostInfo.home
    } catch { /* optional */ }
    const fromCwd = inferHomeDirFromPath(cwd)
    if (fromCwd) return fromCwd
    try {
      const byId = getService('sessions')?.list?.getSnapshot?.()?.byId
      if (byId && typeof byId === 'object') {
        for (const row of Object.values(byId)) {
          const sample = row?.projectionValues?.workingDirectory || row?.cwd || ''
          const inferred = inferHomeDirFromPath(sample)
          if (inferred) return inferred
        }
      }
    } catch { /* optional */ }
    return ''
  }

  const hideChipToast = () => {
    if (toastTimer !== null) {
      clearTimeout(toastTimer)
      toastTimer = null
    }
    if (toastHideTimer !== null) {
      clearTimeout(toastHideTimer)
      toastHideTimer = null
    }
    if (toastEl) {
      try { toastEl.remove() } catch { /* ignore */ }
      toastEl = null
    }
  }

  const showChipToast = (chipEl, message, reason = 'missing') => {
    if (destroyed || !message || !doc?.body || typeof doc.createElement !== 'function') return
    hideChipToast()
    try {
      const el = doc.createElement('div')
      el.id = CFC_TOAST_ID
      el.setAttribute('role', 'status')
      el.setAttribute('aria-live', 'polite')
      el.setAttribute('data-reason', reason)
      el.textContent = message
      doc.body.appendChild(el)
      toastEl = el
      const win = doc.defaultView || (typeof window !== 'undefined' ? window : null)
      const vw = Number(win?.innerWidth) || 1280
      const vh = Number(win?.innerHeight) || 800
      const rect = typeof chipEl?.getBoundingClientRect === 'function' ? chipEl.getBoundingClientRect() : null
      const tw = Number(el.offsetWidth) || Math.min(320, message.length * 10 + 24)
      const th = Number(el.offsetHeight) || 28
      if (rect && (rect.width > 0 || rect.height > 0)) {
        const left = Math.round(Math.max(12, Math.min(rect.left + (rect.width - tw) / 2, vw - tw - 12)))
        const above = rect.top - th - 8
        const top = Math.round(above >= 12 ? above : Math.min(vh - th - 12, rect.bottom + 8))
        el.style.left = `${left}px`
        el.style.top = `${top}px`
      } else {
        el.style.left = `${Math.round(Math.max(12, (vw - tw) / 2))}px`
        el.style.bottom = '24px'
      }
      el.setAttribute('data-visible', '1')
      toastTimer = setTimeout(() => {
        toastTimer = null
        if (toastEl === el) {
          el.removeAttribute('data-visible')
          toastHideTimer = setTimeout(() => {
            toastHideTimer = null
            if (toastEl === el) hideChipToast()
          }, 180)
        }
      }, 2200)
    } catch { /* optional toast */ }
  }

  const hasPreviewOpener = () => {
    const sr = getService('sidebarRight')
    if (typeof sr?.openResource === 'function' || typeof sr?.openResourceIn === 'function') return true
    const bs = getService('betterSidebar')
    return typeof bs?.openFile === 'function'
  }

  const cachePut = (key, val, statVerified = false) => {
    if (!key || !val) return
    if (resolvedCache.has(key)) resolvedCache.delete(key)
    resolvedCache.set(key, { path: val, statVerified: Boolean(statVerified) })
    if (resolvedCache.size > CFC_CACHE_LIMIT) {
      const oldest = resolvedCache.keys().next().value
      if (oldest !== undefined) resolvedCache.delete(oldest)
    }
  }

  const resolveChipSessionId = (chipEl) => {
    const owner = chipEl?.closest?.(CFC_SESSION_OWNER_SEL)
    const explicitSid = owner?.getAttribute?.('data-session-id')
      || owner?.getAttribute?.('data-op-session-id')
      || owner?.getAttribute?.('data-conversation-session')
      || owner?.getAttribute?.('data-composer-session')
    if (explicitSid) return String(explicitSid)
    const fallback = prismSessionId(ctx)
    if (fallback != null && String(fallback)) return String(fallback)
    // When running in isolated DOM / tests with an explicit single session in `sessions.list`
    try {
      const byId = getService('sessions')?.list?.getSnapshot?.()?.byId
      const ids = byId ? Object.keys(byId) : []
      if (ids.length === 1) return String(ids[0])
    } catch { /* optional */ }
    return ''
  }

  const ensureRightSidebarExpanded = (sr) => {
    try {
      if (typeof sr?.isExpanded === 'function' && !sr.isExpanded() && typeof sr?.toggleExpanded === 'function') {
        sr.toggleExpanded()
      }
    } catch { /* optional sidebar expand */ }
  }

  const openResolvedFileInSidebar = ({ sessionId, resolvedPath, cwd, hostId, line }) => {
    if (!sessionId || !resolvedPath || !isSafeChipPath(resolvedPath)) return false
    const sr = getService('sidebarRight')
    const url = buildSessionFileAddress(sessionId, resolvedPath, hostId)
    const resourceOpts = line !== undefined ? { params: { line } } : undefined
    if (url && sr) {
      let mountedSid
      try { mountedSid = sr?.mounted?.getSnapshot?.() } catch { mountedSid = undefined }
      const tryOpenResource = () => {
        if (typeof sr.openResource !== 'function') return false
        try {
          sr.openResource(url, resourceOpts)
          ensureRightSidebarExpanded(sr)
          hideChipToast()
          return true
        } catch {
          return false
        }
      }
      const tryOpenResourceIn = () => {
        if (typeof sr.openResourceIn !== 'function') return false
        try {
          sr.openResourceIn(sessionId, url, resourceOpts)
          ensureRightSidebarExpanded(sr)
          hideChipToast()
          return true
        } catch {
          return false
        }
      }
      if (mountedSid != null && String(mountedSid) === String(sessionId)) {
        if (tryOpenResource() || tryOpenResourceIn()) return true
      } else {
        if (tryOpenResourceIn() || tryOpenResource()) return true
      }
    }
    const bs = getService('betterSidebar')
    if (typeof bs?.openFile === 'function') {
      try {
        const scope = cwd ? { sessionId: String(sessionId), cwd } : { sessionId: String(sessionId) }
        bs.openFile(scope, resolvedPath)
        hideChipToast()
        return true
      } catch { /* fall through */ }
    }
    return false
  }

  const flashMissingChip = (chipEl, origPath = '', reason = 'missing') => {
    if (destroyed || !chipEl || typeof chipEl.setAttribute !== 'function') return false
    try {
      const langSetting = store?.get?.()?.language || 'auto'
      const isZh = langSetting === 'zh' || String(createTranslator(langSetting).locale || '').startsWith('zh')
      const parsedLabel = stripFileAnchorAndLine(origPath || cfcLiveTarget(chipEl))
      const displayLabel = (parsedLabel.replace(/\\/g, '/').split('/').pop() || parsedLabel || '').trim()
      const tooltipText = reason === 'blocked'
        ? (isZh ? '安全策略已拦截该路径' : 'Blocked by security policy')
        : reason === 'timeout'
          ? (isZh ? '查找该文件超时，请稍后重试' : 'Timed out while locating this file')
          : reason === 'unavailable'
            ? (isZh ? '当前会话暂不支持打开该文件预览' : 'File preview is unavailable in this session')
            : (isZh ? '未在当前会话或关联项目目录中找到该文件' : 'File not found in active session or referenced project directories')
      const toastText = reason === 'blocked'
        ? (isZh
          ? (displayLabel ? `安全策略已拦截该路径：${displayLabel}` : '安全策略已拦截该路径')
          : (displayLabel ? `Blocked by security policy: ${displayLabel}` : 'Blocked by security policy'))
        : reason === 'timeout'
          ? (isZh ? `查找超时：${displayLabel}` : `Lookup timed out: ${displayLabel}`)
          : reason === 'unavailable'
            ? (isZh ? `无法打开预览：${displayLabel}` : `Preview unavailable: ${displayLabel}`)
            : (isZh ? `未找到文件：${displayLabel}` : `File not found: ${displayLabel}`)
      chipEl.setAttribute(CFC_ORIG_PATH_ATTR, origPath)
      chipEl.setAttribute(CFC_MISS_ATTR, '1')
      if (reason === 'blocked') chipEl.setAttribute(CFC_BLOCKED_ATTR, '1')
      else chipEl.removeAttribute(CFC_BLOCKED_ATTR)
      if (!chipEl.hasAttribute('title')) {
        chipEl.setAttribute('title', tooltipText)
        chipEl.setAttribute(CFC_AUTOTITLE_ATTR, tooltipText)
      }
      if (displayLabel || reason === 'blocked') showChipToast(chipEl, toastText, reason)
      const tid = setTimeout(() => {
        missingTimers.delete(tid)
        try {
          chipEl.removeAttribute(CFC_MISS_ATTR)
          chipEl.removeAttribute(CFC_BLOCKED_ATTR)
        } catch { /* ignore */ }
      }, 1200)
      missingTimers.add(tid)
    } catch { /* ignore */ }
    return false
  }

  const withSubTimeout = (parentSignal, ms) => {
    if (typeof AbortController !== 'function') return { signal: parentSignal, cleanup() {} }
    const sub = new AbortController()
    const onParentAbort = () => {
      try { sub.abort() } catch { /* ignore */ }
    }
    if (parentSignal) {
      if (parentSignal.aborted) {
        onParentAbort()
        return { signal: sub.signal, cleanup() {} }
      }
      parentSignal.addEventListener?.('abort', onParentAbort, { once: true })
    }
    const tid = setTimeout(() => {
      try { sub.abort() } catch { /* ignore */ }
    }, ms)
    return {
      signal: sub.signal,
      cleanup() {
        clearTimeout(tid)
        parentSignal?.removeEventListener?.('abort', onParentAbort)
      },
    }
  }

  const raceWithSignal = (promise, sig) => {
    if (!sig) return promise
    if (sig.aborted) return Promise.resolve(null)
    return new Promise((resolve, reject) => {
      const onAbort = () => resolve(null)
      sig.addEventListener?.('abort', onAbort, { once: true })
      Promise.resolve(promise).then(
        (val) => {
          sig.removeEventListener?.('abort', onAbort)
          resolve(val)
        },
        (err) => {
          sig.removeEventListener?.('abort', onAbort)
          reject(err)
        },
      )
    })
  }

  const statRegularFile = async (workspaceFiles, sessionId, candidatePath, hostId, signal) => {
    if (typeof workspaceFiles?.stat !== 'function' || !candidatePath || !isSafeChipPath(candidatePath)) return null
    try {
      const location = hostId ? { hostId, path: candidatePath } : { path: candidatePath }
      const res = await raceWithSignal(workspaceFiles.stat(sessionId, location, signal), signal)
      if (res && res.ok === true) return true
      if (res && res.ok === false) return false
      return null
    } catch {
      return null
    }
  }

  const readConnectionGeneration = () => {
    try {
      const gen = getService('connection')?.generation?.getSnapshot?.()
      if (gen == null) return ''
      if (typeof gen === 'number' || typeof gen === 'string') return String(gen)
      if (typeof gen === 'object') {
        const id = gen.id ?? gen.generation ?? gen.seq ?? gen.version ?? gen.host?.id ?? gen.host?.home ?? ''
        return String(id)
      }
    } catch { /* optional */ }
    return ''
  }

  const joinDirAndQuery = (dir, relQuery) => {
    const d = String(dir || '').replace(/\\/g, '/').replace(/\/+$/, '')
    const q = String(relQuery || '').replace(/\\/g, '/').replace(/^(?:\.\/)+/, '').replace(/^\/+/, '')
    if (!d || !q) return ''
    const dLower = d.toLowerCase()
    const qLower = q.toLowerCase()
    if (qLower.startsWith(dLower + '/')) return q
    const slashIdx = q.indexOf('/')
    if (slashIdx > 0) {
      const firstSegLower = qLower.slice(0, slashIdx)
      if (dLower === firstSegLower) return q
      if (dLower.endsWith('/' + firstSegLower)) {
        return `${d.slice(0, d.length - firstSegLower.length - 1)}/${q}`
      }
    }
    return `${d}/${q}`
  }

  const resolveViaRemote = async ({ workspaceFiles, fileReferences, sessionId, cleanPath, cwd, homeDir, hostId, turnDirs, memoryHints, failedStatPaths, signal }) => {
    if (!sessionId || !cleanPath) return { path: '', confirmedMissing: false }
    let sawExplicitNotFound = false
    const hasStat = typeof workspaceFiles?.stat === 'function'
    const probedPaths = new Set()
    if (failedStatPaths) {
      for (const p of failedStatPaths) probedPaths.add(p)
    }

    const statOnce = async (candidatePath) => {
      if (!hasStat || !candidatePath || !isSafeChipPath(candidatePath)) return null
      const norm = candidatePath.replace(/\\/g, '/').toLowerCase()
      if (probedPaths.has(norm)) return null
      probedPaths.add(norm)
      const ok = await statRegularFile(workspaceFiles, sessionId, candidatePath, hostId, signal)
      if (ok === false) sawExplicitNotFound = true
      return ok
    }

    const probeBatchFirstHit = async (paths, batchSize = 4) => {
      if (!hasStat || !Array.isArray(paths) || paths.length === 0) return ''
      const unique = []
      const localSeen = new Set()
      for (let i = 0; i < paths.length; i += 1) {
        const p = paths[i]
        if (!p || !isSafeChipPath(p)) continue
        const norm = p.replace(/\\/g, '/').toLowerCase()
        if (probedPaths.has(norm) || localSeen.has(norm)) continue
        localSeen.add(norm)
        unique.push(p)
      }
      for (let start = 0; start < unique.length; start += batchSize) {
        if (signal?.aborted) return ''
        const slice = unique.slice(start, start + batchSize)
        const results = await Promise.all(slice.map((p) => statOnce(p)))
        for (let j = 0; j < slice.length; j += 1) {
          if (results[j] === true) return slice[j]
        }
      }
      return ''
    }

    const candidateRoots = []
    const seenRoots = new Set()
    const cwdNorm = cwd ? cwd.replace(/[\\/]+$/, '').replace(/\\/g, '/').toLowerCase() : ''
    const pushRoot = (target, seen, r) => {
      if (!r || !isSafeDirectoryRoot(r)) return
      const k = r.replace(/[\\/]+$/, '').replace(/\\/g, '/').toLowerCase()
      if (cwdNorm && cwdNorm === k) return
      if (!seen.has(k)) {
        seen.add(k)
        target.push(r)
      }
    }
    if (Array.isArray(turnDirs)) turnDirs.forEach((r) => pushRoot(candidateRoots, seenRoots, r))
    if (Array.isArray(memoryHints?.roots)) memoryHints.roots.forEach((r) => pushRoot(candidateRoots, seenRoots, r))

    // Step 1: Direct `cwd + cleanPath` O(1) stat
    if (cwd && hasStat) {
      const directPath = resolveChipWorkspacePath(cwd, cleanPath, homeDir)
      const ok = await statOnce(directPath)
      if (ok === true) return { path: directPath, confirmedMissing: false, statVerified: true }
    }
    if (signal?.aborted) return { path: '', confirmedMissing: false }

    // Step 1.5A: Fast O(1) `memoryHints` `stat` BEFORE slow full-workspace ripgrep / `fileReferences.list`!
    // Checks ranked `memoryHints.files` (exact / suffix / recent matches, capped) and `memoryHints.dirs` + `cleanPath`.
    if (hasStat) {
      if (Array.isArray(memoryHints?.files) && memoryHints.files.length > 0) {
        const rankedFiles = rankWorkspaceFileMatches(memoryHints.files, cleanPath, { limit: 8, preferRecency: true })
        if (rankedFiles.length > 0) {
          const fileProbes = []
          const relCandidates = []
          for (let i = 0; i < rankedFiles.length && fileProbes.length < 8; i += 1) {
            const memMatch = rankedFiles[i]
            if (isAbsoluteWorkspacePath(memMatch)) {
              fileProbes.push(memMatch)
            } else {
              relCandidates.push(memMatch)
              if (cwd) fileProbes.push(resolveChipWorkspacePath(cwd, memMatch, homeDir))
            }
          }
          const probeRoots = candidateRoots.slice(0, 20)
          for (let r = 0; r < probeRoots.length && fileProbes.length < 64; r += 1) {
            for (let i = 0; i < relCandidates.length && i < 4 && fileProbes.length < 64; i += 1) {
              fileProbes.push(resolveChipWorkspacePath(probeRoots[r], relCandidates[i], homeDir))
            }
          }
          const hit = await probeBatchFirstHit(fileProbes, 6)
          if (hit) return { path: hit, confirmedMissing: false, statVerified: true }
        }
      }
      if (signal?.aborted) return { path: '', confirmedMissing: false }

      if (cwd && Array.isArray(memoryHints?.dirs) && memoryHints.dirs.length > 0) {
        const dirProbes = []
        for (let i = 0; i < memoryHints.dirs.length && dirProbes.length < 12; i += 1) {
          const joinedRel = joinDirAndQuery(memoryHints.dirs[i], cleanPath)
          if (joinedRel) dirProbes.push(resolveChipWorkspacePath(cwd, joinedRel, homeDir))
        }
        const dirHit = await probeBatchFirstHit(dirProbes, 4)
        if (dirHit) return { path: dirHit, confirmedMissing: false, statVerified: true }
      }
      if (signal?.aborted) return { path: '', confirmedMissing: false }

      // Step 1.5B: Fast direct `<rootDir>/<cleanPath>` stat across high-confidence external roots
      // (`turnDirs`, explicit referenced project roots, and `~/.dsh/profiles/desktop` when mentioned)
      // so cross-workspace files resolve immediately without stalling behind a 1200ms ripgrep timeout!
      const directRoots = candidateRoots.slice(0, 20)
      if (directRoots.length > 0) {
        const directProbes = directRoots.map((rootDir) => resolveChipWorkspacePath(rootDir, cleanPath, homeDir))
        const rootHit = await probeBatchFirstHit(directProbes, 6)
        if (rootHit) return { path: rootHit, confirmedMissing: false, statVerified: true }
      }
    }
    if (signal?.aborted) return { path: '', confirmedMissing: false }

    // Step 2 (Fallback): Official DSH 0.4.0 `workspaceFiles.search` (ripgrep recursive search on `cwd`
    // with bounded sub-timeout so a huge workspace never starves deeper fallbacks)
    let shouldRetryUnignoredSearch = false
    const searchQuery = cleanPath.replace(/\\/g, '/').replace(/^(?:\.\/)+/, '')
    if (cwd && typeof workspaceFiles?.search === 'function') {
      const sub = withSubTimeout(signal, CFC_SEARCH_TIMEOUT_MS)
      try {
        const location = hostId ? { hostId, path: cwd } : { path: cwd }
        const searchRes = await raceWithSignal(workspaceFiles.search(
          sessionId,
          location,
          {
            query: searchQuery,
            excludedPaths: ['node_modules', '.git'],
            includeHidden: true,
            respectGitignore: true,
          },
          sub.signal,
        ), sub.signal)
        if (searchRes && searchRes.ok === true && Array.isArray(searchRes.value?.matches)) {
          const matchedRel = pickBestWorkspaceFileMatch(searchRes.value.matches, cleanPath)
          if (matchedRel) {
            return { path: resolveChipWorkspacePath(cwd, matchedRel, homeDir), confirmedMissing: false, statVerified: true }
          }
          sawExplicitNotFound = true
          shouldRetryUnignoredSearch = true
        }
      } catch { /* fail-open to fileReferences / deeper fallback */ } finally {
        sub.cleanup()
      }
    }
    if (signal?.aborted) return { path: '', confirmedMissing: false }

    // Step 3 (Fallback): Official `fileReferences.list` (active Agent index or remote execution host, bounded sub-timeout)
    if (typeof fileReferences?.list === 'function') {
      const baseName = cleanPath.replace(/\\/g, '/').split('/').pop() || cleanPath
      const sub = withSubTimeout(signal, CFC_SEARCH_TIMEOUT_MS)
      try {
        const listRes = await raceWithSignal(fileReferences.list(sessionId, baseName, sub.signal), sub.signal)
        if (listRes && listRes.ok === true && Array.isArray(listRes.value)) {
          const matchedRel = pickBestWorkspaceFileMatch(listRes.value, cleanPath)
          if (matchedRel) {
            return { path: resolveChipWorkspacePath(cwd, matchedRel, homeDir), confirmedMissing: false, statVerified: false }
          }
        }
      } catch { /* fail-open to deeper fallback */ } finally {
        sub.cleanup()
      }
    }
    if (signal?.aborted) return { path: '', confirmedMissing: false }

    // Step 3.5 (Gitignore fallback): When `respectGitignore: true` returned 0 matches and `fileReferences.list`
    // also missed, retry once with `respectGitignore: false` (excluding heavy dependency/cache dirs) so
    // gitignored build artifacts (e.g. `dist/assets/index-*.js`) resolve cleanly inside `cwd`.
    if (shouldRetryUnignoredSearch && cwd && typeof workspaceFiles?.search === 'function') {
      const sub = withSubTimeout(signal, CFC_SEARCH_TIMEOUT_MS)
      try {
        const location = hostId ? { hostId, path: cwd } : { path: cwd }
        const unignoredRes = await raceWithSignal(workspaceFiles.search(
          sessionId,
          location,
          {
            query: searchQuery,
            excludedPaths: ['node_modules', '.git', '.venv', '__pycache__', '.next', '.nuxt', '.cache'],
            includeHidden: true,
            respectGitignore: false,
          },
          sub.signal,
        ), sub.signal)
        if (unignoredRes && unignoredRes.ok === true && Array.isArray(unignoredRes.value?.matches)) {
          const matchedRel = pickBestWorkspaceFileMatch(unignoredRes.value.matches, cleanPath)
          if (matchedRel) {
            return { path: resolveChipWorkspacePath(cwd, matchedRel, homeDir), confirmedMissing: false, statVerified: true }
          }
        }
      } catch { /* fail-open to deeper fallback */ } finally {
        sub.cleanup()
      }
    }
    if (signal?.aborted) return { path: '', confirmedMissing: false }

    // Step 4 (Deep fallback): Speculative fallback roots (`dsh-*` node_modules / non-mentioned desktop profile),
    // external root + relative dir hints, and common source subdirectories across top external roots
    if (hasStat) {
      const fallbackRoots = []
      if (Array.isArray(memoryHints?.fallbackRoots)) {
        memoryHints.fallbackRoots.forEach((r) => pushRoot(fallbackRoots, seenRoots, r))
      }
      if (fallbackRoots.length > 0) {
        const fbProbes = fallbackRoots.slice(0, 8).map((rootDir) => resolveChipWorkspacePath(rootDir, cleanPath, homeDir))
        const fbHit = await probeBatchFirstHit(fbProbes, 4)
        if (fbHit) return { path: fbHit, confirmedMissing: false, statVerified: true }
      }
      if (signal?.aborted) return { path: '', confirmedMissing: false }

      if (Array.isArray(memoryHints?.dirs) && memoryHints.dirs.length > 0 && candidateRoots.length > 0) {
        const extDirProbes = []
        const topExtRoots = candidateRoots.slice(0, 12)
        for (let r = 0; r < topExtRoots.length && extDirProbes.length < 48; r += 1) {
          for (let d = 0; d < memoryHints.dirs.length && d < 8 && extDirProbes.length < 48; d += 1) {
            const joinedRel = joinDirAndQuery(memoryHints.dirs[d], cleanPath)
            if (joinedRel) extDirProbes.push(resolveChipWorkspacePath(topExtRoots[r], joinedRel, homeDir))
          }
        }
        const extDirHit = await probeBatchFirstHit(extDirProbes, 6)
        if (extDirHit) return { path: extDirHit, confirmedMissing: false, statVerified: true }
      }
      if (signal?.aborted) return { path: '', confirmedMissing: false }

      const hasSlash = cleanPath.includes('/') || cleanPath.includes('\\')
      if (!hasSlash) {
        const topRoots = [...candidateRoots, ...fallbackRoots].slice(0, 8)
        for (let r = 0; r < topRoots.length; r += 1) {
          if (signal?.aborted) return { path: '', confirmedMissing: false }
          const rootDir = topRoots[r]
          const probes = CFC_COMMON_SOURCE_SUBDIRS
            .filter((sub) => Boolean(sub))
            .map((sub) => resolveChipWorkspacePath(rootDir, `${sub}/${cleanPath}`, homeDir))
          const hit = await probeBatchFirstHit(probes, 6)
          if (hit) return { path: hit, confirmedMissing: false, statVerified: true }
        }
      }
    }

    return { path: '', confirmedMissing: sawExplicitNotFound }
  }

  const activateChipPreview = async (chipEl) => {
    if (destroyed || !chipEl) return false
    if (chipEl.getAttribute(CFC_BUSY_ATTR) === '1') return false

    const rawTarget = cfcLiveTarget(chipEl)
    if (chipEl.hasAttribute(CFC_ORIG_PATH_ATTR)) cfcClearMissing(chipEl)
    const { path: parsedPath, line } = parseChipFileTarget(rawTarget)
    if (cfcClassifyChipPathSecurity(rawTarget)) {
      return isEnabled() ? flashMissingChip(chipEl, rawTarget, 'blocked') : false
    }
    if (!parsedPath || !isSafeChipPath(parsedPath)) return false

    if (!hasPreviewOpener()) {
      return isEnabled() ? flashMissingChip(chipEl, rawTarget, 'unavailable') : false
    }

    const sessionId = resolveChipSessionId(chipEl)
    if (!sessionId || !prismOwnsNode(chipEl, sessionId)) {
      return isEnabled() ? flashMissingChip(chipEl, rawTarget, 'unavailable') : false
    }

    const stillCurrent = () => !destroyed && isEnabled() && chipEl.isConnected !== false
      && resolveChipSessionId(chipEl) === sessionId && cfcLiveTarget(chipEl) === rawTarget
    const { cwd, hostId } = readSessionWorkspace(getService, sessionId)
    const homeDir = resolveHomeDir(cwd)
    const isWindowsSession = Boolean(cwd ? /^[A-Za-z]:[\\/]/.test(cwd) : /^[A-Za-z]:[\\/]/.test(String(homeDir || '')))
    const cleanPath = normalizeMsysDrivePath(expandChipHomePath(parsedPath, homeDir), isWindowsSession)
    if (cfcClassifyChipPathSecurity(cleanPath)) {
      return isEnabled() ? flashMissingChip(chipEl, rawTarget, 'blocked') : false
    }
    if (!cleanPath || !isSafeChipPath(cleanPath)) return false
    const workspaceFiles = getWorkspaceFilesService()
    const fileReferences = getFileReferencesService()
    let hasStatApi = false
    try { hasStatApi = typeof workspaceFiles?.stat === 'function' } catch { hasStatApi = false }

    const abortCtrl = typeof AbortController === 'function' ? new AbortController() : null
    let timeoutId = null
    let timedOut = false
    if (abortCtrl) {
      inflightAborts.add(abortCtrl)
      timeoutId = setTimeout(() => {
        timedOut = true
        try { abortCtrl.abort() } catch { /* ignore */ }
      }, CFC_REMOTE_TIMEOUT_MS)
    }
    const statBounded = async (targetPath) => {
      const ok = await raceWithSignal(
        statRegularFile(workspaceFiles, sessionId, targetPath, hostId, abortCtrl?.signal),
        abortCtrl?.signal
      )
      return ok
    }
    chipEl.setAttribute(CFC_BUSY_ATTR, '1')
    try {
      // Tier 0: Already absolute path (including expanded `~/...`) or previously cached workspace path
      if (isAbsoluteWorkspacePath(cleanPath)) {
        if (hasStatApi) {
          const ok = await statBounded(cleanPath)
          if (!stillCurrent()) return false
          if (abortCtrl?.signal?.aborted) {
            return timedOut ? flashMissingChip(chipEl, rawTarget, 'timeout') : false
          }
          if (ok === false) return flashMissingChip(chipEl, rawTarget, 'missing')
        }
        if (openResolvedFileInSidebar({ sessionId, resolvedPath: cleanPath, cwd, hostId, line })) return true
        return stillCurrent() ? flashMissingChip(chipEl, rawTarget, 'unavailable') : false
      }
      const connGen = readConnectionGeneration()
      const cwdKey = String(cwd || '').replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()
      const cacheKey = `${sessionId}\0${cwdKey}\0${hostId || ''}\0${connGen}\0${cleanPath.toLowerCase()}`
      const failedStatPaths = new Set()
      const cachedEntry = resolvedCache.get(cacheKey)
      const cached = typeof cachedEntry === 'string' ? cachedEntry : cachedEntry?.path
      const cachedStatVerified = Boolean(cachedEntry && typeof cachedEntry === 'object' && cachedEntry.statVerified)
      if (cached && isSafeChipPath(cached)) {
        let cacheValid = true
        if (hasStatApi && cachedStatVerified) {
          const ok = await statBounded(cached)
          if (!stillCurrent()) return false
          if (abortCtrl?.signal?.aborted) {
            return timedOut ? flashMissingChip(chipEl, rawTarget, 'timeout') : false
          }
          if (ok === false) {
            cacheValid = false
            failedStatPaths.add(cached.replace(/\\/g, '/').toLowerCase())
          }
        }
        if (cacheValid) {
          try {
            if (openResolvedFileInSidebar({ sessionId, resolvedPath: cached, cwd, hostId, line })) {
              return true
            }
          } catch { /* stale cached target; evict and fall through to re-resolve */ }
        }
        resolvedCache.delete(cacheKey)
      }

      // Tier 1: Synchronous match against explicit file mentions/links/tool rows/openTabs in the same session
      const domMatch = findKnownPathInSessionContext(doc, chipEl, cleanPath, sessionId, cwd, homeDir, getService)
      if (domMatch && isSafeChipPath(domMatch)) {
        const domNorm = domMatch.replace(/\\/g, '/').toLowerCase()
        const domStat = failedStatPaths.has(domNorm)
          ? false
          : (hasStatApi ? await statBounded(domMatch) : null)
        if (!stillCurrent()) return false
        if (abortCtrl?.signal?.aborted) {
          return timedOut ? flashMissingChip(chipEl, rawTarget, 'timeout') : false
        }
        if (domStat === false) {
          failedStatPaths.add(domNorm)
        } else {
          cachePut(cacheKey, domMatch, domStat === true)
          if (openResolvedFileInSidebar({ sessionId, resolvedPath: domMatch, cwd, hostId, line })) return true
        }
      }

      // Tier 2: Official DSH 0.4.0 `remote:workspaceFiles` (fast O(1) `stat` probes -> ripgrep `search` fallback) & `remote:fileReferences` + `uiConversation` memory
      let canQueryRemote = false
      try {
        canQueryRemote = Boolean(
          hasStatApi || typeof workspaceFiles?.search === 'function' || typeof fileReferences?.list === 'function'
        )
      } catch {
        canQueryRemote = false
      }
      let confirmedMissing = false
      if (canQueryRemote) {
        const turnRoot = chipEl?.closest?.('[data-message-bubble], [data-chat-turn], article')
        const turnDirs = collectTurnDirectoryHints(turnRoot, chipEl, sessionId, homeDir)
        const memoryHints = extractSessionMemoryHints(getService, doc, chipEl, sessionId, homeDir, cwd)
        const remoteRes = await raceWithSignal(resolveViaRemote({
          workspaceFiles,
          fileReferences,
          sessionId,
          cleanPath,
          cwd,
          homeDir,
          hostId,
          turnDirs,
          memoryHints,
          failedStatPaths,
          signal: abortCtrl?.signal,
        }), abortCtrl?.signal)
        if (!stillCurrent()) return false
        if (abortCtrl?.signal?.aborted) {
          return timedOut ? flashMissingChip(chipEl, rawTarget, 'timeout') : false
        }
        confirmedMissing = Boolean(remoteRes?.confirmedMissing)
        if (remoteRes?.path && isSafeChipPath(remoteRes.path)) {
          cachePut(cacheKey, remoteRes.path, Boolean(remoteRes.statVerified))
          if (openResolvedFileInSidebar({ sessionId, resolvedPath: remoteRes.path, cwd, hostId, line })) return true
          return stillCurrent() ? flashMissingChip(chipEl, rawTarget, 'unavailable') : false
        }
      }

      // Never slam open a broken red "File not found" sidebar tab when `workspaceFiles.stat`/`search` already proved the file doesn't exist!
      if (confirmedMissing) {
        return flashMissingChip(chipEl, rawTarget, 'missing')
      }
    } finally {
      if (timeoutId !== null) clearTimeout(timeoutId)
      if (abortCtrl) inflightAborts.delete(abortCtrl)
      try { chipEl.removeAttribute(CFC_BUSY_ATTR) } catch { /* ignore */ }
    }

    // Tier 3: Direct workspace `cwd` join fallback (for DSH 0.2.x / hosts without `workspaceFiles.stat`)
    if (!stillCurrent()) return false
    const fallbackPath = resolveChipWorkspacePath(cwd, cleanPath, homeDir)
    if (cfcClassifyChipPathSecurity(fallbackPath)) {
      return flashMissingChip(chipEl, rawTarget, 'blocked')
    }
    if (!fallbackPath || !isSafeChipPath(fallbackPath)) {
      return flashMissingChip(chipEl, rawTarget, 'missing')
    }
    if (hasStatApi && !isAbsoluteWorkspacePath(fallbackPath)) {
      return flashMissingChip(chipEl, rawTarget, 'missing')
    }
    const sr = getService('sidebarRight')
    const hasResourceApi = typeof sr?.openResource === 'function' || typeof sr?.openResourceIn === 'function'
    if (!hasResourceApi && !isAbsoluteWorkspacePath(fallbackPath)) {
      return flashMissingChip(chipEl, rawTarget, 'missing')
    }
    if (openResolvedFileInSidebar({ sessionId, resolvedPath: fallbackPath, cwd, hostId, line })) return true
    return stillCurrent() ? flashMissingChip(chipEl, rawTarget, 'unavailable') : false
  }

  const resolveEventElement = (ev) => {
    const raw = ev?.target
    if (!raw) return null
    if (typeof raw.closest === 'function') return raw
    return raw.parentElement && typeof raw.parentElement.closest === 'function' ? raw.parentElement : null
  }

  const onPointerDown = (ev) => {
    pointerOrigin = ev && ev.button === 0
      ? { x: Number(ev.clientX) || 0, y: Number(ev.clientY) || 0 }
      : null
  }

  const onClick = (ev) => {
    const origin = pointerOrigin
    pointerOrigin = null
    if (destroyed || !ev || !isEnabled()) return
    const target = resolveEventElement(ev)
    if (!target) return
    const chipEl = target.closest(
      `code[${CFC_FILE_ATTR}="code"][${CFC_CLICK_ATTR}="1"], code[${CFC_FILE_ATTR}="code"], a[${CFC_FILE_ATTR}="link"][${CFC_CLICK_ATTR}="1"], a[${CFC_FILE_ATTR}="link"][href^="file:"]`
    )
    if (!chipEl || !chipEl.closest(CFC_MARKDOWN_SEL) || chipEl.closest(CFC_EXCLUDED_ANCESTOR_SEL)) return
    // The host can change href and dispatch a click before the next observer scan.
    const link = target.closest('a')
    if (link && (link !== chipEl || !/^file:/i.test(link.getAttribute('href') || ''))) return
    const rawTarget = cfcLiveTarget(chipEl)
    const blockReason = cfcClassifyChipPathSecurity(rawTarget)
    const parsed = parseChipFileTarget(rawTarget)
    if (!blockReason && !hasPreviewOpener() && chipEl.getAttribute(CFC_CLICK_ATTR) !== '1') return
    if (!blockReason && (!parsed.path || !isSafeChipPath(parsed.path))) return
    if ((ev.button !== undefined && ev.button !== 0) || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return
    if (typeof ev.detail === 'number' && ev.detail > 1) return
    if (typeof ev.detail !== 'number' || ev.detail !== 0) {
      if (origin && Math.hypot((Number(ev.clientX) || 0) - origin.x, (Number(ev.clientY) || 0) - origin.y) > 4) {
        return
      }
      try {
        const sel = doc.getSelection?.()
        if (sel && sel.isCollapsed === false) return
      } catch { /* ignore */ }
    }
    ev.preventDefault?.()
    ev.stopPropagation?.()
    if (blockReason) {
      flashMissingChip(chipEl, rawTarget, 'blocked')
      return
    }
    void activateChipPreview(chipEl)
  }

  const onKeyDown = (ev) => {
    if (destroyed || !ev || ev.defaultPrevented || ev.repeat || ev.isComposing) return
    if (ev.key !== 'Enter' && ev.key !== ' ') return
    if (!isEnabled() || !hasPreviewOpener()) return
    const target = resolveEventElement(ev)
    if (!target) return
    const chipEl = target.closest(`code[${CFC_FILE_ATTR}="code"][${CFC_CLICK_ATTR}="1"]`)
    if (!chipEl || target.closest('a, button') || chipEl.closest(CFC_EXCLUDED_ANCESTOR_SEL)) return
    ev.preventDefault?.()
    ev.stopPropagation?.()
    void activateChipPreview(chipEl)
  }

  const bindListeners = () => {
    if (listenersBound || typeof doc.addEventListener !== 'function') return
    doc.addEventListener('pointerdown', onPointerDown, true)
    doc.addEventListener('click', onClick)
    doc.addEventListener('keydown', onKeyDown)
    listenersBound = true
  }

  const unbindListeners = () => {
    if (!listenersBound || typeof doc.removeEventListener !== 'function') return
    doc.removeEventListener('pointerdown', onPointerDown, true)
    doc.removeEventListener('click', onClick)
    doc.removeEventListener('keydown', onKeyDown)
    listenersBound = false
    pointerOrigin = null
  }

  const abortInflight = () => {
    for (const ctrl of inflightAborts) {
      try { ctrl.abort() } catch { /* ignore */ }
    }
    inflightAborts.clear()
    for (const tid of missingTimers) {
      clearTimeout(tid)
    }
    missingTimers.clear()
    hideChipToast()
  }

  const isEnabled = () => {
    const cfg = store?.get?.()
    return Boolean(cfg && cfg.enabled !== false && cfg.chatFileChips !== false)
  }

  const pendingRoots = new Set()
  let fullScanNeeded = true

  const stopObserving = () => {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
    pendingRoots.clear()
    if (observer && observing) {
      try { observer.disconnect() } catch { /* ignore */ }
      observing = false
    }
  }

  const scan = () => {
    if (destroyed) return 0
    if (!isEnabled()) {
      stopObserving()
      unbindListeners()
      abortInflight()
      clearChatMarkdownChips(doc)
      return 0
    }
    bindListeners()
    startObserving()
    pendingRoots.clear()
    fullScanNeeded = false
    return decorateChatMarkdownChips(doc, { clickable: hasPreviewOpener() })
  }

  const flushScheduledScan = () => {
    timer = null
    if (destroyed || !isEnabled()) return
    bindListeners()
    startObserving()
    const clickable = hasPreviewOpener()
    if (fullScanNeeded || pendingRoots.size === 0 || pendingRoots.size > 10) {
      pendingRoots.clear()
      fullScanNeeded = false
      decorateChatMarkdownChips(doc, { clickable })
      return
    }
    const roots = [...pendingRoots]
    pendingRoots.clear()
    for (let i = 0; i < roots.length; i += 1) {
      const r = roots[i]
      if (!r || !r.isConnected) continue
      const scope = r.closest?.('[data-chat-turn], [data-message-bubble], [data-variant="think"]') || r
      if (scope && scope.isConnected) decorateChatMarkdownChips(scope, { clickable })
    }
  }

  const schedule = (dirtyRoot = null) => {
    if (destroyed || !isEnabled()) return
    if (dirtyRoot && dirtyRoot !== doc && dirtyRoot !== doc.body && dirtyRoot !== doc.documentElement) {
      if (!fullScanNeeded) pendingRoots.add(dirtyRoot)
    } else {
      fullScanNeeded = true
    }
    if (timer === null) {
      timer = setTimeout(flushScheduledScan, 220)
    }
  }

  const isChipRelevantNode = (n) => {
    if (!n || n.nodeType !== 1) return false
    const tag = n.tagName
    if (tag === 'CODE' || tag === 'A' || tag === 'BUTTON') return true
    if (n.childElementCount > 0 && n.querySelector?.('code, a, button[class*="_file"]')) return true
    return false
  }

  function startObserving() {
    if (destroyed || observing || typeof MutationObserver !== 'function') return
    const target = doc.body || doc.documentElement
    if (!target) return
    try {
      if (!observer) {
        observer = new MutationObserver((records) => {
          if (destroyed) return
          for (let i = 0; i < records.length; i += 1) {
            const rec = records[i]
            const tgt = rec.target
            if (rec.type === 'attributes') {
              const attr = rec.attributeName
              if (attr === 'data-streaming' || attr === 'data-state') {
                // Only rescan once a streaming/thinking container actually settles
                if (tgt?.nodeType === 1 && !tgt.matches?.(CFC_LIVE_STREAM_ANCESTOR_SEL)) {
                  schedule(tgt)
                }
                continue
              }
              schedule(tgt?.nodeType === 1 ? tgt : null)
              continue
            }
            if (rec.type === 'childList') {
              // Fast-skip mutations inside live streaming thinking/assistant blocks until settled
              if (tgt && tgt.nodeType === 1 && tgt.closest?.(CFC_LIVE_STREAM_ANCESTOR_SEL)) continue
              if (tgt && tgt.nodeType === 1 && (tgt.tagName === 'CODE' || tgt.tagName === 'A' || tgt.tagName === 'BUTTON' || tgt.closest?.('code, a, button'))) {
                schedule(tgt)
                continue
              }
              const added = rec.addedNodes
              if (added) {
                for (let j = 0; j < added.length; j += 1) {
                  if (isChipRelevantNode(added[j])) {
                    schedule(tgt?.nodeType === 1 ? tgt : added[j])
                    break
                  }
                }
              }
            }
          }
        })
      }
      observer.observe(target, {
        childList: true, subtree: true, attributes: true,
        attributeFilter: ['href', 'data-file-path', 'data-ref-chip', 'data-streaming', 'data-state'],
      })
      observing = true
    } catch {
      observer = null
      observing = false
    }
  }

  // Acquire late-bound Cordis services independently so one absent optional service never blocks another
  const injectOptionalService = (serviceName, assign, rescanOnReady = false) => {
    try {
      if (typeof ctx?.inject !== 'function') return
      const handle = ctx.inject([serviceName], (child) => {
        try {
          const svc = typeof child?.get === 'function' ? (child.get(serviceName) ?? null) : null
          assign(svc)
          if (rescanOnReady && !destroyed && svc) schedule()
        } catch {
          assign(null)
        }
        return () => { assign(null) }
      })
      if (handle) injectDisposers.push(handle)
    } catch { /* optional Cordis inject */ }
  }

  if (!getWorkspaceFilesService()) {
    injectOptionalService('remote:workspaceFiles', (svc) => { injectedWorkspaceFiles = svc })
  }
  if (!getFileReferencesService()) {
    injectOptionalService('remote:fileReferences', (svc) => { injectedFileReferences = svc })
  }
  if (!getService('remote')) {
    injectOptionalService('remote', (svc) => { injectedRemote = svc })
  }
  if (!getService('sidebarRight')) {
    injectOptionalService('sidebarRight', (svc) => { injectedSidebarRight = svc }, true)
  }

  const syncMode = () => {
    if (destroyed) return
    if (!isEnabled()) {
      stopObserving()
      unbindListeners()
      abortInflight()
      clearChatMarkdownChips(doc)
      return
    }
    scan()
  }

  const unsub = store?.subscribe?.(syncMode)
  syncMode()

  return {
    scan,
    activateChipPreview,
    dispose() {
      if (destroyed) return
      destroyed = true
      stopObserving()
      unbindListeners()
      abortInflight()
      resolvedCache.clear()
      observer = null
      while (injectDisposers.length > 0) {
        runDisposer(injectDisposers.pop())
      }
      injectedWorkspaceFiles = null
      injectedFileReferences = null
      injectedRemote = null
      injectedSidebarRight = null
      try { unsub?.() } catch { /* ignore */ }
      clearChatMarkdownChips(doc)
    },
    getDebugState: () => ({ destroyed, observing, clickable: hasPreviewOpener(), cacheSize: resolvedCache.size }),
  }
}
