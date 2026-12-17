import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

import { DEFAULT_CONFIG, validateEntry } from '../src/shared/config-schema.js'
import { computeMicaVarsFromRgba } from '../src/client/features/wallpaper.js'
import { formatAnnotationBasketPrompt, renderShareCardToCanvas } from '../src/client/features/context-annotations.js'
import { extractSessionMetrics } from '../src/client/features/session-telemetry.js'

const ROOT = path.resolve(import.meta.dirname, '..')

test('v1.1.0 parity config flags exist with safe boolean defaults', () => {
  for (const key of ['nativeSkin', 'wallpaperMica', 'capsuleSkin', 'contextTools']) {
    assert.equal(DEFAULT_CONFIG[key], true, `${key} should default to true`)
    assert.equal(validateEntry(key, true), true)
    assert.equal(validateEntry(key, false), true)
    assert.equal(validateEntry(key, 'yes'), false)
  }
})

test('computeMicaVarsFromRgba produces APCA-safe dark and light 5-zone Mica variables', () => {
  // 30x17 warm sunset RGBA buffer
  const w = 30
  const h = 17
  const buf = new Uint8ClampedArray(w * h * 4)
  for (let i = 0; i < w * h; i += 1) {
    buf[i * 4] = 220
    buf[i * 4 + 1] = 110
    buf[i * 4 + 2] = 80
    buf[i * 4 + 3] = 255
  }
  const dark = computeMicaVarsFromRgba(buf, w, h, true)
  const light = computeMicaVarsFromRgba(buf, w, h, false)
  assert.ok(dark && dark.side.startsWith('rgba(') && dark.input.startsWith('rgba(') && dark.accent.startsWith('rgb('))
  assert.ok(light && light.side.startsWith('rgba(') && light.input.startsWith('rgba(') && light.accent.startsWith('rgb('))
  assert.notEqual(dark.side, light.side)
})

test('formatAnnotationBasketPrompt builds circled-number revision instructions cleanly', () => {
  const prompt = formatAnnotationBasketPrompt([
    { quote: 'const x = 1', note: '改成 let' },
    { quote: 'return null', note: '返回空对象' },
  ], '请按以下 {n} 处批注修改：')
  assert.match(prompt, /请按以下 2 处批注修改：/)
  assert.match(prompt, /① 原文：「const x = 1」/)
  assert.match(prompt, /意见：改成 let/)
  assert.match(prompt, /② 原文：「return null」/)
})

test('renderShareCardToCanvas renders 2x HiDPI Obsidian/Alabaster/Porcelain cards without DOM dependencies', () => {
  const ops = []
  const fakeCtx = {
    font: '',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    textBaseline: 'top',
    save: () => ops.push('save'),
    restore: () => ops.push('restore'),
    scale: () => ops.push('scale'),
    fillRect: () => ops.push('fillRect'),
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    quadraticCurveTo: () => {},
    closePath: () => {},
    fill: () => ops.push('fill'),
    stroke: () => ops.push('stroke'),
    fillText: (t) => ops.push(`text:${t}`),
    measureText: (s) => ({ width: String(s).length * 8 }),
    createLinearGradient: () => ({ addColorStop() {} }),
  }
  const fakeCanvas = { width: 0, height: 0, style: {}, getContext: () => fakeCtx }
  const dim = renderShareCardToCanvas(fakeCanvas, {
    title: 'Prism Share Test',
    text: 'Hello Obsidian Prism\nLine two of message.',
  }, 'obsidian')
  assert.equal(dim.width, 760)
  assert.ok(dim.height >= 160)
  assert.equal(fakeCanvas.width, 1520)
  assert.ok(ops.some((x) => x.includes('Prism Share Test')))
})

test('extractSessionMetrics exposes TTFT, LLM wall time, and tool wall time from DSH 0.3.0 sessionStats', () => {
  const m = extractSessionMetrics({
    projectionValues: {
      sessionStats: {
        turns: 3,
        steps: 6,
        llmMs: 9500,
        toolMs: 2400,
        ttftMs: 2400,
        ttftSteps: 3,
        decodeMs: 4000,
        decodeTokens: 800,
      },
    },
  })
  assert.equal(m.ttftMs, 800)
  assert.equal(m.llmMs, 9500)
  assert.equal(m.toolMs, 2400)
  assert.equal(m.tps, 200)
})

test('v1.1.0 upgraded CSS stylesheets contain zero :has() and cover Ch29 native skin, capsule, and annotations', () => {
  const surfaces = fs.readFileSync(path.join(ROOT, 'src/client/styles/surfaces.css'), 'utf8')
  const telemetry = fs.readFileSync(path.join(ROOT, 'src/client/styles/telemetry.css'), 'utf8')
  const ann = fs.readFileSync(path.join(ROOT, 'src/client/styles/context-annotations.css'), 'utf8')
  const all = surfaces + '\n' + telemetry + '\n' + ann
  assert.equal(/:has\(/.test(all.replace(/\/\*[\s\S]*?\*\//g, '')), false, 'CSS must contain zero :has() selectors')
  assert.match(surfaces, /\[data-step-process\]/)
  assert.match(surfaces, /\[data-approval-key\]/)
  assert.match(surfaces, /\[data-dsh-prism-admire="1"\]/)
  assert.match(telemetry, /\[data-dsh-prism-capsule="1"\]/)
  assert.match(telemetry, /\.op-pulse-speed-card/)
  assert.match(ann, /#dsh-prism-ann-basket/)
  assert.match(ann, /#dsh-prism-share-modal/)
})
