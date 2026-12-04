import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_CONFIG,
  normalizeConfig,
  validateEntry,
  exportConfigJson,
  importConfigJson,
} from '../src/shared/config-schema.js'
import { createTranslator } from '../src/shared/i18n.js'

test('DEFAULT_CONFIG entries all pass validateEntry', () => {
  for (const [k, v] of Object.entries(DEFAULT_CONFIG)) {
    assert.equal(validateEntry(k, v), true, `Expected default for ${k} to be valid`)
  }
})

test('normalizeConfig maps legacy claude palette to warm and rejects invalid values', () => {
  const cfg = normalizeConfig({
    palette: 'claude',
    lightPreset: 'alabaster',
    accentTone: 'iris',
    ambientIntensity: 70,
    cornerStyle: 'invalid-corner',
    codeLigatures: 'yes-not-bool',
  })
  assert.equal(cfg.palette, 'warm')
  assert.equal(cfg.lightPreset, 'alabaster')
  assert.equal(cfg.accentTone, 'iris')
  assert.equal(cfg.ambientIntensity, '70')
  assert.equal(cfg.cornerStyle, DEFAULT_CONFIG.cornerStyle)
  assert.equal(cfg.codeLigatures, DEFAULT_CONFIG.codeLigatures)
})

test('exportConfigJson and importConfigJson round-trip cleanly', () => {
  const original = normalizeConfig({
    palette: 'warm',
    lightPreset: 'alabaster',
    accentTone: 'amber',
    darkAuraStyle: 'neon',
    cornerStyle: 'soft',
    codeFont: 'jetbrains',
    codeLigatures: true,
  })
  const raw = exportConfigJson(original)
  const restored = importConfigJson(raw)
  assert.deepEqual(restored, original)
})

test('importConfigJson rejects empty or malformed input', () => {
  assert.throws(() => importConfigJson(''))
  assert.throws(() => importConfigJson('not-json'))
  assert.throws(() => importConfigJson('[]'))
})

test('createTranslator resolves zh-CN and en strings cleanly', () => {
  const zh = createTranslator('zh-CN')
  const en = createTranslator('en')
  assert.equal(zh.locale, 'zh-CN')
  assert.equal(en.locale, 'en')
  assert.match(zh.t('brandTitle'), /黑曜棱镜/)
  assert.match(en.t('brandTitle'), /Prism Optical/)
  assert.match(zh.t('aboutText'), /RMvdesi\/obsidian-prism/)
  assert.match(en.t('aboutText'), /RMvdesi\/obsidian-prism/)
})
