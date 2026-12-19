// IME candidate keys belong to neither the search action nor the parent
// menu. Don't preventDefault: the input method still needs the keystroke.
export function bindPrismSearchKeys(input, handle) {
  let composing = false
  input.addEventListener('compositionstart', () => { composing = true })
  input.addEventListener('compositionend', () => { composing = false })
  input.addEventListener('blur', () => { composing = false })
  input.addEventListener('keydown', ev => {
    if (composing || ev.isComposing || ev.keyCode === 229) {
      ev.stopPropagation()
      return
    }
    if (!ev.defaultPrevented) handle(ev)
  })
}

export function bindFirstSearchResult(input, list) {
  bindPrismSearchKeys(input, ev => {
    if (ev.key !== 'Enter') return
    ev.preventDefault()
    list.querySelector('button')?.click()
  })
}
