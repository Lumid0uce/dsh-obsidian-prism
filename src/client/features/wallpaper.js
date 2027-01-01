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
import {
  wpResolveBuiltinWorldId,
  wpResolveThemeProfile,
  wpRenderBuiltinWorld,
} from './wallpaper-procedural.js'
import {
  WP_OPTICS_CSS_VAR_NAMES,
  analyzeWallpaperDna,
  buildFallbackWallpaperDna,
  computeWallpaperOpticsBundle,
  getCachedWallpaperDna,
  setCachedWallpaperDna,
  getWallpaperBlueNoiseUri,
} from './wallpaper-optics.js'
import { createWallpaperLiveScenePlayer } from './wallpaper-live-scene.js'

const WP_LAYER_ID = 'dsh-prism-wallpaper-layer'
const WP_ADMIRE_PILL_ID = 'dsh-prism-admire-pill'
const WP_DB_NAME = 'dsh_obsidian_prism_media'
const WP_STORE_NAME = 'wallpapers'
const WP_RECORD_KEY = 'active'
const WP_LIBRARY_KEY = 'library_v2'
const WP_WE_STORAGE_KEY = 'dsh.obsidianPrism.weActive.v1'
const WP_MAX_LIBRARY = 12
const WP_ALLOWED_EXT_RE = /\.(?:jpe?g|png|webp|gif|avif|mp4|webm)$/i
const WP_VIDEO_EXT_RE = /\.(?:mp4|webm)$/i

