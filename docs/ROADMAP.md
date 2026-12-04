# Phased Porting Roadmap (`dsh-obsidian-prism`)

This project brings the visual identity, optical glass surfaces, and motion craftsmanship of **Obsidian Prism** (`RMvdesi/obsidian-prism`, GPL-3.0) to **DeepSeek Harness (DSH)** through a native, zero-runtime-dependency Cordis Web Bundle plugin.

> **Explicit Scope Exclusion**: The **Periodic Model Picker** (`periodicModelPicker`) is intentionally **not** ported in this project, keeping DSH's native model picker clean and lightweight.

---

## Phase 1 — Core Optical Skin & Live Control Studio (`v0.1.0`, Done)
- [x] Standard DSH Cordis Web Bundle architecture (`package.json`, `cordis.patch.yml`, `skin.json`, `locale/*.json`, `index.js`, `client.js`)
- [x] Full GPL-3.0-only licensing, `NOTICE`, `THIRD_PARTY_NOTICES.md`, bilingual docs, and in-UI attribution
- [x] Complete **4 optical themes** mapped cleanly onto DSH `--dsw-*` tokens with automatic dark/light switching (`body[data-ds-dark-theme]`):
  - **Obsidian 深空** (`obsidian` dark)
  - **Alabaster 暖岩** (`warm` dark)
  - **白昼冷晶** (`obsidian` + `crystal` light)
  - **暖白画册** (`warm` or `obsidian` + `alabaster` light)
- [x] Smoked obsidian glass popovers/menus, specular highlights, elevation shadows, custom scrollbars, selection tint, and CJK reading rhythm
- [x] **5 industrial accent tones** (`follow` / `cobalt` / `iris` / `amber` / `mono`) + **3 corner styles** (`sharp` / `balanced` / `soft`) + chat/code font stacks & code ligatures toggle
- [x] Pure-GPU bottom **Dark Aura** layer (`prism` 极夜琉纱 / `neon` 幽邃光晕) with intensity (`subtle` / `balanced` / `vivid`) and ambient multiplier (`0%` / `35%` / `70%` / `100%`)
- [x] Native DSH `settings.general.item` controls + Shadow-DOM **Prism Optical Studio** drawer (`Ctrl+Alt+O`), quick toggle (`Ctrl+Alt+X`), JSON config export/import, and instant lossless teardown
- [x] Anti-FOUC host boot style injection via `webserver/index-inject`

## Phase 2 — Ambient Atmosphere & Micro-Interaction Choreography (`v0.2.0`, Done)
- [x] **Character Matrix Ripple Canvas**: interactive background glyph wave PDE field with pointer ripples, spectral prism tinting, and automatic `0fps` idle sleep
- [x] **Prism Rim Canvas**: single-overlay pointer-proximity iridescent specular border glow on composer, dialogs & menus with `1.6s` idle shrink and zero React DOM mutation
- [x] **Smooth Caret & Damped-Spring Controls**: dual `<textarea>` + `[contenteditable]` fluid optical caret and analytical 4-tier damped-spring WAAPI choreography honoring `prefers-reduced-motion`

## Phase 3 — Custom Static & Video Wallpaper (`v1.0.0`, Done)
- [x] Local IndexedDB persistence + optional host `webServer` read-only media route serving images (`JPG/PNG/WebP/GIF/AVIF`) and videos (`MP4/WebM`) with HTTP `Range` streaming and traversal guards
- [x] Opacity (`10%..100%`), blur (`0..24px`), eye-care scrim (`0%..85%`), and conversation overlay (`0%..100%`) sliders
- [x] Automatic `0fps` video pause when tab/window is hidden or blurred, auto-yield of ripple canvas when wallpaper is active

## Phase 4 — Desktop Pixel Mascots & Shallow-Water Context Vial (`v1.0.0`, Done)
- [x] **Pixel Mascot Rig**: composer-docked `16×10` pixel companions (`off` / `deepy` / `crab` dual / `quad` Deepy+Crab+Cat+Dragon) synced to DSH idle / typing / thinking / sleeping states with interactive click-hop
- [x] **Shallow-Water Context Vial**: 24-node damped shallow-water liquid simulation + gravity pendulum + rising micro-bubbles visualizing live DSH session context fill (`128K` / `200K` / `512K`)

## Phase 5 — Workbench & Reading Enhancements (`v1.0.0`, Done)
- [x] Streaming 5-level ink fade-in (`CSS.highlights` observing `childList` only, with graceful fallback)
- [x] Sticky code-block toggle & manual collapse/expand for long code blocks (`>= 48` lines)
- [x] Minimalist Studio composer framing polish & automated contract/physics test suite (`npm run verify`)
