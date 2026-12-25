# Changelog

All notable changes to dsh-obsidian-prism will be documented in this file.

## [1.0.8] - 2026-12-25 (Smooth caret scroll clipping, flat-bundle hardening & zero-dep test suite)

- **Smooth Caret (`#dsh-prism-caret`)**: Intersect caret bounds with all scrolling/clipping ancestor containers (`overflow` / `contain`) and the viewport in `src/client/features/smooth-caret.js` so the fixed-position caret never floats outside a scrollable Lexical composer or `<textarea>` when long text is scrolled out of view; trim partial-edge height cleanly and watch the nearest clipping ancestor via `ResizeObserver`.
- **Flat-Bundle Hardening**: Resolved 3 factory-scope helper function collisions (`str`, `attr`, `getService`) between `src/client/features/non-git-diff.js` and `src/client/features/omni-preview.js` in built `client.js`, and added a build-output regression gate enforcing zero duplicate factory-scope functions.
- **Zero-Dependency Test Suite**: Moved the JSDOM-only battery script to `test/preview35-battery-dom.mjs`, added zero-dep unit tests for custom `contextGuardThreshold` / `evaluateBatterySaving` boundaries and smooth-caret ancestor scroll clipping, fixed Windows CRLF regex matching in `preview108-wallpaper-engine-adapter.test.mjs`, and aligned `horizon-overview.test.mjs` with auto-collapsed Overview mode.

## [1.0.7] - 2026-12-22 (Session Outline host override)

- Raise only the Prism Session Outline surface declarations so DSH host dialog rules cannot erase the optical border, glass fill, rim, and row layers.

## [1.0.6] - 2026-12-22 (Session Outline Chromium fallback)

- Add non-color-mix() rgba/gradient fallbacks so the Prism outline glass surface remains visible in embedded DSH Chromium builds.
- Preserve the existing optical theme override when color-mix() is available.

## [1.0.5] - 2026-12-22 (Prism session outline surface cohesion)

- Align the Session Outline dialog with the rest of Prism's optical surfaces: themed glass layers, visible accent rim, backdrop tint, and clearer row depth.
- Keep the existing outline markup, keyboard navigation, filtering, and reduced-motion behavior unchanged.

## [1.0.4] - 2026-12-22 (Page and host hot reload)

- Tear down Prism listeners, surfaces and build markers on `pagehide` so a refreshed DSH document mounts a clean full client.
- Intercept `Ctrl+R` / `F5` while Prism is active, ask `dsh-unlag` to replace running plugins, then refresh only after a replaceable host response.
- Add a single-flight host bridge and a System-panel action with pending-plugin and unavailable-host feedback.

## [1.0.3] - 2026-12-22 (Optical session outline surface)

- Restyle the Session Outline dialog with Prism smoked glass, accent sheen, clearer focus states, compact index badges and layered list rows.

## [1.0.2] - 2026-12-22 (Persistent model provider filter)

- Remember the existing model-picker provider tab locally between openings, with stale-provider and storage failure fallback to All.

## [1.0.1] - 2026-12-22 (Stream fallback mode)

- Expose native/fallback/off stream-fade mode metadata and clear fallback state on teardown.
- Keep CSS.highlights fallback fail-open and reduced-motion safe.

## [1.0.0] - 2026-12-22 (Formal release)

- Freezes the DSH Obsidian Prism port after preview.115: completed optical skin, Context Vial telemetry & optional quota windows, native file preview, non-Git Diff, Side Stage review, universal appearance conflict guards, Wallpaper Engine coexistence, and local preference persistence (including periodic model grid toggle).

## [1.0.0-preview.114] - 2026-12-22 (Side Stage annotations)

- Adds keyboard-accessible line annotations and panel discovery helpers while preserving default review text.

## [1.0.0-preview.113] - 2026-12-22 (Diff and preview optical feedback)

- Adds tone-aware inline diff accents and a transient Omni preview opened state with reduced-motion fallback.

## [1.0.0-preview.112] - 2026-12-22 (Context Vial quota layer & Theme Gallery metadata)

- Reads optional DSH quota projections (five-hour/weekly) with fail-open normalization and compact remaining bars.
- Add local theme descriptions, mode tags, accessible titles, and a two-line gallery card preview without remote downloads or DLC.
- Keep theme patches private to the existing click handler and expose only safe presentation metadata to renderers.

## [1.0.0-preview.110] - Unreleased (Omni native preview v2)

- Expand the stock-first Omni preview adapter from text-only links to safe local text, image, media, and PDF/document links.
- Carry host-provided byte size and MIME metadata without reading files; refuse files over 200 MiB before calling the host provider.
- Add format descriptors and accessible kind labels for text, image, media, and document preview buttons.
- Preserve session identity, sensitive-path blocking, no-network behavior, and native DSH provider precedence.

## [1.0.0-preview.71] - Unreleased (Model snapshot aliases)

- Accept `providers` / `selection` snapshot shapes and provider/model ID, name and item aliases in the unified model picker.

## [1.0.0-preview.70] - Unreleased (Wallpaper duplicate names)

- Normalize wallpaper names by trimming and case folding before duplicate detection and same-name replacement.

## [1.0.0-preview.69] - Unreleased (Session statistic filters)

- Reconcile stale session-statistic filters against live facets so removed or renamed values cannot leave the filter state stuck.

## [1.0.0-preview.47] - Unreleased (Session-scoped annotations)

- Clear the annotation basket, selection pill and context menu when DSH switches sessions. A new session never inherits quotes or notes from the previous conversation.

## [1.0.0-preview.46] - Unreleased (Workbench scrolling and code folding)

- A second middle click now stops cruise scrolling instead of restarting it. Preserve clicks on links, buttons and other controls, including controls inside open shadow roots.
- Stop autoscroll on pointer cancellation or when the page becomes hidden. Ignore unrelated touch movement and cancellation.
- Remove Prism's sticky code header on teardown, streaming or block removal. Ignore obsolete fold buttons and preserve unrelated controls and pre-existing header styles.
- Re-scan code blocks after text, diff-state, banner, movement or button changes. Fold controls now update line counts and remount beside the live block without duplicates.

## [1.0.0-preview.45] - Unreleased (Studio interactions)

- Keep Studio search and global shortcuts out of IME composition, including key events without an isComposing flag.
- Record shortcuts only while the recorder button has focus. Leave chat, search and CSS editor shortcuts alone, and ignore obsolete record, reset and undo buttons.
- Keep keyboard focus when adjusting wallpaper sliders. Flush queued updates when a drag ends or loses capture, and discard drag state on tab changes or close.
- Restore the original dock width after a canceled resize. Only the initiating pointer can resize or commit the width, and detached grips cannot change settings.
- Detect shortcut conflicts regardless of modifier order during recording and import, without rewriting existing preferences.

## [1.0.0-preview.44] - Unreleased (Artifact and outline navigation)

- Revalidate the single writable composer, session and insertion point after the artifact picker closes and again after focus. Do not insert a path into a reused editor, a new selection or a replaced rich-text node.
- Preserve the artifact search when path insertion fails, so Copy path stays available without retyping the filter.
- Keep the open artifact search in sync with added, renamed and removed tabs and changing file paths, including entries outside the eight-card preview.
- Recheck turn and message IDs before navigating to repeated prompts. Ignore stale outline buttons after reopening the dialog.
- Leave legacy IME events (key code 229) alone in Alt+Arrow navigation and the Alt+Shift+L outline shortcut.
- Scope dismiss and cancel events to the artifact picker or return mark that created them, so late events cannot close a replacement.

## [1.0.0-preview.43] - Unreleased (Context actions and telemetry)

- Do not intercept reminder buttons or unrelated percentage labels when the native stats dock is absent. Shift-click still reaches DSH.
- Check the active session and empty composer again after focus for both /compact buttons. Preserve existing drafts and never insert into a foreign editor or selection.
- Keep pending clipboard operations local to one context reminder. Switching sessions no longer disables or dismisses the next reminder, and detached buttons are inert.
- Refresh speed, latency, cache, model and context details in place even when total usage and turn counts have not changed.
- Round latency and model/tool time consistently at minute boundaries (for example, 119999 ms now displays as 2m0s instead of 1m60s).

## [1.0.0-preview.42] - Unreleased (Annotation interactions)

- Keep a draft note open when Escape cancels IME candidates. Ignore repeated confirmation from a closed note.
- Scope context menu actions to the clicked message instead of using leftover selections from another turn or the sidebar.
- Cancel the delayed selection toolbar on Escape, a new pointer press or a context menu. Only primary-button selection can open it.
- Route notes and quick quotes to a single visible composer in the current session. Fall back to copying if the target changes, is ambiguous, or a rich-text selection would be replaced.
- Scope draft restoration, input and send detection to the same active composer. Ignore submit buttons in other sessions and recheck the editor after focusing it.

## [1.0.0-preview.41] - Unreleased (IME focus guard)

- Keep strict input focus from blurring the composer when an IME reports candidate confirmation as legacy keyCode 229.

## [1.0.0-preview.40] - Unreleased (IME composer guard)

- Preserve a saved composer draft when an IME reports candidate confirmation as Enter with legacy keyCode 229; ordinary Enter submission remains unchanged.

## [1.0.0-preview.39] - Unreleased (Annotation input)

- Keep inline annotation notes open while an IME confirms a candidate; Enter commits only after composition ends.

## [1.0.0-preview.38] - Unreleased (Unified picker and reading navigation)

- Let the input method handle Enter, ArrowDown and Escape while composing a search, without selecting a model, moving focus or clearing the query.
- Refresh filtered results, provider tabs and model actions after directory renames or effort changes, including same-size replacements. Keep the search field and slider mounted.
- Restore the host selection when model or effort changes fail, so the same choice can be retried. Ignore late failures from superseded requests.
- Discard a reading return mark if its message became hidden, collapsed, or was reused for a different prompt with the same prefix.
- Keep outline and artifact search open when Enter confirms an IME candidate, including engines reporting key code 229.