function wpIsSafeWeMediaUrl(url) {
  if (typeof url !== 'string') return false
  const s = url.trim()
  if (!s || /[\r\n\0]/.test(s)) return false
  if (s.startsWith('/api/dsh-obsidian-prism/we/') || s.startsWith('/api/dsh-obsidian-prism/wallpapers/')) return true
  if (s.startsWith('blob:') || s.startsWith('data:image/')) return true
  if (/^http:\/\/127\.0\.0\.1:\d+\//.test(s)) return true
  return false
}

function wpReadWeActiveRecord() {
  try {
    if (typeof localStorage === 'undefined') return null
    const raw = localStorage.getItem(WP_WE_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    if (parsed.kind === 'steam-video') {
      const id = typeof parsed.id === 'string' ? parsed.id.trim() : ''
      const videoUrl = typeof parsed.videoUrl === 'string' ? parsed.videoUrl.trim() : ''
      if (!id || !wpIsSafeWeMediaUrl(videoUrl)) return null
      const previewUrl = typeof parsed.previewUrl === 'string' && wpIsSafeWeMediaUrl(parsed.previewUrl)
        ? parsed.previewUrl.trim()
        : ''
      return {
        kind: 'steam-video',
        id,
        title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : id,
        videoUrl,
        previewUrl,
      }
    }
    if (parsed.kind === 'live-scene') {
      const workshopId = typeof parsed.workshopId === 'string'
        ? parsed.workshopId.trim()
        : (typeof parsed.id === 'string' ? parsed.id.trim() : '')
      if (!workshopId) return null
      const previewUrl = typeof parsed.previewUrl === 'string' && wpIsSafeWeMediaUrl(parsed.previewUrl)
        ? parsed.previewUrl.trim()
        : ''
      return {
        kind: 'live-scene',
        workshopId,
        id: workshopId,
        title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : workshopId,
        previewUrl,
      }
    }
    return null
  } catch {
    return null
  }
}

function wpWriteWeActiveRecord(record) {
  try {
    if (typeof localStorage === 'undefined') return
    if (!record) {
      localStorage.removeItem(WP_WE_STORAGE_KEY)
      return
    }
    if (record.kind === 'steam-video') {
      localStorage.setItem(WP_WE_STORAGE_KEY, JSON.stringify({
        kind: 'steam-video',
        id: record.id,
        title: record.title,
        videoUrl: record.videoUrl,
        previewUrl: record.previewUrl || '',
      }))
    } else if (record.kind === 'live-scene') {
      localStorage.setItem(WP_WE_STORAGE_KEY, JSON.stringify({
        kind: 'live-scene',
        workshopId: record.workshopId,
        title: record.title,
        previewUrl: record.previewUrl || '',
      }))
    }
  } catch { /* ignore storage quota/restriction */ }
}

function wpExtractHostActiveScene(payload) {
  if (!payload || typeof payload !== 'object') return null
  const cand = (payload.activeScene && typeof payload.activeScene === 'object' && payload.activeScene)
    || (payload.liveScene && typeof payload.liveScene === 'object' && payload.liveScene)
    || (payload.scene && typeof payload.scene === 'object' && payload.scene)
    || payload
  const port = Number(cand.port)
  const streamToken = typeof cand.streamToken === 'string' && cand.streamToken.trim()
    ? cand.streamToken.trim()
    : (typeof cand.token === 'string' ? cand.token.trim() : '')
  if (!Number.isInteger(port) || port < 1 || port > 65535 || !streamToken) return null
  const workshopId = String(cand.workshopId || cand.id || '').trim()
  return {
    workshopId,
    title: typeof cand.title === 'string' ? cand.title.trim() : '',
    port,
    streamToken,
    width: Number(cand.width) || 0,
    height: Number(cand.height) || 0,
    fps: Number(cand.fps) || 30,
    previewUrl: typeof cand.previewUrl === 'string' ? cand.previewUrl.trim() : '',
    switchSeq: Number(cand.switchSeq) || 0,
  }
}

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

function wpInsertLibraryItemWithEviction(remainingItems, newItem, maxItems = WP_MAX_LIBRARY) {
  const combined = prioritizePinnedWallpaperItems([newItem, ...(Array.isArray(remainingItems) ? remainingItems : [])])
  if (combined.length <= maxItems) {
    return { kept: combined, evicted: [] }
  }
  const toEvict = combined.length - maxItems
  const candidates = combined
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item && item.id !== newItem.id)
    .sort((a, b) => (
      Number(Boolean(a.item.pinned)) - Number(Boolean(b.item.pinned))
      || (Number(a.item.savedAt) || 0) - (Number(b.item.savedAt) || 0)
      || b.index - a.index
    ))
  const evicted = candidates.slice(0, toEvict).map(({ item }) => item)
  const evictedSet = new Set(evicted)
  return {
    kept: combined.filter((it) => !evictedSet.has(it)),
    evicted,
  }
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

export function planOrphanWallpaperCleanup(keys, libraryRecord) {
  if (!libraryRecord || typeof libraryRecord !== 'object' || !Array.isArray(libraryRecord.items)) {
    return { ready: false, orphans: [] }
  }
  return { ready: true, orphans: orphanWallpaperIds(keys, libraryRecord.items) }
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

export function computeWallpaperCssVars(cfg = {}) {
  const clampNum = (v, fallback, min, max) => {
    const n = (v === undefined || v === null || v === '') ? fallback : Number(v)
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback
  }
  const opacity = clampNum(cfg?.wallpaperOpacity, 45, 0, 100)
  const blur = clampNum(cfg?.wallpaperBlur, 0, 0, 24)
  const scrim = clampNum(cfg?.wallpaperScrim, 35, 0, 100)
  const overlay = clampNum(cfg?.wallpaperConvOverlay, 40, 0, 100)
  return {
    '--op-wp-opacity': String(opacity / 100),
    '--op-wp-blur': `${blur}px`,
    '--op-wp-scrim': String(scrim / 100),
    '--op-wp-conv-overlay': String(overlay / 100),
    '--op-wp-conv-overlay-pct': `${overlay}%`,
  }
}

/**
 * Pure gate for upstream Obsidian Prism wallpaper pointer parallax eligibility.
 */
export function isWallpaperParallaxEligible({
  enabled = true,
  wallpaperEnabled = false,
  wallpaperParallax = true,
  motionLevel = 'standard',
  reducedMotion = false,
  batterySaver = false,
  externalWallpaper = false,
  hidden = false,
  blurred = false,
  hasMedia = false,
} = {}) {
  if (!enabled || !wallpaperEnabled || wallpaperParallax === false || !hasMedia) return false
  if (hidden || blurred || reducedMotion || batterySaver || externalWallpaper) return false
  const level = String(motionLevel || 'standard').trim().toLowerCase()
  if (level === 'off') return false
  return true
}

/**
 * Pure opposite-direction depth parallax math (1:1 upstream `wallpaper-runtime.js` & `optics-vars-applier.js` parity:
 * `maxShift` 4.5px in standard, 6px in ultra, gentle 2.5px in subtle; `scale(1.022)` overscan in cover mode).
 */
export function computeWallpaperParallaxTransform(
  clientX,
  clientY,
  viewportWidth = 1280,
  viewportHeight = 720,
  opts = {},
) {
  const vw = Math.max(1, Number(viewportWidth) || 1280)
  const vh = Math.max(1, Number(viewportHeight) || 720)
  const rawX = Number(clientX)
  const rawY = Number(clientY)
  const nx = Number.isFinite(rawX) ? Math.max(-1, Math.min(1, (rawX / vw) * 2 - 1)) : 0
  const ny = Number.isFinite(rawY) ? Math.max(-1, Math.min(1, (rawY / vh) * 2 - 1)) : 0
  const level = String(opts?.motionLevel || 'standard').trim().toLowerCase()
  const fit = opts?.fit === 'contain' ? 'contain' : 'cover'
  const maxShift = level === 'ultra' ? 6 : level === 'subtle' ? 2.5 : 4.5
  const scale = fit === 'contain' ? 1 : (level === 'subtle' ? 1.016 : 1.022)
  const px = (-nx * maxShift).toFixed(2)
  const py = (-ny * maxShift).toFixed(2)
  return {
    px,
    py,
    scale,
    nx,
    ny,
    transform: `translate3d(${px}px, ${py}px, 0) scale(${scale})`,
  }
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

// Read the latest index and commit the new selection, blobs and legacy copy together.
async function idbRemoveWallpaperItems(wanted) {
  let result = null
  await wpTransaction('readwrite', (store) => {
    const request = store.get(WP_LIBRARY_KEY)
    request.onsuccess = () => {
      const lib = request.result
      if (!Array.isArray(lib?.items)) return
      const removed = lib.items.filter(item => item?.id && wanted.has(item.id))
      if (!removed.length) return
      const items = lib.items.filter(item => !wanted.has(item?.id))
      const reselect = wanted.has(lib.activeId)
      const activeId = reselect ? (items[0]?.id || null) : lib.activeId
      store.put({ ...lib, items, activeId }, WP_LIBRARY_KEY)
      for (const { id } of removed) store.delete(`item:${id}`)
      if (reselect || !items.length) store.delete(WP_RECORD_KEY)
      result = { items, activeId, count: removed.length }
    }
    return request
  })
  return result
}

async function idbCleanupOrphans() {
  const db = await openWallpaperDb()
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(WP_STORE_NAME, 'readwrite')
      const objStore = tx.objectStore(WP_STORE_NAME)
      let libResult
      let keysResult
      let libDone = false
      let keysDone = false
      let removedCount = 0
      let latestItems = null

      const tryDelete = () => {
        if (!libDone || !keysDone) return
        const plan = planOrphanWallpaperCleanup(keysResult, libResult)
        if (!plan.ready) {
          removedCount = 0
          return
        }
        latestItems = prioritizePinnedWallpaperItems(libResult.items.slice(0, WP_MAX_LIBRARY))
        for (const key of plan.orphans) {
          objStore.delete(key)
        }
        removedCount = plan.orphans.length
      }

      const libReq = objStore.get(WP_LIBRARY_KEY)
      const keysReq = objStore.getAllKeys()
      libReq.onsuccess = () => { libResult = libReq.result; libDone = true; tryDelete() }
      keysReq.onsuccess = () => { keysResult = keysReq.result; keysDone = true; tryDelete() }
      tx.onabort = tx.onerror = () => reject(tx.error || new Error('Wallpaper cleanup transaction aborted'))
      tx.oncomplete = () => resolve({ removedCount, latestItems })
    })
  } finally {
    db.close()
  }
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
      async ensureLibraryIndex() { return false },
      isLibraryHydrated() { return true },
      getMeta() { return null },
      getLibrary() { return [] },
      getOpticsSnapshot() { return null },
      selectSwatch() {},
      applySteamVideo() { return false },
      applyLiveScene() { return false },
      stopLiveScene() {},
      getWeActiveState() { return { kind: null, id: null, title: null, previewUrl: null, playerState: null, activeScene: null } },
      toggleAdmire() {},
      isAdmiring() { return false },
      dispose() {},
    }
  }

  let layer = null
  let stageEl = null
  let mediaEl = null
  let procCanvas = null
  let procCtx = null
  let procRaf = 0
  let procTime = 0
  let procLastTs = 0
  let procPtr = { x: 0, y: 0 }
  let procTargetPtr = { x: 0, y: 0 }
  let parallaxRafId = 0
  let pendingParallax = null
  let pointerBound = false
  let currentParallaxScale = 1
  let scrimEl = null
  let grainEl = null
  let admirePill = null
  let currentObjectUrl = null
  let currentMeta = null
  let libraryItems = [] // [{ id, name, kind, thumb, savedAt }]
  let libraryHydrated = false
  let libraryHydratePromise = null
  let mediaGen = 0
  let hydrateInFlight = null
  let hydrateInFlightGen = 0
  let lastSavedAt = 0
  let lastActiveId = null
  let destroyed = false
  let blurred = false
  let admiring = false
  let micaSampleCanvas = null
  let dnaSampleCanvas = null
  let currentDna = null
  let currentDnaKey = ''
  let currentOptics = null
  let lastOpticsSig = ''
  let videoResampleTimer = 0
  let themeObs = null
  let weActiveRecord = null
  let liveScenePlayer = null
  let liveSceneInfo = null
  let liveSceneOpticsLastAt = 0
  let liveSceneReattachGen = 0
  let steamPreviewImg = null
  let applyingWe = false

  const clearSteamPreviewImg = () => {
    if (!steamPreviewImg) return
    try {
      steamPreviewImg.onload = null
      steamPreviewImg.onerror = null
      steamPreviewImg.src = ''
    } catch { /* ignore */ }
    steamPreviewImg = null
  }

  const getWeActiveState = () => ({
    kind: weActiveRecord?.kind || null,
    id: weActiveRecord ? (weActiveRecord.kind === 'live-scene' ? weActiveRecord.workshopId : weActiveRecord.id) : null,
    title: weActiveRecord?.title || null,
    previewUrl: weActiveRecord?.previewUrl || null,
    playerState: liveScenePlayer ? liveScenePlayer.getState() : null,
    activeScene: liveSceneInfo ? { ...liveSceneInfo } : null,
  })

  const emitWeStateChange = () => {
    try {
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        const Ev = typeof CustomEvent === 'function' ? CustomEvent : null
        const detail = getWeActiveState()
        window.dispatchEvent(Ev ? new Ev('dsh-prism-we-state-change', { detail }) : { type: 'dsh-prism-we-state-change', detail })
      }
    } catch { /* ignore */ }
  }

  const notifyHostPlaybackLiveScene = (action) => {
    if (typeof fetch !== 'function') return
    const path = action === 'pause'
      ? '/api/dsh-obsidian-prism/we/scene/pause'
      : (action === 'resume' ? '/api/dsh-obsidian-prism/we/scene/resume' : '')
    if (!path) return
    try {
      const p = fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      })
      if (p && typeof p.catch === 'function') p.catch(() => {})
    } catch { /* ignore */ }
  }

  const notifyHostStopLiveScene = (workshopId) => {
    if (typeof fetch !== 'function') return
    try {
      const p = fetch('/api/dsh-obsidian-prism/we/scene/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workshopId ? { workshopId } : {}),
      })
      if (p && typeof p.catch === 'function') p.catch(() => {})
    } catch { /* ignore */ }
  }

  const clearVideoResampleTimer = () => {
    if (videoResampleTimer) {
      clearTimeout(videoResampleTimer)
      videoResampleTimer = 0
    }
  }

  const syncMicaThemeObserver = (watch) => {
    if (!watch || destroyed) {
      if (themeObs) {
        try { themeObs.disconnect() } catch { /* ignore */ }
        themeObs = null
      }
      return
    }
    if (!themeObs && document.body && typeof MutationObserver === 'function') {
      try {
        themeObs = new MutationObserver(() => {
          if (!destroyed) sampleOpticsFromMedia(false)
        })
        themeObs.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] })
      } catch { themeObs = null }
    }
  }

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

  const emitOpticsChange = (bundle) => {
    const sig = bundle
      ? `${bundle.adaptiveTint ? 1 : 0}|${bundle.selectedSwatchIndex}|${bundle.persona}|${bundle.archetype}|${bundle.brand?.hex || ''}|${bundle.directorMood}|${bundle.surfaceMode}|${bundle.apcaLc}`
      : 'off'
    if (sig === lastOpticsSig) return
    lastOpticsSig = sig
    try {
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        const Ev = typeof CustomEvent === 'function' ? CustomEvent : null
        window.dispatchEvent(Ev ? new Ev('dsh-prism-wp-optics-change', { detail: bundle || null }) : { type: 'dsh-prism-wp-optics-change', detail: bundle || null })
      }
    } catch { /* ignore */ }
  }

  let chromeSyncTick = 0
  let chromeSyncRaf = 0

  const syncWindowsTitlebarProbe = () => {
    if (!document.body || !document.body.style) return
    if (chromeSyncRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(chromeSyncRaf)
      chromeSyncRaf = 0
    }
    const pulse = () => {
      chromeSyncRaf = 0
      if (destroyed || !document.body || !document.body.style) return
      chromeSyncTick = (chromeSyncTick + 1) & 1023
      try {
        document.body.style.setProperty('--op-wp-chrome-tick', String(chromeSyncTick))
      } catch { /* ignore */ }
    }
    if (typeof requestAnimationFrame === 'function') {
      chromeSyncRaf = requestAnimationFrame(pulse)
    } else {
      pulse()
    }
  }

  const clearMicaVars = () => {
    currentOptics = null
    if (chromeSyncRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(chromeSyncRaf)
      chromeSyncRaf = 0
    }
    const root = document.documentElement
    if (!root) {
      emitOpticsChange(null)
      return
    }
    for (const attr of [
      'data-dsh-prism-wallpaper-mica',
      'data-dsh-prism-wp-tint',
      'data-dsh-prism-wp-brand',
      'data-dsh-prism-wp-persona',
      'data-dsh-prism-wp-mono',
      'data-dsh-prism-wp-mood',
      'data-dsh-prism-wp-surface',
      'data-dsh-prism-wp-grain',
    ]) {
      root.removeAttribute(attr)
    }
    for (const k of WP_OPTICS_CSS_VAR_NAMES) {
      root.style.removeProperty(k)
    }
    root.style.removeProperty('--op-mica-side')
    root.style.removeProperty('--op-mica-input')
    root.style.removeProperty('--op-mica-accent')
    if (document.body && document.body.style) {
      try { document.body.style.removeProperty('--op-wp-chrome-tick') } catch { /* ignore */ }
    }
    emitOpticsChange(null)
  }

  const isBuiltinWorldActive = (cfg) => Boolean(
    cfg && cfg.enabled && cfg.wallpaperEnabled && wpResolveBuiltinWorldId(cfg.wallpaperBuiltin) !== 'none'
  )

  const getActiveMediaSource = (cfg) => {
    if (isBuiltinWorldActive(cfg)) return procCanvas
    if (liveScenePlayer) {
      const st = liveScenePlayer.getState()
      if (st.hasFirstFrame) return liveScenePlayer.getCanvas() || liveScenePlayer.getCoverEl()
      return liveScenePlayer.getCoverEl() || liveScenePlayer.getCanvas()
    }
    return mediaEl
  }

  const getActiveMediaKey = (cfg) => {
    const builtinId = wpResolveBuiltinWorldId(cfg?.wallpaperBuiltin)
    if (builtinId !== 'none') return `builtin:${builtinId}`
    if (liveSceneInfo && liveSceneInfo.workshopId) return `we-live:${liveSceneInfo.workshopId}`
    if (weActiveRecord?.kind === 'live-scene' && weActiveRecord.workshopId) return `we-live:${weActiveRecord.workshopId}`
    if (weActiveRecord?.kind === 'steam-video' && weActiveRecord.id) return `we-video:${weActiveRecord.id}`
    if (currentMeta && currentMeta.id) return `local:${currentMeta.id}`
    return ''
  }

  const sampleDnaPixels = (source, isDark, fallbackAccentRgb) => {
    if (!source) return null
    if (source.tagName === 'IMG' && source.complete === false) return null
    if (source.tagName === 'VIDEO' && Number(source.readyState || 0) < 2) return null
    try {
      if (!dnaSampleCanvas) {
        dnaSampleCanvas = document.createElement('canvas')
        dnaSampleCanvas.width = 64
        dnaSampleCanvas.height = 36
      }
      const ctx = dnaSampleCanvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) return null
      ctx.clearRect(0, 0, 64, 36)
      ctx.drawImage(source, 0, 0, 64, 36)
      const imgData = ctx.getImageData(0, 0, 64, 36)
      if (!imgData || !imgData.data) return null
      return analyzeWallpaperDna(imgData.data, 64, 36, {
        isLight: !isDark,
        fallbackAccentRgb,
      })
    } catch {
      return null
    }
  }

  const applyOpticsBundleToDom = (bundle, cfg) => {
    const root = document.documentElement
    if (!root || !bundle) return
    currentOptics = bundle
    for (const [k, v] of Object.entries(bundle.cssVars)) {
      root.style.setProperty(k, v)
    }
    if (cfg.wallpaperMica !== false) root.setAttribute('data-dsh-prism-wallpaper-mica', '1')
    else root.removeAttribute('data-dsh-prism-wallpaper-mica')

    root.setAttribute('data-dsh-prism-wp-tint', bundle.adaptiveTint ? '1' : '0')
    const yieldBrandToExt = Boolean(
      root.getAttribute('data-dsh-prism-ext-theme-yield') === '1'
      || (cfg.palette === 'host' && root.getAttribute('data-dsh-prism-ext-theme') === '1')
    )
    if (bundle.adaptiveTint && !yieldBrandToExt) {
      root.setAttribute('data-dsh-prism-wp-brand', '1')
    } else {
      root.removeAttribute('data-dsh-prism-wp-brand')
    }
    if (bundle.adaptiveTint && bundle.persona) {
      root.setAttribute('data-dsh-prism-wp-persona', bundle.persona)
    } else {
      root.removeAttribute('data-dsh-prism-wp-persona')
    }
    if (bundle.adaptiveTint && bundle.isMonochrome) {
      root.setAttribute('data-dsh-prism-wp-mono', '1')
    } else {
      root.removeAttribute('data-dsh-prism-wp-mono')
    }
    root.setAttribute('data-dsh-prism-wp-mood', bundle.directorMood || 'auto')
    root.setAttribute('data-dsh-prism-wp-surface', bundle.surfaceMode || 'clear')

    const grainOn = Boolean(cfg.wallpaperFilmGrain !== false && cfg.motionLevel !== 'off' && !batterySaverActive())
    if (grainOn) {
      root.setAttribute('data-dsh-prism-wp-grain', '1')
      if (grainEl && !grainEl.style.backgroundImage) {
        const uri = getWallpaperBlueNoiseUri(document)
        if (uri) grainEl.style.backgroundImage = `url("${uri}")`
      }
    } else {
      root.removeAttribute('data-dsh-prism-wp-grain')
    }
    syncWindowsTitlebarProbe()
    emitOpticsChange(bundle)
  }

  let lastSampleOpticsSig = ''

  const sampleOpticsFromMedia = (forceResample = false) => {
    const cfg = store.get()
    const root = document.documentElement
    const source = getActiveMediaSource(cfg)
    if (!root) return
    const builtinOn = isBuiltinWorldActive(cfg)
    const active = Boolean(cfg.enabled && cfg.wallpaperEnabled && (currentMeta || builtinOn))
    if (!active || (!source && !builtinOn)) {
      lastSampleOpticsSig = ''
      clearMicaVars()
      return
    }
    const isDark = Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme'))
    const mediaKey = getActiveMediaKey(cfg)
    const extYield = root.getAttribute('data-dsh-prism-ext-theme-yield') || ''
    const extTheme = root.getAttribute('data-dsh-prism-ext-theme') || ''
    const grainOn = Boolean(cfg.wallpaperFilmGrain !== false && cfg.motionLevel !== 'off' && !batterySaverActive())
    const opticsSig = [
      mediaKey, isDark ? 'd' : 'l', cfg.palette, cfg.lightPreset, cfg.wallpaperBuiltin,
      cfg.wallpaperSwatchIndex, cfg.wallpaperAdaptiveTint, cfg.wallpaperSurfaceCohesion,
      cfg.wallpaperDirectorMood, cfg.wallpaperMica, cfg.wallpaperOpacity, cfg.wallpaperScrim,
      cfg.wallpaperBlur, cfg.wallpaperFit, grainOn ? '1' : '0', extYield, extTheme,
    ].join('|')
    if (!forceResample && currentOptics && !currentDna?.isFallbackDna && opticsSig === lastSampleOpticsSig) return
    lastSampleOpticsSig = opticsSig
    const cacheTag = `${mediaKey}|${isDark ? 'dark' : 'light'}`
    const fallbackAccent = cfg.palette === 'warm' ? [217, 119, 87] : [102, 157, 246]

    let dna = (!forceResample && currentDna && currentDnaKey === cacheTag && !currentDna.isFallbackDna)
      ? currentDna
      : (!forceResample && mediaKey ? getCachedWallpaperDna(mediaKey, isDark) : null)

    if (!dna && source) {
      dna = sampleDnaPixels(source, isDark, fallbackAccent)
      if (dna && !dna.isFallbackDna && mediaKey) {
        setCachedWallpaperDna(mediaKey, isDark, dna)
      }
    }
    if (!dna) {
      dna = buildFallbackWallpaperDna(fallbackAccent, !isDark)
    }
    currentDna = dna
    currentDnaKey = cacheTag

    const bundle = computeWallpaperOpticsBundle(dna, cfg, isDark)
    // Only run legacy 30x17 GPU->CPU Mica pixel readback when adaptiveTint is OFF
    if (cfg.wallpaperMica !== false && !bundle.adaptiveTint && source) {
      try {
        if (!micaSampleCanvas) {
          micaSampleCanvas = document.createElement('canvas')
          micaSampleCanvas.width = 30
          micaSampleCanvas.height = 17
        }
        const mctx = micaSampleCanvas.getContext('2d', { willReadFrequently: true })
        if (mctx) {
          mctx.drawImage(source, 0, 0, 30, 17)
          const imgData = mctx.getImageData(0, 0, 30, 17)
          const mica = computeMicaVarsFromRgba(imgData.data, 30, 17, isDark)
          if (mica) {
            bundle.cssVars['--op-mica-side'] = mica.side
            bundle.cssVars['--op-mica-input'] = mica.input
            bundle.cssVars['--op-mica-accent'] = mica.accent
          }
        }
      } catch { /* keep OKLCH bundle values */ }
    }
    applyOpticsBundleToDom(bundle, cfg)
  }

  const sampleMicaFromMedia = () => sampleOpticsFromMedia(false)

  const applyLiveFrameOptics = (rgba30x17, rgba64x36, meta = {}) => {
    if (destroyed || !liveScenePlayer) return
    const cfg = store.get()
    if (!cfg.enabled || !cfg.wallpaperEnabled || isBuiltinWorldActive(cfg)) return
    const now = Date.now()
    if (!meta.firstInScene && liveSceneOpticsLastAt > 0 && (now - liveSceneOpticsLastAt) < 900) return
    liveSceneOpticsLastAt = now
    const isDark = Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme'))
    const fallbackAccent = cfg.palette === 'warm' ? [217, 119, 87] : [102, 157, 246]
    const dnaW = Number(meta.dnaWidth) || 64
    const dnaH = Number(meta.dnaHeight) || 36
    let dna = null
    if (rgba64x36 && rgba64x36.length >= dnaW * dnaH * 4) {
      dna = analyzeWallpaperDna(rgba64x36, dnaW, dnaH, { isLight: !isDark, fallbackAccentRgb: fallbackAccent })
    }
    if (!dna) {
      dna = currentDna || buildFallbackWallpaperDna(fallbackAccent, !isDark)
    }
    const mediaKey = getActiveMediaKey(cfg)
    currentDna = dna
    currentDnaKey = `${mediaKey}|${isDark ? 'dark' : 'light'}`
    if (dna && !dna.isFallbackDna && mediaKey) {
      setCachedWallpaperDna(mediaKey, isDark, dna)
    }
    const bundle = computeWallpaperOpticsBundle(dna, cfg, isDark)
    if (cfg.wallpaperMica !== false && !bundle.adaptiveTint && rgba30x17 && rgba30x17.length >= 30 * 17 * 4) {
      const mica = computeMicaVarsFromRgba(rgba30x17, Number(meta.width) || 30, Number(meta.height) || 17, isDark)
      if (mica) {
        bundle.cssVars['--op-mica-side'] = mica.side
        bundle.cssVars['--op-mica-input'] = mica.input
        bundle.cssVars['--op-mica-accent'] = mica.accent
      }
    }
    lastSampleOpticsSig = ''
    applyOpticsBundleToDom(bundle, cfg)
  }

  let admireIgnoreClick = false
  let admireArmTimer = 0

  const exitAdmire = () => {
    admireIgnoreClick = false
    if (admireArmTimer) { clearTimeout(admireArmTimer); admireArmTimer = 0 }
    if (!admiring) return
    admiring = false
    if (document.documentElement) document.documentElement.removeAttribute('data-dsh-prism-admire')
    if (admirePill && admirePill.parentNode) admirePill.parentNode.removeChild(admirePill)
    admirePill = null
  }

  const enterAdmire = () => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.wallpaperEnabled || (!currentMeta && wpResolveBuiltinWorldId(cfg.wallpaperBuiltin) === 'none')) return
    if (admiring) return
    admiring = true
    // Defer arming document-level click-to-exit until after the current event turn so
    // clicking an Admire button (e.g. inside Studio Shadow DOM) does not immediately exit.
    admireIgnoreClick = true
    if (admireArmTimer) clearTimeout(admireArmTimer)
    admireArmTimer = setTimeout(() => {
      admireArmTimer = 0
      admireIgnoreClick = false
    }, 0)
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

  const stopProceduralLoop = () => {
    if (procRaf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(procRaf)
    procRaf = 0
    procLastTs = 0
  }

  const sizeProceduralCanvas = () => {
    if (!procCanvas) return
    const vw = Math.max(320, Math.min(1280, Math.round((window.innerWidth || 1280) * 0.65)))
    const vh = Math.max(200, Math.min(720, Math.round((window.innerHeight || 720) * 0.65)))
    if (procCanvas.width !== vw || procCanvas.height !== vh) {
      procCanvas.width = vw
      procCanvas.height = vh
    }
  }

  const paintProceduralFrame = (cfg, dt = 0) => {
    if (!procCanvas || !procCtx) return
    const worldId = wpResolveBuiltinWorldId(cfg.wallpaperBuiltin)
    if (worldId === 'none') return
    sizeProceduralCanvas()
    procTime += dt
    procPtr.x += (procTargetPtr.x - procPtr.x) * 0.08
    procPtr.y += (procTargetPtr.y - procPtr.y) * 0.08
    const isDark = Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme'))
    const prof = wpResolveThemeProfile(isDark, cfg.palette, cfg.lightPreset)
    const withDust = cfg.motionLevel !== 'off' && !reducedMotion()
    wpRenderBuiltinWorld(procCtx, worldId, procCanvas.width, procCanvas.height, procTime, procPtr, prof, withDust)
  }

  const syncProceduralWorld = (cfg) => {
    const builtinActive = isBuiltinWorldActive(cfg)
    if (!builtinActive) {
      stopProceduralLoop()
      if (procCanvas && procCanvas.parentNode) procCanvas.parentNode.removeChild(procCanvas)
      procCanvas = null
      procCtx = null
      if (mediaEl) mediaEl.style.display = ''
      return
    }
    ensureLayer()
    if (mediaEl) {
      mediaEl.style.display = 'none'
      if (mediaEl.tagName === 'VIDEO') {
        try { mediaEl.pause() } catch { /* ignore */ }
      }
    }
    if (!procCanvas || !procCanvas.isConnected) {
      procCanvas = document.createElement('canvas')
      procCanvas.className = 'op-wp-media op-wp-procedural'
      procCanvas.setAttribute('aria-hidden', 'true')
      procCtx = procCanvas.getContext ? procCanvas.getContext('2d') : null
      ;(stageEl || layer).appendChild(procCanvas)
    }
    paintProceduralFrame(cfg, 0)
    const shouldAnimate = !document.hidden
      && !blurred
      && !reducedMotion()
      && !batterySaverActive()
      && !isExternalWallpaperActive()
      && cfg.motionLevel !== 'off'
      && cfg.motionLevel !== 'subtle'
      && typeof requestAnimationFrame === 'function'
    if (!shouldAnimate) {
      stopProceduralLoop()
      return
    }
    if (!procRaf) {
      const tick = (ts) => {
        procRaf = 0
        if (destroyed) return
        const liveCfg = store.get()
        if (!isBuiltinWorldActive(liveCfg) || document.hidden || blurred || reducedMotion() || batterySaverActive() || isExternalWallpaperActive() || liveCfg.motionLevel === 'off' || liveCfg.motionLevel === 'subtle') {
          return
        }
        if (procLastTs && ts - procLastTs < 56) {
          procRaf = requestAnimationFrame(tick)
          return
        }
        const dt = procLastTs ? Math.min(0.08, (ts - procLastTs) / 1000) : 0.016
        procLastTs = ts
        paintProceduralFrame(liveCfg, dt)
        procRaf = requestAnimationFrame(tick)
      }
      procRaf = requestAnimationFrame(tick)
    }
  }

  const cancelParallaxRaf = () => {
    if (parallaxRafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(parallaxRafId)
    }
    parallaxRafId = 0
    pendingParallax = null
  }

  const resetStageTransform = () => {
    cancelParallaxRaf()
    currentParallaxScale = 1
    if (stageEl && stageEl.style) {
      stageEl.style.transform = ''
    }
  }

  const isExternalWallpaperActive = () => (
    document.documentElement?.getAttribute?.('data-dsh-prism-ext-wallpaper') === '1'
  )

  const isParallaxEligibleNow = (cfg = store.get()) => {
    if (destroyed) return false
    const extWallpaper = isExternalWallpaperActive()
    const hasMedia = Boolean(currentMeta || isBuiltinWorldActive(cfg))
    return isWallpaperParallaxEligible({
      enabled: cfg?.enabled,
      wallpaperEnabled: cfg?.wallpaperEnabled,
      wallpaperParallax: cfg?.wallpaperParallax,
      motionLevel: cfg?.motionLevel,
      reducedMotion: reducedMotion(),
      batterySaver: batterySaverActive(),
      externalWallpaper: extWallpaper,
      hidden: Boolean(document.hidden),
      blurred,
      hasMedia,
    })
  }

  const flushParallaxFrame = () => {
    parallaxRafId = 0
    const next = pendingParallax
    pendingParallax = null
    if (destroyed || !next) return
    const cfg = store.get()
    if (!isParallaxEligibleNow(cfg)) {
      resetStageTransform()
      return
    }
    if (stageEl && stageEl.style) {
      stageEl.style.transform = next.transform
    }
  }

  const syncParallaxListener = () => {
    const cfg = store.get()
    const wantParallax = isParallaxEligibleNow(cfg)
    const wantProcPtr = Boolean(
      procCanvas
      && isBuiltinWorldActive(cfg)
      && !isExternalWallpaperActive()
      && !document.hidden
      && !blurred
      && !reducedMotion()
      && !batterySaverActive()
      && cfg.motionLevel !== 'off'
      && cfg.motionLevel !== 'subtle'
    )
    if (!wantParallax) {
      resetStageTransform()
    } else {
      const nextScale = cfg.wallpaperFit === 'contain' ? 1 : (cfg.motionLevel === 'subtle' ? 1.016 : 1.022)
      const scaleChanged = nextScale !== currentParallaxScale
      currentParallaxScale = nextScale
      if (stageEl && stageEl.style && (!stageEl.style.transform || scaleChanged)) {
        stageEl.style.transform = `translate3d(0px, 0px, 0) scale(${nextScale})`
      }
    }
    const wantBind = wantParallax || wantProcPtr
    if (wantBind !== pointerBound) {
      pointerBound = wantBind
      try {
        if (wantBind) window.addEventListener('pointermove', onPointerMove, { passive: true })
        else window.removeEventListener('pointermove', onPointerMove)
      } catch { /* ignore */ }
    }
  }

  const syncPlayback = () => {
    const cfg = store.get()
    if (isBuiltinWorldActive(cfg)) {
      syncProceduralWorld(cfg)
      syncParallaxListener()
      return
    }
    syncParallaxListener()
    if (liveScenePlayer) {
      const shouldRunLive = cfg.enabled && cfg.wallpaperEnabled && !isExternalWallpaperActive()
      if (shouldRunLive) liveScenePlayer.resume()
      else liveScenePlayer.pause()
    }
    if (!mediaEl || mediaEl.tagName !== 'VIDEO') return
    const shouldPlay = cfg.enabled && cfg.wallpaperEnabled && !document.hidden && !blurred && !reducedMotion() && !batterySaverActive() && !isExternalWallpaperActive()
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
    const builtinOn = isBuiltinWorldActive(cfg)
    const active = Boolean(cfg.enabled && cfg.wallpaperEnabled && (currentMeta || builtinOn))
    if (!active && admiring) exitAdmire()
    syncProceduralWorld(cfg)
    if (root) {
      const hasAttr = (name) => (typeof root.hasAttribute === 'function' ? root.hasAttribute(name) : root.getAttribute?.(name) != null)
      if (active) {
        if (root.getAttribute?.('data-dsh-prism-wallpaper') !== 'on') root.setAttribute('data-dsh-prism-wallpaper', 'on')
        const blurVal = Number(cfg.wallpaperBlur) || 0
        if (blurVal > 0) {
          if (root.getAttribute?.('data-dsh-prism-wp-blur') !== '1') root.setAttribute('data-dsh-prism-wp-blur', '1')
        } else if (hasAttr('data-dsh-prism-wp-blur')) {
          root.removeAttribute('data-dsh-prism-wp-blur')
        }
      } else {
        if (hasAttr('data-dsh-prism-wallpaper')) root.removeAttribute('data-dsh-prism-wallpaper')
        if (hasAttr('data-dsh-prism-wp-blur')) root.removeAttribute('data-dsh-prism-wp-blur')
      }
      const vars = computeWallpaperCssVars(cfg)
      const canReadStyle = typeof root.style?.getPropertyValue === 'function'
      for (const [k, v] of Object.entries(vars)) {
        if (!canReadStyle || root.style.getPropertyValue(k) !== v) root.style.setProperty(k, v)
      }
    }
    if (active && !layer) {
      ensureLayer()
    }
    if (layer) {
      layer.style.display = active ? 'block' : 'none'
    }
    if (active) {
      sampleOpticsFromMedia(false)
      syncMicaThemeObserver(true)
    } else {
      syncMicaThemeObserver(false)
      clearMicaVars()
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
    stageEl = document.createElement('div')
    stageEl.className = 'op-wp-stage'
    stageEl.setAttribute('aria-hidden', 'true')
    scrimEl = document.createElement('div')
    scrimEl.className = 'op-wp-scrim'
    grainEl = document.createElement('div')
    grainEl.className = 'op-wp-grain'
    layer.appendChild(stageEl)
    layer.appendChild(scrimEl)
    layer.appendChild(grainEl)
    document.body.insertBefore(layer, document.body.firstChild)
  }

  const ensureLibraryIndex = async () => {
    if (libraryHydrated) return true
    if (libraryHydratePromise) return libraryHydratePromise
    libraryHydratePromise = (async () => {
      try {
        const lib = await idbGetKey(WP_LIBRARY_KEY)
        if (destroyed) return false
        if (lib && Array.isArray(lib.items)) {
          libraryItems = prioritizePinnedWallpaperItems(lib.items.slice(0, WP_MAX_LIBRARY))
          lastActiveId = lib.activeId || null
        }
        libraryHydrated = true
        return true
      } catch {
        return false
      } finally {
        libraryHydratePromise = null
      }
    })()
    return libraryHydratePromise
  }

  const persistLibraryIndex = async () => {
    if (!libraryHydrated && libraryItems.length === 0) return
    try {
      await idbPutKey(WP_LIBRARY_KEY, {
        activeId: currentMeta ? currentMeta.id : lastActiveId,
        items: libraryItems.slice(0, WP_MAX_LIBRARY),
      })
    } catch { /* ignore */ }
  }

  const cleanupLibraryOrphans = async () => {
    try {
      const { removedCount, latestItems } = await idbCleanupOrphans()
      if (!destroyed && Array.isArray(latestItems)) {
        libraryItems = latestItems
        libraryHydrated = true
      }
      return removedCount
    } catch {
      return 0
    }
  }

  const detachMediaEl = () => {
    if (!mediaEl) return
    const prev = mediaEl
    mediaEl = null
    if (prev.tagName === 'VIDEO') {
      try { prev.pause() } catch { /* ignore */ }
      try { prev.removeAttribute('src') } catch { /* ignore */ }
      try { prev.load?.() } catch { /* ignore */ }
    } else {
      try { prev.removeAttribute('src') } catch { /* ignore */ }
    }
    try { if (prev.parentNode) prev.parentNode.removeChild(prev) } catch { /* ignore */ }
  }

  const mountMedia = (src, kind, name, id = 'active') => {
    if (destroyed) return
    clearVideoResampleTimer()
    currentDna = null
    currentDnaKey = ''
    lastSampleOpticsSig = ''
    ensureLayer()
    detachMediaEl()
    let el = null
    const onReady = () => {
      if (destroyed || !el || mediaEl !== el) return
      sampleOpticsFromMedia(true)
      if (kind === 'video') {
        clearVideoResampleTimer()
        videoResampleTimer = setTimeout(() => {
          videoResampleTimer = 0
          if (!destroyed && mediaEl === el && mediaEl.tagName === 'VIDEO') {
            sampleOpticsFromMedia(true)
          }
        }, 1200)
      }
      if (id && libraryItems.length > 0) {
        const entry = libraryItems.find((x) => x.id === id)
        if (entry && !entry.thumb) {
          const thumb = wpCaptureThumbnail(el)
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
      el = v
      mediaEl = v
    } else {
      const img = document.createElement('img')
      img.className = 'op-wp-media'
      img.alt = ''
      img.decoding = 'async'
      img.src = src
      img.addEventListener('load', onReady, { once: true })
      el = img
      mediaEl = img
    }
    ;(stageEl || layer).appendChild(mediaEl)
    currentMeta = { id, kind, name: name || 'wallpaper' }
    applyVisualVars()
    if (kind !== 'video' && mediaEl && mediaEl.complete && mediaEl.naturalWidth > 0) {
      onReady()
    }
  }

  const canApplyHydratedMedia = (gen) => {
    if (destroyed || gen !== mediaGen) return false
    const cfg = store.get()
    return Boolean(cfg && cfg.enabled !== false && cfg.wallpaperEnabled && wpResolveBuiltinWorldId(cfg.wallpaperBuiltin) === 'none')
  }

  const stopLiveScene = (opts = {}) => {
    const silent = Boolean(opts && opts.silent)
    const keepRecord = Boolean(opts && opts.keepRecord)
    const restoreLocal = opts && opts.restoreLocal !== undefined ? Boolean(opts.restoreLocal) : !silent
    const notifyHost = !opts || opts.notifyHost !== false

    liveSceneReattachGen += 1
    const hadLive = Boolean(liveScenePlayer || liveSceneInfo || weActiveRecord?.kind === 'live-scene')
    const prevWorkshopId = liveSceneInfo?.workshopId || weActiveRecord?.workshopId || ''

    if (liveScenePlayer) {
      try { liveScenePlayer.dispose() } catch { /* ignore */ }
      liveScenePlayer = null
    }
    liveSceneInfo = null
    liveSceneOpticsLastAt = 0
    clearSteamPreviewImg()

    if (!keepRecord) {
      weActiveRecord = null
      wpWriteWeActiveRecord(null)
    }

    if (hadLive && notifyHost) {
      notifyHostStopLiveScene(prevWorkshopId)
    }

    if (!silent) {
      if (currentMeta && (currentMeta.kind === 'live-scene' || currentMeta.kind === 'steam-video')) {
        unmountMedia()
      }
      if (!destroyed) {
        applyVisualVars()
        const cfg = store.get()
        if (restoreLocal && cfg.enabled && cfg.wallpaperEnabled && wpResolveBuiltinWorldId(cfg.wallpaperBuiltin) === 'none') {
          void hydrateFromStorage()
        }
      }
      emitWeStateChange()
    }
  }

  const applySteamVideo = (info, internalOpts = {}) => {
    if (destroyed || !info || typeof info !== 'object') return false
    const id = typeof info.id === 'string' ? info.id.trim() : ''
    const videoUrl = typeof info.videoUrl === 'string' ? info.videoUrl.trim() : ''
    if (!id || !wpIsSafeWeMediaUrl(videoUrl)) return false
    const previewUrl = typeof info.previewUrl === 'string' && wpIsSafeWeMediaUrl(info.previewUrl)
      ? info.previewUrl.trim()
      : ''
    const title = typeof info.title === 'string' && info.title.trim() ? info.title.trim() : id

    applyingWe = true
    try {
      mediaGen += 1
      liveSceneReattachGen += 1
      stopLiveScene({ silent: true, keepRecord: true, restoreLocal: false, notifyHost: true })
      revokeUrl()
      clearVideoResampleTimer()
      clearSteamPreviewImg()
      currentDna = null
      currentDnaKey = ''
      lastSampleOpticsSig = ''
      ensureLayer()
      detachMediaEl()

      const record = { kind: 'steam-video', id, title, videoUrl, previewUrl }
      weActiveRecord = record
      if (!internalOpts.skipPersist) wpWriteWeActiveRecord(record)

      const v = document.createElement('video')
      v.className = 'op-wp-media'
      v.src = videoUrl
      if (previewUrl) v.poster = previewUrl
      v.muted = true
      v.loop = true
      v.playsInline = true
      v.preload = 'auto'
      v.crossOrigin = 'anonymous'
      const onVideoReady = () => {
        if (destroyed || mediaEl !== v) return
        sampleOpticsFromMedia(true)
        clearVideoResampleTimer()
        videoResampleTimer = setTimeout(() => {
          videoResampleTimer = 0
          if (!destroyed && mediaEl === v) sampleOpticsFromMedia(true)
        }, 1200)
      }
      v.addEventListener('loadeddata', onVideoReady, { once: true })
      mediaEl = v
      ;(stageEl || layer).appendChild(v)
      currentMeta = { id: `we-video:${id}`, kind: 'steam-video', name: title, workshopId: id, videoUrl, previewUrl }

      if (previewUrl && typeof Image === 'function') {
        try {
          const pImg = new Image()
          pImg.crossOrigin = 'anonymous'
          steamPreviewImg = pImg
          pImg.onload = () => {
            if (destroyed || steamPreviewImg !== pImg || mediaEl !== v) return
            const cfg = store.get()
            const isDark = Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme'))
            const fallbackAccent = cfg.palette === 'warm' ? [217, 119, 87] : [102, 157, 246]
            const dna = sampleDnaPixels(pImg, isDark, fallbackAccent)
            if (dna && !dna.isFallbackDna) {
              const mk = getActiveMediaKey(cfg)
              currentDna = dna
              currentDnaKey = `${mk}|${isDark ? 'dark' : 'light'}`
              if (mk) setCachedWallpaperDna(mk, isDark, dna)
              applyOpticsBundleToDom(computeWallpaperOpticsBundle(dna, cfg, isDark), cfg)
            }
          }
          pImg.src = previewUrl
        } catch { /* ignore headless Image */ }
      }

      const cfg = store.get()
      if (!internalOpts.fromHydrate || !cfg.wallpaperEnabled || wpResolveBuiltinWorldId(cfg.wallpaperBuiltin) !== 'none') {
        store.update({ wallpaperEnabled: true, wallpaperBuiltin: 'none', wallpaperSwatchIndex: 0 })
      }
      applyVisualVars()
      emitWeStateChange()
      return true
    } finally {
      applyingWe = false
    }
  }

  const applyLiveScene = (activeScene, internalOpts = {}) => {
    if (destroyed || !activeScene || typeof activeScene !== 'object') return false
    const workshopId = String(activeScene.workshopId || activeScene.id || '').trim()
    if (!workshopId) return false
    const title = typeof activeScene.title === 'string' && activeScene.title.trim() ? activeScene.title.trim() : workshopId
    const previewUrl = typeof activeScene.previewUrl === 'string' && wpIsSafeWeMediaUrl(activeScene.previewUrl)
      ? activeScene.previewUrl.trim()
      : ''
    const port = Number(activeScene.port) || 0
    const streamToken = String(activeScene.streamToken || activeScene.token || '').trim()
    const width = Number(activeScene.width) || 0
    const height = Number(activeScene.height) || 0
    const fps = Number(activeScene.fps) || 30
    const switchSeq = Number(activeScene.switchSeq) || 0

    applyingWe = true
    try {
      mediaGen += 1
      liveSceneReattachGen += 1
      revokeUrl()
      clearVideoResampleTimer()
      clearSteamPreviewImg()
      detachMediaEl()

      currentDna = null
      currentDnaKey = ''
      lastSampleOpticsSig = ''
      liveSceneOpticsLastAt = 0
      ensureLayer()

      const record = { kind: 'live-scene', workshopId, id: workshopId, title, previewUrl }
      weActiveRecord = record
      if (!internalOpts.skipPersist) wpWriteWeActiveRecord(record)

      liveSceneInfo = { workshopId, title, port, width, height, fps, previewUrl }
      currentMeta = { id: `we-live:${workshopId}`, kind: 'live-scene', name: title, workshopId, previewUrl }

      const scenePayload = { workshopId, title, port, streamToken, width, height, fps, previewUrl, switchSeq }
      if (liveScenePlayer && !liveScenePlayer.getState().disposed) {
        liveScenePlayer.hotSwitch(scenePayload)
      } else {
        liveScenePlayer = createWallpaperLiveScenePlayer({
          container: stageEl || layer,
          canvasClass: 'op-wp-live-scene',
          onFrameSample: applyLiveFrameOptics,
          onStateChange: () => { if (!destroyed) emitWeStateChange() },
          onControlPlayback: (action) => {
            if (!destroyed && (action === 'pause' || action === 'resume')) {
              notifyHostPlaybackLiveScene(action)
            }
          },
          getFit: () => (store.get().wallpaperFit === 'contain' ? 'contain' : 'cover'),
          reducedMotion: () => reducedMotion(),
          batterySaver: () => batterySaverActive(),
        })
        liveScenePlayer.start(scenePayload)
      }

      const cover = liveScenePlayer.getCoverEl()
      if (cover && typeof cover.addEventListener === 'function') {
        cover.addEventListener('load', () => {
          if (!destroyed && liveScenePlayer && !liveScenePlayer.getState().hasFirstFrame) {
            sampleOpticsFromMedia(true)
          }
        }, { once: true })
      }

      const cfg = store.get()
      if (!internalOpts.fromHydrate || !cfg.wallpaperEnabled || wpResolveBuiltinWorldId(cfg.wallpaperBuiltin) !== 'none') {
        store.update({ wallpaperEnabled: true, wallpaperBuiltin: 'none', wallpaperSwatchIndex: 0 })
      }
      applyVisualVars()
      emitWeStateChange()
      return true
    } finally {
      applyingWe = false
    }
  }

  const reattachLiveSceneFromHost = async (record, gen) => {
    if (destroyed || !record || !record.workshopId) return
    const reattachGen = ++liveSceneReattachGen
    weActiveRecord = record
    if (record.previewUrl) {
      mountMedia(record.previewUrl, 'image', record.title || record.workshopId, `we-live-cover:${record.workshopId}`)
      currentMeta = { id: `we-live:${record.workshopId}`, kind: 'live-scene', name: record.title, workshopId: record.workshopId, previewUrl: record.previewUrl }
      applyVisualVars()
    }
    if (typeof fetch !== 'function') return
    const stillValid = () => !destroyed && reattachGen === liveSceneReattachGen && canApplyHydratedMedia(gen)
    try {
      const statusResp = await fetch('/api/dsh-obsidian-prism/we/status', { cache: 'no-store' })
      if (!stillValid()) return
      if (statusResp && statusResp.ok) {
        const statusData = await statusResp.json()
        if (!stillValid()) return
        const running = wpExtractHostActiveScene(statusData)
        if (running && (!running.workshopId || running.workshopId === record.workshopId)) {
          applyLiveScene({
            ...running,
            workshopId: record.workshopId,
            title: running.title || record.title,
            previewUrl: running.previewUrl || record.previewUrl,
          }, { fromHydrate: true, skipPersist: true })
          return
        }
      }
    } catch { /* fall through to start */ }

    if (!stillValid()) return
    try {
      const vw = Math.max(640, Math.min(1920, Math.round(Number(typeof window !== 'undefined' ? window.innerWidth : 1280) || 1280)))
      const vh = Math.max(360, Math.min(1080, Math.round(Number(typeof window !== 'undefined' ? window.innerHeight : 720) || 720)))
      const startResp = await fetch('/api/dsh-obsidian-prism/we/scene/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workshopId: record.workshopId, width: vw, height: vh, fps: 30 }),
      })
      if (!startResp || !startResp.ok) return
      if (!stillValid()) {
        if (!destroyed) notifyHostStopLiveScene(record.workshopId)
        return
      }
      const startData = await startResp.json()
      if (!stillValid()) {
        if (!destroyed) notifyHostStopLiveScene(record.workshopId)
        return
      }
      const started = wpExtractHostActiveScene(startData)
      if (started) {
        applyLiveScene({
          ...started,
          workshopId: record.workshopId,
          title: started.title || record.title,
          previewUrl: started.previewUrl || record.previewUrl,
        }, { fromHydrate: true, skipPersist: true })
      }
    } catch {
      // Host WE bridge offline; static preview cover stays mounted cleanly.
    }
  }

  const hydrateFromStorage = async () => {
    if (hydrateInFlight && hydrateInFlightGen === mediaGen && !currentMeta) return hydrateInFlight
    const gen = ++mediaGen
    hydrateInFlightGen = gen
    const run = (async () => {
      if (!canApplyHydratedMedia(gen)) return
      const weRec = wpReadWeActiveRecord()
      if (weRec && weRec.kind === 'steam-video') {
        applySteamVideo(weRec, { fromHydrate: true, skipPersist: true })
        return
      }
      if (weRec && weRec.kind === 'live-scene') {
        await reattachLiveSceneFromHost(weRec, gen)
        return
      }
      try {
        await ensureLibraryIndex()
        if (!canApplyHydratedMedia(gen)) return
        if (libraryItems.length > 0) {
          await cleanupLibraryOrphans()
          if (!canApplyHydratedMedia(gen)) return
          // An older index may point at a removed item or a blob that no longer exists.
          const ids = libraryItems.map(item => item?.id).filter(Boolean)
          const candidates = ids.includes(lastActiveId) ? [lastActiveId, ...ids.filter(id => id !== lastActiveId)] : ids
          for (const targetId of candidates) {
            const rec = await idbGetKey(`item:${targetId}`)
            if (!canApplyHydratedMedia(gen)) return
            if (rec && rec.blob) {
              revokeUrl()
              currentObjectUrl = URL.createObjectURL(rec.blob)
              lastActiveId = targetId
              mountMedia(currentObjectUrl, rec.kind || 'image', rec.name, targetId)
              return
            }
          }
        }
        // A missing selection (or an intentionally empty v2 library) is not a legacy install.
        const legacy = !libraryItems.length && (await idbGetKey(WP_LIBRARY_KEY)) === null
          ? await idbGetKey(WP_RECORD_KEY)
          : null
        if (!canApplyHydratedMedia(gen)) return
        if (legacy && legacy.blob) {
          const migratedId = `wp-${legacy.savedAt || Date.now()}`
          libraryItems = [{ id: migratedId, name: legacy.name || 'wallpaper', kind: legacy.kind || 'image', thumb: '', savedAt: legacy.savedAt || Date.now() }]
          libraryHydrated = true
          lastActiveId = migratedId
          try {
            await idbPutKey(`item:${migratedId}`, legacy)
            await idbPutKey(WP_LIBRARY_KEY, { activeId: migratedId, items: libraryItems })
          } catch { /* ignore */ }
          if (!canApplyHydratedMedia(gen)) return
          revokeUrl()
          currentObjectUrl = URL.createObjectURL(legacy.blob)
          mountMedia(currentObjectUrl, legacy.kind || 'image', legacy.name, migratedId)
          return
        }
      } catch {
        // IndexedDB absent or empty; try optional host folder route.
      }

      if (!canApplyHydratedMedia(gen) || typeof fetch !== 'function') return
      try {
        const resp = await fetch('/api/dsh-obsidian-prism/wallpapers', { cache: 'no-store' })
        if (!resp.ok || !canApplyHydratedMedia(gen)) return
        const data = await resp.json()
        if (!canApplyHydratedMedia(gen)) return
        const first = data && Array.isArray(data.items) ? data.items[0] : null
        if (first && first.url) {
          mountMedia(first.url, first.kind || 'image', first.name, 'host-0')
        }
      } catch {
        // No host wallpaper folder configured; stay silent.
      }
    })()
    hydrateInFlight = run
    try {
      return await run
    } finally {
      if (hydrateInFlight === run) {
        hydrateInFlight = null
        hydrateInFlightGen = 0
      }
    }
  }

  const setFile = async (file) => {
    if (!file || typeof file.name !== 'string') return false
    const isVideo = (file.type && file.type.startsWith('video/')) || WP_VIDEO_EXT_RE.test(file.name)
    const isAllowed = (file.type && (file.type.startsWith('image/') || file.type.startsWith('video/'))) || WP_ALLOWED_EXT_RE.test(file.name)
    if (!isAllowed) return false
    const gen = ++mediaGen
    await ensureLibraryIndex()
    if (destroyed || gen !== mediaGen) return false
    const kind = isVideo ? 'video' : 'image'
    const id = `wp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    const normalizedName = normalizeWallpaperName(file.name)
    const previous = libraryItems.find((item) => normalizeWallpaperName(item.name) === normalizedName)
    const maxExistingSavedAt = libraryItems.reduce((acc, it) => Math.max(acc, Number(it?.savedAt) || 0), lastSavedAt)
    const savedAt = Math.max(Date.now(), maxExistingSavedAt + 1)
    lastSavedAt = savedAt
    const record = { blob: file, kind, name: file.name, savedAt }
    const duplicateIds = duplicateWallpaperIds(libraryItems, file.name).filter((oldId) => oldId !== id)
    const remaining = libraryItems.filter((x) => normalizeWallpaperName(x.name) !== normalizedName)
    const newItem = { id, name: file.name, kind, thumb: '', pinned: Boolean(previous?.pinned), savedAt: record.savedAt }
    const { kept: nextItems, evicted } = wpInsertLibraryItemWithEviction(remaining, newItem, WP_MAX_LIBRARY)
    try {
      await idbPutKey(`item:${id}`, record)
      if (destroyed || gen !== mediaGen) return false
      await idbPutKey(WP_RECORD_KEY, record)
      if (destroyed || gen !== mediaGen) return false
      libraryItems = nextItems
      libraryHydrated = true
      lastActiveId = id
      await idbPutKey(WP_LIBRARY_KEY, { activeId: id, items: libraryItems })
      // Replacing a same-named wallpaper or evicting a full library slot must not leave orphaned blobs in IndexedDB.
      for (const oldId of duplicateIds) {
        await idbDeleteKey(`item:${oldId}`)
      }
      for (const ev of evicted) {
        if (ev && ev.id && ev.id !== id) await idbDeleteKey(`item:${ev.id}`)
      }
    } catch {
      // Still allow session-only preview even if IndexedDB is blocked
    }
    if (destroyed || gen !== mediaGen) return false
    stopLiveScene({ silent: true, notifyHost: true })
    revokeUrl()
    currentObjectUrl = URL.createObjectURL(file)
    mountMedia(currentObjectUrl, kind, file.name, id)
    store.update({ wallpaperEnabled: true, wallpaperBuiltin: 'none', wallpaperSwatchIndex: 0 })
    emitWeStateChange()
    return true
  }

  const selectFromLibrary = async (id) => {
    if (!id) return false
    const gen = ++mediaGen
    await ensureLibraryIndex()
    if (destroyed || gen !== mediaGen) return false
    try {
      const rec = await idbGetKey(`item:${id}`)
      if (!rec || !rec.blob || destroyed || gen !== mediaGen) return false
      stopLiveScene({ silent: true, notifyHost: true })
      revokeUrl()
      currentObjectUrl = URL.createObjectURL(rec.blob)
      lastActiveId = id
      mountMedia(currentObjectUrl, rec.kind || 'image', rec.name, id)
      await persistLibraryIndex()
      if (destroyed || gen !== mediaGen) return false
      store.update({ wallpaperEnabled: true, wallpaperBuiltin: 'none', wallpaperSwatchIndex: 0 })
      emitWeStateChange()
      return true
    } catch {
      return false
    }
  }

  const removeFromLibrary = async (id) => {
    if (id) await removeManyFromLibrary([id])
  }

  const removeManyFromLibrary = async (ids) => {
    await ensureLibraryIndex()
    if (destroyed) return 0
    const wanted = new Set((Array.isArray(ids) ? ids : []).filter(Boolean))
    if (!wanted.size) return 0
    let result
    try { result = await idbRemoveWallpaperItems(wanted) } catch { return 0 }
    if (!result || destroyed) return 0
    libraryItems = prioritizePinnedWallpaperItems(result.items.slice(0, WP_MAX_LIBRARY))
    lastActiveId = result.activeId || null
    if (wanted.has(currentMeta?.id) || (!currentMeta && hydrateInFlight)) {
      const gen = ++mediaGen
      unmountMedia()
      if (canApplyHydratedMedia(gen)) {
        if (libraryItems.length) {
          store.update({ wallpaperSwatchIndex: 0 })
          if (!currentMeta) await hydrateFromStorage()
        } else store.update({ wallpaperEnabled: false })
      }
      if (!destroyed) applyVisualVars()
    }
    return result.count
  }

  const moveInLibrary = async (id, delta) => {
    await ensureLibraryIndex()
    if (destroyed) return false
    const next = reorderWallpaperItems(libraryItems, id, delta)
    if (next.every((item, index) => item === libraryItems[index])) return false
    libraryItems = next
    await persistLibraryIndex()
    return true
  }

  const togglePinInLibrary = async (id, pinned) => {
    await ensureLibraryIndex()
    if (destroyed) return false
    const current = libraryItems.find((item) => item && item.id === id)
    if (!current) return false
    libraryItems = pinWallpaperItem(libraryItems, id, pinned == null ? !current.pinned : pinned)
    await persistLibraryIndex()
    return true
  }

  const unmountMedia = () => {
    revokeUrl()
    clearVideoResampleTimer()
    currentDna = null
    currentDnaKey = ''
    currentMeta = null
    clearMicaVars()
    exitAdmire()
    detachMediaEl()
  }

  const clearMedia = async () => {
    const gen = ++mediaGen
    stopLiveScene({ silent: true, notifyHost: true })
    await ensureLibraryIndex()
    if (destroyed || gen !== mediaGen) return
    try { await idbDeleteKey(WP_RECORD_KEY) } catch { /* ignore */ }
    if (destroyed || gen !== mediaGen) return
    unmountMedia()
    lastActiveId = null
    await persistLibraryIndex()
    if (destroyed || gen !== mediaGen) return
    store.update({ wallpaperEnabled: false, wallpaperBuiltin: 'none' })
    applyVisualVars()
    emitWeStateChange()
  }

  const onVis = () => syncPlayback()
  const onBlur = () => { blurred = true; syncPlayback() }
  const onFocus = () => { blurred = false; syncPlayback() }
  const onBatterySaver = () => applyVisualVars()
  const onPointerMove = (ev) => {
    if (destroyed || !ev) return
    const vw = window.innerWidth || 1280
    const vh = window.innerHeight || 720
    if (procCanvas && vw && vh) {
      procTargetPtr.x = Math.max(-1, Math.min(1, (ev.clientX / vw) * 2 - 1))
      procTargetPtr.y = Math.max(-1, Math.min(1, (ev.clientY / vh) * 2 - 1))
    }
    const cfg = store.get()
    if (!isParallaxEligibleNow(cfg)) return
    pendingParallax = computeWallpaperParallaxTransform(ev.clientX, ev.clientY, vw, vh, {
      motionLevel: cfg.motionLevel,
      fit: cfg.wallpaperFit,
    })
    if (!parallaxRafId) {
      if (typeof requestAnimationFrame === 'function') {
        parallaxRafId = requestAnimationFrame(flushParallaxFrame)
      } else {
        flushParallaxFrame()
      }
    }
  }
  const onResize = () => {
    if (procCanvas && isBuiltinWorldActive(store.get())) {
      paintProceduralFrame(store.get(), 0)
    }
  }
  const onAdmireKey = (ev) => {
    if (ev.isComposing || ev.keyCode === 229 || ev.repeat) return
    if (admiring && ev.key === 'Escape') {
      ev.preventDefault()
      exitAdmire()
      return
    }
    if (ev.altKey && ev.shiftKey && !ev.ctrlKey && !ev.metaKey && String(ev.key || '').toLowerCase() === 'w') {
      const cfg = store.get()
      if (!admiring && (!cfg.enabled || !cfg.wallpaperEnabled || (!currentMeta && wpResolveBuiltinWorldId(cfg.wallpaperBuiltin) === 'none'))) return
      ev.preventDefault()
      toggleAdmire()
    }
  }
  const onAdmireClick = () => {
    if (admiring && !admireIgnoreClick) exitAdmire()
  }

  document.addEventListener('visibilitychange', onVis)
  document.addEventListener('keydown', onAdmireKey)
  document.addEventListener('click', onAdmireClick)
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  window.addEventListener('resize', onResize, { passive: true })
  window.addEventListener('dsh-prism-battery-saver-change', onBatterySaver)

  let extWpAttrObs = null
  if (typeof MutationObserver === 'function' && document.documentElement) {
    try {
      extWpAttrObs = new MutationObserver(() => {
        if (!destroyed) syncPlayback()
      })
      extWpAttrObs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-dsh-prism-ext-wallpaper'],
      })
    } catch { extWpAttrObs = null }
  }

  let reducedMotionMql = null
  const onReducedMotionChange = () => {
    if (!destroyed) syncPlayback()
  }
  try {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
      if (mql && typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', onReducedMotionChange)
        reducedMotionMql = mql
      } else if (mql && typeof mql.addListener === 'function') {
        mql.addListener(onReducedMotionChange)
        reducedMotionMql = mql
      }
    }
  } catch { reducedMotionMql = null }

  const unsub = store.subscribe(() => {
    const cfg = store.get()
    if (!applyingWe) {
      if (wpResolveBuiltinWorldId(cfg.wallpaperBuiltin) !== 'none' && (liveScenePlayer || weActiveRecord)) {
        stopLiveScene({ silent: true, notifyHost: true })
        if (currentMeta && (currentMeta.kind === 'live-scene' || currentMeta.kind === 'steam-video')) {
          unmountMedia()
        }
        emitWeStateChange()
      } else if (!cfg.enabled || !cfg.wallpaperEnabled) {
        liveSceneReattachGen += 1
        if (liveScenePlayer) {
          stopLiveScene({ silent: true, keepRecord: true, restoreLocal: false, notifyHost: true })
          if (currentMeta && currentMeta.kind === 'live-scene') {
            currentMeta = null
          }
          emitWeStateChange()
        }
      }
    }
    if (cfg.enabled && cfg.wallpaperEnabled && !currentMeta && wpResolveBuiltinWorldId(cfg.wallpaperBuiltin) === 'none') {
      void hydrateFromStorage()
    }
    applyVisualVars()
  })

  if (store.get().wallpaperEnabled && wpResolveBuiltinWorldId(store.get().wallpaperBuiltin) === 'none') {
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
    ensureLibraryIndex,
    isLibraryHydrated: () => libraryHydrated,
    applySteamVideo,
    applyLiveScene,
    stopLiveScene,
    getWeActiveState,
    toggleAdmire,
    isAdmiring: () => admiring,
    getMeta: () => currentMeta,
    getLibrary: () => libraryItems.slice(),
    getOpticsSnapshot: () => currentOptics,
    selectSwatch: (idx) => {
      const n = Math.max(0, Math.min(3, Math.floor(Number(idx) || 0)))
      store.update({ wallpaperSwatchIndex: n })
    },
    dispose() {
      destroyed = true
      mediaGen += 1
      liveSceneReattachGen += 1
      hydrateInFlight = null
      hydrateInFlightGen = 0
      if (liveScenePlayer) {
        try { liveScenePlayer.dispose() } catch { /* ignore */ }
        liveScenePlayer = null
      }
      liveSceneInfo = null
      weActiveRecord = null
      clearSteamPreviewImg()
      clearVideoResampleTimer()
      stopProceduralLoop()
      resetStageTransform()
      syncMicaThemeObserver(false)
      if (extWpAttrObs) {
        try { extWpAttrObs.disconnect() } catch { /* ignore */ }
        extWpAttrObs = null
      }
      if (reducedMotionMql) {
        try {
          if (typeof reducedMotionMql.removeEventListener === 'function') {
            reducedMotionMql.removeEventListener('change', onReducedMotionChange)
          } else if (typeof reducedMotionMql.removeListener === 'function') {
            reducedMotionMql.removeListener(onReducedMotionChange)
          }
        } catch { /* ignore */ }
        reducedMotionMql = null
      }
      unsub()
      exitAdmire()
      clearMicaVars()
      document.removeEventListener('visibilitychange', onVis)
      document.removeEventListener('keydown', onAdmireKey)
      document.removeEventListener('click', onAdmireClick)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      if (pointerBound) {
        pointerBound = false
        window.removeEventListener('pointermove', onPointerMove)
      }
      window.removeEventListener('resize', onResize)
      window.removeEventListener('dsh-prism-battery-saver-change', onBatterySaver)
      revokeUrl()
      detachMediaEl()
      if (layer && layer.parentNode) layer.parentNode.removeChild(layer)
      layer = null
      stageEl = null
      mediaEl = null
      procCanvas = null
      procCtx = null
      scrimEl = null
      grainEl = null
      currentMeta = null
      currentDna = null
      currentDnaKey = ''
      currentOptics = null
      micaSampleCanvas = null
      dnaSampleCanvas = null
      if (document.documentElement) {
        document.documentElement.removeAttribute('data-dsh-prism-wallpaper')
        document.documentElement.removeAttribute('data-dsh-prism-wp-blur')
        for (const k of ['--op-wp-opacity', '--op-wp-blur', '--op-wp-scrim', '--op-wp-conv-overlay', '--op-wp-conv-overlay-pct']) {
          document.documentElement.style.removeProperty(k)
        }
      }
    },
  }
}
