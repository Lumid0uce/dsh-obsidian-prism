/**
 * Wallpaper Engine Zone UI for Prism Studio (`dsh-obsidian-prism`).
 *
 * Pure DOM implementation (no raw HTML injection, zero runtime dependencies):
 * - Steam Workshop 431960 directory detection, authorization, and scanning
 * - Lightweight Engine Pack (DLC) download, local ZIP import, and uninstall
 * - Scanned Workshop gallery with type filters, search, video apply (no DLC),
 *   live scene launch/stop, video baking, and baked playback
 * - Dynamic native Wallpaper Engine scene properties editor with safe condition
 *   evaluation, 0..1 RGB <-> #rrggbb color conversion, and 180ms debounced live apply
 * - 100% lossless teardown on `dispose()` (timers, AbortControllers, listeners, object URLs)
 */

const WEUI_API_BASE = '/api/dsh-obsidian-prism/we'
const WEUI_PROPS_DEBOUNCE_MS = 180
const WEUI_HIGHLIGHT_MS = 1800
const WEUI_FORBIDDEN_KEYS = Object.freeze({ __proto__: true, constructor: true, prototype: true })
const WEUI_FILTER_DEFS = Object.freeze([
  ['all', 'weFilterAll'],
  ['video', 'weFilterVideo'],
  ['scene', 'weFilterScene'],
  ['web', 'weFilterWeb'],
])

