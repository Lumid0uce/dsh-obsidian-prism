/**
 * Prompt Enhancer low-risk subset.
 *
 * Generates deterministic local checklist hints and shows them in a preview
 * dialog.  It never calls a model, sends text over the network, or mutates the
 * composer draft.
 */
import { createTranslator } from '../../shared/i18n.js'

const PROMPT_HINTS_INPUT_SELECTOR = '[data-composer-card] textarea:not([disabled]), [data-composer-card] [contenteditable="true"][data-composer-input], [data-composer-input][contenteditable="true"]'
const PROMPT_HINTS_OWN_BUTTON = 'data-dsh-prism-prompt-hints-button'
const PROMPT_HINTS_OWN_DIALOG = 'data-dsh-prism-prompt-hints-dialog'
const PROMPT_HINTS_PRESETS = ['general', 'debug', 'planning']

function textOf(input) { return String(input?.value ?? input?.textContent ?? '').trim() }

// Keep CJK goal verbs independent from `\b`: JavaScript word boundaries do not
// exist between adjacent Han characters, so `请帮我修复…` must not be flagged as
// missing a goal merely because the following character is another Han glyph.
export function hasPromptGoalSignal(raw) {
  const text = textOf({ value: raw })
  return /(?:请|帮|需要|目标|分析|修复|创建)/.test(text)
    || /\b(?:write|fix|analy[sz]e|create|explain)\b/i.test(text)
}

export function buildPromptHints(raw) {
  const text = textOf({ value: raw })
  const hints = []
  if (!text) return ['promptHintGoal', 'promptHintContext', 'promptHintConstraints', 'promptHintFormat']
  if (!hasPromptGoalSignal(text)) hints.push('promptHintGoal')
  if (!/(背景|上下文|原因|现状|context|background|because|current state)/i.test(text)) hints.push('promptHintContext')
  if (!/(约束|限制|不要|必须|范围|constraint|must|不要|avoid|limit|only)/i.test(text)) hints.push('promptHintConstraints')
  if (!/(格式|输出|列表|表格|json|markdown|format|output|steps?)/i.test(text)) hints.push('promptHintFormat')
  return hints.length ? hints : ['promptHintReady']
}

export function formatPromptHints(keys, translate) {
  const t = typeof translate === 'function' ? translate : key => key
  return (Array.isArray(keys) ? keys : []).map(key => `• ${t(key)}`).join('\n')
}

export function buildPromptFollowupKeys(raw) {
  const text = textOf({ value: raw })
  if (!text) return ['promptFollowupGoal', 'promptFollowupContext', 'promptFollowupFormat']
  const hints = buildPromptHints(text)
  const out = []
  const byHint = [
    ['promptHintGoal', 'promptFollowupGoal'],
    ['promptHintContext', 'promptFollowupContext'],
    ['promptHintConstraints', 'promptFollowupConstraints'],
    ['promptHintFormat', 'promptFollowupFormat'],
  ]
  for (const [hint, followup] of byHint) if (hints.includes(hint)) out.push(followup)
  for (const followup of ['promptFollowupEdge', 'promptFollowupEvidence', 'promptFollowupNext']) {
    if (out.length >= 3) break
    if (!out.includes(followup)) out.push(followup)
  }
  return out.slice(0, 3)
}

export function formatPromptFollowups(keys, translate) {
  const t = typeof translate === 'function' ? translate : key => key
  return (Array.isArray(keys) ? keys : []).map(key => `• ${t(key)}`).join('\n')
}

export function normalizePromptScaffoldPreset(raw) {
  const value = String(raw || '').trim().toLowerCase()
  return PROMPT_HINTS_PRESETS.includes(value) ? value : 'general'
}

