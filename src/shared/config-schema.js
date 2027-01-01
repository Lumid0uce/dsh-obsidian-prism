/**
 * Single source of truth for Prism Optical for DSH (`dsh-obsidian-prism`) preferences.
 * Zero external dependencies, shared by client runtime and unit tests.
 *
 * Modified / ported for DeepSeek Harness on 2026-12-04 (GPL-3.0-only).
 * Upstream inspiration: Obsidian Prism (https://github.com/RMvdesi/obsidian-prism).
 */

export const STORAGE_KEY = 'dsh.obsidianPrism.v1'
export const SCHEMA_VERSION = 1

export const CONFIG_SCHEMA = Object.freeze({
  enabled: Object.freeze({ type: 'boolean', default: true }),
  language: Object.freeze({ type: 'enum', values: Object.freeze(['auto', 'zh-CN', 'en']), default: 'auto' }),
  palette: Object.freeze({ type: 'enum', values: Object.freeze(['obsidian', 'warm', 'host']), default: 'obsidian' }),
  borealisStudio: Object.freeze({ type: 'enum', values: Object.freeze(['off', 'terracotta', 'porcelain', 'lilac_mint', 'deep_night']), default: 'off' }),
  lightPreset: Object.freeze({ type: 'enum', values: Object.freeze(['crystal', 'alabaster']), default: 'crystal' }),
  accentTone: Object.freeze({ type: 'enum', values: Object.freeze(['follow', 'cobalt', 'iris', 'amber', 'mono']), default: 'follow' }),
  cornerStyle: Object.freeze({ type: 'enum', values: Object.freeze(['sharp', 'balanced', 'soft']), default: 'balanced' }),
  chatFont: Object.freeze({ type: 'enum', values: Object.freeze(['default', 'system-sans', 'noto-sans', 'inter', 'harmony']), default: 'default' }),
  chatFontSize: Object.freeze({ type: 'enum', values: Object.freeze(['default', '14', '15', '16', '18']), default: 'default' }),
  chatFontWeight: Object.freeze({ type: 'enum', values: Object.freeze(['default', 'normal', 'medium']), default: 'default' }),
  codeFont: Object.freeze({ type: 'enum', values: Object.freeze(['default', 'jetbrains', 'cascadia', 'sfmono']), default: 'default' }),
  codeLigatures: Object.freeze({ type: 'boolean', default: false }),
  glassSurfaces: Object.freeze({ type: 'boolean', default: true }),
  nativeSkin: Object.freeze({ type: 'boolean', default: true }),
  permissionIconTone: Object.freeze({ type: 'enum', values: Object.freeze(['off', 'duotone']), default: 'duotone' }),
  bubbleStyle: Object.freeze({ type: 'enum', values: Object.freeze(['classic', 'prism', 'aura']), default: 'classic' }),
  spinnerTone: Object.freeze({ type: 'enum', values: Object.freeze(['accent', 'prism', 'camp', 'mono']), default: 'accent' }),
  cjkReading: Object.freeze({ type: 'boolean', default: true }),
  motionLevel: Object.freeze({ type: 'enum', values: Object.freeze(['off', 'subtle', 'standard', 'ultra']), default: 'standard' }),
  animatedIcons: Object.freeze({ type: 'boolean', default: true }),
  rippleMode: Object.freeze({ type: 'enum', values: Object.freeze(['off', 'subtle', 'medium', 'full']), default: 'off' }),
  convAura: Object.freeze({ type: 'boolean', default: true }),
  ambientIntensity: Object.freeze({ type: 'integer', min: 0, max: 100, default: 100 }),
  prismRim: Object.freeze({ type: 'boolean', default: true }),
  prismRimIntensity: Object.freeze({ type: 'enum', values: Object.freeze(['subtle', 'vivid']), default: 'subtle' }),
  prismRimTone: Object.freeze({ type: 'enum', values: Object.freeze(['prism', 'silver', 'camp']), default: 'prism' }),
  smoothCaret: Object.freeze({ type: 'boolean', default: true }),
  springMotion: Object.freeze({ type: 'boolean', default: true }),
  wallpaperEnabled: Object.freeze({ type: 'boolean', default: false }),
  wallpaperBuiltin: Object.freeze({ type: 'enum', values: Object.freeze(['none', 'obsidian-caustics', 'daylight-blinds', 'liquid-mica']), default: 'none' }),
  wallpaperHomePlaque: Object.freeze({ type: 'boolean', default: true }),
  wallpaperMica: Object.freeze({ type: 'boolean', default: true }),
  wallpaperAdaptiveTint: Object.freeze({ type: 'boolean', default: true }),
  wallpaperDirectorMood: Object.freeze({ type: 'enum', values: Object.freeze(['auto', 'editorial', 'focus', 'immersive']), default: 'auto' }),
  wallpaperSurfaceCohesion: Object.freeze({ type: 'integer', min: 0, max: 100, default: 75 }),
  wallpaperSwatchIndex: Object.freeze({ type: 'integer', min: 0, max: 3, default: 0 }),
  wallpaperFit: Object.freeze({ type: 'enum', values: Object.freeze(['cover', 'contain']), default: 'cover' }),
  wallpaperParallax: Object.freeze({ type: 'boolean', default: true }),
  wallpaperFilmGrain: Object.freeze({ type: 'boolean', default: true }),
  wallpaperOpacity: Object.freeze({ type: 'integer', min: 10, max: 100, default: 45 }),
  wallpaperBlur: Object.freeze({ type: 'integer', min: 0, max: 24, default: 0 }),
  wallpaperScrim: Object.freeze({ type: 'integer', min: 0, max: 85, default: 35 }),
  wallpaperConvOverlay: Object.freeze({ type: 'integer', min: 0, max: 100, default: 40 }),
  mascot: Object.freeze({ type: 'mascot', values: Object.freeze(['off', 'deepy', 'crab', 'minis', 'quad', 'quad-minis']), default: 'off' }),
  mascotHabitat: Object.freeze({ type: 'enum', values: Object.freeze(['auto', 'lamp', 'lantern', 'candle', 'campfire', 'crystal', 'starjar', 'cactus', 'hourglass', 'coffee', 'books', 'vinyl']), default: 'auto' }),
  mascotWinter: Object.freeze({ type: 'enum', values: Object.freeze(['auto', 'on', 'off']), default: 'auto' }),
  vialEnabled: Object.freeze({ type: 'boolean', default: true }),
  capsuleSkin: Object.freeze({ type: 'boolean', default: true }),
  vialCeilingK: Object.freeze({ type: 'enum', values: Object.freeze(['128', '200', '512']), default: '200' }),
  streamFade: Object.freeze({ type: 'boolean', default: true }),
  turnOutline: Object.freeze({ type: 'boolean', default: false }),
  navRail: Object.freeze({ type: 'boolean', default: true }),
  readingReturn: Object.freeze({ type: 'boolean', default: true }),
  codeFold: Object.freeze({ type: 'boolean', default: true }),
  studioComposer: Object.freeze({ type: 'boolean', default: true }),
  contextTools: Object.freeze({ type: 'boolean', default: true }),
  inlineDiff: Object.freeze({ type: 'boolean', default: true }),
  omniPreview: Object.freeze({ type: 'boolean', default: true }),
  sideStage: Object.freeze({ type: 'boolean', default: true }),
  codexFlow: Object.freeze({ type: 'boolean', default: true }),
  thinkingFlowStyle: Object.freeze({ type: 'enum', values: Object.freeze(['antigravity', 'native']), default: 'antigravity' }),
  todoDisplayMode: Object.freeze({ type: 'enum', values: Object.freeze(['antigravity', 'native']), default: 'antigravity' }),
  sidePanelVtabs: Object.freeze({ type: 'boolean', default: false }),
  promptEnhancer: Object.freeze({ type: 'boolean', default: true }),
  promptEnhancerMode: Object.freeze({ type: 'enum', values: Object.freeze(['ai', 'local']), default: 'ai' }),
  promptHints: Object.freeze({ type: 'boolean', default: false }),
  unifiedModelPicker: Object.freeze({ type: 'boolean', default: true }),
  overviewCardMode: Object.freeze({ type: 'enum', values: Object.freeze(['auto', 'always', 'off']), default: 'auto' }),
  homeDashboardMode: Object.freeze({ type: 'enum', values: Object.freeze(['antigravity', 'above', 'off']), default: 'antigravity' }),
  overviewLayoutPush: Object.freeze({ type: 'boolean', default: true }),
  calmBackgroundJobs: Object.freeze({ type: 'boolean', default: true }),
  overlayScrollbar: Object.freeze({ type: 'boolean', default: true }),
  antigravityHeader: Object.freeze({ type: 'boolean', default: true }),
  titlebarIconBlend: Object.freeze({ type: 'enum', values: Object.freeze(['off', 'subtle', 'mono']), default: 'off' }),
  convReorder: Object.freeze({ type: 'boolean', default: true }),
  composerDrafts: Object.freeze({ type: 'boolean', default: true }),
  contextGuard: Object.freeze({ type: 'boolean', default: true }),
  contextGuardThreshold: Object.freeze({ type: 'integer', min: 60, max: 95, default: 85 }),
  telemetryCardOrder: Object.freeze({ type: 'string', default: 'speed,latency,cache', maxLength: 64 }),
  hideTelemetrySpeed: Object.freeze({ type: 'boolean', default: false }),
  hideTelemetryLatency: Object.freeze({ type: 'boolean', default: false }),
  hideTelemetryCache: Object.freeze({ type: 'boolean', default: false }),
  middleAutoscroll: Object.freeze({ type: 'boolean', default: true }),
  strictInputFocus: Object.freeze({ type: 'boolean', default: false }),
  singleTildeGuard: Object.freeze({ type: 'boolean', default: true }),
  chatFileChips: Object.freeze({ type: 'boolean', default: true }),
  batterySaver: Object.freeze({ type: 'boolean', default: true }),
  conflictMode: Object.freeze({ type: 'enum', values: Object.freeze(['smart', 'host-first', 'prism-first']), default: 'smart' }),
  chromeMatch: Object.freeze({ type: 'enum', values: Object.freeze(['sidebar', 'canvas']), default: 'sidebar' }),
  toggleShortcut: Object.freeze({ type: 'string', default: 'ctrl+alt+shift+x', maxLength: 40 }),
  panelShortcut: Object.freeze({ type: 'string', default: 'ctrl+alt+o', maxLength: 40 }),
  studioPlacement: Object.freeze({ type: 'enum', values: Object.freeze(['center', 'right']), default: 'right' }),
  studioPinned: Object.freeze({ type: 'boolean', default: true }),
  studioWidth: Object.freeze({ type: 'integer', min: 400, max: 560, default: 480 }),
})