## [1.0.0-preview.37] - 2026-12-20 (Model picker recovery)

- Leave DSH's model search and choices visible when no model is selected, the current provider/model is missing or the native search already has focus.
- If the Prism panel fails to mount or its list is clipped out of view, restore the original menu for this opening. Retry the unified picker only on a subsequent opening with a valid selection.

## [1.0.0-preview.36] - 2026-12-20 (Native artifact preview and Diff)

- Open explicit file paths and same-session DSH file resources through Better Sidebar from Overview → Artifacts → View all.
- Check Git status only on request, match the repository and actual changed path, then use the native Diff tab and its inline renderer. Handle unstaged, staged-only and untracked changes.
- Cancel pending work on dismissal. Keep copy, insertion and navigation available without a sidebar or a matching change.

## [1.0.0-preview.35] - 2026-12-20 (Low-power ambient coordination)

- Propagate the existing low-battery saver to wallpaper video, Matrix Ripple, and Prism pixel mascots.
- Pause only transient animation; saved media, themes, mascot selection, and user settings remain unchanged.
- Restore each effect when charging resumes, with visibility and blur guards still taking precedence.

## [1.0.0-preview.34] - 2026-12-20 (Capacity vs. personal reminders)

- Distinguish the fixed 85% capacity warning and the selected reminder in the telemetry bar. Merge matching marks, show reminder-off explicitly, and reflect imported thresholds in Studio.
- Keep dismissals per session; missing pressure data no longer re-arms a dismissed reminder. Changing the threshold starts a new reminder cycle. No automated /compact.

## [1.0.0-preview.33] - 2026-12-20 (Conversation and artifact navigation)

- Open the loaded-question outline from Overview. Return to the last reading position once, without a persistent scroll lock.
- Keep the eight-row preview, and search all loaded documents and native tabs, including same-name and long-title entries. Resolve the active session and target again before jumping.
- Only explicit host paths can be copied or inserted as plain text into a supported editor. Existing tabs use the native focus API. No automatic sends.

## [1.0.0-preview.32] - 2026-12-20 (Find and control Prism Studio)

- Search settings by English or Chinese terms. With focus on the panel outside an editor, use / to search or 1–6 to switch tabs.
- Cancel recording on close, navigation, blur, timeout or Escape; ignore key repeats and composition, check conflicts and undo the last shortcut change.
- Opt into an adjustable right dock under System & Compatibility. The centered layout remains the default and fallback for a busy sidebar or limited space.

## [1.0.0-preview.31] - 2026-12-20 (Shortcut & Telemetry Controls)

### Added
- Added click-to-record Prism Studio shortcuts with conflict detection, Escape cancellation, and default restoration.
- Added a configurable context reminder threshold (75%, 85%, or 90%).
- Added telemetry card ordering and per-card hide switches; these affect presentation only and never alter DSH session metrics.

### Verified
- Full Node suite and DOM compatibility checks pass after the preview.31 changes.

## [1.0.0-preview.30] - 2026-12-20 (Reading Flow & Lossless Share Export)

### Added
- Added a searchable loaded-conversation outline with guarded Alt+Shift+L opening and Alt+Up/Down navigation that never captures text fields, menus, or the Prism Studio.
- Added sticky DSH code banners and scroll-anchor compensation for long-code folding.
- Added real multi-page PNG share-card export with page controls and page numbers.

### Fixed
- Annotation source text now keeps line breaks and is no longer silently shortened before insertion.
- Share-card wrapping is grapheme-aware and handles CRLF/CR input consistently.

### Verified
- 77 automated Node tests, 5 preview.30/31 boundary tests, and 29 DOM regression checks pass.

## [1.0.0-preview.29] - 2026-12-19 (Runtime Hardening & Lifecycle Cleanup)

### Fixed
- Hardened annotation basket delivery so clipboard failures and concurrent edits never silently discard notes.
- Cleaned full-message extraction to avoid duplicated nested bodies and tool/thinking output.
- Reworked streaming/code-fold observers for subtree lifecycle changes, virtualization, and teardown without stale observers.
- Fixed overview artifact filtering, virtualized artifact replacement, and explicit SVG sizing.
- Hardened per-session draft save/restore and /compact behavior so unsent text is never overwritten or incorrectly cleared.
- Closed wallpaper IndexedDB handles and guarded async work during disposal.
- Made plugin hot-reload disposal idempotent and exposed the exact build version in Prism Dock.

### Verified
- 72 automated Node tests and 29 DOM regression checks pass on DSH 0.3.0-rc.4 compatibility fixtures.
## [1.0.0-preview.28] - 2026-12-19 (Overview Card Exploded SVG Fix + Deep Polish & Performance Sweep)

### Fixed
- **Overview Card Exploded Artifact SVG Icons & Noise (`src/client/features/overview-card.js`, `src/client/styles/overview-card.css`)**:
  - Fixed artifact row `<svg class="op-ov-ico">` inside `.op-ov-item` missing explicit `width`/`height` attributes and CSS sizing (which previously only matched `.op-ov-row > svg.op-ov-ico`), causing artifact icons to explode to `300×150px` white blobs covering the entire `产物文档` list.
  - Filtered `[data-changed-files]` edit-count summary bars (`已编辑 N 个文件`) out of `scanArtifacts` so `产物文档` strictly lists genuine artifact/plan/presented document cards.
- **Workbench Code Fold & Streaming Observer (`src/client/features/workbench-enhancer.js`, `src/client/styles/workbench.css`)**:
  - Stopped appending `.op-code-fold-btn` directly inside React-owned `<pre>` nodes (which polluted copied code and got clipped under the collapsed fade mask); now mounts cleanly in `[data-code-block-banner]` or an external sibling bar, skipping diffs & active streaming blocks.
  - Eliminated global `characterData: true` observation on `document.body`; now scopes `characterData` observers strictly to live `[data-streaming]` / `[data-chat-running]` nodes for true 0% idle overhead.
  - Removed jittery `op-panel-unfold` animation on `[data-step-process-body]` that re-triggered during virtualized scrolling.
- **Ch29 Optical Surfaces (`src/client/styles/surfaces.css`)**:
  - Removed nested box-inside-box double borders on `[data-step-process]` and `[data-tool]` inside `[data-turn-process]`, keeping single-layer optical restraint.
  - Added DSH `0.3.0`'s real `[data-row-key][class*="_selected_"]` selector so the sidebar active accent blade renders reliably.
- **Conversation Context Menu & Annotation Basket (`src/client/features/context-annotations.js`)**:
  - Stopped intercepting right-clicks on DSH native context triggers, tool/thinking/approval cards, buttons, and media.
  - Prevented silent loss of annotation basket items when composer insertion falls back to clipboard, re-clamped inline note input to viewport bounds, and extracted clean message bodies (`.markdown-body` / `[data-message-bubble]`) for Copy Full Message & Share Cards.

## [1.0.0-preview.27] - 2026-12-17 (Cyrene Pink Thinking Shimmer Preservation)

### Fixed
- **Cyrene Thinking Indicator Coexistence (`src/client/styles/tokens.css`, `src/client/styles/surfaces.css`)**:
  - Preserved `dsh-theme-cyrene`'s `--cy-brand` / `--cy-brand-hover` pink/lavender shimmer tokens on `--dsw-alias-label-deep-diving` and `--dsw-alias-label-deep-diving-shimmer` (plus streaming `[data-step-process]` / `[data-turn-process]` rim tint) whenever `html[data-cyrene="on"]` is active alongside Obsidian / Warm optical palettes, so `♪ 与你一起，我们无所不能 / 用时…` stays Cyrene pink instead of turning Obsidian cobalt blue.

## [1.0.0-preview.26] - 2026-12-17 (1:1 Antigravity Obsidian Prism Context Vial HUD Parity)

### Redesigned
- **Context Vial & Telemetry Popover (`src/client/features/session-telemetry.js`, `src/client/styles/telemetry.css`, `src/shared/i18n.js`)**:
  - Rebuilt the popover to match Antigravity Obsidian Prism's compact horizontal Swiss HUD 1:1 (~452×265px instead of a tall stacked column):
    - **Full-height left Vial Rail** (`CTX XX%` header, `94×204` WebGL2 physical shallow-water glass vial with dynamic laser scale ticks, and bottom `tok/s` readout) separated by a crisp vertical hairline with zero nested double-box padding.
    - **Right Dashboard Row 1**: `上下文窗口` title + compact Vial/Bar icon toggle + `✦ 压缩` (`/compact`) pill in one sleek row (drag horizontally to slosh).
    - **Right Dashboard Row 2**: Bold percentage + inline `已用 · XX% 剩余` + right-aligned `used / ceiling` capacity.
    - **Right Dashboard Row 3**: Active model indicator (`● Claude Opus 5.5 · pico` etc., dynamically detected from DSH projection/composer; switches on hover to exact segment breakdown) + 5px 3-segment context bar with 85% marker + compact `● 系统 ● 消息 ● 工具` legend.
    - **Right Dashboard Row 4**: Single-row 3-column horizontal metric cards (`速度` with turns/steps, `延迟` with TTFT & LLM/Tool wall times, `缓存` with clickable `均值 / 单次` badge).
    - **Right Dashboard Row 5**: Compact `会话用量` footer with emerald token badge, `[ 本会话 | 全部 ]` segmented switch, two Antigravity-style slim gradient progress bars (`缓存命中` & `窗口余量`), and inline All-Sessions rollup + clickable session jump without tearing down the WebGL2 vial.

## [1.0.0-preview.25] - 2026-12-17 (Bottom Telemetry Dock Unified Click & Capsule Binding Fix)

