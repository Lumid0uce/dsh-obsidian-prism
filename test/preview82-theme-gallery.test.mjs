import test from 'node:test'
import assert from 'node:assert/strict'
import { THEME_GALLERY_PRESETS, activeThemePreset, themePresetPatch } from '../src/client/features/theme-gallery.js'

test('Theme Gallery ships four local presets with disjoint IDs', () => {
  assert.equal(THEME_GALLERY_PRESETS.length, 4)
  assert.equal(new Set(THEME_GALLERY_PRESETS.map(item => item.id)).size, 4)
  assert.ok(THEME_GALLERY_PRESETS.every(item => item.patch.palette))
})

test('Theme Gallery returns safe config patches and detects active preset', () => {
  const patch = themePresetPatch('warm')
  assert.deepEqual(patch, { palette: 'warm', lightPreset: 'alabaster', accentTone: 'amber', cornerStyle: 'soft', bubbleStyle: 'aura' })
  assert.equal(activeThemePreset(patch, 'warm'), true)
  assert.equal(activeThemePreset({ palette: 'obsidian' }, 'warm'), false)
  assert.equal(themePresetPatch('unknown'), null)
})
