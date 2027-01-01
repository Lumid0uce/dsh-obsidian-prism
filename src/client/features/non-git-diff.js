/**
 * Guarded non-Git inline Diff for DSH.
 *
 * DSH can expose a read-only `getCodeActionDiff` language-service method for
 * edits that are not present in a Git worktree.  This adapter deliberately
 * does not read files, call fetch, or guess a path: it only adds an affordance
 * when a host bridge and an exact cascade/step identity are already present in
 * the rendered diff row.
 */
import { createTranslator } from '../../shared/i18n.js'

const DIFF_MARKER_SELECTOR = [
  '[data-testid="diff-line-count"]',
  '[data-ag-diff-chip="1"]',
  '[data-ag-diff-uri]',
  '[data-code-action-diff]',
].join(', ')
const OWN_BUTTON = 'data-dsh-prism-inline-diff-button'
const OWN_PANEL = 'data-dsh-prism-inline-diff-panel'

export function diffPreviewTone(result = {}) {
  const additions = Number(result?.additions) || 0
  const deletions = Number(result?.deletions) || 0
  if (additions === 0 && deletions === 0) return 'neutral'
  if (additions > 0 && deletions > 0) return 'mixed'
  return additions > 0 ? 'additions' : 'deletions'
}

const NGD_KW_SET = new Set([
  'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue',
  'debugger', 'default', 'delete', 'do', 'else', 'enum', 'export', 'extends',
  'false', 'finally', 'for', 'from', 'function', 'if', 'implements', 'import',
  'in', 'instanceof', 'interface', 'let', 'new', 'null', 'of', 'package',
  'private', 'protected', 'public', 'readonly', 'return', 'static', 'super',
  'switch', 'this', 'throw', 'true', 'try', 'type', 'typeof', 'undefined',
  'var', 'void', 'while', 'with', 'yield',
  'def', 'elif', 'except', 'lambda', 'None', 'True', 'False', 'pass', 'raise',
  'fn', 'impl', 'match', 'mod', 'mut', 'pub', 'struct', 'trait', 'use', 'where',
  'func', 'go', 'chan', 'defer', 'range', 'select',
])

const NGD_EXT_TO_LANG = Object.freeze({
  js: 'js', mjs: 'js', cjs: 'js', jsx: 'js',
  ts: 'ts', tsx: 'ts', mts: 'ts', cts: 'ts',
  py: 'py', rs: 'rs', go: 'go', css: 'css', scss: 'css',
  html: 'html', htm: 'html', xml: 'html', svg: 'html',
  json: 'json', jsonc: 'json', md: 'md', sh: 'sh', bash: 'sh', ps1: 'sh',
  sql: 'sql', yml: 'yaml', yaml: 'yaml',
})

function ngdIsWordStart(ch) {
  return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_' || ch === '$'
}
function ngdIsWordChar(ch) {
  return ngdIsWordStart(ch) || (ch >= '0' && ch <= '9')
}
function ngdIsDigit(ch) {
  return ch >= '0' && ch <= '9'
}

export function ngdInferLang(filePath) {
  const s = String(filePath || '').trim().toLowerCase()
  const dot = s.lastIndexOf('.')
  if (dot < 0) return 'txt'
  const ext = s.slice(dot + 1)
  return NGD_EXT_TO_LANG[ext] || ext || 'txt'
}

export function ngdTokenizeCodeLine(line, lang = 'js') {
  const s = String(line || '')
  const n = s.length
  if (!n) return []
  const out = []
  let plain = ''
  const flushPlain = () => {
    if (plain) {
      out.push({ t: '', v: plain })
      plain = ''
    }
  }
  const isPyOrSh = lang === 'py' || lang === 'sh' || lang === 'yaml'
  const isSql = lang === 'sql'
  const isCss = lang === 'css'
  let i = 0
  while (i < n) {
    const ch = s[i]
    const next = i + 1 < n ? s[i + 1] : ''
    if ((ch === '/' && next === '/') || (isPyOrSh && ch === '#') || (isSql && ch === '-' && next === '-')) {
      flushPlain()
      out.push({ t: 'cmt', v: s.slice(i) })
      break
    }
    if (ch === '/' && next === '*') {
      flushPlain()
      const close = s.indexOf('*/', i + 2)
      const end = close >= 0 ? close + 2 : n
      out.push({ t: 'cmt', v: s.slice(i, end) })
      i = end
      continue
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      flushPlain()
      let j = i + 1
      while (j < n) {
        if (s[j] === '\\' && j + 1 < n) { j += 2; continue }
        if (s[j] === ch) { j += 1; break }
        j += 1
      }
      out.push({ t: 'str', v: s.slice(i, j) })
      i = j
      continue
    }
    if (isCss && ch === '@' && i + 1 < n && ngdIsWordStart(s[i + 1])) {
      flushPlain()
      let j = i + 2
      while (j < n && (ngdIsWordChar(s[j]) || s[j] === '-')) j += 1
      out.push({ t: 'kw', v: s.slice(i, j) })
      i = j
      continue
    }
    if (ngdIsDigit(ch)) {
      const prev = i > 0 ? s[i - 1] : ''
      if (!prev || !ngdIsWordChar(prev)) {
        flushPlain()
        let j = i + 1
        while (j < n && (ngdIsWordChar(s[j]) || s[j] === '.')) j += 1
        out.push({ t: 'num', v: s.slice(i, j) })
        i = j
        continue
      }
    }
    if (ngdIsWordStart(ch)) {
      let j = i + 1
      while (j < n && ngdIsWordChar(s[j])) j += 1
      const word = s.slice(i, j)
      let k = j
      while (k < n && s[k] === ' ') k += 1
      if (NGD_KW_SET.has(word)) {
        flushPlain()
        out.push({ t: 'kw', v: word })
        i = j
        continue
      }
      if (k < n && s[k] === '(') {
        flushPlain()
        out.push({ t: 'fn', v: word })
        i = j
        continue
      }
      plain += word
      i = j
      continue
    }
    plain += ch
    i += 1
  }
  flushPlain()
  return out
}

