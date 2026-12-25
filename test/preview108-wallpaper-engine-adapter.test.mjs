import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { analyzePluginConflicts } from '../src/client/features/conflict-guard.js'

const guard = fs.readFileSync(new URL('../src/client/features/conflict-guard.js', import.meta.url), 'utf8')
const workbench = fs.readFileSync(new URL('../src/client/styles/workbench.css', import.meta.url), 'utf8')
const surfaces = fs.readFileSync(new URL('../src/client/styles/surfaces.css', import.meta.url), 'utf8')

test('Wallpaper Engine glass-only mode does not trigger a duplicate-wallpaper warning', () => {
  const report = analyzePluginConflicts({ extWallpaperGlassActive: true }, {
    enabled: true,
    palette: 'obsidian',
    conflictMode: 'smart',
    wallpaperEnabled: true,
  })

  assert.equal(report.hasExternalGlass, true)
  assert.equal(report.hasExternalWallpaper, false)
  assert.equal(report.warningCount, 0)
  assert.equal(report.shouldYieldGlass, true)
})

test('Wallpaper Engine with an active wallpaper keeps the duplicate guard and glass yield', () => {
  const report = analyzePluginConflicts({
    extWallpaperActive: true,
    extWallpaperGlassActive: true,
    extWallpaperName: 'dsh-plugin-wallpaper-engine',
  }, { enabled: true, palette: 'obsidian', conflictMode: 'smart', wallpaperEnabled: true })

  assert.equal(report.hasExternalWallpaper, true)
  assert.equal(report.hasExternalGlass, true)
  assert.equal(report.warningCount, 1)
  assert.equal(report.entries[0].statusKey, 'cgStatusWallpaperDup')
})

test('Prism yields its page layer and Mica when Wallpaper Engine owns the background', () => {
  assert.match(workbench, /data-dsh-prism-ext-wallpaper="1"\]/)
  assert.match(workbench, /#dsh-prism-wallpaper-layer \{\r?\n  display: none !important;/)
  assert.match(surfaces, /data-dsh-prism-ext-wallpaper="1"\]\)/)
})

test('the adapter watches the plugin glass marker and keeps it separate from wallpaper presence', () => {
  assert.match(guard, /hasSel\('\[data-we-glass-page\], \[data-we-glass-frame\]/)
  assert.match(guard, /hasSel\('\[data-we-wallpaper\], \[data-cyrene-wallpaper\]'\)/)
  assert.match(guard, /'data-we-glass-page'/)
})
