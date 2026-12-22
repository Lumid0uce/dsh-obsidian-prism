/**
 * Local Theme Gallery subset.
 *
 * Presets are ordinary Prism config patches.  There is no remote download,
 * signed DLC, watcher, or automatic update in this low-risk port.
 */

export const THEME_GALLERY_PRESETS = Object.freeze([
  Object.freeze({ id: 'obsidian', labelKey: 'themeGalleryObsidian', descriptionKey: 'themeGalleryObsidianDesc', mode: 'dark', tags: Object.freeze(['dark', 'focus']), gradient: 'linear-gradient(135deg,#0E0F14,#1B1E2A)', accent: '#669DF6', patch: Object.freeze({ palette: 'obsidian', lightPreset: 'crystal', accentTone: 'cobalt', cornerStyle: 'balanced', bubbleStyle: 'classic' }) }),
  Object.freeze({ id: 'warm', labelKey: 'themeGalleryWarm', descriptionKey: 'themeGalleryWarmDesc', mode: 'dark', tags: Object.freeze(['warm', 'comfort']), gradient: 'linear-gradient(135deg,#181613,#2A251F)', accent: '#D97757', patch: Object.freeze({ palette: 'warm', lightPreset: 'alabaster', accentTone: 'amber', cornerStyle: 'soft', bubbleStyle: 'aura' }) }),
  Object.freeze({ id: 'crystal', labelKey: 'themeGalleryCrystal', descriptionKey: 'themeGalleryCrystalDesc', mode: 'light', tags: Object.freeze(['light', 'clarity']), gradient: 'linear-gradient(135deg,#EAF3FF,#FFFFFF)', accent: '#669DF6', patch: Object.freeze({ palette: 'host', lightPreset: 'crystal', accentTone: 'cobalt', cornerStyle: 'balanced', bubbleStyle: 'prism' }) }),
  Object.freeze({ id: 'mono', labelKey: 'themeGalleryMono', descriptionKey: 'themeGalleryMonoDesc', mode: 'dark', tags: Object.freeze(['mono', 'low-distraction']), gradient: 'linear-gradient(135deg,#111318,#343943)', accent: '#AAB4C3', patch: Object.freeze({ palette: 'obsidian', lightPreset: 'crystal', accentTone: 'mono', cornerStyle: 'sharp', bubbleStyle: 'classic' }) }),
])

export function themePresetPresentation(id) {
  const preset = THEME_GALLERY_PRESETS.find(item => item.id === id)
  if (!preset) return null
  return { id: preset.id, labelKey: preset.labelKey, descriptionKey: preset.descriptionKey, mode: preset.mode, tags: [...preset.tags], gradient: preset.gradient, accent: preset.accent }
}

export function themePresetPatch(id) {
  const preset = THEME_GALLERY_PRESETS.find(item => item.id === id)
  return preset ? { ...preset.patch } : null
}

export function activeThemePreset(config, id) {
  const patch = themePresetPatch(id)
  if (!patch || !config || typeof config !== 'object') return false
  return Object.entries(patch).every(([key, value]) => config[key] === value)
}