function ngdTokenizeWordPieces(line) {
  const s = String(line || '')
  const n = s.length
  const out = []
  let i = 0
  while (i < n) {
    const ch = s[i]
    const st = i
    if (ngdIsWordChar(ch)) {
      i += 1
      while (i < n && ngdIsWordChar(s[i])) i += 1
    } else if (ch === ' ' || ch === '\t') {
      i += 1
      while (i < n && (s[i] === ' ' || s[i] === '\t')) i += 1
    } else {
      i += 1
    }
    out.push({ start: st, end: i, text: s.slice(st, i) })
  }
  return out
}

function ngdCollectWordSpans(pieces, matchedIdxSet, rawLine) {
  const spans = []
  let curStart = -1
  let curEnd = -1
  const flush = () => {
    if (curStart >= 0 && curEnd > curStart && /\S/.test(rawLine.slice(curStart, curEnd))) {
      spans.push({ start: curStart, end: curEnd })
    }
    curStart = -1
    curEnd = -1
  }
  for (let i = 0; i < pieces.length; i += 1) {
    if (matchedIdxSet.has(i)) { flush(); continue }
    const p = pieces[i]
    if (curStart < 0) {
      if (!/\S/.test(p.text)) continue
      curStart = p.start
      curEnd = p.end
    } else {
      curEnd = p.end
    }
  }
  flush()
  for (let i = 0; i < spans.length; i += 1) {
    const sub = rawLine.slice(spans[i].start, spans[i].end)
    const leadWs = sub.length - sub.replace(/^[ \t]+/, '').length
    const trailWs = sub.length - sub.replace(/[ \t]+$/, '').length
    spans[i].start += leadWs
    spans[i].end -= trailWs
  }
  return spans.filter((sp) => sp.end > sp.start)
}

export function ngdComputeInlineWordDiff(delLine, addLine) {
  const empty = { ok: false, delSpans: [], addSpans: [] }
  const sA = String(delLine ?? '')
  const sB = String(addLine ?? '')
  if (!sA || !sB || sA === sB || sA.length > 320 || sB.length > 320) return empty
  const a = ngdTokenizeWordPieces(sA)
  const b = ngdTokenizeWordPieces(sB)
  if (!a.length || !b.length || a.length > 160 || b.length > 160) return empty

  let p = 0
  while (p < a.length && p < b.length && a[p].text === b[p].text) p += 1
  let s = 0
  while (p + s < a.length && p + s < b.length && a[a.length - 1 - s].text === b[b.length - 1 - s].text) s += 1

  const mA = new Set()
  const mB = new Set()
  for (let i = 0; i < p; i += 1) { mA.add(i); mB.add(i) }
  for (let i = 0; i < s; i += 1) { mA.add(a.length - 1 - i); mB.add(b.length - 1 - i) }

  const lenA = a.length - p - s
  const lenB = b.length - p - s
  if (lenA > 0 && lenB > 0) {
    const cols = lenB + 1
    const dp = new Uint16Array((lenA + 1) * cols)
    for (let i = lenA - 1; i >= 0; i -= 1) {
      const rowOff = i * cols
      const nextOff = (i + 1) * cols
      const txtA = a[p + i].text
      for (let j = lenB - 1; j >= 0; j -= 1) {
        dp[rowOff + j] = txtA === b[p + j].text ? dp[nextOff + j + 1] + 1 : Math.max(dp[nextOff + j], dp[rowOff + j + 1])
      }
    }
    let i = 0
    let j = 0
    while (i < lenA && j < lenB) {
      if (a[p + i].text === b[p + j].text) { mA.add(p + i); mB.add(p + j); i += 1; j += 1 }
      else if (dp[(i + 1) * cols + j] >= dp[i * cols + j + 1]) i += 1
      else j += 1
    }
  }

  const delSpans = ngdCollectWordSpans(a, mA, sA)
  const addSpans = ngdCollectWordSpans(b, mB, sB)
  if (!delSpans.length && !addSpans.length) return empty
  const delTrim = sA.trim().length
  const addTrim = sB.trim().length
  const delChanged = delSpans.reduce((acc, sp) => acc + (sp.end - sp.start), 0)
  const addChanged = addSpans.reduce((acc, sp) => acc + (sp.end - sp.start), 0)
  if ((delTrim > 0 && delChanged / delTrim > 0.75) || (addTrim > 0 && addChanged / addTrim > 0.75)) return empty
  return { ok: true, delSpans, addSpans }
}

export function ngdBuildHunkView(lines, opts = {}) {
  const list = Array.isArray(lines) ? lines : []
  const ctx = typeof opts.context === 'number' && opts.context >= 0 ? opts.context : 3
  const expandedGaps = opts.expandedGaps || {}
  const expanded = Boolean(opts.expanded)
  if (!list.length) return { items: [], gapCount: 0 }
  if (expanded) {
    return { items: list.map((row, idx) => ({ type: row?.kind === 'meta' ? 'meta' : 'line', row, idx })), gapCount: 0 }
  }
  const keep = new Uint8Array(list.length)
  let hasChange = false
  for (let i = 0; i < list.length; i += 1) {
    const k = list[i]?.kind
    if (k === 'add' || k === 'del') {
      hasChange = true
      const lo = Math.max(0, i - ctx)
      const hi = Math.min(list.length - 1, i + ctx)
      for (let j = lo; j <= hi; j += 1) keep[j] = 1
    } else if (k === 'meta') {
      keep[i] = 1
    }
  }
  if (!hasChange) {
    return { items: list.map((row, idx) => ({ type: row?.kind === 'meta' ? 'meta' : 'line', row, idx })), gapCount: 0 }
  }
  const items = []
  let gapCount = 0
  let i = 0
  while (i < list.length) {
    if (keep[i]) {
      items.push({ type: list[i]?.kind === 'meta' ? 'meta' : 'line', row: list[i], idx: i })
      i += 1
      continue
    }
    const startIdx = i
    while (i < list.length && !keep[i]) i += 1
    const count = i - startIdx
    const gapId = `gap-${startIdx}-${i}`
    if (count <= 2 || expandedGaps[gapId]) {
      for (let k = startIdx; k < i; k += 1) items.push({ type: 'line', row: list[k], idx: k })
    } else {
      gapCount += 1
      items.push({ type: 'gap', gapId, startIdx, endIdx: i, count })
    }
  }
  return { items, gapCount }
}

