/**
 * Phase 2 — FastDOM Smooth Typing Caret (`#dsh-prism-caret`)
 *
 * Adapted for DeepSeek Harness from Obsidian Prism's `smooth-caret.js`
 * (GPL-3.0-only, 2026-12-04). Supports BOTH `<textarea>` (via cached offscreen
 * mirror measurement) and `[contenteditable="true"]` editors (via Selection
 * Range rects). Separates measure/mutate into rAF, glides smoothly via GPU
 * `translate3d`, and restores native caret instantaneously on blur or dispose.
 */

const CARET_ID = 'dsh-prism-caret'
const CARET_HOST_ATTR = 'data-dsh-prism-caret-active'
const MIRROR_STYLES = [
  'boxSizing', 'width', 'overflowX', 'overflowY', 'borderTopWidth', 'borderRightWidth',
  'borderBottomWidth', 'borderLeftWidth', 'paddingTop', 'paddingRight', 'paddingBottom',
  'paddingLeft', 'fontStyle', 'fontVariant', 'fontWeight', 'fontStretch', 'fontSize',
  'lineHeight', 'fontFamily', 'textAlign', 'textTransform', 'textIndent', 'letterSpacing',
  'wordSpacing', 'tabSize', 'whiteSpace', 'wordWrap', 'overflowWrap',
]

