/**
 * Practical Session Guards for DSH (`dsh-obsidian-prism`):
 *   1. Cross-Restart Composer Draft Protection (inspired by Obsidian Prism v1.0.9 Ch25)
 *      - Automatically saves unsent composer text per session to `localStorage` (LRU 32)
 *      - Restores unsent draft cleanly after DSH restart or session switch when composer is empty
 *      - Clears immediately when the message is submitted or manually cleared
 *   2. Context Auto-Compact Guard (inspired by Obsidian Prism v1.0.9 Ch24)
 *      - Watches live DSH session `contextPressure`
 *      - Shows a sleek smoked-glass non-intrusive reminder pill at the chosen fill (default 85%) with one-click `/compact`
 *      - Remembers per-session dismissal until confirmed usage drops 15 points below the reminder (floor 55%)
 *
 * Pure DOM creation (zero raw HTML injection), lossless teardown on dispose.
 */
import { createTranslator } from '../../shared/i18n.js'
import { findPrismComposer, prismComposerHasCaret } from './composer-target.js'
import { contextReminderPercent, extractSessionMetrics, insertCompactIntoComposer } from './session-telemetry.js'

const SG_DRAFTS_KEY = 'dsh.obsidianPrism.drafts.v1'
const SG_NATIVE_CONV_PREFIX = 'dsh.conversation.'
const SG_GUARD_ID = 'dsh-prism-context-guard'
const SG_MAX_SESSIONS = 32
const SG_MAX_DRAFT_CHARS = 32768
const SG_SUBMIT_PROBE_DELAYS = Object.freeze([150, 400, 800, 1500, 3000])

/**
 * Inspect DSH 0.3/0.4's authoritative persisted conversation record
 * (`dsh.conversation.<sessionId>`). Returns `{ present: false, empty: false, text: '' }`
 * on hosts that do not maintain this key (e.g. DSH 0.2.x or isolated unit fixtures),
 * preserving fallback draft recovery there.
 */
export function readNativeDshDraftState(storage, sessionId) {
  const key = String(sessionId || '').trim()
  if (!key || !storage || typeof storage.getItem !== 'function') {
    return { present: false, empty: false, text: '' }
  }
  try {
    const raw = storage.getItem(`${SG_NATIVE_CONV_PREFIX}${key}`)
    if (raw === null || raw === undefined) return { present: false, empty: false, text: '' }
    const stored = JSON.parse(raw)
    if (!stored || typeof stored !== 'object' || !Object.prototype.hasOwnProperty.call(stored, 'draft')) {
      return { present: false, empty: false, text: '' }
    }
    const rawDraft = stored.draft
    let text = ''
    if (typeof rawDraft === 'string') text = rawDraft
    else if (rawDraft && typeof rawDraft === 'object' && typeof rawDraft.text === 'string') text = rawDraft.text
    return { present: true, empty: text.trim().length === 0, text }
  } catch {
    return { present: false, empty: false, text: '' }
  }
}

export function pruneClearedNativeDrafts(storage) {
  if (!storage || typeof storage.getItem !== 'function') return 0
  const map = sgReadDraftStore(storage)
  const keys = Object.keys(map)
  if (keys.length === 0) return 0
  let removed = 0
  for (let i = 0; i < keys.length; i += 1) {
    const sid = keys[i]
    const native = readNativeDshDraftState(storage, sid)
    if (native.present && native.empty) {
      delete map[sid]
      removed += 1
    }
  }
  if (removed > 0) sgWriteDraftStore(storage, map)
  return removed
}

