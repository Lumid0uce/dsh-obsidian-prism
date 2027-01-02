/**
 * Omni Native File Preview & Built-in Multimodal Preview Workbench (`omni-preview.js`).
 *
 * Adapted from upstream RMvdesi/obsidian-prism (`vendor/omni-viewer`):
 *   1. Stock-first native link button: adds a DSH native Better Sidebar `openFile`
 *      button beside explicit local file links (zero link interception, zero disk
 *      reads, zero network requests, >200 MiB yields to host).
 *   2. Built-in Multimodal Preview Workbench (`#dsh-prism-omni-modal`) for already-rendered
 *      DOM payloads (zero disk reads, pure DOM construction):
 *        - JSON interactive collapsible tree + pretty view
 *        - CSV / TSV searchable table view
 *        - SVG sandboxed image render + zoom/pan viewer (`data:image/svg+xml` inside `<img>`)
 *        - Markdown structured reader view
 *        - Image zoom & drag pan viewer (`+` / `-` / `1:1` / wheel zoom)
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
const OMNI_WB_BTN_ATTR = 'data-dsh-prism-omni-wb-btn'
const OMNI_WB_BOUND_ATTR = 'data-dsh-prism-omni-wb-bound'
const OMNI_MODAL_ID = 'dsh-prism-omni-modal'
const OP_TOAST_ID = 'dsh-prism-omni-toast'
const MAX_PATH = 2048
const MAX_PREVIEW_BYTES = 200 * 1024 * 1024
const OP_NON_FS_SCHEME_RE = /^(?:https?:\/\/|dsh-resource:|blob:|data:|mailto:|javascript:|sidebar:|about:)/i
const OMNI_FORMATS = new Map([
  ...['.txt', '.md', '.markdown', '.mdx', '.json', '.jsonl', '.csv', '.tsv', '.log', '.yaml', '.yml', '.toml', '.ini', '.xml', '.html', '.htm', '.css', '.js', '.jsx', '.ts', '.tsx', '.py', '.rs', '.go', '.java', '.c', '.h', '.cpp', '.hpp', '.sql', '.sh', '.ps1', '.vue', '.svelte'].map(extension => [extension, 'text']),
  ...['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.svg'].map(extension => [extension, 'image']),
  ...['.mp4', '.webm', '.mov', '.mp3', '.wav', '.ogg', '.m4a'].map(extension => [extension, 'media']),
  ['.pdf', 'document'],
])
const OMNI_SENSITIVE_PATH_RE = /(?:^|[\\/])(?:\.env(?:\.[^\\/]*)?|id_(?:rsa|ed25519|dsa|ecdsa)(?:\.pub)?|credentials(?:\.json)?|secrets?(?:\.(?:json|ya?ml|toml|env))?|\.npmrc|\.netrc|\.pypirc|state\.vscdb(?:-wal|-shm)?)(?:$|[\\/])|\.(?:pem|key|p12|pfx|jks|keystore)$|(?:^|[\\/])\.(?:ssh|aws|kube|gnupg)(?:[\\/]|$)|[\\/]conversations[\\/][^\\/]+\.db(?:-wal|-shm)?$/i

function opvStr(value) { return typeof value === 'string' ? value.trim() : '' }

function opRawPathStr(value) {
  if (typeof value !== 'string') return ''
  return value.trim() ? value.replace(/^[ \t\r\n]+/, '') : ''
}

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

function opPathAttr(node, names) {
  if (!node || typeof node.getAttribute !== 'function') return ''
  for (const name of names) {
    const value = opRawPathStr(node.getAttribute(name))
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

function opStripFileScheme(raw) {
  let value = opRawPathStr(raw)
  if (!value) return ''
  if (/^file:\/\//i.test(value)) {
    value = value.slice(7)
    if (/^localhost(?=[\\/])/i.test(value)) value = value.slice(9)
    try { value = decodeURIComponent(value) } catch { /* keep original */ }
    if (/^\/[A-Za-z]:[\\/]/.test(value)) value = value.slice(1)
    return value
  }
  if (/^file:(?=[A-Za-z]:[\\/]|\/)/i.test(value)) {
    value = value.slice(5)
    try { value = decodeURIComponent(value) } catch { /* keep original */ }
    return value
  }
  if (value.includes('%')) {
    try { value = decodeURIComponent(value) } catch { /* keep original */ }
  }
  if (/^\/[A-Za-z]:[\\/]/.test(value)) value = value.slice(1)
  return value
}

export function opHasNonDriveColonPath(raw) {
  const trimmed = opvStr(raw)
  if (!trimmed || OP_NON_FS_SCHEME_RE.test(trimmed)) return false
  const value = opStripFileScheme(raw)
  if (!value) return false
  const rawSegs = value.replace(/\\/g, '/').split('/').filter(Boolean)
  for (let idx = 0; idx < rawSegs.length; idx += 1) {
    const seg = rawSegs[idx]
    if (seg.includes(':') && !(idx === 0 && /^[a-zA-Z]:$/.test(seg))) return true
  }
  return false
}

