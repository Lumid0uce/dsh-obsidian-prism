/**
 * Antigravity / Obsidian Prism Left Turn Minimap Rail & Floating Outline Popover (`turn-rail.js`)
 *
 * Faithful community port of upstream RMvdesi/obsidian-prism:
 *   - `host-workbench-enhancer.js` (`syncNavRails`, `ensOlPop`, `foldHistoricalSteps`, `pSonar`)
 *   - `style.css` (`[data-testid="conversation-navigator"]` vertical glowing capsule dots +
 *     `.ag-cs-nav-outline-trigger` top-left `☰` button + `.ag-cs-nav-outline-popover`)
 *
 * Adapts cleanly to DSH 0.4.0's native `TurnNavigator` (`nav[class*="_frame"]` inside
 * `[data-conversation-scroll]`), zero React DOM moves, pure DOM construction,
 * IME-safe search filtering, and 100% lossless teardown on disable/dispose.
 */
import { createTranslator } from '../../shared/i18n.js'
import { bindPrismSearchKeys } from './search-keys.js'
import { loadedQuestions } from './turn-outline.js'
import { prismMotionQuery, prismMotionReduced } from './motion-engine.js'

const TR_RAIL_ATTR = 'data-op-turn-rail'
const TR_SPACED_ATTR = 'data-op-turn-rail-spaced'
const TR_SLOT_ATTR = 'data-op-turn-rail-slot'
const TR_OWNED_ATTR = 'data-op-nav-owned'
const TR_SONAR_ATTR = 'data-op-nav-sonar'
const TR_HIDE_DELAY_MS = 220
const TR_SONAR_MS = 1100
const TR_MIN_TURNS = 2
const TR_SPACED_MAX_TURNS = 20
const TR_SPACED_PITCH_PX = 16

export function trFindNativeTurnRails(doc) {
  if (!doc || typeof doc.querySelectorAll !== 'function') return []
  const navs = doc.querySelectorAll('[data-conversation-scroll] nav')
  const out = []
  for (let i = 0; i < navs.length; i += 1) {
    const nav = navs[i]
    if (!nav || nav.closest?.('[hidden], [inert], [aria-hidden="true"], [data-conversation-variant="embedded"]')) continue
    if (nav.querySelector?.('button[data-index]')) out.push(nav)
  }
  return out
}

export function trCollectOutlineItems(doc, railNav = null) {
  const scope = railNav?.closest?.('[data-conversation-scroll]') || doc
  const qs = loadedQuestions(scope)
  let activeIdx = qs.length - 1
  if (railNav) {
    const marks = railNav.querySelectorAll?.('button[data-index]') || []
    let activeMarkIndex = -1
    for (let i = 0; i < marks.length; i += 1) {
      if (marks[i].getAttribute?.('aria-current') === 'true') {
        activeMarkIndex = Number(marks[i].getAttribute?.('data-index'))
        break
      }
    }
    if (activeMarkIndex >= 0 && marks.length === qs.length && activeMarkIndex < qs.length) {
      activeIdx = activeMarkIndex
    } else if (qs.length > 0 && typeof scope.getBoundingClientRect === 'function') {
      const vr = scope.getBoundingClientRect()
      const midY = vr && vr.height > 0 ? vr.top + vr.height * 0.35 : 240
      for (let i = 0; i < qs.length; i += 1) {
        const r = qs[i].target?.getBoundingClientRect?.()
        if (r) {
          if (r.top <= midY) activeIdx = i
          else break
        }
      }
    }
  }
  const totalFromMarks = railNav ? (railNav.querySelectorAll?.('button[data-index]')?.length || 0) : 0
  const totalTurns = Math.max(totalFromMarks, qs.length)
  const startNum = Math.max(1, totalTurns - qs.length + 1)
  return {
    totalTurns,
    items: qs.map((q, i) => ({
      turnNum: startNum + i,
      text: q.prompt.length > 68 ? `${q.prompt.slice(0, 66)}…` : q.prompt,
      target: q.target,
      active: i === activeIdx,
    })),
  }
}

/**
 * Collapses expanded historical thinking/step triggers (excluding the latest turn)
 * mirroring upstream `foldHistoricalSteps()`.
 */
