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
const SG_GUARD_ID = 'dsh-prism-context-guard'
const SG_MAX_SESSIONS = 32
const SG_MAX_DRAFT_CHARS = 32768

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
  let submitTimer = null
  let restoreTimer = null
  let pollTimer = null
  let lastSessionId = null
  const restoredForSession = new Set()
  const dismissedSessions = new Set()
  let dismissalThreshold = null
  let guardNode = null
  let guardLabel = null
  let guardCompactBtn = null
  let currentGuardSid = ''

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
    // Pending clipboard work belongs to this banner, even across A -> B -> A.
    if (guardNode && (currentGuardSid !== sid || !guardNode.isConnected)) removeGuardBanner()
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
    }

    currentGuardSid = sid
    if (guardLabel) {
      guardLabel.textContent = `${t('cgWarnPrefix')} ${pctInt}% · ${t('cgWarnHint')}`
    }
    if (guardCompactBtn) {
      guardCompactBtn.textContent = t('cgActionCompact')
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
    const saved = loadComposerDraft(storage, sid)
    if (!saved.trim()) {
      restoredForSession.add(sid)
      return
    }
    if (restoreTimer) clearTimeout(restoreTimer)
    // Yield 280ms so DSH 0.3.0's native `draft.ts` Lexical restoration settles first;
    // only restore if the composer is still empty afterwards, without stealing focus from modals/inputs.
    restoreTimer = setTimeout(() => {
      restoreTimer = null
      const current = store.get()
      if (disposed || !current.enabled || !current.composerDrafts ||
          readActiveSessionId() !== sid || restoredForSession.has(sid)) return
      const editor = findPrismComposer(document, sid)
      if (!editor) return
      restoredForSession.add(sid)
      const currentText = sgReadEditorText(editor).trim()
      if (currentText.length > 0) return
      const active = document.activeElement
      const userBusyElsewhere = active && active !== document.body && active !== document.documentElement && active !== editor
      if (userBusyElsewhere) return
      sgWriteEditorText(document, editor, saved, {
        preserveFocus: true,
        stillCurrent: () => !disposed && readActiveSessionId() === sid && findPrismComposer(document, sid) === editor,
      })
    }, 280)
  }

  const flushDraft = () => {
    clearTimeout(saveTimer)
    saveTimer = null
    const draft = pendingDraft
    pendingDraft = null
    if (!draft) return
    if (draft.text.trim()) saveComposerDraft(storage, draft.sid, draft.text)
    else clearComposerDraft(storage, draft.sid)
  }

  const scheduleDraftSave = (editor, sid) => {
    if (disposed || !storage || !sid) return
    if (pendingDraft && pendingDraft.sid !== sid) flushDraft()
    clearTimeout(saveTimer)
    // Never read the next session's editor from a previous session's timer.
    pendingDraft = { sid, text: sgReadEditorText(editor).slice(0, SG_MAX_DRAFT_CHARS) }
    restoredForSession.add(sid)
    saveTimer = setTimeout(flushDraft, 260)
  }

  const confirmSubmit = (editor, sid) => {
    if (!sid || !editor) return
    clearTimeout(submitTimer)
    submitTimer = setTimeout(() => {
      submitTimer = null
      if (disposed || readActiveSessionId() !== sid || !store.get().composerDrafts ||
          !store.get().enabled || findPrismComposer(document, sid) !== editor) return
      if (sgReadEditorText(editor).trim()) return
      if (pendingDraft?.sid === sid) {
        pendingDraft = null
        clearTimeout(saveTimer)
      }
      clearComposerDraft(storage, sid)
    }, 150)
  }

  const onInput = (ev) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.composerDrafts) return
    const t = ev.target
    if (!t) return
    const sid = readActiveSessionId()
    const editor = sid && findPrismComposer(document, sid)
    if (editor && (t === editor || (typeof editor.contains === 'function' && editor.contains(t)))) {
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

  const syncAll = () => {
    if (disposed) return
    const sid = readActiveSessionId()
    if (!store.get().enabled || !store.get().composerDrafts) {
      clearTimeout(saveTimer)
      pendingDraft = null
    }
    if (sid !== lastSessionId) {
      if (pendingDraft && pendingDraft.sid !== sid) flushDraft()
      restoredForSession.clear()
      lastSessionId = sid
      if (sid) tryRestoreDraft(sid)
    } else if (sid && !restoredForSession.has(sid)) {
      tryRestoreDraft(sid)
    }
    checkContextGuard()
  }

  window.addEventListener('pagehide', flushDraft)
  document.addEventListener('input', onInput, true)
  document.addEventListener('keydown', onKeyDown, true)
  document.addEventListener('click', onClick, true)

  const unsubs = [store.subscribe(() => syncAll())]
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

  pollTimer = setInterval(() => {
    if (!document.hidden) syncAll()
  }, 1500)

  syncAll()

  return {
    checkNow: syncAll,
    dispose() {
      disposed = true
      window.removeEventListener('pagehide', flushDraft)
      flushDraft()
      clearTimeout(submitTimer)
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
