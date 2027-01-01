/**
 * Reactive preference store + `<html>` data-attribute synchronization.
 * Respects `?prism=off` URL escape hatch and exposes clean teardown.
 */
import { DEFAULT_CONFIG, STORAGE_KEY, normalizeConfig } from '../shared/config-schema.js'

const HTML_ATTRS = [
  'data-dsh-prism',
  'data-dsh-prism-boot',
  'data-dsh-prism-palette',
  'data-dsh-prism-borealis',
  'data-dsh-prism-light',
  'data-dsh-prism-accent',
  'data-dsh-prism-corners',
  'data-dsh-prism-chat-font',
  'data-dsh-prism-font-size',
  'data-dsh-prism-font-weight',
  'data-dsh-prism-code-font',
  'data-dsh-prism-ligatures',
  'data-dsh-prism-glass',
  'data-dsh-prism-native-skin',
  'data-dsh-prism-perm-tone',
  'data-dsh-prism-bubble',
  'data-dsh-prism-spinner-tone',
  'data-dsh-prism-battery-saver',
  'data-dsh-prism-cjk',
  'data-dsh-prism-motion',
  'data-dsh-prism-ripple',
  'data-dsh-prism-rim',
  'data-dsh-prism-rim-intensity',
  'data-dsh-prism-rim-tone',
  'data-dsh-prism-camp',
  'data-dsh-prism-caret',
  'data-dsh-prism-spring',
  'data-dsh-prism-wallpaper',
  'data-dsh-prism-wallpaper-mica',
  'data-dsh-prism-wp-tint',
  'data-dsh-prism-wp-brand',
  'data-dsh-prism-wp-persona',
  'data-dsh-prism-wp-mono',
  'data-dsh-prism-wp-mood',
  'data-dsh-prism-wp-surface',
  'data-dsh-prism-wp-fit',
  'data-dsh-prism-wp-blur',
  'data-dsh-prism-wp-parallax',
  'data-dsh-prism-wp-grain',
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
  'data-dsh-prism-home-dash',
  'data-dsh-prism-hero-active',
  'data-dsh-prism-ov-push',
  'data-dsh-prism-calm-bg-jobs',
  'data-dsh-prism-ov-open',
  'data-dsh-prism-ov-animating',
  'data-dsh-prism-dock-open',
  'data-dsh-prism-dock-push',
  'data-dsh-prism-dock-anim',
  'data-dsh-prism-dock-resizing',
  'data-dsh-prism-overlay-scroll',
  'data-dsh-prism-ag-header',
  'data-dsh-prism-titlebar-blend',
  'data-dsh-prism-file-chips',
  'data-dsh-prism-flow-style',
  'data-dsh-prism-todo-mode',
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

const BLUR_MIGRATION_KEY = `${STORAGE_KEY}.sharpBlurV1`
const DOCK_RIGHT_MIGRATION_KEY = `${STORAGE_KEY}.dockRightV3`

export function loadStoredConfig() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    if (!raw) return { ...DEFAULT_CONFIG }
    const parsed = JSON.parse(raw)
    const cfg = normalizeConfig(parsed)
    let persisted = parsed
    // Profiles with wallpaperParallax (v1.2.12+) already use the sharp default.
    // A missing marker alone must not erase a deliberate 4px choice on first reload.
    if (parsed?.wallpaperBlur === 4 && !Object.hasOwn(parsed, 'wallpaperParallax')) {
      try {
        if (!localStorage.getItem(BLUR_MIGRATION_KEY)) {
          const next = { ...persisted, wallpaperBlur: DEFAULT_CONFIG.wallpaperBlur }
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
          persisted = next
          cfg.wallpaperBlur = DEFAULT_CONFIG.wallpaperBlur
          localStorage.setItem(BLUR_MIGRATION_KEY, '1')
        }
      } catch {
        // Readable storage can still reject writes. Keep the last readable settings.
      }
    }
    // Prism Dock v3 upgrades legacy saved `studioPlacement: 'center'` (pre-v1.2.18)
    // once to the Antigravity right-edge expanding dock. Subsequent deliberate
    // choices of `'center'` remain intact because the marker is already written.
    if (parsed?.studioPlacement === 'center' && !Object.hasOwn(parsed, 'studioPinned')) {
      try {
        if (!localStorage.getItem(DOCK_RIGHT_MIGRATION_KEY)) {
          const next = { ...persisted, studioPlacement: DEFAULT_CONFIG.studioPlacement, studioPinned: DEFAULT_CONFIG.studioPinned }
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
          persisted = next
          cfg.studioPlacement = DEFAULT_CONFIG.studioPlacement
          cfg.studioPinned = DEFAULT_CONFIG.studioPinned
          localStorage.setItem(DOCK_RIGHT_MIGRATION_KEY, '1')
        }
      } catch {
        // Keep readable settings when storage rejects writes.
      }
    }
    return cfg
  } catch {
    return { ...DEFAULT_CONFIG }
  }
}

