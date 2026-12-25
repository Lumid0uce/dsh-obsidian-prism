/**
 * Low-risk Omni file preview subset.
 *
 * This adapter is deliberately stock-first: it never intercepts a native link,
 * reads a path, starts a server, or makes a network request. It only adds an
 * explicit button beside a DSH-rendered local file link when the host has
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
const MAX_PREVIEW_BYTES = 200 * 1024 * 1024
const OMNI_FORMATS = new Map([
  ...['.txt', '.md', '.markdown', '.mdx', '.json', '.jsonl', '.csv', '.tsv', '.log', '.yaml', '.yml', '.toml', '.ini', '.xml', '.html', '.htm', '.css', '.js', '.jsx', '.ts', '.tsx', '.py', '.rs', '.go', '.java', '.c', '.h', '.cpp', '.hpp', '.sql', '.sh', '.ps1', '.vue', '.svelte'].map(extension => [extension, 'text']),
  ...['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.svg'].map(extension => [extension, 'image']),
  ...['.mp4', '.webm', '.mov', '.mp3', '.wav', '.ogg', '.m4a'].map(extension => [extension, 'media']),
  ['.pdf', 'document'],
])
const OMNI_SENSITIVE_PATH_RE = /(?:^|[\\/])(?:\.env(?:\.[^\\/]*)?|id_(?:rsa|ed25519|dsa|ecdsa)(?:\.pub)?|credentials(?:\.json)?|secrets?(?:\.(?:json|ya?ml|toml|env))?|\.npmrc|\.netrc|\.pypirc|state\.vscdb(?:-wal|-shm)?)(?:$|[\\/])|\.(?:pem|key|p12|pfx|jks|keystore)$|(?:^|[\\/])\.(?:ssh|aws|kube|gnupg)(?:[\\/]|$)|[\\/]conversations[\\/][^\\/]+\.db(?:-wal|-shm)?$/i

function opvStr(value) { return typeof value === 'string' ? value.trim() : '' }

function parseByteSize(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) return value
  const text = opvStr(value).replace(/,/g, '')
  if (!/^\d+(?:\.\d+)?$/.test(text)) return null
  const bytes = Number(text)
  return Number.isFinite(bytes) && bytes >= 0 ? bytes : null
}

function opvAttr(node, names) {
  if (!node || typeof node.getAttribute !== 'function') return ''
  for (const name of names) {
    const value = opvStr(node.getAttribute(name))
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
  let value = opvStr(raw)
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

export function getOmniPreviewDescriptor(raw) {
  const value = normalizeOmniLocalPath(raw)
  if (!value || isSensitiveOmniPath(value)) return null
  const match = /(?:^|[\\/])[^\\/]+(\.[A-Za-z0-9]{1,12})$/.exec(value)
  if (!match) return null
  const extension = match[1].toLowerCase()
  const kind = OMNI_FORMATS.get(extension)
  return kind ? { extension, kind } : null
}

export function isOmniPreviewablePath(raw, options = {}) {
  const descriptor = getOmniPreviewDescriptor(raw)
  if (!descriptor) return false
  const sizeBytes = parseByteSize(options?.sizeBytes)
  return sizeBytes === null || sizeBytes <= MAX_PREVIEW_BYTES
}

export function extractOmniPreviewPayload(node, win = globalThis) {
  const nodes = [...new Set(parents(node))]
  let uri = ''
  let sessionId = ''
  let workspaceRoot = ''
  let sizeBytes = null
  let mimeType = ''
  for (const item of nodes) {
    uri ||= opvAttr(item, ['data-file-path', 'data-file', 'data-uri', 'data-path', 'data-omni-file'])
    sessionId ||= opvAttr(item, ['data-session-id', 'data-cascade-session', 'data-conversation-id'])
    workspaceRoot ||= opvAttr(item, ['data-workspace-root', 'data-cwd'])
    sizeBytes ??= parseByteSize(opvAttr(item, ['data-file-size', 'data-size-bytes', 'data-size']))
    mimeType ||= opvAttr(item, ['data-file-type', 'data-mime-type', 'type'])
  }
  if (!uri) {
    for (const item of nodes) {
      if (String(item.tagName || '').toUpperCase() === 'A') { uri = opvAttr(item, ['href']); if (uri) break }
    }
  }
  const bridge = win?.__agPrismHostLsBridge || win?.__dshPrismHostLsBridge || win?.__dshHostLsBridge
  if (bridge && typeof bridge.readWorkspaceRoot === 'function' && !workspaceRoot) {
    try { workspaceRoot = opvStr(bridge.readWorkspaceRoot()) } catch { /* optional host metadata */ }
  }
  const normalized = normalizeOmniLocalPath(uri)
  return { uri: normalized, sessionId, workspaceRoot, sizeBytes, mimeType, descriptor: getOmniPreviewDescriptor(normalized) }
}

function opvGetService(get, name) {
  try { return typeof get === 'function' ? get(name) : undefined } catch { return undefined }
}

export function findOmniPreviewProvider(get) {
  const sidebar = opvGetService(get, 'betterSidebar')
  return typeof sidebar?.openFile === 'function' ? { kind: 'betterSidebar', target: sidebar } : null
}

export function openOmniPreview(provider, payload) {
  if (!provider || !payload?.sessionId || !isOmniPreviewablePath(payload.uri, payload) || (payload.sizeBytes != null && parseByteSize(payload.sizeBytes) === null)) throw new Error('omniPreviewUnavailable')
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
    if (!payload.sessionId || !isOmniPreviewablePath(payload.uri, payload)) return
    const provider = findOmniPreviewProvider(get)
    if (!provider) return
    const button = doc.createElement('button')
    button.type = 'button'
    button.className = 'op-omni-preview-btn'
    button.setAttribute(OMNI_OWN_BUTTON, '1')
    const descriptor = payload.descriptor || getOmniPreviewDescriptor(payload.uri)
    if (descriptor) button.dataset.previewKind = descriptor.kind
    button.setAttribute('aria-label', `${translate()('omniPreviewOpen')}${descriptor?.extension || ''}`)
    button.title = descriptor ? `${translate()('omniPreviewOpen')} · ${descriptor.kind}` : translate()('omniPreviewOpen')
    button.textContent = translate()('omniPreviewOpen')
    button.addEventListener('click', event => {
      event.preventDefault()
      event.stopPropagation()
      try {
        openOmniPreview(provider, payload)
        button.dataset.previewState = 'opened'
        button.textContent = translate()('omniPreviewOpened')
        setTimeout(() => {
          if (!button.isConnected) return
          button.textContent = translate()('omniPreviewOpen')
          delete button.dataset.previewState
        }, 900)
      } catch { button.textContent = translate()('omniPreviewFailed'); delete button.dataset.previewState }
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