export function ngdBuildWordDiffMap(items) {
  const map = new Map()
  if (!Array.isArray(items) || !items.length) return map
  let i = 0
  while (i < items.length) {
    if (items[i]?.type !== 'line' || items[i].row?.kind !== 'del') { i += 1; continue }
    const delRun = []
    while (i < items.length && items[i]?.type === 'line' && items[i].row?.kind === 'del') { delRun.push(items[i]); i += 1 }
    const addRun = []
    while (i < items.length && items[i]?.type === 'line' && items[i].row?.kind === 'add') { addRun.push(items[i]); i += 1 }
    if (!addRun.length) continue
    if (delRun.length === addRun.length || (delRun.length === 1 && addRun.length <= 3)) {
      const pairs = Math.min(delRun.length, addRun.length)
      for (let k = 0; k < pairs; k += 1) {
        const res = ngdComputeInlineWordDiff(delRun[k].row.text, addRun[k].row.text)
        if (!res.ok) continue
        if (res.delSpans.length) map.set(delRun[k].idx, { spans: res.delSpans, cls: 'op-dt-word-del' })
        if (res.addSpans.length) map.set(addRun[k].idx, { spans: res.addSpans, cls: 'op-dt-word-add' })
      }
    }
  }
  return map
}

export function ngdRenderSyntaxCode(doc, el, text, lang, wordSpans, wordCls) {
  el.textContent = ''
  const tokens = ngdTokenizeCodeLine(text, lang)
  if (!tokens.length) return
  if (!doc || typeof doc.createTextNode !== 'function' || typeof doc.createElement !== 'function') {
    el.textContent = String(text || '')
    return
  }
  const hasWord = Array.isArray(wordSpans) && wordSpans.length > 0 && wordCls
  const appendPiece = (parent, tokType, sliceStr) => {
    if (!sliceStr) return
    if (!tokType) parent.appendChild(doc.createTextNode(sliceStr))
    else {
      const sp = doc.createElement('span')
      sp.className = `op-dt-${tokType}`
      sp.textContent = sliceStr
      parent.appendChild(sp)
    }
  }
  if (!hasWord) {
    for (let i = 0; i < tokens.length; i += 1) appendPiece(el, tokens[i].t, tokens[i].v)
    return
  }
  let pos = 0
  let wIdx = 0
  let wWrap = null
  const flushWrap = () => {
    if (wWrap) {
      el.appendChild(wWrap)
      wWrap = null
    }
  }
  for (let i = 0; i < tokens.length; i += 1) {
    const tk = tokens[i]
    const val = tk.v
    const endPos = pos + val.length
    let cursor = pos
    while (cursor < endPos) {
      while (wIdx < wordSpans.length && wordSpans[wIdx].end <= cursor) { flushWrap(); wIdx += 1 }
      const sp = wIdx < wordSpans.length ? wordSpans[wIdx] : null
      if (sp && cursor >= sp.start && cursor < sp.end) {
        if (!wWrap) {
          wWrap = doc.createElement('span')
          wWrap.className = wordCls
        }
        const next = Math.min(endPos, sp.end)
        appendPiece(wWrap, tk.t, val.slice(cursor - pos, next - pos))
        cursor = next
        if (cursor >= sp.end) { flushWrap(); wIdx += 1 }
      } else {
        flushWrap()
        const next = sp && sp.start > cursor && sp.start < endPos ? sp.start : endPos
        appendPiece(el, tk.t, val.slice(cursor - pos, next - pos))
        cursor = next
      }
    }
    pos = endPos
  }
  flushWrap()
}
const MAX_BYTES = 196_608
const MAX_LINES = 1_200
const MAX_LINE_CHARS = 240

const NGD_NON_FS_SCHEME_RE = /^(?:https?:\/\/|dsh-resource:|blob:|data:|mailto:|javascript:|sidebar:|about:)/i
const SENSITIVE_PATH_RE = /(?:^|[\\/])(?:\.env(?:\.[^\\/]*)?|id_(?:rsa|ed25519|dsa|ecdsa)(?:\.pub)?|credentials(?:\.json)?|secrets?(?:\.(?:json|ya?ml|toml|env))?|\.npmrc|\.netrc|\.pypirc|state\.vscdb(?:-wal|-shm)?)(?:$|[\\/])|\.(?:pem|key|p12|pfx|jks|keystore)$|(?:^|[\\/])\.(?:ssh|aws|kube|gnupg)(?:[\\/]|$)|[\\/]conversations[\\/][^\\/]+\.db(?:-wal|-shm)?$/i

function ngdStr(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function ngdRawPathStr(value) {
  if (typeof value !== 'string') return ''
  return value.trim() ? value.replace(/^[ \t\r\n]+/, '') : ''
}

function ngdAttr(node, names) {
  if (!node || typeof node.getAttribute !== 'function') return ''
  for (const name of names) {
    const value = ngdStr(node.getAttribute(name))
    if (value) return value
  }
  return ''
}

function ngdPathAttr(node, names) {
  if (!node || typeof node.getAttribute !== 'function') return ''
  for (const name of names) {
    const value = ngdRawPathStr(node.getAttribute(name))
    if (value) return value
  }
  return ''
}

function numberAttr(node, names) {
  const value = ngdAttr(node, names)
  if (!value || !/^-?\d+$/.test(value)) return null
  const number = Number(value)
  return Number.isSafeInteger(number) && number >= 0 ? number : null
}

// Host bridge metadata is not DOM text: Number(null) and Number('') both
// produce 0, which can silently redirect a diff request to the first step.
// Accept only an actual non-negative integer or a non-empty decimal string.
function safeNonNegativeInt(value) {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value >= 0 ? value : null
  }
  if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) return null
  const number = Number(value.trim())
  return Number.isSafeInteger(number) ? number : null
}