const CONFIG_SCHEMA_KEYS = Object.freeze(Object.keys(CONFIG_SCHEMA))
const PRIMARY_MODS = new Set(['ctrl', 'alt', 'meta'])
const ALL_MODS = new Set(['ctrl', 'alt', 'shift', 'meta'])
const MOD_ORDER = Object.freeze(['ctrl', 'alt', 'shift', 'meta'])
const SHORTCUT_CTRL_RE = /[\r\n\0]/
const SHORTCUT_KEY_RE = /^(?:[^\s+]|f(?:[1-9]|1\d|2[0-4])|arrow(?:up|down|left|right)|home|end|pageup|pagedown|insert|delete|backspace|enter)$/
const MASCOT_ROSTER_RE = /^r:(?:[ckdw][0-4](?:,[ckdw][0-4])*)?(?:\+m)?$/
const INT_STR_RE = /^-?\d+$/

export const DEFAULT_CONFIG = Object.freeze(
  Object.fromEntries(CONFIG_SCHEMA_KEYS.map((k) => [k, CONFIG_SCHEMA[k].default]))
)

// Use the same grammar for recording, migration, import and key dispatch.
// Shift alone still types text, so require a non-typing modifier.
export function isPrismShortcut(value) {
  if (typeof value !== 'string' || value.length > 40 || SHORTCUT_CTRL_RE.test(value)) return false
  const rawParts = value.toLowerCase().split('+')
  if (rawParts.length < 2) return false
  const key = rawParts.pop().trim()
  if (!SHORTCUT_KEY_RE.test(key)) return false
  let hasPrimary = false
  let seenMask = 0
  for (let i = 0; i < rawParts.length; i += 1) {
    const mod = rawParts[i].trim()
    if (!ALL_MODS.has(mod)) return false
    const bit = mod === 'ctrl' ? 1 : (mod === 'alt' ? 2 : (mod === 'shift' ? 4 : 8))
    if (seenMask & bit) return false
    seenMask |= bit
    if (PRIMARY_MODS.has(mod)) hasPrimary = true
  }
  return hasPrimary
}

