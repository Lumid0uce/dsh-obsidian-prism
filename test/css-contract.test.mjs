import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const tokensCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/tokens.css'), 'utf8')
const surfacesCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/surfaces.css'), 'utf8')
const motionCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/motion.css'), 'utf8')
const workbenchCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/workbench.css'), 'utf8')
const modelPickerCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/model-picker.css'), 'utf8')
const overviewCardCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/overview-card.css'), 'utf8')
const telemetryCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/telemetry.css'), 'utf8')
const settingsCss = fs.readFileSync(path.join(ROOT, 'src/client/styles/settings-ui.css'), 'utf8')
const allCss = [tokensCss, surfacesCss, motionCss, workbenchCss, modelPickerCss, overviewCardCss, telemetryCss, settingsCss].join('\n')

test('CSS includes all 4 optical themes and DSH --dsw-* token mappings', () => {
  assert.match(tokensCss, /\[data-dsh-prism-palette="obsidian"\]\[data-dsh-prism-light="crystal"\] body:not\(\[data-ds-dark-theme\]\)/)
  assert.match(tokensCss, /\[data-dsh-prism-palette="obsidian"\] body\[data-ds-dark-theme\]/)
  assert.match(tokensCss, /\[data-dsh-prism-palette="warm"\] body:not\(\[data-ds-dark-theme\]\)/)
  assert.match(tokensCss, /\[data-dsh-prism-palette="warm"\] body\[data-ds-dark-theme\]/)

  for (const token of [
    '--dsw-alias-bg-base',
    '--dsw-alias-bg-layer-1',
    '--dsw-alias-label-primary',
    '--dsw-alias-border-l1',
    '--dsw-alias-brand-primary',
    '--dsw-specific-sidebar-fill',
    '--dsw-specific-bubble',
    '--dsw-alias-markdown-code-block',
    '--dsw-radius-md',
    '--dsw-shadow-lv3',
  ]) {
    assert.ok(tokensCss.includes(token), `Missing DSH token mapping: ${token}`)
  }
})

test('CSS includes all 5 accent overrides and 3 corner scales', () => {
  for (const accent of ['cobalt', 'iris', 'amber', 'mono']) {
    assert.ok(tokensCss.includes(`[data-dsh-prism-accent="${accent}"]`), `Missing accent: ${accent}`)
  }
  for (const corner of ['sharp', 'balanced', 'soft']) {
    assert.ok(tokensCss.includes(`[data-dsh-prism-corners="${corner}"]`), `Missing corner: ${corner}`)
  }
})

test('CSS forbids :has() performance traps', () => {
  const withoutComments = allCss.replace(/\/\*[\s\S]*?\*\//g, '')
  assert.equal(/:has\s*\(/.test(withoutComments), false, 'Found forbidden :has() selector in CSS')
  assert.match(modelPickerCss, /\.op-mp-knob[\s\S]*corner-shape:\s*round\s*!important/)
  assert.match(modelPickerCss, /\.op-mp-providers::-webkit-scrollbar\s*\{[\s\S]*height:\s*4px/)
  assert.match(modelPickerCss, /\[role="menu"\]\[data-op-mp-enhanced="1"\][\s\S]*overflow:\s*hidden\s*!important/)
  assert.match(modelPickerCss, /--dsw-menu-backdrop-filter:\s*none\s*!important/)
  assert.match(modelPickerCss, /\[data-op-mp-enhanced="1"\]\s*>\s*div\[aria-hidden="true"\][\s\S]*display:\s*none\s*!important/)
  assert.match(overviewCardCss, /#dsh-prism-overview-card\[data-visible="0"\][\s\S]*translate3d\(calc\(100%\s*\+\s*22px\),\s*0,\s*0\)/)
  assert.match(overviewCardCss, /\.op-ov-header-toggle[\s\S]*corner-shape:\s*round\s*!important/)
  assert.match(overviewCardCss, /#dsh-prism-overview-card\[data-running="1"\]::after[\s\S]*radial-gradient/)
  assert.match(overviewCardCss, /\.op-ov-live-dot[\s\S]*corner-shape:\s*round\s*!important/)
  assert.equal(/#dsh-prism-aura\b/.test(withoutComments), false, 'Bottom rainbow #dsh-prism-aura must stay removed')
  assert.match(tokensCss, /:not\(\[data-dsh-prism-ext-theme-yield="1"\]\)\s+body/)
  assert.match(surfacesCss, /:not\(\[data-dsh-prism-ext-glass="1"\]\)/)
  assert.match(tokensCss, /html\[data-dsh-prism="on"\]\[data-dsh-prism-palette="host"\]\[data-cyrene="on"\]\s+body[\s\S]*--cy-accent/)
  assert.match(overviewCardCss, /html\[data-dsh-prism="on"\]\[data-dsh-prism-palette="host"\]\[data-cyrene="on"\]\s+#dsh-prism-overview-card/)
  assert.match(surfacesCss, /\[data-dsh-prism-bubble="prism"\]\s*\[class\*="_bubble_"\]/)
  assert.match(surfacesCss, /\[data-dsh-prism-bubble="aura"\]\s*\[class\*="_bubble_"\]/)
  assert.match(telemetryCss, /#dsh-prism-context-guard[\s\S]*corner-shape:\s*round\s*!important/)
  assert.equal(/\[data-composer-card\]::before/.test(withoutComments), false, 'Composer must not have a permanent static rainbow ::before hairline when pointer is away')
})

test('Source files contain zero innerHTML assignments', () => {
  const walk = (dir) => {
    const out = []
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) out.push(...walk(full))
      else if (entry.name.endsWith('.js')) out.push(full)
    }
    return out
  }
  for (const file of walk(path.join(ROOT, 'src'))) {
    const content = fs.readFileSync(file, 'utf8')
    assert.equal(/\binnerHTML\b/.test(content), false, `Found innerHTML in ${file}`)
  }
})
