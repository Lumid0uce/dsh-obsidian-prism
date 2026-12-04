# Prism Optical for DSH (`dsh-obsidian-prism`)

**Optical UI & Motion Suite for DeepSeek Harness (DSH) — Community GPL-3.0 Port Inspired by Obsidian Prism**

[简体中文](./README.md) | English (Current) | [Phased Roadmap](./docs/ROADMAP.md) | [Changelog](./CHANGELOG.md)

> **License & Non-Affiliation Notice**
> This repository is an independent community port bringing the optical design language of [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) to **DeepSeek Harness (DSH)**. It is licensed under **GNU GPL-3.0-only** and preserves all upstream attribution and notices (see [`NOTICE`](./NOTICE) and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)). It is not an official release of RMvdesi and is not affiliated with or endorsed by RMvdesi, DeepSeek, or Google LLC.

---

## Complete Feature Suite (`v1.0.0-preview.7` · Preview Channel)

- **Four Optical Themes & Surfaces**: Obsidian Dark, Alabaster Warm Dark, Daylight Crystal Light, Warm Alabaster Light; 5 industrial accent tones, 3 corner scales, zero-blur GPU bottom aura (`Polar Silk` / `Abyssal Glow`), smoked glass overlays, typography & code ligatures.
- **Unified Model Selector & 9-Brand Signature Effort Slider**:
  - Single-layer smoked-glass model selector with in-place multi-token search, horizontal provider filter pills, brand SVG glyphs, and upward viewport clamping.
  - **9 Brand-Morphing Reasoning Effort Sliders** (two-stage model-first detection that works cleanly across relay/proxy providers, 120fps lockstep drag & smooth spring auto-snap):
    - **Gemini** (Google 4-color chromatic prism rainbow + 4-point sparkles), **Claude** (Ultracode 6-row pixel-matrix dithering + notched grip thumb), **DeepSeek** (abyssal caustic waves + rising micro-bubbles), **Xiaomi / MiMo** (Hyper Orange kinetic speed streaks + orange-dot pill thumb), **Qwen** (violet/cyan dual-helix ribbons), **OpenAI / GPT** (emerald harmonic equalizer + dual-notch vernier thumb), **Kimi** (lunar moonlight tide + silver halo), **GLM / Zhipu** (crystal facet lattice + diamond prism thumb), and **Other Models** (classic blue→violet cosmic starfield with 22 flowing stars).
  - Automatic coexistence with `dsh-codex-effort-slider`.
- **WebGL2 Physical Context Vial & Unified Session Overview**:
  - Binds directly to DSH's native bottom 3-item status strip (zero extra composer toolbar pill).
  - Full WebGL2 `#version 300 es` optical physical water vial (`96×220` borosilicate/obsidian glass, 3D meniscus, 3-octave FBM ionized plasma, 24-node shallow-water slosh, rising bubbles/droplets, dynamic laser token scale ruler, interactive poke/splash/slosh, automatic 2D fallback) paired with real-time Session Overview & All-Sessions analytics.
- **Ambient Motion, Custom Wallpaper & Workbench Polish**:
  - Character Matrix Ripple Canvas (default off), Pointer-Proximity Prism Rim, FastDOM Smooth Caret (`<textarea>` + `contenteditable`), 4-Tier Damped-Spring Engine, IndexedDB + optional host HTTP Range Static/Video Wallpaper (`0fps` auto-pause), `dsh-pet` (`petApi7340`) auto-yielding pixel mascots (default off), 5-level `CSS.highlights` ink streaming fade-in, and collapsible long code blocks (`>= 48` lines).
- **Native DSH Integration**: Zero external runtime dependencies, zero `:has()`, zero raw HTML injection, native `settings.general.item` rows + Shadow-DOM **Prism Optical Studio** (`Ctrl+Alt+O` / `Ctrl+Alt+X` / `?prism=off`).

> **Scope Note**: The Periodic Model Picker is intentionally excluded by design.

---

## Build, Test & Install

```bash
npm run verify

# Install directly from GitHub into your DSH desktop profile
dsh plugin --profile desktop add github:Lumid0uce/dsh-obsidian-prism

# Or install a local checkout
dsh plugin --profile desktop add <path-to>/dsh-obsidian-prism
```

---

## License

Licensed under **GNU General Public License v3.0 (`GPL-3.0-only`)**. See [`LICENSE`](./LICENSE), [`NOTICE`](./NOTICE), and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).
