/**
 * Prism Dock v3 — Shadow-DOM Swiss Optical Control Center (`Ctrl+Alt+O`) for `dsh-obsidian-prism`.
 *
 * Upgraded to match upstream Obsidian Prism's Prism Dock v3 architecture:
 *   - Two-column Swiss Optical shell (left icon navigation rail with active prism blade + scrollable stage)
 *   - Neutral graphite elevated segmented controls & monochrome precision sliders (Four Zeros restraint)
 *   - Live Optical Specimen preview card + visual palette & accent swatches
 *   - Saved Wallpaper Library gallery with 1-click switch/delete & Admire Mode trigger
 *   - Live Conflict Guard environment matrix, Custom CSS hot-editor & JSON config portability
 *   - 100% pure DOM creation (zero raw HTML injection), preserves scroll position & smooth slider drag.
 */
import { DEFAULT_CONFIG, exportConfigJson, importConfigJson } from '../shared/config-schema.js'
import { createTranslator } from '../shared/i18n.js'
import { duplicateWallpaperIds, formatWallpaperCleanupNotice, formatWallpaperSaveNotice } from './features/wallpaper.js'
import { dockPlacement, effectivePrismKey, prismBindingProblem, prismSettingIndex, prismSettingsSearch } from './dock-tools.js'
import { bindPrismSearchKeys } from './features/search-keys.js'
import { THEME_GALLERY_PRESETS, activeThemePreset } from './features/theme-gallery.js'

const PANEL_HOST_ID = 'dsh-prism-studio-host'
const DOCK_SVG_NS = 'http://www.w3.org/2000/svg'

