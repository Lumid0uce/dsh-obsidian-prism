/**
 * Client bootstrapper for `dsh-obsidian-prism`.
 * Mounts optical CSS, ambient aura, keyboard shortcuts, settings rows, and
 * the Shadow-DOM Studio panel, with complete lossless teardown on dispose.
 */
import { clearHtmlAttributes, createPrismStore, syncHtmlAttributes } from './state.js'
import { createStudioPanel } from './studio-panel.js'
import { effectivePrismKey } from './dock-tools.js'
import { attachSettingsRows } from './settings-rows.js'
import { createMatrixRippleController } from './features/matrix-ripple.js'
import { createPrismRimController } from './features/prism-rim.js'
import { createSmoothCaretController } from './features/smooth-caret.js'
import { createSpringChoreography } from './features/motion-engine.js'
import { createWallpaperController } from './features/wallpaper.js'
import { createPixelMascotsController } from './features/pixel-mascots.js'
import { createWorkbenchEnhancer } from './features/workbench-enhancer.js'
import { attachModelPickerController } from './features/model-picker.js'
import { createNonGitDiffController } from './features/non-git-diff.js'
import { createOmniPreviewController } from './features/omni-preview.js'
import { createSideStageController } from './features/side-stage.js'
import { createCodexFlowController } from './features/codex-flow.js'
import { createSidePanelVtabsController } from './features/side-panel-vtabs.js'
import { createPromptHintsController } from './features/prompt-hints.js'
import { createOverviewCardController } from './features/overview-card.js'
import { attachSessionTelemetryController } from './features/session-telemetry.js'
import { createSessionGuardsController } from './features/session-guards.js'
import { createUxEnhancementsController } from './features/ux-enhancements.js'
import { createConflictGuardController } from './features/conflict-guard.js'
import { createContextAnnotationsController } from './features/context-annotations.js'
import { createTurnOutline } from './features/turn-outline.js'
import { createReadingNav } from './features/reading-nav.js'
import { createHostHotReloadBridge, attachPageReloadLifecycle } from './hot-reload.js'

const STYLE_ELEMENT_ID = 'dsh-obsidian-prism-styles'

function matchCombo(ev, combo) {
  if (!combo || typeof combo !== 'string') return false
  const parts = combo.toLowerCase().split('+').map((s) => s.trim()).filter(Boolean)
  const key = parts[parts.length - 1]
  const needCtrl = parts.includes('ctrl')
  const needAlt = parts.includes('alt')
  const needShift = parts.includes('shift')
  const needMeta = parts.includes('meta')
  return ev.ctrlKey === needCtrl
    && ev.altKey === needAlt
    && ev.shiftKey === needShift
    && ev.metaKey === needMeta
    && String(ev.key || '').toLowerCase() === key
}

