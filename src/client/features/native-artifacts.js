import { explicitPrismPath } from './reading-nav.js'

// Validate before comparing. Do not collapse UNC, dot segments or a POSIX backslash
// into a different file. Windows drive paths alone get case-insensitive matching.
function localPath(value, directory = false) {
  const path = explicitPrismPath(value)
  if (!path) return ''
  const windows = path[0] !== '/'
  const normalized = windows ? path.replace(/\\/g, '/') : path
  const rest = normalized.slice(windows ? 3 : 1)
  if (directory && !rest) return normalized
  const parts = (directory ? rest.replace(/\/$/, '') : rest).split('/')
  if (parts.some(s => !s || s === '.' || s === '..' || s.includes('\\') ||
    (windows && (/[<>:"|?*]/.test(s) || /[. ]$/.test(s))))) return ''
  return normalized.replace(/\/$/, '')
}

export function nativeRelativePath(root, target) {
  const base = localPath(root, true)
  const file = localPath(target)
  if (!base || !file) return ''
  const prefix = base.endsWith('/') ? base : base + '/'
  const head = file.slice(0, prefix.length)
  const matches = base.startsWith('/') ? head === prefix : head.toLowerCase() === prefix.toLowerCase()
  return matches ? file.slice(prefix.length) : ''
}

export function nativeSessionScope(getService, sessionId) {
  const scope = { sessionId }
  try {
    const row = getService('sessions')?.list?.getSnapshot?.()?.byId?.[sessionId]
    if (localPath(row?.cwd, true)) scope.cwd = row.cwd
  } catch { /* the host may still be hydrating */ }
  return scope
}

// Modern DSH openTabs has a resource address, not necessarily a filePath.
// Only accept its session-scoped file grammar; never parse a title or opaque id.
export function nativeTabPath(tab, scope) {
  const sessionId = scope?.sessionId === undefined || scope?.sessionId === null ? '' : String(scope.sessionId)
  if (!sessionId || tab?.sessionId === undefined || tab?.sessionId === null || String(tab.sessionId) !== sessionId) return ''
  const match = /^dsh-resource:\/\/file\/session\/([^/?#]+)\/([^?#]+)$/.exec(tab.contentId || '')
  if (!match) return String(tab.contentId || '').startsWith('dsh-resource://file/') ? '' : explicitPrismPath(tab.filePath)
  try {
    if (decodeURIComponent(match[1]) !== sessionId) return ''
    const segments = match[2].split('/').map(decodeURIComponent)
    if (segments.some(s => /[\\/]/.test(s))) return ''
    const path = segments.join('/')
    if (explicitPrismPath(path)) return localPath(path)
    const base = localPath(scope.cwd, true)
    if (!base || path.startsWith('/') || /^[A-Za-z]:/.test(path)) return ''
    return localPath(base.replace(/\/$/, '') + '/' + path)
  } catch { return '' }
}

// cwd can be a subdirectory OR contain several repositories. Select by the
// longest containing *reported* root; never pass cwd as a linked worktree.
export function nativeRepoFor(status, file) {
  if (status?.isRepo !== true || !localPath(status.root, true)) return ''
  let chosen = '', longest = 0
  for (const root of [status.root, ...(Array.isArray(status.repositories) ? status.repositories : [])]) {
    const length = localPath(root, true).length
    if (length > longest && nativeRelativePath(root, file)) {
      chosen = root
      longest = length
    }
  }
  return chosen
}

export function nativeDiffRef(status, file) {
  const root = nativeRepoFor(status, file)
  if (!root || root !== status.root || !Array.isArray(status.entries)) return null
  const relative = nativeRelativePath(root, file)
  const entry = status.entries.find(e => e?.path === relative)
  const xy = entry?.xy
  if (typeof xy !== 'string' || !/^(?:\?\?|[ MADRCUT]{2})$/.test(xy) || xy === '  ') return null
  return {kind:'worktree', path:entry.path, staged:xy[1] === ' ', repoRoot:root,
    ...(xy === '??' ? {untracked:true} : {})}
}

async function nativeGitStatus(bs, scope, signal) {
  // Use the host's own base (including dsh-app: and reverse-proxy prefixes).
  const url = new URL(bs.hostRouteUrl('sidebar/api/git.status'))
  if (url.protocol !== location.protocol || url.host !== location.host) throw new Error('Unexpected sidebar origin')
  const response = await fetch(url.href, {
    method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(scope), signal, redirect:'error',
  })
  const result = await response.json()
  if (!response.ok || result?.ok !== true) throw new Error('Git status unavailable')
  return result.value
}

function nativeEnabled(bs, tab, method, ...features) {
  try {
    return typeof bs?.[method] === 'function' && (!bs.features || features.every(f => bs.features.includes(f))) &&
      (tab !== 'diff' || typeof bs.hostRouteUrl === 'function') &&
      (!bs.getTab || !!bs.getTab(tab)) && (!bs.isTabEnabled || bs.isTabEnabled(tab))
  } catch { return false }
}

export function nativeArtifactActions(getService, art, session) {
  if (!session || !localPath(art.path)) return {}
  const bs = getService('betterSidebar')
  if (!bs) return {}
  const scope = nativeSessionScope(getService, session)
  const actions = {}
  if (nativeEnabled(bs, 'editor', 'openFile', 'openFile')) {
    actions.openNativePreview = () => bs.openFile(scope, art.path)
  }
  const canDiff = service => nativeEnabled(service, 'diff', 'openTab', 'targetedOpen', 'hostRouteUrl')
  if (nativeRelativePath(scope.cwd, art.path) && canDiff(bs)) {
    actions.openNativeDiff = async (signal, current) => {
      const valid = () => !signal.aborted && current() && nativeSessionScope(getService, session).cwd === scope.cwd
      let status = await nativeGitStatus(bs, scope, signal)
      if (!valid()) return 'artifactStale'
      const root = nativeRepoFor(status, art.path)
      if (!root) return 'nativeNoChange'
      if (root !== status.root) {
        status = await nativeGitStatus(bs, {...scope, repoRoot:root}, signal)
        if (!valid()) return 'artifactStale'
      }
      const diff = nativeDiffRef(status, art.path)
      if (!diff || diff.repoRoot !== root) return 'nativeNoChange'
      const sidebar = getService('betterSidebar')
      if (!canDiff(sidebar)) return 'nativeOpenFailed'
      // The native diff descriptor deduplicates by id, not title.
      const id = 'diff:w:' + encodeURIComponent(root) + (diff.staged ? ':s:' : ':u:') + diff.path
      sidebar.openTab({type:'diff', id, title:diff.path.split('/').pop(), diff}, scope)
    }
  }
  return actions
}
