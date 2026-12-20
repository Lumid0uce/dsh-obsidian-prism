/**
 * Ch16 & M2/M3 — Annotation Basket, Enhanced Conversation Context Menu & HiDPI Share Card
 *
 * Adapted for DeepSeek Harness (`dsh-obsidian-prism`, GPL-3.0-only) from upstream
 * Obsidian Prism's `src/runtime/annotation-basket.js` & `vendor/context-menu/context-menu-share-card.js`:
 *   1. Selection Action Pill (`#dsh-prism-sel-pill`): highlight text in any DSH chat turn to
 *      add an inline numbered revision annotation, quick-quote into the composer, or export a Share Card.
 *   2. Floating Annotation Basket (`#dsh-prism-ann-basket`): collects numbered (`①②③…`) notes and
 *      inserts them into DSH's Lexical composer with 1 click.
 *   3. Enhanced Context Menu (`#dsh-prism-ctx-menu`): right-click any turn/bubble/code block
 *      (hold Shift+Right-Click for stock menu) to copy, annotate, quote, or export a PNG Share Card.
 *   4. HiDPI 2× Canvas Share Card Modal (`#dsh-prism-share-modal`): Obsidian / Alabaster / Porcelain
 *      optical themes, code block highlighting, copy PNG to clipboard & download PNG.
 *
 * Zero raw HTML injection, zero `:has()`, zero external deps, lossless teardown on dispose.
 */
import { createTranslator } from '../../shared/i18n.js'
import { bindPrismSearchKeys } from './search-keys.js'
import { prismSessionId } from './reading-nav.js'
import { findPrismComposer, prismComposerHasCaret } from './composer-target.js'

const CA_CIRCLED = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳'
const CA_SEL_PILL_ID = 'dsh-prism-sel-pill'
const CA_BASKET_ID = 'dsh-prism-ann-basket'
const CA_CTX_MENU_ID = 'dsh-prism-ctx-menu'
const CA_SHARE_MODAL_ID = 'dsh-prism-share-modal'
const CA_TURN_SEL = '[data-chat-turn], [data-text-interaction-surface], [data-message-bubble], .markdown-body'

const CA_SHARE_THEMES = Object.freeze({
  obsidian: Object.freeze({
    outerBg: '#0B0C10',
    cardBg: '#13151C',
    cardBorder: 'rgba(218, 228, 255, 0.12)',
    headerText: '#F4F5F8',
    bodyText: '#D6DAE5',
    mutedText: '#8A91A2',
    quoteBg: 'rgba(102, 157, 246, 0.08)',
    codeBg: '#0B0C11',
    codeBorder: 'rgba(218, 228, 255, 0.09)',
    accent: '#669DF6',
    divider: 'rgba(218, 228, 255, 0.09)',
  }),
  warm: Object.freeze({
    outerBg: '#12110F',
    cardBg: '#1B1916',
    cardBorder: 'rgba(246, 232, 212, 0.13)',
    headerText: '#F7F1E8',
    bodyText: '#DDD4C8',
    mutedText: '#9B9184',
    quoteBg: 'rgba(217, 119, 87, 0.10)',
    codeBg: '#131210',
    codeBorder: 'rgba(246, 232, 212, 0.09)',
    accent: '#D97757',
    divider: 'rgba(246, 232, 212, 0.09)',
  }),
  porcelain: Object.freeze({
    outerBg: '#F1F5FB',
    cardBg: '#FFFFFF',
    cardBorder: 'rgba(15, 23, 42, 0.10)',
    headerText: '#0F172A',
    bodyText: '#334155',
    mutedText: '#64748B',
    quoteBg: 'rgba(37, 99, 235, 0.06)',
    codeBg: '#F4F7FB',
    codeBorder: 'rgba(15, 23, 42, 0.09)',
    accent: '#2563EB',
    divider: 'rgba(15, 23, 42, 0.08)',
  }),
})

export function formatAnnotationBasketPrompt(items, headerTemplate = '请按以下 {n} 处批注修改：') {
  if (!Array.isArray(items) || items.length === 0) return ''
  const header = String(headerTemplate || '').replace('{n}', String(items.length))
  const lines = [header]
  for (let i = 0; i < items.length; i += 1) {
    const it = items[i]
    if (!it) continue
    const badge = i < CA_CIRCLED.length ? CA_CIRCLED.charAt(i) : `${i + 1}.`
    const quote = String(it.quote || '')
    const note = String(it.note || '').trim()
    if (quote && note) {
      lines.push(`${badge} 原文：「${quote}」\n   意见：${note}`)
    } else if (quote) {
      lines.push(`${badge} 「${quote}」`)
    } else if (note) {
      lines.push(`${badge} ${note}`)
    }
  }
  return lines.join('\n\n')
}

