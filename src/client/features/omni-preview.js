/**
 * Low-risk Omni file preview subset.
 *
 * This adapter is deliberately stock-first: it never intercepts a native link,
 * reads a path, starts a server, or makes a network request.  It only adds an
 * explicit button beside a DSH-rendered local text-file link when the host has
 * its own session-scoped Better Sidebar `openFile` method.
 */
import { createTranslator } from '../../shared/i18n.js'

const FILE_SELECTOR = [
  'a[data-file-path]',
  'a[data-uri^="file://"]',
  'a[href^="file://"]',
  '[data-testid="file-link"]',
  '[data-presented-file]',
  '[data-omni-file]',
].join(', ')
const OMNI_OWN_BUTTON = 'data-dsh-prism-omni-preview-button'
const MAX_PATH = 2048
const ALLOWED_EXTENSIONS = new Set(['.txt', '.md', '.markdown', '.json', '.jsonl', '.csv', '.tsv', '.log', '.yaml', '.yml'])
const OMNI_SENSITIVE_PATH_RE = /(?:^|[\\/])(?:\.env(?:\.[^\\/]*)?|id_(?:rsa|ed25519|dsa|ecdsa)(?:\.pub)?|credentials(?:\.json)?|secrets?(?:\.(?:json|ya?ml|toml|env))?|\.npmrc|\.netrc|\.pypirc|state\.vscdb(?:-wal|-shm)?)(?:$|[\\/])|\.(?:pem|key|p12|pfx|jks|keystore)$|(?:^|[\\/])\.(?:ssh|aws|kube|gnupg)(?:[\\/]|$)|[\\/]conversations[\\/][^\\/]+\.db(?:-wal|-shm)?$/i

function str(value) { return typeof value === 'string' ? value.trim() : '' }

function attr(node, names) {
  if (!node || typeof node.getAttribute !== 'function') return ''
  for (const name of names) {
    const value = str(node.getAttribute(name))
    if (value) return value
  }
  return ''
}

function parents(node, limit = 10) {
  const result = []
  let current = node
  for (let i = 0; current && i < limit; i++, current = current.parentElement) result.push(current)
  return result
}

