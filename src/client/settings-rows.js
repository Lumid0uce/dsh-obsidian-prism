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
      h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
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
      ),
      h('div', { className: 'op-segmented', role: 'group', 'aria-label': t('lblPalette') },
        opts.map(([id, label]) => h('button', {
          key: id,
          type: 'button',
          className: 'op-seg-btn',
          'aria-pressed': cfg.palette === id ? 'true' : 'false',
          onClick: () => store.update({ palette: id }),
        }, label)),
      ),
    )
  }

  function LightPresetRow() {
    const cfg = usePrismState()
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
          'aria-pressed': cfg.lightPreset === id ? 'true' : 'false',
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

    try {
      // Preferred DSH 0.3.0+ Display settings group (`settings.general.group.display.item`)
      const dDisplay = slots.inject('settings.general.group.display.item', () => {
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
      if (typeof dDisplay === 'function') disposers.push(dDisplay)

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
      if (typeof dLegacy === 'function') disposers.push(dLegacy)

      return true
    } catch {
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
