/**
 * Phase 5+: Unified Obsidian Prism Model Selector & Reasoning Effort Slider for DSH.
 *
 * Transforms DSH's nested 2-level model menu into an Obsidian Prism single-surface
 * smoked-glass popover:
 *   - Direct flat model list with brand SVG glyphs, provider filter pills when
 *     multiple providers exist, 2px left accent bar on active model, and checkmark
 *   - Smart coexistence with `dsh-codex-effort-slider`: when detected, yields
 *     ownership of the Reasoning Effort row & trigger effort color; otherwise
 *     renders the built-in 120fps GPU-composited blue->violet Reasoning Effort
 *     slider with continuously flowing starfield nebula
 *   - Render signature memoization so background mutations (e.g. `dsh-pet` or
 *     streaming messages) never tear down/reset live slider CSS animations
 *   - Upward viewport clamping so the enhanced menu floats cleanly above the
 *     composer bar without overlapping the input box or bottom controls
 *   - 100% fail-open: hooks DSH's public `ctx.modelDirectories.directoryFor(sessionId)`
 *     via a Cordis `ctx.inject(...)` sub-plugin and restores all official DOM nodes
 *     and inline styles losslessly on close, disable, or plugin dispose.
 *
 * Security & performance invariants:
 *   - No raw HTML string injection (all SVG/DOM nodes constructed via createElement / createElementNS)
 *   - Zero `:has()` selectors
 *   - Zero `getBoundingClientRect()` calls during `pointermove` (cached once on `pointerdown`
 *     and coalesced via rAF with GPU-only `transform` / `clip-path` / `opacity`)
 */
import { createTranslator } from '../../shared/i18n.js'
import { bindPrismSearchKeys } from './search-keys.js'
import { prismMotionQuery, prismMotionReduced } from './motion-engine.js'
import {
  SLIDER_EFFORT_STOPS,
  normalizeSliderEffortLevel,
  isSliderOffEffortLevel,
  resolveSliderEffortRank,
  formatSliderEffortLabel,
  resolveSliderAmbientOptics,
  resolveSliderTheme,
  usesCanvasFxTheme,
  sweepDurationForTheme,
  paintThemedSliderCanvas,
  computeThemedSliderVisuals,
} from './slider-themes.js'

const SVG_NS = 'http://www.w3.org/2000/svg'

const MODEL_ROW_LABELS = [
  '模型', 'Model', 'モデル', 'Modelo', 'Modèle', 'Modell', 'Модель',
]

const EFFORT_ROW_LABELS = [
  '推理等级', '推理强度', 'Effort', 'Reasoning', '強度', '推論の強さ',
  'Esfuerzo', 'Effort de raisonnement', 'Aufwand', 'Усилие', 'Esforço',
]

const RETRY_DELAYS_MS = [60, 240, 540, 960, 1500, 3000, 3000]
const PERIODIC_MODE_STORAGE_KEY = 'dsh.obsidianPrism.modelPicker.periodic.v1'
const PROVIDER_FILTER_STORAGE_KEY = 'dsh.obsidianPrism.modelPicker.provider.v1'
const EFFORT_MEMORY_STORAGE_KEY = 'dsh.obsidianPrism.effortMemory.v1'
const EFFORT_MEMORY_MAX_ENTRIES = 64

export function mpFormatEffortMemoryKey(providerId, modelId) {
  const provider = String(providerId || '').trim()
  const model = String(modelId || '').trim()
  if (!provider && !model) return ''
  return `${provider}::${model}`
}

export function loadEffortMemory(storage) {
  try {
    const raw = storage?.getItem?.(EFFORT_MEMORY_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    const out = {}
    let count = 0
    for (const [k, v] of Object.entries(parsed)) {
      if (count >= EFFORT_MEMORY_MAX_ENTRIES) break
      if (typeof k === 'string' && k && typeof v === 'string' && v) {
        out[k] = v
        count += 1
      }
    }
    return out
  } catch {
    return {}
  }
}

/**
 * Pure merge-before-write helper for cross-view `effortMemoryMap` synchronization (#593).
 *
 * Accepts either:
 *   - `mpMergeLatestEffortMemory(latestMap, dirtyPatch[, maxEntries])`
 *   - `mpMergeLatestEffortMemory(latestMap, localMap, dirtyKeys[, maxEntries])`
 *
 * Only dirty/updated keys are merged into `latestMap` so updates made to other models by
 * another view (list view, periodic grid, inline slider, or another tab) are never overwritten.
 * Returns `{ map, changed }` so callers skip redundant storage writes when nothing changed.
 */
export function mpMergeLatestEffortMemory(
  latestMap,
  dirtyOrLocalMap,
  dirtyKeysOrMaxEntries = null,
  maxEntries = EFFORT_MEMORY_MAX_ENTRIES
) {
  const isDirtyFilter = Array.isArray(dirtyKeysOrMaxEntries) || dirtyKeysOrMaxEntries instanceof Set
  const capRaw = isDirtyFilter ? maxEntries : (typeof dirtyKeysOrMaxEntries === 'number' ? dirtyKeysOrMaxEntries : maxEntries)
  const cap = Number.isFinite(capRaw) && capRaw > 0 ? Math.floor(capRaw) : EFFORT_MEMORY_MAX_ENTRIES

  const merged = {}
  if (latestMap && typeof latestMap === 'object' && !Array.isArray(latestMap)) {
    let count = 0
    for (const [k, v] of Object.entries(latestMap)) {
      if (count >= cap) break
      if (typeof k === 'string' && k && k !== '::' && typeof v === 'string' && v) {
        merged[k] = v
        count += 1
      }
    }
  }

  const patchSource = dirtyOrLocalMap && typeof dirtyOrLocalMap === 'object' && !Array.isArray(dirtyOrLocalMap)
    ? dirtyOrLocalMap
    : null
  if (!patchSource) return { map: merged, changed: false }

  const keysToMerge = isDirtyFilter
    ? [...dirtyKeysOrMaxEntries]
    : Object.keys(patchSource)

  let changed = false
  for (let i = 0; i < keysToMerge.length; i += 1) {
    const key = String(keysToMerge[i] || '').trim()
    if (!key || key === '::') continue
    if (!Object.prototype.hasOwnProperty.call(patchSource, key)) continue
    const val = String(patchSource[key] || '').trim()
    if (!val) continue
    if (merged[key] === val) continue
    delete merged[key]
    merged[key] = val
    changed = true
  }

  if (!changed) return { map: merged, changed: false }
  const entries = Object.entries(merged)
  const bounded = entries.length > cap
    ? Object.fromEntries(entries.slice(entries.length - cap))
    : merged
  return { map: bounded, changed: true }
}

export function saveEffortMemory(storage, providerId, modelId, effortId) {
  const key = mpFormatEffortMemoryKey(providerId, modelId)
  const val = String(effortId || '').trim()
  if (!key || !val) return {}
  // Always re-read latest persisted map and merge ONLY this dirty key before writing (#593)
  const latest = loadEffortMemory(storage)
  const { map: merged, changed } = mpMergeLatestEffortMemory(latest, { [key]: val })
  if (!changed) return merged
  try { storage?.setItem?.(EFFORT_MEMORY_STORAGE_KEY, JSON.stringify(merged)) } catch { /* ignore */ }
  return merged
}

export function resolveRememberedEffort(memory, item, fallbackEffortId) {
  if (!item || !Array.isArray(item.efforts) || item.efforts.length === 0) return undefined
  const findMatchingEffortId = (candidateId) => {
    if (!candidateId) return null
    const exact = item.efforts.find((e) => e.id === candidateId)
    if (exact) return exact.id
    const norm = normalizeSliderEffortLevel(candidateId)
    if (!norm) return null
    const byNorm = item.efforts.find((e) => normalizeSliderEffortLevel(e) === norm)
    return byNorm ? byNorm.id : null
  }
  const key = mpFormatEffortMemoryKey(item.providerId, item.modelId)
  const saved = memory && typeof memory === 'object' ? memory[key] : null
  const fromSaved = findMatchingEffortId(saved)
  if (fromSaved) return fromSaved
  const fromFallback = findMatchingEffortId(fallbackEffortId)
  if (fromFallback) return fromFallback
  const fromDefault = findMatchingEffortId(item.defaultEffort)
  if (fromDefault) return fromDefault
  return item.efforts[0].id
}

export function readPeriodicModelPreference(storage) {
  try { return storage?.getItem?.(PERIODIC_MODE_STORAGE_KEY) === '1' } catch { return false }
}

export function writePeriodicModelPreference(storage, enabled) {
  try {
    if (!storage?.setItem) return false
    storage.setItem(PERIODIC_MODE_STORAGE_KEY, enabled ? '1' : '0')
    return true
  } catch { return false }
}

export function readModelProviderPreference(storage) {
  try {
    const value = String(storage?.getItem?.(PROVIDER_FILTER_STORAGE_KEY) || '').trim()
    return value || '__all__'
  } catch { return '__all__' }
}

export function writeModelProviderPreference(storage, providerId) {
  try {
    if (!storage?.setItem) return false
    const value = String(providerId || '__all__').trim() || '__all__'
    storage.setItem(PROVIDER_FILTER_STORAGE_KEY, value)
    return true
  } catch { return false }
}

const MP_KB_HINT_ZH = '↑↓ 选模型 · ←→ 调深度 · Enter 确认'
const MP_KB_HINT_EN = '↑↓ Model · ←→ Effort · Enter Confirm'
const MP_PERIODIC_GRID_COLS = 2

export function mpStepIndex(cur, delta, len, opts = null) {
  const count = Number.isFinite(len) ? Math.floor(len) : 0
  if (count <= 0) return -1
  const step = Number.isFinite(delta) ? Math.trunc(delta) : 0
  const wrap = opts?.wrap !== false
  if (!Number.isFinite(cur) || cur < 0) {
    return step < 0 ? count - 1 : 0
  }
  const base = Math.max(0, Math.min(count - 1, Math.trunc(cur)))
  if (wrap) {
    return ((base + step) % count + count) % count
  }
  return Math.max(0, Math.min(count - 1, base + step))
}

export function mpStepGridIndex(cur, direction, len, cols = 1) {
  const count = Number.isFinite(len) ? Math.floor(len) : 0
  if (count <= 0) return -1
  if (direction === 'home') return 0
  if (direction === 'end') return count - 1
  const colCount = Math.max(1, Math.floor(Number(cols) || 1))
  if (colCount <= 1) {
    if (direction === 'down' || direction === 'right') return mpStepIndex(cur, 1, count, { wrap: true })
    if (direction === 'up' || direction === 'left') return mpStepIndex(cur, -1, count, { wrap: true })
    return Number.isFinite(cur) && cur >= 0 ? Math.min(count - 1, Math.trunc(cur)) : 0
  }
  if (!Number.isFinite(cur) || cur < 0) {
    return (direction === 'up' || direction === 'left') ? count - 1 : 0
  }
  const base = Math.max(0, Math.min(count - 1, Math.trunc(cur)))
  if (direction === 'right') return mpStepIndex(base, 1, count, { wrap: true })
  if (direction === 'left') return mpStepIndex(base, -1, count, { wrap: true })
  if (direction === 'down') {
    if (base + colCount < count) return base + colCount
    const col = base % colCount
    return col < count ? col : 0
  }
  if (direction === 'up') {
    if (base - colCount >= 0) return base - colCount
    const col = base % colCount
    const lastInCol = col + Math.floor((count - 1 - col) / colCount) * colCount
    return lastInCol >= 0 && lastInCol < count ? lastInCol : count - 1
  }
  return base
}

export function mpStepEffortIndex(cur, delta, len) {
  const count = Number.isFinite(len) ? Math.floor(len) : 0
  if (count <= 0) return -1
  const step = Number.isFinite(delta) ? Math.trunc(delta) : 0
  const base = Number.isFinite(cur) && cur >= 0 ? Math.trunc(cur) : 0
  return Math.max(0, Math.min(count - 1, base + step))
}

export function mpResolveKeyboardAction(ev, ctx = {}) {
  if (!ev || typeof ev !== 'object') return null
  if (ev.defaultPrevented || ctx.isComposing || ev.isComposing || ev.keyCode === 229) return null
  if (typeof ev.getModifierState === 'function' && ev.getModifierState('AltGraph')) return null
  if (ev.ctrlKey || ev.metaKey || ev.altKey) return null

  const key = String(ev.key || '')
  const inSearch = Boolean(ctx.inSearchInput)
  const searchVal = String(ctx.searchValue || '')
  const hasNonEmptySearch = inSearch && searchVal.length > 0
  const onProviderTab = Boolean(ctx.onProviderTab)
  const onEffortTrack = Boolean(ctx.onEffortTrack)
  const onAuxiliaryControl = Boolean(ctx.onAuxiliaryControl)
  const hasSlider = Boolean(ctx.hasSlider)
  const hasModels = Boolean(ctx.hasModels)
  const hasProviderTabs = Boolean(ctx.hasProviderTabs)
  const viewMode = ctx.viewMode === 'periodic' ? 'periodic' : 'list'

  if (key === 'Escape') {
    if (hasNonEmptySearch) return { type: 'clear-search' }
    return { type: 'close' }
  }

  if (key === 'Tab') {
    return { type: 'focus-cycle', delta: ev.shiftKey ? -1 : 1 }
  }

  if (key === 'ArrowDown' || key === 'ArrowUp') {
    if (onEffortTrack) {
      return { type: 'step-effort', delta: key === 'ArrowUp' ? 1 : -1 }
    }
    if (!hasModels) return null
    return {
      type: 'move-model',
      direction: key === 'ArrowDown' ? 'down' : 'up',
      delta: key === 'ArrowDown' ? 1 : -1,
    }
  }

  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    if (onProviderTab) return null
    // CRITICAL: Preserve normal text cursor movement when editing non-empty search text unless Shift is held
    if (hasNonEmptySearch && !ev.shiftKey) return null
    const delta = key === 'ArrowRight' ? 1 : -1
    if (hasSlider) {
      return { type: 'step-effort', delta }
    }
    if (viewMode === 'periodic' && hasModels) {
      return { type: 'move-model', direction: key === 'ArrowRight' ? 'right' : 'left', delta }
    }
    return null
  }

  if (key === 'Home' || key === 'End') {
    if (onProviderTab) return null
    if (onEffortTrack) {
      return { type: 'set-effort-edge', edge: key === 'Home' ? 'start' : 'end' }
    }
    if (hasNonEmptySearch && !ev.shiftKey) return null
    if (!hasModels) return null
    return { type: 'move-model', direction: key === 'Home' ? 'home' : 'end' }
  }

  if ((key === '[' || key === ']') && !inSearch && hasProviderTabs) {
    return { type: 'step-provider', delta: key === ']' ? 1 : -1 }
  }

  if (key === 'Enter') {
    if (onProviderTab || onAuxiliaryControl) return null
    if (!hasModels) return null
    return { type: 'confirm-model' }
  }

  return null
}

export function mpResolveGlobalShortcut(ev, ctx = {}) {
  if (!ev || typeof ev !== 'object') return null
  if (ev.defaultPrevented || ev.repeat || ctx.isComposing || ev.isComposing || ev.keyCode === 229) return null
  if (typeof ev.getModifierState === 'function' && ev.getModifierState('AltGraph')) return null
  if (!ctx.enabled) return null
  if (ctx.inOpenMenu || ctx.inModal) return null

  const code = String(ev.code || '')
  const key = String(ev.key || '')

  // Chord 1: Alt+Shift+M — always available non-colliding chord everywhere outside menus/modals
  if (ev.altKey && ev.shiftKey && !ev.ctrlKey && !ev.metaKey && (code === 'KeyM' || key.toLowerCase() === 'm')) {
    return { type: 'open-picker', shortcut: 'alt+shift+m' }
  }

  // Chord 2: Ctrl+/ (or Cmd+/ on macOS) — when not consumed by DSH (`!ev.defaultPrevented`)
  // and focus is in the composer or a non-editor conversation area
  if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && (code === 'Slash' || key === '/')) {
    if (ctx.inTerminal) return null
    if (ctx.inComposer || !ctx.inNonComposerEditable) {
      return { type: 'open-picker', shortcut: 'ctrl+/' }
    }
  }

  return null
}

export function mpFindComposerEditor(composer) {
  if (!composer || typeof composer.querySelector !== 'function') return null
  try {
    const el = composer.querySelector('textarea:not([disabled]), [contenteditable="true"], [contenteditable=""]')
    if (!el || el.hidden || el.getAttribute?.('aria-hidden') === 'true') return null
    return el
  } catch {
    return null
  }
}

export function mpFindActiveModelTrigger(doc, composer, knownModelNames = [], knownEffortNames = []) {
  const isUsableTrigger = (btn) => {
    if (!btn || btn.nodeType !== 1) return false
    if (btn.disabled || btn.hidden) return false
    if (typeof btn.getAttribute === 'function') {
      if (btn.getAttribute('aria-disabled') === 'true' || btn.getAttribute('aria-hidden') === 'true') return false
    }
    if (typeof btn.closest === 'function' && btn.closest('[hidden], [inert], [aria-hidden="true"]')) return false
    return true
  }

  const pickInScope = (scope) => {
    if (!scope || typeof scope.querySelector !== 'function') return null
    const preferredSelectors = [
      '[data-slot="conversation.input.model"] button[aria-haspopup="menu"]',
      'button[style*="--dsh-model-anchor"][aria-haspopup="menu"]',
    ]
    for (let i = 0; i < preferredSelectors.length; i += 1) {
      try {
        const hit = scope.querySelector(preferredSelectors[i])
        if (isUsableTrigger(hit)) return hit
      } catch { /* ignore selector errors on minimal stubs */ }
    }
    // Style fallback for minimal DOM mocks where `[style*=...]` isn't supported by querySelectorAll
    if (typeof scope.querySelectorAll === 'function') {
      const btns = scope.querySelectorAll('button[aria-haspopup="menu"]')
      for (let i = 0; i < btns.length; i += 1) {
        const b = btns[i]
        if (!isUsableTrigger(b)) continue
        const styleAttr = typeof b.getAttribute === 'function' ? String(b.getAttribute('style') || '') : ''
        if (styleAttr.includes('--dsh-model-anchor')) return b
        let p = b.parentNode
        while (p && p !== scope && p.nodeType === 1) {
          if (typeof p.getAttribute === 'function' && p.getAttribute('data-slot') === 'conversation.input.model') {
            return b
          }
          p = p.parentNode
        }
      }
    }
    return null
  }

  if (composer) {
    const direct = pickInScope(composer)
    if (direct) return direct
    const byName = findModelTriggerInComposer(composer, knownModelNames, knownEffortNames)
    if (isUsableTrigger(byName)) return byName
  }

  if (doc) {
    const active = doc.activeElement
    if (active && active.nodeType === 1) {
      const activeComposer = findComposerFromAnchor(active)
      if (activeComposer && activeComposer !== composer) {
        const hit = pickInScope(activeComposer) || findModelTriggerInComposer(activeComposer, knownModelNames, knownEffortNames)
        if (isUsableTrigger(hit)) return hit
      }
    }
    const globalHit = pickInScope(doc)
    if (globalHit) return globalHit
  }

  return null
}

