/**
 * Ch23 Prompt Enhancer — Folded-Ear Composer Trigger, Ultra-Fast Context-Aware
 * Streaming AI preview, 4 Presets & 1-Click Undo (`prompt-enhancer.js`)
 *
 * Faithful community port of upstream RMvdesi/obsidian-prism upgraded for DSH:
 *   - Default AI mode streams real-time SSE deltas from `/api/dsh-obsidian-prism/prompt-enhancer/enhance`
 *     using DSH's native `ctx.llm` with a configured or automatically ranked
 *     model, or an optional custom API endpoint.
 *   - Reads active session conversation turns & recently changed files (host session store
 *     + isolated client DOM fallback) for accurate pronoun/reference disambiguation.
 *   - Keeps the original draft intact until a successful response, supports Esc and 1-click Undo,
 *     and seamless local template fallback when offline or in local mode.
 *
 * Pure DOM construction (no raw HTML injection), on-demand MutationObserver, lossless dispose().
 */
import { createTranslator } from '../../shared/i18n.js'
import { prismOwnsNode, prismSessionId } from './reading-nav.js'

const PE_OWN_ATTR = 'data-op-pe-owned'
const PE_PRESET_KEY = 'dsh.obsidianPrism.pePreset.v1'
const PE_CTX_KEY = 'dsh.obsidianPrism.peIncludeCtx.v1'
const PE_API_BASE = '/api/dsh-obsidian-prism/prompt-enhancer'
const PE_SVG_NS = 'http://www.w3.org/2000/svg'
const PE_MAX_CHARS = 10000
const PE_UNDO_TTL_MS = 900000
const PE_CONFIG_EVENT = 'prism:prompt-enhancer-config'
const PE_LAST_SETTINGS = 'dsh.obsidianPrism.peOfflineSettings.v1'
const PE_MAX_UNDO = 24
const PE_PRESETS = Object.freeze(['concise', 'architecture', 'debug', 'elaborate'])
const PE_PRESET_SET = new Set(PE_PRESETS)

const PE_ICONS = Object.freeze({
  sparkle: 'M8 2l1.4 3.6L13 7l-3.6 1.4L8 12l-1.4-3.6L3 7l3.6-1.4L8 2z',
  restore: 'M3.5 6.5H10a3.5 3.5 0 1 1 0 7H6.5M3.5 6.5L6 4M3.5 6.5L6 9',
  check: 'M3.5 8.5l3 3 6-6.5',
  stop: 'M5 5h6v6H5z',
  sliders: 'M3 4.5h10M3 8h10M3 11.5h10M6 3v3M10 6.5v3M7 10v3',
})

const PE_EDITOR_SEL = '[data-composer-card] textarea:not([disabled]), [data-composer-card] [contenteditable="true"], [data-composer-input][contenteditable="true"], [data-composer-input] textarea:not([disabled])'
const PE_FILE_TOKEN_RE = /(?:[A-Za-z0-9_.-]*[A-Za-z][A-Za-z0-9_.-]*[\\/])+[A-Za-z0-9_.-]*[A-Za-z][A-Za-z0-9_.-]*|\b[A-Za-z0-9_-][A-Za-z0-9_.-]*\.(?:m?js|cjs|tsx?|jsx?|json|md|css|scss|html|py|go|rs|cs|swift|ya?ml|toml|sh|bat|ps1|sql)\b/g
const PE_BRAND_RE = /^(?:node|next|nuxt|vue|react|electron|bun|deno)\.js$/i
const PE_CTX_SKIP_SEL = '[data-variant="think"],[data-tool],[data-program-call],[data-testid="todo-panel"],[data-op-pe-owned="1"],button,svg,script,style,[hidden],[inert],[aria-hidden="true"]'
const PE_STREAM_THINK_OPEN = /<think>[\s\S]*?(?:<\/think>|$)/gi

export function peNormalizePreset(raw) {
  const v = String(raw || '').trim().toLowerCase()
  return PE_PRESET_SET.has(v) ? v : 'concise'
}

export function peNormCmp(v) {
  return typeof v === 'string' ? v.replace(/\u00a0/g, ' ').replace(/\r\n?/g, '\n').trim() : ''
}

export function peReadEditorText(ed) {
  if (!ed) return ''
  if (typeof ed.value === 'string') return ed.value
  if (typeof ed.__lexicalTextContent === 'string') return ed.__lexicalTextContent
  // textContent concatenates adjacent paragraphs and ignores <br>.
  return String(ed.innerText ?? ed.textContent ?? '').replace(/\u00a0/g, ' ')
}

export function peWriteEditorText(doc, win, ed, text, stillCurrent = () => true) {
  if (!ed || typeof text !== 'string') return false
  try { ed.focus?.() } catch { /* ignore */ }
  if (!stillCurrent()) return false
  // 1. Native textarea / input (use prototype value setter so React controlled inputs sync)
  if (typeof ed.value === 'string') {
    try {
      const proto = ed.tagName === 'TEXTAREA' ? win?.HTMLTextAreaElement?.prototype : win?.HTMLInputElement?.prototype
      const desc = proto ? Object.getOwnPropertyDescriptor(proto, 'value') : null
      if (desc && typeof desc.set === 'function') desc.set.call(ed, text)
      else ed.value = text
    } catch {
      try { ed.value = text } catch { return false }
    }
    try { ed.selectionStart = ed.selectionEnd = text.length } catch { /* ignore */ }
    try {
      const Ev = win?.Event || (typeof Event !== 'undefined' ? Event : null)
      if (typeof Ev === 'function') ed.dispatchEvent?.(new Ev('input', { bubbles: true }))
    } catch { /* ignore */ }
    return true
  }
  // 2. Lexical / contenteditable 3-tier writeback mirroring upstream `writeEditor`
  const selAll = () => {
    try {
      const sel = doc?.getSelection?.() || win?.getSelection?.()
      if (!sel || typeof doc?.createRange !== 'function') return false
      const r = doc.createRange()
      r.selectNodeContents(ed)
      sel.removeAllRanges()
      sel.addRange(r)
      return true
    } catch { return false }
  }
  try {
    const lex = ed.__lexicalEditor
    if (lex?._commands && typeof lex.dispatchCommand === 'function') {
      const cmds = {}
      for (const c of lex._commands.keys()) cmds[c?.type] = c
      if (cmds.SELECT_ALL_COMMAND && cmds.CONTROLLED_TEXT_INSERTION_COMMAND) {
        try { lex.focus?.() } catch { /* ignore */ }
        if (!stillCurrent()) return false
        let handled
        const run = () => {
          // Replace the selection atomically. A declined insertion must not delete the draft.
          if (lex.dispatchCommand(cmds.SELECT_ALL_COMMAND, undefined)) {
            handled = lex.dispatchCommand(cmds.CONTROLLED_TEXT_INSERTION_COMMAND, text)
          }
        }
        if (typeof lex.update === 'function') lex.update(run, { discrete: true })
        else run()
        if (handled) return true
      }
    }
  } catch { /* fallback */ }
  try {
    if (typeof doc?.execCommand === 'function' && stillCurrent() && selAll() && stillCurrent()) {
      if (doc.execCommand('insertText', false, text)) return true
    }
  } catch { /* fallback */ }
  if (ed.__lexicalEditor || ed.hasAttribute?.('data-lexical-editor') || !stillCurrent()) return false
  try {
    ed.textContent = text
    const Ev = win?.InputEvent || win?.Event || (typeof Event !== 'undefined' ? Event : null)
    if (typeof Ev === 'function') ed.dispatchEvent?.(new Ev('input', { bubbles: true, data: text, inputType: 'insertReplacementText' }))
    return true
  } catch {
    return false
  }
}