export function normalizeOmniLocalPath(raw) {
  let value = str(raw)
  if (!value || value.length > MAX_PATH) return ''
  try { value = decodeURIComponent(value) } catch { /* keep original */ }
  value = value.replace(/^file:\/\//i, '')
  if (/^\/[A-Za-z]:/.test(value)) value = value.slice(1)
  if (/^\\\\/.test(value) || /(?:^|[\\/])\.\.(?:[\\/]|$)/.test(value)) return ''
  return /^(?:[A-Za-z]:[\\/]|\/(?!\/))/.test(value) ? value : ''
}

export function isSensitiveOmniPath(raw) {
  const value = normalizeOmniLocalPath(raw)
  return Boolean(value && OMNI_SENSITIVE_PATH_RE.test(value))
}

export function isOmniPreviewablePath(raw) {
  const value = normalizeOmniLocalPath(raw)
  if (!value || isSensitiveOmniPath(value)) return false
  const match = /(?:^|[\\/])[^\\/]+(\.[A-Za-z0-9]{1,12})$/.exec(value)
  return Boolean(match && ALLOWED_EXTENSIONS.has(match[1].toLowerCase()))
}

export function extractOmniPreviewPayload(node, win = globalThis) {
  const nodes = [...new Set(parents(node))]
  let uri = ''
  let sessionId = ''
  let workspaceRoot = ''
  for (const item of nodes) {
    uri ||= attr(item, ['data-file-path', 'data-file', 'data-uri', 'data-path', 'data-omni-file'])
    sessionId ||= attr(item, ['data-session-id', 'data-cascade-session', 'data-conversation-id'])
    workspaceRoot ||= attr(item, ['data-workspace-root', 'data-cwd'])
  }
  if (!uri) {
    for (const item of nodes) {
      if (String(item.tagName || '').toUpperCase() === 'A') { uri = attr(item, ['href']); if (uri) break }
    }
  }
  const bridge = win?.__agPrismHostLsBridge || win?.__dshPrismHostLsBridge || win?.__dshHostLsBridge
  if (bridge && typeof bridge.readWorkspaceRoot === 'function' && !workspaceRoot) {
    try { workspaceRoot = str(bridge.readWorkspaceRoot()) } catch { /* optional host metadata */ }
  }
  return { uri: normalizeOmniLocalPath(uri), sessionId, workspaceRoot }
}

function getService(get, name) {
  try { return typeof get === 'function' ? get(name) : undefined } catch { return undefined }
}

export function findOmniPreviewProvider(get) {
  const sidebar = getService(get, 'betterSidebar')
  return typeof sidebar?.openFile === 'function' ? { kind: 'betterSidebar', target: sidebar } : null
}

export function openOmniPreview(provider, payload) {
  if (!provider || !payload?.sessionId || !isOmniPreviewablePath(payload.uri)) throw new Error('omniPreviewUnavailable')
  const scope = { sessionId: String(payload.sessionId) }
  if (payload.workspaceRoot && !isSensitiveOmniPath(payload.workspaceRoot)) scope.cwd = payload.workspaceRoot
  provider.target.openFile(scope, payload.uri)
  return true
}

export function createOmniPreviewController(ctx, store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  const win = options.window || (typeof window !== 'undefined' ? window : globalThis)
  const get = name => {
    try { return ctx && typeof ctx.get === 'function' ? ctx.get(name) : ctx?.[name] } catch { return undefined }
  }
  if (!doc?.querySelectorAll || !doc?.createElement) return { dispose() {}, scan() {}, getDebugState: () => ({ destroyed: false, mountedButtons: 0 }) }
  let destroyed = false
  let timer = null
  let observer = null
  const mounted = new Set()
  const translate = () => createTranslator(store?.get?.().language || 'auto').t
  const cleanup = () => {
    try { for (const node of doc.querySelectorAll(`[${OMNI_OWN_BUTTON}="1"]`)) node.remove() } catch { /* optional DOM */ }
    mounted.clear()
  }
  const attach = node => {
    if (!node || node.closest?.(`[${OMNI_OWN_BUTTON}="1"]`)) return
    const rawRow = node.closest?.('[data-ag-tool-row="1"], [data-presented-file], [data-file-row], [data-omni-file]') || node.parentElement
    const row = String(rawRow?.tagName || '').toUpperCase() === 'A' ? rawRow.parentElement : rawRow
    if (!row || row.querySelector?.(`[${OMNI_OWN_BUTTON}="1"]`)) return
    const payload = extractOmniPreviewPayload(node, win)
    if (!payload.sessionId || !isOmniPreviewablePath(payload.uri)) return
    const provider = findOmniPreviewProvider(get)
    if (!provider) return
    const button = doc.createElement('button')
    button.type = 'button'
    button.className = 'op-omni-preview-btn'
    button.setAttribute(OMNI_OWN_BUTTON, '1')
    button.textContent = translate()('omniPreviewOpen')
    button.addEventListener('click', event => {
      event.preventDefault()
      event.stopPropagation()
      try {
        openOmniPreview(provider, payload)
        button.textContent = translate()('omniPreviewOpened')
        setTimeout(() => { if (button.isConnected) button.textContent = translate()('omniPreviewOpen') }, 900)
      } catch { button.textContent = translate()('omniPreviewFailed') }
    })
    row.appendChild(button)
    mounted.add(button)
  }
  const scan = () => {
    if (destroyed) return
    if (store?.get?.().omniPreview === false || store?.get?.().enabled === false) { cleanup(); return }
    const provider = findOmniPreviewProvider(get)
    if (!provider) return
    try { for (const node of doc.querySelectorAll(FILE_SELECTOR)) attach(node) } catch { /* host DOM may be transient */ }
  }
  const schedule = () => { if (timer === null) timer = setTimeout(() => { timer = null; scan() }, 140) }
  try {
    observer = new MutationObserver(schedule)
    observer.observe(doc.body || doc.documentElement, { childList: true, subtree: true })
  } catch { observer = null }
  const unsub = store?.subscribe?.(() => schedule())
  schedule()
  return {
    scan,
    dispose() {
      if (destroyed) return
      destroyed = true
      if (timer !== null) clearTimeout(timer)
      try { observer?.disconnect() } catch { /* ignore */ }
      try { unsub?.() } catch { /* ignore */ }
      cleanup()
    },
    getDebugState: () => ({ destroyed, mountedButtons: doc.querySelectorAll?.(`[${OMNI_OWN_BUTTON}="1"]`).length || 0 }),
  }
}
