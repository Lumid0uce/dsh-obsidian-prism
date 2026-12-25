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
const SC_BLOCK_RE = /^(P|DIV|BLOCKQUOTE|UL|OL|LI|PRE|H[1-6])$/i
const MIRROR_STYLES = [
  'boxSizing', 'width', 'overflowX', 'overflowY', 'borderTopWidth', 'borderRightWidth',
  'borderBottomWidth', 'borderLeftWidth', 'paddingTop', 'paddingRight', 'paddingBottom',
  'paddingLeft', 'fontStyle', 'fontVariant', 'fontWeight', 'fontStretch', 'fontSize',
  'lineHeight', 'fontFamily', 'textAlign', 'textTransform', 'textIndent', 'letterSpacing',
  'wordSpacing', 'tabSize', 'whiteSpace', 'wordWrap', 'overflowWrap',
]

function scIsValidRect(r) {
  return Boolean(r && r.height > 0 && (r.left > 0 || r.top > 0 || r.right > 0))
}

function scIsBr(node) {
  return Boolean(node && node.nodeType === 1 && String(node.nodeName || node.tagName || '').toUpperCase() === 'BR')
}

function scGetRect(node) {
  if (!node || typeof node.getBoundingClientRect !== 'function') return null
  try {
    return node.getBoundingClientRect()
  } catch {
    return null
  }
}

const SC_CLIP_OVERFLOW_RE = /(hidden|auto|scroll|clip|overlay)/i
const SC_CLIP_CONTAIN_RE = /(paint|strict|content)/i

function scVisibleClipRect(el, elRect, getStyleFn) {
  if (!elRect || !(elRect.width > 0 && elRect.height > 0)) return null
  let left = elRect.left
  let top = elRect.top
  let right = elRect.right
  let bottom = elRect.bottom

  const ownCs = getStyleFn ? getStyleFn(el) : null
  if (ownCs) {
    left += parseFloat(ownCs.borderLeftWidth) || 0
    top += parseFloat(ownCs.borderTopWidth) || 0
    right -= parseFloat(ownCs.borderRightWidth) || 0
    bottom -= parseFloat(ownCs.borderBottomWidth) || 0
  }

  let cur = el && el.parentElement
  let hops = 0
  while (cur && cur.nodeType === 1 && hops < 32) {
    hops += 1
    const tag = String(cur.tagName || cur.nodeName || '').toUpperCase()
    if (tag === 'HTML') break
    const cs = getStyleFn ? getStyleFn(cur) : null
    if (cs) {
      const ov = String(cs.overflow || '')
      const ovX = String(cs.overflowX || ov)
      const ovY = String(cs.overflowY || ov)
      const containClips = SC_CLIP_CONTAIN_RE.test(String(cs.contain || ''))
      const clipsX = containClips || SC_CLIP_OVERFLOW_RE.test(ovX)
      const clipsY = containClips || SC_CLIP_OVERFLOW_RE.test(ovY)
      if (clipsX || clipsY) {
        const cr = scGetRect(cur)
        if (cr && cr.width > 0 && cr.height > 0) {
          if (clipsX) {
            left = Math.max(left, cr.left + (parseFloat(cs.borderLeftWidth) || 0))
            right = Math.min(right, cr.right - (parseFloat(cs.borderRightWidth) || 0))
          }
          if (clipsY) {
            top = Math.max(top, cr.top + (parseFloat(cs.borderTopWidth) || 0))
            bottom = Math.min(bottom, cr.bottom - (parseFloat(cs.borderBottomWidth) || 0))
          }
        }
      }
    }
    if (tag === 'BODY') break
    cur = cur.parentElement
  }

  if (typeof window !== 'undefined' && window.innerWidth > 0 && window.innerHeight > 0) {
    left = Math.max(left, 0)
    top = Math.max(top, 0)
    right = Math.min(right, window.innerWidth)
    bottom = Math.min(bottom, window.innerHeight)
  }

  if (right <= left || bottom <= top) {
    return { left, top, right, bottom, empty: true }
  }
  return { left, top, right, bottom, empty: false }
}

