/**
 * Shadow-DOM live Control Studio drawer (`Ctrl+Alt+O`) for Prism Optical for DSH.
 * Built with 100% pure DOM node creation (no raw HTML injection), full keyboard Escape close,
 * live theme preview, JSON export/import, and required GPL-3.0 attribution.
 */
import { exportConfigJson, importConfigJson } from '../shared/config-schema.js'
import { createTranslator } from '../shared/i18n.js'

const PANEL_HOST_ID = 'dsh-prism-studio-host'

const SHADOW_CSS = `
:host {
  all: initial;
  font-family: 'Inter', 'Segoe UI Variable', 'PingFang SC', 'Microsoft YaHei UI', system-ui, sans-serif;
}
*, *::before, *::after { box-sizing: border-box; }
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  background: rgba(6, 7, 10, 0.42);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: flex-end;
  opacity: 0;
  pointer-events: none;
  transition: opacity 180ms cubic-bezier(0.16, 1, 0.3, 1);
}
.backdrop[data-open="1"] {
  opacity: 1;
  pointer-events: auto;
}
.drawer {
  width: min(420px, 94vw);
  height: 100%;
  background: #12141B;
  color: #F2F2F5;
  border-left: 1px solid rgba(218, 228, 255, 0.12);
  box-shadow: -16px 0 44px rgba(0, 0, 0, 0.52);
  display: flex;
  flex-direction: column;
  transform: translateX(22px);
  transition: transform 220ms cubic-bezier(0.16, 1, 0.3, 1);
}
.backdrop[data-open="1"] .drawer {
  transform: translateX(0);
}
.backdrop[data-light="1"] .drawer {
  background: #F8FAFD;
  color: #0F172A;
  border-left-color: rgba(15, 23, 42, 0.14);
  box-shadow: -16px 0 40px rgba(15, 23, 42, 0.18);
}
.head {
  padding: 16px 18px 14px;
  border-bottom: 1px solid rgba(218, 228, 255, 0.10);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: linear-gradient(180deg, rgba(102, 157, 246, 0.10), transparent);
}
.backdrop[data-light="1"] .head {
  border-bottom-color: rgba(15, 23, 42, 0.10);
  background: linear-gradient(180deg, rgba(37, 99, 235, 0.08), transparent);
}
.brand-title {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.brand-sub {
  font-size: 11.5px;
  opacity: 0.72;
  margin-top: 2px;
}
.close-btn {
  appearance: none;
  border: 1px solid rgba(218, 228, 255, 0.16);
  background: rgba(255, 255, 255, 0.05);
  color: inherit;
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 12px;
  cursor: pointer;
}
.backdrop[data-light="1"] .close-btn {
  border-color: rgba(15, 23, 42, 0.16);
  background: rgba(15, 23, 42, 0.04);
}
.close-btn:hover { border-color: #669DF6; }
.body {
  flex: 1;
  overflow-y: auto;
  padding: 14px 18px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.section {
  border: 1px solid rgba(218, 228, 255, 0.09);
  background: rgba(255, 255, 255, 0.025);
  border-radius: 12px;
  padding: 12px 13px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.backdrop[data-light="1"] .section {
  border-color: rgba(15, 23, 42, 0.10);
  background: #FFFFFF;
}
.sec-title {
  font-size: 11.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.68;
}
.row {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.row-inline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.lbl { font-size: 13px; font-weight: 500; }
.desc { font-size: 11.5px; opacity: 0.68; line-height: 1.45; }
.seg {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 3px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.045);
  border: 1px solid rgba(218, 228, 255, 0.08);
}
.backdrop[data-light="1"] .seg {
  background: #EFF3F9;
  border-color: rgba(15, 23, 42, 0.08);
}
.seg button {
  flex: 1 1 auto;
  min-width: 58px;
  appearance: none;
  border: 0;
  border-radius: 6px;
  padding: 5px 9px;
  font: inherit;
  font-size: 12px;
  color: inherit;
  opacity: 0.78;
  background: transparent;
  cursor: pointer;
  transition: background-color 120ms ease, opacity 120ms ease;
}
.seg button:hover { opacity: 1; }
.seg button[aria-pressed="true"] {
  background: #669DF6;
  color: #FFFFFF;
  opacity: 1;
  font-weight: 500;
}
.backdrop[data-light="1"] .seg button[aria-pressed="true"] {
  background: #2563EB;
}
.toggle {
  appearance: none;
  width: 40px;
  height: 22px;
  border-radius: 999px;
  border: 1px solid rgba(218, 228, 255, 0.18);
  background: rgba(255, 255, 255, 0.10);
  position: relative;
  cursor: pointer;
  flex: none;
  transition: background-color 140ms ease;
}
.backdrop[data-light="1"] .toggle {
  border-color: rgba(15, 23, 42, 0.18);
  background: rgba(15, 23, 42, 0.12);
}
.toggle::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #FFFFFF;
  transition: transform 160ms cubic-bezier(0.34, 1.4, 0.64, 1);
}
.toggle[aria-checked="true"] {
  background: #669DF6;
  border-color: transparent;
}
.backdrop[data-light="1"] .toggle[aria-checked="true"] {
  background: #2563EB;
}
.toggle[aria-checked="true"]::after {
  transform: translateX(18px);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.btn {
  appearance: none;
  border: 1px solid rgba(218, 228, 255, 0.16);
  background: rgba(255, 255, 255, 0.05);
  color: inherit;
  border-radius: 8px;
  padding: 6px 11px;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.backdrop[data-light="1"] .btn {
  border-color: rgba(15, 23, 42, 0.16);
  background: #F4F7FB;
}
.btn:hover { border-color: #669DF6; }
.slider-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.slider-val {
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  opacity: 0.78;
}
.slider {
  width: 100%;
  accent-color: #669DF6;
  cursor: pointer;
}
.backdrop[data-light="1"] .slider { accent-color: #2563EB; }
.toast {
  font-size: 11.5px;
  color: #8AB4F8;
  min-height: 16px;
}
.backdrop[data-light="1"] .toast { color: #1D4ED8; }
.notice {
  font-size: 11.5px;
  line-height: 1.55;
  opacity: 0.74;
}
.css-editor {
  width: 100%;
  min-height: 92px;
  resize: vertical;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid rgba(218, 228, 255, 0.14);
  background: rgba(8, 10, 14, 0.72);
  color: inherit;
  font-family: 'Cascadia Code', 'JetBrains Mono', Consolas, ui-monospace, monospace;
  font-size: 11.5px;
  line-height: 1.48;
  outline: none;
}
.css-editor:focus {
  border-color: #669DF6;
}
.backdrop[data-light="1"] .css-editor {
  background: #F4F7FB;
  border-color: rgba(15, 23, 42, 0.14);
}
.cg-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.cg-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 9px;
  border-radius: 8px;
  border: 1px solid rgba(218, 228, 255, 0.09);
  background: rgba(255, 255, 255, 0.03);
}
.backdrop[data-light="1"] .cg-row {
  border-color: rgba(15, 23, 42, 0.09);
  background: #F8FAFD;
}
.cg-row[data-sev="warn"] {
  border-color: rgba(245, 158, 11, 0.34);
  background: rgba(245, 158, 11, 0.08);
}
.cg-info {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.cg-name {
  font-size: 12px;
  font-weight: 550;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.cg-sub {
  font-size: 11px;
  opacity: 0.72;
}
.cg-badge {
  flex: none;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 550;
  background: rgba(52, 211, 153, 0.14);
  color: #34D399;
}
.cg-row[data-sev="warn"] .cg-badge {
  background: rgba(245, 158, 11, 0.18);
  color: #FBBF24;
}
.backdrop[data-light="1"] .cg-badge {
  color: #059669;
}
.backdrop[data-light="1"] .cg-row[data-sev="warn"] .cg-badge {
  color: #B45309;
}
`