const BRAND_PATHS = Object.freeze({
  deepseek:
    'M22 5c0 0-1 1-1 1-1 0-2 1-2 1 0-1-1-1-1-1-1 0-1-1-2-2 0 0-1 1-1 2 0 1 1 2 2 3 0 0-1 0-2 0-1-1-1-2-2-2 0 0-1-2-1-2 1 0-2 0-3 0 0 0-2 0-3 0-1 0-3 1-4 2 0 2-1 4 0 6 0 2 1 3 3 5 1 1 3 2 5 2 2-1 3-1 5-2 0 0 1 0 1 0 1 0 1 0 2 0 0 0-1-1-2-1 1-2 3-3 3-7 0 0 1-1 2-1 1-1 2-2 2-3 0 0 0 0 0-1zM12 17c-2-1-3-2-3-2-1 0 0 2 0 2 0 0-2 0-2 0-1 0-2-1-3-3-1-1-1-2-1-4 0 0 1 0 2 0 1 0 3 1 4 2 1 1 2 2 2 3 1 1 2 2 2 2 1 1-1 1-1 1zM12.5 11.6a.3.3 0 1 1 .6 0 .3.3 0 1 1-.6 0z',
  gemini:
    'M24 12.024c-6.437.388-11.59 5.539-11.977 11.976h-.047C11.588 17.563 6.436 12.412 0 12.024v-.047C6.437 11.588 11.588 6.437 11.976 0h.047c.388 6.437 5.54 11.588 11.977 11.977z',
  claude:
    'm4.714 15.956l4.718-2.648l.079-.23l-.08-.128h-.23l-.79-.048l-2.695-.073l-2.337-.097l-2.265-.122l-.57-.121l-.535-.704l.055-.353l.48-.321l.685.06l1.518.104l2.277.157l1.651.098l2.447.255h.389l.054-.158l-.133-.097l-.103-.098l-2.356-1.596l-2.55-1.688l-1.336-.972l-.722-.491L2 6.223l-.158-1.008l.656-.722l.88.06l.224.061l.893.686l1.906 1.476l2.49 1.833l.364.304l.146-.104l.018-.072l-.164-.274l-1.354-2.446l-1.445-2.49l-.644-1.032l-.17-.619a3 3 0 0 1-.103-.729L6.287.133L6.7 0l.995.134l.42.364l.619 1.415L9.735 4.14l1.555 3.03l.455.898l.243.832l.09.255h.159V9.01l.127-1.706l.237-2.095l.23-2.695l.08-.76l.376-.91l.747-.492l.583.28l.48.685l-.067.444l-.286 1.851l-.558 2.903l-.365 1.942h.213l.243-.242l.983-1.306l1.652-2.064l.728-.82l.85-.904l.547-.431h1.032l.759 1.129l-.34 1.166l-1.063 1.347l-.88 1.142l-1.263 1.7l-.79 1.36l.074.11l.188-.02l2.853-.606l1.542-.28l1.84-.315l.832.388l.09.395l-.327.807l-1.967.486l-2.307.462l-3.436.813l-.043.03l.049.061l1.548.146l.662.036h1.62l3.018.225l.79.522l.473.638l-.08.485l-1.213.62l-1.64-.389l-3.825-.91l-1.31-.329h-.183v.11l1.093 1.068l2.003 1.81l2.508 2.33l.127.578l-.321.455l-.34-.049l-2.204-1.657l-.85-.747l-1.925-1.62h-.127v.17l.443.649l2.343 3.521l.122 1.08l-.17.353l-.607.213l-.668-.122l-1.372-1.924l-1.415-2.168l-1.141-1.943l-.14.08l-.674 7.254l-.316.37l-.728.28l-.607-.461l-.322-.747l.322-1.476l.388-1.924l.316-1.53l.285-1.9l.17-.632l-.012-.042l-.14.018l-1.432 1.967l-2.18 2.945l-1.724 1.845l-.413.164l-.716-.37l.066-.662l.401-.589l2.386-3.036l1.439-1.882l.929-1.086l-.006-.158h-.055L4.138 18.56l-1.13.146l-.485-.456l.06-.746l.231-.243l1.907-1.312Z',
  openai:
    'M20.562 10.188c.25-.688.313-1.376.25-2.063c-.062-.687-.312-1.375-.625-2c-.562-.937-1.375-1.687-2.312-2.125c-1-.437-2.063-.562-3.125-.312c-.5-.5-1.063-.938-1.688-1.25S11.687 2 11 2a5.17 5.17 0 0 0-3 .938c-.875.624-1.5 1.5-1.813 2.5c-.75.187-1.375.5-2 .875c-.562.437-1 1-1.375 1.562c-.562.938-.75 2-.625 3.063a5.44 5.44 0 0 0 1.25 2.874a4.7 4.7 0 0 0-.25 2.063c.063.688.313 1.375.625 2c.563.938 1.375 1.688 2.313 2.125c1 .438 2.062.563 3.125.313c.5.5 1.062.937 1.687 1.25S12.312 22 13 22a5.17 5.17 0 0 0 3-.937c.875-.625 1.5-1.5 1.812-2.5a4.54 4.54 0 0 0 1.938-.875c.562-.438 1.062-.938 1.375-1.563c.562-.937.75-2 .625-3.062c-.125-1.063-.5-2.063-1.188-2.876m-7.5 10.5c-1 0-1.75-.313-2.437-.875c0 0 .062-.063.125-.063l4-2.312a.5.5 0 0 0 .25-.25a.57.57 0 0 0 .062-.313V11.25l1.688 1v4.625a3.685 3.685 0 0 1-3.688 3.813M5 17.25c-.438-.75-.625-1.625-.438-2.5c0 0 .063.063.125.063l4 2.312a.56.56 0 0 0 .313.063c.125 0 .25 0 .312-.063l4.875-2.812v1.937l-4.062 2.375A3.7 3.7 0 0 1 7.312 19c-1-.25-1.812-.875-2.312-1.75M3.937 8.563a3.8 3.8 0 0 1 1.938-1.626v4.751c0 .124 0 .25.062.312a.5.5 0 0 0 .25.25l4.875 2.813l-1.687 1l-4-2.313a3.7 3.7 0 0 1-1.75-2.25c-.25-.937-.188-2.062.312-2.937M17.75 11.75l-4.875-2.812l1.687-1l4 2.312c.625.375 1.125.875 1.438 1.5s.5 1.313.437 2.063a3.7 3.7 0 0 1-.75 1.937c-.437.563-1 1-1.687 1.25v-4.75c0-.125 0-.25-.063-.312c0 0-.062-.126-.187-.188m1.687-2.5s-.062-.062-.125-.062l-4-2.313c-.125-.062-.187-.062-.312-.062s-.25 0-.313.062L9.812 9.688V7.75l4.063-2.375c.625-.375 1.312-.5 2.062-.5c.688 0 1.375.25 2 .688c.563.437 1.063 1 1.313 1.625s.312 1.375.187 2.062m-10.5 3.5l-1.687-1V7.063c0-.688.187-1.438.562-2C8.187 4.438 8.75 4 9.375 3.688a3.37 3.37 0 0 1 2.062-.313c.688.063 1.375.375 1.938.813c0 0-.063.062-.125.062l-4 2.313a.5.5 0 0 0-.25.25c-.063.125-.063.187-.063.312zm.875-2L12 9.5l2.187 1.25v2.5L12 14.5l-2.188-1.25z',
  zcode:
    'M12.082 4.2L10.383 6.503H3.149L4.847 4.2zM20.778 17.497L19.081 19.8H11.872L13.568 17.497zM21.36 4.2L9.866 19.8H2.64L14.134 4.2z',
  qwen:
    'M12 2.4l2.7 6.1 6.4 2.6-6.4 2.6-2.7 6.1-2.7-6.1-6.4-2.6 6.4-2.6L12 2.4zm0 5.3l-1.2 2.7-2.8 1.1 2.8 1.1L12 15.3l1.2-2.7 2.8-1.1-2.8-1.1L12 7.7z',
  kimi:
    'M14.8 3.2a8.9 8.9 0 1 0 6.1 15.2 7.2 7.2 0 1 1-6.1-15.2z',
  xiaomi:
    'M5.5 3h13A2.5 2.5 0 0 1 21 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-13A2.5 2.5 0 0 1 5.5 3zm1.3 5.2v7.6h2.1v-5.5h3.1c.6 0 1 .4 1 1v4.5h2.1v-4.8c0-1.6-1.3-2.8-2.9-2.8H6.8zm3.1 2.9v4.7h2v-4.7h-2zm6.4-2.9v7.6h2.1V8.2h-2.1z',
  spark:
    'M12 2.1c.26 0 .48.17.54.42.22.8.49 1.58.81 2.34 1.24 2.88 3.42 5.06 6.3 6.3.76.32 1.54.59 2.34.81.25.06.42.28.42.54s-.17.48-.42.54a16.2 16.2 0 0 0-2.34.81c-2.88 1.24-5.06 3.42-6.3 6.3a16.2 16.2 0 0 0-.81 2.34.56.56 0 0 1-1.08 0 16.2 16.2 0 0 0-.81-2.34c-1.24-2.88-3.42-5.06-6.3-6.3a16.2 16.2 0 0 0-2.34-.81.56.56 0 0 1 0-1.08c.8-.22 1.58-.49 2.34-.81 2.88-1.24 5.06-3.42 6.3-6.3.32-.76.59-1.54.81-2.34.06-.25.28-.42.54-.42z',
})

// 22 deterministic flowing starfield particles with decoupled Y-slots & golden-ratio phase
const FLOWING_STARS = Object.freeze([
  { y: 16, b: 0.96, spread: 0.94, phase: 0.04 },
  { y: 74, b: 0.72, spread: 1.05, phase: 0.66 },
  { y: 40, b: 0.88, spread: 0.98, phase: 0.28 },
  { y: 84, b: 0.64, spread: 1.07, phase: 0.90 },
  { y: 24, b: 1.00, spread: 0.93, phase: 0.52 },
  { y: 60, b: 0.78, spread: 1.03, phase: 0.14 },
  { y: 12, b: 0.68, spread: 1.06, phase: 0.76 },
  { y: 48, b: 0.92, spread: 0.96, phase: 0.38 },
  { y: 80, b: 0.82, spread: 1.01, phase: 0.00 },
  { y: 32, b: 0.62, spread: 1.08, phase: 0.61 },
  { y: 68, b: 0.95, spread: 0.95, phase: 0.23 },
  { y: 20, b: 0.74, spread: 1.04, phase: 0.85 },
  { y: 54, b: 0.86, spread: 0.99, phase: 0.47 },
  { y: 88, b: 0.70, spread: 1.06, phase: 0.09 },
  { y: 36, b: 0.90, spread: 0.97, phase: 0.71 },
  { y: 64, b: 0.66, spread: 1.05, phase: 0.33 },
  { y: 18, b: 0.84, spread: 0.95, phase: 0.95 },
  { y: 76, b: 0.94, spread: 1.02, phase: 0.57 },
  { y: 44, b: 0.58, spread: 1.07, phase: 0.19 },
  { y: 86, b: 0.80, spread: 0.98, phase: 0.81 },
  { y: 28, b: 0.98, spread: 0.92, phase: 0.43 },
  { y: 58, b: 0.76, spread: 1.04, phase: 0.05 },
])

function mixRgb(a, b, t) {
  const k = Math.max(0, Math.min(1, t))
  const r = Math.round(a[0] + (b[0] - a[0]) * k)
  const g = Math.round(a[1] + (b[1] - a[1]) * k)
  const bl = Math.round(a[2] + (b[2] - a[2]) * k)
  return `rgb(${r},${g},${bl})`
}

// Match a named family before interpreting nicknames or bare version numbers.
// In particular, "Gemini v3", "Qwen-V3" and "GLM-V4" are not DeepSeek.
function matchBrandInText(text) {
  if (/\bclaude\b/.test(text)) return 'claude'
  if (/\bdeepseek\w*|\bds-v\d|深度求索/.test(text)) return 'deepseek'
  if (/\b(xiaomi|mimo\w*)\b|小米/.test(text)) return 'xiaomi'
  if (/\b(qwen\d*|qwq|tongyi)\b|通义|千问/.test(text)) return 'qwen'
  if (/\b(kimi\w*|moonshot)\b/.test(text)) return 'kimi'
  if (/\b(glm\d*|zhipu|chatglm\d*|zcode|z\.ai)\b|智谱/.test(text)) return 'zcode'
  if (/\b(gpt\w*|chatgpt|codex|o1|o3|o4)\b/.test(text)) return 'openai'
  if (/\bgemini\w*\b/.test(text)) return 'gemini'
  if (/\b(sonnet|opus|haiku|anthropic)\b/.test(text)) return 'claude'
  if (/\bopenai\b/.test(text)) return 'openai'
  if (/\b(alibaba|dashscope|aliyun)\b/.test(text)) return 'qwen'
  if (/\b(google|neon|carbon|hydrogen|argon|helium|orchestrator|palm|bard)\b/.test(text)) return 'gemini'
  return null
}

export function detectModelBrand(modelName, providerId) {
  const model = String(modelName || '').trim().toLowerCase()
  const provider = String(providerId || '').toLowerCase()
  return matchBrandInText(model) || matchBrandInText(provider)
    || (/^(?:r1|v3|v4)\b/.test(model) ? 'deepseek' : 'spark')
}

export function mpNormalizeEffortLevel(input) {
  return normalizeSliderEffortLevel(input)
}

export function mpFormatEffortLabel(input, locale = 'en') {
  return formatSliderEffortLabel(input, locale)
}

export function isOffEffortLevel(level) {
  if (!level) return false
  return isSliderOffEffortLevel(level)
}

export function resolveEffortTierKey(level, index, total) {
  if (isOffEffortLevel(level)) return 'off'
  const normalized = normalizeSliderEffortLevel(level)
  if (normalized === 'ultra') return 'ultra'
  if (normalized === 'max' || normalized === 'xhigh') return 'max'
  if (normalized === 'high') return 'high'
  if (normalized === 'medium') return 'medium'
  if (normalized === 'low' || normalized === 'minimal') return 'low'
  if (normalized === 'auto') return 'auto'
  if (total > 1 && Number.isFinite(index)) {
    const pct = index / (total - 1)
    if (pct >= 0.85) return 'max'
    if (pct >= 0.55) return 'high'
    if (pct >= 0.25) return 'medium'
    return 'low'
  }
  return 'medium'
}

export function computeSliderVisuals(pct, level, opts = null) {
  return computeThemedSliderVisuals(pct, level, isOffEffortLevel, FLOWING_STARS.length, opts)
}

export function detectExternalEffortSlider(doc) {
  if (!doc) return false
  try {
    if (typeof doc.querySelector === 'function') {
      if (doc.querySelector('style[data-plugin-css="dsh-codex-effort-slider"]')) return true
      if (doc.querySelector('[data-ces-part="anchor"], .ces-inline')) return true
    }
  } catch { /* ignore */ }
  return false
}

export function normalizeModelIdentity(value) {
  if (value && typeof value === 'object') {
    return normalizeModelIdentity(value.id ?? value.value ?? value.key ?? '')
  }
  return value == null ? '' : String(value)
}

export function periodicModelLayout(models) {
  const list = Array.isArray(models) ? models.slice() : []
  return list.sort((a, b) => `${a.providerName || a.providerId || ''}\0${a.modelName || a.modelId || ''}`.localeCompare(`${b.providerName || b.providerId || ''}\0${b.modelName || b.modelId || ''}`))
}

export function modelPanelIsUsable(root, list, viewport = null) {
  if (!root || !list || root.isConnected === false || list.isConnected === false) return false
  if (root.getAttribute?.('aria-hidden') === 'true' || root.hidden) return false
  const rows = list.querySelectorAll?.('.op-mp-row')
  if (!rows || rows.length === 0) return false
  let usableRows = 0
  for (const row of rows) {
    if (row.getAttribute?.('aria-hidden') === 'true' || row.hidden === true
      || row.getAttribute?.('aria-disabled') === 'true' || row.disabled === true) continue
    const label = String(row.textContent || row.getAttribute?.('aria-label') || '').trim()
    if (!label) continue
    if (typeof row.getClientRects === 'function' && row.getClientRects().length === 0) continue
    usableRows += 1
  }
  if (usableRows === 0) return false
  if (viewport && typeof viewport.innerWidth === 'number' && typeof viewport.innerHeight === 'number'
    && typeof list.getBoundingClientRect === 'function') {
    try {
      const rect = list.getBoundingClientRect()
      if (!rect || rect.width <= 0 || rect.height <= 0
        || rect.right <= 0 || rect.bottom <= 0
        || rect.left >= viewport.innerWidth || rect.top >= viewport.innerHeight) return false
    } catch { return false }
  }
  return true
}

export function readSnapshotSelection(snapshot) {
  const cur = snapshot?.current || snapshot?.selection || snapshot?.selected || null
  if (!cur || typeof cur !== 'object') return null
  const provider = cur.provider ?? cur.providerId ?? cur.providerID ?? null
  const model = cur.model ?? cur.modelId ?? cur.modelID ?? null
  const rawEffort = cur.reasoningEffort ?? cur.effort ?? cur.thinkingEffort
  const reasoningEffort = rawEffort !== undefined && rawEffort !== null ? normalizeModelIdentity(rawEffort) : null
  return { provider, model, reasoningEffort: reasoningEffort || null }
}

export function flattenModelSnapshot(snapshot) {
  const groups = Array.isArray(snapshot?.groups)
    ? snapshot.groups
    : (Array.isArray(snapshot?.providers) ? snapshot.providers : [])
  const current = readSnapshotSelection(snapshot)
  const currentProvider = current?.provider
  const currentModel = current?.model
  const flat = []
  for (const group of groups) {
    if (!group || typeof group !== 'object') continue
    const groupId = group.id ?? group.providerId ?? group.providerID ?? group.key
    const groupName = group.name ?? group.providerName ?? group.label ?? groupId
    const models = Array.isArray(group.models)
      ? group.models
      : (Array.isArray(group.items) ? group.items : [])
    for (const model of models) {
      if (!model || typeof model !== 'object') continue
      const modelId = model.id ?? model.modelId ?? model.modelID ?? model.key
      if (!modelId) continue
      const efforts = Array.isArray(model.reasoning?.efforts)
        ? model.reasoning.efforts.map((e) => {
          if (!e || e.id === undefined || e.id === null) return null
          const id = normalizeModelIdentity(e.id)
          return id ? { ...e, id } : null
        }).filter(Boolean)
        : []
      const selected = Boolean(
        current && normalizeModelIdentity(currentProvider) === normalizeModelIdentity(groupId) && normalizeModelIdentity(currentModel) === normalizeModelIdentity(modelId)
      )
      const normalizedDefaultEffort = model.reasoning?.defaultEffort !== undefined && model.reasoning?.defaultEffort !== null
        ? normalizeModelIdentity(model.reasoning.defaultEffort)
        : ''
      const defaultEffort = normalizedDefaultEffort || efforts[0]?.id || null
      flat.push({
        providerId: String(groupId || ''),
        providerName: String(groupName || groupId || ''),
        modelId: String(modelId),
        modelName: String(model.name || model.label || modelId),
        brand: detectModelBrand(`${model.name || model.label || ''} ${modelId || ''}`, `${groupId || ''} ${groupName || ''}`),
        efforts,
        defaultEffort,
        selected,
      })
    }
  }
  return flat
}

export function filterModels(flat, providerFilter, query) {
  const list = Array.isArray(flat) ? flat : []
  const byProvider = providerFilter && providerFilter !== '__all__'
    ? list.filter((m) => m.providerId === providerFilter)
    : list
  const raw = String(query || '').trim().toLowerCase()
  if (!raw) return byProvider
  const tokens = raw.split(/\s+/).filter(Boolean)
  if (!tokens.length) return byProvider
  return byProvider.filter((m) => {
    const haystack = `${m.modelName} ${m.modelId} ${m.providerName} ${m.providerId} ${m.brand}`.toLowerCase()
    for (let i = 0; i < tokens.length; i += 1) {
      if (!haystack.includes(tokens[i])) return false
    }
    return true
  })
}

// Rows capture their model and its effort choices in click handlers. A host
// refresh may change these fields without changing any model ID or counts.
function buildRosterKey(flat) {
  return JSON.stringify(flat.map(m => [
    m.providerId, m.providerName, m.modelId, m.modelName, m.brand, m.defaultEffort,
    m.efforts.map(e => [e.id, String(e.name || '')]),
  ]))
}

function buildRenderSignature(cfg, rosterKey, snapshot, useExternalSlider, pendingModelKey, pendingEffortId, ambientIntensity = 100) {
  const cur = readSnapshotSelection(snapshot)
  return JSON.stringify([
    cfg.language, ambientIntensity, useExternalSlider, pendingModelKey, pendingEffortId,
    cur?.provider, cur?.model, cur?.reasoningEffort,
  ]) + rosterKey
}

function createBrandSvgElement(doc, brand, size = 15) {
  const svg = doc.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('fill', 'none')
  const path = doc.createElementNS(SVG_NS, 'path')
  path.setAttribute('d', BRAND_PATHS[brand] || BRAND_PATHS.spark)
  path.setAttribute('fill', 'currentColor')
  path.setAttribute('fill-rule', 'evenodd')
  svg.appendChild(path)
  return svg
}

function createSearchSvgElement(doc) {
  const svg = doc.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('viewBox', '0 0 16 16')
  svg.setAttribute('width', '13')
  svg.setAttribute('height', '13')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('fill', 'none')
  const circle = doc.createElementNS(SVG_NS, 'circle')
  circle.setAttribute('cx', '7')
  circle.setAttribute('cy', '7')
  circle.setAttribute('r', '4.6')
  circle.setAttribute('stroke', 'currentColor')
  circle.setAttribute('stroke-width', '1.45')
  const handle = doc.createElementNS(SVG_NS, 'path')
  handle.setAttribute('d', 'M10.6 10.6L13.6 13.6')
  handle.setAttribute('stroke', 'currentColor')
  handle.setAttribute('stroke-width', '1.45')
  handle.setAttribute('stroke-linecap', 'round')
  svg.appendChild(circle)
  svg.appendChild(handle)
  return svg
}

function createClearSvgElement(doc) {
  const svg = doc.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('viewBox', '0 0 14 14')
  svg.setAttribute('width', '11')
  svg.setAttribute('height', '11')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('fill', 'none')
  const path = doc.createElementNS(SVG_NS, 'path')
  path.setAttribute('d', 'M4 4L10 10M10 4L4 10')
  path.setAttribute('stroke', 'currentColor')
  path.setAttribute('stroke-width', '1.5')
  path.setAttribute('stroke-linecap', 'round')
  svg.appendChild(path)
  return svg
}

function createCheckSvgElement(doc) {
  const svg = doc.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('viewBox', '0 0 16 16')
  svg.setAttribute('width', '13')
  svg.setAttribute('height', '13')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('fill', 'none')
  const path = doc.createElementNS(SVG_NS, 'path')
  path.setAttribute('d', 'M3.2 8.4L6.5 11.6L12.8 4.8')
  path.setAttribute('stroke', 'currentColor')
  path.setAttribute('stroke-width', '1.7')
  path.setAttribute('stroke-linecap', 'round')
  path.setAttribute('stroke-linejoin', 'round')
  svg.appendChild(path)
  return svg
}

function firstSpanText(el) {
  if (!el || typeof el.querySelectorAll !== 'function') return ''
  const spans = el.querySelectorAll('span')
  for (let i = 0; i < spans.length; i += 1) {
    const txt = (spans[i].textContent || '').trim()
    if (txt) return txt
  }
  return (el.textContent || '').trim()
}

function isKnownLabel(text, list) {
  const t = String(text || '').trim().toLowerCase()
  if (!t) return false
  for (let i = 0; i < list.length; i += 1) {
    if (t === list[i].toLowerCase()) return true
  }
  return false
}

function findComposerFromAnchor(anchorEl) {
  let el = anchorEl
  while (el && el.nodeType === 1) {
    if (typeof el.getAttribute === 'function' && el.getAttribute('data-composer-card') !== null) {
      return el
    }
    el = el.parentNode
  }
  return null
}

function findModelTriggerInComposer(composer, knownModelNames, knownEffortNames) {
  if (!composer || typeof composer.querySelectorAll !== 'function') return null
  const triggers = composer.querySelectorAll('button[aria-haspopup="menu"]')
  if (!triggers.length) return null
  for (let i = 0; i < triggers.length; i += 1) {
    const btn = triggers[i]
    const txt = (btn.textContent || '').toLowerCase()
    for (let j = 0; j < knownModelNames.length; j += 1) {
      if (knownModelNames[j] && txt.includes(knownModelNames[j].toLowerCase())) return btn
    }
    for (let j = 0; j < knownEffortNames.length; j += 1) {
      if (knownEffortNames[j] && txt.includes(knownEffortNames[j].toLowerCase())) return btn
    }
  }
  return triggers[0]
}

function createDirectoryAccess(ctx, sessionId) {
  const listeners = new Set()
  let directory = null
  let unsubscribe = null
  let lastSnapshot = null
  let retryIdx = 0
  let retryTimer = null
  let closed = false
  let lastLoadAt = 0

  const notify = () => {
    for (const fn of [...listeners]) {
      try { fn() } catch { /* isolate */ }
    }
  }

  const kickLoad = () => {
    if (closed || !directory || typeof directory.load !== 'function') return
    const now = Date.now()
    if (now - lastLoadAt < 500) return
    lastLoadAt = now
    try {
      Promise.resolve(directory.load()).catch(() => {})
    } catch { /* ignore */ }
  }

  const resolve = () => {
    if (closed) return null
    let fresh = null
    try {
      fresh = ctx && ctx.modelDirectories && typeof ctx.modelDirectories.directoryFor === 'function'
        ? ctx.modelDirectories.directoryFor(sessionId)
        : null
    } catch {
      fresh = null
    }
    if (!fresh || !fresh.store || typeof fresh.store.getSnapshot !== 'function') fresh = null
    if (fresh === directory) return directory
    if (unsubscribe) {
      try { unsubscribe() } catch { /* ignore */ }
      unsubscribe = null
    }
    directory = fresh
    if (directory) {
      retryIdx = 0
      try {
        unsubscribe = typeof directory.store.subscribe === 'function'
          ? directory.store.subscribe(notify)
          : null
      } catch {
        unsubscribe = null
      }
      kickLoad()
    }
    return directory
  }

  const scheduleRetry = () => {
    if (closed || retryTimer !== null || retryIdx >= RETRY_DELAYS_MS.length) return
    const delay = RETRY_DELAYS_MS[retryIdx++]
    retryTimer = setTimeout(() => {
      retryTimer = null
      if (resolve()) {
        notify()
      } else {
        scheduleRetry()
      }
    }, delay)
  }

  return {
    getSnapshot() {
      if (closed) return null
      if (!directory) {
        resolve()
        if (!directory) scheduleRetry()
      }
      if (directory) {
        try {
          const snap = directory.store.getSnapshot()
          if (snap && typeof snap === 'object') lastSnapshot = snap
        } catch { /* keep last */ }
      }
      return lastSnapshot
    },
    subscribe(fn) {
      if (closed) return () => {}
      listeners.add(fn)
      if (!directory) {
        resolve()
        if (!directory) scheduleRetry()
      }
      return () => listeners.delete(fn)
    },
    select(payload) {
      const dir = resolve() || directory
      if (!dir || typeof dir.select !== 'function') return Promise.resolve(false)
      try {
        return Promise.resolve(dir.select(payload))
      } catch {
        return Promise.resolve(false)
      }
    },
    load: kickLoad,
    dispose() {
      closed = true
      listeners.clear()
      if (retryTimer !== null) {
        clearTimeout(retryTimer)
        retryTimer = null
      }
      if (unsubscribe) {
        try { unsubscribe() } catch { /* ignore */ }
        unsubscribe = null
      }
      directory = null
    },
  }
}