export function opHasTrailingDotOrSpaceSegment(raw) {
  const trimmed = opvStr(raw)
  if (!trimmed || OP_NON_FS_SCHEME_RE.test(trimmed)) return false
  const value = opStripFileScheme(raw)
  if (!value) return false
  const rawSegs = value.replace(/\\/g, '/').split('/').filter(Boolean)
  for (let idx = 0; idx < rawSegs.length; idx += 1) {
    const seg = rawSegs[idx]
    if (seg !== '.' && seg !== '..' && /[. ]$/.test(seg)) return true
  }
  return false
}

export function opClassifyPathSecurity(raw) {
  const trimmed = opvStr(raw)
  if (!trimmed || OP_NON_FS_SCHEME_RE.test(trimmed)) return ''
  const value = opStripFileScheme(raw)
  if (!value) return ''
  if (/[\x00-\x1f\x7f]/.test(value)) return 'control'
  if (/^(?:\\\\|\/\/)/.test(value) || /(?:^|[\\/])\.\.(?:[\\/]|$)/.test(value)) return 'traversal'
  if (opHasNonDriveColonPath(raw)) return 'ads'
  const cleanedForSensitive = value
    .replace(/\\/g, '/')
    .split('/')
    .map((seg) => (seg === '.' || seg === '..' ? seg : seg.replace(/[. ]+$/, '')))
    .join('/')
  if (OMNI_SENSITIVE_PATH_RE.test(value) || OMNI_SENSITIVE_PATH_RE.test(cleanedForSensitive)) return 'sensitive'
  if (opHasTrailingDotOrSpaceSegment(raw)) return 'obfuscated'
  return ''
}

export function normalizeOmniLocalPath(raw) {
  const rawStr = opRawPathStr(raw)
  if (!rawStr || rawStr.length > MAX_PATH) return ''
  if (OP_NON_FS_SCHEME_RE.test(rawStr.trim())) return ''
  const value = opStripFileScheme(rawStr)
  if (!value || value.length > MAX_PATH) return ''
  if (/[\x00-\x1f\x7f]/.test(value)) return ''
  if (/^(?:\\\\|\/\/)/.test(value) || /(?:^|[\\/])\.\.(?:[\\/]|$)/.test(value)) return ''
  if (opHasNonDriveColonPath(rawStr) || opHasTrailingDotOrSpaceSegment(rawStr)) return ''
  return /^(?:[A-Za-z]:[\\/]|\/(?!\/))/.test(value) ? value : ''
}

export function isSensitiveOmniPath(raw) {
  const trimmed = opvStr(raw)
  if (!trimmed || OP_NON_FS_SCHEME_RE.test(trimmed)) return false
  const value = opStripFileScheme(raw)
  if (!value || value.length > MAX_PATH) return false
  if (!/^(?:[A-Za-z]:[\\/]|\/(?!\/))/.test(value)) return false
  const cleanedForSensitive = value
    .replace(/\\/g, '/')
    .split('/')
    .map((seg) => (seg === '.' || seg === '..' ? seg : seg.replace(/[. ]+$/, '')))
    .join('/')
  return OMNI_SENSITIVE_PATH_RE.test(value) || OMNI_SENSITIVE_PATH_RE.test(cleanedForSensitive)
}

export function isSafeOmniPath(raw) {
  const value = normalizeOmniLocalPath(raw)
  return Boolean(value && !opClassifyPathSecurity(raw))
}

export function getOmniPreviewDescriptor(raw) {
  const value = normalizeOmniLocalPath(raw)
  if (!value || isSensitiveOmniPath(raw)) return null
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

function opExtractRawUri(node) {
  const nodes = [...new Set(parents(node))]
  let uri = ''
  for (const item of nodes) {
    uri ||= opPathAttr(item, ['data-file-path', 'data-file', 'data-uri', 'data-path', 'data-omni-file'])
  }
  if (!uri) {
    for (const item of nodes) {
      if (String(item.tagName || '').toUpperCase() === 'A') { uri = opPathAttr(item, ['href']); if (uri) break }
    }
  }
  return uri
}

export function extractOmniPreviewPayload(node, win = globalThis) {
  const nodes = [...new Set(parents(node))]
  let uri = ''
  let sessionId = ''
  let workspaceRoot = ''
  let sizeBytes = null
  let mimeType = ''
  for (const item of nodes) {
    uri ||= opPathAttr(item, ['data-file-path', 'data-file', 'data-uri', 'data-path', 'data-omni-file'])
    sessionId ||= opvAttr(item, ['data-session-id', 'data-cascade-session', 'data-conversation-id'])
    workspaceRoot ||= opPathAttr(item, ['data-workspace-root', 'data-cwd'])
    sizeBytes ??= parseByteSize(opvAttr(item, ['data-file-size', 'data-size-bytes', 'data-size']))
    mimeType ||= opvAttr(item, ['data-file-type', 'data-mime-type', 'type'])
  }
  if (!uri) {
    for (const item of nodes) {
      if (String(item.tagName || '').toUpperCase() === 'A') { uri = opPathAttr(item, ['href']); if (uri) break }
    }
  }
  const bridge = win?.__agPrismHostLsBridge || win?.__dshPrismHostLsBridge || win?.__dshHostLsBridge
  if (bridge && typeof bridge.readWorkspaceRoot === 'function' && !workspaceRoot) {
    try { workspaceRoot = opRawPathStr(bridge.readWorkspaceRoot()) } catch { /* optional host metadata */ }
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
  const blockReason = payload?.uri ? opClassifyPathSecurity(payload.uri) : ''
  if (blockReason) {
    const err = new Error('omniPreviewUnavailable')
    err.code = 'omniPreviewSecurityBlocked'
    err.reason = blockReason
    throw err
  }
  if (!provider || !payload?.sessionId || !isOmniPreviewablePath(payload.uri, payload) || (payload.sizeBytes != null && parseByteSize(payload.sizeBytes) === null)) throw new Error('omniPreviewUnavailable')
  const scope = { sessionId: String(payload.sessionId) }
  if (payload.workspaceRoot && isSafeOmniPath(payload.workspaceRoot)) scope.cwd = payload.workspaceRoot
  provider.target.openFile(scope, payload.uri)
  return true
}

/**
 * Pure RFC-4180 CSV/TSV parser (bounded to 300 rows x 40 cols).
 */
export function omniParseCsv(text, delimiter = ',') {
  const src = String(text || '').replace(/\r\n?/g, '\n').trim()
  if (!src) return { headers: [], rows: [] }
  const delim = delimiter || (src.includes('\t') && !src.includes(',') ? '\t' : ',')
  const records = []
  let row = []
  let cell = ''
  let inQuotes = false
  for (let i = 0; i < src.length && records.length < 301; i += 1) {
    const ch = src[i]
    if (inQuotes) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i += 1 }
      else if (ch === '"') inQuotes = false
      else cell += ch
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === delim) {
      if (row.length < 40) row.push(cell.trim())
      cell = ''
    } else if (ch === '\n') {
      if (row.length < 40) row.push(cell.trim())
      if (row.some((c) => c.length > 0)) records.push(row)
      row = []
      cell = ''
    } else {
      cell += ch
    }
  }
  if (row.length < 40) row.push(cell.trim())
  if (row.some((c) => c.length > 0) && records.length < 301) records.push(row)
  if (!records.length) return { headers: [], rows: [] }
  return { headers: records[0], rows: records.slice(1) }
}