function safeStatCount(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? Math.trunc(value) : null
  }
  if (typeof value !== 'string' || !/^\d+(?:\.\d+)?$/.test(value.trim())) return null
  const number = Number(value.trim())
  return Number.isFinite(number) ? Math.trunc(number) : null
}

function ngdStripFileScheme(raw) {
  let value = ngdRawPathStr(raw)
  if (!value) return ''
  if (/^file:\/\//i.test(value)) {
    value = value.slice(7)
    if (/^localhost(?=[\\/])/i.test(value)) value = value.slice(9)
    try { value = decodeURIComponent(value) } catch { /* keep the raw value */ }
    if (/^\/[A-Za-z]:[\\/]/.test(value)) value = value.slice(1)
    return value
  }
  if (/^file:(?=[A-Za-z]:[\\/]|\/)/i.test(value)) {
    value = value.slice(5)
    try { value = decodeURIComponent(value) } catch { /* keep the raw value */ }
    return value
  }
  if (value.includes('%')) {
    try { value = decodeURIComponent(value) } catch { /* keep the raw value */ }
  }
  if (/^\/[A-Za-z]:[\\/]/.test(value)) value = value.slice(1)
  return value
}

export function ngdHasNonDriveColonPath(raw) {
  const trimmed = ngdStr(raw)
  if (!trimmed || NGD_NON_FS_SCHEME_RE.test(trimmed)) return false
  const value = ngdStripFileScheme(raw)
  if (!value) return false
  const rawSegs = value.replace(/\\/g, '/').split('/').filter(Boolean)
  for (let idx = 0; idx < rawSegs.length; idx += 1) {
    const seg = rawSegs[idx]
    if (seg.includes(':') && !(idx === 0 && /^[a-zA-Z]:$/.test(seg))) return true
  }
  return false
}

export function ngdHasTrailingDotOrSpaceSegment(raw) {
  const trimmed = ngdStr(raw)
  if (!trimmed || NGD_NON_FS_SCHEME_RE.test(trimmed)) return false
  const value = ngdStripFileScheme(raw)
  if (!value) return false
  const rawSegs = value.replace(/\\/g, '/').split('/').filter(Boolean)
  for (let idx = 0; idx < rawSegs.length; idx += 1) {
    const seg = rawSegs[idx]
    if (seg !== '.' && seg !== '..' && /[. ]$/.test(seg)) return true
  }
  return false
}

export function isSensitiveDiffPath(raw) {
  const rawStr = ngdRawPathStr(raw)
  if (!rawStr) return false
  if (NGD_NON_FS_SCHEME_RE.test(rawStr.trim())) return false
  const value = ngdStripFileScheme(rawStr)
  if (!value) return false
  if (/[\x00-\x1f\x7f]/.test(value)) return true
  if (/^(?:\\\\|\/\/)/.test(value) || /(?:^|[\\/])\.\.(?:[\\/]|$)/.test(value)) return true
  if (/^[A-Za-z]:$/.test(value)) return true
  if (ngdHasNonDriveColonPath(rawStr) || ngdHasTrailingDotOrSpaceSegment(rawStr)) return true
  const cleanedForSensitive = value
    .replace(/\\/g, '/')
    .split('/')
    .map((seg) => (seg === '.' || seg === '..' ? seg : seg.replace(/[. ]+$/, '')))
    .join('/')
  return SENSITIVE_PATH_RE.test(value) || SENSITIVE_PATH_RE.test(cleanedForSensitive)
}

export function isSafeDiffPath(raw) {
  const rawStr = ngdRawPathStr(raw)
  if (!rawStr) return false
  if (NGD_NON_FS_SCHEME_RE.test(rawStr.trim())) return false
  const value = ngdStripFileScheme(rawStr)
  if (!value || value.endsWith('/') || value.endsWith('\\')) return false
  return !isSensitiveDiffPath(rawStr)
}

function parentNodes(node, limit = 14) {
  const out = []
  let current = node
  for (let i = 0; current && i < limit; i++, current = current.parentElement) out.push(current)
  return out
}

export function extractNonGitDiffPayload(badge, row, win = globalThis) {
  const nodes = [...new Set([...parentNodes(badge), ...parentNodes(row)])]
  let cascadeId = ''
  let stepIndex = null
  let uri = ''
  let fileName = ''
  let workspaceRoot = ''
  let sessionId = ''
  const bridges = [win?.__agPrismHostLsBridge, win?.__dshPrismHostLsBridge, win?.__dshHostLsBridge].filter(Boolean)
  for (const bridge of bridges) {
    if (typeof bridge.readStepMeta !== 'function') continue
    try {
      const meta = bridge.readStepMeta(badge) || bridge.readStepMeta(row)
      if (meta && typeof meta === 'object') {
        cascadeId = ngdStr(meta.cascadeId || meta.conversationId)
        const metaStepIndex = safeNonNegativeInt(meta.stepIndex)
        if (metaStepIndex !== null) stepIndex = metaStepIndex
        uri = ngdRawPathStr(meta.uri || meta.filePath || meta.path)
        workspaceRoot = ngdRawPathStr(meta.workspaceRoot || meta.cwd)
        sessionId = ngdStr(meta.sessionId || meta.conversationId)
      }
    } catch { /* host metadata is optional */ }
    if (cascadeId && stepIndex !== null) break
  }
  for (const node of nodes) {
    cascadeId ||= ngdAttr(node, ['data-cascade-id', 'data-cascade', 'data-conversation-id'])
    if (stepIndex === null) stepIndex = numberAttr(node, ['data-step-index', 'data-step', 'data-cascade-step'])
    uri ||= ngdPathAttr(node, ['data-ag-diff-uri', 'data-file-path', 'data-uri', 'data-path', 'data-file'])
    workspaceRoot ||= ngdPathAttr(node, ['data-workspace-root', 'data-cwd'])
    sessionId ||= ngdAttr(node, ['data-session-id', 'data-cascade-session', 'data-conversation-id'])
    fileName ||= ngdAttr(node, ['data-file-name', 'data-filename'])
  }
  if (!fileName && uri) fileName = uri.split(/[\\/]/).pop() || ''
  return { cascadeId, stepIndex, uri, fileName, workspaceRoot, sessionId }
}

