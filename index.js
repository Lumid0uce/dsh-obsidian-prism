/**
 * dsh-obsidian-prism v1.2.19 — Built Host Entry (do not edit directly; edit src/host/index.js)
 * License: GPL-3.0-only — see LICENSE, NOTICE, and THIRD_PARTY_NOTICES.md
 */
/**
 * Host half of `dsh-obsidian-prism` (DeepSeek Harness Cordis Web Bundle).
 *
 * Responsibilities:
 * 1. Register cleanly as a Cordis plugin so DSH serves `./client` (`client.js`).
 * 2. Inject a minimal, non-blocking anti-FOUC boot attribute sync script into
 *    the web index (`webserver/index-inject`) so the optical canvas background
 *    paints before client JS hydrates.
 * 3. Mount defensive authenticated HTTP routes on `webServer` (`auth: 'required'`
 *    + `sec-fetch-site: cross-site` 403 + host `connection` admission fallback):
 *    - `/api/dsh-obsidian-prism/wallpapers`: local user-dropped wallpapers with
 *      strict extension allowlist, symlink/traversal/ADS guards, and HTTP Range.
 *    - `/api/dsh-obsidian-prism/we`: Steam Workshop 431960 detection, explicit
 *      directory authorization, Workshop scanning, authenticated media streaming,
 *      Wallpaper Engine scene properties, WGC Scene Engine DLC management, and
 *      offscreen live scene streaming/baking lifecycle with lossless cleanup.
 *
 * Strictly defensive: headless/TUI hosts without `webserver/index-inject` or
 * `webServer` still activate cleanly without throwing.
 *
 * Modified / authored for DeepSeek Harness on 2026-12-04 (GPL-3.0-only).
 * Upstream attribution: Obsidian Prism (https://github.com/RMvdesi/obsidian-prism).
 */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {
  DEFAULT_DLC_DOWNLOAD_URL,
  DLC_PACK_ID,
  MAX_DLC_ZIP_BYTES,
  downloadDlcFromUrl,
  inspectDlcStatus,
  isAllowedDlcDownloadUrl,
  uninstallDlc,
  verifyAndInstallDlcZip,
} from './src/host/we-dlc.js'
import {
  extractSchemaDefaults,
  loadWePropsStore,
  normalizePropertyValues,
  parseWeProjectProperties,
  resetWePropsStore,
  saveWePropsStore,
} from './src/host/we-properties.js'
import { createWeSceneRunner } from './src/host/we-scene-runner.js'
import {
  PE_ROUTE_PREFIX,
  createPromptEnhancerApiHandler,
} from './src/host/prompt-enhancer.js'
import {
  WE_MEDIA_URL_PREFIX,
  WORKSHOP_ID_RE,
  detectSteamEnvironment,
  hasNonDriveColonPath,
  hasTrailingDotOrSpaceSegment,
  loadWeState,
  resolvePluginDataDir,
  resolveWorkshopMediaFile,
  resolveWorkshopProjectPath,
  saveWeState,
  scanSteamWorkshop,
  validateSteamRootPath,
} from './src/host/we-steam.js'

export const name = 'ui-obsidian-prism'
export {
  PE_ROUTE_PREFIX,
  createPromptEnhancerApiHandler,
  hasNonDriveColonPath,
  hasTrailingDotOrSpaceSegment,
  resolvePluginDataDir,
}

const WALLPAPER_ROUTE_PREFIX = '/api/dsh-obsidian-prism/wallpapers'
const WE_ROUTE_PREFIX = '/api/dsh-obsidian-prism/we'
const MAX_JSON_BODY_BYTES = 512 * 1024

const ALLOWED_MEDIA_MIME = Object.freeze({
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
})

const BOOT_CSS = [
  'html[data-dsh-prism-boot="obsidian-dark"] body{background-color:#0B0B0E!important;color:#F2F2F5!important}',
  'html[data-dsh-prism-boot="warm-dark"] body{background-color:#141413!important;color:#F2EFE9!important}',
  'html[data-dsh-prism-boot="crystal-light"] body{background-color:#F4F7FB!important;color:#0F172A!important}',
  'html[data-dsh-prism-boot="alabaster-light"] body{background-color:#F6F4EE!important;color:#1C1814!important}',
].join('')

const BOOT_SCRIPT = `(function(){try{
  if(/([?&])prism=off(&|$)/.test(location.search)) return;
  if(document.querySelector('[id*="boot-cover"],[id*="splash"]') || document.documentElement.hasAttribute('data-dsh-glass') || document.documentElement.hasAttribute('data-we-wallpaper') || document.documentElement.hasAttribute('data-we-glass-page')) return;
  if(!/([?&])cyrene=off(&|$)/.test(location.search)){
    var cyCfg = null;
    try{
      var cyRaw = localStorage.getItem('dsh.cyrene.v1');
      cyCfg = cyRaw ? JSON.parse(cyRaw) : null;
    }catch(e){}
    if((cyCfg && cyCfg.enabled !== false) || document.documentElement.getAttribute('data-cyrene') === 'on') return;
  }
  var raw = localStorage.getItem('dsh.obsidianPrism.v1');
  var cfg = raw ? JSON.parse(raw) : {};
  if(cfg.enabled === false || cfg.palette === 'host' || cfg.conflictMode === 'host-first') return;
  var dark = document.body
    ? document.body.hasAttribute('data-ds-dark-theme')
    : Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  var pal = cfg.palette === 'warm' ? 'warm' : 'obsidian';
  var lp = cfg.lightPreset === 'alabaster' ? 'alabaster' : 'crystal';
  var key = dark ? (pal + '-dark') : ((pal === 'warm' || lp === 'alabaster') ? 'alabaster-light' : 'crystal-light');
  document.documentElement.setAttribute('data-dsh-prism-boot', key);
}catch(e){}})()`

