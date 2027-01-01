/**
 * Faithful Home Minimalist Gallery Plaque (`#dsh-prism-wp-plaque`)
 *
 * Direct community port of upstream RMvdesi/obsidian-prism:
 *   `vendor/wallpaper/home-plaque.js`
 *
 * Displays on DSH's blank Hero screen whenever a wallpaper (built-in procedural
 * world OR local uploaded image/video) is active:
 *   - Artwork title (`黑曜焦散` / `晴昼百叶` / `液态云母` / local file name)
 *   - Tone & mood badge (`钴蓝 · 静谧暗夜` / `琥珀 · 晴昼画册` etc.)
 *   - 4 clickable accent swatch dots to tint the live wallpaper Mica accent
 *   - `按住透视` (Hold to Peek — temporarily enters admire mode while held)
 *   - `隐藏铭牌` (Hide Plaque — persists `wallpaperHomePlaque: false`)
 */
import { createTranslator } from '../../shared/i18n.js'
import { WP_BUILTIN_WORLDS, wpResolveBuiltinWorldId } from './wallpaper-procedural.js'

export const WP_PLAQUE_ID = 'dsh-prism-wp-plaque'

function wpPlqTitle(meta, builtinId, t) {
  const b = wpResolveBuiltinWorldId(builtinId)
  if (b === 'obsidian-caustics') return t('wpBuiltinCaustics')
  if (b === 'daylight-blinds') return t('wpBuiltinDaylight')
  if (b === 'liquid-mica') return t('wpBuiltinMica')
  if (meta && meta.name) {
    return String(meta.name).replace(/\.[a-z0-9]{2,5}$/i, '').trim().slice(0, 26) || t('wpPlaqueUntitled')
  }
  return t('wpPlaqueUntitled')
}

const WP_TONE_I18N_KEYS = Object.freeze({
  crimson: 'wpToneCrimson',
  cobalt: 'wpToneCobalt',
  emerald: 'wpToneEmerald',
  amber: 'wpToneAmber',
  violet: 'wpToneViolet',
  cyan: 'wpToneCyan',
  rose: 'wpToneRose',
  silver: 'wpToneSilver',
})

const WP_ARCH_I18N_KEYS = Object.freeze({
  'anime-vibrant': 'wpArchAnime',
  'dark-neon': 'wpArchNeon',
  'bright-scenic': 'wpArchScenic',
  'minimal-editorial': 'wpArchEditorial',
})

function wpPlqSwatches(builtinId, optics, customAccent) {
  if (optics && Array.isArray(optics.swatches) && optics.swatches.length > 0) {
    return optics.swatches.slice(0, 4).map((s) => s.hex || '#669DF6')
  }
  const b = wpResolveBuiltinWorldId(builtinId)
  const hit = WP_BUILTIN_WORLDS.find((w) => w.id === b)
  if (hit) return hit.swatches
  return [customAccent || '#669DF6', '#9B72CB', '#58C4F6', '#D97757']
}

function wpPlqBadge(optics, isDark, t) {
  if (optics && optics.toneKey && optics.archetype) {
    const toneKey = WP_TONE_I18N_KEYS[optics.toneKey]
    const archKey = WP_ARCH_I18N_KEYS[optics.archetype]
    if (toneKey && archKey) return `${t(toneKey)} · ${t(archKey)}`
  }
  return isDark ? t('wpPlaqueBadgeDark') : t('wpPlaqueBadgeLight')
}

