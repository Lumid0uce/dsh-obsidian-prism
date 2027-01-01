/**
 * Prism Dock v3 — Shadow-DOM Swiss Optical Control Center (`Ctrl+Alt+O`) for `dsh-obsidian-prism`.
 *
 * Upgraded to match upstream Obsidian Prism's Prism Dock v3 architecture:
 *   - Two-column Swiss Optical shell (left icon navigation rail with active prism blade + scrollable stage)
 *   - Neutral graphite elevated segmented controls & monochrome precision sliders (Four Zeros restraint)
 *   - Live Optical Specimen preview card + visual palette & accent swatches
 *   - Saved Wallpaper Library gallery with 1-click switch and confirmed delete & Admire Mode trigger
 *   - Live Conflict Guard environment matrix, Custom CSS hot-editor & JSON config portability
 *   - 100% pure DOM creation (zero raw HTML injection), preserves scroll position & smooth slider drag.
 */
import { DEFAULT_CONFIG, exportConfigJson, importConfigJson } from '../shared/config-schema.js'
import { createTranslator } from '../shared/i18n.js'
import { duplicateWallpaperIds, formatWallpaperCleanupNotice, formatWallpaperSaveNotice } from './features/wallpaper.js'
import { dockPlacement, effectivePrismKey, prismBindingProblem, prismSettingIndex, prismSettingsSearch } from './dock-tools.js'
import { createPromptEnhancerStudioCard } from './features/prompt-enhancer-ui.js'
import { createWeZonePanel } from './features/wallpaper-we-ui.js'
import { bindPrismSearchKeys } from './features/search-keys.js'
import { THEME_GALLERY_PRESETS, BOREALIS_STUDIO_PRESETS, activeThemePreset, activeBorealisPreset, prismPaletteState } from './features/theme-gallery.js'

const PANEL_HOST_ID = 'dsh-prism-studio-host'
const DOCK_SVG_NS = 'http://www.w3.org/2000/svg'

const STUDIO_CHILD_MODAL = '[data-ag-mascot-codex-modal="1"], [data-ag-mascot-tavern-modal="1"]'

const STUDIO_TOOL_ICONS = Object.freeze({
  moon: Object.freeze(['M20.2 12A6.2 6.2 0 0 1 12.4 4.2a7.8 7.8 0 1 0 7.8 7.8z']),
  sun: Object.freeze([
    'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    'M12 2.5v2.2', 'M12 19.3v2.2',
    'M4.9 4.9l1.6 1.6', 'M17.5 17.5l1.6 1.6',
    'M2.5 12h2.2', 'M19.3 12h2.2',
    'M4.9 19.1l1.6-1.6', 'M17.5 6.5l1.6-1.6',
  ]),
  pin: Object.freeze([
    'M12 17v5',
    'M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z',
  ]),
  ghost: Object.freeze([
    'M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z',
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  ]),
  close: Object.freeze(['M18 6L6 18', 'M6 6l12 12']),
  plus: Object.freeze(['M12 5v14', 'M5 12h14']),
})

const STUDIO_MOD_LABEL_KEYS = Object.freeze({
  enabled: 'lblEnabled',
  language: 'lblLanguage',
  palette: 'lblPalette',
  borealisStudio: 'lblBorealisGallery',
  lightPreset: 'lblLightPreset',
  accentTone: 'lblAccentTone',
  cornerStyle: 'lblCornerStyle',
  chatFont: 'lblChatFont',
  chatFontSize: 'lblChatFontSize',
  chatFontWeight: 'lblChatFontWeight',
  codeFont: 'lblCodeFont',
  codeLigatures: 'lblCodeLigatures',
  glassSurfaces: 'lblGlassSurfaces',
  nativeSkin: 'lblNativeSkin',
  permissionIconTone: 'lblPermissionIconTone',
  bubbleStyle: 'lblBubbleStyle',
  spinnerTone: 'lblSpinnerTone',
  cjkReading: 'lblCjkReading',
  motionLevel: 'lblMotionLevel',
  animatedIcons: 'lblAnimatedIcons',
  rippleMode: 'lblRippleMode',
  convAura: 'lblConvAura',
  ambientIntensity: 'lblAmbientIntensity',
  prismRim: 'lblPrismRim',
  prismRimIntensity: 'lblPrismRim',
  prismRimTone: 'lblPrismRimTone',
  smoothCaret: 'lblSmoothCaret',
  springMotion: 'lblSpringMotion',
  wallpaperEnabled: 'lblWallpaperEnabled',
  wallpaperBuiltin: 'lblWallpaperBuiltin',
  wallpaperHomePlaque: 'lblWallpaperHomePlaque',
  wallpaperMica: 'lblWallpaperMica',
  wallpaperAdaptiveTint: 'lblWallpaperAdaptiveTint',
  wallpaperDirectorMood: 'lblWallpaperDirectorMood',
  wallpaperSurfaceCohesion: 'lblWallpaperCohesion',
  wallpaperSwatchIndex: 'lblWallpaperSwatches',
  wallpaperFit: 'lblWallpaperFit',
  wallpaperParallax: 'lblWallpaperParallax',
  wallpaperFilmGrain: 'lblWallpaperFilmGrain',
  wallpaperOpacity: 'lblWallpaperOpacity',
  wallpaperBlur: 'lblWallpaperBlur',
  wallpaperScrim: 'lblWallpaperScrim',
  wallpaperConvOverlay: 'lblWallpaperConvOverlay',
  mascot: 'lblMascot',
  mascotHabitat: 'lblMascotHabitat',
  mascotWinter: 'lblMascotWinter',
  vialEnabled: 'lblVialEnabled',
  capsuleSkin: 'lblCapsuleSkin',
  vialCeilingK: 'lblVialCeiling',
  streamFade: 'lblStreamFade',
  turnOutline: 'turnOutline',
  navRail: 'lblNavRail',
  readingReturn: 'readingReturn',
  codeFold: 'lblCodeFold',
  studioComposer: 'lblStudioComposer',
  contextTools: 'lblContextTools',
  inlineDiff: 'lblInlineDiff',
  omniPreview: 'lblOmniPreview',
  sideStage: 'lblSideStage',
  codexFlow: 'lblCodexFlow',
  thinkingFlowStyle: 'lblThinkingFlowStyle',
  todoDisplayMode: 'lblTodoDisplayMode',
  sidePanelVtabs: 'lblSidePanelVtabs',
  promptEnhancer: 'lblPromptEnhancer',
  promptEnhancerMode: 'lblPromptEnhancerMode',
  promptHints: 'lblPromptHints',
  unifiedModelPicker: 'lblUnifiedModelPicker',
  overviewCardMode: 'lblOverviewCardMode',
  homeDashboardMode: 'lblHomeDashboardMode',
  overviewLayoutPush: 'lblOverviewLayoutPush',
  calmBackgroundJobs: 'lblCalmBackgroundJobs',
  overlayScrollbar: 'lblOverlayScrollbar',
  antigravityHeader: 'lblAgHeader',
  titlebarIconBlend: 'lblTitlebarIconBlend',
  convReorder: 'lblConvReorder',
  composerDrafts: 'lblComposerDrafts',
  contextGuard: 'lblContextGuard',
  contextGuardThreshold: 'lblContextGuardThreshold',
  telemetryCardOrder: 'lblTelemetryOrder',
  hideTelemetrySpeed: 'lblHideTelemetrySpeed',
  hideTelemetryLatency: 'lblHideTelemetryLatency',
  hideTelemetryCache: 'lblHideTelemetryCache',
  middleAutoscroll: 'lblMiddleAutoscroll',
  strictInputFocus: 'lblStrictInputFocus',
  singleTildeGuard: 'lblSingleTildeGuard',
  chatFileChips: 'lblChatFileChips',
  batterySaver: 'lblBatterySaver',
  conflictMode: 'lblConflictMode',
  chromeMatch: 'lblChromeMatch',
  toggleShortcut: 'shortcutToggleLabel',
  panelShortcut: 'shortcutPanelLabel',
  studioPlacement: 'dockPlace',
  studioPinned: 'lblStudioPinned',
  studioWidth: 'dockPlace',
})

export function countModifiedStudioSettings(cfg) {
  const keys = []
  if (!cfg || typeof cfg !== 'object') return { count: 0, keys }
  for (const key of Object.keys(DEFAULT_CONFIG)) {
    if (!Object.prototype.hasOwnProperty.call(cfg, key)) continue
    if (cfg[key] !== DEFAULT_CONFIG[key]) keys.push(key)
  }
  return { count: keys.length, keys }
}

const DOCK_TABS = Object.freeze([
  {
    id: 'appearance',
    labelKey: 'dockTabAppearance',
    paths: [
      'M12 2.5a9.5 9.5 0 0 0 0 19 1.8 1.8 0 0 0 1.8-1.8c0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2a1.8 1.8 0 0 1 1.8-1.8H17a4.5 4.5 0 0 0 4.5-4.5c0-4.7-4.3-8.5-9.5-8.5z',
      'M7.5 10.5a1 1 0 1 0 0-.01',
      'M10.5 7.5a1 1 0 1 0 0-.01',
      'M14.5 7.5a1 1 0 1 0 0-.01',
      'M17.5 10.5a1 1 0 1 0 0-.01',
    ],
  },
  { id: 'wallpaper', labelKey: 'dockTabWallpaper', paths: ['M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5z', 'M3 16l5-5 4 4 3-3 6 6', 'M8.5 8.5a1.5 1.5 0 1 0 0 .01'] },
  { id: 'motion', labelKey: 'dockTabMotion', paths: ['M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z', 'M18.5 15l.9 2.1L21.5 18l-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1z'] },
  { id: 'workbench', labelKey: 'dockTabWorkbench', paths: ['M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5z', 'M9 3v18', 'M9 13h12'] },
  {
    id: 'companions',
    labelKey: 'dockTabCompanions',
    paths: [
      'M6.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
      'M10.5 7.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
      'M14.5 7.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
      'M18 10.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
      'M8.5 14.5c0-2 1.6-3.5 3.5-3.5s3.5 1.5 3.5 3.5c0 1.4 1.3 2.1 1.3 3.3 0 1.2-1 2.2-2.2 2.2-1 0-1.7-.4-2.6-.4s-1.6.4-2.6.4c-1.2 0-2.2-1-2.2-2.2 0-1.2 1.3-1.9 1.3-3.3z',
    ],
  },
  {
    id: 'system',
    labelKey: 'dockTabSystem',
    paths: [
      'M4 7h4', 'M12 7h8', 'M8 7a2 2 0 1 0 4 0 2 2 0 0 0-4 0z',
      'M4 12h10', 'M18 12h2', 'M14 12a2 2 0 1 0 4 0 2 2 0 0 0-4 0z',
      'M4 17h6', 'M14 17h6', 'M10 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0z',
    ],
  },
])

const ACCENT_SWATCHES = Object.freeze([
  { id: 'follow', color: 'conic-gradient(from 120deg, #669DF6, #A78BFA, #D97757, #669DF6)', labelKey: 'optAccentFollow' },
  { id: 'cobalt', color: '#4B8BF5', labelKey: 'optAccentCobalt' },
  { id: 'iris', color: '#9D7CFA', labelKey: 'optAccentIris' },
  { id: 'amber', color: '#E3A441', labelKey: 'optAccentAmber' },
  { id: 'mono', color: '#CBD5E1', labelKey: 'optAccentMono' },
])

