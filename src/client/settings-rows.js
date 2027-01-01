import { prismPaletteState } from './features/theme-gallery.js'
/**
 * Native DSH `settings.general.item` slot rows for Prism Optical.
 * Uses `React.createElement` resolved once during client factory execution.
 */
import { createTranslator } from '../shared/i18n.js'
import { effectivePrismKey } from './dock-tools.js'

export function attachSettingsRows(ctx, React, store, studio) {
  if (!React || typeof React.createElement !== 'function') return () => {}
  const h = React.createElement

  function usePrismState() {
    const [snap, setSnap] = React.useState(() => store.get())
    React.useEffect(() => store.subscribe((next) => setSnap(next)), [])
    return snap
  }

  function MasterStudioRow() {
    const cfg = usePrismState()
    const { t } = createTranslator(cfg.language)
    return h('div', { className: 'op-settings-row' },
      h('div', { className: 'op-settings-text' },
        h('div', { className: 'op-settings-title' }, t('brandTitle')),
        h('div', { className: 'op-settings-desc' }, t('descEnabled').replace('{key}', effectivePrismKey('toggleShortcut', cfg.toggleShortcut).toUpperCase())),
      ),
      h('div', { className: 'op-settings-actions' },
        h('div', { className: 'op-segmented', role: 'group', 'aria-label': t('lblEnabled') },
          h('button', {
            type: 'button',
            className: 'op-seg-btn',
            'aria-pressed': cfg.enabled ? 'true' : 'false',
            onClick: () => store.update({ enabled: true }),
          }, t('statusOn')),
          h('button', {
            type: 'button',
            className: 'op-seg-btn',
            'aria-pressed': !cfg.enabled ? 'true' : 'false',
            onClick: () => store.update({ enabled: false }),
          }, t('statusOff')),
        ),
        h('button', {
          type: 'button',
          className: 'op-action-btn',
          onClick: () => studio.open(),
        }, t('btnOpenStudio')),
      ),
    )
  }

  function PaletteRow() {
    const cfg = usePrismState()
    const { t } = createTranslator(cfg.language)
    const opts = [
      ['obsidian', t('optPaletteObsidian')],
      ['warm', t('optPaletteWarm')],
      ['host', t('optPaletteHost')],
    ]
    return h('div', { className: 'op-settings-row' },
      h('div', { className: 'op-settings-text' },
        h('div', { className: 'op-settings-title' }, t('lblPalette')),
        h('div', { className: 'op-settings-desc' }, t('descPalette')),
        h('div', { className: 'op-settings-desc' }, t('currentPalette').replace('{name}', t(prismPaletteState(cfg).name))),
      ),
      h('div', { className: 'op-segmented', role: 'group', 'aria-label': t('lblPalette') },
        opts.map(([id, label]) => h('button', {
          key: id,
          type: 'button',
          className: 'op-seg-btn',
          'aria-pressed': (cfg.palette === id && (!cfg.borealisStudio || cfg.borealisStudio === 'off')) ? 'true' : 'false',
          onClick: () => store.update({ palette: id, borealisStudio: 'off' }),
        }, label)),
      ),
    )
  }

  function LightPresetRow() {
    const cfg = usePrismState()
    const palette = prismPaletteState(cfg)
    const { t } = createTranslator(cfg.language)
    const opts = [
      ['crystal', t('optLightCrystal')],
      ['alabaster', t('optLightAlabaster')],
    ]
    return h('div', { className: 'op-settings-row' },
      h('div', { className: 'op-settings-text' },
        h('div', { className: 'op-settings-title' }, t('lblLightPreset')),
        h('div', { className: 'op-settings-desc' }, t('descLightPreset')),
      ),
      h('div', { className: 'op-segmented', role: 'group', 'aria-label': t('lblLightPreset') },
        opts.map(([id, label]) => h('button', {
          key: id,
          type: 'button',
          className: 'op-seg-btn',
          disabled: palette.locked,
          'aria-pressed': palette.light === id ? 'true' : 'false',
          onClick: () => store.update({ lightPreset: id }),
        }, label)),
      ),
    )
  }

  const disposers = []
  let registered = false
  let disposed = false

  const registerInto = (scope) => {
    if (registered || disposed) return true
    let slots = null
    try {
      slots = scope && scope.slots
    } catch {
      slots = null
    }
    if (!slots || typeof slots.inject !== 'function' || typeof slots.register !== 'function') {
      return false
    }
    registered = true

    let displayMounted = false
    let fallbackCleanups = []

    const registerThree = (slotName) => {
      const r1 = slots.register({
        name: slotName,
        id: 'dsh-prism-master',
        order: 54,
        label: 'Prism Optical',
      }, MasterStudioRow)
      const r2 = slots.register({
        name: slotName,
        id: 'dsh-prism-palette',
        order: 55,
        label: 'Prism Palette',
      }, PaletteRow)
      const r3 = slots.register({
        name: slotName,
        id: 'dsh-prism-light-preset',
        order: 56,
        label: 'Prism Daylight Surface',
      }, LightPresetRow)
      return () => {
        for (const fn of [r1, r2, r3]) {
          try { if (typeof fn === 'function') fn() } catch { /* ignore */ }
        }
      }
    }

    const pushDisposer = (d) => {
      if (typeof d === 'function') disposers.push(d)
      else if (d && typeof d.dispose === 'function') disposers.push(() => d.dispose())
    }
    const disposeNow = (d) => {
      try {
        if (typeof d === 'function') d()
        else if (d && typeof d.dispose === 'function') d.dispose()
      } catch { /* ignore */ }
    }

    let dDisplay = null
    try {
      // Preferred DSH 0.3.0+ Display settings group (`settings.general.group.display.item`)
      dDisplay = slots.inject('settings.general.group.display.item', () => {
        if (disposed) return () => {}
        displayMounted = true
        for (const fn of fallbackCleanups) {
          try { fn() } catch { /* ignore */ }
        }
        fallbackCleanups = []
        const clean = registerThree('settings.general.group.display.item')
        return () => {
          displayMounted = false
          clean()
        }
      })

      // Backwards-compatible fallback for DSH 0.2.x (`settings.general.item`); yields automatically if Display exists
      const dLegacy = slots.inject('settings.general.item', () => {
        if (disposed || displayMounted) return () => {}
        const clean = registerThree('settings.general.item')
        fallbackCleanups.push(clean)
        return () => {
          fallbackCleanups = fallbackCleanups.filter((fn) => fn !== clean)
          clean()
        }
      })
      pushDisposer(dDisplay)
      pushDisposer(dLegacy)

      return true
    } catch {
      disposeNow(dDisplay)
      registered = false
      return false
    }
  }

  try {
    if (!registerInto(ctx) && ctx && typeof ctx.inject === 'function') {
      const dInject = ctx.inject(['slots'], (child) => {
        try { registerInto(child) } catch { /* ignore */ }
      })
      if (typeof dInject === 'function') disposers.push(dInject)
      else if (dInject && typeof dInject.dispose === 'function') disposers.push(() => dInject.dispose())
    }
  } catch {
    // Non-fatal: users can still open the Control Studio via Ctrl+Alt+O.
  }

  return () => {
    disposed = true
    while (disposers.length > 0) {
      const fn = disposers.pop()
      try { if (typeof fn === 'function') fn() } catch { /* ignore */ }
    }
  }
}