export function prismBindingIdentity(combo) {
  const rawParts = String(combo || '').toLowerCase().split('+')
  const key = (rawParts.pop() || '').trim()
  let mask = 0
  for (let i = 0; i < rawParts.length; i += 1) {
    const mod = rawParts[i].trim()
    if (mod === 'ctrl') mask |= 1
    else if (mod === 'alt') mask |= 2
    else if (mod === 'shift') mask |= 4
    else if (mod === 'meta') mask |= 8
  }
  const mods = []
  for (let i = 0; i < MOD_ORDER.length; i += 1) {
    if (mask & (1 << i)) mods.push(MOD_ORDER[i])
  }
  mods.push(key)
  return mods.join('+')
}

export function validateEntry(key, value) {
  if (!Object.prototype.hasOwnProperty.call(CONFIG_SCHEMA, key)) return false
  const spec = CONFIG_SCHEMA[key]
  if (spec.type === 'boolean') return typeof value === 'boolean'
  if (spec.type === 'integer') {
    return typeof value === 'number' && Number.isInteger(value) && value >= spec.min && value <= spec.max
  }
  if (spec.type === 'enum') return typeof value === 'string' && spec.values.includes(value)
  if (spec.type === 'mascot') {
    if (typeof value !== 'string') return false
    if (spec.values.includes(value)) return true
    return MASCOT_ROSTER_RE.test(value) && value.length <= 32
  }
  if (key === 'panelShortcut' || key === 'toggleShortcut') return isPrismShortcut(value)
  if (spec.type === 'string') {
    return typeof value === 'string' && value.length > 0 && value.length <= (spec.maxLength || 64) && !SHORTCUT_CTRL_RE.test(value)
  }
  return false
}