export function resolveWallpaperDir(customRoot) {
  const base = customRoot || path.join(os.homedir(), '.dsh', 'plugin-data', 'dsh-obsidian-prism', 'wallpapers')
  return path.resolve(base)
}

const INVALID_NAME_RE = /[\x00-\x1f\x7f<>:"|?*]/
const EDGE_DOT_SPACE_RE = /^\.|[. ]$/
const LEADING_SLASHES_RE = /^\/+/
const RANGE_RE = /^bytes=(\d*)-(\d*)$/
const WALLPAPER_LIST_CACHE = new Map()
const WALLPAPER_LIST_TTL_MS = 800

function ifNoneMatchMatches(header, etag) {
  if (!header || !etag) return false
  const trimmed = header.trim()
  if (trimmed === '*') return true
  const norm = (t) => t.trim().replace(/^W\//, '')
  const target = norm(etag)
  const parts = trimmed.split(',')
  for (let i = 0; i < parts.length; i += 1) {
    if (norm(parts[i]) === target) return true
  }
  return false
}

function resolveValidatedWallpaperFile(dir, decoded) {
  if (
    typeof dir !== 'string'
    || !dir
    || hasNonDriveColonPath(dir)
    || hasTrailingDotOrSpaceSegment(dir)
    || !decoded
    || decoded.includes('..')
    || decoded.includes('/')
    || decoded.includes('\\')
    || decoded.includes(':')
    || hasNonDriveColonPath(decoded)
    || hasTrailingDotOrSpaceSegment(decoded)
    || INVALID_NAME_RE.test(decoded)
    || EDGE_DOT_SPACE_RE.test(decoded)
  ) return null
  const ext = path.extname(decoded).toLowerCase()
  const mime = ALLOWED_MEDIA_MIME[ext]
  if (!mime) return null
  const resolvedDir = path.resolve(dir)
  if (hasNonDriveColonPath(resolvedDir) || hasTrailingDotOrSpaceSegment(resolvedDir)) return null
  const candidate = path.resolve(resolvedDir, decoded)
  if (hasNonDriveColonPath(candidate) || hasTrailingDotOrSpaceSegment(candidate)) return null
  const rootPrefix = resolvedDir.endsWith(path.sep) ? resolvedDir : resolvedDir + path.sep
  if (!candidate.startsWith(rootPrefix)) return null
  try {
    const lstat = fs.lstatSync(candidate)
    if (!lstat.isFile() || lstat.isSymbolicLink()) return null
    return {
      filePath: candidate,
      mime,
      size: lstat.size,
      mtimeMs: lstat.mtimeMs,
      ctimeMs: lstat.ctimeMs,
      name: decoded,
      kind: mime.startsWith('video/') ? 'video' : 'image',
    }
  } catch {
    return null
  }
}

export function safeResolveWallpaperFile(dir, rawName) {
  if (typeof rawName !== 'string' || !rawName) return null
  let decoded = ''
  try {
    decoded = decodeURIComponent(rawName).replace(LEADING_SLASHES_RE, '')
  } catch {
    return null
  }
  return resolveValidatedWallpaperFile(dir, decoded)
}

// Parse one RFC 7233 byte range. Invalid or multi-range requests are rejected
// instead of being coerced through parseInt into a partial/NaN stream.
export function parseWallpaperRange(header, size) {
  if (typeof header !== 'string' || !header.startsWith('bytes=') || !Number.isSafeInteger(size) || size <= 0) return null
  const match = RANGE_RE.exec(header.trim())
  if (!match || (!match[1] && !match[2])) return null
  let start = 0
  let end = size - 1
  if (!match[1]) {
    const suffix = Number(match[2])
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return null
    start = Math.max(0, size - suffix)
  } else {
    start = Number(match[1])
    if (!Number.isSafeInteger(start) || start < 0 || start >= size) return null
    if (match[2]) {
      end = Number(match[2])
      if (!Number.isSafeInteger(end) || end < start) return null
      end = Math.min(end, size - 1)
    }
  }
  return { start, end }
}

export function listWallpaperFiles(dir) {
  if (typeof dir !== 'string' || !dir || hasNonDriveColonPath(dir) || hasTrailingDotOrSpaceSegment(dir)) return []
  const key = path.resolve(dir)
  try {
    const now = Date.now()
    const dirStat = fs.statSync(key)
    const cached = WALLPAPER_LIST_CACHE.get(key)
    if (
      cached
      && (now - cached.at) < WALLPAPER_LIST_TTL_MS
      && cached.mtimeMs === dirStat.mtimeMs
      && cached.ctimeMs === dirStat.ctimeMs
    ) {
      return cached.items.map((item) => ({ ...item }))
    }
    const entries = fs.readdirSync(key, { withFileTypes: true })
    const out = []
    for (const ent of entries) {
      if (!ent.isFile() || ent.isSymbolicLink()) continue
      const resolved = resolveValidatedWallpaperFile(key, ent.name)
      if (resolved) out.push({ name: resolved.name, kind: resolved.kind, mime: resolved.mime, size: resolved.size, url: `${WALLPAPER_ROUTE_PREFIX}/${encodeURIComponent(resolved.name)}` })
    }
    if (WALLPAPER_LIST_CACHE.size >= 16) WALLPAPER_LIST_CACHE.clear()
    WALLPAPER_LIST_CACHE.set(key, { at: now, mtimeMs: dirStat.mtimeMs, ctimeMs: dirStat.ctimeMs, items: out })
    return out.map((item) => ({ ...item }))
  } catch {
    WALLPAPER_LIST_CACHE.delete(key)
    return []
  }
}

function sendJson(res, status, payload, headOnly = false) {
  const body = JSON.stringify(payload)
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Content-Length', String(Buffer.byteLength(body, 'utf8')))
  res.setHeader('Cache-Control', 'no-store')
  if (headOnly) {
    res.end()
    return
  }
  res.end(body)
}

function pipeMediaStream(res, filePath, options) {
  const stream = options ? fs.createReadStream(filePath, options) : fs.createReadStream(filePath)
  const cleanup = () => {
    try { if (!stream.destroyed) stream.destroy() } catch { /* ignore */ }
  }
  stream.on('error', () => {
    cleanup()
    try {
      if (!res.headersSent) {
        sendJson(res, 404, { ok: false, error: 'Not Found' })
      } else if (!res.writableEnded) {
        res.end()
      }
    } catch { /* ignore */ }
  })
  if (typeof res.on === 'function') res.on('close', cleanup)
  stream.pipe(res)
}

function serveMediaFile(req, res, resolved, isHead = false) {
  const etag = Number.isFinite(resolved.mtimeMs)
    ? `W/"${resolved.size}-${Math.trunc(resolved.mtimeMs)}-${Number.isFinite(resolved.ctimeMs) ? Math.trunc(resolved.ctimeMs) : 0}"`
    : `W/"${resolved.size}"`
  res.setHeader('Content-Type', resolved.mime)
  res.setHeader('Accept-Ranges', 'bytes')
  res.setHeader('Cache-Control', 'private, max-age=300')
  res.setHeader('ETag', etag)

  const rangeHeader = req.headers && typeof req.headers.range === 'string' ? req.headers.range : ''
  const ifNoneMatch = req.headers && typeof req.headers['if-none-match'] === 'string' ? req.headers['if-none-match'].trim() : ''
  if (!rangeHeader && ifNoneMatch && ifNoneMatchMatches(ifNoneMatch, etag)) {
    res.statusCode = 304
    res.end()
    return
  }
  if (rangeHeader && rangeHeader.startsWith('bytes=')) {
    const range = parseWallpaperRange(rangeHeader, resolved.size)
    if (!range) {
      res.statusCode = 416
      res.setHeader('Content-Range', `bytes */${resolved.size}`)
      res.end()
      return
    }
    const { start, end } = range
    res.statusCode = 206
    res.setHeader('Content-Range', `bytes ${start}-${end}/${resolved.size}`)
    res.setHeader('Content-Length', String(end - start + 1))
    if (isHead) { res.end(); return }
    pipeMediaStream(res, resolved.filePath, { start, end })
    return
  }

  res.statusCode = 200
  res.setHeader('Content-Length', String(resolved.size))
  if (isHead) { res.end(); return }
  pipeMediaStream(res, resolved.filePath)
}

function checkRequestAdmission(req, res, peer, getConnection, isHead = false) {
  const fetchSite = req.headers && typeof req.headers['sec-fetch-site'] === 'string'
    ? req.headers['sec-fetch-site'].trim().toLowerCase()
    : ''
  if (fetchSite === 'cross-site') {
    sendJson(res, 403, { ok: false, error: 'Forbidden' }, isHead)
    return false
  }
  // Defense-in-depth for hosts that did not already admit via `webserver/authorize`:
  if (!peer && typeof getConnection === 'function') {
    const conn = getConnection()
    if (conn) {
      try {
        if (typeof conn.requestRejection === 'function') {
          const rej = conn.requestRejection(req)
          if (rej) {
            const status = typeof rej === 'number' ? rej : 403
            sendJson(res, status, { ok: false, error: status === 401 ? 'Unauthorized' : 'Forbidden' }, isHead)
            return false
          }
        } else if (typeof conn.admit === 'function') {
          const adm = conn.admit({
            headers: req.headers || {},
            method: req.method || 'GET',
            url: req.url || '/',
            transport: 'http',
            socket: req.socket,
          })
          if (adm && typeof adm === 'object' && 'rejection' in adm && adm.rejection) {
            const status = typeof adm.rejection === 'number' ? adm.rejection : 403
            sendJson(res, status, { ok: false, error: status === 401 ? 'Unauthorized' : 'Forbidden' }, isHead)
            return false
          }
        }
      } catch {
        sendJson(res, 403, { ok: false, error: 'Forbidden' }, isHead)
        return false
      }
    }
  }
  return true
}

function readRawRequestBody(req, maxBytes) {
  const clRaw = req.headers && (req.headers['content-length'] ?? req.headers['Content-Length'])
  const cl = Number(clRaw)
  if (Number.isFinite(cl) && cl > maxBytes) {
    return Promise.reject(Object.assign(new Error('Payload Too Large'), { status: 413 }))
  }
  if (Buffer.isBuffer(req.body)) {
    if (req.body.byteLength > maxBytes) {
      return Promise.reject(Object.assign(new Error('Payload Too Large'), { status: 413 }))
    }
    return Promise.resolve(req.body)
  }
  if (typeof req.body === 'string') {
    const buf = Buffer.from(req.body, 'utf8')
    if (buf.byteLength > maxBytes) {
      return Promise.reject(Object.assign(new Error('Payload Too Large'), { status: 413 }))
    }
    return Promise.resolve(buf)
  }
  if (req.body && typeof req.body === 'object' && typeof req.on !== 'function') {
    const buf = Buffer.from(JSON.stringify(req.body), 'utf8')
    if (buf.byteLength > maxBytes) {
      return Promise.reject(Object.assign(new Error('Payload Too Large'), { status: 413 }))
    }
    return Promise.resolve(buf)
  }
  if (typeof req.on !== 'function') {
    return Promise.resolve(Buffer.alloc(0))
  }
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    let done = false
    const finish = (err, value) => {
      if (done) return
      done = true
      req.removeListener?.('data', onData)
      req.removeListener?.('end', onEnd)
      req.removeListener?.('error', onError)
      if (err) reject(err)
      else resolve(value)
    }
    const onData = (chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      total += buf.byteLength
      if (total > maxBytes) {
        finish(Object.assign(new Error('Payload Too Large'), { status: 413 }))
        try { req.resume?.() } catch { /* ignore */ }
        return
      }
      chunks.push(buf)
    }
    const onEnd = () => finish(null, Buffer.concat(chunks, total))
    const onError = (err) => finish(Object.assign(new Error(String(err?.message || 'Request stream error')), { status: 400 }))
    req.on('data', onData)
    req.on('end', onEnd)
    req.on('error', onError)
  })
}