function peExtractCleanTextFromDom(node) {
  if (!node) return ''
  const walk = (n) => {
    if (!n) return ''
    if (n.nodeType === 3) return String(n.nodeValue ?? n.textContent ?? '')
    if (n.nodeType !== 1) return ''
    if (n.hidden === true) return ''
    try { if (typeof n.matches === 'function' && n.matches(PE_CTX_SKIP_SEL)) return '' } catch { /* ignore */ }
    const tag = String(n.tagName || '').toUpperCase()
    if (tag === 'BR') return '\n'
    const kids = n.childNodes
    let acc = ''
    if (kids && kids.length > 0) {
      for (let i = 0; i < kids.length; i += 1) acc += walk(kids[i])
    } else {
      acc = String(n.textContent || '')
    }
    return /^(?:P|DIV|LI|PRE|H[1-6]|BLOCKQUOTE)$/.test(tag) ? `${acc}\n` : acc
  }
  return walk(node).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
}

function peCompactDomTurn(text, maxChars = 520) {
  const s = String(text || '').trim()
  if (s.length <= maxChars) return s
  const head = Math.floor((maxChars - 5) * 0.45)
  const tail = maxChars - 5 - head
  return `${s.slice(0, head).trimEnd()}\n...\n${s.slice(-tail).trimStart()}`
}

export function peExtractRecentContext(doc, scopeEl = null, limit = 3, session = null) {
  const empty = { files: [], summary: '', turns: [], workspace: '' }
  if (!doc || !Number.isInteger(limit) || limit <= 0) return empty
  const visible = (node) => !node.closest?.('[hidden],[inert],[aria-hidden="true"],[data-conversation-variant="embedded"],[role="dialog"]') &&
    (!session || prismOwnsNode(node, session))
  const local = scopeEl?.closest?.('[data-conversation-content]')
  const views = local ? [local] : Array.from(doc.querySelectorAll?.('[data-conversation-content]') || [])
  const candidates = views.filter(visible)
  // A detached composer may sit outside the conversation. Never borrow a hidden
  // or ambiguous sibling conversation for the current draft.
  if (views.length && candidates.length !== 1) return empty
  const view = candidates[0] || doc.querySelector?.('[data-conversation-content]') || doc
  if (!view?.querySelectorAll || !visible(view)) return empty

  const all = Array.from(view.querySelectorAll('[data-chat-turn]')).filter(visible)
  const nodes = all.length ? all : Array.from(view.querySelectorAll('[data-message-bubble]')).filter(visible)
  const recent = nodes.slice(-Math.min(limit, 6))
  const turns = []
  const prompts = []
  for (const node of recent) {
    const bubble = all.length ? node.querySelector?.('[data-message-bubble]') : node
    const user = bubble && visible(bubble) ? peExtractCleanTextFromDom(bubble) : ''
    if (user) {
      turns.push({ role: 'user', text: peCompactDomTurn(user) })
      const oneLine = user.replace(/\s+/g, ' ').trim()
      prompts.push(oneLine.length > 72 ? `${oneLine.slice(0, 70)}…` : oneLine)
    }
    const parts = []
    for (const el of node.querySelectorAll?.('[data-markdown-content], [class*="_markdown_"], [data-assistant-text]') || []) {
      if (el === bubble || bubble?.contains?.(el) || !visible(el) || el.closest?.(PE_CTX_SKIP_SEL)) continue
      const part = peExtractCleanTextFromDom(el)
      if (part) parts.push(part)
    }
    if (parts.length) turns.push({ role: 'assistant', text: peCompactDomTurn(parts.join('\n')) })
  }

  const files = []
  const cards = view.querySelectorAll('[data-changed-files], [data-file-path]')
  for (let i = cards.length - 1; i >= 0 && files.length < 8; i -= 1) {
    const card = cards[i]
    if (!visible(card)) continue
    const owner = card.closest?.('[data-chat-turn]')
    // Some hosts render the files separately below the last turn. Drop
    // unowned paths whenever we cannot attribute them to the selected turns.
    if (owner ? !recent.includes(owner) : nodes.length > recent.length) continue
    const raw = `${card.getAttribute?.('data-file-path') || ''} ${card.textContent || ''}`
    for (const m of raw.matchAll(PE_FILE_TOKEN_RE)) {
      const f = m[0].replace(/\\/g, '/')
      if (files.includes(f) || PE_BRAND_RE.test(f)) continue
      files.push(f)
      if (files.length >= 8) break
    }
  }
  const title = view.querySelector?.('[data-conversation-title], [data-session-title], header h1')
  const workspace = title && visible(title) ? String(title.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 64) : ''
  return { files, summary: prompts.join(' / '), turns, workspace }
}

/**
 * Deterministic local prompt enhancer across upstream's 4 presets (`concise`,
 * `architecture`, `debug`, `elaborate`). Preserves user language (CJK vs English)
 * and never invents external facts or placeholders. Used in local mode and as
 * automatic offline fallback.
 */
export function peEnhancePromptDraft(raw, preset = 'concise', ctx = null, lang = 'auto') {
  const compact = String(raw ?? '')
  if (!compact.trim()) return ''
  const mode = peNormalizePreset(preset)
  const isZh = /[\u4e00-\u9fff]/.test(compact) || String(lang || '').toLowerCase().startsWith('zh')
  const files = Array.isArray(ctx?.files) ? ctx.files.slice(0, 5) : []
  const summary = String(ctx?.summary || '').trim()
  const context = []
  if (summary) context.push(isZh ? `近期请求：${summary}` : `Recent requests: ${summary}`)
  if (files.length) context.push(isZh ? `相关文件：${files.join('、')}` : `Relevant files: ${files.join(', ')}`)
  const fileLine = context.join('\n')
  // Do not trim the draft: indentation, Markdown hard breaks and blank lines
  // are part of the user's text. A second press should not append the same footer.
  const finish = (parts) => compact.endsWith(parts[parts.length - 1]) ? compact : parts.join('\n\n')

  if (mode === 'concise') {
    const out = [compact]
    if (fileLine) out.push(fileLine)
    out.push(isZh
      ? '要求：直接定位核心并给出可执行结果，避免冗余铺垫；如有改动请附简要验证结果。'
      : 'Constraints: Focus directly on the core objective with actionable output; avoid filler and include concise verification.')
    return finish(out)
  }

  if (mode === 'debug') {
    const parts = isZh
      ? [
          `【问题目标】\n${compact}`,
          ...(fileLine ? [`【上下文】\n${fileLine}`] : []),
          '【排障要求】\n1. 先定位精确根因与触发路径，避免盲目猜测；\n2. 给出最小侵入、无副作用的修复方案；\n3. 补充回归验证并确认无遗留异常。',
        ]
      : [
          `## Issue / Goal\n${compact}`,
          ...(fileLine ? [`## Context\n${fileLine}`] : []),
          '## Debugging Requirements\n1. Identify the exact root cause and reproduction path before editing;\n2. Apply a minimal, side-effect-free fix;\n3. Verify the fix and confirm no regressions.',
        ]
    return finish(parts)
  }

  if (mode === 'architecture') {
    const parts = isZh
      ? [
          `【任务目标】\n${compact}`,
          ...(fileLine ? [`【现状与上下文】\n${fileLine}`] : []),
          '【拆解与约束】\n1. 先列出分步实施计划与关键模块边界；\n2. 说明潜在风险、兼容性与回退方案；\n3. 按步骤落地并逐项给出验收结果。',
        ]
      : [
          `## Objective\n${compact}`,
          ...(fileLine ? [`## Context\n${fileLine}`] : []),
          '## Plan & Constraints\n1. Outline step-by-step architecture and module boundaries first;\n2. Call out edge cases, compatibility, and rollback safety;\n3. Implement incrementally with clear acceptance verification.',
        ]
    return finish(parts)
  }

  // elaborate (Pro & Rigorous)
  const parts = isZh
    ? [
        `【核心需求】\n${compact}`,
        ...(fileLine ? [`【关联文件与上下文】\n${fileLine}`] : []),
        '【执行标准】\n- 完整性：覆盖主流程、边界条件与错误处理；\n- 代码质量：保持模块清晰、零冗余副作用并遵循既有项目规范；\n- 交付输出：给出关键改动摘要、验证命令与实测结果。',
      ]
    : [
        `## Core Requirement\n${compact}`,
        ...(fileLine ? [`## Context & Files\n${fileLine}`] : []),
        '## Execution Standards\n- Completeness: Cover primary flows, edge cases, and error handling;\n- Quality: Keep changes modular, clean, and aligned with repository conventions;\n- Deliverable: Summarize key edits, verification commands, and concrete results.',
      ]
  return finish(parts)
}

