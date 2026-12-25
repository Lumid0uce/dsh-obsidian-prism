# Phased Porting Roadmap (`dsh-obsidian-prism`)

This project brings the visual identity, optical glass surfaces, WebGL2 physical context vial, and motion craftsmanship of **Obsidian Prism** (`RMvdesi/obsidian-prism`, GPL-3.0) to **DeepSeek Harness (DSH `0.2.x` / `0.3.0+`)** through a native, zero-runtime-dependency Cordis Web Bundle plugin.

> **Explicit Scope Exclusions**:
> - The **Periodic Model Picker** (`periodicModelPicker`) is intentionally **not** ported, keeping DSH's model selector clean and lightweight.
> - The legacy bottom **Rainbow Horizon Aura** (`#dsh-prism-aura`) was retired by design for optical restraint.

---

## Phase 1 — Core Optical Skin & Live Control Studio (Done)
- [x] Standard DSH Cordis Web Bundle architecture (`package.json`, `cordis.patch.yml`, `skin.json`, `locale/*.json`, `index.js`, `client.js`)
- [x] Full GPL-3.0-only licensing, `NOTICE`, `THIRD_PARTY_NOTICES.md`, bilingual docs, and in-UI attribution
- [x] Complete **4 optical themes** (`Obsidian Dark`, `Alabaster Warm Dark`, `Daylight Crystal Light`, `Warm Alabaster Light`) + `Follow Host` mode mapped cleanly onto DSH `--dsw-*` tokens
- [x] Smoked obsidian glass popovers/menus, specular highlights, elevation shadows, custom scrollbars, 3 user bubble styles (`Classic` / `Prism Rim` / `Aura Wash`), 5 industrial accents, 3 corner scales, typography & code ligatures, and CJK reading rhythm
- [x] Anti-FOUC host boot attribute sync via `webserver/index-inject`

## Phase 2 — Ambient Atmosphere & Micro-Interaction Choreography (Done)
- [x] **Character Matrix Ripple Canvas**: interactive background glyph wave PDE field (default off) with automatic `0fps` idle sleep
- [x] **Prism Rim Canvas**: single-overlay pointer-proximity iridescent specular border glow on composer, dialogs & menus
- [x] **Smooth Caret & Damped-Spring Controls**: dual `<textarea>` + Lexical `[contenteditable]` fluid optical caret and analytical 4-tier damped-spring WAAPI choreography honoring `prefers-reduced-motion`

## Phase 3 — Wallpaper Studio v2 (Done)
- [x] 12-item local IndexedDB thumbnail library + DSH `0.3.0` anonymous prefix host media route (`/api/dsh-obsidian-prism/wallpapers`) with HTTP `Range` streaming and traversal guards
- [x] Opacity, blur, eye-care scrim, and conversation overlay controls with `0fps` auto-pause on blur/hidden
- [x] **L1 5-Zone Mica Sampler** (`30×17` downsampler computing APCA-safe surface tints) & **`Alt+Shift+W` Admire Mode**

## Phase 4 — Unified Model Selector, Overview Card & WebGL2 Context Vial HUD (Done)
- [x] **Unified Model Selector & 9 Brand-Morphing 120fps Effort Sliders** supporting DSH `0.3.0` `[data-model-menu]` and direct `role="group"` panes, with automatic yield to `dsh-codex-effort-slider`
- [x] **On-Demand Volumetric Overview Card** integrated into DSH's native topbar with edge-slide entrance and DockKit `[data-sidebar-right-open]` auto-yield
- [x] **1:1 Antigravity Compact WebGL2 Context Vial & Session Telemetry HUD** bound to DSH's `[data-composer-dock]` capsule (`Shift+Click` preserves native dialogs), featuring live `sessionStats` TTFT/wall-time/TPS metrics, clickable Avg/Latest cache toggle, `/compact` action, and inline All-Sessions rollup
- [x] **Desktop Pixel Mascots** with `dsh-pet` (`petApi7340`) auto-yield (default off)

## Phase 5 — Obsidian Prism v1.1.0 Craftsmanship, DSH 0.3.0 Parity & Conflict Guard (Done · `v1.0.0-preview.27`)
- [x] **Ch29 Full-Site Native Optical Skin** covering DSH `0.3.0` sidebar rows, `[data-step-process]` / `[data-turn-process]`, `[data-tool]`, `[data-approval-key]`, and code/markdown surfaces
- [x] **Prism Dock v3** two-column Swiss Optical control center (`Ctrl+Alt+O`) with 6 tabs, live Optical Specimen preview, visual swatches, and Custom CSS hot-editor
- [x] **Velvet Stream Choreography** (52ms coalesced `CSS.highlights` 5-level ink fade-in strictly scoped to active streaming nodes) & collapsible long code blocks (`>= 48` lines)
- [x] **Annotation Basket, Conversation Context Menu (`Shift+Right-Click` keeps stock) & 2× HiDPI PNG Share Card Exporter**
- [x] **Session Guards & Comfort**: cross-restart composer drafts, 85% context guard, middle-click autoscroll, strict input focus guard, and low-battery saver
- [x] **Universal Plugin Conflict Guard & DSH `0.3.0` `MainScriptRealm` Hardening**: zero top-level global declarations, seamless coexistence with `dsh-theme-cyrene` (preserving splash, brand, watermark, `♪` note & pink thinking shimmer), `dsh-codex-ui`, `dsh-unlag`, and unknown third-party themes
- [x] **91 Automated Verification Tests (`npm run verify`)**


## Phase 6 — DSH Snapshot and State Compatibility (Done · `v1.0.0-preview.71`)
- [x] Normalize stale session-statistic filters against live facets (`preview.69`)
- [x] Normalize wallpaper duplicate-name detection across whitespace and case (`preview.70`)
- [x] Accept native model snapshot aliases for providers, selection, IDs, names and items (`preview.71`)
- [x] 91 automated unit tests plus preview.69–71 DOM and characterization regression gates

## Phase 7 — Native Preview Coverage, Hot Reload & v1.0.x Hardening (Done · `v1.0.8`)
- [x] Extend Omni preview discovery to safe local text, image, media and PDF/document formats while preserving stock-first DSH ownership, 200 MiB guard, and sensitive-path/URL/traversal blocks.
- [x] Context Vial optional quota windows, persisted model provider filter & grid toggle, resilient stream-fade fallback, Side Stage accessible annotations, and universal coexistence with 12+ DSH marketplace appearance plugins & `dsh-plugin-wallpaper-engine`.
- [x] Page-refresh and `dsh-unlag` host hot-reload safety (`src/client/hot-reload.js`), plus smoked-glass Session Outline with Chromium fallbacks and host dialog override protection.
- [x] Smooth Caret (`#dsh-prism-caret`) ancestor scroll-container clipping, zero duplicate factory-scope function hardening in flat-bundled `client.js`, and 100% zero-dependency `npm run verify` regression suite.
