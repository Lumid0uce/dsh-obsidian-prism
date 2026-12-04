import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { safeResolveWallpaperFile, listWallpaperFiles } from '../src/host/index.js'
import { createShallowWaterVialPhysics } from '../src/client/features/liquid-vial.js'
import { getMascotRoster, detectDshPetService } from '../src/client/features/pixel-mascots.js'
import { countCodeLines } from '../src/client/features/workbench-enhancer.js'
import { DEFAULT_CONFIG, normalizeConfig } from '../src/shared/config-schema.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

test('Phase 3-5 config defaults and integer range validation work properly', () => {
  assert.equal(DEFAULT_CONFIG.wallpaperEnabled, false)
  assert.equal(DEFAULT_CONFIG.wallpaperOpacity, 45)
  assert.equal(DEFAULT_CONFIG.wallpaperBlur, 4)
  assert.equal(DEFAULT_CONFIG.mascot, 'off')
  assert.equal(DEFAULT_CONFIG.vialEnabled, true)
  assert.equal(DEFAULT_CONFIG.vialCeilingK, '200')
  assert.equal(DEFAULT_CONFIG.streamFade, true)
  assert.equal(DEFAULT_CONFIG.codeFold, true)
  assert.equal(DEFAULT_CONFIG.studioComposer, true)

  const cfg = normalizeConfig({
    wallpaperEnabled: true,
    wallpaperOpacity: '80',
    wallpaperBlur: 999, // out of range -> fallback default
    wallpaperScrim: 50,
    mascot: 'quad',
    vialCeilingK: '512',
    codeFold: false,
  })
  assert.equal(cfg.wallpaperEnabled, true)
  assert.equal(cfg.wallpaperOpacity, 80)
  assert.equal(cfg.wallpaperBlur, DEFAULT_CONFIG.wallpaperBlur)
  assert.equal(cfg.wallpaperScrim, 50)
  assert.equal(cfg.mascot, 'quad')
  assert.equal(cfg.vialCeilingK, '512')
  assert.equal(cfg.codeFold, false)
})

test('Host wallpaper path resolver allows safe media and blocks traversal / disallowed extensions', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-prism-wp-'))
  try {
    fs.writeFileSync(path.join(tmpDir, 'snow.mp4'), Buffer.from('fake-mp4'))
    fs.writeFileSync(path.join(tmpDir, 'daylight.png'), Buffer.from('fake-png'))
    fs.writeFileSync(path.join(tmpDir, 'bad.exe'), Buffer.from('nope'))

    const okMp4 = safeResolveWallpaperFile(tmpDir, 'snow.mp4')
    assert.ok(okMp4)
    assert.equal(okMp4.kind, 'video')
    assert.equal(okMp4.mime, 'video/mp4')

    const okPng = safeResolveWallpaperFile(tmpDir, 'daylight.png')
    assert.ok(okPng)
    assert.equal(okPng.kind, 'image')
    assert.equal(okPng.mime, 'image/png')

    assert.equal(safeResolveWallpaperFile(tmpDir, 'bad.exe'), null)
    assert.equal(safeResolveWallpaperFile(tmpDir, '../snow.mp4'), null)
    assert.equal(safeResolveWallpaperFile(tmpDir, 'sub/snow.mp4'), null)

    const items = listWallpaperFiles(tmpDir)
    assert.equal(items.length, 2)
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
})

test('Shallow-water vial physics responds to slosh impulses and decays cleanly', () => {
  const phys = createShallowWaterVialPhysics(0.25)
  phys.setTargetFill(0.65)
  phys.injectSlosh(2.0)

  const energyAfterSlosh = phys.getEnergy()
  assert.ok(energyAfterSlosh > 5, `Expected excited wave energy, got ${energyAfterSlosh}`)
  assert.ok(phys.bubbles.length >= 1, 'Expected splash bubble on strong slosh')

  for (let i = 0; i < 180; i++) {
    phys.step(1 / 60)
  }
  assert.ok(Math.abs(phys.getFill() - 0.65) < 0.02, `Expected fill near 0.65, got ${phys.getFill()}`)
  assert.ok(phys.getEnergy() < energyAfterSlosh * 0.25, 'Expected damped wave energy decay')
})

test('Pixel mascot roster and code line counter behave deterministically', () => {
  assert.deepEqual(getMascotRoster('off'), [])
  assert.deepEqual(getMascotRoster('deepy'), ['deepy'])
  assert.deepEqual(getMascotRoster('crab'), ['crab', 'cat'])
  assert.deepEqual(getMascotRoster('quad'), ['deepy', 'crab', 'cat', 'dragon'])
  assert.equal(detectDshPetService({ get: (k) => (k === 'petApi7340' ? {} : null) }), true)
  assert.equal(detectDshPetService({ get: () => null }), false)

  assert.equal(countCodeLines(''), 0)
  assert.equal(countCodeLines('single line'), 1)
  assert.equal(countCodeLines(Array(50).fill('const x = 1').join('\n')), 50)
})

test('Workbench CSS has zero :has() traps and covers Phases 3-5 selectors', () => {
  const wbCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/workbench.css'), 'utf8')
  const stripped = wbCss.replace(/\/\*[\s\S]*?\*\//g, '')
  assert.equal(/:has\s*\(/.test(stripped), false)
  assert.ok(wbCss.includes('#dsh-prism-wallpaper-layer'))
  assert.ok(wbCss.includes('#dsh-prism-mascot-stage'))
  assert.ok(wbCss.includes('#dsh-prism-vial-hud'))
  assert.ok(wbCss.includes('::highlight(op-stream-f0)'))
  assert.ok(wbCss.includes('.op-code-fold-btn'))
})