function el(tag, attrs, children) {
  const node = document.createElement(tag)
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null) continue
      if (k === 'className') node.className = v
      else if (k === 'text') node.textContent = v
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v)
      else node.setAttribute(k, String(v))
    }
  }
  if (Array.isArray(children)) {
    for (const child of children) {
      if (child) node.appendChild(child)
    }
  }
  return node
}

export function createStudioPanel(store, services = {}) {
  const wallpaperSvc = services.wallpaper || null
  const mascotSvc = services.mascots || null
  const uxSvc = services.uxEnhancements || null
  const conflictSvc = services.conflictGuard || null
  let host = null
  let shadow = null
  let backdrop = null
  let isOpen = false
  let statusText = ''
  let statusTimer = null
  let isDraggingSlider = false
  let pendingRenderAfterDrag = false
  let savedScrollTop = 0

  const setToast = (msg) => {
    statusText = msg
    if (statusTimer) clearTimeout(statusTimer)
    render()
    statusTimer = setTimeout(() => {
      statusText = ''
      render()
    }, 3200)
  }

  const ensureHost = () => {
    if (host && host.isConnected) return
    const existing = document.getElementById(PANEL_HOST_ID)
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
    host = document.createElement('div')
    host.id = PANEL_HOST_ID
    shadow = host.attachShadow({ mode: 'open' })
    const style = document.createElement('style')
    style.textContent = SHADOW_CSS
    shadow.appendChild(style)
    backdrop = el('div', {
      className: 'backdrop',
      'data-open': '0',
      onClick: (ev) => {
        if (ev.target === backdrop) close()
      },
    })
    shadow.appendChild(backdrop)
    document.body.appendChild(host)
  }

  const renderSegmented = (label, desc, currentVal, options, onSelect) => {
    const group = el('div', { className: 'seg', role: 'group', 'aria-label': label },
      options.map(([val, text]) => el('button', {
        type: 'button',
        text,
        'aria-pressed': currentVal === val ? 'true' : 'false',
        onClick: () => onSelect(val),
      }))
    )
    return el('div', { className: 'row' }, [
      el('div', { className: 'lbl', text: label }),
      desc ? el('div', { className: 'desc', text: desc }) : null,
      group,
    ])
  }

  const renderToggle = (label, desc, checked, onChange) => {
    return el('div', { className: 'row-inline' }, [
      el('div', null, [
        el('div', { className: 'lbl', text: label }),
        desc ? el('div', { className: 'desc', text: desc }) : null,
      ]),
      el('button', {
        type: 'button',
        role: 'switch',
        className: 'toggle',
        'aria-checked': checked ? 'true' : 'false',
        'aria-label': label,
        onClick: () => onChange(!checked),
      }),
    ])
  }

  const renderSlider = (label, value, min, max, unit, onInput) => {
    const valNode = el('div', { className: 'slider-val', text: `${value}${unit}` })
    const endDrag = () => {
      if (!isDraggingSlider) return
      isDraggingSlider = false
      if (pendingRenderAfterDrag) {
        pendingRenderAfterDrag = false
        if (isOpen) render()
      }
    }
    const input = el('input', {
      type: 'range',
      className: 'slider',
      min,
      max,
      value,
      onPointerdown: () => { isDraggingSlider = true },
      onPointerup: endDrag,
      onPointercancel: endDrag,
      onChange: endDrag,
      onInput: (ev) => {
        const nextVal = Number(ev.target.value)
        valNode.textContent = `${nextVal}${unit}`
        isDraggingSlider = true
        onInput(nextVal)
      },
    })
    return el('div', { className: 'row' }, [
      el('div', { className: 'slider-head' }, [
        el('div', { className: 'lbl', text: label }),
        valNode,
      ]),
      input,
    ])
  }

  const render = () => {
    if (!backdrop) return
    const prevBody = backdrop.querySelector ? backdrop.querySelector('.body') : null
    if (prevBody) savedScrollTop = prevBody.scrollTop || 0
    const cfg = store.get()
    const { t } = createTranslator(cfg.language)
    const isLight = !(document.body && document.body.hasAttribute('data-ds-dark-theme'))
    backdrop.setAttribute('data-open', isOpen ? '1' : '0')
    backdrop.setAttribute('data-light', isLight ? '1' : '0')

    while (backdrop.firstChild) backdrop.removeChild(backdrop.firstChild)
    if (!isOpen) return

    const head = el('div', { className: 'head' }, [
      el('div', null, [
        el('div', { className: 'brand-title', text: t('brandTitle') }),
        el('div', { className: 'brand-sub', text: t('brandSubtitle') }),
      ]),
      el('button', { type: 'button', className: 'close-btn', text: t('btnClose'), onClick: close }),
    ])

    const cyreneActive = Boolean(document.documentElement && document.documentElement.getAttribute('data-cyrene') === 'on')
    const secCore = el('section', { className: 'section' }, [
      el('div', { className: 'sec-title', text: t('secCore') }),
      cyreneActive ? el('div', { className: 'desc', text: t('cyreneCoexistNotice') }) : null,
      renderToggle(t('lblEnabled'), t('descEnabled'), cfg.enabled, (v) => store.update({ enabled: v })),
      renderSegmented(t('lblPalette'), t('descPalette'), cfg.palette, [
        ['obsidian', t('optPaletteObsidian')],
        ['warm', t('optPaletteWarm')],
        ['host', t('optPaletteHost')],
      ], (v) => store.update({ palette: v })),
      renderSegmented(t('lblLightPreset'), t('descLightPreset'), cfg.lightPreset, [
        ['crystal', t('optLightCrystal')],
        ['alabaster', t('optLightAlabaster')],
      ], (v) => store.update({ lightPreset: v })),
      renderSegmented(t('lblAccentTone'), t('descAccentTone'), cfg.accentTone, [
        ['follow', t('optAccentFollow')],
        ['cobalt', t('optAccentCobalt')],
        ['iris', t('optAccentIris')],
        ['amber', t('optAccentAmber')],
        ['mono', t('optAccentMono')],
      ], (v) => store.update({ accentTone: v })),
    ])

    const secOptics = el('section', { className: 'section' }, [
      el('div', { className: 'sec-title', text: t('secOptics') }),
      renderToggle(t('lblGlassSurfaces'), t('descGlassSurfaces'), cfg.glassSurfaces, (v) => store.update({ glassSurfaces: v })),
      renderSegmented(t('lblBubbleStyle'), t('descBubbleStyle'), cfg.bubbleStyle, [
        ['classic', t('optBubbleClassic')],
        ['prism', t('optBubblePrism')],
        ['aura', t('optBubbleAura')],
      ], (v) => store.update({ bubbleStyle: v })),
    ])

    const secMotion = el('section', { className: 'section' }, [
      el('div', { className: 'sec-title', text: t('secMotion') }),
      renderSegmented(t('lblMotionLevel'), t('descMotionLevel'), cfg.motionLevel, [
        ['off', t('optMotionOff')],
        ['subtle', t('optMotionSubtle')],
        ['standard', t('optMotionStandard')],
        ['ultra', t('optMotionUltra')],
      ], (v) => store.update({ motionLevel: v })),
      renderSegmented(t('lblRippleMode'), t('descRippleMode'), cfg.rippleMode, [
        ['off', t('optRippleOff')],
        ['subtle', t('optRippleSubtle')],
        ['medium', t('optRippleMedium')],
        ['full', t('optRippleFull')],
      ], (v) => store.update({ rippleMode: v })),
      renderToggle(t('lblPrismRim'), t('descPrismRim'), cfg.prismRim, (v) => store.update({ prismRim: v })),
      renderToggle(t('lblSmoothCaret'), t('descSmoothCaret'), cfg.smoothCaret, (v) => store.update({ smoothCaret: v })),
      renderToggle(t('lblSpringMotion'), t('descSpringMotion'), cfg.springMotion, (v) => store.update({ springMotion: v })),
    ])

    const wpMeta = wallpaperSvc && typeof wallpaperSvc.getMeta === 'function' ? wallpaperSvc.getMeta() : null
    const wpFileInput = el('input', {
      type: 'file',
      accept: 'image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm',
      style: 'display:none',
      onChange: async (ev) => {
        const file = ev.target.files && ev.target.files[0]
        if (!file || !wallpaperSvc) return
        const ok = await wallpaperSvc.setFile(file)
        setToast(ok ? t('msgWallpaperSaved') : t('msgWallpaperErr'))
      },
    })

    const secWallpaper = el('section', { className: 'section' }, [
      el('div', { className: 'sec-title', text: t('secWallpaper') }),
      renderToggle(t('lblWallpaperEnabled'), t('descWallpaperEnabled'), cfg.wallpaperEnabled, (v) => store.update({ wallpaperEnabled: v })),
      wpFileInput,
      el('div', { className: 'actions' }, [
        el('button', {
          type: 'button',
          className: 'btn',
          text: wpMeta ? `${t('btnPickWallpaper')} (${wpMeta.name})` : t('btnPickWallpaper'),
          onClick: () => wpFileInput.click(),
        }),
        wpMeta ? el('button', {
          type: 'button',
          className: 'btn',
          text: t('btnClearWallpaper'),
          onClick: async () => {
            if (wallpaperSvc) await wallpaperSvc.clearMedia()
            setToast(t('msgWallpaperCleared'))
          },
        }) : null,
      ]),
      renderSlider(t('lblWallpaperOpacity'), cfg.wallpaperOpacity, 10, 100, '%', (v) => store.update({ wallpaperOpacity: v })),
      renderSlider(t('lblWallpaperBlur'), cfg.wallpaperBlur, 0, 24, 'px', (v) => store.update({ wallpaperBlur: v })),
      renderSlider(t('lblWallpaperScrim'), cfg.wallpaperScrim, 0, 85, '%', (v) => store.update({ wallpaperScrim: v })),
      renderSlider(t('lblWallpaperConvOverlay'), cfg.wallpaperConvOverlay, 0, 100, '%', (v) => store.update({ wallpaperConvOverlay: v })),
    ])

    const dshPetActive = Boolean(mascotSvc && typeof mascotSvc.isDshPetPresent === 'function' && mascotSvc.isDshPetPresent())
    const secCompanions = el('section', { className: 'section' }, [
      el('div', { className: 'sec-title', text: t('secCompanions') }),
      el('div', { className: 'desc', text: dshPetActive ? t('dshPetDetected') : t('dshPetHint') }),
      renderSegmented(t('lblMascot'), t('descMascot'), cfg.mascot, [
        ['off', t('optMascotOff')],
        ['deepy', t('optMascotDeepy')],
        ['crab', t('optMascotCrab')],
        ['quad', t('optMascotQuad')],
      ], (v) => store.update({ mascot: v })),
      renderToggle(t('lblVialEnabled'), t('descVialEnabled'), cfg.vialEnabled, (v) => store.update({ vialEnabled: v })),
      renderSegmented(t('lblVialCeiling'), t('descVialCeiling'), cfg.vialCeilingK, [
        ['128', '128K'],
        ['200', '200K'],
        ['512', '512K'],
      ], (v) => store.update({ vialCeilingK: v })),
    ])

    const secWorkbench = el('section', { className: 'section' }, [
      el('div', { className: 'sec-title', text: t('secWorkbench') }),
      renderToggle(t('lblUnifiedModelPicker'), t('descUnifiedModelPicker'), cfg.unifiedModelPicker, (v) => store.update({ unifiedModelPicker: v })),
      renderSegmented(t('lblOverviewCardMode'), t('descOverviewCardMode'), cfg.overviewCardMode, [
        ['auto', t('optOverviewAuto')],
        ['always', t('optOverviewAlways')],
        ['off', t('optOverviewOff')],
      ], (v) => store.update({ overviewCardMode: v })),
      renderToggle(t('lblStreamFade'), t('descStreamFade'), cfg.streamFade, (v) => store.update({ streamFade: v })),
      renderToggle(t('lblCodeFold'), t('descCodeFold'), cfg.codeFold, (v) => store.update({ codeFold: v })),
      renderToggle(t('lblStudioComposer'), t('descStudioComposer'), cfg.studioComposer, (v) => store.update({ studioComposer: v })),
      renderToggle(t('lblComposerDrafts'), t('descComposerDrafts'), cfg.composerDrafts, (v) => store.update({ composerDrafts: v })),
      renderToggle(t('lblContextGuard'), t('descContextGuard'), cfg.contextGuard, (v) => store.update({ contextGuard: v })),
      renderToggle(t('lblMiddleAutoscroll'), t('descMiddleAutoscroll'), cfg.middleAutoscroll, (v) => store.update({ middleAutoscroll: v })),
      renderToggle(t('lblStrictInputFocus'), t('descStrictInputFocus'), cfg.strictInputFocus, (v) => store.update({ strictInputFocus: v })),
      renderToggle(t('lblBatterySaver'), t('descBatterySaver'), cfg.batterySaver, (v) => store.update({ batterySaver: v })),
    ])

    const secTypo = el('section', { className: 'section' }, [
      el('div', { className: 'sec-title', text: t('secTypography') }),
      renderSegmented(t('lblCornerStyle'), t('descCornerStyle'), cfg.cornerStyle, [
        ['sharp', t('optCornerSharp')],
        ['balanced', t('optCornerBalanced')],
        ['soft', t('optCornerSoft')],
      ], (v) => store.update({ cornerStyle: v })),
      renderSegmented(t('lblChatFont'), t('descChatFont'), cfg.chatFont, [
        ['default', t('optFontDefault')],
        ['system-sans', t('optFontSystem')],
        ['noto-sans', t('optFontNoto')],
        ['inter', t('optFontInter')],
        ['harmony', t('optFontHarmony')],
      ], (v) => store.update({ chatFont: v })),
      renderSegmented(t('lblCodeFont'), t('descCodeFont'), cfg.codeFont, [
        ['default', t('optFontDefault')],
        ['jetbrains', t('optCodeJetbrains')],
        ['cascadia', t('optCodeCascadia')],
        ['sfmono', t('optCodeSfmono')],
      ], (v) => store.update({ codeFont: v })),
      renderToggle(t('lblCodeLigatures'), t('descCodeLigatures'), cfg.codeLigatures, (v) => store.update({ codeLigatures: v })),
      renderToggle(t('lblCjkReading'), t('descCjkReading'), cfg.cjkReading, (v) => store.update({ cjkReading: v })),
      renderSegmented(t('lblLanguage'), t('descLanguage'), cfg.language, [
        ['auto', t('optLangAuto')],
        ['zh-CN', '简体中文'],
        ['en', 'English'],
      ], (v) => store.update({ language: v })),
    ])

    const customCssInput = el('textarea', {
      className: 'css-editor',
      spellcheck: 'false',
      placeholder: t('phCustomCss'),
    })
    customCssInput.value = uxSvc && typeof uxSvc.getCustomCss === 'function' ? uxSvc.getCustomCss() : ''

    const secCfg = el('section', { className: 'section' }, [
      el('div', { className: 'sec-title', text: t('secConfig') }),
      el('div', { className: 'row' }, [
        el('div', { className: 'lbl', text: t('lblCustomCss') }),
        el('div', { className: 'desc', text: t('descCustomCss') }),
        customCssInput,
        el('div', { className: 'actions' }, [
          el('button', {
            type: 'button',
            className: 'btn',
            text: t('btnApplyCustomCss'),
            onClick: () => {
              if (uxSvc && typeof uxSvc.setCustomCss === 'function') {
                uxSvc.setCustomCss(customCssInput.value)
                setToast(t('msgCustomCssSaved'))
              }
            },
          }),
          el('button', {
            type: 'button',
            className: 'btn',
            text: t('btnClearCustomCss'),
            onClick: () => {
              customCssInput.value = ''
              if (uxSvc && typeof uxSvc.clearCustomCss === 'function') {
                uxSvc.clearCustomCss()
                setToast(t('msgCustomCssCleared'))
              }
            },
          }),
        ]),
      ]),
      el('div', { className: 'desc', text: t('shortcutHint') }),
      el('div', { className: 'actions' }, [
        el('button', {
          type: 'button',
          className: 'btn',
          text: t('btnExport'),
          onClick: async () => {
            const payload = exportConfigJson(store.get())
            try {
              await navigator.clipboard.writeText(payload)
              setToast(t('msgExportCopied'))
            } catch {
              window.prompt(t('btnExport'), payload)
            }
          },
        }),
        el('button', {
          type: 'button',
          className: 'btn',
          text: t('btnImport'),
          onClick: () => {
            const raw = window.prompt(t('btnImport'), '')
            if (raw === null) return
            try {
              const next = importConfigJson(raw)
              store.replace(next)
              setToast(t('msgImportOk'))
            } catch {
              setToast(t('msgImportErr'))
            }
          },
        }),
        el('button', {
          type: 'button',
          className: 'btn',
          text: t('btnReset'),
          onClick: () => {
            store.reset()
            setToast(t('msgResetOk'))
          },
        }),
      ]),
      el('div', { className: 'toast', text: statusText }),
    ])

    const cgReport = conflictSvc && typeof conflictSvc.getReport === 'function'
      ? conflictSvc.getReport()
      : { entries: [], count: 0, warningCount: 0 }

    const cgList = el('div', { className: 'cg-list' }, cgReport.entries.length === 0
      ? [el('div', { className: 'desc', text: t('cgEmptyEnv') })]
      : cgReport.entries.map((entry) => el('div', { className: 'cg-row', 'data-sev': entry.severity }, [
        el('div', { className: 'cg-info' }, [
          el('div', { className: 'cg-name', text: entry.name }),
          el('div', { className: 'cg-sub', text: t(entry.statusKey) }),
        ]),
        entry.fixAction
          ? el('button', {
            type: 'button',
            className: 'btn',
            text: t(entry.fixAction.labelKey),
            onClick: () => {
              store.update(entry.fixAction.patch)
              if (conflictSvc && typeof conflictSvc.scan === 'function') conflictSvc.scan()
              setToast(t('cgFixApplied'))
            },
          })
          : el('span', { className: 'cg-badge', text: entry.severity === 'warn' ? t('cgBadgeWarn') : t('cgBadgeOk') }),
      ])))

    const secCompat = el('section', { className: 'section' }, [
      el('div', { className: 'sec-title', text: t('secCompat') }),
      el('div', {
        className: 'desc',
        text: `${t('cgSummaryPrefix')} ${cgReport.count} ${t('cgSummaryPlugins')} · ${cgReport.warningCount} ${t('cgSummaryWarns')}`,
      }),
      renderSegmented(t('lblConflictMode'), t('descConflictMode'), cfg.conflictMode || 'smart', [
        ['smart', t('optConflictSmart')],
        ['host-first', t('optConflictHostFirst')],
        ['prism-first', t('optConflictPrismFirst')],
      ], (v) => store.update({ conflictMode: v })),
      cgList,
      el('div', { className: 'actions' }, [
        el('button', {
          type: 'button',
          className: 'btn',
          text: t('btnRescanEnv'),
          onClick: () => {
            if (conflictSvc && typeof conflictSvc.scan === 'function') conflictSvc.scan()
            setToast(t('msgEnvRescanned'))
          },
        }),
        el('button', {
          type: 'button',
          className: 'btn',
          text: t('btnCopyDiag'),
          onClick: async () => {
            const payload = conflictSvc && typeof conflictSvc.getDiagnosticsJson === 'function'
              ? conflictSvc.getDiagnosticsJson()
              : '{}'
            try {
              await navigator.clipboard.writeText(payload)
              setToast(t('msgDiagCopied'))
            } catch {
              window.prompt(t('btnCopyDiag'), payload)
            }
          },
        }),
      ]),
    ])

    const secAbout = el('section', { className: 'section' }, [
      el('div', { className: 'sec-title', text: t('secAbout') }),
      el('div', { className: 'notice', text: t('phaseNotice') }),
      el('div', { className: 'notice', text: t('aboutText') }),
    ])

    const bodyEl = el('div', { className: 'body' }, [secCore, secOptics, secMotion, secWallpaper, secCompanions, secWorkbench, secTypo, secCompat, secCfg, secAbout])
    const drawer = el('aside', { className: 'drawer', role: 'dialog', 'aria-label': t('brandTitle') }, [
      head,
      bodyEl,
    ])
    backdrop.appendChild(drawer)
    if (savedScrollTop > 0) bodyEl.scrollTop = savedScrollTop
  }

  const open = () => {
    ensureHost()
    isOpen = true
    render()
  }

  const close = () => {
    isOpen = false
    render()
  }

  const toggle = () => {
    if (isOpen) close()
    else open()
  }

  const onKeyDown = (ev) => {
    if (isOpen && ev.key === 'Escape') {
      ev.preventDefault()
      close()
    }
  }

  document.addEventListener('keydown', onKeyDown)
  const unsub = store.subscribe(() => {
    if (!isOpen) return
    if (isDraggingSlider) {
      pendingRenderAfterDrag = true
      return
    }
    render()
  })

  const dispose = () => {
    unsub()
    document.removeEventListener('keydown', onKeyDown)
    if (statusTimer) clearTimeout(statusTimer)
    if (host && host.parentNode) host.parentNode.removeChild(host)
    host = null
    shadow = null
    backdrop = null
  }

  return { open, close, toggle, dispose }
}
