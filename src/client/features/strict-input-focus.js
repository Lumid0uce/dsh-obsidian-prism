/**
 * Strict Input Focus Anti-Steal Guard (`strict-input-focus.js`)
 *
 * Faithful community port of upstream RMvdesi/obsidian-prism
 * `src/runtime/strict-input-focus.js`:
 *   - Blocks programmatic `.focus()` and unexpected `focusin` steals into the
 *     composer unless authorized by an explicit click/touch, focus shortcut
 *     (`Ctrl/Cmd+L/K/I/`), `Tab` navigation, or window blur/resume.
 *   - Enforces a 1200ms post-send block window after clicking Send or pressing
 *     plain Enter while strictly respecting IME composition (`isComposing`,
 *     `compositionstart/end`, `keyCode === 229`) and open slash/typeahead menus.
 *   - Patches `HTMLElement/HTMLTextAreaElement/HTMLInputElement.prototype.focus`
 *     only while enabled and restores original descriptors 100% losslessly on
 *     disable or `dispose()`.
 */

const SIF_NON_TEXT_INPUTS = new Set(['button', 'submit', 'reset', 'checkbox', 'radio', 'file', 'hidden', 'image', 'range', 'color'])
const SIF_INTERACTIVE_ROLES = new Set(['button', 'menuitem', 'switch', 'slider', 'combobox', 'listbox', 'option'])
const SIF_SHORTCUT_KEYS = new Set(['l', 'k', 'i', '/'])
const SIF_SHORTCUT_CODES = new Set(['KeyL', 'KeyK', 'KeyI', 'Slash'])
const SIF_CAP_PASSIVE = Object.freeze({ capture: true, passive: true })
const SIF_PROTO_PATCHES = new WeakMap()

function sifGetTag(el) {
  return String(el?.tagName || '').toUpperCase()
}

function sifGetAttr(el, key) {
  return el && typeof el.getAttribute === 'function' ? el.getAttribute(key) : null
}

function sifParentOf(el) {
  return (el && (el.parentElement || el.parentNode)) || null
}

function sifNormalizeEl(node) {
  return node && node.nodeType === 3 ? sifParentOf(node) : (node || null)
}

function sifIsEl(node) {
  return Boolean(node && (node.nodeType === 1 || (node.nodeType === undefined && typeof node.tagName === 'string')))
}

function sifIsLive(el) {
  return Boolean(el && el.isConnected !== false)
}

function sifHasCls(el, cls) {
  if (el?.classList && typeof el.classList.contains === 'function') return el.classList.contains(cls)
  return typeof el?.className === 'string' && el.className.split(/\s+/).includes(cls)
}

function sifContains(root, target) {
  if (!root || !target) return false
  if (root === target) return true
  if (typeof root.contains === 'function') {
    try { return Boolean(root.contains(target)) } catch { /* ignore */ }
  }
  for (let cur = target, step = 0; cur && step < 32; step += 1) {
    if (cur === root) return true
    cur = sifParentOf(cur)
  }
  return false
}

function sifWalkAncestors(target, maxDepth, visitor) {
  for (let cur = sifNormalizeEl(target), step = 0; cur && step < maxDepth; step += 1) {
    const res = visitor(cur)
    if (res !== undefined) return res
    const tag = sifGetTag(cur)
    if (tag === 'BODY' || tag === 'HTML') break
    cur = sifParentOf(cur)
  }
  return undefined
}

function sifIsExcludedNode(el) {
  const id = String(el?.id || sifGetAttr(el, 'id') || '')
  if (id.startsWith('dsh-prism-') || id.startsWith('op-prism-')) return true
  if (sifGetAttr(el, 'role') === 'dialog' || sifGetAttr(el, 'data-op-nav-owned') === '1') return true
  if (sifHasCls(el, 'op-ctx-menu') || sifHasCls(el, 'op-nav-outline-popover') || sifHasCls(el, 'op-btw-drawer')) return true
  return false
}