export function createClientPlugin(React, bundledCss, version) {
  let mounted = false
  const ownerToken = {}

  return {
    apply(ctx) {
      try {
        let cancelled = false
        let teardown = null
        const start = () => {
          if (cancelled || mounted || typeof document === 'undefined') return
          // Global single-instance owner guard: DSH Desktop can evaluate a client bundle
          // twice across restarts/reloads; never allow two copies to fight over DOM/menus,
          // but re-mount cleanly if the previous <style> element was detached during a rebuild.
          if (typeof window !== 'undefined') {
            const prevOwner = window.__dshObsidianPrismOwner
            if (prevOwner && prevOwner.token !== ownerToken) {
              const prevStyleAlive = Boolean(document.getElementById(STYLE_ELEMENT_ID))
              if (prevOwner.version === version && prevOwner.active && prevStyleAlive) return
              try {
                if (typeof prevOwner.dispose === 'function') prevOwner.dispose()
              } catch { /* ignore */ }
            }
          }
          mounted = true

          const store = createPrismStore()
          syncHtmlAttributes(store.get())
          try { document.documentElement.setAttribute('data-dsh-prism-build', version) } catch { /* ignore */ }

          let styleEl = document.getElementById(STYLE_ELEMENT_ID)
          if (!styleEl) {
            styleEl = document.createElement('style')
            styleEl.id = STYLE_ELEMENT_ID
            styleEl.setAttribute('data-version', version)
            styleEl.textContent = bundledCss
            ;(document.head || document.documentElement).appendChild(styleEl)
          } else {
            styleEl.setAttribute('data-version', version)
            styleEl.textContent = bundledCss
          }

          const wallpaper = createWallpaperController(store)
          const ripple = createMatrixRippleController(store)
          const prismRim = createPrismRimController(store)
          const smoothCaret = createSmoothCaretController(store)
          const motion = createSpringChoreography(store)
          const mascots = createPixelMascotsController(store, ctx)
          const workbench = createWorkbenchEnhancer(store)
          const stopModelPicker = attachModelPickerController(ctx, React, store)
          const nonGitDiff = createNonGitDiffController(ctx, store)
          const omniPreview = createOmniPreviewController(ctx, store)
          const sideStage = createSideStageController(store)
          const codexFlow = createCodexFlowController(store)
          const sidePanelVtabs = createSidePanelVtabsController(store)
          const promptHints = createPromptHintsController(store)
          const stopTelemetry = attachSessionTelemetryController(ctx, React, store)
          const sessionGuards = createSessionGuardsController(store, ctx)
          const uxEnhancements = createUxEnhancementsController(store)
          const conflictGuard = createConflictGuardController(store, ctx, version)
          const contextAnnotations = createContextAnnotationsController(store, ctx)
          const reading = createReadingNav(store, ctx)
          const turnOutline = createTurnOutline(store, reading)
          let hostHotReload = createHostHotReloadBridge()
          const studio = createStudioPanel(store, { wallpaper, mascots, uxEnhancements, conflictGuard, hotReload: hostHotReload, version })
          const overviewCard = createOverviewCardController(store, ctx, { studio, React, turnOutline, reading })
          const stopSettings = attachSettingsRows(ctx, React, store, studio)
          let removePageReloadLifecycle = null

          const onGlobalKey = (ev) => {
            if (ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229) return
            const cfg = store.get()
            const effectiveToggle = effectivePrismKey('toggleShortcut', cfg.toggleShortcut)
            if (matchCombo(ev, cfg.panelShortcut)) {
              ev.preventDefault()
              studio.toggle()
            } else if (matchCombo(ev, effectiveToggle)) {
              ev.preventDefault()
              store.update({ enabled: !cfg.enabled })
            }
          }
          document.addEventListener('keydown', onGlobalKey)

          try {
            window.__dshObsidianPrism = {
              version,
              getConfig: () => store.get(),
              updateConfig: (patch) => store.update(patch),
              openStudio: () => studio.open(),
              closeStudio: () => studio.close(),
              toggleStudio: () => studio.toggle(),
              toggleTheme: () => store.update({ enabled: !store.get().enabled }),
              getConflicts: () => conflictGuard.getReport(),
              getDiagnostics: () => conflictGuard.getDiagnosticsJson(),
              reloadHost: (options) => hostHotReload?.reloadHost(options),
              spring: motion.spring,
              springLinear: motion.springLinear,
              sloshVial: (impulse = 1.6) => {
                try {
                  if (typeof window !== 'undefined' && typeof window.__dshPrismSlosh === 'function') {
                    window.__dshPrismSlosh(impulse)
                  }
                } catch { /* ignore */ }
              },
            }
          } catch {
            // ignore window property errors
          }

          let disposed = false
          const dispose = () => {
            // The old Cordis effect may run again after a newer plugin takes ownership.
            if (disposed) return
            disposed = true
            try { removePageReloadLifecycle?.() } catch { /* ignore */ }
            removePageReloadLifecycle = null
            try { hostHotReload?.dispose() } catch { /* ignore */ }
            hostHotReload = null
            document.removeEventListener('keydown', onGlobalKey)
            try { stopSettings() } catch { /* ignore */ }
            try { overviewCard.dispose() } catch { /* ignore */ }
            try { studio.dispose() } catch { /* ignore */ }
            try { contextAnnotations.dispose() } catch { /* ignore */ }
            try { turnOutline.dispose() } catch { /* ignore */ }
            try { reading.dispose() } catch { /* ignore */ }
            try { conflictGuard.dispose() } catch { /* ignore */ }
            try { uxEnhancements.dispose() } catch { /* ignore */ }
            try { sessionGuards.dispose() } catch { /* ignore */ }
            try { stopTelemetry() } catch { /* ignore */ }
            try { stopModelPicker() } catch { /* ignore */ }
            try { nonGitDiff.dispose() } catch { /* ignore */ }
            try { omniPreview.dispose() } catch { /* ignore */ }
            try { sideStage.dispose() } catch { /* ignore */ }
            try { codexFlow.dispose() } catch { /* ignore */ }
            try { sidePanelVtabs.dispose() } catch { /* ignore */ }
            try { promptHints.dispose() } catch { /* ignore */ }
            try { workbench.dispose() } catch { /* ignore */ }
            try { mascots.dispose() } catch { /* ignore */ }
            try { motion.dispose() } catch { /* ignore */ }
            try { smoothCaret.dispose() } catch { /* ignore */ }
            try { prismRim.dispose() } catch { /* ignore */ }
            try { ripple.dispose() } catch { /* ignore */ }
            try { wallpaper.dispose() } catch { /* ignore */ }
            try {
              const s = document.getElementById(STYLE_ELEMENT_ID)
              if (s && s.parentNode) s.parentNode.removeChild(s)
            } catch { /* ignore */ }
            clearHtmlAttributes()
            try { document.documentElement.removeAttribute('data-dsh-prism-build') } catch { /* ignore */ }
            try {
              if (typeof window !== 'undefined') {
                if (window.__dshObsidianPrismOwner && window.__dshObsidianPrismOwner.token === ownerToken) {
                  window.__dshObsidianPrismOwner.active = false
                  delete window.__dshObsidianPrismOwner
                }
                delete window.__dshObsidianPrism
                window.__dshPrismModelMenuOpen = false
              }
            } catch { /* ignore */ }
            mounted = false
          }

          removePageReloadLifecycle = attachPageReloadLifecycle(window, dispose, { hotReload: hostHotReload })

          try {
            if (typeof window !== 'undefined') {
              window.__dshObsidianPrismOwner = { token: ownerToken, version, active: true, dispose }
            }
          } catch { /* ignore */ }

          teardown = dispose
        }

        if (typeof document === 'undefined') return
        if (ctx && typeof ctx.effect === 'function') {
          try {
            ctx.effect(() => () => {
              cancelled = true
              document.removeEventListener('DOMContentLoaded', start)
              teardown?.()
            }, 'dsh-obsidian-prism: optical skin')
          } catch { /* optional Cordis lifecycle */ }
        }
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', start, { once: true })
        } else {
          start()
        }
      } catch (error) {
        console.error('[dsh-obsidian-prism] apply failed; stock DSH UI left intact', error)
      }
    },
  }
}