### Fixed
- **Unified Bottom Session Telemetry Click Interception (`src/client/features/session-telemetry.js`)**:
  - Removed the `preview.22` bypass on `[data-composer-stat="activity"]` (`3 轮 77 步 · 249 tok/s`) and `[data-composer-stat="usage"]` (`14.5M tok · 缓存命中 95%`), so normal left-clicking **any** part of DSH's bottom telemetry dock opens Obsidian Prism's unified WebGL2 Context Vial + Throughput Sparkline + TTFT/Wall-time + All-Sessions HUD (`Shift+Click` continues to open DSH's native popover).
  - Included `sessionId` in dock binding effect dependencies, enabled `characterData: true` observation, and accepted `[data-composer-dock]` as soon as any `[data-composer-stat]` or `<button>` mounts so switching sessions never drops capsule binding.
- **Bottom Telemetry Capsule Framing (`src/client/styles/telemetry.css`)**:
  - Added `width: fit-content; margin-inline: auto;` and crisp smoked-glass hairline contrast so the optical capsule cleanly wraps all 3 pills (`ActivityPill`, `UsagePill`, `ContextMeter`).

## [1.0.0-preview.24] - 2026-12-17 (Critical DSH 0.3.0 Startup & Cyrene Coexistence Hotfix)

### Fixed
- **Critical Classic `<script>` Global Scope Collision (`scripts/build.mjs`, `client.js`)**:
  - In DSH `0.3.0`, `MainScriptRealm` loads every plugin's `client.js` as a classic `<script src="...">` tag in the same global lexical environment. Because `dsh-theme-cyrene` declares top-level `const MODULE_ID = 'dsh-theme-cyrene'`, our previous top-level `const MODULE_ID` / `const VERSION` outside `window.__ModuleLoader__.load(...)` threw `SyntaxError: Identifier 'MODULE_ID' has already been declared` at parse time — stalling DSH startup and preventing `dsh-obsidian-prism` from executing at all.
  - Moved `MODULE_ID` and `VERSION` strictly inside `factory(require)` so `client.js` has **zero** global top-level declarations; now immune to colliding with `dsh-theme-cyrene`, any other plugin, or `dsh-unlag` / HMR script reloads.
- **DSH `0.3.0` Host Wallpaper Route Contract (`src/host/index.js`)**:
  - Replaced duplicate `exact` + trailing-slash `prefix` (`/api/dsh-obsidian-prism/wallpapers/`) registrations with a single DSH `0.3.0`-compliant `{ kind: 'prefix', path: '/api/dsh-obsidian-prism/wallpapers', auth: 'anonymous', handler }` route (no trailing slash), fixing wallpaper media matching (`pathname === prefix || pathname.startsWith(prefix + '/')`) and anonymous `<img>`/`<video>` loading.
- **Rebuild-Safe Singleton Owner Guard (`src/client/main.js`)**:
  - Verified `#dsh-obsidian-prism-styles` is still mounted before short-circuiting duplicate `apply()` calls, ensuring clean re-mount if the host rebuilds `<head>` during a hot reload.
- **Regression Verification (`test/build-output.test.mjs`)**:
  - Added a `node:vm` MainScriptRealm regression test that loads `const MODULE_ID = 'dsh-theme-cyrene'` followed by two consecutive evaluations of `client.js` in the same shared global realm.

## [1.0.0-preview.23] - 2026-12-17 (Obsidian Prism v1.1.0 Craftsmanship Overhaul — 6 Major Pillars)

### Upgraded / Added
- **1. Ch29 Full-Site Native Optical Skin & Micro-Icon Polish (`src/client/styles/surfaces.css`)**:
  - Styled DSH `0.3.0`'s real semantic surfaces with restrained Obsidian Prism optics (zero harsh frames, zero `:has()`): left sidebar workspace headers & active session blade (`[data-sidebar-list-area] [data-row-key]`), thinking/step process cards (`[data-step-process]`, `[data-turn-process]`) with streaming accent aura, tool call cards (`[data-tool]`, `[data-program-call]`), permission approval cards (`[data-approval-key]`), studio code blocks / blockquotes / tables, and GPU micro-transitions on fold chevrons and sidebar toggles.
- **2. Prism Dock v3 Swiss Optical Control Center (`src/client/studio-panel.js`)**:
  - Replaced the plain single-column drawer with a two-column **Prism Dock v3** workspace (`Ctrl+Alt+O`): left navigation rail with SVG icons & active prism blade across 6 focused tabs (`外观光学` / `壁纸工坊` / `动效与流光` / `工作台交互` / `桌宠与遥测` / `系统与兼容`), live **Optical Specimen preview card**, visual 3-card palette swatches + 5 accent color dots, monochrome graphite segmented controls (Four Zeros restraint), per-tab scroll memory, and smooth zero-teardown slider dragging.
- **3. Velvet Stream Choreography (`src/client/features/workbench-enhancer.js`, `src/client/styles/workbench.css`)**:
  - Upgraded 5-level `CSS.highlights` ink feathering (`op-stream-f0..f4`) with 52ms coalesced batching and scoped incremental `characterData` slice tracking strictly inside active DSH `[data-streaming]` / `[data-chat-running]` containers, plus smooth GPU unfold reveal on `[data-step-process-body]`.
- **4. Bottom Telemetry Capsule Skin + Live Throughput & Latency Speed Card (`src/client/features/session-telemetry.js`, `src/client/styles/telemetry.css`)**:
  - Styled `[data-composer-dock]` with a translucent smoked-glass optical capsule frame harmonized with Wallpaper Mica tinting.
  - Added a live SVG Throughput Sparkline & Latency Card inside the Context Vial popover displaying Latest TPS, 5-Step Rolling Avg, TTFT (`sessionStats.ttftMs / ttftSteps`), and LLM / Tool wall times — updated **in-place** with zero WebGL2 teardown.
- **5. Wallpaper Studio Mica Sampler, Multi-Wallpaper Library & Admire Mode (`src/client/features/wallpaper.js`)**:
  - Added an L1 5-Zone Mica downsampler (`30×17` offscreen canvas) deriving APCA-safe `--op-mica-side`, `--op-mica-input`, and `--op-mica-accent` CSS variables automatically from the active image/video.
  - Upgraded IndexedDB storage to a 12-item local Wallpaper Library with auto-generated `160×96` thumbnails (seamless migration from v1 single wallpaper) and 1-click switching/removal in Prism Dock v3.
  - Added one-click **Wallpaper Admire Mode** (`Alt+Shift+W` or Dock button; press `Escape` or click anywhere to exit).
- **6. Annotation Basket, Enhanced Conversation Context Menu & HiDPI PNG Share Card (`src/client/features/context-annotations.js`, `src/client/styles/context-annotations.css`)**:
  - Highlight any text inside a DSH turn to open the floating Selection Action Pill: add numbered (`①②③…`) notes inline to the floating **Annotation Basket** and fill all revisions into DSH's composer in 1 click, quick-quote into composer, or open the Share Card Exporter.
  - Right-click any conversation turn/bubble/code block (`Shift+Right-Click` keeps stock menu) for Copy Selection / Copy Code / Copy Full Message / Annotate / Quick Quote / **Export 2× HiDPI PNG Share Card** (Obsidian, Alabaster, and Porcelain themes with clipboard PNG copy & download).
- **Verification**: Added `test/v110-upgrades.test.mjs` (`67 / 67` tests passing).

## [1.0.0-preview.22] - 2026-12-17 (Full Self-Audit & Stability Bugfix Pass)

### Fixed
- **Studio Panel (`src/client/studio-panel.js`)**:
  - Fixed full drawer DOM teardown during `<input type="range">` drags and toggle clicks: preserved `.body.scrollTop` across re-renders and deferred full drawer re-renders until slider drag finishes, keeping wallpaper sliders 100% smooth without losing pointer capture or jumping scroll position back to the top.
- **Session Telemetry & WebGL2 Vial (`src/client/features/session-telemetry.js`, `src/client/styles/telemetry.css`)**:
  - Eliminated WebGL2 context teardown/recreation every 2.2 seconds during streaming: live popover updates now mutate percentages, breakdown bar widths, legend tokens, KPI tiles, book equivalents, and `vialInst.setLevel()` **in place** without destroying the `<canvas>` or resetting hover state.
  - Stopped hijacking DSH `0.3.0`'s native `[data-composer-stat="activity"]` and `[data-composer-stat="usage"]` dialog buttons (and allowed `Shift+Click` to open DSH's native ContextMeter dialog), while keeping clicks on the ContextMeter `%` ring/dock opening Prism's WebGL2 Vial HUD.
  - Added live DSH `0.3.0` `sessionStats` projection reading via `sessions.binding(id).session.projections.faceOf('sessionStats')` (since `sessionStats` is excluded from `sessions.list` summary rows) so Turns, Steps, and decode TPS populate accurately.
  - Raised `#dsh-prism-pulse-popover` `z-index` from `95` to `1150` so it never hides behind DSH `0.3.0` overlays/dialogs (`z-index: 1100`).
  - Properly tracked and invoked Cordis `ctx.inject` & `slots.inject` disposers on plugin teardown.
- **Model Picker (`src/client/features/model-picker.js`)**:
  - Narrowed `ctx.inject` dependencies strictly to `['slots', 'modelDirectories']` (removing unused `sessions`/`remote`/`remote.session` gates that could prevent mounting) and properly disposed all Cordis registrations on teardown.
  - Prevented `mousedown` focus blur on `.op-mp-track` so dragging the effort slider never triggers DSH `0.3.0` `ModelSelect.onBlur` menu dismissal.
- **Settings Rows (`src/client/settings-rows.js`)**:
  - Mounted Prism's native settings rows into DSH `0.3.0`'s dedicated Display group (`settings.general.group.display.item`) with automatic fallback to `settings.general.item` on DSH `0.2.x` (zero duplicate rows), and properly disposed all slot/inject registrations on teardown.
- **Overview Card (`src/client/features/overview-card.js`)**:
  - Fixed DSH `0.3.0` DockKit right-sidebar open detection to match React's boolean `[data-sidebar-right-open]` attribute (rendered as `""` or `"true"`), ensuring the Overview Card reliably yields whenever the right sidebar opens.
  - Stopped calling `syncTopOffset()` (`getBoundingClientRect()`) on every 650ms poll when nothing changed, and disposed `ctx.inject` on teardown.