function lineObject(value) {
  if (typeof value === 'string') return { kind: 'context', text: value.slice(0, MAX_LINE_CHARS), oldLine: null, newLine: null }
  if (!value || typeof value !== 'object') return null
  const rawKind = String(value.kind || value.type || value.sign || '').toLowerCase()
  const text = String(value.text ?? value.content ?? value.value ?? value.line ?? '')
  if (!text && !rawKind) return null
  const kind = rawKind === 'add' || rawKind === '+' || rawKind === 'addition' ? 'add'
    : rawKind === 'del' || rawKind === '-' || rawKind === 'deletion' || rawKind === 'remove' ? 'del'
      : rawKind === 'meta' || rawKind === 'hunk' || rawKind === '@@' ? 'meta' : 'context'
  const oldLine = safeNonNegativeInt(value.oldLine ?? value.oldLineNumber)
  const newLine = safeNonNegativeInt(value.newLine ?? value.newLineNumber ?? value.lineNumber)
  return { kind, text: text.slice(0, MAX_LINE_CHARS), oldLine, newLine }
}

function parseUnified(text) {
  const source = String(text).slice(0, MAX_BYTES)
  const lines = source.split(/\r?\n/)
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop()
  lines.splice(MAX_LINES)
  let isNewFile = false
  let oldLine = null
  let newLine = null
  let inHunk = false
  let inBinaryPatch = false
  const result = []
  for (const line of lines) {
    if (!inHunk && !inBinaryPatch) {
      if (line === '--- /dev/null' || line.startsWith('--- /dev/null\t')) isNewFile = true
      if (line === '+++ /dev/null' || line.startsWith('+++ /dev/null\t')) isNewFile = false
    }
    const hunk = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line)
    if (hunk) {
      inHunk = true
      inBinaryPatch = false
      oldLine = Number(hunk[1]); newLine = Number(hunk[3])
      result.push({ kind: 'meta', text: line.slice(0, MAX_LINE_CHARS), oldLine: null, newLine: null })
    } else if (line.startsWith('diff ')) {
      inHunk = false
      inBinaryPatch = false
      result.push({ kind: 'meta', text: line.slice(0, MAX_LINE_CHARS), oldLine: null, newLine: null })
    } else if (!inHunk && (line.startsWith('+++ ') || line.startsWith('--- ') || line.startsWith('index ')
      || line.startsWith('Binary files ') || line === 'GIT binary patch')) {
      inBinaryPatch = line === 'GIT binary patch'
      result.push({ kind: 'meta', text: line.slice(0, MAX_LINE_CHARS), oldLine: null, newLine: null })
    } else if (inBinaryPatch) {
      result.push({ kind: 'meta', text: line.slice(0, MAX_LINE_CHARS), oldLine: null, newLine: null })
    } else if (line === '\\ No newline at end of file') {
      result.push({ kind: 'meta', text: line, oldLine: null, newLine: null })
    } else if (line.startsWith('+')) {
      result.push({ kind: 'add', text: line.slice(1, MAX_LINE_CHARS + 1), oldLine: null, newLine })
      if (newLine !== null) newLine++
    } else if (line.startsWith('-')) {
      result.push({ kind: 'del', text: line.slice(1, MAX_LINE_CHARS + 1), oldLine, newLine: null })
      if (oldLine !== null) oldLine++
    } else {
      result.push({ kind: 'context', text: line.startsWith(' ') ? line.slice(1, MAX_LINE_CHARS + 1) : line.slice(0, MAX_LINE_CHARS), oldLine, newLine })
      if (oldLine !== null) oldLine++
      if (newLine !== null) newLine++
    }
  }
  return { lines: result, isNewFile }
}

function findRawDiff(raw) {
  if (typeof raw === 'string') return raw
  if (!raw || typeof raw !== 'object') return ''
  for (const key of ['unifiedDiff', 'unified_diff', 'patch', 'diffText', 'rawDiff', 'gitDiff', 'codeDiff', 'diff', 'text', 'content', 'value']) {
    if (typeof raw[key] === 'string' && raw[key].trim()) return raw[key]
  }
  if (raw.result && raw.result !== raw) return findRawDiff(raw.result)
  if (raw.value && raw.value !== raw) return findRawDiff(raw.value)
  return ''
}

function unwrapDiffPayload(raw) {
  let value = raw
  for (let i = 0; i < 4 && value && typeof value === 'object'; i++) {
    if (value.ok === false) return null
    if (Array.isArray(value.lines) || Array.isArray(value.structuredLines) || typeof value.diff === 'string' || typeof value.unifiedDiff === 'string') return value
    const next = value.value ?? value.result ?? value.data ?? value.payload ?? (value.diff && typeof value.diff === 'object' ? value.diff : null)
    if (!next || next === value) break
    value = next
  }
  return value
}

