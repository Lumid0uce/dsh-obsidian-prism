<div align="center">

<img src="./icon.svg" width="96" height="96" alt="Prism Optical for DSH Logo" />

# Prism Optical for DSH (`dsh-obsidian-prism`)

**The complete optical UI & workflow upgrade for DeepSeek Harness (`DSH`)**

[简体中文](./README.md) | **English (Current)**

Classic 4 Palettes × Borealis 4×2 Ceramic Studios · Antigravity 1:1 Topbar & Overview · WebGL2 Context Vial · 9 Brand Effort Sliders · Zero Runtime Dependencies

[**Roadmap**](./docs/ROADMAP.md) · [**Host Compatibility Matrix**](./docs/host-compat/matrix.md) · [**Changelog**](./CHANGELOG.md) · [**Releases**](https://github.com/Lumid0uce/dsh-obsidian-prism/releases) · [**Issues**](https://github.com/Lumid0uce/dsh-obsidian-prism/issues)

<p>
  <a href="https://github.com/Lumid0uce/dsh-obsidian-prism/releases"><img src="https://img.shields.io/github/v/release/Lumid0uce/dsh-obsidian-prism?style=flat-square&color=3186ff&label=Release" alt="Latest Release" /></a>
  <img src="https://img.shields.io/badge/Version-1.2.20-0f172a?style=flat-square" alt="Version 1.2.20" />
  <img src="https://img.shields.io/badge/DSH-0.2.3%2B%20%7C%200.3.x%20%7C%200.4.0--rc.2-1e293b?style=flat-square" alt="DSH Compatibility" />
  <img src="https://img.shields.io/badge/Dependencies-0%20Runtime-10b981?style=flat-square" alt="Zero Runtime Dependencies" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-GPL--3.0-2563eb?style=flat-square" alt="License: GPL-3.0" /></a>
  <a href="./NOTICE"><img src="https://img.shields.io/badge/Attribution-Required%20(NOTICE)-8b5cf6?style=flat-square" alt="Attribution Required" /></a>
</p>

<br />

<picture>
  <source media="(prefers-color-scheme: light)" srcset="./assets/screenshots/hero-light.webp" />
  <source media="(prefers-color-scheme: dark)" srcset="./assets/screenshots/hero-dark.webp" />
  <img src="./assets/screenshots/hero-dark.webp" width="100%" alt="Prism Optical for DSH — Obsidian Dark & Daylight Crystal Showcase" />
</picture>

<p><sub>Automatically switches between Obsidian Dark and Daylight Crystal to match your GitHub color scheme (all workspaces and conversations shown are fictional).</sub></p>

</div>

> **Non-Affiliation & Trademark Disclaimer**
>
> **Prism Optical for DSH (`dsh-obsidian-prism`) is an independent community port inspired by [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism), and is not affiliated with or endorsed by RMvdesi, DeepSeek, or Google LLC.**
> Licensed under **`GPL-3.0-only`** with all upstream attribution and notices preserved in [`NOTICE`](./NOTICE) and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md). Read the full [**5-Dimension Disclaimer & Safety Boundaries**](#disclaimer--safety-boundaries) below before installing.

---

## 01 · Multi-Theme Product Gallery: Classic × Borealis Ceramic Studios

<p align="center">
  <img src="./assets/screenshots/prism-dock-gallery.webp" width="100%" alt="Prism Studio Control Center in Obsidian Dark and Warm Alabaster Light with Theme Gallery" />
</p>

- **Shadow-DOM Isolated Prism Dock v3 Control Center**: Open via `Ctrl+Alt+O` or the top-right **`△`** icon; drag-resizable, `/` search, `1–6` tab shortcuts, shortcut undo, live Optical Specimen preview, Custom CSS hot-editor, conflict diagnostics, and JSON config export/import.
- **100% Local Zero-Network Gallery**: Ships **Classic (4 Built-in Palettes)**, **Borealis (4×2 Kiln-Fired Ceramic Studios)**, and **Follow Host (`host`)** locally with zero remote downloads and automatic DSH dark/light tracking.
- **Deep Third-Party Theme Coexistence**: Automatically detects and harmonizes with `dsh-theme-cyrene`, `@michengai/dsh-codex-ui`, `dsh-plugin-wallpaper-engine`, and unknown community skins via `smart` / `host-first` / `prism-first` modes.

### Classic (4 Built-in Palettes)

<p align="center">
  <img src="./assets/screenshots/palettes.webp" width="100%" alt="Classic four built-in dark and daylight optical themes" />
</p>

| Theme Preset | Config Key | Sidebar | Canvas | Best For |
| :--- | :--- | :--- | :--- | :--- |
| **Obsidian Dark** | `palette: "obsidian"` | `#141418` | `#0B0B0E` | High-contrast cool slate built for long coding sessions |
| **Warm Charcoal** | `palette: "warm"` | `#10100F` | `#141413` | Softer charcoal tones with reduced blue-light glare |
| **Daylight Crystal** | `lightPreset: "crystal"` | `#E8EEF6` | `#F4F7FB` | Crisp slate-blue sidebar with a bright workspace canvas |
| **Warm Alabaster** | `lightPreset: "alabaster"` | `#EBE6DC` | `#F6F4EE` | Paper-tinted daylight canvas that stays calm and readable |

### Borealis (4×2 Local Ceramic Studios)

<p align="center">
  <img src="./assets/screenshots/borealis-showcase.webp" width="100%" alt="Borealis 4x2 local ceramic studios across dark and daylight polarities" />
</p>

| Ceramic Studio | Config Key | Glaze Accent | Polarity | Feel |
| :--- | :--- | :--- | :--- | :--- |
| **Terracotta** | `borealisStudio: "terracotta"` | `#D97B5C` / `#C05A3A` | Dark + Light | Warm matte clay ceramic with gentle low-blue warmth |
| **Porcelain** | `borealisStudio: "porcelain"` | `#5DA9B4` / `#2D7D88` | Dark + Light | Serene celadon-slate ceramic glaze |
| **Lilac Mint** | `borealisStudio: "lilac_mint"` | `#A894D6` / `#7357B8` | Dark + Light | Muted lilac mist and soft mint pastel glaze |
| **Deep Night** | `borealisStudio: "deep_night"` | `#7CA4E8` / `#3B63B8` | Dark + Light | Calm deep-indigo matte midnight ceramic |

---

## 02 · Antigravity 1:1 Home Usage Dashboard, Topbar, Overview & Clean Review Flow

<p align="center">
  <img src="./assets/screenshots/codex-flow-diff.webp" width="100%" alt="Antigravity 1:1 Overview card, chat file chips, inline diff and frosted context menu" />
</p>

- **Antigravity 1:1 Home Usage Dashboard**: Brings Antigravity's Hero geometry to DSH's blank new-conversation screen via pure scoped CSS (headline top-center, frosted usage studio card centered below, workspace + composer pinned bottom-center, zero React DOM mutations). Aggregates 100% local DSH sessions & workspaces into **Overview** (3×2 KPIs, main vs subagent share, 24-week contribution heatmap, book equivalent), **Models**, and **Projects** rankings, with a persistent single-line collapsed summary pill, **Total | Billed** & **All | 30d | 7d** filters, and an expanded **`⤢` 36-week modal** with JSON/CSV export (`Antigravity / Above Hero / Off` in Prism Dock → Workbench).
- **Unified Always-Visible Top-Right Bar**: Keeps every native DSH and third-party utility button directly visible (zero hidden overflow) in a clean `28×28` / `7px` rounded-square `14px`-stroke rhythm, with grouped **`[≡]` Overview · `☾/☀` Native Light/Dark (`theme.setTheme`) · `△` Prism Dock · `[◨]` Right Sidebar** on the right.
- **Antigravity 1:1 Overview Card**: Calm frosted DSH Layer-1 surface (auto-yielding blur to external glass engines and harmonizing with Cyrene across every palette) featuring **Review / Files / Terminal / Browser (wired to DSH `0.4.0`'s built-in `browser` sidebar tab) / Plugins `>`**, auto-hiding empty (`0`) sections, auto-expanding active **Subagents / Background Tasks / Artifacts**, and stacking neatly beneath DSH's native `[data-session-panel]` when both are open.
- **Distraction-Free Conversation & Review Flow**:
  - **CodexFlow & Inline Diff**: Calm grouped step timelines, read-only non-Git inline Diff previews, Better Sidebar native preview, and on-demand Git Diff.
  - **Stable Code Folding & Clipped Smooth Caret**: Completed code blocks (`>= 48` lines) fold cleanly inside native inline banners; fluid optical caret clips strictly to scrolling ancestor bounds.
  - **Velvet Stream & Session Guards**: `CSS.highlights` 5-level ink fade-in inside active streaming blocks, cross-restart draft persistence, dynamically anchored context `/compact` guard above tall composers, and smooth middle-mouse autoscroll.

---

## 03 · 1:1 WebGL2 Physical Context Vial & 9 Brand 120fps Effort Sliders

<p align="center">
  <img src="./assets/screenshots/optics.webp" width="100%" alt="WebGL2 Physical Context Vial HUD & Unified Model Picker with DeepSeek-V4.1-Flash Max and Gemini 3 Pro Max sliders" />
</p>

- **Native Bottom Dock Integration (`[data-composer-dock]`)**: Frames DSH's bottom stats bar in smoked glass; left-click any pill for Prism's adaptive frosted-glass HUD synced live to your global wallpaper & theme palette (`Shift+Click` opens DSH's native popover).
  - **Full-Height WebGL2 `#version 300 es` Vial**: `94×204` borosilicate glass tube, 3D meniscus, 3-octave FBM ionized plasma, 24-node shallow-water wave simulation + gravity pendulum, rising bubbles/droplets, interactive click-splash & drag-to-slosh, `0fps` idle sleep, and Canvas 2D fallback.
  - **Compact Swiss Dashboard**: One-click **`✦ Compact` (`/compact`)**, 3-segment context breakdown (`System / Messages / Tools` + 85% capacity & personal markers), **Speed / Live TTFT Latency / Avg-or-Latest Cache Hit** strip, plus **`[ Session | All ]`** cross-session analytics and JSON / CSV export.
- **Unified Model Selector & 9 Brand Effort Sliders**:
  - Native DSH `0.3.x / 0.4.0` `[data-model-menu]` support (yielding initial/missing selections to native DSH), multi-token search, horizontal wheel-scroll provider pills, brand SVG icons, and **`effortMemoryMap` cross-restart per-model reasoning effort persistence**.
  - Switch between the list and the **periodic model grid**. The picker remembers your last layout.
  - 9 GPU-composited brand sliders (**Gemini**, **Claude**, **DeepSeek**, **Xiaomi / MiMo**, **Qwen**, **OpenAI / GPT**, **Kimi**, **GLM / Zhipu**, **Other Models**) with automatic yield to `dsh-codex-effort-slider`.

---

## 04 · Wallpaper Studio v2, Pixel Companions, Annotation Share Cards & Zero-Leak Foundation

<p align="center">
  <img src="./assets/screenshots/companions.webp" width="100%" alt="Wallpaper Studio v2 procedural world, Visual DNA gallery plaque, and Pixel Companions squad" />
</p>

- **Wallpaper Studio v2 (5-Zone Mica & `Alt+Shift+W` Admire Mode)**: Static (`JPG / PNG / WebP / GIF / AVIF`) & video (`MP4 / WebM`) wallpapers with a 12-item IndexedDB thumbnail library and host-authenticated HTTP `Range` route; `30×17` 5-Zone Mica tinting with live Light/Dark resampling, `0fps` blur pause, and `dsh-plugin-wallpaper-engine` auto-yield.
- **Adaptive wallpaper colors**: Preview four colors sampled from your wallpaper in Prism Dock → **Wallpaper**. Pick a swatch on the home screen plaque to apply one accent to the sidebar, composer, and overview card. Choose Auto, Editorial, Focus, or Immersive mode.
- **Conversation Ambient Aura**: The glow below the composer changes as you send a message, receive a response, or wait for approval. `v1.2.10` restores the glow in new chats and after switching sessions, and fixes excess space between the workspace selector and composer when mascots are enabled.
- **Annotation Basket, Context Menu & 2× HiDPI Share Card**: Highlight text to collect numbered (`①②③`) notes into the floating basket (auto-avoiding right sidebars & desktop pets); right-click turns/code blocks (`Shift+Right-Click` keeps stock menu) to copy, quote, or export pure Canvas 2D **2× HiDPI PNG Share Cards** (Obsidian / Alabaster / Porcelain).
- **Omni Preview & Zero-Leak Runtime**: Omni v2 native local file preview (yields `> 200 MiB`, blocks URLs/traversal/secrets); on-demand DOM observers/timers, low-battery saver, and an isolated-VM **repeated mount → toggle → dispose zero-leak stress gate**.

---

<details>
<summary><strong>Technical details: Cordis Web Bundle, DSH 0.4.0 contracts, security & tests (click to expand)</strong></summary>

- **Standard DSH Cordis Web Bundle**: Deterministic zero-dep `scripts/build.mjs` compiles `src/` + stylesheets into `index.js` (host) and `client.js` (`window.__ModuleLoader__.load(...)`) with zero top-level globals for DSH `0.3.x / 0.4.0` `MainScriptRealm` & `dsh-unlag` hot-reload safety.
- **Audited DSH `0.4.0-rc.2` Parity**: See [**Host Compatibility Matrix (`docs/host-compat/matrix.md`)**](./docs/host-compat/matrix.md) covering `engines.dsh` (`>=0.2.3`) prerelease semver checks, authenticated `webServer.register({ kind: 'prefix', auth: 'required' })`, `webserver/index-inject`, `[data-model-menu]`, `[data-selection-action-bar]`, `[data-global-panel]`, `[data-queue-dock]`, `[data-session-panel]` 2px gutter preservation & bottom aura compensation, `[data-chat-flow-kind="user"]`, `--dsw-font-family` / `--ds-font-family-code` sync, `sidebarRight.openTab('browser')`, and `theme.setTheme('light'|'dark')`.
- **Security & Zero-Leak Gates**: Strict allowlist + `lstatSync` no-symlink + traversal-checked wallpaper streaming with stream cleanup on close; zero `innerHTML`, zero undefined `--op-*` variables, zero `:has()`, explicit `corner-shape: round !important;` circular guards, and zero-dependency tests covering repeated mount and teardown.

</details>

---

## Quick Start

### Option A: Install from GitHub Release Tarball (Recommended)

The command below installs [v1.2.20](https://github.com/Lumid0uce/dsh-obsidian-prism/releases/tag/v1.2.20). You can also paste the `.tgz` URL into the DSH Desktop plugin manager. Option B tracks `main`, which may differ from this release.

```bash
dsh plugin --profile desktop add https://github.com/Lumid0uce/dsh-obsidian-prism/releases/download/v1.2.20/dsh-obsidian-prism-1.2.20.tgz
```

### Option B: Install from GitHub `main` or Local Checkout

Requires **Node.js >= 20** (zero external runtime npm packages):

```bash
# Install directly from GitHub
dsh plugin --profile desktop add github:Lumid0uce/dsh-obsidian-prism

# Or clone, build/verify, and link locally
git clone https://github.com/Lumid0uce/dsh-obsidian-prism.git
cd dsh-obsidian-prism
npm run verify
dsh plugin --profile desktop add "$(pwd)"
```

Press `Ctrl+R` in DSH to hot-reload client changes; use **Prism Dock → System → Hot-reload DSH plugins** (or `dsh-unlag`) to reload host Cordis routes.

---

## Shortcuts

- **`Ctrl + Alt + O`**: Toggle **Prism Dock v3 Control Center** (or click top-right **`△`**)
- **`Ctrl + Alt + Shift + X`**: Lossless master toggle (non-colliding with Cyrene's `Ctrl + Alt + X`; `?prism=off` URL escape hatch also supported)
- **`Alt + Shift + L`**: Open the conversation outline outside the editor. Use `Alt + ↑ / ↓` to jump between loaded turns.
- **`Alt + Shift + E`**: Rewrite the draft inline using AI by default. Press Esc to cancel or undo after completion. This never posts a chat message.
- **`Alt + Shift + W`**: Toggle **Wallpaper Admire Mode** (`Esc` or click to exit)
- **`Shift + Click` on bottom telemetry dock**: Open DSH's native stats/context popover
- **`Shift + Right-Click` in conversation**: Open stock browser/host context menu

---

## FAQ & DSH Compatibility

- **What does prompt rewriting send to the model?**
  AI is the default. Saved local template preferences are preserved. In AI mode, only clicking ✦ or pressing the shortcut sends the draft to the selected model. Charges may apply. Context can include recent messages, the workspace name and relative paths of recently edited files. Set context turns to Off to send only the draft.
  Right-click ✦ to choose a preset, turn AI off or open model settings. The full rewrite streams in the composer and replaces the draft only after completion. Esc, editing or a broken stream preserves your input. Connection failures use local templates unless you disable fallback. After changing the custom API endpoint or protocol, enter a new key if needed. Saving with a blank field clears the old key.

- **Which DSH versions are supported?**
  Verified on **`DSH 0.4.0-rc.2`**, **`0.4.0-rc.1`**, **`0.3.x`**, and **`0.2.3+`**. See [**`docs/host-compat/matrix.md`**](./docs/host-compat/matrix.md).
- **Does it conflict with `dsh-theme-cyrene`, `dsh-plugin-wallpaper-engine`, or `@michengai/dsh-codex-ui`?**
  No. The built-in Conflict Guard (`smart` mode) preserves Cyrene's splash/watermark/pink shimmer and harmonizes overlays, yields wallpapers & Mica to Wallpaper Engine, yields double blur to Codex UI, yields effort slider ownership to `dsh-codex-effort-slider`, and shifts overlays clear of `dsh-pet`.
- **How do I restore stock DSH instantly?**
  Press **`Ctrl + Alt + Shift + X`** or open with `?prism=off` for instant lossless teardown; uninstalling leaves zero host modifications.

<details>
<summary><strong>CLI Commands & Repository Layout (Click to expand)</strong></summary>

```bash
npm run build      # Compile zero-dep index.js and client.js from src/
npm test           # Run tests, including DOM cases when dev dependencies are installed
npm run verify     # Run npm run build followed by npm test
npm run test:dom   # Optional DOM tests; run npm install first for jsdom
npm pack           # Create distributable .tgz plugin tarball
```

```text
dsh-obsidian-prism/
├── package.json / cordis.patch.yml / skin.json  # DSH Cordis Web Bundle manifest
├── index.js / client.js                         # Zero-dep built host & browser entries
├── icon.svg / locale/*.json                     # Vector icon & host locale strings
├── LICENSE / NOTICE / THIRD_PARTY_NOTICES.md    # GPL-3.0 license & upstream notices
├── README.md / README.en.md / CHANGELOG.md      # Bilingual docs & changelog
├── docs/                                        # ROADMAP.md, host-compat/matrix.md
├── scripts/build.mjs                            # Deterministic zero-dep bundler
├── src/                                         # host/, shared/, client/ (styles/ & features/)
└── test/                                        # Contract, security, compatibility, cleanup and DOM tests
```

</details>

---

## License, Derivative Rules & Upstream Credits

### 1. License & Mandatory Attribution (`GPL-3.0-only` + `NOTICE`)
Licensed under **[GNU General Public License v3.0 (`GPL-3.0-only`)](./LICENSE)** with mandatory Section 7 attribution terms in **[`NOTICE`](./NOTICE)**.

Any fork, modification, or redistribution must:
1. Keep derivatives under **`GPL-3.0`** with full corresponding source code disclosed.
2. Preserve [`LICENSE`](./LICENSE), [`NOTICE`](./NOTICE), and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) and retain visible credit linking back to upstream [`RMvdesi/obsidian-prism`](https://github.com/RMvdesi/obsidian-prism).
3. Clearly mark modifications and never distribute modified forks as official upstream releases.

#### Downstream Attribution Snippet
```markdown
> Built upon [Prism Optical for DSH](https://github.com/Lumid0uce/dsh-obsidian-prism) and upstream [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism) by [@RMvdesi](https://github.com/RMvdesi), licensed under [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.html). Upstream notices are preserved in `NOTICE` and `THIRD_PARTY_NOTICES.md`.
```

#### Citation (`BibTeX`)

For machine-readable citation metadata, see [`CITATION.cff`](./CITATION.cff).

```bibtex
@software{dsh_obsidian_prism_2026,
  author       = {Lumid0uce and RMvdesi (Upstream)},
  title        = {{Prism Optical for DSH: Community GPL-3.0 Port of Obsidian Prism for DeepSeek Harness}},
  year         = {2026},
  version      = {1.2.20},
  license      = {GPL-3.0-only},
  url          = {https://github.com/Lumid0uce/dsh-obsidian-prism/releases/tag/v1.2.20}
}
```

### 2. Upstream Open-Source Credits
- **[RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism)** (`GPL-3.0-only`) — Core optical design system, Classic & Borealis aesthetics, WebGL2 context vial, Prism Dock, and workflow concepts.
- **[0DNANCY/agy-claude-style](https://github.com/0DNANCY/agy-claude-style)** (`MIT`), **[ATtacK030130/antigrative-dashboard](https://github.com/ATtacK030130/antigrative-dashboard)** (`MIT`), **[LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider](https://github.com/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider)** (`MIT`), **[Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)**, and **[wp3171216237/dsh-TUI](https://github.com/wp3171216237/dsh-TUI)** (`MIT`) — full copyright & permission notices preserved in [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

---

## Disclaimer & Safety Boundaries

1. **Non-Affiliation & Trademark Boundary**: Independent `GPL-3.0-only` community port; no affiliation with, sponsorship by, or endorsement from **RMvdesi**, **DeepSeek**, or **Google LLC**.
2. **`"AS IS"` No Warranty & Host Updates**: Provided `"AS IS"` without warranty under [`GPL-3.0-only`](./LICENSE) Sections 15–16; upstream DSH updates may temporarily alter UI/DOM hooks until adapted.
3. **Pure-UI & Workbench Boundary**: Strictly a frontend UI and read-only workbench enhancement — **zero `app.asar` patching, zero credential/API-key harvesting, zero API proxying, and zero account/risk-control interference**.
4. **Backups & Official Integrity**: Export your Prism config JSON before major upgrades and install only from official [**Releases**](https://github.com/Lumid0uce/dsh-obsidian-prism/releases) or audited source.
5. **Custom Assets Responsibility**: Users bear sole responsibility for copyright and licensing compliance of any custom CSS, fonts, images, or video wallpapers they import.