const SHADOW_CSS = `
:host {
  all: initial;
  font-family: var(--op-font-sans, "Segoe UI Variable", "Segoe UI", "PingFang SC", "Microsoft YaHei UI", system-ui, sans-serif);
  -webkit-font-smoothing: antialiased;
}
*, *::before, *::after { box-sizing: border-box; }
.backdrop {
  --st-r-card: var(--op-radius-md, 12px);
  --st-r-ctrl: var(--op-radius-sm, 8px);
  --st-dock-bg: color-mix(in srgb, var(--op-popover, var(--op-surface-1, #14151A)) 86%, transparent);
  --st-rail-bg: color-mix(in srgb, var(--op-sidebar, var(--op-surface-0, #0C0D10)) 42%, transparent);
  --st-card-bg: color-mix(in srgb, var(--op-surface-2, #1D202A) 54%, transparent);
  --st-subcard-bg: color-mix(in srgb, var(--op-surface-0, #0E1016) 34%, transparent);
  --st-card-sheen: linear-gradient(176deg, rgba(255, 255, 255, 0.048), rgba(160, 185, 245, 0.015) 38%, rgba(10, 11, 16, 0.08));
  --st-card-shadow: inset 0 1px 0 var(--st-rim), 0 6px 20px -10px rgba(0, 0, 0, 0.42), 0 1px 2px rgba(0, 0, 0, 0.20);
  --st-card-hover-bg: color-mix(in srgb, var(--st-accent) 11%, var(--st-card-bg));
  --st-card-hover-glow: color-mix(in srgb, var(--st-accent) 26%, transparent);
  --st-elevated-bg: color-mix(in srgb, var(--op-surface-2, #262A36) 88%, transparent);
  --st-track-bg: rgba(0, 0, 0, 0.24);
  --st-input-bg: rgba(0, 0, 0, 0.20);
  --st-accent: var(--op-accent, #669DF6);
  --st-accent-soft: color-mix(in srgb, var(--st-accent) 16%, transparent);
  --st-accent-line: color-mix(in srgb, var(--st-accent) 38%, transparent);
  --st-ink-1: var(--op-ink-1, #EEF0F4);
  --st-ink-2: var(--op-ink-2, #BCC2CF);
  --st-ink-3: var(--op-ink-3, #868B96);
  --st-line-1: var(--op-line-1, rgba(220, 230, 255, 0.09));
  --st-line-2: var(--op-line-2, rgba(220, 230, 255, 0.14));
  --st-line-3: var(--op-line-3, rgba(220, 230, 255, 0.24));
  --st-rim: var(--op-specular, rgba(255, 255, 255, 0.13));
  --st-hover: var(--op-hover, rgba(255, 255, 255, 0.055));
  --st-glow-0: color-mix(in srgb, var(--st-accent) 12%, transparent);
  --st-glow-1: color-mix(in srgb, var(--st-accent) 4.5%, transparent);
  --st-sheen: linear-gradient(90deg, transparent 0%, rgba(166, 208, 255, 0.46) 18%, rgba(214, 184, 255, 0.50) 42%, rgba(255, 224, 186, 0.46) 66%, rgba(156, 232, 214, 0.42) 84%, transparent 100%);
  --st-shadow: 0 28px 72px -12px rgba(0, 0, 0, 0.72), 0 4px 16px -4px rgba(0, 0, 0, 0.42);
  --st-backdrop: rgba(6, 7, 12, 0.46);
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  background: var(--st-backdrop);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity var(--op-motion-modal, 240ms) var(--op-ease-decel, cubic-bezier(0.22, 1, 0.36, 1)), visibility 0ms linear var(--op-motion-modal, 240ms);
}
.backdrop[data-light="1"] {
  --st-dock-bg: color-mix(in srgb, var(--op-popover, #FBF9F5) 88%, transparent);
  --st-rail-bg: color-mix(in srgb, var(--op-sidebar, #F2EFE9) 46%, transparent);
  --st-card-bg: color-mix(in srgb, var(--op-surface-1, #FFFFFF) 78%, transparent);
  --st-subcard-bg: color-mix(in srgb, var(--op-surface-2, #EEF2F7) 64%, transparent);
  --st-card-sheen: linear-gradient(176deg, rgba(255, 255, 255, 0.56), rgba(255, 255, 255, 0.14) 48%, rgba(15, 23, 42, 0.02));
  --st-card-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.94), 0 4px 14px -6px rgba(15, 23, 42, 0.10), 0 1px 2px rgba(15, 23, 42, 0.05);
  --st-card-hover-bg: color-mix(in srgb, var(--st-accent) 7%, rgba(255, 255, 255, 0.90));
  --st-card-hover-glow: rgba(15, 23, 42, 0.12);
  --st-elevated-bg: rgba(255, 255, 255, 0.96);
  --st-track-bg: rgba(15, 23, 42, 0.055);
  --st-input-bg: rgba(255, 255, 255, 0.72);
  --st-accent: var(--op-accent, #2563EB);
  --st-accent-soft: color-mix(in srgb, var(--st-accent) 11%, transparent);
  --st-accent-line: color-mix(in srgb, var(--st-accent) 34%, transparent);
  --st-ink-1: var(--op-ink-1, #16181D);
  --st-ink-2: var(--op-ink-2, #3F4450);
  --st-ink-3: var(--op-ink-3, #6E7482);
  --st-line-1: var(--op-line-1, rgba(15, 23, 42, 0.09));
  --st-line-2: var(--op-line-2, rgba(15, 23, 42, 0.13));
  --st-line-3: var(--op-line-3, rgba(15, 23, 42, 0.24));
  --st-rim: rgba(255, 255, 255, 0.94);
  --st-hover: var(--op-hover, rgba(15, 23, 42, 0.045));
  --st-glow-0: color-mix(in srgb, var(--st-accent) 8%, transparent);
  --st-glow-1: color-mix(in srgb, var(--st-accent) 3%, transparent);
  --st-sheen: linear-gradient(90deg, transparent 0%, rgba(96, 155, 240, 0.36) 18%, rgba(168, 126, 242, 0.38) 42%, rgba(236, 174, 108, 0.36) 66%, rgba(76, 184, 162, 0.34) 84%, transparent 100%);
  --st-shadow: 0 24px 64px -14px rgba(15, 23, 42, 0.22), 0 4px 14px -4px rgba(15, 23, 42, 0.08);
  --st-backdrop: rgba(15, 23, 42, 0.24);
}
.backdrop[data-wp="1"] {
  --st-dock-bg: rgba(var(--op-wp-glass-rgb, 24, 20, 36), 0.72);
  --st-rail-bg: rgba(var(--op-wp-glass-rgb, 14, 12, 22), 0.20);
  --st-card-bg: rgba(var(--op-wp-l2-rgb, 34, 30, 48), 0.36);
  --st-subcard-bg: rgba(var(--op-wp-glass-rgb, 18, 15, 28), 0.26);
  --st-card-sheen: linear-gradient(176deg, rgba(var(--op-wp-prism-0-rgb, 255, 255, 255), 0.068), rgba(var(--op-wp-prism-1-rgb, 196, 174, 255), 0.018) 42%, rgba(8, 8, 16, 0.08));
  --st-card-shadow: inset 0 1px 0 var(--op-wp-glass-rim, rgba(255, 255, 255, 0.16)), 0 6px 20px -10px rgba(0, 0, 0, 0.36);
  --st-card-hover-bg: rgba(var(--op-wp-prism-0-rgb, 180, 150, 230), 0.16);
  --st-card-hover-glow: rgba(var(--op-wp-prism-0-rgb, 180, 150, 230), 0.26);
  --st-elevated-bg: rgba(var(--op-wp-l2-rgb, 42, 36, 58), 0.66);
  --st-track-bg: rgba(var(--op-wp-glass-rgb, 14, 12, 22), 0.36);
  --st-input-bg: rgba(var(--op-wp-glass-rgb, 16, 14, 26), 0.38);
  --st-accent: rgb(var(--op-wp-brand-rgb, 102, 157, 246));
  --st-accent-soft: rgba(var(--op-wp-brand-rgb, 102, 157, 246), 0.18);
  --st-accent-line: rgba(var(--op-wp-prism-0-rgb, 168, 200, 255), 0.36);
  --st-line-1: rgba(var(--op-wp-prism-0-rgb, 255, 255, 255), 0.13);
  --st-line-2: rgba(var(--op-wp-prism-0-rgb, 255, 255, 255), 0.20);
  --st-line-3: rgba(var(--op-wp-prism-0-rgb, 255, 255, 255), 0.34);
  --st-rim: var(--op-wp-glass-rim, rgba(255, 255, 255, 0.16));
  --st-hover: rgba(var(--op-wp-prism-0-rgb, 180, 150, 230), 0.10);
  --st-glow-0: rgba(var(--op-wp-prism-0-rgb, 168, 200, 255), 0.16);
  --st-glow-1: rgba(var(--op-wp-prism-1-rgb, 196, 174, 255), 0.08);
}
.backdrop[data-wp="1"][data-side="1"] {
  --st-dock-bg: rgba(var(--op-wp-glass-rgb, 24, 20, 36), clamp(0.50, calc(var(--op-wp-glass-aux-a, 0.58) - 0.04), 0.60));
}
.backdrop[data-light="1"][data-wp="1"] {
  --st-dock-bg: rgba(var(--op-wp-glass-rgb, 251, 249, 245), 0.84);
  --st-rail-bg: rgba(var(--op-wp-glass-rgb, 242, 239, 233), 0.28);
  --st-card-bg: rgba(255, 255, 255, 0.58);
  --st-subcard-bg: rgba(var(--op-wp-glass-rgb, 244, 247, 252), 0.48);
  --st-card-sheen: linear-gradient(176deg, rgba(255, 255, 255, 0.66), rgba(255, 255, 255, 0.18) 46%, rgba(15, 23, 42, 0.02));
  --st-card-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.96), 0 4px 14px -6px rgba(15, 23, 42, 0.11);
  --st-card-hover-bg: rgba(255, 255, 255, 0.86);
  --st-card-hover-glow: rgba(var(--op-wp-brand-rgb, 37, 99, 235), 0.18);
  --st-elevated-bg: rgba(255, 255, 255, 0.94);
  --st-track-bg: rgba(15, 23, 42, 0.07);
  --st-input-bg: rgba(255, 255, 255, 0.76);
  --st-accent: rgb(var(--op-wp-brand-rgb, 37, 99, 235));
  --st-accent-soft: rgba(var(--op-wp-brand-rgb, 37, 99, 235), 0.12);
  --st-accent-line: rgba(var(--op-wp-brand-rgb, 37, 99, 235), 0.34);
  --st-line-1: rgba(15, 23, 42, 0.09);
  --st-line-2: rgba(15, 23, 42, 0.13);
  --st-line-3: rgba(15, 23, 42, 0.24);
  --st-rim: rgba(255, 255, 255, 0.96);
  --st-hover: rgba(15, 23, 42, 0.05);
  --st-glow-0: rgba(var(--op-wp-brand-rgb, 37, 99, 235), 0.10);
  --st-glow-1: rgba(var(--op-wp-brand-rgb, 37, 99, 235), 0.04);
}
.backdrop[data-light="1"][data-wp="1"][data-side="1"] {
  --st-dock-bg: rgba(var(--op-wp-glass-rgb, 248, 250, 254), clamp(0.68, var(--op-wp-glass-aux-a, 0.74), 0.80));
}
.backdrop[data-glass="0"] {
  --st-dock-bg: var(--op-popover, var(--op-surface-1, #14151A));
  --st-rail-bg: var(--op-sidebar, var(--op-surface-0, #0C0D10));
  --st-card-bg: var(--op-surface-2, #1B1D24);
  --st-subcard-bg: var(--op-surface-1, #14151A);
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}
.backdrop[data-light="1"][data-glass="0"] {
  --st-dock-bg: var(--op-popover, #FBF9F5);
  --st-rail-bg: var(--op-sidebar, #F2EFE9);
  --st-card-bg: var(--op-surface-1, #FFFFFF);
  --st-subcard-bg: var(--op-surface-2, #F2EFE9);
}
.backdrop[data-open="1"] {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition: opacity var(--op-motion-modal, 240ms) var(--op-ease-decel, cubic-bezier(0.22, 1, 0.36, 1)), visibility 0ms linear 0ms;
}
/* This container only receives programmatic focus on open. Its controls
 * have their own rings, including the keyboard-accessible resize grip. */
.dock[tabindex="-1"]:focus { outline: none; }
.dock {
  position: relative;
  width: min(760px, 95vw);
  height: min(656px, 88vh);
  border-radius: 16px;
  background-color: var(--st-dock-bg);
  background-image:
    radial-gradient(110% 76px at 50% 0, var(--st-glow-0), transparent 72%),
    linear-gradient(180deg, var(--st-glow-1), transparent 34%);
  color: var(--st-ink-1);
  border: 1px solid var(--st-line-2);
  box-shadow: inset 0 1px 0 var(--st-rim), var(--st-shadow);
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  overflow: hidden;
  transform: translateY(10px) scale(0.978);
  transition: transform var(--op-motion-modal, 240ms) var(--op-ease-decel, cubic-bezier(0.22, 1, 0.36, 1)), background-color 240ms ease, border-color 240ms ease;
}
.backdrop[data-glass="1"] .dock {
  backdrop-filter: var(--op-blur-modal, blur(26px) saturate(140%));
  -webkit-backdrop-filter: var(--op-blur-modal, blur(26px) saturate(140%));
}
.backdrop[data-glass="1"][data-side="1"] .dock {
  backdrop-filter: var(--op-blur-chrome, blur(18px) saturate(126%));
  -webkit-backdrop-filter: var(--op-blur-chrome, blur(18px) saturate(126%));
}
.dock::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: var(--st-sheen);
  pointer-events: none;
  z-index: 6;
}
.backdrop[data-open="1"] .dock {
  transform: translateY(0) scale(1);
}
.backdrop[data-ghost="1"] .dock {
  opacity: 0.14;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  transition: opacity 180ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1), background-color 240ms ease, border-color 240ms ease;
}
.backdrop[data-ghost="1"] .dock:hover {
  opacity: 0.96;
}

@starting-style {
  .backdrop[data-open="1"] { opacity: 0; }
  .backdrop[data-open="1"][data-entering] .dock { transform: translateY(10px) scale(0.978); }
  .backdrop[data-side="1"][data-open="1"][data-entering] .dock { transform: translate3d(100%, 0, 0); }
}

/* Left Swiss Navigation Rail */
.rail {
  position: relative;
  min-width: 0;
  overflow: auto;
  background: var(--st-rail-bg);
  border-right: 1px solid var(--st-line-1);
  display: flex;
  flex-direction: column;
  padding: 16px 10px 12px;
  gap: 6px;
}
.brand {
  padding: 4px 8px 13px;
  border-bottom: 1px solid var(--st-line-1);
  margin-bottom: 6px;
}
.brand-row {
  display: flex;
  align-items: center;
  gap: 9px;
}
.brand-gem {
  width: 22px;
  height: 22px;
  border-radius: 7px;
  background: linear-gradient(135deg, var(--st-accent) 0%, #9D7CFA 54%, #E3A441 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 4px 12px -4px var(--st-accent);
  flex: none;
}
.brand-title {
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: -0.012em;
  color: var(--st-ink-1);
}
.brand-sub {
  font-size: 10.5px;
  color: var(--st-ink-3);
  margin-top: 4px;
  font-family: ui-monospace, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}
.nav {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1;
}
.nav-btn {
  min-height: var(--op-control-lg, 32px);
  position: relative;
  appearance: none;
  border: 1px solid transparent;
  background: transparent;
  color: var(--st-ink-2);
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px 8px 12px;
  border-radius: 10px;
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}
.nav-btn:hover {
  color: var(--st-ink-1);
  background: var(--st-hover);
}
.nav-btn[data-active="1"] {
  color: var(--st-ink-1);
  background: var(--st-accent-soft);
  border-color: var(--st-accent-line);
  box-shadow: inset 0 1px 0 var(--st-rim);
}
.nav-btn[data-active="1"]::before {
  content: "";
  position: absolute;
  left: 2px;
  top: 22%;
  bottom: 22%;
  width: 2.5px;
  border-radius: 999px;
  corner-shape: round !important;
  background: var(--st-accent);
  box-shadow: 0 0 8px var(--st-accent);
}
.nav-icon {
  width: 15px;
  height: 15px;
  flex: none;
  opacity: 0.84;
}
.nav-btn[data-active="1"] .nav-icon {
  opacity: 1;
  color: var(--st-accent);
}
.nav-lbl {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.nav-badge {
  margin-left: auto;
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 999px;
  corner-shape: round !important;
  background: rgba(245, 158, 11, 0.22);
  color: #FBBF24;
  font-weight: 600;
}
.backdrop[data-light="1"] .nav-badge {
  color: #B45309;
}
.rail-foot {
  display: flex;
  align-items: center;
  gap: 8px;
}
.master-lbl {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--st-ink-2);
}

/* Right Main Stage */
.stage {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.stage-head {
  padding: 13px 16px 11px;
  border-bottom: 1px solid var(--st-line-1);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.stage-head-left {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
  flex: 1 1 auto;
}
.stage-title {
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: var(--st-ink-1);
  line-height: 1.25;
}
.stage-meta {
  display: flex;
  align-items: center;
  gap: 6px;
}
.dock-tools {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}
.dock-tool-btn,
.close-btn {
  appearance: none;
  width: var(--op-control-md, 28px);
  height: var(--op-control-md, 28px);
  min-width: 0;
  padding: 0;
  border: 1px solid transparent;
  background: transparent;
  color: var(--st-ink-3);
  border-radius: 7px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font: inherit;
  cursor: pointer;
  flex-shrink: 0;
  transition: border-color 140ms ease, background-color 140ms ease, color 140ms ease;
}
.dock-tool-btn:hover,
.close-btn:hover {
  color: var(--st-ink-1);
  background: var(--st-hover);
  border-color: var(--st-line-1);
}
.dock-tool-btn[aria-pressed="true"] {
  color: var(--st-ink-1);
  background: var(--st-accent-soft);
  border-color: var(--st-accent-line);
}
.dock-tool-ico,
.close-ico {
  width: 15px;
  height: 15px;
  display: block;
}
.toast-pill {
  font-size: 11px;
  color: var(--st-accent);
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.body {
  flex: 1;
  overflow-y: auto;
  padding: 14px 18px 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.body::-webkit-scrollbar { width: 6px; }
.body::-webkit-scrollbar-thumb {
  background: var(--st-line-2);
  border-radius: 999px;
  corner-shape: round !important;
}
.body::-webkit-scrollbar-thumb:hover {
  background: var(--st-line-3);
}

/* Live Optical Specimen Card */
.acc-pill:disabled, .seg button:disabled { cursor: not-allowed; opacity: 0.65; }
.specimen {
  flex: none;
  border-radius: var(--st-r-card, 12px);
  border: 1px solid var(--st-line-2);
  box-shadow: var(--st-card-shadow);
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  position: relative;
  overflow: hidden;
}
.specimen-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  opacity: 0.72;
}
.specimen-bub {
  align-self: flex-end;
  padding: 6px 10px;
  font-size: 12px;
  border: 1px solid var(--st-line-2);
  max-width: 82%;
}
.specimen-reply {
  font-size: 12px;
  opacity: 0.88;
  line-height: 1.5;
  border-left: 2px solid var(--sp-acc, var(--st-accent));
  padding-left: 9px;
}

/* Frosted Group Card with Hairline Item Rhythm */
.group {
  border: 1px solid var(--st-line-1);
  background-color: var(--st-card-bg);
  background-image: var(--st-card-sheen);
  box-shadow: var(--st-card-shadow);
  border-radius: var(--st-r-card, 12px);
  padding: 13px 15px;
  display: flex;
  flex-direction: column;
  gap: 11px;
  transition: border-color 160ms ease, background-color 200ms ease, box-shadow 180ms ease;
}
.group-title {
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.055em;
  color: var(--st-ink-3);
}
.group-idx {
  font-family: var(--op-font-mono, ui-monospace, Consolas, monospace);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: var(--st-ink-3);
  opacity: 0.85;
  flex: none;
}
.group-heading {
  min-width: 0;
}
.row { display: flex; flex-direction: column; gap: 6px; }
.row-inline { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.row-inline > div:first-child { flex: 1 1 120px; min-width: 0; overflow-wrap: anywhere; }
.group > .row + .row,
.group > .row + .row-inline,
.group > .row-inline + .row,
.group > .row-inline + .row-inline {
  border-top: 1px solid var(--st-line-1);
  padding-top: 11px;
}
.lbl { font-size: 13px; font-weight: 500; color: var(--st-ink-1); }
.desc { font-size: 11.5px; color: var(--st-ink-3); line-height: 1.48; }

/* Unified Optical Segmented Pill */
.seg {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
  padding: 3px;
  border-radius: 10px;
  background: var(--st-track-bg);
  border: 1px solid var(--st-line-1);
}
.seg button {
  flex: 1 1 auto;
  min-height: var(--op-control-md, 28px);
  min-width: min(56px, 100%);
  max-width: 100%;
  overflow-wrap: anywhere;
  appearance: none;
  border: 1px solid transparent;
  border-radius: 7px;
  padding: 5px 10px;
  font: inherit;
  font-size: 12px;
  color: var(--st-ink-2);
  background: transparent;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
}
.seg button:hover:where(:not(:disabled)) { color: var(--st-ink-1); background: var(--st-hover); }
.seg button[aria-pressed="true"] {
  background: var(--st-elevated-bg);
  color: var(--st-ink-1);
  font-weight: 550;
  border-color: var(--st-accent-line);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22), inset 0 1px 0 var(--st-rim);
}
.backdrop[data-light="1"] .seg button[aria-pressed="true"] {
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.94);
}

/* Visual Palette Cards & Accent Dots */
.palette-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.pal-card {
  appearance: none;
  border: 1px solid var(--st-line-1);
  background-color: var(--st-subcard-bg);
  background-image: var(--st-card-sheen);
  box-shadow: inset 0 1px 0 var(--st-rim);
  border-radius: calc(var(--st-r-card, 12px) - 2px);
  padding: 8px;
  color: var(--st-ink-1);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-align: left;
  transition: border-color 150ms ease, background-color 150ms ease, box-shadow 150ms ease, transform 150ms ease;
}
.pal-card:hover:where(:not(:disabled)) {
  border-color: var(--st-line-3);
  background-color: var(--st-card-hover-bg);
  box-shadow: inset 0 1px 0 var(--st-rim), 0 6px 16px -6px var(--st-card-hover-glow);
}
.pal-card[aria-pressed="true"] {
  border-color: var(--st-accent);
  background-color: var(--st-accent-soft);
  box-shadow: 0 0 0 1px var(--st-accent-line), inset 0 1px 0 var(--st-rim), 0 6px 18px -8px var(--st-accent-soft);
}
.pal-swatch {
  height: 28px;
  border-radius: 7px;
  border: 1px solid var(--st-line-2);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 4px 6px;
}
.pal-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  corner-shape: round !important;
}
.pal-name { font-size: 11.5px; font-weight: 500; }

.accent-row {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}
.acc-pill {
  appearance: none;
  border: 1px solid var(--st-line-1);
  background: var(--st-hover);
  color: var(--st-ink-2);
  border-radius: 999px;
  corner-shape: round !important;
  padding: 4px 10px 4px 6px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease, color 140ms ease;
}
.acc-pill:hover:where(:not(:disabled)) {
  color: var(--st-ink-1);
  border-color: var(--st-line-3);
}
.acc-pill[aria-pressed="true"] {
  color: var(--st-ink-1);
  border-color: var(--st-accent);
  background: var(--st-accent-soft);
  font-weight: 550;
}
.acc-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  corner-shape: round !important;
  flex: none;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.28);
}

/* Precision Toggle Switch (Unified with Model Picker inline switch) */
.toggle {
  appearance: none;
  width: 38px;
  height: var(--op-control-sm, 24px);
  border: 0;
  padding: 0;
  background: transparent;
  position: relative;
  cursor: pointer;
  flex: none;
}
/* Keep the track visually compact while making the entire button clickable. */
.toggle::before {
  content: "";
  position: absolute;
  box-sizing: border-box;
  inset: 2px 0;
  border-radius: 999px;
  corner-shape: round !important;
  border: 1px solid var(--st-line-2);
  background: var(--st-track-bg);
  transition: background-color 160ms ease, border-color 160ms ease;
}
.toggle::after {
  content: "";
  position: absolute;
  box-sizing: border-box;
  top: 50%;
  left: 3px;
  translate: 0 -50%;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  corner-shape: round !important;
  background: var(--st-ink-3);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.34);
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 160ms ease;
}
.toggle[aria-checked="true"]::before {
  background: var(--op-control-fill, var(--st-accent));
  border-color: color-mix(in srgb, var(--st-accent) 82%, #FFFFFF);
}
.toggle[aria-checked="true"]::after {
  transform: translateX(17px);
  background: var(--op-control-on-fill, #fff);
}

.actions { display: flex; flex-wrap: wrap; gap: 8px; }
.btn {
  appearance: none;
  border: 1px solid var(--st-line-2);
  background: var(--st-hover);
  color: var(--st-ink-1);
  min-height: var(--op-control-lg, 32px);
  min-width: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
  border-radius: var(--op-control-radius, 8px);
  padding: 6px 12px;
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: inset 0 1px 0 var(--st-rim);
  transition: border-color 140ms ease, background-color 140ms ease, box-shadow 140ms ease;
}
.btn:hover:not(:disabled) {
  border-color: var(--st-accent-line);
  background: var(--st-accent-soft);
}
.dock :is(button, input, select, textarea, [role="separator"]):focus-visible {
  outline: 2px solid var(--op-control-focus, var(--st-accent));
  outline-offset: 2px;
}
.dock :is(.wp-apply, .nav-btn, .dock-resize, .search-hits button):focus-visible {
  outline-offset: -3px;
}
.dock :is(button, input, select, textarea):disabled {
  opacity: var(--op-control-disabled, 0.52);
  cursor: not-allowed;
}

/* Precision Optical Range Slider */
.slider-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.slider-val {
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  color: var(--st-ink-2);
  font-family: ui-monospace, Consolas, monospace;
  padding: 1px 6px;
  border-radius: 6px;
  background: var(--st-track-bg);
  border: 1px solid var(--st-line-1);
}
.slider {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: var(--op-control-sm, 24px);
  padding: 0;
  margin: 0;
  border: 0;
  background: transparent;
  accent-color: var(--st-accent);
  cursor: pointer;
}
.slider::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 999px;
  corner-shape: round !important;
  background: var(--st-track-bg);
  box-shadow: inset 0 0 0 1px var(--st-line-1);
}
.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  margin-top: -4.5px;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  corner-shape: round !important;
  background: var(--st-accent);
  border: 2px solid #FFFFFF;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.36);
  transition: transform 140ms ease, box-shadow 140ms ease;
}
.slider:hover::-webkit-slider-thumb {
  transform: scale(1.12);
  box-shadow: 0 0 0 4px var(--st-accent-soft), 0 1px 6px rgba(0, 0, 0, 0.42);
}
.slider:focus-visible::-webkit-slider-thumb {
  box-shadow: 0 0 0 4px var(--st-accent-line);
}

/* Keep the toolbar and the apply target in separate, non-overlapping rows. */
.wp-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 150px), 1fr));
  gap: 8px;
}
.wp-card {
  position: relative;
  min-width: 0;
  min-height: min-content;
  border-radius: 10px;
  border: 1px solid var(--st-line-2);
  background: rgba(0, 0, 0, 0.3);
  overflow: hidden;
  aspect-ratio: 16 / 10;
  display: flex;
  flex-direction: column;
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.wp-card:hover {
  border-color: var(--st-line-3);
}
.wp-card[data-active="1"] {
  border-color: var(--st-accent);
  box-shadow: 0 0 0 1px var(--st-accent-line);
}
.wp-thumb {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}
.wp-apply {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: flex-end;
  min-height: 32px;
  padding: 0;
  border: 0;
  cursor: pointer;
  background: transparent;
  color: #F8FAFC;
  font: inherit;
}
.wp-apply:focus-visible { outline: 2px solid var(--st-accent); outline-offset: -3px; }
.wp-card-foot {
  width: 100%;
  padding: 4px 6px;
  background: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.78));
  font-size: 10.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: left;
  pointer-events: none;
}
.wp-tools {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
}
.wp-move, .wp-select-toggle, .wp-del {
  flex: none;
  width: 24px;
  height: 24px;
  padding: 0;
  border-radius: 50%;
  corner-shape: round !important;
  border: 0;
  background: rgba(0, 0, 0, 0.68);
  color: #F8FAFC;
  cursor: pointer;
}
.wp-move-up, .wp-move-down, .wp-pin { font-size: 14px; }
.wp-select-toggle { margin-left: auto; }
.wp-select-toggle[aria-pressed="true"] { background: var(--op-control-fill, var(--st-accent)); color: var(--op-control-on-fill, #FFFFFF); }
.wp-del:hover:not(:disabled) { background: #EF4444; }

.css-editor {
  width: 100%;
  min-height: 98px;
  resize: vertical;
  padding: 9px 11px;
  border-radius: calc(var(--st-r-card, 12px) - 2px);
  border: 1px solid var(--st-line-2);
  background: var(--st-input-bg);
  box-shadow: inset 0 1px 0 var(--st-rim);
  color: var(--st-ink-1);
  font-family: var(--op-font-mono, "Cascadia Code", "JetBrains Mono", Consolas, ui-monospace, monospace);
  font-size: 11.5px;
  line-height: 1.48;
  outline: none;
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.css-editor:focus {
  border-color: var(--st-accent);
  box-shadow: 0 0 0 2px var(--st-accent-soft);
}

.cg-list { display: flex; flex-direction: column; gap: 6px; }
.cg-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 11px;
  border-radius: calc(var(--st-r-card, 12px) - 2px);
  border: 1px solid var(--st-line-1);
  background: var(--st-subcard-bg);
  box-shadow: inset 0 1px 0 var(--st-rim);
}
.cg-row[data-sev="warn"] { border-color: rgba(245, 158, 11, 0.36); background: rgba(245, 158, 11, 0.09); }
.cg-info { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.cg-name { font-size: 12px; font-weight: 550; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--st-ink-1); }
.cg-sub { font-size: 11px; color: var(--st-ink-3); }
.cg-badge {
  flex: none;
  padding: 2px 8px;
  border-radius: 999px;
  corner-shape: round !important;
  font-size: 10.5px;
  font-weight: 550;
  background: rgba(52, 211, 153, 0.14);
  color: #34D399;
}
.cg-row[data-sev="warn"] .cg-badge { background: rgba(245, 158, 11, 0.18); color: #FBBF24; }
.backdrop[data-light="1"] .cg-badge { color: #059669; }
.backdrop[data-light="1"] .cg-row[data-sev="warn"] .cg-badge { color: #B45309; }
.notice { font-size: 11.5px; line-height: 1.55; color: var(--st-ink-3); }

/* Swiss Optical v3 Inline Search Row + Modified Filter Pill */
.search-wrap {
  position: relative;
  padding: 8px 16px;
  flex: none;
  border-bottom: 1px solid var(--st-line-1);
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 3;
}
.search-field {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  min-width: 0;
}
.search-ico {
  position: absolute;
  left: 10px;
  width: 13.5px;
  height: 13.5px;
  color: var(--st-ink-3);
  pointer-events: none;
}
.op-settings-search {
  width: 100%;
  font: inherit;
  font-size: 12.5px;
  padding: 6px 10px 6px 30px;
  border: 1px solid var(--st-line-1);
  border-radius: var(--st-r-ctrl, 8px);
  color: var(--st-ink-1);
  background: var(--st-input-bg);
  box-shadow: inset 0 1px 0 var(--st-rim);
  transition: border-color 140ms ease, box-shadow 140ms ease, background-color 140ms ease;
}
.backdrop[data-side="1"] .op-settings-search {
  border-color: var(--st-line-1);
  background: var(--st-input-bg);
  padding-left: 30px;
}
.backdrop[data-side="1"] .search-ico {
  left: 10px;
}
.backdrop[data-side="1"] .op-settings-search:focus {
  border-color: var(--st-accent-line);
  background: var(--st-input-bg);
  box-shadow: 0 0 0 2px var(--st-accent-soft);
}
.op-settings-search::placeholder {
  color: var(--st-ink-3);
}
.op-settings-search:focus {
  outline: none;
  border-color: var(--st-accent);
  box-shadow: 0 0 0 2px var(--st-accent-soft);
}
.dock-mod-pill {
  appearance: none;
  flex: none;
  min-height: var(--op-control-sm, 24px);
  padding: 2px 9px;
  border-radius: 999px;
  corner-shape: round !important;
  border: 1px solid transparent;
  background: transparent;
  color: var(--st-ink-3);
  font: inherit;
  font-size: 11px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
}
.dock-mod-pill:hover {
  color: var(--st-ink-1);
  background: var(--st-hover);
  border-color: var(--st-line-1);
}
.dock-mod-pill:not([data-count="0"]) {
  color: var(--st-ink-2);
  background: var(--st-hover);
  border-color: var(--st-line-1);
}
.dock-mod-pill[aria-pressed="true"] {
  color: var(--st-ink-1);
  background: var(--st-accent-soft);
  border-color: var(--st-accent-line);
  font-weight: 600;
}
.dock-mod-panel {
  gap: 10px;
}
.dock-mod-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.dock-mod-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.dock-mod-reset-all,
.dock-mod-back,
.dock-mod-reset-one {
  min-height: var(--op-control-sm, 24px);
  padding: 3px 9px;
  font-size: 11.5px;
}
.dock-mod-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.dock-mod-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: calc(var(--st-r-card, 12px) - 2px);
  border: 1px solid var(--st-line-1);
  background: var(--st-subcard-bg);
  box-shadow: inset 0 1px 0 var(--st-rim);
}
.dock-mod-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.dock-mod-lbl {
  font-size: 12px;
  font-weight: 550;
  color: var(--st-ink-1);
  overflow-wrap: anywhere;
}
.dock-mod-diff {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  font-size: 11px;
  color: var(--st-ink-3);
  font-family: var(--op-font-mono, ui-monospace, Consolas, monospace);
}
.dock-mod-key {
  font-family: inherit;
  color: var(--st-ink-3);
}
.dock-mod-val {
  color: var(--st-ink-1);
  font-weight: 600;
}
.dock-mod-arrow {
  opacity: 0.6;
}
.dock-mod-def {
  color: var(--st-ink-3);
}
.dock-mod-empty {
  font-size: 12px;
  color: var(--st-ink-3);
  padding: 8px 2px;
}

/* Swiss Optical v3 Hero Visual Theme Showcase Cards */
.swiss-hero-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.swiss-theme-card {
  appearance: none;
  width: 100%;
  padding: 0;
  border: 1px solid var(--st-line-1);
  border-radius: var(--st-r-card, 12px);
  background-color: var(--st-subcard-bg);
  background-image: var(--st-card-sheen);
  box-shadow: inset 0 1px 0 var(--st-rim), 0 4px 14px -8px rgba(0, 0, 0, 0.30);
  color: var(--st-ink-1);
  font: inherit;
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: border-color 160ms ease, background-color 160ms ease, box-shadow 160ms ease, transform 140ms ease;
}
.swiss-theme-card:hover {
  border-color: var(--st-line-3);
  background-color: var(--st-card-hover-bg);
  box-shadow: inset 0 1px 0 var(--st-rim), 0 8px 20px -8px var(--st-card-hover-glow);
}
.swiss-theme-card[data-active="1"] {
  border-color: var(--st-accent);
  background-color: var(--st-accent-soft);
  box-shadow: 0 0 0 1px var(--st-accent-line), inset 0 1px 0 var(--st-rim), 0 8px 22px -10px var(--st-accent-soft);
}
.backdrop[data-light="1"] .swiss-theme-card[data-active="1"] {
  border-color: var(--st-accent);
  box-shadow: 0 0 0 1px var(--st-accent-line), 0 4px 14px -6px rgba(15, 23, 42, 0.14);
}
.backdrop[data-wp="1"] .swiss-theme-card[data-active="1"] {
  border-color: var(--st-accent);
  box-shadow: 0 0 0 1px var(--st-accent-line), inset 0 1px 0 var(--st-rim), 0 6px 20px -8px var(--st-card-hover-glow);
}
.swiss-theme-art {
  position: relative;
  width: 100%;
  aspect-ratio: 360 / 114;
  overflow: hidden;
  border-bottom: 1px solid var(--st-line-1);
  background: #0B0E14;
}
.backdrop[data-light="1"] .swiss-theme-art {
  background: #EAEFF6;
}
.swiss-theme-svg {
  width: 100%;
  height: 100%;
  display: block;
}
.swiss-theme-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 8px;
  border-radius: 999px;
  corner-shape: round !important;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.01em;
  background: rgba(12, 13, 18, 0.72);
  color: #EEF0F4;
  border: 1px solid rgba(255, 255, 255, 0.16);
  pointer-events: none;
}
.backdrop[data-light="1"] .swiss-theme-badge {
  background: rgba(255, 255, 255, 0.86);
  color: #16181D;
  border-color: rgba(15, 23, 42, 0.12);
}
.swiss-theme-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
}
.swiss-theme-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.swiss-theme-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.swiss-theme-name {
  font-size: 13.5px;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--st-ink-1);
}
.swiss-beta-tag {
  display: inline-flex;
  align-items: center;
  height: 17px;
  padding: 0 6px;
  border-radius: 999px;
  corner-shape: round !important;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  background: var(--st-hover);
  color: var(--st-ink-3);
  border: 1px solid var(--st-line-1);
}
.swiss-theme-sub {
  font-size: 11px;
  color: var(--st-ink-3);
  line-height: 1.38;
}
.swiss-theme-pill {
  flex: none;
  display: inline-flex;
  align-items: center;
  padding: 4px 11px;
  border-radius: 999px;
  corner-shape: round !important;
  font-size: 11.5px;
  font-weight: 600;
  border: 1px solid var(--st-line-2);
  background: var(--st-hover);
  color: var(--st-ink-2);
  white-space: nowrap;
}
.swiss-theme-pill[data-active="1"] {
  border-color: rgba(52, 211, 153, 0.34);
  background: rgba(16, 185, 129, 0.14);
  color: #34D399;
}
.backdrop[data-light="1"] .swiss-theme-pill[data-active="1"] {
  border-color: rgba(5, 150, 105, 0.28);
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
}
.search-hits {
  position: absolute;
  inset: calc(100% - 2px) 16px auto;
  overflow: auto;
  max-height: min(305px, 40vh);
  padding: 5px;
  border: 1px solid var(--st-line-2);
  border-radius: 12px;
  background: var(--st-dock-bg);
  box-shadow: inset 0 1px 0 var(--st-rim), 0 18px 40px -10px rgba(0, 0, 0, 0.52);
  font-size: 12px;
}
.search-hits button {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 10px;
  width: 100%;
  text-align: left;
  background: none;
  border: 1px solid transparent;
  color: var(--st-ink-1);
  border-radius: 8px;
  font: inherit;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease;
}
.search-hits small { color: var(--st-ink-3); white-space: nowrap; }
.search-hits button:hover,
.search-hits button[aria-selected="true"] {
  background: var(--st-accent-soft);
  border-color: var(--st-accent-line);
}
.search-mark {
  outline: 2px solid var(--st-accent);
  outline-offset: 3px;
  border-radius: 8px;
  scroll-margin: 14px;
}
.stage-title, .stage-meta { min-width: 0; overflow-wrap: anywhere; }
.stage-head { flex: none; flex-wrap: nowrap; }
.stage-meta { margin-left: auto; flex: none; justify-content: flex-end; }
.toast-pill:empty { display: none; }
/* Keep the host inset measurable even while falling back to the centered dialog. */
.backdrop[data-side] {
  padding: var(--dsh-frame-overlay-top, var(--dsh-windows-titlebar-height, 12px)) 12px 12px;
}
[data-side="0"] .dock { max-height: 100%; }
.backdrop[data-side="1"] {
  padding: var(--dsh-frame-overlay-top, var(--dsh-windows-titlebar-height, 36px)) 0 0;
  justify-content: flex-end;
  align-items: flex-start;
  background: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  pointer-events: none;
}
[data-side="1"] .dock {
  width: var(--panel-w);
  height: var(--panel-h);
  border-radius: 12px 0 0 0;
  border-right: 0;
  border-bottom: 0;
  grid-template-columns: minmax(0, 1fr) 44px;
  grid-template-rows: minmax(0, 1fr);
  transform: translate3d(100%, 0, 0);
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease, background-color 240ms ease, border-color 240ms ease;
  box-shadow: -14px 0 44px -10px rgba(0, 0, 0, 0.54), inset 0 1px 0 var(--st-rim);
}
[data-side="1"][data-light="1"] .dock {
  box-shadow: -10px 0 36px -12px rgba(15, 23, 42, 0.16), inset 0 1px 0 var(--st-rim);
}
[data-side="1"][data-pinned="1"] .dock {
  border-radius: 0;
  box-shadow: -1px 0 0 var(--st-line-2), inset 0 1px 0 var(--st-rim);
}
[data-side="1"][data-clamped="1"] .dock {
  border-radius: 12px 0 0 12px;
  border-bottom: 1px solid var(--st-line-2);
}
[data-side="1"][data-open="1"] .dock {
  transform: translate3d(0, 0, 0);
  pointer-events: auto;
}
[data-side="1"] .stage {
  grid-column: 1;
  grid-row: 1;
}
[data-side="1"] .rail {
  grid-column: 2;
  grid-row: 1;
  padding: 10px 4px 12px;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  border-right: 0;
  border-bottom: 0;
  border-left: 1px solid var(--st-line-1);
  overflow-x: hidden;
  overflow-y: auto;
  gap: 8px;
}
[data-side="1"] .nav {
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 100%;
  flex: 0 0 auto;
}
.rail-add-btn {
  display: none;
}
[data-side="1"] .rail-add-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--st-ink-3);
  cursor: pointer;
  flex: none;
  margin-top: auto;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
}
[data-side="1"] .rail-add-btn:hover {
  color: var(--st-ink-1);
  background: var(--st-hover);
  border-color: var(--st-line-1);
}
[data-side="1"] .stage-head .toggle {
  width: 32px;
  height: 22px;
}
[data-side="1"] .stage-head .toggle::after {
  width: 13px;
  height: 13px;
}
[data-side="1"] .stage-head .toggle[aria-checked="true"]::after {
  transform: translateX(13px);
}
[data-side="1"] .nav-btn {
  width: 34px;
  height: 34px;
  min-height: 34px;
  padding: 0;
  justify-content: center;
  border-radius: 8px;
  flex: none;
  overflow: visible;
}
[data-side="1"] .nav-btn[data-active="1"] {
  background: var(--st-accent-soft);
  border-color: var(--st-accent-line);
  box-shadow: inset 0 1px 0 var(--st-rim);
}
[data-side="1"] .nav-btn[data-active="1"]::before {
  left: -4px;
  right: auto;
  top: 7px;
  bottom: 7px;
  width: 2.5px;
  height: auto;
  border-radius: 999px;
  corner-shape: round !important;
  background: var(--st-accent);
  box-shadow: 0 0 8px var(--st-accent);
}
[data-side="1"][data-wp="1"] .nav-btn[data-active="1"]::before {
  background: var(--st-accent);
  box-shadow: 0 0 8px var(--st-accent);
}
[data-side="1"] .brand { display: none; }
[data-side="1"] .nav-icon {
  display: block;
  width: 16px;
  height: 16px;
  opacity: 0.66;
}
[data-side="1"] .nav-btn:hover .nav-icon {
  opacity: 0.94;
}
[data-side="1"] .nav-btn[data-active="1"] .nav-icon {
  opacity: 1;
  color: var(--st-accent);
}
[data-side="1"][data-wp="1"] .nav-btn[data-active="1"] .nav-icon {
  color: var(--st-accent);
}
[data-side="1"] .nav-lbl,
[data-side="1"] .master-lbl {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}
[data-side="1"] .nav-badge {
  position: absolute;
  top: 2px;
  right: 2px;
  margin-left: 0;
  min-width: 14px;
  height: 14px;
  padding: 0 3px;
  font-size: 9px;
  line-height: 14px;
  text-align: center;
}
[data-side="1"] .row-inline, [data-side="1"] .actions, [data-side="1"] .seg { flex-wrap: wrap; }
[data-side="1"] .body { padding: 12px 16px 20px; }
.dock-resize { display: none; position: absolute; z-index: 5; inset: 10px auto 10px 0; width: 8px; cursor: ew-resize; touch-action: none; }
[data-side="1"] .dock-resize { display: block; }
.dock-resize:hover, .dock-resize:focus { background: var(--st-accent-soft); }

.wp-dna-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 11px 13px;
  border-radius: calc(var(--st-r-card, 12px) - 2px);
  border: 1px solid var(--st-line-1);
  background-color: var(--st-subcard-bg);
  background-image: var(--st-card-sheen);
  box-shadow: inset 0 1px 0 var(--st-rim);
}
.wp-dna-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.wp-dna-meta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.wp-dna-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  corner-shape: round !important;
  font-size: 10.5px;
  font-weight: 500;
  color: var(--st-ink-2);
  background: var(--st-hover);
  border: 1px solid var(--st-line-2);
}
.wp-dna-swatches {
  display: flex;
  align-items: center;
  gap: 8px;
}
.wp-dna-dot {
  appearance: none;
  width: 22px;
  height: 22px;
  padding: 0;
  border-radius: 999px;
  corner-shape: round !important;
  border: 1.5px solid var(--st-line-3);
  cursor: pointer;
  transition: transform 140ms ease, box-shadow 140ms ease;
}
.wp-dna-dot:hover {
  transform: scale(1.12);
}
.wp-dna-dot[aria-pressed="true"] {
  box-shadow: 0 0 0 2px var(--st-dock-bg), 0 0 0 4px var(--st-accent);
}

/* Local Theme Gallery Cards (Shadow-DOM scoped) */
.op-theme-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
  gap: 8px;
  margin-top: 4px;
}
.op-theme-gallery-card {
  appearance: none;
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  padding: 8px 10px;
  border: 1px solid var(--st-line-1);
  border-radius: calc(var(--st-r-card, 12px) - 2px);
  background-color: var(--st-subcard-bg);
  background-image: var(--st-card-sheen);
  box-shadow: inset 0 1px 0 var(--st-rim);
  color: var(--st-ink-1);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease, box-shadow 140ms ease;
}
.op-theme-gallery-card:hover {
  border-color: var(--st-line-3);
  background-color: var(--st-card-hover-bg);
  box-shadow: inset 0 1px 0 var(--st-rim), 0 6px 16px -6px var(--st-card-hover-glow);
}
.op-theme-gallery-card[aria-pressed="true"] {
  border-color: var(--st-accent);
  background-color: var(--st-accent-soft);
  box-shadow: 0 0 0 1px var(--st-accent-line), inset 0 1px 0 var(--st-rim), 0 6px 18px -8px var(--st-accent-soft);
}
.op-theme-gallery-swatch {
  width: 34px;
  height: 28px;
  flex: none;
  border-radius: 7px;
  border: 1px solid var(--st-line-2);
  box-shadow: inset 0 -3px 0 var(--op-gallery-accent, transparent);
}
.op-theme-gallery-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 2px;
}
.op-theme-gallery-label {
  font-size: 12px;
  font-weight: 560;
  overflow-wrap: anywhere;
}
.op-theme-gallery-description {
  font-size: 10.5px;
  line-height: 1.32;
  color: var(--st-ink-3);
  overflow-wrap: anywhere;
}
.op-shortcut-row {
  gap: 10px;
}
.undo-shortcut {
  border-style: dashed;
}
.placement-notice {
  margin-top: 4px;
  min-height: 0;
  color: #FBBF24;
}
.backdrop[data-light="1"] .placement-notice {
  color: #B45309;
}
.placement-notice:empty {
  display: none;
}
/* Companions Tab: Unified Token Bridge (no split Swiss/Dock palette) */
.dock {
  --ink-primary: var(--st-ink-1);
  --ink-secondary: var(--st-ink-2);
  --ink-muted: var(--st-ink-3);
  --sw-trk: var(--st-hover);
  --sw-trk-bd: var(--st-line-2);
  --sw-sep: var(--st-line-1);
  --sw-surf-in: var(--st-card-bg);
  --swiss-cursor: var(--st-accent);
  --swiss-qpill-hover: var(--st-accent-soft);
  --swiss-baseline: var(--st-accent-line);
  --hairline-strong: var(--st-line-3);
}
.mascot-status-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 38px;
  padding: 9px 14px;
  border-radius: var(--st-r-card, 12px);
  border: 1px solid var(--st-line-1);
  background-color: var(--st-card-bg);
  background-image: var(--st-card-sheen);
  box-shadow: var(--st-card-shadow);
}
.mascot-status-left {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-primary);
}
.mascot-status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  corner-shape: round !important;
  flex: none;
  background: #64748B;
}
.mascot-status-dot[data-active="1"] {
  background: #22C55E;
  box-shadow: 0 0 8px rgba(34, 197, 94, 0.55);
}
.mascot-status-text {
  overflow-wrap: anywhere;
  line-height: 1.35;
}
.mascot-status-meta {
  font-family: ui-monospace, Consolas, monospace;
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  color: var(--ink-muted);
  white-space: nowrap;
  flex: none;
}
.mascot-group-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.mascot-group-left {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}
.mascot-beta-badge {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 6px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.02em;
  background: rgba(245, 158, 11, 0.16);
  color: #F59E0B;
}
.backdrop[data-light="1"] .mascot-beta-badge {
  background: rgba(217, 119, 6, 0.12);
  color: #B45309;
}
.mascot-reset-btn {
  appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  corner-shape: round !important;
  border: 1px solid transparent;
  background: transparent;
  color: var(--ink-muted);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  line-height: 1;
  transition: color 140ms ease, background-color 140ms ease, transform 180ms ease;
}
.mascot-reset-btn:hover {
  color: var(--ink-primary);
  background: var(--sw-trk);
  transform: rotate(-24deg);
}
.mascot-reset-btn[hidden] {
  display: none;
}
.mascot-preset-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.mascot-preset-card {
  appearance: none;
  padding: 11px 8px 10px;
  border-radius: calc(var(--st-r-card, 12px) - 2px);
  border: 1px solid var(--st-line-1);
  background-color: var(--st-subcard-bg);
  background-image: var(--st-card-sheen);
  box-shadow: inset 0 1px 0 var(--st-rim);
  color: var(--ink-primary);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
  cursor: pointer;
  font: inherit;
  transition: background-color 140ms ease, border-color 140ms ease, box-shadow 140ms ease, transform 120ms ease;
}
.mascot-preset-card:hover {
  background-color: var(--st-card-hover-bg);
  border-color: var(--hairline-strong);
  box-shadow: inset 0 1px 0 var(--st-rim), 0 6px 16px -6px var(--st-card-hover-glow);
}
.mascot-preset-card[data-active="1"],
.mascot-preset-card[aria-checked="true"] {
  background-color: var(--st-accent-soft);
  border-color: var(--st-accent);
  box-shadow: 0 0 0 1px var(--st-accent-line), inset 0 1px 0 var(--st-rim), 0 6px 18px -8px var(--st-accent-soft);
}
.mascot-preset-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-primary);
  line-height: 1.25;
}
.mascot-preset-sub {
  font-size: 10.5px;
  line-height: 1.3;
  color: var(--ink-muted);
}
.mascot-tavern-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.mascot-tavern-btn {
  min-width: 82px;
}
.mascot-quiet-strip {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 2px 4px;
  border-top: 1px solid var(--sw-sep);
}
.mascot-quiet-note {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--ink-muted);
}
.mascot-disable-btn {
  appearance: none;
  width: 100%;
  height: 34px;
  border-radius: 9px;
  border: 1px solid rgba(239, 68, 68, 0.24);
  background: rgba(239, 68, 68, 0.11);
  color: #F87171;
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease, opacity 140ms ease;
}
.backdrop[data-light="1"] .mascot-disable-btn {
  border-color: rgba(220, 38, 38, 0.22);
  background: rgba(220, 38, 38, 0.08);
  color: #DC2626;
}
.mascot-disable-btn:hover:not(:disabled) {
  background: rgba(239, 68, 68, 0.18);
  border-color: rgba(239, 68, 68, 0.42);
}
.mascot-disable-btn:disabled {
  opacity: 0.45;
  cursor: default;
}
.mascot-lineup {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  border-radius: calc(var(--st-r-card, 12px) - 2px);
  border: 1px solid var(--st-line-1);
  background: var(--st-subcard-bg);
  box-shadow: inset 0 1px 0 var(--st-rim);
}
.backdrop[data-light="1"] .mascot-lineup {
  border-color: rgba(15, 23, 42, 0.09);
  background: var(--st-subcard-bg);
}
.mascot-lineup-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.mascot-lineup-left {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.mascot-geo {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 7px;
  border-radius: 7px;
  background: var(--st-track-bg);
  border: 1px solid var(--st-line-1);
}
.mascot-geo-pip {
  display: inline-block;
  width: 9px;
  height: 9px;
  border-radius: 2px;
  flex: none;
}
.mascot-geo-pip[data-off="1"] {
  width: 12px;
  height: 4px;
  border-radius: 999px;
  corner-shape: round !important;
}
.mascot-geo-mini {
  display: inline-block;
  width: 5px;
  height: 5px;
  border-radius: 999px;
  corner-shape: round !important;
  background: #FB923C;
  flex: none;
}
.mascot-bond-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  corner-shape: round !important;
  font-size: 11px;
  font-weight: 600;
  font-family: ui-monospace, Consolas, monospace;
  font-variant-numeric: tabular-nums;
  background: var(--sw-trk);
  border: 1px solid var(--sw-trk-bd);
  color: var(--ink-secondary);
}
.mascot-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.mascot-chip {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  corner-shape: round !important;
  font-size: 11.5px;
  font-weight: 500;
  border: 1px solid var(--st-line-2);
  background: var(--sw-surf-in);
  color: var(--ink-primary);
}
.mascot-codex-host {
  padding: 10px 12px;
  border-radius: calc(var(--st-r-card, 12px) - 2px);
  border: 1px solid var(--sw-sep);
  background: var(--st-subcard-bg);
  box-shadow: inset 0 1px 0 var(--st-rim);
}
.mascot-codex-host .prism-row-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-primary);
}
.mascot-codex-host .ctrl-desc {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--ink-muted);
}
.mascot-codex-host .prism-codex-btn {
  appearance: none;
  border: 1px solid var(--st-line-2);
  background: var(--st-hover);
  color: var(--st-ink-1);
  border-radius: 9px;
  padding: 5px 11px;
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: inset 0 1px 0 var(--st-rim);
  transition: border-color 140ms ease, background-color 140ms ease;
}
.mascot-codex-host .prism-codex-btn:hover {
  border-color: var(--st-accent-line);
  background: var(--st-accent-soft);
}
.mascot-codex-host .prism-codex-live-dot,
.mascot-codex-host .prism-codex-track,
.mascot-codex-host .prism-codex-track-fill,
.mascot-codex-host .prism-codex-pet-bar,
.mascot-codex-host .prism-codex-pet-fill {
  corner-shape: round !important;
}

/* Wallpaper Engine Zone (Steam Workshop + DLC + Dynamic Scene Properties) */
.op-we-zone {
  gap: 12px;
}
.op-we-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--st-line-1);
}
.op-we-head-copy {
  min-width: 0;
  flex: 1 1 auto;
}
.op-we-title {
  font-size: 14px;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--st-ink-1);
  line-height: 1.32;
}
.op-we-subtitle {
  margin-top: 4px;
  font-size: 11.5px;
  color: var(--st-ink-3);
  line-height: 1.48;
}
.op-we-badge {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  corner-shape: round !important;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
  border: 1px solid rgba(245, 196, 81, 0.28);
  background: rgba(217, 158, 38, 0.14);
  color: #F2BE4B;
}
.backdrop[data-light="1"] .op-we-badge[data-state="need-dlc"] {
  border-color: rgba(217, 119, 6, 0.30);
  background: rgba(217, 119, 6, 0.11);
  color: #B45309;
}
.op-we-badge[data-state="ready"] {
  border-color: rgba(52, 211, 153, 0.32);
  background: rgba(16, 185, 129, 0.14);
  color: #34D399;
}
.backdrop[data-light="1"] .op-we-badge[data-state="ready"] {
  border-color: rgba(5, 150, 105, 0.28);
  background: rgba(5, 150, 105, 0.10);
  color: #047857;
}
.op-we-badge[data-state="live"] {
  border-color: var(--st-accent-line);
  background: var(--st-accent-soft);
  color: var(--st-accent);
  box-shadow: 0 0 12px -2px var(--st-accent-soft);
}
.op-we-subcard {
  border: 1px solid var(--st-line-1);
  border-radius: calc(var(--st-r-card, 12px) - 2px);
  background: var(--st-subcard-bg);
  box-shadow: inset 0 1px 0 var(--st-rim);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: border-color 180ms ease, box-shadow 180ms ease;
}
.backdrop[data-light="1"] .op-we-subcard {
  background: var(--st-subcard-bg);
}
.op-we-subcard[data-highlight="1"] {
  border-color: rgba(245, 196, 81, 0.72);
  box-shadow: 0 0 0 2px rgba(245, 196, 81, 0.20);
}
.op-we-workshop[data-open="0"] .op-we-caret {
  transform: rotate(-90deg);
}
.op-we-collapse-btn {
  appearance: none;
  width: 100%;
  border: 0;
  background: transparent;
  padding: 0;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: var(--st-ink-2);
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: color 140ms ease;
}
.op-we-collapse-btn:hover {
  color: var(--st-ink-1);
}
.op-we-subcard-title {
  min-width: 0;
}
.op-we-caret {
  font-size: 11px;
  color: var(--st-ink-3);
  transition: transform 160ms ease;
}
.op-we-collapse-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--st-line-1);
}
.op-we-collapse-body[hidden] {
  display: none;
}
.op-we-input {
  width: 100%;
  min-height: 34px;
  padding: 7px 11px;
  border-radius: var(--op-control-radius, 8px);
  border: 1px solid var(--st-line-2);
  background: var(--st-input-bg);
  color: var(--st-ink-1);
  font-family: var(--op-font-mono, ui-monospace, Consolas, monospace);
  font-size: 12px;
  outline: none;
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.op-we-input::placeholder {
  color: var(--st-ink-3);
}
.op-we-input:focus {
  border-color: var(--st-accent);
  box-shadow: 0 0 0 2px var(--st-accent-soft);
}
.op-we-root-input {
  letter-spacing: 0.01em;
}
.op-we-btn-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.op-we-btn {
  appearance: none;
  min-height: var(--op-control-lg, 32px);
  min-width: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
  padding: 6px 12px;
  border-radius: var(--op-control-radius, 8px);
  border: 1px solid var(--st-line-2);
  background: var(--st-hover);
  color: var(--st-ink-1);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: inset 0 1px 0 var(--st-rim);
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}
.op-we-btn:hover:not(:disabled) {
  border-color: var(--st-accent-line);
  background: var(--st-accent-soft);
}
.op-we-btn-primary {
  background: var(--st-elevated-bg);
  border-color: var(--st-line-3);
  font-weight: 600;
}
.op-we-btn-primary:hover:not(:disabled) {
  border-color: var(--st-accent);
  background: var(--st-accent-soft);
}
.op-we-btn-danger {
  border-color: rgba(239, 68, 68, 0.30);
  background: rgba(239, 68, 68, 0.12);
  color: #F87171;
}
.backdrop[data-light="1"] .op-we-btn-danger {
  border-color: rgba(220, 38, 38, 0.26);
  background: rgba(220, 38, 38, 0.08);
  color: #DC2626;
}
.op-we-btn-sm {
  min-height: var(--op-control-sm, 24px);
  padding: 3px 8px;
  font-size: 11px;
}
.op-we-status-line {
  font-size: 11.5px;
  color: var(--st-ink-3);
  line-height: 1.45;
  overflow-wrap: anywhere;
}
.op-we-status-line[hidden] {
  display: none;
}
.op-we-status-line[data-tone="ok"] {
  color: #34D399;
}
.backdrop[data-light="1"] .op-we-status-line[data-tone="ok"] {
  color: #047857;
}
.op-we-status-line[data-tone="error"] {
  color: #F87171;
}
.backdrop[data-light="1"] .op-we-status-line[data-tone="error"] {
  color: #DC2626;
}
.op-we-dlc {
  gap: 0;
}
.op-we-zip-input {
  display: none;
}
.op-we-dlc-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.op-we-dlc-note {
  font-size: 12px;
  color: var(--st-ink-2);
  line-height: 1.5;
}
.op-we-dlc-ready-row {
  display: flex;
  flex-direction: column;
  gap: 9px;
}
.op-we-dlc-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 11.5px;
}
.op-we-dlc-ver {
  font-weight: 600;
  color: var(--st-ink-1);
  font-family: var(--op-font-mono, ui-monospace, Consolas, monospace);
}
.op-we-we-indicator {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--st-ink-3);
}
.op-we-we-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  corner-shape: round !important;
  flex: none;
  background: #64748B;
}
.op-we-we-dot[data-found="1"] {
  background: #22C55E;
  box-shadow: 0 0 6px rgba(34, 197, 94, 0.55);
}
.op-we-we-dot[data-found="0"] {
  background: #F59E0B;
}
.op-we-gallery {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.op-we-gallery[hidden] {
  display: none;
}
.op-we-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.op-we-filters {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 5px;
}
.op-we-filter-pill {
  appearance: none;
  min-height: var(--op-control-sm, 24px);
  padding: 3px 10px;
  border-radius: 999px;
  corner-shape: round !important;
  border: 1px solid var(--st-line-1);
  background: var(--st-hover);
  color: var(--st-ink-2);
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
}
.op-we-filter-pill:hover {
  color: var(--st-ink-1);
  border-color: var(--st-line-3);
}
.op-we-filter-pill[aria-pressed="true"] {
  border-color: var(--st-accent);
  background: var(--st-accent-soft);
  color: var(--st-ink-1);
  font-weight: 600;
}
.op-we-search-input {
  flex: 1 1 130px;
  min-width: 110px;
  min-height: var(--op-control-md, 28px);
  padding: 4px 10px;
  font-family: inherit;
}
.op-we-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}
.op-we-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  border-radius: calc(var(--st-r-card, 12px) - 2px);
  border: 1px solid var(--st-line-1);
  background-color: var(--st-subcard-bg);
  background-image: var(--st-card-sheen);
  box-shadow: inset 0 1px 0 var(--st-rim);
  overflow: hidden;
  transition: border-color 140ms ease, background-color 140ms ease, box-shadow 140ms ease;
}
.op-we-card:hover {
  border-color: var(--st-line-3);
  background-color: var(--st-card-hover-bg);
  box-shadow: inset 0 1px 0 var(--st-rim), 0 6px 16px -6px var(--st-card-hover-glow);
}
.op-we-card[data-active="1"] {
  border-color: var(--st-accent);
  background-color: var(--st-accent-soft);
  box-shadow: 0 0 0 1px var(--st-accent-line), inset 0 1px 0 var(--st-rim);
}
.op-we-card-media {
  position: relative;
  aspect-ratio: 16 / 9;
  background: rgba(0, 0, 0, 0.34);
  overflow: hidden;
}
.op-we-card-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.op-we-card-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
  color: var(--st-ink-3);
}
.op-we-type-tag {
  position: absolute;
  top: 6px;
  right: 6px;
  padding: 2px 7px;
  border-radius: 999px;
  corner-shape: round !important;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  background: rgba(10, 12, 18, 0.78);
  color: #F1F5F9;
  border: 1px solid rgba(255, 255, 255, 0.16);
}
.op-we-card-body {
  padding: 8px 9px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  flex: 1;
}
.op-we-card-title {
  font-size: 12px;
  font-weight: 550;
  color: var(--st-ink-1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.op-we-card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: auto;
}
.op-pe-ai-card {
  margin-top: 6px;
  padding: 12px 13px;
  gap: 10px;
}
.op-pe-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}
.op-pe-card-titles {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.op-pe-card-title {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--st-ink-1);
}
.op-pe-card-sub {
  font-size: 11px;
  line-height: 1.42;
  color: var(--st-ink-3);
}
.op-pe-model-badge {
  flex: none;
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 2px 8px;
  border-radius: 999px;
  corner-shape: round !important;
  font-size: 10.5px;
  font-weight: 550;
  font-family: var(--op-font-mono, ui-monospace, Consolas, monospace);
  color: var(--st-ink-1);
  background: var(--st-accent-soft);
  border: 1px solid var(--st-accent-line);
}
.op-pe-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.op-pe-field-lbl {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--st-ink-2);
}
.op-pe-select-row {
  display: flex;
  align-items: center;
  gap: 7px;
}
.op-pe-select {
  flex: 1 1 auto;
  min-width: 0;
  font-family: inherit;
  cursor: pointer;
}
.op-pe-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 2px;
}
.op-pe-toggle-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.op-we-empty {
  font-size: 11.5px;
  color: var(--st-ink-3);
  padding: 6px 2px;
}
.op-we-empty[hidden] {
  display: none;
}
.op-we-props {
  gap: 10px;
}
.op-we-props[hidden] {
  display: none;
}
.op-we-props-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--st-line-1);
}
.op-we-props-title {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--st-ink-1);
  min-width: 0;
  overflow-wrap: anywhere;
}
.op-we-props-head-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}
.op-we-props-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.op-we-prop-sep {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--st-ink-3);
  padding-top: 6px;
  border-top: 1px solid var(--st-line-1);
}
.op-we-prop-sep[hidden] {
  display: none;
}
.op-we-prop-row {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.op-we-prop-row[hidden] {
  display: none;
}
.op-we-prop-row-inline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.op-we-prop-row-inline[hidden] {
  display: none;
}
.op-we-prop-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.op-we-prop-lbl {
  font-size: 12px;
  font-weight: 500;
  color: var(--st-ink-1);
}
.op-we-prop-val {
  font-size: 11px;
  font-family: var(--op-font-mono, ui-monospace, Consolas, monospace);
  font-variant-numeric: tabular-nums;
  color: var(--st-ink-2);
  padding: 1px 6px;
  border-radius: 6px;
  background: var(--st-track-bg);
  border: 1px solid var(--st-line-1);
}
.op-we-slider {
  width: 100%;
}
.op-we-checkbox {
  width: 16px;
  height: 16px;
  accent-color: var(--st-accent);
  cursor: pointer;
  flex: none;
}
.op-we-select {
  width: 100%;
  min-height: var(--op-control-lg, 32px);
  padding: 5px 9px;
  border-radius: var(--op-control-radius, 8px);
  border: 1px solid var(--st-line-2);
  background: var(--st-input-bg);
  color: var(--st-ink-1);
  font: inherit;
  font-size: 12px;
}
.op-we-color-wrap {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.op-we-color {
  width: 34px;
  height: 24px;
  padding: 1px;
  border-radius: 6px;
  border: 1px solid var(--st-line-2);
  background: var(--st-input-bg);
  cursor: pointer;
}
@media (max-width: 440px) {
  .op-we-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 620px) {
  .dock { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); }
  .rail { flex-direction: row; overflow-x: auto; border-right: 0; border-bottom: 1px solid var(--st-line-1); padding: 8px; }
  .brand, .nav-icon { display: none; }
  .nav { flex-direction: row; }
  .nav-btn { flex: none; white-space: nowrap; padding: 6px 10px; }
  .nav-btn[data-active="1"]::before { left: 22%; right: 22%; top: auto; bottom: 1px; width: auto; height: 2px; }
  .stage-head { gap: 8px; padding: 10px 12px; }
  .row-inline { flex-wrap: wrap; }
}
@media (max-width: 420px) {
  .master-lbl { font-size: 11px; }
  .rail-foot { gap: 4px; }
  .stage-meta { flex: none; max-width: 100%; gap: 6px; }
  .body { padding-inline: 12px; }
}
@media (forced-colors: active) {
  .toggle::after { border: 2px solid ButtonText; }
  .slider::-webkit-slider-runnable-track { background: ButtonText; }
  .slider::-webkit-slider-thumb { border-color: ButtonText; }
  .toggle[aria-checked="true"]::after { forced-color-adjust: none; background: Highlight; border-color: Highlight; }
  button[aria-pressed="true"], .nav-btn[data-active="1"] {
    outline: 2px solid Highlight;
    outline-offset: -3px;
    text-decoration: underline;
  }
  .dock :focus-visible { outline: 2px dashed CanvasText; outline-offset: 2px; }
  .wp-apply:focus-visible { outline-offset: -3px; }
}
@media (prefers-reduced-motion: no-preference) {
  .backdrop:not([data-motion="off"]) :is(.btn, .nav-btn, .close-btn, .dock-tool-btn, .dock-mod-pill, .seg button, .acc-pill, .prism-codex-btn, .op-we-btn, .op-we-filter-pill):not(:disabled) {
    transition:
      scale 240ms var(--op-ease-spring, cubic-bezier(0.34, 1.4, 0.64, 1)),
      background-color 140ms ease,
      border-color 140ms ease,
      color 140ms ease,
      box-shadow 140ms ease;
  }
  .backdrop:not([data-motion="off"]) :is(.btn, .nav-btn, .close-btn, .dock-tool-btn, .dock-mod-pill, .seg button, .acc-pill, .prism-codex-btn, .op-we-btn, .op-we-filter-pill):not(:disabled):active {
    scale: 0.94;
    transition-duration: 65ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }
  .backdrop:not([data-motion="off"]) :is(.wp-card, .mascot-preset-card, .swiss-theme-card):not(:disabled) {
    transition:
      scale 220ms var(--op-ease-spring, cubic-bezier(0.34, 1.4, 0.64, 1)),
      border-color 140ms ease,
      background-color 140ms ease,
      box-shadow 140ms ease;
  }
  .backdrop:not([data-motion="off"]) :is(.wp-card, .mascot-preset-card, .swiss-theme-card):not(:disabled):active {
    scale: 0.985;
    transition-duration: 65ms;
    transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
  }
}
.backdrop[data-motion="off"], .backdrop[data-motion="off"] *,
.backdrop[data-motion="off"] *::before, .backdrop[data-motion="off"] *::after {
  transition: none !important;
  animation: none !important;
}
.backdrop[data-motion="off"] .slider::-webkit-slider-thumb { transition: none; }
@media (prefers-reduced-motion: reduce) {
  .backdrop, .backdrop *, .backdrop *::before, .backdrop *::after {
    transition: none !important;
    animation: none !important;
  }
  .slider::-webkit-slider-thumb { transition: none; }
}
`

