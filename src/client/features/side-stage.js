/**
 * Side Stage low-risk subset.
 *
 * It is a DOM-only review surface for a Diff that Prism already rendered.  The
 * stage never reads the source file, talks to a host service, or changes the
 * conversation.  Closing it removes every node it owns.
 */
import { createTranslator } from '../../shared/i18n.js'

const SIDE_STAGE_BUTTON = 'data-dsh-prism-side-stage-button'
const SIDE_STAGE_DIALOG = 'data-dsh-prism-side-stage-dialog'
const MAX_STAGE_LINES = 1_200
const MAX_STAGE_CHARS = 240

function safeText(value) {
  return String(value ?? '').slice(0, MAX_STAGE_CHARS)
}

export function collectSideStageLines(source, limit = MAX_STAGE_LINES) {
  const values = Array.isArray(source) ? source : []
  return values.slice(0, limit).map(item => {
    if (typeof item === 'string') return { kind: 'context', text: safeText(item) }
    if (item && typeof item.textContent === 'string') {
      const codeNode = item.querySelector?.('.op-inline-diff-code')
      const rawText = codeNode && typeof codeNode.textContent === 'string' ? codeNode.textContent : item.textContent
      return { kind: String(item.getAttribute?.('data-kind') || 'context'), text: safeText(rawText) }
    }
    if (item && typeof item === 'object') return { kind: String(item.kind || 'context'), text: safeText(item.text) }
    return null
  }).filter(Boolean)
}

export function collectSideStagePanels(root) {
  if (!root?.querySelectorAll) return []
  return [...root.querySelectorAll('[data-dsh-prism-inline-diff-panel="1"]')]
}

export function formatSideStageText(lines, options = {}) {
  const annotated = new Set(Array.isArray(options.annotated) ? options.annotated : options.annotated || [])
  return collectSideStageLines(lines).map((line, index) => {
    const prefix = line.kind === 'add' ? '+' : line.kind === 'del' ? '-' : line.kind === 'context' ? ' ' : ''
    return (annotated.has(index) ? '> ' : '') + prefix + line.text
  }).join('\n')
}

export function createSideStageController(store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  const win = options.window || (typeof window !== 'undefined' ? window : globalThis)
  if (!doc?.querySelectorAll || !doc?.createElement) return { dispose() {}, scan() {}, getDebugState: () => ({ destroyed: false, buttons: 0, dialogs: 0 }) }
  let destroyed = false
  let timer = null
  let observer = null
  let activeDialog = null
  const ownedButtons = new Set()
  const translate = () => createTranslator(store?.get?.().language || 'auto').t

  const closeDialog = () => {
    if (!activeDialog) return
    try { activeDialog.close?.() } catch { /* fallback dialog */ }
    activeDialog.remove()
    activeDialog = null
  }

  const openStage = panel => {
    closeDialog()
    const dialog = doc.createElement('dialog')
    dialog.className = 'op-side-stage'
    dialog.setAttribute(SIDE_STAGE_DIALOG, '1')
    dialog.setAttribute('aria-label', translate()('sideStageTitle'))
    const head = doc.createElement('header')
    head.className = 'op-side-stage-head'
    const title = doc.createElement('strong')
    title.textContent = panel.querySelector?.('strong')?.textContent || translate()('sideStageTitle')
    title.title = title.textContent
    const copy = doc.createElement('button')
    copy.type = 'button'
    copy.className = 'op-side-stage-copy'
    copy.textContent = translate()('sideStageCopy')
    const annotationCount = doc.createElement('span')
    annotationCount.className = 'op-side-stage-annotation-count'
    annotationCount.textContent = '0'
    annotationCount.setAttribute('aria-live', 'polite')
    const close = doc.createElement('button')
    close.type = 'button'
    close.className = 'op-side-stage-close'
    close.textContent = translate()('sideStageClose')
    head.append(title, annotationCount, copy, close)
    const body = doc.createElement('pre')
    body.className = 'op-side-stage-body'
    const lines = collectSideStageLines([...panel.querySelectorAll?.('.op-inline-diff-line') || []])
    const annotated = new Set()
    for (const line of lines) {
      const lineIndex = body.childElementCount
      const item = doc.createElement('span')
      item.className = `op-side-stage-line op-side-stage-${line.kind}`
      item.setAttribute('data-kind', line.kind)
      item.setAttribute('tabindex', '0')
      item.setAttribute('role', 'button')
      item.setAttribute('aria-pressed', 'false')
      item.textContent = line.text
      const toggle = () => {
        if (annotated.has(lineIndex)) {
          annotated.delete(lineIndex)
          item.removeAttribute('data-annotated')
          item.setAttribute('aria-pressed', 'false')
        } else {
          annotated.add(lineIndex)
          item.setAttribute('data-annotated', '1')
          item.setAttribute('aria-pressed', 'true')
        }
        annotationCount.textContent = String(annotated.size)
      }
      item.addEventListener('click', toggle)
      item.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle() }
      })
      body.appendChild(item)
    }
    copy.addEventListener('click', async () => {
      try {
        if (typeof win?.navigator?.clipboard?.writeText !== 'function') throw new Error('clipboardUnavailable')
        await win.navigator.clipboard.writeText(formatSideStageText(lines, { annotated }))
        copy.textContent = translate()('sideStageCopied')
      } catch { copy.textContent = translate()('sideStageCopyFailed') }
    })
    close.addEventListener('click', closeDialog)
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog() })
    dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog() })
    dialog.append(head, body)
    ;(doc.body || doc.documentElement).appendChild(dialog)
    activeDialog = dialog
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
  }

  const attach = panel => {
    if (!panel || panel.querySelector?.(`[${SIDE_STAGE_BUTTON}="1"]`)) return
    const head = panel.querySelector?.('.op-inline-diff-head') || panel
    const button = doc.createElement('button')
    button.type = 'button'
    button.className = 'op-side-stage-btn'
    button.setAttribute(SIDE_STAGE_BUTTON, '1')
    button.textContent = translate()('sideStageOpen')
    button.addEventListener('click', event => {
      event.preventDefault()
      event.stopPropagation()
      openStage(panel)
    })
    head.appendChild(button)
    ownedButtons.add(button)
  }

  const cleanup = () => {
    closeDialog()
    for (const button of ownedButtons) { try { button.remove() } catch { /* ignore */ } }
    ownedButtons.clear()
    try { for (const dialog of doc.querySelectorAll(`[${SIDE_STAGE_DIALOG}="1"]`)) dialog.remove() } catch { /* ignore */ }
  }
  let observing = false
  const isActive = () => store?.get?.().sideStage !== false && store?.get?.().enabled !== false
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
            const added = records[i]?.addedNodes
            if (!added) continue
            for (let j = 0; j < added.length; j += 1) {
              const n = added[j]
              if (n && n.nodeType === 1 && (n.getAttribute?.('data-dsh-prism-inline-diff-panel') === '1'
                || (n.childElementCount > 0 && n.querySelector?.('[data-dsh-prism-inline-diff-panel="1"]')))) {
                schedule()
                return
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
    try { for (const panel of doc.querySelectorAll('[data-dsh-prism-inline-diff-panel="1"]')) attach(panel) } catch { /* host DOM may be transient */ }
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
      observer = null
      try { unsub?.() } catch { /* ignore */ }
      cleanup()
    },
    getDebugState: () => ({ destroyed, observing, buttons: doc.querySelectorAll?.(`[${SIDE_STAGE_BUTTON}="1"]`).length || 0, dialogs: doc.querySelectorAll?.(`[${SIDE_STAGE_DIALOG}="1"]`).length || 0 }),
  }
}