async function readJsonRequestBody(req, maxBytes = MAX_JSON_BODY_BYTES) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body) && !Array.isArray(req.body) && typeof req.on !== 'function') {
    return req.body
  }
  const raw = await readRawRequestBody(req, maxBytes)
  if (!raw || raw.byteLength === 0) return {}
  let parsed
  try {
    parsed = JSON.parse(raw.toString('utf8'))
  } catch {
    throw Object.assign(new Error('Invalid JSON body'), { status: 400 })
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw Object.assign(new Error('JSON body must be an object'), { status: 400 })
  }
  return parsed
}

function createWallpaperHandler(wallpaperDir, getConnection) {
  return (req, res, peer) => {
    const isHead = req.method === 'HEAD'
    if (req.method && req.method !== 'GET' && !isHead) {
      sendJson(res, 405, { ok: false, error: 'Method Not Allowed' })
      return
    }
    if (!checkRequestAdmission(req, res, peer, getConnection, isHead)) return

    let urlPath = ''
    try {
      urlPath = new URL(req.url || '/', 'http://127.0.0.1').pathname
    } catch {
      sendJson(res, 400, { ok: false, error: 'Bad Request' }, isHead)
      return
    }
    if (urlPath !== WALLPAPER_ROUTE_PREFIX && !urlPath.startsWith(`${WALLPAPER_ROUTE_PREFIX}/`)) {
      sendJson(res, 404, { ok: false, error: 'Not Found' }, isHead)
      return
    }
    const rest = urlPath === WALLPAPER_ROUTE_PREFIX
      ? ''
      : urlPath.slice(WALLPAPER_ROUTE_PREFIX.length + 1).replace(/^\/+/, '')
    if (!rest) {
      sendJson(res, 200, { ok: true, items: listWallpaperFiles(wallpaperDir) }, isHead)
      return
    }
    const resolved = safeResolveWallpaperFile(wallpaperDir, rest)
    if (!resolved) {
      sendJson(res, 404, { ok: false, error: 'Not Found' }, isHead)
      return
    }
    serveMediaFile(req, res, resolved, isHead)
  }
}