function sifIsEditableControl(node) {
  if (!sifIsEl(node)) return false
  const tag = sifGetTag(node)
  if (tag === 'TEXTAREA') return !node.disabled && sifGetAttr(node, 'disabled') === null
  if (tag === 'INPUT') {
    const type = String(node.type || sifGetAttr(node, 'type') || 'text').trim().toLowerCase()
    return !node.disabled && sifGetAttr(node, 'disabled') === null && !SIF_NON_TEXT_INPUTS.has(type)
  }
  if (node.isContentEditable === true) return true
  const ce = sifGetAttr(node, 'contenteditable')
  if (ce !== null) {
    const low = String(ce).trim().toLowerCase()
    if (low === '' || low === 'true' || low === 'plaintext-only') return true
  }
  return sifGetAttr(node, 'role') === 'textbox' && sifGetAttr(node, 'aria-disabled') !== 'true'
}

function sifIsInteractiveEl(el) {
  const tag = sifGetTag(el)
  return tag === 'BUTTON' || tag === 'A' || tag === 'SELECT' || tag === 'LABEL'
    || (tag === 'INPUT' && !sifIsEditableControl(el))
    || SIF_INTERACTIVE_ROLES.has(String(sifGetAttr(el, 'role') || '').trim().toLowerCase())
}

function sifIsContainerNode(node) {
  if (!sifIsEl(node)) return false
  if (sifGetAttr(node, 'data-composer-card') !== null || sifGetAttr(node, 'data-composer-input') !== null) return true
  const tid = String(sifGetAttr(node, 'data-testid') || '')
  if (tid === 'agent-input-box' || tid === 'composer-editor' || tid === 'composer-input' || tid === 'chat-input-box') return true
  const cls = String(typeof node.className === 'string' ? node.className : (sifGetAttr(node, 'class') || ''))
  return /(?:composer|_seat\b|inputBox)/i.test(cls)
}

export function sifFindComposerContainer(el) {
  let found = null
  for (let cur = sifNormalizeEl(el), step = 0; cur && step < 24; step += 1) {
    if (sifIsExcludedNode(cur)) return null
    if (sifIsContainerNode(cur)) found = cur
    const tag = sifGetTag(cur)
    if (tag === 'BODY' || tag === 'HTML' || sifGetAttr(cur, 'data-conversation-content') !== null) break
    cur = sifParentOf(cur)
  }
  return found
}

export function sifIsComposerInputElement(el) {
  const node = sifNormalizeEl(el)
  if (!sifIsEl(node) || !sifIsEditableControl(node)) return false
  if (sifWalkAncestors(node, 24, (cur) => (sifIsExcludedNode(cur) ? true : undefined))) return false
  return Boolean(sifFindComposerContainer(node) || sifHasCls(node, 'ProseMirror') || sifGetAttr(node, 'data-lexical-editor') === 'true')
}

export function sifIsComposerSendButton(target, container) {
  return Boolean(sifWalkAncestors(target, 16, (cur) => {
    const tid = String(sifGetAttr(cur, 'data-testid') || '')
    if (tid === 'input-send-button' || tid === 'send-button') return true
    if (sifGetTag(cur) === 'BUTTON') {
      const type = String(cur.type || sifGetAttr(cur, 'type') || '').trim().toLowerCase()
      const aria = String(sifGetAttr(cur, 'aria-label') || '')
      if (type === 'submit' || (/\b(?:send|submit)\b|发送/i.test(aria) && !/\b(?:cancel|stop)\b|停止|取消/i.test(aria))) {
        return true
      }
    }
    if (cur === container) return false
    return undefined
  }))
}

export function sifIsExplicitFocusShortcut(ev) {
  if (!ev || typeof ev !== 'object' || !(ev.ctrlKey || ev.metaKey) || ev.altKey) return false
  const key = typeof ev.key === 'string' ? ev.key.toLowerCase() : ''
  return SIF_SHORTCUT_KEYS.has(key) || SIF_SHORTCUT_CODES.has(String(ev.code || ''))
}

function sifIsSlashMenuTarget(target) {
  return Boolean(sifWalkAncestors(target, 12, (cur) => {
    const tid = String(sifGetAttr(cur, 'data-testid') || '')
    const id = String(cur?.id || sifGetAttr(cur, 'id') || '')
    const role = String(sifGetAttr(cur, 'role') || '')
    if (tid.includes('slash') || tid.includes('typeahead') || (role === 'option' && (id.startsWith('typeahead-item-') || sifGetAttr(sifParentOf(cur), 'role') === 'listbox'))) {
      return true
    }
    return undefined
  }))
}

