import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const readCss = (name) => fs.readFileSync(path.join(ROOT, 'src/client/styles', name), 'utf8')
const stripCssComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '')

test('Unified 3-tier glass and motion tokens are defined and honor motion-off / glass-off gates', () => {
  const tokens = readCss('tokens.css')

  for (const token of [
    '--op-ease-decel',
    '--op-ease-accel',
    '--op-motion-fast',
    '--op-motion-pop',
    '--op-motion-modal',
    '--op-motion-exit',
    '--op-motion-shift',
    '--op-motion-scale',
    '--op-blur-chrome',
    '--op-blur-float',
    '--op-blur-modal',
    '--op-backdrop-blur',
  ]) {
    assert.match(tokens, new RegExp(`${token}:`), `tokens.css must define ${token}`)
  }

  // Native DSH motion & backdrop tokens stay synchronized
  assert.match(tokens, /--ds-transition-duration:\s*var\(--op-motion-fast\)/)
  assert.match(tokens, /--ds-ease-in-out:\s*var\(--op-ease-decel\)/)
  assert.match(tokens, /--dsw-mask-blur:\s*var\(--op-backdrop-blur\)/)

  // Glass-off & external glass yield zero out all 3 blur tiers centrally
  assert.match(
    tokens,
    /html\[data-dsh-prism="on"\]\[data-dsh-prism-glass="0"\][\s\S]*--op-blur-chrome:\s*none;[\s\S]*--op-blur-float:\s*none;[\s\S]*--op-blur-modal:\s*none;[\s\S]*--op-backdrop-blur:\s*none;/,
  )

  // Motion-off & reduced-motion collapse motion tokens to 0ms
  assert.match(
    tokens,
    /html\[data-dsh-prism="on"\]\[data-dsh-prism-motion="off"\][\s\S]*--op-motion-pop:\s*0ms;[\s\S]*--op-motion-modal:\s*0ms;/,
  )
})

