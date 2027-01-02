/**
 * Faithful Ch22 Visual Accents (Duotone Permission Icons) & Animated Micro-Icons
 *
 * Direct community port of upstream RMvdesi/obsidian-prism:
 *   - `src/runtime/visual-accents.js` (exact SF-style shield / sparkle / turbo bolt /
 *     globe duotone gradient SVGs across Obsidian, Warm, Crystal, Alabaster, and Mono)
 *   - `animated-icons.js` (elastic spring hover/click animations on safe host UI buttons:
 *     copy, settings, search, new-chat, send, sidebar-toggle, plus/attach)
 *
 * 100% pure DOM creation (`createElementNS`, zero raw HTML parsing), lossless
 * hide/restore of original host SVGs (zero React reconciliation conflicts),
 * respects `motionLevel === 'off'` / `prefers-reduced-motion`, and ignores foreign plugins.
 */

const VA_SVG_NS = 'http://www.w3.org/2000/svg'
const VA_ATTR_PRESET = 'data-op-va-preset'
const VA_ATTR_ORIG_SVG = 'data-op-va-orig-svg'
const VA_ATTR_OWNED = 'data-op-va-icon'

const AI_ATTR_INJECTED = 'data-op-ai-icon'
const AI_ATTR_ORIG = 'data-op-ai-orig-svg'

// Exact upstream SF-style SVG paths from src/runtime/visual-accents.js
const VA_SHIELD_PATH = 'M12 2.25 C12.35 2.25 12.68 2.34 13.02 2.48 L18.88 4.82 C19.48 5.06 19.85 5.62 19.85 6.26 V11.2 C19.85 16.05 16.72 19.85 12.56 21.56 C12.2 21.71 11.8 21.71 11.44 21.56 C7.28 19.85 4.15 16.05 4.15 11.2 V6.26 C4.15 5.62 4.52 5.06 5.12 4.82 L10.98 2.48 C11.32 2.34 11.65 2.25 12 2.25 Z'
const VA_REVIEW_CUT = 'M8.65 12.05 L10.95 14.35 L15.65 9.35'
const VA_DEFAULT_CUT = 'M12 8.25 V14.85 M8.7 11.55 H15.3'
const VA_AUTO_MAIN = 'M9.8 3.9 C10.12 3.9 10.35 4.12 10.45 4.52 C10.75 8.85 12.83 10.93 17.16 11.23 C17.56 11.33 17.78 11.56 17.78 11.88 C17.78 12.2 17.56 12.43 17.16 12.53 C12.83 12.83 10.75 14.91 10.45 19.24 C10.35 19.64 10.12 19.86 9.8 19.86 C9.48 19.86 9.25 19.64 9.15 19.24 C8.85 14.91 6.77 12.83 2.44 12.53 C2.04 12.43 1.82 12.2 1.82 11.88 C1.82 11.56 2.04 11.33 2.44 11.23 C6.77 10.93 8.85 8.85 9.15 4.52 C9.25 4.12 9.48 3.9 9.8 3.9 Z'
const VA_AUTO_MINI = 'M18.6 1.95 C18.88 1.95 19.04 2.18 19.14 2.58 C19.42 3.82 20.18 4.58 21.42 4.86 C21.82 4.96 22.05 5.12 22.05 5.4 C22.05 5.68 21.82 5.84 21.42 5.94 C20.18 6.22 19.42 6.98 19.14 8.22 C19.04 8.62 18.88 8.85 18.6 8.85 C18.32 8.85 18.16 8.62 18.06 8.22 C17.78 6.98 17.02 6.22 15.78 5.94 C15.38 5.84 15.15 5.68 15.15 5.4 C15.15 5.12 15.38 4.96 15.78 4.86 C17.02 4.58 17.78 3.82 18.06 2.58 C18.16 2.18 18.32 1.95 18.6 1.95 Z'
const VA_TURBO_BOLT = 'M13.38 2.68 L5.22 11.92 Q4.56 12.7 5.66 12.8 L11.18 13.25 L10.08 21.12 Q9.94 22.1 10.62 21.32 L18.78 12.08 Q19.44 11.3 18.34 11.2 L12.82 10.75 L13.92 2.88 Q14.06 1.9 13.38 2.68 Z'