- **Composer Draft Guards (`src/client/features/session-guards.js`)**:
  - Strictly scoped composer input lookup to `[data-composer-card]` (never touching unrelated `<textarea>` / `[contenteditable]` inputs in settings or modals).
  - Removed unsafe `el.textContent = ...` direct DOM mutation on Lexical contenteditable editors, stopped stealing focus when the user is interacting elsewhere, and added a 280ms settle window so DSH `0.3.0`'s native `draft.ts` restoration always runs first without duplication.
- **Conflict Guard (`src/client/features/conflict-guard.js`)**:
  - Excluded official DSH core stylesheets (`@deepseek-ai/*`, `dsh-client-ui-*`, `dsh-theme-default*`) from unknown-theme CSS heuristics so stock DSH is never falsely flagged as a conflicting third-party theme.
  - Tightened external wallpaper detection (removed over-broad `[id*="wallpaper"]` selector) to prevent false positives on settings/input elements.
- **DSH `0.3.0` Selectors, Motion & Visual Polish (`src/client/features/ux-enhancements.js`, `src/client/features/prism-rim.js`, `src/client/features/motion-engine.js`, `src/client/styles/{tokens,workbench,motion}.css`)**:
  - Updated `strictInputFocus` composer detection (`uxIsComposerInput`) and `studio-composer` CSS to recognize DSH `0.3.0`'s `[data-composer-input]` and `[data-composer-card]`.
  - Restricted `prism-rim` to `[data-composer-card]` when present so stray legacy `[class*="_seat"]` wrappers never receive ghost borders.
  - Excluded CSS-anchored popup triggers (`aria-haspopup="menu"|"dialog"`) and menu/slider controls from `motion-engine` WAAPI press-scale so anchored menus stay jitter-free.
  - Softened `--dsw-specific-sidebar-wash-*` opacity (`7%`/`4%`), restored DSH `0.3.0`'s `0.5px` `--dsw-elevation-stroke-color` hairline on `--dsw-elevation-panel`/`--dsw-elevation-prominent`, and added `corner-shape: round !important;` to `.op-code-fold-btn` and `#dsh-prism-caret`.
- **Verification**: Added `test/audit-regressions.test.mjs` (`61 / 61` tests passing).

## [1.0.0-preview.21] - 2026-12-17 (DeepSeek Harness `0.3.0-rc.3` Full Compatibility)

### Fixed / Adapted
- **Host WebServer route registration (`src/host/index.js`)**:
  - Updated local wallpaper route mounting to use DSH `0.3.0`'s renamed `webServer.register(route)` API (with `scope.effect` disposer cleanup so reloads never hit duplicate-route errors, while retaining `registerRoute` / `addRoute` fallbacks for DSH `0.2.x`).
- **New DSH `0.3.0` design tokens & surface optics (`src/client/styles/tokens.css`, `src/client/styles/surfaces.css`)**:
  - Mapped DSH `0.3.0`'s new surface/elevation/glass tokens (`--dsw-alias-card-fill*`, `--dsw-alias-settings-card-stroke`, `--dsw-alias-hovercard-*`, `--dsw-alias-button-{elevated,floating,ghost-active}-*`, `--dsw-alias-appearance-selected-*`, `--dsw-specific-sidebar-glass-*`, `--dsw-specific-sidebar-tint/wash-*`, `--dsw-alias-scrollbar-*`, `--dsw-elevation-{soft,panel,prominent}`, `--dsw-radius-panel`, `--dsw-alias-turn-trigger-bg*`) across all 4 optical palettes.
  - Added `[data-message-bubble]` alongside `[class*="_bubble_"]` for Ch22 `prism` / `aura` user message bubbles, and styled DSH `0.3.0`'s native `[data-session-panel]` with Obsidian Prism smoked-glass optics.
