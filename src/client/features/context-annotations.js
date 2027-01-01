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
const CA_BTW_DRAWER_ID = 'dsh-prism-btw-drawer'
const CA_TURN_MORE_ATTR = 'data-op-turn-more'
const CA_SVG_NS = 'http://www.w3.org/2000/svg'
const CA_TURN_SEL = '[data-chat-turn], [data-text-interaction-surface], [data-message-bubble], .markdown-body'

function caMakeMoreDotsSvg(doc) {
  const svg = doc.createElementNS(CA_SVG_NS, 'svg')
  svg.setAttribute('width', '15')
  svg.setAttribute('height', '15')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('fill', 'currentColor')
  svg.setAttribute('aria-hidden', 'true')
  for (const cx of [5, 12, 19]) {
    const c = doc.createElementNS(CA_SVG_NS, 'circle')
    c.setAttribute('cx', String(cx))
    c.setAttribute('cy', '12')
    c.setAttribute('r', '1.6')
    svg.appendChild(c)
  }
  return svg
}

function caExtractTextForTurnTail(tailEl) {
  if (!tailEl) return ''
  const turnId = tailEl.getAttribute?.('data-turn-tail')
  if (turnId && typeof document !== 'undefined') {
    const scope = tailEl.closest?.('[data-conversation-scroll], [data-conversation-content]') || document
    const nodes = scope.querySelectorAll?.(`[data-chat-turn="${turnId.replace(/"/g, '\\"')}"]`) || []
    const parts = []
    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i]
      if (n.contains?.(tailEl) || n.matches?.('[data-chat-flow-kind="user"]')) continue
      const txt = caExtractCleanTurnText(n)
      if (txt) parts.push(txt)
    }
    if (parts.length) return parts.join('\n\n')
  }
  let cur = tailEl.previousElementSibling
  for (let i = 0; cur && i < 6; i += 1, cur = cur.previousElementSibling) {
    const txt = caExtractCleanTurnText(cur)
    if (txt) return txt
  }
  return ''
}

export function formatBtwPrompt(quote, question) {
  const q = String(question || '').trim()
  const ref = String(quote || '').trim().slice(0, 320)
  if (!q) return ''
  if (!ref) return `/btw ${q}`
  const quoted = ref.split('\n').slice(0, 4).map((l) => `> ${l}`).join('\n')
  return `/btw ${q}\n\n${quoted}`
}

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

export function computeSelectionPillPosition({
  rect,
  pillWidth = 0,
  pillHeight = 0,
  viewportWidth = 1280,
  viewportHeight = 800,
  nativeBarRect = null,
  margin = 12,
  gap = 6,
} = {}) {
  if (!rect) return { left: margin, top: margin }
  const vw = Number(viewportWidth) > 0 ? Number(viewportWidth) : 1280
  const vh = Number(viewportHeight) > 0 ? Number(viewportHeight) : 800
  const w = Math.max(0, Number(pillWidth) || 0)
  const h = Math.max(0, Number(pillHeight) || 0)
  const rectTop = Number(rect.top) || 0
  const rectLeft = Number(rect.left) || 0
  const rectWidth = Number(rect.width) || 0
  const rectBottom = Number.isFinite(rect.bottom) ? Number(rect.bottom) : rectTop + (Number(rect.height) || 0)

  const clampTop = (y) => Math.round(Math.max(margin, Math.min(y, vh - h - margin)))
  const left = Math.round(Math.max(margin, Math.min(rectLeft + (rectWidth - w) / 2, vw - w - margin)))
  const aboveRaw = rectTop - h - gap
  const belowRaw = rectBottom + gap
  let top = clampTop(aboveRaw >= margin ? aboveRaw : belowRaw)

  const nb = nativeBarRect && Number(nativeBarRect.width) > 0 && Number(nativeBarRect.height) > 0
    ? {
        left: Number(nativeBarRect.left) || 0,
        top: Number(nativeBarRect.top) || 0,
        right: Number.isFinite(nativeBarRect.right)
          ? Number(nativeBarRect.right)
          : (Number(nativeBarRect.left) || 0) + Number(nativeBarRect.width),
        bottom: Number.isFinite(nativeBarRect.bottom)
          ? Number(nativeBarRect.bottom)
          : (Number(nativeBarRect.top) || 0) + Number(nativeBarRect.height),
      }
    : null

  if (nb) {
    const pad = 4
    const overlapsBar = (candTop) => (
      left - pad < nb.right
      && left + w + pad > nb.left
      && candTop - pad < nb.bottom
      && candTop + h + pad > nb.top
    )
    const overlapsSelection = (candTop) => (
      candTop < rectBottom && candTop + h > rectTop
    )
    if (overlapsBar(top)) {
      const candidates = [
        aboveRaw >= margin ? belowRaw : aboveRaw,
        nb.top - h - 8,
        nb.bottom + 8,
      ]
      let picked = null
      // Pass 1: inside viewport and avoids both native bar and selected text
      for (let i = 0; i < candidates.length; i += 1) {
        const raw = candidates[i]
        if (raw < margin || raw + h > vh - margin) continue
        const snapped = Math.round(raw)
        if (!overlapsBar(snapped) && !overlapsSelection(snapped)) {
          picked = snapped
          break
        }
      }
      // Pass 2: inside viewport and avoids native bar
      if (picked === null) {
        for (let i = 0; i < candidates.length; i += 1) {
          const raw = candidates[i]
          if (raw < margin || raw + h > vh - margin) continue
          const snapped = Math.round(raw)
          if (!overlapsBar(snapped)) {
            picked = snapped
            break
          }
        }
      }
      // Pass 3: clamped fallback avoiding native bar
      if (picked === null) {
        for (let i = 0; i < candidates.length; i += 1) {
          const snapped = clampTop(candidates[i])
          if (!overlapsBar(snapped)) {
            picked = snapped
            break
          }
        }
      }
      if (picked !== null) top = picked
    }
  }

  return { left, top }
}