export function createWeApiHandler(opts = {}) {
  const dataDir = resolvePluginDataDir(opts.dataDir)
  const dlcDir = opts.dlcDir ? path.resolve(opts.dlcDir) : path.join(dataDir, 'dlc', DLC_PACK_ID)
  const bakedDir = opts.bakedDir ? path.resolve(opts.bakedDir) : path.join(dataDir, 'baked')
  const getConnection = typeof opts.getConnection === 'function' ? opts.getConnection : null
  const platform = opts.platform ?? process.platform
  const detectImpl = typeof opts.detectSteamEnvironment === 'function' ? opts.detectSteamEnvironment : detectSteamEnvironment
  const downloadImpl = typeof opts.downloadDlcFromUrl === 'function' ? opts.downloadDlcFromUrl : downloadDlcFromUrl
  const logger = opts.logger || null

  const sceneRunner = opts.sceneRunner || createWeSceneRunner({
    platform,
    dlcDir,
    bakedDir,
    logger,
    ...(opts.runnerOpts || {}),
  })

  let detectedEnv = null
  let scanCache = {
    root: '',
    items: [],
    stats: { total: 0, video: 0, scene: 0, web: 0, other: 0 },
    scannedAt: 0,
  }

  const getAuthorizedRoot = () => {
    const state = loadWeState(dataDir)
    if (!state.authorizedRoot) return null
    const check = validateSteamRootPath(state.authorizedRoot)
    return check.ok ? check.realPath : null
  }

  const ensureDetected = async (force = false) => {
    if (!force && detectedEnv) return detectedEnv
    try {
      detectedEnv = await detectImpl({ platform })
    } catch {
      detectedEnv = { steamDetectedRoot: null, candidates: [], weExePath: null, weInstalled: false }
    }
    return detectedEnv
  }

  const formatDlcPayload = () => {
    const info = inspectDlcStatus(dlcDir)
    return {
      installed: Boolean(info.installed),
      version: info.version || null,
      valid: Boolean(info.valid),
      dir: info.dir || dlcDir,
      bridgeExePath: info.bridgeExePath || null,
      downloadUrl: info.downloadUrl || DEFAULT_DLC_DOWNLOAD_URL,
    }
  }

  const handler = async (req, res, peer) => {
    const method = String(req.method || 'GET').toUpperCase()
    const isHead = method === 'HEAD'
    if (method !== 'GET' && method !== 'HEAD' && method !== 'POST') {
      sendJson(res, 405, { ok: false, error: 'Method Not Allowed' })
      return
    }
    if (!checkRequestAdmission(req, res, peer, getConnection, isHead)) return

    let urlPath = ''
    try {
      urlPath = new URL(req.url || '/', 'http://127.0.0.1').pathname
    } catch {
      sendJson(res, 400, { ok: false, error: 'Bad Request' }, isHead)
      return
    }
    if (urlPath !== WE_ROUTE_PREFIX && !urlPath.startsWith(`${WE_ROUTE_PREFIX}/`)) {
      sendJson(res, 404, { ok: false, error: 'Not Found' }, isHead)
      return
    }
    const subPath = urlPath === WE_ROUTE_PREFIX ? '' : urlPath.slice(WE_ROUTE_PREFIX.length)

    try {
      // 1. GET /api/dsh-obsidian-prism/we/status
      if (subPath === '/status' && (method === 'GET' || isHead)) {
        const env = await ensureDetected(false)
        const authorizedRoot = getAuthorizedRoot()
        sendJson(res, 200, {
          ok: true,
          platform,
          steamDetectedRoot: env.steamDetectedRoot || null,
          authorizedRoot,
          weExePath: env.weExePath || null,
          weInstalled: Boolean(env.weInstalled),
          dlc: formatDlcPayload(),
          scan: {
            root: scanCache.root || authorizedRoot || null,
            count: scanCache.items.length,
            stats: { ...scanCache.stats },
            scannedAt: scanCache.scannedAt,
          },
          activeScene: sceneRunner.getActiveScene(),
        }, isHead)
        return
      }

      // 2. POST /api/dsh-obsidian-prism/we/detect
      if (subPath === '/detect' && method === 'POST') {
        const env = await ensureDetected(true)
        sendJson(res, 200, {
          ok: true,
          steamDetectedRoot: env.steamDetectedRoot || null,
          candidates: Array.isArray(env.candidates) ? env.candidates : [],
          weExePath: env.weExePath || null,
          weInstalled: Boolean(env.weInstalled),
        })
        return
      }

      // 3. POST /api/dsh-obsidian-prism/we/authorize
      if (subPath === '/authorize' && method === 'POST') {
        const body = await readJsonRequestBody(req)
        const checked = validateSteamRootPath(body.root)
        if (!checked.ok) {
          const status = checked.code === 'blocked-sensitive-path' || checked.code === 'symlink-not-allowed' ? 403 : 400
          sendJson(res, status, { ok: false, code: checked.code, error: checked.error })
          return
        }
        saveWeState(dataDir, { authorizedRoot: checked.realPath })
        if (scanCache.root !== checked.realPath) {
          scanCache = {
            root: checked.realPath,
            items: [],
            stats: { total: 0, video: 0, scene: 0, web: 0, other: 0 },
            scannedAt: 0,
          }
        }
        sendJson(res, 200, { ok: true, authorizedRoot: checked.realPath })
        return
      }

      // 4. POST /api/dsh-obsidian-prism/we/scan
      if (subPath === '/scan' && method === 'POST') {
        const body = await readJsonRequestBody(req)
        const authorizedRoot = getAuthorizedRoot()
        if (!authorizedRoot) {
          sendJson(res, 403, { ok: false, code: 'not_authorized', error: 'Steam workshop library is not authorized' })
          return
        }
        const force = body.force === true
        if (!force && scanCache.scannedAt > 0 && scanCache.root === authorizedRoot) {
          sendJson(res, 200, {
            ok: true,
            root: scanCache.root,
            items: scanCache.items,
            stats: scanCache.stats,
            scannedAt: scanCache.scannedAt,
          })
          return
        }
        const scanned = scanSteamWorkshop(authorizedRoot, { bakedDir })
        if (!scanned.ok) {
          sendJson(res, 400, { ok: false, code: scanned.code, error: scanned.error })
          return
        }
        scanCache = {
          root: scanned.root,
          items: scanned.items,
          stats: scanned.stats,
          scannedAt: scanned.scannedAt,
        }
        sendJson(res, 200, {
          ok: true,
          root: scanned.root,
          items: scanned.items,
          stats: scanned.stats,
          scannedAt: scanned.scannedAt,
        })
        return
      }

      // 5. GET|HEAD /api/dsh-obsidian-prism/we/media/<workshopId>/<preview|video|baked>
      const mediaMatch = /^\/media\/([^/]+)\/(preview|video|baked)$/.exec(subPath)
      if (mediaMatch && (method === 'GET' || isHead)) {
        let rawId = ''
        try { rawId = decodeURIComponent(mediaMatch[1]) } catch { sendJson(res, 400, { ok: false, error: 'Bad Request' }, isHead); return }
        const kind = mediaMatch[2]
        if (!WORKSHOP_ID_RE.test(rawId)) {
          sendJson(res, 400, { ok: false, error: 'Invalid workshop ID' }, isHead)
          return
        }
        const authorizedRoot = kind === 'baked' ? null : getAuthorizedRoot()
        if (kind !== 'baked' && !authorizedRoot) {
          sendJson(res, 403, { ok: false, code: 'not_authorized', error: 'Steam workshop library is not authorized' }, isHead)
          return
        }
        const resolved = resolveWorkshopMediaFile(authorizedRoot || '', rawId, kind, { bakedDir })
        if (!resolved) {
          sendJson(res, 404, { ok: false, error: 'Not Found' }, isHead)
          return
        }
        serveMediaFile(req, res, resolved, isHead)
        return
      }

      // 6 & 7. GET|POST /api/dsh-obsidian-prism/we/props/<workshopId>
      const propsMatch = /^\/props\/([^/]+)$/.exec(subPath)
      if (propsMatch) {
        let rawId = ''
        try { rawId = decodeURIComponent(propsMatch[1]) } catch { sendJson(res, 400, { ok: false, error: 'Bad Request' }, isHead); return }
        if (!WORKSHOP_ID_RE.test(rawId)) {
          sendJson(res, 400, { ok: false, error: 'Invalid workshop ID' }, isHead)
          return
        }
        const authorizedRoot = getAuthorizedRoot()
        if (!authorizedRoot) {
          sendJson(res, 403, { ok: false, code: 'not_authorized', error: 'Steam workshop library is not authorized' }, isHead)
          return
        }
        const item = resolveWorkshopProjectPath(authorizedRoot, rawId)
        if (!item) {
          sendJson(res, 404, { ok: false, error: 'Workshop item not found' }, isHead)
          return
        }
        const schema = parseWeProjectProperties(item.project)
        const defaults = extractSchemaDefaults(schema)

        if (method === 'GET' || isHead) {
          const store = loadWePropsStore(dataDir)
          const saved = store.items[rawId]?.values || {}
          const values = normalizePropertyValues(schema, saved)
          sendJson(res, 200, { ok: true, workshopId: rawId, schema, values, defaults }, isHead)
          return
        }

        if (method === 'POST') {
          const body = await readJsonRequestBody(req)
          let nextValues
          if (body.reset === true) {
            resetWePropsStore(dataDir, rawId)
            nextValues = defaults
          } else {
            nextValues = normalizePropertyValues(schema, body.values && typeof body.values === 'object' ? body.values : {})
            saveWePropsStore(dataDir, rawId, nextValues)
          }

          let appliedLive = false
          const active = sceneRunner.getActiveScene()
          if (body.applyLive !== false && active && active.workshopId === rawId) {
            const env = await ensureDetected(false)
            const resApply = await sceneRunner.applyProperties({
              workshopId: rawId,
              values: nextValues,
              schema,
              weExePath: env.weExePath || undefined,
            })
            appliedLive = Boolean(resApply?.appliedLive)
          }
          sendJson(res, 200, { ok: true, workshopId: rawId, values: nextValues, appliedLive })
          return
        }
      }

      // 8. POST /api/dsh-obsidian-prism/we/dlc/download
      if (subPath === '/dlc/download' && method === 'POST') {
        const body = await readJsonRequestBody(req)
        const targetUrl = (typeof body.url === 'string' && body.url.trim()) ? body.url.trim() : DEFAULT_DLC_DOWNLOAD_URL
        if (fs.existsSync(dlcDir) && sceneRunner.getActiveScene() && isAllowedDlcDownloadUrl(targetUrl, { allowRedirectCdn: false })) {
          await sceneRunner.stop()
        }
        const dlRes = await downloadImpl(body.url || DEFAULT_DLC_DOWNLOAD_URL, dlcDir)
        if (!dlRes?.ok) {
          const status = dlRes?.error === 'untrusted_dlc_url' || dlRes?.error === 'untrusted_redirect_url' ? 400 : 502
          sendJson(res, status, { ok: false, error: dlRes?.error || 'dlc_download_failed' })
          return
        }
        sendJson(res, 200, { ok: true, dlc: formatDlcPayload() })
        return
      }

      // 9. POST /api/dsh-obsidian-prism/we/dlc/import
      if (subPath === '/dlc/import' && method === 'POST') {
        const zipBuf = await readRawRequestBody(req, MAX_DLC_ZIP_BYTES)
        if (!zipBuf || zipBuf.byteLength === 0) {
          sendJson(res, 400, { ok: false, error: 'empty_zip_upload' })
          return
        }
        if (fs.existsSync(dlcDir) && sceneRunner.getActiveScene()) {
          await sceneRunner.stop()
        }
        const installRes = verifyAndInstallDlcZip(zipBuf, dlcDir)
        if (!installRes.ok) {
          sendJson(res, 400, { ok: false, error: installRes.error, ...(installRes.file ? { file: installRes.file } : {}) })
          return
        }
        sendJson(res, 200, { ok: true, dlc: formatDlcPayload() })
        return
      }

      // 10. POST /api/dsh-obsidian-prism/we/dlc/uninstall
      if (subPath === '/dlc/uninstall' && method === 'POST') {
        await sceneRunner.stop()
        const removed = uninstallDlc(dlcDir)
        if (!removed.ok) {
          sendJson(res, 500, { ok: false, error: removed.error })
          return
        }
        sendJson(res, 200, { ok: true, dlc: formatDlcPayload(), activeScene: null })
        return
      }

      // 11. POST /api/dsh-obsidian-prism/we/scene/start
      if (subPath === '/scene/start' && method === 'POST') {
        const body = await readJsonRequestBody(req)
        const workshopId = String(body.workshopId ?? '').trim()
        if (!WORKSHOP_ID_RE.test(workshopId)) {
          sendJson(res, 400, { ok: false, code: 'invalid_workshop_id', error: 'Invalid workshop ID' })
          return
        }
        const authorizedRoot = getAuthorizedRoot()
        if (!authorizedRoot) {
          sendJson(res, 403, { ok: false, code: 'not_authorized', error: 'Steam workshop library is not authorized' })
          return
        }
        const item = resolveWorkshopProjectPath(authorizedRoot, workshopId)
        if (!item) {
          sendJson(res, 404, { ok: false, code: 'item_not_found', error: 'Workshop item not found' })
          return
        }
        const env = await ensureDetected(false)
        const schema = parseWeProjectProperties(item.project)
        const saved = loadWePropsStore(dataDir).items[workshopId]?.values || {}
        const properties = normalizePropertyValues(schema, saved)
        const preview = resolveWorkshopMediaFile(authorizedRoot, workshopId, 'preview', { bakedDir })
        const previewUrl = preview ? `${WE_MEDIA_URL_PREFIX}/${workshopId}/preview` : null

        const startRes = await sceneRunner.start({
          workshopId,
          title: item.title,
          projectJsonPath: item.projectJsonPath,
          previewUrl,
          weExePath: env.weExePath || '',
          width: body.width,
          height: body.height,
          fps: body.fps,
          properties,
          schema,
        })
        if (!startRes.ok) {
          const status = startRes.code === 'dlc_not_ready' || startRes.code === 'we_not_found' ? 409 : 400
          sendJson(res, status, { ok: false, code: startRes.code, error: startRes.error })
          return
        }
        sendJson(res, 200, { ok: true, activeScene: startRes.activeScene })
        return
      }

      // 12. POST /api/dsh-obsidian-prism/we/scene/stop
      if (subPath === '/scene/stop' && method === 'POST') {
        await sceneRunner.stop()
        sendJson(res, 200, { ok: true, activeScene: null })
        return
      }

      // 13a. POST /api/dsh-obsidian-prism/we/scene/pause
      if (subPath === '/scene/pause' && method === 'POST') {
        const resPause = await sceneRunner.pause()
        if (!resPause.ok) {
          sendJson(res, 409, { ok: false, code: resPause.code, error: resPause.error, activeScene: null })
          return
        }
        sendJson(res, 200, { ok: true, activeScene: resPause.activeScene })
        return
      }

      // 13b. POST /api/dsh-obsidian-prism/we/scene/resume
      if (subPath === '/scene/resume' && method === 'POST') {
        const resResume = await sceneRunner.resume()
        if (!resResume.ok) {
          sendJson(res, 409, { ok: false, code: resResume.code, error: resResume.error, activeScene: null })
          return
        }
        sendJson(res, 200, { ok: true, activeScene: resResume.activeScene })
        return
      }

      // 14. POST /api/dsh-obsidian-prism/we/scene/bake
      if (subPath === '/scene/bake' && method === 'POST') {
        const body = await readJsonRequestBody(req)
        const workshopId = String(body.workshopId ?? '').trim()
        if (!WORKSHOP_ID_RE.test(workshopId)) {
          sendJson(res, 400, { ok: false, code: 'invalid_workshop_id', error: 'Invalid workshop ID' })
          return
        }
        const authorizedRoot = getAuthorizedRoot()
        if (!authorizedRoot) {
          sendJson(res, 403, { ok: false, code: 'not_authorized', error: 'Steam workshop library is not authorized' })
          return
        }
        const item = resolveWorkshopProjectPath(authorizedRoot, workshopId)
        if (!item) {
          sendJson(res, 404, { ok: false, code: 'item_not_found', error: 'Workshop item not found' })
          return
        }
        const env = await ensureDetected(false)
        const schema = parseWeProjectProperties(item.project)
        const saved = loadWePropsStore(dataDir).items[workshopId]?.values || {}
        const properties = normalizePropertyValues(schema, saved)
        const preview = resolveWorkshopMediaFile(authorizedRoot, workshopId, 'preview', { bakedDir })
        const previewUrl = preview ? `${WE_MEDIA_URL_PREFIX}/${workshopId}/preview` : null

        const bakeRes = await sceneRunner.bake({
          workshopId,
          title: item.title,
          projectJsonPath: item.projectJsonPath,
          previewUrl,
          weExePath: env.weExePath || '',
          durationSec: body.durationSec,
          width: body.width,
          height: body.height,
          fps: body.fps,
          bakedDir,
          properties,
          schema,
        })
        if (!bakeRes.ok) {
          const status = bakeRes.code === 'dlc_not_ready' || bakeRes.code === 'we_not_found' ? 409 : 500
          sendJson(res, status, { ok: false, code: bakeRes.code, error: bakeRes.error })
          return
        }
        // Refresh cached bakedUrl if present
        for (const cached of scanCache.items) {
          if (cached.id === workshopId) cached.bakedUrl = bakeRes.bakedUrl
        }
        sendJson(res, 200, { ok: true, workshopId, bakedUrl: bakeRes.bakedUrl })
        return
      }

      sendJson(res, 404, { ok: false, error: 'Not Found' }, isHead)
    } catch (err) {
      const status = Number.isInteger(err?.status) ? err.status : 500
      sendJson(res, status, { ok: false, error: String(err?.message || 'Internal Server Error') }, isHead)
    }
  }

  return {
    handler,
    sceneRunner,
    dispose: () => sceneRunner.dispose(),
  }
}