function sifHasSlashMenuOpen(doc, activeEl) {
  if (activeEl && (sifGetAttr(activeEl, 'aria-activedescendant') || sifGetAttr(activeEl, 'aria-expanded') === 'true')) return true
  try {
    const menu = doc?.querySelector?.('[data-testid="slash-command-menu"], [role="listbox"] [role="option"]')
    return Boolean(menu && menu.hidden !== true)
  } catch { return false }
}

const SIF_SELECTION_ACTION_IDS = new Set([
  'dsh-prism-sel-pill',
  'dsh-prism-ann-basket',
  'dsh-prism-ctx-menu',
  'dsh-prism-btw-drawer',
  'op-prism-artifacts',
])

function sifIsSelectionAction(target) {
  return Boolean(sifWalkAncestors(target, 12, (cur) => {
    const id = String(cur?.id || sifGetAttr(cur, 'id') || '')
    if (id && SIF_SELECTION_ACTION_IDS.has(id)) return true
    if (sifHasCls(cur, 'op-sel-bar') || sifHasCls(cur, 'op-ann-pill')) return true
    const tid = String(sifGetAttr(cur, 'data-testid') || '')
    if (tid === 'selection-quote-button' || tid === 'selection-btw-button' || tid === 'prism-prompt-enhancer-btn' || tid === 'prism-prompt-enhancer-restore') return true
    if (sifGetAttr(cur, 'data-op-pe-owned') === '1') return true
    return undefined
  }))
}