export function createHomePlaqueController(store, wallpaperSvc) {
  if (typeof document === 'undefined' || !document.body) {
    return { sync() {}, dispose() {} }
  }

  let disposed = false
  let plaqueEl = null
  let selectedSwatch = 0
  let lastSig = ''
  let mutObs = null
  let rafId = 0
  let peeking = false
  let peekKeyActive = null
  let peekListenersBound = false

  const isNodeVisible = (el) => {
    if (!el || el.nodeType !== 1 || el.isConnected === false) return false
    if (el.hidden) return false
    if (typeof el.closest === 'function' && el.closest('[hidden], [inert], [aria-hidden="true"]')) return false
    const getCS = typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
      ? window.getComputedStyle
      : null
    for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
      if (cur.hidden || cur.hasAttribute?.('hidden') || cur.hasAttribute?.('inert') || cur.getAttribute?.('aria-hidden') === 'true') {
        return false
      }
      if (getCS) {
        try {
          const cs = getCS(cur)
          if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse')) {
            return false
          }
        } catch { /* ignore */ }
      }
      if (cur === document.body || cur === document.documentElement) break
    }
    return true
  }

  const isHeroVisible = () => {
    const heroSel = '[data-phase="hero"] [data-conversation-scroll], [data-conversation-content][data-content-phase="hero"]:not([data-conversation-variant="embedded"]) [data-conversation-scroll]'
    const candidates = typeof document.querySelectorAll === 'function'
      ? document.querySelectorAll(heroSel)
      : []
    for (let i = 0; i < candidates.length; i += 1) {
      const el = candidates[i]
      if (el && !el.closest?.('[data-conversation-variant="embedded"]') && isNodeVisible(el)) return true
    }
    return false
  }

  const unbindPeekWindowListeners = () => {
    if (!peekListenersBound) return
    peekListenersBound = false
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('pointerup', endPeek, true)
      window.removeEventListener('pointercancel', endPeek, true)
      window.removeEventListener('blur', endPeek)
      window.removeEventListener('keyup', onPeekKeyUp, true)
    }
  }

  const endPeek = () => {
    unbindPeekWindowListeners()
    const wasPeeking = peeking
    peeking = false
    peekKeyActive = null
    if (wasPeeking && wallpaperSvc && typeof wallpaperSvc.toggleAdmire === 'function' && wallpaperSvc.isAdmiring?.()) {
      wallpaperSvc.toggleAdmire()
    }
  }

  const onPeekKeyUp = (ev) => {
    if (!peeking) {
      unbindPeekWindowListeners()
      return
    }
    if (!peekKeyActive || !ev || ev.key === peekKeyActive || ev.key === 'Escape') {
      endPeek()
    }
  }

  const bindPeekWindowListeners = () => {
    if (peekListenersBound) return
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return
    peekListenersBound = true
    window.addEventListener('pointerup', endPeek, true)
    window.addEventListener('pointercancel', endPeek, true)
    window.addEventListener('blur', endPeek)
    window.addEventListener('keyup', onPeekKeyUp, true)
  }

  const startPeek = (ev, keyTrigger = null) => {
    if (ev && ev.type === 'pointerdown' && ev.button !== undefined && ev.button !== 0) return
    ev?.stopPropagation?.()
    if (!wallpaperSvc || typeof wallpaperSvc.toggleAdmire !== 'function') return
    // Reset stale local flag if admire mode was exited externally (e.g. Escape or admire pill click)
    if (peeking && !wallpaperSvc.isAdmiring?.()) {
      unbindPeekWindowListeners()
      peeking = false
      peekKeyActive = null
    }
    if (!peeking && !wallpaperSvc.isAdmiring?.()) {
      peeking = true
      peekKeyActive = keyTrigger
      bindPeekWindowListeners()
      wallpaperSvc.toggleAdmire()
    }
  }

  const computeLeftPx = () => {
    const sb = document.querySelector('[class*="_sidebarCol"]')
    if (sb && typeof sb.getBoundingClientRect === 'function') {
      const r = sb.getBoundingClientRect()
      if (r && r.width > 40 && r.right < (window.innerWidth || 1280) * 0.5) {
        return Math.round(r.right + 18)
      }
    }
    return 18
  }

  const unmount = () => {
    endPeek()
    lastSig = ''
    if (plaqueEl && plaqueEl.parentNode) plaqueEl.parentNode.removeChild(plaqueEl)
    plaqueEl = null
    const leftover = document.getElementById(WP_PLAQUE_ID)
    if (leftover && leftover.parentNode) leftover.parentNode.removeChild(leftover)
  }

  const syncNow = () => {
    rafId = 0
    if (disposed) return
    const cfg = store.get()
    const builtinId = wpResolveBuiltinWorldId(cfg.wallpaperBuiltin)
    const meta = wallpaperSvc && typeof wallpaperSvc.getMeta === 'function' ? wallpaperSvc.getMeta() : null
    const hasWall = Boolean(cfg.enabled && cfg.wallpaperEnabled && (builtinId !== 'none' || meta))
    const want = Boolean(hasWall && cfg.wallpaperHomePlaque !== false && isHeroVisible())
    if (!want) {
      syncSidebarResizeObs(false)
      unmount()
      return
    }
    syncSidebarResizeObs(true)

    const { locale, t } = createTranslator(cfg.language)
    const isDark = Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme'))
    const optics = wallpaperSvc && typeof wallpaperSvc.getOpticsSnapshot === 'function' ? wallpaperSvc.getOpticsSnapshot() : null
    const title = wpPlqTitle(meta, builtinId, t)
    const badge = wpPlqBadge(optics, isDark, t)
    const rootAccent = document.documentElement?.style?.getPropertyValue?.('--op-wp-brand')
      || document.documentElement?.style?.getPropertyValue?.('--op-mica-accent')
      || ''
    const swatches = wpPlqSwatches(builtinId, optics, rootAccent)
    selectedSwatch = Math.max(0, Math.min(swatches.length - 1, Number(cfg.wallpaperSwatchIndex) || 0))
    const leftPx = computeLeftPx()
    const sig = `${locale}|${title}|${badge}|${selectedSwatch}|${swatches.join(',')}|${leftPx}`

    if (!plaqueEl || !plaqueEl.isConnected) {
      unmount()
      plaqueEl = document.createElement('div')
      plaqueEl.id = WP_PLAQUE_ID
      plaqueEl.setAttribute('role', 'region')
      document.body.appendChild(plaqueEl)
      lastSig = ''
    }
    plaqueEl.style.setProperty('--op-wp-plaque-left', `${leftPx}px`)
    if (sig === lastSig) return
    endPeek()
    lastSig = sig
    plaqueEl.setAttribute('aria-label', title)
    while (plaqueEl.firstChild) plaqueEl.removeChild(plaqueEl.firstChild)

    const head = document.createElement('div')
    head.className = 'op-wp-plq-head'
    const titleEl = document.createElement('span')
    titleEl.className = 'op-wp-plq-title'
    titleEl.textContent = title
    const badgeEl = document.createElement('span')
    badgeEl.className = 'op-wp-plq-badge'
    badgeEl.textContent = badge
    head.appendChild(titleEl)
    head.appendChild(badgeEl)

    const row = document.createElement('div')
    row.className = 'op-wp-plq-row'
    const swWrap = document.createElement('div')
    swWrap.className = 'op-wp-plq-swatches'
    for (let i = 0; i < swatches.length; i += 1) {
      const hex = swatches[i]
      const dot = document.createElement('button')
      dot.type = 'button'
      dot.className = 'op-wp-plq-dot'
      dot.setAttribute('aria-pressed', i === selectedSwatch ? 'true' : 'false')
      dot.setAttribute('aria-label', hex)
      dot.style.backgroundColor = hex
      dot.addEventListener('click', (ev) => {
        ev.stopPropagation()
        selectedSwatch = i
        if (wallpaperSvc && typeof wallpaperSvc.selectSwatch === 'function') {
          wallpaperSvc.selectSwatch(i)
        } else {
          store.update({ wallpaperSwatchIndex: i })
        }
        lastSig = ''
        syncNow()
      })
      swWrap.appendChild(dot)
    }
    row.appendChild(swWrap)

    const actions = document.createElement('div')
    actions.className = 'op-wp-plq-actions'

    const peekBtn = document.createElement('button')
    peekBtn.type = 'button'
    peekBtn.className = 'op-wp-plq-btn'
    peekBtn.textContent = t('wpPlaquePeek')
    peekBtn.addEventListener('pointerdown', (ev) => startPeek(ev, null))
    peekBtn.addEventListener('keydown', (ev) => {
      if (ev.repeat || (ev.key !== ' ' && ev.key !== 'Enter')) return
      ev.preventDefault()
      startPeek(ev, ev.key)
    })

    const hideBtn = document.createElement('button')
    hideBtn.type = 'button'
    hideBtn.className = 'op-wp-plq-btn'
    hideBtn.textContent = t('wpPlaqueHide')
    hideBtn.addEventListener('click', (ev) => {
      ev.stopPropagation()
      store.update({ wallpaperHomePlaque: false })
    })

    actions.appendChild(peekBtn)
    actions.appendChild(hideBtn)

    plaqueEl.appendChild(head)
    plaqueEl.appendChild(row)
    plaqueEl.appendChild(actions)
  }

  const schedule = () => {
    if (disposed || rafId) return
    if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(syncNow)
    else syncNow()
  }

  let sidebarResizeObs = null
  let observedSidebarEl = null
  const syncSidebarResizeObs = (active) => {
    const sb = active ? document.querySelector('[class*="_sidebarCol"]') : null
    if (!active || !sb || typeof ResizeObserver !== 'function') {
      if (sidebarResizeObs) {
        try { sidebarResizeObs.disconnect() } catch { /* ignore */ }
        sidebarResizeObs = null
      }
      observedSidebarEl = null
      return
    }
    if (observedSidebarEl === sb && sidebarResizeObs) return
    if (sidebarResizeObs) {
      try { sidebarResizeObs.disconnect() } catch { /* ignore */ }
      sidebarResizeObs = null
    }
    try {
      sidebarResizeObs = new ResizeObserver(() => {
        if (!disposed) schedule()
      })
      sidebarResizeObs.observe(sb)
      observedSidebarEl = sb
    } catch {
      sidebarResizeObs = null
      observedSidebarEl = null
    }
  }

  const syncObserver = (cfg) => {
    const active = Boolean(cfg && cfg.enabled && cfg.wallpaperEnabled && cfg.wallpaperHomePlaque !== false)
    syncSidebarResizeObs(active)
    if (!active) {
      if (mutObs) {
        try { mutObs.disconnect() } catch { /* ignore */ }
        mutObs = null
      }
      return
    }
    if (!mutObs && typeof MutationObserver === 'function') {
      const target = document.getElementById('root') || document.body
      mutObs = new MutationObserver((records) => {
        if (disposed || rafId) return
        const mounted = Boolean(plaqueEl && plaqueEl.isConnected)
        for (let i = 0; i < records.length; i += 1) {
          const rec = records[i]
          if (rec.type === 'attributes') { schedule(); return }
          const tgt = rec.target
          if (tgt && tgt.nodeType === 1 && tgt.closest?.('[data-phase="hero"], [data-content-phase="hero"]')) {
            schedule()
            return
          }
          if (tgt && tgt.nodeType === 1 && tgt.closest?.('[data-conversation-scroll]')) continue
          if (!mounted) {
            const added = rec.addedNodes
            if (added) {
              for (let j = 0; j < added.length; j += 1) {
                const n = added[j]
                if (n && n.nodeType === 1 && (n.hasAttribute?.('data-phase') || n.hasAttribute?.('data-content-phase')
                  || n.hasAttribute?.('data-conversation-scroll')
                  || (n.childElementCount > 0 && n.querySelector?.('[data-phase="hero"], [data-content-phase="hero"], [data-conversation-scroll]')))) {
                  schedule()
                  return
                }
              }
            }
            const removed = rec.removedNodes
            if (removed) {
              for (let j = 0; j < removed.length; j += 1) {
                const n = removed[j]
                if (n && n.nodeType === 1 && (n.hasAttribute?.('data-global-panel') || n.hasAttribute?.('data-conversation-content')
                  || n.hasAttribute?.('data-conversation-scroll')
                  || (n.childElementCount > 0 && n.querySelector?.('[data-global-panel], [data-conversation-content], [data-conversation-scroll]')))) {
                  schedule()
                  return
                }
              }
            }
            continue
          }
          schedule()
          return
        }
      })
      try { mutObs.observe(target, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-phase', 'data-content-phase', 'data-sidebar-collapsed', 'hidden', 'aria-hidden', 'inert'] }) } catch { /* ignore */ }
    }
  }

  const onOpticsChange = () => schedule()
  const onResize = () => schedule()
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('dsh-prism-wp-optics-change', onOpticsChange)
    window.addEventListener('resize', onResize, { passive: true })
  }

  const unsub = store.subscribe((next) => {
    syncObserver(next)
    syncNow()
  })
  syncObserver(store.get())
  syncNow()

  return {
    sync: syncNow,
    dispose() {
      if (disposed) return
      disposed = true
      endPeek()
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('dsh-prism-wp-optics-change', onOpticsChange)
        window.removeEventListener('resize', onResize)
      }
      try { unsub?.() } catch { /* ignore */ }
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
      rafId = 0
      if (mutObs) {
        try { mutObs.disconnect() } catch { /* ignore */ }
        mutObs = null
      }
      syncSidebarResizeObs(false)
      unmount()
    },
  }
}