function caReadNativeSelectionBarRect(doc) {
  if (!doc || typeof doc.querySelectorAll !== 'function') return null
  try {
    const bars = doc.querySelectorAll('[data-selection-action-bar]')
    for (let i = 0; i < bars.length; i += 1) {
      const bar = bars[i]
      if (!bar || !bar.isConnected) continue
      if (bar.closest?.('[hidden], [inert], [aria-hidden="true"]')) continue
      const r = bar.getBoundingClientRect?.()
      if (r && r.width > 0 && r.height > 0) return r
    }
  } catch { /* ignore */ }
  return null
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
  let activeTurnMoreBtn = null
  let shareModalEl = null
  let btwDrawerEl = null
  let selTimer = 0
  let selPosRaf = 0

  const isEnabled = () => {
    const cfg = store.get()
    return Boolean(cfg.enabled && cfg.contextTools !== false)
  }

  const readBasketSession = () => prismSessionId(ctx) || ''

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
    if (selPosRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(selPosRaf)
      selPosRaf = 0
    }
    removeEl(selPill)
    selPill = null
  }

  const closeCtxMenu = () => {
    removeEl(ctxMenuEl)
    ctxMenuEl = null
    if (activeTurnMoreBtn) {
      try { activeTurnMoreBtn.setAttribute('aria-expanded', 'false') } catch { /* ignore */ }
      activeTurnMoreBtn = null
    }
  }

  const closeShareModal = () => {
    removeEl(shareModalEl)
    shareModalEl = null
  }

  const closeBtwDrawer = () => {
    removeEl(btwDrawerEl)
    btwDrawerEl = null
    const leftover = document.getElementById(CA_BTW_DRAWER_ID)
    if (leftover && leftover.parentNode) leftover.parentNode.removeChild(leftover)
  }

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
    closeBtwDrawer()
    removeEl(basketEl)
    basketEl = null
    return true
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
        del.setAttribute('aria-label', t('annDeleteItem').replace('{n}', String(i + 1)))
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
      const sessionAtClick = basketSession
      const prompt = formatAnnotationBasketPrompt(items, t('annPromptHeader'))
      if (!prompt) return
      filling = true
      fillBtn.disabled = true
      const inserted = caInsertIntoComposer(document, prompt, ctx)
      const delivered = inserted || await caCopyText(prompt)
      filling = false
      if (disposed || syncBasketSession() || basketSession !== sessionAtClick) return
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

    // Avoid open DSH right sidebar and bottom-right desktop pet if present
    try {
      const vw = window.innerWidth || 0
      const vh = window.innerHeight || 0
      let rightOffset = 18
      if (vw > 0 && vh > 0) {
        const rightSel = '[data-sidebar-right-open]:not([data-sidebar-right-open="false"]):not([data-sidebar-right-open="0"])'
        for (const el of document.querySelectorAll(rightSel)) {
          if (el.getAttribute?.('aria-hidden') === 'true' || el.hasAttribute?.('hidden') || el.hasAttribute?.('inert')) continue
          const r = el.getBoundingClientRect()
          if (r.width > 40 && r.height > 80 && r.left > 0 && r.left < vw) {
            rightOffset = Math.max(rightOffset, Math.round(vw - r.left + 14))
          }
        }
        for (const pet of document.querySelectorAll('#dsh-prism-mascot-stage, [data-dsh-pet], [id*="dsh-pet"]')) {
          const r = pet.getBoundingClientRect()
          if (r.width > 20 && r.height > 20 && r.right >= vw - rightOffset - 160 && r.bottom >= vh - 220) {
            rightOffset = Math.max(rightOffset, Math.round(vw - r.left + 14))
          }
        }
      }
      wrap.style.right = `${Math.min(rightOffset, Math.max(18, Math.round(vw * 0.45)))}px`
    } catch { /* best-effort avoidance */ }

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
    syncBasketSession()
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
    syncBasketSession()
    closeSelPill()
    if (!isEnabled() || !selectedText || !rect) return
    const { t } = createTranslator(store.get().language)

    const pill = document.createElement('div')
    pill.id = CA_SEL_PILL_ID

    // A second row or the note editor changes both dimensions. Let CSS wrap
    // the controls before choosing which side of the selection has room, and
    // avoid overlapping DSH 0.4.0-rc.2's native `[data-selection-action-bar]`.
    const positionPill = () => {
      const pos = computeSelectionPillPosition({
        rect,
        pillWidth: pill.offsetWidth || 0,
        pillHeight: pill.offsetHeight || 0,
        viewportWidth: window.innerWidth || 1280,
        viewportHeight: window.innerHeight || 800,
        nativeBarRect: caReadNativeSelectionBarRect(document),
      })
      pill.style.left = `${pos.left}px`
      pill.style.top = `${pos.top}px`
    }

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
      positionPill()
      inp.focus()
    }

    actionsRow.appendChild(mkBtn(`+ ${t('annAddNote')}`, openInlineNote))
    actionsRow.appendChild(mkBtn(t('annQuickQuote'), () => {
      const quoted = selectedText.split('\n').map((l) => `> ${l}`).join('\n') + '\n\n'
      caQuote(document, quoted, ctx)
      closeSelPill()
    }))
    actionsRow.appendChild(mkBtn('/btw', () => {
      closeSelPill()
      openBtwDrawer(selectedText)
    }))
    actionsRow.appendChild(mkBtn(t('annShareCard'), () => openShareModal(selectedText)))
    pill.appendChild(actionsRow)

    document.body.appendChild(pill)
    positionPill()
    selPill = pill
    if (typeof requestAnimationFrame === 'function') {
      selPosRaf = requestAnimationFrame(() => {
        selPosRaf = 0
        if (!disposed && selPill === pill && pill.isConnected) positionPill()
      })
    }
  }

  const showContextMenu = (ev, turnEl, codeEl, selectedText) => {
    syncBasketSession()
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
      addEntry(t('caBtwAsk'), () => openBtwDrawer(selectedText || turnText.slice(0, 320)))
      addEntry(t('annShareCard'), () => openShareModal(selectedText || turnText))
    }

    if (!menu.firstChild) return false
    document.body.appendChild(menu)
    const vw = window.innerWidth || 1280
    const vh = window.innerHeight || 800
    const x = Math.max(10, Math.min(vw - menu.offsetWidth - 10, ev.clientX || 0))
    const y = Math.max(10, Math.min(vh - menu.offsetHeight - 10, ev.clientY || 0))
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

  let btwHistory = []
  let turnMoreObs = null
  let turnMoreTimer = 0

  const openBtwDrawer = (seedQuote = '') => {
    syncBasketSession()
    closeBtwDrawer()
    closeCtxMenu()
    closeSelPill()
    const { t } = createTranslator(store.get().language)
    const quoteText = String(seedQuote || '').trim().slice(0, 320)

    const drawer = document.createElement('section')
    drawer.id = CA_BTW_DRAWER_ID
    drawer.setAttribute('role', 'dialog')
    drawer.setAttribute('aria-label', t('caBtwTitle'))

    const head = document.createElement('div')
    head.className = 'op-btw-head'
    const title = document.createElement('strong')
    title.className = 'op-btw-title'
    title.textContent = t('caBtwTitle')
    const closeBtn = document.createElement('button')
    closeBtn.type = 'button'
    closeBtn.className = 'op-btw-close'
    closeBtn.textContent = '×'
    closeBtn.setAttribute('aria-label', t('btnClose'))
    closeBtn.addEventListener('click', closeBtwDrawer)
    head.append(title, closeBtn)
    drawer.appendChild(head)

    if (quoteText) {
      const qBox = document.createElement('div')
      qBox.className = 'op-btw-quote'
      qBox.textContent = quoteText
      drawer.appendChild(qBox)
    }

    const input = document.createElement('textarea')
    input.className = 'op-btw-input'
    input.rows = 3
    input.placeholder = t('caBtwPlaceholder')
    drawer.appendChild(input)

    const status = document.createElement('div')
    status.className = 'op-btw-status'
    status.setAttribute('role', 'status')

    const actions = document.createElement('div')
    actions.className = 'op-btw-actions'
    const insertBtn = document.createElement('button')
    insertBtn.type = 'button'
    insertBtn.className = 'op-btw-btn is-primary'
    insertBtn.textContent = t('caBtwInsert')
    const copyBtn = document.createElement('button')
    copyBtn.type = 'button'
    copyBtn.className = 'op-btw-btn'
    copyBtn.textContent = t('caBtwCopy')

    const recordHistory = (question) => {
      if (!question) return
      btwHistory = [question, ...btwHistory.filter((x) => x !== question)].slice(0, 5)
    }

    const submitInsert = async () => {
      const prompt = formatBtwPrompt(quoteText, input.value)
      if (!prompt) return
      recordHistory(input.value.trim())
      if (caInsertIntoComposer(document, prompt, ctx)) {
        closeBtwDrawer()
      } else if (await caCopyText(prompt)) {
        status.textContent = t('pulseCopied')
      }
    }

    insertBtn.addEventListener('click', () => { void submitInsert() })
    copyBtn.addEventListener('click', async () => {
      const prompt = formatBtwPrompt(quoteText, input.value)
      if (!prompt) return
      recordHistory(input.value.trim())
      status.textContent = (await caCopyText(prompt)) ? t('pulseCopied') : t('annCopyFailed')
    })
    bindPrismSearchKeys(input, (ev) => {
      if (ev.key === 'Escape') {
        ev.preventDefault()
        ev.stopPropagation()
        closeBtwDrawer()
      } else if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) {
        ev.preventDefault()
        ev.stopPropagation()
        void submitInsert()
      }
    })
    actions.append(status, copyBtn, insertBtn)
    drawer.appendChild(actions)

    if (btwHistory.length > 0) {
      const hist = document.createElement('div')
      hist.className = 'op-btw-history'
      for (let i = 0; i < btwHistory.length; i += 1) {
        const chip = document.createElement('button')
        chip.type = 'button'
        chip.className = 'op-btw-hist-chip'
        chip.textContent = btwHistory[i]
        chip.addEventListener('click', () => {
          input.value = btwHistory[i]
          input.focus()
        })
        hist.appendChild(chip)
      }
      drawer.appendChild(hist)
    }

    document.body.appendChild(drawer)
    btwDrawerEl = drawer
    input.focus()
  }

  const cleanupTurnMoreButtons = () => {
    if (turnMoreTimer) { clearTimeout(turnMoreTimer); turnMoreTimer = 0 }
    activeTurnMoreBtn = null
    try {
      for (const el of document.querySelectorAll(`[${CA_TURN_MORE_ATTR}="1"]`)) el.remove()
    } catch { /* ignore */ }
  }

  const openTurnMoreMenu = (btn, tailEl) => {
    syncBasketSession()
    const sameBtn = activeTurnMoreBtn === btn && ctxMenuEl && ctxMenuEl.isConnected
    closeCtxMenu()
    closeSelPill()
    if (sameBtn) return
    const turnText = caExtractTextForTurnTail(tailEl)
    if (!turnText) return
    const { t } = createTranslator(store.get().language)

    const menu = document.createElement('div')
    menu.id = CA_CTX_MENU_ID
    menu.setAttribute('role', 'menu')
    menu.setAttribute('data-op-turn-menu', '1')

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

    addEntry(t('annShareCard'), () => openShareModal(turnText))
    addEntry(t('annCopyTurn'), () => { void caCopyText(turnText) })
    addEntry(`+ ${t('annAddNote')}`, () => { addItem(turnText.slice(0, 140), '') })
    addEntry(t('caBtwAsk'), () => openBtwDrawer(turnText.slice(0, 320)))

    document.body.appendChild(menu)
    const ar = btn.getBoundingClientRect ? btn.getBoundingClientRect() : { left: 120, top: 400, bottom: 426 }
    const mr = menu.getBoundingClientRect ? menu.getBoundingClientRect() : { width: 184, height: 156 }
    const vw = window.innerWidth || 1280
    const vh = window.innerHeight || 800
    const mw = mr.width > 0 ? mr.width : 184
    const mh = mr.height > 0 ? mr.height : 156
    const topUp = ar.top - mh - 6
    menu.style.left = `${Math.round(Math.max(10, Math.min(ar.left, vw - mw - 10)))}px`
    menu.style.top = `${Math.round(topUp >= 10 ? topUp : Math.min(vh - mh - 10, ar.bottom + 6))}px`
    ctxMenuEl = menu
    activeTurnMoreBtn = btn
    btn.setAttribute('aria-expanded', 'true')
  }

  const syncTurnMoreButtons = () => {
    turnMoreTimer = 0
    if (disposed || !isEnabled()) {
      cleanupTurnMoreButtons()
      return
    }
    const { t } = createTranslator(store.get().language)
    const rows = document.querySelectorAll('[data-turn-tail] [data-clock="end"]')
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i]
      if (!row || row.querySelector(`[${CA_TURN_MORE_ATTR}="1"]`)) continue
      const tailEl = row.closest('[data-turn-tail]')
      if (!tailEl) continue
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'op-turn-more-btn'
      btn.setAttribute(CA_TURN_MORE_ATTR, '1')
      btn.setAttribute('aria-haspopup', 'menu')
      btn.setAttribute('aria-expanded', 'false')
      btn.setAttribute('aria-label', t('caTurnBarLabel'))
      btn.title = t('caTurnBarLabel')
      btn.appendChild(caMakeMoreDotsSvg(document))
      btn.addEventListener('click', (ev) => {
        ev.preventDefault()
        ev.stopPropagation()
        openTurnMoreMenu(btn, tailEl)
      })
      // Insert inline right after native action buttons, before the usage/timestamp <span>
      let refSpan = null
      for (let c = 0; c < row.children.length; c += 1) {
        if (String(row.children[c]?.tagName || '').toUpperCase() === 'SPAN') {
          refSpan = row.children[c]
          break
        }
      }
      if (refSpan) row.insertBefore(btn, refSpan)
      else row.appendChild(btn)
    }
  }

  const scheduleTurnMoreSync = () => {
    if (disposed || !isEnabled() || turnMoreTimer) return
    turnMoreTimer = setTimeout(syncTurnMoreButtons, 140)
  }

  const syncTurnMoreObserver = () => {
    if (disposed || !isEnabled()) {
      if (turnMoreObs) {
        try { turnMoreObs.disconnect() } catch { /* ignore */ }
        turnMoreObs = null
      }
      cleanupTurnMoreButtons()
      return
    }
    if (!turnMoreObs && typeof MutationObserver === 'function') {
      const target = document.getElementById('root') || document.body
      const isOwnTurnMoreNode = (n) => Boolean(
        n && (n.getAttribute?.(CA_TURN_MORE_ATTR) === '1' || n.closest?.(`[${CA_TURN_MORE_ATTR}="1"]`))
      )
      turnMoreObs = new MutationObserver((records) => {
        if (disposed || turnMoreTimer) return
        for (let i = 0; i < records.length; i += 1) {
          const rec = records[i]
          const tgt = rec?.target
          if (isOwnTurnMoreNode(tgt)) continue
          if (tgt && tgt.nodeType === 1 && (tgt.hasAttribute?.('data-turn-tail') || tgt.getAttribute?.('data-clock') === 'end' || tgt.closest?.('[data-turn-tail]'))) {
            scheduleTurnMoreSync()
            return
          }
          const added = rec?.addedNodes
          if (added) {
            for (let j = 0; j < added.length; j += 1) {
              const n = added[j]
              if (!n || n.nodeType !== 1 || isOwnTurnMoreNode(n)) continue
              if (n.hasAttribute?.('data-turn-tail') || n.getAttribute?.('data-clock') === 'end'
                || (n.childElementCount > 0 && n.querySelector?.('[data-turn-tail], [data-clock="end"]'))) {
                scheduleTurnMoreSync()
                return
              }
            }
          }
        }
      })
      try { turnMoreObs.observe(target, { childList: true, subtree: true }) } catch { /* ignore */ }
    }
    syncTurnMoreButtons()
  }

  const onPointerDown = (ev) => {
    cancelSelectionTimer()
    if (ctxMenuEl && !ctxMenuEl.contains(ev.target) && !(activeTurnMoreBtn && activeTurnMoreBtn.contains(ev.target))) {
      if (activeTurnMoreBtn) {
        activeTurnMoreBtn.setAttribute('aria-expanded', 'false')
        activeTurnMoreBtn = null
      }
      closeCtxMenu()
    }
    if (selPill && !selPill.contains(ev.target)) closeSelPill()
  }

  const onKeyDown = (ev) => {
    if (ev.key === 'Escape') {
      // Capture runs before the note's composition-aware key handler. Let
      // that handler decide, including when only compositionstart was sent.
      if (ev.defaultPrevented || ev.isComposing || ev.keyCode === 229) return
      if (selPill?.contains(ev.target) && ev.target.matches?.('.op-sel-note-input')) return
      if (btwDrawerEl?.contains(ev.target) && ev.target.matches?.('.op-btw-input')) return
      cancelSelectionTimer()
      if (shareModalEl) { ev.preventDefault(); closeShareModal() }
      else if (btwDrawerEl) { ev.preventDefault(); closeBtwDrawer() }
      else if (ctxMenuEl) {
        ev.preventDefault()
        if (activeTurnMoreBtn) {
          activeTurnMoreBtn.setAttribute('aria-expanded', 'false')
          activeTurnMoreBtn = null
        }
        closeCtxMenu()
      }
      else if (selPill) { ev.preventDefault(); closeSelPill() }
    }
  }

  document.addEventListener('mouseup', onMouseUp, true)
  document.addEventListener('contextmenu', onContextMenu, true)
  document.addEventListener('pointerdown', onPointerDown, true)
  document.addEventListener('keydown', onKeyDown, true)
  syncBasketSession()
  syncTurnMoreObserver()

  const sessionUnsubs = []
  const onHostSessionChange = () => {
    if (syncBasketSession()) renderBasket()
  }
  try {
    const sidebar = typeof ctx?.get === 'function' ? ctx.get('sidebarRight') : ctx?.sidebarRight
    const mounted = sidebar?.mounted
    if (typeof mounted?.subscribe === 'function') {
      const u = mounted.subscribe(onHostSessionChange)
      if (typeof u === 'function') sessionUnsubs.push(u)
    }
  } catch { /* optional host service */ }
  try {
    const sessions = typeof ctx?.get === 'function' ? ctx.get('sessions') : ctx?.sessions
    const active = sessions?.active
    if (typeof active?.subscribe === 'function') {
      const u = active.subscribe(onHostSessionChange)
      if (typeof u === 'function') sessionUnsubs.push(u)
    }
  } catch { /* optional host service */ }

  const unsub = store.subscribe(() => {
    syncBasketSession()
    syncTurnMoreObserver()
    if (!isEnabled()) {
      closeSelPill()
      closeCtxMenu()
      closeShareModal()
      closeBtwDrawer()
      cleanupTurnMoreButtons()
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
    openBtwDrawer,
    dispose() {
      disposed = true
      clearTimeout(feedbackTimer)
      unsub()
      while (sessionUnsubs.length > 0) {
        const fn = sessionUnsubs.pop()
        try { fn() } catch { /* optional host service */ }
      }
      if (turnMoreObs) {
        try { turnMoreObs.disconnect() } catch { /* ignore */ }
        turnMoreObs = null
      }
      document.removeEventListener('mouseup', onMouseUp, true)
      document.removeEventListener('contextmenu', onContextMenu, true)
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown, true)
      closeSelPill()
      closeCtxMenu()
      closeShareModal()
      closeBtwDrawer()
      cleanupTurnMoreButtons()
      removeEl(basketEl)
      basketEl = null
    },
  }
}
