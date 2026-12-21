import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { analyzePluginConflicts } from '../src/client/features/conflict-guard.js'

const source = fs.readFileSync(new URL('../src/client/features/conflict-guard.js', import.meta.url), 'utf8')

test('appearance-market plugins are recognized as theme and glass providers', () => {
  const report = analyzePluginConflicts({
    uiAppearanceActive: true,
    prettyExtensionActive: true,
    aquaThemeActive: true,
    styles: [{ id: '@dshthemes-ui', pluginCss: '@dshthemes/ui' }],
  }, { enabled: true, palette: 'obsidian', conflictMode: 'smart', wallpaperEnabled: false })

  assert.equal(report.count, 4)
  assert.equal(report.hasExternalTheme, true)
  assert.equal(report.hasExternalGlass, true)
  assert.equal(report.shouldYieldGlass, true)
  assert.deepEqual(report.entries.map((entry) => entry.id), [
    'dsh-ui-appearance',
    'dsh-pretty-extension',
    'dsh-client-ui-aqua',
    '@dshthemes/ui',
  ])
})

test('dsh-ui-appearance wallpaper marker participates in the duplicate-wallpaper guard', () => {
  const report = analyzePluginConflicts({
    extWallpaperActive: true,
    extWallpaperName: 'dsh-ui-appearance',
  }, { enabled: true, palette: 'obsidian', conflictMode: 'smart', wallpaperEnabled: true })

  assert.equal(report.hasExternalWallpaper, true)
  assert.equal(report.warningCount, 1)
  assert.equal(report.entries[0].statusKey, 'cgStatusWallpaperDup')
  assert.deepEqual(report.entries[0].fixAction.patch, { wallpaperEnabled: false })
})

test('appearance compatibility keeps the official ui-theme bundle out of third-party conflicts', () => {
  const report = analyzePluginConflicts({
    styles: [{ id: 'dsh-client-ui-theme', pluginCss: '@deepseek-ai/dsh-client-ui-theme' }],
  }, { enabled: true, palette: 'obsidian', conflictMode: 'host-first' })

  assert.equal(report.count, 0)
  assert.doesNotMatch(source, /style\[data-plugin-css\*="dsh-client-ui-theme"\]/)
})

test('appearance adapters include current market markers and safe wallpaper layer selector', () => {
  assert.match(source, /dsh-ui-appearance\|ui-appearance/)
  assert.match(source, /dsh-pretty-extension\|pretty-theme/)
  assert.match(source, /dsh-transparent-ui-plugin\|dsh-client-ui-aqua/)
  assert.match(source, /#dsw-appearance-bg/)
  assert.match(source, /hasGlass: spec\.hasGlass === true/)
})
