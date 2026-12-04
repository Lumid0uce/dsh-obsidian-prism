import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SPRING_PRESETS, springLinear } from '../src/client/features/motion-engine.js'
import { DEFAULT_CONFIG, normalizeConfig } from '../src/shared/config-schema.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

test('Phase 2 config defaults and validation cover all motion controls', () => {
  assert.equal(DEFAULT_CONFIG.motionLevel, 'standard')
  assert.equal(DEFAULT_CONFIG.rippleMode, 'off')
  assert.equal(DEFAULT_CONFIG.prismRim, true)
  assert.equal(DEFAULT_CONFIG.smoothCaret, true)
  assert.equal(DEFAULT_CONFIG.springMotion, true)

  const normalized = normalizeConfig({
    motionLevel: 'standard',
    rippleMode: 'full',
    prismRim: false,
    smoothCaret: false,
    springMotion: false,
  })
  assert.equal(normalized.motionLevel, 'standard')
  assert.equal(normalized.rippleMode, 'full')
  assert.equal(normalized.prismRim, false)
  assert.equal(normalized.smoothCaret, false)
  assert.equal(normalized.springMotion, false)
})

test('springLinear computes valid CSS linear() curves for all presets and damping regimes', () => {
  for (const name of Object.keys(SPRING_PRESETS)) {
    const res = springLinear(name)
    assert.ok(res.durationMs >= 80 && res.durationMs <= 3000, `Unexpected duration for ${name}: ${res.durationMs}`)
    assert.match(res.easing, /^linear\(0, .+, 1\)$/)
    assert.equal(res.samples[0], 0)
    assert.equal(res.samples[res.samples.length - 1], 1)
  }

  // Overdamped & critically damped regimes
  const overdamped = springLinear({ stiffness: 200, damping: 80, mass: 1 })
  const critical = springLinear({ stiffness: 400, damping: 40, mass: 1 })
  assert.match(overdamped.easing, /^linear\(0, .+, 1\)$/)
  assert.match(critical.easing, /^linear\(0, .+, 1\)$/)

  // Bouncy underdamped preset overshoots 1.0 slightly
  const bouncy = springLinear('bouncy')
  assert.ok(bouncy.samples.some((v) => v > 1.01), 'Expected bouncy spring to overshoot 1.0')
})

test('Phase 2 CSS contains zero :has() and styles ripple, rim, and smooth caret', () => {
  const motionCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/motion.css'), 'utf8')
  const stripped = motionCss.replace(/\/\*[\s\S]*?\*\//g, '')
  assert.equal(/:has\s*\(/.test(stripped), false)
  assert.ok(motionCss.includes('#dsh-prism-ripple'))
  assert.ok(motionCss.includes('#dsh-prism-rim-overlay'))
  assert.ok(motionCss.includes('#dsh-prism-caret'))
  assert.ok(motionCss.includes('prefers-reduced-motion'))
})
