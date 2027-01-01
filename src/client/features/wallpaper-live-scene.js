/**
 * WebCodecs Live Scene Stage Player for Wallpaper Engine Scene Wallpapers.
 *
 * Wire-compatible 1:1 with upstream `obsidian-prism-wgc-bridge.exe`
 * (`tools/wgc-scene-bridge/LocalWebSocketServer.cs`, `MediaFoundationEncoder.cs`,
 * `H264StreamEncoder.cs`, and `vendor/wallpaper/live-scene-stage.js`):
 *   - WebSocket endpoint: `ws://127.0.0.1:<port>/stream?token=<encoded>` (strict loopback)
 *   - 10-byte binary frame header:
 *       [0]    uint8    0x01 (video frame)
 *       [1]    uint8    flags (bit 0 = keyframe / IDR)
 *       [2..3] uint16LE width (px)
 *       [4..5] uint16LE height (px)
 *       [6..9] uint32LE timestamp (ms; * 1000 -> microseconds for EncodedVideoChunk)
 *       [10..] bytes    H.264 Annex-B access unit payload
 *   - Interactive cursor JSON: `{ "type": "mouse", "nx": 0..1, "ny": 0..1 }`
 *
 * NOTE: `scripts/build.mjs` concatenates all client modules into a single factory scope;
 * all top-level identifiers here are prefixed `WLS_` / `wls` (plus `createWallpaperLiveScenePlayer`).
 * Zero runtime dependencies. Pure DOM APIs only. 100% lossless teardown on stop/dispose.
 *
 * Authored for DeepSeek Harness (GPL-3.0-only).
 */

export const WLS_HEADER_BYTES = 10
export const WLS_FRAME_TYPE_VIDEO = 0x01
export const WLS_BACKOFF_MS = Object.freeze([300, 600, 1200, 2400, 5000])
export const WLS_CODEC_PRIMARY = 'avc1.42E01F'
export const WLS_CODEC_FALLBACK = 'avc1.640028'

const WLS_COVER_FADE_MS = 260
const WLS_HOT_SWITCH_GUARD_MS = 2500
const WLS_DEFAULT_MICA_INTERVAL_MS = 1800
const WLS_DEFAULT_MOUSE_THROTTLE_MS = 12
const WLS_DEFAULT_BASE_FPS = 30
const WLS_DEFAULT_THROTTLE_FPS = 12
const WLS_DEFAULT_MAX_RECONNECTS = 8
const WLS_MAX_CANVAS_W = 1280
const WLS_MAX_CANVAS_H = 720
const WLS_PORT_STR_RE = /^\d+$/
const WLS_TOKEN_BAD_RE = /[\r\n\0\s]/
const WLS_ALLOWED_ENDPOINTS = new Set(['/stream', '/control'])

function wlsIsFn(value) {
  return typeof value === 'function'
}

function wlsClamp01(n) {
  const x = Number(n)
  if (!Number.isFinite(x)) return 0.5
  return x < 0 ? 0 : (x > 1 ? 1 : x)
}

function wlsToUint8View(buf) {
  if (!buf) return null
  if (buf instanceof Uint8Array) return buf
  if (buf instanceof ArrayBuffer) return new Uint8Array(buf)
  if (ArrayBuffer.isView(buf)) return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength)
  return null
}

/**
 * Parse a 10-byte WGC bridge binary video frame packet matching
 * `MediaFoundationEncoder.cs` / `H264StreamEncoder.cs` / `live-scene-stage.js` verbatim.
 *
 * Returns `{ type, flags, isKey, width, height, tsMs, timestampUs, payload }` or `null`.
 */
export function wlsParseBinaryFrame(arrayBuffer) {
  const bytes = wlsToUint8View(arrayBuffer)
  if (!bytes || bytes.byteLength <= WLS_HEADER_BYTES) return null
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const type = view.getUint8(0)
  if (type !== WLS_FRAME_TYPE_VIDEO) return null
  const flags = view.getUint8(1)
  const isKey = (flags & 0x01) !== 0
  const width = view.getUint16(2, true)
  const height = view.getUint16(4, true)
  const tsMs = view.getUint32(6, true)
  const payload = bytes.subarray(WLS_HEADER_BYTES)
  if (!payload || payload.byteLength === 0) return null
  return {
    type,
    flags,
    isKey,
    width,
    height,
    tsMs,
    timestampUs: tsMs * 1000,
    payload,
  }
}

/**
 * Build a strictly validated loopback WebSocket URL for `LocalWebSocketServer.cs`.
 * Only `127.0.0.1`, integer port `1..65535`, `/stream` or `/control`, and non-empty
 * whitespace-free token are accepted; everything else returns `null`.
 */
export function wlsBuildWsUrl(port, streamToken, opts = null) {
  let portNum = NaN
  if (typeof port === 'number') {
    if (Number.isInteger(port)) portNum = port
  } else if (typeof port === 'string') {
    const trimmed = port.trim()
    if (WLS_PORT_STR_RE.test(trimmed)) portNum = Number(trimmed)
  }
  if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) return null

  if (typeof streamToken !== 'string') return null
  const tok = streamToken.trim()
  if (!tok || WLS_TOKEN_BAD_RE.test(tok)) return null

  const host = opts && opts.host !== undefined ? String(opts.host).trim() : '127.0.0.1'
  if (host !== '127.0.0.1') return null

  const rawEndpoint = opts && (opts.endpoint !== undefined || opts.path !== undefined)
    ? String(opts.endpoint !== undefined ? opts.endpoint : opts.path).trim()
    : '/stream'
  if (!WLS_ALLOWED_ENDPOINTS.has(rawEndpoint)) return null

  return `ws://127.0.0.1:${portNum}${rawEndpoint}?token=${encodeURIComponent(tok)}`
}

/**
 * Pure `cover` / `contain` draw-rect computation for canvas rendering.
 * Returns `{ sx, sy, sw, sh, dx, dy, dw, dh, scale, fit }` or `null` for invalid sizes.
 */
