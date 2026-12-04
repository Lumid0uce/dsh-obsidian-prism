/**
 * Phase 3 — Custom Static & Video Wallpaper Controller (`#dsh-prism-wallpaper-layer`)
 *
 * Supports local JPG/PNG/WebP/GIF/AVIF images and MP4/WebM videos stored in
 * browser IndexedDB (`dsh_obsidian_prism_media`) with automatic fallback to
 * host-served `/api/dsh-obsidian-prism/wallpapers`. Pauses video at 0fps on
 * tab hide / window blur / prefers-reduced-motion and auto-yields ripple canvas.
 *
 * Authored for DeepSeek Harness on 2026-12-04 (GPL-3.0-only).
 * Upstream inspiration: Obsidian Prism Wallpaper Beta (`Ch7`).
 */

const WP_LAYER_ID = 'dsh-prism-wallpaper-layer'
const WP_DB_NAME = 'dsh_obsidian_prism_media'
const WP_STORE_NAME = 'wallpapers'
const WP_RECORD_KEY = 'active'
const WP_ALLOWED_EXT_RE = /\.(?:jpe?g|png|webp|gif|avif|mp4|webm)$/i
const WP_VIDEO_EXT_RE = /\.(?:mp4|webm)$/i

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

async function idbGetActive() {
  const db = await openWallpaperDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(WP_STORE_NAME, 'readonly')
    const req = tx.objectStore(WP_STORE_NAME).get(WP_RECORD_KEY)
    req.onsuccess = () => resolve(req.result || null)
    req.onerror = () => reject(req.error)
  })
}

async function idbPutActive(record) {
  const db = await openWallpaperDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(WP_STORE_NAME, 'readwrite')
    tx.objectStore(WP_STORE_NAME).put(record, WP_RECORD_KEY)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

async function idbDeleteActive() {
  const db = await openWallpaperDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(WP_STORE_NAME, 'readwrite')
    tx.objectStore(WP_STORE_NAME).delete(WP_RECORD_KEY)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export function createWallpaperController(store) {
  if (typeof document === 'undefined' || !document.body) {
    return {
      async setFile() { return false },
      async clearMedia() {},
      getMeta() { return null },
      dispose() {},
    }
  }

  let layer = null
  let mediaEl = null
  let scrimEl = null
  let currentObjectUrl = null
  let currentMeta = null
  let destroyed = false
  let blurred = false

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

  const syncPlayback = () => {
    if (!mediaEl || mediaEl.tagName !== 'VIDEO') return
    const cfg = store.get()
    const shouldPlay = cfg.enabled && cfg.wallpaperEnabled && !document.hidden && !blurred && !reducedMotion()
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

  const mountMedia = (src, kind, name) => {
    if (destroyed) return
    ensureLayer()
    if (mediaEl && mediaEl.parentNode) {
      if (mediaEl.tagName === 'VIDEO') {
        try { mediaEl.pause() } catch { /* ignore */ }
      }
      mediaEl.parentNode.removeChild(mediaEl)
      mediaEl = null
    }
    if (kind === 'video') {
      const v = document.createElement('video')
      v.className = 'op-wp-media'
      v.src = src
      v.muted = true
      v.loop = true
      v.playsInline = true
      v.preload = 'auto'
      mediaEl = v
    } else {
      const img = document.createElement('img')
      img.className = 'op-wp-media'
      img.alt = ''
      img.decoding = 'async'
      img.src = src
      mediaEl = img
    }
    layer.insertBefore(mediaEl, scrimEl)
    currentMeta = { kind, name: name || 'wallpaper' }
    applyVisualVars()
  }

  const hydrateFromStorage = async () => {
    try {
      const rec = await idbGetActive()
      if (destroyed) return
      if (rec && rec.blob) {
        revokeUrl()
        currentObjectUrl = URL.createObjectURL(rec.blob)
        mountMedia(currentObjectUrl, rec.kind || 'image', rec.name)
        return
      }
    } catch {
      // IndexedDB absent or empty; try optional host folder route.
    }

    if (typeof fetch !== 'function') return
    try {
      const resp = await fetch('/api/dsh-obsidian-prism/wallpapers', { cache: 'no-store' })
      if (!resp.ok || destroyed) return
      const data = await resp.json()
      const first = data && Array.isArray(data.items) ? data.items[0] : null
      if (first && first.url) {
        mountMedia(first.url, first.kind || 'image', first.name)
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
    try {
      await idbPutActive({ blob: file, kind, name: file.name, savedAt: Date.now() })
    } catch {
      // Still allow session-only preview even if IndexedDB is blocked
    }
    revokeUrl()
    currentObjectUrl = URL.createObjectURL(file)
    mountMedia(currentObjectUrl, kind, file.name)
    store.update({ wallpaperEnabled: true })
    return true
  }

  const clearMedia = async () => {
    try { await idbDeleteActive() } catch { /* ignore */ }
    revokeUrl()
    currentMeta = null
    if (mediaEl && mediaEl.parentNode) {
      if (mediaEl.tagName === 'VIDEO') {
        try { mediaEl.pause() } catch { /* ignore */ }
      }
      mediaEl.parentNode.removeChild(mediaEl)
      mediaEl = null
    }
    store.update({ wallpaperEnabled: false })
    applyVisualVars()
  }

  const onVis = () => syncPlayback()
  const onBlur = () => { blurred = true; syncPlayback() }
  const onFocus = () => { blurred = false; syncPlayback() }

  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)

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
    getMeta: () => currentMeta,
    dispose() {
      destroyed = true
      unsub()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      revokeUrl()
      if (layer && layer.parentNode) layer.parentNode.removeChild(layer)
      layer = null
      mediaEl = null
      scrimEl = null
      currentMeta = null
      if (document.documentElement) {
        document.documentElement.removeAttribute('data-dsh-prism-wallpaper')
      }
    },
  }
}