function sgReadDraftStore(storage) {
  try {
    const raw = storage?.getItem?.(SG_DRAFTS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function sgWriteDraftStore(storage, map) {
  try {
    if (!storage || typeof storage.setItem !== 'function') return false
    const entries = Object.entries(map)
      .filter(([, v]) => v && typeof v.text === 'string' && v.text.trim().length > 0)
      .sort((a, b) => (Number(b[1].at) || 0) - (Number(a[1].at) || 0))
      .slice(0, SG_MAX_SESSIONS)
    const pruned = Object.fromEntries(entries)
    storage.setItem(SG_DRAFTS_KEY, JSON.stringify(pruned))
    return true
  } catch {
    return false
  }
}

export function saveComposerDraft(storage, sessionId, text) {
  const key = String(sessionId || '').trim()
  if (!key || !storage) return false
  const map = sgReadDraftStore(storage)
  const clean = typeof text === 'string' ? text.slice(0, SG_MAX_DRAFT_CHARS) : ''
  if (!clean.trim()) {
    if (Object.prototype.hasOwnProperty.call(map, key)) {
      delete map[key]
      sgWriteDraftStore(storage, map)
    }
    return false
  }
  map[key] = { text: clean, at: Date.now() }
  return sgWriteDraftStore(storage, map)
}

export function loadComposerDraft(storage, sessionId) {
  const key = String(sessionId || '').trim()
  if (!key || !storage) return ''
  const map = sgReadDraftStore(storage)
  const entry = map[key]
  return entry && typeof entry.text === 'string' ? entry.text : ''
}

export function clearComposerDraft(storage, sessionId) {
  const key = String(sessionId || '').trim()
  if (!key || !storage) return false
  const map = sgReadDraftStore(storage)
  if (!Object.prototype.hasOwnProperty.call(map, key)) return false
  delete map[key]
  return sgWriteDraftStore(storage, map)
}

export function evaluateContextGuard({
  enabled,
  contextGuard,
  sessionId,
  usedFraction,
  threshold = 85,
  dismissedSessions,
}) {
  if (!enabled || !contextGuard) return false
  const sid = String(sessionId || '').trim()
  if (!sid) return false
  const frac = Number(usedFraction)
  const watermark = contextReminderPercent(threshold) / 100
  if (!Number.isFinite(frac) || frac < watermark) return false
  if (dismissedSessions && typeof dismissedSessions.has === 'function' && dismissedSessions.has(sid)) {
    return false
  }
  return true
}

export function computeComposerBannerPosition(composerRect, viewport) {
  const vw = Number(viewport?.width) || 0
  const vh = Number(viewport?.height) || 0
  if (!composerRect || !(composerRect.width > 0 && composerRect.height > 0) || !(vw > 0 && vh > 0)) {
    return null
  }
  const rawCenter = composerRect.left + composerRect.width / 2
  const pad = Math.min(140, Math.round(vw * 0.2))
  const left = Math.round(Math.max(pad, Math.min(vw - pad, rawCenter)))
  const rawBottom = Math.round(vh - composerRect.top + 10)
  const bottom = Math.max(76, Math.min(Math.max(112, vh - 96), rawBottom))
  return { left, bottom }
}

function sgReadEditorText(el) {
  if (!el) return ''
  if (String(el.tagName || '').toUpperCase() === 'TEXTAREA') {
    return String(el.value || '')
  }
  return String(el.innerText ?? el.textContent ?? '').replace(/\u200b/g, '')
}

function sgWriteEditorText(doc, el, text, { preserveFocus, stillCurrent }) {
  if (!el || !text) return false
  const prevActive = preserveFocus && doc ? doc.activeElement : null
  try {
    const isTextarea = String(el.tagName || '').toUpperCase() === 'TEXTAREA'
    if (isTextarea) {
      if (!preserveFocus && typeof el.focus === 'function') el.focus()
      const proto = typeof HTMLTextAreaElement !== 'undefined' ? HTMLTextAreaElement.prototype : null
      const desc = proto ? Object.getOwnPropertyDescriptor(proto, 'value') : null
      if (desc && typeof desc.set === 'function') desc.set.call(el, text)
      else el.value = text
      el.dispatchEvent(new Event('input', { bubbles: true }))
      return true
    }
    // Lexical contenteditable: NEVER directly assign `el.textContent`, which corrupts Lexical's managed DOM!
    if (typeof doc.execCommand === 'function') {
      el.focus({ preventScroll: true })
      const ok = stillCurrent() && prismComposerHasCaret(doc, el) && !sgReadEditorText(el).trim()
        && doc.execCommand('insertText', false, text)
      if (preserveFocus && prevActive && prevActive !== el && typeof prevActive.focus === 'function') {
        try { prevActive.focus() } catch { /* ignore */ }
      }
      return Boolean(ok)
    }
    return false
  } catch {
    return false
  }
}

export function createSessionGuardsController(store, ctx) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {}, checkNow() {} }
  }

  let disposed = false
  let saveTimer = null
  let pendingDraft = null
  let restoringEditor = null
  let submitTimer = null
  let submitWatchSid = null
  let finishSubmitWatch = null
  let restoreTimer = null
  let pollTimer = null
  let lastSessionId = null
  const restoredForSession = new Set()
  const dismissedSessions = new Set()
  let dismissalThreshold = null
  let guardNode = null
  let guardLabel = null
  let guardCompactBtn = null
  let guardComposerRo = null
  let guardObservedCard = null
  let guardResizeBound = false
  let currentGuardSid = ''
  let lastPruneAt = 0
  const SG_PRUNE_INTERVAL_MS = 45000

  const detachGuardLayout = () => {
    if (guardComposerRo) {
      try { guardComposerRo.disconnect() } catch { /* ignore */ }
      guardComposerRo = null
    }
    guardObservedCard = null
    if (guardResizeBound) {
      try { window.removeEventListener('resize', positionGuardBanner) } catch { /* ignore */ }
      guardResizeBound = false
    }
  }

  const resolveGuardComposerCard = (sid) => {
    const editor = findPrismComposer(document, sid)
    if (editor) {
      const scopedCard = typeof editor.closest === 'function' ? editor.closest('[data-composer-card]') : null
      return scopedCard || editor
    }
    const cards = typeof document.querySelectorAll === 'function'
      ? document.querySelectorAll('[data-composer-card]')
      : []
    let firstNonHidden = null
    for (let i = 0; i < cards.length; i += 1) {
      const c = cards[i]
      if (!c || c.hidden || c.closest?.('[hidden], [inert], [aria-hidden="true"]')) continue
      if (!firstNonHidden) firstNonHidden = c
      if (typeof c.getBoundingClientRect === 'function') {
        const r = c.getBoundingClientRect()
        if (r && r.width > 0 && r.height > 0) return c
      }
    }
    return firstNonHidden
  }

  const positionGuardBanner = () => {
    if (!guardNode || !guardNode.isConnected) return
    const card = resolveGuardComposerCard(currentGuardSid || readActiveSessionId())
    if (!card || typeof card.getBoundingClientRect !== 'function') return
    if (guardComposerRo && card !== guardObservedCard) {
      try {
        if (guardObservedCard) guardComposerRo.unobserve?.(guardObservedCard)
        guardComposerRo.observe(card)
        guardObservedCard = card
      } catch { /* ignore */ }
    }
    const pos = computeComposerBannerPosition(card.getBoundingClientRect(), {
      width: window.innerWidth,
      height: window.innerHeight,
    })
    if (!pos) return
    const margin = (guardNode.offsetWidth || 0) / 2 + 12
    const left = Math.max(margin, Math.min(pos.left, window.innerWidth - margin))
    const bottom = Math.min(pos.bottom, window.innerHeight - (guardNode.offsetHeight || 0) - 12)
    guardNode.style.left = left + 'px'
    guardNode.style.bottom = Math.max(12, bottom) + 'px'
  }

  let storage = null
  try { storage = window.localStorage } catch { /* storage blocked by host */ }

  const getService = (name) => {
    try {
      if (ctx && typeof ctx.get === 'function') return ctx.get(name)
      return ctx?.[name]
    } catch {
      return undefined
    }
  }

  const readActiveSessionId = () => {
    try {
      const sr = getService('sidebarRight')
      const mid = typeof sr?.mounted?.getSnapshot === 'function' ? sr.mounted.getSnapshot() : null
      if (mid) return mid
    } catch { /* ignore */ }
    try {
      const anchor = document.querySelector('[data-op-pulse-anchor][data-op-session-id]')
      const aid = anchor?.getAttribute('data-op-session-id')
      if (aid) return aid
    } catch { /* ignore */ }
    return null
  }

  const removeGuardBanner = () => {
    detachGuardLayout()
    try {
      if (guardNode && guardNode.parentNode) guardNode.parentNode.removeChild(guardNode)
    } catch { /* ignore */ }
    guardNode = null
    guardLabel = null
    guardCompactBtn = null
    currentGuardSid = ''
  }

  const ensureGuardBanner = (sid, pctInt) => {
    const cfg = store.get()
    const { t } = createTranslator(cfg.language)
    const prevSid = currentGuardSid
    const wasFresh = !guardNode
    // Pending clipboard work belongs to this banner, even across A -> B -> A.
    if (guardNode && (currentGuardSid !== sid || !guardNode.isConnected)) removeGuardBanner()
    const createdNow = !guardNode
    if (!guardNode) {
      const wrap = document.createElement('div')
      wrap.id = SG_GUARD_ID
      wrap.setAttribute('role', 'status')
      wrap.setAttribute('aria-live', 'polite')

      const dot = document.createElement('span')
      dot.className = 'op-cg-dot'
      dot.setAttribute('aria-hidden', 'true')

      const lbl = document.createElement('span')
      lbl.className = 'op-cg-text'

      const act = document.createElement('button')
      act.type = 'button'
      act.className = 'op-cg-btn'
      act.addEventListener('click', async (ev) => {
        ev.stopPropagation()
        if (disposed || act !== guardCompactBtn || !act.isConnected || act.disabled) return
        act.disabled = true
        const result = await insertCompactIntoComposer(document, null, sid, readActiveSessionId)
        if (disposed || act !== guardCompactBtn || !act.isConnected) return
        act.disabled = false
        if (result === 'stale' || sid !== readActiveSessionId()) return
        if (result === 'failed') {
          act.textContent = t('annCopyFailed')
          return
        }
        dismissedSessions.add(sid)
        removeGuardBanner()
      })

      const close = document.createElement('button')
      close.type = 'button'
      close.className = 'op-cg-close'
      close.textContent = '×'
      close.addEventListener('click', (ev) => {
        ev.stopPropagation()
        if (disposed || wrap !== guardNode || !close.isConnected || sid !== readActiveSessionId()) return
        dismissedSessions.add(sid)
        removeGuardBanner()
      })

      wrap.appendChild(dot)
      wrap.appendChild(lbl)
      wrap.appendChild(act)
      wrap.appendChild(close)
      document.body.appendChild(wrap)
      guardNode = wrap
      guardLabel = lbl
      guardCompactBtn = act
      if (!guardResizeBound) {
        window.addEventListener('resize', positionGuardBanner, { passive: true })
        guardResizeBound = true
      }
      if (typeof ResizeObserver === 'function') {
        const card = resolveGuardComposerCard(sid)
        if (card) {
          try {
            guardComposerRo = new ResizeObserver(() => positionGuardBanner())
            guardComposerRo.observe(card)
            guardObservedCard = card
          } catch { guardComposerRo = null; guardObservedCard = null }
        }
      }
    }

    currentGuardSid = sid
    const dismissLbl = t('dismissContextAlert')
    const closeEl = guardNode.querySelector?.('.op-cg-close')
    if (closeEl && closeEl.getAttribute('aria-label') !== dismissLbl) closeEl.setAttribute('aria-label', dismissLbl)
    const nextLabelText = `${t('cgWarnPrefix')} ${pctInt}% · ${t('cgWarnHint')}`
    let textChanged = false
    if (guardLabel && guardLabel.textContent !== nextLabelText) {
      guardLabel.textContent = nextLabelText
      textChanged = true
    }
    const nextCompactText = t('cgActionCompact')
    if (guardCompactBtn && guardCompactBtn.textContent !== nextCompactText) {
      guardCompactBtn.textContent = nextCompactText
      textChanged = true
    }
    const liveCard = resolveGuardComposerCard(sid)
    const cardChanged = Boolean(liveCard && liveCard !== guardObservedCard) || Boolean(guardObservedCard && !guardObservedCard.isConnected)
    if (createdNow || wasFresh || prevSid !== sid || textChanged || cardChanged) {
      positionGuardBanner()
    } else if (liveCard && typeof liveCard.getBoundingClientRect === 'function') {
      // Re-align if the composer shifted horizontally/vertically (e.g. sidebar toggle / overview push / dock) without resizing
      const r = liveCard.getBoundingClientRect()
      const pos = computeComposerBannerPosition(r, { width: window.innerWidth, height: window.innerHeight })
      if (pos) {
        const margin = (guardNode.offsetWidth || 0) / 2 + 12
        const nextLeft = `${Math.max(margin, Math.min(pos.left, window.innerWidth - margin))}px`
        const nextBottom = `${Math.max(12, Math.min(pos.bottom, window.innerHeight - (guardNode.offsetHeight || 0) - 12))}px`
        if (guardNode.style.left !== nextLeft || guardNode.style.bottom !== nextBottom) positionGuardBanner()
      }
    }
  }

  const checkContextGuard = () => {
    if (disposed) return
    const cfg = store.get()
    if (!cfg.enabled || !cfg.contextGuard) {
      removeGuardBanner()
      return
    }
    const sid = readActiveSessionId()
    if (!sid) {
      removeGuardBanner()
      return
    }
    const sessSvc = getService('sessions')
    const snap = typeof sessSvc?.list?.getSnapshot === 'function' ? sessSvc.list.getSnapshot() : null
    const row = snap?.byId?.[sid] || null
    if (!row) {
      removeGuardBanner()
      return
    }
    const metrics = extractSessionMetrics(row, cfg.vialCeilingK)
    const threshold = contextReminderPercent(cfg.contextGuardThreshold)
    // Dismissals belong to the previous limit, not to a newly requested one.
    if (threshold !== dismissalThreshold) {
      dismissedSessions.clear()
      dismissalThreshold = threshold
    }
    const resetWatermark = Math.max(55, threshold - 15) / 100
    // A temporarily missing projection is not evidence of compaction.
    if (metrics.exact && metrics.usedFraction < resetWatermark && dismissedSessions.has(sid)) {
      dismissedSessions.delete(sid)
    }
    const show = evaluateContextGuard({
      enabled: cfg.enabled,
      contextGuard: cfg.contextGuard,
      sessionId: sid,
      usedFraction: metrics.usedFraction,
      threshold,
      dismissedSessions,
    })
    if (!show) {
      removeGuardBanner()
      return
    }
    ensureGuardBanner(sid, Math.round(metrics.usedFraction * 100))
  }

  const tryRestoreDraft = (sid) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.composerDrafts || !sid || !storage) return
    if (restoredForSession.has(sid)) return
    // Issue #8: DSH 0.4 persists `dsh.conversation.<sid>` synchronously on Host accept.
    // If DSH's own persisted draft is explicitly empty, treat the prompt as sent/cleared
    // and purge any stale plugin backup instead of resurrecting it into the composer.
    const nativeNow = readNativeDshDraftState(storage, sid)
    if (nativeNow.present && nativeNow.empty) {
      clearComposerDraft(storage, sid)
      restoredForSession.add(sid)
      return
    }
    const saved = loadComposerDraft(storage, sid)
    if (!saved.trim()) {
      restoredForSession.add(sid)
      return
    }
    if (restoreTimer) clearTimeout(restoreTimer)
    // Yield 280ms so DSH 0.3/0.4's native `draft.ts` Lexical restoration settles first;
    // only restore if the composer is still empty AND DSH native draft is not explicitly empty.
    restoreTimer = setTimeout(() => {
      restoreTimer = null
      const current = store.get()
      if (disposed || !current.enabled || !current.composerDrafts ||
          readActiveSessionId() !== sid || restoredForSession.has(sid)) return
      const nativeLater = readNativeDshDraftState(storage, sid)
      if (nativeLater.present && nativeLater.empty) {
        clearComposerDraft(storage, sid)
        restoredForSession.add(sid)
        return
      }
      const editor = findPrismComposer(document, sid)
      if (!editor) return
      const currentText = sgReadEditorText(editor).trim()
      if (currentText.length > 0) {
        restoredForSession.add(sid)
        return
      }
      const active = document.activeElement
      const userBusyElsewhere = active && active !== document.body && active !== document.documentElement && active !== editor
      if (userBusyElsewhere) return
      restoredForSession.add(sid)
      // The synthetic input is for the host. It is not another user edit to debounce.
      restoringEditor = editor
      try {
        sgWriteEditorText(document, editor, saved, {
          preserveFocus: true,
          stillCurrent: () => !disposed && readActiveSessionId() === sid && findPrismComposer(document, sid) === editor,
        })
      } finally {
        restoringEditor = null
      }
    }, 280)
  }

  const cancelSubmitWatch = (onlySid = null) => {
    if (onlySid && submitWatchSid !== onlySid) return
    clearTimeout(submitTimer)
    submitTimer = null
    submitWatchSid = null
    finishSubmitWatch = null
  }

  const flushDraft = () => {
    clearTimeout(saveTimer)
    saveTimer = null
    const draft = pendingDraft
    pendingDraft = null
    if (!draft) return
    // Issue #8: never write stale debounced text back after DSH Host accepted & cleared the draft.
    const native = readNativeDshDraftState(storage, draft.sid)
    if (native.present && native.empty) {
      clearComposerDraft(storage, draft.sid)
      return
    }
    if (draft.sid === readActiveSessionId()) {
      const liveEd = findPrismComposer(document, draft.sid)
      if (liveEd && !sgReadEditorText(liveEd).trim()) {
        clearComposerDraft(storage, draft.sid)
        return
      }
    }
    if (draft.text.trim()) saveComposerDraft(storage, draft.sid, draft.text)
    else clearComposerDraft(storage, draft.sid)
  }

  const scheduleDraftSave = (editor, sid) => {
    if (disposed || !storage || !sid) return
    cancelSubmitWatch(sid)
    if (pendingDraft && pendingDraft.sid !== sid) flushDraft()
    clearTimeout(saveTimer)
    // Never read the next session's editor from a previous session's timer.
    pendingDraft = { sid, text: sgReadEditorText(editor).slice(0, SG_MAX_DRAFT_CHARS) }
    restoredForSession.add(sid)
    saveTimer = setTimeout(flushDraft, 260)
  }

  const confirmSubmit = (editor, sid) => {
    if (!sid || !editor) return
    // Cancel any debounced save from pre-submit keystrokes so it cannot resurrect after send.
    const submittedDraft = pendingDraft?.sid === sid ? pendingDraft : null
    if (submittedDraft) {
      pendingDraft = null
      clearTimeout(saveTimer)
      saveTimer = null
    }
    cancelSubmitWatch()
    submitWatchSid = sid
    // Issue #8: DSH 0.4 waits for Host acceptance (typically 400-1000ms) before clearing
    // the composer & `dsh.conversation.<sid>`. Probe across bounded steps up to 3s, checking
    // both DSH native persisted draft (even if user switched sessions!) and live editor DOM.
    const probe = (stepIdx) => {
      if (disposed || submitWatchSid !== sid || !store.get().composerDrafts || !store.get().enabled) {
        cancelSubmitWatch(sid)
        return
      }
      const native = readNativeDshDraftState(storage, sid)
      const clearedByNative = native.present && native.empty
      const sameSession = readActiveSessionId() === sid
      const clearedByDom = sameSession && findPrismComposer(document, sid) === editor && !sgReadEditorText(editor).trim()
      if (clearedByNative || clearedByDom) {
        if (pendingDraft?.sid === sid) {
          pendingDraft = null
          clearTimeout(saveTimer)
          saveTimer = null
        }
        clearComposerDraft(storage, sid)
        cancelSubmitWatch(sid)
        return
      }
      const nextIdx = stepIdx + 1
      if (nextIdx >= SG_SUBMIT_PROBE_DELAYS.length) {
        // An attempted submit can be rejected. On hosts without a native draft,
        // keep the last edit only if it is still in the same live composer.
        if (submittedDraft && !native.present && sameSession && findPrismComposer(document, sid) === editor &&
            sgReadEditorText(editor).slice(0, SG_MAX_DRAFT_CHARS) === submittedDraft.text) {
          saveComposerDraft(storage, sid, submittedDraft.text)
        }
        cancelSubmitWatch(sid)
        return
      }
      const delta = SG_SUBMIT_PROBE_DELAYS[nextIdx] - SG_SUBMIT_PROBE_DELAYS[stepIdx]
      submitTimer = setTimeout(() => {
        submitTimer = null
        probe(nextIdx)
      }, Math.max(50, delta))
    }
    // On teardown, use the same acceptance and editor-ownership checks as the final probe.
    finishSubmitWatch = () => probe(SG_SUBMIT_PROBE_DELAYS.length - 1)
    submitTimer = setTimeout(() => {
      submitTimer = null
      probe(0)
    }, SG_SUBMIT_PROBE_DELAYS[0])
  }

  const onInput = (ev) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.composerDrafts) return
    const t = ev.target
    if (!t) return
    const sid = readActiveSessionId()
    const editor = sid && findPrismComposer(document, sid)
    if (editor && editor !== restoringEditor && (t === editor || (typeof editor.contains === 'function' && editor.contains(t)))) {
      scheduleDraftSave(editor, sid)
    }
  }

  const onKeyDown = (ev) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.composerDrafts || !storage) return
    if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing && ev.keyCode !== 229
        && !ev.ctrlKey && !ev.altKey && !ev.metaKey) {
      const sid = readActiveSessionId()
      const editor = sid && findPrismComposer(document, sid)
      if (editor && (ev.target === editor || (typeof editor.contains === 'function' && editor.contains(ev.target)))) {
        confirmSubmit(editor, sid)
      }
    }
  }

  const onClick = (ev) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.composerDrafts || !storage) return
    const btn = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('button') : null
    const card = btn?.closest('[data-composer-card]') || btn?.closest('[data-composer-dock]')
    if (!card) return
    const aria = String(btn.getAttribute('aria-label') || '')
    const isSubmit = btn.type === 'submit' || /\b(?:send|submit)\b|发送/i.test(aria)
    if (isSubmit) {
      const sid = readActiveSessionId()
      const editor = sid && findPrismComposer(document, sid)
      if (editor && card.contains(editor)) confirmSubmit(editor, sid)
    }
  }

  const syncAll = (forcePrune = true) => {
    if (disposed) return
    const sid = readActiveSessionId()
    const sessionChanged = sid !== lastSessionId
    if (!store.get().enabled || !store.get().composerDrafts) {
      clearTimeout(saveTimer)
      pendingDraft = null
      cancelSubmitWatch()
    } else if (storage) {
      const now = Date.now()
      if (forcePrune || sessionChanged || !lastPruneAt || now - lastPruneAt >= SG_PRUNE_INTERVAL_MS) {
        lastPruneAt = now
        pruneClearedNativeDrafts(storage)
      }
    }
    if (sessionChanged) {
      if (pendingDraft && pendingDraft.sid !== sid) flushDraft()
      restoredForSession.clear()
      lastSessionId = sid
      if (sid) tryRestoreDraft(sid)
    } else if (sid && !restoredForSession.has(sid)) {
      tryRestoreDraft(sid)
    }
    checkContextGuard()
  }

  const flushOnExit = () => {
    finishSubmitWatch?.()
    flushDraft()
  }
  window.addEventListener('pagehide', flushOnExit)
  document.addEventListener('input', onInput, { capture: true, passive: true })
  document.addEventListener('keydown', onKeyDown, true)
  document.addEventListener('click', onClick, true)

  const syncPollTimer = () => {
    const cfg = store.get()
    const needsPoll = !disposed && Boolean(cfg.enabled && (cfg.composerDrafts || cfg.contextGuard))
    if (!needsPoll) {
      if (pollTimer) { clearInterval(pollTimer); pollTimer = null }
      return
    }
    if (!pollTimer) {
      pollTimer = setInterval(() => {
        if (!document.hidden) syncAll(false)
      }, 1500)
    }
  }

  const unsubs = [store.subscribe(() => { syncPollTimer(); syncAll() })]
  try {
    const sessSvc = getService('sessions')
    if (typeof sessSvc?.list?.subscribe === 'function') {
      unsubs.push(sessSvc.list.subscribe(() => checkContextGuard()))
    }
  } catch { /* ignore */ }
  try {
    const srSvc = getService('sidebarRight')
    if (typeof srSvc?.mounted?.subscribe === 'function') {
      unsubs.push(srSvc.mounted.subscribe(() => syncAll()))
    }
  } catch { /* ignore */ }

  syncPollTimer()
  syncAll()

  return {
    checkNow: syncAll,
    dispose() {
      window.removeEventListener('pagehide', flushOnExit)
      flushOnExit()
      disposed = true
      cancelSubmitWatch()
      if (restoreTimer) clearTimeout(restoreTimer)
      if (pollTimer) clearInterval(pollTimer)
      document.removeEventListener('input', onInput, true)
      document.removeEventListener('keydown', onKeyDown, true)
      document.removeEventListener('click', onClick, true)
      for (const u of unsubs) {
        try { if (typeof u === 'function') u() } catch { /* ignore */ }
      }
      removeGuardBanner()
    },
  }
}
