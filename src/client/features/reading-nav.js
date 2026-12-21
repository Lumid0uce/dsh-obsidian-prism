import { createTranslator } from '../../shared/i18n.js'
import { bindFirstSearchResult } from './search-keys.js'
import { OUTLINE_QUESTION, prismScrollContainer } from './turn-outline.js'

export function prismSessionId(ctx) {
  try {
    const sidebar = typeof ctx?.get === 'function' ? ctx.get('sidebarRight') : ctx?.sidebarRight
    const mounted = sidebar?.mounted?.getSnapshot?.()
    if (typeof mounted === 'string' && mounted) return mounted
  } catch { /* optional desktop service */ }
  try {
    const sid = document.querySelector('[data-op-pulse-anchor][data-op-session-id]')?.getAttribute('data-op-session-id')
    if (sid) return sid
    const match = /\/sessions?\/([^/?#]+)/i.exec(window.location.pathname + window.location.hash)
    if (match) return decodeURIComponent(match[1])
  } catch { /* unknown session: no persistent return target */ }
  return null
}

export function prismOwnsNode(node, sid) {
  const owner = node.closest?.('[data-session-id],[data-op-session-id]')
  const tagged = owner?.getAttribute('data-session-id') || owner?.getAttribute('data-op-session-id')
  return !tagged || tagged === sid
}

const READING_ANCHORS = '[data-chat-turn],[data-presented-file],' + OUTLINE_QUESTION
const PATH_EDITOR_SEL = '[data-composer-card] textarea:not(:disabled):not([readonly]),[data-composer-card] [contenteditable="true"][data-composer-input],[data-composer-card] [contenteditable="true"][data-lexical-editor]'

function eligibleReadingAnchor(el, session) {
  return !el.closest('[hidden],[inert],[aria-hidden="true"],aside,[role="dialog"]') && prismOwnsNode(el, session)
}

function readingIdentity(el) {
  // Virtualized turns may reuse a node for two long prompts with a common
  // prefix. Compare the complete prompt only when saving or using the mark.
  const prompt = el.matches(OUTLINE_QUESTION) ? el : el.querySelector(OUTLINE_QUESTION) || el
  return {
    id: el.getAttribute('data-turn-id') || el.getAttribute('data-message-id') || el.getAttribute('data-chat-turn'),
    message: prompt.getAttribute('data-message-id'),
    text: prompt.textContent.trim(),
  }
}

// A single explicit return, never a scroll listener or continuous scroll lock.
export function createReadingNav(store, ctx) {
  let mark = null
  const sid = () => prismSessionId(ctx)
  const clear = () => { mark?.box.remove(); mark = null }
  const sync = () => {
    if (mark && (mark.sid !== sid() || !mark.anchor.isConnected || !store.get().enabled || !store.get().readingReturn)) clear()
  }
  const remember = target => {
    clear()
    const session = sid()
    if (!session || !target?.isConnected || !store.get().readingReturn) return
    const container = prismScrollContainer(target)
    const isPage = container === document.scrollingElement || container === document.documentElement
    const edges = () => isPage ? { top:0, bottom:window.innerHeight } : container.getBoundingClientRect()
    const bounds = edges()
    let anchor = null
    for (const el of container.querySelectorAll(READING_ANCHORS)) {
      if (!eligibleReadingAnchor(el, session)) continue
      const rect = el.getBoundingClientRect()
      if (rect.height > 0 && rect.bottom > bounds.top + 4 && rect.top < bounds.bottom) { anchor = el; break }
    }
    if (!anchor) return
    const offset = anchor.getBoundingClientRect().top - bounds.top
    const identity = readingIdentity(anchor)
    const {t} = createTranslator(store.get().language)
    const box = document.createElement('div')
    box.id = 'op-reading-return'
    const back = document.createElement('button')
    back.type = 'button'
    back.textContent = '↩ ' + t('navReturn')
    back.onclick = () => {
      if (mark?.box !== box) return
      clear()
      if (session !== sid() || !anchor.isConnected || !container.contains(anchor)
        || !anchor.matches(READING_ANCHORS) || !eligibleReadingAnchor(anchor, session)) return
      const current = readingIdentity(anchor)
      if (current.id !== identity.id || current.message !== identity.message || current.text !== identity.text) return
      const rect = anchor.getBoundingClientRect()
      if (rect.height > 0) container.scrollTop += rect.top - edges().top - offset
    }
    const dismiss = document.createElement('button')
    dismiss.type = 'button'
    dismiss.setAttribute('aria-label', t('btnClose'))
    dismiss.textContent = '×'
    dismiss.onclick = () => { if (mark?.box === box) clear() }
    box.append(back,dismiss)
    document.body.appendChild(box)
    mark = { sid:session, box, anchor }
  }
  const unsub = store.subscribe(sync)
  return { remember, sync, sid, owns: prismOwnsNode, dispose(){ clear(); unsub() } }
}

// Plain local paths only. DSH's typed session-file address has a separate decoder.
export function explicitPrismPath(value) {
  if (typeof value !== 'string' || /[\x00-\x1f\x7f]/.test(value)) return ''
  return /^(?:[A-Za-z]:[\\/]|\/(?!\/))/.test(value) ? value : ''
}

export function pickPathEditor(editors, activeElement = null, rememberedEditor = null) {
  const list = Array.isArray(editors) ? editors.filter(Boolean) : []
  if (activeElement && list.includes(activeElement)) return activeElement
  if (rememberedEditor && list.includes(rememberedEditor)) return rememberedEditor
  return list.length === 1 ? list[0] : null
}

function findPathEditors(session) {
  return Array.from(document.querySelectorAll(
    PATH_EDITOR_SEL
  )).filter(el => prismOwnsNode(el, session)
    && !el.closest('[hidden],[inert],[aria-hidden="true"],[aria-disabled="true"],[aria-readonly="true"],aside,[role="dialog"],[role="menu"]')
    && el.getClientRects().length && el.checkVisibility?.({ visibilityProperty: true }) !== false)
}

function pathEditor(session, rememberedEditor = null) {
  const editors = findPathEditors(session)
  return pickPathEditor(editors, document.activeElement, rememberedEditor)
}

// Plain-text only; prefer the browser's undo-aware insertion. Never simulate Enter or replace a selection.
function capturePathInsertion(session, rememberedEditor = null, explicitEditor = null) {
  if (!session || !document.queryCommandSupported?.('insertText')) return null
  const editor = explicitEditor || pathEditor(session, rememberedEditor)
  if (!editor) return null
  const text = () => editor.value ?? editor.textContent
  const previous = text()
  const initialEditorCount = findPathEditors(session).length
  const pos = editor.selectionStart
  const selection = pos == null ? document.getSelection() : null
  const range = selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : null
  // Even a cloned Range is live: replacing its text node can move it to the parent.
  const node = range?.startContainer
  const offset = range?.startOffset
  const samePoint = () => pos != null
    ? editor.selectionStart === pos && editor.selectionEnd === pos
    : range?.collapsed && editor.contains(node) && range.startContainer === node && range.startOffset === offset
  if (!samePoint()) return null
  return (path, read) => {
    const valid = () => read() === session && findPathEditors(session).length === initialEditorCount
      && pathEditor(session, editor) === editor && text() === previous && samePoint()
    if (!valid()) return false
    editor.focus({preventScroll:true})
    if (document.activeElement !== editor || !valid()) return false
    if (range) {
      if (!selection.isCollapsed) return false
      selection.removeAllRanges()
      selection.addRange(range)
      if (selection.anchorNode !== node || selection.anchorOffset !== offset || !selection.isCollapsed) return false
    }
    return document.execCommand('insertText',false,path)
  }
}

export function createArtifactPicker({ read, scan, activate, resolve, store, nativeActions }) {
  let state = null
  let lastFocusedEditor = null
  const rememberFocusedEditor = (ev) => {
    const target = ev?.target
    if (target?.matches?.(PATH_EDITOR_SEL)) lastFocusedEditor = target
  }
  document.addEventListener('focusin', rememberFocusedEditor, true)
  function close() {
    const dialog = state?.dialog
    state?.pending?.abort()
    state = null
    if (dialog?.open) dialog.close?.()
    dialog?.remove()
  }
  function sync(artifacts) {
    if (state && (state.session !== read() || !store.get().enabled || store.get().overviewCardMode === 'off')) close()
    if (state && artifacts && !state.pending) state.update(artifacts)
  }
  function open(query = '') {
    if (state || !store.get().enabled || store.get().overviewCardMode === 'off') return
    const session = read()
    const {t} = createTranslator(store.get().language)
    const editorCandidates = findPathEditors(session)
    const preferredEditor = pickPathEditor(editorCandidates, document.activeElement, lastFocusedEditor)
    const editorInsertions = editorCandidates.map(editor => {
      try { return capturePathInsertion(session, null, editor) } catch { return null }
    })
    const preferredIndex = preferredEditor ? editorCandidates.indexOf(preferredEditor) : -1
    const insert = preferredIndex >= 0 ? editorInsertions[preferredIndex] : editorCandidates.length === 1 ? editorInsertions[0] : null
    const dialog = document.createElement('dialog')
    state = {session,dialog}
    const dismissDialog = () => { if (state?.dialog === dialog) close() }
    dialog.id = 'op-prism-artifacts'
    dialog.setAttribute('aria-label',t('ovArtifacts'))
    const head = document.createElement('header')
    const title = document.createElement('strong')
    const dismiss = document.createElement('button')
    dismiss.type = 'button'
    dismiss.textContent = t('btnClose')
    dismiss.onclick = dismissDialog
    head.append(title,dismiss)
    const input = document.createElement('input')
    input.type = 'search'
    input.value = query
    input.placeholder = t('artifactSearch')
    input.setAttribute('aria-label',input.placeholder)
    const list = document.createElement('div')
    list.className = 'op-question-list'
    const notice = document.createElement('div')
    notice.setAttribute('role','status')
    let editorChoice = null
    if (!insert && editorCandidates.length > 1) {
      editorChoice = document.createElement('select')
      editorChoice.className = 'op-path-editor-select'
      editorChoice.setAttribute('aria-label', t('pathEditorChoice'))
      const placeholder = document.createElement('option')
      placeholder.value = ''
      placeholder.textContent = t('pathEditorChoice')
      editorChoice.appendChild(placeholder)
      editorCandidates.forEach((_, index) => {
        const option = document.createElement('option')
        option.value = String(index)
        option.textContent = t('pathEditorN').replace('{n}', String(index + 1))
        editorChoice.appendChild(option)
      })
    }
    let snapshot = scan(session)
    // Reuse Overview's full scan, not just the eight preview cards. Keep the
    // search field and result nodes intact on unchanged snapshots.
    state.update = next => {
      if (next.length === snapshot.length && next.every((art, i) =>
        art.key === snapshot[i].key && art.label === snapshot[i].label && art.path === snapshot[i].path)) return
      const wasInList = list.contains(document.activeElement)
      snapshot = next
      refresh()
      if (wasInList && state?.dialog === dialog) input.focus({ preventScroll: true })
    }
    function refresh() {
      sync()
      if (state?.dialog !== dialog) return
      const terms = input.value.toLowerCase().trim().split(/\s+/)
      const fragment = document.createDocumentFragment()
      let count = 0
      snapshot.forEach((art,i) => {
        const source = art.kind === 'tab' ? t('artifactTab') : t('artifactCard')
        const detail = [source,art.path].filter(Boolean).join(' · ')
        const label = (i+1) + ' · ' + art.label
        const hay = (label + ' ' + detail).toLowerCase()
        if (!terms.every(s => hay.includes(s))) return
        count++
        const row = document.createElement('div')
        row.className = 'op-artifact-row'
        const go = document.createElement('button')
        go.type = 'button'
        go.textContent = label
        const meta = document.createElement('small')
        meta.textContent = detail
        go.appendChild(meta)
        const current = () => {
          sync()
          if (state?.dialog !== dialog || !list.contains(row)) return null
          const fresh = resolve(art,session)
          if (!fresh) {
            notice.textContent = t('artifactStale')
            snapshot = scan(session)
            refresh()
          }
          return fresh
        }
        go.onclick = () => {
          const fresh = current()
          if (!fresh) return
          close()
          activate(fresh,session)
        }
        row.appendChild(go)
        for (const key of Object.keys(nativeActions?.(art,session) || {})) {
          const button = document.createElement('button')
          button.type = 'button'
          button.textContent = t(key)
          button.onclick = async () => {
            const fresh = current()
            if (!fresh || state.pending) return
            const action = nativeActions(fresh,session)[key]
            if (!action) { notice.textContent = t('nativeOpenFailed'); return }
            const pending = new AbortController()
            state.pending = pending
            const timeout = setTimeout(() => pending.abort(), 15000)
            button.disabled = true
            notice.textContent = key === 'openNativeDiff' ? t('nativeChecking') : ''
            try {
              const error = await action(pending.signal, current)
              if (state?.dialog !== dialog) return
              if (error) notice.textContent = t(error)
              else close()
            } catch {
              if (state?.dialog === dialog) notice.textContent = t('nativeOpenFailed')
            } finally {
              clearTimeout(timeout)
              if (state?.pending === pending) state.pending = null
              button.disabled = false
            }
          }
          row.appendChild(button)
        }
        if (art.path && navigator.clipboard?.writeText) {
          const copy = document.createElement('button')
          copy.type = 'button'
          copy.textContent = t('copyArtifactPath')
          copy.onclick = async () => {
            const fresh = current()
            if (!fresh?.path) return
            try {
              await navigator.clipboard.writeText(fresh.path)
              notice.textContent = t('artifactCopied')
            } catch { notice.textContent = t('annCopyFailed') }
          }
          row.appendChild(copy)
        }
        if (art.path && (insert || editorChoice)) {
          const add = document.createElement('button')
          add.type = 'button'
          add.textContent = t('insertArtifactPath')
          add.onclick = () => {
            const fresh = current()
            if (!fresh?.path) return
            const query = input.value
            const chosen = editorChoice && editorChoice.value !== '' ? editorInsertions[Number(editorChoice.value)] : insert
            if (!chosen) {
              notice.textContent = t('pathEditorChoice')
              return
            }
            close()
            try { if (chosen(fresh.path, read)) return } catch { /* detached selection */ }
            if (!state && session === read()) {
              open(query)
              const status = state?.dialog.querySelector('[role="status"]')
              if (status) status.textContent = t('insertPathFailed')
            }
          }
          row.appendChild(add)
        }
        fragment.appendChild(row)
      })
      title.textContent = t('ovArtifacts') + ' · ' + count + ' / ' + snapshot.length
      list.replaceChildren(fragment)
      if (!count) list.textContent = t('artifactEmpty')
    }
    input.oninput = refresh
    bindFirstSearchResult(input, list)
    dialog.append(head,input,notice,...(editorChoice ? [editorChoice] : []),list)
    dialog.addEventListener('cancel', dismissDialog)
    dialog.addEventListener('click',e=>{ if(e.target===dialog)dismissDialog() })
    document.body.appendChild(dialog)
    refresh()
    if (state?.dialog !== dialog) return
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open','')
    input.focus({preventScroll:true})
  }
  return {
    open,
    close,
    sync,
    dispose() {
      close()
      document.removeEventListener('focusin', rememberFocusedEditor, true)
      lastFocusedEditor = null
    },
  }
}
