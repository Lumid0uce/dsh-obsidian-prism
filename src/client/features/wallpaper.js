/**
 * Phase 3+ — Wallpaper Studio Engine (`#dsh-prism-wallpaper-layer`)
 *
 * Upgraded to align with upstream Obsidian Prism's Wallpaper Studio (`Ch7`):
 *   - Multi-wallpaper local IndexedDB library (up to 12 images/videos with auto thumbnails,
 *     seamless migration from legacy single-item v1 storage)
 *   - L1 5-Zone Mica downsampling sampler (`30×17` offscreen canvas) publishing readable
 *     `--op-mica-side`, `--op-mica-input`, and `--op-mica-accent` CSS variables
 *   - One-click Wallpaper Admire Mode (`Alt+Shift+W` or Prism Dock button; Escape/click exits)
 *   - 0fps automatic video pause on tab hide / window blur / prefers-reduced-motion
 *
 * Authored for DeepSeek Harness (GPL-3.0-only).
 * Upstream inspiration: Obsidian Prism Wallpaper Studio (`vendor/wallpaper/mica-sampler.js`).
 */
import { createTranslator } from '../../shared/i18n.js'

const WP_LAYER_ID = 'dsh-prism-wallpaper-layer'
const WP_ADMIRE_PILL_ID = 'dsh-prism-admire-pill'
const WP_DB_NAME = 'dsh_obsidian_prism_media'
const WP_STORE_NAME = 'wallpapers'
const WP_RECORD_KEY = 'active'
const WP_LIBRARY_KEY = 'library_v2'
const WP_MAX_LIBRARY = 12
const WP_ALLOWED_EXT_RE = /\.(?:jpe?g|png|webp|gif|avif|mp4|webm)$/i
const WP_VIDEO_EXT_RE = /\.(?:mp4|webm)$/i

export function normalizeWallpaperName(name) {
  return typeof name === 'string' ? name.trim().toLowerCase() : ''
}

export function duplicateWallpaperIds(items, name) {
  const needle = normalizeWallpaperName(name)
  return (Array.isArray(items) ? items : [])
    .filter((item) => item && normalizeWallpaperName(item.name) === needle && item.id)
    .map((item) => item.id)
}

export function reorderWallpaperItems(items, id, delta) {
  const list = Array.isArray(items) ? items.slice() : []
  const from = list.findIndex((item) => item && item.id === id)
  if (from < 0) return list
  const to = Math.max(0, Math.min(list.length - 1, from + (Number(delta) || 0)))
  if (to === from) return list
  const [item] = list.splice(from, 1)
  list.splice(to, 0, item)
  return list
}

export function prioritizePinnedWallpaperItems(items) {
  return (Array.isArray(items) ? items : []).map((item, index) => ({ item, index }))
    .sort((a, b) => Number(Boolean(b.item?.pinned)) - Number(Boolean(a.item?.pinned)) || a.index - b.index)
    .map(({ item }) => item)
}

export function pinWallpaperItem(items, id, pinned = true) {
  const list = Array.isArray(items) ? items.map((item) => ({ ...item })) : []
  const target = list.find((item) => item && item.id === id)
  if (!target) return list
  target.pinned = Boolean(pinned)
  return prioritizePinnedWallpaperItems(list)
}

export function orphanWallpaperIds(keys, items) {
  const keep = new Set((Array.isArray(items) ? items : []).map((item) => item?.id).filter(Boolean).map((id) => `item:${id}`))
  return (Array.isArray(keys) ? keys : [])
    .filter((key) => typeof key === 'string' && key.startsWith('item:') && !keep.has(key))
}

export function formatWallpaperCleanupNotice(count, translate) {
  const n = Math.max(0, Number(count) || 0)
  const label = typeof translate === 'function' ? translate('wpCleanupDone') : 'Cleaned {n} orphaned wallpaper items'
  return String(label).replace('{n}', String(n))
}

export function formatWallpaperSaveNotice(replaced, translate) {
  const key = replaced ? 'msgWallpaperReplaced' : 'msgWallpaperSaved'
  const fallback = replaced ? 'Replaced duplicate wallpaper; old media cleaned' : 'Wallpaper saved locally and applied'
  return typeof translate === 'function' ? translate(key) : fallback
}

function wpClampByte(v) {
  return Math.max(0, Math.min(255, Math.round(v)))
}

