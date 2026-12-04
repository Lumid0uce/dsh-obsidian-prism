/**
 * Native DSH `settings.general.item` slot rows for Prism Optical.
 * Uses `React.createElement` resolved once during client factory execution.
 */
import { createTranslator } from '../shared/i18n.js'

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
        h('div', { className: 'op-settings-desc' }, t('descEnabled')),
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

  const registerInto = (scope) => {
    let slots = null
    try {
      slots = scope && scope.slots
    } catch {
      slots = null
    }
    if (!slots || typeof slots.inject !== 'function' || typeof slots.register !== 'function') {
      return false
    }
    try {
      slots.inject('settings.general.item', () => slots.register({
        name: 'settings.general.item',
        id: 'dsh-prism-master',
        order: 54,
        label: 'Prism Optical',
      }, MasterStudioRow))
      slots.inject('settings.general.item', () => slots.register({
        name: 'settings.general.item',
        id: 'dsh-prism-palette',
        order: 55,
        label: 'Prism Palette',
      }, PaletteRow))
      slots.inject('settings.general.item', () => slots.register({
        name: 'settings.general.item',
        id: 'dsh-prism-light-preset',
        order: 56,
        label: 'Prism Daylight Surface',
      }, LightPresetRow))
      return true
    } catch {
      return false
    }
  }

  try {
    if (!registerInto(ctx) && ctx && typeof ctx.inject === 'function') {
      ctx.inject(['slots'], (child) => {
        try { registerInto(child) } catch { /* ignore */ }
      })
    }
  } catch {
    // Non-fatal: users can still open the Control Studio via Ctrl+Alt+O.
  }

  return () => {}
}