export function trFoldHistoricalSteps(scope) {
  if (!scope || typeof scope.querySelectorAll !== 'function') return 0
  const turns = scope.querySelectorAll('[data-chat-turn]:not([data-chat-flow-kind="user"])')
  const lastTurn = turns.length > 1 ? turns[turns.length - 1] : null
  const triggers = scope.querySelectorAll(
    '[data-turn-trigger][aria-expanded="true"], [data-step-process] button[aria-expanded="true"], [data-variant="think"] button[aria-expanded="true"]'
  )
  let folded = 0
  for (let i = 0; i < triggers.length; i += 1) {
    const btn = triggers[i]
    if (!btn || btn.getAttribute?.('aria-expanded') !== 'true') continue
    if (lastTurn && lastTurn.contains?.(btn)) continue
    if (!lastTurn && i === triggers.length - 1) continue
    try {
      btn.click?.()
      folded += 1
    } catch { /* ignore */ }
  }
  return folded
}

export function trShouldUseSpacedPitch(rail, win = null) {
  if (!rail || typeof rail.querySelectorAll !== 'function') return false
  const marks = rail.querySelectorAll('button[data-index]')
  if (!marks || marks.length < TR_MIN_TURNS || marks.length > TR_SPACED_MAX_TURNS) return false
  if (marks[0]?.getAttribute?.('data-index') !== '0') return false
  if (Number(marks[marks.length - 1]?.getAttribute?.('data-index')) !== marks.length - 1) return false
  const marksBox = marks[0]?.parentElement
  const inlineH = parseFloat(marksBox?.style?.height || '')
  const totalTurns = Number.isFinite(inlineH) && inlineH > 0
    ? Math.max(marks.length, Math.round((inlineH - 2) / 10))
    : marks.length
  if (totalTurns !== marks.length || totalTurns > TR_SPACED_MAX_TURNS) return false
  const scrollEl = rail.closest?.('[data-conversation-scroll]')
  const vpH = scrollEl?.getBoundingClientRect?.()?.height || win?.innerHeight || 800
  const availH = Math.min(400, Math.max(0, (vpH - 180) * 0.84 - 24))
  const maxFit = Math.floor((availH - 6) / TR_SPACED_PITCH_PX)
  return totalTurns <= Math.min(TR_SPACED_MAX_TURNS, maxFit)
}

