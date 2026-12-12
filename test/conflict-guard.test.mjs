import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_CONFIG, normalizeConfig, validateEntry } from '../src/shared/config-schema.js'
import { analyzePluginConflicts } from '../src/client/features/conflict-guard.js'

test('conflictMode config schema defaults to smart and validates all enum values', () => {
  assert.equal(DEFAULT_CONFIG.conflictMode, 'smart')
  assert.equal(validateEntry('conflictMode', 'smart'), true)
  assert.equal(validateEntry('conflictMode', 'host-first'), true)
  assert.equal(validateEntry('conflictMode', 'prism-first'), true)
  assert.equal(validateEntry('conflictMode', 'invalid'), false)
  assert.equal(normalizeConfig({ conflictMode: 'host-first' }).conflictMode, 'host-first')
  assert.equal(normalizeConfig({ conflictMode: 'bogus' }).conflictMode, 'smart')
})

test('analyzePluginConflicts detects known DSH plugins and computes smart coexistence rules', () => {
  const report = analyzePluginConflicts({
    cyreneActive: true,
    codexUiActive: true,
    extWallpaperActive: true,
    extWallpaperName: 'dsh-plugin-wallpaper-engine',
    effortSliderActive: true,
    dshPetActive: true,
    betterSidebarActive: true,
    dshMotionActive: true,
    dshUnlagActive: true,
    dshContextActive: true,
  }, { enabled: true, palette: 'obsidian', conflictMode: 'smart', wallpaperEnabled: false, mascot: 'off' })

  assert.equal(report.count, 9)
  assert.equal(report.hasExternalTheme, true)
  assert.equal(report.hasExternalGlass, true)
  assert.equal(report.shouldYieldGlass, true, 'double-blur guard activates when codex-ui glass is present')
  assert.equal(report.shouldYieldTheme, false, 'smart mode keeps Obsidian Prism palette active by default')
  assert.equal(report.warningCount, 1, 'codex-ui theme overlap warns while Cyrene/pet/effort/wallpaper are harmonized')

  const cyrene = report.entries.find((e) => e.id === 'dsh-theme-cyrene')
  assert.equal(cyrene.statusKey, 'cgStatusCyreneHybrid')
  assert.equal(cyrene.severity, 'ok')
})

test('analyzePluginConflicts catches unknown third-party themes via generic --dsw-* CSS heuristics', () => {
  const unknownThemeCss = `
    body {
      --dsw-alias-bg-base: #101018;
      --dsw-alias-label-primary: #ffffff;
      --dsw-alias-brand-primary: #ff5599;
      backdrop-filter: blur(18px);
    }
  `
  const report = analyzePluginConflicts({
    styles: [
      { id: 'dsh-obsidian-prism-styles', text: unknownThemeCss },
      { id: 'my-custom-neon-skin', pluginCss: 'dsh-neon-cyberpunk', text: unknownThemeCss },
    ],
  }, { enabled: true, palette: 'obsidian', conflictMode: 'host-first' })

  assert.equal(report.count, 1, 'ignores own stylesheet and catches unknown third-party skin')
  assert.equal(report.entries[0].generic, true)
  assert.equal(report.entries[0].name, 'dsh-neon-cyberpunk')
  assert.equal(report.shouldYieldTheme, true, 'host-first mode yields global theme automatically')
  assert.equal(report.shouldYieldGlass, true, 'detects external backdrop-filter blur automatically')
  assert.equal(report.warningCount, 0)
})

test('analyzePluginConflicts flags duplicate wallpaper overlap with a 1-click fix patch', () => {
  const report = analyzePluginConflicts({
    extWallpaperActive: true,
    extWallpaperName: 'dsh-plugin-wallpaper-engine',
  }, { enabled: true, palette: 'obsidian', conflictMode: 'smart', wallpaperEnabled: true })

  assert.equal(report.warningCount, 1)
  const wp = report.entries.find((e) => e.category === 'wallpaper')
  assert.equal(wp.severity, 'warn')
  assert.equal(wp.statusKey, 'cgStatusWallpaperDup')
  assert.deepEqual(wp.fixAction.patch, { wallpaperEnabled: false })
})