const DOCK_TABS = Object.freeze([
  { id: 'appearance', labelKey: 'dockTabAppearance', paths: ['M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z'] },
  { id: 'wallpaper', labelKey: 'dockTabWallpaper', paths: ['M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5z', 'M3 16l5-5 4 4 3-3 6 6', 'M8.5 8.5a1.5 1.5 0 1 0 0 .01'] },
  { id: 'motion', labelKey: 'dockTabMotion', paths: ['M13 2L4 14h7l-1 8 9-12h-7l1-8z'] },
  { id: 'workbench', labelKey: 'dockTabWorkbench', paths: ['M3 4h18v14H3z', 'M8 21h8', 'M12 18v3', 'M7 9h4', 'M7 13h10'] },
  { id: 'companions', labelKey: 'dockTabCompanions', paths: ['M9 3h6', 'M10 3v5.4L5.6 17a2.5 2.5 0 0 0 2.2 3.7h8.4a2.5 2.5 0 0 0 2.2-3.7L14 8.4V3'] },
  { id: 'system', labelKey: 'dockTabSystem', paths: ['M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z', 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'] },
])

const ACCENT_SWATCHES = Object.freeze([
  { id: 'follow', color: 'conic-gradient(from 120deg, #669DF6, #A78BFA, #D97757, #669DF6)', labelKey: 'optAccentFollow' },
  { id: 'cobalt', color: '#4B8BF5', labelKey: 'optAccentCobalt' },
  { id: 'iris', color: '#9D7CFA', labelKey: 'optAccentIris' },
  { id: 'amber', color: '#E3A441', labelKey: 'optAccentAmber' },
  { id: 'mono', color: '#CBD5E1', labelKey: 'optAccentMono' },
])

const SHADOW_CSS = `
:host {
  all: initial;
  font-family: "Segoe UI Variable", "Segoe UI", "PingFang SC", "Microsoft YaHei UI", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}
*, *::before, *::after { box-sizing: border-box; }
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  background: rgba(6, 7, 10, 0.52);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 180ms cubic-bezier(0.16, 1, 0.3, 1);
}
.backdrop[data-open="1"] {
  opacity: 1;
  pointer-events: auto;
}
.dock {
  position: relative;
  width: min(740px, 95vw);
  height: min(640px, 88vh);
  border-radius: 16px;
  background: #131418;
  color: #F1F5F9;
  border: 1px solid rgba(255, 255, 255, 0.11);
  box-shadow: 0 28px 72px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  display: grid;
  grid-template-columns: 168px 1fr;
  overflow: hidden;
  transform: translateY(12px) scale(0.985);
  transition: transform 220ms cubic-bezier(0.16, 1, 0.3, 1);
}
.dock::before {
  content: "";
  position: absolute;
  top: 0;
  left: 16%;
  right: 16%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(168, 200, 255, 0.42), rgba(244, 202, 152, 0.32), transparent);
  pointer-events: none;
  z-index: 4;
}
.backdrop[data-open="1"] .dock {
  transform: translateY(0) scale(1);
}
.backdrop[data-light="1"] .dock {
  background: #FFFFFF;
  color: #0F172A;
  border-color: rgba(15, 23, 42, 0.12);
  box-shadow: 0 24px 64px rgba(15, 23, 42, 0.20), inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

/* Left Swiss Navigation Rail */
.rail {
  background: #0E0E11;
  border-right: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  padding: 16px 10px 12px;
  gap: 6px;
}
.backdrop[data-light="1"] .rail {
  background: #F4F6FA;
  border-right-color: rgba(15, 23, 42, 0.08);
}
.brand {
  padding: 4px 8px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  margin-bottom: 4px;
}
.backdrop[data-light="1"] .brand {
  border-bottom-color: rgba(15, 23, 42, 0.07);
}
.brand-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.brand-gem {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  background: linear-gradient(135deg, #669DF6 0%, #9D7CFA 52%, #E3A441 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45);
  flex: none;
}
.brand-title {
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.brand-sub {
  font-size: 10.5px;
  opacity: 0.56;
  margin-top: 4px;
}
.nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}
.nav-btn {
  position: relative;
  appearance: none;
  border: 0;
  background: transparent;
  color: inherit;
  opacity: 0.68;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border-radius: 9px;
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: background-color 140ms ease, opacity 140ms ease;
}
.nav-btn:hover {
  opacity: 0.96;
  background: rgba(255, 255, 255, 0.045);
}
.backdrop[data-light="1"] .nav-btn:hover {
  background: rgba(15, 23, 42, 0.05);
}
.nav-btn[data-active="1"] {
  opacity: 1;
  background: rgba(255, 255, 255, 0.075);
}
.backdrop[data-light="1"] .nav-btn[data-active="1"] {
  background: #FFFFFF;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08), inset 0 0 0 1px rgba(15, 23, 42, 0.07);
}
.nav-btn[data-active="1"]::before {
  content: "";
  position: absolute;
  left: 0;
  top: 22%;
  bottom: 22%;
  width: 2.5px;
  border-radius: 999px;
  background: #F1F5F9;
}
.backdrop[data-light="1"] .nav-btn[data-active="1"]::before {
  background: #2563EB;
}
.nav-icon {
  width: 15px;
  height: 15px;
  flex: none;
  opacity: 0.86;
}
.nav-badge {
  margin-left: auto;
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 999px;
  background: rgba(245, 158, 11, 0.22);
  color: #FBBF24;
  font-weight: 600;
}
.rail-foot {
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.backdrop[data-light="1"] .rail-foot {
  border-top-color: rgba(15, 23, 42, 0.07);
}
.master-lbl {
  font-size: 11.5px;
  font-weight: 500;
  opacity: 0.78;
}

/* Right Main Stage */
.stage {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.stage-head {
  padding: 14px 18px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.backdrop[data-light="1"] .stage-head {
  border-bottom-color: rgba(15, 23, 42, 0.08);
}
.stage-title {
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.stage-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}
.toast-pill {
  font-size: 11.5px;
  color: #8AB4F8;
  opacity: 0.95;
}
.backdrop[data-light="1"] .toast-pill { color: #1D4ED8; }
.close-btn {
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.05);
  color: inherit;
  border-radius: 8px;
  padding: 4px 10px;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.backdrop[data-light="1"] .close-btn {
  border-color: rgba(15, 23, 42, 0.14);
  background: rgba(15, 23, 42, 0.04);
}
.close-btn:hover { border-color: rgba(255, 255, 255, 0.34); }
.backdrop[data-light="1"] .close-btn:hover { border-color: #2563EB; }

.body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 18px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.body::-webkit-scrollbar { width: 6px; }
.body::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.26); border-radius: 999px; }

/* Live Optical Specimen Card */
.specimen {
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.10);
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  position: relative;
  overflow: hidden;
}
.specimen-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  opacity: 0.68;
}
.specimen-bub {
  align-self: flex-end;
  padding: 6px 10px;
  font-size: 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  max-width: 82%;
}
.specimen-reply {
  font-size: 12px;
  opacity: 0.86;
  line-height: 1.5;
  border-left: 2px solid var(--sp-acc, #669DF6);
  padding-left: 9px;
}

.group {
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.024);
  border-radius: 12px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.backdrop[data-light="1"] .group {
  border-color: rgba(15, 23, 42, 0.09);
  background: #FAFBFD;
}
.group-title {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  opacity: 0.56;
}
.row { display: flex; flex-direction: column; gap: 6px; }
.row-inline { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.lbl { font-size: 13px; font-weight: 500; }
.desc { font-size: 11.5px; opacity: 0.64; line-height: 1.45; }

/* Four-Zeros Monochrome Segmented Pill */
.seg {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
  padding: 3px;
  border-radius: 9px;
  background: rgba(0, 0, 0, 0.28);
  border: 1px solid rgba(255, 255, 255, 0.07);
}
.backdrop[data-light="1"] .seg {
  background: #ECEFF5;
  border-color: rgba(15, 23, 42, 0.07);
}
.seg button {
  flex: 1 1 auto;
  min-width: 56px;
  appearance: none;
  border: 0;
  border-radius: 6px;
  padding: 5px 10px;
  font: inherit;
  font-size: 12px;
  color: inherit;
  opacity: 0.72;
  background: transparent;
  cursor: pointer;
  transition: background-color 140ms ease, opacity 140ms ease, box-shadow 140ms ease;
}
.seg button:hover { opacity: 1; }
.seg button[aria-pressed="true"] {
  background: #24262E;
  color: #F8FAFC;
  opacity: 1;
  font-weight: 500;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.36), inset 0 0 0 1px rgba(255, 255, 255, 0.09);
}
.backdrop[data-light="1"] .seg button[aria-pressed="true"] {
  background: #FFFFFF;
  color: #0F172A;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12), inset 0 0 0 1px rgba(15, 23, 42, 0.08);
}

/* Visual Palette Cards & Accent Dots */
.palette-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.pal-card {
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.10);
  background: rgba(255, 255, 255, 0.03);
  border-radius: 10px;
  padding: 8px;
  color: inherit;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-align: left;
  transition: border-color 150ms ease, transform 150ms ease;
}
.backdrop[data-light="1"] .pal-card {
  border-color: rgba(15, 23, 42, 0.10);
  background: #FFFFFF;
}
.pal-card[aria-pressed="true"] {
  border-color: #E2E8F0;
  box-shadow: 0 0 0 1px rgba(241, 245, 249, 0.24);
}
.backdrop[data-light="1"] .pal-card[aria-pressed="true"] {
  border-color: #2563EB;
  box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.22);
}
.pal-swatch {
  height: 28px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 4px 6px;
}
.pal-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.pal-name { font-size: 11.5px; font-weight: 500; }

.accent-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.acc-pill {
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.10);
  background: rgba(255, 255, 255, 0.03);
  color: inherit;
  border-radius: 999px;
  padding: 4px 10px 4px 6px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease;
}
.backdrop[data-light="1"] .acc-pill {
  border-color: rgba(15, 23, 42, 0.11);
  background: #FFFFFF;
}
.acc-pill[aria-pressed="true"] {
  border-color: rgba(241, 245, 249, 0.45);
  background: rgba(255, 255, 255, 0.10);
  font-weight: 500;
}
.backdrop[data-light="1"] .acc-pill[aria-pressed="true"] {
  border-color: #2563EB;
  background: rgba(37, 99, 235, 0.08);
}
.acc-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex: none;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.25);
}

/* Precision Toggle Switch */
.toggle {
  appearance: none;
  width: 38px;
  height: 21px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.10);
  position: relative;
  cursor: pointer;
  flex: none;
  transition: background-color 150ms ease, border-color 150ms ease;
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
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: #A1A6B2;
  transition: transform 180ms cubic-bezier(0.34, 1.4, 0.64, 1), background-color 150ms ease;
}
.toggle[aria-checked="true"] {
  background: rgba(226, 232, 240, 0.30);
  border-color: rgba(241, 245, 249, 0.34);
}
.toggle[aria-checked="true"]::after {
  transform: translateX(17px);
  background: #F8FAFC;
}
.backdrop[data-light="1"] .toggle[aria-checked="true"] {
  background: #2563EB;
  border-color: transparent;
}
.backdrop[data-light="1"] .toggle[aria-checked="true"]::after {
  background: #FFFFFF;
}

.actions { display: flex; flex-wrap: wrap; gap: 8px; }
.btn {
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.055);
  color: inherit;
  border-radius: 8px;
  padding: 6px 12px;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease;
}
.backdrop[data-light="1"] .btn {
  border-color: rgba(15, 23, 42, 0.14);
  background: #FFFFFF;
}
.btn:hover { border-color: rgba(255, 255, 255, 0.36); background: rgba(255, 255, 255, 0.10); }
.backdrop[data-light="1"] .btn:hover { border-color: #2563EB; background: #F1F5FF; }

.slider-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.slider-val { font-size: 11.5px; font-variant-numeric: tabular-nums; opacity: 0.78; font-family: ui-monospace, Consolas, monospace; }
.slider { width: 100%; accent-color: #E2E8F0; cursor: pointer; }
.backdrop[data-light="1"] .slider { accent-color: #2563EB; }

/* Wallpaper Gallery */
.wp-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.wp-card {
  position: relative;
  border-radius: 9px;
  border: 1px solid rgba(255, 255, 255, 0.10);
  background: rgba(0, 0, 0, 0.3);
  overflow: hidden;
  cursor: pointer;
  aspect-ratio: 16 / 10;
  display: flex;
  align-items: flex-end;
  padding: 0;
  color: #F8FAFC;
}
.wp-card[data-active="1"] {
  border-color: #8AB4F8;
  box-shadow: 0 0 0 1px rgba(138, 180, 248, 0.45);
}
.wp-card:focus-visible { outline: 2px solid #8AB4F8; outline-offset: 2px; }
.wp-thumb {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.wp-card-foot {
  position: relative;
  z-index: 2;
  width: 100%;
  padding: 4px 6px;
  background: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.78));
  font-size: 10.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: left;
}
.wp-del {
  position: absolute;
  top: 4px;
  right: 4px;
  z-index: 3;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 0;
  background: rgba(0, 0, 0, 0.68);
  color: #F8FAFC;
  font-size: 11px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.wp-select-toggle {
  position: absolute;
  top: 4px;
  right: 26px;
  z-index: 3;
  width: 18px;
  height: 18px;
  padding: 0;
  border-radius: 50%;
  border: 0;
  background: rgba(0, 0, 0, 0.68);
  color: #F8FAFC;
  font-size: 11px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.wp-select-toggle[aria-pressed="true"] { background: #8AB4F8; color: #0F172A; }
.wp-move {
  position: absolute;
  top: 4px;
  z-index: 3;
  width: 18px;
  height: 18px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.68);
  color: #F8FAFC;
  cursor: pointer;
}
.wp-move-up { left: 4px; }
.wp-move-down { left: 25px; }
.wp-pin { left: 46px; }
.wp-del:hover { background: #EF4444; }

.css-editor {
  width: 100%;
  min-height: 98px;
  resize: vertical;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(8, 10, 14, 0.78);
  color: inherit;
  font-family: "Cascadia Code", "JetBrains Mono", Consolas, ui-monospace, monospace;
  font-size: 11.5px;
  line-height: 1.48;
  outline: none;
}
.css-editor:focus { border-color: rgba(241, 245, 249, 0.42); }
.backdrop[data-light="1"] .css-editor { background: #FFFFFF; border-color: rgba(15, 23, 42, 0.14); }

.cg-list { display: flex; flex-direction: column; gap: 6px; }
.cg-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.025);
}
.backdrop[data-light="1"] .cg-row { border-color: rgba(15, 23, 42, 0.08); background: #FFFFFF; }
.cg-row[data-sev="warn"] { border-color: rgba(245, 158, 11, 0.36); background: rgba(245, 158, 11, 0.08); }
.cg-info { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.cg-name { font-size: 12px; font-weight: 550; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cg-sub { font-size: 11px; opacity: 0.70; }
.cg-badge {
  flex: none;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 550;
  background: rgba(52, 211, 153, 0.14);
  color: #34D399;
}
.cg-row[data-sev="warn"] .cg-badge { background: rgba(245, 158, 11, 0.18); color: #FBBF24; }
.backdrop[data-light="1"] .cg-badge { color: #059669; }
.backdrop[data-light="1"] .cg-row[data-sev="warn"] .cg-badge { color: #B45309; }
.notice { font-size: 11.5px; line-height: 1.55; opacity: 0.72; }

.search-wrap { position:relative; padding:9px 16px; flex:none; border-bottom:1px solid #8793a326; z-index:3; }
.op-settings-search { width:100%; font:inherit; font-size:12px; padding:8px 11px; border:1px solid #8793a350; border-radius:9px; color:inherit; background:#909bb312; }
.op-settings-search:focus { outline:2px solid #6097f5; outline-offset:1px; }
.search-hits { position:absolute; inset:calc(100% - 3px) 16px auto; overflow:auto; max-height:min(305px,40vh); padding:5px; border:1px solid #8793a340; border-radius:10px; background:#1b1d23; box-shadow:0 12px 32px #0004; font-size:12px; }
[data-light="1"] .search-hits { background:#fff; }
.search-hits button { display:flex; justify-content:space-between; gap:12px; padding:9px; width:100%; text-align:left; background:none; border:none; color:inherit; border-radius:6px; font:inherit; cursor:pointer; }
.search-hits small { opacity:.68; white-space:nowrap; }
.search-hits button:hover,.search-hits button[aria-selected="true"] { background:#6399f532; }
.search-mark { outline:2px solid #6097f5; outline-offset:3px; border-radius:6px; scroll-margin:12px; }
.stage-meta { flex-wrap:wrap; justify-content:flex-end; }
.stage-title,.close-btn { flex-shrink:0; }
.stage-head { flex:none; }
.backdrop[data-side="1"][data-open="1"] { justify-content:flex-end; align-items:flex-start; background:none; backdrop-filter:none; pointer-events:none; padding:12px; }
[data-side="1"] .dock { width:var(--panel-w); height:var(--panel-h); grid-template-columns:minmax(0,1fr); grid-template-rows:auto minmax(0,1fr); pointer-events:auto; }
[data-side="1"] .rail { padding:6px 9px; overflow:auto; flex-direction:row; }
[data-side="1"] .nav { flex-direction:row; gap:3px; }
[data-side="1"] .nav-btn { width:auto; padding:7px; flex:none; white-space:nowrap; }
[data-side="1"] .brand,[data-side="1"] .rail-foot,[data-side="1"] .nav-icon { display:none; }
[data-side="1"] .row-inline,[data-side="1"] .actions,[data-side="1"] .seg { flex-wrap:wrap; }
[data-side="1"] .body { padding:12px; }
.dock-resize { display:none; position:absolute; z-index:5; inset:10px auto 10px 0; width:8px; cursor:ew-resize; touch-action:none; }
[data-side="1"] .dock-resize { display:block; }
.dock-resize:hover,.dock-resize:focus { background:#6097f54d; }
@media (max-width: 620px) {
  .dock { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }
  .rail { flex-direction: row; overflow-x: auto; border-right: 0; border-bottom: 1px solid rgba(255,255,255,0.08); padding: 8px; }
  .brand, .rail-foot { display: none; }
  .nav { flex-direction: row; }
}
`

function dockEl(tag, attrs, children) {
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

function dockSvg(paths, className) {
  const svg = document.createElementNS(DOCK_SVG_NS, 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '1.7')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  svg.setAttribute('aria-hidden', 'true')
  if (className) svg.setAttribute('class', className)
  for (const d of paths) {
    const p = document.createElementNS(DOCK_SVG_NS, 'path')
    p.setAttribute('d', d)
    svg.appendChild(p)
  }
  return svg
}

export function createStudioPanel(store, services = {}) {
  const wallpaperSvc = services.wallpaper || null
  const mascotSvc = services.mascots || null
  const uxSvc = services.uxEnhancements || null
  const conflictSvc = services.conflictGuard || null
  const hotReloadSvc = services.hotReload || null
  let host = null
  let shadow = null
  let backdrop = null
  let isOpen = false
  let activeTab = 'appearance'
  let statusText = ''
  let statusTimer = null
  let activeSlider = null
  let writingSlider = false
  let pendingRenderAfterDrag = false
  let savedScrollByTab = {}
  let captureCancel = null
  let undoKey = null
  let returnFocus = null
  let cssDraft = null
  let stopPlacement = null
  let currentTab = activeTab
  let selectedWallpaperIds = new Set()
  const index = prismSettingIndex(DOCK_TABS)

  const setToast = (msg) => {
    statusText = msg
    const show = () => {
      const pill = shadow?.querySelector('.toast-pill')
      if (pill) pill.textContent = statusText
    }
    show()
    clearTimeout(statusTimer)
    statusTimer = setTimeout(() => { statusText = ''; show() }, 4000)
  }

  const switchTab = (id) => {
    captureCancel?.()
    activeTab = id
    render()
    shadow.querySelector('.nav-btn[data-active="1"]')?.focus({ preventScroll: true })
  }

  const searchBar = (t) => {
    const input = dockEl('input', {
      className: 'op-settings-search', type: 'search', placeholder: t('dockFind'),
      'aria-label': t('dockSearch'), autocomplete: 'off', role: 'combobox',
      'aria-expanded': 'false', 'aria-controls': 'op-search-list', 'aria-autocomplete': 'list',
    })
    const list = dockEl('div', { id: 'op-search-list', role: 'listbox', className: 'search-hits', hidden: '' })
    let selected = 0
    const hide = () => {
      list.hidden = true
      input.setAttribute('aria-expanded', 'false')
      input.removeAttribute('aria-activedescendant')
    }
    const select = (pos) => {
      const all = list.querySelectorAll('button')
      if (!all.length) return
      selected = (pos + all.length) % all.length
      all.forEach((btn, i) => btn.setAttribute('aria-selected', String(i === selected)))
      input.setAttribute('aria-activedescendant', all[selected].id)
      all[selected].scrollIntoView?.({ block: 'nearest' })
    }
    const refresh = () => {
      list.replaceChildren()
      hide()
      if (!input.value.trim()) return
      for (const item of prismSettingsSearch(index, input.value)) {
        const btn = dockEl('button', {
          type: 'button', role: 'option', tabindex: '-1', id: 'opt-' + item.key,
          onClick: () => {
            switchTab(item.tab)
            const el = shadow.querySelector('[data-setting="' + item.key + '"]')
            if (!el) return
            el.classList.add('search-mark')
            el.tabIndex = -1
            el.focus({ preventScroll: true })
            el.scrollIntoView?.({ block: 'center' })
          },
        }, [dockEl('span', { text: t(item.key) }), dockEl('small', { text: t(item.labelKey) })])
        list.appendChild(btn)
      }
      if (!list.childElementCount) list.textContent = t('dockNoHits')
      list.hidden = false
      input.setAttribute('aria-expanded', 'true')
      select(0)
    }
    input.addEventListener('input', refresh)
    input.addEventListener('focus', refresh)
    bindPrismSearchKeys(input, e => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        input.value = ''
        hide()
        shadow.querySelector('.nav-btn[data-active="1"]')?.focus({ preventScroll: true })
      } else if (!list.hidden && ['ArrowUp', 'ArrowDown', 'Enter'].includes(e.key)) {
        e.preventDefault()
        e.stopPropagation()
        if (e.key === 'Enter') list.querySelectorAll('button')[selected]?.click()
        else select(selected + (e.key === 'ArrowDown' ? 1 : -1))
      }
    })
    const bar = dockEl('div', { className: 'search-wrap' }, [input, list])
    bar.addEventListener('focusout', e => { if (!bar.contains(e.relatedTarget)) hide() })
    return bar
  }

  const bindPlacement = (dock, grip, cfg, t) => {
    backdrop.removeAttribute('data-side')
    if (cfg.studioPlacement !== 'right') return
    let width = cfg.studioWidth || 480
    const update = () => {
      const sidebar = document.querySelector('[data-sidebar-right-open]:not([data-sidebar-right-open="false"]):not([data-sidebar-right-open="0"])')
      const composer = document.querySelector('[data-composer-card]')?.getBoundingClientRect()
      const height = Math.min(window.innerHeight - 24, composer?.top > 0 ? composer.top - 24 : Infinity)
      const size = dockPlacement(width, window.innerWidth, height, !!sidebar)
      backdrop.setAttribute('data-side', size ? '1' : '0')
      dock.style.setProperty('--panel-w', size + 'px')
      dock.style.setProperty('--panel-h', height + 'px')
      grip.setAttribute('aria-valuenow', String(size || width))
      const hint = dock.querySelector('.placement-notice')
      if (hint) hint.textContent = size ? '' : t('dockFallback')
    }
    let drag = null
    const resize = value => { width = Math.max(400, Math.min(560, Math.round(value))); update() }
    grip.onpointerdown = e => {
      if (e.button !== 0 || drag || !grip.isConnected) return
      try { grip.setPointerCapture(e.pointerId) } catch { return }
      drag = { id: e.pointerId, startWidth: width, edge: e.clientX + dock.getBoundingClientRect().width }
    }
    grip.onpointermove = e => {
      if (drag && drag.id === e.pointerId) resize(drag.edge - e.clientX)
    }
    grip.onpointerup = e => {
      if (!drag || drag.id !== e.pointerId) return
      drag = null
      store.update({ studioWidth: width })
    }
    grip.onlostpointercapture = grip.onpointercancel = e => {
      if (!drag || drag.id !== e.pointerId) return
      width = drag.startWidth
      drag = null
      update()
    }
    grip.onkeydown = e => {
      if (!grip.isConnected || drag || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
      e.preventDefault()
      resize(width + (e.key === 'ArrowLeft' ? 10 : -10))
      store.update({ studioWidth: width })
      shadow.querySelector('.dock-resize')?.focus()
    }
    const observer = new MutationObserver(update)
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-sidebar-right-open'], subtree: true })
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    const composer = document.querySelector('[data-composer-card]')
    if (composer) ro?.observe(composer)
    window.addEventListener('resize', update)
    update()
    stopPlacement = () => {
      drag = null
      window.removeEventListener('resize', update)
      observer.disconnect()
      ro?.disconnect()
      stopPlacement = null
    }
  }

  const comboFromEvent = (ev) => {
    const raw = String(ev.key || '')
    if (!raw || ['Control', 'Alt', 'Shift', 'Meta'].includes(raw)) return ''
    const key = raw.length === 1 ? raw.toLowerCase() : raw.toLowerCase()
    const parts = []
    if (ev.ctrlKey) parts.push('ctrl')
    if (ev.altKey) parts.push('alt')
    if (ev.shiftKey) parts.push('shift')
    if (ev.metaKey) parts.push('meta')
    if (!parts.length) return ''
    parts.push(key)
    return parts.join('+')
  }

  const renderShortcutRecorder = (label, key, current, t) => {
    const value = effectivePrismKey(key, current).toUpperCase().replaceAll('+', ' + ')
    const row = dockEl('div', { className: 'row-inline op-shortcut-row' }, [
      dockEl('div', null, [
        dockEl('div', { className: 'lbl', text: label }),
        dockEl('div', { className: 'desc', text: t('shortcutRecorderHint') }),
      ]),
    ])
    const actions = dockEl('div', { className: 'actions' })
    const record = dockEl('button', { type: 'button', className: 'btn', text: value || t('shortcutUnset') })
    const reset = dockEl('button', { type: 'button', className: 'btn', text: t('shortcutReset') })
    const save = (combo, message) => {
      const cfg = store.get()
      const issue = prismBindingProblem(key, combo, cfg)
      if (issue) { setToast(t(issue)); return }
      if (cfg[key] !== combo) {
        undoKey = { key, prior: cfg[key], next: combo }
        store.update({ [key]: combo })
      }
      setToast(t(message))
    }
    record.addEventListener('click', () => {
      if (!record.isConnected) return
      captureCancel?.()
      record.focus({ preventScroll: true })
      if (shadow?.activeElement !== record) return
      record.textContent = t('shortcutPress')
      const cancel = () => {
        clearTimeout(timeout)
        record.removeEventListener('keydown', onKey)
        record.removeEventListener('blur', cancel)
        window.removeEventListener('blur', cancel)
        record.textContent = value || t('shortcutUnset')
        captureCancel = null
      }
      const onKey = (ev) => {
        if (!record.isConnected || shadow?.activeElement !== record) { cancel(); return }
        if (ev.defaultPrevented || ev.isComposing || ev.keyCode === 229) return
        if (ev.key === 'Escape') {
          ev.preventDefault()
          ev.stopPropagation()
          cancel()
          setToast(t('shortcutCancelled'))
          return
        }
        if (ev.key === 'Tab') { cancel(); return }
        const combo = comboFromEvent(ev)
        if (!combo || ev.repeat) return
        ev.preventDefault()
        ev.stopPropagation()
        cancel()
        if (['+', ' ', 'Dead', 'Process', 'Unidentified'].includes(ev.key)) {
          setToast(t('shortcutInvalid'))
          return
        }
        save(combo, 'shortcutSaved')
      }
      const timeout = setTimeout(() => { cancel(); setToast(t('shortcutTimeout')) }, 10000)
      captureCancel = cancel
      // A side-docked Studio can stay open while the user edits the chat.
      record.addEventListener('keydown', onKey)
      record.addEventListener('blur', cancel)
      window.addEventListener('blur', cancel)
    })
    reset.addEventListener('click', () => {
      if (!reset.isConnected) return
      captureCancel?.()
      save(DEFAULT_CONFIG[key], 'shortcutResetDone')
    })
    actions.append(record, reset)
    if (undoKey?.key === key && undoKey.next === current) {
      actions.appendChild(dockEl('button', {
        type: 'button', className: 'btn undo-shortcut', text: t('dockUndo'),
        onClick: () => {
          if (!row.isConnected || undoKey?.key !== key || undoKey.next !== store.get()[key]) return
          const prior = undoKey.prior
          const issue = prismBindingProblem(key, prior, store.get())
          if (issue) { setToast(t(issue)); return }
          undoKey = null
          store.update({ [key]: prior })
        },
      }))
    }
    row.appendChild(actions)
    return row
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
    backdrop = dockEl('div', {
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
    const group = dockEl('div', { className: 'seg', role: 'group', 'aria-label': label },
      options.map(([val, text]) => dockEl('button', {
        type: 'button',
        text,
        'aria-pressed': currentVal === val ? 'true' : 'false',
        onClick: () => onSelect(val),
      }))
    )
    return dockEl('div', { className: 'row' }, [
      dockEl('div', { className: 'lbl', text: label }),
      desc ? dockEl('div', { className: 'desc', text: desc }) : null,
      group,
    ])
  }

  const renderToggle = (label, desc, checked, onChange) => {
    return dockEl('div', { className: 'row-inline' }, [
      dockEl('div', null, [
        dockEl('div', { className: 'lbl', text: label }),
        desc ? dockEl('div', { className: 'desc', text: desc }) : null,
      ]),
      dockEl('button', {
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
    const valNode = dockEl('div', { className: 'slider-val', text: `${value}${unit}` })
    const endDrag = () => {
      if (activeSlider !== input) return
      activeSlider = null
      if (pendingRenderAfterDrag) {
        pendingRenderAfterDrag = false
        if (isOpen) render()
      }
    }
    const input = dockEl('input', {
      type: 'range',
      className: 'slider',
      min,
      max,
      value,
      onPointerdown: () => { if (input.isConnected) activeSlider = input },
      onPointerup: endDrag,
      onPointercancel: endDrag,
      onLostPointerCapture: endDrag,
      onBlur: endDrag,
      onChange: endDrag,
      onInput: (ev) => {
        if (!input.isConnected) return
        const nextVal = Number(ev.target.value)
        valNode.textContent = `${nextVal}${unit}`
        // The range and its value are already current. Replacing the whole
        // panel on this synchronous store notification loses keyboard focus.
        writingSlider = true
        try { onInput(nextVal) } finally { writingSlider = false }
      },
    })
    return dockEl('div', { className: 'row' }, [
      dockEl('div', { className: 'slider-head' }, [
        dockEl('div', { className: 'lbl', text: label }),
        valNode,
      ]),
      input,
    ])
  }

  const buildSpecimenCard = (cfg, isLight, t) => {
    const accentMap = {
      follow: cfg.palette === 'warm' ? '#D97757' : (isLight ? '#2563EB' : '#669DF6'),
      cobalt: isLight ? '#2563EB' : '#4B8BF5',
      iris: isLight ? '#7C3AED' : '#9D7CFA',
      amber: isLight ? '#D97706' : '#E3A441',
      mono: isLight ? '#334155' : '#CBD5E1',
    }
    const accent = accentMap[cfg.accentTone] || accentMap.follow
    const bg = isLight
      ? (cfg.palette === 'warm' || cfg.lightPreset === 'alabaster' ? '#F6F3EC' : '#F4F7FC')
      : (cfg.palette === 'warm' ? '#171614' : '#0E0F14')
    const bubBg = isLight
      ? (cfg.bubbleStyle === 'aura' ? `linear-gradient(135deg, ${accent}20, #FFFFFF)` : '#FFFFFF')
      : (cfg.bubbleStyle === 'aura' ? `linear-gradient(135deg, ${accent}24, #14161D)` : '#171921')
    const radius = cfg.cornerStyle === 'sharp' ? '6px' : cfg.cornerStyle === 'soft' ? '15px' : '10px'
    const ink = isLight ? '#0F172A' : '#F1F5F9'

    const card = dockEl('div', {
      className: 'specimen',
      style: `background:${bg};color:${ink};--sp-acc:${accent};border-radius:${radius}`,
    }, [
      dockEl('div', { className: 'specimen-hd' }, [
        dockEl('span', { text: t('dockSpecimenTitle') }),
        dockEl('span', { text: `${cfg.palette.toUpperCase()} · ${cfg.bubbleStyle.toUpperCase()}` }),
      ]),
      dockEl('div', {
        className: 'specimen-bub',
        style: `background:${bubBg};border-radius:${radius};border-color:${cfg.bubbleStyle === 'prism' ? `${accent}55` : 'rgba(148,163,184,0.22)'}`,
        text: t('dockSpecimenUser'),
      }),
      dockEl('div', { className: 'specimen-reply', text: t('dockSpecimenReply') }),
    ])
    return card
  }

  const render = () => {
    if (!backdrop) return
    // Closing or switching tabs can detach a slider without pointerup.
    activeSlider = null
    pendingRenderAfterDrag = false
    captureCancel?.()
    stopPlacement?.()
    const prevBody = backdrop.querySelector('.body')
    if (prevBody) savedScrollByTab[currentTab] = prevBody.scrollTop || 0
    currentTab = activeTab
    host.setAttribute('data-open', isOpen ? '1' : '0')

    const cfg = store.get()
    const { t } = createTranslator(cfg.language)
    const isLight = !(document.body && document.body.hasAttribute('data-ds-dark-theme'))
    backdrop.setAttribute('data-open', isOpen ? '1' : '0')
    backdrop.setAttribute('data-light', isLight ? '1' : '0')

    while (backdrop.firstChild) backdrop.removeChild(backdrop.firstChild)
    if (!isOpen) return

    const cgReport = conflictSvc && typeof conflictSvc.getReport === 'function'
      ? conflictSvc.getReport()
      : { entries: [], count: 0, warningCount: 0 }

    // Left Navigation Rail
    const navButtons = DOCK_TABS.map((tab) => {
      const btn = dockEl('button', {
        type: 'button',
        className: 'nav-btn',
        'data-active': activeTab === tab.id ? '1' : '0',
        onClick: () => switchTab(tab.id),
      }, [
        dockSvg(tab.paths, 'nav-icon'),
        dockEl('span', { text: t(tab.labelKey) }),
        tab.id === 'system' && cgReport.warningCount > 0
          ? dockEl('span', { className: 'nav-badge', text: String(cgReport.warningCount) })
          : null,
      ])
      return btn
    })

    const rail = dockEl('aside', { className: 'rail' }, [
      dockEl('div', { className: 'brand' }, [
        dockEl('div', { className: 'brand-row' }, [
          dockEl('span', { className: 'brand-gem' }),
          dockEl('div', { className: 'brand-title', text: t('brandTitle') }),
        ]),
        dockEl('div', { className: 'brand-sub', text: services.version ? 'v' + services.version : 'Prism Dock v3' }),
      ]),
      dockEl('nav', { className: 'nav' }, navButtons),
      dockEl('div', { className: 'rail-foot' }, [
        dockEl('span', { className: 'master-lbl', text: cfg.enabled ? t('statusOn') : t('statusOff') }),
        dockEl('button', {
          type: 'button',
          role: 'switch',
          className: 'toggle',
          'aria-checked': cfg.enabled ? 'true' : 'false',
          'aria-label': t('lblEnabled'),
          onClick: () => store.update({ enabled: !cfg.enabled }),
        }),
      ]),
    ])

    const tabSpec = DOCK_TABS.find((x) => x.id === activeTab) || DOCK_TABS[0]
    const stageHead = dockEl('div', { className: 'stage-head' }, [
      dockEl('div', { className: 'stage-title', text: t(tabSpec.labelKey) }),
      dockEl('div', { className: 'stage-meta' }, [
        dockEl('span', { className: 'toast-pill', role: 'status', text: statusText }),
        dockEl('button', { type: 'button', className: 'close-btn', text: t('btnClose'), onClick: close }),
      ]),
    ])

    const sections = []

    if (activeTab === 'appearance') {
      const cyreneActive = Boolean(document.documentElement && document.documentElement.getAttribute('data-cyrene') === 'on')
      sections.push(buildSpecimenCard(cfg, isLight, t))

      const palCards = dockEl('div', { className: 'palette-grid', role: 'group', 'aria-label': t('lblPalette') }, [
        ['obsidian', t('optPaletteObsidian'), 'linear-gradient(135deg,#0E0F14,#1B1E2A)', '#669DF6'],
        ['warm', t('optPaletteWarm'), 'linear-gradient(135deg,#181613,#2A251F)', '#D97757'],
        ['host', t('optPaletteHost'), 'linear-gradient(135deg,#1E222B,#334155)', '#94A3B8'],
      ].map(([val, name, bg, dot]) => dockEl('button', {
        type: 'button',
        className: 'pal-card',
        'aria-pressed': cfg.palette === val ? 'true' : 'false',
        onClick: () => store.update({ palette: val }),
      }, [
        dockEl('div', { className: 'pal-swatch', style: `background:${bg}` }, [
          dockEl('span', { className: 'pal-dot', style: `background:${dot}` }),
        ]),
        dockEl('div', { className: 'pal-name', text: name }),
      ])))

      const accentRow = dockEl('div', { className: 'accent-row', role: 'group', 'aria-label': t('lblAccentTone') },
        ACCENT_SWATCHES.map((sw) => dockEl('button', {
          type: 'button',
          className: 'acc-pill',
          'aria-pressed': cfg.accentTone === sw.id ? 'true' : 'false',
          onClick: () => store.update({ accentTone: sw.id }),
        }, [
          dockEl('span', { className: 'acc-dot', style: `background:${sw.color}` }),
          dockEl('span', { text: t(sw.labelKey) }),
        ]))
      )

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secCore') }),
        cyreneActive ? dockEl('div', { className: 'desc', text: t('cyreneCoexistNotice') }) : null,
        dockEl('div', { className: 'row' }, [
          dockEl('div', { className: 'lbl', text: t('lblPalette') }),
          palCards,
        ]),
        renderSegmented(t('lblLightPreset'), t('descLightPreset'), cfg.lightPreset, [
          ['crystal', t('optLightCrystal')],
          ['alabaster', t('optLightAlabaster')],
        ], (v) => store.update({ lightPreset: v })),
        dockEl('div', { className: 'row' }, [
          dockEl('div', { className: 'lbl', text: t('lblAccentTone') }),
          accentRow,
        ]),
      ]))

      const themeGallery = dockEl('div', { className: 'op-theme-gallery', role: 'group', 'aria-label': t('lblThemeGallery') },
        THEME_GALLERY_PRESETS.map((preset) => dockEl('button', {
          type: 'button',
          className: 'op-theme-gallery-card',
          'data-theme-id': preset.id,
          'data-theme-mode': preset.mode,
          'aria-pressed': activeThemePreset(cfg, preset.id) ? 'true' : 'false',
          title: t(preset.descriptionKey),
          onClick: () => store.update({ ...preset.patch }),
        }, [
          dockEl('span', { className: 'op-theme-gallery-swatch', style: `background:${preset.gradient};--op-gallery-accent:${preset.accent}` }),
          dockEl('span', { className: 'op-theme-gallery-copy' }, [
            dockEl('span', { className: 'op-theme-gallery-label', text: t(preset.labelKey) }),
            dockEl('span', { className: 'op-theme-gallery-description', text: t(preset.descriptionKey) }),
          ]),
        ]))
      )
      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('lblThemeGallery') }),
        dockEl('div', { className: 'desc', text: t('descThemeGallery') }),
        themeGallery,
      ]))

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secOptics') }),
        renderToggle(t('lblNativeSkin'), t('descNativeSkin'), cfg.nativeSkin !== false, (v) => store.update({ nativeSkin: v })),
        renderToggle(t('lblGlassSurfaces'), t('descGlassSurfaces'), cfg.glassSurfaces, (v) => store.update({ glassSurfaces: v })),
        renderSegmented(t('lblBubbleStyle'), t('descBubbleStyle'), cfg.bubbleStyle, [
          ['classic', t('optBubbleClassic')],
          ['prism', t('optBubblePrism')],
          ['aura', t('optBubbleAura')],
        ], (v) => store.update({ bubbleStyle: v })),
        renderSegmented(t('lblCornerStyle'), t('descCornerStyle'), cfg.cornerStyle, [
          ['sharp', t('optCornerSharp')],
          ['balanced', t('optCornerBalanced')],
          ['soft', t('optCornerSoft')],
        ], (v) => store.update({ cornerStyle: v })),
      ]))

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secTypography') }),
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
      ]))
    } else if (activeTab === 'wallpaper') {
      const wpMeta = wallpaperSvc && typeof wallpaperSvc.getMeta === 'function' ? wallpaperSvc.getMeta() : null
      const wpLibrary = wallpaperSvc && typeof wallpaperSvc.getLibrary === 'function' ? wallpaperSvc.getLibrary() : []
      selectedWallpaperIds = new Set([...selectedWallpaperIds].filter((id) => wpLibrary.some((item) => item.id === id)))
      const selectedWallpaperCount = selectedWallpaperIds.size
      const admiring = Boolean(wallpaperSvc && typeof wallpaperSvc.isAdmiring === 'function' && wallpaperSvc.isAdmiring())
      const wpFileInput = dockEl('input', {
        type: 'file',
        accept: 'image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm',
        style: 'display:none',
        onChange: async (ev) => {
          const file = ev.target.files && ev.target.files[0]
          if (!file || !wallpaperSvc) return
          const duplicate = typeof wallpaperSvc.getLibrary === 'function'
            && duplicateWallpaperIds(wallpaperSvc.getLibrary(), file.name).length > 0
          const ok = await wallpaperSvc.setFile(file)
          setToast(ok ? formatWallpaperSaveNotice(duplicate, t) : t('msgWallpaperErr'))
        },
      })

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secWallpaper') }),
        renderToggle(t('lblWallpaperEnabled'), t('descWallpaperEnabled'), cfg.wallpaperEnabled, (v) => store.update({ wallpaperEnabled: v })),
        renderToggle(t('lblWallpaperMica'), t('descWallpaperMica'), cfg.wallpaperMica !== false, (v) => store.update({ wallpaperMica: v })),
        wpFileInput,
        dockEl('div', { className: 'actions' }, [
          dockEl('button', {
            type: 'button',
            className: 'btn',
            text: wpMeta ? `${t('btnPickWallpaper')} (${wpMeta.name})` : t('btnPickWallpaper'),
            onClick: () => wpFileInput.click(),
          }),
          wpMeta && wallpaperSvc && typeof wallpaperSvc.toggleAdmire === 'function'
            ? dockEl('button', {
              type: 'button',
              className: 'btn',
              text: admiring ? t('btnWallpaperExitAdmire') : t('btnWallpaperAdmire'),
              onClick: () => {
                close()
                wallpaperSvc.toggleAdmire()
              },
            })
            : null,
          wpMeta ? dockEl('button', {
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
      ]))

      const galleryBody = wpLibrary.length === 0
        ? dockEl('div', { className: 'desc', text: t('wpGalleryEmpty') })
        : dockEl('div', { className: 'wp-grid' }, wpLibrary.map((item) => dockEl('div', {
          className: 'wp-card',
          role: 'button',
          tabindex: '0',
          'aria-label': `${t('wpSelect')}: ${item.name}`,
          'data-active': wpMeta && wpMeta.id === item.id ? '1' : '0',
          onClick: async () => {
            if (wallpaperSvc && typeof wallpaperSvc.selectFromLibrary === 'function') {
              await wallpaperSvc.selectFromLibrary(item.id)
              render()
            }
          },
          onKeyDown: (ev) => {
            if (ev.target !== ev.currentTarget || (ev.key !== 'Enter' && ev.key !== ' ')) return
            ev.preventDefault()
            ev.stopPropagation()
            ev.currentTarget.click()
          },
        }, [
          item.thumb ? dockEl('img', { className: 'wp-thumb', src: item.thumb, alt: '' }) : null,
          dockEl('button', {
            type: 'button',
            className: 'wp-select-toggle',
            text: selectedWallpaperIds.has(item.id) ? '✓' : '○',
            'aria-label': t('wpToggleSelect'),
            'aria-pressed': selectedWallpaperIds.has(item.id) ? 'true' : 'false',
            onClick: (ev) => {
              ev.stopPropagation()
              if (selectedWallpaperIds.has(item.id)) selectedWallpaperIds.delete(item.id)
              else selectedWallpaperIds.add(item.id)
              render()
            },
          }),
          dockEl('button', {
            type: 'button',
            className: 'wp-move wp-move-up',
            text: '↑',
            'aria-label': t('wpMoveUp'),
            onClick: async (ev) => {
              ev.stopPropagation()
              if (wallpaperSvc && typeof wallpaperSvc.moveInLibrary === 'function') {
                await wallpaperSvc.moveInLibrary(item.id, -1)
                render()
              }
            },
          }),
          dockEl('button', {
            type: 'button',
            className: 'wp-move wp-move-down',
            text: '↓',
            'aria-label': t('wpMoveDown'),
            onClick: async (ev) => {
              ev.stopPropagation()
              if (wallpaperSvc && typeof wallpaperSvc.moveInLibrary === 'function') {
                await wallpaperSvc.moveInLibrary(item.id, 1)
                render()
              }
            },
          }),
          dockEl('button', {
            type: 'button',
            className: 'wp-move wp-pin',
            text: item.pinned ? '★' : '☆',
            'aria-label': t(item.pinned ? 'wpUnpin' : 'wpPin'),
            onClick: async (ev) => {
              ev.stopPropagation()
              if (wallpaperSvc && typeof wallpaperSvc.togglePinInLibrary === 'function') {
                await wallpaperSvc.togglePinInLibrary(item.id)
                render()
              }
            },
          }),
          dockEl('button', {
            type: 'button',
            className: 'wp-del',
            text: '×',
            'aria-label': t('wpDelete'),
            onClick: async (ev) => {
              ev.stopPropagation()
              if (wallpaperSvc && typeof wallpaperSvc.removeFromLibrary === 'function') {
                await wallpaperSvc.removeFromLibrary(item.id)
                render()
              }
            },
          }),
          dockEl('div', { className: 'wp-card-foot', text: item.name }),
        ])))

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('wpGalleryTitle') }),
        dockEl('div', { className: 'actions' }, [
          wpLibrary.length > 0
            ? dockEl('button', {
              type: 'button',
              className: 'btn',
              text: t(selectedWallpaperCount === wpLibrary.length ? 'wpClearSelection' : 'wpSelectAll'),
              onClick: () => {
                if (selectedWallpaperCount === wpLibrary.length) selectedWallpaperIds.clear()
                else selectedWallpaperIds = new Set(wpLibrary.map((item) => item.id))
                render()
              },
            })
            : null,
          selectedWallpaperCount > 0 && wallpaperSvc && typeof wallpaperSvc.removeManyFromLibrary === 'function'
            ? dockEl('button', {
              type: 'button',
              className: 'btn',
              text: `${t('wpDeleteSelected')} (${selectedWallpaperCount})`,
              onClick: async () => {
                const prompt = t('wpDeleteSelectedConfirm').replace('{n}', String(selectedWallpaperCount))
                if (typeof window.confirm === 'function' && !window.confirm(prompt)) return
                const removed = await wallpaperSvc.removeManyFromLibrary([...selectedWallpaperIds])
                selectedWallpaperIds.clear()
                setToast(t('wpDeleteSelectedDone').replace('{n}', String(removed)))
                render()
              },
            })
            : null,
          wallpaperSvc && typeof wallpaperSvc.cleanupLibraryOrphans === 'function'
            ? dockEl('button', {
              type: 'button',
              className: 'btn',
              text: t('wpCleanup'),
              onClick: async () => {
                const removed = await wallpaperSvc.cleanupLibraryOrphans()
                setToast(formatWallpaperCleanupNotice(removed, t))
                render()
              },
            })
            : null,
        ]),
        galleryBody,
      ]))
    } else if (activeTab === 'motion') {
      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secMotion') }),
        renderSegmented(t('lblMotionLevel'), t('descMotionLevel'), cfg.motionLevel, [
          ['off', t('optMotionOff')],
          ['subtle', t('optMotionSubtle')],
          ['standard', t('optMotionStandard')],
          ['ultra', t('optMotionUltra')],
        ], (v) => store.update({ motionLevel: v })),
        renderToggle(t('lblStreamFade'), t('descStreamFade'), cfg.streamFade, (v) => store.update({ streamFade: v })),
        renderSegmented(t('lblRippleMode'), t('descRippleMode'), cfg.rippleMode, [
          ['off', t('optRippleOff')],
          ['subtle', t('optRippleSubtle')],
          ['medium', t('optRippleMedium')],
          ['full', t('optRippleFull')],
        ], (v) => store.update({ rippleMode: v })),
        renderToggle(t('lblPrismRim'), t('descPrismRim'), cfg.prismRim, (v) => store.update({ prismRim: v })),
        renderToggle(t('lblSmoothCaret'), t('descSmoothCaret'), cfg.smoothCaret, (v) => store.update({ smoothCaret: v })),
        renderToggle(t('lblSpringMotion'), t('descSpringMotion'), cfg.springMotion, (v) => store.update({ springMotion: v })),
        renderToggle(t('lblBatterySaver'), t('descBatterySaver'), cfg.batterySaver, (v) => store.update({ batterySaver: v })),
      ]))
    } else if (activeTab === 'workbench') {
      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secWorkbench') }),
        renderToggle(t('lblUnifiedModelPicker'), t('descUnifiedModelPicker'), cfg.unifiedModelPicker, (v) => store.update({ unifiedModelPicker: v })),
        renderSegmented(t('lblOverviewCardMode'), t('descOverviewCardMode'), cfg.overviewCardMode, [
          ['auto', t('optOverviewAuto')],
          ['always', t('optOverviewAlways')],
          ['off', t('optOverviewOff')],
        ], (v) => store.update({ overviewCardMode: v })),
        renderToggle(t('lblContextTools'), t('descContextTools'), cfg.contextTools !== false, (v) => store.update({ contextTools: v })),
        renderToggle(t('lblInlineDiff'), t('descInlineDiff'), cfg.inlineDiff !== false, (v) => store.update({ inlineDiff: v })),
        renderToggle(t('lblOmniPreview'), t('descOmniPreview'), cfg.omniPreview !== false, (v) => store.update({ omniPreview: v })),
        renderToggle(t('lblSideStage'), t('descSideStage'), cfg.sideStage !== false, (v) => store.update({ sideStage: v })),
        renderToggle(t('lblCodexFlow'), t('descCodexFlow'), cfg.codexFlow !== false, (v) => store.update({ codexFlow: v })),
        renderToggle(t('lblSidePanelVtabs'), t('descSidePanelVtabs'), cfg.sidePanelVtabs === true, (v) => store.update({ sidePanelVtabs: v })),
        renderToggle(t('lblPromptHints'), t('descPromptHints'), cfg.promptHints === true, (v) => store.update({ promptHints: v })),
        renderToggle(t('turnOutline'), t('outlineDesc'), cfg.turnOutline, (v) => store.update({ turnOutline: v })),
        renderToggle(t('readingReturn'), t('readingReturnDesc'), cfg.readingReturn, (v) => store.update({ readingReturn: v })),
        renderToggle(t('lblCodeFold'), t('descCodeFold'), cfg.codeFold, (v) => store.update({ codeFold: v })),
        renderToggle(t('lblStudioComposer'), t('descStudioComposer'), cfg.studioComposer, (v) => store.update({ studioComposer: v })),
        renderToggle(t('lblComposerDrafts'), t('descComposerDrafts'), cfg.composerDrafts, (v) => store.update({ composerDrafts: v })),
        renderToggle(t('lblContextGuard'), t('descContextGuard'), cfg.contextGuard, (v) => store.update({ contextGuard: v })),
        renderSegmented(t('lblContextGuardThreshold'), t('descContextGuardThreshold'), String(cfg.contextGuardThreshold),
          [...new Set([75, 85, 90, cfg.contextGuardThreshold])].sort((a, b) => a - b).map(v => [String(v), v + '%']),
          (v) => store.update({ contextGuardThreshold: Number(v) })),
        renderSegmented(t('lblTelemetryOrder'), '', String(cfg.telemetryCardOrder || 'speed,latency,cache'), [
          ['speed,latency,cache', t('optTelemetryOrderSpeed')],
          ['cache,speed,latency', t('optTelemetryOrderCache')],
          ['latency,cache,speed', t('optTelemetryOrderLatency')],
        ], (v) => store.update({ telemetryCardOrder: v })),
        renderToggle(t('lblHideTelemetrySpeed'), t('descHideTelemetry'), cfg.hideTelemetrySpeed, (v) => store.update({ hideTelemetrySpeed: v })),
        renderToggle(t('lblHideTelemetryLatency'), t('descHideTelemetry'), cfg.hideTelemetryLatency, (v) => store.update({ hideTelemetryLatency: v })),
        renderToggle(t('lblHideTelemetryCache'), t('descHideTelemetry'), cfg.hideTelemetryCache, (v) => store.update({ hideTelemetryCache: v })),
        renderToggle(t('lblMiddleAutoscroll'), t('descMiddleAutoscroll'), cfg.middleAutoscroll, (v) => store.update({ middleAutoscroll: v })),
        renderToggle(t('lblStrictInputFocus'), t('descStrictInputFocus'), cfg.strictInputFocus, (v) => store.update({ strictInputFocus: v })),
      ]))
    } else if (activeTab === 'companions') {
      const dshPetActive = Boolean(mascotSvc && typeof mascotSvc.isDshPetPresent === 'function' && mascotSvc.isDshPetPresent())
      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secCompanions') }),
        renderToggle(t('lblVialEnabled'), t('descVialEnabled'), cfg.vialEnabled, (v) => store.update({ vialEnabled: v })),
        renderToggle(t('lblCapsuleSkin'), t('descCapsuleSkin'), cfg.capsuleSkin !== false, (v) => store.update({ capsuleSkin: v })),
        renderSegmented(t('lblVialCeiling'), t('descVialCeiling'), cfg.vialCeilingK, [
          ['128', '128K'],
          ['200', '200K'],
          ['512', '512K'],
        ], (v) => store.update({ vialCeilingK: v })),
        dockEl('div', { className: 'desc', text: dshPetActive ? t('dshPetDetected') : t('dshPetHint') }),
        renderSegmented(t('lblMascot'), t('descMascot'), cfg.mascot, [
          ['off', t('optMascotOff')],
          ['deepy', t('optMascotDeepy')],
          ['crab', t('optMascotCrab')],
          ['quad', t('optMascotQuad')],
        ], (v) => store.update({ mascot: v })),
      ]))
    } else {
      const cgList = dockEl('div', { className: 'cg-list' }, cgReport.entries.length === 0
        ? [dockEl('div', { className: 'desc', text: t('cgEmptyEnv') })]
        : cgReport.entries.map((entry) => dockEl('div', { className: 'cg-row', 'data-sev': entry.severity }, [
          dockEl('div', { className: 'cg-info' }, [
            dockEl('div', { className: 'cg-name', text: entry.name }),
            dockEl('div', { className: 'cg-sub', text: t(entry.statusKey) }),
          ]),
          entry.fixAction
            ? dockEl('button', {
              type: 'button',
              className: 'btn',
              text: t(entry.fixAction.labelKey),
              onClick: () => {
                store.update(entry.fixAction.patch)
                if (conflictSvc && typeof conflictSvc.scan === 'function') conflictSvc.scan()
                setToast(t('cgFixApplied'))
              },
            })
            : dockEl('span', { className: 'cg-badge', text: entry.severity === 'warn' ? t('cgBadgeWarn') : t('cgBadgeOk') }),
        ])))

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secCompat') }),
        dockEl('div', {
          className: 'desc',
          text: `${t('cgSummaryPrefix')} ${cgReport.count} ${t('cgSummaryPlugins')} · ${cgReport.warningCount} ${t('cgSummaryWarns')}`,
        }),
        renderSegmented(t('lblConflictMode'), t('descConflictMode'), cfg.conflictMode || 'smart', [
          ['smart', t('optConflictSmart')],
          ['host-first', t('optConflictHostFirst')],
          ['prism-first', t('optConflictPrismFirst')],
        ], (v) => store.update({ conflictMode: v })),
        cgList,
        dockEl('div', { className: 'actions' }, [
          dockEl('button', {
            type: 'button',
            className: 'btn',
            text: t('btnRescanEnv'),
            onClick: () => {
              if (conflictSvc && typeof conflictSvc.scan === 'function') conflictSvc.scan()
              setToast(t('msgEnvRescanned'))
            },
          }),
          dockEl('button', {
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
      ]))

      const customCssInput = dockEl('textarea', {
        className: 'css-editor',
        spellcheck: 'false',
        placeholder: t('phCustomCss'),
      })
      customCssInput.value = cssDraft ?? uxSvc?.getCustomCss?.() ?? ''
      customCssInput.addEventListener('input', () => { cssDraft = customCssInput.value })

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secConfig') }),
        renderSegmented(t('dockPlace'), '', cfg.studioPlacement || 'center', [
          ['center', t('dockCenter')], ['right', t('dockRight')],
        ], value => store.update({ studioPlacement: value })),
        dockEl('div', { className: 'desc placement-notice' }),
        dockEl('div', { className: 'row' }, [
          dockEl('div', { className: 'lbl', text: t('lblCustomCss') }),
          dockEl('div', { className: 'desc', text: t('descCustomCss') }),
          customCssInput,
          dockEl('div', { className: 'actions' }, [
            dockEl('button', {
              type: 'button',
              className: 'btn',
              text: t('btnApplyCustomCss'),
              onClick: () => {
                if (uxSvc && typeof uxSvc.setCustomCss === 'function') {
                  uxSvc.setCustomCss(customCssInput.value)
                  cssDraft = null
                  setToast(t('msgCustomCssSaved'))
                }
              },
            }),
            dockEl('button', {
              type: 'button',
              className: 'btn',
              text: t('btnClearCustomCss'),
              onClick: () => {
                customCssInput.value = ''
                cssDraft = null
                if (uxSvc && typeof uxSvc.clearCustomCss === 'function') {
                  uxSvc.clearCustomCss()
                  setToast(t('msgCustomCssCleared'))
                }
              },
            }),
          ]),
        ]),
        dockEl('div', { className: 'desc', text: t('shortcutHint') }),
        [cfg.panelShortcut, cfg.toggleShortcut].includes('ctrl+alt+o')
          ? dockEl('div', { className: 'notice', text: t('shortcutHost') }) : null,
        renderShortcutRecorder(t('shortcutPanelLabel'), 'panelShortcut', cfg.panelShortcut, t),
        renderShortcutRecorder(t('shortcutToggleLabel'), 'toggleShortcut', cfg.toggleShortcut, t),
        dockEl('div', { className: 'actions' }, [
          dockEl('button', {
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
          dockEl('button', {
            type: 'button',
            className: 'btn',
            text: t('btnImport'),
            onClick: () => {
              const raw = window.prompt(t('btnImport'), '')
              if (raw === null) return
              try {
                const next = importConfigJson(raw)
                if (prismBindingProblem('panelShortcut', next.panelShortcut, next)) {
                  setToast(t('shortcutConflict'))
                  return
                }
                undoKey = null
                store.replace(next)
                setToast(t('msgImportOk'))
              } catch {
                setToast(t('msgImportErr'))
              }
            },
          }),
          dockEl('button', {
            type: 'button',
            className: 'btn',
            text: t('btnReset'),
            onClick: () => {
              undoKey = null
              store.reset()
              setToast(t('msgResetOk'))
            },
          }),
        ]),
      ]))

      sections.push(dockEl('section', { className: 'group' }, [
        dockEl('div', { className: 'group-title', text: t('secAbout') }),
        dockEl('div', { className: 'notice', text: t('phaseNotice') }),
        dockEl('div', { className: 'notice', text: t('aboutText') }),
        hotReloadSvc && typeof hotReloadSvc.reloadHost === 'function'
          ? dockEl('div', { className: 'actions' }, [
            dockEl('button', {
              type: 'button',
              className: 'btn',
              text: t('btnHotReloadHost'),
              onClick: async (event) => {
                const button = event?.currentTarget
                if (button) button.disabled = true
                setToast(t('msgHotReloadPending'))
                const result = await hotReloadSvc.reloadHost({ refresh: true })
                if (!result?.ok) {
                  if (button) button.disabled = false
                  setToast(t('msgHotReloadUnavailable'))
                } else if (!result.reloaded) {
                  if (button) button.disabled = false
                  setToast(result.pending?.length ? t('msgHotReloadPendingPlugins') : t('msgHotReloadNoRefresh'))
                }
              },
            }),
          ])
          : null,
      ]))
    }

    const bodyEl = dockEl('div', { className: 'body' }, sections)
    const stage = dockEl('div', { className: 'stage' }, [stageHead, searchBar(t), bodyEl])
    const grip = dockEl('div', { className: 'dock-resize', role: 'separator', tabindex: '0', 'aria-label': t('dockSize'),
      'aria-orientation': 'vertical', 'aria-valuemin': '400', 'aria-valuemax': '560' })
    const dock = dockEl('div', { className: 'dock', role: 'dialog', 'aria-label': t('brandTitle'), tabindex: '-1' }, [rail, stage, grip])
    const labels = new Map(index.filter(x => x.tab === activeTab).map(x => [t(x.key), x.key]))
    for (const label of bodyEl.querySelectorAll('.lbl, .group-title')) {
      const id = labels.get(label.textContent)
      if (id) (label.closest('.row, .row-inline, .group') || label).setAttribute('data-setting', id)
    }
    backdrop.appendChild(dock)
    bindPlacement(dock, grip, cfg, t)
    if (!shadow.activeElement) dock.focus({ preventScroll: true })
    const saved = savedScrollByTab[activeTab] || 0
    if (saved > 0) bodyEl.scrollTop = saved
  }

  const open = (tab) => {
    if (!isOpen) returnFocus = document.activeElement
    ensureHost()
    if (tab && DOCK_TABS.some((x) => x.id === tab)) activeTab = tab
    isOpen = true
    render()
  }

  const close = () => {
    const restore = isOpen && document.activeElement === host
    isOpen = false
    cssDraft = null
    statusText = ''
    render()
    if (restore && returnFocus?.isConnected) returnFocus.focus?.({ preventScroll: true })
    returnFocus = null
  }

  const toggle = () => {
    if (isOpen) close()
    else open()
  }

  const onKeyDown = (ev) => {
    if (!isOpen || ev.defaultPrevented || ev.isComposing || ev.keyCode === 229 || ev.repeat || captureCancel) return
    const target = ev.composedPath?.()[0] || ev.target
    if (ev.key === 'Escape') {
      if (backdrop.dataset.side === '1' && !shadow.contains(target)) return
      ev.preventDefault()
      ev.stopPropagation()
      close()
      return
    }
    if (!shadow.contains(target) || ev.altKey || ev.ctrlKey || ev.shiftKey || ev.metaKey ||
        target.closest?.('input,textarea,select,[contenteditable],[role="textbox"]')) return
    if (ev.key !== '/' && !/^[1-6]$/.test(ev.key)) return
    ev.preventDefault()
    ev.stopPropagation()
    if (ev.key === '/') shadow.querySelector('.op-settings-search')?.focus()
    else switchTab(DOCK_TABS[Number(ev.key) - 1].id)
  }

  document.addEventListener('keydown', onKeyDown)
  const unsub = store.subscribe(() => {
    if (!isOpen || writingSlider) return
    if (activeSlider) {
      pendingRenderAfterDrag = true
      return
    }
    render()
  })

  const dispose = () => {
    captureCancel?.()
    stopPlacement?.()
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
