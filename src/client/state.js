/**
 * Reactive preference store + `<html>` data-attribute synchronization.
 * Respects `?prism=off` URL escape hatch and exposes clean teardown.
 */
import { DEFAULT_CONFIG, STORAGE_KEY, normalizeConfig } from '../shared/config-schema.js'

const HTML_ATTRS = [
  'data-dsh-prism',
  'data-dsh-prism-boot',
  'data-dsh-prism-palette',
  'data-dsh-prism-light',
  'data-dsh-prism-accent',
  'data-dsh-prism-corners',
  'data-dsh-prism-chat-font',
  'data-dsh-prism-code-font',
  'data-dsh-prism-ligatures',
  'data-dsh-prism-glass',
  'data-dsh-prism-native-skin',
  'data-dsh-prism-bubble',
  'data-dsh-prism-battery-saver',
  'data-dsh-prism-cjk',
  'data-dsh-prism-motion',
  'data-dsh-prism-ripple',
  'data-dsh-prism-rim',
  'data-dsh-prism-caret',
  'data-dsh-prism-spring',
  'data-dsh-prism-wallpaper',
  'data-dsh-prism-wallpaper-mica',
  'data-dsh-prism-admire',
  'data-dsh-prism-mascot',
  'data-dsh-prism-vial',
  'data-dsh-prism-capsule',
  'data-dsh-prism-stream-fade',
  'data-dsh-prism-code-fold',
  'data-dsh-prism-studio-composer',
  'data-dsh-prism-context-tools',
  'data-dsh-prism-model-picker',
  'data-dsh-prism-overview',
  'data-dsh-prism-conflict-mode',
  'data-dsh-prism-ext-theme',
  'data-dsh-prism-ext-theme-yield',
  'data-dsh-prism-ext-glass',
  'data-dsh-prism-ext-wallpaper',
  'data-dsh-prism-chrome',
]

export function isForceDisabledByUrl() {
  try {
    return typeof location !== 'undefined' && /([?&])prism=off(&|$)/.test(location.search)
  } catch {
    return false
  }
}

export function loadStoredConfig() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    if (!raw) return { ...DEFAULT_CONFIG }
    return normalizeConfig(JSON.parse(raw))
  } catch {
    return { ...DEFAULT_CONFIG }
  }
}

export function saveStoredConfig(cfg) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg))
    }
  } catch {
    // Storage quota or private mode: keep live state in memory.
  }
}

export function syncHtmlAttributes(cfg) {
  const root = document.documentElement
  if (!root) return
  root.removeAttribute('data-dsh-prism-boot')
  const active = Boolean(cfg.enabled) && !isForceDisabledByUrl()
  root.setAttribute('data-dsh-prism', active ? 'on' : 'off')
  if (!active) return
  root.setAttribute('data-dsh-prism-palette', cfg.palette)
  root.setAttribute('data-dsh-prism-light', cfg.lightPreset)
  root.setAttribute('data-dsh-prism-accent', cfg.accentTone)
  root.setAttribute('data-dsh-prism-corners', cfg.cornerStyle)
  root.setAttribute('data-dsh-prism-chat-font', cfg.chatFont)
  root.setAttribute('data-dsh-prism-code-font', cfg.codeFont)
  root.setAttribute('data-dsh-prism-ligatures', cfg.codeLigatures ? '1' : '0')
  root.setAttribute('data-dsh-prism-glass', cfg.glassSurfaces ? '1' : '0')
  root.setAttribute('data-dsh-prism-native-skin', cfg.nativeSkin !== false ? '1' : '0')
  root.setAttribute('data-dsh-prism-bubble', cfg.bubbleStyle || 'classic')
  root.setAttribute('data-dsh-prism-cjk', cfg.cjkReading ? '1' : '0')
  root.setAttribute('data-dsh-prism-motion', cfg.motionLevel)
  root.setAttribute('data-dsh-prism-ripple', cfg.rippleMode)
  root.setAttribute('data-dsh-prism-rim', cfg.prismRim ? '1' : '0')
  root.setAttribute('data-dsh-prism-caret', cfg.smoothCaret ? '1' : '0')
  root.setAttribute('data-dsh-prism-spring', cfg.springMotion ? '1' : '0')
  root.setAttribute('data-dsh-prism-mascot', cfg.mascot)
  root.setAttribute('data-dsh-prism-vial', cfg.vialEnabled ? '1' : '0')
  root.setAttribute('data-dsh-prism-capsule', cfg.capsuleSkin !== false ? '1' : '0')
  root.setAttribute('data-dsh-prism-stream-fade', cfg.streamFade ? '1' : '0')
  root.setAttribute('data-dsh-prism-code-fold', cfg.codeFold ? '1' : '0')
  root.setAttribute('data-dsh-prism-studio-composer', cfg.studioComposer ? '1' : '0')
  root.setAttribute('data-dsh-prism-context-tools', cfg.contextTools !== false ? '1' : '0')
  root.setAttribute('data-dsh-prism-model-picker', cfg.unifiedModelPicker ? '1' : '0')
  root.setAttribute('data-dsh-prism-overview', cfg.overviewCardMode || 'auto')
  root.setAttribute('data-dsh-prism-conflict-mode', cfg.conflictMode || 'smart')
  root.setAttribute('data-dsh-prism-chrome', cfg.chromeMatch)
}

export function clearHtmlAttributes() {
  const root = document.documentElement
  if (!root) return
  for (const attr of HTML_ATTRS) {
    root.removeAttribute(attr)
  }
}

export function createPrismStore() {
  let state = loadStoredConfig()
  const listeners = new Set()

  const get = () => state

  const notify = () => {
    for (const fn of listeners) {
      try {
        fn(state)
      } catch {
        // Isolate subscriber errors.
      }
    }
  }

  const update = (patch) => {
    const next = normalizeConfig({ ...state, ...(patch || {}) })
    state = next
    saveStoredConfig(state)
    syncHtmlAttributes(state)
    notify()
    return state
  }

  const replace = (fullConfig) => {
    state = normalizeConfig(fullConfig)
    saveStoredConfig(state)
    syncHtmlAttributes(state)
    notify()
    return state
  }

  const reset = () => replace(DEFAULT_CONFIG)

  const subscribe = (fn) => {
    listeners.add(fn)
    return () => listeners.delete(fn)
  }

  return { get, update, replace, reset, subscribe }
}