function scClampToClip(left, top, rawH, defaultH, clip) {
  const h = Math.max(15, Math.min(24, Math.round(rawH || defaultH)))
  if (!clip) return { left, top, height: h }
  if (clip.empty) return null
  if (left < clip.left - 2 || left > clip.right + 2) return null
  const visTop = Math.max(top, clip.top)
  const visBottom = Math.min(top + h, clip.bottom)
  const visH = Math.round(visBottom - visTop)
  if (visH < 6) return null
  return { left, top: visTop, height: visH }
}

function scBlockLeft(container, ed, edRect, getStyleFn) {
  let cur = container && container.nodeType === 1 ? container : container?.parentElement || container?.parentNode
  while (cur && cur !== ed && cur.nodeType === 1) {
    if (SC_BLOCK_RE.test(cur.nodeName || cur.tagName || '')) {
      const br = scGetRect(cur)
      if (br && (br.left > 0 || br.top > 0)) {
        const bcs = getStyleFn ? getStyleFn(cur) : null
        return br.left + (parseFloat(bcs?.paddingLeft) || 0)
      }
      break
    }
    cur = cur.parentElement || cur.parentNode
  }
  const ecs = getStyleFn ? getStyleFn(ed) : null
  return (edRect ? edRect.left : 0) + (parseFloat(ecs?.paddingLeft) || 8)
}

/**
 * Resolves exact viewport caret box for a `contenteditable` / Lexical editor,
 * including `Shift+Enter` soft `<br>` breaks, trailing sentinel `<br>` pairs,
 * empty new paragraphs (`<p><br></p>`), and `\n`-terminated text nodes.
 * Exported for deterministic headless unit tests.
 */