export function createTurnRailController(store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  const win = options.window || (typeof window !== 'undefined' ? window : globalThis)
  if (!doc?.querySelectorAll || !doc?.createElement) {
    return { sync() {}, dispose() {}, getDebugState: () => ({ destroyed: false, rails: 0, open: false }) }
  }

  let destroyed = false
  let observer = null
  let observing = false
  let scanTimer = 0
  let hideTimer = 0
  let foldFeedbackTimer = 0
  let activeRail = null
  let activeSlot = null
  let triggerBtn = null
  let popoverEl = null
  let titleEl = null
  let foldBtnEl = null
  let searchEl = null
  let listEl = null
  let queryText = ''
  let isOpen = false
  let lastSig = ''
  const taggedRails = new Set()
  const taggedSlots = new Set()
  const sonarTimers = new Set()
  let spacedCache = new WeakMap()

  const isEnabled = () => {
    const cfg = store?.get?.()
    return Boolean(cfg && cfg.enabled !== false && cfg.navRail !== false)
  }

  const tr = () => createTranslator(store?.get?.().language || 'auto').t

  const clearHideTimer = () => {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0 }
  }

  const pulseSonar = (target) => {
    if (!target || typeof target.setAttribute !== 'function') return
    target.setAttribute(TR_SONAR_ATTR, '1')
    const tid = setTimeout(() => {
      sonarTimers.delete(tid)
      if (!destroyed && target.isConnected !== false) {
        try { target.removeAttribute(TR_SONAR_ATTR) } catch { /* ignore */ }
      }
    }, TR_SONAR_MS)
    sonarTimers.add(tid)
  }

  const scrollToTurn = (target) => {
    if (!target || target.isConnected === false) return
    const behavior = prismMotionReduced(store?.get?.(), prismMotionQuery(win)) ? 'instant' : 'smooth'
    const scroller = target.closest?.('[data-conversation-scroll]')
    const trRect = target.getBoundingClientRect?.()
    const srRect = scroller?.getBoundingClientRect?.()
    if (scroller && trRect && srRect && srRect.height > 0) {
      const top = Math.max(0, Math.round((scroller.scrollTop || 0) + (trRect.top - srRect.top) - 18))
      if (typeof scroller.scrollTo === 'function') scroller.scrollTo({ top, behavior })
      else scroller.scrollTop = top
    } else {
      target.scrollIntoView?.({ block: 'start', behavior })
    }
    pulseSonar(target)
  }

  const closePopover = () => {
    clearHideTimer()
    isOpen = false
    if (popoverEl) {
      popoverEl.removeAttribute('data-open')
      popoverEl.hidden = true
    }
    if (triggerBtn) triggerBtn.setAttribute('aria-expanded', 'false')
  }

  const scheduleHide = () => {
    clearHideTimer()
    hideTimer = setTimeout(() => {
      hideTimer = 0
      closePopover()
    }, TR_HIDE_DELAY_MS)
  }

  const renderList = (force = false) => {
    if (!listEl || !titleEl) return
    const t = tr()
    const model = trCollectOutlineItems(doc, activeRail)
    const q = queryText.trim().toLowerCase()
    const sig = `${store?.get?.().language || 'auto'}|${model.totalTurns}|${q}|${model.items.map((x) => `${x.turnNum}:${x.active ? 1 : 0}:${x.text}`).join('\x1f')}`
    if (!force && sig === lastSig && listEl.firstChild) return
    lastSig = sig

    titleEl.textContent = t('navRailOutlineTitle').replace('{n}', String(model.totalTurns))
    while (listEl.firstChild) listEl.removeChild(listEl.firstChild)

    let count = 0
    for (let i = 0; i < model.items.length; i += 1) {
      const it = model.items[i]
      const numStr = `#${it.turnNum}`
      if (q && !it.text.toLowerCase().includes(q) && !numStr.includes(q)) continue
      const row = doc.createElement('button')
      row.type = 'button'
      row.className = 'op-nav-outline-item'
      if (it.active) row.setAttribute('data-active', '1')
      const num = doc.createElement('span')
      num.className = 'op-nav-outline-num'
      num.textContent = numStr
      const txt = doc.createElement('span')
      txt.className = 'op-nav-outline-text'
      txt.textContent = it.text
      row.append(num, txt)
      row.addEventListener('click', (ev) => {
        ev.preventDefault()
        ev.stopPropagation()
        scrollToTurn(it.target)
      })
      listEl.appendChild(row)
      count += 1
    }

    if (!count) {
      const empty = doc.createElement('div')
      empty.className = 'op-nav-outline-empty'
      empty.textContent = t('outlineEmpty')
      listEl.appendChild(empty)
    }
  }

  const positionPopover = () => {
    if (!popoverEl || !triggerBtn) return
    const rect = triggerBtn.getBoundingClientRect?.()
    if (!rect || rect.width <= 0) return
    const vw = win?.innerWidth || 1280
    const vh = win?.innerHeight || 800
    const left = Math.max(12, Math.min(vw - popoverEl.offsetWidth - 12, Math.round(rect.right + 8)))
    const top = Math.max(48, Math.min(vh - popoverEl.offsetHeight - 12, Math.round(rect.top)))
    popoverEl.style.left = `${left}px`
    popoverEl.style.top = `${top}px`
  }

  const ensurePopover = () => {
    if (popoverEl && popoverEl.isConnected) return popoverEl
    const t = tr()
    const pop = doc.createElement('div')
    pop.className = 'op-nav-outline-popover'
    pop.setAttribute(TR_OWNED_ATTR, '1')
    pop.setAttribute('role', 'region')
    pop.setAttribute('aria-label', t('navRailOutlineBtn'))
    pop.hidden = true

    const head = doc.createElement('div')
    head.className = 'op-nav-outline-head'
    const title = doc.createElement('span')
    title.className = 'op-nav-outline-title'
    const foldBtn = doc.createElement('button')
    foldBtn.type = 'button'
    foldBtn.className = 'op-nav-fold-steps-btn'
    foldBtn.textContent = t('navRailFoldSteps')
    foldBtn.addEventListener('click', (ev) => {
      ev.preventDefault()
      ev.stopPropagation()
      const scope = activeRail?.closest?.('[data-conversation-scroll]') || doc
      const n = trFoldHistoricalSteps(scope)
      const loc = tr()
      foldBtn.textContent = n > 0
        ? loc('navRailFoldedFeedback').replace('{n}', String(n))
        : loc('navRailAllClean')
      if (foldFeedbackTimer) clearTimeout(foldFeedbackTimer)
      foldFeedbackTimer = setTimeout(() => {
        foldFeedbackTimer = 0
        if (!destroyed && foldBtn.isConnected) foldBtn.textContent = tr()('navRailFoldSteps')
      }, 1200)
    })
    head.append(title, foldBtn)

    const searchWrap = doc.createElement('div')
    searchWrap.className = 'op-nav-outline-search-wrap'
    const search = doc.createElement('input')
    search.type = 'search'
    search.className = 'op-nav-outline-search'
    search.placeholder = t('navRailSearchPlaceholder')
    search.setAttribute('aria-label', search.placeholder)
    search.addEventListener('input', () => {
      queryText = String(search.value || '')
      renderList(true)
    })
    bindPrismSearchKeys(search, (ev) => {
      if (ev.key === 'Escape') {
        ev.preventDefault()
        ev.stopPropagation()
        closePopover()
      } else if (ev.key === 'Enter') {
        ev.preventDefault()
        ev.stopPropagation()
        listEl?.querySelector?.('.op-nav-outline-item')?.click?.()
      }
    })
    searchWrap.appendChild(search)

    const list = doc.createElement('div')
    list.className = 'op-nav-outline-list'

    pop.append(head, searchWrap, list)
    pop.addEventListener('pointerenter', clearHideTimer)
    pop.addEventListener('pointerleave', (ev) => {
      if (doc.activeElement === search) return
      const rel = ev?.relatedTarget
      if (rel && triggerBtn && (rel === triggerBtn || triggerBtn.contains?.(rel))) return
      scheduleHide()
    })

    doc.body?.appendChild?.(pop)
    popoverEl = pop
    titleEl = title
    foldBtnEl = foldBtn
    searchEl = search
    listEl = list
    return pop
  }

  const openPopover = () => {
    if (destroyed || !isEnabled() || !triggerBtn) return false
    clearHideTimer()
    const pop = ensurePopover()
    if (!pop) return false
    const t = tr()
    if (searchEl) {
      searchEl.placeholder = t('navRailSearchPlaceholder')
      searchEl.setAttribute('aria-label', searchEl.placeholder)
    }
    if (foldBtnEl && !foldFeedbackTimer) foldBtnEl.textContent = t('navRailFoldSteps')
    renderList(true)
    pop.hidden = false
    positionPopover()
    pop.setAttribute('data-open', '1')
    triggerBtn.setAttribute('aria-expanded', 'true')
    isOpen = true
    return true
  }

  const unmountTrigger = () => {
    if (triggerBtn && triggerBtn.parentNode) triggerBtn.parentNode.removeChild(triggerBtn)
    triggerBtn = null
  }

  const cleanup = () => {
    closePopover()
    unmountTrigger()
    if (popoverEl && popoverEl.parentNode) popoverEl.parentNode.removeChild(popoverEl)
    popoverEl = null
    titleEl = null
    foldBtnEl = null
    searchEl = null
    listEl = null
    queryText = ''
    activeRail = null
    activeSlot = null
    lastSig = ''
    for (const r of taggedRails) {
      try {
        r.removeAttribute(TR_RAIL_ATTR)
        r.removeAttribute(TR_SPACED_ATTR)
      } catch { /* detached */ }
    }
    for (const s of taggedSlots) { try { s.removeAttribute(TR_SLOT_ATTR) } catch { /* detached */ } }
    taggedRails.clear()
    taggedSlots.clear()
    try {
      for (const el of doc.querySelectorAll(`[${TR_OWNED_ATTR}="1"]`)) el.remove()
      for (const el of doc.querySelectorAll(`[${TR_SONAR_ATTR}="1"]`)) el.removeAttribute(TR_SONAR_ATTR)
    } catch { /* ignore */ }
  }

  const syncNow = () => {
    scanTimer = 0
    if (destroyed) return
    if (!isEnabled()) {
      stopObserving()
      cleanup()
      return
    }
    startObserving()

    const rails = trFindNativeTurnRails(doc)
    const liveRails = new Set(rails)
    const liveSlots = new Set()

    for (let i = 0; i < rails.length; i += 1) {
      const rail = rails[i]
      if (rail.getAttribute?.(TR_RAIL_ATTR) !== '1') rail.setAttribute(TR_RAIL_ATTR, '1')
      const winH = win?.innerHeight || 800
      const marks = rail.querySelectorAll?.('button[data-index]')
      const markCount = marks?.length || 0
      const firstIdx = markCount > 0 ? (marks[0].getAttribute?.('data-index') || '') : ''
      const lastIdx = markCount > 0 ? (marks[markCount - 1].getAttribute?.('data-index') || '') : ''
      const marksBoxH = marks?.[0]?.parentElement?.style?.height || ''
      const scrollEl = rail.closest?.('[data-conversation-scroll]')
      const vpH = Math.round(scrollEl?.clientHeight || winH)
      const cachedSp = spacedCache.get(rail)
      let spaced
      if (
        cachedSp
        && cachedSp.markCount === markCount
        && cachedSp.firstIdx === firstIdx
        && cachedSp.lastIdx === lastIdx
        && cachedSp.marksBoxH === marksBoxH
        && cachedSp.vpH === vpH
      ) {
        spaced = cachedSp.spaced
      } else {
        spaced = trShouldUseSpacedPitch(rail, win)
        spacedCache.set(rail, { markCount, firstIdx, lastIdx, marksBoxH, vpH, spaced })
      }
      if (spaced) {
        if (rail.getAttribute?.(TR_SPACED_ATTR) !== '1') rail.setAttribute(TR_SPACED_ATTR, '1')
      } else if (rail.hasAttribute?.(TR_SPACED_ATTR)) {
        rail.removeAttribute(TR_SPACED_ATTR)
      }
      taggedRails.add(rail)
      const slot = rail.parentElement
      if (slot) {
        if (slot.getAttribute?.(TR_SLOT_ATTR) !== '1') slot.setAttribute(TR_SLOT_ATTR, '1')
        taggedSlots.add(slot)
        liveSlots.add(slot)
      }
    }
    for (const old of [...taggedRails]) {
      if (!liveRails.has(old)) {
        try {
          old.removeAttribute(TR_RAIL_ATTR)
          old.removeAttribute(TR_SPACED_ATTR)
        } catch { /* detached */ }
        taggedRails.delete(old)
      }
    }
    for (const old of [...taggedSlots]) {
      if (!liveSlots.has(old)) {
        try { old.removeAttribute(TR_SLOT_ATTR) } catch { /* detached */ }
        taggedSlots.delete(old)
      }
    }

    const primaryRail = rails[0] || null
    const primarySlot = primaryRail?.parentElement || null
    const turnCount = primaryRail ? (primaryRail.querySelectorAll?.('button[data-index]')?.length || 0) : 0
    const isHero = Boolean(primaryRail?.closest?.('[data-phase="hero"], [data-content-phase="hero"]'))

    if (!primaryRail || !primarySlot || turnCount < TR_MIN_TURNS || isHero) {
      closePopover()
      unmountTrigger()
      activeRail = null
      activeSlot = null
      return
    }

    activeRail = primaryRail
    activeSlot = primarySlot

    if (!triggerBtn || triggerBtn.parentElement !== primarySlot) {
      unmountTrigger()
      const btn = doc.createElement('button')
      btn.type = 'button'
      btn.className = 'op-nav-outline-trigger'
      btn.setAttribute(TR_OWNED_ATTR, '1')
      btn.setAttribute('aria-haspopup', 'region')
      btn.setAttribute('aria-expanded', 'false')
      btn.setAttribute('aria-label', tr()('navRailOutlineBtn'))
      btn.title = tr()('navRailOutlineBtn')
      btn.textContent = '☰'
      btn.addEventListener('pointerenter', () => { openPopover() }, { passive: true })
      btn.addEventListener('pointerleave', (ev) => {
        const rel = ev?.relatedTarget
        if (rel && popoverEl && (rel === popoverEl || popoverEl.contains?.(rel))) return
        scheduleHide()
      }, { passive: true })
      btn.addEventListener('click', (ev) => {
        ev.preventDefault()
        ev.stopPropagation()
        if (isOpen) closePopover()
        else openPopover()
      })
      primarySlot.appendChild(btn)
      triggerBtn = btn
    } else {
      const lbl = tr()('navRailOutlineBtn')
      triggerBtn.setAttribute('aria-label', lbl)
      triggerBtn.title = lbl
    }

    if (isOpen) {
      renderList(false)
      positionPopover()
    }
  }

  const scheduleSync = () => {
    if (destroyed || !isEnabled()) return
    if (!scanTimer) scanTimer = setTimeout(syncNow, 120)
  }

  const stopObserving = () => {
    if (scanTimer) { clearTimeout(scanTimer); scanTimer = 0 }
    if (observer && observing) {
      try { observer.disconnect() } catch { /* ignore */ }
      observing = false
    }
  }

  const startObserving = () => {
    if (destroyed || observing || typeof MutationObserver !== 'function') return
    const target = doc.getElementById?.('root') || doc.body
    if (!target) return
    try {
      if (!observer) {
        const RAIL_Q_SEL = 'nav, button[data-index], [data-chat-turn], [data-user-message], [data-message-role="user"], [data-role="user"], [data-chat-flow-kind="user"], [data-message-bubble]'
        const isRailRelevantNode = (n) => {
          if (!n || n.nodeType !== 1) return false
          if (n === triggerBtn || n.tagName === 'NAV' || n.hasAttribute?.('data-index')
            || n.hasAttribute?.('data-chat-turn') || n.hasAttribute?.('data-user-message')
            || n.hasAttribute?.('data-conversation-scroll') || n.getAttribute?.('data-chat-flow-kind') === 'user'
            || n.getAttribute?.('data-message-role') === 'user' || n.getAttribute?.('data-role') === 'user'
            || n.hasAttribute?.('data-message-bubble')) return true
          return n.childElementCount > 0 && Boolean(n.querySelector?.(RAIL_Q_SEL))
        }
        observer = new MutationObserver((records) => {
          if (destroyed || scanTimer) return
          if (triggerBtn && !triggerBtn.isConnected) {
            scheduleSync()
            return
          }
          for (let i = 0; i < records.length; i += 1) {
            const rec = records[i]
            const t = rec?.target
            if (t?.getAttribute?.(TR_OWNED_ATTR) === '1' || t?.closest?.(`[${TR_OWNED_ATTR}="1"]`)) continue
            if (rec.type === 'attributes') {
              scheduleSync()
              return
            }
            if (t && t.nodeType === 1 && (t.tagName === 'NAV' || t.closest?.('nav'))) {
              scheduleSync()
              return
            }
            const added = rec.addedNodes
            if (added) {
              for (let j = 0; j < added.length; j += 1) {
                if (isRailRelevantNode(added[j])) { scheduleSync(); return }
              }
            }
            const removed = rec.removedNodes
            if (removed) {
              for (let j = 0; j < removed.length; j += 1) {
                if (isRailRelevantNode(removed[j])) { scheduleSync(); return }
              }
            }
          }
        })
      }
      observer.observe(target, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-current'] })
      observing = true
    } catch { observer = null; observing = false }
  }

  const onPointerDown = (ev) => {
    if (!isOpen) return
    const t = ev?.target
    if (t && ((popoverEl && popoverEl.contains?.(t)) || (triggerBtn && triggerBtn.contains?.(t)))) return
    closePopover()
  }

  const onResize = () => {
    spacedCache = new WeakMap()
    if (isOpen) positionPopover()
    scheduleSync()
  }

  doc.addEventListener?.('pointerdown', onPointerDown, true)
  win?.addEventListener?.('resize', onResize, { passive: true })

  const unsub = store?.subscribe?.(() => {
    lastSig = ''
    syncNow()
  })
  syncNow()

  return {
    sync: syncNow,
    open: openPopover,
    close: closePopover,
    dispose() {
      if (destroyed) return
      destroyed = true
      stopObserving()
      clearHideTimer()
      if (foldFeedbackTimer) { clearTimeout(foldFeedbackTimer); foldFeedbackTimer = 0 }
      for (const tid of sonarTimers) clearTimeout(tid)
      sonarTimers.clear()
      doc.removeEventListener?.('pointerdown', onPointerDown, true)
      win?.removeEventListener?.('resize', onResize)
      try { unsub?.() } catch { /* ignore */ }
      observer = null
      cleanup()
    },
    getDebugState: () => ({ destroyed, observing, rails: taggedRails.size, open: isOpen }),
  }
}