function mountWallpaperRoutes(scope, logger, rootCtx = null) {
  const ws = scope && scope.webServer
  if (!ws) return
  // DSH 0.3.0+ uses `webServer.register(route)` (returning a disposer);
  // keep `registerRoute` / `addRoute` fallbacks for DSH 0.2.x hosts.
  const reg = typeof ws.register === 'function'
    ? ws.register.bind(ws)
    : (typeof ws.registerRoute === 'function'
      ? ws.registerRoute.bind(ws)
      : (typeof ws.addRoute === 'function' ? ws.addRoute.bind(ws) : null))
  if (!reg) return
  const wallpaperDir = resolveWallpaperDir()
  const getService = (serviceName) => {
    try {
      return (scope && scope[serviceName])
        || (scope && typeof scope.get === 'function' ? scope.get(serviceName) : null)
        || (rootCtx && rootCtx[serviceName])
        || (rootCtx && typeof rootCtx.get === 'function' ? rootCtx.get(serviceName) : null)
        || null
    } catch {
      return null
    }
  }
  const getConnection = () => getService('connection')
  const wallpaperHandler = createWallpaperHandler(wallpaperDir, getConnection)
  const weApi = createWeApiHandler({ getConnection, logger })
  const peApi = createPromptEnhancerApiHandler({
    getConnection,
    getLlm: () => getService('llm'),
    getAgents: () => getService('agents'),
    getSessionController: () => getService('sessionController'),
    getDefaultModel: () => getService('agentDefaultModel'),
    checkRequestAdmission,
    readJsonRequestBody,
    sendJson,
    logger,
  })

  const registerAll = () => {
    const disposers = []
    try {
      // Mount `/api/dsh-obsidian-prism/prompt-enhancer` for context-aware streaming AI prompt optimization.
      const dPe = reg({ kind: 'prefix', path: PE_ROUTE_PREFIX, auth: 'required', handler: peApi.handler })
      if (typeof dPe === 'function') disposers.push(dPe)
    } catch (error) {
      logger?.debug?.('[dsh-obsidian-prism] prompt-enhancer route registration skipped:', error?.message ?? error)
    }
    try {
      // Mount `/api/dsh-obsidian-prism/we` alongside `/api/dsh-obsidian-prism/wallpapers`
      // enforcing host `webserver/authorize` authentication via `auth: 'required'`.
      const dWe = reg({ kind: 'prefix', path: WE_ROUTE_PREFIX, auth: 'required', handler: weApi.handler })
      if (typeof dWe === 'function') disposers.push(dWe)
    } catch (error) {
      logger?.debug?.('[dsh-obsidian-prism] WE route registration skipped:', error?.message ?? error)
    }
    try {
      // DSH 0.2.3+ / 0.3.0+ WebServer `prefix` route takes an absolute path with NO trailing slash
      // and matches both `path` verbatim (JSON list) and `path/<file>` (media stream),
      // enforcing host `webserver/authorize` authentication via `auth: 'required'`.
      const dWp = reg({ kind: 'prefix', path: WALLPAPER_ROUTE_PREFIX, auth: 'required', handler: wallpaperHandler })
      if (typeof dWp === 'function') disposers.push(dWp)
    } catch (error) {
      logger?.debug?.('[dsh-obsidian-prism] wallpaper route registration skipped:', error?.message ?? error)
    }
    return () => {
      for (const dispose of disposers) {
        try { dispose() } catch { /* ignore */ }
      }
      try { peApi.dispose() } catch { /* ignore */ }
      try { void weApi.dispose() } catch { /* ignore */ }
    }
  }
  if (scope && typeof scope.effect === 'function') {
    scope.effect(registerAll)
  } else {
    registerAll()
  }
}

export function apply(ctx) {
  try {
    if (ctx && typeof ctx.on === 'function') {
      ctx.on('webserver/index-inject', (table) => {
        if (!Array.isArray(table)) return
        table.push(
          { kind: 'style', text: BOOT_CSS },
          { kind: 'script', placement: 'head', text: BOOT_SCRIPT },
        )
      }, { prepend: true })
    }
  } catch (error) {
    ctx?.logger?.debug?.('[dsh-obsidian-prism] web index hook skipped:', error?.message ?? error)
  }

  try {
    if (ctx && typeof ctx.inject === 'function') {
      ctx.inject(['webServer'], (scope) => mountWallpaperRoutes(scope, ctx.logger, ctx))
    } else if (ctx && ctx.webServer) {
      mountWallpaperRoutes(ctx, ctx.logger, ctx)
    }
  } catch (error) {
    ctx?.logger?.debug?.('[dsh-obsidian-prism] webServer hook skipped:', error?.message ?? error)
  }

  ctx?.logger?.debug?.('[dsh-obsidian-prism] host plugin active')
}