export function normalizeNonGitDiffResponse(raw) {
  if (raw && typeof raw === 'object' && raw.ok === false) return null
  const payload = unwrapDiffPayload(raw)
  if (!payload) return null
  const text = findRawDiff(payload)
  let lines = []
  let isNewFile = Boolean(payload?.isNewFile === true || payload?.isCreated === true || payload?.mode === 'new-file')
  if (text) {
    const parsed = parseUnified(text)
    lines = parsed.lines
    isNewFile ||= parsed.isNewFile
  } else {
    const source = Array.isArray(payload?.lines) ? payload.lines : Array.isArray(payload?.structuredLines) ? payload.structuredLines : []
    lines = source.slice(0, MAX_LINES).map(lineObject).filter(Boolean)
  }
  if (!lines.length) return null
  const reportedAdditions = safeStatCount(payload?.additions)
  const reportedDeletions = safeStatCount(payload?.deletions)
  const reportedTotalLines = safeStatCount(payload?.totalLines)
  const additions = reportedAdditions ?? lines.filter(line => line.kind === 'add').length
  const deletions = reportedDeletions ?? lines.filter(line => line.kind === 'del').length
  return {
    lines,
    additions: Math.max(0, Math.trunc(additions)),
    deletions: Math.max(0, Math.trunc(deletions)),
    isNewFile: Boolean(isNewFile || (additions > 0 && deletions === 0)),
    totalLines: reportedTotalLines ?? lines.length,
    truncated: lines.length >= MAX_LINES || String(text).length > MAX_BYTES,
    fileName: ngdStr(payload?.fileName),
    mode: ngdStr(payload?.mode) || 'ls-step-diff',
  }
}

function ngdGetService(get, name) {
  try { return typeof get === 'function' ? get(name) : undefined } catch { return undefined }
}

export function findNonGitDiffProvider(get, win = globalThis) {
  for (const name of ['languageServer', 'languageService', 'ls', 'codeActions', 'codeAction']) {
    const service = ngdGetService(get, name)
    if (typeof service?.getCodeActionDiff === 'function') return { kind: 'service', target: service }
    if (typeof service?.callLs === 'function') return { kind: 'bridge', target: service }
  }
  for (const bridge of [win?.__agPrismHostLsBridge, win?.__dshPrismHostLsBridge, win?.__dshHostLsBridge]) {
    if (typeof bridge?.getCodeActionDiff === 'function') return { kind: 'service', target: bridge }
    if (typeof bridge?.callLs === 'function') return { kind: 'bridge', target: bridge }
  }
  return null
}

export async function callNonGitDiff(provider, payload) {
  if (!provider || !payload?.cascadeId || !Number.isSafeInteger(payload.stepIndex)) throw new Error('inlineDiffUnavailable')
  if (payload.uri && isSensitiveDiffPath(payload.uri)) throw new Error('inlineDiffSensitive')
  const request = { cascadeId: String(payload.cascadeId), stepIndex: payload.stepIndex }
  const raw = provider.kind === 'bridge'
    ? await provider.target.callLs('getCodeActionDiff', request)
    : await provider.target.getCodeActionDiff(request)
  const result = normalizeNonGitDiffResponse(raw)
  if (!result) throw new Error('inlineDiffEmpty')
  if (!result.fileName) result.fileName = payload.fileName || ''
  return result
}

function localPreviewPath(raw) {
  const rawStr = ngdRawPathStr(raw)
  if (!rawStr || NGD_NON_FS_SCHEME_RE.test(rawStr.trim()) || isSensitiveDiffPath(rawStr)) return ''
  const value = ngdStripFileScheme(rawStr)
  return /^(?:[A-Za-z]:[\\/]|\/(?!\/))/.test(value) ? value : ''
}

export function findNonGitNativePreview(get) {
  const sidebar = ngdGetService(get, 'betterSidebar')
  return typeof sidebar?.openFile === 'function' ? { kind: 'betterSidebar', target: sidebar } : null
}

export function openNonGitNativePreview(provider, payload) {
  const path = localPreviewPath(payload?.uri)
  if (!provider || !path || !payload?.sessionId || isSensitiveDiffPath(payload?.uri) || isSensitiveDiffPath(path)) throw new Error('inlineDiffNativeUnavailable')
  const scope = { sessionId: String(payload.sessionId) }
  if (payload.workspaceRoot && !isSensitiveDiffPath(payload.workspaceRoot) && !NGD_NON_FS_SCHEME_RE.test(ngdStr(payload.workspaceRoot))) scope.cwd = payload.workspaceRoot
  provider.target.openFile(scope, path)
  return true
}

function removeOwned(root, attrName) {
  try { for (const node of root.querySelectorAll?.(`[${attrName}="1"]`) || []) node.remove() } catch { /* optional DOM */ }
}