export function wlsComputeCoverRect(srcW, srcH, dstW, dstH, fit = 'cover', posX = 0.5, posY = 0.5) {
  const sw = Number(srcW)
  const sh = Number(srcH)
  const tw = Number(dstW)
  const th = Number(dstH)
  if (!Number.isFinite(sw) || !Number.isFinite(sh) || !Number.isFinite(tw) || !Number.isFinite(th)) return null
  if (sw <= 0 || sh <= 0 || tw <= 0 || th <= 0) return null
  const mode = String(fit || 'cover').trim().toLowerCase() === 'contain' ? 'contain' : 'cover'
  const px = wlsClamp01(posX)
  const py = wlsClamp01(posY)
  const scale = mode === 'contain' ? Math.min(tw / sw, th / sh) : Math.max(tw / sw, th / sh)
  const dw = sw * scale
  const dh = sh * scale
  const dx = (tw - dw) * px
  const dy = (th - dh) * py
  return { sx: 0, sy: 0, sw, sh, dx, dy, dw, dh, scale, fit: mode }
}

/**
 * Map a viewport client pointer position to normalized `[0, 1]` scene coordinates,
 * accounting for `cover` / `contain` scaling on the stage box.
 */
export function wlsMapPointerToScene(clientX, clientY, rect, srcW, srcH, fit = 'cover', posX = 0.5, posY = 0.5) {
  const cx = Number(clientX)
  const cy = Number(clientY)
  if (!Number.isFinite(cx) || !Number.isFinite(cy) || !rect) return { nx: 0.5, ny: 0.5 }
  const bw = Number(rect.width)
  const bh = Number(rect.height)
  if (!Number.isFinite(bw) || !Number.isFinite(bh) || bw <= 0 || bh <= 0) return { nx: 0.5, ny: 0.5 }
  const lx = cx - (Number(rect.left) || 0)
  const ly = cy - (Number(rect.top) || 0)
  const draw = wlsComputeCoverRect(srcW, srcH, bw, bh, fit, posX, posY)
  if (!draw || draw.dw <= 0 || draw.dh <= 0) {
    return { nx: wlsClamp01(lx / bw), ny: wlsClamp01(ly / bh) }
  }
  return {
    nx: wlsClamp01((lx - draw.dx) / draw.dw),
    ny: wlsClamp01((ly - draw.dy) / draw.dh),
  }
}

function wlsComputeTargetCanvasSize(fw, fh, win) {
  if (!(fw > 0 && fh > 0)) return { width: 0, height: 0 }
  const vw = Number(win?.innerWidth) || 0
  const vh = Number(win?.innerHeight) || 0
  const rawDpr = Number(win?.devicePixelRatio)
  const dpr = Number.isFinite(rawDpr) && rawDpr > 0 ? Math.min(1, rawDpr) : 1
  const capW = vw > 0 ? Math.min(WLS_MAX_CANVAS_W, Math.max(1, Math.round(vw * dpr))) : WLS_MAX_CANVAS_W
  const capH = vh > 0 ? Math.min(WLS_MAX_CANVAS_H, Math.max(1, Math.round(vh * dpr))) : WLS_MAX_CANVAS_H
  const scale = Math.min(1, capW / fw, capH / fh)
  return {
    width: Math.max(1, Math.round(fw * scale)),
    height: Math.max(1, Math.round(fh * scale)),
  }
}

/**
 * Create a WebCodecs Live Scene Stage Player bound to a wallpaper stage container.
 *
 * Manages:
 *   - Strict loopback WebSocket streaming + capped exponential-backoff reconnect
 *   - Hardware-accelerated H.264 WebCodecs `VideoDecoder` (`avc1.42E01F` -> `avc1.640028`)
 *   - Zero-leak `VideoFrame.close()` in `finally`
 *   - Zero-black-flash cover `<img>` crossfade (`260ms`) + `hotSwitch`
 *   - Reusable `30x17` (Mica) & `64x36` (OKLCH DNA) downsampling callback (`~1800ms`)
 *   - Passive throttled (`8-16ms`) normalized mouse forwarding (`{ type: 'mouse', nx, ny }`)
 *   - Zero-waste power saving on tab hide, window blur, `prefers-reduced-motion`, & battery saver
 */