function caWrapLines(ctx, text, maxWidth) {
  const out = []
  const paragraphs = String(text || '').replace(/\r\n?/g, '\n').split('\n')
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null
  for (let p = 0; p < paragraphs.length; p += 1) {
    const para = paragraphs[p]
    if (!para) {
      out.push('')
      continue
    }
    let line = ''
    for (const part of segmenter ? segmenter.segment(para) : para) {
      const ch = segmenter ? part.segment : part
      const next = line + ch
      if (ctx.measureText(next).width > maxWidth && line.length > 0) {
        out.push(line)
        line = ch
      } else {
        line = next
      }
    }
    if (line) out.push(line)
  }
  return out
}

function caRoundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.lineTo(x + w - rr, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr)
  ctx.lineTo(x + w, y + h - rr)
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h)
  ctx.lineTo(x + rr, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr)
  ctx.lineTo(x, y + rr)
  ctx.quadraticCurveTo(x, y, x + rr, y)
  ctx.closePath()
}

/**
 * Pure Canvas2D 2× HiDPI Share Card renderer (headless-safe for tests).
 */
export function renderShareCardToCanvas(canvas, payload, themeKey = 'obsidian') {
  if (!canvas || typeof canvas.getContext !== 'function') return { width: 0, height: 0 }
  const theme = CA_SHARE_THEMES[themeKey] || CA_SHARE_THEMES.obsidian
  const dpr = 2
  const logicalW = 760
  const padOuter = 28
  const padCard = 28
  const cardW = logicalW - padOuter * 2
  const contentW = cardW - padCard * 2
  const bodyFont = '15px "Segoe UI Variable", "PingFang SC", "Microsoft YaHei UI", sans-serif'
  const titleFont = '600 17px "Segoe UI Variable", "PingFang SC", "Microsoft YaHei UI", sans-serif'
  const metaFont = '12px "Segoe UI Variable", "PingFang SC", sans-serif'

  const measureCtx = canvas.getContext('2d')
  if (!measureCtx) return { width: 0, height: 0 }
  measureCtx.font = bodyFont
  const lines = payload?.layout || caWrapLines(measureCtx, payload?.text, contentW)
  const pages = Math.max(1, Math.ceil(lines.length / 64))
  const page = Math.min(pages, Math.max(1, Math.floor(payload?.page) || 1))
  const bodyLines = lines.slice((page - 1) * 64, page * 64)
  const lineH = 24
  const headerH = 54
  const footerH = 44
  const bodyH = Math.max(48, bodyLines.length * lineH)
  const cardH = padCard + headerH + bodyH + footerH + padCard * 0.6
  const logicalH = Math.min(2600, Math.round(cardH + padOuter * 2))

  canvas.width = logicalW * dpr
  canvas.height = logicalH * dpr
  if (canvas.style) {
    canvas.style.width = `${logicalW}px`
    canvas.style.height = `${logicalH}px`
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) return { width: logicalW, height: logicalH }
  ctx.save()
  ctx.scale(dpr, dpr)

  // Outer canvas
  ctx.fillStyle = theme.outerBg
  ctx.fillRect(0, 0, logicalW, logicalH)

  // Elevated Optical Card
  caRoundRect(ctx, padOuter, padOuter, cardW, cardH, 16)
  ctx.fillStyle = theme.cardBg
  ctx.fill()
  ctx.strokeStyle = theme.cardBorder
  ctx.lineWidth = 1
  ctx.stroke()

  // Top subtle prismatic accent hairline
  const grad = ctx.createLinearGradient(padOuter + 60, 0, padOuter + cardW - 60, 0)
  grad.addColorStop(0, 'transparent')
  grad.addColorStop(0.5, theme.accent)
  grad.addColorStop(1, 'transparent')
  ctx.fillStyle = grad
  ctx.fillRect(padOuter + 60, padOuter, cardW - 120, 1.5)

  const leftX = padOuter + padCard
  let curY = padOuter + padCard

  // Header
  ctx.fillStyle = theme.accent
  caRoundRect(ctx, leftX, curY + 2, 10, 10, 3)
  ctx.fill()

  ctx.font = titleFont
  ctx.fillStyle = theme.headerText
  ctx.textBaseline = 'top'
  const titleText = String(payload?.title || 'DeepSeek Harness').slice(0, 56)
  ctx.fillText(titleText, leftX + 18, curY - 2)

  ctx.font = metaFont
  ctx.fillStyle = theme.mutedText
  ctx.fillText(payload?.subtitle || 'Obsidian Prism Share Card', leftX + 18, curY + 22)

  curY += headerH - 8
  ctx.fillStyle = theme.divider
  ctx.fillRect(leftX, curY, contentW, 1)
  curY += 16

  // Body lines
  ctx.font = bodyFont
  ctx.fillStyle = theme.bodyText
  for (let i = 0; i < bodyLines.length; i += 1) {
    ctx.fillText(bodyLines[i], leftX, curY)
    curY += lineH
  }

  // Footer
  const footY = padOuter + cardH - footerH + 8
  ctx.fillStyle = theme.divider
  ctx.fillRect(leftX, footY - 12, contentW, 1)
  ctx.font = metaFont
  ctx.fillStyle = theme.mutedText
  ctx.fillText('DeepSeek Harness · Prism Optical' + (pages > 1 ? '   ·   ' + page + ' / ' + pages : ''), leftX, footY)
  const dateStr = new Date().toLocaleDateString()
  const dateW = ctx.measureText(dateStr).width
  ctx.fillText(dateStr, leftX + contentW - dateW, footY)

  ctx.restore()
  return { width: logicalW, height: logicalH, page, pages, layout: lines }
}