- **Model Picker DSH `0.3.0` CSS Anchor Positioning & Plugin Detail Panes (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`)**:
  - Added `[data-model-menu]` recognition and preserved DSH `0.3.0`'s native CSS Anchor Positioning (`position-anchor: var(--dsh-model-anchor)`) by raising `maxHeight` without clobbering `top`/`bottom` during live search filtering.
  - Detected DSH `0.3.0`'s `conversation.input.model.pane` plugin detail panes (`role="group"` + `tabindex="-1"` without `searchbox`/`menuitemradio`) so Prism never hijacks or obstructs third-party model detail panes.
  - Scanned trigger effort spans cleanly from the trailing side while ignoring nested `[data-model-id]` badges.
- **Overview Card ↔ DSH `0.3.0` Native Session Panel & DockKit Right Sidebar (`src/client/features/overview-card.js`)**:
  - Automatically yields `#dsh-prism-overview-card` whenever DSH `0.3.0`'s native top-right `[data-session-panel]` or DockKit right sidebar (`[data-sidebar-right-open="true"]`) is visible so the two top-right cards never overlap.
  - Updated quick-action tab kinds to DSH `0.3.0`'s DockKit identifiers (`files`, `changes-review`, `terminal`) with `betterSidebar` & legacy fallbacks, and added `[data-presented-file]` / `[data-changed-files]` deliverable scanning.
- **Context Vial & Composer Draft Guards (`src/client/features/session-telemetry.js`, `src/client/features/session-guards.js`)**:
  - Prioritized DSH `0.3.0`'s official `[data-composer-dock]` / `[data-composer-stat]` status strip and `[data-composer-input][contenteditable="true"]` editor selector, plus English & Chinese fallback metric parsing.
- **Verification**: Added DSH `0.3.0` regression tests across `test/{build-output,horizon-overview,model-picker,session-telemetry}.test.mjs`.

## [1.0.0-preview.20] - 2026-12-12 (Locked-120fps Reasoning Effort Slider Drag Overhaul)

### Fixed / Optimized
- **Eliminated drag stutter & pointer lag on the Reasoning Effort Slider (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`, `src/client/features/slider-themes.js`)**:
  - **Direct 1:1 pointer tracking during drag**: Removed velocity-capped spring inertia (`MOTION_DRAG`) once the thumb is grabbed or dragged (`>= 3px`), eliminating rubber-band cursor lag while preserving the smooth ~180ms critically-damped `MOTION_SNAP` glide on release, tick clicks, and keyboard navigation.
  - **Pure GPU opposing-`translate3d` reveal clip (`.op-mp-fill-clip` / `.op-mp-fill` / `.op-mp-fill-inner`)**: Replaced both CSS `clip-path` + `backgroundSize` repaints and Canvas2D `cctx.clip()` per-frame redraws with atomic opposing GPU transforms so the thumb and fill edge glide in strict 120fps lockstep with zero layout or paint invalidation.
  - **Decoupled Canvas2D cadence & capped 1.5× DPR**: Procedural brand Canvas2D textures now paint calmly at ~24fps during active drag (~30fps when calm) instead of saturating Skia/D3D11 at 120fps on every `pointermove`, with DPR capped at `1.5` (44% lower pixel fillrate on 2× Windows scaling).
  - **Zero-allocation Canvas2D theme painters**: Cached static linear base gradients across all brand themes (`deepseek`, `xiaomi`, `qwen`, `openai`, `kimi`, `zcode`, `claude`), eliminated 14 per-frame `createLinearGradient()` calls inside Xiaomi speed streaks, batched Claude dark-mode highlights into 2 `fillStyle` passes (down from ~624/frame), and hoisted constant stroke/fill styles out of inner loops.
  - **Zero mid-drag `box-shadow` repaint & `MutationObserver` storms**: Moved `.op-mp-effort[data-max="1"]` glow onto a pre-rasterized GPU `::before` `opacity` layer, froze tick/value CSS transitions during `[data-dragging="1"]`, throttled `codex` 22-star DOM writes during drag, and updated the effort label via a persistent `Text` node (`Text.data`) instead of `.textContent` so crossing stops never fires `childList` `MutationObserver` callbacks across DSH or co-installed plugins.
  - Added regression test coverage in `test/model-picker.test.mjs` (`53 / 53` tests passing).

## [1.0.0-preview.19] - 2026-12-12 (Universal Plugin Coexistence & Automatic Conflict Guard)

### Added
- **Universal Plugin Coexistence & Conflict Guard (`src/client/features/conflict-guard.js`)**:
  - Automatically scans diverse DSH environments on startup and DOM mutations to recognize both well-known DSH ecosystem plugins (`dsh-theme-cyrene`, `@michengai/dsh-codex-ui`, `dsh-plugin-wallpaper-engine`, `dsh-codex-effort-slider`, `dsh-pet`, `dsh-better-sidebar`, `dsh-motion`, `dsh-unlag`, `dsh-context`) AND unknown third-party themes/skins/wallpapers via generic `data-plugin-css` & `--dsw-*` stylesheet heuristics.
  - **Automatic protection out-of-the-box**:
    - Guards against double Gaussian `backdrop-filter` blur GPU stalls (`data-dsh-prism-ext-glass="1"`) when an external glass engine (e.g. `dsh-codex-ui`) is active.
    - Respects `ev.defaultPrevented` on global hotkeys and yields legacy `Ctrl+Alt+X` whenever any external theme is detected.
    - Yields pre-hydration boot background (`src/host/index.js`) to any existing splash/boot-cover or glass host.
    - Adds `conflictMode` (`smart` / `host-first` / `prism-first`) in Studio Panel so users running Prism purely for interactive modules over any other theme can auto-yield global `--dsw-*` tokens cleanly.
  - **Studio Panel Compatibility & Diagnostics Card**: Lists every detected co-installed plugin with harmonized/overlap badges, 1-click conflict resolution buttons (e.g. switch to external theme or disable duplicate wallpaper), live rescan, and a privacy-safe **"Copy Diagnostic JSON"** button (also exposed as `window.__dshObsidianPrism.getConflicts()` / `getDiagnostics()`).
  - Added full unit test coverage in `test/conflict-guard.test.mjs`.

## [1.0.0-preview.18] - 2026-12-12 (Obsidian Prism Primary Optics + Cyrene Decorative Coexistence)

### Changed
- **Obsidian Prism leads global optical palette by default while keeping Cyrene's decorative elements intact** (`src/client/styles/{tokens,surfaces,overview-card,model-picker,telemetry}.css`, `src/client/features/prism-rim.js`):
  - Under `palette: 'obsidian'` or `'warm'` (default), Obsidian Prism takes full visual ownership of global `--dsw-*` colors, optical shadows, radii, scrollbars, smoked glass surfaces, volumetric Overview card, unified Model Picker, Context Vial, and Prism Rim—while preserving Cyrene's boot splash cover (`#cy-boot-cover` / `#cy-theme-splash`), sidebar flower emblem & wordmark, conversation line-art watermark (`[data-conversation-content]`), and thinking `♪` note (softly toning down `#cy-theme-ambient` wash to `0.16` so Obsidian Dark stays crisp).
  - Switching `palette` to `'host'` (`跟随宿主`) in `Ctrl+Alt+O` seamlessly yields global colors to Cyrene and activates the live `--cy-*` token bridge across every Prism overlay and Prism Rim.

## [1.0.0-preview.17] - 2026-12-12 (Remove Bottom Rainbow Glow & Full Live Coexistence with `dsh-theme-cyrene`)

### Changed
- **Completely removed the bottom rainbow horizon glow** (`#dsh-prism-aura`, `src/client/ambient.js`, `src/client/features/horizon-aura.js`):
  - Deleted the bottom WebGL2/CSS rainbow horizon aura layer and its three Studio controls (`darkAuraStyle`, `darkAura`, `ambientIntensity`) to keep the canvas clean and avoid clashing with `dsh-theme-cyrene`'s ambient backdrop and chat watermark. The top-right Overview card's volumetric light glow remains intact.
- **Full live coexistence with `dsh-theme-cyrene` (`html[data-cyrene="on"]`)**:
  - **Automatic global yield**: When `dsh-theme-cyrene` is active, `dsh-obsidian-prism` automatically yields all 76 `--dsw-*` palette tokens, radii, scrollbars, text selection, Windows title strip chrome, and the pre-hydration boot background script (`src/host/index.js`) so Cyrene's Yuebai/Chaoxi/Yelan palettes, splash cover, brand slot, thinking note, and chat watermark stay 100% untouched.
  - **Live `--cy-*` token bridge**: All Prism self-drawn components—the top-right volumetric Overview card (including its canopy glow, running halo, pointer rim, live dots & pulse bars), unified Model Picker popover, Context Vial & Telemetry popover, Context Guard pill, Smooth Caret, and optional `prism`/`aura` user bubbles—dynamically inherit Cyrene's live `--cy-*` variables and shift colors instantly when switching presets or light/dark mode.
  - **Cyrene-tinted Prism Rim**: When Cyrene is active, the pointer-proximity composer border glow (`src/client/features/prism-rim.js`) automatically switches from the 5-color rainbow to Cyrene's live `--cy-accent` / `--cy-brand` soft glow.
  - **Shortcut de-confliction**: Changed Prism's default theme toggle shortcut from `Ctrl+Alt+X` to `Ctrl+Alt+Shift+X` (and automatically yields legacy `Ctrl+Alt+X` when `data-cyrene="on"` is active), freeing `Ctrl+Alt+X` exclusively for Cyrene while keeping `Ctrl+Alt+O` for Prism Studio.

## [1.0.0-preview.16] - 2026-12-12 (Obsidian Prism v1.0.9 Feature Sync: Visual Accents, Session Guards & UX Enhancements)

### Added
- **Visual Optics Package (ported from Obsidian Prism `v1.0.9`)**:
  - **User Message Bubble Material (`bubbleStyle`: `classic` / `prism` / `aura`)** (`src/client/styles/surfaces.css`): On-demand prismatic hairline rim (`prism`) and dual-corner volumetric aurora wash (`aura`) targeting DSH `[class*="_bubble_"]` across all 4 light/dark palettes, with zero extra CSS overhead when `classic`.
  - **Foreground Gentle Idle Horizon Breathing (`horizon-aura.js`)**: Restored low-frequency dual-harmonic idle micro-motion (~12fps) in foreground focus (`motionLevel` `standard`/`ultra`), dropping straight to `0fps` deep sleep on blur, hidden tab, `motionLevel: 'off'`, or active low-battery saver.
  - **Dual Light Theme Porcelain Polish (`surfaces.css`, `telemetry.css`)**: Borderless floating light-theme vertical vial well (`.op-pulse-well`) and single-hairline light + `soft` corner menu/listbox framing without double borders.
- **Session Guards & Telemetry Package**:
  - **Cross-Restart Composer Draft Protection (`src/client/features/session-guards.js`)**: Automatically persists unsent input per session in `localStorage` (LRU 32), restores cleanly into empty composers across switches/restarts, and clears immediately upon send.
  - **Context High-Water `/compact` Guard (`src/client/features/session-guards.js`)**: Non-intrusive smoked-glass pill above the composer at >= 85% context usage with one-click `/compact` insert & per-session dismissal (auto-resets below 70%).
  - **Cache Hit Rate Latest / Avg Click Toggle (`src/client/features/session-telemetry.js`)**: Click the Cache Hit KPI tile in the telemetry popover to toggle between Session Average and Latest Turn cache hit rates.
- **Interactive UX & Power Package (`src/client/features/ux-enhancements.js`)**:
  - **Live `custom.css` Hot-Editor**: Edit and persist custom CSS right inside the `Ctrl+Alt+O` Studio panel with instant live injection and lossless removal on disable/dispose.
  - **Windows Middle-Click Hold/Cruise Autoscroll**: Smooth click-to-cruise or hold-and-drag scrolling with a smoked-glass circular reticle inside scrollable DSH panes (skips links/buttons/inputs).
  - **Strict Input Focus Guard** (opt-in) & **Low-Battery Transient Power Saver** (`navigator.getBattery()` <= 35% unplugged).
  - Added full unit test coverage in `test/v109-features.test.mjs`.

## [1.0.0-preview.15] - 2026-12-09 (Native Top-Header Slot Integration for Overview Toggle)

### Improved
- **Integrated Overview open/close toggle directly into DSH's native top-right session header bar** (`src/client/features/overview-card.js`, `src/client/styles/overview-card.css`, `src/client/main.js`):
  - Replaced the standalone floating right-edge handle with a native `28×28` icon button registered into DSH's official `conversation.session.header.utilities` slot (positioned immediately next to DSH's native right-sidebar expand button, right above the Overview card).
  - Clicking the native top-bar icon toggles the floating Overview window open/closed with the smooth right-to-left slide-in / left-to-right slide-out glide, displays active pressed styling and a live cyan running dot when subagents or background tasks are active, and auto-hides in plain chats (`auto` mode) or when the native right sidebar is expanded.

## [1.0.0-preview.14] - 2026-12-07 (Right-to-Left Drawer Glide & Edge Handle for Overview Card)

### Improved
- **Smooth right-to-left gradual slide-in & left-to-right slide-out on the Overview card** (`src/client/styles/overview-card.css`, `src/client/features/overview-card.js`):
  - Replaced vertical drop animation with a genuine right-to-left horizontal drawer glide (`translate3d(calc(100% + 22px), 0, 0)` → `translate3d(0, 0, 0)`, `340ms cubic-bezier(0.16, 1, 0.3, 1)` on entry, `250ms` exit with delayed `visibility` so slide-out never clips mid-flight), matching Antigravity & Codex's side overview cadence.
  - Added 2-frame initial paint deferral so first appearance and session switches always play the full right-to-left entrance glide.
  - Clicking the Overview header slides the card cleanly off to the right edge into a compact smoked-glass right-edge handle (`#dsh-prism-overview-edge-tab`) with live running pulse dot & count badge; clicking the handle glides the Overview card smoothly back in from right to left.

## [1.0.0-preview.13] - 2026-12-07 (WebGL2 Volumetric Horizon Glow & Top-Right On-Demand Volumetric Overview Card)

### Added
- **1:1 WebGL2 Volumetric Prism Horizon Glow** (`src/client/features/horizon-aura.js`, `src/client/styles/surfaces.css`):
  - Upgraded `#dsh-prism-aura` from flat CSS gradients to a faithful GPL-3.0 port of Obsidian Prism's `#version 300 es` WebGL2 volumetric horizon dispersion shader (`HORIZON_FRAGMENT_SHADER` + 5-stop Polar Silk prism, Abyssal Glow neon, warm terracotta, mono titanium, daylight ink wash, and anti-banding IGN dithering) with automatic Canvas2D pixel fallback.
  - Renders at `0.5x` DPR scale (`34%` bottom horizon canvas) and enters strict `0fps` static sleep when idle or blurred; wakes automatically for live DSH activity (`start` surge, `running` breathing glow, `awaiting-decision` amber wave, `complete` settling chime) and auto-yields when custom wallpaper is active.
- **Top-Right On-Demand Volumetric Overview Card** (`src/client/features/overview-card.js`, `src/client/styles/overview-card.css`, `src/shared/config-schema.js`, `src/client/studio-panel.js`):
  - Added Antigravity-style top-right floating Overview card with volumetric top canopy light, cyan-violet running breathing halo (`data-running="1"`), pointer-proximity prismatic border rim, and 1.5px glowing pulse bars on active subagents/tasks.
  - On-demand by default (`overviewCardMode: 'auto'` — configurable to `auto` / `always` / `off` in Prism Studio): hidden in plain chats, automatically appears when the active session has subagents, background tasks, or plans/artifacts, collapses to a compact pill on click, and yields automatically whenever DSH's native right sidebar is expanded or viewport width < 960px.
  - Wired strictly to live DSH services (`sessions`, `jobs`, `sidebarRight`, `betterSidebar`, `uiWorkspace`) with quick actions (`Review`, `Files`, `Terminal`, `Plugins`) and zero synthetic data.
  - Added comprehensive headless tests in `test/horizon-overview.test.mjs`.

## [1.0.0-preview.12] - 2026-12-06 (Unified Model Picker When No Model Is Selected Yet)

### Fixed
- **Unified the model picker when no model is selected yet** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - When `snapshot.current` is `null` (e.g. a fresh/unconfigured session), DSH skips the 2-row `role="menu"` root pane and opens `pane="model"` directly with `role="group"` containing native search & `menuitemradio` rows. Previously our bridge only matched `role="menu"` with `button[role="menuitem"]`, causing the menu to fall back to DSH's raw unstyled list before a model was chosen.
  - Now recognizes and styles both `role="menu"` and `role="group"` model panes identically, hides & losslessly restores native `pane="model"` children, avoids falsely pre-selecting the first model before the user picks one, and reveals the matching brand effort slider immediately upon selection.
  - Added full unit test coverage in `test/model-picker.test.mjs`.

## [1.0.0-preview.11] - 2026-12-05 (Zero Outer Menu Scrollbar & Sleek Arrowless Provider Bar)

### Fixed
- **Eliminated redundant outer vertical scrollbar on the model popover** (`src/client/styles/model-picker.css`, `src/client/features/model-picker.js`):
  - Switched outer `[role="menu"][data-op-mp-enhanced="1"]` to `overflow: hidden !important`, raised upward viewport cap from `480px` to `600px`, and made `.op-mp-root` (`flex: 1 1 auto; min-height: 0`) delegate vertical scrolling strictly to `.op-mp-list` so header, search, provider pills, effort slider, and trailing DSH toggle rows (e.g. Agent Team Collaboration) always display in full without clipping or nested scrollbars.
  - Removed `scrollbar-width: thin` from `.op-mp-providers` (which overrode `::-webkit-scrollbar` on Chromium 121+ and drew native Windows `◀ ▶` arrow buttons) so both `.op-mp-providers` (`4px` horizontal pill) and `.op-mp-list` (`5px` vertical pill) render clean arrowless Obsidian Prism scrollbars.

## [1.0.0-preview.10] - 2026-12-05 (Smooth Caret `Shift+Enter` Newline Tracking)

### Fixed
- **Fixed smooth typing caret failing to drop to the new line after pressing `Shift+Enter`** (`src/client/features/smooth-caret.js`):
  - Added `resolveContentEditableCaretBox()` handling all Chromium + Lexical newline quirks: `<br>` + trailing sentinel `<br>` pairs where `Range.getClientRects()` stays stuck on line 1, single trailing `<br>` soft breaks, empty subsequent paragraphs (`<p><br></p>`), and `\n`-terminated `pre-wrap` text nodes.
  - Added `ResizeObserver` on the active composer, `beforeinput` tracking, and a 2-frame follow-up sync on `Enter`/`Backspace`/`Delete` so upward composer growth and async Lexical `<br>` commits are tracked smoothly without lag.
  - Replaced invisible `\u200b` mirror marker with `|` in `<textarea>` measurement so trailing newlines never collapse line height.
  - Added headless regression unit tests in `test/phase2-motion.test.mjs`.

## [1.0.0-preview.9] - 2026-12-05 (Provider Bar Horizontal Progress Scrollbar & Mouse-Wheel Scroll)

### Added
- **Horizontal progress scrollbar & vertical-wheel-to-horizontal scrolling on the provider pills bar** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - Replaced `scrollbar-width: none` / hidden webkit scrollbar on `.op-mp-providers` with a slim `4px` Obsidian Prism pill scrollbar (dark & light themes) that brightens on hover/drag so overflow progress is always visible and draggable.
  - Added a `{ passive: false }` `wheel` handler on `.op-mp-providers` that converts vertical mouse-wheel scrolling (`deltaY`) directly into horizontal `scrollLeft` movement with proper `deltaMode` scaling, while keeping trackpad horizontal gestures intact.
  - Added dynamic left/right edge fade cues (`data-scroll-l` / `data-scroll-r`) and auto-`scrollIntoView` when clicking partially visible edge pills.
  - Updated `src/shared/i18n.js` preview notice text to remove the hardcoded `preview.1` string, and added unit + CSS contract regression tests.

## [1.0.0-preview.8] - 2026-12-04 (Persistent Proximity Prism Rim on Click & Typing)

### Fixed
- **Prism Rim no longer vanishes when clicking into or typing inside the composer** (`src/client/features/prism-rim.js`):
  - Removed legacy `pointerdown`, `keydown`, and 600ms auto-clear timers that wiped the composer's iridescent rim as soon as the user clicked the input box or rested the pointer nearby (left over from when ephemeral menus were drawn on the overlay).
  - Now matches upstream Obsidian Prism behavior: stays steadily lit at `0fps` CPU cost while the cursor remains within proximity of the composer, refreshes position smoothly on scroll/resize, and clears cleanly when the pointer moves away, leaves the window, loses focus, or opens the model picker menu.

## [1.0.0-preview.7] - 2026-12-04 (Two-Stage Model Brand Detection for Relay/Proxy Providers)

### Fixed
- **Model identity now takes strict precedence over provider/relay names** (`src/client/features/model-picker.js`):
  - Refactored `detectModelBrand()` into a two-stage matcher: stage 1 inspects the model name & ID exclusively so models hosted under protocol/proxy providers (e.g. `Gemini 4 Neon · Antigravity` under `MAGPIE · ANTHROPIC`, or `DeepSeek` / `MiMo` under `openai-compatible`) always receive their true brand SVG glyph and signature slider theme.
  - Stage 2 falls back to provider aliases only when the model name/ID carries no recognizable family token.
  - Added regression test cases in `test/model-picker.test.mjs`.

## [1.0.0-preview.6] - 2026-12-04 (Neutralize DSH Inner 40px Menu Blur & 120fps Window-Capture Drag)

### Fixed
- **Eliminated hidden 40px Gaussian backdrop blur stall inside DSH `MenuSurface`** (`src/client/styles/model-picker.css`, `src/client/styles/surfaces.css`):
  - DSH's `MenuSurface` renders an inner `<div aria-hidden="true" class="_material_*">` with `backdrop-filter: var(--dsw-menu-backdrop-filter)` (`blur(40px) saturate(150%)`), forcing full-menu GPU readback blurs on every animated slider frame.
  - Neutralized `--dsw-menu-backdrop-filter: none !important` and hid the redundant inner `_material` layer on `[role="menu"][data-op-mp-enhanced="1"]`, eliminating compositor stalls during slider drag and auto-snap.
- **Fixed-width cached Canvas2D painting & zero CSS `clip-path` mask thrashing** (`src/client/features/model-picker.js`):
  - Canvas FX themes now paint at fixed full track width inside a 2D clip rect (`0..filledW`), keeping `washCache` and `getMergeMap` 100% hot with zero horizontal stretching and zero Blink `clip-path` mask reallocations.
- **Window-level capture drag, sign-safe smooth auto-snap & single-instance guard** (`src/client/features/model-picker.js`, `src/client/main.js`, `src/client/features/prism-rim.js`, `src/client/features/smooth-caret.js`):
  - Added capture-phase `window` drag listeners + `lostpointercapture` fallback, fixed overshoot clamp sign check (`v * e > 0`), tuned smooth `MOTION_SNAP` deceleration (`K=20, A=120`), deferred out-of-containment list badge writes during drag, yielded `prism-rim`/`smooth-caret`/`scan()` while menu is open or dragging, and added a `window.__dshObsidianPrismOwner` singleton guard against double-load conflicts on restart.

## [1.0.0-preview.5] - 2026-12-04 (120fps Lockstep Slider Engine & Zero-Jank Auto-Snap)

### Fixed
- **Eliminated drag stutter & auto-snap tearing inside DSH Desktop** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`, `src/client/features/prism-rim.js`):
  - Merged the spring tracker and procedural FX canvas into **one single lockstep `requestAnimationFrame` loop** (eliminating dual-rAF / `setTimeout(46ms)` desync during auto-snap).
  - Eliminated per-frame parent `--p` CSS variable cascade across 30+ child nodes: knob moves directly via pixel `knobSlide.style.transform = translate3d(Xpx, 0, 0)`, fill clips directly via pixel `fill.style.clipPath`, canvas themes skip redundant CSS gradient re-rasterization, and `.op-mp-track` isolates repaints with `contain: layout style paint`.
  - Cached track pixel width/height once on mount/`pointerdown` (zero `clientWidth`/`clientHeight` forced synchronous layout during drag or snap).
  - Deferred `dirAccess.select()` commit until the ~140ms auto-snap glide completes (with synchronous flush on menu close) and skipped rebuilding `.op-mp-list` / `clampMenuAboveTrigger()` on effort-only updates, removing the React/layout freeze right at pointer release.
  - Yielded `prism-rim.js` while the model picker menu is open so background canvas draws never compete with slider dragging.

## [1.0.0-preview.4] - 2026-12-04 (9-Brand Signature Effort Slider Suite + Rainbow Gemini & Xiaomi Glyph)

### Added
- **Full 9-brand signature Reasoning Effort slider system** (`src/client/features/slider-themes.js`, `src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - **Gemini (`gemini`)**: upgraded to an iconic Google 4-color chromatic prism rainbow spectrum (`#4285F4 → #9B72CB → #EA4335 → #FBBC04 → #34A853`), diagonal caustic sheen, twinkling 4-point Gemini stars, chromatic orb rim, and rainbow max-tier card aura.
  - **Claude (`claude`)**: Ultracode 6-row pixel-matrix dithering + `24×30` grip thumb with vertical notch (`|`).
  - **DeepSeek (`deepseek`)**: Abyssal bioluminescence — deep indigo-to-cyan caustic water waves, rising fluorescent micro-bubbles, and glowing cyan-core white orb.
  - **Xiaomi / MiMo (`xiaomi`)**: added Xiaomi brand detection (`MiMo-V2.5`, `MiMo-V2.5-Pro`, `Xiaomi`) + custom Xiaomi SVG glyph + Hyper Orange kinetic speed streaks + orange-dot rounded pill thumb.
  - **Qwen (`qwen`)**: intertwined violet/cyan dual-helix sinusoidal energy ribbons + astral-ring thumb.
  - **OpenAI / GPT (`openai`)**: precision emerald harmonic vertical equalizer bars + dual-notch vernier-caliper thumb (`||`).
  - **Kimi (`kimi`)**: midnight lunar moonlight tide + breathing silver halo + crescent-orb thumb.
  - **GLM / Zhipu (`zcode`)**: diagonal royal-blue crystal facet lattice + beveled diamond-facet prism thumb.
  - **Other / Fallback models (`codex`)**: classic blue-to-violet cosmic starfield with `28×28` pure-white circular orb and 22 flowing stars.

## [1.0.0-preview.3] - 2026-12-04 (Dual-Theme Effort Slider: Gemini/Codex Nebula & Claude Pixel Matrix)

### Added
- **Antigravity-parity dual-theme Reasoning Effort slider** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - **Gemini / DeepSeek / OpenAI / Default (`data-theme="codex"`)**: `28×28` pure-white circular orb, blue-to-violet cosmic nebula gradient, specular sweep beam, and 22 flowing starfield particles accelerating with `playbackRate`.
  - **Claude / Anthropic (`data-theme="claude"`)**: smoothly morphs into a `24×30` rounded-rectangle white grip thumb with vertical center notch, full 6-row Ultracode Pixel-Matrix Dithering canvas (`CLAUDE_DITHER.paint`, dark & light mode LUTs, 1.6s left-to-right sweep-in, multi-frequency horizontal shimmer waves), Claude slate-to-lavender violet palette, and visible crisp tick markers.
  - **Max-tier glowing card aura (`data-max="1"`)** and **value text rise animation (`op-mp-text-rise`)** on effort tier transitions.

## [1.0.0-preview.2] - 2026-12-04 (In-Place Model Picker & Silky Effort Slider Physics)

### Fixed
- **Zero slider style changes / flicker on model switch** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - Refactored the unified model panel into a persistent in-place skeleton so switching models or committing effort levels NEVER destroys the slider DOM, never resets the 22 flowing starfield animations, and preserves search focus & list scroll position.
  - Re-hides newly mounted native DSH `模型` / `推理等级` menu rows on every scan, caches per-model efforts against transient empty snapshots, and holds optimistic pending state until the live snapshot confirms it.
  - Fixed a bug where `data-energy` was gated on discrete tier index changes (causing star & nebula animations to stay paused after dragging/clicking from Off/Low to High/Max).
  - Mapped fill & nebula gradients cleanly to the filled width (`background-size: calc(14px + var(--p) * (100% - 28px)) 100%`) while preserving GPU `clip-path` zero-reflow rendering.
- **Refined slider drag & snap tactile feel**:
  - Adopted proven stable critically-damped `MOTION_DRAG` / `MOTION_SNAP` kinematics (`amax / 60 <= 0.5 * vmax`), stray post-release `ev.buttons === 0` guard, live midpoint detent feedback, smooth per-star reveal opacity, Web Animations `playbackRate` speed scaling without rewind, and uninterrupted snap-to-tick glide on release/click/keyboard.

## [1.0.0-preview.1] - 2026-12-04 (Preview Channel Reset)

### Changed
- Switched package version to prerelease preview channel (`1.0.0-preview.1`) during active polish and live DSH Desktop testing; will graduate to formal `1.0.0` once all visual and interactive details are finalized.

## [1.0.12] - 2026-12-04 (Full WebGL2 Optical Physical Water Vial)

### Upgraded
- **Ported full WebGL2 `#version 300 es` optical physical water vial** (`src/client/features/vial-core.js`, adapted under GPL-3.0-only from `RMvdesi/obsidian-prism`):
  - Exact `96×220` borosilicate / dark-obsidian SDF glass capsule with Fresnel air-chamber refraction, dome specular, animated iridescent glass rim, and vertical refraction thread.
  - 3D perspective elliptical meniscus & laser wave blade, capillary wall climb, 3-octave FBM ionized plasma column, weightless drifting micrometer stardust halftone matrix, rising 3D glowing bubbles, falling ionized droplets, and residual wall wetting films.
  - Dynamic right-hand laser graduated token scale ruler (`250k / 500k / 750k` scaled to real DSH `contextWindow`), interactive pointer finger-poke / click droplet splash / drag-to-slosh, hover-slice optical focus ring, automatic 2D high-craft fallback, and clean WebGL2 context teardown on popover close.

## [1.0.11] - 2026-12-04 (Remove Static Composer Rainbow Hairline)

### Fixed
- **Removed always-on rainbow top border on composer** (`src/client/styles/model-picker.css`, `src/client/features/prism-rim.js`): removed the static `[data-composer-card]::before` prismatic gradient hairline so the composer top edge stays clean when the cursor is not hovering near it; tightened pointer-proximity Prism Rim canvas reach (`130px`) and added `mouseleave` / `pointercancel` cleanup so the iridescent rim only appears on active pointer proximity.

## [1.0.10] - 2026-12-04 (Bulletproof 3-Item Footer Intercept & Unified Overview + Potion Vial)

### Improved
- **Window-level capture click interception & 5-level / geometric footer discovery** (`src/client/features/session-telemetry.js`): guarantees clicking ANY of DSH's 3 native bottom status items (`轮/步 · tok/s`, `tok · 缓存命中`, `17%`) reliably opens the single unified **Session Overview + Shallow-Water Potion Vial** popover right above them without DSH's separate mini-popovers competing.

## [1.0.9] - 2026-12-04 (Direct Native Bottom Telemetry Strip Integration)

### Changed
- **Zero extra toolbar pill**: removed the redundant telemetry pill inside `conversation.input.right` and bound our unified Obsidian Prism Context Vial & Session Telemetry popover **directly onto DSH's own bottom 3-item status strip** (`2 轮 7 步 · 307 tok/s | 1.3M tok · 缓存命中 72% | 17%`). Clicking any of those three native items now immediately opens the unified Obsidian Prism smoked-glass popover right above them.

## [1.0.8] - 2026-12-04 (Obsidian Prism Context Vial & Session Telemetry HUD)

### Added
- **Obsidian Prism Context Vial & Session Telemetry HUD** (`src/client/features/session-telemetry.js`, `src/client/styles/telemetry.css`):
  - Injects a compact smoked-glass telemetry pill into DSH's `conversation.input.right` toolbar (mini liquid bar + live context % + throughput / cache hit rate), matching Antigravity Obsidian Prism's inline status bar.
  - Clicking opens a smoked-glass telemetry popover above the composer with two tabs:
    - **Current Context (`当前上下文`)**: 24-node shallow-water physical glass vial (`实体试管` / `极简长条` mode switcher, click & drag-to-slosh), real DSH `contextPressure` & `contextBreakdown` 3-segment stacked bar (`System & Rules` / `Messages` / `Tool Output`) with 85% auto-compact line and interactive hover inspection, one-click `/compact` insert/copy, 4 live KPI cards (Billed Tokens, Cache Hit Rate, Throughput/Turns, Free Window), and Obsidian Prism literary book equivalent.
    - **All Sessions (`全部会话统计`)**: cross-session rollup from DSH `sessions.list` with range filter pills (`全部` / `30天` / `7天` / `今天`), global KPI cards, book equivalent, and clickable top sessions list (`uiWorkspace.openSession`).
- Retired the old standalone floating `#dsh-prism-vial-hud` capsule so it no longer overlaps `dsh-pet`.

## [1.0.7] - 2026-12-04 (In-Place Model Search Bar)

### Added
- **Obsidian Prism Recessed Search Bar** in the unified model selector (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - Instant multi-token fuzzy filtering across model names, IDs, providers, and brands (e.g., `v4 flash`, `xiaomi`, `tokenharbor`) with a one-click clear button and empty-state recovery action.
  - Updates `.op-mp-list` strictly in-place so typing never drops `<input>` focus (CJK IME safe) and never resets the Reasoning Effort slider's flowing starfield animations.
  - Keyboard ergonomics: `Enter` selects the first matched model, `ArrowDown` focuses the first row, `Escape` clears non-empty search text (or closes the menu natively when empty), and typing keys never leak to DSH's menu typeahead.

## [1.0.6] - 2026-12-04 (True Circular Effort Knob & Unified Spring Tracking)

### Fixed
- **Fixed squircle/rounded-square slider knob under DSH Desktop** (`src/client/styles/model-picker.css`): DSH Desktop applies a global `* { corner-shape: superellipse(1.5) }` rule in Chromium/Electron, turning `border-radius: 50%` knobs into squircles. Explicitly added `corner-shape: round !important;` to `.op-mp-knob`, `.op-mp-track`, `.op-mp-fill`, `.op-mp-glow`, `.op-mp-star-dot`, `.op-mp-tick`, and `.op-mp-provider-pill`, and matched the `28px` track + `28px` pure-white circular knob ("ball-in-a-tube") geometry of `dsh-codex-effort-slider`.
- **Unified fill + knob spring tracking** (`src/client/features/model-picker.js`): replaced mismatched CSS knob transitions with a single critically-damped rAF spring-follower driving both the GPU fill clip and circular knob on the same `--p` variable, plus 22 continuously flowing starfield particles scaled by energy level.

## [1.0.5] - 2026-12-04 (120fps GPU Effort Slider & Auto-Playing Starfield Nebula)

### Fixed
- **Eliminated slider animation reset & background rebuild thrashing** (`src/client/features/model-picker.js`): memoized panel render signatures and filtered `MutationObserver` to menu-relevant mutations only, preventing background updates (e.g. `dsh-pet` or chat streaming) from tearing down the slider DOM and resetting live CSS animations back to `t=0`.
- **Upgraded Reasoning Effort slider to 120fps GPU-only dragging** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - Caches `track.getBoundingClientRect()` once on `pointerdown` (zero layout reads on `pointermove`), coalesces pointer moves per `requestAnimationFrame`, and animates purely with GPU `transform: translate3d(...)`, `clip-path: inset(...)`, and `opacity` (zero `width`/`left` reflows, zero dynamic `box-shadow` re-rasterization, zero `backdrop-filter` drag stall).
  - Upgraded to 16 continuously flowing starfield particles + luminous purple nebula sweep that auto-plays immediately on menu open (never frozen by Windows `prefers-reduced-motion`, pausing only on `Off` tier or explicit Studio `motionLevel: 'off'`).

## [1.0.4] - 2026-12-04 (Model Panel Layout, `dsh-codex-effort-slider` Coexistence & Ghost Rim Fix)

### Fixed
- **Eliminated ghost rainbow lines after menus close** (`src/client/features/prism-rim.js`): scoped the pointer-proximity rim canvas strictly to persistent composer shells (`[data-composer-card]`, `[class*="_seat"]`) with live `isConnected` checks and immediate clear on `pointerdown`/`keydown`/`scroll`, preventing stale menu borders from lingering in mid-air.
- **Fixed model panel cramping and composer overlap** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`): added automatic upward viewport clamping above the trigger button, bounded scrollable model list (`overflow: hidden` outer frame), compact horizontal provider filter pills for multi-provider setups, spacious 34px row padding, and clean trailing dividers.
- **Seamless `dsh-codex-effort-slider` coexistence**: automatically detects `dsh-codex-effort-slider` and yields ownership of the official `推理等级` slider row and trigger effort text color (never duplicating sliders or fighting over trigger styles), while still rendering the built-in glowing slider when `dsh-codex-effort-slider` is not installed.

## [1.0.3] - 2026-12-04 (Obsidian Prism Unified Model Selector)

### Added
- **Unified Obsidian Prism Model Selector & Reasoning Effort Panel** (`src/client/features/model-picker.js`, `src/client/styles/model-picker.css`):
  - Transforms DSH's 2-level nested model menu into a single smoked-glass Obsidian Prism popover using DSH's public `ctx.modelDirectories.directoryFor(sessionId)` + `directory.select()` API (loaded via non-blocking Cordis `ctx.inject(...)`, 100% fail-open).
  - Direct flat model list with brand SVG glyphs (DeepSeek, Gemini, Claude, OpenAI, GLM/Zhipu, Qwen, Kimi), colored effort tier tags, frosted selected row with 2px left vertical glowing accent bar, and checkmark.
  - Integrated blue-to-violet glowing Reasoning Effort slider right below in the same panel (smooth local drag preview with single commit on release/keyboard to avoid DSH full-UI re-renders); safely hides only official Model & Effort rows so extra menu items stay intact and `dsh-codex-effort-slider` never double-renders.
  - Collapsed composer model trigger pill receives matching brand SVG glyph + effort color, plus signature subtle prismatic top-edge hairline on `[data-composer-card]`.
  - Toggleable live in Control Studio (`unifiedModelPicker`, default `true`) with lossless restoration on close/disable.

## [1.0.2] - 2026-12-04 (`dsh-pet` Coexistence & Free-Float Mascots)

### Changed
- **Native `dsh-pet` coexistence**: detects [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet) via Cordis client service `ctx.get('petApi7340')` (zero network) and auto-yields built-in mascots with zero bounding/constraint boxes.
- **No constraint box**: removed composer-box locking from built-in pixel mascots; defaulted `mascot` to `'off'` (recommended to pair with `dsh-pet`), and made optional built-in pixel mascots freely draggable anywhere on screen with persisted position.

## [1.0.1] - 2026-12-04 (Performance & DSH Visual Polish)

### Performance
- **Eliminated main-thread & GPU lag**:
  - Removed full-screen `filter: blur(36px/44px)` and continuous aura keyframe animations from `#dsh-prism-aura`, replacing them with zero-cost pure multi-stop radial gradients.
  - Restricted `backdrop-filter` glass blur to small popovers/menus (`[role="menu"]`, `[role="listbox"]`) instead of full-screen `[role="dialog"]` modals.
  - Changed `rippleMode` default to `'off'` (matching Obsidian Prism's zero-cost baseline), reduced cell count 5× (`24×30` at `dpr=1`), batched static fill draws into 1 state change, capped active wave rendering at 30fps, and removed `pointermove` wave storms (click-only excitation).
  - Kept `#dsh-prism-rim-overlay` persistent at `dpr=1` (no 32MB GPU texture thrashing on idle), removed `getComputedStyle` from pointer hot paths, and scoped targeting strictly to DSH `[class*="_seat"]` + open menus (max 6 boxes).
  - Converted pixel mascots from a continuous 150ms reflow loop to event-driven idle blinking (~0.25fps when idle) with zero `offsetParent`/`getBoundingClientRect` calls per tick.
  - Removed full `<main>` `textContent` serialization from the liquid vial; now samples at most 32 markdown/article blocks on a 6s timer.

### Visual Polish
- Fixed Light-mode `::highlight(op-stream-f0..f4)` ink colors using theme-adaptive `color-mix(in srgb, var(--op-ink-1) ..., transparent)`.
- Aligned `#dsh-prism-aura` to `z-index: 1` (proven DSH layering without washing out text) and dialed back default aura opacity for crisp contrast.
- Anchored pixel mascots cleanly to DSH's `[class*="_seat"]` composer lip and auto-hid them on non-chat views (Settings/Market).
- Slimmed the shallow-water context vial HUD to a compact `26×48px` optical capsule tucked cleanly at `bottom: 76px; right: 14px` so it never collides with bottom-right controls.
- Scoped Studio composer focus ring strictly to DSH `[class*="_seat"]` (no generic `<form>` shadows) and prevented button transition conflicts with `dsh-motion`.

## [1.0.0] - 2026-12-04 (Phases 3, 4 & 5 Complete)

### Added
- **Phase 3 — Custom Static & Video Wallpaper** (`src/client/features/wallpaper.js`, `src/host/index.js`): local IndexedDB image/video storage (`JPG/PNG/WebP/GIF/AVIF/MP4/WebM`) + optional host `webServer` read-only media route with HTTP `Range` streaming & strict path/symlink guards; opacity, blur, eye-care scrim, and conversation overlay sliders; `0fps` auto-pause on blur/hide and automatic ripple-canvas yielding.
- **Phase 4 — Desktop Pixel Mascots** (`src/client/features/pixel-mascots.js`): composer-docked `16×10` zero-outline pixel companions (`deepy`, `crab` dual, `quad` Deepy+Crab+Cat+Dragon) synced to DSH idle / typing / thinking / sleeping states with interactive click-hop.
- **Phase 4 — Shallow-Water Context Vial** (`src/client/features/liquid-vial.js`): 24-node 1D damped shallow-water physics + damped gravity pendulum + rising micro-bubbles visualizing live DSH context utilization (`128K` / `200K` / `512K` ceiling).
- **Phase 5 — Workbench & Reading Enhancements** (`src/client/features/workbench-enhancer.js`, `src/client/styles/workbench.css`): 5-level `CSS.highlights` ink streaming fade-in (observing `childList` only), collapsible long code blocks (`>= 48` lines), and minimalist Studio composer framing.
- Full Studio drawer controls for all Phase 3–5 settings and comprehensive physics/security/contract test suite (`test/phase3-5-features.test.mjs`).

## [0.2.0] - 2026-12-04 (Phase 2)

### Added
- **Character Matrix Ripple Canvas** (`src/client/features/matrix-ripple.js`): monospace glyph matrix with fractal cloud masking, 2D damped wave PDE propagation on clicks/pointer glides, palette-aware spectral prism colors, and automatic `0fps` idle sleep.
- **Pointer-Proximity Prism Rim Overlay** (`src/client/features/prism-rim.js`): single non-invasive viewport overlay rendering iridescent `1.6px` border highlights on composer containers, dialogs, and menus within pointer proximity with `1.6s` idle shrink.
- **FastDOM Smooth Typing Caret** (`src/client/features/smooth-caret.js`): fluid optical caret glide supporting both `<textarea>` (cached offscreen mirror) and `[contenteditable="true"]` editors with clean blur/dispose restoration.
- **4-Tier Damped-Spring Choreography** (`src/client/features/motion-engine.js`): analytical damped harmonic oscillator (`springLinear` / `SPRING_PRESETS`) with WAAPI driver and delegated tactile press/rebound feedback on interactive controls.
- Phase 2 motion controls inside the Shadow-DOM Prism Optical Studio (`motionLevel`, `rippleMode`, `prismRim`, `smoothCaret`, `springMotion`).
- Dedicated Phase 2 physics & contract test suite (`test/phase2-motion.test.mjs`).

## [0.1.0] - 2026-12-04 (Phase 1)

### Added
- Initial GPL-3.0-only DSH Cordis Web Bundle plugin scaffold (`package.json`, `cordis.patch.yml`, `skin.json`, `icon.svg`, `locale/zh.json`, `locale/en.json`, `LICENSE`, `NOTICE`, `THIRD_PARTY_NOTICES.md`).
- Zero-dependency deterministic build pipeline (`scripts/build.mjs`) producing root `index.js` and `client.js`.
- Four Obsidian Prism optical themes mapped onto DeepSeek Harness `--dsw-*` design tokens (`obsidian` dark, `warm` dark, `crystal` light, `alabaster` light) with automatic `body[data-ds-dark-theme]` sync.
- Five industrial accent tones (`follow`, `cobalt`, `iris`, `amber`, `mono`), three corner geometry scales (`sharp`, `balanced`, `soft`), chat/code font stacks, code ligatures toggle, smoked glass overlays, CJK reading rhythm, and GPU-composited bottom aura layer (`prism` / `neon`).
- Native `settings.general.item` controls and Shadow-DOM **Prism Optical Studio** drawer (`Ctrl+Alt+O`) with JSON export/import, bilingual `zh-CN`/`en` UI, and instant lossless toggle (`Ctrl+Alt+X`).
- Anti-FOUC host boot style hook via `webserver/index-inject`.
- Automated unit and contract tests (`npm test`).
