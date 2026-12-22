/**
 * dsh-obsidian-prism v1.0.0-preview.113 — Built Host Entry (do not edit directly; edit src/host/index.js)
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
 * 3. Optionally mount defensive read-only HTTP routes on `webServer` serving
 *    user-dropped local wallpapers from `~/.dsh/plugin-data/dsh-obsidian-prism/wallpapers/`
 *    with strict extension allowlist, symlink/traversal guards, and HTTP Range support.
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

export const name = 'ui-obsidian-prism'

const WALLPAPER_ROUTE_PREFIX = '/api/dsh-obsidian-prism/wallpapers'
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
  if(document.querySelector('[id*="boot-cover"],[id*="splash"]') || document.documentElement.hasAttribute('data-dsh-glass')) return;
  if(!/([?&])cyrene=off(&|$)/.test(location.search)){
    var cyRaw = localStorage.getItem('dsh.cyrene.v1');
    var cyCfg = cyRaw ? JSON.parse(cyRaw) : null;
    if((cyCfg && cyCfg.enabled !== false) || document.documentElement.getAttribute('data-cyrene') === 'on') return;
  }
  var raw = localStorage.getItem('dsh.obsidianPrism.v1');
  var cfg = raw ? JSON.parse(raw) : {};
  if(cfg.enabled === false || cfg.palette === 'host' || cfg.conflictMode === 'host-first') return;
  var dark = document.body && document.body.hasAttribute('data-ds-dark-theme')
    || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  var pal = cfg.palette === 'warm' ? 'warm' : 'obsidian';
  var lp = cfg.lightPreset === 'alabaster' ? 'alabaster' : 'crystal';
  var key = dark ? (pal + '-dark') : ((pal === 'warm' || lp === 'alabaster') ? 'alabaster-light' : 'crystal-light');
  document.documentElement.setAttribute('data-dsh-prism-boot', key);
}catch(e){}})()`

export function resolveWallpaperDir(customRoot) {
  const base = customRoot || path.join(os.homedir(), '.dsh', 'plugin-data', 'dsh-obsidian-prism', 'wallpapers')
  return path.resolve(base)
}

export function safeResolveWallpaperFile(dir, rawName) {
  if (typeof rawName !== 'string' || !rawName) return null
  let decoded = ''
  try {
    decoded = decodeURIComponent(rawName).replace(/^\/+/, '')
  } catch {
    return null
  }
  if (!/^[a-zA-Z0-9._-]+$/.test(decoded) || decoded.includes('..')) return null
  const ext = path.extname(decoded).toLowerCase()
  const mime = ALLOWED_MEDIA_MIME[ext]
  if (!mime) return null
  const candidate = path.resolve(dir, decoded)
  const rootPrefix = dir.endsWith(path.sep) ? dir : dir + path.sep
  if (!candidate.startsWith(rootPrefix)) return null
  try {
    const lstat = fs.lstatSync(candidate)
    if (!lstat.isFile() || lstat.isSymbolicLink()) return null
    return { filePath: candidate, mime, size: lstat.size, name: decoded, kind: mime.startsWith('video/') ? 'video' : 'image' }
  } catch {
    return null
  }
}

// Parse one RFC 7233 byte range. Invalid or multi-range requests are rejected
// instead of being coerced through parseInt into a partial/NaN stream.
export function parseWallpaperRange(header, size) {
  if (typeof header !== 'string' || !header.startsWith('bytes=') || !Number.isSafeInteger(size) || size <= 0) return null
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim())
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
  try {
    if (!fs.existsSync(dir)) return []
    const entries = fs.readdirSync(dir, { withFileTypes: true })
    const out = []
    for (const ent of entries) {
      if (!ent.isFile() || ent.isSymbolicLink()) continue
      const resolved = safeResolveWallpaperFile(dir, ent.name)
      if (resolved) out.push({ name: resolved.name, kind: resolved.kind, mime: resolved.mime, size: resolved.size, url: `${WALLPAPER_ROUTE_PREFIX}/${encodeURIComponent(resolved.name)}` })
    }
    return out
  } catch {
    return []
  }
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload)
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(body)
}

function createWallpaperHandler(wallpaperDir) {
  return (req, res) => {
    if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
      sendJson(res, 405, { ok: false, error: 'Method Not Allowed' })
      return
    }
    const urlPath = new URL(req.url || '/', 'http://127.0.0.1').pathname
    const rest = urlPath.slice(WALLPAPER_ROUTE_PREFIX.length).replace(/^\/+/, '')
    if (!rest) {
      sendJson(res, 200, { ok: true, items: listWallpaperFiles(wallpaperDir) })
      return
    }
    const resolved = safeResolveWallpaperFile(wallpaperDir, rest)
    if (!resolved) {
      sendJson(res, 404, { ok: false, error: 'Not Found' })
      return
    }
    res.setHeader('Content-Type', resolved.mime)
    res.setHeader('Accept-Ranges', 'bytes')
    res.setHeader('Cache-Control', 'private, max-age=300')

    const rangeHeader = req.headers && typeof req.headers.range === 'string' ? req.headers.range : ''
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
      if (req.method === 'HEAD') { res.end(); return }
      fs.createReadStream(resolved.filePath, { start, end }).pipe(res)
      return
    }

    res.statusCode = 200
    res.setHeader('Content-Length', String(resolved.size))
    if (req.method === 'HEAD') { res.end(); return }
    fs.createReadStream(resolved.filePath).pipe(res)
  }
}

function mountWallpaperRoutes(scope, logger) {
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
  const handler = createWallpaperHandler(wallpaperDir)
  const registerAll = () => {
    const disposers = []
    try {
      // DSH 0.3.0+ WebServer `prefix` route takes an absolute path with NO trailing slash
      // and matches both `path` verbatim (JSON list) and `path/<file>` (media stream).
      const d1 = reg({ kind: 'prefix', path: WALLPAPER_ROUTE_PREFIX, auth: 'anonymous', handler })
      if (typeof d1 === 'function') disposers.push(d1)
    } catch (error) {
      logger?.debug?.('[dsh-obsidian-prism] wallpaper route registration skipped:', error?.message ?? error)
    }
    return () => {
      for (const dispose of disposers) {
        try { dispose() } catch { /* ignore */ }
      }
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
      ctx.inject(['webServer'], (scope) => mountWallpaperRoutes(scope, ctx.logger))
    } else if (ctx && ctx.webServer) {
      mountWallpaperRoutes(ctx, ctx.logger)
    }
  } catch (error) {
    ctx?.logger?.debug?.('[dsh-obsidian-prism] webServer hook skipped:', error?.message ?? error)
  }

  ctx?.logger?.debug?.('[dsh-obsidian-prism] host plugin active (v1.0.0)')
}

