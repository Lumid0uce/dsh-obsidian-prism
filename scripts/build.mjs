#!/usr/bin/env node
/**
 * Zero-dependency deterministic bundler for `dsh-obsidian-prism`.
 * Compiles modular `src/` files + CSS stylesheets into root `index.js` and `client.js`
 * conforming to DeepSeek Harness `window.__ModuleLoader__.load(...)`.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))

function readUtf8(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8').replace(/\r\n/g, '\n')
}

function stripEsmDirectives(source) {
  return source
    .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^export\s+(?=(?:const|let|var|function|async\s+function|class)\b)/gm, '')
    .trim()
}

function buildHost() {
  const hostSrc = readUtf8('src/host/index.js')
  const banner = [
    '/**',
    ` * ${pkg.name} v${pkg.version} — Built Host Entry (do not edit directly; edit src/host/index.js)`,
    ' * License: GPL-3.0-only — see LICENSE, NOTICE, and THIRD_PARTY_NOTICES.md',
    ' */',
    '',
  ].join('\n')
  fs.writeFileSync(path.join(ROOT, 'index.js'), banner + hostSrc + '\n', 'utf8')
}

function buildClient() {
  const cssFiles = [
    'src/client/styles/tokens.css',
    'src/client/styles/surfaces.css',
    'src/client/styles/motion.css',
    'src/client/styles/workbench.css',
    'src/client/styles/model-picker.css',
    'src/client/styles/overview-card.css',
    'src/client/styles/telemetry.css',
    'src/client/styles/context-annotations.css',
    'src/client/styles/settings-ui.css',
  ]
  const combinedCss = cssFiles.map((f) => `/* --- ${f} --- */\n${readUtf8(f)}`).join('\n\n')

  const jsFiles = [
    'src/shared/config-schema.js',
    'src/shared/i18n.js',
    'src/client/state.js',
    'src/client/features/motion-engine.js',
    'src/client/features/matrix-ripple.js',
    'src/client/features/prism-rim.js',
    'src/client/features/smooth-caret.js',
    'src/client/features/wallpaper.js',
    'src/client/features/pixel-mascots.js',
    'src/client/features/liquid-vial.js',
    'src/client/features/vial-core.js',
    'src/client/features/workbench-enhancer.js',
    'src/client/features/slider-themes.js',
    'src/client/features/search-keys.js',
    'src/client/features/model-picker.js',
    'src/client/features/native-artifacts.js',
    'src/client/features/non-git-diff.js',
    'src/client/features/omni-preview.js',
    'src/client/features/side-stage.js',
    'src/client/features/codex-flow.js',
    'src/client/features/theme-gallery.js',
    'src/client/features/side-panel-vtabs.js',
    'src/client/features/prompt-hints.js',
    'src/client/features/overview-card.js',
    'src/client/features/session-telemetry.js',
    'src/client/features/composer-target.js',
    'src/client/features/session-guards.js',
    'src/client/features/ux-enhancements.js',
    'src/client/features/conflict-guard.js',
    'src/client/features/context-annotations.js',
    'src/client/features/turn-outline.js',
    'src/client/features/reading-nav.js',
    'src/client/dock-tools.js',
    'src/client/studio-panel.js',
    'src/client/settings-rows.js',
    'src/client/hot-reload.js',
    'src/client/main.js',
  ]

  const stitchedModules = jsFiles
    .map((f) => `    // === ${f} ===\n${stripEsmDirectives(readUtf8(f))}`)
    .join('\n\n')

  const output = `/**
 * ${pkg.name} v${pkg.version} — Built Browser Entry (do not edit directly; run \`npm run build\`)
 * Community DeepSeek Harness (DSH) port inspired by Obsidian Prism (RMvdesi/obsidian-prism).
 * License: GPL-3.0-only — see LICENSE, NOTICE, and THIRD_PARTY_NOTICES.md.
 */

window.__ModuleLoader__.load({
  id: ${JSON.stringify(pkg.name)},
  factory(require) {
    'use strict'

    const MODULE_ID = ${JSON.stringify(pkg.name)}
    const VERSION = ${JSON.stringify(pkg.version)}

    let React = null
    try {
      React = require('react')
    } catch {
      React = null
    }

    const BUNDLED_CSS = ${JSON.stringify(combinedCss)}

${stitchedModules}

    return createClientPlugin(React, BUNDLED_CSS, VERSION)
  },
})
`

  // Syntax sanity check before writing
  new Function(output)
  fs.writeFileSync(path.join(ROOT, 'client.js'), output, 'utf8')
  return {
    cssBytes: Buffer.byteLength(combinedCss, 'utf8'),
    clientBytes: Buffer.byteLength(output, 'utf8'),
  }
}

buildHost()
const stats = buildClient()
console.log(
  `[build] ${pkg.name}@${pkg.version} built successfully (CSS: ${stats.cssBytes} B, client.js: ${stats.clientBytes} B)`
)
