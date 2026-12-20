import { prismOwnsNode } from './reading-nav.js'

// DSH can keep a previous composer mounted during a session change. Never
// guess between editors or use a background editor for a foreground draft.
export function findPrismComposer(doc, session) {
  const editors = Array.from(doc.querySelectorAll(
    '[data-composer-input][contenteditable="true"],' +
    '[data-composer-card] [data-lexical-editor="true"][contenteditable="true"],' +
    '[data-composer-card] [contenteditable="true"][role="textbox"],' +
    '[data-composer-card] textarea:not([readonly]):not(:disabled)'
  )).filter(el => prismOwnsNode(el, session)
    && !el.closest('[hidden],[inert],[aria-hidden="true"],[aria-disabled="true"],[aria-readonly="true"],[role="dialog"],[role="menu"]')
    && el.checkVisibility?.({ visibilityProperty: true }) !== false)
  return editors.length === 1 ? editors[0] : null
}

export function prismComposerHasCaret(doc, editor) {
  const selection = doc.getSelection()
  return doc.activeElement === editor && selection?.isCollapsed && editor.contains(selection.anchorNode)
}