export function resolveContentEditableCaretBox(ed, sel, getStyleFn) {
  if (!ed || !sel || sel.rangeCount === 0 || !sel.isCollapsed) return null
  if (typeof ed.contains === 'function' && !ed.contains(sel.anchorNode)) return null
  const rawRange = sel.getRangeAt(0)
  if (!rawRange) return null
  const range = typeof rawRange.cloneRange === 'function' ? rawRange.cloneRange() : rawRange
  if (typeof range.collapse === 'function') range.collapse(true)

  const edRect = scGetRect(ed) || { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }
  const cs = getStyleFn ? getStyleFn(ed) : null
  const fs = parseFloat(cs?.fontSize) || 14
  const lineHeight = parseFloat(cs?.lineHeight) || Math.round(fs * 1.45)
  const defaultH = Math.max(15, Math.min(24, Math.round(fs * 1.28)))
  const clip = scVisibleClipRect(ed, edRect, getStyleFn)

  const rects = typeof range.getClientRects === 'function' ? range.getClientRects() : null
  const r0 = rects && rects.length ? rects[rects.length - 1] : scGetRect(range)

  const sc = range.startContainer || sel.anchorNode
  const so = typeof range.startOffset === 'number' ? range.startOffset : (sel.anchorOffset || 0)
  const scIsEl = Boolean(sc && sc.nodeType === 1)
  const scn = scIsEl && sc.childNodes ? sc.childNodes : null

  const clampBox = (left, top, rawH) => scClampToClip(left, top, rawH, defaultH, clip)

  // 1. Shift+Enter / Lexical `<br>` line-break handling (must run BEFORE trusting Chromium's
  //    `range.getClientRects()`, which frequently stays stuck on the previous line's `<br>`!)
  if (scIsEl && scn) {
    const prevChild = so > 0 ? scn[so - 1] : null
    const nextChild = so < scn.length ? scn[so] : null

    // Case 1a: Caret sits immediately after a `<br>` (e.g. `<p>text<br><br></p>` at offset 2,
    // or `<p>text<br></p>` at offset 2 after pressing Shift+Enter).
    if (scIsBr(prevChild)) {
      const prevBrRect = scGetRect(prevChild)
      // If a trailing sentinel `<br>` sits at `scn[so]` on the new line, use its exact rect!
      if (scIsBr(nextChild)) {
        const nextBrRect = scGetRect(nextChild)
        if (scIsValidRect(nextBrRect) && (!scIsValidRect(prevBrRect) || nextBrRect.top > prevBrRect.top + 2)) {
          return clampBox(nextBrRect.left, nextBrRect.top, nextBrRect.height)
        }
      }
      // If `r0` already moved strictly below `prevBrRect`, trust `r0`.
      if (scIsValidRect(r0) && scIsValidRect(prevBrRect) && r0.top > prevBrRect.top + 2) {
        return clampBox(r0.left, r0.top, r0.height)
      }
      // Otherwise compute the new line cleanly below `prevBrRect` (unless sole empty-block `<br>`).
      if (scIsValidRect(prevBrRect)) {
        const isSoleEmptyBr = scn.length === 1
          || (typeof prevChild.hasAttribute === 'function' && prevChild.hasAttribute('data-lexical-managed-linebreak') && scn.length === 1)
        const left = scBlockLeft(sc, ed, edRect, getStyleFn)
        const step = Math.max(prevBrRect.height || 0, lineHeight)
        const top = isSoleEmptyBr ? prevBrRect.top : prevBrRect.top + step
        return clampBox(left, top, prevBrRect.height || defaultH)
      }
    }

    // Case 1b: Caret sits right before a `<br>` (e.g. empty paragraph `<p><br></p>` at offset 0)
    // and Chromium returned an empty/zero range rect.
    if (!scIsValidRect(r0) && scIsBr(nextChild)) {
      const nextBrRect = scGetRect(nextChild)
      if (scIsValidRect(nextBrRect)) {
        return clampBox(nextBrRect.left, nextBrRect.top, nextBrRect.height)
      }
    }
  }

  // 2. Text node ending with `\n` (`pre-wrap` soft break where Chromium reports line 1 rect)
  if (sc && sc.nodeType === 3 && so > 0 && typeof sc.data === 'string' && sc.data.charCodeAt(so - 1) === 10) {
    if (scIsValidRect(r0)) {
      let stuckOnPrevLine = true
      if (so >= 2 && typeof ed.ownerDocument?.createRange === 'function') {
        try {
          const probe = ed.ownerDocument.createRange()
          probe.setStart(sc, so - 2)
          probe.setEnd(sc, so - 1)
          const pr = scGetRect(probe)
          if (scIsValidRect(pr) && r0.top > pr.top + 2) stuckOnPrevLine = false
        } catch { /* ignore */ }
      }
      if (stuckOnPrevLine) {
        const left = scBlockLeft(sc, ed, edRect, getStyleFn)
        const step = Math.max(r0.height || 0, lineHeight)
        return clampBox(left, r0.top + step, r0.height || defaultH)
      }
    }
  }

  // 3. Standard valid collapsed range rect
  if (scIsValidRect(r0)) {
    return clampBox(r0.left, r0.top, r0.height)
  }

  // 4. Empty block / paragraph fallback (uses actual block `sc` rect instead of jumping to Line 1!)
  if (scIsEl && sc !== ed) {
    const sr = scGetRect(sc)
    if (sr && (sr.left > 0 || sr.top > 0)) {
      const scs = getStyleFn ? getStyleFn(sc) : null
      const padL = parseFloat(scs?.paddingLeft) || 0
      const padT = parseFloat(scs?.paddingTop) || 0
      return clampBox(sr.left + padL, sr.top + padT, Math.min(defaultH, sr.height || defaultH))
    }
  }

  // 5. Completely empty editor fallback
  return clampBox(
    edRect.left + (parseFloat(cs?.paddingLeft) || 8),
    edRect.top + (parseFloat(cs?.paddingTop) || 8),
    defaultH,
  )
}

