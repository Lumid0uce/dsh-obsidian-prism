import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SPRING_PRESETS, springLinear } from '../src/client/features/motion-engine.js'
import { resolveContentEditableCaretBox } from '../src/client/features/smooth-caret.js'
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

test('resolveContentEditableCaretBox drops down to the new line after Shift+Enter in Lexical editors', () => {
  const getStyle = () => ({ fontSize: '14px', lineHeight: '22px', paddingLeft: '0px', paddingTop: '0px' })
  const ed = {
    nodeType: 1,
    tagName: 'DIV',
    contains: () => true,
    getBoundingClientRect: () => ({ left: 20, top: 400, right: 620, bottom: 500, width: 600, height: 100 }),
  }

  // Case 1: Shift+Enter inserts `<br>` + trailing sentinel `<br>` (`<p><span>hi</span><br><br></p>`, offset 2)
  // while Chromium's range rect stays stuck on line 1!
  const span1 = { nodeType: 1, nodeName: 'SPAN', getBoundingClientRect: () => ({ left: 20, top: 408, right: 48, bottom: 430, width: 28, height: 22 }) }
  const br1 = { nodeType: 1, nodeName: 'BR', getBoundingClientRect: () => ({ left: 48, top: 408, right: 48, bottom: 430, width: 0, height: 22 }) }
  const br2 = { nodeType: 1, nodeName: 'BR', getBoundingClientRect: () => ({ left: 20, top: 430, right: 20, bottom: 452, width: 0, height: 22 }) }
  const p1 = {
    nodeType: 1,
    nodeName: 'P',
    parentElement: ed,
    childNodes: [span1, br1, br2],
    getBoundingClientRect: () => ({ left: 20, top: 408, right: 600, bottom: 452, width: 580, height: 44 }),
  }
  const selPair = {
    rangeCount: 1,
    isCollapsed: true,
    anchorNode: p1,
    anchorOffset: 2,
    getRangeAt: () => ({
      startContainer: p1,
      startOffset: 2,
      cloneRange() { return this },
      collapse() {},
      // Chromium bug: still reports line 1 rect (top=408) instead of line 2 (top=430)
      getClientRects: () => [{ left: 48, top: 408, right: 48, bottom: 430, width: 0, height: 22 }],
      getBoundingClientRect: () => ({ left: 48, top: 408, right: 48, bottom: 430, width: 0, height: 22 }),
    }),
  }
  const boxPair = resolveContentEditableCaretBox(ed, selPair, getStyle)
  assert.equal(boxPair.left, 20)
  assert.equal(boxPair.top, 430)

  // Case 2: Single trailing `<br>` (`<p><span>hi</span><br></p>`, offset 2) with empty range rects
  const pSingle = {
    nodeType: 1,
    nodeName: 'P',
    parentElement: ed,
    childNodes: [span1, br1],
    getBoundingClientRect: () => ({ left: 20, top: 408, right: 600, bottom: 452, width: 580, height: 44 }),
  }
  const selSingle = {
    rangeCount: 1,
    isCollapsed: true,
    anchorNode: pSingle,
    anchorOffset: 2,
    getRangeAt: () => ({
      startContainer: pSingle,
      startOffset: 2,
      cloneRange() { return this },
      collapse() {},
      getClientRects: () => [],
      getBoundingClientRect: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }),
    }),
  }
  const boxSingle = resolveContentEditableCaretBox(ed, selSingle, getStyle)
  assert.equal(boxSingle.left, 20)
  assert.equal(boxSingle.top, 430)

  // Case 3: Empty second paragraph (`<p><br></p>`, offset 0) with empty range rects
  const brLine2 = { nodeType: 1, nodeName: 'BR', getBoundingClientRect: () => ({ left: 20, top: 430, right: 20, bottom: 452, width: 0, height: 22 }) }
  const pEmpty2 = {
    nodeType: 1,
    nodeName: 'P',
    parentElement: ed,
    childNodes: [brLine2],
    getBoundingClientRect: () => ({ left: 20, top: 430, right: 600, bottom: 452, width: 580, height: 22 }),
  }
  const selEmpty2 = {
    rangeCount: 1,
    isCollapsed: true,
    anchorNode: pEmpty2,
    anchorOffset: 0,
    getRangeAt: () => ({
      startContainer: pEmpty2,
      startOffset: 0,
      cloneRange() { return this },
      collapse() {},
      getClientRects: () => [],
      getBoundingClientRect: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }),
    }),
  }
  const boxEmpty2 = resolveContentEditableCaretBox(ed, selEmpty2, getStyle)
  assert.equal(boxEmpty2.left, 20)
  assert.equal(boxEmpty2.top, 430)
})