export function createWallpaperLiveScenePlayer(opts = {}) {
  const win = opts.window || (typeof window !== 'undefined' ? window : globalThis)
  const doc = opts.document || win?.document || (typeof document !== 'undefined' ? document : null)
  const container = opts.container || null
  const canvasClass = typeof opts.canvasClass === 'string' && opts.canvasClass.trim()
    ? opts.canvasClass.trim()
    : 'op-wp-live-scene'
  const coverClass = typeof opts.coverClass === 'string' && opts.coverClass.trim()
    ? opts.coverClass.trim()
    : 'op-wp-live-cover'
  const onFrameSample = wlsIsFn(opts.onFrameSample) ? opts.onFrameSample : null
  const onStateChange = wlsIsFn(opts.onStateChange) ? opts.onStateChange : null
  const onError = wlsIsFn(opts.onError) ? opts.onError : null
  const onControlPlayback = wlsIsFn(opts.onControlPlayback) ? opts.onControlPlayback : null
  const getFit = wlsIsFn(opts.getFit) ? opts.getFit : null
  const getParallaxStyle = wlsIsFn(opts.getParallaxStyle) ? opts.getParallaxStyle : null

  const WebSocketCtor = opts.WebSocketImpl || win?.WebSocket || globalThis.WebSocket || null
  const VideoDecoderCtor = opts.VideoDecoderImpl || win?.VideoDecoder || globalThis.VideoDecoder || null
  const EncodedChunkCtor = opts.EncodedVideoChunkImpl || win?.EncodedVideoChunk || globalThis.EncodedVideoChunk || null

  const micaIntervalMs = Math.max(200, Number(opts.micaIntervalMs) || WLS_DEFAULT_MICA_INTERVAL_MS)
  const mouseThrottleMs = Math.max(8, Math.min(16, Number(opts.mouseThrottleMs) || WLS_DEFAULT_MOUSE_THROTTLE_MS))
  const maxReconnectAttempts = Math.max(0, Number.isFinite(Number(opts.maxReconnectAttempts))
    ? Math.floor(Number(opts.maxReconnectAttempts))
    : WLS_DEFAULT_MAX_RECONNECTS)
  const sendThrottleOverWs = opts.sendThrottleOverWs !== false

  const setT = (fn, ms) => (wlsIsFn(win?.setTimeout) ? win.setTimeout(fn, ms) : setTimeout(fn, ms))
  const clrT = (id) => {
    if (id != null) {
      try { (wlsIsFn(win?.clearTimeout) ? win.clearTimeout : clearTimeout)(id) } catch { /* ignore */ }
    }
  }
  const nowMs = () => (win?.Date && wlsIsFn(win.Date.now) ? win.Date.now() : Date.now())

  let disposed = false
  let started = false
  let status = 'idle' // 'idle' | 'connecting' | 'streaming' | 'paused' | 'reconnecting' | 'fallback' | 'disposed'
  let workshopId = ''
  let title = ''
  let previewUrl = ''
  let port = 0
  let streamToken = ''
  let wsUrl = ''
  let baseFps = WLS_DEFAULT_BASE_FPS
  let activeSwitchSeq = 0
  let lastStreamingSeq = 0
  let frameW = 0
  let frameH = 0

  let manualPaused = false
  let windowBlurred = false
  let effectivePaused = false
  let effectiveThrottled = false
  let lastThrottleFpsSent = -1
  let hostPausedNotified = false
  let wsControlDenied = false

  let waitingForKey = true
  let firstFrameShown = false
  let firstSampleSent = false
  let lastSampleAt = 0
  let hotSwitchPending = false
  let switchingGuard = false
  let usingFallback = false
  let decodedCount = 0
  let reconnectAttempt = 0
  let activeCodec = WLS_CODEC_PRIMARY

  let ws = null
  let decoder = null
  const chunkSeqQueue = []

  let canvasEl = null
  let canvasCtx = null
  let coverEl = null
  let micaCanvas = null
  let micaCtx = null
  let dnaCanvas = null
  let dnaCtx = null

  let reconnectTimer = null
  let coverRemoveTimer = null
  let hotSwitchGuardTimer = null
  let mouseTrailingTimer = null
  let lastMouseSentAt = 0
  let pendingMouse = null

  let powerListenersBound = false
  let pointerListenerBound = false
  let reducedMotionMql = null

  const readReducedMotion = () => {
    if (wlsIsFn(opts.reducedMotion)) return Boolean(opts.reducedMotion())
    if (opts.reducedMotion !== undefined) return Boolean(opts.reducedMotion)
    try {
      return Boolean(wlsIsFn(win?.matchMedia) && win.matchMedia('(prefers-reduced-motion: reduce)')?.matches)
    } catch {
      return false
    }
  }

  const readBatterySaver = () => {
    if (wlsIsFn(opts.batterySaver)) return Boolean(opts.batterySaver())
    if (opts.batterySaver !== undefined) return Boolean(opts.batterySaver)
    try {
      return doc?.documentElement?.getAttribute?.('data-dsh-prism-battery-saver') === '1'
    } catch {
      return false
    }
  }

  const readFitMode = () => {
    try {
      const f = getFit ? getFit() : 'cover'
      return String(f || 'cover').trim().toLowerCase() === 'contain' ? 'contain' : 'cover'
    } catch {
      return 'cover'
    }
  }

  const getState = () => ({
    status: disposed ? 'disposed' : status,
    workshopId,
    title,
    port,
    width: frameW,
    height: frameH,
    fps: baseFps,
    codec: activeCodec,
    paused: effectivePaused,
    manualPaused,
    throttled: effectiveThrottled,
    hasFirstFrame: firstFrameShown,
    decodedCount,
    reconnectAttempt,
    usingFallback,
    disposed,
  })

  const emitState = () => {
    if (!onStateChange) return
    try { onStateChange(getState()) } catch { /* ignore */ }
  }

  const setStatus = (next) => {
    if (status === next) return
    status = next
    emitState()
  }

  const emitError = (code, err) => {
    if (disposed || !onError) return
    try { onError({ code, error: String(err?.message || err || code) }) } catch { /* ignore */ }
  }

  const sendJson = (obj) => {
    if (disposed || !started || !ws || ws.readyState !== 1) return false
    try {
      ws.send(JSON.stringify(obj))
      return true
    } catch {
      return false
    }
  }

  const sendPowerControl = (targetFps, isPaused) => {
    const canSendWs = Boolean(sendThrottleOverWs && !wsControlDenied && ws && ws.readyState === 1)
    if (onControlPlayback) {
      if (isPaused && !hostPausedNotified) {
        hostPausedNotified = true
        try { onControlPlayback('pause', { paused: true, workshopId, switchSeq: activeSwitchSeq }) } catch { /* ignore */ }
      } else if (!isPaused && hostPausedNotified) {
        hostPausedNotified = false
        try { onControlPlayback('resume', { paused: false, fps: targetFps, workshopId, switchSeq: activeSwitchSeq }) } catch { /* ignore */ }
      } else if (!isPaused && targetFps !== lastThrottleFpsSent && targetFps < baseFps) {
        try { onControlPlayback('throttle', { fps: targetFps, throttled: true, paused: false, workshopId, switchSeq: activeSwitchSeq }) } catch { /* ignore */ }
      }
    }
    if (!canSendWs || targetFps === lastThrottleFpsSent) return
    lastThrottleFpsSent = targetFps
    sendJson({ type: 'throttle', fps: targetFps })
  }

  const clearMouseTrailing = () => {
    clrT(mouseTrailingTimer)
    mouseTrailingTimer = null
    pendingMouse = null
  }

  const clearAllTimers = () => {
    clrT(reconnectTimer)
    reconnectTimer = null
    clrT(coverRemoveTimer)
    coverRemoveTimer = null
    clrT(hotSwitchGuardTimer)
    hotSwitchGuardTimer = null
    clearMouseTrailing()
  }

  const removeCoverNow = () => {
    clrT(coverRemoveTimer)
    coverRemoveTimer = null
    if (!coverEl) return
    const el = coverEl
    coverEl = null
    try { el.removeAttribute?.('src'); el.src = '' } catch { /* ignore */ }
    try {
      if (el.parentNode) el.parentNode.removeChild(el)
      else el.remove?.()
    } catch { /* ignore */ }
  }

  const ensureCoverEl = (url, aboveCanvas = false) => {
    const cleanUrl = typeof url === 'string' ? url.trim() : ''
    if (!cleanUrl || !doc || !container || !wlsIsFn(doc.createElement)) return null
    clrT(coverRemoveTimer)
    coverRemoveTimer = null
    if (!coverEl) {
      const img = doc.createElement('img')
      img.className = coverClass
      img.setAttribute('aria-hidden', 'true')
      img.setAttribute('draggable', 'false')
      img.setAttribute('alt', '')
      img.setAttribute('decoding', 'async')
      img.setAttribute('crossorigin', 'anonymous')
      coverEl = img
      if (canvasEl && canvasEl.parentNode === container && !aboveCanvas && wlsIsFn(container.insertBefore)) {
        container.insertBefore(img, canvasEl)
      } else {
        container.appendChild(img)
      }
    } else if (aboveCanvas && coverEl.parentNode === container) {
      try { container.appendChild(coverEl) } catch { /* ignore */ }
    }
    coverEl.removeAttribute('data-wls-hidden')
    if (aboveCanvas) coverEl.setAttribute('data-wls-above', '1')
    else coverEl.removeAttribute('data-wls-above')
    if (coverEl.style) {
      coverEl.style.opacity = ''
      coverEl.style.transition = `opacity ${WLS_COVER_FADE_MS}ms ease-out`
    }
    if (coverEl.src !== cleanUrl) coverEl.src = cleanUrl
    return coverEl
  }

  const fadeOutCover = () => {
    if (!coverEl) return
    coverEl.setAttribute('data-wls-hidden', '1')
    if (coverEl.style) {
      coverEl.style.transition = `opacity ${WLS_COVER_FADE_MS}ms ease-out`
      coverEl.style.opacity = '0'
    }
    clrT(coverRemoveTimer)
    coverRemoveTimer = setT(() => {
      coverRemoveTimer = null
      removeCoverNow()
    }, WLS_COVER_FADE_MS)
  }

  const ensureCanvasEl = () => {
    if (canvasEl && canvasEl.parentNode === container) return canvasEl
    if (!doc || !container || !wlsIsFn(doc.createElement)) return null
    const cv = doc.createElement('canvas')
    cv.className = canvasClass
    cv.setAttribute('aria-hidden', 'true')
    cv.setAttribute('data-wls-ready', '0')
    if (cv.style) {
      cv.style.opacity = '0'
      cv.style.transition = `opacity ${WLS_COVER_FADE_MS}ms ease-out`
    }
    container.appendChild(cv)
    canvasEl = cv
    canvasCtx = wlsIsFn(cv.getContext) ? cv.getContext('2d', { alpha: false }) : null
    return canvasEl
  }

  const removeOwnedDom = () => {
    removeCoverNow()
    if (canvasEl) {
      const cv = canvasEl
      canvasEl = null
      canvasCtx = null
      try { cv.width = 0; cv.height = 0 } catch { /* ignore */ }
      try {
        if (cv.parentNode) cv.parentNode.removeChild(cv)
        else cv.remove?.()
      } catch { /* ignore */ }
    }
    if (micaCanvas) {
      try { micaCanvas.width = 0; micaCanvas.height = 0 } catch { /* ignore */ }
      micaCanvas = null
      micaCtx = null
    }
    if (dnaCanvas) {
      try { dnaCanvas.width = 0; dnaCanvas.height = 0 } catch { /* ignore */ }
      dnaCanvas = null
      dnaCtx = null
    }
  }

  const applyParallaxIfProvided = () => {
    if (!getParallaxStyle || !canvasEl || !canvasEl.style) return
    try {
      const val = getParallaxStyle()
      if (typeof val === 'string') {
        canvasEl.style.transform = val
        if (coverEl && coverEl.style) coverEl.style.transform = val
      }
    } catch { /* ignore */ }
  }

  const enterFallback = (code, err) => {
    usingFallback = true
    closeSocket('fallback')
    closeDecoder()
    clrT(reconnectTimer)
    reconnectTimer = null
    syncPointerListener()
    if (canvasEl) {
      canvasEl.setAttribute('data-wls-ready', '0')
      if (canvasEl.style) canvasEl.style.opacity = '0'
    }
    if (previewUrl) ensureCoverEl(previewUrl, false)
    if (code) emitError(code, err)
    setStatus('fallback')
  }

  const closeSocket = (reason = 'stop') => {
    if (!ws) return
    const s = ws
    ws = null
    try {
      s.onopen = s.onmessage = s.onerror = s.onclose = null
      s.close(1000, reason)
    } catch { /* ignore */ }
  }

  const closeDecoder = () => {
    chunkSeqQueue.length = 0
    if (!decoder) return
    const d = decoder
    decoder = null
    try {
      if (d.state !== 'closed' && wlsIsFn(d.close)) d.close()
    } catch { /* ignore */ }
  }

  const sampleRenderedFrame = (source, isFirst) => {
    if (!onFrameSample || disposed || !started || !doc || !wlsIsFn(doc.createElement)) return
    const now = nowMs()
    if (!isFirst) {
      if (effectivePaused || effectiveThrottled || doc.hidden) return
      if (lastSampleAt > 0 && (now - lastSampleAt) < micaIntervalMs) return
    }
    try {
      if (!dnaCanvas) {
        dnaCanvas = doc.createElement('canvas')
        dnaCanvas.width = 64
        dnaCanvas.height = 36
        dnaCtx = wlsIsFn(dnaCanvas.getContext) ? dnaCanvas.getContext('2d', { willReadFrequently: true }) : null
      }
      if (!micaCanvas) {
        micaCanvas = doc.createElement('canvas')
        micaCanvas.width = 30
        micaCanvas.height = 17
        micaCtx = wlsIsFn(micaCanvas.getContext) ? micaCanvas.getContext('2d', { willReadFrequently: true }) : null
      }
      let rgba64 = null
      let rgba30 = null
      if (dnaCtx && wlsIsFn(dnaCtx.drawImage) && wlsIsFn(dnaCtx.getImageData)) {
        if (wlsIsFn(dnaCtx.clearRect)) dnaCtx.clearRect(0, 0, 64, 36)
        dnaCtx.drawImage(source, 0, 0, 64, 36)
        const dImg = dnaCtx.getImageData(0, 0, 64, 36)
        if (dImg && dImg.data && dImg.data.length >= 16) rgba64 = dImg.data
      }
      if (micaCtx && wlsIsFn(micaCtx.drawImage) && wlsIsFn(micaCtx.getImageData)) {
        if (wlsIsFn(micaCtx.clearRect)) micaCtx.clearRect(0, 0, 30, 17)
        micaCtx.drawImage(dnaCanvas && rgba64 ? dnaCanvas : source, 0, 0, 30, 17)
        const mImg = micaCtx.getImageData(0, 0, 30, 17)
        if (mImg && mImg.data && mImg.data.length >= 16) rgba30 = mImg.data
      }
      if (rgba30 || rgba64) {
        lastSampleAt = now
        firstSampleSent = true
        onFrameSample(rgba30, rgba64, {
          width: 30,
          height: 17,
          dnaWidth: 64,
          dnaHeight: 36,
          firstInScene: isFirst,
          switchSeq: activeSwitchSeq,
          workshopId,
        })
      }
    } catch { /* ignore headless readback restriction */ }
  }

  const revealFirstFrame = (fw, fh) => {
    if (fw > 0) frameW = fw
    if (fh > 0) frameH = fh
    const needReveal = !firstFrameShown || (hotSwitchPending && !switchingGuard)
    if (!needReveal) return
    firstFrameShown = true
    usingFallback = false
    if (hotSwitchPending) {
      hotSwitchPending = false
      clrT(hotSwitchGuardTimer)
      hotSwitchGuardTimer = null
      switchingGuard = false
    }
    if (canvasEl) {
      canvasEl.setAttribute('data-wls-ready', '1')
      if (canvasEl.style) canvasEl.style.opacity = ''
    }
    fadeOutCover()
    if (!effectivePaused) setStatus('streaming')
    else emitState()
  }

  const handleDecodedFrame = (frame) => {
    if (!frame) return
    const frameSeq = chunkSeqQueue.length > 0 ? chunkSeqQueue.shift() : activeSwitchSeq
    try {
      if (disposed || !started || switchingGuard || frameSeq < activeSwitchSeq) return
      const fw = Number(frame.displayWidth || frame.codedWidth || frameW || 0)
      const fh = Number(frame.displayHeight || frame.codedHeight || frameH || 0)
      const cv = ensureCanvasEl()
      if (cv && fw > 0 && fh > 0) {
        const target = wlsComputeTargetCanvasSize(fw, fh, win)
        if (target.width > 0 && target.height > 0 && (cv.width !== target.width || cv.height !== target.height)) {
          cv.width = target.width
          cv.height = target.height
        }
        const fitMode = readFitMode()
        if (canvasCtx && wlsIsFn(canvasCtx.drawImage)) {
          const rect = wlsComputeCoverRect(fw, fh, cv.width || target.width, cv.height || target.height, fitMode)
          if (fitMode === 'contain' && wlsIsFn(canvasCtx.clearRect)) {
            canvasCtx.clearRect(0, 0, cv.width, cv.height)
          }
          if (rect) canvasCtx.drawImage(frame, rect.dx, rect.dy, rect.dw, rect.dh)
          else canvasCtx.drawImage(frame, 0, 0, cv.width, cv.height)
        }
      } else if (canvasCtx && wlsIsFn(canvasCtx.drawImage)) {
        canvasCtx.drawImage(frame, 0, 0)
      }
      applyParallaxIfProvided()
      decodedCount += 1
      const isFirstForScene = !firstSampleSent || !firstFrameShown || (hotSwitchPending && !switchingGuard)
      revealFirstFrame(fw, fh)
      sampleRenderedFrame(frame, isFirstForScene)
    } catch (err) {
      emitError('frame-draw-error', err)
    } finally {
      try {
        if (wlsIsFn(frame.close)) frame.close()
      } catch { /* ignore */ }
    }
  }

  const configureDecoder = (codec) => {
    if (!VideoDecoderCtor || !EncodedChunkCtor) return false
    closeDecoder()
    let inst = null
    try {
      inst = new VideoDecoderCtor({
        output: handleDecodedFrame,
        error: (err) => {
          if (disposed || !started) return
          chunkSeqQueue.length = 0
          waitingForKey = true
          if (decodedCount === 0 && activeCodec === WLS_CODEC_PRIMARY) {
            activeCodec = WLS_CODEC_FALLBACK
            if (configureDecoder(WLS_CODEC_FALLBACK)) return
          }
          emitError('decoder-error', err)
        },
      })
      inst.configure({ codec, optimizeForLatency: true })
      decoder = inst
      activeCodec = codec
      return true
    } catch {
      try { inst?.close?.() } catch { /* ignore */ }
      return false
    }
  }

  const ensureDecoder = () => {
    if (disposed || !started) return false
    if (decoder && decoder.state !== 'closed') return true
    if (!VideoDecoderCtor || !EncodedChunkCtor) {
      enterFallback('webcodecs-unavailable', 'WebCodecs VideoDecoder unavailable')
      return false
    }
    if (configureDecoder(activeCodec) || (activeCodec !== WLS_CODEC_FALLBACK && configureDecoder(WLS_CODEC_FALLBACK))) {
      return true
    }
    enterFallback('decoder-configure-failed', 'Failed to configure H.264 VideoDecoder')
    return false
  }

  const handleBinaryMessage = (rawBuf) => {
    if (disposed || !started) return
    const hdr = wlsParseBinaryFrame(rawBuf)
    if (!hdr) return
    if (hdr.width > 0) frameW = hdr.width
    if (hdr.height > 0) frameH = hdr.height

    if (effectivePaused) {
      waitingForKey = true
      return
    }
    if (waitingForKey) {
      if (!hdr.isKey) return
      waitingForKey = false
    }
    if (!hdr.isKey && decoder && Number(decoder.decodeQueueSize) >= 2) {
      waitingForKey = true
      return
    }
    if (hdr.isKey && decoder && Number(decoder.decodeQueueSize) >= 3) {
      chunkSeqQueue.length = 0
      let resetOk = false
      try {
        if (wlsIsFn(decoder.reset) && wlsIsFn(decoder.configure)) {
          decoder.reset()
          decoder.configure({ codec: activeCodec, optimizeForLatency: true })
          resetOk = true
        }
      } catch { /* fallback below */ }
      if (!resetOk) {
        closeDecoder()
        if (!ensureDecoder()) return
      }
    }
    if (!ensureDecoder()) return
    const submitSeq = activeSwitchSeq
    chunkSeqQueue.push(submitSeq)
    try {
      decoder.decode(new EncodedChunkCtor({
        type: hdr.isKey ? 'key' : 'delta',
        timestamp: hdr.timestampUs,
        data: hdr.payload,
      }))
    } catch (err) {
      chunkSeqQueue.pop()
      waitingForKey = true
      emitError('decode-error', err)
    }
  }

  const handleControlTextMessage = (rawText) => {
    let msg = null
    try { msg = JSON.parse(rawText) } catch { return }
    if (!msg || typeof msg !== 'object') return
    if (msg.type === 'scene_state') {
      const ms = Number(msg.switchSeq) || 0
      if (ms > 0 && ms < activeSwitchSeq) return
      if (msg.workshopId !== undefined && msg.workshopId !== null) workshopId = String(msg.workshopId)
      if (ms > 0) activeSwitchSeq = ms
      const st = String(msg.status || '')
      if (st === 'switching') {
        switchingGuard = true
        if (!ms || ms >= lastStreamingSeq) lastStreamingSeq = 0
      } else if (st === 'streaming') {
        switchingGuard = false
        if (ms > lastStreamingSeq) lastStreamingSeq = ms
        if (!effectivePaused) setStatus('streaming')
      }
      emitState()
    } else if (msg.type === 'scene_switched') {
      if (msg.ok !== false) return
      const ms = Number(msg.switchSeq) || 0
      if (ms > 0 && ms < activeSwitchSeq) return
      switchingGuard = false
      if (hotSwitchPending) {
        hotSwitchPending = false
        clrT(hotSwitchGuardTimer)
        hotSwitchGuardTimer = null
        fadeOutCover()
      }
      emitError('hot-switch-failed', msg.error || 'hot-switch-failed')
    } else if (msg.type === 'error') {
      const code = String(msg.code || 'ws-server-error')
      if (code === 'unauthorized_control_command') {
        wsControlDenied = true
        return
      }
      emitError(code, msg.error || msg.message || code)
    }
  }

  const dispatchMousePoint = (nx, ny) => {
    lastMouseSentAt = nowMs()
    return sendJson({ type: 'mouse', nx, ny })
  }

  const onPointerMove = (ev) => {
    if (disposed || !started || effectivePaused || !ws || ws.readyState !== 1 || !ev) return
    const cx = Number(ev.clientX)
    const cy = Number(ev.clientY)
    if (!Number.isFinite(cx) || !Number.isFinite(cy)) return
    const rawRect = wlsIsFn(canvasEl?.getBoundingClientRect) ? canvasEl.getBoundingClientRect() : null
    const rect = (rawRect && Number(rawRect.width) > 0 && Number(rawRect.height) > 0)
      ? rawRect
      : { left: 0, top: 0, width: Number(win?.innerWidth) || 1280, height: Number(win?.innerHeight) || 720 }
    const sw = frameW || Number(canvasEl?.width) || rect.width
    const sh = frameH || Number(canvasEl?.height) || rect.height
    const pt = wlsMapPointerToScene(cx, cy, rect, sw, sh, readFitMode())
    const nx = Number(pt.nx.toFixed(4))
    const ny = Number(pt.ny.toFixed(4))
    const elapsed = lastMouseSentAt > 0 ? (nowMs() - lastMouseSentAt) : mouseThrottleMs
    if (elapsed >= mouseThrottleMs) {
      clearMouseTrailing()
      dispatchMousePoint(nx, ny)
      return
    }
    pendingMouse = { nx, ny }
    if (mouseTrailingTimer === null) {
      mouseTrailingTimer = setT(() => {
        mouseTrailingTimer = null
        const next = pendingMouse
        pendingMouse = null
        if (next && !disposed && started && !effectivePaused && ws && ws.readyState === 1) {
          dispatchMousePoint(next.nx, next.ny)
        }
      }, Math.max(1, mouseThrottleMs - elapsed))
    }
  }

  const syncPointerListener = () => {
    const want = Boolean(
      started
      && !disposed
      && !usingFallback
      && !effectivePaused
      && !readReducedMotion()
      && !readBatterySaver()
    )
    if (!want) clearMouseTrailing()
    if (want === pointerListenerBound) return
    pointerListenerBound = want
    try {
      if (want) win?.addEventListener?.('pointermove', onPointerMove, { passive: true })
      else win?.removeEventListener?.('pointermove', onPointerMove)
    } catch { /* ignore */ }
  }

  const syncPowerState = () => {
    if (disposed || !started) return
    const hidden = Boolean(doc?.hidden)
    const rm = readReducedMotion()
    const bs = readBatterySaver()
    const nextPaused = Boolean(manualPaused || hidden || windowBlurred || rm)
    const nextThrottled = !nextPaused && bs
    const changed = (nextPaused !== effectivePaused) || (nextThrottled !== effectiveThrottled)
    effectivePaused = nextPaused
    effectiveThrottled = nextThrottled

    if (effectivePaused) {
      waitingForKey = true
      sendPowerControl(0, true)
      if (!usingFallback && status !== 'reconnecting') setStatus('paused')
    } else if (effectiveThrottled) {
      const targetFps = Math.min(WLS_DEFAULT_THROTTLE_FPS, baseFps)
      sendPowerControl(targetFps, false)
      if (!usingFallback && status === 'paused') setStatus(firstFrameShown ? 'streaming' : 'connecting')
    } else {
      sendPowerControl(baseFps, false)
      if (!usingFallback && status === 'paused') setStatus(firstFrameShown ? 'streaming' : 'connecting')
    }
    syncPointerListener()
    if (changed) emitState()
  }

  const onVisibilityChange = () => syncPowerState()
  const onWindowBlur = () => { windowBlurred = true; syncPowerState() }
  const onWindowFocus = () => { windowBlurred = false; syncPowerState() }
  const onBatterySaverEvent = () => syncPowerState()
  const onReducedMotionChange = () => syncPowerState()

  const syncPowerListeners = (bind) => {
    if (bind === powerListenersBound) return
    powerListenersBound = bind
    try {
      if (bind) {
        doc?.addEventListener?.('visibilitychange', onVisibilityChange)
        win?.addEventListener?.('blur', onWindowBlur)
        win?.addEventListener?.('focus', onWindowFocus)
        win?.addEventListener?.('dsh-prism-battery-saver-change', onBatterySaverEvent)
        if (wlsIsFn(win?.matchMedia)) {
          const mql = win.matchMedia('(prefers-reduced-motion: reduce)')
          if (mql && wlsIsFn(mql.addEventListener)) {
            mql.addEventListener('change', onReducedMotionChange)
            reducedMotionMql = mql
          } else if (mql && wlsIsFn(mql.addListener)) {
            mql.addListener(onReducedMotionChange)
            reducedMotionMql = mql
          }
        }
      } else {
        doc?.removeEventListener?.('visibilitychange', onVisibilityChange)
        win?.removeEventListener?.('blur', onWindowBlur)
        win?.removeEventListener?.('focus', onWindowFocus)
        win?.removeEventListener?.('dsh-prism-battery-saver-change', onBatterySaverEvent)
        if (reducedMotionMql) {
          if (wlsIsFn(reducedMotionMql.removeEventListener)) {
            reducedMotionMql.removeEventListener('change', onReducedMotionChange)
          } else if (wlsIsFn(reducedMotionMql.removeListener)) {
            reducedMotionMql.removeListener('change', onReducedMotionChange)
          }
          reducedMotionMql = null
        }
      }
    } catch { /* ignore */ }
  }

  const scheduleReconnect = () => {
    if (disposed || !started || reconnectTimer !== null) return
    if (reconnectAttempt >= maxReconnectAttempts) {
      enterFallback('ws-reconnect-exhausted', 'Live scene bridge disconnected')
      return
    }
    const delay = WLS_BACKOFF_MS[Math.min(reconnectAttempt, WLS_BACKOFF_MS.length - 1)]
    reconnectAttempt += 1
    waitingForKey = true
    setStatus('reconnecting')
    reconnectTimer = setT(() => {
      reconnectTimer = null
      if (!disposed && started) connectSocket()
    }, delay)
  }

  const connectSocket = () => {
    if (disposed || !started) return
    if (!WebSocketCtor) {
      enterFallback('websocket-unavailable', 'WebSocket unavailable')
      return
    }
    if (!wsUrl) {
      enterFallback('invalid-ws-url', 'Invalid loopback WebSocket URL')
      return
    }
    clrT(reconnectTimer)
    reconnectTimer = null
    closeSocket('reconnect')
    waitingForKey = true
    lastThrottleFpsSent = -1
    let sock = null
    try {
      sock = new WebSocketCtor(wsUrl)
      sock.binaryType = 'arraybuffer'
    } catch (err) {
      emitError('ws-connect-failed', err)
      scheduleReconnect()
      return
    }
    ws = sock
    sock.onopen = () => {
      if (disposed || !started || ws !== sock) return
      reconnectAttempt = 0
      waitingForKey = true
      usingFallback = false
      if (!ensureDecoder()) return
      if (effectivePaused) {
        sendPowerControl(0, true)
        setStatus('paused')
      } else if (effectiveThrottled) {
        sendPowerControl(Math.min(WLS_DEFAULT_THROTTLE_FPS, baseFps), false)
        setStatus(firstFrameShown ? 'streaming' : 'connecting')
      } else {
        setStatus(firstFrameShown ? 'streaming' : 'connecting')
      }
      syncPointerListener()
    }
    sock.onmessage = (ev) => {
      if (disposed || !started || ws !== sock || !ev || ev.data == null) return
      const data = ev.data
      if (typeof data === 'string') {
        handleControlTextMessage(data)
        return
      }
      if (wlsIsFn(data.arrayBuffer) && !(data instanceof ArrayBuffer) && !ArrayBuffer.isView(data)) {
        void data.arrayBuffer()
          .then((ab) => { if (!disposed && started && ws === sock) handleBinaryMessage(ab) })
          .catch(() => {})
        return
      }
      handleBinaryMessage(data)
    }
    sock.onerror = (err) => {
      if (disposed || !started || ws !== sock) return
      emitError('ws-error', err?.message || err || 'WebSocket error')
    }
    sock.onclose = () => {
      if (disposed || !started || ws !== sock) return
      ws = null
      waitingForKey = true
      syncPointerListener()
      scheduleReconnect()
    }
  }

  const start = (sceneInfo) => {
    if (disposed || !sceneInfo || typeof sceneInfo !== 'object') return false
    stop()
    workshopId = String(sceneInfo.workshopId || sceneInfo.id || '').trim()
    title = String(sceneInfo.title || workshopId)
    previewUrl = typeof sceneInfo.previewUrl === 'string' ? sceneInfo.previewUrl.trim() : ''
    port = Number(sceneInfo.port) || 0
    streamToken = String(sceneInfo.streamToken || sceneInfo.token || '').trim()
    baseFps = Math.max(1, Math.min(60, Math.round(Number(sceneInfo.fps) || WLS_DEFAULT_BASE_FPS)))
    frameW = Number(sceneInfo.width) > 0 ? Number(sceneInfo.width) : 0
    frameH = Number(sceneInfo.height) > 0 ? Number(sceneInfo.height) : 0
    activeSwitchSeq = Number(sceneInfo.switchSeq) || 0
    lastStreamingSeq = 0
    manualPaused = false
    windowBlurred = false
    effectivePaused = false
    effectiveThrottled = false
    lastThrottleFpsSent = -1
    hostPausedNotified = false
    wsControlDenied = false
    waitingForKey = true
    firstFrameShown = false
    firstSampleSent = false
    lastSampleAt = 0
    hotSwitchPending = false
    switchingGuard = false
    usingFallback = false
    decodedCount = 0
    reconnectAttempt = 0
    activeCodec = WLS_CODEC_PRIMARY
    started = true

    if (previewUrl) ensureCoverEl(previewUrl, false)
    ensureCanvasEl()
    syncPowerListeners(true)
    syncPowerState()

    wsUrl = wlsBuildWsUrl(port, streamToken)
    if (!wsUrl) {
      enterFallback('invalid-ws-url', 'Invalid bridge port or stream token')
      return false
    }
    if (!VideoDecoderCtor || !EncodedChunkCtor) {
      enterFallback('webcodecs-unavailable', 'WebCodecs VideoDecoder unavailable')
      return false
    }
    if (!ensureDecoder()) return false
    setStatus(effectivePaused ? 'paused' : 'connecting')
    connectSocket()
    return true
  }

  const hotSwitch = (sceneInfo) => {
    if (disposed || !sceneInfo || typeof sceneInfo !== 'object') return false
    if (!started) return start(sceneInfo)

    const nextWid = String(sceneInfo.workshopId || sceneInfo.id || workshopId).trim()
    const nextTitle = String(sceneInfo.title || nextWid)
    const nextPreview = typeof sceneInfo.previewUrl === 'string' ? sceneInfo.previewUrl.trim() : ''
    const nextPort = sceneInfo.port !== undefined ? (Number(sceneInfo.port) || 0) : port
    const nextToken = (sceneInfo.streamToken || sceneInfo.token)
      ? String(sceneInfo.streamToken || sceneInfo.token).trim()
      : streamToken
    const nextUrl = wlsBuildWsUrl(nextPort, nextToken)
    const sameStream = Boolean(nextUrl && nextUrl === wsUrl && ws && ws.readyState === 1)

    workshopId = nextWid
    title = nextTitle
    if (nextPreview) previewUrl = nextPreview
    if (Number(sceneInfo.width) > 0) frameW = Number(sceneInfo.width)
    if (Number(sceneInfo.height) > 0) frameH = Number(sceneInfo.height)
    if (Number(sceneInfo.fps) > 0) baseFps = Math.max(1, Math.min(60, Math.round(Number(sceneInfo.fps))))

    const seqN = Number(sceneInfo.switchSeq)
    const hasExplicitSeq = Number.isFinite(seqN) && seqN > 0
    activeSwitchSeq = hasExplicitSeq ? seqN : (activeSwitchSeq + 1)
    hotSwitchPending = true
    firstSampleSent = false
    lastSampleAt = 0
    waitingForKey = true
    switchingGuard = hasExplicitSeq && lastStreamingSeq < seqN
    chunkSeqQueue.length = 0

    if (nextPreview) ensureCoverEl(nextPreview, true)

    clrT(hotSwitchGuardTimer)
    hotSwitchGuardTimer = setT(() => {
      hotSwitchGuardTimer = null
      if (disposed || !started) return
      switchingGuard = false
      if (hotSwitchPending && firstFrameShown) fadeOutCover()
    }, WLS_HOT_SWITCH_GUARD_MS)

    if (!nextUrl) {
      enterFallback('invalid-ws-url', 'Invalid bridge port or stream token')
      return false
    }

    if (decoder) {
      let resetOk = false
      if (decoder.state !== 'closed' && wlsIsFn(decoder.reset) && wlsIsFn(decoder.configure)) {
        try {
          decoder.reset()
          decoder.configure({ codec: activeCodec, optimizeForLatency: true })
          resetOk = true
        } catch { /* fallback below */ }
      }
      if (!resetOk) {
        closeDecoder()
        if (!ensureDecoder()) return false
      }
    } else if (!ensureDecoder()) {
      return false
    }

    if (!sameStream) {
      port = nextPort
      streamToken = nextToken
      wsUrl = nextUrl
      reconnectAttempt = 0
      switchingGuard = false
      connectSocket()
    }
    emitState()
    return true
  }

  const pause = () => {
    if (disposed || !started) return
    manualPaused = true
    syncPowerState()
  }

  const resume = () => {
    if (disposed || !started) return
    if (!manualPaused && !effectivePaused) return
    const wasPaused = effectivePaused
    manualPaused = false
    if (wasPaused) waitingForKey = true
    syncPowerState()
  }

  const stop = () => {
    if (!started && !ws && !decoder && !canvasEl && !coverEl) return
    started = false
    clearAllTimers()
    syncPowerListeners(false)
    if (pointerListenerBound) {
      pointerListenerBound = false
      try { win?.removeEventListener?.('pointermove', onPointerMove) } catch { /* ignore */ }
    }
    closeSocket('stop')
    closeDecoder()
    removeOwnedDom()
    manualPaused = false
    windowBlurred = false
    effectivePaused = false
    effectiveThrottled = false
    lastThrottleFpsSent = -1
    hostPausedNotified = false
    wsControlDenied = false
    waitingForKey = true
    firstFrameShown = false
    firstSampleSent = false
    lastSampleAt = 0
    hotSwitchPending = false
    switchingGuard = false
    usingFallback = false
    decodedCount = 0
    reconnectAttempt = 0
    wsUrl = ''
    streamToken = ''
    port = 0
    workshopId = ''
    title = ''
    previewUrl = ''
    if (!disposed) setStatus('idle')
  }

  const dispose = () => {
    if (disposed) return
    disposed = true
    stop()
    status = 'disposed'
    emitState()
  }

  return {
    start,
    hotSwitch,
    pause,
    resume,
    stop,
    dispose,
    getState,
    getCanvas: () => canvasEl,
    getCoverEl: () => coverEl,
  }
}