/**
 * Lightweight client-side SSE stream parser for `/api/dsh-obsidian-prism/prompt-enhancer/enhance`.
 */
export async function peConsumeSseResponse(res, { onMeta, onDelta, onDone, onError, signal } = {}) {
  const ct = String(res.headers?.get?.('content-type') || '').toLowerCase()
  if (ct.includes('application/json') && !ct.includes('text/event-stream')) {
    const data = await res.json()
    if (data?.ok) onDone?.(data)
    else onError?.(data || { code: 'provider_error', error: 'Enhancement failed' })
    return
  }
  const decoder = new TextDecoder('utf-8')
  let buf = ''
  let eventName = ''
  let dataLines = []
  let finished = false

  const flush = () => {
    const ev = eventName || 'message'
    eventName = ''
    const payload = dataLines.join('\n').trim()
    dataLines = []
    if (!payload) return
    let parsed = null
    try { parsed = JSON.parse(payload) } catch { return }
    if (ev === 'meta') onMeta?.(parsed)
    else if (ev === 'delta') onDelta?.(parsed)
    else if (ev === 'done') { finished = true; onDone?.(parsed) }
    else if (ev === 'error') { finished = true; onError?.(parsed) }
  }

  const feed = (str, eof = false) => {
    if (str) {
      let pos = 0
      for (let nl = str.indexOf('\n', pos); nl !== -1 && !finished; nl = str.indexOf('\n', pos)) {
        const rawLine = buf + str.slice(pos, nl)
        buf = ''
        const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine
        if (line === '') flush()
        else if (line.startsWith('event:')) eventName = line.slice(6).trim().toLowerCase()
        else if (line.startsWith('data:')) {
          const v = line.slice(5)
          dataLines.push(v.startsWith(' ') ? v.slice(1) : v)
        }
        pos = nl + 1
      }
      if (!finished && pos < str.length) buf += str.slice(pos)
    }
    if (eof && !finished) {
      if (buf) {
        const line = buf.endsWith('\r') ? buf.slice(0, -1) : buf
        buf = ''
        if (line.startsWith('data:')) {
          const v = line.slice(5)
          dataLines.push(v.startsWith(' ') ? v.slice(1) : v)
        }
      }
      if (dataLines.length) flush()
    }
  }

  if (res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader()
    try {
      while (!finished) {
        if (signal?.aborted) break
        const { done, value } = await reader.read()
        if (done) break
        feed(decoder.decode(value, { stream: true }), false)
      }
    } finally {
      try { await reader.cancel() } catch { /* ignore */ }
      try { reader.releaseLock() } catch { /* ignore */ }
    }
  } else if (typeof res.text === 'function') {
    feed(await res.text(), true)
  }
  feed(decoder.decode(), true)
}

function peCreateSvg(doc, kind) {
  const mk = (t) => (typeof doc.createElementNS === 'function' ? doc.createElementNS(PE_SVG_NS, t) : doc.createElement(t))
  const svg = mk('svg')
  svg.setAttribute('viewBox', '0 0 16 16')
  svg.setAttribute('aria-hidden', 'true')
  const p = mk('path')
  p.setAttribute('d', PE_ICONS[kind] || PE_ICONS.sparkle)
  svg.appendChild(p)
  return svg
}

// Mirror the visible text area inside the composer. Mutating the controlled
// editor on every delta would also publish partial drafts to host autosave.
function peInlineStream(doc, win, root, editor) {
  const layer = doc.createElement('div')
  layer.className = 'op-pe-stream'
  layer.setAttribute('data-pe-streaming', '1')
  layer.setAttribute('aria-hidden', 'true')
  const css = win.getComputedStyle(editor)
  for (const prop of ['color', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight',
    'letterSpacing', 'textAlign', 'direction', 'tabSize', 'padding']) {
    layer.style[prop] = css[prop]
  }
  const number = value => Number.parseFloat(value) || 0
  const border = number(css.borderTopWidth) + number(css.borderBottomWidth)
  const extra = css.boxSizing === 'border-box' ? border : -(number(css.paddingTop) + number(css.paddingBottom))
  const min = number(css.minHeight)
  const max = number(css.maxHeight) || Infinity
  const clips = []
  for (let el = editor.parentElement; el && el !== root.parentElement; el = el.parentElement) {
    if (/auto|scroll|hidden|clip/.test(win.getComputedStyle(el).overflowY)) clips.push(el)
  }
  root.appendChild(layer)
  const position = () => {
    if (!layer.isConnected) return
    const box = root.getBoundingClientRect()
    const rect = editor.getBoundingClientRect()
    const left = rect.left + editor.clientLeft
    let top = Math.max(box.top, rect.top + editor.clientTop)
    let bottom = Math.min(box.bottom, rect.top + editor.clientTop + editor.clientHeight)
    for (const clip of clips) {
      const bounds = clip.getBoundingClientRect()
      top = Math.max(top, bounds.top)
      bottom = Math.min(bottom, bounds.bottom)
    }
    layer.style.left = (left - box.left) + 'px'
    layer.style.top = (top - box.top) + 'px'
    layer.style.width = editor.clientWidth + 'px'
    layer.style.height = Math.max(0, bottom - top) + 'px'
    layer.scrollTop = layer.scrollHeight
  }
  editor.style.setProperty('--op-pe-stream-height', css.minHeight || '0px')
  editor.setAttribute('data-op-pe-previewing', '1')
  position()
  return {
    position,
    update(text) {
      layer.textContent = text
      // Let a one-line draft grow with the rewrite, respecting the host cap.
      if (layer.scrollHeight > layer.clientHeight) {
        const height = Math.max(min, Math.min(max, win.innerHeight * 0.3, layer.scrollHeight + extra))
        editor.style.setProperty('--op-pe-stream-height', height + 'px')
      }
      position()
    },
    remove() {
      layer.remove()
      editor.removeAttribute('data-op-pe-previewing')
      editor.style.removeProperty('--op-pe-stream-height')
    },
  }
}