/**
 * Pure, headless-testable 5-zone Mica palette derivation from an RGBA downsampled buffer.
 * Keeps surface lightness anchored to dark obsidian or light porcelain so UI text stays crisp.
 */
export function computeMicaVarsFromRgba(rgba, width, height, isDark = true) {
  if (!rgba || !rgba.length || width <= 0 || height <= 0) return null
  const avgRect = (x0f, y0f, x1f, y1f) => {
    const x0 = Math.max(0, Math.floor(width * x0f))
    const x1 = Math.min(width, Math.max(x0 + 1, Math.ceil(width * x1f)))
    const y0 = Math.max(0, Math.floor(height * y0f))
    const y1 = Math.min(height, Math.max(y0 + 1, Math.ceil(height * y1f)))
    let r = 0
    let g = 0
    let b = 0
    let count = 0
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        const idx = (y * width + x) * 4
        r += rgba[idx] || 0
        g += rgba[idx + 1] || 0
        b += rgba[idx + 2] || 0
        count += 1
      }
    }
    if (!count) return [20, 22, 28]
    return [r / count, g / count, b / count]
  }

  const sideRaw = avgRect(0, 0, 0.24, 1)
  const inputRaw = avgRect(0.18, 0.76, 0.82, 1)
  const centerRaw = avgRect(0.2, 0.2, 0.8, 0.8)

  const anchor = isDark ? [14, 15, 20] : [248, 250, 253]
  const mix = (raw, weight) => [
    wpClampByte(anchor[0] * (1 - weight) + raw[0] * weight),
    wpClampByte(anchor[1] * (1 - weight) + raw[1] * weight),
    wpClampByte(anchor[2] * (1 - weight) + raw[2] * weight),
  ]

  const sideRgb = mix(sideRaw, isDark ? 0.16 : 0.10)
  const inputRgb = mix(inputRaw, isDark ? 0.14 : 0.08)
  const accRgb = [
    wpClampByte(centerRaw[0] * 0.65 + (isDark ? 70 : 25)),
    wpClampByte(centerRaw[1] * 0.65 + (isDark ? 70 : 25)),
    wpClampByte(centerRaw[2] * 0.65 + (isDark ? 70 : 25)),
  ]

  return {
    side: `rgba(${sideRgb[0]}, ${sideRgb[1]}, ${sideRgb[2]}, ${isDark ? 0.84 : 0.88})`,
    input: `rgba(${inputRgb[0]}, ${inputRgb[1]}, ${inputRgb[2]}, ${isDark ? 0.88 : 0.92})`,
    accent: `rgb(${accRgb[0]}, ${accRgb[1]}, ${accRgb[2]})`,
  }
}

function openWallpaperDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const req = indexedDB.open(WP_DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(WP_STORE_NAME)) {
        db.createObjectStore(WP_STORE_NAME)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error || new Error('Failed to open media DB'))
  })
}

async function wpTransaction(mode, run) {
  const db = await openWallpaperDb()
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(WP_STORE_NAME, mode)
      tx.onabort = tx.onerror = () => reject(tx.error || new Error('Wallpaper transaction aborted'))
      const req = run(tx.objectStore(WP_STORE_NAME))
      tx.oncomplete = () => resolve(req.result ?? null)
    })
  } finally {
    db.close()
  }
}

function idbGetKey(key) {
  return wpTransaction('readonly', (store) => store.get(key))
}

function idbPutKey(key, val) {
  return wpTransaction('readwrite', (store) => store.put(val, key))
}

function idbDeleteKey(key) {
  return wpTransaction('readwrite', (store) => store.delete(key))
}

function idbGetAllKeys() {
  return wpTransaction('readonly', (store) => store.getAllKeys())
}

function wpCaptureThumbnail(mediaEl) {
  try {
    const cv = document.createElement('canvas')
    cv.width = 160
    cv.height = 96
    const ctx = cv.getContext('2d')
    if (!ctx) return ''
    ctx.drawImage(mediaEl, 0, 0, 160, 96)
    return cv.toDataURL('image/jpeg', 0.72)
  } catch {
    return ''
  }
}

