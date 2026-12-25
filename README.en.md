# Prism Optical for DSH (`dsh-obsidian-prism`)

**Optical UI, WebGL2 Physical Context Vial & Motion Suite for DeepSeek Harness (DSH `0.2.x` / `0.3.0+`) — Community GPL-3.0 Port Inspired by Obsidian Prism**

[简体中文](./README.md) | English (Current) | [Phased Roadmap](./docs/ROADMAP.md) | [Changelog](./CHANGELOG.md)

> **License & Non-Affiliation Notice**
> This repository is an independent community port bringing the optical design language of [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) to **DeepSeek Harness (DSH)**. It is licensed under **GNU GPL-3.0-only** and preserves all upstream attribution and notices (see [`NOTICE`](./NOTICE) and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)). It is not an official release of RMvdesi and is not affiliated with or endorsed by RMvdesi, DeepSeek, or Google LLC.

---

**.36 Native preview and inline Diff**: In Overview → Artifacts → View all, open files with known paths through Better Sidebar. Only clicking Open native Diff requests Git status. A matching change opens in the native Diff tab, preferring unstaged edits and supporting staged-only and untracked files. Without a match the list stays open; unavailable actions are hidden.

**.37 Model menu**: DSH handles the initial selection and missing models. The unified picker can return on the next opening after a valid selection. A failed mount or fully clipped list falls back to the native menu without changing preferences.

**.69 Session statistic filters**: Normalize stale or removed values against the live facets so the filter list cannot become empty or stuck.

**.70 Wallpaper duplicate names**: Compare wallpaper names after trimming and case folding, preventing duplicate entries that differ only by whitespace or capitalization.

**.71 Model snapshot aliases**: Accept DSH `providers` / `selection` snapshots and `provider`/`model` ID and name aliases, keeping the picker usable across native snapshot shapes.

**.110 Omni file preview v2**: Offer the DSH native preview action for explicit local text, image, audio/video, and PDF/document links. Reuse host-provided size/MIME metadata without reading files; yield files over 200 MiB to the host while retaining sensitive-path, URL, and traversal guards.

**.111 Theme Gallery**: Add local descriptions, light/dark mode tags, accessible titles, and two-line preview cards for the four built-in themes; no remote theme or DLC download.

**`v1.0.0` – `v1.0.8` Stable Release & Hardening**: Adds optional Context Vial quota windows, persisted model provider filter and grid layout preferences, resilient stream-fade fallback, page-refresh & `dsh-unlag` hot-reload safety (`hot-reload.js`), smoked-glass Session Outline with embedded Chromium fallbacks and host dialog override protection, Smooth Caret ancestor scroll-container clipping, universal coexistence with 12+ appearance plugins & `dsh-plugin-wallpaper-engine`, and a 100% zero-dependency `npm run verify` gate.

## Complete Feature Suite (`v1.0.8`)

### 1. Four Optical Themes, Full-Site Ch29 Skin & Prism Dock v3
- **Four Auto-Adaptive Optical Themes**: **Obsidian Dark**, **Alabaster Warm Dark**, **Daylight Crystal Light**, and **Warm Alabaster Light**, plus a **Follow Host (`host`)** palette mode for effortless coexistence with other themes.
- **Full-Site Native DSH `0.3.0` Optical Skin**: Restraint-first smoked glass styling on DSH semantic surfaces (`[data-sidebar-list-area] [data-row-key]` active blades, `[data-step-process]` / `[data-turn-process]` thinking cards, `[data-tool]` call cards, `[data-approval-key]` permission cards, code blocks, tables, and micro-icon transitions), plus 5 industrial accent tones, 3 corner scales, 3 user message bubble styles (`Classic` / `Prism Rim` / `Aura Wash`), custom typography & code ligatures, and CJK reading rhythm.
- **Prism Dock v3 Two-Column Control Center (`Ctrl+Alt+O`)**: Shadow-DOM isolated Swiss optical workspace with 6 tabs (`Appearance` / `Wallpaper Studio` / `Motion & Glow` / `Workbench` / `Pets & Telemetry` / `System & Compat`), live Optical Specimen preview card, visual palette cards, accent dots, Custom CSS hot-editor, conflict diagnostics, and JSON config export/import.