function weuiStripMarkup(raw) {
  return String(raw == null ? '' : raw).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function weuiFormatMsg(template, vars) {
  let out = String(template || '')
  if (!vars || typeof vars !== 'object') return out
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{${k}}`, String(v ?? ''))
  }
  return out
}

function weuiTokenizeCondition(expr) {
  const tokens = []
  let i = 0
  const n = expr.length
  while (i < n) {
    const ch = expr[i]
    if (/\s/.test(ch)) { i += 1; continue }
    const three = expr.slice(i, i + 3)
    if (three === '===' || three === '!==') {
      tokens.push({ type: 'op', value: three })
      i += 3
      continue
    }
    const two = expr.slice(i, i + 2)
    if (two === '&&' || two === '||' || two === '==' || two === '!=' || two === '<=' || two === '>=') {
      tokens.push({ type: 'op', value: two })
      i += 2
      continue
    }
    if (ch === '!' || ch === '<' || ch === '>' || ch === '(' || ch === ')' || ch === '+' || ch === '-') {
      tokens.push({ type: ch === '(' || ch === ')' ? 'paren' : 'op', value: ch })
      i += 1
      continue
    }
    if (ch === '"' || ch === "'") {
      const quote = ch
      let j = i + 1
      let str = ''
      let closed = false
      while (j < n) {
        const c = expr[j]
        if (c === '\\' && j + 1 < n) {
          str += expr[j + 1]
          j += 2
          continue
        }
        if (c === quote) {
          closed = true
          j += 1
          break
        }
        str += c
        j += 1
      }
      if (!closed) return null
      tokens.push({ type: 'str', value: str })
      i = j
      continue
    }
    if (/[0-9]/.test(ch) || (ch === '.' && i + 1 < n && /[0-9]/.test(expr[i + 1]))) {
      let j = i
      let dots = 0
      while (j < n && (/[0-9]/.test(expr[j]) || expr[j] === '.')) {
        if (expr[j] === '.') {
          dots += 1
          if (dots > 1) return null
        }
        j += 1
      }
      const num = Number(expr.slice(i, j))
      if (!Number.isFinite(num)) return null
      tokens.push({ type: 'num', value: num })
      i = j
      continue
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i + 1
      while (j < n && /[A-Za-z0-9_$.]/.test(expr[j])) j += 1
      const raw = expr.slice(i, j)
      if (raw === 'true') tokens.push({ type: 'bool', value: true })
      else if (raw === 'false') tokens.push({ type: 'bool', value: false })
      else if (raw === 'null') tokens.push({ type: 'null', value: null })
      else if (raw === 'undefined') tokens.push({ type: 'undef', value: undefined })
      else tokens.push({ type: 'ident', value: raw })
      i = j
      continue
    }
    return null
  }
  return tokens
}

function weuiResolveCondIdent(rawName, values) {
  if (!values || typeof values !== 'object') return undefined
  const parts = String(rawName || '').split('.')
  if (!parts.length) return undefined
  const baseKey = parts[0]
  if (!baseKey || Object.prototype.hasOwnProperty.call(WEUI_FORBIDDEN_KEYS, baseKey)) return undefined
  if (parts.length > 2) return undefined
  if (parts.length === 2 && parts[1] !== 'value') return undefined
  if (!Object.prototype.hasOwnProperty.call(values, baseKey)) return undefined
  const val = values[baseKey]
  if (val && typeof val === 'object' && !Array.isArray(val) && Object.prototype.hasOwnProperty.call(val, 'value')) {
    return val.value
  }
  return val
}

function weuiLooseEqual(a, b) {
  if (a === b) return true
  if ((a === null || a === undefined) && (b === null || b === undefined)) return true
  if (a === null || a === undefined || b === null || b === undefined) return false
  if (typeof a === 'boolean' || typeof b === 'boolean') {
    const toBool = (v) => {
      if (typeof v === 'boolean') return v
      if (typeof v === 'number') return v === 1 ? true : (v === 0 ? false : null)
      if (typeof v === 'string') {
        const s = v.trim().toLowerCase()
        if (s === 'true' || s === '1') return true
        if (s === 'false' || s === '0') return false
      }
      return null
    }
    const ba = toBool(a)
    const bb = toBool(b)
    return ba !== null && bb !== null && ba === bb
  }
  if (typeof a === 'number' || typeof b === 'number') {
    if (typeof a === 'string' && a.trim() === '') return false
    if (typeof b === 'string' && b.trim() === '') return false
    const na = Number(a)
    const nb = Number(b)
    return Number.isFinite(na) && Number.isFinite(nb) && na === nb
  }
  return String(a) === String(b)
}

function weuiToBool(val) {
  if (typeof val === 'boolean') return val
  if (typeof val === 'string') {
    const s = val.trim().toLowerCase()
    if (s === '' || s === 'false' || s === '0') return false
    return true
  }
  return Boolean(val)
}

/**
 * Safely evaluates Wallpaper Engine `project.json` property `condition` strings
 * without `eval` or `Function`. Invalid or empty expressions fail open (`true`).
 */
export function weuiEvalCondition(expr, values = {}) {
  if (expr === null || expr === undefined) return true
  if (typeof expr !== 'string') return true
  const trimmed = expr.trim()
  if (!trimmed) return true

  const tokens = weuiTokenizeCondition(trimmed)
  if (!tokens || !tokens.length) return true

  let pos = 0
  let failed = false
  const peek = () => tokens[pos] || null
  const consume = () => tokens[pos++]

  const parsePrimary = () => {
    const tok = peek()
    if (!tok) { failed = true; return undefined }
    if (tok.type === 'paren' && tok.value === '(') {
      consume()
      const val = parseOr()
      const close = peek()
      if (!close || close.type !== 'paren' || close.value !== ')') {
        failed = true
        return undefined
      }
      consume()
      return val
    }
    if (tok.type === 'bool' || tok.type === 'num' || tok.type === 'str' || tok.type === 'null' || tok.type === 'undef') {
      consume()
      return tok.value
    }
    if (tok.type === 'ident') {
      consume()
      return weuiResolveCondIdent(tok.value, values)
    }
    failed = true
    return undefined
  }

  const parseUnary = () => {
    const tok = peek()
    if (tok && tok.type === 'op' && tok.value === '!') {
      consume()
      return !weuiToBool(parseUnary())
    }
    if (tok && tok.type === 'op' && tok.value === '-') {
      consume()
      return -Number(parseUnary())
    }
    if (tok && tok.type === 'op' && tok.value === '+') {
      consume()
      return Number(parseUnary())
    }
    return parsePrimary()
  }

  const parseComparison = () => {
    let left = parseUnary()
    while (!failed) {
      const tok = peek()
      if (!tok || tok.type !== 'op' || !['==', '!=', '===', '!==', '<', '<=', '>', '>='].includes(tok.value)) break
      const op = consume().value
      const right = parseUnary()
      if (op === '==') left = weuiLooseEqual(left, right)
      else if (op === '!=') left = !weuiLooseEqual(left, right)
      else if (op === '===') left = left === right
      else if (op === '!==') left = left !== right
      else {
        const na = Number(left)
        const nb = Number(right)
        if (!Number.isFinite(na) || !Number.isFinite(nb)) left = false
        else if (op === '<') left = na < nb
        else if (op === '<=') left = na <= nb
        else if (op === '>') left = na > nb
        else left = na >= nb
      }
    }
    return left
  }

  const parseAnd = () => {
    let left = parseComparison()
    while (!failed) {
      const tok = peek()
      if (!tok || tok.type !== 'op' || tok.value !== '&&') break
      consume()
      const right = parseComparison()
      left = weuiToBool(left) && weuiToBool(right)
    }
    return left
  }

  const parseOr = () => {
    let left = parseAnd()
    while (!failed) {
      const tok = peek()
      if (!tok || tok.type !== 'op' || tok.value !== '||') break
      consume()
      const right = parseAnd()
      left = weuiToBool(left) || weuiToBool(right)
    }
    return left
  }

  const result = parseOr()
  if (failed || pos !== tokens.length) return true
  return weuiToBool(result)
}

/**
 * Converts a Wallpaper Engine normalized `0..1` `"r g b"` string into `#rrggbb`.
 */
export function weuiRgbToHex(rgbStr) {
  if (typeof rgbStr !== 'string') return '#ffffff'
  const trimmed = rgbStr.trim()
  if (!trimmed) return '#ffffff'
  const hexMatch = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(trimmed)
  if (hexMatch) {
    let raw = hexMatch[1].toLowerCase()
    if (raw.length === 3) raw = raw[0] + raw[0] + raw[1] + raw[1] + raw[2] + raw[2]
    return `#${raw}`
  }
  const parts = trimmed.split(/[\s,]+/).filter(Boolean).slice(0, 3).map(Number)
  if (parts.length < 3 || parts.some((v) => !Number.isFinite(v))) return '#ffffff'
  const toHex = (unit) => {
    const clamped = Math.max(0, Math.min(1, unit))
    return Math.round(clamped * 255).toString(16).padStart(2, '0')
  }
  return `#${toHex(parts[0])}${toHex(parts[1])}${toHex(parts[2])}`
}

/**
 * Converts a `#rrggbb` (or `#rgb`) hex color into Wallpaper Engine `0..1` `"r g b"`.
 */
export function weuiHexToRgb(hex) {
  if (typeof hex !== 'string') return '1 1 1'
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return '1 1 1'
  let raw = m[1]
  if (raw.length === 3) raw = raw[0] + raw[0] + raw[1] + raw[1] + raw[2] + raw[2]
  const fmt = (byte) => String(Number((byte / 255).toFixed(4)))
  const r = parseInt(raw.slice(0, 2), 16)
  const g = parseInt(raw.slice(2, 4), 16)
  const b = parseInt(raw.slice(4, 6), 16)
  return `${fmt(r)} ${fmt(g)} ${fmt(b)}`
}

/**
 * Filters scanned Steam Workshop items by normalized type and search query.
 */
export function weuiFilterItems(items, filter = 'all', query = '') {
  if (!Array.isArray(items)) return []
  const normFilter = String(filter || 'all').trim().toLowerCase()
  const terms = String(query || '').trim().toLowerCase().split(/\s+/).filter(Boolean)
  return items.filter((item) => {
    if (!item || typeof item !== 'object') return false
    const itemType = String(item.type || 'other').toLowerCase()
    if (normFilter && normFilter !== 'all' && itemType !== normFilter) return false
    if (!terms.length) return true
    const haystack = [
      item.title,
      item.id,
      itemType,
      item.file,
      ...(Array.isArray(item.tags) ? item.tags : []),
    ].filter(Boolean).join(' ').toLowerCase()
    return terms.every((term) => haystack.includes(term))
  })
}

function weuiNormalizeSchema(rawSchema) {
  const entries = []
  if (Array.isArray(rawSchema)) {
    rawSchema.forEach((entry, idx) => {
      if (!entry || typeof entry !== 'object') return
      const key = String(entry.key || entry.name || entry.id || `prop_${idx}`)
      entries.push({ ...entry, key, _idx: idx })
    })
  } else if (rawSchema && typeof rawSchema === 'object') {
    Object.entries(rawSchema).forEach(([key, entry], idx) => {
      if (!entry || typeof entry !== 'object') return
      entries.push({ ...entry, key, _idx: idx })
    })
  }
  return entries
    .filter((entry) => entry.editable !== false)
    .map((entry) => {
      const rawType = String(entry.type || 'text').toLowerCase()
      const type = rawType === 'boolean' ? 'bool'
        : rawType === 'select' ? 'combo'
        : (rawType === 'textinput' || rawType === 'string') ? 'text'
        : (rawType === 'heading' || rawType === 'group') ? 'separator'
        : rawType
      return {
        key: entry.key,
        type,
        text: weuiStripMarkup(entry.text || entry.label || entry.key) || entry.key,
        min: Number.isFinite(Number(entry.min)) ? Number(entry.min) : 0,
        max: Number.isFinite(Number(entry.max)) ? Number(entry.max) : 100,
        step: Number.isFinite(Number(entry.step)) && Number(entry.step) > 0 ? Number(entry.step) : null,
        value: entry.value,
        options: Array.isArray(entry.options) ? entry.options : [],
        condition: typeof entry.condition === 'string' ? entry.condition : '',
        order: Number.isFinite(Number(entry.order)) ? Number(entry.order) : (100000 + entry._idx),
      }
    })
    .sort((a, b) => a.order - b.order)
}

function weuiCreateEl(doc, tag, attrs, children) {
  const node = doc.createElement(tag)
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue
      if (k === 'className') node.className = v
      else if (k === 'text') node.textContent = v
      else if (k === 'hidden') node.hidden = Boolean(v)
      else if (k === 'tabIndex') node.tabIndex = v
      else if (k === 'disabled') node.disabled = Boolean(v)
      else if (k === 'value') node.value = String(v)
      else if (k === 'checked') node.checked = Boolean(v)
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v)
      else node.setAttribute(k, v === true ? '' : String(v))
    }
  }
  if (Array.isArray(children)) {
    for (const child of children) {
      if (child) node.appendChild(child)
    }
  }
  return node
}

function weuiSliderStep(prop) {
  if (prop.step && prop.step > 0) return prop.step
  const span = Math.abs(prop.max - prop.min)
  if (span <= 2) return 0.01
  if (span <= 20) return 0.1
  return 1
}

function weuiFormatNumber(val, step) {
  const num = Number(val)
  if (!Number.isFinite(num)) return String(val ?? '')
  if (step < 1) {
    const decimals = Math.min(3, Math.max(1, String(step).split('.')[1]?.length || 1))
    return Number(num.toFixed(decimals)).toString()
  }
  return String(Math.round(num))
}