export function createWallpaperController(store) {
  if (typeof document === 'undefined' || !document.body) {
    return {
      async setFile() { return false },
      async clearMedia() {},
      async selectFromLibrary() { return false },
      async removeFromLibrary() {},
      async removeManyFromLibrary() { return 0 },
      async moveInLibrary() { return false },
      async togglePinInLibrary() { return false },
      async cleanupLibraryOrphans() { return 0 },
      getMeta() { return null },
      getLibrary() { return [] },
      toggleAdmire() {},
      isAdmiring() { return false },
      dispose() {},
    }
  }

  let layer = null
  let mediaEl = null
  let scrimEl = null
  let admirePill = null
  let currentObjectUrl = null
  let currentMeta = null
  let libraryItems = [] // [{ id, name, kind, thumb, savedAt }]
  let destroyed = false
  let blurred = false
  let admiring = false
  let micaSampleCanvas = null

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const revokeUrl = () => {
    if (currentObjectUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      try { URL.revokeObjectURL(currentObjectUrl) } catch { /* ignore */ }
    }
    currentObjectUrl = null
  }

  const clearMicaVars = () => {
    const root = document.documentElement
    if (!root) return
    root.removeAttribute('data-dsh-prism-wallpaper-mica')
    root.style.removeProperty('--op-mica-side')
    root.style.removeProperty('--op-mica-input')
    root.style.removeProperty('--op-mica-accent')
  }

  const sampleMicaFromMedia = () => {
    const cfg = store.get()
    const root = document.documentElement
    if (!root) return
    if (!cfg.enabled || !cfg.wallpaperEnabled || cfg.wallpaperMica === false || !mediaEl) {
      clearMicaVars()
      return
    }
    try {
      if (!micaSampleCanvas) {
        micaSampleCanvas = document.createElement('canvas')
        micaSampleCanvas.width = 30
        micaSampleCanvas.height = 17
      }
      const ctx = micaSampleCanvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) return
      ctx.drawImage(mediaEl, 0, 0, 30, 17)
      const imgData = ctx.getImageData(0, 0, 30, 17)
      const isDark = Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme'))
      const mica = computeMicaVarsFromRgba(imgData.data, 30, 17, isDark)
      if (!mica) return
      root.setAttribute('data-dsh-prism-wallpaper-mica', '1')
      root.style.setProperty('--op-mica-side', mica.side)
      root.style.setProperty('--op-mica-input', mica.input)
      root.style.setProperty('--op-mica-accent', mica.accent)
    } catch {
      clearMicaVars()
    }
  }

  const exitAdmire = () => {
    if (!admiring) return
    admiring = false
    if (document.documentElement) document.documentElement.removeAttribute('data-dsh-prism-admire')
    if (admirePill && admirePill.parentNode) admirePill.parentNode.removeChild(admirePill)
    admirePill = null
  }

  const enterAdmire = () => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.wallpaperEnabled || !currentMeta) return
    if (admiring) return
    admiring = true
    if (document.documentElement) document.documentElement.setAttribute('data-dsh-prism-admire', '1')
    const { t } = createTranslator(cfg.language)
    admirePill = document.createElement('button')
    admirePill.id = WP_ADMIRE_PILL_ID
    admirePill.type = 'button'
    admirePill.textContent = t('wpAdmireHint')
    admirePill.addEventListener('click', (ev) => {
      ev.stopPropagation()
      exitAdmire()
    })
    document.body.appendChild(admirePill)
  }

  const toggleAdmire = () => {
    if (admiring) exitAdmire()
    else enterAdmire()
  }

  const batterySaverActive = () => document.documentElement?.getAttribute('data-dsh-prism-battery-saver') === '1'

  const syncPlayback = () => {
    if (!mediaEl || mediaEl.tagName !== 'VIDEO') return
    const cfg = store.get()
    const shouldPlay = cfg.enabled && cfg.wallpaperEnabled && !document.hidden && !blurred && !reducedMotion() && !batterySaverActive()
    try {
      if (shouldPlay) {
        const p = mediaEl.play()
        if (p && typeof p.catch === 'function') p.catch(() => {})
      } else {
        mediaEl.pause()
      }
    } catch {
      // ignore autoplay restriction
    }
  }

  const applyVisualVars = () => {
    const cfg = store.get()
    const root = document.documentElement
    const active = Boolean(cfg.enabled && cfg.wallpaperEnabled && currentMeta)
    if (!active && admiring) exitAdmire()
    if (root) {
      if (active) root.setAttribute('data-dsh-prism-wallpaper', 'on')
      else root.removeAttribute('data-dsh-prism-wallpaper')
      root.style.setProperty('--op-wp-opacity', String((cfg.wallpaperOpacity || 45) / 100))
      root.style.setProperty('--op-wp-blur', `${cfg.wallpaperBlur || 0}px`)
      root.style.setProperty('--op-wp-scrim', String((cfg.wallpaperScrim || 35) / 100))
      root.style.setProperty('--op-wp-conv-overlay', String((cfg.wallpaperConvOverlay || 40) / 100))
    }
    if (layer) {
      layer.style.display = active ? 'block' : 'none'
    }
    if (active && cfg.wallpaperMica !== false) sampleMicaFromMedia()
    else clearMicaVars()
    syncPlayback()
  }

  const ensureLayer = () => {
    if (layer && layer.isConnected) return
    const existing = document.getElementById(WP_LAYER_ID)
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
    layer = document.createElement('div')
    layer.id = WP_LAYER_ID
    layer.setAttribute('aria-hidden', 'true')
    scrimEl = document.createElement('div')
    scrimEl.className = 'op-wp-scrim'
    layer.appendChild(scrimEl)
    document.body.insertBefore(layer, document.body.firstChild)
  }

  const persistLibraryIndex = async () => {
    try {
      await idbPutKey(WP_LIBRARY_KEY, {
        activeId: currentMeta ? currentMeta.id : null,
        items: libraryItems.slice(0, WP_MAX_LIBRARY),
      })
    } catch { /* ignore */ }
  }

  const cleanupLibraryOrphans = async () => {
    try {
      const keys = await idbGetAllKeys()
      const orphans = orphanWallpaperIds(keys, libraryItems)
      for (const key of orphans) await idbDeleteKey(key)
      return orphans.length
    } catch {
      return 0
    }
  }

  const mountMedia = (src, kind, name, id = 'active') => {
    if (destroyed) return
    ensureLayer()
    if (mediaEl && mediaEl.parentNode) {
      if (mediaEl.tagName === 'VIDEO') {
        try { mediaEl.pause() } catch { /* ignore */ }
      }
      mediaEl.parentNode.removeChild(mediaEl)
      mediaEl = null
    }
    const onReady = () => {
      if (destroyed) return
      sampleMicaFromMedia()
      if (id && libraryItems.length > 0) {
        const entry = libraryItems.find((x) => x.id === id)
        if (entry && !entry.thumb && mediaEl) {
          const thumb = wpCaptureThumbnail(mediaEl)
          if (thumb) {
            entry.thumb = thumb
            void persistLibraryIndex()
          }
        }
      }
    }
    if (kind === 'video') {
      const v = document.createElement('video')
      v.className = 'op-wp-media'
      v.src = src
      v.muted = true
      v.loop = true
      v.playsInline = true
      v.preload = 'auto'
      v.addEventListener('loadeddata', onReady, { once: true })
      mediaEl = v
    } else {
      const img = document.createElement('img')
      img.className = 'op-wp-media'
      img.alt = ''
      img.decoding = 'async'
      img.src = src
      img.addEventListener('load', onReady, { once: true })
      mediaEl = img
    }
    layer.insertBefore(mediaEl, scrimEl)
    currentMeta = { id, kind, name: name || 'wallpaper' }
    applyVisualVars()
  }

  const hydrateFromStorage = async () => {
    try {
      const lib = await idbGetKey(WP_LIBRARY_KEY)
      if (destroyed) return
      if (lib && Array.isArray(lib.items)) {
        libraryItems = prioritizePinnedWallpaperItems(lib.items.slice(0, WP_MAX_LIBRARY))
        await cleanupLibraryOrphans()
        const targetId = lib.activeId || (libraryItems[0] && libraryItems[0].id)
        if (targetId) {
          const rec = await idbGetKey(`item:${targetId}`)
          if (destroyed) return
          if (rec && rec.blob) {
            revokeUrl()
            currentObjectUrl = URL.createObjectURL(rec.blob)
            mountMedia(currentObjectUrl, rec.kind || 'image', rec.name, targetId)
            return
          }
        }
      }
      // Seamless migration from legacy v1 single 'active' key
      const legacy = await idbGetKey(WP_RECORD_KEY)
      if (destroyed) return
      if (legacy && legacy.blob) {
        const migratedId = `wp-${legacy.savedAt || Date.now()}`
        libraryItems = [{ id: migratedId, name: legacy.name || 'wallpaper', kind: legacy.kind || 'image', thumb: '', savedAt: legacy.savedAt || Date.now() }]
        try {
          await idbPutKey(`item:${migratedId}`, legacy)
          await idbPutKey(WP_LIBRARY_KEY, { activeId: migratedId, items: libraryItems })
        } catch { /* ignore */ }
        if (destroyed) return
        revokeUrl()
        currentObjectUrl = URL.createObjectURL(legacy.blob)
        mountMedia(currentObjectUrl, legacy.kind || 'image', legacy.name, migratedId)
        return
      }
    } catch {
      // IndexedDB absent or empty; try optional host folder route.
    }

    if (destroyed || typeof fetch !== 'function') return
    try {
      const resp = await fetch('/api/dsh-obsidian-prism/wallpapers', { cache: 'no-store' })
      if (!resp.ok || destroyed) return
      const data = await resp.json()
      const first = data && Array.isArray(data.items) ? data.items[0] : null
      if (first && first.url) {
        mountMedia(first.url, first.kind || 'image', first.name, 'host-0')
      }
    } catch {
      // No host wallpaper folder configured; stay silent.
    }
  }

  const setFile = async (file) => {
    if (!file || typeof file.name !== 'string') return false
    const isVideo = (file.type && file.type.startsWith('video/')) || WP_VIDEO_EXT_RE.test(file.name)
    const isAllowed = (file.type && (file.type.startsWith('image/') || file.type.startsWith('video/'))) || WP_ALLOWED_EXT_RE.test(file.name)
    if (!isAllowed) return false
    const kind = isVideo ? 'video' : 'image'
    const id = `wp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    const normalizedName = normalizeWallpaperName(file.name)
    const previous = libraryItems.find((item) => normalizeWallpaperName(item.name) === normalizedName)
    const record = { blob: file, kind, name: file.name, savedAt: Date.now() }
    try {
      // Replacing a same-named wallpaper should not leave its old blob orphaned
      // in IndexedDB after the library index drops it.
      for (const oldId of duplicateWallpaperIds(libraryItems, file.name)) {
        if (oldId !== id) await idbDeleteKey(`item:${oldId}`)
      }
      await idbPutKey(`item:${id}`, record)
      await idbPutKey(WP_RECORD_KEY, record)
      libraryItems = prioritizePinnedWallpaperItems([{ id, name: file.name, kind, thumb: '', pinned: Boolean(previous?.pinned), savedAt: record.savedAt }, ...libraryItems.filter((x) => normalizeWallpaperName(x.name) !== normalizedName)]).slice(0, WP_MAX_LIBRARY)
      await idbPutKey(WP_LIBRARY_KEY, { activeId: id, items: libraryItems })
    } catch {
      // Still allow session-only preview even if IndexedDB is blocked
    }
    if (destroyed) return false
    revokeUrl()
    currentObjectUrl = URL.createObjectURL(file)
    mountMedia(currentObjectUrl, kind, file.name, id)
    store.update({ wallpaperEnabled: true })
    return true
  }

  const selectFromLibrary = async (id) => {
    if (!id) return false
    try {
      const rec = await idbGetKey(`item:${id}`)
      if (!rec || !rec.blob || destroyed) return false
      revokeUrl()
      currentObjectUrl = URL.createObjectURL(rec.blob)
      mountMedia(currentObjectUrl, rec.kind || 'image', rec.name, id)
      await persistLibraryIndex()
      if (destroyed) return false
      store.update({ wallpaperEnabled: true })
      return true
    } catch {
      return false
    }
  }

  const removeFromLibrary = async (id) => {
    if (!id) return
    libraryItems = libraryItems.filter((x) => x.id !== id)
    try { await idbDeleteKey(`item:${id}`) } catch { /* ignore */ }
    if (currentMeta && currentMeta.id === id) {
      if (libraryItems.length > 0) {
        await selectFromLibrary(libraryItems[0].id)
        return
      }
      await clearMedia()
      return
    }
    await persistLibraryIndex()
  }

  const removeManyFromLibrary = async (ids) => {
    const wanted = new Set((Array.isArray(ids) ? ids : []).filter(Boolean))
    const removedIds = libraryItems.filter((item) => item && wanted.has(item.id)).map((item) => item.id)
    if (removedIds.length === 0) return 0
    const activeId = currentMeta && currentMeta.id
    libraryItems = libraryItems.filter((item) => !wanted.has(item?.id))
    for (const id of removedIds) {
      try { await idbDeleteKey(`item:${id}`) } catch { /* ignore */ }
    }
    if (activeId && wanted.has(activeId)) {
      if (libraryItems.length > 0) await selectFromLibrary(libraryItems[0].id)
      else await clearMedia()
    } else {
      await persistLibraryIndex()
    }
    return removedIds.length
  }

  const moveInLibrary = async (id, delta) => {
    const next = reorderWallpaperItems(libraryItems, id, delta)
    if (next.every((item, index) => item === libraryItems[index])) return false
    libraryItems = next
    await persistLibraryIndex()
    return true
  }

  const togglePinInLibrary = async (id, pinned) => {
    const current = libraryItems.find((item) => item && item.id === id)
    if (!current) return false
    libraryItems = pinWallpaperItem(libraryItems, id, pinned == null ? !current.pinned : pinned)
    await persistLibraryIndex()
    return true
  }

  const clearMedia = async () => {
    try { await idbDeleteKey(WP_RECORD_KEY) } catch { /* ignore */ }
    if (destroyed) return
    revokeUrl()
    currentMeta = null
    clearMicaVars()
    exitAdmire()
    if (mediaEl && mediaEl.parentNode) {
      if (mediaEl.tagName === 'VIDEO') {
        try { mediaEl.pause() } catch { /* ignore */ }
      }
      mediaEl.parentNode.removeChild(mediaEl)
      mediaEl = null
    }
    await persistLibraryIndex()
    if (destroyed) return
    store.update({ wallpaperEnabled: false })
    applyVisualVars()
  }

  const onVis = () => syncPlayback()
  const onBlur = () => { blurred = true; syncPlayback() }
  const onFocus = () => { blurred = false; syncPlayback() }
  const onBatterySaver = () => syncPlayback()
  const onAdmireKey = (ev) => {
    if (admiring && ev.key === 'Escape') {
      ev.preventDefault()
      exitAdmire()
      return
    }
    if (ev.altKey && ev.shiftKey && !ev.ctrlKey && !ev.metaKey && String(ev.key || '').toLowerCase() === 'w') {
      ev.preventDefault()
      toggleAdmire()
    }
  }
  const onAdmireClick = () => {
    if (admiring) exitAdmire()
  }

  document.addEventListener('visibilitychange', onVis)
  document.addEventListener('keydown', onAdmireKey)
  document.addEventListener('click', onAdmireClick)
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  window.addEventListener('dsh-prism-battery-saver-change', onBatterySaver)

  const unsub = store.subscribe(() => {
    const cfg = store.get()
    if (cfg.enabled && cfg.wallpaperEnabled && !currentMeta) {
      void hydrateFromStorage()
    }
    applyVisualVars()
  })

  if (store.get().wallpaperEnabled) {
    void hydrateFromStorage()
  }
  applyVisualVars()

  return {
    setFile,
    clearMedia,
    selectFromLibrary,
    removeFromLibrary,
    removeManyFromLibrary,
    moveInLibrary,
    togglePinInLibrary,
    cleanupLibraryOrphans,
    toggleAdmire,
    isAdmiring: () => admiring,
    getMeta: () => currentMeta,
    getLibrary: () => libraryItems.slice(),
    dispose() {
      destroyed = true
      unsub()
      exitAdmire()
      clearMicaVars()
      document.removeEventListener('visibilitychange', onVis)
      document.removeEventListener('keydown', onAdmireKey)
      document.removeEventListener('click', onAdmireClick)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('dsh-prism-battery-saver-change', onBatterySaver)
      revokeUrl()
      if (layer && layer.parentNode) layer.parentNode.removeChild(layer)
      layer = null
      mediaEl = null
      scrimEl = null
      currentMeta = null
      micaSampleCanvas = null
      if (document.documentElement) {
        document.documentElement.removeAttribute('data-dsh-prism-wallpaper')
      }
    },
  }
}