### 2. 1:1 Antigravity WebGL2 Context Vial & Compact Telemetry HUD
- **Native Bottom Dock Integration (`[data-composer-dock]`)**: Frames DSH's bottom stats strip in a smoked-glass capsule; left-clicking any pill opens Prism's unified compact HUD (`Shift+Click` opens DSH's native dialog).
- **Full-Height WebGL2 `#version 300 es` Physical Water Vial**: `94×204` borosilicate/obsidian glass cylinder with 3D meniscus, 3-octave FBM ionized plasma, 24-node damped shallow-water waves + gravity pendulum, rising bubbles/droplets, dynamic laser token scale ruler, interactive click-splash & drag-to-slosh, `0fps` idle sleep, and automatic Canvas 2D fallback.
- **Compact Swiss Dashboard**:
  - Single-row header (`Context Window` + Vial/Bar icon toggle + one-click `✦ Compact` `/compact` action).
  - Active model indicator + 3-segment context breakdown bar (`System / Messages / Tools`) with separate fixed 85% capacity and user reminder markers & hover layer highlight inside the vial.
  - **3-Column Horizontal Metric Strip**: **Speed** (`tok/s` + turns/steps), **Latency** (live DSH `0.3.0` `sessionStats` TTFT + LLM/Tool wall times), and **Cache** (clickable `Avg / Latest` toggle).
  - Bottom **Session Usage** dual gradient progress bars (`Cache Hit` / `Window`) + inline **`[ Session | All ]`** switch for cross-session analytics (`All / 30d / 7d / Today`) and one-click session jump.

### 3. Unified Model Selector & 9 Brand-Morphing 120fps Effort Sliders
- Single-layer smoked-glass selector supporting DSH `0.3.0` CSS-anchored `[data-model-menu]` and direct `role="group"` empty-model panes, with live multi-token search, horizontal wheel-scroll provider filter pills, brand SVG icons, and viewport clamping.
- **9 Brand-Specific Reasoning Effort Sliders** (model-name-first detection across relay/proxy providers, 1:1 GPU opposing-translate drag clipping): **Gemini**, **Claude**, **DeepSeek**, **Xiaomi / MiMo**, **Qwen**, **OpenAI / GPT**, **Kimi**, **GLM / Zhipu**, and **Other Models**; automatically yields to `dsh-codex-effort-slider`.

### 4. On-Demand Volumetric Overview Card
- Right-top floating card (`auto` / `always` / `off`) with edge-slide entrance, volumetric highlight, native topbar toggle integration, and automatic yield when DSH `0.3.0` DockKit right sidebar (`[data-sidebar-right-open]`) opens or on narrow windows.

### 5. Wallpaper Studio v2 (5-Zone Mica, 12-Item Library & Admire Mode)
- Local static (`JPG / PNG / WebP / GIF / AVIF`) & video (`MP4 / WebM`) wallpaper support with a **12-item IndexedDB thumbnail library** and DSH `0.3.0` anonymous prefix host media route (`/api/dsh-obsidian-prism/wallpapers`, HTTP `Range` streaming + traversal guards).
- **L1 5-Zone Mica Sampler** (`30×17` downsampler computing APCA-safe sidebar/composer/accent tints), `0fps` auto-pause on blur/hidden, and **`Alt+Shift+W` Admire Mode** (`Esc` or click to exit).

### 6. Annotation Basket, Conversation Context Menu & 2× HiDPI Share Card
- Highlight text inside any turn to add numbered (`①②③`) notes to the floating **Annotation Basket** and inject consolidated revision prompts into DSH's composer in 1 click, or quick-quote directly.
- Right-click any turn/bubble/code block (`Shift+Right-Click` keeps stock menu) for Copy Selection / Copy Code / Copy Full Message / Annotate / Quick Quote / **Export 2× HiDPI PNG Share Card** (Obsidian, Alabaster, and Porcelain themes via pure Canvas 2D).

### 7. Velvet Stream Choreography, Session Guards & Universal Conflict Guard
- **Velvet Stream & Reading**: 52ms coalesced `CSS.highlights` 5-level ink feathering strictly scoped inside active `[data-streaming]` / `[data-chat-running]` regions, smooth `[data-step-process-body]` reveal, and collapsible long code blocks (`>= 48` lines).
- **Guards & Comfort**: Cross-restart per-session composer drafts, configurable (default 85%) context `/compact` reminder, middle-click smooth autoscroll, strict input focus guard, low-battery saver (wallpaper video, ripple and mascots pause together and resume on charge), and `dsh-pet` (`petApi7340`) auto-yielding pixel mascots (default off).
- **Universal Plugin Coexistence**: Zero top-level global script declarations (DSH `0.3.0` `MainScriptRealm` & `dsh-unlag` reload safe); automatic detection and smart coexistence with `dsh-theme-cyrene` (preserving Cyrene's splash, brand mark, watermark, `♪` note & pink thinking shimmer, with non-colliding `Ctrl+Alt+Shift+X`), `@michengai/dsh-codex-ui`, `dsh-codex-effort-slider`, `dsh-pet`, `dsh-better-sidebar`, `dsh-motion`, `dsh-unlag`, `dsh-context`, and unknown third-party themes.

> **Scope & Restraint Notes**: The Periodic Model Picker is intentionally excluded by design, and the legacy bottom rainbow horizon glow has been permanently removed. Zero external runtime dependencies, zero `:has()`, zero raw HTML injection, and 100% lossless teardown under `html[data-dsh-prism="on"]`.

---

## Build, Test & Install

```bash
# Requires Node.js >= 20 — builds host/client bundles and runs the unit suite
npm run verify

# Install directly from GitHub into your DSH desktop profile
dsh plugin --profile desktop add github:Lumid0uce/dsh-obsidian-prism

# Or install a local checkout
dsh plugin --profile desktop add <path-to>/dsh-obsidian-prism
```

After changing the local source, refresh the DSH page (`Ctrl+R`) to rebuild the full Prism client
without restarting DSH; Prism asks the host to replace running plugins before refreshing. The client tears down its page listeners and surfaces on `pagehide`, then
re-mounts every Prism module in the new document. For host-side Cordis routes or bundle replacement,
open Prism Dock → **System** → **Hot-reload DSH plugins** (or press the `dsh-unlag` reload button); if
the host reports pending plugins, those plugins still require reopening the app.

---

## Shortcuts

- **`Ctrl + Alt + O`**: Toggle **Prism Dock v3 Control Center**
- **`Ctrl + Alt + Shift + X`**: Lossless master toggle (avoids colliding with Cyrene's `Ctrl + Alt + X`; `?prism=off` URL escape hatch also supported)
- **`Alt + Shift + W`**: Toggle **Wallpaper Admire Mode** (`Esc` to exit)
- **`Shift + Click` on bottom telemetry dock**: Open DSH's native stats/context popover
- **`Shift + Right-Click` in conversation**: Open stock browser/host context menu

---

## License

Licensed under **GNU General Public License v3.0 (`GPL-3.0-only`)**. See [`LICENSE`](./LICENSE), [`NOTICE`](./NOTICE), and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

- preview.115: Context Vial quota layer (optional five-hour/weekly windows, fail-open).

- preview.115: tone-aware inline Diff and transient Omni preview feedback.

- preview.115: Side Stage line annotations and safe panel discovery.

- Preview.115: local persistence for the existing Periodic Model Grid preference.
