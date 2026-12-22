import { createTranslator } from '../../shared/i18n.js'
import { bindFirstSearchResult } from './search-keys.js'

// Resolve on demand: a virtual list can reuse a wrapper for another turn.
const OUTLINE_SKIP = '[hidden],[inert],[aria-hidden="true"],[data-tool],[data-turn-process],[data-step-process],[data-composer-card],aside,[role="dialog"]'
export const OUTLINE_QUESTION = '[data-user-message],[data-message-role="user"],[data-role="user"],[data-message-bubble]'

export function loadedQuestions(doc, accepts = () => true) {
  const result = []
  const seen = new Set()
  const candidates = doc.querySelectorAll(OUTLINE_QUESTION)
  for (const node of candidates) {
    if (node.closest(OUTLINE_SKIP + ',[data-message-role="assistant"],[data-role="assistant"],[data-assistant-message]')) continue
    if (!accepts(node)) continue
    const target = node.closest('[data-chat-turn]') || node
    if (seen.has(target) || node.parentElement?.closest(OUTLINE_QUESTION)) continue
    const prompt = String(node.innerText ?? node.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (!prompt) continue
    seen.add(target)
    // A virtualized turn may be recycled for a repeated, identical question.
    const turnId = target.getAttribute?.('data-turn-id') || target.getAttribute?.('data-chat-turn')
    const messageId = node.getAttribute?.('data-message-id') || target.getAttribute?.('data-message-id')
    result.push({ target, prompt, turnId, messageId })
  }
  return result
}

export function prismScrollContainer(node) {
  for (let p = node?.parentElement; p && p !== document.body; p = p.parentElement) {
    if (p.scrollHeight > p.clientHeight && /^(auto|scroll|overlay)$/.test(getComputedStyle(p).overflowY)) return p
  }
  return document.scrollingElement || document.documentElement
}

export function createTurnOutline(store, reading) {
  let dialog = null
  let session = null
  const sid = () => reading?.sid() ?? null
  const questions = () => {
    const active = sid()
    return loadedQuestions(document, node => !reading || reading.owns(node, active))
  }
  const enabled = () => store.get().enabled && store.get().turnOutline
  const close = () => {
    const current = dialog
    dialog = null
    if (current?.open && typeof current.close === 'function') current.close()
    current?.remove()
  }
  const jump = (entry) => {
    if (!entry?.target.isConnected) return
    if (dialog && session !== sid()) { close(); return }
    close()
    reading?.remember(entry.target)
    entry.target.scrollIntoView?.({ block: 'start', behavior: 'instant', inline: 'nearest' })
  }
  const open = () => {
    if (!enabled() || dialog || document.querySelector('#dsh-prism-studio-host[data-open="1"]')) return
    session = sid()
    const { t } = createTranslator(store.get().language)
    const view = document.createElement('dialog')
    dialog = view
    const dismissView = () => { if (dialog === view) close() }
    dialog.id = 'op-prism-outline'
    dialog.className = 'op-outline-dialog'
    dialog.setAttribute('data-prism-surface', 'outline')
    dialog.setAttribute('aria-label', t('turnOutline'))
    const title = document.createElement('strong')
    title.className = 'op-outline-title'
    title.textContent = t('turnOutline')
    const dismiss = document.createElement('button')
    dismiss.type = 'button'
    dismiss.className = 'op-outline-close'
    dismiss.textContent = t('btnClose')
    dismiss.addEventListener('click', dismissView)
    const head = document.createElement('header')
    head.className = 'op-outline-head'
    head.append(title, dismiss)
    const search = document.createElement('input')
    search.type = 'search'
    search.className = 'op-outline-search'
    search.placeholder = t('outlineHelp')
    search.setAttribute('aria-label', search.placeholder)
    const list = document.createElement('div')
    list.className = 'op-question-list op-outline-list'
    const renderList = () => {
      if (dialog !== view) return
      if (sid() !== session) { close(); return }
      const terms = search.value.trim().toLowerCase().split(/\s+/)
      const fragment = document.createDocumentFragment()
      const items = questions()
      title.textContent = t('turnOutline') + ' · ' + t('outlineLoaded') + ' ' + items.length
      items.forEach(({ prompt, target, turnId, messageId }, i) => {
        const label = (i + 1) + ' · ' + prompt
        const lower = label.toLowerCase()
        if (!terms.every(term => lower.includes(term))) return
        const item = document.createElement('button')
        item.type = 'button'
        item.className = 'op-outline-item'
        item.setAttribute('aria-label', label)
        item.title = prompt
        const index = document.createElement('span')
        index.className = 'op-outline-index'
        index.textContent = `${i + 1} ·`
        const text = document.createElement('span')
        text.className = 'op-outline-text'
        text.textContent = prompt
        item.append(index, text)
        item.addEventListener('click', () => {
          if (dialog !== view || !list.contains(item)) return
          if (session !== sid()) { close(); return }
          const current = questions().find(q => q.target === target && q.prompt === prompt
            && q.turnId === turnId && q.messageId === messageId)
          if (current) jump(current)
          else renderList()
        })
        fragment.appendChild(item)
      })
      list.replaceChildren(fragment)
      if (!list.childElementCount) list.textContent = t('outlineEmpty')
    }
    search.addEventListener('input', renderList)
    bindFirstSearchResult(search, list)
    dialog.append(head, search, list)
    dialog.addEventListener('cancel', dismissView)
    dialog.addEventListener('click', ev => { if (ev.target === view) dismissView() })
    document.body.appendChild(dialog)
    renderList()
    if (dialog !== view) return
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
    search.focus({ preventScroll: true })
  }
  const keydown = ev => {
    if (!enabled() || ev.defaultPrevented || ev.isComposing || ev.keyCode === 229
      || ev.ctrlKey || ev.metaKey || !ev.altKey || ev.repeat) return
    const source = ev.composedPath?.()[0] || ev.target
    if (source?.closest?.('textarea,input,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="menu"],[role="combobox"],[role="listbox"],[data-terminal],.xterm,.monaco-editor,.cm-editor') ||
        document.querySelector('dialog[open],[role="dialog"]:not([aria-hidden="true"]),[role="menu"]:not([aria-hidden="true"]),#dsh-prism-studio-host[data-open="1"]')) return
    if (ev.shiftKey && ev.key.toLowerCase() === 'l') {
      ev.preventDefault()
      open()
      return
    }
    if (ev.shiftKey || !['ArrowUp','ArrowDown'].includes(ev.key)) return
    const rows = questions()
    if (!rows.length) return
    const scroller = prismScrollContainer(rows[0].target)
    const top = scroller.getBoundingClientRect().top
    const edge = (scroller === document.scrollingElement ? 0 : top) + 8
    const next = ev.key === 'ArrowDown'
      ? rows.find(q => q.target.getBoundingClientRect().top > edge)
      : rows.reverse().find(q => q.target.getBoundingClientRect().top < edge - 10)
    if (!next) return
    ev.preventDefault()
    jump(next)
  }
  const unsub = store.subscribe(() => { if (!enabled()) close() })
  document.addEventListener('keydown', keydown)
  return { open, close, sync() { if (dialog && session !== sid()) close() },
    dispose() { close(); unsub(); document.removeEventListener('keydown', keydown) } }
}