function caInsertIntoComposer(doc, text, ctx) {
  if (!doc || !text) return false
  try {
    const session = prismSessionId(ctx)
    const editor = findPrismComposer(doc, session)
    if (editor) {
      editor.focus({ preventScroll: true })
      // Focusing can synchronously switch a session or replace its editor.
      if (prismSessionId(ctx) !== session || findPrismComposer(doc, session) !== editor) return false
      if (String(editor.tagName || '').toUpperCase() === 'TEXTAREA') {
        const cur = String(editor.value || '')
        const next = cur ? `${cur}\n\n${text}` : text
        const proto = typeof HTMLTextAreaElement !== 'undefined' ? HTMLTextAreaElement.prototype : null
        const desc = proto ? Object.getOwnPropertyDescriptor(proto, 'value') : null
        if (desc && typeof desc.set === 'function') desc.set.call(editor, next)
        else editor.value = next
        editor.dispatchEvent(new Event('input', { bubbles: true }))
        return true
      }
      if (typeof doc.execCommand === 'function') {
        // insertText uses the document selection, not the element we found.
        if (!prismComposerHasCaret(doc, editor)) return false
        const ok = doc.execCommand('insertText', false, text)
        if (ok) return true
      }
    }
  } catch { /* ignore */ }
  return false
}

const CA_NON_BODY = '[data-step-process], [data-turn-process], [data-tool], [data-program-call], [data-approval-key], [data-code-block-banner], .op-code-fold-bar, .op-code-fold-btn, button, [role="button"], [hidden], [aria-hidden="true"]'

function caExtractCleanTurnText(turnEl) {
  if (!turnEl || turnEl.closest(CA_NON_BODY)) return ''
  const selector = '.markdown-body, [data-message-bubble]'
  const bodies = turnEl.matches(selector) ? [turnEl] : Array.from(turnEl.querySelectorAll(selector))
  const parts = []
  for (const body of bodies.length ? bodies : [turnEl]) {
    if (body.closest(CA_NON_BODY)) continue
    // A bubble may contain multiple markdown blocks. Read each subtree exactly once.
    if (body !== turnEl && turnEl.contains(body.parentElement?.closest(selector))) continue
    let content = body
    if (body.querySelector(CA_NON_BODY)) {
      content = body.cloneNode(true)
      for (const node of content.querySelectorAll(CA_NON_BODY)) node.remove()
      for (const br of content.querySelectorAll('br')) br.replaceWith('\n')
      for (const block of content.querySelectorAll('p, li, pre, h1, h2, h3, h4, .markdown-body')) block.append('\n')
    }
    const text = String(content.innerText ?? content.textContent ?? '').trim()
    if (text) parts.push(text)
  }
  return parts.join('\n\n')
}

function caQuote(doc, text, ctx) {
  if (!caInsertIntoComposer(doc, text, ctx)) void caCopyText(text)
}