export function saveStoredConfig(cfg) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg))
  } catch {
    return false
  }
  // The preferences are committed even if writing the legacy markers fails.
  try {
    if (!localStorage.getItem(BLUR_MIGRATION_KEY)) localStorage.setItem(BLUR_MIGRATION_KEY, '1')
    if (!localStorage.getItem(DOCK_RIGHT_MIGRATION_KEY)) localStorage.setItem(DOCK_RIGHT_MIGRATION_KEY, '1')
  } catch { /* advisory markers only */ }
  return true
}

function setAttrIfChanged(root, name, value) {
  if (root.getAttribute(name) !== value) root.setAttribute(name, value)
}

function removeAttrIfPresent(root, name) {
  if (root.hasAttribute(name)) root.removeAttribute(name)
}

export function syncHtmlAttributes(cfg) {
  const root = document.documentElement
  if (!root) return
  removeAttrIfPresent(root, 'data-dsh-prism-boot')
  const active = Boolean(cfg.enabled) && !isForceDisabledByUrl()
  setAttrIfChanged(root, 'data-dsh-prism', active ? 'on' : 'off')
  if (!active) {
    removeAttrIfPresent(root, 'data-dsh-prism-hero-active')
    removeAttrIfPresent(root, 'data-dsh-prism-todo-mode')
    removeAttrIfPresent(root, 'data-dsh-prism-font-size')
    removeAttrIfPresent(root, 'data-dsh-prism-font-weight')
    removeAttrIfPresent(root, 'data-dsh-prism-spinner-tone')
    removeAttrIfPresent(root, 'data-dsh-prism-rim-intensity')
    removeAttrIfPresent(root, 'data-dsh-prism-rim-tone')
    removeAttrIfPresent(root, 'data-dsh-prism-titlebar-blend')
    removeAttrIfPresent(root, 'data-dsh-prism-camp')
    return
  }
  setAttrIfChanged(root, 'data-dsh-prism-palette', cfg.palette)
  setAttrIfChanged(root, 'data-dsh-prism-borealis', cfg.borealisStudio || 'off')
  setAttrIfChanged(root, 'data-dsh-prism-light', cfg.lightPreset)
  setAttrIfChanged(root, 'data-dsh-prism-accent', cfg.accentTone)
  setAttrIfChanged(root, 'data-dsh-prism-corners', cfg.cornerStyle)
  setAttrIfChanged(root, 'data-dsh-prism-chat-font', cfg.chatFont)
  if (cfg.chatFontSize && cfg.chatFontSize !== 'default') {
    setAttrIfChanged(root, 'data-dsh-prism-font-size', cfg.chatFontSize)
  } else {
    removeAttrIfPresent(root, 'data-dsh-prism-font-size')
  }
  if (cfg.chatFontWeight && cfg.chatFontWeight !== 'default') {
    setAttrIfChanged(root, 'data-dsh-prism-font-weight', cfg.chatFontWeight)
  } else {
    removeAttrIfPresent(root, 'data-dsh-prism-font-weight')
  }
  setAttrIfChanged(root, 'data-dsh-prism-code-font', cfg.codeFont)
  setAttrIfChanged(root, 'data-dsh-prism-ligatures', cfg.codeLigatures ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-glass', cfg.glassSurfaces ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-native-skin', cfg.nativeSkin !== false ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-bubble', cfg.bubbleStyle || 'classic')
  setAttrIfChanged(root, 'data-dsh-prism-spinner-tone', cfg.spinnerTone || 'accent')
  setAttrIfChanged(root, 'data-dsh-prism-cjk', cfg.cjkReading ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-motion', cfg.motionLevel)
  setAttrIfChanged(root, 'data-dsh-prism-ripple', cfg.rippleMode)
  setAttrIfChanged(root, 'data-dsh-prism-rim', cfg.prismRim ? '1' : '0')
  if (cfg.prismRim) {
    setAttrIfChanged(root, 'data-dsh-prism-rim-intensity', cfg.prismRimIntensity || 'subtle')
    setAttrIfChanged(root, 'data-dsh-prism-rim-tone', cfg.prismRimTone || 'prism')
  } else {
    removeAttrIfPresent(root, 'data-dsh-prism-rim-intensity')
    removeAttrIfPresent(root, 'data-dsh-prism-rim-tone')
  }
  if (cfg.prismRimTone !== 'camp' && cfg.spinnerTone !== 'camp') {
    removeAttrIfPresent(root, 'data-dsh-prism-camp')
  }
  setAttrIfChanged(root, 'data-dsh-prism-caret', cfg.smoothCaret ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-spring', cfg.springMotion ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-wp-fit', cfg.wallpaperFit === 'contain' ? 'contain' : 'cover')
  setAttrIfChanged(root, 'data-dsh-prism-wp-parallax', cfg.wallpaperParallax !== false ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-mascot', cfg.mascot)
  setAttrIfChanged(root, 'data-dsh-prism-vial', cfg.vialEnabled ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-capsule', cfg.capsuleSkin !== false ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-stream-fade', cfg.streamFade ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-code-fold', cfg.codeFold ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-studio-composer', cfg.studioComposer ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-context-tools', cfg.contextTools !== false ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-model-picker', cfg.unifiedModelPicker ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-overview', cfg.overviewCardMode || 'auto')
  setAttrIfChanged(root, 'data-dsh-prism-home-dash', cfg.homeDashboardMode || 'antigravity')
  setAttrIfChanged(root, 'data-dsh-prism-ov-push', cfg.overviewLayoutPush !== false ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-calm-bg-jobs', cfg.calmBackgroundJobs !== false ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-overlay-scroll', cfg.overlayScrollbar !== false ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-ag-header', cfg.antigravityHeader !== false ? '1' : '0')
  if (cfg.titlebarIconBlend && cfg.titlebarIconBlend !== 'off') {
    setAttrIfChanged(root, 'data-dsh-prism-titlebar-blend', cfg.titlebarIconBlend)
  } else {
    removeAttrIfPresent(root, 'data-dsh-prism-titlebar-blend')
  }
  setAttrIfChanged(root, 'data-dsh-prism-file-chips', cfg.chatFileChips !== false ? '1' : '0')
  setAttrIfChanged(root, 'data-dsh-prism-flow-style', cfg.codexFlow !== false ? (cfg.thinkingFlowStyle || 'antigravity') : 'native')
  setAttrIfChanged(root, 'data-dsh-prism-todo-mode', cfg.todoDisplayMode === 'native' ? 'native' : 'antigravity')
  setAttrIfChanged(root, 'data-dsh-prism-conflict-mode', cfg.conflictMode || 'smart')
  setAttrIfChanged(root, 'data-dsh-prism-chrome', cfg.chromeMatch)
}

export function clearHtmlAttributes() {
  const root = document.documentElement
  if (!root) return
  for (const attr of HTML_ATTRS) {
    root.removeAttribute(attr)
  }
  try { root.style?.removeProperty?.('--op-studio-dock-w') } catch { /* ignore */ }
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

  const replace = (fullConfig, { requirePersistence = false } = {}) => {
    const next = normalizeConfig(fullConfig)
    if (!saveStoredConfig(next) && requirePersistence) return null
    state = next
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