const VA_PERM_TEXT_RULES = [
  ['turbo', /^(?:完全权限|全部权限|full\s*access|full\s*permissions?|bypass(?: permissions)?|turbo|极速|極速|yolo|无限制)$/i],
  ['request_review', /^(?:审批|询问|请求审查|需要确认|request\s*review|ask\s*before(?: edits?)?|review\s*required|plan\s*mode|规划模式)$/i],
  ['auto', /^(?:自动编辑|自动执行|自动|auto\s*edit|autonomous|auto)$/i],
  ['default', /^(?:只读(?:模式)?|默认权限|标准权限|read[\s-]?only(?: mode)?|default(?: permissions?)?|受限)$/i],
  ['globe', /^(?:全局设置|global\s*settings?)$/i],
]

let vaSvgUidSeq = 0

function vaMakeSvg(doc, tag, attrs, children) {
  const el = doc.createElementNS(VA_SVG_NS, tag)
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== null && v !== undefined) el.setAttribute(k, String(v))
    }
  }
  if (Array.isArray(children)) {
    for (let i = 0; i < children.length; i += 1) {
      if (children[i]) el.appendChild(children[i])
    }
  }
  return el
}

export function vaDetectPermPresetFromText(text) {
  const s = String(text || '').trim()
  if (!s || s.length > 48) return ''
  for (let i = 0; i < VA_PERM_TEXT_RULES.length; i += 1) {
    if (VA_PERM_TEXT_RULES[i][1].test(s)) return VA_PERM_TEXT_RULES[i][0]
  }
  return ''
}

export function vaCreateDuotonePermSvg(doc, kind, size = 15) {
  const uid = `op-va-sf-${++vaSvgUidSeq}`
  const key = kind === 'request_review' || kind === 'default' || kind === 'auto' || kind === 'turbo' ? kind : 'globe'
  const gRef = `url(#${uid}-g)`
  const defs = [
    vaMakeSvg(doc, 'linearGradient', { id: `${uid}-g`, gradientUnits: 'userSpaceOnUse', x1: 4, y1: 2, x2: 20, y2: 22 }, [
      vaMakeSvg(doc, 'stop', { offset: '0%', class: 'op-va-stop-a' }),
      vaMakeSvg(doc, 'stop', { offset: '100%', class: 'op-va-stop-b' }),
    ]),
  ]
  let shapes
  if (key === 'request_review' || key === 'default') {
    defs.push(vaMakeSvg(doc, 'mask', { id: `${uid}-m`, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 24, height: 24 }, [
      vaMakeSvg(doc, 'rect', { x: 0, y: 0, width: 24, height: 24, fill: 'white' }),
      vaMakeSvg(doc, 'path', {
        d: key === 'request_review' ? VA_REVIEW_CUT : VA_DEFAULT_CUT,
        fill: 'none',
        stroke: 'black',
        'stroke-width': 2.25,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }),
    ]))
    shapes = [vaMakeSvg(doc, 'path', { d: VA_SHIELD_PATH, fill: gRef, mask: `url(#${uid}-m)` })]
  } else if (key === 'auto') {
    shapes = [
      vaMakeSvg(doc, 'path', { d: VA_AUTO_MAIN, fill: gRef }),
      vaMakeSvg(doc, 'path', { d: VA_AUTO_MINI, fill: gRef, opacity: 0.72 }),
    ]
  } else if (key === 'turbo') {
    shapes = [vaMakeSvg(doc, 'path', { d: VA_TURBO_BOLT, fill: gRef })]
  } else {
    const st = { fill: 'none', stroke: gRef, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }
    shapes = [
      vaMakeSvg(doc, 'circle', { ...st, cx: 12, cy: 12, r: 8.7, 'stroke-width': 1.65 }),
      vaMakeSvg(doc, 'ellipse', { ...st, cx: 12, cy: 12, rx: 3.8, ry: 8.5, 'stroke-width': 1.45 }),
      vaMakeSvg(doc, 'path', { ...st, d: 'M3.7 9.2 H20.3 M3.7 14.8 H20.3', 'stroke-width': 1.4 }),
    ]
  }
  return vaMakeSvg(doc, 'svg', {
    class: 'op-va-svg',
    [VA_ATTR_OWNED]: '1',
    'data-kind': key,
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    'aria-hidden': 'true',
  }, [vaMakeSvg(doc, 'defs', null, defs), ...shapes])
}