function peShortModelLabel(model) {
  const s = String(model || '').trim()
  if (!s) return ''
  const tail = s.includes('/') ? s.split('/').pop() : s
  return tail.length > 26 ? `${tail.slice(0, 24)}…` : tail
}

export function createPromptEnhancerController(store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  const win = options.window || (typeof window !== 'undefined' ? window : globalThis)
  if (!doc?.querySelectorAll || !doc?.createElement) {
    return { sync() {}, dispose() {}, getDebugState: () => ({ destroyed: false, mounted: false }) }
  }

  let destroyed = false
  let observer = null
  let observing = false
  let scanTimer = 0
  let toastTimer = 0
  let suiteEl = null
  let anchorCard = null
  let dockObserver = null
  let activeEditor = null
  let earBtn = null
  let earLbl = null
  let undoBtn = null
  let undoLbl = null
  let menuEl = null
  let toastEl = null
  let menuOpen = false
  let restoredRelPos = null
  let activeStream = null
  let hostConfig = null
  let configRequest = null
  const undoMap = new Map()

  const readPreset = () => {
    try { return peNormalizePreset(win?.localStorage?.getItem?.(PE_PRESET_KEY)) } catch { return 'concise' }
  }
  const readIncludeCtx = () => {
    try { return win?.localStorage?.getItem?.(PE_CTX_KEY) !== '0' } catch { return true }
  }
  let curPreset = readPreset()
  let includeCtx = readIncludeCtx()

  const isEnabled = () => {
    const cfg = store?.get?.()
    return Boolean(cfg && cfg.enabled !== false && cfg.promptEnhancer !== false)
  }

  const getFetchImpl = () => {
    if (typeof options.fetchImpl === 'function') return options.fetchImpl
    if (typeof win?.fetch === 'function') {
      try {
        if (/^https?:\/\/example\.invalid\b/i.test(String(win?.location?.origin || ''))) return null
      } catch { /* ignore */ }
      return win.fetch.bind(win)
    }
    return null
  }

  const isAiMode = () => store?.get?.()?.promptEnhancerMode !== 'local'

  const tr = () => createTranslator(store?.get?.().language || 'auto').t

  const showToast = (msg, durationMs = 2600) => {
    if (!toastEl || !msg) return
    toastEl.textContent = msg
    toastEl.hidden = false
    if (toastTimer) clearTimeout(toastTimer)
    toastTimer = durationMs > 0
      ? setTimeout(() => {
          toastTimer = 0
          if (!destroyed && toastEl) toastEl.hidden = true
        }, durationMs)
      : 0
  }

  const hideToast = () => {
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = 0 }
    if (toastEl) toastEl.hidden = true
  }

  const closeMenu = () => {
    menuOpen = false
    if (menuEl) menuEl.hidden = true
  }

  const getUndoKey = () => {
    const sid = prismSessionId(options.ctx)
    if (sid) return `session:${sid}`
    try { return String(win?.location?.pathname || 'default') } catch { return 'default' }
  }

  const isCurrentDraft = (editor, key, expected) => !destroyed && isEnabled() && editor === activeEditor &&
    key === getUndoKey() && findPrimaryComposer()?.editor === editor && peReadEditorText(editor) === expected

  const writeDraft = (editor, key, previous, text) => {
    const current = () => isCurrentDraft(editor, key, previous)
    if (!current()) return false
    const ok = peWriteEditorText(doc, win, editor, text, current)
    const written = peReadEditorText(editor)
    if (!isCurrentDraft(editor, key, written)) return false
    // Rich editors may represent a paragraph break with two newlines.
    const comparable = value => typeof editor.value === 'string' ? value : peNormCmp(value).replace(/\n+/g, '\n')
    if (ok && comparable(written) === comparable(text)) return true
    // A command may clear the selection or insert only a prefix before
    // failing. Roll back only that write, never an unrelated user edit.
    if (written !== previous && text.startsWith(written)) {
      const unchanged = () => isCurrentDraft(editor, key, written)
      peWriteEditorText(doc, win, editor, previous, unchanged)
    }
    return false
  }

  const rememberDraft = (key, original, enhanced, local) => {
    undoMap.delete(key)
    if (undoMap.size >= PE_MAX_UNDO) undoMap.delete(undoMap.keys().next().value)
    undoMap.set(key, { original, enhanced, local, at: Date.now() })
  }

  const savedDraft = (key) => {
    const entry = undoMap.get(key)
    if (entry && Date.now() - entry.at <= PE_UNDO_TTL_MS) return entry
    undoMap.delete(key)
    return null
  }

  const syncBusyUi = () => {
    if (!earBtn) return
    const t = tr()
    const busy = Boolean(activeStream)
    earBtn.setAttribute('data-pe-busy', busy ? '1' : '0')
    earBtn.setAttribute('data-pe-mode', isAiMode() ? 'ai' : 'local')
    earBtn.setAttribute('aria-busy', busy ? 'true' : 'false')
    const tip = busy ? t('peBtnCancelTitle') : t(isAiMode() ? 'peBtnAiTitle' : 'peBtnTitle')
    earBtn.setAttribute('aria-label', tip)
    earBtn.title = tip
  }

  const syncDraftAndUndoUi = () => {
    if (!earBtn || !undoBtn) return
    const draft = peReadEditorText(activeEditor)
    const hasDraft = draft.trim().length > 0
    earBtn.setAttribute('data-pe-has-draft', hasDraft ? '1' : '0')
    syncBusyUi()
    if (activeStream) {
      undoBtn.hidden = true
      return
    }
    const key = getUndoKey()
    const entry = savedDraft(key)
    undoBtn.hidden = !entry || draft !== entry.enhanced
  }

  const updateDockPosition = () => {
    if (!suiteEl || !anchorCard) return
    activeStream?.preview?.position()
    const rect = anchorCard.getBoundingClientRect?.()
    if (!rect || rect.width <= 0) return
    const vw = win?.innerWidth || 1280
    // The right workspace can start hundreds of pixels before the window edge.
    const track = anchorCard.closest?.('[data-conversation-scroll], [data-conversation-content]')
    const bounds = track?.getBoundingClientRect?.()
    let safeRight = bounds?.width > 0 ? Math.min(vw, bounds.right) : vw
    const ov = doc.getElementById?.('dsh-prism-overview-card')
    if (ov && ov.getAttribute?.('data-visible') === '1') {
      const or = ov.getBoundingClientRect?.()
      if (or && or.width > 0 && or.left < safeRight) safeRight = or.left
    }
    const rightGap = safeRight - rect.right
    const dockMode = rightGap >= 44 ? 'right' : 'top'
    const undoPos = dockMode === 'right' ? (rightGap < 118 ? 'above' : 'side') : 'inline'
    suiteEl.setAttribute('data-pe-dock', dockMode)
    suiteEl.setAttribute('data-pe-undo-pos', undoPos)
    // Keep the original side menu when there is room next to the composer.
    if (menuOpen && menuEl) {
      const fits = dockMode === 'right' && rightGap >= menuEl.offsetWidth + 12
      menuEl.toggleAttribute('data-pe-side', fits)
    }
  }

  const finishStream = (req) => {
    activeStream = null
    if (req.rafId) {
      try {
        if (typeof win?.cancelAnimationFrame === 'function') win.cancelAnimationFrame(req.rafId)
        else clearTimeout(req.rafId)
      } catch { /* ignore */ }
      req.rafId = 0
    }
    req.preview?.remove()
    req.preview = null
  }

  const cancelActiveStream = ({ notify = true } = {}) => {
    const req = activeStream
    if (!req) return false
    finishStream(req)
    try { req.abortCtl.abort() } catch { /* ignore */ }
    syncDraftAndUndoUi()
    if (notify) showToast(tr()('peCancelled'), 1800)
    else hideToast()
    return true
  }

  const peFmt = (tpl, vars) => {
    let out = String(tpl || '')
    if (!vars) return out
    for (const [k, v] of Object.entries(vars)) {
      out = out.replace(`{${k}}`, () => String(v ?? ''))
    }
    return out
  }

  const applyLocalEnhance = (editor, key, orig, ctxData, fallbackReason = '') => {
    const t = tr()
    const saved = savedDraft(key)
    const source = saved?.local && saved.enhanced === orig ? saved.original : orig
    const enhanced = peEnhancePromptDraft(source, curPreset, ctxData, store?.get?.().language || 'auto')
    if (!enhanced || enhanced === orig) return false
    if (writeDraft(editor, key, orig, enhanced)) {
      const written = peReadEditorText(editor)
      rememberDraft(key, source, written, true)
      syncDraftAndUndoUi()
      showToast(fallbackReason ? peFmt(t('peReplacedFallback'), { reason: fallbackReason }) : t('peReplaced'), fallbackReason ? 3400 : 2200)
      return true
    }
    return false
  }

  const renderMenu = () => {
    if (!menuEl) return
    const t = tr()
    while (menuEl.firstChild) menuEl.removeChild(menuEl.firstChild)
    const presetLabels = {
      concise: t('pePresetConcise'),
      architecture: t('pePresetArchitecture'),
      debug: t('pePresetDebug'),
      elaborate: t('pePresetElaborate'),
    }
    for (const id of PE_PRESETS) {
      const item = doc.createElement('button')
      item.type = 'button'
      item.className = 'op-pe-mi'
      item.setAttribute('role', 'menuitemradio')
      item.setAttribute('aria-checked', curPreset === id ? 'true' : 'false')
      item.setAttribute('data-on', curPreset === id ? '1' : '0')
      const lbl = doc.createElement('span')
      lbl.textContent = presetLabels[id]
      item.appendChild(lbl)
      if (curPreset === id) item.appendChild(peCreateSvg(doc, 'check'))
      item.addEventListener('click', (ev) => {
        ev.preventDefault()
        ev.stopPropagation()
        curPreset = id
        try { win?.localStorage?.setItem?.(PE_PRESET_KEY, id) } catch { /* ignore */ }
        renderMenu()
        closeMenu()
      })
      menuEl.appendChild(item)
    }
    const sep = doc.createElement('div')
    sep.className = 'op-pe-sep'
    menuEl.appendChild(sep)

    const ctxItem = doc.createElement('button')
    ctxItem.type = 'button'
    ctxItem.className = 'op-pe-mi'
    ctxItem.setAttribute('role', 'menuitemcheckbox')
    ctxItem.setAttribute('aria-checked', includeCtx ? 'true' : 'false')
    ctxItem.setAttribute('data-on', includeCtx ? '1' : '0')
    const ctxLbl = doc.createElement('span')
    ctxLbl.textContent = t('peCtxRecent')
    const sw = doc.createElement('span')
    sw.className = 'op-pe-sw'
    sw.setAttribute('aria-hidden', 'true')
    ctxItem.append(ctxLbl, sw)
    ctxItem.addEventListener('click', (ev) => {
      ev.preventDefault()
      ev.stopPropagation()
      cancelActiveStream({ notify: false })
      includeCtx = !includeCtx
      try { win?.localStorage?.setItem?.(PE_CTX_KEY, includeCtx ? '1' : '0') } catch { /* ignore */ }
      renderMenu()
    })
    menuEl.appendChild(ctxItem)

    // AI semantic mode switch (instant toggle between Fast AI and Local Template)
    const curAi = isAiMode()
    const aiItem = doc.createElement('button')
    aiItem.type = 'button'
    aiItem.className = 'op-pe-mi'
    aiItem.setAttribute('role', 'menuitemcheckbox')
    aiItem.setAttribute('aria-checked', curAi ? 'true' : 'false')
    aiItem.setAttribute('data-on', curAi ? '1' : '0')
    const aiLbl = doc.createElement('span')
    aiLbl.textContent = t('peMenuAiMode')
    const aiSw = doc.createElement('span')
    aiSw.className = 'op-pe-sw'
    aiSw.setAttribute('aria-hidden', 'true')
    aiItem.append(aiLbl, aiSw)
    aiItem.addEventListener('click', (ev) => {
      ev.preventDefault()
      ev.stopPropagation()
      cancelActiveStream({ notify: false })
      store?.update?.({ promptEnhancerMode: curAi ? 'local' : 'ai' })
      renderMenu()
      syncBusyUi()
      if (!curAi) showToast(t('peAiEnabled'), 6000)
      else hideToast()
    })
    menuEl.appendChild(aiItem)

    const sep2 = doc.createElement('div')
    sep2.className = 'op-pe-sep'
    menuEl.appendChild(sep2)

    const cfgItem = doc.createElement('button')
    cfgItem.type = 'button'
    cfgItem.className = 'op-pe-mi op-pe-mi-action'
    cfgItem.setAttribute('role', 'menuitem')
    const cfgLbl = doc.createElement('span')
    cfgLbl.textContent = t('peMenuSettings')
    cfgItem.append(cfgLbl, peCreateSvg(doc, 'sliders'))
    cfgItem.addEventListener('click', (ev) => {
      ev.preventDefault()
      ev.stopPropagation()
      closeMenu()
      try {
        win?.__dshObsidianPrism?.openStudio?.('workbench', 'prompt-enhancer')
      } catch { /* ignore */ }
    })
    menuEl.appendChild(cfgItem)
  }

  const applyOffline = (editor, key, orig, ai) => {
    const prefs = offlineSettings()
    if (ai && prefs?.autoFallbackLocal === false) {
      showToast(tr()('peRestartHint'))
      return false
    }
    const budget = prefs?.maxContextTurns ?? (ai ? 0 : 3)
    const context = includeCtx && budget ? peExtractRecentContext(doc, anchorCard, budget, prismSessionId(options.ctx)) : null
    return applyLocalEnhance(editor, key, orig, context, ai ? tr()('peRestartHint') : '')
  }

  const startEnhance = (editor, key, orig, ai) => {
    const fetchFn = getFetchImpl()
    if (!fetchFn || (!ai && (!includeCtx || hostConfig))) return applyOffline(editor, key, orig, ai)
    const t = tr()
    const abortCtl = new AbortController()
    const req = {
      ai,
      editor,
      key,
      orig,
      streamRaw: '',
      rafId: 0,
      abortCtl,
      startedAt: Date.now(),
      model: '',
    }
    activeStream = req
    syncDraftAndUndoUi()
    if (ai) showToast(t('peStreaming'), 0)

    const scheduleFrame = (fn) => {
      if (typeof win?.requestAnimationFrame === 'function') return win.requestAnimationFrame(fn)
      return setTimeout(fn, 32)
    }

    const flushPreview = () => {
      req.rafId = 0
      if (destroyed || activeStream !== req || req.abortCtl.signal.aborted) return
      if (!isCurrentDraft(editor, key, orig) || !isAiMode()) {
        cancelActiveStream({ notify: false })
        return
      }
      // The composer remains authoritative. Only a completed result may
      // replace it, so interrupted responses never leak into draft autosave.
      const text = req.streamRaw.replace(PE_STREAM_THINK_OPEN, '').trimStart()
      if (text && suiteEl) {
        if (!req.preview) {
          hideToast()
          req.preview = peInlineStream(doc, win, suiteEl, editor)
        }
        req.preview.update(text)
      }
    }

    void (async () => {
      const config = await loadHostConfig()
      if (activeStream !== req || destroyed) return
      if (ai !== isAiMode() || !isCurrentDraft(editor, key, orig)) {
        cancelActiveStream({ notify: false })
        return
      }
      if (!ai || !config) {
        finishStream(req)
        hideToast()
        syncDraftAndUndoUi()
        applyOffline(editor, key, orig, ai)
        return
      }
      const maxContextTurns = includeCtx ? config.maxContextTurns : 0
      const sid = prismSessionId(options.ctx) || ''
      const ctxData = maxContextTurns ? peExtractRecentContext(doc, anchorCard, maxContextTurns, sid) : null
      const payload = {
        prompt: orig,
        preset: curPreset,
        includeContext: maxContextTurns > 0,
        maxContextTurns,
        sessionId: sid,
        lang: store?.get?.().language || 'auto',
        stream: true,
        ...(ctxData && { context: { turns: ctxData.turns } }),
      }
      let completed = false
      let streamError = null
      let donePayload = null

      try {
        const res = await fetchFn(`${PE_API_BASE}/enhance`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
          },
          body: JSON.stringify(payload),
          signal: req.abortCtl.signal,
        })

        if (destroyed || activeStream !== req) return

        if (!res.ok) {
          let errJson = null
          try { errJson = await res.json() } catch { /* ignore */ }
          const errCode = errJson?.code || (res.status === 404 ? 'route_not_found' : `http_${res.status}`)
          const errMsg = errJson?.error || (res.status === 404 ? t('peRestartHint') : `HTTP ${res.status}`)
          streamError = { code: errCode, error: errMsg, status: res.status }
        } else {
          await peConsumeSseResponse(res, {
            signal: req.abortCtl.signal,
            onMeta(meta) {
              if (meta?.model) req.model = String(meta.model)
            },
            onDelta(chunk) {
              if (destroyed || activeStream !== req || req.abortCtl.signal.aborted) return
              if (typeof chunk?.delta === 'string' && chunk.delta) {
                req.streamRaw += chunk.delta
                if (!req.rafId) req.rafId = scheduleFrame(flushPreview)
              }
            },
            onDone(done) {
              completed = true
              donePayload = done
            },
            onError(err) {
              streamError = err || { code: 'provider_error', error: 'Stream error' }
            },
          })
        }
      } catch (err) {
        if (req.abortCtl.signal.aborted) return
        streamError = { code: 'network_error', error: String(err?.message || 'Network error') }
      }

      if (destroyed || activeStream !== req) return
      finishStream(req)

      if (!isAiMode() || !isCurrentDraft(editor, key, orig)) {
        syncDraftAndUndoUi()
        hideToast()
        return
      }

      if (completed && donePayload?.ok === true && typeof donePayload.enhanced === 'string' && donePayload.enhanced.trim()) {
        const finalText = donePayload.enhanced
        if (writeDraft(editor, key, orig, finalText)) {
          const written = peReadEditorText(editor)
          rememberDraft(key, orig, written, false)
          syncDraftAndUndoUi()
          const ms = Number(donePayload.latencyMs) || Math.max(1, Date.now() - req.startedAt)
          const sec = (ms / 1000).toFixed(1)
          const shortModel = peShortModelLabel(donePayload.model || req.model)
          const baseMsg = donePayload.cached ? t('peReplacedAiCached') : peFmt(t('peReplacedAi'), { sec })
          showToast(shortModel ? `${baseMsg} · ${shortModel}` : baseMsg, 2800)
          return
        }
        syncDraftAndUndoUi()
        hideToast()
        return
      }

      syncDraftAndUndoUi()

      if (streamError?.code === 'cancelled') {
        showToast(t('peCancelled'), 1800)
        return
      }

      const reasonShort = streamError?.code === 'route_not_found'
        ? t('peRestartHint')
        : String(streamError?.error || 'AI unavailable').slice(0, 80)

      if (config.autoFallbackLocal && !req.streamRaw && streamError?.code !== 'empty_prompt' && streamError?.code !== 'prompt_too_long') {
        if (!applyLocalEnhance(editor, key, orig, ctxData, reasonShort)) hideToast()
      } else {
        showToast(peFmt(t('peErrorPrefix'), { err: reasonShort }), 3600)
      }
    })()

    return true
  }

  const runEnhance = () => {
    if (!activeEditor || !isEnabled()) return false
    // Cancelling only discards the preview. The user still owns the composer.
    if (activeStream) {
      cancelActiveStream()
      return false
    }
    const t = tr()
    const orig = peReadEditorText(activeEditor)
    const trimmed = orig.trim()
    if (!trimmed) {
      showToast(t('peEmptyInput'))
      return false
    }
    if (orig.length > PE_MAX_CHARS) {
      showToast(t('peTooLong'))
      return false
    }
    const key = getUndoKey()
    // Synchronous guard check matching writeDraft() invariants before starting any async work
    const editor = activeEditor
    if (!isCurrentDraft(editor, key, orig)) return false

    const ai = isAiMode()
    if (ai) {
      // Probe focus guard cleanly before starting async stream so session switches reject synchronously
      try { editor.focus?.() } catch { /* ignore */ }
      if (!isCurrentDraft(editor, key, orig)) return false
    }
    return startEnhance(editor, key, orig, ai)
  }

  const runUndo = () => {
    if (activeStream) {
      cancelActiveStream()
      return true
    }
    if (!activeEditor) return false
    const t = tr()
    const key = getUndoKey()
    const entry = savedDraft(key)
    if (!entry) return false
    const cur = peReadEditorText(activeEditor)
    if (cur !== entry.enhanced) {
      undoMap.delete(key)
      syncDraftAndUndoUi()
      showToast(t('peRestoreConflict'))
      return false
    }
    if (writeDraft(activeEditor, key, cur, entry.original)) {
      undoMap.delete(key)
      syncDraftAndUndoUi()
      showToast(t('peRestored'))
      return true
    }
    return false
  }

  const onCompositionStart = (event) => {
    if (activeStream && activeEditor?.contains?.(event.target)) cancelActiveStream({ notify: false })
  }

  const onEditorInput = () => {
    if (destroyed) return
    if (activeStream && activeStream.editor === activeEditor) {
      cancelActiveStream({ notify: false })
      return
    }
    syncDraftAndUndoUi()
  }

  const readHostSettings = (data) => {
    if (typeof data?.autoFallbackLocal !== 'boolean') return null
    const turns = data.maxContextTurns
    return {
      autoFallbackLocal: data.autoFallbackLocal,
      maxContextTurns: Number.isInteger(turns) && turns >= 0 && turns <= 6 ? turns : 0,
    }
  }

  // Persist only the two offline preferences, never keys, URLs or drafts.
  // A cached preference must never authorize an AI request.
  const rememberSettings = (config) => {
    hostConfig = config
    try { win.localStorage?.setItem(PE_LAST_SETTINGS, JSON.stringify(config)) } catch { /* in-memory only */ }
  }

  const offlineSettings = () => {
    try {
      return readHostSettings(JSON.parse(win.localStorage?.getItem(PE_LAST_SETTINGS) || 'null')) || hostConfig
    } catch { return hostConfig }
  }

  // Re-read before every AI request. If the host is unreachable, only the
  // local template can run, subject to the last confirmed fallback setting.
  const loadHostConfig = () => {
    if (configRequest) return configRequest.promise
    const fetchFn = getFetchImpl()
    if (!fetchFn || destroyed) return null
    const ctl = new AbortController()
    const timer = setTimeout(() => ctl.abort(), 5000)
    const request = { ctl }
    configRequest = request
    request.promise = Promise.resolve().then(async () => {
      if (ctl.signal.aborted) return null
      const res = await fetchFn(`${PE_API_BASE}/config`, { method: 'GET', signal: ctl.signal })
      const data = res?.ok && await res.json()
      return data?.ok ? readHostSettings(data.config) : null
    }).catch(() => null).then((config) => {
      if (configRequest === request && !destroyed) {
        if (config) rememberSettings(config)
        configRequest = null
      }
      clearTimeout(timer)
      return config
    })
    return request.promise
  }

  const onConfigChanged = (event) => {
    const config = readHostSettings(event.detail)
    if (!config || destroyed) return
    configRequest?.ctl.abort()
    configRequest = null
    rememberSettings(config)
    cancelActiveStream({ notify: false })
  }

  const unmountSuite = () => {
    cancelActiveStream({ notify: false })
    dockObserver?.disconnect()
    dockObserver = null
    closeMenu()
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = 0 }
    if (activeEditor) {
      try { activeEditor.removeEventListener('input', onEditorInput) } catch { /* ignore */ }
      activeEditor = null
    }
    if (suiteEl && suiteEl.parentNode) suiteEl.parentNode.removeChild(suiteEl)
    if (restoredRelPos) { try { restoredRelPos() } catch { /* ignore */ } restoredRelPos = null }
    suiteEl = null
    anchorCard = null
    earBtn = null
    earLbl = null
    undoBtn = null
    undoLbl = null
    menuEl = null
    toastEl = null
    try {
      for (const n of doc.querySelectorAll(`[${PE_OWN_ATTR}="1"]`)) n.remove()
    } catch { /* ignore */ }
  }

  const findPrimaryComposer = () => {
    const session = prismSessionId(options.ctx)
    const eds = doc.querySelectorAll(PE_EDITOR_SEL)
    let found = null
    for (let i = 0; i < eds.length; i += 1) {
      const ed = eds[i]
      if (!ed || (session && !prismOwnsNode(ed, session)) || ed.readOnly || ed.matches?.(':disabled') ||
          ed.closest?.('[hidden], [inert], [aria-hidden="true"], [aria-readonly="true"], [aria-disabled="true"], [role="dialog"], [data-conversation-variant="embedded"]') ||
          ed.checkVisibility?.({ visibilityProperty: true }) === false) continue
      const card = ed.closest?.('[data-composer-card]') || ed.parentElement
      if (!card) continue
      if (found) return null
      found = { card, editor: ed }
    }
    return found
  }

  const sync = () => {
    scanTimer = 0
    if (destroyed) return
    if (!isEnabled()) {
      stopObserving()
      unmountSuite()
      return
    }
    startObserving()

    const found = findPrimaryComposer()
    if (activeStream && (activeStream.ai !== isAiMode() || activeStream.editor !== found?.editor || activeStream.key !== getUndoKey())) {
      cancelActiveStream({ notify: false })
    }
    if (!found) {
      unmountSuite()
      return
    }

    const t = tr()
    if (!suiteEl || !suiteEl.isConnected || anchorCard !== found.card) {
      unmountSuite()
      anchorCard = found.card
      activeEditor = found.editor
      try {
        const compPos = typeof win?.getComputedStyle === 'function' ? win.getComputedStyle(anchorCard)?.position : ''
        if (!anchorCard.style.position && (!compPos || compPos === 'static')) {
          anchorCard.style.position = 'relative'
          const refCard = anchorCard
          restoredRelPos = () => { if (refCard?.style) refCard.style.position = '' }
        }
      } catch { /* ignore */ }

      const root = doc.createElement('div')
      root.className = 'op-pe-root'
      root.setAttribute(PE_OWN_ATTR, '1')
      root.setAttribute('data-testid', 'prism-prompt-enhancer-suite')
      root.setAttribute('data-pe-dock', 'right')
      root.setAttribute('data-pe-undo-pos', 'side')

      const wrap = doc.createElement('div')
      wrap.className = 'op-pe-ear-wrap'

      const btn = doc.createElement('button')
      btn.type = 'button'
      btn.className = 'op-pe-ear'
      btn.setAttribute('data-testid', 'prism-prompt-enhancer-btn')
      btn.setAttribute('data-pe-has-draft', '0')
      btn.setAttribute('data-pe-busy', '0')
      btn.setAttribute('data-pe-mode', isAiMode() ? 'ai' : 'local')
      btn.setAttribute('aria-label', t('peBtnTitle'))
      btn.title = t('peBtnTitle')
      btn.appendChild(peCreateSvg(doc, 'sparkle'))
      const lbl = doc.createElement('span')
      lbl.className = 'op-pe-ear-lbl'
      lbl.textContent = t('peBtn')
      btn.appendChild(lbl)
      btn.addEventListener('click', (ev) => {
        ev.preventDefault()
        ev.stopPropagation()
        closeMenu()
        runEnhance()
      })
      btn.addEventListener('contextmenu', (ev) => {
        ev.preventDefault()
        ev.stopPropagation()
        if (menuOpen) closeMenu()
        else {
          menuOpen = true
          renderMenu()
          if (menuEl) menuEl.hidden = false
          updateDockPosition()
        }
      })

      const uBtn = doc.createElement('button')
      uBtn.type = 'button'
      uBtn.className = 'op-pe-undo'
      uBtn.setAttribute('data-testid', 'prism-prompt-enhancer-restore')
      uBtn.setAttribute('aria-label', t('peRestoreTitle'))
      uBtn.title = t('peRestoreTitle')
      uBtn.hidden = true
      uBtn.appendChild(peCreateSvg(doc, 'restore'))
      const uLbl = doc.createElement('span')
      uLbl.textContent = t('peRestore')
      uBtn.appendChild(uLbl)
      uBtn.addEventListener('click', (ev) => {
        ev.preventDefault()
        ev.stopPropagation()
        runUndo()
      })

      wrap.append(btn, uBtn)

      const menu = doc.createElement('div')
      menu.className = 'op-pe-menu'
      menu.setAttribute('role', 'menu')
      menu.hidden = true

      const floatBox = doc.createElement('div')
      floatBox.className = 'op-pe-float'
      const toast = doc.createElement('div')
      toast.className = 'op-pe-toast'
      toast.setAttribute('role', 'status')
      toast.hidden = true
      floatBox.appendChild(toast)

      root.append(wrap, menu, floatBox)
      anchorCard.appendChild(root)

      suiteEl = root
      if (typeof win?.ResizeObserver === 'function') {
        dockObserver = new win.ResizeObserver(updateDockPosition)
        dockObserver.observe(anchorCard)
        dockObserver.observe(activeEditor)
        const track = anchorCard.closest?.('[data-conversation-scroll], [data-conversation-content]')
        if (track) dockObserver.observe(track)
      }
      earBtn = btn
      earLbl = lbl
      undoBtn = uBtn
      undoLbl = uLbl
      menuEl = menu
      toastEl = toast
      try { activeEditor.addEventListener('input', onEditorInput, { passive: true }) } catch { /* ignore */ }
      if (!isAiMode()) void loadHostConfig()
    } else {
      if (activeEditor !== found.editor) {
        if (activeEditor) dockObserver?.unobserve?.(activeEditor)
        try { activeEditor?.removeEventListener?.('input', onEditorInput) } catch { /* ignore */ }
        activeEditor = found.editor
        dockObserver?.observe(activeEditor)
        try { activeEditor.addEventListener('input', onEditorInput, { passive: true }) } catch { /* ignore */ }
      }
      if (earLbl) earLbl.textContent = t('peBtn')
      if (undoBtn) { undoBtn.setAttribute('aria-label', t('peRestoreTitle')); undoBtn.title = t('peRestoreTitle') }
      if (undoLbl) undoLbl.textContent = t('peRestore')
    }

    updateDockPosition()
    syncDraftAndUndoUi()
  }

  const scheduleSync = () => {
    if (destroyed || !isEnabled()) return
    if (!scanTimer) scanTimer = setTimeout(sync, 140)
  }

  const stopObserving = () => {
    if (scanTimer) { clearTimeout(scanTimer); scanTimer = 0 }
    if (observer && observing) {
      try { observer.disconnect() } catch { /* ignore */ }
      observing = false
    }
  }

  const startObserving = () => {
    if (destroyed || observing || typeof MutationObserver !== 'function') return
    const target = doc.getElementById?.('root') || doc.body
    if (!target) return
    try {
      if (!observer) {
        observer = new MutationObserver((records) => {
          if (destroyed || scanTimer) return
          const mounted = Boolean(suiteEl && suiteEl.isConnected && anchorCard && anchorCard.isConnected && activeEditor && activeEditor.isConnected)
          for (let i = 0; i < records.length; i += 1) {
            const rec = records[i]
            const t = rec?.target
            if (t?.getAttribute?.(PE_OWN_ATTR) === '1' || t?.closest?.(`[${PE_OWN_ATTR}="1"]`)) continue
            if (mounted && t && t.nodeType === 1 && t.closest?.('[data-conversation-scroll]') && !t.closest?.('[data-composer-card], [data-composer-input]')) {
              const added = rec.addedNodes
              let hit = false
              if (added) {
                for (let j = 0; j < added.length; j += 1) {
                  const n = added[j]
                  if (n && n.nodeType === 1 && (n.tagName === 'TEXTAREA' || n.hasAttribute?.('data-composer-card') || n.hasAttribute?.('data-composer-input')
                    || (n.childElementCount > 0 && n.querySelector?.('[data-composer-card], [data-composer-input], textarea')))) {
                    hit = true
                    break
                  }
                }
              }
              if (!hit) continue
            }
            scheduleSync()
            break
          }
        })
      }
      observer.observe(target, { childList: true, subtree: true })
      observing = true
    } catch { observer = null; observing = false }
  }

  const onKeyDown = (ev) => {
    if (destroyed || !isEnabled() || !ev || ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229) return
    if (activeStream?.preview && ev.key === 'Enter' && !ev.shiftKey && activeEditor?.contains(ev.target)) {
      // The visible rewrite is still provisional. Do not submit the hidden draft.
      ev.preventDefault()
      ev.stopPropagation()
      cancelActiveStream()
      return
    }
    if (ev.key === 'Escape') {
      if (activeStream) {
        ev.preventDefault()
        ev.stopPropagation()
        cancelActiveStream()
        return
      }
      if (menuOpen) { closeMenu(); return }
    }
    if (ev.altKey && ev.shiftKey && !ev.ctrlKey && !ev.metaKey && String(ev.key || '').toLowerCase() === 'e') {
      const target = ev.composedPath?.()[0] || ev.target
      const input = target?.closest?.('textarea, input, [contenteditable="true"], [role="textbox"]')
      const found = findPrimaryComposer()
      if (!found || (input && input !== found.editor)) return
      if (found.editor !== activeEditor) sync()
      ev.preventDefault()
      ev.stopPropagation()
      runEnhance()
    }
  }

  const onPointerDown = (ev) => {
    if (activeStream?.preview && activeEditor?.contains(ev.target)) cancelActiveStream({ notify: false })
    if (!menuOpen) return
    const t = ev?.target
    if (t && suiteEl && suiteEl.contains?.(t)) return
    closeMenu()
  }

  const onResize = () => { if (!destroyed && suiteEl) updateDockPosition() }

  doc.addEventListener?.('compositionstart', onCompositionStart, true)
  doc.addEventListener?.(PE_CONFIG_EVENT, onConfigChanged)
  doc.addEventListener?.('keydown', onKeyDown, true)
  doc.addEventListener?.('pointerdown', onPointerDown, true)
  win?.addEventListener?.('resize', onResize, { passive: true })

  const unsub = store?.subscribe?.(() => sync())
  let unsubSession
  try {
    const ctx = options.ctx
    const sidebar = typeof ctx?.get === 'function' ? ctx.get('sidebarRight') : ctx?.sidebarRight
    unsubSession = sidebar?.mounted?.subscribe?.(sync)
  } catch { /* optional desktop service */ }
  sync()

  return {
    sync,
    enhance: runEnhance,
    cancel: () => cancelActiveStream(),
    undo: runUndo,
    dispose() {
      if (destroyed) return
      destroyed = true
      cancelActiveStream({ notify: false })
      configRequest?.ctl.abort()
      configRequest = null
      doc.removeEventListener?.('compositionstart', onCompositionStart, true)
      doc.removeEventListener?.(PE_CONFIG_EVENT, onConfigChanged)
      stopObserving()
      doc.removeEventListener?.('keydown', onKeyDown, true)
      doc.removeEventListener?.('pointerdown', onPointerDown, true)
      win?.removeEventListener?.('resize', onResize)
      try { unsub?.() } catch { /* ignore */ }
      try { unsubSession?.() } catch { /* ignore */ }
      observer = null
      undoMap.clear()
      unmountSuite()
    },
    getDebugState: () => ({
      destroyed,
      observing,
      mounted: Boolean(suiteEl && suiteEl.isConnected),
      preset: curPreset,
      busy: Boolean(activeStream),
      mode: isAiMode() ? 'ai' : 'local',
    }),
  }
}