export function createNonGitDiffController(ctx, store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  const win = options.window || (typeof window !== 'undefined' ? window : globalThis)
  const get = name => {
    try { return ctx && typeof ctx.get === 'function' ? ctx.get(name) : ctx?.[name] } catch { return undefined }
  }
  if (!doc?.querySelectorAll || !doc?.createElement) return { dispose() {}, scan() {}, getDebugState: () => ({ destroyed: false, mountedButtons: 0, openPanels: 0 }) }
  let destroyed = false
  let timer = null
  let observer = null
  const listeners = new Set()
  const pendingTimers = new Set()
  const buttonResetTimers = new WeakMap()

  const clearButtonTimer = (btn) => {
    const prev = buttonResetTimers.get(btn)
    if (prev !== undefined) {
      clearTimeout(prev)
      pendingTimers.delete(prev)
      buttonResetTimers.delete(btn)
    }
  }

  const clearPendingTimers = () => {
    for (const tid of pendingTimers) clearTimeout(tid)
    pendingTimers.clear()
  }

  const translate = () => createTranslator(store?.get?.().language || 'auto').t
  const cleanup = () => {
    clearPendingTimers()
    listeners.clear()
    removeOwned(doc, OWN_BUTTON)
    removeOwned(doc, OWN_PANEL)
  }
  const showPanel = (row, payload, result, button) => {
    const old = row.querySelector?.(`[${OWN_PANEL}="1"]`)
    if (old) old.remove()
    const previousFocus = doc.activeElement
    const panel = doc.createElement('section')
    panel.className = 'op-inline-diff-panel'
    panel.setAttribute(OWN_PANEL, '1')
  panel.dataset.diffTone = diffPreviewTone(result)
    const head = doc.createElement('div')
    head.className = 'op-inline-diff-head'
    const title = doc.createElement('strong')
    title.textContent = result.fileName || payload.fileName || translate()('inlineDiffTitle')
    const stats = doc.createElement('span')
    stats.className = 'op-inline-diff-stats'
    stats.textContent = `+${result.additions} / -${result.deletions}`
    const copy = doc.createElement('button')
    copy.type = 'button'
    copy.className = 'op-inline-diff-copy'
    copy.textContent = translate()('inlineDiffCopy')
    copy.addEventListener('click', async () => {
      const text = result.lines.map(line => `${line.kind === 'add' ? '+' : line.kind === 'del' ? '-' : line.kind === 'context' ? ' ' : ''}${line.text}`).join('\n')
      try {
        if (typeof win?.navigator?.clipboard?.writeText !== 'function') throw new Error('clipboardUnavailable')
        await win.navigator.clipboard.writeText(text)
        if (!destroyed && copy.isConnected) copy.textContent = translate()('inlineDiffCopied')
      } catch {
        if (!destroyed && copy.isConnected) copy.textContent = translate()('inlineDiffCopyFailed')
      }
    })
    const close = doc.createElement('button')
    close.type = 'button'
    close.className = 'op-inline-diff-close'
    close.textContent = translate()('inlineDiffClose')
    const closePanel = () => {
      if (panel.parentNode) panel.remove()
      try {
        if (previousFocus?.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus({ preventScroll: true })
      } catch { /* focus restoration is best effort */ }
    }
    close.addEventListener('click', closePanel, { once: true })
    head.append(title, stats, copy, close)
    const body = doc.createElement('pre')
    body.className = 'op-inline-diff-body'
    const lang = ngdInferLang(result.fileName || payload.fileName || payload.uri || '')
    const expandedGaps = Object.create(null)
    let expandAll = false

    const renderBody = () => {
      while (body.firstChild) body.removeChild(body.firstChild)
      const view = ngdBuildHunkView(result.lines, { context: 3, expandedGaps, expanded: expandAll })
      const wordMap = ngdBuildWordDiffMap(view.items)
      for (const entry of view.items) {
        if (entry.type === 'gap') {
          const gapBtn = doc.createElement('button')
          gapBtn.type = 'button'
          gapBtn.className = 'op-inline-diff-gap'
          gapBtn.setAttribute('data-gap-id', entry.gapId)
          gapBtn.textContent = translate()('inlineDiffExpandGap').replace('{n}', String(entry.count))
          gapBtn.addEventListener('click', () => {
            expandedGaps[entry.gapId] = true
            renderBody()
          })
          body.appendChild(gapBtn)
          continue
        }
        const line = entry.row
        const item = doc.createElement('span')
        item.className = `op-inline-diff-line op-inline-diff-${line.kind}`
        item.setAttribute('data-kind', line.kind)
        if (line.oldLine !== null) item.setAttribute('data-old-line', String(line.oldLine))
        if (line.newLine !== null) item.setAttribute('data-new-line', String(line.newLine))
        const lineNo = line.kind === 'del' ? line.oldLine : line.newLine ?? line.oldLine
        const gutter = doc.createElement('span')
        gutter.className = 'op-inline-diff-gutter'
        const prefix = line.kind === 'add' ? '+' : line.kind === 'del' ? '-' : ' '
        gutter.textContent = `${lineNo === null || lineNo === undefined ? '' : String(lineNo).padStart(4, ' ')} ${prefix} `
        const code = doc.createElement('span')
        code.className = 'op-inline-diff-code'
        if (line.kind === 'meta') {
          code.textContent = line.text
        } else {
          const wd = wordMap.get(entry.idx)
          ngdRenderSyntaxCode(doc, code, line.text, lang, wd?.spans, wd?.cls)
        }
        item.append(gutter, code)
        body.appendChild(item)
      }
    }
    renderBody()
    panel.append(head, body)
    row.appendChild(panel)
    try { close.focus({ preventScroll: true }) } catch { /* optional host focus API */ }
    button.textContent = translate()('inlineDiffOpen')
  }
  const attach = (badge) => {
    if (badge.closest?.(`[${OWN_BUTTON}="1"]`)) return
    const row = badge.closest?.('[data-ag-tool-row="1"], [data-testid="changed-files-card"]') || badge.parentElement
    if (!row) return
    const payload = extractNonGitDiffPayload(badge, row, win)
    if (!payload.cascadeId || payload.stepIndex === null || (payload.uri && isSensitiveDiffPath(payload.uri))) return
    const dedupKey = `${payload.cascadeId}:${payload.stepIndex}:${payload.uri || payload.fileName || ''}`
    const existing = row.querySelectorAll?.(`[${OWN_BUTTON}="1"]`) || []
    for (let i = 0; i < existing.length; i += 1) {
      if (existing[i].getAttribute?.('data-dsh-prism-inline-diff-key') === dedupKey) return
    }
    const provider = findNonGitDiffProvider(get, win)
    if (!provider) return
    const button = doc.createElement('button')
    button.type = 'button'
    button.className = 'op-inline-diff-btn'
    button.setAttribute(OWN_BUTTON, '1')
    button.setAttribute('data-dsh-prism-inline-diff-key', dedupKey)
    button.textContent = translate()('inlineDiffOpen')
    button.addEventListener('click', async event => {
      event.preventDefault()
      event.stopPropagation()
      if (destroyed || !isActive() || !row.isConnected || !button.isConnected) return
      button.disabled = true
      button.textContent = translate()('inlineDiffLoading')
      try {
        const fresh = extractNonGitDiffPayload(badge, row, win)
        if (fresh.cascadeId !== payload.cascadeId || fresh.stepIndex !== payload.stepIndex) throw new Error('inlineDiffStale')
        const result = await callNonGitDiff(provider, payload)
        if (destroyed || !isActive() || !row.isConnected || !button.isConnected) return
        showPanel(row, payload, result, button)
      } catch (error) {
        if (destroyed || !isActive() || !row.isConnected || !button.isConnected) return
        button.disabled = false
        button.textContent = error?.message === 'inlineDiffSensitive'
          ? translate()('inlineDiffSensitive')
          : error?.message === 'inlineDiffStale' ? translate()('inlineDiffStale') : translate()('inlineDiffError')
        clearButtonTimer(button)
        const tid = setTimeout(() => {
          if (button.isConnected) button.textContent = translate()('inlineDiffOpen')
          pendingTimers.delete(tid)
          if (buttonResetTimers.get(button) === tid) buttonResetTimers.delete(button)
        }, 1800)
        pendingTimers.add(tid)
        buttonResetTimers.set(button, tid)
      } finally {
        if (!destroyed && button.isConnected) button.disabled = false
      }
    })
    row.appendChild(button)
    listeners.add(button)
    const native = findNonGitNativePreview(get)
    if (native && payload.sessionId && localPreviewPath(payload.uri)) {
      const preview = doc.createElement('button')
      preview.type = 'button'
      preview.className = 'op-inline-diff-native'
      preview.setAttribute(OWN_BUTTON, '1')
      preview.setAttribute('data-dsh-prism-inline-diff-key', dedupKey)
      preview.textContent = translate()('inlineDiffNativePreview')
      preview.addEventListener('click', event => {
        event.preventDefault()
        event.stopPropagation()
        if (destroyed || !isActive() || !row.isConnected || !preview.isConnected) return
        try {
          const freshPayload = extractNonGitDiffPayload(badge, row, win)
          openNonGitNativePreview(native, freshPayload.uri ? freshPayload : payload)
          preview.textContent = translate()('inlineDiffNativeOpened')
          clearButtonTimer(preview)
          const tid = setTimeout(() => { if (preview.isConnected) preview.textContent = translate()('inlineDiffNativePreview'); pendingTimers.delete(tid); if (buttonResetTimers.get(preview) === tid) buttonResetTimers.delete(preview) }, 900)
          pendingTimers.add(tid)
          buttonResetTimers.set(preview, tid)
        } catch {
          preview.textContent = translate()('inlineDiffNativeFailed')
          clearButtonTimer(preview)
          const tid = setTimeout(() => { if (preview.isConnected) preview.textContent = translate()('inlineDiffNativePreview'); pendingTimers.delete(tid); if (buttonResetTimers.get(preview) === tid) buttonResetTimers.delete(preview) }, 1800)
          pendingTimers.add(tid)
          buttonResetTimers.set(preview, tid)
        }
      })
      row.appendChild(preview)
      listeners.add(preview)
    }
  }
  let observing = false
  const isActive = () => store?.get?.().inlineDiff !== false && store?.get?.().enabled !== false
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
          if (destroyed || timer !== null) return
          for (let i = 0; i < records.length; i += 1) {
            const r = records[i]
            if (r?.target?.getAttribute?.(OWN_BUTTON) === '1' || r?.target?.getAttribute?.(OWN_PANEL) === '1') continue
            const added = r?.addedNodes
            if (added && added.length) {
              for (let j = 0; j < added.length; j += 1) {
                const n = added[j]
                if (!n || n.nodeType !== 1) continue
                if (n.getAttribute?.(OWN_BUTTON) === '1' || n.getAttribute?.(OWN_PANEL) === '1') continue
                if (n.matches?.(DIFF_MARKER_SELECTOR) || (n.childElementCount > 0 && n.querySelector?.(DIFF_MARKER_SELECTOR))) {
                  schedule()
                  return
                }
              }
            }
            const removed = r?.removedNodes
            if (removed && removed.length && listeners.size > 0 && r.target?.isConnected) {
              for (let j = 0; j < removed.length; j += 1) {
                const n = removed[j]
                if (n && n.nodeType === 1 && n.getAttribute?.(OWN_BUTTON) === '1' && r.target.querySelector?.(DIFF_MARKER_SELECTOR)) {
                  schedule()
                  return
                }
              }
            }
          }
        })
      }
      observer.observe(target, { childList: true, subtree: true })
      observing = true
    } catch { observer = null; observing = false }
  }
  const scan = () => {
    if (destroyed) return
    if (!isActive()) { stopObserving(); cleanup(); return }
    startObserving()
    for (const node of listeners) {
      if (!node.isConnected) listeners.delete(node)
    }
    if (!findNonGitDiffProvider(get, win)) return
    try { for (const badge of doc.querySelectorAll(DIFF_MARKER_SELECTOR)) attach(badge) } catch { /* host DOM may be transient */ }
  }
  const schedule = () => {
    if (destroyed || !isActive()) { stopObserving(); cleanup(); return }
    if (timer === null) timer = setTimeout(() => { timer = null; scan() }, 120)
  }
  const syncMode = () => {
    if (destroyed) return
    if (!isActive()) { stopObserving(); cleanup(); return }
    startObserving()
    schedule()
  }
  const unsub = store?.subscribe?.(syncMode)
  syncMode()
  return {
    scan,
    dispose() {
      if (destroyed) return
      destroyed = true
      stopObserving()
      clearPendingTimers()
      observer = null
      try { unsub?.() } catch { /* ignore */ }
      for (const node of listeners) try { node.replaceWith(node.cloneNode(true)) } catch { /* ignore */ }
      listeners.clear()
      cleanup()
    },
    getDebugState: () => ({ destroyed, observing, mountedButtons: doc.querySelectorAll?.(`[${OWN_BUTTON}="1"]`).length || 0, openPanels: doc.querySelectorAll?.(`[${OWN_PANEL}="1"]`).length || 0 }),
  }
}