/**
 * Pure-DOM menu bridge for a single conversation session composer.
 * Exported for unit tests.
 */
export function createSessionModelPickerBridge({
  doc,
  win,
  anchorEl,
  store,
  dirAccess,
}) {
  let disposed = false
  let observer = null
  let scanRaf = 0
  let posRaf = 0
  let dragRaf = 0
  let listSwitchTimer = 0
  let activeMenu = null
  let activeTrigger = null
  // A fallback belongs to one opening of one portal. A directory update or
  // our own DOM cleanup must not immediately take it back from DSH.
  let nativeMenu = null
  let savedMenuStyle = null
  let panelRoot = null
  let panelView = null
  let lastRenderSig = ''
  let hiddenRows = []
  let decoratedTrigger = null
  let triggerGlyphEl = null
  let triggerEffortSpan = null
  let triggerEffortPrevColor = ''
  let dragState = null
  let pendingModelKey = null
  let pendingEffortId = null
  let pendingSetAt = 0
  let selectionRevision = 0
  let activeProviderFilter = readModelProviderPreference(win?.localStorage)
  let searchQuery = ''
  let closingPicker = false
  let pendingAutoFocusOnOpen = false
  let autoFocusClearTimer = 0
  let lastKbScrollAt = 0
  let boundMenuForKeys = null
  let boundTriggerForKeys = null
  const handledKeyEvents = new WeakSet()
  const effortsCacheByModel = new Map()
  const PENDING_DEADLINE_MS = 3000
  const motionMedia = prismMotionQuery(win)
  const isReducedMotion = () => prismMotionReduced(store.get(), motionMedia)

  const isEnabled = () => {
    const cfg = store.get()
    return Boolean(cfg.enabled && cfg.unifiedModelPicker)
  }

  const restoreTrigger = () => {
    if (triggerGlyphEl && triggerGlyphEl.parentNode) {
      try { triggerGlyphEl.parentNode.removeChild(triggerGlyphEl) } catch { /* ignore */ }
    }
    triggerGlyphEl = null
    if (triggerEffortSpan && triggerEffortSpan.style) {
      try { triggerEffortSpan.style.color = triggerEffortPrevColor } catch { /* ignore */ }
    }
    triggerEffortSpan = null
    triggerEffortPrevColor = ''
    if (decoratedTrigger) {
      try { decoratedTrigger.removeAttribute('data-op-mp-trigger') } catch { /* ignore */ }
    }
    decoratedTrigger = null
  }

  const setMenuOpenFlag = (open) => {
    try {
      const targetWin = win || (typeof window !== 'undefined' ? window : null)
      if (targetWin) targetWin.__dshPrismModelMenuOpen = Boolean(open)
    } catch { /* ignore */ }
  }

  const TEAM_TOOLTIP_ZH = '通过共享任务板协调多个智能体的分工与进度，复杂任务表现更佳，token 开销也相应更高。'
  const TEAM_TOOLTIP_EN = 'Coordinate multiple agents with a shared task board for better complex task results, with higher token usage.'
  const TEAM_TOGGLE_TIMEOUT_MS = 1400
  const TEAM_BACK_DELAY_MS = 40

  let pendingTeamToggle = null

  const clearPendingTeamToggle = (targetMenu) => {
    const current = pendingTeamToggle
    pendingTeamToggle = null
    if (current) {
      if (current.timer) {
        try { clearTimeout(current.timer) } catch { /* ignore */ }
      }
      if (current.backTimer) {
        try { clearTimeout(current.backTimer) } catch { /* ignore */ }
      }
      if (current.menu && typeof current.menu.removeAttribute === 'function') {
        try { current.menu.removeAttribute('data-op-mp-team-toggling') } catch { /* ignore */ }
      }
    }
    if (targetMenu && typeof targetMenu.removeAttribute === 'function') {
      try { targetMenu.removeAttribute('data-op-mp-team-toggling') } catch { /* ignore */ }
    }
  }

  const isOutsidePanelRoot = (el) => {
    if (!el) return false
    if (panelRoot && typeof panelRoot.contains === 'function' && panelRoot.contains(el)) return false
    if (typeof el.closest === 'function' && el.closest('[data-op-mp-root="1"]')) return false
    return true
  }

  const findNativeTeamButton = (menu) => {
    if (!menu || typeof menu.querySelectorAll !== 'function') return null
    const btns = menu.querySelectorAll('button[role="menuitem"][data-model-menu-pane="agent-team"]')
    for (let i = 0; i < btns.length; i += 1) {
      const btn = btns[i]
      if (isOutsidePanelRoot(btn)) return btn
    }
    return null
  }

  const parseTeamEnabledFromText = (text) => {
    const normalized = String(text || '').trim().toLowerCase()
    if (!normalized) return false
    if (
      normalized === '开启' ||
      normalized === '已开启' ||
      normalized === '开' ||
      normalized === 'on' ||
      normalized === 'enabled' ||
      normalized === 'true'
    ) {
      return true
    }
    if (
      normalized === '关闭' ||
      normalized === '已关闭' ||
      normalized === '关' ||
      normalized === 'off' ||
      normalized === 'disabled' ||
      normalized === 'false'
    ) {
      return false
    }
    if (normalized.includes('开启') || /\bon\b/.test(normalized) || /\benabled\b/.test(normalized)) {
      return true
    }
    return false
  }

  const readTeamState = (menu) => {
    const btn = findNativeTeamButton(menu)
    if (!btn) return null
    const spans = typeof btn.querySelectorAll === 'function' ? btn.querySelectorAll('span') : []
    const label = String(
      firstSpanText(btn) || (spans[0] && spans[0].textContent) || ''
    ).trim()
    let statusText = ''
    for (let i = 1; i < spans.length; i += 1) {
      const txt = String((spans[i] && spans[i].textContent) || '').trim()
      if (txt && txt !== label) {
        statusText = txt
        break
      }
    }
    if (!statusText) {
      const fullText = String(btn.textContent || '').trim()
      statusText = label && fullText.startsWith(label)
        ? fullText.slice(label.length).trim()
        : fullText
    }
    const ariaChecked = typeof btn.getAttribute === 'function' ? btn.getAttribute('aria-checked') : null
    const enabled = ariaChecked === 'true'
      ? true
      : ariaChecked === 'false'
        ? false
        : parseTeamEnabledFromText(statusText)
    const disabled = Boolean(
      btn.disabled || (typeof btn.getAttribute === 'function' && btn.getAttribute('aria-disabled') === 'true')
    )
    const { locale } = createTranslator(
      (typeof store !== 'undefined' && store && typeof store.get === 'function' && store.get()?.language) || 'auto'
    )
    const isZh = String(locale || '').toLowerCase().startsWith('zh')
    return {
      button: btn,
      label: label || (isZh ? '智能体团队协作' : 'Agent Team'),
      enabled,
      disabled,
      tooltip: isZh ? TEAM_TOOLTIP_ZH : TEAM_TOOLTIP_EN,
    }
  }

  const findNativeDetailSwitch = (menu) => {
    if (!menu || typeof menu.querySelectorAll !== 'function') return null
    const switches = menu.querySelectorAll('button[role="switch"]')
    for (let i = 0; i < switches.length; i += 1) {
      const sw = switches[i]
      if (!isOutsidePanelRoot(sw)) continue
      if (sw.disabled || (typeof sw.getAttribute === 'function' && sw.getAttribute('aria-disabled') === 'true')) continue
      return sw
    }
    return null
  }

  const findNativeDetailBackButton = (menu) => {
    if (!menu || typeof menu.querySelectorAll !== 'function') return null
    const buttons = menu.querySelectorAll('button')
    for (let i = 0; i < buttons.length; i += 1) {
      const btn = buttons[i]
      if (!isOutsidePanelRoot(btn)) continue
      if (typeof btn.getAttribute === 'function' && btn.getAttribute('role') === 'switch') continue
      if (btn.disabled || (typeof btn.getAttribute === 'function' && btn.getAttribute('aria-disabled') === 'true')) continue
      return btn
    }
    return null
  }

  const triggerInlineTeamToggle = (menu, switchBtn) => {
    if (!menu || pendingTeamToggle) return
    const state = readTeamState(menu)
    if (!state || state.disabled || !state.button) return
    const nextEnabled = !state.enabled
    if (switchBtn && typeof switchBtn.setAttribute === 'function') {
      switchBtn.setAttribute('aria-checked', nextEnabled ? 'true' : 'false')
    }
    if (typeof menu.setAttribute === 'function') {
      menu.setAttribute('data-op-mp-team-toggling', '1')
    }
    const token = {
      menu,
      clickedSwitch: false,
      clickedBack: false,
      expectedEnabled: nextEnabled,
      timer: 0,
      backTimer: 0,
    }
    token.timer = setTimeout(() => {
      if (pendingTeamToggle !== token) return
      clearPendingTeamToggle(menu)
      lastRenderSig = ''
      if (activeMenu === menu && menu.isConnected) {
        scheduleScan()
      }
    }, TEAM_TOGGLE_TIMEOUT_MS)
    pendingTeamToggle = token
    try {
      state.button.click()
    } catch {
      clearPendingTeamToggle(menu)
      lastRenderSig = ''
      scheduleScan()
      return
    }
    scheduleScan()
  }

  const exitNativeDetailPane = (menu) => {
    if (!menu || !menu.isConnected) return false
    const backBtn = findNativeDetailBackButton(menu)
    if (backBtn) {
      try { backBtn.click() } catch { /* ignore */ }
      return true
    }
    // DSH 0.4.0 `RootTeamModePane` has no back button — `ModelSelect`'s `onRootKeyDown`
    // returns from `pane.kind === 'detail'` to `'root'` exclusively on `Escape`.
    const target = menu.querySelector?.('button[role="switch"]') || menu
    try {
      const KeyEv = win?.KeyboardEvent || (typeof KeyboardEvent === 'function' ? KeyboardEvent : null)
      if (KeyEv) {
        target.dispatchEvent(new KeyEv('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }))
        return true
      }
    } catch { /* ignore */ }
    return false
  }

  const advancePendingTeamToggle = (menu) => {
    const token = pendingTeamToggle
    if (!token || token.menu !== menu) return false
    if (typeof menu.setAttribute === 'function') {
      menu.setAttribute('data-op-mp-team-toggling', '1')
    }
    const scheduleBackExit = (delayMs) => {
      if (token.backTimer) {
        try { clearTimeout(token.backTimer) } catch { /* ignore */ }
      }
      token.backTimer = setTimeout(() => {
        if (pendingTeamToggle !== token) return
        if (!menu.isConnected || activeMenu !== menu) {
          clearPendingTeamToggle(menu)
          return
        }
        if (!isPluginDetailPane(menu)) {
          clearPendingTeamToggle(menu)
          lastRenderSig = ''
          scheduleScan()
          return
        }
        if (!token.clickedBack) {
          token.clickedBack = true
          exitNativeDetailPane(menu)
          token.backTimer = setTimeout(() => {
            if (pendingTeamToggle !== token) return
            if (isPluginDetailPane(menu) && menu.isConnected) {
              exitNativeDetailPane(menu)
            }
            if (!menu.isConnected || !isPluginDetailPane(menu)) {
              clearPendingTeamToggle(menu)
              lastRenderSig = ''
              if (activeMenu === menu && menu.isConnected) scheduleScan()
            }
          }, 80)
        }
      }, delayMs)
    }

    if (!token.clickedSwitch) {
      const nativeSwitch = findNativeDetailSwitch(menu)
      if (!nativeSwitch) {
        // Native switch may be disabled while DSH is streaming/locked — back out immediately
        // instead of stalling until timeout and leaking the secondary detail pane.
        const anySwitch = menu.querySelector?.('button[role="switch"]')
        if (anySwitch && isOutsidePanelRoot(anySwitch)) {
          token.clickedSwitch = true
          scheduleBackExit(20)
        }
        return true
      }
      token.clickedSwitch = true
      try {
        nativeSwitch.click()
      } catch {
        scheduleBackExit(20)
        return true
      }
      scheduleBackExit(TEAM_BACK_DELAY_MS)
    }
    return true
  }

  const syncTeamRow = (menu, view) => {
    if (!view || !view.teamRow) return
    const isToggling = Boolean(pendingTeamToggle && pendingTeamToggle.menu === menu)
    const state = readTeamState(menu)
    if (!state) {
      if (isToggling) {
        view.teamRow.style.display = ''
        view.teamSwitch.setAttribute('aria-checked', pendingTeamToggle.expectedEnabled ? 'true' : 'false')
        return
      }
      view.teamRow.style.display = 'none'
      return
    }
    view.teamRow.style.display = ''
    if (view.teamLabel.textContent !== state.label) {
      view.teamLabel.textContent = state.label
    }
    if (view.teamTip.textContent !== state.tooltip) {
      view.teamTip.textContent = state.tooltip
    }
    if (view.teamInfoBtn.getAttribute('aria-label') !== state.tooltip) {
      view.teamInfoBtn.setAttribute('aria-label', state.tooltip)
    }
    if (view.teamSwitch.getAttribute('aria-label') !== state.label) {
      view.teamSwitch.setAttribute('aria-label', state.label)
    }
    const checked = isToggling ? Boolean(pendingTeamToggle.expectedEnabled) : Boolean(state.enabled)
    view.teamSwitch.setAttribute('aria-checked', checked ? 'true' : 'false')
    view.teamSwitch.disabled = Boolean(state.disabled)
    view.teamSwitch.setAttribute('aria-disabled', state.disabled ? 'true' : 'false')
    view.teamRow.setAttribute('data-disabled', state.disabled ? '1' : '0')
  }

  const closePicker = ({ returnFocus = true } = {}) => {
    if (closingPicker) return
    closingPicker = true
    try {
      const composer = findComposerFromAnchor(anchorEl)
      const trigger = activeTrigger
      const editor = mpFindComposerEditor(composer)
      if (trigger && trigger.getAttribute?.('aria-expanded') === 'true' && typeof trigger.click === 'function') {
        try { trigger.click() } catch { /* ignore */ }
      }
      if (returnFocus) {
        const focusTarget = editor || trigger
        const menuClosedNow = !trigger || trigger.getAttribute?.('aria-expanded') !== 'true'
        if (menuClosedNow && focusTarget && typeof focusTarget.focus === 'function') {
          try { focusTarget.focus({ preventScroll: true }) } catch { try { focusTarget.focus() } catch { /* ignore */ } }
        }
        if (focusTarget && typeof focusTarget.focus === 'function' && typeof queueMicrotask === 'function') {
          queueMicrotask(() => {
            if (disposed) return
            if (activeMenu && activeTrigger?.getAttribute?.('aria-expanded') === 'true') return
            const cur = doc?.activeElement
            if (cur === focusTarget) return
            if (!cur || cur === doc.body || cur === trigger || (panelRoot && panelRoot.contains?.(cur))) {
              try { focusTarget.focus({ preventScroll: true }) } catch { try { focusTarget.focus() } catch { /* ignore */ } }
            }
          })
        }
      }
    } finally {
      closingPicker = false
    }
  }

  const handlePickerKeyDown = (ev, explicitSource = null) => {
    if (!ev || typeof ev !== 'object') return false
    if (handledKeyEvents.has(ev)) return false
    if (closingPicker || disposed || !activeMenu || !panelRoot || !panelView) return false
    const view = panelView
    const target = ev.target || doc?.activeElement || null
    const inSearchInput = explicitSource === 'search' || target === view.searchInput
    const onProviderTab = explicitSource === 'tab'
      || Boolean(target && target.getAttribute?.('role') === 'tab' && view.tabs?.contains?.(target))
    const onEffortTrack = explicitSource === 'track' || target === view.track
    const onAuxiliaryControl = Boolean(
      target && (
        target === view.searchClear
        || target === view.teamSwitch
        || target === view.teamInfoBtn
        || target.classList?.contains?.('op-mp-empty-action')
      )
    )
    const searchValue = inSearchInput ? String(view.searchInput?.value ?? searchQuery ?? '') : String(searchQuery || '')
    const action = mpResolveKeyboardAction(ev, {
      inSearchInput,
      searchValue,
      onProviderTab,
      onEffortTrack,
      onAuxiliaryControl,
      hasSlider: Boolean(view.sliderVisible && view.efforts.length >= 2),
      hasModels: view.currentVisibleModels.length > 0,
      hasProviderTabs: view.providerPillEls.length > 1 && view.tabs?.style?.display !== 'none',
      viewMode: view.viewMode || 'list',
    })
    if (!action) return false
    handledKeyEvents.add(ev)

    if (action.type === 'clear-search') {
      if (typeof ev.preventDefault === 'function') ev.preventDefault()
      if (typeof ev.stopPropagation === 'function') ev.stopPropagation()
      searchQuery = ''
      if (view.searchInput) view.searchInput.value = ''
      if (view.searchClear) view.searchClear.style.display = 'none'
      view.kbKey = null
      view.populateModelList()
      view.syncKeyboardHighlight({ scroll: false, syncSlider: true })
      return true
    }

    if (action.type === 'close') {
      // Allow Escape to propagate naturally to host/document while closing cleanly via trigger when needed
      closePicker({ returnFocus: true })
      if (!activeTrigger || activeTrigger.getAttribute?.('aria-expanded') !== 'true') {
        if (typeof ev.preventDefault === 'function') ev.preventDefault()
      }
      return true
    }

    if (action.type === 'move-model') {
      if (typeof ev.preventDefault === 'function') ev.preventDefault()
      if (typeof ev.stopPropagation === 'function') ev.stopPropagation()
      const focusRow = explicitSource === 'row'
        || Boolean(doc?.activeElement && view.list?.contains?.(doc.activeElement) && doc.activeElement.classList?.contains?.('op-mp-row'))
      view.moveKeyboardHighlight(action.direction, { focusRow })
      return true
    }

    if (action.type === 'step-effort') {
      if (typeof ev.preventDefault === 'function') ev.preventDefault()
      if (typeof ev.stopPropagation === 'function') ev.stopPropagation()
      view.stepEffortByKeyboard(action.delta)
      return true
    }

    if (action.type === 'set-effort-edge') {
      if (typeof ev.preventDefault === 'function') ev.preventDefault()
      if (typeof ev.stopPropagation === 'function') ev.stopPropagation()
      view.stepEffortByKeyboard(action.edge)
      return true
    }

    if (action.type === 'step-provider') {
      if (typeof ev.preventDefault === 'function') ev.preventDefault()
      if (typeof ev.stopPropagation === 'function') ev.stopPropagation()
      view.stepProviderByKeyboard(action.delta)
      return true
    }

    if (action.type === 'focus-cycle') {
      if (typeof ev.preventDefault === 'function') ev.preventDefault()
      if (typeof ev.stopPropagation === 'function') ev.stopPropagation()
      view.cycleFocus(action.delta, target)
      return true
    }

    if (action.type === 'confirm-model') {
      if (typeof ev.preventDefault === 'function') ev.preventDefault()
      if (typeof ev.stopPropagation === 'function') ev.stopPropagation()
      view.confirmHighlightedModel()
      return true
    }

    return false
  }

  const onMenuKeyDown = (ev) => {
    handlePickerKeyDown(ev, 'menu')
  }

  const onTriggerKeyDown = (ev) => {
    if (!activeMenu) return
    handlePickerKeyDown(ev, 'trigger')
  }

  const detachMenu = () => {
    clearPendingTeamToggle(activeMenu)
    dragState = null
    lastRenderSig = ''
    activeProviderFilter = readModelProviderPreference(win?.localStorage)
    searchQuery = ''
    if (panelView && typeof panelView.detachDragListeners === 'function') {
      try { panelView.detachDragListeners() } catch { /* ignore */ }
    }
    if (panelView && typeof panelView.flushPendingCommit === 'function') {
      try { panelView.flushPendingCommit() } catch { /* ignore */ }
    }
    if (panelView && typeof panelView.stopLoop === 'function') {
      try { panelView.stopLoop() } catch { /* ignore */ }
    }
    if (dragRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(dragRaf)
      dragRaf = 0
    }
    if (posRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(posRaf)
      posRaf = 0
    }
    if (listSwitchTimer) {
      try { clearTimeout(listSwitchTimer) } catch { /* ignore */ }
      listSwitchTimer = 0
    }
    if (boundMenuForKeys && typeof boundMenuForKeys.removeEventListener === 'function') {
      try { boundMenuForKeys.removeEventListener('keydown', onMenuKeyDown) } catch { /* ignore */ }
    }
    boundMenuForKeys = null
    if (boundTriggerForKeys && typeof boundTriggerForKeys.removeEventListener === 'function') {
      try { boundTriggerForKeys.removeEventListener('keydown', onTriggerKeyDown) } catch { /* ignore */ }
    }
    boundTriggerForKeys = null
    if (panelRoot && panelRoot.parentNode) {
      try { panelRoot.parentNode.removeChild(panelRoot) } catch { /* ignore */ }
    }
    panelRoot = null
    panelView = null
    for (let i = 0; i < hiddenRows.length; i += 1) {
      const entry = hiddenRows[i]
      try {
        if (entry.el) {
          entry.el.removeAttribute('data-op-mp-hidden')
          if (entry.el.style) entry.el.style.display = entry.prevDisplay
        }
      } catch { /* ignore */ }
    }
    hiddenRows = []
    if (activeMenu) {
      try {
        activeMenu.removeAttribute('data-op-mp-enhanced')
        activeMenu.removeAttribute('data-op-mp-team-toggling')
        activeMenu.removeAttribute('data-op-mp-side')
        activeMenu.removeAttribute('data-op-mp-dragging')
        if (savedMenuStyle && activeMenu.style) {
          activeMenu.style.top = savedMenuStyle.top
          activeMenu.style.bottom = savedMenuStyle.bottom
          activeMenu.style.maxHeight = savedMenuStyle.maxHeight
        }
      } catch { /* ignore */ }
    }
    savedMenuStyle = null
    activeMenu = null
    activeTrigger = null
    setMenuOpenFlag(false)
  }

  const yieldToNative = (menu) => {
    nativeMenu = menu
    selectionRevision++
    pendingModelKey = null
    pendingEffortId = null
    pendingSetAt = 0
    if (panelView) panelView.pendingCommit = null
    detachMenu()
  }

  const isCssAnchoredModelMenu = (menu) => {
    if (!menu || typeof menu.getAttribute !== 'function') return false
    if (menu.getAttribute('data-model-menu') === null) return false
    const styleWin = (win && typeof win.getComputedStyle === 'function')
      ? win
      : (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' ? window : null)
    if (!styleWin) return false
    try {
      const cs = styleWin.getComputedStyle(menu)
      if (!cs || cs.position !== 'fixed') return false
      const anchor = cs.positionAnchor || cs.getPropertyValue?.('position-anchor') || ''
      return Boolean(anchor && anchor !== 'none' && anchor !== 'auto')
    } catch {
      return false
    }
  }

  const clampMenuAboveTrigger = (menu, trigger) => {
    if (!menu || !trigger || !menu.style) return
    if (typeof trigger.getBoundingClientRect !== 'function' || typeof menu.getBoundingClientRect !== 'function') return
    try {
      const tr = trigger.getBoundingClientRect()
      const mr = menu.getBoundingClientRect()
      if (!tr || !mr || tr.top <= 0) return
      const margin = 12
      const gap = 8
      const availAbove = Math.max(220, Math.floor(tr.top - margin - gap))
      const cappedMax = Math.min(600, availAbove)
      menu.style.maxHeight = `${cappedMax}px`
      const resolvedSide = mr.height > 0 && mr.top >= tr.bottom - 4 ? 'below' : 'above'
      if (typeof menu.setAttribute === 'function' && menu.getAttribute('data-op-mp-side') !== resolvedSide) {
        menu.setAttribute('data-op-mp-side', resolvedSide)
      }
      // DSH 0.3.0+ uses native CSS Anchor Positioning (`position-anchor: var(--dsh-model-anchor)` +
      // `bottom: calc(anchor(top) + 8px); align-self: safe end`). Never clobber `top`/`bottom`
      // on anchored menus so the popover stays glued 8px above the trigger during live search!
      if (isCssAnchoredModelMenu(menu)) return
      const actualHeight = Math.min(menu.offsetHeight || mr.height || cappedMax, cappedMax)
      if (mr.bottom > tr.top - gap || mr.top + actualHeight > tr.top - gap) {
        const nextTop = Math.max(margin, Math.round(tr.top - actualHeight - gap))
        menu.style.top = `${nextTop}px`
        menu.style.bottom = 'auto'
        if (typeof menu.setAttribute === 'function') menu.setAttribute('data-op-mp-side', 'above')
      }
    } catch { /* non-fatal */ }
  }

  const scheduleReposition = (menu, trigger) => {
    if (posRaf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(posRaf)
    const run = () => {
      posRaf = 0
      if (disposed || activeMenu !== menu) return
      clampMenuAboveTrigger(menu, trigger)
      // Check only on the layout pass, never on pointermove. A mounted but
      // clipped panel is not a usable substitute for the native choices.
      if (win && trigger?.getClientRects?.().length && panelRoot && panelView?.list) {
        const bounds = menu.getBoundingClientRect()
        const root = panelRoot.getBoundingClientRect()
        const list = panelView.list.getBoundingClientRect()
        if (Math.min(bounds.bottom, root.bottom, list.bottom, win.innerHeight) <= Math.max(bounds.top, root.top, list.top, 0) ||
            Math.min(bounds.right, root.right, list.right, win.innerWidth) <= Math.max(bounds.left, root.left, list.left, 0)) {
          yieldToNative(menu)
          return
        }
      }
      if (!dragState && panelView && typeof panelView.syncTrackMetrics === 'function') {
        panelView.syncTrackMetrics()
      }
      if (panelView && typeof panelView.syncProviderScrollEdges === 'function') {
        panelView.syncProviderScrollEdges()
      }
    }
    if (typeof requestAnimationFrame === 'function') {
      posRaf = requestAnimationFrame(run)
    } else {
      run()
    }
  }

  const getCurrentModelEntry = (flat, snapshot) => {
    if (pendingModelKey) {
      const found = flat.find((m) => `${m.providerId}\0${m.modelId}` === pendingModelKey)
      if (found) return found
    }
    const sel = flat.find((m) => m.selected)
    if (sel) return sel
    const cur = readSnapshotSelection(snapshot)
    if (cur) {
      return flat.find((m) => normalizeModelIdentity(m.providerId) === normalizeModelIdentity(cur.provider) && normalizeModelIdentity(m.modelId) === normalizeModelIdentity(cur.model)) || null
    }
    return null
  }

  const resolveBridgeAmbientIntensity = () => {
    try {
      if (doc?.documentElement?.getAttribute?.('data-dsh-prism-ambient') === '0') return 0
    } catch { /* ignore */ }
    const raw = store.get()?.ambientIntensity
    if (raw === undefined || raw === null || raw === '') return 100
    const n = Number(raw)
    return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 100
  }

  const resolveActiveEffort = (modelEntry, snapshot) => {
    if (!modelEntry || !modelEntry.efforts.length) return { index: -1, level: null }
    const cur = readSnapshotSelection(snapshot)
    const stagedCommit = panelView?.pendingCommit
    const stagedEffortId = stagedCommit
      && stagedCommit.providerId === modelEntry.providerId
      && stagedCommit.modelId === modelEntry.modelId
      ? stagedCommit.effortId
      : null
    const effId = stagedEffortId
      || pendingEffortId
      || (modelEntry.selected ? cur?.reasoningEffort : null)
      || modelEntry.defaultEffort
      || modelEntry.efforts[0].id
    let idx = modelEntry.efforts.findIndex((e) => e.id === effId)
    if (idx < 0) {
      const norm = normalizeSliderEffortLevel(effId)
      if (norm) idx = modelEntry.efforts.findIndex((e) => normalizeSliderEffortLevel(e) === norm)
    }
    if (idx < 0) idx = 0
    return { index: idx, level: modelEntry.efforts[idx] }
  }

  const syncTriggerDecoration = (composer, snapshot) => {
    if (!isEnabled() || !composer || !snapshot) {
      restoreTrigger()
      return
    }
    const flat = flattenModelSnapshot(snapshot)
    if (!flat.length) {
      restoreTrigger()
      return
    }
    const activeModel = getCurrentModelEntry(flat, snapshot)
    if (!activeModel) {
      restoreTrigger()
      return
    }
    const modelNames = flat.map((m) => m.modelName)
    const effortNames = activeModel.efforts.map((e) => String(e.name || e.id || ''))
    const trigger = findModelTriggerInComposer(composer, modelNames, effortNames)
    if (!trigger) {
      restoreTrigger()
      return
    }

    if (decoratedTrigger !== trigger) {
      restoreTrigger()
      decoratedTrigger = trigger
      trigger.setAttribute('data-op-mp-trigger', '1')
    }

    if (!triggerGlyphEl || triggerGlyphEl.parentNode !== trigger) {
      const g = doc.createElement('span')
      g.className = 'op-mp-glyph op-mp-trigger-glyph'
      g.setAttribute('aria-hidden', 'true')
      trigger.insertBefore(g, trigger.firstChild)
      triggerGlyphEl = g
    }

    if (triggerGlyphEl.getAttribute('data-brand') !== activeModel.brand) {
      triggerGlyphEl.setAttribute('data-brand', activeModel.brand)
      while (triggerGlyphEl.firstChild) triggerGlyphEl.removeChild(triggerGlyphEl.firstChild)
      triggerGlyphEl.appendChild(createBrandSvgElement(doc, activeModel.brand, 15))
    }

    const { index, level } = resolveActiveEffort(activeModel, snapshot)
    const pct = activeModel.efforts.length > 1 ? index / (activeModel.efforts.length - 1) : 0
    const vis = computeSliderVisuals(pct, level, {
      theme: resolveSliderTheme(activeModel.brand),
      count: activeModel.efforts.length,
      hasOffFirst: activeModel.efforts.length > 0 && isOffEffortLevel(activeModel.efforts[0]),
      ambientIntensity: resolveBridgeAmbientIntensity(),
    })
    if (triggerGlyphEl.getAttribute('data-tier') !== vis.tier) {
      triggerGlyphEl.setAttribute('data-tier', vis.tier)
    }

    if (detectExternalEffortSlider(doc)) {
      if (triggerEffortSpan && triggerEffortSpan.style) {
        try { triggerEffortSpan.style.color = triggerEffortPrevColor } catch { /* ignore */ }
      }
      triggerEffortSpan = null
      triggerEffortPrevColor = ''
      return
    }

    const normalizedEfforts = new Set(
      effortNames.map((n) => n.replace(/\s+/g, '').toLowerCase()).filter(Boolean)
    )
    const activeEffortCanon = normalizeSliderEffortLevel(level)
    const normalizedModelName = String(activeModel.modelName || '').replace(/\s+/g, '').toLowerCase()
    let matchedSpan = null
    if (normalizedEfforts.size > 0 || activeEffortCanon) {
      const spans = trigger.querySelectorAll('span')
      for (let i = spans.length - 1; i >= 0; i -= 1) {
        const sp = spans[i]
        if (sp.classList && sp.classList.contains('op-mp-glyph')) continue
        if (typeof sp.getAttribute === 'function' && sp.getAttribute('data-model-id') !== null) continue
        const key = (sp.textContent || '').replace(/\s+/g, '').toLowerCase()
        if (normalizedEfforts.has(key)) {
          matchedSpan = sp
          break
        }
      }
      if (!matchedSpan && activeEffortCanon) {
        for (let i = spans.length - 1; i >= 0; i -= 1) {
          const sp = spans[i]
          if (sp.classList && sp.classList.contains('op-mp-glyph')) continue
          if (typeof sp.getAttribute === 'function' && sp.getAttribute('data-model-id') !== null) continue
          const txt = String(sp.textContent || '').trim()
          const key = txt.replace(/\s+/g, '').toLowerCase()
          if (!key || key === normalizedModelName || txt.length > 20) continue
          if (normalizeSliderEffortLevel(txt) === activeEffortCanon) {
            matchedSpan = sp
            break
          }
        }
      }
    }
    if (triggerEffortSpan && triggerEffortSpan !== matchedSpan) {
      try { triggerEffortSpan.style.color = triggerEffortPrevColor } catch { /* ignore */ }
      triggerEffortSpan = null
      triggerEffortPrevColor = ''
    }
    if (matchedSpan && matchedSpan.style) {
      if (triggerEffortSpan !== matchedSpan) {
        triggerEffortSpan = matchedSpan
        triggerEffortPrevColor = matchedSpan.style.color || ''
      }
      const nextColor = vis.textColor || triggerEffortPrevColor
      if (matchedSpan.style.color !== nextColor) {
        matchedSpan.style.color = nextColor
      }
    }
  }

  const submitSelection = async (payload, options = null) => {
    // A late rejection must not undo a newer request, even for A → B → A.
    const revision = ++selectionRevision
    let failed
    try {
      // The directory adapter returns false on unavailable/throwing hosts;
      // a successful fire-and-forget implementation may return undefined.
      failed = (await dirAccess.select(payload)) === false
    } catch {
      failed = true
    }
    if (disposed || revision !== selectionRevision) return
    if (failed) {
      pendingModelKey = null
      pendingEffortId = null
      pendingSetAt = 0
      // A slider can already be moving even if the snapshot never changed.
      lastRenderSig = ''
    } else if (options?.rememberEffort && payload?.provider && payload?.model && payload?.reasoningEffort) {
      saveEffortMemory(win?.localStorage, payload.provider, payload.model, payload.reasoningEffort)
    }
    scheduleScan()
  }

  const reconcilePendingWithSnapshot = (snapshot) => {
    const now = Date.now()
    if (pendingSetAt && now - pendingSetAt > PENDING_DEADLINE_MS) {
      pendingModelKey = null
      pendingEffortId = null
      pendingSetAt = 0
      return
    }
    const cur = readSnapshotSelection(snapshot)
    if (!cur) return
    const liveKey = `${normalizeModelIdentity(cur.provider)}\0${normalizeModelIdentity(cur.model)}`
    if (pendingModelKey && liveKey === pendingModelKey) {
      pendingModelKey = null
      if (!pendingEffortId || cur.reasoningEffort === pendingEffortId) {
        pendingEffortId = null
        pendingSetAt = 0
      }
    } else if (!pendingModelKey && pendingEffortId && cur.reasoningEffort === pendingEffortId) {
      pendingEffortId = null
      pendingSetAt = 0
    }
  }

  const normalizeFlatWithCache = (snapshot) => {
    const flat = flattenModelSnapshot(snapshot)
    for (let i = 0; i < flat.length; i += 1) {
      const m = flat[i]
      const key = `${m.providerId}\0${m.modelId}`
      if (m.efforts.length > 0) {
        effortsCacheByModel.set(key, m.efforts)
      } else if (effortsCacheByModel.has(key)) {
        m.efforts = effortsCacheByModel.get(key)
      }
    }
    return flat
  }

  const hideNativeEl = (el) => {
    if (!el || el === panelRoot) return
    if (el.getAttribute && el.getAttribute('data-op-mp-hidden') === '1') return
    hiddenRows.push({ el, prevDisplay: el.style ? el.style.display || '' : '' })
    if (el.setAttribute) el.setAttribute('data-op-mp-hidden', '1')
    if (el.style) el.style.display = 'none'
  }

  const hasNativeMenuControl = (menu, selector) => {
    if (!menu || typeof menu.querySelectorAll !== 'function') return false
    const nodes = menu.querySelectorAll(selector)
    for (let i = 0; i < nodes.length; i += 1) {
      const node = nodes[i]
      if (!node) continue
      if (panelRoot && typeof panelRoot.contains === 'function' && panelRoot.contains(node)) continue
      if (typeof node.closest === 'function' && node.closest('[data-op-mp-root="1"]')) continue
      return true
    }
    return false
  }

  const isPluginDetailPane = (menu) => {
    if (!menu || typeof menu.getAttribute !== 'function') return false
    if (menu.getAttribute('role') !== 'group') return false
    if (menu.getAttribute('tabindex') !== '-1') return false
    if (typeof menu.querySelectorAll !== 'function') return false
    if (hasNativeMenuControl(menu, 'input[role="searchbox"]')) return false
    return true
  }

  const isDirectModelListPane = (menu) => {
    if (!menu || typeof menu.getAttribute !== 'function') return false
    if (menu.getAttribute('role') !== 'group') return false
    if (isPluginDetailPane(menu)) return false
    if (typeof menu.querySelectorAll !== 'function') return false
    if (hasNativeMenuControl(menu, 'button[role="menuitemradio"]')) return true
    if (hasNativeMenuControl(menu, 'input[role="searchbox"]')) return true
    return false
  }

  const hideNativeMenuRows = (menu, useExternalSlider) => {
    if (!menu || typeof menu.querySelectorAll !== 'function') return
    if (menu.getAttribute && menu.getAttribute('role') === 'group') {
      // Direct `pane="model"` (when no model is selected yet): hide native search & model groups
      // so the exact same unified Obsidian Prism panel renders consistently!
      const kids = menu.children || []
      for (let i = 0; i < kids.length; i += 1) {
        const kid = kids[i]
        if (kid === panelRoot) continue
        if (kid.getAttribute && kid.getAttribute('aria-hidden') === 'true') continue
        hideNativeEl(kid)
      }
      return
    }
    const menuItems = menu.querySelectorAll('button[role="menuitem"]')
    for (let i = 0; i < menuItems.length; i += 1) {
      const row = menuItems[i]
      if (panelRoot && panelRoot.contains(row)) continue
      const isAgentTeamRow = typeof row.getAttribute === 'function'
        && row.getAttribute('data-model-menu-pane') === 'agent-team'
      const lbl = firstSpanText(row)
      const shouldHide = isAgentTeamRow
        || isKnownLabel(lbl, MODEL_ROW_LABELS)
        || (!useExternalSlider && isKnownLabel(lbl, EFFORT_ROW_LABELS))
      if (shouldHide) hideNativeEl(row)
    }
  }

  const ensurePanelView = (menu) => {
    if (panelView && panelRoot && panelRoot.parentNode === menu) return panelView

    panelRoot = doc.createElement('div')
    panelRoot.className = 'op-mp-root'
    panelRoot.setAttribute('data-op-mp-root', '1')
    menu.insertBefore(panelRoot, menu.firstChild)

    const headRow = doc.createElement('div')
    headRow.className = 'op-mp-head'

    const header = doc.createElement('div')
    header.className = 'op-mp-section-title'
    headRow.appendChild(header)

    const countBadge = doc.createElement('span')
    countBadge.className = 'op-mp-count'
    headRow.appendChild(countBadge)

    panelRoot.appendChild(headRow)

    // Persistent Obsidian Prism recessed search bar — never loses focus or IME state
    const searchWrap = doc.createElement('div')
    searchWrap.className = 'op-mp-search'

    const searchIcon = doc.createElement('span')
    searchIcon.className = 'op-mp-search-icon'
    searchIcon.appendChild(createSearchSvgElement(doc))
    searchWrap.appendChild(searchIcon)

    const searchInput = doc.createElement('input')
    searchInput.type = 'text'
    searchInput.className = 'op-mp-search-input'
    searchInput.setAttribute('autocomplete', 'off')
    searchInput.setAttribute('spellcheck', 'false')
    searchInput.value = searchQuery
    searchWrap.appendChild(searchInput)

    const searchClear = doc.createElement('button')
    searchClear.type = 'button'
    searchClear.className = 'op-mp-search-clear'
    searchClear.style.display = searchQuery ? '' : 'none'
    searchClear.appendChild(createClearSvgElement(doc))
    searchWrap.appendChild(searchClear)

    searchWrap.addEventListener('click', (ev) => {
      ev.stopPropagation()
    })
    panelRoot.appendChild(searchWrap)

    const tabs = doc.createElement('div')
    tabs.className = 'op-mp-providers'
    tabs.setAttribute('role', 'tablist')
    tabs.style.display = 'none'
    const syncProviderScrollEdges = () => {
      const sw = Number(tabs.scrollWidth) || 0
      const cw = Number(tabs.clientWidth) || 0
      const sl = Number(tabs.scrollLeft) || 0
      const canL = sw > cw + 2 && sl > 2
      const canR = sw > cw + 2 && sl + cw < sw - 2
      tabs.setAttribute('data-scroll-l', canL ? '1' : '0')
      tabs.setAttribute('data-scroll-r', canR ? '1' : '0')
    }
    tabs.addEventListener('scroll', syncProviderScrollEdges, { passive: true })
    tabs.addEventListener('wheel', (ev) => {
      const sw = Number(tabs.scrollWidth) || 0
      const cw = Number(tabs.clientWidth) || 0
      const maxScroll = sw - cw
      if (maxScroll <= 1) return
      const modeScale = ev.deltaMode === 1 ? 28 : (ev.deltaMode === 2 ? Math.max(120, cw * 0.85) : 1)
      const dx = (Number(ev.deltaX) || 0) * modeScale
      const dy = (Number(ev.deltaY) || 0) * modeScale
      if (dy !== 0 && Math.abs(dy) >= Math.abs(dx)) {
        if (typeof ev.preventDefault === 'function') ev.preventDefault()
        if (typeof ev.stopPropagation === 'function') ev.stopPropagation()
        const cur = Number(tabs.scrollLeft) || 0
        tabs.scrollLeft = Math.max(0, Math.min(maxScroll, cur + dy))
        syncProviderScrollEdges()
      } else if (dx !== 0) {
        if (typeof ev.stopPropagation === 'function') ev.stopPropagation()
        syncProviderScrollEdges()
      }
    }, { passive: false })
    panelRoot.appendChild(tabs)

    const list = doc.createElement('div')
    list.className = 'op-mp-list'
    list.setAttribute('role', 'radiogroup')
    panelRoot.appendChild(list)

    // Persistent Effort Slider Section — NEVER destroyed on model/effort switches!
    const divider = doc.createElement('div')
    divider.className = 'op-mp-divider'
    divider.setAttribute('role', 'separator')
    divider.style.display = 'none'
    panelRoot.appendChild(divider)

    const effSection = doc.createElement('div')
    effSection.className = 'op-mp-effort'
    effSection.setAttribute('data-energy', '0')
    effSection.setAttribute('data-theme', 'codex')
    effSection.setAttribute('data-max', '0')
    effSection.style.display = 'none'

    const effHeader = doc.createElement('div')
    effHeader.className = 'op-mp-effort-header'

    const effTitle = doc.createElement('span')
    effTitle.className = 'op-mp-effort-title'

    const effValue = doc.createElement('span')
    effValue.className = 'op-mp-effort-value'
    const effValueTextNode = typeof doc.createTextNode === 'function' ? doc.createTextNode('') : null
    if (effValueTextNode) effValue.appendChild(effValueTextNode)

    effHeader.appendChild(effTitle)
    effHeader.appendChild(effValue)
    effSection.appendChild(effHeader)

    const track = doc.createElement('div')
    track.className = 'op-mp-track'
    track.setAttribute('role', 'slider')
    track.setAttribute('tabindex', '0')
    track.setAttribute('aria-valuemin', '0')

    const glowHalo = doc.createElement('div')
    glowHalo.className = 'op-mp-glow'
    track.appendChild(glowHalo)

    const fillClip = doc.createElement('div')
    fillClip.className = 'op-mp-fill-clip'

    const fill = doc.createElement('div')
    fill.className = 'op-mp-fill'

    const fillInner = doc.createElement('div')
    fillInner.className = 'op-mp-fill-inner'

    const nebula = doc.createElement('div')
    nebula.className = 'op-mp-nebula'
    const sweep = doc.createElement('div')
    sweep.className = 'op-mp-sweep'
    nebula.appendChild(sweep)
    fillInner.appendChild(nebula)

    // All 22 stars pre-rendered ONCE per open menu — continuous fixed 2s duration,
    // per-star opacity reveal & Web Animations `playbackRate` scaling (zero rewind!)
    const stars = doc.createElement('div')
    stars.className = 'op-mp-stars'
    const starNodes = []
    const baseStarSec = 2.0
    for (let s = 0; s < FLOWING_STARS.length; s += 1) {
      const seed = FLOWING_STARS[s]
      const dur = baseStarSec * seed.spread
      const lane = doc.createElement('span')
      lane.className = 'op-mp-star-lane'
      lane.style.top = `${seed.y}%`
      lane.style.animationDuration = `${dur.toFixed(3)}s`
      lane.style.animationDelay = `${(-seed.phase * dur).toFixed(3)}s`
      const dot = doc.createElement('span')
      dot.className = 'op-mp-star-dot'
      dot.style.opacity = '0'
      dot.style.transform = `scale(${seed.b})`
      lane.appendChild(dot)
      stars.appendChild(lane)
      starNodes.push({ lane, dot, baseB: seed.b, anims: null })
    }
    fillInner.appendChild(stars)

    // Unified procedural FX canvas shared by all 8 brand-specific slider themes
    const fxCanvas = doc.createElement('canvas')
    fxCanvas.className = 'op-mp-fx-canvas'
    fxCanvas.width = 240
    fxCanvas.height = 28
    fillInner.appendChild(fxCanvas)

    fill.appendChild(fillInner)
    fillClip.appendChild(fill)
    track.appendChild(fillClip)

    const ticksLayer = doc.createElement('div')
    ticksLayer.className = 'op-mp-ticks-layer'
    track.appendChild(ticksLayer)

    const knobRail = doc.createElement('div')
    knobRail.className = 'op-mp-knob-rail'
    const knobSlide = doc.createElement('div')
    knobSlide.className = 'op-mp-knob-slide'
    const knob = doc.createElement('div')
    knob.className = 'op-mp-knob'
    const knobOrnament = doc.createElement('span')
    knobOrnament.className = 'op-mp-knob-ornament'
    knob.appendChild(knobOrnament)
    knobSlide.appendChild(knob)
    knobRail.appendChild(knobSlide)
    track.appendChild(knobRail)

    effSection.appendChild(track)
    panelRoot.appendChild(effSection)

    const teamRow = doc.createElement('div')
    teamRow.className = 'op-mp-team-row'
    teamRow.style.display = 'none'

    const teamLeft = doc.createElement('div')
    teamLeft.className = 'op-mp-team-left'

    const teamLabel = doc.createElement('span')
    teamLabel.className = 'op-mp-team-label'
    teamLeft.appendChild(teamLabel)

    const teamTipId = 'op-mp-team-tip-desc'
    const teamInfoBtn = doc.createElement('button')
    teamInfoBtn.type = 'button'
    teamInfoBtn.className = 'op-mp-team-info'
    teamInfoBtn.setAttribute('aria-describedby', teamTipId)

    const infoSvg = doc.createElementNS(SVG_NS, 'svg')
    infoSvg.setAttribute('viewBox', '0 0 16 16')
    infoSvg.setAttribute('width', '14')
    infoSvg.setAttribute('height', '14')
    infoSvg.setAttribute('aria-hidden', 'true')

    const infoRing = doc.createElementNS(SVG_NS, 'circle')
    infoRing.setAttribute('cx', '8')
    infoRing.setAttribute('cy', '8')
    infoRing.setAttribute('r', '6.25')
    infoRing.setAttribute('fill', 'none')
    infoRing.setAttribute('stroke', 'currentColor')
    infoRing.setAttribute('stroke-width', '1.35')
    infoSvg.appendChild(infoRing)

    const infoDot = doc.createElementNS(SVG_NS, 'circle')
    infoDot.setAttribute('cx', '8')
    infoDot.setAttribute('cy', '5.1')
    infoDot.setAttribute('r', '0.85')
    infoDot.setAttribute('fill', 'currentColor')
    infoSvg.appendChild(infoDot)

    const infoStem = doc.createElementNS(SVG_NS, 'path')
    infoStem.setAttribute('d', 'M8 7.4V11.2')
    infoStem.setAttribute('fill', 'none')
    infoStem.setAttribute('stroke', 'currentColor')
    infoStem.setAttribute('stroke-width', '1.45')
    infoStem.setAttribute('stroke-linecap', 'round')
    infoSvg.appendChild(infoStem)

    teamInfoBtn.appendChild(infoSvg)
    teamInfoBtn.addEventListener('click', (ev) => {
      ev.preventDefault()
      ev.stopPropagation()
    })
    teamLeft.appendChild(teamInfoBtn)

    const teamTip = doc.createElement('div')
    teamTip.id = teamTipId
    teamTip.className = 'op-mp-team-tip'
    teamTip.setAttribute('role', 'tooltip')
    teamLeft.appendChild(teamTip)

    const teamSwitch = doc.createElement('button')
    teamSwitch.type = 'button'
    teamSwitch.className = 'op-mp-team-switch'
    teamSwitch.setAttribute('role', 'switch')
    teamSwitch.setAttribute('aria-checked', 'false')

    const teamSwitchThumb = doc.createElement('span')
    teamSwitchThumb.className = 'op-mp-team-switch-thumb'
    teamSwitchThumb.setAttribute('aria-hidden', 'true')
    teamSwitch.appendChild(teamSwitchThumb)

    teamSwitch.addEventListener('click', (ev) => {
      ev.preventDefault()
      ev.stopPropagation()
      if (teamSwitch.disabled) return
      if (activeMenu) triggerInlineTeamToggle(activeMenu, teamSwitch)
    })

    teamRow.appendChild(teamLeft)
    teamRow.appendChild(teamSwitch)
    panelRoot.appendChild(teamRow)

    const trailingSep = doc.createElement('div')
    trailingSep.className = 'op-mp-divider op-mp-trailing-divider'
    trailingSep.setAttribute('role', 'separator')
    trailingSep.style.display = 'none'
    panelRoot.appendChild(trailingSep)

    const kbHint = doc.createElement('div')
    kbHint.className = 'op-mp-kb-hint'
    kbHint.setAttribute('aria-hidden', 'true')
    panelRoot.appendChild(kbHint)

    // Mutable live view state shared by in-place list & persistent slider handlers
    const view = {
      menu,
      header,
      countBadge,
      searchInput,
      searchClear,
      didInitialScroll: false,
      tabs,
      syncProviderScrollEdges,
      list,
      divider,
      effSection,
      effTitle,
      effValue,
      effValueTextNode,
      track,
      glowHalo,
      fillClip,
      fill,
      fillInner,
      nebula,
      stars,
      fxCanvas,
      fxCtx: null,
      fxAnimStart: 0,
      fxFlowTime: 0,
      fxLastPaintAt: 0,
      starLastPaintAt: 0,
      fxIntensity: 0,
      fxSpeed: 0,
      knobSlide,
      cachedTrackW: 240,
      cachedTrackH: 28,
      lastGlowOpacity: '',
      lastNebulaOpacity: '',
      lastStarsOpacity: '',
      lastFillGradient: '',
      lastTrackFillOpacity: '',
      lastEffText: '',
      lastEffColor: '',
      lastTextChangeAt: 0,
      sliderTheme: 'codex',
      hasOffFirst: false,
      riseTimer: 0,
      snapping: false,
      pendingCommit: null,
      listModelSig: '',
      listRosterSig: '',
      rosterKey: '',
      lang: '',
      rowEntries: new Map(),
      starNodes,
      ticksLayer,
      tickEls: [],
      teamRow,
      teamLabel,
      teamInfoBtn,
      teamTip,
      teamSwitch,
      trailingSep,
      kbHint,
      kbKey: null,
      kbEffortByModel: new Map(),
      viewMode: 'list',
      providerSig: '',
      providerPillEls: [],
      flat: [],
      providers: [],
      snapshot: null,
      activeModel: null,
      activeEffortInfo: { index: -1, level: null },
      efforts: [],
      effortsKey: '',
      activeRowBadge: null,
      currentVisibleModels: [],
      sliderVisible: false,
      lastAppliedIdx: -1,
      lastEnergyActive: null,
      lastMaxActive: null,
      lastUltraActive: null,
      lastTier: '',
      lastAmbientZero: null,
      lastStarRate: -1,
      animState: { x: 0, v: 0, target: 0, lastTs: 0 },
      t: (k) => k,
    }

    const nowMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now())

    const cancelSliderFrame = () => {
      if (dragRaf && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(dragRaf)
        dragRaf = 0
      }
      if (view.riseTimer) {
        clearTimeout(view.riseTimer)
        view.riseTimer = 0
        effValue.classList?.remove?.('is-rising')
      }
      view.animState.lastTs = 0
      view.fxLastPaintAt = 0
      view.starLastPaintAt = 0
    }
    const stopLoop = () => {
      cancelSliderFrame()
      view.snapping = false
      effSection.removeAttribute('data-dragging')
      track.removeAttribute('data-dragging')
    }
    view.stopLoop = stopLoop

    const refreshTrackSize = () => {
      const prevW = view.cachedTrackW
      if (typeof track.getBoundingClientRect === 'function') {
        const r = track.getBoundingClientRect()
        if (r && r.width > 40) {
          view.cachedTrackW = Math.round(r.width)
          if (r.height > 10) view.cachedTrackH = Math.round(r.height)
          return view.cachedTrackW !== prevW
        }
      }
      if (track.clientWidth > 40) view.cachedTrackW = Math.round(track.clientWidth)
      if (track.clientHeight > 10) view.cachedTrackH = Math.round(track.clientHeight)
      return view.cachedTrackW !== prevW
    }

    view.syncTrackMetrics = () => {
      if (!view.sliderVisible || dragState) return
      if (refreshTrackSize()) {
        renderSliderFrame(view.animState.x, indexFromPct(view.animState.target))
        if (usesCanvasFxTheme(view.sliderTheme) && view.fxIntensity > 0) {
          paintCanvasFrame(view.animState.x, nowMs(), 0.004)
        }
      }
    }

    // Proven stable critically-damped params:
    // - MOTION_DRAG tracks pointer tightly with zero lag
    // - MOTION_SNAP glides smoothly into the nearest stop (~180-220ms) with zero overshoot or teleporting
    const MOTION_DRAG = { K: 42, A: 300, k: 42, amax: 220, vmax: 8.5, epsX: 0.001, epsV: 0.015 }
    const MOTION_SNAP = { K: 20, A: 120, k: 40, amax: 200, vmax: 6.0, epsX: 0.0012, epsV: 0.015 }

    const indexFromPct = (p) => {
      const n = view.efforts.length
      if (n <= 1) return 0
      return Math.max(0, Math.min(n - 1, Math.round(p * (n - 1))))
    }

    const syncStarPlaybackRates = (rate) => {
      if (Math.abs(rate - view.lastStarRate) < 0.02) return
      view.lastStarRate = rate
      for (let s = 0; s < view.starNodes.length; s += 1) {
        const entry = view.starNodes[s]
        if (!entry.anims && typeof entry.lane.getAnimations === 'function') {
          try {
            const listAnims = entry.lane.getAnimations()
            if (listAnims && listAnims.length > 0) entry.anims = listAnims
          } catch { /* ignore */ }
        }
        if (entry.anims) {
          for (let a = 0; a < entry.anims.length; a += 1) {
            try { entry.anims[a].playbackRate = rate } catch { /* ignore */ }
          }
        }
      }
    }

    const flushPendingCommit = () => {
      const pending = view.pendingCommit
      if (!pending) return
      view.pendingCommit = null
      const { providerId, modelId, effortId } = pending
      pendingEffortId = effortId
      pendingSetAt = Date.now()
      void submitSelection({
        provider: providerId,
        model: modelId,
        reasoningEffort: effortId,
      }, { rememberEffort: true })
    }
    view.flushPendingCommit = flushPendingCommit

    // Pure GPU-composited opposing-translate3d reveal clip:
    // ZERO CSS `clip-path` mask reallocation, ZERO `backgroundSize` gradient repaint,
    // ZERO parent `--p` cascade, and ZERO Canvas2D redraw needed to move the fill edge!
    const applyKnobAndFillGeometry = (pct, isCanvasTheme, vis) => {
      const fw = Math.max(28, view.cachedTrackW || 240)
      const usable = Math.max(1, fw - 28)
      const knobX = pct * usable
      const filledPx = 14 + knobX
      const rightClipPx = Math.max(0, fw - filledPx)
      const clipStr = rightClipPx.toFixed(2)

      // 1. Direct GPU transforms ONLY (all 3 commit atomically on the compositor thread)
      knobSlide.style.transform = `translate3d(${knobX.toFixed(2)}px, 0, 0)`
      fill.style.transform = `translate3d(-${clipStr}px, 0, 0)`
      fillInner.style.transform = `translate3d(${clipStr}px, 0, 0)`

      // Keep functional track fill visibly painted even at ambient=0 or low canvas energy (PR #573)
      const nextFillBg = vis.fillGradient || ''
      if (view.lastFillGradient !== nextFillBg) {
        view.lastFillGradient = nextFillBg
        fillInner.style.backgroundImage = nextFillBg
      }
      const nextFillOp = vis.tier === 'off' ? '' : String(vis.trackFillOpacity ?? 1)
      if (view.lastTrackFillOpacity !== nextFillOp) {
        view.lastTrackFillOpacity = nextFillOp
        fillInner.style.opacity = nextFillOp
      }

      const glowOp = Number(vis.glowOpacity ?? (vis.energy * 0.92)).toFixed(3)
      if (view.lastGlowOpacity !== glowOp) {
        view.lastGlowOpacity = glowOp
        glowHalo.style.opacity = glowOp
      }

      if (isCanvasTheme) {
        if (view.lastNebulaOpacity !== '0') {
          view.lastNebulaOpacity = '0'
          nebula.style.opacity = '0'
        }
        if (view.lastStarsOpacity !== '0') {
          view.lastStarsOpacity = '0'
          stars.style.opacity = '0'
        }
      } else {
        const nebOp = vis.energy.toFixed(3)
        if (view.lastNebulaOpacity !== nebOp) {
          view.lastNebulaOpacity = nebOp
          nebula.style.opacity = nebOp
        }
        const stOp = vis.starOpacity.toFixed(3)
        if (view.lastStarsOpacity !== stOp) {
          view.lastStarsOpacity = stOp
          stars.style.opacity = stOp
        }
      }
    }

    const paintCanvasFrame = (_pct, now, dtSec) => {
      if (!usesCanvasFxTheme(view.sliderTheme) || view.fxIntensity <= 0) return
      const cctx = view.fxCtx || (fxCanvas.getContext ? (view.fxCtx = fxCanvas.getContext('2d')) : null)
      if (!cctx) return

      const fw = Math.max(28, view.cachedTrackW || 240)
      const tH = Math.max(16, view.cachedTrackH || 28)
      // Cap DPR at 1.5 (cuts Skia raster fillrate by 44% on 2x displays while staying razor sharp on a 28px bar)
      const rawDpr = (win && win.devicePixelRatio) || (typeof window !== 'undefined' && window.devicePixelRatio) || 1
      const dpr = Math.max(1, Math.min(1.5, rawDpr))
      const bw = Math.max(1, Math.round(fw * dpr))
      const bh = Math.max(1, Math.round(tH * dpr))
      if (fxCanvas.width !== bw) fxCanvas.width = bw
      if (fxCanvas.height !== bh) fxCanvas.height = bh
      if (fxCanvas.style.width !== `${fw}px`) fxCanvas.style.width = `${fw}px`
      if (fxCanvas.style.height !== `${tH}px`) fxCanvas.style.height = `${tH}px`

      const sweepMs = sweepDurationForTheme(view.sliderTheme)
      const pr = isReducedMotion() ? 1 : Math.min(1, Math.max(0, (now - view.fxAnimStart) / sweepMs))
      view.fxFlowTime += dtSec * Math.max(0.18, view.fxSpeed)

      const dark = Boolean(doc.body && doc.body.hasAttribute && doc.body.hasAttribute('data-ds-dark-theme'))
      if (cctx.setTransform) cctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cctx.clearRect(0, 0, fw, tH)
      // Paint at FIXED full track width `fw` with ZERO Canvas2D clipping:
      // GPU opposing-translate3d on `.op-mp-fill` / `.op-mp-fill-inner` reveals the exact
      // `[0, filledPx]` span at locked 120fps independently of Canvas2D texture cadence!
      paintThemedSliderCanvas(view.sliderTheme, cctx, fw, tH, dark, pr, view.fxFlowTime, view.fxIntensity, {
        ambientIntensity: resolveBridgeAmbientIntensity(),
        isOff: view.lastTier === 'off',
      })
    }

    const getModelKey = (item) => (item ? `${item.providerId}\0${item.modelId}` : '')

    const isSameModel = (a, b) => Boolean(
      a && b && a.providerId === b.providerId && a.modelId === b.modelId
    )

    const getHighlightedEntry = () => {
      if (!view.kbKey || !view.currentVisibleModels.length) return null
      for (let i = 0; i < view.currentVisibleModels.length; i += 1) {
        const m = view.currentVisibleModels[i]
        if (getModelKey(m) === view.kbKey) return { item: m, index: i }
      }
      return null
    }

    const getSliderTargetModel = () => {
      const hi = getHighlightedEntry()
      return hi ? hi.item : view.activeModel
    }
    view.getSliderTargetModel = getSliderTargetModel

    const resolveEffortForModel = (modelEntry) => {
      if (!modelEntry || !Array.isArray(modelEntry.efforts) || modelEntry.efforts.length === 0) {
        return { index: -1, level: null }
      }
      if (isSameModel(modelEntry, view.activeModel)) {
        return resolveActiveEffort(modelEntry, view.snapshot)
      }
      const key = getModelKey(modelEntry)
      const dialedId = view.kbEffortByModel.get(key)
      const effId = dialedId || resolveRememberedEffort(
        loadEffortMemory(win?.localStorage),
        modelEntry,
        view.activeEffortInfo.level?.id,
      )
      let idx = modelEntry.efforts.findIndex((e) => e.id === effId)
      if (idx < 0 && effId) {
        const norm = normalizeSliderEffortLevel(effId)
        if (norm) idx = modelEntry.efforts.findIndex((e) => normalizeSliderEffortLevel(e) === norm)
      }
      if (idx < 0) idx = 0
      return { index: idx, level: modelEntry.efforts[idx] }
    }
    view.resolveEffortForModel = resolveEffortForModel

    const syncActiveRowBadge = (idx) => {
      if (!view.activeRowBadge || !view.efforts.length) return
      const targetModel = getSliderTargetModel()
      if (!isSameModel(targetModel, view.activeModel)) return
      const clampedIdx = Math.max(0, Math.min(view.efforts.length - 1, idx))
      const level = view.efforts[clampedIdx]
      if (!level) return
      if (isOffEffortLevel(level)) {
        if (view.activeRowBadge.textContent !== '') view.activeRowBadge.textContent = ''
        if (view.activeRowBadge.style.display !== 'none') view.activeRowBadge.style.display = 'none'
      } else {
        const nextTier = resolveEffortTierKey(level, clampedIdx, view.efforts.length)
        const nextTxt = String(level.name || level.id)
        if (view.activeRowBadge.style.display !== '') view.activeRowBadge.style.display = ''
        if (view.activeRowBadge.getAttribute('data-tier') !== nextTier) {
          view.activeRowBadge.setAttribute('data-tier', nextTier)
        }
        if (view.activeRowBadge.textContent !== nextTxt) {
          view.activeRowBadge.textContent = nextTxt
        }
      }
    }

    const renderSliderFrame = (pctFloat, shownIdx, frameNow = 0) => {
      const efforts = view.efforts
      if (efforts.length < 2) return
      const idx = Math.max(0, Math.min(efforts.length - 1, shownIdx))
      const level = efforts[idx]
      const isCanvasTheme = usesCanvasFxTheme(view.sliderTheme)
      const ambientIntensity = resolveBridgeAmbientIntensity()
      const ambientZero = ambientIntensity <= 0
      const vis = computeSliderVisuals(pctFloat, level, {
        theme: view.sliderTheme,
        count: efforts.length,
        hasOffFirst: view.hasOffFirst,
        ambientIntensity,
      })

      if (ambientZero !== view.lastAmbientZero) {
        view.lastAmbientZero = ambientZero
        effSection.setAttribute('data-ambient-zero', ambientZero ? '1' : '0')
      }

      if (vis.tier !== view.lastTier) {
        view.lastTier = vis.tier
        effSection.setAttribute('data-tier', vis.tier)
      }

      applyKnobAndFillGeometry(vis.pct, isCanvasTheme, vis)

      const energyActive = vis.energy > 0
      if (energyActive !== view.lastEnergyActive) {
        view.lastEnergyActive = energyActive
        effSection.setAttribute('data-energy', energyActive ? '1' : '0')
        if (isCanvasTheme && energyActive) {
          view.fxAnimStart = frameNow || nowMs()
        }
      }

      if (isCanvasTheme) {
        const prevIntensity = view.fxIntensity
        view.fxIntensity = vis.fxIntensity
        view.fxSpeed = vis.fxSpeed
        if (vis.fxIntensity <= 0 && view.fxCtx) {
          try { view.fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height) } catch { /* ignore */ }
        } else if (prevIntensity <= 0 && vis.fxIntensity > 0) {
          // Force immediate first canvas paint when dragging out of Off tier
          view.fxLastPaintAt = 0
        }
      } else {
        // Default `codex` smooth per-star reveal opacity + glow scaling:
        // Throttle 22-star DOM style writes to ~30fps during active drag so thumb stays locked 120fps.
        const tsNow = frameNow || nowMs()
        if (!dragState || view.starLastPaintAt === 0 || (tsNow - view.starLastPaintAt) >= 34) {
          view.starLastPaintAt = tsNow
          const starAnchor = 1 / Math.max(1, efforts.length - 1)
          const starSpan = Math.max(1e-6, 1 - starAnchor)
          const starProgress = vis.energy <= 0
            ? 0
            : Math.max(0, Math.min(1, (vis.pct - starAnchor) / starSpan))
          const starGlow = 0.45 + 0.55 * starProgress
          const totalStars = view.starNodes.length
          for (let s = 0; s < totalStars; s += 1) {
            const entry = view.starNodes[s]
            if (starProgress <= 0) {
              if (entry.dot.style.opacity !== '0') entry.dot.style.opacity = '0'
            } else {
              const threshold = s / totalStars
              const reveal = Math.max(0, Math.min(1, (starProgress - threshold) / 0.22))
              const b = entry.baseB * starGlow
              entry.dot.style.opacity = (reveal * b).toFixed(3)
              entry.dot.style.transform = `scale(${b.toFixed(3)})`
            }
          }
          if (energyActive && !dragState) syncStarPlaybackRates(vis.speedRate)
        }
      }

      const isUltra = vis.tier === 'ultra'
      if (isUltra !== view.lastUltraActive) {
        view.lastUltraActive = isUltra
        effSection.setAttribute('data-ultra', isUltra ? '1' : '0')
      }

      const isMax = !isOffEffortLevel(level) && efforts.length > 1 && (idx === efforts.length - 1 || isUltra)
      if (isMax !== view.lastMaxActive) {
        view.lastMaxActive = isMax
        effSection.setAttribute('data-max', isMax ? '1' : '0')
      }

      if (idx !== view.lastAppliedIdx) {
        const tsNow = frameNow || nowMs()
        const prevTxt = view.lastEffText || effValue.textContent || ''
        const nextTxt = String(level.name || level.id)
        const rapidSwitch = view.lastTextChangeAt > 0 && (tsNow - view.lastTextChangeAt) < 180
        view.lastAppliedIdx = idx
        view.lastEffText = nextTxt
        // Update persistent Text node data directly to avoid firing childList MutationObservers on document.body!
        if (prevTxt !== nextTxt) {
          view.lastTextChangeAt = tsNow
          if (view.effValueTextNode) {
            view.effValueTextNode.data = nextTxt
          } else {
            effValue.textContent = nextTxt
          }
        }
        const nextColor = vis.textColor || ''
        if (view.lastEffColor !== nextColor) {
          view.lastEffColor = nextColor
          effValue.style.color = nextColor
        }
        if (!dragState && !rapidSwitch && prevTxt && prevTxt !== nextTxt && effValue.classList && typeof effValue.classList.add === 'function' && !isReducedMotion()) {
          effValue.classList.remove('is-rising')
          if (view.riseTimer) clearTimeout(view.riseTimer)
          effValue.classList.add('is-rising')
          view.riseTimer = setTimeout(() => {
            view.riseTimer = 0
            if (effValue.classList && typeof effValue.classList.remove === 'function') {
              effValue.classList.remove('is-rising')
            }
          }, 240)
        }
        const idxStr = String(idx)
        if (track.getAttribute('aria-valuenow') !== idxStr) {
          track.setAttribute('aria-valuenow', idxStr)
        }
        if (track.getAttribute('aria-valuetext') !== nextTxt) {
          track.setAttribute('aria-valuetext', nextTxt)
        }
        for (let k = 0; k < view.tickEls.length; k += 1) {
          const wantOn = k <= idx ? '1' : '0'
          if (view.tickEls[k].getAttribute('data-on') !== wantOn) {
            view.tickEls[k].setAttribute('data-on', wantOn)
          }
        }
        // Defer out-of-containment `.op-mp-list` badge text writes until drag settles
        if (!dragState && view.activeRowBadge) {
          syncActiveRowBadge(idx)
        }
      }
    }

    // SINGLE COMPOSITOR-DRIVEN LOOP:
    // - Active drag (`dragState.direct`): 1:1 direct GPU transform tracking with ZERO spring lag!
    // - Release snap / click jump: smooth critically-damped `MOTION_SNAP` spring (~180ms).
    // - Canvas2D procedural FX: decoupled from thumb edge (GPU opposing-translate handles 120fps
    //   reveal), so Canvas2D paints calmly at ~24fps during drag and ~30fps when calm!
    const stepLoop = (ts) => {
      dragRaf = 0
      if (disposed || activeMenu !== menu || !view.sliderVisible || doc.hidden) {
        view.animState.lastTs = 0
        return
      }
      const aState = view.animState
      const now = typeof ts === 'number' && Number.isFinite(ts) ? ts : nowMs()
      const dt = aState.lastTs > 0 ? Math.min(0.05, Math.max(0.001, (now - aState.lastTs) / 1000)) : 1 / 60
      aState.lastTs = now

      let settled = true

      if (dragState && dragState.direct) {
        // Direct 1:1 pointer tracking — ZERO velocity cap, ZERO rubber-band drag lag
        if (Math.abs(aState.target - aState.x) > 1e-5 || aState.v !== 0) {
          aState.x = aState.target
          aState.v = 0
          renderSliderFrame(aState.x, indexFromPct(aState.x), now)
        }
        settled = true
      } else {
        const p = dragState ? MOTION_DRAG : MOTION_SNAP
        const e = aState.target - aState.x
        const wasMoving = Math.abs(e) >= p.epsX || Math.abs(aState.v) >= p.epsV
        settled = !wasMoving

        if (wasMoving) {
          const vAbs = Math.min(p.vmax, Math.min(p.K * Math.abs(e), Math.sqrt(2 * p.A * Math.abs(e))))
          const vDes = e > 0 ? vAbs : (e < 0 ? -vAbs : 0)
          const acc = Math.max(-p.amax, Math.min(p.amax, p.k * (vDes - aState.v)))
          aState.v = Math.max(-p.vmax, Math.min(p.vmax, aState.v + acc * dt))

          if (e !== 0 && aState.v * e > 0 && Math.abs(aState.v * dt) >= Math.abs(e)) {
            aState.x = aState.target
            aState.v = 0
          } else {
            const xRaw = aState.x + aState.v * dt
            const xClamped = Math.max(0, Math.min(1, xRaw))
            if (xClamped !== xRaw && ((xClamped === 0 && aState.v < 0) || (xClamped === 1 && aState.v > 0))) {
              aState.v = 0
            }
            aState.x = xClamped
          }

          settled = Math.abs(aState.target - aState.x) < p.epsX && Math.abs(aState.v) < p.epsV
          if (settled) {
            aState.x = aState.target
            aState.v = 0
          }
          // Only direct pointer gestures preview intermediate levels. The selected
          // level and its accessible value must never follow the spring's position.
          const liveIdx = indexFromPct(dragState ? aState.x : aState.target)
          renderSliderFrame(aState.x, liveIdx, now)
        }
      }

      // Decoupled procedural Canvas2D texture cadence:
      // GPU opposing-translate3d already clips at locked 120fps, so Canvas2D never needs 120fps redraws!
      const isCanvasTheme = usesCanvasFxTheme(view.sliderTheme)
      const needCanvas = isCanvasTheme && view.fxIntensity > 0 && !isReducedMotion()
      if (needCanvas) {
        const canvasCadenceMs = dragState ? 42 : 33
        if (view.fxLastPaintAt === 0 || (now - view.fxLastPaintAt) >= canvasCadenceMs) {
          const paintDt = view.fxLastPaintAt > 0 ? Math.min(0.05, Math.max(0.008, (now - view.fxLastPaintAt) / 1000)) : dt
          view.fxLastPaintAt = now
          paintCanvasFrame(aState.x, now, paintDt)
        }
      }

      // Flush deferred DSH commit cleanly the exact frame the auto-snap spring lands!
      if (settled && !dragState && view.snapping) {
        view.snapping = false
        syncActiveRowBadge(indexFromPct(aState.target))
        if (view.pendingCommit) flushPendingCommit()
      }

      const keepRunning = Boolean(dragState) || !settled || (needCanvas && view.fxCtx)
      if (keepRunning && typeof requestAnimationFrame === 'function') {
        dragRaf = requestAnimationFrame(stepLoop)
      } else {
        aState.lastTs = 0
      }
    }

    const ensureLoop = () => {
      if (disposed || activeMenu !== menu || !view.sliderVisible || doc.hidden || isReducedMotion()) return
      if (!dragRaf && typeof requestAnimationFrame === 'function') {
        view.animState.lastTs = 0
        dragRaf = requestAnimationFrame(stepLoop)
      }
    }

    const animateTo = (targetPct, immediate = false) => {
      const clamped = Math.max(0, Math.min(1, targetPct))
      const aState = view.animState
      aState.target = clamped
      if (immediate || isReducedMotion() || typeof requestAnimationFrame !== 'function') {
        aState.x = clamped
        aState.v = 0
        renderSliderFrame(clamped, indexFromPct(clamped))
        if (usesCanvasFxTheme(view.sliderTheme) && view.fxIntensity > 0) {
          paintCanvasFrame(clamped, nowMs(), isReducedMotion() ? 0 : 0.016)
          if (view.fxCtx) ensureLoop()
        }
        return
      }
      // Commit text, tick state and ARIA synchronously, before the first frame.
      if (!dragState) renderSliderFrame(aState.x, indexFromPct(clamped))
      ensureLoop()
    }

    view.syncMotion = () => {
      if (!view.sliderVisible) return
      cancelSliderFrame()
      view.snapping = false
      animateTo(view.animState.target, true)
      flushPendingCommit()
    }

    const commitEffortIndex = (targetIdx, deferUntilSettled = false) => {
      const efforts = view.efforts
      const targetModel = getSliderTargetModel()
      if (efforts.length < 2 || !targetModel) return
      const clampedIdx = Math.max(0, Math.min(efforts.length - 1, targetIdx))
      const level = efforts[clampedIdx]
      if (!level) return
      const snappedPct = clampedIdx / (efforts.length - 1)

      if (!isSameModel(targetModel, view.activeModel)) {
        // Previewed non-active model: remember dialed effort immediately & update slider in-place
        const key = getModelKey(targetModel)
        view.kbEffortByModel.set(key, level.id)
        saveEffortMemory(win?.localStorage, targetModel.providerId, targetModel.modelId, level.id)
        view.snapping = false
        animateTo(snappedPct, false)
        return
      }

      const needsGlide = deferUntilSettled && !isReducedMotion()
        && typeof requestAnimationFrame === 'function'
        && Math.abs(view.animState.x - snappedPct) > 0.004

      // Clear any prior keyboard-previewed effort for the active model now that it is explicitly committed
      view.kbEffortByModel.delete(getModelKey(targetModel))

      view.pendingCommit = {
        providerId: targetModel.providerId,
        modelId: targetModel.modelId,
        effortId: level.id,
      }
      // Keep trigger pill visually in sync immediately without flashing back to the previous tier (#593)
      try { syncTriggerDecoration(findComposerFromAnchor(anchorEl), view.snapshot) } catch { /* non-fatal */ }

      if (needsGlide) {
        // Let the auto-snap spring complete at 120fps with ZERO React/DOM interruption,
        // then flush `dirAccess.select()` on the exact landing frame (or immediately on menu close).
        view.snapping = true
        syncActiveRowBadge(clampedIdx)
        animateTo(snappedPct, false)
      } else {
        view.snapping = false
        syncActiveRowBadge(clampedIdx)
        animateTo(snappedPct, false)
        flushPendingCommit()
      }
    }

    // Window capture-phase drag listeners guarantee rock-solid 120fps tracking & release
    // even when pointer drifts outside the 28px track or Electron drops pointer capture.
    const dragHostWin = (win && typeof win.addEventListener === 'function')
      ? win
      : (typeof window !== 'undefined' && typeof window.addEventListener === 'function' ? window : null)
    let winDragListenersAttached = false

    const handleDragMove = (ev) => {
      if (!dragState || dragState.pointerId !== ev.pointerId) return
      if (!dragState.touch && typeof ev.buttons === 'number' && ev.buttons === 0) {
        finishDrag(ev)
        return
      }
      if (typeof ev.stopPropagation === 'function') ev.stopPropagation()
      dragState.clientX = ev.clientX
      if (!dragState.direct && Math.abs(ev.clientX - dragState.startClientX) >= 3) {
        dragState.direct = true
      }
      // Suspend menu backdrop-filter ONLY once pointer actually drags (>= 3px),
      // avoiding full-popover blur flicker on stationary effort-tick clicks (#593).
      if (!dragState.menuBlurSuspended && Math.abs(ev.clientX - dragState.startClientX) >= 3) {
        dragState.menuBlurSuspended = true
        if (menu && typeof menu.setAttribute === 'function') menu.setAttribute('data-op-mp-dragging', '1')
      }
      const p = Math.max(0, Math.min(1, (dragState.clientX - dragState.left - 14) / dragState.usable))
      dragState.lastIdx = indexFromPct(p)
      animateTo(p)
    }

    const detachDragListeners = () => {
      if (!winDragListenersAttached || !dragHostWin) return
      winDragListenersAttached = false
      try {
        dragHostWin.removeEventListener('pointermove', handleDragMove, true)
        dragHostWin.removeEventListener('pointerup', finishDrag, true)
        dragHostWin.removeEventListener('pointercancel', finishDrag, true)
      } catch { /* ignore */ }
    }
    view.detachDragListeners = detachDragListeners

    const attachDragListeners = () => {
      if (winDragListenersAttached || !dragHostWin) return
      winDragListenersAttached = true
      try {
        dragHostWin.addEventListener('pointermove', handleDragMove, true)
        dragHostWin.addEventListener('pointerup', finishDrag, true)
        dragHostWin.addEventListener('pointercancel', finishDrag, true)
      } catch { /* ignore */ }
    }

    function finishDrag(ev) {
      if (!dragState) return
      if (ev && typeof ev.pointerId === 'number' && dragState.pointerId !== ev.pointerId) return
      if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation()
      const cx = ev && typeof ev.clientX === 'number' ? ev.clientX : dragState.clientX
      const p = Math.max(0, Math.min(1, (cx - dragState.left - 14) / dragState.usable))
      const finalIdx = indexFromPct(p)
      const pid = dragState.pointerId
      dragState = null
      detachDragListeners()
      effSection.removeAttribute('data-dragging')
      track.removeAttribute('data-dragging')
      if (menu && typeof menu.removeAttribute === 'function') menu.removeAttribute('data-op-mp-dragging')
      view.starLastPaintAt = 0
      try { track.releasePointerCapture(pid) } catch { /* ignore */ }
      commitEffortIndex(finalIdx, true)
    }

    track.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return
      if (view.efforts.length < 2) return
      ev.preventDefault()
      ev.stopPropagation()
      // Cancel any in-flight deferred snap commit if user grabs the slider again
      view.snapping = false
      view.pendingCommit = null
      try { track.setPointerCapture(ev.pointerId) } catch { /* ignore */ }
      // Measure track rect ONCE on pointerdown — ZERO layout reads during drag or snap!
      const rect = track.getBoundingClientRect()
      if (rect && rect.width > 40) {
        view.cachedTrackW = Math.round(rect.width)
        if (rect.height > 10) view.cachedTrackH = Math.round(rect.height)
      }
      const usable = Math.max(1, (rect ? rect.width : view.cachedTrackW) - 28)
      const left = rect ? rect.left : 0
      const p = Math.max(0, Math.min(1, (ev.clientX - left - 14) / usable))
      const grabbedThumb = Math.abs(p - view.animState.x) * usable <= 18
      dragState = {
        pointerId: ev.pointerId,
        left,
        usable,
        startClientX: ev.clientX,
        clientX: ev.clientX,
        direct: grabbedThumb,
        menuBlurSuspended: false,
        lastIdx: indexFromPct(p),
        touch: ev.pointerType !== 'mouse',
      }
      effSection.setAttribute('data-dragging', '1')
      track.setAttribute('data-dragging', '1')
      attachDragListeners()
      if (grabbedThumb) {
        view.animState.x = p
        view.animState.v = 0
        view.animState.target = p
        renderSliderFrame(p, indexFromPct(p), nowMs())
        ensureLoop()
      } else {
        animateTo(p, false)
      }
    })

    // Prevent DSH 0.3.0 ModelSelect onBlur from closing the portaled menu when dragging the slider track
    track.addEventListener('mousedown', (ev) => {
      ev.preventDefault()
    })
    track.addEventListener('pointermove', (ev) => {
      if (!winDragListenersAttached) handleDragMove(ev)
    })
    track.addEventListener('pointerup', (ev) => {
      if (!winDragListenersAttached) finishDrag(ev)
    })
    track.addEventListener('pointercancel', (ev) => {
      if (!winDragListenersAttached) finishDrag(ev)
    })
    track.addEventListener('lostpointercapture', (ev) => {
      if (dragState && !winDragListenersAttached) finishDrag(ev)
    })
    track.addEventListener('click', (ev) => {
      ev.stopPropagation()
    })
    track.addEventListener('keydown', (ev) => {
      if (handlePickerKeyDown(ev, 'track')) return
      if (view.efforts.length < 2) return
      const curIdx = indexFromPct(view.animState.target)
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') {
        handledKeyEvents.add(ev)
        ev.preventDefault()
        ev.stopPropagation()
        commitEffortIndex(mpStepEffortIndex(curIdx, 1, view.efforts.length))
      } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') {
        handledKeyEvents.add(ev)
        ev.preventDefault()
        ev.stopPropagation()
        commitEffortIndex(mpStepEffortIndex(curIdx, -1, view.efforts.length))
      } else if (ev.key === 'Home') {
        handledKeyEvents.add(ev)
        ev.preventDefault()
        ev.stopPropagation()
        commitEffortIndex(0)
      } else if (ev.key === 'End') {
        handledKeyEvents.add(ev)
        ev.preventDefault()
        ev.stopPropagation()
        commitEffortIndex(view.efforts.length - 1)
      }
    })

    view.syncKeyboardHighlight = ({ scroll = false, syncSlider = true, focusRow = false } = {}) => {
      let highlightedEntry = null
      for (const [rowKey, entry] of view.rowEntries.entries()) {
        const isKb = Boolean(view.kbKey && rowKey === view.kbKey)
        if (isKb) {
          highlightedEntry = entry
          if (entry.rowBtn.getAttribute('data-op-mp-kb') !== '1') {
            entry.rowBtn.setAttribute('data-op-mp-kb', '1')
          }
        } else if (entry.rowBtn.getAttribute('data-op-mp-kb') !== null) {
          entry.rowBtn.removeAttribute('data-op-mp-kb')
        }
      }
      if (highlightedEntry && highlightedEntry.rowBtn) {
        const optId = highlightedEntry.rowBtn.getAttribute('id')
        if (optId && searchInput) searchInput.setAttribute('aria-activedescendant', optId)
        if (scroll && typeof highlightedEntry.rowBtn.scrollIntoView === 'function') {
          lastKbScrollAt = Date.now()
          try { highlightedEntry.rowBtn.scrollIntoView({ block: 'nearest' }) } catch { /* ignore */ }
        }
        if (focusRow && typeof highlightedEntry.rowBtn.focus === 'function') {
          try { highlightedEntry.rowBtn.focus({ preventScroll: true }) } catch {
            try { highlightedEntry.rowBtn.focus() } catch { /* ignore */ }
          }
        }
      } else if (searchInput) {
        searchInput.removeAttribute('aria-activedescendant')
      }
      if (syncSlider) {
        const targetModel = getSliderTargetModel()
        const targetEffort = resolveEffortForModel(targetModel)
        view.syncSliderInPlace(
          targetModel,
          targetModel ? targetModel.efforts : [],
          targetEffort.index,
          detectExternalEffortSlider(doc),
        )
      }
    }

    view.clearKeyboardHighlight = (restoreSlider = true) => {
      if (view.kbKey === null) return
      view.kbKey = null
      view.syncKeyboardHighlight({ scroll: false, syncSlider: restoreSlider })
    }

    view.moveKeyboardHighlight = (direction, { focusRow = false } = {}) => {
      const models = view.currentVisibleModels
      if (!models.length) return false
      const cols = view.viewMode === 'periodic' ? MP_PERIODIC_GRID_COLS : 1
      let curIdx = -1
      const hi = getHighlightedEntry()
      if (hi) {
        curIdx = hi.index
      } else if (view.activeModel) {
        curIdx = models.findIndex((m) => isSameModel(m, view.activeModel))
      }
      const nextIdx = mpStepGridIndex(curIdx, direction, models.length, cols)
      if (nextIdx < 0 || nextIdx >= models.length) return false
      view.kbKey = getModelKey(models[nextIdx])
      view.syncKeyboardHighlight({ scroll: true, syncSlider: true, focusRow })
      return true
    }

    view.stepEffortByKeyboard = (deltaOrEdge) => {
      if (!view.sliderVisible || view.efforts.length < 2) return false
      const curIdx = indexFromPct(view.animState.target)
      let nextIdx = curIdx
      if (deltaOrEdge === 'start') nextIdx = 0
      else if (deltaOrEdge === 'end') nextIdx = view.efforts.length - 1
      else nextIdx = mpStepEffortIndex(curIdx, deltaOrEdge, view.efforts.length)
      commitEffortIndex(nextIdx, false)
      return true
    }

    view.stepProviderByKeyboard = (delta) => {
      if (view.providerPillEls.length <= 1) return false
      const cur = view.providerPillEls.findIndex((entry) => entry.id === activeProviderFilter)
      const next = mpStepIndex(cur >= 0 ? cur : 0, delta, view.providerPillEls.length, { wrap: true })
      if (next < 0) return false
      const target = view.providerPillEls[next]
      activeProviderFilter = target.id
      writeModelProviderPreference(win?.localStorage, activeProviderFilter)
      view.syncProviderPills()
      view.populateModelList()
      if (view.currentVisibleModels.length > 0) {
        const activeInList = view.activeModel
          ? view.currentVisibleModels.find((m) => isSameModel(m, view.activeModel))
          : null
        view.kbKey = getModelKey(activeInList || view.currentVisibleModels[0])
        view.syncKeyboardHighlight({ scroll: true, syncSlider: true })
      } else {
        view.clearKeyboardHighlight(true)
      }
      return true
    }

    view.cycleFocus = (delta, fromEl = null) => {
      const stops = []
      if (view.searchInput) stops.push(view.searchInput)
      if (view.tabs && view.tabs.style.display !== 'none' && view.providerPillEls.length > 1) {
        const activePill = view.providerPillEls.find((p) => p.id === activeProviderFilter) || view.providerPillEls[0]
        if (activePill?.btn) stops.push(activePill.btn)
      }
      if (view.currentVisibleModels.length > 0) {
        const hi = getHighlightedEntry()
        const targetItem = hi?.item
          || (view.activeModel && view.currentVisibleModels.find((m) => isSameModel(m, view.activeModel)))
          || view.currentVisibleModels[0]
        const rowEntry = targetItem ? view.rowEntries.get(getModelKey(targetItem)) : null
        if (rowEntry?.rowBtn) stops.push(rowEntry.rowBtn)
      }
      if (view.sliderVisible && view.track) stops.push(view.track)
      if (view.teamRow && view.teamRow.style.display !== 'none' && view.teamSwitch && !view.teamSwitch.disabled) {
        stops.push(view.teamSwitch)
      }
      if (!stops.length) return false
      const currentEl = fromEl || doc?.activeElement || null
      let curIdx = stops.indexOf(currentEl)
      if (curIdx < 0 && currentEl && view.list?.contains?.(currentEl)) {
        curIdx = stops.findIndex((s) => view.list.contains(s))
      }
      const nextIdx = mpStepIndex(curIdx, delta, stops.length, { wrap: true })
      const nextEl = stops[nextIdx]
      if (nextEl && typeof nextEl.focus === 'function') {
        try { nextEl.focus({ preventScroll: true }) } catch {
          try { nextEl.focus() } catch { /* ignore */ }
        }
        if (nextEl.classList?.contains?.('op-mp-row')) {
          const pId = nextEl.getAttribute('data-provider') || ''
          const mId = nextEl.getAttribute('data-model') || ''
          if (mId && view.kbKey === null) {
            view.kbKey = `${pId}\0${mId}`
            view.syncKeyboardHighlight({ scroll: true, syncSlider: true })
          }
        }
        return true
      }
      return false
    }

    view.confirmHighlightedModel = () => {
      const hi = getHighlightedEntry()
      const targetItem = hi?.item
        || (searchQuery && view.currentVisibleModels.length > 0 ? view.currentVisibleModels[0] : null)
        || view.activeModel
        || view.currentVisibleModels[0]
        || null
      if (!targetItem) {
        closePicker({ returnFocus: true })
        return false
      }
      const key = getModelKey(targetItem)
      const hasDialedEffort = view.kbEffortByModel.has(key)
      const dialedEffortId = hasDialedEffort ? view.kbEffortByModel.get(key) : undefined
      if (isSameModel(targetItem, view.activeModel)) {
        flushPendingCommit()
        if (dialedEffortId !== undefined) {
          view.selectModelItem(targetItem, dialedEffortId)
        }
      } else {
        view.selectModelItem(targetItem, dialedEffortId)
      }
      closePicker({ returnFocus: true })
      return true
    }

    view.focusPickerForKeyboard = () => {
      const models = view.currentVisibleModels
      if (models.length > 0) {
        const activeInList = view.activeModel
          ? models.find((m) => isSameModel(m, view.activeModel))
          : null
        view.kbKey = getModelKey(activeInList || models[0])
        view.syncKeyboardHighlight({ scroll: true, syncSlider: true })
      }
      const focusTarget = view.searchInput || view.rowEntries.get(view.kbKey)?.rowBtn || null
      if (focusTarget && typeof focusTarget.focus === 'function') {
        try { focusTarget.focus({ preventScroll: true }) } catch {
          try { focusTarget.focus() } catch { /* ignore */ }
        }
        if (typeof queueMicrotask === 'function') {
          queueMicrotask(() => {
            if (disposed || activeMenu !== menu || !panelRoot || !panelRoot.contains?.(focusTarget)) return
            if (doc?.activeElement !== focusTarget) {
              try { focusTarget.focus({ preventScroll: true }) } catch {
                try { focusTarget.focus() } catch { /* ignore */ }
              }
            }
          })
        }
      }
    }

    view.syncProviderPills = () => {
      for (let i = 0; i < view.providerPillEls.length; i += 1) {
        const active = view.providerPillEls[i].id === activeProviderFilter
        view.providerPillEls[i].btn.setAttribute('aria-selected', active ? 'true' : 'false')
        view.providerPillEls[i].btn.setAttribute('data-active', active ? '1' : '0')
        // Keep provider tabs keyboard-navigable without adding every provider
        // to the page tab order.  This mirrors native tablist roving focus and
        // prevents Arrow navigation from falling through to the host menu.
        view.providerPillEls[i].btn.setAttribute('tabindex', active ? '0' : '-1')
      }
    }

    view.selectModelItem = (item, explicitEffortId = undefined) => {
      if (!item) return
      view.kbEffortByModel.delete(getModelKey(item))
      const isSelected = view.activeModel
        ? (item.providerId === view.activeModel.providerId && item.modelId === view.activeModel.modelId)
        : item.selected
      const nextEffortId = explicitEffortId !== undefined
        ? explicitEffortId
        : resolveRememberedEffort(
          loadEffortMemory(win?.localStorage),
          item,
          view.activeEffortInfo.level?.id,
        )
      if (isSelected && (explicitEffortId === undefined || explicitEffortId === view.activeEffortInfo.level?.id)) {
        return
      }
      // Cancel any pending effort-only snap commit from the previous model
      view.snapping = false
      view.pendingCommit = null
      const nextKey = `${item.providerId}\0${item.modelId}`
      pendingModelKey = nextKey
      pendingEffortId = nextEffortId || null
      pendingSetAt = Date.now()
      renderPanel(menu, view.snapshot, detectExternalEffortSlider(doc), true)
      const payload = {
        provider: item.providerId,
        model: item.modelId,
      }
      if (nextEffortId !== undefined) payload.reasoningEffort = nextEffortId
      void submitSelection(payload, { rememberEffort: explicitEffortId !== undefined })
    }

    view.syncSelectedRowInPlace = (activeModel, activeEffortInfo) => {
      const selectedKey = activeModel ? `${activeModel.providerId}\0${activeModel.modelId}` : ''
      view.activeRowBadge = null
      for (const [rowKey, entry] of view.rowEntries.entries()) {
        const isSelected = Boolean(selectedKey && rowKey === selectedKey)
        const selectedStr = isSelected ? 'true' : 'false'
        if (entry.rowBtn.getAttribute('aria-checked') !== selectedStr) {
          entry.rowBtn.setAttribute('aria-checked', selectedStr)
        }
        if (entry.rowBtn.getAttribute('data-selected') !== selectedStr) {
          entry.rowBtn.setAttribute('data-selected', selectedStr)
        }
        if (entry.glyph.getAttribute('data-selected') !== selectedStr) {
          entry.glyph.setAttribute('data-selected', selectedStr)
        }

        if (isSelected && entry.item.efforts.length > 0) {
          if (!entry.badge) {
            const badge = doc.createElement('span')
            badge.className = 'op-mp-row-effort'
            entry.labelWrap.appendChild(badge)
            entry.badge = badge
          }
          if (activeEffortInfo.level && !isOffEffortLevel(activeEffortInfo.level)) {
            const effTier = resolveEffortTierKey(
              activeEffortInfo.level,
              activeEffortInfo.index,
              entry.item.efforts.length
            )
            const effText = String(activeEffortInfo.level.name || activeEffortInfo.level.id)
            if (entry.badge.style.display !== '') entry.badge.style.display = ''
            if (entry.badge.getAttribute('data-tier') !== effTier) {
              entry.badge.setAttribute('data-tier', effTier)
            }
            if (entry.badge.textContent !== effText) {
              entry.badge.textContent = effText
            }
          } else {
            if (entry.badge.textContent !== '') entry.badge.textContent = ''
            if (entry.badge.style.display !== 'none') entry.badge.style.display = 'none'
          }
          view.activeRowBadge = entry.badge
        } else if (entry.badge) {
          if (entry.badge.parentNode) entry.badge.parentNode.removeChild(entry.badge)
          entry.badge = null
        }

        if (isSelected) {
          if (!entry.check) {
            const check = doc.createElement('span')
            check.className = 'op-mp-row-check'
            check.appendChild(createCheckSvgElement(doc))
            entry.rowBtn.appendChild(check)
            entry.check = check
          }
        } else if (entry.check) {
          if (entry.check.parentNode) entry.check.parentNode.removeChild(entry.check)
          entry.check = null
        }
      }
    }

    view.populateModelList = () => {
      const prevScroll = list.scrollTop || 0
      while (list.firstChild) list.removeChild(list.firstChild)
      view.activeRowBadge = null
      view.rowEntries.clear()
      const isPeriodic = readPeriodicModelPreference(win?.localStorage)
      view.viewMode = isPeriodic ? 'periodic' : 'list'
      list.setAttribute('data-view', view.viewMode)
      view.listRosterSig = JSON.stringify([view.lang || '', activeProviderFilter, searchQuery, view.viewMode]) + (view.rosterKey || '')

      const filtered = filterModels(view.flat, activeProviderFilter, searchQuery)
      const arrangedModels = isPeriodic ? periodicModelLayout(filtered) : filtered
      view.currentVisibleModels = arrangedModels
      const totalCount = view.flat.length
      if (view.countBadge) {
        view.countBadge.textContent = arrangedModels.length === totalCount
          ? String(totalCount)
          : `${arrangedModels.length} / ${totalCount}`
      }

      if (!arrangedModels.length) {
        view.kbKey = null
        if (searchInput) searchInput.removeAttribute('aria-activedescendant')
        const empty = doc.createElement('div')
        empty.className = 'op-mp-empty'
        const emptyText = doc.createElement('div')
        emptyText.className = 'op-mp-empty-text'
        emptyText.textContent = view.t('mpSearchEmpty')
        empty.appendChild(emptyText)
        if (activeProviderFilter !== '__all__') {
          const allBtn = doc.createElement('button')
          allBtn.type = 'button'
          allBtn.className = 'op-mp-empty-action'
          allBtn.textContent = view.t('mpSearchShowAll')
          allBtn.addEventListener('click', (ev) => {
            ev.preventDefault()
            ev.stopPropagation()
            activeProviderFilter = '__all__'
            writeModelProviderPreference(win?.localStorage, '__all__')
            view.syncProviderPills()
            view.populateModelList()
            view.syncKeyboardHighlight({ scroll: false, syncSlider: true })
          })
          empty.appendChild(allBtn)
        }
        list.appendChild(empty)
        // Search/provider filtering changes the panel's height; recompute the
        // popover clamp immediately instead of leaving the old anchor position.
        if (activeMenu === menu) scheduleReposition(menu, activeTrigger)
        return
      }

      const showGroupTags = !isPeriodic && activeProviderFilter === '__all__' && view.providers.length > 1
      let lastProvider = ''
      let groupCount = 0
      let selectedRowEl = null

      for (let i = 0; i < arrangedModels.length; i += 1) {
        const item = arrangedModels[i]
        if (showGroupTags && item.providerId !== lastProvider) {
          lastProvider = item.providerId
          const groupHdr = doc.createElement('div')
          groupHdr.className = groupCount === 0 ? 'op-mp-provider-tag is-first' : 'op-mp-provider-tag'
          groupHdr.textContent = item.providerName
          list.appendChild(groupHdr)
          groupCount += 1
        }

        const rowKey = `${item.providerId}\0${item.modelId}`
        const isSelected = view.activeModel
          ? (item.providerId === view.activeModel.providerId && item.modelId === view.activeModel.modelId)
          : item.selected

        const rowBtn = doc.createElement('button')
        rowBtn.type = 'button'
        rowBtn.className = isPeriodic ? 'op-mp-row op-mp-tile' : 'op-mp-row'
        rowBtn.setAttribute('id', `op-mp-opt-${i}`)
        rowBtn.setAttribute('role', 'menuitemradio')
        rowBtn.setAttribute('aria-checked', isSelected ? 'true' : 'false')
        rowBtn.setAttribute('data-selected', isSelected ? 'true' : 'false')
        rowBtn.setAttribute('data-provider', item.providerId)
        rowBtn.setAttribute('data-model', item.modelId)
        if (view.kbKey && view.kbKey === rowKey) {
          rowBtn.setAttribute('data-op-mp-kb', '1')
        }

        const glyph = doc.createElement('span')
        glyph.className = 'op-mp-glyph op-mp-row-glyph'
        glyph.setAttribute('data-brand', item.brand)
        glyph.setAttribute('data-selected', isSelected ? 'true' : 'false')
        glyph.appendChild(createBrandSvgElement(doc, item.brand, 15))
        rowBtn.appendChild(glyph)

        const labelWrap = doc.createElement('span')
        labelWrap.className = 'op-mp-row-main'

        const nameSpan = doc.createElement('span')
        nameSpan.className = 'op-mp-row-name'
        nameSpan.textContent = item.modelName
        labelWrap.appendChild(nameSpan)

        let badge = null
        if (isSelected && item.efforts.length > 0) {
          badge = doc.createElement('span')
          badge.className = 'op-mp-row-effort'
          if (view.activeEffortInfo.level && !isOffEffortLevel(view.activeEffortInfo.level)) {
            const effTier = resolveEffortTierKey(
              view.activeEffortInfo.level,
              view.activeEffortInfo.index,
              item.efforts.length
            )
            badge.setAttribute('data-tier', effTier)
            badge.textContent = String(view.activeEffortInfo.level.name || view.activeEffortInfo.level.id)
          } else {
            badge.style.display = 'none'
          }
          labelWrap.appendChild(badge)
          view.activeRowBadge = badge
        }
        rowBtn.appendChild(labelWrap)

        let check = null
        if (isSelected) {
          selectedRowEl = rowBtn
          check = doc.createElement('span')
          check.className = 'op-mp-row-check'
          check.appendChild(createCheckSvgElement(doc))
          rowBtn.appendChild(check)
        }

        rowBtn.addEventListener('click', (ev) => {
          ev.preventDefault()
          ev.stopPropagation()
          view.kbKey = null
          view.syncKeyboardHighlight({ scroll: false, syncSlider: false })
          view.selectModelItem(item)
        })

        rowBtn.addEventListener('keydown', (ev) => {
          handlePickerKeyDown(ev, 'row')
        })

        rowBtn.addEventListener('mousemove', () => {
          if (view.kbKey !== null && Date.now() - lastKbScrollAt > 120) {
            view.clearKeyboardHighlight(true)
          }
        })

        rowBtn.addEventListener('pointerenter', (ev) => {
          if (ev && ev.pointerType === 'touch') return
          if (view.kbKey !== null && Date.now() - lastKbScrollAt > 120) {
            view.clearKeyboardHighlight(true)
          }
        })

        view.rowEntries.set(rowKey, {
          item,
          rowBtn,
          glyph,
          labelWrap,
          badge,
          check,
        })

        list.appendChild(rowBtn)
      }

      if (view.kbKey && !view.rowEntries.has(view.kbKey)) {
        view.kbKey = searchQuery ? getModelKey(arrangedModels[0]) : null
      }

      if (prevScroll > 0) {
        list.scrollTop = prevScroll
      } else if (!view.didInitialScroll && selectedRowEl && typeof selectedRowEl.scrollIntoView === 'function') {
        view.didInitialScroll = true
        const scrollSelected = () => {
          try { selectedRowEl.scrollIntoView({ block: 'nearest' }) } catch { /* ignore */ }
        }
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(scrollSelected)
        else scrollSelected()
      }
      // Keep the menu glued to the composer while the visible result count
      // changes, including live search input (not only directory snapshots).
      if (activeMenu === menu) scheduleReposition(menu, activeTrigger)
    }

    view.syncSliderInPlace = (activeModel, efforts, activeIdx, useExternalSlider) => {
      const show = !useExternalSlider && efforts.length >= 2
      const wasVisible = view.sliderVisible
      const prevTheme = view.sliderTheme
      const nextTheme = resolveSliderTheme(activeModel ? activeModel.brand : '')
      const nextIsCanvas = usesCanvasFxTheme(nextTheme)
      const ambientZero = resolveBridgeAmbientIntensity() <= 0
      view.sliderVisible = show
      view.efforts = efforts
      view.sliderTheme = nextTheme
      view.hasOffFirst = efforts.length > 0 && isOffEffortLevel(efforts[0])

      if (!show) {
        divider.style.display = 'none'
        effSection.style.display = 'none'
        stopLoop()
        return
      }

      if (divider.style.display !== '') divider.style.display = ''
      if (effSection.style.display !== '') effSection.style.display = ''
      if (effSection.getAttribute('data-theme') !== nextTheme) effSection.setAttribute('data-theme', nextTheme)
      const canvasAttr = nextIsCanvas ? '1' : '0'
      if (effSection.getAttribute('data-canvas-fx') !== canvasAttr) effSection.setAttribute('data-canvas-fx', canvasAttr)
      const maxStr = String(efforts.length - 1)
      if (track.getAttribute('aria-valuemax') !== maxStr) track.setAttribute('aria-valuemax', maxStr)
      if (!wasVisible) refreshTrackSize()

      // Trigger fresh theme sweep-in whenever switching brand themes
      const themeChanged = prevTheme !== nextTheme
      if (nextIsCanvas && (themeChanged || !wasVisible)) {
        view.fxAnimStart = nowMs()
        view.fxLastPaintAt = 0
        view.lastEnergyActive = null
      } else if (!nextIsCanvas && usesCanvasFxTheme(prevTheme)) {
        view.lastEnergyActive = null
        if (view.fxCtx) {
          try { view.fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height) } catch { /* ignore */ }
        }
      }

      // Rebuild/update tick dots ONLY when the effort list structure actually changes
      const nextEffortsKey = efforts.map((e) => `${e.id}:${e.name || ''}`).join('|')
      const effortsChanged = nextEffortsKey !== view.effortsKey
      if (effortsChanged) {
        view.effortsKey = nextEffortsKey
        if (view.tickEls.length !== efforts.length) {
          while (ticksLayer.firstChild) ticksLayer.removeChild(ticksLayer.firstChild)
          view.tickEls = []
          for (let k = 0; k < efforts.length; k += 1) {
            const tick = doc.createElement('span')
            tick.className = 'op-mp-tick'
            const tickPct = efforts.length > 1 ? k / (efforts.length - 1) : 0
            tick.style.left = `calc(14px + ${tickPct} * (100% - 28px))`
            ticksLayer.appendChild(tick)
            view.tickEls.push(tick)
          }
        }
        // Force fresh label/tick paint for the new model's effort names
        view.lastAppliedIdx = -1
      }

      const clampedIdx = activeIdx >= 0 ? Math.min(efforts.length - 1, activeIdx) : 0
      const targetPct = efforts.length > 1 ? clampedIdx / (efforts.length - 1) : 0
      const ambientChanged = ambientZero !== view.lastAmbientZero

      // Zero-flicker fast path (#593): when already mounted on the same theme/efforts/stop/ambient,
      // avoid resetting `lastAppliedIdx` or re-triggering label/attribute animations on confirmation scans.
      if (
        wasVisible
        && !themeChanged
        && !effortsChanged
        && !ambientChanged
        && clampedIdx === view.lastAppliedIdx
        && Math.abs(view.animState.x - targetPct) < 0.0015
        && Math.abs(view.animState.v) < 0.02
      ) {
        syncActiveRowBadge(clampedIdx)
        return
      }

      // Smoothly glide when switching models/efforts while already visible; jump only on initial mount
      if (!wasVisible) {
        view.lastAppliedIdx = -1
        view.lastEnergyActive = null
        view.lastMaxActive = null
        view.lastUltraActive = null
        view.lastTier = ''
        animateTo(targetPct, true)
      } else {
        if (themeChanged || effortsChanged || ambientChanged) {
          view.lastAppliedIdx = -1
          view.lastMaxActive = null
          view.lastUltraActive = null
          view.lastTier = ''
        }
        if (Math.abs(view.animState.x - targetPct) < 0.0015 && Math.abs(view.animState.v) < 0.02) {
          animateTo(targetPct, true)
        } else {
          animateTo(targetPct, false)
        }
      }
    }

    searchInput.addEventListener('input', (ev) => {
      ev.stopPropagation()
      searchQuery = String(searchInput.value || '')
      searchClear.style.display = searchQuery ? '' : 'none'
      view.populateModelList()
      if (searchQuery && view.currentVisibleModels.length > 0) {
        view.kbKey = getModelKey(view.currentVisibleModels[0])
      } else {
        view.kbKey = null
      }
      view.syncKeyboardHighlight({ scroll: false, syncSlider: true })
    })

    bindPrismSearchKeys(searchInput, (ev) => {
      if (handlePickerKeyDown(ev, 'search')) return
      if (ev.key === 'Escape') return
      ev.stopPropagation()
    })

    searchClear.addEventListener('click', (ev) => {
      ev.preventDefault()
      ev.stopPropagation()
      searchQuery = ''
      searchInput.value = ''
      searchClear.style.display = 'none'
      view.kbKey = null
      view.populateModelList()
      view.syncKeyboardHighlight({ scroll: false, syncSlider: true })
      if (typeof searchInput.focus === 'function') searchInput.focus()
    })

    list.addEventListener('keydown', (ev) => {
      handlePickerKeyDown(ev, 'list')
    })

    panelRoot.addEventListener('keydown', (ev) => {
      handlePickerKeyDown(ev, 'panel')
    })

    panelView = view
    return view
  }

  const renderPanel = (menu, snapshot, useExternalSlider, force = false) => {
    const cfg = store.get()
    reconcilePendingWithSnapshot(snapshot)
    const flat = normalizeFlatWithCache(snapshot)
    if (!flat.length) return

    const rosterKey = buildRosterKey(flat)
    const nextSig = buildRenderSignature(
      cfg,
      rosterKey,
      snapshot,
      useExternalSlider,
      pendingModelKey,
      pendingEffortId,
      resolveBridgeAmbientIntensity()
    )
    if (!force && panelRoot && panelRoot.parentNode === menu && lastRenderSig === nextSig) {
      syncTeamRow(menu, panelView)
      return
    }
    lastRenderSig = nextSig

    const view = ensurePanelView(menu)
    const { t, locale } = createTranslator(cfg.language)
    const isZh = String(locale || '').toLowerCase().startsWith('zh')
    const activeModel = getCurrentModelEntry(flat, snapshot)
    const activeEffortInfo = resolveActiveEffort(activeModel, snapshot)

    const providers = []
    const seenProviders = new Set()
    for (let i = 0; i < flat.length; i += 1) {
      const m = flat[i]
      if (!seenProviders.has(m.providerId)) {
        seenProviders.add(m.providerId)
        providers.push({ id: m.providerId, name: m.providerName })
      }
    }
    if (activeProviderFilter !== '__all__' && !seenProviders.has(activeProviderFilter)) {
      activeProviderFilter = '__all__'
    }

    view.t = t
    view.lang = cfg.language
    view.rosterKey = rosterKey
    view.flat = flat
    view.providers = providers
    view.snapshot = snapshot
    view.activeModel = activeModel
    view.activeEffortInfo = activeEffortInfo

    // Sync localized labels in-place
    view.header.textContent = t('mpSectionModels')
    view.searchInput.setAttribute('placeholder', t('mpSearchPlaceholder'))
    view.searchInput.setAttribute('aria-label', t('mpSearchPlaceholder'))
    view.searchClear.setAttribute('aria-label', t('mpSearchClear'))
    view.list.setAttribute('aria-label', t('mpSectionModels'))
    view.effTitle.textContent = t('mpSectionEffort')
    view.track.setAttribute('aria-label', t('mpSectionEffort'))
    if (view.kbHint) {
      const hintText = isZh ? MP_KB_HINT_ZH : MP_KB_HINT_EN
      if (view.kbHint.textContent !== hintText) view.kbHint.textContent = hintText
    }

    // Sync provider pills only when provider list or language changes
    const nextProvSig = JSON.stringify([cfg.language, providers])
    if (nextProvSig !== view.providerSig) {
      view.providerSig = nextProvSig
      while (view.tabs.firstChild) view.tabs.removeChild(view.tabs.firstChild)
      view.providerPillEls = []
      if (providers.length > 1) {
        view.tabs.style.display = ''
        const addTab = (id, label) => {
          const btn = doc.createElement('button')
          btn.type = 'button'
          btn.className = 'op-mp-provider-pill'
          btn.setAttribute('role', 'tab')
          btn.setAttribute('data-provider-tab', id)
          btn.textContent = label
          const pulseListSwitch = () => {
            if (isReducedMotion() || !view.list || !view.list.classList) return
            try {
              if (listSwitchTimer) clearTimeout(listSwitchTimer)
              view.list.classList.remove('is-switching')
              void view.list.offsetWidth
              view.list.classList.add('is-switching')
              listSwitchTimer = setTimeout(() => {
                listSwitchTimer = 0
                try { view.list?.classList?.remove('is-switching') } catch { /* ignore */ }
              }, 190)
            } catch { /* ignore */ }
          }
          btn.addEventListener('click', (ev) => {
            ev.preventDefault()
            ev.stopPropagation()
            if (typeof btn.scrollIntoView === 'function') {
              try { btn.scrollIntoView({ behavior: isReducedMotion() ? 'instant' : 'smooth', block: 'nearest', inline: 'nearest' }) } catch { /* ignore */ }
            }
            if (activeProviderFilter === id) return
            activeProviderFilter = id
            writeModelProviderPreference(win?.localStorage, activeProviderFilter)
            view.syncProviderPills()
            view.populateModelList()
            view.syncKeyboardHighlight({ scroll: false, syncSlider: true })
            pulseListSwitch()
          })
          btn.addEventListener('keydown', (ev) => {
            const key = ev.key
            if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'Home' && key !== 'End') {
              handlePickerKeyDown(ev, 'tab')
              return
            }
            handledKeyEvents.add(ev)
            ev.preventDefault()
            ev.stopPropagation()
            const current = view.providerPillEls.findIndex((entry) => entry.btn === btn)
            if (current < 0 || view.providerPillEls.length === 0) return
            let next = current
            if (key === 'Home') next = 0
            else if (key === 'End') next = view.providerPillEls.length - 1
            else {
              const delta = key === 'ArrowRight' ? 1 : -1
              next = (current + delta + view.providerPillEls.length) % view.providerPillEls.length
            }
            const target = view.providerPillEls[next]
            activeProviderFilter = target.id
            writeModelProviderPreference(win?.localStorage, activeProviderFilter)
            view.syncProviderPills()
            view.populateModelList()
            view.syncKeyboardHighlight({ scroll: false, syncSlider: true })
            pulseListSwitch()
            if (target.btn && typeof target.btn.focus === 'function') {
              try { target.btn.focus({ preventScroll: true }) } catch { target.btn.focus() }
            }
          })
          view.tabs.appendChild(btn)
          view.providerPillEls.push({ id, btn })
        }
        addTab('__all__', t('mpFilterAll'))
        for (let p = 0; p < providers.length; p += 1) {
          addTab(providers[p].id, providers[p].name)
        }
        view.syncProviderScrollEdges()
        if (typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(() => {
            if (!disposed && view.tabs && view.tabs.isConnected) view.syncProviderScrollEdges()
          })
        }
      } else {
        view.tabs.style.display = 'none'
      }
    }
    view.syncProviderPills()

    // Rebuild model list ONLY when the roster / filter / search / language / viewMode actually changes.
    // Model-only & effort-only switches update rows IN-PLACE with zero DOM churn or flicker (#593)!
    const curViewMode = readPeriodicModelPreference(win?.localStorage) ? 'periodic' : 'list'
    const nextRosterViewSig = JSON.stringify([cfg.language, activeProviderFilter, searchQuery, curViewMode]) + rosterKey
    const nextListSig = JSON.stringify([cfg.language, activeModel?.providerId, activeModel?.modelId]) + rosterKey
    const rosterChanged = nextRosterViewSig !== view.listRosterSig || view.rowEntries.size === 0
    const listChanged = nextListSig !== view.listModelSig
    if (rosterChanged) {
      view.listModelSig = nextListSig
      view.populateModelList()
    } else if (listChanged) {
      view.listModelSig = nextListSig
      view.syncSelectedRowInPlace(activeModel, activeEffortInfo)
    } else {
      view.syncSelectedRowInPlace(activeModel, activeEffortInfo)
    }
    view.syncKeyboardHighlight({ scroll: false, syncSlider: false })

    // Update effort slider in-place (NEVER destroys stars or interrupts spring glide!)
    const sliderModel = view.getSliderTargetModel()
    const sliderEfforts = sliderModel ? sliderModel.efforts : []
    const sliderEffortInfo = view.resolveEffortForModel(sliderModel)
    view.syncSliderInPlace(sliderModel, sliderEfforts, sliderEffortInfo.index, useExternalSlider)

    const siblings = menu.children || []
    let hasVisibleSibling = false
    for (let i = 0; i < siblings.length; i += 1) {
      const sib = siblings[i]
      if (sib === panelRoot) continue
      if (sib.getAttribute && (sib.getAttribute('data-op-mp-hidden') === '1' || sib.getAttribute('aria-hidden') === 'true')) continue
      hasVisibleSibling = true
      break
    }
    syncTeamRow(menu, view)
    view.trailingSep.style.display = hasVisibleSibling ? '' : 'none'

    if (rosterChanged) {
      scheduleReposition(menu, activeTrigger)
    }
  }

  const scanMenu = () => {
    if (disposed) return
    // Zero main-thread scan overhead while user is actively dragging or auto-snapping the slider!
    if (activeMenu && isEnabled() && (dragState || (panelView && panelView.snapping))) {
      if (activeMenu.isConnected === false) detachMenu()
      return
    }
    const composer = findComposerFromAnchor(anchorEl)
    const snapshot = dirAccess.getSnapshot()

    try {
      syncTriggerDecoration(composer, snapshot)
    } catch { /* non-fatal */ }

    if (!isEnabled() || !composer) {
      nativeMenu = null
      detachMenu()
      return
    }

    let openSeat = null
    const seats = doc.querySelectorAll('button[aria-haspopup="menu"][aria-expanded="true"]')
    for (let i = 0; i < seats.length; i += 1) {
      if (composer.contains(seats[i])) {
        openSeat = seats[i]
        break
      }
    }
    if (!openSeat) {
      nativeMenu = null
      detachMenu()
      return
    }

    const menuId = openSeat.getAttribute('aria-controls')
    const menu = menuId ? doc.getElementById(menuId) : null
    if (!menu) {
      nativeMenu = null
      detachMenu()
      return
    }
    if (menu === nativeMenu) return
    nativeMenu = null

    const flat = flattenModelSnapshot(snapshot)
    // DSH opens the model list directly for an unset/removed model. Hiding
    // the already-focused native search can blur and dismiss the entire popup.
    // Also yield if a late directory resolves after the user started searching.
    const focused = doc.activeElement
    const editingNative = focused && menu.contains?.(focused) && !panelRoot?.contains(focused) &&
      focused.matches?.('input, [role="searchbox"]')
    const placeholder = /^(?:请?选择模型|(?:select|choose) (?:a )?model)(?:…|\.{3})?$/i
    const unassigned = placeholder.test((openSeat.textContent || '').trim()) ||
      placeholder.test((openSeat.getAttribute('aria-label') || '').trim())
    if (!flat.some(model => model.selected) || unassigned || editingNative) {
      yieldToNative(menu)
      if (!flat.length) dirAccess.load()
      return
    }

    const useExternalSlider = detectExternalEffortSlider(doc)
    const menuItems = menu.querySelectorAll('button[role="menuitem"]')

    if (activeMenu !== menu) {
      // Guard against duplicate bridge instances fighting over the same open menu
      if (menu.getAttribute('data-op-mp-enhanced') === '1') return
      // Never hijack DSH 0.3.0+ plugin `pane.kind === 'detail'` panes
      if (isPluginDetailPane(menu)) {
        detachMenu()
        return
      }
      let isModelPickerMenu = isDirectModelListPane(menu)
      if (!isModelPickerMenu) {
        for (let i = 0; i < menuItems.length; i += 1) {
          const lbl = firstSpanText(menuItems[i])
          if (isKnownLabel(lbl, MODEL_ROW_LABELS) || isKnownLabel(lbl, EFFORT_ROW_LABELS)) {
            isModelPickerMenu = true
            break
          }
        }
      }
      if (!isModelPickerMenu) {
        detachMenu()
        return
      }

      detachMenu()
      activeMenu = menu
      activeTrigger = openSeat
      setMenuOpenFlag(true)
      if (typeof menu.addEventListener === 'function') {
        try {
          menu.addEventListener('keydown', onMenuKeyDown)
          boundMenuForKeys = menu
        } catch { /* ignore */ }
      }
      if (openSeat && typeof openSeat.addEventListener === 'function') {
        try {
          openSeat.addEventListener('keydown', onTriggerKeyDown)
          boundTriggerForKeys = openSeat
        } catch { /* ignore */ }
      }
      savedMenuStyle = menu.style
        ? {
          top: menu.style.top || '',
          bottom: menu.style.bottom || '',
          maxHeight: menu.style.maxHeight || '',
        }
        : null
      // Resolve opening side synchronously BEFORE setting data-op-mp-enhanced="1" so menus opening below
      // the trigger start directly with op-pop-down instead of double-flashing op-pop-up -> op-pop-down.
      let initialSide = 'above'
      try {
        if (openSeat && typeof openSeat.getBoundingClientRect === 'function' && typeof menu.getBoundingClientRect === 'function') {
          const tr = openSeat.getBoundingClientRect()
          const mr = menu.getBoundingClientRect()
          if (tr && mr && tr.top > 0 && mr.height > 0 && mr.top >= tr.bottom - 4 && isCssAnchoredModelMenu(menu)) {
            initialSide = 'below'
          }
        }
      } catch { /* fallback above */ }
      menu.setAttribute('data-op-mp-side', initialSide)
      menu.setAttribute('data-op-mp-enhanced', '1')
      hideNativeMenuRows(menu, useExternalSlider)
      dirAccess.load()
    } else {
      // If user clicked a plugin option row that drilled into a `pane.kind === 'detail'` pane,
      // intercept silently during inline agent-team toggle, or yield cleanly for other detail panes.
      if (isPluginDetailPane(menu)) {
        if (pendingTeamToggle && pendingTeamToggle.menu === menu) {
          advancePendingTeamToggle(menu)
          return
        }
        detachMenu()
        return
      }
      activeTrigger = openSeat
      // Re-hide any native `模型` / `推理等级` / `智能体团队协作` rows DSH may re-mount on model switch!
      hideNativeMenuRows(menu, useExternalSlider)
      if (pendingTeamToggle && pendingTeamToggle.menu === menu && pendingTeamToggle.clickedSwitch) {
        clearPendingTeamToggle(menu)
        lastRenderSig = ''
      }
    }

    if (!dragState && !(panelView && panelView.snapping)) {
      renderPanel(menu, snapshot, useExternalSlider, false)
      if (pendingAutoFocusOnOpen && panelView) {
        pendingAutoFocusOnOpen = false
        if (autoFocusClearTimer) {
          try { clearTimeout(autoFocusClearTimer) } catch { /* ignore */ }
          autoFocusClearTimer = 0
        }
        panelView.focusPickerForKeyboard()
      }
      // Fail open if the host hides/detaches our mounted view after a portal
      // transition; never leave DSH with a blank model menu.
      if (panelRoot && panelRoot.getAttribute?.('aria-hidden') === 'true'
        && !modelPanelIsUsable(panelRoot, panelView?.list, win)) {
        yieldToNative(menu)
      }
    }
  }

  const scan = () => {
    try {
      scanMenu()
    } catch {
      // Menu construction can fail after native rows were hidden. Restore
      // their display, the host's original placement and the open-state flag.
      if (activeMenu) yieldToNative(activeMenu)
    }
  }

  const scheduleScan = () => {
    if (disposed || scanRaf) return
    if (typeof requestAnimationFrame === 'function') {
      scanRaf = requestAnimationFrame(() => {
        scanRaf = 0
        scan()
      })
    } else {
      scan()
    }
  }

  const isRelevantMenuNode = (node) => {
    if (!node || node.nodeType !== 1) return false
    if (typeof node.hasAttribute === 'function' && node.hasAttribute('data-model-menu')) return true
    const role = typeof node.getAttribute === 'function' ? node.getAttribute('role') : null
    if (role === 'menu' || role === 'group' || role === 'menuitem' || role === 'menuitemradio') return true
    if (node.childElementCount > 0 && typeof node.querySelector === 'function' && node.querySelector('[data-model-menu], [role="menu"], [role="group"]')) return true
    return false
  }

  let observing = false
  const isPickerEnabled = () => {
    const cfg = store.get()
    return Boolean(cfg.enabled && cfg.unifiedModelPicker)
  }
  const stopObserving = () => {
    if (observer && observing) {
      try { observer.disconnect() } catch { /* ignore */ }
      observing = false
    }
  }
  const startObserving = () => {
    if (disposed || observing || typeof MutationObserver !== 'function' || !doc || !doc.body) return
    try {
      if (!observer) {
        observer = new MutationObserver((mutations) => {
          if (disposed || scanRaf) return
          for (let i = 0; i < mutations.length; i += 1) {
            const m = mutations[i]
            if (panelRoot && m.target && panelRoot.contains(m.target)) continue
            if (m.type === 'attributes') {
              const attr = m.attributeName
              if (attr === 'aria-expanded' || attr === 'aria-controls') {
                const target = m.target
                if (!activeMenu && target?.nodeType === 1 && target.closest?.('[data-conversation-scroll]') && !target.closest?.('[data-composer-card], [data-composer-seat]')) {
                  continue
                }
                scheduleScan()
                return
              }
              if (attr === 'role' || attr === 'tabindex') {
                const target = m.target
                const isModelMenuTarget = Boolean(
                  target && (
                    target === activeMenu ||
                    (typeof target.hasAttribute === 'function' && target.hasAttribute('data-model-menu'))
                  )
                )
                if (isModelMenuTarget) {
                  scheduleScan()
                  return
                }
              }
              continue
            }
            if (m.type === 'childList') {
              if (activeMenu && (m.target === activeMenu || !activeMenu.isConnected)) {
                scheduleScan()
                return
              }
              if (!activeMenu && m.target?.nodeType === 1 && m.target.closest?.('[data-conversation-scroll]') && !m.target.closest?.('[data-composer-card], [data-composer-seat]')) {
                continue
              }
              for (let j = 0; j < m.addedNodes.length; j += 1) {
                if (isRelevantMenuNode(m.addedNodes[j])) {
                  scheduleScan()
                  return
                }
              }
              for (let j = 0; j < m.removedNodes.length; j += 1) {
                if (isRelevantMenuNode(m.removedNodes[j])) {
                  scheduleScan()
                  return
                }
              }
            }
          }
        })
      }
      observer.observe(doc.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['aria-expanded', 'aria-controls', 'role', 'tabindex'],
      })
      observing = true
    } catch { observer = null; observing = false }
  }

  const syncObserverMode = () => {
    if (disposed) return
    if (!isPickerEnabled()) {
      stopObserving()
      scheduleScan()
      return
    }
    startObserving()
    scheduleScan()
  }

  let reduced = isReducedMotion()
  const onMotionChange = () => {
    const next = isReducedMotion()
    if (disposed || next === reduced) return
    reduced = next
    panelView?.syncMotion()
  }
  motionMedia?.addEventListener?.('change', onMotionChange)
  const unsubStore = store.subscribe(() => {
    onMotionChange()
    syncObserverMode()
  })
  const unsubDir = dirAccess.subscribe(() => { if (isPickerEnabled()) scheduleScan() })

  const shortcutHost = (win && typeof win.addEventListener === 'function')
    ? win
    : (doc && typeof doc.addEventListener === 'function' ? doc : null)

  const elementMatchesClosest = (el, selector) => {
    if (!el || el.nodeType !== 1) return false
    if (typeof el.closest === 'function') {
      try { return Boolean(el.closest(selector)) } catch { /* ignore */ }
    }
    const tokens = String(selector || '').split(',').map((s) => s.trim()).filter(Boolean)
    let cur = el
    while (cur && cur.nodeType === 1) {
      for (let i = 0; i < tokens.length; i += 1) {
        const tok = tokens[i]
        if (tok.startsWith('#') && cur.getAttribute?.('id') === tok.slice(1)) return true
        if (tok.startsWith('.') && cur.classList?.contains?.(tok.slice(1))) return true
        const attrMatch = tok.match(/^\[([a-z0-9-]+)(?:="([^"]*)")?\]$/i)
        if (attrMatch) {
          const val = cur.getAttribute?.(attrMatch[1])
          if (attrMatch[2] === undefined ? val !== null && val !== undefined : val === attrMatch[2]) return true
        }
      }
      cur = cur.parentNode
    }
    return false
  }

  const isEditableNode = (el) => {
    if (!el || el.nodeType !== 1) return false
    const tag = String(el.tagName || '').toUpperCase()
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
    if (el.isContentEditable) return true
    if (typeof el.getAttribute === 'function') {
      const ce = el.getAttribute('contenteditable')
      if (ce === '' || ce === 'true') return true
    }
    return elementMatchesClosest(el, 'input, textarea, select, [contenteditable="true"], [contenteditable=""]')
  }

  const onGlobalShortcutKeyDown = (ev) => {
    if (disposed || !ev || typeof ev !== 'object') return
    if (!ev.altKey && !ev.ctrlKey && !ev.metaKey) return
    if (!isEnabled()) return
    const composer = findComposerFromAnchor(anchorEl)
    if (composer && (composer.isConnected === false || composer.closest?.('[hidden], [inert], [aria-hidden="true"]'))) return

    const focusEl = (ev.target && ev.target.nodeType === 1 ? ev.target : null)
      || (doc && doc.activeElement && doc.activeElement.nodeType === 1 ? doc.activeElement : null)
    const activeComposer = focusEl ? findComposerFromAnchor(focusEl) : null
    // In multi-pane layouts, yield if focus belongs to a different composer card
    if (activeComposer && composer && activeComposer !== composer) return

    const inOpenMenu = Boolean(
      activeMenu
      || (win && win.__dshPrismModelMenuOpen)
      || elementMatchesClosest(focusEl, '[data-model-menu], [data-trigger-menu], [data-menu-popup], [role="menu"], [role="listbox"]')
      || (doc && typeof doc.querySelector === 'function' && doc.querySelector('button[aria-haspopup="menu"][aria-expanded="true"]'))
    )
    const inModal = elementMatchesClosest(focusEl, '[role="dialog"], [aria-modal="true"], #dsh-prism-studio-host')
    const inTerminal = elementMatchesClosest(focusEl, '.xterm')
    const inComposer = Boolean(
      (composer && focusEl && composer.contains?.(focusEl))
      || elementMatchesClosest(focusEl, '[data-composer-card], [data-composer-seat]')
    )
    const inNonComposerEditable = !inComposer && isEditableNode(focusEl)

    const action = mpResolveGlobalShortcut(ev, {
      enabled: isEnabled(),
      inOpenMenu,
      inModal,
      inTerminal,
      inComposer,
      inNonComposerEditable,
    })
    if (!action) return

    const snapshot = dirAccess.getSnapshot()
    const flat = flattenModelSnapshot(snapshot)
    const activeModel = getCurrentModelEntry(flat, snapshot)
    const knownModelNames = flat.map((m) => m.modelName)
    const knownEffortNames = activeModel ? activeModel.efforts.map((e) => String(e.name || e.id || '')) : []
    const trigger = mpFindActiveModelTrigger(doc, composer, knownModelNames, knownEffortNames)
    if (!trigger || typeof trigger.click !== 'function') return

    if (typeof ev.preventDefault === 'function') ev.preventDefault()
    if (typeof ev.stopPropagation === 'function') ev.stopPropagation()

    pendingAutoFocusOnOpen = true
    if (autoFocusClearTimer) {
      try { clearTimeout(autoFocusClearTimer) } catch { /* ignore */ }
    }
    autoFocusClearTimer = setTimeout(() => {
      autoFocusClearTimer = 0
      pendingAutoFocusOnOpen = false
    }, 1200)

    try { trigger.click() } catch { /* ignore */ }
    scheduleScan()
  }

  if (shortcutHost) {
    try { shortcutHost.addEventListener('keydown', onGlobalShortcutKeyDown, false) } catch { /* ignore */ }
  }

  syncObserverMode()

  return {
    scan,
    dispose() {
      disposed = true
      pendingAutoFocusOnOpen = false
      if (autoFocusClearTimer) {
        try { clearTimeout(autoFocusClearTimer) } catch { /* ignore */ }
        autoFocusClearTimer = 0
      }
      if (shortcutHost && typeof shortcutHost.removeEventListener === 'function') {
        try { shortcutHost.removeEventListener('keydown', onGlobalShortcutKeyDown, false) } catch { /* ignore */ }
      }
      if (scanRaf && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(scanRaf)
        scanRaf = 0
      }
      if (dragRaf && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(dragRaf)
        dragRaf = 0
      }
      motionMedia?.removeEventListener?.('change', onMotionChange)
      try { unsubStore() } catch { /* ignore */ }
      try { unsubDir() } catch { /* ignore */ }
      stopObserving()
      observer = null
      nativeMenu = null
      detachMenu()
      restoreTrigger()
    },
  }
}