function dockEl(tag, attrs, children) {
  const node = document.createElement(tag)
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null) continue
      if (k === 'className') node.className = v
      else if (k === 'text') node.textContent = v
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v)
      else node.setAttribute(k, String(v))
    }
  }
  if (Array.isArray(children)) {
    for (const child of children) {
      if (child) node.appendChild(child)
    }
  }
  return node
}

function dockSvg(paths, className) {
  const svg = document.createElementNS(DOCK_SVG_NS, 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '1.7')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  svg.setAttribute('aria-hidden', 'true')
  if (className) svg.setAttribute('class', className)
  for (const d of paths) {
    const p = document.createElementNS(DOCK_SVG_NS, 'path')
    p.setAttribute('d', d)
    svg.appendChild(p)
  }
  return svg
}

function studioSvgEl(tag, attrs, children) {
  const el = document.createElementNS(DOCK_SVG_NS, tag)
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null) continue
      el.setAttribute(k, String(v))
    }
  }
  if (Array.isArray(children)) {
    for (const child of children) {
      if (child) el.appendChild(child)
    }
  }
  return el
}

function studioBuildClassicArtwork(isLight) {
  const p = isLight ? 'cl' : 'cd'
  const defs = studioSvgEl('defs', null, [
    studioSvgEl('linearGradient', { id: `${p}-bg`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, isLight ? [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#DCE5F0' }),
      studioSvgEl('stop', { offset: '55%', 'stop-color': '#EEF3F9' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#D7E1EE' }),
    ] : [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#0B0F18' }),
      studioSvgEl('stop', { offset: '52%', 'stop-color': '#141B29' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#0B0E15' }),
    ]),
    studioSvgEl('radialGradient', { id: `${p}-glow`, cx: '34%', cy: '44%', r: '52%' }, isLight ? [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#FFFFFF', 'stop-opacity': '0.95' }),
      studioSvgEl('stop', { offset: '60%', 'stop-color': '#CBD8EC', 'stop-opacity': '0.35' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#CBD8EC', 'stop-opacity': '0' }),
    ] : [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#60A5FA', 'stop-opacity': '0.32' }),
      studioSvgEl('stop', { offset: '48%', 'stop-color': '#A78BFA', 'stop-opacity': '0.14' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#0B0F18', 'stop-opacity': '0' }),
    ]),
    studioSvgEl('linearGradient', { id: `${p}-prism-l`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, isLight ? [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#FFFFFF', 'stop-opacity': '0.96' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#CFDCEB', 'stop-opacity': '0.82' }),
    ] : [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#60A5FA', 'stop-opacity': '0.46' }),
      studioSvgEl('stop', { offset: '58%', 'stop-color': '#1E293B', 'stop-opacity': '0.86' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#0F172A', 'stop-opacity': '0.95' }),
    ]),
    studioSvgEl('linearGradient', { id: `${p}-prism-r`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, isLight ? [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#E2EAF4', 'stop-opacity': '0.88' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#BCC9DA', 'stop-opacity': '0.78' }),
    ] : [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#93C5FD', 'stop-opacity': '0.32' }),
      studioSvgEl('stop', { offset: '50%', 'stop-color': '#334155', 'stop-opacity': '0.72' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#0B101C', 'stop-opacity': '0.92' }),
    ]),
    studioSvgEl('linearGradient', { id: `${p}-slab`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, isLight ? [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#FFFFFF' }),
      studioSvgEl('stop', { offset: '68%', 'stop-color': '#F3F6FA' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#E4EBF4' }),
    ] : [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#232735' }),
      studioSvgEl('stop', { offset: '52%', 'stop-color': '#151822' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#0D1017' }),
    ]),
    studioSvgEl('linearGradient', { id: `${p}-rim`, x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, isLight ? [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#93C5FD', 'stop-opacity': '0.65' }),
      studioSvgEl('stop', { offset: '50%', 'stop-color': '#FFFFFF', 'stop-opacity': '0.9' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#CBD5E1', 'stop-opacity': '0.5' }),
    ] : [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#60A5FA', 'stop-opacity': '0.88' }),
      studioSvgEl('stop', { offset: '38%', 'stop-color': '#C084FC', 'stop-opacity': '0.78' }),
      studioSvgEl('stop', { offset: '74%', 'stop-color': '#F59E0B', 'stop-opacity': '0.72' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#38BDF8', 'stop-opacity': '0.28' }),
    ]),
  ])
  return studioSvgEl('svg', {
    class: 'swiss-theme-svg',
    viewBox: '0 0 360 114',
    preserveAspectRatio: 'xMidYMid slice',
    'aria-hidden': 'true',
  }, [
    defs,
    studioSvgEl('rect', { x: '0', y: '0', width: '360', height: '114', fill: `url(#${p}-bg)` }),
    studioSvgEl('rect', { x: '0', y: '0', width: '360', height: '114', fill: `url(#${p}-glow)` }),
    // Studio table surface & subtle perspective reflection
    studioSvgEl('polygon', {
      points: '0,68 360,54 360,114 0,114',
      fill: isLight ? 'rgba(255,255,255,0.44)' : 'rgba(255,255,255,0.03)',
    }),
    // Soft floor shadow under prism & slab
    studioSvgEl('ellipse', {
      cx: '104', cy: '86', rx: '48', ry: '11',
      fill: isLight ? 'rgba(30,41,59,0.12)' : 'rgba(0,0,0,0.52)',
    }),
    studioSvgEl('ellipse', {
      cx: '214', cy: '94', rx: '96', ry: '16',
      fill: isLight ? 'rgba(30,41,59,0.14)' : 'rgba(0,0,0,0.62)',
    }),
    // Refracted spectrum caustic light beam on studio table
    studioSvgEl('polygon', {
      points: '64,84 128,60 172,72 108,98',
      fill: isLight ? 'rgba(147,197,253,0.18)' : 'rgba(96,165,250,0.16)',
    }),
    // Isometric glass triangular prism
    studioSvgEl('polygon', {
      points: '106,10 66,80 112,84',
      fill: `url(#${p}-prism-l)`,
      stroke: isLight ? 'rgba(255,255,255,0.9)' : 'rgba(147,197,253,0.48)',
      'stroke-width': '1',
    }),
    studioSvgEl('polygon', {
      points: '106,10 112,84 156,56 146,12',
      fill: `url(#${p}-prism-r)`,
      stroke: isLight ? 'rgba(255,255,255,0.75)' : 'rgba(196,181,253,0.34)',
      'stroke-width': '1',
    }),
    studioSvgEl('line', {
      x1: '106', y1: '10', x2: '112', y2: '84',
      stroke: isLight ? '#FFFFFF' : 'rgba(224,242,254,0.76)',
      'stroke-width': '1.2',
    }),
    // Sleek rounded obsidian / porcelain hardware slab
    studioSvgEl('rect', {
      x: '130', y: '40', width: '170', height: '54', rx: '20',
      fill: `url(#${p}-slab)`,
      stroke: isLight ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.12)',
      'stroke-width': '1',
    }),
    // Top specular highlight bevel on slab
    studioSvgEl('rect', {
      x: '136', y: '43', width: '158', height: '42', rx: '16',
      fill: 'none',
      stroke: isLight ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.06)',
      'stroke-width': '1',
    }),
    // Prismatic edge reflection along lower slab rim
    studioSvgEl('path', {
      d: 'M146 93 H282',
      fill: 'none',
      stroke: `url(#${p}-rim)`,
      'stroke-width': '2',
      'stroke-linecap': 'round',
    }),
  ])
}

function studioBuildBorealisArtwork(isLight) {
  const p = isLight ? 'bl' : 'bd'
  const defs = studioSvgEl('defs', null, [
    studioSvgEl('linearGradient', { id: `${p}-bg`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, isLight ? [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#FAF1E6' }),
      studioSvgEl('stop', { offset: '55%', 'stop-color': '#F5E5D5' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#F8EBDC' }),
    ] : [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#090E1B' }),
      studioSvgEl('stop', { offset: '56%', 'stop-color': '#111C32' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#0B1221' }),
    ]),
    studioSvgEl('radialGradient', { id: `${p}-aurora`, cx: '68%', cy: '36%', r: '44%' }, isLight ? [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#FFF7ED', 'stop-opacity': '0.96' }),
      studioSvgEl('stop', { offset: '42%', 'stop-color': '#FDBA74', 'stop-opacity': '0.54' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#F5E5D5', 'stop-opacity': '0' }),
    ] : [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#38BDF8', 'stop-opacity': '0.72' }),
      studioSvgEl('stop', { offset: '38%', 'stop-color': '#3B82F6', 'stop-opacity': '0.38' }),
      studioSvgEl('stop', { offset: '75%', 'stop-color': '#6366F1', 'stop-opacity': '0.12' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#090E1B', 'stop-opacity': '0' }),
    ]),
    studioSvgEl('linearGradient', { id: `${p}-disc`, x1: '15%', y1: '10%', x2: '88%', y2: '95%' }, isLight ? [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#FFF9F2' }),
      studioSvgEl('stop', { offset: '62%', 'stop-color': '#F6E7D7' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#EAD4BF' }),
    ] : [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#1D2230' }),
      studioSvgEl('stop', { offset: '55%', 'stop-color': '#121620' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#0A0D14' }),
    ]),
    studioSvgEl('linearGradient', { id: `${p}-arc`, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, isLight ? [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#FDBA74', 'stop-opacity': '0.9' }),
      studioSvgEl('stop', { offset: '50%', 'stop-color': '#FFFFFF', 'stop-opacity': '1' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#FB923C', 'stop-opacity': '0.6' }),
    ] : [
      studioSvgEl('stop', { offset: '0%', 'stop-color': '#7DD3FC', 'stop-opacity': '0.96' }),
      studioSvgEl('stop', { offset: '48%', 'stop-color': '#38BDF8', 'stop-opacity': '0.92' }),
      studioSvgEl('stop', { offset: '100%', 'stop-color': '#6366F1', 'stop-opacity': '0.45' }),
    ]),
  ])
  const children = [
    defs,
    studioSvgEl('rect', { x: '0', y: '0', width: '360', height: '114', fill: `url(#${p}-bg)` }),
    studioSvgEl('rect', { x: '0', y: '0', width: '360', height: '114', fill: `url(#${p}-aurora)` }),
    // Layered kiln-ceramic wave ribbons
    studioSvgEl('path', {
      d: 'M-10 74 C 60 80, 118 42, 198 32 C 254 25, 310 52, 370 72 L 370 118 L -10 118 Z',
      fill: isLight ? '#E08E6D' : '#C87456',
      opacity: isLight ? '0.92' : '0.88',
    }),
    studioSvgEl('path', {
      d: 'M-10 86 C 64 92, 124 54, 206 42 C 266 34, 318 64, 370 86 L 370 118 L -10 118 Z',
      fill: isLight ? '#9E99BD' : '#58678C',
      opacity: '0.92',
    }),
    studioSvgEl('path', {
      d: 'M-10 98 C 72 104, 134 66, 214 54 C 276 46, 326 78, 370 98 L 370 118 L -10 118 Z',
      fill: isLight ? '#9FBAA9' : '#2C6975',
      opacity: '0.94',
    }),
    // Rising ceramic sphere / sun disc
    studioSvgEl('circle', {
      cx: '220', cy: '98', r: '64',
      fill: `url(#${p}-disc)`,
      stroke: isLight ? 'rgba(255,255,255,0.86)' : 'rgba(255,255,255,0.12)',
      'stroke-width': '1',
    }),
    // Glowing aurora / sunrise horizon rim arc
    studioSvgEl('path', {
      d: 'M172 54 A 64 64 0 0 1 281 76',
      fill: 'none',
      stroke: `url(#${p}-arc)`,
      'stroke-width': isLight ? '2.4' : '2.6',
      'stroke-linecap': 'round',
    }),
  ]
  if (isLight) {
    // Subtle sunlit porcelain cloud-scallop accents in top-right matching light Borealis cover
    children.push(
      studioSvgEl('circle', { cx: '312', cy: '26', r: '26', fill: '#F9ECE0', stroke: 'rgba(217,119,87,0.18)', 'stroke-width': '1' }),
      studioSvgEl('circle', { cx: '344', cy: '44', r: '24', fill: '#F6E5D4', stroke: 'rgba(217,119,87,0.16)', 'stroke-width': '1' }),
    )
  }
  return studioSvgEl('svg', {
    class: 'swiss-theme-svg',
    viewBox: '0 0 360 114',
    preserveAspectRatio: 'xMidYMid slice',
    'aria-hidden': 'true',
  }, children)
}

function studioNumberSections(container) {
  let idx = 0
  for (const titleEl of container.querySelectorAll('.group-title')) {
    if (titleEl.querySelector('.group-idx')) continue
    idx += 1
    const raw = titleEl.textContent || ''
    const num = String(idx).padStart(2, '0')
    titleEl.textContent = ''
    titleEl.append(
      dockEl('span', { className: 'group-idx', 'aria-hidden': 'true', text: `${num} /` }),
      dockEl('span', { className: 'group-heading', text: raw }),
    )
  }
}

export function createStudioPanel(store, services = {}) {
  const wallpaperSvc = services.wallpaper || null
  const mascotSvc = services.mascots || null
  const uxSvc = services.uxEnhancements || null
  const conflictSvc = services.conflictGuard || null
  const hotReloadSvc = services.hotReload || null
  const hostCtx = services.ctx || null
  let host = null
  let shadow = null
  let backdrop = null
  let isOpen = false
  let activeTab = 'appearance'
  let ghostMode = false
  let modifiedOnly = false
  let statusText = ''
  let statusTimer = null
  let activeSlider = null
  let writingSlider = false
  let pendingRenderAfterDrag = false
  let savedScrollByTab = {}
  let captureCancel = null
  let undoKey = null
  let returnFocus = null
  let cssDraft = null
  let keepCssDraft = false
  let stopPlacement = null
  let stopCompanions = null
  let weZoneCtrl = null
  let revealPeSettings = false
  let peAiCardCtrl = null
  let peAiCardLocale = ''
  let dockAnimTimer = null
  let lastPublishedOpen = false
  let lastHostPush = false
  let currentTab = activeTab
  let selectedWallpaperIds = new Set()
  const index = prismSettingIndex(DOCK_TABS, services)

  const syncHostDockLayout = ({ open = false, side = false, push = false, width = 0, resizing = false, animate = false, disposing = false } = {}) => {
    const root = typeof document !== 'undefined' ? document.documentElement : null
    if (!root) return
    const nextPush = Boolean(open && side && push && width > 0)
    if (open) root.setAttribute('data-dsh-prism-dock-open', '1')
    else root.removeAttribute('data-dsh-prism-dock-open')

    if (nextPush) {
      root.setAttribute('data-dsh-prism-dock-push', '1')
      root.style?.setProperty?.('--op-studio-dock-w', `${Math.round(width)}px`)
    } else {
      root.removeAttribute('data-dsh-prism-dock-push')
      root.style?.removeProperty?.('--op-studio-dock-w')
    }

    if (resizing && nextPush) root.setAttribute('data-dsh-prism-dock-resizing', '1')
    else root.removeAttribute('data-dsh-prism-dock-resizing')

    if (disposing) {
      lastHostPush = false
      if (dockAnimTimer) { clearTimeout(dockAnimTimer); dockAnimTimer = null }
      root.removeAttribute('data-dsh-prism-dock-anim')
    } else if (animate || nextPush !== lastHostPush) {
      lastHostPush = nextPush
      if (dockAnimTimer) { clearTimeout(dockAnimTimer); dockAnimTimer = null }
      if (!resizing) {
        root.setAttribute('data-dsh-prism-dock-anim', '1')
        dockAnimTimer = setTimeout(() => {
          dockAnimTimer = null
          if (typeof document !== 'undefined') {
            document.documentElement?.removeAttribute?.('data-dsh-prism-dock-anim')
          }
        }, 260)
      }
    }

    if (open !== lastPublishedOpen) {
      lastPublishedOpen = open
      if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
        try {
          window.dispatchEvent(new CustomEvent('dsh-prism-studio-state', {
            detail: { open, side, push: nextPush, width: nextPush ? Math.round(width) : 0 },
          }))
        } catch { /* ignore */ }
      }
    }
  }

  const disposeWeZone = () => {
    if (!weZoneCtrl) return
    try { weZoneCtrl.dispose() } catch { /* ignore */ }
    weZoneCtrl = null
  }

  const disposePeAiCard = () => {
    if (!peAiCardCtrl) return
    try { peAiCardCtrl.dispose() } catch { /* ignore */ }
    peAiCardCtrl = null
    peAiCardLocale = ''
  }

  const setToast = (msg) => {
    statusText = msg
    const show = () => {
      const pill = shadow?.querySelector('.toast-pill')
      if (pill) pill.textContent = statusText
    }
    show()
    clearTimeout(statusTimer)
    statusTimer = setTimeout(() => { statusText = ''; show() }, 4000)
  }

  const switchTab = (id) => {
    captureCancel?.()
    modifiedOnly = false
    activeTab = id
    render()
    shadow.querySelector('.nav-btn[data-active="1"]')?.focus({ preventScroll: true })
  }

  const toggleHostTheme = () => {
    const isLightNow = !(document.body && document.body.hasAttribute('data-ds-dark-theme'))
    const nextTheme = isLightNow ? 'dark' : 'light'
    let themeSvc = null
    try {
      themeSvc = typeof hostCtx?.get === 'function' ? hostCtx.get('theme') : hostCtx?.theme
    } catch { themeSvc = null }
    if (themeSvc && typeof themeSvc.setTheme === 'function') {
      try {
        themeSvc.setTheme(nextTheme)
        return
      } catch { /* fall through */ }
    }
    const nativeBtn = document.querySelector?.('[data-theme-toggle], button[data-testid="theme-toggle"]')
    if (nativeBtn && typeof nativeBtn.click === 'function') {
      try { nativeBtn.click() } catch { /* ignore */ }
      const stillLight = !(document.body && document.body.hasAttribute('data-ds-dark-theme'))
      if (stillLight !== isLightNow) return
    }
    if (document.body) {
      if (isLightNow) document.body.setAttribute('data-ds-dark-theme', '')
      else document.body.removeAttribute('data-ds-dark-theme')
      syncBackdropAttrs()
      updateThemeVisuals(!isLightNow)
    }
  }

  const searchBar = (t, modInfo) => {
    const input = dockEl('input', {
      className: 'op-settings-search', type: 'search', placeholder: t('dockFind'),
      'aria-label': t('dockSearch'), autocomplete: 'off', role: 'combobox',
      'aria-expanded': 'false', 'aria-controls': 'op-search-list', 'aria-autocomplete': 'list',
    })
    const list = dockEl('div', { id: 'op-search-list', role: 'listbox', className: 'search-hits', hidden: '' })
    let selected = 0
    const hide = () => {
      list.hidden = true
      input.setAttribute('aria-expanded', 'false')
      input.removeAttribute('aria-activedescendant')
    }
    const select = (pos) => {
      const all = list.querySelectorAll('button')
      if (!all.length) return
      selected = (pos + all.length) % all.length
      all.forEach((btn, i) => btn.setAttribute('aria-selected', String(i === selected)))
      input.setAttribute('aria-activedescendant', all[selected].id)
      all[selected].scrollIntoView?.({ block: 'nearest' })
    }
    const refresh = () => {
      list.replaceChildren()
      hide()
      if (!input.value.trim()) return
      for (const item of prismSettingsSearch(index, input.value)) {
        const btn = dockEl('button', {
          type: 'button', role: 'option', tabindex: '-1', id: 'opt-' + item.key,
          onClick: () => {
            switchTab(item.tab)
            const el = shadow.querySelector('[data-setting="' + item.key + '"]')
            if (!el) return
            el.classList.add('search-mark')
            const focusable = 'button:not(:disabled), input:not([type="file"]), textarea, select'
            const target = el.matches(focusable) ? el : el.querySelector('[aria-pressed="true"]:not(:disabled)') || el.querySelector(focusable)
            if (!target) el.tabIndex = -1
            ;(target || el).focus({ preventScroll: true })
            el.scrollIntoView?.({ block: 'center' })
          },
        }, [dockEl('span', { text: t(item.key) }), dockEl('small', { text: t(item.labelKey) })])
        list.appendChild(btn)
      }
      if (!list.childElementCount) list.textContent = t('dockNoHits')
      list.hidden = false
      input.setAttribute('aria-expanded', 'true')
      select(0)
    }
    input.addEventListener('input', refresh)
    input.addEventListener('focus', refresh)
    bindPrismSearchKeys(input, e => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        input.value = ''
        hide()
        shadow.querySelector('.nav-btn[data-active="1"]')?.focus({ preventScroll: true })
      } else if (!list.hidden && ['ArrowUp', 'ArrowDown', 'Enter'].includes(e.key)) {
        e.preventDefault()
        e.stopPropagation()
        if (e.key === 'Enter') list.querySelectorAll('button')[selected]?.click()
        else select(selected + (e.key === 'ArrowDown' ? 1 : -1))
      }
    })
    const searchField = dockEl('div', { className: 'search-field' }, [
      dockSvg(['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M20 20l-4.2-4.2'], 'search-ico'),
      input,
    ])
    const modCount = modInfo ? modInfo.count : 0
    const modText = modCount > 0
      ? t('dockModPill').replace('{n}', String(modCount))
      : t('dockModEmpty')
    const modPill = dockEl('button', {
      type: 'button',
      className: 'dock-mod-pill',
      'data-count': String(modCount),
      'aria-pressed': modifiedOnly ? 'true' : 'false',
      title: t('dockModTitle').replace('{n}', String(modCount)),
      text: modText,
      onClick: () => {
        modifiedOnly = !modifiedOnly
        render()
      },
    })
    const bar = dockEl('div', { className: 'search-wrap' }, [searchField, modPill, list])
    bar.addEventListener('focusout', e => { if (!bar.contains(e.relatedTarget)) hide() })
    return bar
  }

  // HTML inert on the entire app also tells host controllers the active
  // composer disappeared. Use CSS interactivity and a focus guard instead.
  let releaseModal = null
  const setModal = (dock, modal) => {
    if (!modal) {
      dock?.removeAttribute('aria-modal')
      releaseModal?.()
      return
    }
    dock.setAttribute('aria-modal', 'true')
    if (releaseModal) return
    const guardFocus = event => {
      if (event.target === host || event.target?.closest?.(STUDIO_CHILD_MODAL)) return
      if (document.querySelector(STUDIO_CHILD_MODAL)) return
      shadow?.querySelector('.dock')?.focus({ preventScroll: true })
    }
    if (document.activeElement && document.activeElement !== host && document.activeElement !== document.body) {
      returnFocus = document.activeElement
    }
    document.body.setAttribute('data-dsh-prism-studio-modal', '1')
    document.addEventListener('focusin', guardFocus, true)
    releaseModal = () => {
      document.removeEventListener('focusin', guardFocus, true)
      document.body?.removeAttribute('data-dsh-prism-studio-modal')
      releaseModal = null
    }
    if (!shadow.activeElement && !document.querySelector(STUDIO_CHILD_MODAL)) dock.focus({ preventScroll: true })
  }

  const revealNav = (dock) => {
    const rail = dock.querySelector('.rail')
    const active = rail.querySelector('[aria-current="page"]')
    if (!active) return
    // Only move the navigation scroller, leaving the page and the body untouched.
    const reveal = (scroll, start, size, viewport) =>
      Math.max(start + size + 4 - viewport, Math.min(scroll, start - 4))
    rail.scrollLeft = reveal(rail.scrollLeft, active.offsetLeft, active.offsetWidth, rail.clientWidth)
    rail.scrollTop = reveal(rail.scrollTop, active.offsetTop, active.offsetHeight, rail.clientHeight)
  }

  const bindPlacement = (dock, grip, cfg, t) => {
    backdrop.removeAttribute('data-side')
    backdrop.removeAttribute('data-clamped')
    backdrop.removeAttribute('data-pinned')
    if (cfg.studioPlacement !== 'right') {
      syncHostDockLayout({ open: isOpen, side: false, push: false, width: 0, resizing: false })
      setModal(dock, true)
      const reveal = () => revealNav(dock)
      reveal()
      window.addEventListener('resize', reveal, { passive: true })
      stopPlacement = () => {
        window.removeEventListener('resize', reveal)
        stopPlacement = null
      }
      return
    }
    backdrop.setAttribute('data-side', '0')
    let width = cfg.studioWidth || 480
    const isPinned = cfg.studioPinned !== false
    let outsideDown = false
    const isNodeInsideDockOrTrigger = (ev) => {
      const path = typeof ev?.composedPath === 'function' ? ev.composedPath() : null
      const hit = (n) => {
        if (!n || n === document || n === window) return false
        if (n === host || n === dock) return true
        if (typeof n.closest === 'function' && n.closest(`[data-op-ag-prism="1"], [data-op-ag-theme="1"], ${STUDIO_CHILD_MODAL}`)) return true
        return Boolean(n.nodeType && host?.contains?.(n))
      }
      if (path && path.length) return path.some(hit)
      return hit(ev?.target)
    }
    const onOutsidePointerDown = (ev) => {
      outsideDown = Boolean(isOpen && backdrop?.dataset.side === '1' && !isPinned && !isNodeInsideDockOrTrigger(ev))
    }
    const onOutsideClick = (ev) => {
      const shouldClose = outsideDown
      outsideDown = false
      if (!shouldClose || !isOpen || backdrop?.dataset.side !== '1' || isPinned) return
      if (isNodeInsideDockOrTrigger(ev)) return
      close()
    }
    if (!isPinned) {
      document.addEventListener('pointerdown', onOutsidePointerDown, true)
      document.addEventListener('click', onOutsideClick, true)
    }
    const measurePlacement = (targetWidth) => {
      const sidebar = document.querySelector('[data-sidebar-right-open]:not([data-sidebar-right-open="false"]):not([data-sidebar-right-open="0"])')
      const hasHostFrame = Boolean(document.querySelector('[class*="_frame"]'))
      const composer = document.querySelector('[data-composer-card]')?.getBoundingClientRect()
      // The host publishes a calc() expression. Let CSS resolve the current titlebar and fullscreen insets.
      const style = window.getComputedStyle(backdrop)
      const rawPadTop = parseFloat(style.paddingTop)
      const rawPadBottom = parseFloat(style.paddingBottom)
      const padTop = Number.isFinite(rawPadTop) && rawPadTop > 0 ? rawPadTop : 12
      const padBottom = Number.isFinite(rawPadBottom) ? rawPadBottom : 12
      const fullHeight = Math.max(0, window.innerHeight - padTop)
      const candidateSize = dockPlacement(targetWidth, window.innerWidth, fullHeight, !!sidebar)
      const composerClearsSide = Boolean(
        hasHostFrame
        || (
          composer
          && typeof composer.right === 'number'
          && composer.right > 0
          && candidateSize > 0
          && composer.right <= window.innerWidth - candidateSize
        )
      )
      let height
      let clamped = false
      if (composerClearsSide) {
        height = fullHeight
      } else if (!composer || !(composer.top > 0)) {
        height = Math.max(0, window.innerHeight - padTop - padBottom)
      } else {
        const inset = padTop + (padBottom > 0 ? padBottom : 12)
        height = Math.max(0, Math.min(window.innerHeight, composer.top) - inset)
        clamped = true
      }
      const size = dockPlacement(targetWidth, window.innerWidth, height, !!sidebar)
      return { size, height, hasSidebar: !!sidebar, clamped: Boolean(size && clamped) }
    }
    let drag = null
    const applyGeometry = (size, height, clamped, fallbackWidth, resizing = false) => {
      backdrop.setAttribute('data-side', size ? '1' : '0')
      backdrop.setAttribute('data-clamped', clamped ? '1' : '0')
      backdrop.setAttribute('data-pinned', size && isPinned ? '1' : '0')
      dock.style.setProperty('--panel-w', size + 'px')
      dock.style.setProperty('--panel-h', height + 'px')
      grip.setAttribute('aria-valuenow', String(size || fallbackWidth))
      const hint = dock.querySelector('.placement-notice')
      if (hint) hint.textContent = size ? '' : t('dockFallback')
      syncHostDockLayout({ open: isOpen, side: Boolean(size), push: Boolean(size && isPinned), width: size, resizing })
      setModal(dock, !size)
      revealNav(dock)
    }
    const update = () => {
      const m = measurePlacement(width)
      if (drag) {
        drag.height = m.height
        drag.hasSidebar = m.hasSidebar
        drag.clamped = m.clamped
      }
      applyGeometry(m.size, m.height, m.clamped, width, Boolean(drag))
    }
    const applyWidth = (nextWidth, height, hasSidebar, clamped, resizing = false) => {
      const size = dockPlacement(nextWidth, window.innerWidth, height, hasSidebar)
      applyGeometry(size, height, Boolean(size && clamped), nextWidth, resizing)
    }
    const resize = value => {
      width = Math.max(400, Math.min(560, Math.round(value)))
      if (drag) applyWidth(width, drag.height, drag.hasSidebar, drag.clamped, true)
      else update()
    }
    grip.onpointerdown = e => {
      if (e.button !== 0 || drag || !grip.isConnected) return
      try { grip.setPointerCapture(e.pointerId) } catch { return }
      const m = measurePlacement(width)
      drag = {
        id: e.pointerId,
        startWidth: width,
        edge: e.clientX + dock.getBoundingClientRect().width,
        height: m.height,
        hasSidebar: m.hasSidebar,
        clamped: m.clamped,
      }
      applyWidth(width, m.height, m.hasSidebar, m.clamped, true)
    }
    grip.onpointermove = e => {
      if (drag && drag.id === e.pointerId) resize(drag.edge - e.clientX)
    }
    grip.onpointerup = e => {
      if (!drag || drag.id !== e.pointerId) return
      drag = null
      syncHostDockLayout({ open: isOpen, side: backdrop.dataset.side === '1', push: isPinned, width, resizing: false })
      store.update({ studioWidth: width })
    }
    grip.onlostpointercapture = grip.onpointercancel = e => {
      if (!drag || drag.id !== e.pointerId) return
      width = drag.startWidth
      drag = null
      update()
    }
    grip.onkeydown = e => {
      if (!grip.isConnected || drag || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
      e.preventDefault()
      resize(width + (e.key === 'ArrowLeft' ? 10 : -10))
      store.update({ studioWidth: width })
      shadow.querySelector('.dock-resize')?.focus()
    }
    const observer = new MutationObserver(update)
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-sidebar-right-open'], subtree: true })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-fullscreen', 'data-windows-titlebar'] })
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    const composer = document.querySelector('[data-composer-card]')
    if (composer) ro?.observe(composer)
    ro?.observe(backdrop)
    window.addEventListener('resize', update, { passive: true })
    update()
    stopPlacement = () => {
      drag = null
      outsideDown = false
      if (!isPinned) {
        document.removeEventListener('pointerdown', onOutsidePointerDown, true)
        document.removeEventListener('click', onOutsideClick, true)
      }
      window.removeEventListener('resize', update)
      observer.disconnect()
      ro?.disconnect()
      stopPlacement = null
    }
  }

  const comboFromEvent = (ev) => {
    const raw = String(ev.key || '')
    if (!raw || ['Control', 'Alt', 'Shift', 'Meta'].includes(raw)) return ''
    const key = raw.toLowerCase()
    const parts = []
    if (ev.ctrlKey) parts.push('ctrl')
    if (ev.altKey) parts.push('alt')
    if (ev.shiftKey) parts.push('shift')
    if (ev.metaKey) parts.push('meta')
    if (!parts.length) return ''
    parts.push(key)
    return parts.join('+')
  }

  const renderShortcutRecorder = (label, key, current, t) => {
    const value = effectivePrismKey(key, current).toUpperCase().replaceAll('+', ' + ')
    const row = dockEl('div', { className: 'row-inline op-shortcut-row' }, [
      dockEl('div', null, [
        dockEl('div', { className: 'lbl', text: label }),
        dockEl('div', { className: 'desc', text: t('shortcutRecorderHint') }),
      ]),
    ])
    const actions = dockEl('div', { className: 'actions' })
    const record = dockEl('button', { type: 'button', className: 'btn', text: value || t('shortcutUnset') })
    const reset = dockEl('button', { type: 'button', className: 'btn', text: t('shortcutReset') })
    const save = (combo, message) => {
      const cfg = store.get()
      const issue = prismBindingProblem(key, combo, cfg)
      if (issue) { setToast(t(issue)); return }
      if (cfg[key] !== combo) {
        undoKey = { key, prior: cfg[key], next: combo }
        store.update({ [key]: combo })
      }
      setToast(t(message))
    }
    record.addEventListener('click', () => {
      if (!record.isConnected) return
      captureCancel?.()
      record.focus({ preventScroll: true })
      if (shadow?.activeElement !== record) return
      record.textContent = t('shortcutPress')
      const cancel = () => {
        clearTimeout(timeout)
        record.removeEventListener('keydown', onKey)
        record.removeEventListener('blur', cancel)
        window.removeEventListener('blur', cancel)
        record.textContent = value || t('shortcutUnset')
        captureCancel = null
      }
      const onKey = (ev) => {
        if (!record.isConnected || shadow?.activeElement !== record) { cancel(); return }
        if (ev.defaultPrevented || ev.isComposing || ev.keyCode === 229 || ev.getModifierState?.('AltGraph')) return
        if (ev.key === 'Escape') {
          ev.preventDefault()
          ev.stopPropagation()
          cancel()
          setToast(t('shortcutCancelled'))
          return
        }
        if (ev.key === 'Tab') { cancel(); return }
        const combo = comboFromEvent(ev)
        if (!combo || ev.repeat) return
        ev.preventDefault()
        ev.stopPropagation()
        cancel()
        if (['+', ' ', 'Dead', 'Process', 'Unidentified'].includes(ev.key)) {
          setToast(t('shortcutInvalid'))
          return
        }
        save(combo, 'shortcutSaved')
      }
      const timeout = setTimeout(() => { cancel(); setToast(t('shortcutTimeout')) }, 10000)
      captureCancel = cancel
      // A side-docked Studio can stay open while the user edits the chat.
      record.addEventListener('keydown', onKey)
      record.addEventListener('blur', cancel)
      window.addEventListener('blur', cancel)
    })
    reset.addEventListener('click', () => {
      if (!reset.isConnected) return
      captureCancel?.()
      save(DEFAULT_CONFIG[key], 'shortcutResetDone')
    })
    actions.append(record, reset)
    if (undoKey?.key === key && undoKey.next === current) {
      actions.appendChild(dockEl('button', {
        type: 'button', className: 'btn undo-shortcut', text: t('dockUndo'),
        onClick: () => {
          if (!row.isConnected || undoKey?.key !== key || undoKey.next !== store.get()[key]) return
          const prior = undoKey.prior
          const issue = prismBindingProblem(key, prior, store.get())
          if (issue) { setToast(t(issue)); return }
          undoKey = null
          store.update({ [key]: prior })
        },
      }))
    }
    row.appendChild(actions)
    return row
  }

  const ensureHost = () => {
    if (host && host.isConnected) return
    const existing = document.getElementById(PANEL_HOST_ID)
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
    host = document.createElement('div')
    host.id = PANEL_HOST_ID
    shadow = host.attachShadow({ mode: 'open' })
    const style = document.createElement('style')
    style.textContent = SHADOW_CSS
    shadow.appendChild(style)
    backdrop = dockEl('div', {
      className: 'backdrop',
      'data-open': '0',
      onClick: (ev) => {
        if (ev.target === backdrop) close()
      },
    })
    shadow.appendChild(backdrop)
    document.body.appendChild(host)
  }

  const renderSegmented = (label, desc, currentVal, options, onSelect, locked = false) => {
    const group = dockEl('div', { className: 'seg', role: 'group', 'aria-label': label },
      options.map(([val, text]) => dockEl('button', {
        type: 'button',
        text,
        disabled: locked ? '' : null,
        value: val,
        'aria-pressed': currentVal === val ? 'true' : 'false',
        onClick: () => onSelect(val),
      }))
    )
    return dockEl('div', { className: 'row' }, [
      dockEl('div', { className: 'lbl', text: label }),
      desc ? dockEl('div', { className: 'desc', text: desc }) : null,
      group,
    ])
  }

  const renderToggle = (label, desc, checked, onChange) => {
    return dockEl('div', { className: 'row-inline' }, [
      dockEl('div', null, [
        dockEl('div', { className: 'lbl', text: label }),
        desc ? dockEl('div', { className: 'desc', text: desc }) : null,
      ]),
      dockEl('button', {
        type: 'button',
        role: 'switch',
        className: 'toggle',
        'aria-checked': checked ? 'true' : 'false',
        'aria-label': label,
        onClick: () => onChange(!checked),
      }),
    ])
  }

  const renderSlider = (label, value, min, max, unit, onInput) => {
    const valNode = dockEl('div', { className: 'slider-val', text: `${value}${unit}` })
    const endDrag = () => {
      if (activeSlider !== input) return
      activeSlider = null
      if (pendingRenderAfterDrag) {
        pendingRenderAfterDrag = false
        if (isOpen) render()
      }
    }
    const input = dockEl('input', {
      type: 'range',
      className: 'slider',
      'aria-label': label,
      'aria-valuetext': valNode.textContent,
      min,
      max,
      value,
      onPointerdown: () => { if (input.isConnected) activeSlider = input },
      onPointerup: endDrag,
      onPointercancel: endDrag,
      onLostPointerCapture: endDrag,
      onBlur: endDrag,
      onChange: endDrag,
      onInput: (ev) => {
        if (!input.isConnected) return
        const nextVal = Number(ev.target.value)
        valNode.textContent = `${nextVal}${unit}`
        input.setAttribute('aria-valuetext', valNode.textContent)
        // The range and its value are already current. Replacing the whole
        // panel on this synchronous store notification loses keyboard focus.
        writingSlider = true
        try { onInput(nextVal) } finally { writingSlider = false }
      },
    })
    return dockEl('div', { className: 'row' }, [
      dockEl('div', { className: 'slider-head' }, [
        dockEl('div', { className: 'lbl', text: label }),
        valNode,
      ]),
      input,
    ])
  }

  const buildSpecimenCard = (cfg, isLight, t) => {
    // CSS custom properties inherit across the shadow root, including host
    // and wallpaper overrides. Fallbacks keep the preview legible when off.
    const bg = 'var(--op-surface-0, ' + (isLight ? '#F4F7FB' : '#0B0B0E') + ')'
    const bubble = 'var(--op-bubble, var(--st-elevated-bg))'
    const bubBg = cfg.bubbleStyle === 'classic' ? bubble : 'var(--op-bub-' + cfg.bubbleStyle + '-fill, ' + bubble + ')'
    const label = { classic: 'optBubbleClassic', prism: 'optBubblePrism', aura: 'optBubbleAura' }
    const theme = prismPaletteState(cfg)
    const card = dockEl('div', {
      className: 'specimen',
      style: 'background-color:' + bg + ';color:var(--op-ink-1, var(--st-ink-1));--sp-acc:var(--op-accent, var(--st-accent));border-radius:var(--op-r-md, 12px)',
    }, [
      dockEl('div', { className: 'specimen-hd' }, [
        dockEl('span', { text: t('dockSpecimenTitle') }),
        dockEl('span', { text: t(theme.name) + ' · ' + t(label[cfg.bubbleStyle]) }),
      ]),
      dockEl('div', {
        className: 'specimen-bub',
        style: 'background:' + bubBg + ';border-radius:var(--op-r-md, 12px);border-color:' +
          (cfg.bubbleStyle === 'prism' ? 'var(--op-accent-soft-2, var(--st-accent-line))' : 'var(--st-line-2)'),
        text: t('dockSpecimenUser'),
      }),
      dockEl('div', { className: 'specimen-reply', text: t('dockSpecimenReply') }),
    ])
    return card
  }

  const syncBackdropAttrs = (cfg = store.get()) => {
    if (!backdrop) return
    const root = document.documentElement
    const isLight = !(document.body && document.body.hasAttribute('data-ds-dark-theme'))
    const wpOn = Boolean(
      cfg?.enabled
      && root?.getAttribute('data-dsh-prism-wallpaper') === 'on'
      && root?.getAttribute('data-dsh-prism-ext-wallpaper') !== '1'
      && root?.getAttribute('data-dsh-prism-ext-theme-yield') !== '1'
    )
    const glassOn = Boolean(
      cfg?.glassSurfaces !== false
      && root?.getAttribute('data-dsh-prism-ext-glass') !== '1'
    )
    backdrop.setAttribute('data-open', isOpen ? '1' : '0')
    backdrop.setAttribute('data-light', isLight ? '1' : '0')
    backdrop.setAttribute('data-motion', cfg.motionLevel === 'off' || document.documentElement.getAttribute('data-dsh-prism-battery-saver') === '1' ? 'off' : 'on')
    backdrop.setAttribute('data-wp', wpOn ? '1' : '0')
    backdrop.setAttribute('data-glass', glassOn ? '1' : '0')
    backdrop.setAttribute('data-ghost', ghostMode ? '1' : '0')
  }

  const updateThemeVisuals = (isLightNow) => {
    if (!backdrop) return
    const themeBtn = backdrop.querySelector('.dock-tool-btn[data-tool="theme"]')
    if (themeBtn) {
      themeBtn.replaceChildren(dockSvg(isLightNow ? STUDIO_TOOL_ICONS.sun : STUDIO_TOOL_ICONS.moon, 'dock-tool-ico'))
    }
    if (activeTab === 'appearance' && !modifiedOnly) {
      const cfg = store.get()
      backdrop.querySelector('.specimen')?.replaceWith(
        buildSpecimenCard(cfg, isLightNow, createTranslator(cfg.language).t)
      )
      const classicArt = backdrop.querySelector('.swiss-theme-card[data-swiss-theme="classic"] .swiss-theme-art')
      if (classicArt) {
        const oldSvg = classicArt.querySelector('.swiss-theme-svg')
        if (oldSvg) oldSvg.replaceWith(studioBuildClassicArtwork(isLightNow))
      }
      const borealisArt = backdrop.querySelector('.swiss-theme-card[data-swiss-theme="borealis"] .swiss-theme-art')
      if (borealisArt) {
        const oldSvg = borealisArt.querySelector('.swiss-theme-svg')
        if (oldSvg) oldSvg.replaceWith(studioBuildBorealisArtwork(isLightNow))
      }
    }
  }

  // Store writes synchronously rebuild the dock. Match by stable setting,
  // option or wallpaper ID, even after a translation change or library reorder.
  const replacementControl = (dock, previous) => {
    if (!previous) return null
    if (dock.contains(previous)) return previous
    if (previous.matches('.nav-btn')) return dock.querySelector('[aria-current="page"]')
    if (previous.matches('.dock-tool-btn') && previous.dataset.tool) {
      return dock.querySelector('.dock-tool-btn[data-tool="' + previous.dataset.tool + '"]')
    }
    if (previous.matches('.dock-mod-pill')) return dock.querySelector('.dock-mod-pill')
    if (previous.matches('.swiss-theme-card') && previous.dataset.swissTheme) {
      return dock.querySelector('.swiss-theme-card[data-swiss-theme="' + previous.dataset.swissTheme + '"]')
    }
    const oldRow = previous.closest('[data-setting], [data-wallpaper-id]')
    if (!oldRow) return null
    const key = oldRow.hasAttribute('data-wallpaper-id') ? 'wallpaperId' : 'setting'
    const row = [...dock.querySelectorAll('[data-setting], [data-wallpaper-id]')]
      .find(el => el.dataset[key] === oldRow.dataset[key])
    if (!row) return null
    const matches = el => el.tagName === previous.tagName && el.className === previous.className &&
      el.dataset.themeId === previous.dataset.themeId &&
      el.getAttribute('value') === previous.getAttribute('value')
    const controls = el => [...el.querySelectorAll('button, input, textarea')].filter(matches)
    return controls(row)[controls(oldRow).indexOf(previous)]
  }

  const render = () => {
    if (!backdrop) return
    const entering = isOpen && backdrop.dataset.open !== '1'
    const hadStudioFocus = Boolean(shadow.activeElement)
    const previous = !entering && currentTab === activeTab ? shadow.activeElement : null
    // Closing or switching tabs can detach a slider without pointerup.
    activeSlider = null
    pendingRenderAfterDrag = false
    captureCancel?.()
    stopPlacement?.()
    stopCompanions?.()
    const prevBody = backdrop.querySelector('.body')
    if (prevBody) savedScrollByTab[currentTab] = prevBody.scrollTop || 0
    currentTab = activeTab
    host.setAttribute('data-open', isOpen ? '1' : '0')

    const cfg = store.get()
    const { t, locale } = createTranslator(cfg.language)
    const isLight = !(document.body && document.body.hasAttribute('data-ds-dark-theme'))
    backdrop.toggleAttribute('data-entering', entering)
    syncBackdropAttrs(cfg)

    if (!isOpen || activeTab !== 'wallpaper' || modifiedOnly) {
      disposeWeZone()
    }
    const peMode = cfg.promptEnhancerMode || 'ai'
    const showPeSettings = isOpen && activeTab === 'workbench' && !modifiedOnly &&
      cfg.promptEnhancer !== false && (peMode === 'ai' || revealPeSettings)
    // Opening model settings from the composer must not switch a local user's engine.
    if (!showPeSettings || peMode === 'ai') revealPeSettings = false
    if (!showPeSettings) disposePeAiCard()

    if (!isOpen) {
      syncHostDockLayout({ open: false, side: false, push: false, width: 0, resizing: false })
      const outgoing = backdrop.firstElementChild
      setModal(outgoing, false)
      if (!outgoing) return
      outgoing.setAttribute('inert', '')
      // Wait only for the shell transitions. Never block on looping artwork
      // or remove a newly opened panel when a transition is interrupted.
      const exits = [backdrop, outgoing].flatMap(el => el.getAnimations?.() || [])
        .filter(a => a.transitionProperty === 'opacity' || a.transitionProperty === 'transform')
      if (exits.length) Promise.allSettled(exits.map(a => a.finished)).then(() => outgoing.remove())
      else outgoing.remove()
      return
    }
    backdrop.replaceChildren()

    const cgReport = conflictSvc && typeof conflictSvc.getReport === 'function'
      ? conflictSvc.getReport()
      : { entries: [], count: 0, warningCount: 0 }

    const modInfo = countModifiedStudioSettings(cfg)

    // Swiss Navigation Rail (Far-Right 44px Icon Rail in Side Mode; Left Sidebar in Center Mode)
    const navButtons = DOCK_TABS.map((tab) => {
      const lbl = t(tab.labelKey)
      const btn = dockEl('button', {
        type: 'button',
        className: 'nav-btn',
        title: lbl,
        'aria-label': lbl,
        'data-active': activeTab === tab.id ? '1' : '0',
        'aria-current': activeTab === tab.id ? 'page' : null,
        onClick: () => switchTab(tab.id),
      }, [
        dockSvg(tab.paths, 'nav-icon'),
        dockEl('span', { className: 'nav-lbl', text: lbl }),
        tab.id === 'system' && cgReport.warningCount > 0
          ? dockEl('span', { className: 'nav-badge', text: String(cgReport.warningCount) })
          : null,
      ])
      return btn
    })

    const railAddBtn = dockEl('button', {
      type: 'button',
      className: 'rail-add-btn',
      title: t('dockRailAdd'),
      'aria-label': t('dockRailAdd'),
      onClick: () => switchTab('system'),
    }, [dockSvg(STUDIO_TOOL_ICONS.plus, 'dock-tool-ico')])

    const rail = dockEl('aside', { className: 'rail' }, [
      dockEl('div', { className: 'brand' }, [
        dockEl('div', { className: 'brand-row' }, [
          dockEl('span', { className: 'brand-gem' }),
          dockEl('div', { className: 'brand-title', text: t('brandTitle') }),
        ]),
        dockEl('div', { className: 'brand-sub', text: services.version ? 'v' + services.version : 'Prism Dock v3' }),
      ]),
      dockEl('nav', { className: 'nav' }, navButtons),
      railAddBtn,
    ])

    const tabSpec = DOCK_TABS.find((x) => x.id === activeTab) || DOCK_TABS[0]
    const themeToolBtn = dockEl('button', {
      type: 'button',
      className: 'dock-tool-btn',
      'data-tool': 'theme',
      'aria-label': t('dockToolTheme'),
      title: t('dockToolTheme'),
      onClick: toggleHostTheme,
    }, [dockSvg(isLight ? STUDIO_TOOL_ICONS.sun : STUDIO_TOOL_ICONS.moon, 'dock-tool-ico')])

    const isRightPinned = cfg.studioPlacement === 'right' && cfg.studioPinned !== false
    const pinLabel = isRightPinned ? t('dockToolPinActive') : t('dockToolPinInactive')
    const pinToolBtn = dockEl('button', {
      type: 'button',
      className: 'dock-tool-btn',
      'data-tool': 'pin',
      'aria-label': pinLabel,
      title: pinLabel,
      'aria-pressed': isRightPinned ? 'true' : 'false',
      onClick: () => {
        if (cfg.studioPlacement !== 'right') {
          store.update({ studioPlacement: 'right', studioPinned: true })
        } else {
          store.update({ studioPinned: cfg.studioPinned === false })
        }
      },
    }, [dockSvg(STUDIO_TOOL_ICONS.pin, 'dock-tool-ico')])

    const ghostToolBtn = dockEl('button', {
      type: 'button',
      className: 'dock-tool-btn',
      'data-tool': 'ghost',
      'aria-label': t('dockToolGhost'),
      title: t('dockToolGhost'),
      'aria-pressed': ghostMode ? 'true' : 'false',
      onClick: () => {
        ghostMode = !ghostMode
        if (backdrop) backdrop.setAttribute('data-ghost', ghostMode ? '1' : '0')
        ghostToolBtn.setAttribute('aria-pressed', ghostMode ? 'true' : 'false')
      },
    }, [dockSvg(STUDIO_TOOL_ICONS.ghost, 'dock-tool-ico')])

    const closeBtn = dockEl('button', {
      type: 'button',
      className: 'close-btn',
      'aria-label': t('btnClose'),
      title: t('btnClose'),
      onClick: close,
    }, [dockSvg(STUDIO_TOOL_ICONS.close, 'close-ico')])

    const stageHead = dockEl('div', { className: 'stage-head' }, [
      dockEl('div', { className: 'stage-head-left' }, [
        dockEl('div', { className: 'stage-title', text: t(tabSpec.labelKey) }),
        dockEl('span', { className: 'toast-pill', role: 'status', text: statusText }),
      ]),
      dockEl('div', { className: 'stage-meta' }, [
        dockEl('div', { className: 'rail-foot', 'data-setting': 'lblEnabled' }, [
          dockEl('span', { className: 'master-lbl', text: t('masterSwitch') }),
          dockEl('button', {
            type: 'button',
            role: 'switch',
            className: 'toggle',
            title: t('lblEnabled'),
            'aria-checked': cfg.enabled ? 'true' : 'false',
            'aria-label': t('lblEnabled'),
            onClick: () => store.update({ enabled: !cfg.enabled }),
          }),
        ]),
        dockEl('div', { className: 'dock-tools' }, [
          themeToolBtn,
          pinToolBtn,
          ghostToolBtn,
          closeBtn,
        ]),
      ]),
    ])

    const sections = []

    if (modifiedOnly) {
      const modList = modInfo.count === 0
        ? dockEl('div', { className: 'dock-mod-empty', text: t('dockModNoneDesc') })
        : dockEl('div', { className: 'dock-mod-list' }, modInfo.keys.map((key) => {
          const labelKey = STUDIO_MOD_LABEL_KEYS[key]
          const humanLabel = labelKey ? t(labelKey) : key
          return dockEl('div', { className: 'dock-mod-row', 'data-mod-key': key }, [
            dockEl('div', { className: 'dock-mod-info' }, [
              dockEl('div', { className: 'dock-mod-lbl', text: humanLabel }),
              dockEl('div', { className: 'dock-mod-diff' }, [
                dockEl('code', { className: 'dock-mod-key', text: key }),
                dockEl('span', { className: 'dock-mod-val', text: String(cfg[key]) }),
                dockEl('span', { className: 'dock-mod-arrow', text: '→' }),
                dockEl('span', { className: 'dock-mod-def', text: String(DEFAULT_CONFIG[key]) }),
              ]),
            ]),
            dockEl('button', {
              type: 'button',
              className: 'btn dock-mod-reset-one',
              'data-reset-key': key,
              text: t('dockModResetOne'),
              onClick: () => {
                if (key === 'panelShortcut' || key === 'toggleShortcut') {
                  const issue = prismBindingProblem(key, DEFAULT_CONFIG[key], store.get())
                  if (issue) { setToast(t(issue)); return }
                  if (undoKey?.key === key) undoKey = null
                }
                store.update({ [key]: DEFAULT_CONFIG[key] })
              },
            }),
          ])
        }))

      sections.push(dockEl('section', { className: 'group dock-mod-panel' }, [
        dockEl('div', { className: 'dock-mod-head' }, [
          dockEl('div', { className: 'group-title', text: t('dockModTitle').replace('{n}', String(modInfo.count)) }),
          dockEl('div', { className: 'dock-mod-actions' }, [
            modInfo.count > 0
              ? dockEl('button', {
                type: 'button',
                className: 'btn dock-mod-reset-all',
                text: t('dockModResetAll'),
                onClick: () => {
                  undoKey = null
                  store.reset()
                  setToast(t('msgResetOk'))
                },
              })
              : null,
            dockEl('button', {
              type: 'button',
              className: 'btn dock-mod-back',
              text: t('dockModBack'),
              onClick: () => {
                modifiedOnly = false
                render()
              },
            }),
          ]),
        ]),
        modList,
      ]))
    } else if (activeTab === 'appearance') {
      const cyreneActive = Boolean(document.documentElement && document.documentElement.getAttribute('data-cyrene') === 'on')
      const palette = prismPaletteState(cfg)
      const managedAccent = document.documentElement.getAttribute('data-dsh-prism-ext-theme-yield') === '1'
      const classicHeroActive = (!cfg.borealisStudio || cfg.borealisStudio === 'off') && cfg.palette !== 'host'
      const borealisHeroActive = Boolean(cfg.borealisStudio && cfg.borealisStudio !== 'off') && cfg.palette !== 'host'

      const swissHeroStack = dockEl('div', { className: 'swiss-hero-stack', role: 'group', 'aria-label': t('lblThemeGallery') }, [
        dockEl('button', {
          type: 'button',
          className: 'swiss-theme-card',
          'data-swiss-theme': 'classic',
          'data-active': classicHeroActive ? '1' : '0',
          'aria-pressed': classicHeroActive ? 'true' : 'false',
          onClick: () => store.update({ palette: 'obsidian', borealisStudio: 'off' }),
        }, [
          dockEl('div', { className: 'swiss-theme-art' }, [
            studioBuildClassicArtwork(isLight),
            dockEl('span', { className: 'swiss-theme-badge', text: t('swissBuiltIn') }),
          ]),
          dockEl('div', { className: 'swiss-theme-foot' }, [
            dockEl('div', { className: 'swiss-theme-copy' }, [
              dockEl('div', { className: 'swiss-theme-title-row' }, [
                dockEl('span', { className: 'swiss-theme-name', text: 'Classic Obsidian' }),
              ]),
              dockEl('span', { className: 'swiss-theme-sub', text: t('swissClassicSub') }),
            ]),
            dockEl('span', {
              className: 'swiss-theme-pill',
              'data-active': classicHeroActive ? '1' : '0',
              text: t(classicHeroActive ? 'swissActive' : 'swissEnable'),
            }),
          ]),
        ]),
        dockEl('button', {
          type: 'button',
          className: 'swiss-theme-card',
          'data-swiss-theme': 'borealis',
          'data-active': borealisHeroActive ? '1' : '0',
          'aria-pressed': borealisHeroActive ? 'true' : 'false',
          onClick: () => store.update({
            borealisStudio: (!cfg.borealisStudio || cfg.borealisStudio === 'off') ? 'terracotta' : cfg.borealisStudio,
            ...(cfg.palette === 'host' ? { palette: 'warm' } : {}),
          }),
        }, [
          dockEl('div', { className: 'swiss-theme-art' }, [
            studioBuildBorealisArtwork(isLight),
            dockEl('span', { className: 'swiss-theme-badge', text: t('swissLocalPack') }),
          ]),
          dockEl('div', { className: 'swiss-theme-foot' }, [
            dockEl('div', { className: 'swiss-theme-copy' }, [
              dockEl('div', { className: 'swiss-theme-title-row' }, [
                dockEl('span', { className: 'swiss-theme-name', text: 'Borealis' }),
                dockEl('span', { className: 'swiss-beta-tag', text: 'Beta' }),
              ]),
              dockEl('span', { className: 'swiss-theme-sub', text: t('swissBorealisSub') }),
            ]),
            dockEl('span', {
              className: 'swiss-theme-pill',
              'data-active': borealisHeroActive ? '1' : '0',
              text: t(borealisHeroActive ? 'swissActive' : 'swissEnable'),
            }),
          ]),
        ]),
      ])

      const themeGallery = dockEl('div', { className: 'op-theme-gallery', role: 'group', 'aria-label': t('lblThemeGallery') },
        THEME_GALLERY_PRESETS.map((preset) => dockEl('button', {
          type: 'button',
          className: 'op-theme-gallery-card',
          'data-theme-id': preset.id,
          'data-theme-mode': preset.mode,
          'aria-pressed': activeThemePreset(cfg, preset.id) ? 'true' : 'false',
          title: t(preset.descriptionKey),
          onClick: () => store.update({ ...preset.patch, borealisStudio: 'off' }),
        }, [
          dockEl('span', { className: 'op-theme-gallery-swatch', style: `background:${preset.gradient};--op-gallery-accent:${preset.accent}` }),
          dockEl('span', { className: 'op-theme-gallery-copy' }, [
            dockEl('span', { className: 'op-theme-gallery-label', text: t(preset.labelKey) }),
            dockEl('span', { className: 'op-theme-gallery-description', text: t(preset.descriptionKey) }),
          ]),
        ]))
      )
      const borealisGallery = dockEl('div', { className: 'op-theme-gallery', role: 'group', 'aria-label': t('lblBorealisGallery') },
        BOREALIS_STUDIO_PRESETS.map((preset) => dockEl('button', {
          type: 'button',
          className: 'op-theme-gallery-card',
          'data-theme-id': `borealis-${preset.id}`,
          'data-theme-mode': preset.mode,
          'aria-pressed': activeBorealisPreset(cfg, preset.id) ? 'true' : 'false',
          title: t(preset.descriptionKey),
          onClick: () => store.update({ ...preset.patch }),
        }, [
          dockEl('span', { className: 'op-theme-gallery-swatch', style: `background:${preset.gradient};--op-gallery-accent:${preset.accent}` }),
          dockEl('span', { className: 'op-theme-gallery-copy' }, [
            dockEl('span', { className: 'op-theme-gallery-label', text: t(preset.labelKey) }),
            dockEl('span', { className: 'op-theme-gallery-description', text: t(preset.descriptionKey) }),
          ]),
        ]))
      )

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('lblThemeGallery') }),
        swissHeroStack,
        dockEl('div', { className: 'desc', text: t('descThemeGallery') }),
        themeGallery,
      ]))
      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('lblBorealisGallery') }),
        dockEl('div', { className: 'desc', text: t('descBorealisGallery') }),
        borealisGallery,
      ]))

      sections.push(buildSpecimenCard(cfg, isLight, t))

      const palCards = dockEl('div', { className: 'palette-grid', role: 'group', 'aria-label': t('lblPalette') }, [
        ['obsidian', t('optPaletteObsidian'), 'linear-gradient(135deg,#0E0F14,#1B1E2A)', '#669DF6'],
        ['warm', t('optPaletteWarm'), 'linear-gradient(135deg,#181613,#2A251F)', '#D97757'],
        ['host', t('optPaletteHost'), 'linear-gradient(135deg,#1E222B,#334155)', '#94A3B8'],
      ].map(([val, name, bg, dot]) => dockEl('button', {
        type: 'button',
        className: 'pal-card',
        value: val,
        'aria-pressed': (cfg.palette === val && (!cfg.borealisStudio || cfg.borealisStudio === 'off')) ? 'true' : 'false',
        onClick: () => store.update({ palette: val, borealisStudio: 'off' }),
      }, [
        dockEl('div', { className: 'pal-swatch', style: `background:${bg}` }, [
          dockEl('span', { className: 'pal-dot', style: `background:${dot}` }),
        ]),
        dockEl('div', { className: 'pal-name', text: name }),
      ])))

      const accentRow = dockEl('div', { className: 'accent-row', role: 'group', 'aria-label': t('lblAccentTone') },
        ACCENT_SWATCHES.map((sw) => dockEl('button', {
          type: 'button',
          className: 'acc-pill',
          value: sw.id,
          disabled: managedAccent ? '' : null,
          'aria-pressed': !managedAccent && cfg.accentTone === sw.id ? 'true' : 'false',
          onClick: () => store.update({ accentTone: sw.id }),
        }, [
          dockEl('span', { className: 'acc-dot', style: `background:${sw.color}` }),
          dockEl('span', { text: t(sw.labelKey) }),
        ]))
      )

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secCore') }),
        cyreneActive ? dockEl('div', { className: 'desc', text: t('cyreneCoexistNotice') }) : null,
        dockEl('div', { className: 'row' }, [
          dockEl('div', { className: 'lbl', text: t('lblPalette') }),
          dockEl('div', { className: 'desc', text: t('currentPalette').replace('{name}', t(palette.name)) }),
          palCards,
        ]),
        renderSegmented(t('lblLightPreset'), t('descLightPreset'), palette.light, [
          ['crystal', t('optLightCrystal')],
          ['alabaster', t('optLightAlabaster')],
        ], (v) => store.update({ lightPreset: v }), palette.locked),
        dockEl('div', { className: 'row' }, [
          dockEl('div', { className: 'lbl', text: t('lblAccentTone') }),
          dockEl('div', { className: 'desc', 'data-accent-hint': '', hidden: managedAccent ? null : '', text: t('managedAccent') }),
          accentRow,
        ]),
      ]))

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secOptics') }),
        renderToggle(t('lblNativeSkin'), t('descNativeSkin'), cfg.nativeSkin !== false, (v) => store.update({ nativeSkin: v })),
        renderSegmented(t('lblChromeMatch'), t('descChromeMatch'), cfg.chromeMatch || 'sidebar', [
          ['sidebar', t('optChromeSidebar')],
          ['canvas', t('optChromeCanvas')],
        ], (v) => store.update({ chromeMatch: v })),
        renderSegmented(t('lblPermissionIconTone'), t('descPermissionIconTone'), cfg.permissionIconTone || 'duotone', [
          ['off', t('optPermOff')],
          ['duotone', t('optPermDuotone')],
        ], (v) => store.update({ permissionIconTone: v })),
        renderToggle(t('lblGlassSurfaces'), t('descGlassSurfaces'), cfg.glassSurfaces, (v) => store.update({ glassSurfaces: v })),
        renderSegmented(t('lblBubbleStyle'), t('descBubbleStyle'), cfg.bubbleStyle, [
          ['classic', t('optBubbleClassic')],
          ['prism', t('optBubblePrism')],
          ['aura', t('optBubbleAura')],
        ], (v) => store.update({ bubbleStyle: v })),
        renderSegmented(t('lblSpinnerTone'), t('descSpinnerTone'), cfg.spinnerTone || 'accent', [
          ['accent', t('optSpinnerAccent')],
          ['prism', t('optSpinnerPrism')],
          ['camp', t('optSpinnerCamp')],
          ['mono', t('optSpinnerMono')],
        ], (v) => store.update({ spinnerTone: v })),
        renderSegmented(t('lblCornerStyle'), t('descCornerStyle'), cfg.cornerStyle, [
          ['sharp', t('optCornerSharp')],
          ['balanced', t('optCornerBalanced')],
          ['soft', t('optCornerSoft')],
        ], (v) => store.update({ cornerStyle: v })),
      ]))

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secTypography') }),
        renderSegmented(t('lblChatFont'), t('descChatFont'), cfg.chatFont, [
          ['default', t('optFontDefault')],
          ['system-sans', t('optFontSystem')],
          ['noto-sans', t('optFontNoto')],
          ['inter', t('optFontInter')],
          ['harmony', t('optFontHarmony')],
        ], (v) => store.update({ chatFont: v })),
        renderSegmented(t('lblChatFontSize'), t('descChatFontSize'), cfg.chatFontSize || 'default', [
          ['default', t('optFontDefault')],
          ['14', '14px'],
          ['15', '15px'],
          ['16', '16px'],
          ['18', '18px'],
        ], (v) => store.update({ chatFontSize: v })),
        renderSegmented(t('lblChatFontWeight'), t('descChatFontWeight'), cfg.chatFontWeight || 'default', [
          ['default', t('optFontDefault')],
          ['normal', t('optWeightNormal')],
          ['medium', t('optWeightMedium')],
        ], (v) => store.update({ chatFontWeight: v })),
        renderSegmented(t('lblCodeFont'), t('descCodeFont'), cfg.codeFont, [
          ['default', t('optFontDefault')],
          ['jetbrains', t('optCodeJetbrains')],
          ['cascadia', t('optCodeCascadia')],
          ['sfmono', t('optCodeSfmono')],
        ], (v) => store.update({ codeFont: v })),
        renderToggle(t('lblCodeLigatures'), t('descCodeLigatures'), cfg.codeLigatures, (v) => store.update({ codeLigatures: v })),
        renderToggle(t('lblCjkReading'), t('descCjkReading'), cfg.cjkReading, (v) => store.update({ cjkReading: v })),
        renderSegmented(t('lblLanguage'), t('descLanguage'), cfg.language, [
          ['auto', t('optLangAuto')],
          ['zh-CN', '简体中文'],
          ['en', 'English'],
        ], (v) => store.update({ language: v })),
      ]))
    } else if (activeTab === 'wallpaper') {
      if (wallpaperSvc && typeof wallpaperSvc.isLibraryHydrated === 'function' && !wallpaperSvc.isLibraryHydrated() && typeof wallpaperSvc.ensureLibraryIndex === 'function') {
        void wallpaperSvc.ensureLibraryIndex().then((ok) => {
          if (ok && isOpen && activeTab === 'wallpaper') render()
        })
      }
      const wpMeta = wallpaperSvc && typeof wallpaperSvc.getMeta === 'function' ? wallpaperSvc.getMeta() : null
      const wpLibrary = wallpaperSvc && typeof wallpaperSvc.getLibrary === 'function' ? wallpaperSvc.getLibrary() : []
      selectedWallpaperIds = new Set([...selectedWallpaperIds].filter((id) => wpLibrary.some((item) => item.id === id)))
      const selectedWallpaperCount = selectedWallpaperIds.size
      const admiring = Boolean(wallpaperSvc && typeof wallpaperSvc.isAdmiring === 'function' && wallpaperSvc.isAdmiring())
      const wpFileInput = dockEl('input', {
        type: 'file',
        hidden: '',
        tabindex: '-1',
        'aria-label': t('btnPickWallpaper'),
        accept: 'image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm',
        onChange: async (ev) => {
          const inputEl = ev.target
          const file = inputEl && inputEl.files && inputEl.files[0]
          if (!file || !wallpaperSvc) return
          try {
            if (typeof wallpaperSvc.ensureLibraryIndex === 'function') await wallpaperSvc.ensureLibraryIndex()
            const duplicate = typeof wallpaperSvc.getLibrary === 'function'
              && duplicateWallpaperIds(wallpaperSvc.getLibrary(), file.name).length > 0
            const ok = await wallpaperSvc.setFile(file)
            setToast(ok ? formatWallpaperSaveNotice(duplicate, t) : t('msgWallpaperErr'))
            if (isOpen && activeTab === 'wallpaper') render()
          } finally {
            try { if (inputEl) inputEl.value = '' } catch { /* ignore */ }
          }
        },
      })

      const hasAnyWp = Boolean(wpMeta || (cfg.wallpaperBuiltin && cfg.wallpaperBuiltin !== 'none'))
      const wpOptics = wallpaperSvc && typeof wallpaperSvc.getOpticsSnapshot === 'function' ? wallpaperSvc.getOpticsSnapshot() : null
      const personaKeyMap = {
        'achromatic-silver': 'wpPersonaSilver',
        'muted-pastel': 'wpPersonaPastel',
        'monochrome-jewel': 'wpPersonaJewel',
        'duotone-contrast': 'wpPersonaDuotone',
        'polychrome-prism': 'wpPersonaPrism',
      }
      const archKeyMap = {
        'anime-vibrant': 'wpArchAnime',
        'dark-neon': 'wpArchNeon',
        'bright-scenic': 'wpArchScenic',
        'minimal-editorial': 'wpArchEditorial',
      }
      const toneKeyMap = {
        crimson: 'wpToneCrimson',
        cobalt: 'wpToneCobalt',
        emerald: 'wpToneEmerald',
        amber: 'wpToneAmber',
        violet: 'wpToneViolet',
        cyan: 'wpToneCyan',
        rose: 'wpToneRose',
        silver: 'wpToneSilver',
      }
      const dnaCard = hasAnyWp && wpOptics && Array.isArray(wpOptics.swatches) && wpOptics.swatches.length > 0
        ? dockEl('div', { className: 'wp-dna-card' }, [
          dockEl('div', { className: 'wp-dna-head' }, [
            dockEl('div', { className: 'lbl', text: t('lblWallpaperSwatches') }),
            dockEl('div', { className: 'wp-dna-meta' }, [
              wpOptics.toneKey && toneKeyMap[wpOptics.toneKey] && wpOptics.archetype && archKeyMap[wpOptics.archetype]
                ? dockEl('span', { className: 'wp-dna-badge', text: `${t(toneKeyMap[wpOptics.toneKey])} · ${t(archKeyMap[wpOptics.archetype])}` })
                : null,
              wpOptics.persona && personaKeyMap[wpOptics.persona]
                ? dockEl('span', { className: 'wp-dna-badge', text: t(personaKeyMap[wpOptics.persona]) })
                : null,
              Number.isFinite(wpOptics.apcaLc)
                ? dockEl('span', { className: 'wp-dna-badge', text: t('wpApcaBadge').replace('{n}', String(wpOptics.apcaLc)) })
                : null,
            ]),
          ]),
          dockEl('div', { className: 'wp-dna-swatches', role: 'group', 'aria-label': t('lblWallpaperSwatches') },
            wpOptics.swatches.slice(0, 4).map((sw, idx) => dockEl('button', {
              type: 'button',
              className: 'wp-dna-dot',
              style: `background:${sw.hex}`,
              title: sw.hex,
              'aria-label': sw.hex,
              'aria-pressed': (Number(cfg.wallpaperSwatchIndex) || 0) === idx ? 'true' : 'false',
              onClick: () => store.update({ wallpaperSwatchIndex: idx }),
            }))
          ),
        ])
        : null

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secWallpaper') }),
        renderToggle(t('lblWallpaperEnabled'), t('descWallpaperEnabled'), cfg.wallpaperEnabled, (v) => store.update({ wallpaperEnabled: v })),
        wpFileInput,
        dockEl('div', { className: 'actions' }, [
          dockEl('button', {
            type: 'button',
            className: 'btn',
            text: wpMeta ? `${t('btnPickWallpaper')} (${wpMeta.name})` : t('btnPickWallpaper'),
            onClick: () => wpFileInput.click(),
          }),
          hasAnyWp && wallpaperSvc && typeof wallpaperSvc.toggleAdmire === 'function'
            ? dockEl('button', {
              type: 'button',
              className: 'btn',
              text: admiring ? t('btnWallpaperExitAdmire') : t('btnWallpaperAdmire'),
              onClick: () => {
                close()
                wallpaperSvc.toggleAdmire()
              },
            })
            : null,
          hasAnyWp ? dockEl('button', {
            type: 'button',
            className: 'btn',
            text: t('btnClearWallpaper'),
            onClick: async () => {
              if (wallpaperSvc) await wallpaperSvc.clearMedia()
              setToast(t('msgWallpaperCleared'))
              if (isOpen && activeTab === 'wallpaper') render()
            },
          }) : null,
        ]),
        renderToggle(t('lblWallpaperAdaptiveTint'), t('descWallpaperAdaptiveTint'), cfg.wallpaperAdaptiveTint !== false, (v) => store.update({ wallpaperAdaptiveTint: v })),
        dnaCard,
        renderSegmented(t('lblWallpaperDirectorMood'), t('descWallpaperDirectorMood'), cfg.wallpaperDirectorMood || 'auto', [
          ['auto', t('wpMoodAuto')],
          ['editorial', t('wpMoodEditorial')],
          ['focus', t('wpMoodFocus')],
          ['immersive', t('wpMoodImmersive')],
        ], (v) => store.update({ wallpaperDirectorMood: v })),
        renderSegmented(t('lblWallpaperBuiltin'), t('descWallpaperBuiltin'), cfg.wallpaperBuiltin || 'none', [
          ['none', t('wpBuiltinNone')],
          ['obsidian-caustics', t('wpBuiltinCaustics')],
          ['daylight-blinds', t('wpBuiltinDaylight')],
          ['liquid-mica', t('wpBuiltinMica')],
        ], (v) => store.update(v !== 'none' ? { wallpaperBuiltin: v, wallpaperEnabled: true, wallpaperSwatchIndex: 0 } : { wallpaperBuiltin: 'none' })),
        renderSegmented(t('lblWallpaperFit'), t('descWallpaperFit'), cfg.wallpaperFit || 'cover', [
          ['cover', t('wpFitCover')],
          ['contain', t('wpFitContain')],
        ], (v) => store.update({ wallpaperFit: v })),
        renderToggle(t('lblWallpaperHomePlaque'), t('descWallpaperHomePlaque'), cfg.wallpaperHomePlaque !== false, (v) => store.update({ wallpaperHomePlaque: v })),
        renderToggle(t('lblWallpaperMica'), t('descWallpaperMica'), cfg.wallpaperMica !== false, (v) => store.update({ wallpaperMica: v })),
        renderToggle(t('lblWallpaperParallax'), t('descWallpaperParallax'), cfg.wallpaperParallax !== false, (v) => store.update({ wallpaperParallax: v })),
        renderToggle(t('lblWallpaperFilmGrain'), t('descWallpaperFilmGrain'), cfg.wallpaperFilmGrain !== false, (v) => store.update({ wallpaperFilmGrain: v })),
        renderSlider(t('lblWallpaperOpacity'), cfg.wallpaperOpacity, 10, 100, '%', (v) => store.update({ wallpaperOpacity: v })),
        renderSlider(t('lblWallpaperCohesion'), cfg.wallpaperSurfaceCohesion ?? 75, 0, 100, '%', (v) => store.update({ wallpaperSurfaceCohesion: v })),
        renderSlider(t('lblWallpaperBlur'), cfg.wallpaperBlur, 0, 24, 'px', (v) => store.update({ wallpaperBlur: v })),
        renderSlider(t('lblWallpaperScrim'), cfg.wallpaperScrim, 0, 85, '%', (v) => store.update({ wallpaperScrim: v })),
        renderSlider(t('lblWallpaperConvOverlay'), cfg.wallpaperConvOverlay, 0, 100, '%', (v) => store.update({ wallpaperConvOverlay: v })),
      ]))

      const galleryBody = wpLibrary.length === 0
        ? dockEl('div', { className: 'desc', text: t('wpGalleryEmpty') })
        : dockEl('div', { className: 'wp-grid' }, wpLibrary.map((item) => dockEl('div', {
          className: 'wp-card',
          'data-wallpaper-id': item.id,
          'data-active': wpMeta && wpMeta.id === item.id ? '1' : '0',
        }, [
          item.thumb ? dockEl('img', { className: 'wp-thumb', src: item.thumb, alt: '' }) : null,
          dockEl('div', { className: 'wp-tools' }, [
            dockEl('button', {
              type: 'button',
              className: 'wp-move wp-move-up',
              text: '↑',
              'aria-label': t('wpMoveUp') + ': ' + item.name,
              onClick: async () => {
                if (typeof wallpaperSvc?.moveInLibrary !== 'function') return
                await wallpaperSvc.moveInLibrary(item.id, -1)
                if (isOpen && activeTab === 'wallpaper') render()
              },
            }),
            dockEl('button', {
              type: 'button',
              className: 'wp-move wp-move-down',
              text: '↓',
              'aria-label': t('wpMoveDown') + ': ' + item.name,
              onClick: async () => {
                if (typeof wallpaperSvc?.moveInLibrary !== 'function') return
                await wallpaperSvc.moveInLibrary(item.id, 1)
                if (isOpen && activeTab === 'wallpaper') render()
              },
            }),
            dockEl('button', {
              type: 'button',
              className: 'wp-move wp-pin',
              text: item.pinned ? '★' : '☆',
              'aria-label': t(item.pinned ? 'wpUnpin' : 'wpPin') + ': ' + item.name,
              onClick: async () => {
                if (typeof wallpaperSvc?.togglePinInLibrary !== 'function') return
                await wallpaperSvc.togglePinInLibrary(item.id)
                if (isOpen && activeTab === 'wallpaper') render()
              },
            }),
            dockEl('button', {
              type: 'button',
              className: 'wp-select-toggle',
              text: selectedWallpaperIds.has(item.id) ? '✓' : '○',
              'aria-label': t('wpToggleSelect') + ': ' + item.name,
              'aria-pressed': selectedWallpaperIds.has(item.id) ? 'true' : 'false',
              onClick: () => {
                if (selectedWallpaperIds.has(item.id)) selectedWallpaperIds.delete(item.id)
                else selectedWallpaperIds.add(item.id)
                render()
              },
            }),
            dockEl('button', {
              type: 'button',
              className: 'wp-del',
              text: '×',
              'aria-label': t('wpDelete') + ': ' + item.name,
              onClick: async () => {
                if (typeof wallpaperSvc?.removeFromLibrary !== 'function') return
                if (!window.confirm?.(t('wpDeleteConfirm').replace('{name}', () => item.name))) return
                await wallpaperSvc.removeFromLibrary(item.id)
                if (isOpen && activeTab === 'wallpaper') render()
              },
            }),
          ]),
          dockEl('button', {
            type: 'button',
            className: 'wp-apply',
            'aria-label': `${t('wpSelect')}: ${item.name}`,
            'aria-pressed': wpMeta?.id === item.id ? 'true' : 'false',
            onClick: async () => {
              if (typeof wallpaperSvc?.selectFromLibrary !== 'function') return
              await wallpaperSvc.selectFromLibrary(item.id)
              if (isOpen && activeTab === 'wallpaper') render()
            },
          }, [dockEl('span', { className: 'wp-card-foot', text: item.name })]),
        ])))

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('wpGalleryTitle') }),
        dockEl('div', { className: 'actions' }, [
          wpLibrary.length > 0
            ? dockEl('button', {
              type: 'button',
              className: 'btn',
              text: t(selectedWallpaperCount === wpLibrary.length ? 'wpClearSelection' : 'wpSelectAll'),
              onClick: () => {
                if (selectedWallpaperCount === wpLibrary.length) selectedWallpaperIds.clear()
                else selectedWallpaperIds = new Set(wpLibrary.map((item) => item.id))
                render()
              },
            })
            : null,
          selectedWallpaperCount > 0 && wallpaperSvc && typeof wallpaperSvc.removeManyFromLibrary === 'function'
            ? dockEl('button', {
              type: 'button',
              className: 'btn',
              text: `${t('wpDeleteSelected')} (${selectedWallpaperCount})`,
              onClick: async () => {
                const prompt = t('wpDeleteSelectedConfirm').replace('{n}', String(selectedWallpaperCount))
                if (!window.confirm?.(prompt)) return
                const removed = await wallpaperSvc.removeManyFromLibrary([...selectedWallpaperIds])
                selectedWallpaperIds.clear()
                setToast(t('wpDeleteSelectedDone').replace('{n}', String(removed)))
                if (isOpen && activeTab === 'wallpaper') render()
              },
            })
            : null,
          wallpaperSvc && typeof wallpaperSvc.cleanupLibraryOrphans === 'function'
            ? dockEl('button', {
              type: 'button',
              className: 'btn',
              text: t('wpCleanup'),
              onClick: async () => {
                const removed = await wallpaperSvc.cleanupLibraryOrphans()
                setToast(formatWallpaperCleanupNotice(removed, t))
                if (isOpen && activeTab === 'wallpaper') render()
              },
            })
            : null,
        ]),
        galleryBody,
      ]))

      if (!weZoneCtrl) {
        weZoneCtrl = createWeZonePanel({
          doc: document,
          t,
          lang: locale,
          wallpaper: wallpaperSvc,
          fetchImpl: services.fetchImpl,
          onToast: setToast,
        })
      } else if (weZoneCtrl.getLang?.() !== locale) {
        weZoneCtrl.setLocale?.(t, locale)
      }
      sections.push(weZoneCtrl.el)
    } else if (activeTab === 'motion') {
      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secMotion') }),
        renderSegmented(t('lblMotionLevel'), t('descMotionLevel'), cfg.motionLevel, [
          ['off', t('optMotionOff')],
          ['subtle', t('optMotionSubtle')],
          ['standard', t('optMotionStandard')],
          ['ultra', t('optMotionUltra')],
        ], (v) => store.update({ motionLevel: v })),
        renderToggle(t('lblAnimatedIcons'), t('descAnimatedIcons'), cfg.animatedIcons !== false, (v) => store.update({ animatedIcons: v })),
        renderToggle(t('lblStreamFade'), t('descStreamFade'), cfg.streamFade, (v) => store.update({ streamFade: v })),
        renderToggle(t('lblConvAura'), t('descConvAura'), cfg.convAura !== false, (v) => store.update({ convAura: v })),
        renderSegmented(t('lblRippleMode'), t('descRippleMode'), cfg.rippleMode, [
          ['off', t('optRippleOff')],
          ['subtle', t('optRippleSubtle')],
          ['medium', t('optRippleMedium')],
          ['full', t('optRippleFull')],
        ], (v) => store.update({ rippleMode: v })),
        renderSlider(t('lblAmbientIntensity'), cfg.ambientIntensity ?? 100, 0, 100, '%', (v) => store.update({ ambientIntensity: v })),
        renderSegmented(
          t('lblPrismRim'),
          t('descPrismRim'),
          cfg.prismRim ? (cfg.prismRimIntensity || 'subtle') : 'off',
          [
            ['off', t('optRimOff')],
            ['subtle', t('optRimSubtle')],
            ['vivid', t('optRimVivid')],
          ],
          (v) => store.update(v === 'off' ? { prismRim: false } : { prismRim: true, prismRimIntensity: v }),
        ),
        renderSegmented(
          t('lblPrismRimTone'),
          t('descPrismRimTone'),
          cfg.prismRimTone || 'prism',
          [
            ['prism', t('optRimTonePrism')],
            ['silver', t('optRimToneSilver')],
            ['camp', t('optRimToneCamp')],
          ],
          (v) => store.update({ prismRimTone: v }),
        ),
        renderToggle(t('lblSmoothCaret'), t('descSmoothCaret'), cfg.smoothCaret, (v) => store.update({ smoothCaret: v })),
        renderToggle(t('lblSpringMotion'), t('descSpringMotion'), cfg.springMotion, (v) => store.update({ springMotion: v })),
        renderToggle(t('lblBatterySaver'), t('descBatterySaver'), cfg.batterySaver, (v) => store.update({ batterySaver: v })),
      ]))
    } else if (activeTab === 'workbench') {
      sections.push(
        dockEl('section', { className: 'group' }, [
          dockEl('div', { className: 'group-title', text: t('secWbNav') }),
          renderToggle(t('lblUnifiedModelPicker'), t('descUnifiedModelPicker'), cfg.unifiedModelPicker, (v) => store.update({ unifiedModelPicker: v })),
          renderSegmented(t('lblHomeDashboardMode'), t('descHomeDashboardMode'), cfg.homeDashboardMode || 'antigravity', [
            ['antigravity', t('optHomeDashAntigravity')],
            ['above', t('optHomeDashAbove')],
            ['off', t('optHomeDashOff')],
          ], (v) => store.update({ homeDashboardMode: v })),
          renderSegmented(t('lblOverviewCardMode'), t('descOverviewCardMode'), cfg.overviewCardMode, [
            ['auto', t('optOverviewAuto')],
            ['always', t('optOverviewAlways')],
            ['off', t('optOverviewOff')],
          ], (v) => store.update({ overviewCardMode: v })),
          renderToggle(t('lblOverviewLayoutPush'), t('descOverviewLayoutPush'), cfg.overviewLayoutPush !== false, (v) => store.update({ overviewLayoutPush: v })),
          renderToggle(t('lblCalmBackgroundJobs'), t('descCalmBackgroundJobs'), cfg.calmBackgroundJobs !== false, (v) => store.update({ calmBackgroundJobs: v })),
          renderToggle(t('lblOverlayScrollbar'), t('descOverlayScrollbar'), cfg.overlayScrollbar !== false, (v) => store.update({ overlayScrollbar: v })),
          renderToggle(t('lblAgHeader'), t('descAgHeader'), cfg.antigravityHeader !== false, (v) => store.update({ antigravityHeader: v })),
          renderSegmented(t('lblTitlebarIconBlend'), t('descTitlebarIconBlend'), cfg.titlebarIconBlend || 'off', [
            ['off', t('optTitlebarBlendOff')],
            ['subtle', t('optTitlebarBlendSubtle')],
            ['mono', t('optTitlebarBlendMono')],
          ], (v) => store.update({ titlebarIconBlend: v })),
          renderToggle(t('lblNavRail'), t('descNavRail'), cfg.navRail !== false, (v) => store.update({ navRail: v })),
          renderToggle(t('lblConvReorder'), t('descConvReorder'), cfg.convReorder !== false, (v) => store.update({ convReorder: v })),
        ]),
        dockEl('section', { className: 'group' }, [
          dockEl('div', { className: 'group-title', text: t('secWbReview') }),
          renderToggle(t('lblContextTools'), t('descContextTools'), cfg.contextTools !== false, (v) => store.update({ contextTools: v })),
          renderToggle(t('lblInlineDiff'), t('descInlineDiff'), cfg.inlineDiff !== false, (v) => store.update({ inlineDiff: v })),
          renderToggle(t('lblOmniPreview'), t('descOmniPreview'), cfg.omniPreview !== false, (v) => store.update({ omniPreview: v })),
          renderToggle(t('lblChatFileChips'), t('descChatFileChips'), cfg.chatFileChips !== false, (v) => store.update({ chatFileChips: v })),
          renderToggle(t('lblSideStage'), t('descSideStage'), cfg.sideStage !== false, (v) => store.update({ sideStage: v })),
          renderToggle(t('lblCodexFlow'), t('descCodexFlow'), cfg.codexFlow !== false, (v) => store.update({ codexFlow: v })),
          renderSegmented(
            t('lblThinkingFlowStyle'),
            t('descThinkingFlowStyle'),
            cfg.thinkingFlowStyle || 'antigravity',
            [
              ['antigravity', t('optFlowAntigravity')],
              ['native', t('optFlowNative')],
            ],
            (v) => store.update({ thinkingFlowStyle: v })
          ),
          renderSegmented(
            t('lblTodoDisplayMode'),
            t('descTodoDisplayMode'),
            cfg.todoDisplayMode || 'antigravity',
            [
              ['antigravity', t('optTodoAntigravity')],
              ['native', t('optTodoNative')],
            ],
            (v) => store.update({ todoDisplayMode: v })
          ),
          renderToggle(t('lblSidePanelVtabs'), t('descSidePanelVtabs'), cfg.sidePanelVtabs === true, (v) => store.update({ sidePanelVtabs: v })),
          renderToggle(t('lblCodeFold'), t('descCodeFold'), cfg.codeFold, (v) => store.update({ codeFold: v })),
          renderToggle(t('lblSingleTildeGuard'), t('descSingleTildeGuard'), cfg.singleTildeGuard !== false, (v) => store.update({ singleTildeGuard: v })),
        ]),
        dockEl('section', { className: 'group' }, (() => {
          const composerChildren = [
            dockEl('div', { className: 'group-title', text: t('secWbComposer') }),
            renderToggle(t('lblStudioComposer'), t('descStudioComposer'), cfg.studioComposer, (v) => store.update({ studioComposer: v })),
            renderToggle(t('lblPromptEnhancer'), t('descPromptEnhancer'), cfg.promptEnhancer !== false, (v) => store.update({ promptEnhancer: v })),
            renderSegmented(
              t('lblPromptEnhancerMode'),
              t('descPromptEnhancerMode'),
              peMode,
              [
                ['ai', t('optPeModeAi')],
                ['local', t('optPeModeLocal')],
              ],
              (v) => store.update({ promptEnhancerMode: v }),
            ),
          ]
          if (showPeSettings) {
            if (!peAiCardCtrl || peAiCardLocale !== locale) {
              disposePeAiCard()
              peAiCardCtrl = createPromptEnhancerStudioCard({
                document,
                window,
                t,
              })
              peAiCardCtrl.element.tabIndex = -1
              peAiCardCtrl.element.setAttribute('role', 'group')
              peAiCardCtrl.element.setAttribute('aria-label', t('peCardTitle'))
              peAiCardLocale = locale
            }
            composerChildren.push(peAiCardCtrl.element)
          }
          composerChildren.push(
            renderToggle(t('lblPromptHints'), t('descPromptHints'), cfg.promptHints === true, (v) => store.update({ promptHints: v })),
            renderToggle(t('lblComposerDrafts'), t('descComposerDrafts'), cfg.composerDrafts, (v) => store.update({ composerDrafts: v })),
            renderToggle(t('lblStrictInputFocus'), t('descStrictInputFocus'), cfg.strictInputFocus, (v) => store.update({ strictInputFocus: v })),
          )
          return composerChildren
        })()),
        dockEl('section', { className: 'group' }, [
          dockEl('div', { className: 'group-title', text: t('secWbReading') }),
          renderToggle(t('turnOutline'), t('outlineDesc'), cfg.turnOutline, (v) => store.update({ turnOutline: v })),
          renderToggle(t('readingReturn'), t('readingReturnDesc'), cfg.readingReturn, (v) => store.update({ readingReturn: v })),
          renderToggle(t('lblContextGuard'), t('descContextGuard'), cfg.contextGuard, (v) => store.update({ contextGuard: v })),
          renderSegmented(t('lblContextGuardThreshold'), t('descContextGuardThreshold'), String(cfg.contextGuardThreshold),
            [...new Set([75, 85, 90, cfg.contextGuardThreshold])].sort((a, b) => a - b).map(v => [String(v), v + '%']),
            (v) => store.update({ contextGuardThreshold: Number(v) })),
        ]),
        dockEl('section', { className: 'group' }, [
          dockEl('div', { className: 'group-title', text: t('secWbTelemetry') }),
          renderSegmented(t('lblTelemetryOrder'), '', String(cfg.telemetryCardOrder || 'speed,latency,cache'), [
            ['speed,latency,cache', t('optTelemetryOrderSpeed')],
            ['cache,speed,latency', t('optTelemetryOrderCache')],
            ['latency,cache,speed', t('optTelemetryOrderLatency')],
          ], (v) => store.update({ telemetryCardOrder: v })),
          renderToggle(t('lblHideTelemetrySpeed'), t('descHideTelemetry'), cfg.hideTelemetrySpeed, (v) => store.update({ hideTelemetrySpeed: v })),
          renderToggle(t('lblHideTelemetryLatency'), t('descHideTelemetry'), cfg.hideTelemetryLatency, (v) => store.update({ hideTelemetryLatency: v })),
          renderToggle(t('lblHideTelemetryCache'), t('descHideTelemetry'), cfg.hideTelemetryCache, (v) => store.update({ hideTelemetryCache: v })),
          renderToggle(t('lblMiddleAutoscroll'), t('descMiddleAutoscroll'), cfg.middleAutoscroll, (v) => store.update({ middleAutoscroll: v })),
        ]),
      )
    } else if (activeTab === 'companions') {
      const dshPetActive = Boolean(mascotSvc && typeof mascotSvc.isDshPetPresent === 'function' && mascotSvc.isDshPetPresent())
      const parseLocalRoster = (raw) => {
        const m = String(raw || 'off')
        if (m === 'off') return { c: 0, k: 0, d: 0, w: 0, minis: false }
        if (m === 'deepy') return { c: 0, k: 0, d: 0, w: 1, minis: false }
        if (m === 'crab' || m === 'dual') return { c: 1, k: 1, d: 0, w: 0, minis: false }
        if (m === 'minis') return { c: 1, k: 1, d: 0, w: 0, minis: true }
        if (m === 'quad') return { c: 1, k: 1, d: 1, w: 1, minis: false }
        if (m === 'quad-minis') return { c: 1, k: 1, d: 1, w: 1, minis: true }
        const out = { c: 0, k: 0, d: 0, w: 0, minis: m.endsWith('+m') }
        const body = m.replace(/^r:/, '').replace(/\+m$/, '')
        if (body) {
          for (const tok of body.split(',')) {
            if ('ckdw'.includes(tok[0]) && Number(tok.slice(1)) > 0) out[tok[0]] = 1
          }
        }
        return out
      }
      const encodeLocalRoster = (r) => {
        const c = r.c > 0 ? 1 : 0
        const k = r.k > 0 ? 1 : 0
        const d = r.d > 0 ? 1 : 0
        const w = r.w > 0 ? 1 : 0
        const m = Boolean(r.minis)
        if (!c && !k && !d && !w && !m) return 'off'
        if (!c && !k && !d && w && !m) return 'deepy'
        if (c && k && !d && !w) return m ? 'minis' : 'crab'
        if (c && k && d && w) return m ? 'quad-minis' : 'quad'
        const parts = [['c1', c], ['k1', k], ['d1', d], ['w1', w]].filter((p) => p[1]).map((p) => p[0])
        return `r:${parts.join(',')}${m ? '+m' : ''}`
      }
      const curRoster = parseLocalRoster(cfg.mascot)
      let bondInfo = mascotSvc?.getBondSummary?.() || { lv: 1, done: 0, total: 18 }
      const customSlots = [
        ['c', t('masRoleClawd'), '#d97757'],
        ['k', t('masRoleCat'), '#947fd6'],
        ['d', t('masRoleDragon'), '#d7dfef'],
        ['w', t('masRoleWhale'), '#4e6fff'],
        ['m', t('masRoleMinis'), '#fb923c'],
      ]
      const habChoices = [
        ['auto', t('optHabAuto')],
        ['lamp', t('optHabLamp')],
        ['lantern', t('optHabLantern')],
        ['candle', t('optHabCandle')],
        ['campfire', t('optHabCampfire')],
        ['crystal', t('optHabCrystal')],
        ['starjar', t('optHabStarjar')],
        ['cactus', t('optHabCactus')],
        ['hourglass', t('optHabHourglass')],
        ['coffee', t('optHabCoffee')],
        ['books', t('optHabBooks')],
        ['vinyl', t('optHabVinyl')],
      ]
      const demoButtons = [
        ['poke', t('actMascotPoke')],
        ['feedDonut', t('actMascotDonut')],
        ['feedCoffee', t('actMascotCoffee')],
        ['stack', t('actMascotStack')],
        ['theater', t('actMascotTheater')],
        ['toss', t('actMascotToss')],
      ]
      const dshPetYielded = dshPetActive && cfg.conflictMode === 'host-first'
      const mascotActive = cfg.mascot !== 'off' && !dshPetYielded

      const buildPresetGeo = (presetId) => {
        const pips = (
          presetId === 'off'
            ? [dockEl('span', { className: 'mascot-geo-pip', 'data-off': '1', style: 'background:#64748b' })]
            : (presetId.startsWith('quad')
                ? ['#d97757', '#947fd6', '#d7dfef', '#4e6fff']
                : ['#d97757', '#947fd6']
              ).map((hx) => dockEl('span', { className: 'mascot-geo-pip', style: `background:${hx}` }))
        )
        if (presetId.includes('minis')) {
          pips.push(
            dockEl('span', { className: 'mascot-geo-mini' }),
            dockEl('span', { className: 'mascot-geo-mini' }),
            dockEl('span', { className: 'mascot-geo-mini' }),
          )
        }
        return dockEl('div', { className: 'mascot-geo', 'aria-hidden': 'true' }, pips)
      }

      const presetDefs = [
        ['crab', t('masCrabTitle'), t('masCrabSub')],
        ['minis', t('masMinisTitle'), t('masMinisSub')],
        ['quad', t('masQuadTitle'), t('masQuadSub')],
        ['quad-minis', t('masQuadMinisTitle'), t('masQuadMinisSub')],
        ['off', t('masOffTitle'), t('masOffSub')],
      ]

      const lineupChips = []
      const activeNames = []
      for (const [k, label, hex] of customSlots) {
        const on = k === 'm' ? curRoster.minis : curRoster[k] > 0
        if (!on) continue
        activeNames.push(label)
        lineupChips.push(dockEl('span', {
          className: 'mascot-chip',
          'data-mascot-role': k,
          style: `border-color:${hex}`,
          text: label,
        }))
      }
      if (!lineupChips.length) {
        lineupChips.push(dockEl('span', {
          className: 'mascot-chip',
          'data-mascot-role': 'off',
          text: t('masOffTitle'),
        }))
      }

      const normalizedMode = cfg.mascot === 'dual' ? 'crab' : (cfg.mascot || 'off')
      const matchedPreset = presetDefs.find(([pid]) => pid === normalizedMode)
      const stageLabel = matchedPreset ? matchedPreset[1] : (activeNames.length ? activeNames.join(' + ') : t('masOffTitle'))

      // 1. Swiss Status Header (`● 桌宠舞台 · 经典双宠   Lv.X · done/18`)
      const bondPillEl = dockEl('span', {
        className: 'mascot-status-meta',
        'data-testid': 'prism-mascot-status-pill',
        text: `Lv.${bondInfo.lv} · ${bondInfo.done}/${bondInfo.total}`,
      })
      const statusBar = dockEl('div', { className: 'mascot-status-bar', 'data-testid': 'prism-mascot-status-bar' }, [
        dockEl('div', { className: 'mascot-status-left' }, [
          dockEl('span', { className: 'mascot-status-dot', 'data-active': mascotActive ? '1' : '0', 'aria-hidden': 'true' }),
          dockEl('span', { className: 'mascot-status-text', text: `${t('masTabStatusReady')} · ${stageLabel}` }),
        ]),
        bondPillEl,
      ])

      // 2. Roster Card (`桌宠阵容 Beta` + reset button + `登场角色` chips + 5-card 3x2 preset grid)
      const rosterResetBtn = dockEl('button', {
        type: 'button',
        className: 'mascot-reset-btn',
        title: t('masResetRoster'),
        'aria-label': t('masResetRoster'),
        'data-testid': 'prism-mascot-reset',
        text: '↺',
        onClick: () => {
          mascotSvc?.closeTavern?.()
          store.update({ mascot: 'off' })
          setToast(t('masDisabledToast'))
        },
      })
      if (normalizedMode === 'off') rosterResetBtn.hidden = true

      const lineupCard = dockEl('div', { className: 'mascot-lineup', 'data-testid': 'prism-mascot-lineup' }, [
        dockEl('div', { className: 'mascot-lineup-head' }, [
          dockEl('div', { className: 'mascot-lineup-left' }, [
            dockEl('span', { className: 'lbl', text: t('lblMascotLineup') }),
          ]),
        ]),
        dockEl('div', { className: 'mascot-chips' }, lineupChips),
      ])

      const presetGrid = dockEl('div', {
        className: 'mascot-preset-grid',
        role: 'radiogroup',
        'aria-label': t('masGrpRoster'),
        'data-testid': 'prism-mascot-preset-grid',
      }, presetDefs.map(([pid, title, sub]) => {
        const active = normalizedMode === pid
        return dockEl('button', {
          type: 'button',
          className: 'mascot-preset-card',
          role: 'radio',
          'aria-checked': active ? 'true' : 'false',
          'data-mascot-preset': pid,
          'data-active': active ? '1' : '0',
          onClick: () => {
            if (pid === 'off') mascotSvc?.closeTavern?.()
            store.update({ mascot: pid })
          },
        }, [
          buildPresetGeo(pid),
          dockEl('span', { className: 'mascot-preset-title', text: title }),
          dockEl('span', { className: 'mascot-preset-sub', text: sub }),
        ])
      }))

      // 3. Mount upstream `mountDockSummaryCard` inside Shadow DOM + subscribe live to `ag-prism:mascot-bond-updated`
      const codexHost = dockEl('div', { className: 'mascot-codex-host', 'data-testid': 'prism-mascot-codex-card' })
      const codexTr = (key, vars) => {
        if (key === 'masCodexBtn') return t('btnOpenCodex')
        if (key === 'masCodexDesc') return t('masCodexDesc')
        if (key === 'masRoleCrab') return t('masRoleClawd')
        if (key === 'masRoleCat') return t('masRoleCat')
        if (key === 'masRoleDragon') return t('masRoleDragon')
        if (key === 'masRoleWhale') return t('masRoleWhale')
        if (key === 'masCodexSummary' && vars && typeof vars === 'object') {
          return t('masCodexSummary')
            .replaceAll('{lv}', String(vars.lv ?? 1))
            .replaceAll('{done}', String(vars.done ?? 0))
            .replaceAll('{total}', String(vars.total ?? 18))
        }
        return t(key)
      }
      const handleOpenCodex = (_ev, selectedPet) => {
        const ok = mascotSvc?.openCodex?.(selectedPet)
        if (!ok) setToast(t('lblMascotCodex'))
      }
      const toRosterSpecForSummary = (raw) => (raw === 'deepy' ? 'r:w1' : (raw || 'off'))
      const cdxCardApi = mascotSvc?.mountSummaryCard?.({
        doc: document,
        win: window,
        styleRoot: shadow,
        container: codexHost,
        tr: codexTr,
        onOpenCodex: handleOpenCodex,
      }) || null
      let fallbackCodexLabel = null
      if (cdxCardApi?.el) {
        codexHost.appendChild(cdxCardApi.el)
        cdxCardApi.syncRoster?.(toRosterSpecForSummary(cfg.mascot))
        const synced = cdxCardApi.syncBond?.()
        if (synced) bondInfo = synced
      } else {
        fallbackCodexLabel = dockEl('div', {
          className: 'lbl',
          'data-testid': 'prism-mascot-codex-summary',
          text: t('masCodexSummary')
            .replaceAll('{lv}', String(bondInfo.lv))
            .replaceAll('{done}', String(bondInfo.done))
            .replaceAll('{total}', String(bondInfo.total)),
        })
        codexHost.appendChild(dockEl('div', { className: 'row-inline' }, [
          fallbackCodexLabel,
          dockEl('button', {
            type: 'button',
            className: 'btn',
            'data-testid': 'prism-mascot-codex-open',
            text: t('btnOpenCodex'),
            onClick: (ev) => handleOpenCodex(ev),
          }),
        ]))
      }
      bondPillEl.textContent = `Lv.${bondInfo.lv} · ${bondInfo.done}/${bondInfo.total}`
      const onBondUpdated = (ev) => {
        const snap = ev?.detail?.snapshot || null
        const nextBond = cdxCardApi?.syncBond?.(snap) || mascotSvc?.getBondSummary?.(snap) || bondInfo
        bondInfo = nextBond
        bondPillEl.textContent = `Lv.${nextBond.lv} · ${nextBond.done}/${nextBond.total}`
        if (fallbackCodexLabel) {
          fallbackCodexLabel.textContent = t('masCodexSummary')
            .replaceAll('{lv}', String(nextBond.lv))
            .replaceAll('{done}', String(nextBond.done))
            .replaceAll('{total}', String(nextBond.total))
        }
      }
      window.addEventListener('ag-prism:mascot-bond-updated', onBondUpdated)
      stopCompanions = () => {
        window.removeEventListener('ag-prism:mascot-bond-updated', onBondUpdated)
        try { cdxCardApi?.dispose?.() } catch { /* ignore */ }
        stopCompanions = null
      }

      // 4. Pixel Tavern (Star Tavern HD-2D WebGL2 Stage) Card
      const tavernOpenNow = Boolean(mascotSvc?.isTavernOpen?.())
      const tavernBtn = dockEl('button', {
        type: 'button',
        className: 'btn mascot-tavern-btn',
        'data-testid': 'prism-mascot-tavern-open',
        'data-dock-action': 'open-star-tavern',
        'aria-pressed': tavernOpenNow ? 'true' : 'false',
        text: tavernOpenNow ? t('masTavernClose') : t('masTavernOpen'),
      })
      const syncTavernBtn = () => {
        const on = Boolean(mascotSvc?.isTavernOpen?.())
        tavernBtn.textContent = on ? t('masTavernClose') : t('masTavernOpen')
        tavernBtn.setAttribute('aria-pressed', on ? 'true' : 'false')
      }
      tavernBtn.addEventListener('click', () => {
        if (mascotSvc?.isTavernOpen?.()) {
          mascotSvc.closeTavern()
          syncTavernBtn()
          return
        }
        mascotSvc?.openTavern?.({
          onClose: () => { if (tavernBtn.isConnected) syncTavernBtn() },
        })
        syncTavernBtn()
      })

      // 5. Quiet Disable Footer (`随时可停...` + `停用桌宠`)
      const disableBtn = dockEl('button', {
        type: 'button',
        className: 'mascot-disable-btn',
        'data-prism-action': 'disable-mascot',
        'data-testid': 'prism-mascot-disable',
        text: t('masDisableBtn'),
        onClick: () => {
          mascotSvc?.closeTavern?.()
          store.update({ mascot: 'off' })
          setToast(t('masDisabledToast'))
        },
      })
      if (normalizedMode === 'off') disableBtn.disabled = true

      sections.push(
        statusBar,
        dockEl('section', { className: 'group', 'data-setting': 'lblMascot', 'data-testid': 'prism-mascot-roster-section' }, [
          dockEl('div', { className: 'mascot-group-head' }, [
            dockEl('div', { className: 'mascot-group-left' }, [
              dockEl('div', { className: 'group-title', text: t('masGrpRoster') }),
              dockEl('span', { className: 'mascot-beta-badge', text: 'Beta' }),
            ]),
            rosterResetBtn,
          ]),
          lineupCard,
          presetGrid,
        ]),
        dockEl('section', { className: 'group' }, [
          dockEl('div', { className: 'group-title', text: t('lblMascotCodex') }),
          codexHost,
        ]),
        dockEl('section', { className: 'group', 'data-testid': 'prism-mascot-tavern-card' }, [
          dockEl('div', { className: 'group-title', text: t('masTavernTitle') }),
          dockEl('div', { className: 'mascot-tavern-row' }, [
            dockEl('div', { className: 'desc', text: t('masTavernHint') }),
            tavernBtn,
          ]),
        ]),
        dockEl('div', { className: 'mascot-quiet-strip', 'data-testid': 'prism-mascot-footer' }, [
          dockEl('p', { className: 'mascot-quiet-note', text: t('masFooterNote') }),
          disableBtn,
        ]),
        dockEl('section', { className: 'group' }, [
          dockEl('div', { className: 'group-title', text: t('lblMascotExtra') }),
          dockEl('div', { className: 'desc', text: dshPetActive ? (dshPetYielded ? t('dshPetYielded') : t('dshPetDetected')) : t('dshPetHint') }),
          dockEl('div', { className: 'row' }, [
            dockEl('div', { className: 'lbl', text: t('lblMascotCustom') }),
            dockEl('div', { className: 'desc', text: t('descMascotCustom') }),
            dockEl('div', { className: 'seg' }, customSlots.map(([k, label, hex]) => {
              const on = k === 'm' ? curRoster.minis : curRoster[k] > 0
              return dockEl('button', {
                type: 'button',
                'aria-pressed': on ? 'true' : 'false',
                'data-active': on ? '1' : '0',
                'data-tavern-slot': k,
                text: label,
                style: on ? `box-shadow:inset 0 0 0 1px ${hex};` : '',
                onClick: () => {
                  const next = { ...curRoster }
                  if (k === 'm') next.minis = !next.minis
                  else next[k] = next[k] > 0 ? 0 : 1
                  store.update({ mascot: encodeLocalRoster(next) })
                },
              })
            })),
          ]),
          renderSegmented(t('lblMascotWinter'), t('descMascotWinter'), cfg.mascotWinter || 'auto', [
            ['auto', t('optWinterAuto')],
            ['on', t('optWinterOn')],
            ['off', t('optWinterOff')],
          ], (v) => store.update({ mascotWinter: v })),
          dockEl('div', { className: 'row' }, [
            dockEl('div', { className: 'lbl', text: t('lblMascotHabitat') }),
            dockEl('div', { className: 'desc', text: t('descMascotHabitat') }),
            dockEl('div', { className: 'seg' }, habChoices.map(([id, label]) => {
              const on = (cfg.mascotHabitat || 'auto') === id
              return dockEl('button', {
                type: 'button',
                'aria-pressed': on ? 'true' : 'false',
                'data-active': on ? '1' : '0',
                text: label,
                onClick: () => {
                  store.update({ mascotHabitat: id })
                  mascotSvc?.setHabitatPreview?.(id)
                },
              })
            })),
          ]),
          mascotActive ? dockEl('div', { className: 'row' }, [
            dockEl('div', { className: 'lbl', text: t('lblMascotActions') }),
            dockEl('div', { className: 'desc', text: t('descMascotActions') }),
            dockEl('div', { className: 'seg' }, demoButtons.map(([act, label]) => (
              dockEl('button', {
                type: 'button',
                text: label,
                onClick: () => mascotSvc?.triggerDemo?.(act),
              })
            ))),
          ]) : null,
          renderToggle(t('lblVialEnabled'), t('descVialEnabled'), cfg.vialEnabled, (v) => store.update({ vialEnabled: v })),
          renderToggle(t('lblCapsuleSkin'), t('descCapsuleSkin'), cfg.capsuleSkin !== false, (v) => store.update({ capsuleSkin: v })),
          renderSegmented(t('lblVialCeiling'), t('descVialCeiling'), cfg.vialCeilingK, [
            ['128', '128K'],
            ['200', '200K'],
            ['512', '512K'],
          ], (v) => store.update({ vialCeilingK: v })),
        ].filter(Boolean)),
      )
    } else {
      const cgList = dockEl('div', { className: 'cg-list' }, cgReport.entries.length === 0
        ? [dockEl('div', { className: 'desc', text: t('cgEmptyEnv') })]
        : cgReport.entries.map((entry) => dockEl('div', { className: 'cg-row', 'data-sev': entry.severity }, [
          dockEl('div', { className: 'cg-info' }, [
            dockEl('div', { className: 'cg-name', text: entry.name }),
            dockEl('div', { className: 'cg-sub', text: t(entry.statusKey) }),
          ]),
          entry.fixAction
            ? dockEl('button', {
              type: 'button',
              className: 'btn',
              text: t(entry.fixAction.labelKey),
              onClick: () => {
                store.update(entry.fixAction.patch)
                if (conflictSvc && typeof conflictSvc.scan === 'function') conflictSvc.scan()
                setToast(t('cgFixApplied'))
              },
            })
            : dockEl('span', { className: 'cg-badge', text: entry.severity === 'warn' ? t('cgBadgeWarn') : t('cgBadgeOk') }),
        ])))

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secCompat') }),
        dockEl('div', {
          className: 'desc',
          text: `${t('cgSummaryPrefix')} ${cgReport.count} ${t('cgSummaryPlugins')} · ${cgReport.warningCount} ${t('cgSummaryWarns')}`,
        }),
        renderSegmented(t('lblConflictMode'), t('descConflictMode'), cfg.conflictMode || 'smart', [
          ['smart', t('optConflictSmart')],
          ['host-first', t('optConflictHostFirst')],
          ['prism-first', t('optConflictPrismFirst')],
        ], (v) => store.update({ conflictMode: v })),
        cgList,
        dockEl('div', { className: 'actions' }, [
          dockEl('button', {
            type: 'button',
            className: 'btn',
            text: t('btnRescanEnv'),
            onClick: () => {
              if (conflictSvc && typeof conflictSvc.scan === 'function') conflictSvc.scan()
              setToast(t('msgEnvRescanned'))
              if (isOpen) render()
            },
          }),
          dockEl('button', {
            type: 'button',
            className: 'btn',
            text: t('btnCopyDiag'),
            onClick: async () => {
              const payload = conflictSvc && typeof conflictSvc.getDiagnosticsJson === 'function'
                ? conflictSvc.getDiagnosticsJson()
                : '{}'
              try {
                await navigator.clipboard.writeText(payload)
                setToast(t('msgDiagCopied'))
              } catch {
                window.prompt(t('btnCopyDiag'), payload)
              }
            },
          }),
        ]),
      ]))

      const customCssInput = dockEl('textarea', {
        className: 'css-editor',
        'aria-label': t('lblCustomCss'),
        spellcheck: 'false',
        placeholder: t('phCustomCss'),
      })
      const saveCss = (clear) => {
        const message = (clear ? uxSvc?.clearCustomCss?.() : uxSvc?.setCustomCss?.(customCssInput.value)) || 'msgStorageError'
        keepCssDraft = message === 'msgStorageError' || message === 'msgCustomCssTooLong'
        cssDraft = keepCssDraft ? customCssInput.value : null
        if (message === 'msgCustomCssCleared') customCssInput.value = ''
        setToast(t(message))
      }
      customCssInput.value = cssDraft ?? uxSvc?.getCustomCss?.() ?? ''
      customCssInput.addEventListener('input', () => { cssDraft = customCssInput.value })

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secConfig') }),
        renderSegmented(t('dockPlace'), '', cfg.studioPlacement || 'right', [
          ['center', t('dockCenter')], ['right', t('dockRight')],
        ], value => store.update({ studioPlacement: value })),
        cfg.studioPlacement !== 'center'
          ? renderToggle(t('lblStudioPinned'), t('descStudioPinned'), cfg.studioPinned !== false, (v) => store.update({ studioPinned: v }))
          : null,
        dockEl('div', { className: 'desc placement-notice' }),
        dockEl('div', { className: 'row' }, [
          dockEl('div', { className: 'lbl', text: t('lblCustomCss') }),
          dockEl('div', { className: 'desc', text: t('descCustomCss') }),
          customCssInput,
          dockEl('div', { className: 'actions' }, [
            dockEl('button', {
              type: 'button',
              className: 'btn',
              text: t('btnApplyCustomCss'),
              onClick: () => saveCss(false),
            }),
            dockEl('button', {
              type: 'button',
              className: 'btn',
              text: t('btnClearCustomCss'),
              onClick: () => saveCss(true),
            }),
          ]),
        ]),
        dockEl('div', { className: 'desc', text: t('shortcutHint') }),
        [cfg.panelShortcut, cfg.toggleShortcut].includes('ctrl+alt+o')
          ? dockEl('div', { className: 'notice', text: t('shortcutHost') }) : null,
        renderShortcutRecorder(t('shortcutPanelLabel'), 'panelShortcut', cfg.panelShortcut, t),
        renderShortcutRecorder(t('shortcutToggleLabel'), 'toggleShortcut', cfg.toggleShortcut, t),
        dockEl('div', { className: 'actions' }, [
          dockEl('button', {
            type: 'button',
            className: 'btn',
            text: t('btnExport'),
            onClick: async () => {
              const payload = exportConfigJson(store.get())
              try {
                await navigator.clipboard.writeText(payload)
                setToast(t('msgExportCopied'))
              } catch {
                window.prompt(t('btnExport'), payload)
              }
            },
          }),
          dockEl('button', {
            type: 'button',
            className: 'btn',
            text: t('btnImport'),
            onClick: () => {
              const raw = window.prompt(t('btnImport'), '')
              if (raw === null) return
              try {
                const current = store.get()
                const next = importConfigJson(raw, current)
                if (current.panelShortcut !== next.panelShortcut || current.toggleShortcut !== next.toggleShortcut) {
                  const issue = prismBindingProblem('panelShortcut', next.panelShortcut, next)
                    || prismBindingProblem('toggleShortcut', next.toggleShortcut, next)
                  if (issue) return setToast(t(issue))
                }
                const changes = Object.keys(next).filter(key => current[key] !== next[key])
                if (!changes.length) return setToast(t('msgImportUnchanged'))
                const preview = changes.map(key => key + '   ' + current[key] + ' → ' + next[key])
                if (!window.confirm(t('msgImportConfirm') + '\n\n' + preview.join('\n'))) return
                if (!store.replace(next, { requirePersistence: true })) return setToast(t('msgStorageError'))
                undoKey = null
                setToast(t('msgImportOk'))
              } catch {
                setToast(t('msgImportErr'))
              }
            },
          }),
          dockEl('button', {
            type: 'button',
            className: 'btn',
            text: t('btnReset'),
            onClick: () => {
              undoKey = null
              store.reset()
              setToast(t('msgResetOk'))
            },
          }),
        ]),
      ]))

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secAbout') }),
        dockEl('div', { className: 'notice', text: t('phaseNotice').replace('{version}', services.version ? 'v' + services.version : '') }),
        dockEl('div', { className: 'notice', text: t('aboutText') }),
        hotReloadSvc && typeof hotReloadSvc.reloadHost === 'function'
          ? dockEl('div', { className: 'actions' }, [
            dockEl('button', {
              type: 'button',
              className: 'btn',
              'data-setting': 'btnHotReloadHost',
              text: t('btnHotReloadHost'),
              onClick: async (event) => {
                const button = event?.currentTarget
                if (button) button.disabled = true
                setToast(t('msgHotReloadPending'))
                const result = await hotReloadSvc.reloadHost({ refresh: true })
                if (!result?.ok) {
                  if (button) button.disabled = false
                  setToast(t('msgHotReloadUnavailable'))
                } else if (!result.reloaded) {
                  if (button) button.disabled = false
                  setToast(result.pending?.length ? t('msgHotReloadPendingPlugins') : t('msgHotReloadNoRefresh'))
                }
              },
            }),
          ])
          : null,
      ]))
    }

    const bodyEl = dockEl('div', { className: 'body' }, sections)
    const stage = dockEl('div', { className: 'stage' }, [stageHead, searchBar(t, modInfo), bodyEl])
    const grip = dockEl('div', { className: 'dock-resize', role: 'separator', tabindex: '0', 'aria-label': t('dockSize'),
      'aria-orientation': 'vertical', 'aria-valuemin': '400', 'aria-valuemax': '560' })
    const dock = dockEl('div', { className: 'dock', role: 'dialog', 'aria-label': t('brandTitle'), tabindex: '-1' }, [rail, stage, grip])
    const labels = new Map(index.filter(x => x.tab === activeTab).map(x => [t(x.key), x.key]))
    for (const label of bodyEl.querySelectorAll('.lbl, .group-title')) {
      const raw = label.querySelector?.('.group-heading')?.textContent || label.textContent
      const id = labels.get(raw)
      if (id) (label.closest('.row, .row-inline, .group') || label).setAttribute('data-setting', id)
    }
    studioNumberSections(bodyEl)
    backdrop.appendChild(dock)
    bindPlacement(dock, grip, cfg, t)
    const saved = savedScrollByTab[activeTab] || 0
    if (saved > 0) bodyEl.scrollTop = saved
    if ((entering || hadStudioFocus || backdrop.dataset.side !== '1') && !document.querySelector(STUDIO_CHILD_MODAL)) {
      const control = replacementControl(dock, previous) || dock
      control.focus({ preventScroll: true })
    }
  }

  let bodyThemeObs = null
  const syncThemeWatcher = () => {
    if (!isOpen) {
      if (bodyThemeObs) {
        try { bodyThemeObs.disconnect() } catch { /* ignore */ }
        bodyThemeObs = null
      }
      return
    }
    if (!bodyThemeObs && document.body && typeof MutationObserver === 'function') {
      try {
        bodyThemeObs = new MutationObserver((records) => {
          if (!isOpen || !backdrop) return
          syncBackdropAttrs()
          // Keep the focused controls intact on theme changes.
          if (activeTab === 'appearance' && records.some(r => r.attributeName === 'data-dsh-prism-ext-theme-yield')) {
            const managed = document.documentElement.getAttribute('data-dsh-prism-ext-theme-yield') === '1'
            const hint = backdrop.querySelector('[data-accent-hint]')
            if (hint) hint.hidden = !managed
            for (const swatch of backdrop.querySelectorAll('.acc-pill')) {
              swatch.disabled = managed
              swatch.setAttribute('aria-pressed', String(!managed && swatch.value === store.get().accentTone))
            }
          }
          if (records.some(r => r.attributeName === 'data-ds-dark-theme')) {
            updateThemeVisuals(backdrop.dataset.light === '1')
          }
        })
        bodyThemeObs.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] })
        if (document.documentElement) {
          bodyThemeObs.observe(document.documentElement, {
            attributes: true,
            attributeFilter: [
              'data-dsh-prism-wallpaper',
              'data-dsh-prism-wp-tint',
              'data-dsh-prism-glass',
              'data-dsh-prism-ext-glass',
              'data-dsh-prism-ext-wallpaper',
              'data-dsh-prism-ext-theme-yield',
              'data-dsh-prism-battery-saver',
            ],
          })
        }
      } catch { bodyThemeObs = null }
    }
  }

  const open = (tab, target) => {
    if (!isOpen) returnFocus = document.activeElement
    ensureHost()
    if (tab && DOCK_TABS.some((x) => x.id === tab)) activeTab = tab
    const goToPromptSettings = tab === 'workbench' && target === 'prompt-enhancer'
    if (goToPromptSettings) {
      modifiedOnly = false
      ghostMode = false
      revealPeSettings = true
    }
    isOpen = true
    syncThemeWatcher()
    render()
    if (goToPromptSettings && peAiCardCtrl) {
      const card = peAiCardCtrl.element
      card.focus({ preventScroll: true })
      card.scrollIntoView?.({ block: 'start' })
    }
  }

  const close = () => {
    if (!isOpen) return
    const restore = document.activeElement === host
    isOpen = false
    ghostMode = false
    modifiedOnly = false
    backdrop?.removeAttribute('data-ghost')
    backdrop?.removeAttribute('data-clamped')
    backdrop?.removeAttribute('data-pinned')
    syncHostDockLayout({ open: false, side: false, push: false, width: 0, resizing: false })
    syncThemeWatcher()
    if (!keepCssDraft) cssDraft = null
    statusText = ''
    render()
    if (restore && returnFocus?.isConnected) returnFocus.focus?.({ preventScroll: true })
    returnFocus = null
  }

  const toggle = () => {
    if (isOpen) close()
    else open()
  }

  const onKeyDown = (ev) => {
    if (!isOpen || ev.defaultPrevented || ev.isComposing || ev.keyCode === 229 || captureCancel) return
    const target = ev.composedPath?.()[0] || ev.target
    if (ev.key === 'Tab' && !ev.altKey && !ev.ctrlKey && !ev.metaKey &&
        releaseModal && !document.querySelector(STUDIO_CHILD_MODAL)) {
      const stops = [...backdrop.querySelectorAll('button, input, textarea, select, a[href], [tabindex]')]
        .filter(el => el.tabIndex >= 0 && !el.disabled && !el.closest('[hidden], [inert], .dock-resize') &&
          el.checkVisibility?.({ visibilityProperty: true }) !== false)
      const first = stops[0]
      const last = stops.at(-1)
      if (!shadow.contains(target) || target === (ev.shiftKey ? first : last) || target.matches?.('.dock')) {
        ev.preventDefault()
        const next = ev.shiftKey ? last : first
        next?.focus()
      }
      return
    }
    if (ev.repeat) return
    if (ev.key === 'Escape') {
      if (document.querySelector(STUDIO_CHILD_MODAL)) return
      if (backdrop.dataset.side === '1' && !shadow.contains(target)) return
      ev.preventDefault()
      ev.stopPropagation()
      close()
      return
    }
    if (!shadow.contains(target) || ev.altKey || ev.ctrlKey || ev.shiftKey || ev.metaKey ||
        target.closest?.('input,textarea,select,[contenteditable],[role="textbox"]')) return
    if (ev.key !== '/' && !/^[1-6]$/.test(ev.key)) return
    ev.preventDefault()
    ev.stopPropagation()
    if (ev.key === '/') shadow.querySelector('.op-settings-search')?.focus()
    else switchTab(DOCK_TABS[Number(ev.key) - 1].id)
  }

  const onWpOpticsChange = () => {
    if (!isOpen) return
    syncBackdropAttrs()
    if (activeTab !== 'wallpaper' || writingSlider || activeSlider) return
    render()
  }

  document.addEventListener('keydown', onKeyDown)
  window.addEventListener('dsh-prism-wp-optics-change', onWpOpticsChange)
  const unsubConflict = typeof conflictSvc?.subscribe === 'function'
    ? conflictSvc.subscribe(() => {
      if (!isOpen || writingSlider || activeSlider) return
      render()
    })
    : null
  const unsub = store.subscribe(() => {
    if (!isOpen || writingSlider) return
    if (activeSlider) {
      pendingRenderAfterDrag = true
      return
    }
    render()
  })

  const dispose = () => {
    const restore = isOpen && document.activeElement === host
    isOpen = false
    ghostMode = false
    modifiedOnly = false
    syncHostDockLayout({ open: false, side: false, push: false, width: 0, resizing: false, disposing: true })
    if (dockAnimTimer) { clearTimeout(dockAnimTimer); dockAnimTimer = null }
    syncThemeWatcher()
    captureCancel?.()
    stopPlacement?.()
    stopCompanions?.()
    disposeWeZone()
    disposePeAiCard()
    releaseModal?.()
    try { unsubConflict?.() } catch { /* ignore */ }
    unsub()
    document.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('dsh-prism-wp-optics-change', onWpOpticsChange)
    if (statusTimer) clearTimeout(statusTimer)
    if (host && host.parentNode) host.parentNode.removeChild(host)
    if (restore && returnFocus?.isConnected) returnFocus.focus?.({ preventScroll: true })
    returnFocus = null
    host = null
    shadow = null
    backdrop = null
  }

  return { open, close, toggle, isOpen: () => isOpen, dispose }
}