async function caCopyText(text) {
  if (!text) return false
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch { /* ignore */ }
  return false
}

export function createContextAnnotationsController(store, ctx) {
  if (typeof document === 'undefined' || !document.body) {
    return {
      getItems: () => [],
      addItem: () => {},
      clearItems: () => {},
      dispose() {},
    }
  }

  let disposed = false
  let basketExpanded = false
  let filling = false
  let feedback = ''
  let feedbackTimer = 0
  const items = []
  let basketSession = null
  let selPill = null
  let basketEl = null
  let ctxMenuEl = null
  let shareModalEl = null
  let selTimer = 0

  const isEnabled = () => {
    const cfg = store.get()
    return Boolean(cfg.enabled && cfg.contextTools !== false)
  }

  const readBasketSession = () => prismSessionId(ctx) || ''

  const syncBasketSession = () => {
    const next = readBasketSession()
    if (basketSession === null) {
      basketSession = next
      return false
    }
    if (next === basketSession) return false
    basketSession = next
    items.length = 0
    basketExpanded = false
    feedback = ''
    closeSelPill()
    closeCtxMenu()
    closeShareModal()
    removeEl(basketEl)
    basketEl = null
    return true
  }

  const removeEl = (node) => {
    try {
      if (node && node.parentNode) node.parentNode.removeChild(node)
    } catch { /* ignore */ }
  }

  const cancelSelectionTimer = () => {
    if (selTimer) clearTimeout(selTimer)
    selTimer = 0
  }

  const closeSelPill = () => {
    cancelSelectionTimer()
    removeEl(selPill)
    selPill = null
  }

  const closeCtxMenu = () => {
    removeEl(ctxMenuEl)
    ctxMenuEl = null
  }

  const closeShareModal = () => {
    removeEl(shareModalEl)
    shareModalEl = null
  }

  const renderBasket = () => {
    syncBasketSession()
    removeEl(basketEl)
    basketEl = null
    if (disposed || !isEnabled() || (!items.length && !feedback)) return

    const { t } = createTranslator(store.get().language)
    const wrap = document.createElement('div')
    wrap.id = CA_BASKET_ID
    wrap.setAttribute('data-expanded', basketExpanded ? '1' : '0')

    if (basketExpanded) {
      const list = document.createElement('div')
      list.className = 'op-ann-list'
      for (let i = 0; i < items.length; i += 1) {
        const it = items[i]
        const row = document.createElement('div')
        row.className = 'op-ann-row'

        const num = document.createElement('span')
        num.className = 'op-ann-num'
        num.textContent = i < CA_CIRCLED.length ? CA_CIRCLED.charAt(i) : `${i + 1}`

        const body = document.createElement('div')
        body.className = 'op-ann-body'
        const q = document.createElement('div')
        q.className = 'op-ann-quote'
        q.textContent = it.quote.length > 96 ? it.quote.slice(0, 96) + '…' : it.quote
        const n = document.createElement('div')
        n.className = 'op-ann-note'
        n.textContent = it.note
        body.appendChild(q)
        if (it.note) body.appendChild(n)

        const del = document.createElement('button')
        del.type = 'button'
        del.className = 'op-ann-del'
        del.textContent = '×'
        del.addEventListener('click', (ev) => {
          ev.stopPropagation()
          items.splice(i, 1)
          if (items.length === 0) basketExpanded = false
          renderBasket()
        })

        row.appendChild(num)
        row.appendChild(body)
        row.appendChild(del)
        list.appendChild(row)
      }
      wrap.appendChild(list)
    }

    const bar = document.createElement('div')
    bar.className = 'op-ann-bar'

    const toggleBtn = document.createElement('button')
    toggleBtn.type = 'button'
    toggleBtn.className = 'op-ann-toggle'
    toggleBtn.textContent = `${items.length} ${t('annBasketTitle')} ${basketExpanded ? '▾' : '▴'}`
    toggleBtn.addEventListener('click', (ev) => {
      ev.stopPropagation()
      basketExpanded = !basketExpanded
      renderBasket()
    })

    const fillBtn = document.createElement('button')
    fillBtn.type = 'button'
    fillBtn.className = 'op-ann-fill'
    fillBtn.textContent = feedback || t('annFillComposer')
    fillBtn.disabled = filling || !items.length
    fillBtn.setAttribute('aria-live', 'polite')
    fillBtn.addEventListener('click', async (ev) => {
      ev.stopPropagation()
      if (disposed || filling || !isEnabled()) return
      const sent = new Set(items)
      const prompt = formatAnnotationBasketPrompt(items, t('annPromptHeader'))
      if (!prompt) return
      filling = true
      fillBtn.disabled = true
      const inserted = caInsertIntoComposer(document, prompt, ctx)
      const delivered = inserted || await caCopyText(prompt)
      filling = false
      if (disposed) return
      // The basket can be edited while the clipboard permission dialog is open.
      if (delivered) {
        for (let i = items.length - 1; i >= 0; i--) {
          if (sent.has(items[i])) items.splice(i, 1)
        }
        if (!items.length) basketExpanded = false
      }
      clearTimeout(feedbackTimer)
      feedback = inserted ? '' : t(delivered ? 'pulseCopied' : 'annCopyFailed')
      if (feedback) {
        feedbackTimer = setTimeout(() => {
          feedback = ''
          if (!disposed) renderBasket()
        }, 1600)
      }
      renderBasket()
    })

    const clearBtn = document.createElement('button')
    clearBtn.type = 'button'
    clearBtn.className = 'op-ann-clear'
    clearBtn.textContent = t('annClearAll')
    clearBtn.addEventListener('click', (ev) => {
      ev.stopPropagation()
      items.length = 0
      basketExpanded = false
      renderBasket()
    })

    bar.appendChild(toggleBtn)
    bar.appendChild(fillBtn)
    bar.appendChild(clearBtn)
    wrap.appendChild(bar)

    document.body.appendChild(wrap)
    basketEl = wrap
  }

  const addItem = (quote, note = '') => {
    syncBasketSession()
    const cleanQ = String(quote || '')
    if (!cleanQ.trim()) return
    feedback = ''
    items.push({ quote: cleanQ, note: String(note || '').trim() })
    renderBasket()
  }

  const openShareModal = (text, title) => {
    closeShareModal()
    closeSelPill()
    closeCtxMenu()
    if (!text || !text.trim()) return

    const cfg = store.get()
    const { t } = createTranslator(cfg.language)
    const isLightNow = !(document.body && document.body.hasAttribute('data-ds-dark-theme'))
    let themeKey = isLightNow ? 'porcelain' : (cfg.palette === 'warm' ? 'warm' : 'obsidian')

    const backdrop = document.createElement('div')
    backdrop.id = CA_SHARE_MODAL_ID
    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) closeShareModal()
    })

    const dialog = document.createElement('div')
    dialog.className = 'op-share-dialog'
    dialog.setAttribute('role', 'dialog')
    dialog.setAttribute('aria-label', t('shareTitle'))

    const head = document.createElement('div')
    head.className = 'op-share-head'
    const hTitle = document.createElement('span')
    hTitle.className = 'op-share-title'
    hTitle.textContent = t('shareTitle')

    const themeBar = document.createElement('div')
    themeBar.className = 'op-share-themes'

    const closeBtn = document.createElement('button')
    closeBtn.type = 'button'
    closeBtn.className = 'op-share-btn'
    closeBtn.textContent = t('btnClose')
    closeBtn.addEventListener('click', closeShareModal)

    head.appendChild(hTitle)
    head.appendChild(themeBar)
    head.appendChild(closeBtn)

    const previewWrap = document.createElement('div')
    previewWrap.className = 'op-share-preview'
    const cv = document.createElement('canvas')
    cv.className = 'op-share-canvas'
    previewWrap.appendChild(cv)

    const foot = document.createElement('div')
    foot.className = 'op-share-foot'
    const msgEl = document.createElement('span')
    msgEl.className = 'op-share-msg'

    const copyBtn = document.createElement('button')
    copyBtn.type = 'button'
    copyBtn.className = 'op-share-btn is-primary'
    copyBtn.textContent = t('shareCopyPng')
    copyBtn.addEventListener('click', () => {
      try {
        cv.toBlob(async (blob) => {
          if (!blob) { msgEl.textContent = t('shareCopyErr'); return }
          try {
            if (typeof ClipboardItem === 'function' && navigator.clipboard && navigator.clipboard.write) {
              await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
              msgEl.textContent = t('shareCopied')
              return
            }
          } catch { /* fallback message */ }
          msgEl.textContent = t('shareCopyErr')
        }, 'image/png')
      } catch {
        msgEl.textContent = t('shareCopyErr')
      }
    })

    const dlBtn = document.createElement('button')
    dlBtn.type = 'button'
    dlBtn.className = 'op-share-btn'
    dlBtn.textContent = t('shareDownloadPng')
    dlBtn.addEventListener('click', () => {
      try {
        const url = cv.toDataURL('image/png')
        const a = document.createElement('a')
        a.href = url
        a.download = `dsh-prism-share-${Date.now()}-${page}.png`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        msgEl.textContent = t('shareDownloaded')
      } catch { msgEl.textContent = t('shareSaveErr') }
    })

    foot.appendChild(msgEl)
    foot.appendChild(dlBtn)
    foot.appendChild(copyBtn)

    const sessionTitle = String(title || document.title || 'DeepSeek Harness').replace(/\s*[—-]\s*DeepSeek Harness.*$/i, '').trim() || 'DeepSeek Harness'
    let page = 1
    let layout
    const pager = document.createElement('div')
    pager.className = 'op-share-pages'
    const counter = document.createElement('span')
    counter.setAttribute('aria-live', 'polite')
    const pageBtn = (key, step) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'op-share-btn'
      b.textContent = t(key)
      b.addEventListener('click', () => { page += step; repaint() })
      return b
    }
    const prev = pageBtn('prevPage', -1)
    const next = pageBtn('nextPage', 1)
    pager.append(prev, counter, next)
    const repaint = () => {
      const result = renderShareCardToCanvas(cv, { title: sessionTitle, text, page, layout }, themeKey)
      msgEl.textContent = ''
      previewWrap.scrollTop = 0
      layout = result.layout
      if (result.pages > 1) {
        page = result.page
        counter.textContent = page + ' / ' + result.pages
        prev.disabled = page === 1
        next.disabled = page === result.pages
        copyBtn.textContent = t('copyPage')
        dlBtn.textContent = t('savePage')
        if (!pager.isConnected) dialog.insertBefore(pager, foot)
      }
    }

    const themeSpecs = [
      ['obsidian', t('shareThemeObsidian')],
      ['warm', t('shareThemeWarm')],
      ['porcelain', t('shareThemePorcelain')],
    ]
    const themeBtns = []
    for (const [k, lbl] of themeSpecs) {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'op-share-theme-btn'
      b.setAttribute('data-active', themeKey === k ? '1' : '0')
      b.textContent = lbl
      b.addEventListener('click', () => {
        themeKey = k
        for (let i = 0; i < themeBtns.length; i += 1) {
          themeBtns[i].el.setAttribute('data-active', themeBtns[i].key === themeKey ? '1' : '0')
        }
        repaint()
      })
      themeBtns.push({ key: k, el: b })
      themeBar.appendChild(b)
    }

    dialog.appendChild(head)
    dialog.appendChild(previewWrap)
    dialog.appendChild(foot)
    backdrop.appendChild(dialog)
    document.body.appendChild(backdrop)
    shareModalEl = backdrop
    repaint()
  }

  const showSelectionPill = (selectedText, rect) => {
    closeSelPill()
    if (!isEnabled() || !selectedText || !rect) return
    const { t } = createTranslator(store.get().language)

    const pill = document.createElement('div')
    pill.id = CA_SEL_PILL_ID

    const mkBtn = (label, onClick) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'op-sel-btn'
      b.textContent = label
      b.addEventListener('mousedown', (ev) => ev.preventDefault())
      b.addEventListener('click', (ev) => {
        ev.stopPropagation()
        onClick()
      })
      return b
    }

    const actionsRow = document.createElement('div')
    actionsRow.className = 'op-sel-row'

    const openInlineNote = () => {
      while (pill.firstChild) pill.removeChild(pill.firstChild)
      const form = document.createElement('div')
      form.className = 'op-sel-note-form'
      const inp = document.createElement('input')
      inp.type = 'text'
      inp.className = 'op-sel-note-input'
      inp.placeholder = t('annNotePlaceholder')
      const okBtn = document.createElement('button')
      okBtn.type = 'button'
      okBtn.className = 'op-sel-btn is-accent'
      okBtn.textContent = t('annConfirm')
      const commit = () => {
        if (selPill !== pill || !pill.isConnected) return
        closeSelPill()
        addItem(selectedText, inp.value)
      }
      okBtn.addEventListener('click', (ev) => { ev.stopPropagation(); commit() })
      // Let an active IME consume candidate-confirmation keys. The shared
      // guard also covers engines that report the legacy keyCode 229.
      bindPrismSearchKeys(inp, (ev) => {
        if (selPill !== pill || (ev.key !== 'Enter' && ev.key !== 'Escape')) return
        ev.preventDefault()
        ev.stopPropagation()
        if (ev.key === 'Enter') commit()
        else closeSelPill()
      })
      form.appendChild(inp)
      form.appendChild(okBtn)
      pill.appendChild(form)
      // Re-clamp horizontally after expanding into inline note input so it never clips off-screen
      try {
        const vwNow = window.innerWidth || 1280
        const curLeft = parseInt(pill.style.left, 10) || 12
        const estW = Math.max(276, pill.offsetWidth || 276)
        pill.style.left = `${Math.max(12, Math.min(vwNow - estW - 12, curLeft))}px`
      } catch { /* ignore */ }
      inp.focus()
    }

    actionsRow.appendChild(mkBtn(`+ ${t('annAddNote')}`, openInlineNote))
    actionsRow.appendChild(mkBtn(t('annQuickQuote'), () => {
      const quoted = selectedText.split('\n').map((l) => `> ${l}`).join('\n') + '\n\n'
      caQuote(document, quoted, ctx)
      closeSelPill()
    }))
    actionsRow.appendChild(mkBtn(t('annShareCard'), () => openShareModal(selectedText)))
    pill.appendChild(actionsRow)

    document.body.appendChild(pill)
    const vw = window.innerWidth || 1280
    const left = Math.max(12, Math.min(vw - 260, Math.round(rect.left + rect.width / 2 - 110)))
    const top = Math.max(12, Math.round(rect.top - 42))
    pill.style.left = `${left}px`
    pill.style.top = `${top}px`
    selPill = pill
  }

  const showContextMenu = (ev, turnEl, codeEl, selectedText) => {
    closeCtxMenu()
    closeSelPill()
    const { t } = createTranslator(store.get().language)

    const menu = document.createElement('div')
    menu.id = CA_CTX_MENU_ID
    menu.setAttribute('role', 'menu')

    const addEntry = (label, onClick) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'op-ctx-item'
      b.setAttribute('role', 'menuitem')
      b.textContent = label
      b.addEventListener('click', (e) => {
        e.stopPropagation()
        closeCtxMenu()
        onClick()
      })
      menu.appendChild(b)
    }

    if (selectedText) {
      addEntry(t('annCopyText'), () => { void caCopyText(selectedText) })
      addEntry(`+ ${t('annAddNote')}`, () => { addItem(selectedText, '') })
      addEntry(t('annQuickQuote'), () => {
        caQuote(document, selectedText.split('\n').map((l) => `> ${l}`).join('\n') + '\n\n', ctx)
      })
    }
    if (codeEl) {
      addEntry(t('annCopyCode'), () => { void caCopyText(String(codeEl.textContent || '').trim()) })
    }
    const turnText = caExtractCleanTurnText(turnEl)
    if (turnText) {
      addEntry(t('annCopyTurn'), () => { void caCopyText(turnText) })
      addEntry(t('annShareCard'), () => openShareModal(selectedText || turnText))
    }

    if (!menu.firstChild) return false
    document.body.appendChild(menu)
    const vw = window.innerWidth || 1280
    const vh = window.innerHeight || 800
    const x = Math.max(10, Math.min(vw - 196, ev.clientX || 0))
    const y = Math.max(10, Math.min(vh - 210, ev.clientY || 0))
    menu.style.left = `${x}px`
    menu.style.top = `${y}px`
    ctxMenuEl = menu
    return true
  }

  const onMouseUp = (ev) => {
    if (disposed || !isEnabled()) return
    cancelSelectionTimer()
    if (ev.button !== 0 || ctxMenuEl || shareModalEl) return
    if (selPill && selPill.contains(ev.target)) return
    selTimer = setTimeout(() => {
      selTimer = 0
      if (disposed || !isEnabled()) return
      const sel = typeof window !== 'undefined' && window.getSelection ? window.getSelection() : null
      const txt = sel ? String(sel.toString() || '').replace(/^\s+$/, '') : ''
      if (txt.length < 2 || !sel || sel.rangeCount === 0) {
        closeSelPill()
        return
      }
      const anchorNode = sel.anchorNode
      const hostEl = anchorNode && anchorNode.nodeType === 1 ? anchorNode : anchorNode?.parentElement
      if (!hostEl || typeof hostEl.closest !== 'function') {
        closeSelPill()
        return
      }
      if (hostEl.closest('[data-composer-card], textarea, input, #dsh-prism-studio-host, [role="dialog"]')) {
        closeSelPill()
        return
      }
      if (!hostEl.closest(CA_TURN_SEL)) {
        closeSelPill()
        return
      }
      try {
        const rect = sel.getRangeAt(0).getBoundingClientRect()
        if (rect && rect.width > 0) showSelectionPill(txt, rect)
      } catch {
        closeSelPill()
      }
    }, 60)
  }

  const onContextMenu = (ev) => {
    // This includes Shift+right-click and native menus we leave to DSH.
    cancelSelectionTimer()
    if (disposed || !isEnabled() || ev.shiftKey) return
    const target = ev.target
    if (!target || typeof target.closest !== 'function') return
    // Preserve DSH native context menus on composer, interactive controls, tool/thinking cards, and native menu triggers
    if (target.closest(
      '[data-composer-card], textarea, input, a[href], img, video, button, [role="button"], '
      + '[data-context-menu-trigger], [data-tool], [data-program-call], [data-step-process], [data-turn-process], [data-approval-key], '
      + '#dsh-prism-studio-host, [role="dialog"], [role="menu"]'
    )) return
    const turnEl = target.closest(CA_TURN_SEL)
    if (!turnEl) return
    const codeEl = target.closest('pre')
    // A context click need not clear an existing document-wide selection.
    // Only offer selection actions for text in the clicked message.
    const sel = window.getSelection?.()
    let selectedText = ''
    if (sel?.rangeCount === 1 && !sel.isCollapsed) {
      const range = sel.getRangeAt(0)
      if (turnEl.contains(range.commonAncestorContainer) && range.intersectsNode(target)) {
        selectedText = String(sel).replace(/^\s+$/, '')
      }
    }
    if (showContextMenu(ev, turnEl, codeEl, selectedText)) {
      ev.preventDefault()
      ev.stopPropagation()
    }
  }

  const onPointerDown = (ev) => {
    cancelSelectionTimer()
    if (ctxMenuEl && !ctxMenuEl.contains(ev.target)) closeCtxMenu()
    if (selPill && !selPill.contains(ev.target)) closeSelPill()
  }

  const onKeyDown = (ev) => {
    if (ev.key === 'Escape') {
      // Capture runs before the note's composition-aware key handler. Let
      // that handler decide, including when only compositionstart was sent.
      if (ev.defaultPrevented || ev.isComposing || ev.keyCode === 229) return
      if (selPill?.contains(ev.target) && ev.target.matches?.('.op-sel-note-input')) return
      cancelSelectionTimer()
      if (shareModalEl) { ev.preventDefault(); closeShareModal() }
      else if (ctxMenuEl) { ev.preventDefault(); closeCtxMenu() }
      else if (selPill) { ev.preventDefault(); closeSelPill() }
    }
  }

  document.addEventListener('mouseup', onMouseUp, true)
  document.addEventListener('contextmenu', onContextMenu, true)
  document.addEventListener('pointerdown', onPointerDown, true)
  document.addEventListener('keydown', onKeyDown, true)

  let unsubSession = null
  try {
    const mounted = ctx?.sidebarRight?.mounted
    if (typeof mounted?.subscribe === 'function') {
      unsubSession = mounted.subscribe(() => {
        if (syncBasketSession()) renderBasket()
      })
    }
  } catch { /* optional host service */ }

  const unsub = store.subscribe(() => {
    syncBasketSession()
    if (!isEnabled()) {
      closeSelPill()
      closeCtxMenu()
      closeShareModal()
      removeEl(basketEl)
      basketEl = null
    } else {
      renderBasket()
    }
  })

  return {
    getItems: () => { syncBasketSession(); return items.slice() },
    addItem,
    clearItems() {
      items.length = 0
      basketExpanded = false
      renderBasket()
    },
    openShareModal,
    dispose() {
      disposed = true
      clearTimeout(feedbackTimer)
      unsub()
      try { unsubSession?.() } catch { /* optional host service */ }
      document.removeEventListener('mouseup', onMouseUp, true)
      document.removeEventListener('contextmenu', onContextMenu, true)
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown, true)
      closeSelPill()
      closeCtxMenu()
      closeShareModal()
      removeEl(basketEl)
      basketEl = null
    },
  }
}