export function createSmoothCaretController(store) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {} }
  }

  let caretEl = null
  let mirrorEl = null
  let activeEditor = null
  let rafId = 0
  let blinkTimer = 0
  let destroyed = false
  let pendingTyping = false

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const isEnabled = () => {
    const cfg = store.get()
    return Boolean(cfg.enabled && cfg.smoothCaret && cfg.motionLevel !== 'off' && !reducedMotion())
  }

  const isSupportedEditor = (el) => {
    if (!el || el.nodeType !== 1) return false
    if (el.tagName === 'TEXTAREA' && !el.readOnly && !el.disabled) return true
    if (el.isContentEditable) return true
    return false
  }

  const ensureCaret = () => {
    if (caretEl && caretEl.isConnected) return caretEl
    const existing = document.getElementById(CARET_ID)
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
    caretEl = document.createElement('div')
    caretEl.id = CARET_ID
    caretEl.setAttribute('aria-hidden', 'true')
    caretEl.setAttribute('data-visible', '0')
    document.body.appendChild(caretEl)
    return caretEl
  }

  const ensureMirror = () => {
    if (mirrorEl && mirrorEl.isConnected) return mirrorEl
    mirrorEl = document.createElement('div')
    mirrorEl.setAttribute('aria-hidden', 'true')
    const s = mirrorEl.style
    s.position = 'fixed'
    s.top = '-9999px'
    s.left = '-9999px'
    s.visibility = 'hidden'
    s.pointerEvents = 'none'
    s.whiteSpace = 'pre-wrap'
    s.wordWrap = 'break-word'
    document.body.appendChild(mirrorEl)
    return mirrorEl
  }

  const releaseActiveEditor = () => {
    if (activeEditor) {
      try { activeEditor.removeAttribute(CARET_HOST_ATTR) } catch { /* ignore */ }
      activeEditor = null
    }
    if (caretEl) {
      caretEl.setAttribute('data-visible', '0')
      caretEl.setAttribute('data-typing', '0')
    }
  }

  const measureTextareaCaret = (ta) => {
    if (ta.selectionStart !== ta.selectionEnd) return null
    const pos = ta.selectionStart ?? 0
    const rect = ta.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return null

    const cs = getComputedStyle(ta)
    const mirror = ensureMirror()
    for (let i = 0; i < MIRROR_STYLES.length; i++) {
      const prop = MIRROR_STYLES[i]
      mirror.style[prop] = cs[prop]
    }
    mirror.style.width = `${ta.clientWidth}px`

    while (mirror.firstChild) mirror.removeChild(mirror.firstChild)
    const before = ta.value.slice(0, pos)
    mirror.appendChild(document.createTextNode(before))
    const marker = document.createElement('span')
    marker.textContent = '\u200b'
    mirror.appendChild(marker)

    const fontSize = parseFloat(cs.fontSize) || 14
    const caretH = Math.max(15, Math.min(24, Math.round(fontSize * 1.28)))
    const left = rect.left + marker.offsetLeft - ta.scrollLeft + (parseFloat(cs.borderLeftWidth) || 0)
    const top = rect.top + marker.offsetTop - ta.scrollTop + (parseFloat(cs.borderTopWidth) || 0)

    if (top < rect.top - 4 || top + caretH > rect.bottom + 6) return null
    return { left, top, height: caretH }
  }

  const measureContentEditableCaret = (ed) => {
    const sel = window.getSelection ? window.getSelection() : null
    if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return null
    if (!ed.contains(sel.anchorNode)) return null
    const range = sel.getRangeAt(0).cloneRange()
    range.collapse(true)
    const rects = range.getClientRects()
    const r = rects && rects.length ? rects[rects.length - 1] : range.getBoundingClientRect()
    const edRect = ed.getBoundingClientRect()
    if (!r || (r.left === 0 && r.top === 0 && r.height === 0)) {
      const cs = getComputedStyle(ed)
      const fs = parseFloat(cs.fontSize) || 14
      const h = Math.max(15, Math.min(24, Math.round(fs * 1.28)))
      return {
        left: edRect.left + (parseFloat(cs.paddingLeft) || 8),
        top: edRect.top + (parseFloat(cs.paddingTop) || 8),
        height: h,
      }
    }
    const h = Math.max(15, Math.min(24, Math.round(r.height || 18)))
    if (r.top < edRect.top - 4 || r.top + h > edRect.bottom + 6) return null
    return { left: r.left, top: r.top, height: h }
  }

  const syncNow = () => {
    rafId = 0
    if (destroyed || !isEnabled()) {
      releaseActiveEditor()
      return
    }
    const focused = document.activeElement
    if (!isSupportedEditor(focused)) {
      releaseActiveEditor()
      return
    }

    const box = focused.tagName === 'TEXTAREA'
      ? measureTextareaCaret(focused)
      : measureContentEditableCaret(focused)

    if (!box) {
      releaseActiveEditor()
      return
    }

    if (activeEditor && activeEditor !== focused) {
      try { activeEditor.removeAttribute(CARET_HOST_ATTR) } catch { /* ignore */ }
    }
    activeEditor = focused
    activeEditor.setAttribute(CARET_HOST_ATTR, '1')

    const node = ensureCaret()
    node.style.transform = `translate3d(${Math.round(box.left)}px, ${Math.round(box.top)}px, 0)`
    node.style.height = `${box.height}px`
    node.setAttribute('data-visible', '1')

    if (pendingTyping) {
      pendingTyping = false
      node.setAttribute('data-typing', '1')
      if (blinkTimer) clearTimeout(blinkTimer)
      blinkTimer = setTimeout(() => {
        if (caretEl) caretEl.setAttribute('data-typing', '0')
      }, 480)
    }
  }

  const schedule = (typing = false) => {
    if (destroyed) return
    if (typing) pendingTyping = true
    if (!rafId && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(syncNow)
    }
  }

  const onInput = () => schedule(true)
  const onKey = () => schedule(true)
  const onSelection = () => {
    if (typeof window !== 'undefined' && window.__dshPrismModelMenuOpen) return
    schedule(false)
  }
  const onFocusOut = () => {
    setTimeout(() => {
      if (!isSupportedEditor(document.activeElement)) releaseActiveEditor()
    }, 0)
  }

  document.addEventListener('input', onInput, true)
  document.addEventListener('keydown', onKey, true)
  document.addEventListener('keyup', onSelection, true)
  document.addEventListener('pointerup', onSelection, true)
  document.addEventListener('selectionchange', onSelection)
  document.addEventListener('focusin', onSelection, true)
  document.addEventListener('focusout', onFocusOut, true)
  window.addEventListener('scroll', onSelection, { capture: true, passive: true })
  window.addEventListener('resize', onSelection, { passive: true })

  const unsub = store.subscribe(() => {
    if (!isEnabled()) releaseActiveEditor()
    else schedule(false)
  })

  return {
    dispose() {
      destroyed = true
      unsub()
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
      if (blinkTimer) clearTimeout(blinkTimer)
      rafId = 0
      blinkTimer = 0
      releaseActiveEditor()
      document.removeEventListener('input', onInput, true)
      document.removeEventListener('keydown', onKey, true)
      document.removeEventListener('keyup', onSelection, true)
      document.removeEventListener('pointerup', onSelection, true)
      document.removeEventListener('selectionchange', onSelection)
      document.removeEventListener('focusin', onSelection, true)
      document.removeEventListener('focusout', onFocusOut, true)
      window.removeEventListener('scroll', onSelection, true)
      window.removeEventListener('resize', onSelection)
      if (caretEl && caretEl.parentNode) caretEl.parentNode.removeChild(caretEl)
      if (mirrorEl && mirrorEl.parentNode) mirrorEl.parentNode.removeChild(mirrorEl)
      caretEl = null
      mirrorEl = null
    },
  }
}