export function buildPromptScaffold(raw, translate, preset = 'general') {
  const t = typeof translate === 'function' ? translate : key => key
  const draft = textOf({ value: raw })
  const mode = normalizePromptScaffoldPreset(preset)
  const sections = mode === 'debug'
    ? [`${t('promptHintGoal')}:`, '', `${t('promptHintContext')}:`, '', `${t('promptHintReproduction')}:`, '', `${t('promptHintExpected')}:`, '', `${t('promptHintActual')}:`, '', `${t('promptHintConstraints')}:`]
    : mode === 'planning'
      ? [`${t('promptHintGoal')}:`, '', `${t('promptHintContext')}:`, '', `${t('promptHintMilestones')}:`, '', `${t('promptHintAcceptance')}:`, '', `${t('promptHintFormat')}:`]
      : [`${t('promptHintGoal')}:`, '', `${t('promptHintContext')}:`, '', `${t('promptHintConstraints')}:`, '', `${t('promptHintFormat')}:`]
  if (draft) sections.push('', `${t('promptHintsDraft')}:`, draft)
  return sections.join('\n')
}

export function createPromptHintsController(store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  const win = options.window || (typeof window !== 'undefined' ? window : globalThis)
  if (!doc?.querySelectorAll || !doc?.createElement) return { dispose() {}, scan() {}, getDebugState: () => ({ destroyed: false, buttons: 0, dialogs: 0 }) }
  let destroyed = false
  let timer = null
  let observer = null
  let observing = false
  let activeDialog = null
  const buttons = new Set()
  const translate = () => createTranslator(store?.get?.().language || 'auto').t
  const isActive = () => store?.get?.().promptHints === true && store?.get?.().enabled !== false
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
            const r = records[i]
            const added = r?.addedNodes
            if (added) {
              for (let j = 0; j < added.length; j += 1) {
                const n = added[j]
                if (n && n.nodeType === 1 && (n.tagName === 'TEXTAREA' || n.hasAttribute?.('data-composer-card') || n.hasAttribute?.('data-composer-input')
                  || (n.childElementCount > 0 && n.querySelector?.('[data-composer-card], [data-composer-input], textarea')))) {
                  schedule()
                  return
                }
              }
            }
            const removed = r?.removedNodes
            if (removed && removed.length && buttons.size > 0 && r.target?.isConnected) {
              for (let j = 0; j < removed.length; j += 1) {
                const n = removed[j]
                if (n && n.nodeType === 1 && n.getAttribute?.(PROMPT_HINTS_OWN_BUTTON) === '1' && r.target.closest?.('[data-composer-card]')) {
                  schedule()
                  return
                }
              }
            }
          }
        })
      }
      observer.observe(target, { childList: true, subtree: true })
      observing = true
    } catch { observer = null; observing = false }
  }

  const closeDialog = () => {
    if (!activeDialog) return
    try { activeDialog.close?.() } catch { /* fallback dialog */ }
    activeDialog.remove()
    activeDialog = null
  }
  const openDialog = input => {
    closeDialog()
    const t = translate()
    const keys = buildPromptHints(textOf(input))
    const dialog = doc.createElement('dialog')
    dialog.className = 'op-prompt-hints-dialog'
    dialog.setAttribute(PROMPT_HINTS_OWN_DIALOG, '1')
    dialog.setAttribute('aria-label', t('promptHintsTitle'))
    const head = doc.createElement('header')
    head.className = 'op-prompt-hints-head'
    const title = doc.createElement('strong')
    title.textContent = t('promptHintsTitle')
    const close = doc.createElement('button')
    close.type = 'button'
    close.textContent = t('promptHintsClose')
    close.addEventListener('click', closeDialog)
    head.append(title, close)
    const preset = doc.createElement('select')
    preset.className = 'op-prompt-hints-preset'
    preset.setAttribute('aria-label', t('promptHintsPreset'))
    for (const mode of PROMPT_HINTS_PRESETS) {
      const option = doc.createElement('option')
      option.value = mode
      option.textContent = t(`promptHintsPreset${mode[0].toUpperCase()}${mode.slice(1)}`)
      preset.appendChild(option)
    }
    const body = doc.createElement('pre')
    body.className = 'op-prompt-hints-body'
    body.textContent = formatPromptHints(keys, t)
    const copy = doc.createElement('button')
    copy.type = 'button'
    copy.className = 'op-prompt-hints-copy'
    copy.textContent = t('promptHintsCopy')
    copy.addEventListener('click', async () => {
      try {
        if (typeof win?.navigator?.clipboard?.writeText !== 'function') throw new Error('clipboardUnavailable')
        await win.navigator.clipboard.writeText(formatPromptHints(keys, t))
        copy.textContent = t('promptHintsCopied')
      } catch { copy.textContent = t('promptHintsCopyFailed') }
    })
    const scaffold = doc.createElement('button')
    scaffold.type = 'button'
    scaffold.className = 'op-prompt-hints-copy'
    scaffold.textContent = t('promptHintsScaffold')
    scaffold.addEventListener('click', async () => {
      try {
        if (typeof win?.navigator?.clipboard?.writeText !== 'function') throw new Error('clipboardUnavailable')
        await win.navigator.clipboard.writeText(buildPromptScaffold(textOf(input), t, preset.value))
        scaffold.textContent = t('promptHintsScaffoldCopied')
      } catch { scaffold.textContent = t('promptHintsCopyFailed') }
    })
    const followups = doc.createElement('button')
    followups.type = 'button'
    followups.className = 'op-prompt-hints-copy'
    followups.textContent = t('promptHintsFollowups')
    followups.addEventListener('click', async () => {
      try {
        if (typeof win?.navigator?.clipboard?.writeText !== 'function') throw new Error('clipboardUnavailable')
        const keys = buildPromptFollowupKeys(textOf(input))
        await win.navigator.clipboard.writeText(formatPromptFollowups(keys, t))
        followups.textContent = t('promptHintsFollowupsCopied')
      } catch { followups.textContent = t('promptHintsCopyFailed') }
    })
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog() })
    dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog() })
    dialog.append(head, preset, body, copy, scaffold, followups)
    ;(doc.body || doc.documentElement).appendChild(dialog)
    activeDialog = dialog
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
  }
  const attach = input => {
    const card = input.closest?.('[data-composer-card]') || input.parentElement
    if (!card) return
    const existing = card.querySelector?.(`[${PROMPT_HINTS_OWN_BUTTON}="1"]`)
    if (existing) {
      existing.textContent = translate()('promptHintsOpen')
      return
    }
    const button = doc.createElement('button')
    button.type = 'button'
    button.className = 'op-prompt-hints-btn'
    button.setAttribute(PROMPT_HINTS_OWN_BUTTON, '1')
    button.textContent = translate()('promptHintsOpen')
    button.addEventListener('click', event => {
      event.preventDefault()
      event.stopPropagation()
      const currentInput = card.querySelector?.(PROMPT_HINTS_INPUT_SELECTOR) || input
      openDialog(currentInput)
    })
    card.appendChild(button)
    buttons.add(button)
  }
  const cleanup = () => {
    closeDialog()
    for (const button of buttons) { try { button.remove() } catch { /* ignore */ } }
    buttons.clear()
    try { for (const dialog of doc.querySelectorAll(`[${PROMPT_HINTS_OWN_DIALOG}="1"]`)) dialog.remove() } catch { /* ignore */ }
  }
  const scan = () => {
    if (destroyed) return
    if (!isActive()) { stopObserving(); cleanup(); return }
    startObserving()
    for (const button of buttons) {
      if (!button.isConnected) buttons.delete(button)
    }
    try { for (const input of doc.querySelectorAll(PROMPT_HINTS_INPUT_SELECTOR)) attach(input) } catch { /* host DOM may be transient */ }
  }
  const schedule = () => {
    if (destroyed || !isActive()) { stopObserving(); cleanup(); return }
    if (timer === null) timer = setTimeout(() => { timer = null; scan() }, 140)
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
    getDebugState: () => ({ destroyed, observing, buttons: doc.querySelectorAll?.(`[${PROMPT_HINTS_OWN_BUTTON}="1"]`).length || 0, dialogs: doc.querySelectorAll?.(`[${PROMPT_HINTS_OWN_DIALOG}="1"]`).length || 0 }),
  }
}