function weuiViewportDims(doc) {
  const win = doc?.defaultView || (typeof window !== 'undefined' ? window : null)
  const rawW = Number(win?.innerWidth) || 1280
  const rawH = Number(win?.innerHeight) || 720
  return {
    width: Math.max(640, Math.min(1920, Math.round(rawW))),
    height: Math.max(360, Math.min(1080, Math.round(rawH))),
  }
}

export function createWeZonePanel(opts = {}) {
  const doc = opts.doc || (typeof document !== 'undefined' ? document : null)
  if (!doc) throw new Error('createWeZonePanel requires a Document instance')
  const win = opts.win || doc.defaultView || (typeof window !== 'undefined' ? window : null)
  let tFn = typeof opts.t === 'function' ? opts.t : (k) => k
  let currentLang = opts.lang || 'zh-CN'
  const wallpaper = opts.wallpaper || null
  const fetchFn = opts.fetchImpl || (typeof globalThis.fetch === 'function' ? globalThis.fetch.bind(globalThis) : null)
  const onToast = typeof opts.onToast === 'function' ? opts.onToast : () => {}

  const tr = (key, vars) => weuiFormatMsg(tFn(key), vars)

  let disposed = false
  let propsDebounceTimer = null
  let dlcHighlightTimer = null
  const activeControllers = new Set()
  const objectUrls = new Set()

  const state = {
    workshopExpanded: true,
    rootInputText: '',
    userEditedRoot: false,
    steamDetectedRoot: '',
    authorizedRoot: '',
    weExePath: '',
    weInstalled: undefined,
    dlc: { installed: false, version: '', valid: false, dir: '', bridgeExePath: '', downloadUrl: '' },
    items: [],
    stats: { total: 0, video: 0, scene: 0, web: 0, other: 0 },
    scannedAt: 0,
    filter: 'all',
    searchQuery: '',
    statusLine: '',
    statusTone: 'info',
    busyAction: '',
    busyItemId: '',
    activeScene: null,
    activeItemId: '',
    propsOpenId: '',
    propsTitle: '',
    propsSchema: [],
    propsValues: {},
    propsDefaults: {},
    propsLoading: false,
  }

  const syncFromWallpaperActive = () => {
    try {
      const wpActive = wallpaper?.getWeActiveState?.()
      if (wpActive && typeof wpActive === 'object') {
        const id = wpActive.workshopId || wpActive.id || ''
        if (id) state.activeItemId = String(id)
        if (wpActive.activeScene) state.activeScene = wpActive.activeScene
      }
    } catch { /* ignore */ }
  }
  syncFromWallpaperActive()

  const isDlcReady = () => Boolean(state.dlc && state.dlc.installed && state.dlc.valid !== false)
  const isSceneLive = () => Boolean(state.activeScene && (state.activeScene.workshopId || state.activeScene.url || state.activeScene.streamUrl || state.activeScene.active !== false))

  const requestApi = async (endpoint, reqOpts = {}) => {
    if (disposed || !fetchFn) return { ok: false, error: 'Fetch unavailable' }
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null
    if (ctrl) activeControllers.add(ctrl)
    try {
      const fetchInit = {
        method: reqOpts.method || 'GET',
        headers: reqOpts.headers ? { ...reqOpts.headers } : {},
      }
      if (ctrl) fetchInit.signal = ctrl.signal
      if (reqOpts.rawBody !== undefined) {
        fetchInit.body = reqOpts.rawBody
      } else if (reqOpts.json !== undefined) {
        fetchInit.headers['Content-Type'] = 'application/json'
        fetchInit.body = JSON.stringify(reqOpts.json)
      }
      const res = await fetchFn(`${WEUI_API_BASE}${endpoint}`, fetchInit)
      if (disposed) return { ok: false, aborted: true }
      let data = null
      try {
        data = await res.json()
      } catch {
        data = { ok: false, error: `HTTP ${res?.status || 0}` }
      }
      if (!data || typeof data !== 'object') return { ok: false, error: `HTTP ${res?.status || 0}` }
      if (res && res.ok === false && data.ok !== false) return { ...data, ok: false, error: data.error || `HTTP ${res.status}` }
      return data
    } catch (err) {
      if (disposed || err?.name === 'AbortError') return { ok: false, aborted: true }
      return { ok: false, error: err?.message || String(err) }
    } finally {
      if (ctrl) activeControllers.delete(ctrl)
    }
  }

  // Root section DOM
  const rootEl = weuiCreateEl(doc, 'section', {
    className: 'group op-we-zone',
    'data-setting': 'weZoneTitle',
    'data-testid': 'op-we-zone',
  })

  // 1. Header Row
  const titleEl = weuiCreateEl(doc, 'div', { className: 'op-we-title' })
  const subtitleEl = weuiCreateEl(doc, 'div', { className: 'op-we-subtitle' })
  const badgeEl = weuiCreateEl(doc, 'span', { className: 'op-we-badge', 'data-state': 'need-dlc' })
  const headEl = weuiCreateEl(doc, 'div', { className: 'op-we-head' }, [
    weuiCreateEl(doc, 'div', { className: 'op-we-head-copy' }, [titleEl, subtitleEl]),
    badgeEl,
  ])

  // 2. Collapsible Steam Workshop Card
  const workshopTitleEl = weuiCreateEl(doc, 'span', { className: 'op-we-subcard-title' })
  const workshopCaretEl = weuiCreateEl(doc, 'span', { className: 'op-we-caret', 'aria-hidden': 'true', text: '▾' })
  const workshopToggleBtn = weuiCreateEl(doc, 'button', {
    type: 'button',
    className: 'op-we-collapse-btn',
    'aria-expanded': 'true',
    onClick: () => {
      if (disposed) return
      state.workshopExpanded = !state.workshopExpanded
      syncWorkshopCollapse()
    },
  }, [workshopTitleEl, workshopCaretEl])

  const rootInputEl = weuiCreateEl(doc, 'input', {
    type: 'text',
    className: 'op-we-input op-we-root-input',
    autocomplete: 'off',
    spellcheck: 'false',
    onInput: () => {
      if (disposed) return
      state.rootInputText = rootInputEl.value
      state.userEditedRoot = true
    },
  })

  const detectBtn = weuiCreateEl(doc, 'button', {
    type: 'button',
    className: 'op-we-btn',
    'data-we-action': 'detect',
    onClick: () => { void handleDetect() },
  })
  const authorizeBtn = weuiCreateEl(doc, 'button', {
    type: 'button',
    className: 'op-we-btn',
    'data-we-action': 'authorize',
    onClick: () => { void handleAuthorize() },
  })
  const scanBtn = weuiCreateEl(doc, 'button', {
    type: 'button',
    className: 'op-we-btn',
    'data-we-action': 'scan',
    onClick: () => { void handleScan(true) },
  })
  const statusLineEl = weuiCreateEl(doc, 'div', {
    className: 'op-we-status-line',
    role: 'status',
    hidden: true,
  })
  const workshopBodyEl = weuiCreateEl(doc, 'div', { className: 'op-we-collapse-body' }, [
    rootInputEl,
    weuiCreateEl(doc, 'div', { className: 'op-we-btn-row' }, [detectBtn, authorizeBtn, scanBtn]),
    statusLineEl,
  ])
  const workshopCardEl = weuiCreateEl(doc, 'div', {
    className: 'op-we-subcard op-we-workshop',
    'data-open': '1',
  }, [workshopToggleBtn, workshopBodyEl])

  // 3. DLC Engine Pack Card
  const zipInputEl = weuiCreateEl(doc, 'input', {
    type: 'file',
    className: 'op-we-zip-input',
    accept: '.zip,application/zip',
    hidden: true,
    tabIndex: -1,
    onChange: () => { void handleZipSelected() },
  })
  const dlcContentEl = weuiCreateEl(doc, 'div', { className: 'op-we-dlc-body' })
  const dlcCardEl = weuiCreateEl(doc, 'div', {
    className: 'op-we-subcard op-we-dlc',
    'data-installed': '0',
  }, [zipInputEl, dlcContentEl])

  // 4. Scanned Workshop Wallpapers Gallery
  const filterBtns = new Map()
  const filterGroupEl = weuiCreateEl(doc, 'div', { className: 'op-we-filters', role: 'group' })
  for (const [filterId, labelKey] of WEUI_FILTER_DEFS) {
    const btn = weuiCreateEl(doc, 'button', {
      type: 'button',
      className: 'op-we-filter-pill',
      'data-filter': filterId,
      'aria-pressed': filterId === state.filter ? 'true' : 'false',
      onClick: () => {
        if (disposed) return
        state.filter = filterId
        syncFilters()
        renderGrid()
      },
    })
    filterBtns.set(filterId, { btn, labelKey })
    filterGroupEl.appendChild(btn)
  }
  const searchInputEl = weuiCreateEl(doc, 'input', {
    type: 'search',
    className: 'op-we-input op-we-search-input',
    autocomplete: 'off',
    onInput: () => {
      if (disposed) return
      state.searchQuery = searchInputEl.value
      renderGrid()
    },
  })
  const gridEl = weuiCreateEl(doc, 'div', { className: 'op-we-grid' })
  const emptyGalleryEl = weuiCreateEl(doc, 'div', { className: 'op-we-empty', hidden: true })
  const galleryEl = weuiCreateEl(doc, 'div', { className: 'op-we-gallery', hidden: true }, [
    weuiCreateEl(doc, 'div', { className: 'op-we-toolbar' }, [filterGroupEl, searchInputEl]),
    gridEl,
    emptyGalleryEl,
  ])

  // 5. Dynamic Native Scene Properties Editor
  const propsTitleEl = weuiCreateEl(doc, 'div', { className: 'op-we-props-title' })
  const propsResetBtn = weuiCreateEl(doc, 'button', {
    type: 'button',
    className: 'op-we-btn op-we-btn-sm',
    'data-we-action': 'props-reset',
    onClick: () => { void handlePropsReset() },
  })
  const propsCloseBtn = weuiCreateEl(doc, 'button', {
    type: 'button',
    className: 'op-we-btn op-we-btn-sm',
    'data-we-action': 'props-close',
    onClick: () => {
      if (disposed) return
      clearPropsDebounce()
      state.propsOpenId = ''
      state.propsSchema = []
      state.propsValues = {}
      state.propsDefaults = {}
      renderPropsEditor()
    },
  })
  const propsListEl = weuiCreateEl(doc, 'div', { className: 'op-we-props-list' })
  const propsPanelEl = weuiCreateEl(doc, 'div', { className: 'op-we-subcard op-we-props', hidden: true }, [
    weuiCreateEl(doc, 'div', { className: 'op-we-props-head' }, [
      propsTitleEl,
      weuiCreateEl(doc, 'div', { className: 'op-we-props-head-actions' }, [propsResetBtn, propsCloseBtn]),
    ]),
    propsListEl,
  ])

  rootEl.append(headEl, workshopCardEl, dlcCardEl, galleryEl, propsPanelEl)

  const clearPropsDebounce = () => {
    if (propsDebounceTimer) {
      clearTimeout(propsDebounceTimer)
      propsDebounceTimer = null
    }
  }

  const clearDlcHighlight = () => {
    if (dlcHighlightTimer) {
      clearTimeout(dlcHighlightTimer)
      dlcHighlightTimer = null
    }
    dlcCardEl.removeAttribute('data-highlight')
  }

  const pulseDlcCard = () => {
    clearDlcHighlight()
    dlcCardEl.setAttribute('data-highlight', '1')
    try { dlcCardEl.scrollIntoView?.({ block: 'nearest' }) } catch { /* ignore */ }
    dlcHighlightTimer = setTimeout(() => {
      dlcHighlightTimer = null
      if (!disposed) dlcCardEl.removeAttribute('data-highlight')
    }, WEUI_HIGHLIGHT_MS)
  }

  const setStatusLine = (text, tone = 'info') => {
    state.statusLine = String(text || '')
    state.statusTone = tone
    if (!state.statusLine) {
      statusLineEl.hidden = true
      statusLineEl.textContent = ''
      statusLineEl.removeAttribute('data-tone')
      return
    }
    statusLineEl.hidden = false
    statusLineEl.textContent = state.statusLine
    statusLineEl.setAttribute('data-tone', tone)
  }

  const formatScanSummary = (stats) => {
    const s = stats || {}
    const total = Number(s.total) || state.items.length || 0
    const video = Number(s.video) || 0
    const scene = Number(s.scene) || 0
    const web = Number(s.web) || 0
    if (web > 0) return tr('weStatusScannedWeb', { total, video, scene, web })
    return tr('weStatusScanned', { total, video, scene })
  }

  const syncHeaderAndBadge = () => {
    titleEl.textContent = tr('weZoneTitle')
    subtitleEl.textContent = tr('weZoneSubtitle')
    if (isSceneLive()) {
      badgeEl.setAttribute('data-state', 'live')
      badgeEl.textContent = tr('weBadgeLive')
    } else if (isDlcReady()) {
      badgeEl.setAttribute('data-state', 'ready')
      badgeEl.textContent = tr('weBadgeReady')
    } else {
      badgeEl.setAttribute('data-state', 'need-dlc')
      badgeEl.textContent = tr('weBadgeNeedDlc')
    }
  }

  const syncWorkshopCollapse = () => {
    workshopCardEl.setAttribute('data-open', state.workshopExpanded ? '1' : '0')
    workshopToggleBtn.setAttribute('aria-expanded', state.workshopExpanded ? 'true' : 'false')
    workshopBodyEl.hidden = !state.workshopExpanded
  }

  const syncWorkshopTexts = () => {
    workshopTitleEl.textContent = tr('weWorkshopDir')
    rootInputEl.placeholder = tr('weWorkshopPlaceholder')
    rootInputEl.setAttribute('aria-label', tr('weWorkshopDir'))
    detectBtn.textContent = tr('weBtnDetect')
    authorizeBtn.textContent = tr('weBtnAuthorize')
    scanBtn.textContent = tr('weBtnScan')
    const busy = Boolean(state.busyAction)
    detectBtn.disabled = busy
    authorizeBtn.disabled = busy
    scanBtn.disabled = busy
    zipInputEl.setAttribute('aria-label', tr('weBtnImportZip'))
  }

  const syncFilters = () => {
    for (const [filterId, info] of filterBtns.entries()) {
      info.btn.textContent = tr(info.labelKey)
      info.btn.setAttribute('aria-pressed', state.filter === filterId ? 'true' : 'false')
    }
    searchInputEl.placeholder = tr('weSearchPlaceholder')
    searchInputEl.setAttribute('aria-label', tr('weSearchPlaceholder'))
  }

  const renderDlcCard = () => {
    const installed = isDlcReady()
    dlcCardEl.setAttribute('data-installed', installed ? '1' : '0')
    dlcContentEl.replaceChildren()
    const busy = Boolean(state.busyAction)

    if (!installed) {
      const dlBtn = weuiCreateEl(doc, 'button', {
        type: 'button',
        className: 'op-we-btn op-we-btn-primary',
        'data-we-action': 'dlc-download',
        disabled: busy,
        text: state.busyAction === 'dlc-download' ? tr('weBtnDownloading') : tr('weBtnDownload'),
        onClick: () => { void handleDlcDownload() },
      })
      const impBtn = weuiCreateEl(doc, 'button', {
        type: 'button',
        className: 'op-we-btn',
        'data-we-action': 'dlc-import',
        disabled: busy,
        text: state.busyAction === 'dlc-import' ? tr('weBtnImporting') : tr('weBtnImportZip'),
        onClick: () => { zipInputEl.click() },
      })
      dlcContentEl.append(
        weuiCreateEl(doc, 'div', { className: 'op-we-dlc-note', text: tr('weDlcNote') }),
        weuiCreateEl(doc, 'div', { className: 'op-we-btn-row' }, [dlBtn, impBtn]),
      )
      return
    }

    const verLabel = state.dlc.version ? `v${String(state.dlc.version).replace(/^v/i, '')}` : 'v1.1.0'
    const exeFound = state.weInstalled === true || Boolean(state.weExePath)
    const actions = []
    if (isSceneLive()) {
      actions.push(weuiCreateEl(doc, 'button', {
        type: 'button',
        className: 'op-we-btn op-we-btn-danger',
        'data-we-action': 'scene-stop',
        disabled: busy,
        text: tr('weBtnStopScene'),
        onClick: () => { void handleSceneStop() },
      }))
    }
    actions.push(weuiCreateEl(doc, 'button', {
      type: 'button',
      className: 'op-we-btn',
      'data-we-action': 'dlc-uninstall',
      disabled: busy,
      text: tr('weBtnUninstall'),
      onClick: () => { void handleDlcUninstall() },
    }))

    dlcContentEl.appendChild(weuiCreateEl(doc, 'div', { className: 'op-we-dlc-ready-row' }, [
      weuiCreateEl(doc, 'div', { className: 'op-we-dlc-meta' }, [
        weuiCreateEl(doc, 'span', { className: 'op-we-dlc-ver', text: tr('weDlcVersionLabel', { version: verLabel }) }),
        weuiCreateEl(doc, 'span', { className: 'op-we-we-indicator' }, [
          weuiCreateEl(doc, 'span', {
            className: 'op-we-we-dot',
            'data-found': exeFound ? '1' : '0',
            'aria-hidden': 'true',
          }),
          weuiCreateEl(doc, 'span', { text: exeFound ? tr('weExeFound') : tr('weExeMissing') }),
        ]),
      ]),
      weuiCreateEl(doc, 'div', { className: 'op-we-btn-row' }, actions),
    ]))
  }

  const isItemActive = (item) => {
    if (!item) return false
    if (state.activeScene?.workshopId && String(state.activeScene.workshopId) === String(item.id)) return true
    if (state.activeItemId && String(state.activeItemId) === String(item.id)) return true
    return false
  }

  const renderGrid = () => {
    if (!state.items.length) {
      galleryEl.hidden = true
      gridEl.replaceChildren()
      emptyGalleryEl.hidden = true
      return
    }
    galleryEl.hidden = false
    const filtered = weuiFilterItems(state.items, state.filter, state.searchQuery)
    gridEl.replaceChildren()
    if (!filtered.length) {
      emptyGalleryEl.hidden = false
      emptyGalleryEl.textContent = tr('weEmptyFiltered')
      return
    }
    emptyGalleryEl.hidden = true
    const dlcInstalled = isDlcReady()

    for (const item of filtered) {
      const itemType = String(item.type || 'other').toLowerCase()
      const active = isItemActive(item)
      const mediaChildren = []
      if (item.previewUrl) {
        mediaChildren.push(weuiCreateEl(doc, 'img', {
          className: 'op-we-card-thumb',
          src: item.previewUrl,
          alt: item.title || item.id,
          loading: 'lazy',
        }))
      } else {
        mediaChildren.push(weuiCreateEl(doc, 'div', {
          className: 'op-we-card-placeholder',
          text: itemType.toUpperCase(),
        }))
      }
      mediaChildren.push(weuiCreateEl(doc, 'span', {
        className: 'op-we-type-tag',
        text: itemType.toUpperCase(),
      }))

      const actions = []
      if (itemType === 'video') {
        actions.push(weuiCreateEl(doc, 'button', {
          type: 'button',
          className: 'op-we-btn op-we-btn-sm op-we-btn-primary',
          'data-we-card-action': 'apply-video',
          disabled: state.busyItemId === item.id,
          text: tr('weBtnApplyVideo'),
          onClick: () => { void handleApplyVideo(item, item.videoUrl) },
        }))
      } else {
        actions.push(weuiCreateEl(doc, 'button', {
          type: 'button',
          className: 'op-we-btn op-we-btn-sm op-we-btn-primary',
          'data-we-card-action': 'start-scene',
          disabled: state.busyItemId === item.id,
          text: tr('weBtnStartScene'),
          onClick: () => { void handleStartScene(item) },
        }))
        if (item.hasProperties) {
          actions.push(weuiCreateEl(doc, 'button', {
            type: 'button',
            className: 'op-we-btn op-we-btn-sm',
            'data-we-card-action': 'props',
            'aria-pressed': state.propsOpenId === String(item.id) ? 'true' : 'false',
            text: tr('weBtnProps'),
            onClick: () => { void handleOpenProps(item) },
          }))
        }
        if (dlcInstalled && itemType === 'scene') {
          const bakingThis = state.busyItemId === item.id && state.busyAction === 'bake'
          actions.push(weuiCreateEl(doc, 'button', {
            type: 'button',
            className: 'op-we-btn op-we-btn-sm',
            'data-we-card-action': 'bake',
            disabled: state.busyItemId === item.id,
            text: bakingThis ? tr('weBtnBaking') : tr('weBtnBake'),
            onClick: () => { void handleBakeScene(item) },
          }))
        }
      }
      if (item.bakedUrl) {
        actions.push(weuiCreateEl(doc, 'button', {
          type: 'button',
          className: 'op-we-btn op-we-btn-sm',
          'data-we-card-action': 'play-baked',
          disabled: state.busyItemId === item.id,
          text: tr('weBtnPlayBaked'),
          onClick: () => { void handleApplyVideo(item, item.bakedUrl, true) },
        }))
      }

      const card = weuiCreateEl(doc, 'div', {
        className: 'op-we-card',
        'data-workshop-id': item.id,
        'data-type': itemType,
        'data-active': active ? '1' : '0',
      }, [
        weuiCreateEl(doc, 'div', { className: 'op-we-card-media' }, mediaChildren),
        weuiCreateEl(doc, 'div', { className: 'op-we-card-body' }, [
          weuiCreateEl(doc, 'div', {
            className: 'op-we-card-title',
            title: item.title || item.id,
            text: item.title || item.id,
          }),
          weuiCreateEl(doc, 'div', { className: 'op-we-card-actions' }, actions),
        ]),
      ])
      gridEl.appendChild(card)
    }
  }

  let propRowBindings = []

  const syncPropConditions = () => {
    for (const binding of propRowBindings) {
      if (!binding.condition) {
        binding.row.hidden = false
      } else {
        binding.row.hidden = !weuiEvalCondition(binding.condition, state.propsValues)
      }
    }
  }

  const schedulePropsSave = () => {
    clearPropsDebounce()
    const targetId = state.propsOpenId
    if (!targetId) return
    const snapshot = { ...state.propsValues }
    propsDebounceTimer = setTimeout(async () => {
      propsDebounceTimer = null
      if (disposed || state.propsOpenId !== targetId) return
      const res = await requestApi(`/props/${encodeURIComponent(targetId)}`, {
        method: 'POST',
        json: { values: snapshot, applyLive: true },
      })
      if (disposed || res.aborted) return
      if (!res.ok) {
        onToast(tr('weToastReqFailed', { err: res.error || 'Error' }))
      }
    }, WEUI_PROPS_DEBOUNCE_MS)
  }

  const renderPropsEditor = () => {
    propRowBindings = []
    propsListEl.replaceChildren()
    if (!state.propsOpenId) {
      propsPanelEl.hidden = true
      return
    }
    propsPanelEl.hidden = false
    propsTitleEl.textContent = state.propsTitle
      ? `${tr('wePropsTitle')} · ${state.propsTitle}`
      : tr('wePropsTitle')
    propsResetBtn.textContent = tr('weBtnResetProps')
    propsCloseBtn.textContent = tr('weBtnCloseProps')
    propsResetBtn.disabled = state.propsLoading

    if (!state.propsSchema.length) {
      propsListEl.appendChild(weuiCreateEl(doc, 'div', { className: 'op-we-empty', text: tr('wePropsEmpty') }))
      return
    }

    for (const prop of state.propsSchema) {
      const currentVal = Object.prototype.hasOwnProperty.call(state.propsValues, prop.key)
        ? state.propsValues[prop.key]
        : prop.value

      let rowEl = null
      if (prop.type === 'separator') {
        rowEl = weuiCreateEl(doc, 'div', { className: 'op-we-prop-sep', 'data-prop-key': prop.key, text: prop.text })
      } else if (prop.type === 'slider') {
        const step = weuiSliderStep(prop)
        const numVal = Number.isFinite(Number(currentVal)) ? Number(currentVal) : prop.min
        const formatted = weuiFormatNumber(numVal, step)
        const valReadout = weuiCreateEl(doc, 'span', { className: 'op-we-prop-val', text: formatted })
        const onRangeUpdate = () => {
          if (disposed) return
          const nextNum = Number(rangeEl.value)
          const nextFmt = weuiFormatNumber(nextNum, step)
          valReadout.textContent = nextFmt
          rangeEl.setAttribute('aria-valuetext', nextFmt)
          state.propsValues[prop.key] = nextNum
          syncPropConditions()
          schedulePropsSave()
        }
        const rangeEl = weuiCreateEl(doc, 'input', {
          type: 'range',
          className: 'slider op-we-slider',
          min: String(prop.min),
          max: String(prop.max),
          step: String(step),
          value: String(numVal),
          'aria-label': prop.text,
          'aria-valuetext': formatted,
          onInput: onRangeUpdate,
          onChange: onRangeUpdate,
        })
        rowEl = weuiCreateEl(doc, 'div', { className: 'op-we-prop-row', 'data-prop-key': prop.key }, [
          weuiCreateEl(doc, 'div', { className: 'op-we-prop-head' }, [
            weuiCreateEl(doc, 'span', { className: 'op-we-prop-lbl', text: prop.text }),
            valReadout,
          ]),
          rangeEl,
        ])
      } else if (prop.type === 'bool') {
        const checked = weuiToBool(currentVal)
        const cbEl = weuiCreateEl(doc, 'input', {
          type: 'checkbox',
          className: 'op-we-checkbox',
          checked,
          'aria-label': prop.text,
          onChange: () => {
            if (disposed) return
            state.propsValues[prop.key] = Boolean(cbEl.checked)
            syncPropConditions()
            schedulePropsSave()
          },
        })
        rowEl = weuiCreateEl(doc, 'div', { className: 'op-we-prop-row-inline', 'data-prop-key': prop.key }, [
          weuiCreateEl(doc, 'span', { className: 'op-we-prop-lbl', text: prop.text }),
          cbEl,
        ])
      } else if (prop.type === 'combo') {
        const selectEl = weuiCreateEl(doc, 'select', {
          className: 'op-we-select',
          'aria-label': prop.text,
          onChange: () => {
            if (disposed) return
            const selectedOpt = prop.options.find((opt) => {
              const optVal = opt && typeof opt === 'object' ? opt.value : opt
              return String(optVal ?? '') === selectEl.value
            })
            const nextVal = selectedOpt !== undefined
              ? (selectedOpt && typeof selectedOpt === 'object' ? selectedOpt.value : selectedOpt)
              : selectEl.value
            state.propsValues[prop.key] = nextVal
            syncPropConditions()
            schedulePropsSave()
          },
        })
        for (const opt of prop.options) {
          const optVal = opt && typeof opt === 'object' ? opt.value : opt
          const optLabel = opt && typeof opt === 'object' ? weuiStripMarkup(opt.label ?? opt.value) : String(opt)
          const optEl = weuiCreateEl(doc, 'option', { value: String(optVal ?? ''), text: optLabel })
          if (String(optVal ?? '') === String(currentVal ?? '')) optEl.selected = true
          selectEl.appendChild(optEl)
        }
        rowEl = weuiCreateEl(doc, 'div', { className: 'op-we-prop-row', 'data-prop-key': prop.key }, [
          weuiCreateEl(doc, 'span', { className: 'op-we-prop-lbl', text: prop.text }),
          selectEl,
        ])
      } else if (prop.type === 'color') {
        const hexVal = weuiRgbToHex(String(currentVal ?? '1 1 1'))
        const hexReadout = weuiCreateEl(doc, 'span', { className: 'op-we-prop-val', text: hexVal })
        const onColorUpdate = () => {
          if (disposed) return
          const nextHex = weuiRgbToHex(colorEl.value)
          hexReadout.textContent = nextHex
          state.propsValues[prop.key] = weuiHexToRgb(nextHex)
          syncPropConditions()
          schedulePropsSave()
        }
        const colorEl = weuiCreateEl(doc, 'input', {
          type: 'color',
          className: 'op-we-color',
          value: hexVal,
          'aria-label': prop.text,
          onInput: onColorUpdate,
          onChange: onColorUpdate,
        })
        rowEl = weuiCreateEl(doc, 'div', { className: 'op-we-prop-row-inline', 'data-prop-key': prop.key }, [
          weuiCreateEl(doc, 'span', { className: 'op-we-prop-lbl', text: prop.text }),
          weuiCreateEl(doc, 'div', { className: 'op-we-color-wrap' }, [colorEl, hexReadout]),
        ])
      } else {
        const textEl = weuiCreateEl(doc, 'input', {
          type: 'text',
          className: 'op-we-input',
          value: String(currentVal ?? ''),
          'aria-label': prop.text,
          onInput: () => {
            if (disposed) return
            state.propsValues[prop.key] = textEl.value
            syncPropConditions()
            schedulePropsSave()
          },
        })
        rowEl = weuiCreateEl(doc, 'div', { className: 'op-we-prop-row', 'data-prop-key': prop.key }, [
          weuiCreateEl(doc, 'span', { className: 'op-we-prop-lbl', text: prop.text }),
          textEl,
        ])
      }

      if (rowEl) {
        propsListEl.appendChild(rowEl)
        propRowBindings.push({ row: rowEl, condition: prop.condition })
      }
    }
    syncPropConditions()
  }

  const syncAll = () => {
    syncHeaderAndBadge()
    syncWorkshopCollapse()
    syncWorkshopTexts()
    syncFilters()
    renderDlcCard()
    renderGrid()
    renderPropsEditor()
  }

  const handleDetect = async () => {
    if (disposed) return
    state.busyAction = 'detect'
    syncWorkshopTexts()
    renderDlcCard()
    const res = await requestApi('/detect', { method: 'POST', json: {} })
    if (disposed || res.aborted) return
    state.busyAction = ''
    if (!res.ok) {
      const msg = tr('weToastReqFailed', { err: res.error || 'Error' })
      setStatusLine(msg, 'error')
      onToast(msg)
    } else {
      state.steamDetectedRoot = res.steamDetectedRoot || ''
      if (typeof res.weExePath === 'string') state.weExePath = res.weExePath
      if (typeof res.weInstalled === 'boolean') state.weInstalled = res.weInstalled
      if (state.steamDetectedRoot) {
        state.rootInputText = state.steamDetectedRoot
        rootInputEl.value = state.steamDetectedRoot
        const msg = tr('weStatusDetected', { path: state.steamDetectedRoot })
        setStatusLine(msg, 'ok')
        onToast(msg)
      } else {
        const msg = tr('weStatusNotFound')
        setStatusLine(msg, 'error')
        onToast(msg)
      }
    }
    syncAll()
  }

  const handleAuthorize = async () => {
    if (disposed) return
    const root = String(rootInputEl.value || '').trim()
    if (!root) {
      const msg = tr('weStatusNeedPath')
      setStatusLine(msg, 'error')
      onToast(msg)
      rootInputEl.focus?.()
      return
    }
    state.busyAction = 'authorize'
    syncWorkshopTexts()
    renderDlcCard()
    const res = await requestApi('/authorize', { method: 'POST', json: { root } })
    if (disposed || res.aborted) return
    state.busyAction = ''
    if (!res.ok) {
      const msg = tr('weToastReqFailed', { err: res.error || 'Error' })
      setStatusLine(msg, 'error')
      onToast(msg)
    } else {
      state.authorizedRoot = res.authorizedRoot || root
      state.rootInputText = state.authorizedRoot
      rootInputEl.value = state.authorizedRoot
      const msg = tr('weStatusAuthorized', { path: state.authorizedRoot })
      setStatusLine(msg, 'ok')
      onToast(msg)
    }
    syncAll()
  }

  const handleScan = async (force = true, silent = false) => {
    if (disposed) return
    state.busyAction = 'scan'
    syncWorkshopTexts()
    renderDlcCard()
    const res = await requestApi('/scan', { method: 'POST', json: { force } })
    if (disposed || res.aborted) return
    state.busyAction = ''
    if (!res.ok) {
      if (!silent) {
        const msg = tr('weToastReqFailed', { err: res.error || 'Error' })
        setStatusLine(msg, 'error')
        onToast(msg)
      }
    } else {
      state.items = Array.isArray(res.items) ? res.items : []
      state.stats = res.stats || { total: state.items.length, video: 0, scene: 0, web: 0, other: 0 }
      state.scannedAt = Number(res.scannedAt) || Date.now()
      const summary = formatScanSummary(state.stats)
      setStatusLine(summary, 'ok')
      if (!silent) onToast(summary)
    }
    syncAll()
  }

  const handleDlcDownload = async () => {
    if (disposed) return
    state.busyAction = 'dlc-download'
    syncWorkshopTexts()
    renderDlcCard()
    const res = await requestApi('/dlc/download', { method: 'POST', json: {} })
    if (disposed || res.aborted) return
    state.busyAction = ''
    if (!res.ok) {
      const msg = tr('weToastReqFailed', { err: res.error || 'Error' })
      setStatusLine(msg, 'error')
      onToast(msg)
    } else {
      state.dlc = res.dlc || { installed: true, valid: true, version: '1.1.0' }
      clearDlcHighlight()
      const msg = tr('weToastDlcReady')
      setStatusLine(msg, 'ok')
      onToast(msg)
    }
    syncAll()
  }

  const handleZipSelected = async () => {
    if (disposed) return
    const file = zipInputEl.files && zipInputEl.files[0]
    try { zipInputEl.value = '' } catch { /* ignore */ }
    if (!file) return
    state.busyAction = 'dlc-import'
    syncWorkshopTexts()
    renderDlcCard()
    let rawBody = file
    try {
      if (typeof file.arrayBuffer === 'function') {
        rawBody = await file.arrayBuffer()
      }
    } catch { /* fallback to File object */ }
    if (disposed) return
    const res = await requestApi('/dlc/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/zip' },
      rawBody,
    })
    if (disposed || res.aborted) return
    state.busyAction = ''
    if (!res.ok) {
      const msg = tr('weToastReqFailed', { err: res.error || 'Error' })
      setStatusLine(msg, 'error')
      onToast(msg)
    } else {
      state.dlc = res.dlc || { installed: true, valid: true, version: '1.1.0' }
      clearDlcHighlight()
      const msg = tr('weToastDlcReady')
      setStatusLine(msg, 'ok')
      onToast(msg)
    }
    syncAll()
  }

  const handleDlcUninstall = async () => {
    if (disposed) return
    state.busyAction = 'dlc-uninstall'
    syncWorkshopTexts()
    renderDlcCard()
    const res = await requestApi('/dlc/uninstall', { method: 'POST', json: {} })
    if (disposed || res.aborted) return
    state.busyAction = ''
    if (!res.ok) {
      const msg = tr('weToastReqFailed', { err: res.error || 'Error' })
      setStatusLine(msg, 'error')
      onToast(msg)
    } else {
      if (state.activeScene) {
        state.activeScene = null
        try { await wallpaper?.stopLiveScene?.() } catch { /* ignore */ }
      }
      state.dlc = res.dlc || { installed: false, valid: false, version: '' }
      const msg = tr('weToastDlcRemoved')
      setStatusLine(msg, 'info')
      onToast(msg)
    }
    syncAll()
  }

  const handleApplyVideo = async (item, url, isBaked = false) => {
    if (disposed || !item) return
    state.busyItemId = item.id
    renderGrid()
    try {
      if (state.activeScene) {
        state.activeScene = null
        try { await wallpaper?.stopLiveScene?.() } catch { /* ignore */ }
      }
      await wallpaper?.applySteamVideo?.({
        id: item.id,
        title: item.title,
        videoUrl: url || item.videoUrl,
        previewUrl: item.previewUrl,
      })
      if (disposed) return
      state.activeItemId = String(item.id)
      onToast(tr(isBaked ? 'weToastBakedApplied' : 'weToastVideoApplied'))
    } catch (err) {
      if (!disposed) onToast(tr('weToastReqFailed', { err: err?.message || String(err) }))
    } finally {
      if (!disposed) {
        state.busyItemId = ''
        syncHeaderAndBadge()
        renderDlcCard()
        renderGrid()
      }
    }
  }

  const handleStartScene = async (item) => {
    if (disposed || !item) return
    if (!isDlcReady()) {
      pulseDlcCard()
      onToast(tr('weToastNeedDlc'))
      return
    }
    if (state.weInstalled === false && !state.weExePath) {
      onToast(tr('weToastWeMissing'))
      return
    }
    const { width, height } = weuiViewportDims(doc)
    state.busyItemId = item.id
    state.busyAction = 'scene-start'
    renderGrid()
    const res = await requestApi('/scene/start', {
      method: 'POST',
      json: { workshopId: item.id, width, height, fps: 30 },
    })
    if (disposed || res.aborted) return
    state.busyItemId = ''
    state.busyAction = ''
    if (!res.ok) {
      const msg = tr('weToastReqFailed', { err: res.error || 'Error' })
      setStatusLine(msg, 'error')
      onToast(msg)
      syncAll()
      return
    }
    const liveScenePayload = {
      ...(res.activeScene && typeof res.activeScene === 'object' ? res.activeScene : {}),
      workshopId: res.activeScene?.workshopId || item.id,
      title: res.activeScene?.title || item.title,
      previewUrl: res.activeScene?.previewUrl || item.previewUrl,
    }
    state.activeScene = liveScenePayload
    state.activeItemId = String(item.id)
    try {
      await wallpaper?.applyLiveScene?.(liveScenePayload)
    } catch { /* ignore */ }
    if (disposed) return
    onToast(tr('weToastSceneStarted'))
    syncAll()
    if (item.hasProperties) {
      void handleOpenProps(item)
    }
  }

  const handleSceneStop = async () => {
    if (disposed) return
    state.busyAction = 'scene-stop'
    syncWorkshopTexts()
    renderDlcCard()
    const res = await requestApi('/scene/stop', { method: 'POST', json: {} })
    if (disposed || res.aborted) return
    state.busyAction = ''
    if (!res.ok) {
      onToast(tr('weToastReqFailed', { err: res.error || 'Error' }))
    } else {
      const stoppedId = state.activeScene?.workshopId ? String(state.activeScene.workshopId) : ''
      state.activeScene = null
      if (stoppedId && state.activeItemId === stoppedId) state.activeItemId = ''
      try { await wallpaper?.stopLiveScene?.() } catch { /* ignore */ }
      onToast(tr('weToastSceneStopped'))
    }
    syncAll()
  }

  const handleBakeScene = async (item) => {
    if (disposed || !item) return
    if (!isDlcReady()) {
      pulseDlcCard()
      onToast(tr('weToastNeedDlc'))
      return
    }
    const { width, height } = weuiViewportDims(doc)
    state.busyItemId = item.id
    state.busyAction = 'bake'
    renderGrid()
    const res = await requestApi('/scene/bake', {
      method: 'POST',
      json: { workshopId: item.id, durationSec: 15, width, height, fps: 30 },
    })
    if (disposed || res.aborted) return
    state.busyItemId = ''
    state.busyAction = ''
    if (!res.ok) {
      const msg = tr('weToastReqFailed', { err: res.error || 'Error' })
      setStatusLine(msg, 'error')
      onToast(msg)
      renderGrid()
      return
    }
    if (res.bakedUrl) {
      item.bakedUrl = res.bakedUrl
      await handleApplyVideo(item, res.bakedUrl, true)
    } else {
      renderGrid()
    }
  }

  const handleOpenProps = async (item) => {
    if (disposed || !item) return
    clearPropsDebounce()
    state.propsOpenId = String(item.id)
    state.propsTitle = item.title || item.id
    state.propsSchema = []
    state.propsValues = {}
    state.propsDefaults = {}
    state.propsLoading = true
    renderGrid()
    renderPropsEditor()
    const res = await requestApi(`/props/${encodeURIComponent(item.id)}`, { method: 'GET' })
    if (disposed || res.aborted || state.propsOpenId !== String(item.id)) return
    state.propsLoading = false
    if (!res.ok) {
      onToast(tr('weToastReqFailed', { err: res.error || 'Error' }))
      state.propsSchema = []
      renderPropsEditor()
      return
    }
    state.propsSchema = weuiNormalizeSchema(res.schema)
    state.propsValues = res.values && typeof res.values === 'object' ? { ...res.values } : {}
    state.propsDefaults = res.defaults && typeof res.defaults === 'object' ? { ...res.defaults } : {}
    renderPropsEditor()
  }

  const handlePropsReset = async () => {
    if (disposed || !state.propsOpenId) return
    clearPropsDebounce()
    const targetId = state.propsOpenId
    const res = await requestApi(`/props/${encodeURIComponent(targetId)}`, {
      method: 'POST',
      json: { values: { ...state.propsDefaults }, reset: true, applyLive: true },
    })
    if (disposed || res.aborted || state.propsOpenId !== targetId) return
    if (!res.ok) {
      onToast(tr('weToastReqFailed', { err: res.error || 'Error' }))
      return
    }
    state.propsValues = res.values && typeof res.values === 'object'
      ? { ...res.values }
      : { ...state.propsDefaults }
    renderPropsEditor()
    onToast(tr('weToastPropsReset'))
  }

  const hydrateStatus = async () => {
    const res = await requestApi('/status', { method: 'GET' })
    if (disposed || res.aborted || !res.ok) return
    state.steamDetectedRoot = res.steamDetectedRoot || ''
    state.authorizedRoot = res.authorizedRoot || ''
    if (typeof res.weExePath === 'string') state.weExePath = res.weExePath
    if (typeof res.weInstalled === 'boolean') state.weInstalled = res.weInstalled
    if (res.dlc && typeof res.dlc === 'object') {
      state.dlc = { ...state.dlc, ...res.dlc }
    }
    if (res.activeScene !== undefined) {
      state.activeScene = res.activeScene || null
      if (state.activeScene?.workshopId) state.activeItemId = String(state.activeScene.workshopId)
    }
    const preferredRoot = state.authorizedRoot || state.steamDetectedRoot
    if (preferredRoot && !state.userEditedRoot) {
      state.rootInputText = preferredRoot
      rootInputEl.value = preferredRoot
    }
    if (res.scan && typeof res.scan === 'object') {
      if (res.scan.stats) state.stats = res.scan.stats
      if (res.scan.scannedAt) state.scannedAt = res.scan.scannedAt
      if (Array.isArray(res.scan.items) && res.scan.items.length) {
        state.items = res.scan.items
      }
      if ((Number(res.scan.count) || state.items.length) > 0) {
        setStatusLine(formatScanSummary(res.scan.stats || { total: res.scan.count }), 'ok')
      }
    }
    syncAll()
    if (state.authorizedRoot && Number(res.scan?.count) > 0 && !state.items.length) {
      void handleScan(false, true)
    }
  }

  const setLocale = (nextT, nextLang) => {
    if (typeof nextT === 'function') tFn = nextT
    if (nextLang) currentLang = nextLang
    if (state.items.length) setStatusLine(formatScanSummary(state.stats), 'ok')
    syncAll()
  }

  const onWeStateChange = (ev) => {
    if (disposed) return
    const detail = ev?.detail && typeof ev.detail === 'object' ? ev.detail : wallpaper?.getWeActiveState?.()
    if (!detail || typeof detail !== 'object' || (!detail.activeScene && !detail.kind)) {
      state.activeScene = null
      state.activeItemId = ''
    } else {
      state.activeScene = detail.activeScene || null
      const id = detail.workshopId || detail.id || detail.activeScene?.workshopId || ''
      state.activeItemId = id ? String(id) : ''
    }
    syncHeaderAndBadge()
    renderDlcCard()
    renderGrid()
  }
  try { win?.addEventListener?.('dsh-prism-we-state-change', onWeStateChange) } catch { /* ignore */ }

  const dispose = () => {
    if (disposed) return
    disposed = true
    try { win?.removeEventListener?.('dsh-prism-we-state-change', onWeStateChange) } catch { /* ignore */ }
    clearPropsDebounce()
    clearDlcHighlight()
    for (const ctrl of activeControllers) {
      try { ctrl.abort() } catch { /* ignore */ }
    }
    activeControllers.clear()
    if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      for (const u of objectUrls) {
        try { URL.revokeObjectURL(u) } catch { /* ignore */ }
      }
    }
    objectUrls.clear()
    propRowBindings = []
  }

  syncAll()
  const ready = hydrateStatus()

  return {
    el: rootEl,
    ready,
    getLang: () => currentLang,
    setLocale,
    refreshStatus: hydrateStatus,
    dispose,
  }
}
