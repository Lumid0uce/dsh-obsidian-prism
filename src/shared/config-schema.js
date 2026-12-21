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
  lightPreset: Object.freeze({ type: 'enum', values: Object.freeze(['crystal', 'alabaster']), default: 'crystal' }),
  accentTone: Object.freeze({ type: 'enum', values: Object.freeze(['follow', 'cobalt', 'iris', 'amber', 'mono']), default: 'follow' }),
  cornerStyle: Object.freeze({ type: 'enum', values: Object.freeze(['sharp', 'balanced', 'soft']), default: 'balanced' }),
  chatFont: Object.freeze({ type: 'enum', values: Object.freeze(['default', 'system-sans', 'noto-sans', 'inter', 'harmony']), default: 'default' }),
  codeFont: Object.freeze({ type: 'enum', values: Object.freeze(['default', 'jetbrains', 'cascadia', 'sfmono']), default: 'default' }),
  codeLigatures: Object.freeze({ type: 'boolean', default: false }),
  glassSurfaces: Object.freeze({ type: 'boolean', default: true }),
  nativeSkin: Object.freeze({ type: 'boolean', default: true }),
  bubbleStyle: Object.freeze({ type: 'enum', values: Object.freeze(['classic', 'prism', 'aura']), default: 'classic' }),
  cjkReading: Object.freeze({ type: 'boolean', default: true }),
  motionLevel: Object.freeze({ type: 'enum', values: Object.freeze(['off', 'subtle', 'standard', 'ultra']), default: 'standard' }),
  rippleMode: Object.freeze({ type: 'enum', values: Object.freeze(['off', 'subtle', 'medium', 'full']), default: 'off' }),
  prismRim: Object.freeze({ type: 'boolean', default: true }),
  smoothCaret: Object.freeze({ type: 'boolean', default: true }),
  springMotion: Object.freeze({ type: 'boolean', default: true }),
  wallpaperEnabled: Object.freeze({ type: 'boolean', default: false }),
  wallpaperMica: Object.freeze({ type: 'boolean', default: true }),
  wallpaperOpacity: Object.freeze({ type: 'integer', min: 10, max: 100, default: 45 }),
  wallpaperBlur: Object.freeze({ type: 'integer', min: 0, max: 24, default: 4 }),
  wallpaperScrim: Object.freeze({ type: 'integer', min: 0, max: 85, default: 35 }),
  wallpaperConvOverlay: Object.freeze({ type: 'integer', min: 0, max: 100, default: 40 }),
  mascot: Object.freeze({ type: 'enum', values: Object.freeze(['off', 'deepy', 'crab', 'quad']), default: 'off' }),
  vialEnabled: Object.freeze({ type: 'boolean', default: true }),
  capsuleSkin: Object.freeze({ type: 'boolean', default: true }),
  vialCeilingK: Object.freeze({ type: 'enum', values: Object.freeze(['128', '200', '512']), default: '200' }),
  streamFade: Object.freeze({ type: 'boolean', default: true }),
  turnOutline: Object.freeze({ type: 'boolean', default: true }),
  readingReturn: Object.freeze({ type: 'boolean', default: true }),
  codeFold: Object.freeze({ type: 'boolean', default: true }),
  studioComposer: Object.freeze({ type: 'boolean', default: true }),
  contextTools: Object.freeze({ type: 'boolean', default: true }),
  inlineDiff: Object.freeze({ type: 'boolean', default: true }),
  omniPreview: Object.freeze({ type: 'boolean', default: true }),
  sideStage: Object.freeze({ type: 'boolean', default: true }),
  codexFlow: Object.freeze({ type: 'boolean', default: true }),
  sidePanelVtabs: Object.freeze({ type: 'boolean', default: false }),
  promptHints: Object.freeze({ type: 'boolean', default: false }),
  unifiedModelPicker: Object.freeze({ type: 'boolean', default: true }),
  overviewCardMode: Object.freeze({ type: 'enum', values: Object.freeze(['auto', 'always', 'off']), default: 'auto' }),
  composerDrafts: Object.freeze({ type: 'boolean', default: true }),
  contextGuard: Object.freeze({ type: 'boolean', default: true }),
  contextGuardThreshold: Object.freeze({ type: 'integer', min: 60, max: 95, default: 85 }),
  telemetryCardOrder: Object.freeze({ type: 'string', default: 'speed,latency,cache', maxLength: 64 }),
  hideTelemetrySpeed: Object.freeze({ type: 'boolean', default: false }),
  hideTelemetryLatency: Object.freeze({ type: 'boolean', default: false }),
  hideTelemetryCache: Object.freeze({ type: 'boolean', default: false }),
  middleAutoscroll: Object.freeze({ type: 'boolean', default: true }),
  strictInputFocus: Object.freeze({ type: 'boolean', default: false }),
  batterySaver: Object.freeze({ type: 'boolean', default: true }),
  conflictMode: Object.freeze({ type: 'enum', values: Object.freeze(['smart', 'host-first', 'prism-first']), default: 'smart' }),
  chromeMatch: Object.freeze({ type: 'enum', values: Object.freeze(['sidebar', 'canvas']), default: 'sidebar' }),
  toggleShortcut: Object.freeze({ type: 'string', default: 'ctrl+alt+shift+x', maxLength: 40 }),
  panelShortcut: Object.freeze({ type: 'string', default: 'ctrl+alt+o', maxLength: 40 }),
  studioPlacement: Object.freeze({ type: 'enum', values: Object.freeze(['center', 'right']), default: 'center' }),
  studioWidth: Object.freeze({ type: 'integer', min: 400, max: 560, default: 480 }),
})

export const DEFAULT_CONFIG = Object.freeze(
  Object.fromEntries(Object.entries(CONFIG_SCHEMA).map(([k, spec]) => [k, spec.default]))
)

export function validateEntry(key, value) {
  if (!Object.prototype.hasOwnProperty.call(CONFIG_SCHEMA, key)) return false
  const spec = CONFIG_SCHEMA[key]
  if (spec.type === 'boolean') return typeof value === 'boolean'
  if (spec.type === 'integer') {
    return typeof value === 'number' && Number.isInteger(value) && value >= spec.min && value <= spec.max
  }
  if (spec.type === 'enum') return typeof value === 'string' && spec.values.includes(value)
  if (spec.type === 'string') {
    return typeof value === 'string' && value.length > 0 && value.length <= (spec.maxLength || 64) && !/[\0\r\n]/.test(value)
  }
  return false
}

export function normalizeConfig(raw) {
  const out = { ...DEFAULT_CONFIG }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out
  for (const [key, spec] of Object.entries(CONFIG_SCHEMA)) {
    if (!Object.prototype.hasOwnProperty.call(raw, key)) continue
    let val = raw[key]
    if (key === 'palette' && val === 'claude') val = 'warm'
    if (spec.type === 'enum' && typeof val === 'number') val = String(val)
    if (spec.type === 'integer' && typeof val === 'string' && /^-?\d+$/.test(val.trim())) val = Number(val.trim())
    if (validateEntry(key, val)) out[key] = val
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

export function importConfigJson(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Empty configuration payload')
  }
  const parsed = JSON.parse(text)
  const payload = parsed && typeof parsed === 'object' && parsed.config && typeof parsed.config === 'object'
    ? parsed.config
    : parsed
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Invalid configuration object')
  }
  return normalizeConfig(payload)
}