/**
 * Classifies rendered code block text into an interactive Omni Workbench mode.
 */
export function omniClassifyCodeContent(langHint, text) {
  const raw = String(text || '').trim()
  if (raw.length < 16 || raw.length > 220_000) return ''
  const lang = String(langHint || '').trim().toLowerCase()
  if (lang === 'svg' || (/^<svg\b[\s\S]*<\/svg>$/i.test(raw) && !/<script\b/i.test(raw))) return 'svg'
  if (lang === 'json' || lang === 'jsonc' || ((raw.startsWith('{') && raw.endsWith('}')) || (raw.startsWith('[') && raw.endsWith(']')))) {
    try {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') return 'json'
    } catch { /* not strict JSON */ }
  }
  if (lang === 'csv' || lang === 'tsv') {
    const parsed = omniParseCsv(raw, lang === 'tsv' ? '\t' : ',')
    if (parsed.headers.length >= 2 && parsed.rows.length >= 1) return lang
  }
  if (lang === 'md' || lang === 'markdown') return 'markdown'
  return ''
}

export function omniBuildJsonTree(doc, value, keyLabel = '', depth = 0) {
  if (depth > 8) {
    const leaf = doc.createElement('div')
    leaf.className = 'op-omni-jleaf'
    leaf.textContent = `${keyLabel ? `${keyLabel}: ` : ''}[…]`
    return leaf
  }
  if (value !== null && typeof value === 'object') {
    const isArr = Array.isArray(value)
    const entries = isArr ? value.map((v, i) => [String(i), v]) : Object.entries(value)
    const details = doc.createElement('details')
    details.className = 'op-omni-jnode'
    if (depth < 2) details.open = true
    const summary = doc.createElement('summary')
    summary.className = 'op-omni-jsum'
    summary.textContent = `${keyLabel ? `${keyLabel}: ` : ''}${isArr ? `Array(${entries.length})` : `Object(${entries.length})`}`
    details.appendChild(summary)
    const body = doc.createElement('div')
    body.className = 'op-omni-jchildren'
    const lim = Math.min(entries.length, 80)
    for (let i = 0; i < lim; i += 1) {
      body.appendChild(omniBuildJsonTree(doc, entries[i][1], entries[i][0], depth + 1))
    }
    if (entries.length > lim) {
      const more = doc.createElement('div')
      more.className = 'op-omni-jmore'
      more.textContent = `… +${entries.length - lim} more`
      body.appendChild(more)
    }
    details.appendChild(body)
    return details
  }
  const row = doc.createElement('div')
  row.className = 'op-omni-jleaf'
  if (keyLabel) {
    const k = doc.createElement('span')
    k.className = 'op-omni-jkey'
    k.textContent = `${keyLabel}: `
    row.appendChild(k)
  }
  const v = doc.createElement('span')
  const t = value === null ? 'null' : typeof value
  v.className = `op-omni-jval is-${t}`
  v.textContent = t === 'string' ? JSON.stringify(value) : String(value)
  row.appendChild(v)
  return row
}

