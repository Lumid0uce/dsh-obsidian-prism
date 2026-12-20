import { createTranslator } from '../shared/i18n.js'

// Metadata only: never mount dormant tabs (some of them access the wallpaper library).
const DOCK_INDEX = {
  appearance: 'lblPalette lblLightPreset lblAccentTone lblNativeSkin lblGlassSurfaces lblBubbleStyle lblCornerStyle lblChatFont lblCodeFont lblCodeLigatures lblCjkReading lblLanguage',
  wallpaper: 'secWallpaper lblWallpaperEnabled lblWallpaperMica lblWallpaperOpacity lblWallpaperBlur lblWallpaperScrim lblWallpaperConvOverlay',
  motion: 'lblMotionLevel lblStreamFade lblRippleMode lblPrismRim lblSmoothCaret lblSpringMotion lblBatterySaver',
  workbench: 'lblUnifiedModelPicker lblOverviewCardMode lblContextTools turnOutline readingReturn lblCodeFold lblStudioComposer lblComposerDrafts lblContextGuard lblContextGuardThreshold lblTelemetryOrder lblHideTelemetrySpeed lblHideTelemetryLatency lblHideTelemetryCache lblMiddleAutoscroll lblStrictInputFocus',
  companions: 'lblVialEnabled lblCapsuleSkin lblVialCeiling lblMascot',
  system: 'dockPlace lblConflictMode lblCustomCss shortcutPanelLabel shortcutToggleLabel secConfig secAbout',
}
const DOCK_TERMS = {
  shortcutPanelLabel: '改键 热键 快捷键 按键 面板 rebind keybind hotkey shortcut panel',
  shortcutToggleLabel: '改键 主题切换 rebind hotkey shortcut theme',
  lblContextGuardThreshold: '阈值 75 85 90 压缩 compact threshold',
  lblTelemetryOrder: '统计 排序 顺序 缓存 速度 延迟 cache speed latency sort',
  turnOutline: '导航 跳转 搜索 outline navigation',
  lblHideTelemetryCache: '缓存命中率 cache hit',
  dockPlace: '停靠 宽度 侧边位置 靠右 resize position docking',
  secConfig: '导出 导入 备份 重置 import export reset',
}
export function prismSettingIndex(tabs) {
  const zh = createTranslator('zh-CN').t
  const en = createTranslator('en').t
  return tabs.flatMap(({ id, labelKey }) => DOCK_INDEX[id].split(' ').map(key => ({
    key, tab: id, labelKey,
    terms: [zh(key), en(key), zh(labelKey), en(labelKey), DOCK_TERMS[key]].join(' ').toLowerCase(),
  })))
}

export function prismSettingsSearch(index, query) {
  const terms = query.trim().toLowerCase().split(/\s+/)
  return index.filter(entry => terms.every(term => entry.terms.includes(term)))
}

export function effectivePrismKey(field, raw) {
  const key = String(raw || '').toLowerCase().replace(/\s+/g, '')
  if (field !== 'toggleShortcut' || key !== 'ctrl+alt+x' || typeof document === 'undefined') return key
  const html = document.documentElement
  return html?.getAttribute('data-cyrene') === 'on' || html?.getAttribute('data-dsh-prism-ext-theme') === '1'
    ? 'ctrl+alt+shift+x' : key
}

// matchCombo uses the final key and the presence of each modifier, not their
// order. Compare the same way without rewriting the user's stored shortcuts.
function prismBindingIdentity(combo) {
  const parts = combo.split('+').filter(Boolean)
  const modifiers = ['ctrl', 'alt', 'shift', 'meta'].filter(mod => parts.includes(mod))
  return [...modifiers, parts.at(-1)].join('+')
}

export function prismBindingProblem(field, raw, cfg) {
  const other = field === 'panelShortcut' ? 'toggleShortcut' : 'panelShortcut'
  const value = effectivePrismKey(field, raw)
  if (prismBindingIdentity(value) === prismBindingIdentity(effectivePrismKey(other, cfg[other]))) return 'shortcutConflict'
  if (value !== String(raw).toLowerCase() || value === 'ctrl+alt+x' && effectivePrismKey('toggleShortcut', raw) !== value) return 'shortcutInvalid'
  return ''
}

export function dockPlacement(width, available, height, occupied) {
  const size = Math.min(560, Math.round(width), Math.floor(available * 0.44))
  return occupied || available < 980 || size < 400 || height < 460 ? 0 : size
}