export function attachModelPickerController(ctx, React, store) {
  if (!React || typeof React.createElement !== 'function') return () => {}
  const h = React.createElement
  let mounted = false
  let disposed = false
  const disposers = []

  function registerWithScope(scope) {
    if (mounted || disposed) return true
    let slots = null
    let modelDirs = null
    try {
      slots = scope && scope.slots
      modelDirs = scope && scope.modelDirectories
    } catch {
      slots = null
      modelDirs = null
    }
    if (!slots || typeof slots.inject !== 'function' || typeof slots.register !== 'function') return false
    if (!modelDirs || typeof modelDirs.directoryFor !== 'function') return false

    mounted = true

    function ModelPickerAnchor(props) {
      const anchorRef = React.useRef(null)
      const sessionId = props && props.sessionId
      React.useEffect(() => {
        if (!sessionId || !anchorRef.current || typeof document === 'undefined') return undefined
        const dirAccess = createDirectoryAccess(scope, sessionId)
        const bridge = createSessionModelPickerBridge({
          doc: document,
          win: typeof window !== 'undefined' ? window : null,
          anchorEl: anchorRef.current,
          store,
          dirAccess,
        })
        return () => {
          bridge.dispose()
          dirAccess.dispose()
        }
      }, [sessionId])

      return h('span', {
        ref: anchorRef,
        hidden: true,
        'aria-hidden': 'true',
        'data-op-mp-anchor': '1',
      })
    }

    try {
      const disposeSlot = slots.inject('conversation.input.right', () => slots.register({
        name: 'conversation.input.right',
        id: 'dsh-prism-model-picker',
        order: 38,
        label: () => createTranslator(store.get().language).t('mpSlotLabel'),
        inject: (sessionId) => ({ sessionId }),
      }, ModelPickerAnchor))
      if (typeof disposeSlot === 'function') disposers.push(disposeSlot)
      else if (disposeSlot && typeof disposeSlot.dispose === 'function') disposers.push(() => disposeSlot.dispose())
      return true
    } catch {
      mounted = false
      return false
    }
  }

  try {
    if (!registerWithScope(ctx) && ctx && typeof ctx.inject === 'function') {
      const disposeInject = ctx.inject(['slots', 'modelDirectories'], (child) => {
        try { registerWithScope(child) } catch { /* fail-open */ }
      })
      if (typeof disposeInject === 'function') disposers.push(disposeInject)
      else if (disposeInject && typeof disposeInject.dispose === 'function') disposers.push(() => disposeInject.dispose())
    }
  } catch {
    // Non-fatal: fail-open, stock DSH model menu remains intact.
  }

  return () => {
    disposed = true
    while (disposers.length > 0) {
      const fn = disposers.pop()
      try { if (typeof fn === 'function') fn() } catch { /* ignore */ }
    }
  }
}