function omniRenderMarkdownDom(doc, text) {
  const wrap = doc.createElement('div')
  wrap.className = 'op-omni-md'
  const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n')
  let inCode = false
  let codeBuf = []
  const flushCode = () => {
    if (!codeBuf.length) return
    const pre = doc.createElement('pre')
    pre.className = 'op-omni-md-code'
    pre.textContent = codeBuf.join('\n')
    wrap.appendChild(pre)
    codeBuf = []
  }
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]
    if (/^```/.test(line.trim())) {
      if (inCode) flushCode()
      inCode = !inCode
      continue
    }
    if (inCode) { codeBuf.push(line); continue }
    const hm = /^(#{1,4})\s+(.+)$/.exec(line)
    if (hm) {
      const h = doc.createElement(`h${Math.min(4, hm[1].length)}`)
      h.textContent = hm[2]
      wrap.appendChild(h)
    } else if (/^>\s?/.test(line)) {
      const bq = doc.createElement('blockquote')
      bq.textContent = line.replace(/^>\s?/, '')
      wrap.appendChild(bq)
    } else if (/^[-*+]\s+/.test(line)) {
      const li = doc.createElement('div')
      li.className = 'op-omni-md-li'
      li.textContent = `• ${line.replace(/^[-*+]\s+/, '')}`
      wrap.appendChild(li)
    } else if (line.trim()) {
      const p = doc.createElement('p')
      p.textContent = line
      wrap.appendChild(p)
    }
  }
  flushCode()
  return wrap
}

function omniBuildZoomViewport(doc, imgSrc, alt) {
  const stage = doc.createElement('div')
  stage.className = 'op-omni-zoom-stage'
  const bar = doc.createElement('div')
  bar.className = 'op-omni-zoom-bar'
  let scale = 1
  let tx = 0
  let ty = 0
  const img = doc.createElement('img')
  img.className = 'op-omni-zoom-img'
  img.src = imgSrc
  img.alt = alt || ''
  img.draggable = false
  const pctLabel = doc.createElement('span')
  pctLabel.className = 'op-omni-zoom-pct'
  const apply = () => {
    img.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0) scale(${scale.toFixed(2)})`
    const focused = doc.activeElement
    zoomOut.disabled = scale <= 0.25
    zoomIn.disabled = scale >= 5
    if ((focused === zoomOut || focused === zoomIn) && focused.disabled) reset.focus({ preventScroll: true })
    pctLabel.textContent = `${Math.round(scale * 100)}%`
  }
  const mkBtn = (txt, fn) => {
    const b = doc.createElement('button')
    b.type = 'button'
    b.className = 'op-omni-wb-btn'
    b.textContent = txt
    b.addEventListener('click', fn)
    return b
  }
  const zoomOut = mkBtn('−', () => { scale = Math.max(0.25, scale - 0.25); apply() })
  const zoomIn = mkBtn('+', () => { scale = Math.min(5, scale + 0.25); apply() })
  const reset = mkBtn('1:1', () => { scale = 1; tx = 0; ty = 0; apply() })
  bar.append(zoomOut, pctLabel, zoomIn, reset)
  const canvas = doc.createElement('div')
  canvas.className = 'op-omni-zoom-canvas'
  canvas.appendChild(img)
  canvas.addEventListener('wheel', (ev) => {
    ev.preventDefault()
    const delta = ev.deltaY > 0 ? -0.15 : 0.15
    scale = Math.max(0.25, Math.min(5, scale + delta))
    apply()
  }, { passive: false })
  let dragging = false
  let sx = 0
  let sy = 0
  canvas.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0) return
    dragging = true
    sx = ev.clientX - tx
    sy = ev.clientY - ty
  })
  canvas.addEventListener('pointermove', (ev) => {
    if (!dragging) return
    tx = ev.clientX - sx
    ty = ev.clientY - sy
    apply()
  })
  const stopDrag = () => { dragging = false }
  canvas.addEventListener('pointerup', stopDrag)
  canvas.addEventListener('pointercancel', stopDrag)
  canvas.addEventListener('pointerleave', stopDrag)
  apply()
  stage.append(bar, canvas)
  return stage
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
  let modalEl = null
  let returnFocus = null
  let copyTimer = null
  let toastEl = null
  let toastTimer = null
  let toastHideTimer = null
  const mounted = new Map()
  const boundWbBtns = new Map()
  const translate = () => createTranslator(store?.get?.().language || 'auto').t
  const isZhLocale = () => {
    const lang = store?.get?.()?.language || 'auto'
    if (lang === 'zh') return true
    return String(createTranslator(lang).locale || '').startsWith('zh')
  }

  const hideToast = () => {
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
    doc.getElementById?.(OP_TOAST_ID)?.remove?.()
  }

  const showToast = (anchorEl, message, reason = 'missing') => {
    if (destroyed || !message || !doc?.body || typeof doc.createElement !== 'function') return
    hideToast()
    try {
      const el = doc.createElement('div')
      el.id = OP_TOAST_ID
      el.setAttribute('role', 'status')
      el.setAttribute('aria-live', 'polite')
      el.setAttribute('data-reason', reason)
      el.textContent = message
      el.style.position = 'fixed'
      el.style.zIndex = '2147483640'
      el.style.pointerEvents = 'none'
      doc.body.appendChild(el)
      toastEl = el
      const vw = Number(win?.innerWidth) || 1280
      const vh = Number(win?.innerHeight) || 800
      const rect = typeof anchorEl?.getBoundingClientRect === 'function' ? anchorEl.getBoundingClientRect() : null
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
            if (toastEl === el) hideToast()
          }, 180)
        }
      }, 2200)
    } catch { /* optional toast */ }
  }

  const closeModal = () => {
    clearTimeout(copyTimer)
    const restore = modalEl && (modalEl.contains(doc.activeElement) || doc.activeElement === doc.body)
    const opener = returnFocus
    returnFocus = null
    modalEl?.remove()
    modalEl = null
    doc.getElementById?.(OMNI_MODAL_ID)?.remove?.()
    if (restore && opener?.isConnected) opener.focus?.({ preventScroll: true })
  }

  const openWorkbench = ({ kind, title, text = '', imgSrc = '' }) => {
    if (!doc.body || destroyed || !isActive()) return
    closeModal()
    returnFocus = doc.activeElement
    const t = translate()
    const backdrop = doc.createElement('div')
    backdrop.id = OMNI_MODAL_ID
    backdrop.className = 'op-omni-modal-backdrop'
    backdrop.addEventListener('click', (ev) => { if (ev.target === backdrop) closeModal() })

    const dialog = doc.createElement('div')
    dialog.className = 'op-omni-modal'
    dialog.setAttribute('role', 'dialog')
    dialog.setAttribute('aria-modal', 'true')

    const head = doc.createElement('div')
    head.className = 'op-omni-modal-head'
    const titleEl = doc.createElement('strong')
    titleEl.className = 'op-omni-modal-title'
    titleEl.textContent = title || `${t('omniWorkbenchTitle')} · ${String(kind).toUpperCase()}`
    titleEl.title = titleEl.textContent
    dialog.setAttribute('aria-label', titleEl.textContent)
    const headActions = doc.createElement('div')
    headActions.className = 'op-omni-modal-actions'
    if (text) {
      const copyBtn = doc.createElement('button')
      copyBtn.type = 'button'
      copyBtn.className = 'op-omni-wb-btn'
      copyBtn.textContent = t('sideStageCopy')
      copyBtn.setAttribute('aria-live', 'polite')
      copyBtn.disabled = typeof win?.navigator?.clipboard?.writeText !== 'function'
      copyBtn.addEventListener('click', async () => {
        if (copyBtn.disabled || copyBtn.hasAttribute('aria-busy')) return
        clearTimeout(copyTimer)
        copyBtn.setAttribute('aria-busy', 'true')
        let label
        try {
          await win.navigator.clipboard.writeText(text)
          label = t('inlineDiffCopied')
        } catch { label = t('annCopyFailed') }
        if (!copyBtn.isConnected) return
        copyBtn.removeAttribute('aria-busy')
        copyBtn.textContent = label
        copyTimer = setTimeout(() => { copyBtn.textContent = t('sideStageCopy') }, 1200)
      })
      headActions.appendChild(copyBtn)
    }
    const closeBtn = doc.createElement('button')
    closeBtn.type = 'button'
    closeBtn.className = 'op-omni-wb-btn'
    closeBtn.textContent = t('btnClose')
    closeBtn.addEventListener('click', closeModal)
    headActions.appendChild(closeBtn)
    head.append(titleEl, headActions)

    const body = doc.createElement('div')
    body.className = 'op-omni-modal-body'
    if (kind !== 'csv' && kind !== 'tsv') body.tabIndex = 0

    if (kind === 'json') {
      try {
        const parsed = JSON.parse(text)
        const treeWrap = doc.createElement('div')
        treeWrap.className = 'op-omni-json-tree'
        treeWrap.appendChild(omniBuildJsonTree(doc, parsed))
        body.appendChild(treeWrap)
      } catch {
        const pre = doc.createElement('pre')
        pre.textContent = text
        body.appendChild(pre)
      }
    } else if (kind === 'csv' || kind === 'tsv') {
      const parsed = omniParseCsv(text, kind === 'tsv' ? '\t' : ',')
      const filterInput = doc.createElement('input')
      filterInput.type = 'text'
      filterInput.className = 'op-omni-table-filter'
      filterInput.placeholder = t('omniTableFilter')
      filterInput.setAttribute('aria-label', filterInput.placeholder)
      const tableWrap = doc.createElement('div')
      tableWrap.className = 'op-omni-table-wrap'
      tableWrap.tabIndex = 0
      const renderTable = (q) => {
        while (tableWrap.firstChild) tableWrap.removeChild(tableWrap.firstChild)
        const needle = String(q || '').trim().toLowerCase()
        const table = doc.createElement('table')
        table.className = 'op-omni-table'
        const thead = doc.createElement('thead')
        const htr = doc.createElement('tr')
        for (const h of parsed.headers) {
          const th = doc.createElement('th')
          th.textContent = h
          htr.appendChild(th)
        }
        thead.appendChild(htr)
        const tbody = doc.createElement('tbody')
        for (const r of parsed.rows) {
          if (needle && !r.some((c) => c.toLowerCase().includes(needle))) continue
          const tr = doc.createElement('tr')
          for (let c = 0; c < parsed.headers.length; c += 1) {
            const td = doc.createElement('td')
            td.textContent = r[c] ?? ''
            tr.appendChild(td)
          }
          tbody.appendChild(tr)
        }
        table.append(thead, tbody)
        tableWrap.appendChild(table)
      }
      filterInput.addEventListener('input', () => renderTable(filterInput.value))
      renderTable('')
      body.append(filterInput, tableWrap)
    } else if (kind === 'svg') {
      const safeSvg = String(text || '').replace(/<script[\s\S]*?<\/script>/gi, '')
      const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(safeSvg)}`
      body.appendChild(omniBuildZoomViewport(doc, dataUrl, title || 'SVG'))
    } else if (kind === 'image' && imgSrc) {
      body.appendChild(omniBuildZoomViewport(doc, imgSrc, title || 'Image'))
    } else {
      body.appendChild(omniRenderMarkdownDom(doc, text))
    }

    dialog.append(head, body)
    backdrop.appendChild(dialog)
    doc.body.appendChild(backdrop)
    modalEl = backdrop
    const initial = body.querySelector('.op-omni-table-filter') || closeBtn
    initial.focus({ preventScroll: true })
  }

  const onKeyDown = (ev) => {
    if (!modalEl?.isConnected || ev.defaultPrevented || ev.isComposing || ev.keyCode === 229) return
    const active = doc.activeElement
    if (active !== doc.body && !modalEl.contains(active)) return
    if (ev.key === 'Escape') {
      ev.preventDefault()
      ev.stopPropagation()
      closeModal()
      return
    }
    if (ev.key !== 'Tab' || ev.altKey || ev.metaKey || ev.ctrlKey) return
    // A closed JSON branch keeps its summary but hides every nested summary.
    const stops = Array.from(modalEl.querySelectorAll('button, input, summary, [tabindex="0"]'))
      .filter(el => !el.matches(':disabled, [tabindex="-1"]') && !el.closest('[hidden], [inert], details:not([open]) > :not(summary)'))
    const first = stops[0]
    const last = stops[stops.length - 1]
    if (!first || (active !== doc.body && active !== (ev.shiftKey ? first : last))) return
    ev.preventDefault()
    ev.stopPropagation()
    const next = ev.shiftKey ? last : first
    next.focus()
  }

  const releasePreview = (entry) => {
    clearTimeout(entry.resetTimer)
    entry.button.remove()
  }

  const cleanup = () => {
    closeModal()
    hideToast()
    for (const entry of mounted.values()) releasePreview(entry)
    try {
      for (const node of doc.querySelectorAll(`[${OMNI_OWN_BUTTON}="1"], [${OMNI_WB_BTN_ATTR}="1"]`)) node.remove()
      for (const pre of doc.querySelectorAll(`[${OMNI_WB_BOUND_ATTR}]`)) pre.removeAttribute(OMNI_WB_BOUND_ATTR)
    } catch { /* optional DOM */ }
    mounted.clear()
    boundWbBtns.clear()
  }

  const fileRow = (node) => {
    const rawRow = node.closest?.('[data-ag-tool-row="1"], [data-presented-file], [data-file-row], [data-omni-file]') || node.parentElement
    return String(rawRow?.tagName || '').toUpperCase() === 'A' ? rawRow.parentElement : rawRow
  }

  const attachNative = (node, liveRows) => {
    if (!node || node.closest?.(`[${OMNI_OWN_BUTTON}="1"]`)) return
    const row = fileRow(node)
    if (!row || liveRows.has(row)) return
    const payload = extractOmniPreviewPayload(node, win)
    if (!payload.sessionId || !isOmniPreviewablePath(payload.uri, payload)) return
    liveRows.add(row)
    const previous = mounted.get(row)
    if (previous?.node === node && previous.button.parentElement === row && previous.uri === payload.uri) return
    if (previous) releasePreview(previous)
    const button = doc.createElement('button')
    const entry = { node, button, uri: payload.uri, resetTimer: null }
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
      if (destroyed || !isActive() || !button.isConnected || button.parentElement !== row ||
          !node.isConnected || !node.matches(FILE_SELECTOR) || fileRow(node) !== row) return
      clearTimeout(entry.resetTimer)
      const rawUri = opExtractRawUri(node)
      const blockReason = opClassifyPathSecurity(rawUri)
      if (blockReason) {
        const msg = isZhLocale() ? '安全策略已拦截该路径' : 'Blocked by security policy'
        button.dataset.previewState = 'blocked'
        button.textContent = msg
        showToast(button, msg, 'blocked')
        entry.resetTimer = setTimeout(() => {
          if (!button.isConnected) return
          button.textContent = translate()('omniPreviewOpen')
          delete button.dataset.previewState
        }, 1800)
        return
      }
      try {
        // A virtualized row may change between a scan and the actual click.
        openOmniPreview(findOmniPreviewProvider(get), extractOmniPreviewPayload(node, win))
        hideToast()
        button.dataset.previewState = 'opened'
        button.textContent = translate()('omniPreviewOpened')
        entry.resetTimer = setTimeout(() => {
          if (!button.isConnected) return
          button.textContent = translate()('omniPreviewOpen')
          delete button.dataset.previewState
        }, 900)
      } catch (err) {
        const errMsg = String(err?.code || err?.message || '')
        const isNotFound = /enoent|not[ _-]?found|no such file|missing/i.test(errMsg)
        if (err?.code === 'omniPreviewSecurityBlocked') {
          const msg = isZhLocale() ? '安全策略已拦截该路径' : 'Blocked by security policy'
          button.dataset.previewState = 'blocked'
          button.textContent = msg
          showToast(button, msg, 'blocked')
          entry.resetTimer = setTimeout(() => {
            if (!button.isConnected) return
            button.textContent = translate()('omniPreviewOpen')
            delete button.dataset.previewState
          }, 1800)
        } else if (isNotFound) {
          const zh = isZhLocale()
          const label = (rawUri.replace(/\\/g, '/').split('/').pop() || '').trim()
          const msg = zh
            ? (label ? `未找到文件：${label}` : '未找到文件')
            : (label ? `File not found: ${label}` : 'File not found')
          button.dataset.previewState = 'missing'
          button.textContent = zh ? '未找到文件' : 'File not found'
          showToast(button, msg, 'missing')
          entry.resetTimer = setTimeout(() => {
            if (!button.isConnected) return
            button.textContent = translate()('omniPreviewOpen')
            delete button.dataset.previewState
          }, 1800)
        } else {
          button.textContent = translate()('omniPreviewFailed')
          delete button.dataset.previewState
        }
      }
    })
    row.appendChild(button)
    mounted.set(row, entry)
  }

  const negClassifyCache = new WeakMap() // preEl -> { cls, len } for non-workbench blocks
  const LANG_HINT_RE = /language-([a-z0-9_-]+)/i

  const attachWorkbenchTriggers = () => {
    const livePres = new Set()
    const pres = doc.querySelectorAll('pre')
    for (let i = 0; i < pres.length; i += 1) {
      const pre = pres[i]
      if (!pre || pre.closest?.(`#${OMNI_MODAL_ID}, #dsh-prism-studio-host, [data-dsh-prism-inline-diff-panel="1"]`)) continue
      // Skip code blocks inside actively streaming containers so partial chunks aren't prematurely bound
      if (pre.closest?.('[data-streaming]:not([data-streaming="false"]):not([data-streaming="0"])')) continue
      const host = pre.parentElement
      if (!host) continue
      const code = pre.querySelector?.('code') || pre
      const cls = String(code.className || pre.className || '')
      const rawText = String(code.textContent || '')
      const textHead = rawText.slice(0, 96)
      const textTail = rawText.length > 96 ? rawText.slice(-64) : ''
      const existing = boundWbBtns.get(pre)
      if (
        pre.getAttribute?.(OMNI_WB_BOUND_ATTR) === '1'
        && existing?.btn?.isConnected
        && existing.cls === cls
        && existing.len === rawText.length
        && existing.head === textHead
        && existing.tail === textTail
      ) {
        livePres.add(pre)
        continue
      }
      if (existing?.btn) {
        try { existing.btn.remove() } catch { /* ignore */ }
        boundWbBtns.delete(pre)
        try { pre.removeAttribute?.(OMNI_WB_BOUND_ATTR) } catch { /* ignore */ }
      }
      const cachedNeg = negClassifyCache.get(pre)
      if (cachedNeg && cachedNeg.cls === cls && cachedNeg.len === rawText.length && cachedNeg.head === textHead && cachedNeg.tail === textTail) continue
      const lm = LANG_HINT_RE.exec(cls)
      const langHint = lm ? lm[1] : ''
      const kind = omniClassifyCodeContent(langHint, rawText)
      if (!kind) {
        negClassifyCache.set(pre, { cls, len: rawText.length, head: textHead, tail: textTail })
        continue
      }
      negClassifyCache.delete(pre)
      const btn = doc.createElement('button')
      btn.type = 'button'
      btn.className = 'op-omni-preview-btn op-omni-wb-trigger'
      btn.setAttribute(OMNI_WB_BTN_ATTR, '1')
      btn.setAttribute('aria-haspopup', 'dialog')
      btn.dataset.previewKind = kind
      btn.textContent = `${translate()('omniWorkbenchOpen')} · ${kind.toUpperCase()}`
      btn.addEventListener('click', (ev) => {
        ev.preventDefault()
        ev.stopPropagation()
        if (destroyed || !isActive() || !btn.isConnected || !pre.isConnected) return
        const liveCode = pre.querySelector?.('code') || pre
        const liveCls = String(liveCode.className || pre.className || '')
        const liveLm = LANG_HINT_RE.exec(liveCls)
        const liveLangHint = liveLm ? liveLm[1] : langHint
        const liveText = String(liveCode.textContent || '')
        const liveKind = omniClassifyCodeContent(liveLangHint, liveText) || kind
        openWorkbench({
          kind: liveKind,
          title: `${translate()('omniWorkbenchTitle')} · ${liveKind.toUpperCase()}`,
          text: liveText,
        })
      })
      let banner = null
      const prevSib = pre.previousElementSibling
      if (prevSib && (prevSib.matches?.('[data-code-block-banner], .op-code-fold-bar') || prevSib.getAttribute?.('data-code-block-banner') !== null)) {
        banner = prevSib
      } else {
        const hostPres = host.querySelectorAll?.('pre')
        if (hostPres && hostPres.length === 1) {
          banner = host.querySelector?.('[data-code-block-banner], .op-code-fold-bar') || null
        }
      }
      if (banner && typeof banner.appendChild === 'function') banner.appendChild(btn)
      else if (typeof host.insertBefore === 'function') host.insertBefore(btn, pre)
      pre.setAttribute?.(OMNI_WB_BOUND_ATTR, '1')
      boundWbBtns.set(pre, { btn, cls, len: rawText.length, head: textHead, tail: textTail, kind })
      livePres.add(pre)
    }
    for (const [pre, entry] of boundWbBtns) {
      if (!livePres.has(pre) || !pre.isConnected) {
        try { entry.btn?.remove?.() } catch { /* ignore */ }
        try { if (pre.isConnected) pre.removeAttribute?.(OMNI_WB_BOUND_ATTR) } catch { /* ignore */ }
        boundWbBtns.delete(pre)
      }
    }
  }

  let observing = false
  const isActive = () => store?.get?.().omniPreview !== false && store?.get?.().enabled !== false
  const stopObserving = () => {
    if (timer !== null) { clearTimeout(timer); timer = null }
    if (observer && observing) {
      try { observer.disconnect() } catch { /* ignore */ }
      observing = false
    }
  }
  const startObserving = () => {
    if (destroyed || observing || typeof MutationObserver !== 'function') return
    const target = doc.body || doc.documentElement
    if (!target) return
    try {
      if (!observer) {
        observer = new MutationObserver((records) => {
          if (destroyed) return
          const isOwn = (n) => Boolean(
            n && (
              n.getAttribute?.(OMNI_OWN_BUTTON) === '1'
              || n.getAttribute?.(OMNI_WB_BTN_ATTR) === '1'
              || n.id === OMNI_MODAL_ID
              || n.id === OP_TOAST_ID
              || n.closest?.(`#${OMNI_MODAL_ID}`)
            )
          )
          const mayBeRelevant = (n) => {
            if (!n || n.nodeType !== 1) return false
            if (isOwn(n)) return false
            // Inline `<code>` outside `<pre>` is never an Omni code/file workbench target
            if (n.tagName === 'CODE') return Boolean(n.closest?.('pre'))
            if (n.tagName === 'PRE' || n.matches?.(FILE_SELECTOR) || n.matches?.('[data-code-block-banner]')) return true
            if (n.childElementCount > 0 && (n.querySelector?.('pre, [data-code-block-banner]') || n.querySelector?.(FILE_SELECTOR))) return true
            return false
          }
          for (let i = 0; i < records.length; i += 1) {
            const r = records[i]
            if (isOwn(r?.target)) continue
            if (r?.type === 'attributes') { schedule(); break }
            const added = r?.addedNodes
            const removed = r?.removedNodes
            let hit = false
            if (added) {
              for (let j = 0; j < added.length; j += 1) {
                if (mayBeRelevant(added[j])) { hit = true; break }
              }
            }
            if (!hit && removed && (mounted.size > 0 || boundWbBtns.size > 0)) {
              for (let j = 0; j < removed.length; j += 1) {
                const n = removed[j]
                if (!n || n.nodeType !== 1) continue
                if (mounted.size > 0 && !isOwn(n)) { hit = true; break }
                if (boundWbBtns.size > 0 && (n.getAttribute?.(OMNI_WB_BTN_ATTR) === '1' || n.matches?.('[data-code-block-banner]'))) {
                  hit = true
                  break
                }
              }
            }
            if (!hit && r?.target?.nodeType === 1 && (r.target.tagName === 'PRE' || r.target.closest?.('pre'))) {
              hit = true
            }
            if (hit) { schedule(); break }
          }
        })
      }
      observer.observe(target, { childList: true, subtree: true, attributes: true, attributeFilter: [
        'data-streaming', 'data-file-path', 'data-file', 'data-uri', 'data-path', 'data-omni-file',
        'data-presented-file', 'data-file-row', 'data-file-type', 'data-mime-type',
        'href', 'data-session-id', 'data-cascade-session', 'data-conversation-id', 'data-file-size', 'data-size-bytes', 'data-size',
      ] })
      observing = true
    } catch { observer = null; observing = false }
  }
  const scan = () => {
    if (destroyed) return
    if (!isActive()) { stopObserving(); cleanup(); return }
    startObserving()
    const liveRows = new Set()
    if (findOmniPreviewProvider(get)) {
      try { for (const node of doc.querySelectorAll(FILE_SELECTOR)) attachNative(node, liveRows) } catch { /* host DOM may be transient */ }
    }
    for (const [row, entry] of mounted) {
      if (liveRows.has(row)) continue
      releasePreview(entry)
      mounted.delete(row)
    }
    try { attachWorkbenchTriggers() } catch { /* optional DOM */ }
  }
  const schedule = () => {
    if (destroyed || !isActive()) { stopObserving(); cleanup(); return }
    if (timer === null) timer = setTimeout(() => { timer = null; scan() }, 140)
  }
  const syncMode = () => {
    if (destroyed) return
    if (!isActive()) { stopObserving(); cleanup(); return }
    startObserving()
    schedule()
  }
  doc.addEventListener?.('keydown', onKeyDown)
  const unsub = store?.subscribe?.(syncMode)
  syncMode()
  return {
    scan,
    openWorkbench,
    dispose() {
      if (destroyed) return
      destroyed = true
      stopObserving()
      observer = null
      doc.removeEventListener?.('keydown', onKeyDown)
      try { unsub?.() } catch { /* ignore */ }
      cleanup()
    },
    getDebugState: () => ({ destroyed, observing, mountedButtons: doc.querySelectorAll?.(`[${OMNI_OWN_BUTTON}="1"]`).length || 0 }),
  }
}