export function createStrictInputFocusGuard(options = {}) {
  const doc = options.doc || options.document || (typeof document !== 'undefined' ? document : null)
  const win = options.win || options.window || doc?.defaultView || (typeof window !== 'undefined' ? window : globalThis)
  if (!doc) {
    return { setEnabled() { return false }, isEnabled: () => false, getStats: () => ({ enabled: false, blockedCount: 0, patchedPrototypes: 0 }), destroy() {} }
  }

  const getNow = typeof options.now === 'function' ? options.now : () => (typeof Date.now === 'function' ? Date.now() : 0)
  const authWindowMs = Number(options.authWindowMs) > 0 ? Number(options.authWindowMs) : 1000
  const touchAuthWindowMs = Math.max(authWindowMs, 1800)
  const shortcutWindowMs = Number(options.shortcutWindowMs) > 0 ? Number(options.shortcutWindowMs) : 500
  const postSendWindowMs = Number(options.postSendWindowMs) > 0 ? Number(options.postSendWindowMs) : 1200

  let enabled = false
  let destroyed = false
  let listenersAttached = false
  let authUntil = 0
  let authContainer = null
  let postSendBlockUntil = 0
  let gestureRevoked = false
  let inComposition = false
  let blockedCount = 0
  let tabNavPending = false
  let tabNavUntil = 0
  let winBlurEl = null
  let winResumeUntil = 0
  let authorizedInputEl = null
  const seenKeyEvents = new WeakSet()
  const patchedProtos = []

  const isWinUnfocused = () => (typeof doc.hasFocus === 'function' && !doc.hasFocus()) || doc.visibilityState === 'hidden'
  const clearWinResume = () => { winBlurEl = null; winResumeUntil = 0 }

  const captureWinBlur = (now) => {
    if (gestureRevoked || now < postSendBlockUntil) return
    const ae = sifNormalizeEl(doc.activeElement)
    const el = sifIsLive(authorizedInputEl) ? authorizedInputEl : (sifIsComposerInputElement(ae) ? ae : null)
    if (sifIsLive(el)) {
      winBlurEl = authorizedInputEl = el
      winResumeUntil = 0
    }
  }

  const resetState = (clearBlocked) => {
    authUntil = postSendBlockUntil = tabNavUntil = 0
    authContainer = authorizedInputEl = null
    clearWinResume()
    gestureRevoked = inComposition = tabNavPending = false
    if (clearBlocked) blockedCount = 0
  }

  const grantAuth = (container, windowMs, now) => {
    const c = container || null
    authUntil = (authContainer === c && authUntil > now) ? Math.max(authUntil, now + windowMs) : (now + windowMs)
    authContainer = c
    postSendBlockUntil = tabNavUntil = 0
    clearWinResume()
    gestureRevoked = tabNavPending = false
  }

  const revokeAuth = (withPostSend, now) => {
    authUntil = tabNavUntil = 0
    authContainer = authorizedInputEl = null
    clearWinResume()
    tabNavPending = false
    gestureRevoked = true
    if (withPostSend) {
      postSendBlockUntil = now + postSendWindowMs
      inComposition = false
    }
  }

  const isAuthorizedForFocus = (el, now, fromFocusIn) => {
    const target = sifNormalizeEl(el)
    if (!target) return false
    if (now < postSendBlockUntil) return false
    if (winBlurEl && target === winBlurEl && sifIsLive(target) && !gestureRevoked && (!winResumeUntil || now <= winResumeUntil)) {
      clearWinResume()
      authorizedInputEl = target
      return true
    }
    if (now <= authUntil) return !authContainer || sifContains(authContainer, target)
    if (gestureRevoked) return false
    if (fromFocusIn) return Boolean(sifIsLive(authorizedInputEl) && target === authorizedInputEl)
    const ae = sifNormalizeEl(doc.activeElement)
    if (!ae || !sifIsComposerInputElement(ae)) {
      authorizedInputEl = null
      return false
    }
    if (ae === target || (sifIsLive(authorizedInputEl) && target === authorizedInputEl)) return true
    const activeContainer = sifFindComposerContainer(ae)
    return Boolean(activeContainer && sifContains(activeContainer, target))
  }

  const classifyPointer = (rawTarget) => {
    const target = sifNormalizeEl(rawTarget)
    if (!target) return { kind: 'outside', container: null }
    if (sifIsSelectionAction(target)) return { kind: 'selection-action', container: null }
    if (sifIsSlashMenuTarget(target)) return { kind: 'slash-menu', container: null }
    const container = sifFindComposerContainer(target)
    if (!container) {
      const inlineEd = sifWalkAncestors(target, 12, (cur) => (sifIsEditableControl(cur) && (sifHasCls(cur, 'ProseMirror') || sifGetAttr(cur, 'data-lexical-editor') === 'true') ? cur : undefined))
      return inlineEd ? { kind: 'input', container: inlineEd } : { kind: 'outside', container: null }
    }
    if (sifIsComposerSendButton(target, container)) return { kind: 'send', container }
    const insideRole = sifWalkAncestors(target, 16, (cur) => {
      if (sifIsEditableControl(cur)) return 'input'
      if (sifIsInteractiveEl(cur)) return 'aux'
      if (cur === container) return 'input'
      return undefined
    })
    return { kind: insideRole || 'input', container }
  }

  const evTarget = (ev) => (typeof ev?.composedPath === 'function' ? ev.composedPath()[0] : null) || ev?.target

  const onPointerDown = (ev) => {
    if (!enabled || destroyed || !ev) return
    const now = getNow()
    const cls = classifyPointer(evTarget(ev))
    if (cls.kind === 'input') {
      const touch = ev.type === 'touchstart' || ev.pointerType === 'touch' || ev.pointerType === 'pen'
      grantAuth(cls.container, touch ? touchAuthWindowMs : authWindowMs, now)
      return
    }
    if (cls.kind === 'selection-action') {
      grantAuth(null, authWindowMs, now)
      return
    }
    if (cls.kind === 'slash-menu') {
      const ae = sifNormalizeEl(doc.activeElement)
      if (!gestureRevoked && now >= postSendBlockUntil && sifIsComposerInputElement(ae)) {
        grantAuth(sifFindComposerContainer(ae) || ae, authWindowMs, now)
      }
      return
    }
    inComposition = false
    revokeAuth(cls.kind === 'send', now)
  }

  const onKeyDown = (ev) => {
    if (!enabled || destroyed || !ev) return
    if (typeof ev === 'object') {
      if (seenKeyEvents.has(ev)) return
      seenKeyEvents.add(ev)
    }
    const now = getNow()
    const ae = sifNormalizeEl(doc.activeElement)
    const inComp = sifIsComposerInputElement(ae)
    if (ev.key === 'Tab' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      tabNavPending = true
      tabNavUntil = now + 200
      return
    }
    if (inComp || ev.isComposing || inComposition) {
      if (inComp && ev.key === 'Enter' && !ev.shiftKey && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !ev.isComposing && !inComposition && ev.keyCode !== 229 && !sifHasSlashMenuOpen(doc, ae)) {
        revokeAuth(true, now)
      }
      return
    }
    if (sifIsExplicitFocusShortcut(ev)) {
      grantAuth(null, shortcutWindowMs, now)
      return
    }
    const keyTarget = sifNormalizeEl(evTarget(ev))
    if (sifIsSelectionAction(keyTarget) && (ev.key === 'Enter' || (ev.key === ' ' && !sifIsEditableControl(keyTarget)))) {
      grantAuth(null, authWindowMs, now)
      return
    }
    if (!ev.ctrlKey && !ev.metaKey && !ev.altKey) revokeAuth(false, now)
  }

  const onCompositionStart = (ev) => {
    if (enabled && !destroyed && (sifIsComposerInputElement(ev?.target) || sifIsComposerInputElement(doc.activeElement))) {
      inComposition = true
    }
  }
  const onCompositionEnd = () => { inComposition = false }

  const onFocusIn = (ev) => {
    if (!enabled || destroyed) return
    const target = sifNormalizeEl(ev?.target)
    const now = getNow()
    if (!sifIsComposerInputElement(target)) {
      inComposition = false
      if (target && now <= authUntil && (sifIsSelectionAction(target) || sifIsSlashMenuTarget(target))) {
        return
      }
      if (winBlurEl && !tabNavPending && (!winResumeUntil || now <= winResumeUntil) && (!target || (!sifIsEditableControl(target) && !sifIsInteractiveEl(target)))) {
        return
      }
      revokeAuth(false, now)
      return
    }
    if (tabNavPending && now <= tabNavUntil) {
      tabNavPending = false
      tabNavUntil = 0
      postSendBlockUntil = 0
      gestureRevoked = false
      clearWinResume()
      authorizedInputEl = target
      return
    }
    tabNavPending = false
    tabNavUntil = 0
    if (isAuthorizedForFocus(target, now, true)) {
      clearWinResume()
      authorizedInputEl = target
      gestureRevoked = false
      return
    }
    blockedCount += 1
    try { if (typeof target.blur === 'function') target.blur() } catch { /* ignore */ }
    if (sifNormalizeEl(doc.activeElement) === target && doc.body && typeof doc.body.focus === 'function') {
      try { doc.body.focus({ preventScroll: true }) } catch { /* ignore */ }
    }
  }

  const onFocusOut = (ev) => {
    if (!enabled || destroyed) return
    const target = sifNormalizeEl(ev?.target)
    const nextTarget = sifNormalizeEl(ev?.relatedTarget)
    if (target !== authorizedInputEl) return
    const now = getNow()
    if (!nextTarget && (isWinUnfocused() || sifNormalizeEl(doc.activeElement) === target)) {
      captureWinBlur(now)
      return
    }
    if (now > authUntil && !sifIsComposerInputElement(nextTarget) && !sifIsSlashMenuTarget(nextTarget)) {
      authorizedInputEl = null
    }
  }

  const onWinBlur = () => { if (enabled && !destroyed) captureWinBlur(getNow()) }
  const onWinFocus = () => {
    if (!enabled || destroyed) return
    const now = getNow()
    if (sifIsLive(winBlurEl) && !gestureRevoked && now >= postSendBlockUntil) {
      winResumeUntil = Math.max(winResumeUntil, now + 800)
    } else {
      clearWinResume()
    }
  }
  const onVisChange = () => {
    if (!enabled || destroyed) return
    if (doc.visibilityState === 'hidden') captureWinBlur(getNow())
    else onWinFocus()
  }

  const DOC_LS = [
    ['pointerdown', onPointerDown, SIF_CAP_PASSIVE],
    ['touchstart', onPointerDown, SIF_CAP_PASSIVE],
    ['focusin', onFocusIn, SIF_CAP_PASSIVE],
    ['focusout', onFocusOut, SIF_CAP_PASSIVE],
    ['visibilitychange', onVisChange, SIF_CAP_PASSIVE],
    ['compositionstart', onCompositionStart, SIF_CAP_PASSIVE],
    ['compositionend', onCompositionEnd, SIF_CAP_PASSIVE],
    ['compositioncancel', onCompositionEnd, SIF_CAP_PASSIVE],
    ['keydown', onKeyDown, SIF_CAP_PASSIVE],
  ]
  const WIN_LS = [
    ['mousedown', onPointerDown, SIF_CAP_PASSIVE],
    ['keydown', onKeyDown, SIF_CAP_PASSIVE],
    ['blur', onWinBlur, SIF_CAP_PASSIVE],
    ['focus', onWinFocus, SIF_CAP_PASSIVE],
  ]

  const patchFocusProtos = () => {
    if (patchedProtos.length) return
    const seen = new Set()
    for (const proto of [win?.HTMLElement?.prototype, win?.HTMLTextAreaElement?.prototype, win?.HTMLInputElement?.prototype]) {
      if (!proto || seen.has(proto) || typeof proto.focus !== 'function') continue
      seen.add(proto)
      SIF_PROTO_PATCHES.get(proto)?.restore?.()
      const hadOwn = Object.prototype.hasOwnProperty.call(proto, 'focus')
      if (!hadOwn && proto !== win?.HTMLElement?.prototype) continue
      const origDesc = hadOwn ? Object.getOwnPropertyDescriptor(proto, 'focus') : null
      const origFocus = proto.focus
      const wrappedFocus = function opStrictInputFocusGuard() {
        if (enabled && !destroyed && sifIsComposerInputElement(this)) {
          if (!isAuthorizedForFocus(this, getNow(), false)) {
            blockedCount += 1
            return undefined
          }
          clearWinResume()
          authorizedInputEl = sifNormalizeEl(this)
        }
        return origFocus.apply(this, arguments)
      }
      const restore = () => {
        const cur = SIF_PROTO_PATCHES.get(proto)
        if (!cur || cur.wrappedFocus !== wrappedFocus) return
        const curDesc = Object.prototype.hasOwnProperty.call(proto, 'focus') ? Object.getOwnPropertyDescriptor(proto, 'focus') : null
        if (curDesc && curDesc.value === wrappedFocus) {
          if (hadOwn && origDesc) {
            try { Object.defineProperty(proto, 'focus', origDesc) } catch { proto.focus = origFocus }
          } else {
            try { delete proto.focus } catch { proto.focus = origFocus }
          }
        }
        SIF_PROTO_PATCHES.delete(proto)
      }
      SIF_PROTO_PATCHES.set(proto, { origFocus, wrappedFocus, restore })
      try {
        proto.focus = wrappedFocus
        patchedProtos.push(restore)
      } catch {
        SIF_PROTO_PATCHES.delete(proto)
      }
    }
  }

  const unpatchFocusProtos = () => {
    while (patchedProtos.length) {
      try { patchedProtos.pop()() } catch { /* ignore */ }
    }
  }

  const toggleListeners = (on) => {
    if (on === listenersAttached) return
    const method = on ? 'addEventListener' : 'removeEventListener'
    if (typeof doc[method] === 'function') {
      for (const [ev, fn, opt] of DOC_LS) {
        try { doc[method](ev, fn, opt) } catch { /* ignore */ }
      }
    }
    if (win && win !== doc && typeof win[method] === 'function') {
      for (const [ev, fn, opt] of WIN_LS) {
        try { win[method](ev, fn, opt) } catch { /* ignore */ }
      }
    }
    listenersAttached = on
  }

  const setEnabled = (next) => {
    if (destroyed) return false
    const nextOn = Boolean(next)
    if (nextOn === enabled) return enabled
    enabled = nextOn
    if (enabled) {
      resetState(false)
      const curAe = sifNormalizeEl(doc.activeElement)
      if (sifIsComposerInputElement(curAe)) authorizedInputEl = curAe
      patchFocusProtos()
      toggleListeners(true)
    } else {
      toggleListeners(false)
      unpatchFocusProtos()
      resetState(true)
    }
    return enabled
  }

  if (options.enabled === true) setEnabled(true)

  return {
    setEnabled,
    isEnabled: () => enabled,
    getStats: () => ({
      enabled,
      destroyed,
      blockedCount,
      patchedPrototypes: patchedProtos.length,
      postSendBlocking: Boolean(enabled && postSendBlockUntil > getNow()),
    }),
    destroy() {
      if (destroyed) return
      setEnabled(false)
      destroyed = true
    },
  }
}