function coercePrismEntry(key, val) {
  const spec = CONFIG_SCHEMA[key]
  if (key === 'palette' && val === 'claude') return 'warm'
  if (spec.type === 'enum' && typeof val === 'number') return String(val)
  if (spec.type === 'integer' && typeof val === 'string' && INT_STR_RE.test(val.trim())) return Number(val.trim())
  return val
}

export function normalizeConfig(raw) {
  const out = { ...DEFAULT_CONFIG }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out
  for (let i = 0; i < CONFIG_SCHEMA_KEYS.length; i += 1) {
    const key = CONFIG_SCHEMA_KEYS[i]
    if (!Object.hasOwn(raw, key)) continue
    const val = coercePrismEntry(key, raw[key])
    if (validateEntry(key, val)) out[key] = val
  }
  // A legacy binding that falls back to the default can collide with the
  // other action's custom binding. Keep both shortcuts usable on startup.
  if (prismBindingIdentity(out.panelShortcut) === prismBindingIdentity(out.toggleShortcut)) {
    out.panelShortcut = DEFAULT_CONFIG.panelShortcut
    out.toggleShortcut = DEFAULT_CONFIG.toggleShortcut
  }
  return out
}

export function exportConfigJson(config) {
  const normalized = normalizeConfig(config)
  return JSON.stringify({
    $schema: 'dsh-obsidian-prism/config/v1',
    schemaVersion: SCHEMA_VERSION,
    config: normalized,
  }, null, 2)
}

export function importConfigJson(text, current = DEFAULT_CONFIG) {
  if (typeof text !== 'string' || !text.trim()) throw new Error('Empty configuration payload')
  const parsed = JSON.parse(text)
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
  if (!record(parsed)
    || (Object.hasOwn(parsed, '$schema') && parsed.$schema !== 'dsh-obsidian-prism/config/v1')
    || (Object.hasOwn(parsed, 'schemaVersion') && parsed.schemaVersion !== SCHEMA_VERSION)) {
    throw new Error('Unsupported configuration format')
  }
  const wrapped = Object.hasOwn(parsed, 'config')
  const payload = wrapped ? parsed.config : parsed
  if (!record(payload) || (!wrapped && ('$schema' in parsed || 'schemaVersion' in parsed))) {
    throw new Error('Invalid configuration object')
  }
  const entries = CONFIG_SCHEMA_KEYS.filter(key => Object.hasOwn(payload, key))
  if (!entries.length) throw new Error('No recognized preferences')
  const next = normalizeConfig(current)
  for (const key of entries) {
    const value = coercePrismEntry(key, payload[key])
    if (!validateEntry(key, value)) throw new Error('Invalid preference: ' + key)
    next[key] = value
  }
  return next
}