export function createSmoothCaretController(store) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {} }
  }

  let caretEl = null
  let mirrorEl = null
  let activeEditor = null
  let editorRo = null
  let rafId = 0
  let followUpFrames = 0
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

  const detachResizeObserver = () => {
    if (editorRo) {
      try { editorRo.disconnect() } catch { /* ignore */ }
      editorRo = null
    }
  }

  const watchEditorResize = (ed) => {
    detachResizeObserver()
    if (!ed || typeof ResizeObserver !== 'function') return
    try {
      editorRo = new ResizeObserver(() => {
        if (!destroyed && activeEditor === ed) schedule(false)
      })
      editorRo.observe(ed)
      // Also watch the nearest clipping/scrolling ancestor (e.g. Lexical composer wrapper)
      let cur = ed.parentElement
      for (let i = 0; i < 6 && cur && cur.nodeType === 1; i++) {
        const tag = String(cur.tagName || '').toUpperCase()
        if (tag === 'BODY' || tag === 'HTML') break
        const cs = typeof getComputedStyle === 'function' ? getComputedStyle(cur) : null
        if (cs && (SC_CLIP_OVERFLOW_RE.test(String(cs.overflowY || cs.overflow || '')) || SC_CLIP_CONTAIN_RE.test(String(cs.contain || '')))) {
          editorRo.observe(cur)
          break
        }
        cur = cur.parentElement
      }
    } catch {
      editorRo = null
    }
  }

  const releaseActiveEditor = () => {
    detachResizeObserver()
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
    // Non-empty glyph inside hidden mirror guarantees exact line-box offset after trailing `\n`
    marker.textContent = '|'
    mirror.appendChild(marker)

    const fontSize = parseFloat(cs.fontSize) || 14
    const caretH = Math.max(15, Math.min(24, Math.round(fontSize * 1.28)))
    const left = rect.left + marker.offsetLeft - ta.scrollLeft + (parseFloat(cs.borderLeftWidth) || 0)
    const top = rect.top + marker.offsetTop - ta.scrollTop + (parseFloat(cs.borderTopWidth) || 0)
    const clip = scVisibleClipRect(ta, rect, typeof getComputedStyle === 'function' ? getComputedStyle : null)

    return scClampToClip(left, top, caretH, caretH, clip)
  }

  const measureContentEditableCaret = (ed) => {
    const sel = window.getSelection ? window.getSelection() : null
    return resolveContentEditableCaretBox(ed, sel, typeof getComputedStyle === 'function' ? getComputedStyle : null)
  }

  const syncNow = () => {
    rafId = 0
    if (destroyed || !isEnabled()) {
      followUpFrames = 0
      releaseActiveEditor()
      return
    }
    const focused = document.activeElement
    if (!isSupportedEditor(focused)) {
      followUpFrames = 0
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

    if (activeEditor !== focused) {
      if (activeEditor) {
        try { activeEditor.removeAttribute(CARET_HOST_ATTR) } catch { /* ignore */ }
      }
      activeEditor = focused
      activeEditor.setAttribute(CARET_HOST_ATTR, '1')
      watchEditorResize(focused)
    }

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

    // Lexical commits Shift+Enter `<br>` + upward composer resize asynchronously across 1-2 frames
    if (followUpFrames > 0) {
      followUpFrames -= 1
      if (typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(syncNow)
      }
    }
  }

  const schedule = (typing = false, extraFrames = 0) => {
    if (destroyed) return
    if (typing) pendingTyping = true
    if (extraFrames > followUpFrames) followUpFrames = extraFrames
    if (!rafId && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(syncNow)
    }
  }

  const onInput = () => schedule(true, 2)
  const onBeforeInput = () => schedule(true, 2)
  const onKey = (ev) => {
    const isLineBreakKey = ev && (ev.key === 'Enter' || ev.key === 'Backspace' || ev.key === 'Delete')
    schedule(true, isLineBreakKey ? 2 : 0)
  }
  const onSelection = () => {
    if (typeof window !== 'undefined' && window.__dshPrismModelMenuOpen) return
    schedule(false, 0)
  }
  const onFocusOut = () => {
    setTimeout(() => {
      if (!isSupportedEditor(document.activeElement)) releaseActiveEditor()
    }, 0)
  }

  document.addEventListener('beforeinput', onBeforeInput, true)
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
    else schedule(false, 0)
  })

  return {
    dispose() {
      destroyed = true
      unsub()
      followUpFrames = 0
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
      if (blinkTimer) clearTimeout(blinkTimer)
      rafId = 0
      blinkTimer = 0
      releaseActiveEditor()
      document.removeEventListener('beforeinput', onBeforeInput, true)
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