test('Model picker uses direction-aware opening animation, frosted float glass, and drag-time blur suspension', () => {
  const mpCss = readCss('model-picker.css')
  const mpJs = fs.readFileSync(path.join(ROOT, 'src/client/features/model-picker.js'), 'utf8')

  assert.equal(stripCssComments(mpCss).includes(':has('), false, 'model-picker.css must stay :has()-free')

  // Opening animations (above & below, excluding MenuSurface dismiss/replace) + provider switch micro-motion
  assert.match(mpCss, /\[data-model-menu\]\[data-op-mp-enhanced="1"\]:not\(\[data-menu-phase="dismiss"\]\):not\(\[data-menu-phase="replace"\]\)[\s\S]*animation:\s*op-pop-up\s+var\(--op-motion-pop/)
  assert.match(mpCss, /\[data-op-mp-side="below"\]:not\(\[data-menu-phase="dismiss"\]\):not\(\[data-menu-phase="replace"\]\)[\s\S]*animation:\s*op-pop-down\s+var\(--op-motion-pop/)
  assert.match(mpCss, /\.op-mp-list\.is-switching[\s\S]*animation:\s*op-mp-list-in\s+var\(--op-motion-fast/)
  assert.equal(/\.op-mp-track\s*\{[^}]*contain:\s*layout\s+style\s+paint/.test(stripCssComments(mpCss)), false, '.op-mp-track must not use paint containment (clips .op-mp-glow halo & 30px knobs)')

  // Unified frosted glass at rest, suspended cleanly during active 120fps drag or glass-off
  assert.match(mpCss, /backdrop-filter:\s*var\(--op-blur-float/)
  assert.match(mpCss, /\[data-op-mp-dragging="1"\][\s\S]*backdrop-filter:\s*none\s*!important/)

  // JS sets and cleans up side, dragging, and listSwitchTimer cleanly on detach
  assert.match(mpJs, /setAttribute\('data-op-mp-side',/)
  assert.match(mpJs, /removeAttribute\('data-op-mp-side'\)/)
  assert.match(mpJs, /setAttribute\('data-op-mp-dragging',\s*'1'\)/)
  assert.match(mpJs, /removeAttribute\('data-op-mp-dragging'\)/)
  assert.match(mpJs, /clearTimeout\(listSwitchTimer\)/)
})

test('Global motion choreography unifies native DSH UI and Prism overlays without fighting MenuSurface dismiss', () => {
  const motion = readCss('motion.css')

  assert.equal(stripCssComments(motion).includes(':has('), false, 'motion.css must stay :has()-free')
  for (const kf of ['op-pop-up', 'op-pop-down', 'op-modal-in', 'op-scrim-in', 'op-mp-list-in']) {
    assert.match(motion, new RegExp(`@keyframes\\s+${kf}\\b`), `motion.css must define @keyframes ${kf}`)
  }

  // Native DSH popups, dialogs, HoverCards, SessionPanel, Switch & SegmentedTabs
  assert.match(motion, /\[data-trigger-menu\]/)
  assert.match(motion, /\[data-selection-action-bar\]/)
  assert.match(motion, /\[data-menu-material="translucent"\]:not\(\[data-op-mp-enhanced="1"\]\):not\(\[data-trigger-menu\]\):not\(\[data-menu-phase="dismiss"\]\):not\(\[data-menu-phase="replace"\]\)/)
  assert.match(motion, /\[data-shortcut-modal="settings"\]/)
  assert.match(motion, /\[data-session-panel\]\[data-session-panel-motion="enter"\]/)
  assert.equal(
    /\[data-session-panel\](?!\[data-session-panel-motion="enter"\])/.test(stripCssComments(motion)),
    false,
    'motion.css must NEVER match bare [data-session-panel] (overrides DSH exit animation & blocks onAnimationEnd unmount)',
  )
  assert.match(motion, /button\[role="switch"\]:not\(\.op-mp-team-switch\)/)
  assert.match(motion, /\[role="tablist"\]\s+\[class\*="_indicator"\]/)

  // Prism floating & modal surfaces
  for (const sel of ['#dsh-prism-sel-pill', '#dsh-prism-ctx-menu', '#dsh-prism-ann-basket', '#dsh-prism-btw-drawer', '.op-share-dialog', '.op-omni-modal', '#op-prism-artifacts']) {
    assert.ok(motion.includes(sel), `motion.css must animate ${sel}`)
  }

  // Unified press-shrink -> spring-rebound on bottom model trigger, composer buttons, DSH chrome & Prism controls
  const controls = readCss('controls.css')
  const wb = readCss('workbench.css')
  assert.equal(stripCssComments(controls).includes(':has('), false, 'controls.css must stay :has()-free')
  assert.match(controls, /\[data-slot="conversation\.input\.model"\]\s+button[\s\S]*scale:\s*0\.94;/)
  assert.match(controls, /scale\s+240ms\s+var\(--op-ease-spring/)
  assert.match(controls, /\[data-sidebar-right-guide-entry\][\s\S]*scale:\s*0\.985;/)
  assert.match(wb, /\[data-slot="conversation\.input\.model"\][\s\S]*scale\s+var\(--op-composer-time/)
})

test('All Prism overlays and native DSH surfaces consume unified --op-blur-* material tokens', () => {
  const surfaces = readCss('surfaces.css')
  const ca = readCss('context-annotations.css')
  const telemetry = readCss('telemetry.css')
  const ov = readCss('overview-card.css')
  const settings = readCss('settings-ui.css')
  const pe = readCss('prompt-enhancer.css')
  const rail = readCss('turn-rail.css')
  const reorder = readCss('conv-reorder.css')
  const wb = readCss('workbench.css')
  const wp = readCss('wallpaper-optics.css')
  const studio = fs.readFileSync(path.join(ROOT, 'src/client/studio-panel.js'), 'utf8')

  for (const [name, css] of [
    ['surfaces.css', surfaces],
    ['context-annotations.css', ca],
    ['telemetry.css', telemetry],
    ['overview-card.css', ov],
    ['prompt-enhancer.css', pe],
    ['turn-rail.css', rail],
    ['conv-reorder.css', reorder],
    ['workbench.css', wb],
    ['wallpaper-optics.css', wp],
  ]) {
    assert.equal(stripCssComments(css).includes(':has('), false, `${name} must stay :has()-free`)
    assert.match(css, /var\(--op-blur-float/, `${name} must consume unified --op-blur-float token`)
  }

  for (const [name, src] of [
    ['surfaces.css', surfaces],
    ['context-annotations.css', ca],
    ['settings-ui.css', settings],
    ['workbench.css', wb],
    ['studio-panel.js', studio],
  ]) {
    assert.match(src, /var\(--op-blur-modal/, `${name} must consume unified --op-blur-modal token`)
  }

  assert.match(wp, /var\(--op-blur-chrome/, 'wallpaper-optics.css must consume unified --op-blur-chrome token')
  assert.match(wp, /#dsh-prism-pulse-popover[\s\S]*#dsh-prism-sel-pill[\s\S]*#dsh-prism-ctx-menu/, 'wallpaper-optics.css must tint Prism floating overlays uniformly')
})

test('Hero composer overlay (+) menu stacks strictly above _heroWorkspaceRow and resting mascots', () => {
  const wb = stripCssComments(readCss('workbench.css'))
  const mc = stripCssComments(readCss('mascots.css'))
  const hdCss = stripCssComments(readCss('home-dashboard.css'))
  const hdJs = fs.readFileSync(path.join(ROOT, 'src/client/features/home-dashboard.js'), 'utf8')

  const overlayMatch = wb.match(/\[data-composer-card\]\s*>\s*\[data-composer-overlay\]\s*\{[^}]*z-index:\s*(\d+)/)
  const rowMatch = wb.match(/\[data-composer-card\]\s*>\s*div:is\(\[class\$="_row"\][^)]*\)\s*\{[^}]*z-index:\s*(\d+)/)
  const heroRowMatch = mc.match(/\[class\*="_heroWorkspaceRow"\]\s*\{[^}]*z-index:\s*(\d+)/)
  const dualMascotMatch = mc.match(/#dsh-prism-mascot-stage\.ag-cs-dual-stage\s*\{[^}]*z-index:\s*(\d+)/)

  assert.ok(overlayMatch, 'workbench.css must declare explicit z-index on [data-composer-overlay]')
  assert.ok(rowMatch, 'workbench.css must lift composer toolbar .row above prism-rim and mascots')
  assert.ok(heroRowMatch, 'mascots.css must declare z-index on _heroWorkspaceRow')
  assert.ok(dualMascotMatch, 'mascots.css must declare z-index on dual mascot stage')

  const overlayZ = Number(overlayMatch[1])
  const rowZ = Number(rowMatch[1])
  const heroRowZ = Number(heroRowMatch[1])
  const mascotZ = Number(dualMascotMatch[1])

  assert.ok(heroRowZ > mascotZ, `_heroWorkspaceRow (${heroRowZ}) must stay clickable above resting mascots (${mascotZ})`)
  assert.ok(rowZ > heroRowZ, `composer toolbar .row (${rowZ}) must stack above _heroWorkspaceRow (${heroRowZ}), mascots (${mascotZ}), and prism-rim (7) so plugin popovers are never sliced`)
  assert.ok(overlayZ > rowZ, `[data-composer-overlay] (${overlayZ}) must paint strictly above composer toolbar .row (${rowZ})`)
  assert.ok(overlayZ >= 100, `[data-composer-overlay] (${overlayZ}) should match DSH native MenuView stacking (>= 100)`)

  assert.match(hdCss, /#dsh-prism-home-dashboard\[data-op-hd-yield="1"\]/)
  assert.match(hdJs, /querySelector\('\[data-trigger-menu\]'\)/)
  assert.match(hdJs, /setAttribute\('data-op-hd-yield',\s*'1'\)/)

  // Backdrop-filter-safe MenuSurface entrance (never animate opacity on `.surface` container)
  const motion = stripCssComments(readCss('motion.css'))
  assert.match(motion, /@keyframes\s+op-surface-up\b/)
  assert.match(motion, /@keyframes\s+op-surface-down\b/)
  assert.match(motion, /@keyframes\s+op-surface-content-in\b/)
  const surfaceUpBody = motion.match(/@keyframes\s+op-surface-up\s*\{([\s\S]*?)\n\}/)?.[1] || ''
  assert.equal(/\bopacity\s*:/.test(surfaceUpBody), false, 'op-surface-up must not animate container opacity (breaks Chromium backdrop-filter)')
  assert.match(motion, /\[data-trigger-menu\]:not\(\[data-menu-phase="dismiss"\]\):not\(\[data-menu-phase="replace"\]\)\s*\{[^}]*animation:\s*op-surface-up\b/)
  assert.match(motion, /\[data-trigger-menu\]:not\(\[data-menu-phase="dismiss"\]\):not\(\[data-menu-phase="replace"\]\)\s*>\s*:not\(\[aria-hidden="true"\]\)\s*\{[^}]*animation:\s*op-surface-content-in\b/)

  // Regression guards: generic [role="dialog"] never hits full-viewport scrims; reduced-motion beats motion tier; controls.css excludes switches/dragging
  const surfacesCss = stripCssComments(readCss('surfaces.css'))
  const tokensCss = stripCssComments(readCss('tokens.css'))
  const controlsCss = stripCssComments(readCss('controls.css'))
  assert.match(surfacesCss, /\[role="dialog"\][^{]*:not\(\.op-cf-lightbox\):not\(\[data-ag-mascot-tavern-modal="1"\]\)/)
  assert.match(motion, /\[role="dialog"\][^{]*:not\(\.op-cf-lightbox\):not\(\[data-ag-mascot-tavern-modal="1"\]\)/)
  assert.match(tokensCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*html\[data-dsh-prism="on"\]\[data-dsh-prism-motion\]/)
  assert.match(controlsCss, /:not\([^)]*\[role="switch"\][^)]*\[data-dragging\][^)]*\)/)

  // Instant 0-frame yield on Hero workspace row & composer mascots while [data-trigger-menu] is open
  const uxJs = fs.readFileSync(path.join(ROOT, 'src/client/features/ux-enhancements.js'), 'utf8')
  const pmJs = fs.readFileSync(path.join(ROOT, 'src/client/features/pixel-mascots.js'), 'utf8')
  assert.match(wb, /\[class\*="_heroWorkspaceRow"\]\[data-op-trigger-open="1"\]\s*\{[^}]*opacity:\s*0\s*!important;[^}]*transition:\s*none\s*!important;/)
  assert.match(uxJs, /setAttribute\('data-op-trigger-open',\s*'1'\)/)
  assert.match(mc, /#dsh-prism-mascot-stage\.ag-cs-crab\[data-ag-mascot-trigger-yield="1"\]\s*\{[^}]*opacity:\s*0\s*!important;[^}]*transition:\s*none\s*!important;/)
  assert.match(pmJs, /setAttribute\('data-ag-mascot-trigger-yield',\s*'1'\)/)
})

test('Question Composer, Plan Review, Approval, and Action Cards match global optical glass, wallpaper tint, and tactile motion', () => {
  const surfaces = stripCssComments(readCss('surfaces.css'))
  const wp = stripCssComments(readCss('wallpaper-optics.css'))
  const controls = stripCssComments(readCss('controls.css'))
  const rimJs = fs.readFileSync(path.join(ROOT, 'src/client/features/prism-rim.js'), 'utf8')

  for (const sel of [
    '[data-question-key] > section',
    '[data-plan-review-key] > section',
    '[data-approval-key] > [class*="_card"]',
    'section[data-action-card]',
  ]) {
    assert.ok(surfaces.includes(sel), `surfaces.css must style ${sel}`)
    assert.ok(wp.includes(sel), `wallpaper-optics.css must adapt ${sel} to wallpaper glass`)
  }

  // Approval card targets inner _card (never the outer padding wrapper [data-approval-key])
  assert.equal(/\[data-approval-key\]\s*\{/.test(surfaces), false, 'surfaces.css must style [data-approval-key] > [class*="_card"] rather than the outer flex frame')

  // Question Composer inner rows, keycaps, recommended badge, custom field, and footer buttons
  for (const innerSel of [
    '[data-question-key] [data-option-row][class*="_optionSelected"]',
    '[data-question-key] [class*="_number"]',
    '[data-question-key] [class*="_badge"]',
    '[data-question-key] [class*="_customBlock"]',
    'button[class*="_outline"]',
    'button[class*="_primary"]:not(:disabled)',
  ]) {
    assert.ok(surfaces.includes(innerSel), `surfaces.css must harmonize ${innerSel}`)
    assert.ok(wp.includes(innerSel), `wallpaper-optics.css must adapt ${innerSel}`)
  }

  // Unified press-rebound choreography covers takeover buttons & interactive question rows
  assert.ok(controls.includes('[data-question-key] :is(footer button, [class*="_iconButton"])'))
  assert.ok(controls.includes('[data-question-key] [data-option-row][class*="_optionRowInteractive"]'))
  assert.ok(controls.includes('[data-plan-review-key] footer button'))
  assert.ok(controls.includes('[data-approval-key] [class*="_actionRow"] button'))

  // Prism rim tracks composer-seat takeover cards with non-clipped takeover kind
  assert.match(rimJs, /RIM_TAKEOVER_SEL\s*=\s*'\[data-question-key\] > section, \[data-plan-review-key\] > section, \[data-approval-key\] > \[class\*="_card"\]'/)
  assert.match(rimJs, /addBox\(takeovers\[i\],\s*14,\s*'takeover'\)/)
})