// Upstream animated-icons.js pure-DOM SVG templates (exact paths)
const AI_GEAR_D = 'M12 8.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Zm7.4 6.2a1.6 1.6 0 0 0 .32 1.76l.06.06a1.9 1.9 0 1 1-2.68 2.68l-.06-.06a1.6 1.6 0 0 0-1.76-.32 1.6 1.6 0 0 0-.98 1.46V21a1.9 1.9 0 1 1-3.8 0v-.08a1.6 1.6 0 0 0-.98-1.46 1.6 1.6 0 0 0-1.76.32l-.06.06a1.9 1.9 0 1 1-2.68-2.68l.06-.06a1.6 1.6 0 0 0 .32-1.76 1.6 1.6 0 0 0-1.46-.98H3a1.9 1.9 0 1 1 0-3.8h.08a1.6 1.6 0 0 0 1.46-.98 1.6 1.6 0 0 0-.32-1.76l-.06-.06a1.9 1.9 0 1 1 2.68-2.68l.06.06a1.6 1.6 0 0 0 1.76.32h.08a1.6 1.6 0 0 0 .98-1.46V3a1.9 1.9 0 1 1 3.8 0v.08a1.6 1.6 0 0 0 .98 1.46h.08a1.6 1.6 0 0 0 1.76-.32l.06-.06a1.9 1.9 0 1 1 2.68 2.68l-.06.06a1.6 1.6 0 0 0-.32 1.76v.08a1.6 1.6 0 0 0 1.46.98H21a1.9 1.9 0 1 1 0 3.8h-.08a1.6 1.6 0 0 0-1.46.98Z'

export function aiCreateAnimatedSvg(doc, kind, size = 15) {
  const mk = (t, a, c) => vaMakeSvg(doc, t, a, c)
  let kids = null
  if (kind === 'copy-check') {
    kids = [
      mk('g', { class: 'op-ai-part-copy' }, [
        mk('path', { class: 'op-ai-part-copy-back', d: 'M8 8V5.8C8 4.8 8.8 4 9.8 4h8.4C19.2 4 20 4.8 20 5.8v8.4c0 1-.8 1.8-1.8 1.8H16' }),
        mk('rect', { class: 'op-ai-part-copy-front', x: 4, y: 8, width: 12, height: 12, rx: 2 }),
      ]),
    ]
  } else if (kind === 'settings-gear') {
    kids = [mk('g', { class: 'op-ai-part-gear' }, [mk('path', { d: AI_GEAR_D })])]
  } else if (kind === 'search') {
    kids = [mk('g', { class: 'op-ai-part-lens' }, [mk('circle', { cx: 10.8, cy: 10.8, r: 6.6 }), mk('path', { d: 'm15.7 15.7 4.5 4.5' })])]
  } else if (kind === 'plus-spin') {
    kids = [mk('g', { class: 'op-ai-part-plus' }, [mk('path', { d: 'M12 5v14M5 12h14' })])]
  } else if (kind === 'arrow-up-launch') {
    kids = [mk('g', { class: 'op-ai-part-arrow' }, [mk('path', { d: 'M12 19V5' }), mk('path', { d: 'm6.2 10.8 5.8-5.8 5.8 5.8' })])]
  } else if (kind === 'panel-left') {
    kids = [mk('rect', { class: 'op-ai-part-frame', x: 3, y: 4, width: 18, height: 16, rx: 3 }), mk('path', { class: 'op-ai-part-rail', d: 'M9.2 4v16' })]
  } else if (kind === 'sparkles-pen') {
    kids = [
      mk('path', { d: 'M11 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5V13' }),
      mk('g', { class: 'op-ai-part-pen' }, [mk('path', { d: 'M16.4 3.9a1.9 1.9 0 0 1 2.7 2.7L11.5 14.2l-3.4.8.8-3.4 7.5-7.7Z' })]),
      mk('path', { class: 'op-ai-part-spark', d: 'M19 2.2v2.6M17.7 3.5h2.6', 'stroke-width': 1.6 }),
    ]
  } else {
    return null
  }
  return mk('svg', {
    class: `op-anim-icon op-ai-${kind}`,
    'data-op-ai': kind,
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 1.8,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  }, kids)
}

const AI_EXCLUDED_SCOPE = '#dsh-prism-studio-host, #dsh-prism-home-dashboard, #dsh-prism-overview-card, [data-op-mp-enhanced="1"], [role="dialog"]'

export function aiDetectHostIconTarget(btn) {
  if (!btn || btn.nodeType !== 1) return ''
  if (typeof btn.closest === 'function' && btn.closest(AI_EXCLUDED_SCOPE)) {
    return ''
  }
  const aria = String(btn.getAttribute('aria-label') || '').trim().toLowerCase()
  const title = String(btn.getAttribute('title') || '').trim().toLowerCase()
  const label = aria || title
  if (!label || label.length > 32 || /[:：\r\n]/.test(label)) return ''
  if (/\bcopy\b|复制|複製/.test(label)) return 'copy-check'
  if (/^(?:open\s+)?settings$|^(?:打开)?设置$/.test(label)) return 'settings-gear'
  if (/^(?:search|搜索|查找)/.test(label)) return 'search'
  if (/(?:toggle|open|close|hide|show)\s+(?:the\s+)?sidebar|切换侧边栏|折叠侧边栏|展开侧边栏/.test(label)) return 'panel-left'
  if (/^(?:new\s+(?:chat|conversation|session)|新会话|新建对话)$/.test(label)) return 'sparkles-pen'
  if (typeof btn.closest === 'function' && btn.closest('[data-composer-card]')) {
    if (/^(?:send|发送)$/.test(label)) return 'arrow-up-launch'
    if (/\battach\b|添加附件|上传/.test(label)) return 'plus-spin'
  }
  return ''
}

export function createVisualAccentsController(store) {
  if (typeof document === 'undefined' || !document.body) {
    return { sync() {}, dispose() {} }
  }

  let disposed = false
  let mutObs = null
  let labelObs = null
  let rafId = 0

  // Keep node references rather than trusting attributes on recycled buttons.
  // This also lets us restore detached SVGs after the host swaps a child in place.
  const installed = new Map()
  const aiTargetCache = new WeakMap()
  const cachedAiDetect = (btn) => {
    const aria = btn.getAttribute?.('aria-label') || ''
    const title = btn.getAttribute?.('title') || ''
    const isExcluded = Boolean(btn.closest?.(AI_EXCLUDED_SCOPE))
    const inComposer = Boolean(btn.closest?.('[data-composer-card]'))
    const prev = aiTargetCache.get(btn)
    if (prev && prev.aria === aria && prev.title === title && prev.isExcluded === isExcluded && prev.inComposer === inComposer) {
      return prev.kind
    }
    const kind = isExcluded ? '' : aiDetectHostIconTarget(btn)
    aiTargetCache.set(btn, { aria, title, isExcluded, inComposer, kind })
    return kind
  }
  const restore = (el) => {
    const rec = installed.get(el)
    if (!rec) return
    installed.delete(el)
    const { original, icon, marker, target } = rec
    icon.remove()
    el.removeAttribute(target)
    original.removeAttribute(marker)
    if (rec.hidden === null && original.getAttribute('hidden') === '') original.removeAttribute('hidden')
    // Keep unrelated inline changes made by the host while the icon was hidden.
    if (original.getAttribute('style') === rec.maskedStyle) {
      if (rec.style === null) original.removeAttribute('style')
      else original.setAttribute('style', rec.style)
    } else if (original.style.display === 'none' && original.style.getPropertyPriority('display') === 'important') {
      if (rec.display) original.style.setProperty('display', rec.display, rec.priority)
      else original.style.removeProperty('display')
    }
  }

  const install = (el, kind, permission) => {
    const original = el.querySelector('svg:not([data-op-va-icon]):not([data-op-ai])')
    if (!original || original.closest('button, [role="button"], [role="menuitem"], [role="menuitemradio"]') !== el) {
      restore(el)
      return
    }
    const prev = installed.get(el)
    const marker = permission ? VA_ATTR_ORIG_SVG : AI_ATTR_ORIG
    const target = permission ? VA_ATTR_PRESET : AI_ATTR_INJECTED
    if (prev && prev.original === original && prev.kind === kind && prev.target === target
      && prev.icon.parentNode === original.parentNode && original.hasAttribute(marker)
      && prev.width === original.getAttribute('width') && prev.height === original.getAttribute('height')) return
    if (prev) restore(el)

    // Use layout dimensions for CSS-sized icons. Preserve SVG units in hidden
    // or headless controls that don't yet have a measurable layout box.
    const box = original.getBoundingClientRect?.()
    const width = original.getAttribute('width')
    const height = original.getAttribute('height')
    const size = box?.width || width || height || 15
    const icon = permission ? vaCreateDuotonePermSvg(document, kind, size) : aiCreateAnimatedSvg(document, kind, size)
    if (!icon) return
    icon.setAttribute('height', String(box?.height || height || size))
    const rec = {
      original, icon, target, marker, kind, width, height,
      hidden: original.getAttribute('hidden'), style: original.getAttribute('style'),
      display: original.style.display, priority: original.style.getPropertyPriority('display'),
    }
    original.setAttribute(marker, '1')
    if (rec.hidden === null) original.setAttribute('hidden', '')
    original.style.setProperty('display', 'none', 'important')
    rec.maskedStyle = original.getAttribute('style')
    original.parentNode.insertBefore(icon, original)
    el.setAttribute(target, kind)
    installed.set(el, rec)
  }

  const permissionLabel = (el) => vaDetectPermPresetFromText(el.getAttribute('aria-label'))
    || vaDetectPermPresetFromText(el.textContent)
  const excluded = '[data-op-mp-enhanced="1"], [data-op-mp-root="1"], [data-op-mp-trigger], [data-model-menu], [data-model-id], #dsh-prism-studio-host, [role="dialog"]'
  const collectPermissions = (targets) => {
    const menus = new Set()
    const triggers = new Set()
    for (const el of document.querySelectorAll('[data-composer-card] button')) {
      if (el.closest(excluded) || el.closest('[role="menu"], [role="listbox"]')) continue
      labelObs?.observe(el, { characterData: true, subtree: true })
      const preset = permissionLabel(el)
      if (!preset || el.querySelector('[data-model-id]')
        || /model|effort|模型|推理/i.test(el.getAttribute('aria-label') || '')) continue
      targets.set(el, preset)
      if (el.id) triggers.add(el.id)
      const controls = el.getAttribute('aria-controls')
      if (controls) menus.add(controls)
    }
    // Portal menus count only when explicitly labelled or tied to a known
    // composer permission button. "Auto" alone occurs in unrelated menus.
    for (const menu of document.querySelectorAll('[role="menu"]')) {
      if (menu.closest(excluded)) continue
      if (!menus.has(menu.id) && !triggers.has(menu.getAttribute('aria-labelledby'))
        && !menu.hasAttribute('data-permission-menu')
        && !/^(?:permissions?|permission mode|权限|权限模式)$/i.test(menu.getAttribute('aria-label') || '')) continue
      for (const item of menu.querySelectorAll('[role="menuitem"], [role="menuitemradio"]')) {
        if (item.closest('[role="menu"]') !== menu) continue
        labelObs?.observe(item, { characterData: true, subtree: true })
        const preset = permissionLabel(item)
        if (preset) targets.set(item, preset)
      }
    }
  }

  const syncNow = () => {
    rafId = 0
    if (disposed) return
    const cfg = store.get()
    const perm = cfg.enabled && cfg.permissionIconTone === 'duotone'
    if (perm) document.documentElement?.setAttribute('data-dsh-prism-perm-tone', 'duotone')
    else document.documentElement?.removeAttribute('data-dsh-prism-perm-tone')

    const targets = new Map()
    // Scope text observation to labels, never the streaming transcript.
    labelObs?.disconnect()
    if (perm) collectPermissions(targets)
    const animate = cfg.enabled && cfg.animatedIcons !== false && cfg.motionLevel !== 'off' && cfg.motionLevel !== 'subtle'
    const animated = new Map()
    if (animate) {
      for (const btn of document.querySelectorAll('button, [role="button"]')) {
        if (targets.has(btn)) continue
        const kind = cachedAiDetect(btn)
        if (kind) animated.set(btn, kind)
      }
    }
    for (const el of installed.keys()) {
      if (!targets.has(el) && !animated.has(el)) restore(el)
    }
    for (const [el, preset] of targets) install(el, preset, true)
    for (const [el, kind] of animated) install(el, kind, false)
  }

  let convTimer = 0
  const schedule = () => {
    if (disposed || rafId) return
    if (convTimer) { clearTimeout(convTimer); convTimer = 0 }
    if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(syncNow)
    else syncNow()
  }
  const scheduleConvThrottled = () => {
    if (disposed || rafId || convTimer) return
    convTimer = setTimeout(() => {
      convTimer = 0
      if (!disposed) schedule()
    }, 220)
  }

  const shouldObserve = (cfg) => Boolean(cfg.enabled && (cfg.permissionIconTone === 'duotone' || (cfg.animatedIcons !== false && cfg.motionLevel !== 'off' && cfg.motionLevel !== 'subtle')))

  const ensureObserver = (on) => {
    if (!on) {
      if (convTimer) { clearTimeout(convTimer); convTimer = 0 }
      labelObs?.disconnect()
      labelObs = null
      if (mutObs) {
        try { mutObs.disconnect() } catch { /* ignore */ }
        mutObs = null
      }
      return
    }
    if (mutObs || typeof MutationObserver !== 'function') return
    const controls = 'button, [role="button"], [role="menu"], [role="menuitem"], [role="menuitemradio"]'
    const proseSkipTags = new Set([
      'P', 'LI', 'UL', 'OL', 'SPAN', 'CODE', 'STRONG', 'EM', 'B', 'I', 'A', 'BR',
      'PRE', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
      'BLOCKQUOTE', 'HR', 'SMALL', 'DEL', 'SUB', 'SUP',
    ])
    labelObs = new MutationObserver(() => {
      if (!disposed) schedule()
    })
    const hasRelevantControlNode = (nodes, elCtrl, inTranscript) => {
      if (!nodes || !nodes.length) return false
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i]
        if (!n) continue
        if (elCtrl && n.nodeType === 3) return true
        if (n.nodeType !== 1) continue
        if (n.matches?.('[data-op-va-icon], [data-op-ai]')) continue
        if (!elCtrl && inTranscript && proseSkipTags.has(n.tagName) && n.childElementCount === 0) continue
        if (elCtrl || n.matches?.(controls) || (n.childElementCount > 0 && n.querySelector?.(controls))) return true
      }
      return false
    }
    mutObs = new MutationObserver((records) => {
      if (disposed || rafId) return
      let needConv = false
      for (let i = 0; i < records.length; i += 1) {
        const r = records[i]
        if (r.type === 'attributes' && r.target.getAttribute(r.attributeName) === r.oldValue) continue
        const el = r.target
        const inTranscript = Boolean(
          el?.nodeType === 1
          && el.closest?.('[data-conversation-scroll]')
          && !el.closest?.('[data-composer-card], [data-composer-seat], [role="menu"]')
        )
        if (r.type === 'childList') {
          const elCtrl = el?.nodeType === 1 ? el.closest?.(controls) : null
          let hit = hasRelevantControlNode(r.addedNodes, elCtrl, inTranscript) || hasRelevantControlNode(r.removedNodes, elCtrl, inTranscript)
          if (!hit && elCtrl && r.removedNodes?.length) {
            const ownedIcon = installed.get(elCtrl)?.icon
            if (ownedIcon) {
              for (let j = 0; j < r.removedNodes.length; j += 1) {
                if (r.removedNodes[j] === ownedIcon) { hit = true; break }
              }
            }
          }
          if (!hit) continue
        } else if (!el?.closest?.(controls) && !installed.has(el) && r.attributeName !== 'role') continue
        if (inTranscript) {
          needConv = true
          continue
        }
        schedule()
        return
      }
      if (needConv) scheduleConvThrottled()
    })
    try {
      mutObs.observe(document.body, {
        childList: true, subtree: true, attributes: true, attributeOldValue: true,
        attributeFilter: ['aria-label', 'title', 'role', 'aria-labelledby', 'aria-controls',
          'width', 'height', 'data-model-menu', 'data-op-mp-trigger', 'data-op-mp-enhanced', 'data-permission-menu'],
      })
    } catch { /* ignore */ }
  }

  const applyConfig = (cfg) => {
    ensureObserver(shouldObserve(cfg))
    syncNow()
  }

  const unsub = store.subscribe((next) => applyConfig(next))
  applyConfig(store.get())

  return {
    sync: syncNow,
    dispose() {
      if (disposed) return
      disposed = true
      try { unsub?.() } catch { /* ignore */ }
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
      rafId = 0
      if (convTimer) { clearTimeout(convTimer); convTimer = 0 }
      ensureObserver(false)
      for (const el of installed.keys()) restore(el)
      document.documentElement?.removeAttribute('data-dsh-prism-perm-tone')
    },
  }
}
