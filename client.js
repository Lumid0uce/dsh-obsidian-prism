/**
 * dsh-obsidian-prism v1.0.8 — Built Browser Entry (do not edit directly; run `npm run build`)
 * Community DeepSeek Harness (DSH) port inspired by Obsidian Prism (RMvdesi/obsidian-prism).
 * License: GPL-3.0-only — see LICENSE, NOTICE, and THIRD_PARTY_NOTICES.md.
 */

window.__ModuleLoader__.load({
  id: "dsh-obsidian-prism",
  factory(require) {
    'use strict'

    const MODULE_ID = "dsh-obsidian-prism"
    const VERSION = "1.0.8"

    let React = null
    try {
      React = require('react')
    } catch {
      React = null
    }

    const BUNDLED_CSS = "/* --- src/client/styles/tokens.css --- */\n/* ============================================================================\n * Prism Optical for DSH (`dsh-obsidian-prism`) — Design Tokens & DSH Mapping\n * Phase 1: Four optical themes + 5 industrial accents + 3 corner scales + fonts\n *\n * Strictly scoped under `html[data-dsh-prism=\"on\"]` so disabling the theme\n * restores stock DeepSeek Harness visuals instantaneously and losslessly.\n * Zero `:has()` selectors to protect Blink style recalculation budgets.\n *\n * Ported for DeepSeek Harness on 2026-12-04 (GPL-3.0-only).\n * Upstream design tokens: Obsidian Prism (https://github.com/RMvdesi/obsidian-prism).\n * ========================================================================== */\n\nhtml[data-dsh-prism=\"on\"] {\n  --op-ease-out: cubic-bezier(0.16, 1, 0.3, 1);\n  --op-ease-standard: cubic-bezier(0.2, 0, 0, 1);\n  --op-ease-spring: cubic-bezier(0.34, 1.4, 0.64, 1);\n\n  --op-prism-cobalt: #4285F4;\n  --op-prism-iris: #9B72CB;\n  --op-prism-coral: #EA4335;\n  --op-prism-amber: #FBBC04;\n  --op-ambient-mul: 1;\n  --op-accent-mul: 1;\n  --op-aura-opacity: 0.72;\n\n  /* Default balanced radii */\n  --op-r-xs: 4px;\n  --op-r-sm: 8px;\n  --op-r-md: 12px;\n  --op-r-lg: 16px;\n  --op-r-xl: 20px;\n\n  /* Typography defaults (inherit host unless explicitly selected) */\n  --op-font-sans-default: 'Inter', 'Segoe UI Variable', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei UI', system-ui, sans-serif;\n  --op-font-mono-default: 'Cascadia Code', 'JetBrains Mono', Consolas, ui-monospace, monospace;\n}\n\n/* --------------------------------------------------------------------------\n * Theme 1: Daylight Crystal (obsidian + crystal + light)\n * -------------------------------------------------------------------------- */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"obsidian\"][data-dsh-prism-light=\"crystal\"] body:not([data-ds-dark-theme]) {\n  color-scheme: light;\n  --op-surface-0: #F4F7FB;\n  --op-surface-1: #FFFFFF;\n  --op-surface-2: #ECF1F9;\n  --op-surface-3: #E3ECF8;\n  --op-sidebar: #E8EEF6;\n  --op-overlay: rgba(15, 23, 42, 0.36);\n\n  --op-ink-1: #0F172A;\n  --op-ink-2: #334155;\n  --op-ink-3: #4B5B73;\n  --op-ink-4: #596880;\n  --op-ink-dim: #94A3B8;\n\n  --op-line-1: rgba(15, 23, 42, 0.11);\n  --op-line-2: rgba(15, 23, 42, 0.15);\n  --op-line-3: rgba(15, 23, 42, 0.20);\n  --op-line-4: rgba(15, 23, 42, 0.28);\n\n  --op-accent: #2563EB;\n  --op-accent-deep: #1D4ED8;\n  --op-accent-soft: rgba(37, 99, 235, 0.10);\n  --op-accent-soft-2: rgba(37, 99, 235, 0.16);\n  --op-on-accent: #FFFFFF;\n\n  --op-hover: rgba(15, 23, 42, 0.055);\n  --op-active: rgba(37, 99, 235, 0.12);\n  --op-menu: rgba(252, 253, 255, 0.94);\n  --op-menu-head: rgba(244, 247, 251, 0.96);\n  --op-popover: rgba(255, 255, 255, 0.94);\n  --op-toast-bg: #0F172A;\n  --op-toast-ink: #F8FAFC;\n  --op-tooltip-bg: #1E293B;\n  --op-switch-thumb: #FFFFFF;\n\n  --op-code-bg: #EDF2FA;\n  --op-code-banner: #E5EDF8;\n  --op-code-inline: #E9EFF8;\n  --op-bubble: #EAF1FB;\n  --op-bubble-hl: #DCE8FA;\n  --op-selection: rgba(37, 99, 235, 0.22);\n  --op-scroll: rgba(75, 91, 115, 0.34);\n  --op-scroll-hover: rgba(37, 99, 235, 0.56);\n\n  --op-specular: rgba(255, 255, 255, 0.94);\n  --op-menu-sheen: linear-gradient(180deg, rgba(255, 255, 255, 0.92), rgba(241, 246, 255, 0.45) 42%, transparent);\n  --op-shadow-1: 0 1px 3px rgba(15, 23, 42, 0.07), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --op-shadow-2: 0 6px 18px -4px rgba(15, 23, 42, 0.10), 0 2px 6px rgba(15, 23, 42, 0.05);\n  --op-shadow-3: 0 0 0 1px rgba(15, 23, 42, 0.08), 0 16px 38px -10px rgba(30, 58, 138, 0.18);\n  --op-aura-a: rgba(37, 99, 235, 0.12);\n  --op-aura-b: rgba(124, 58, 237, 0.09);\n  --op-aura-c: rgba(14, 165, 233, 0.10);\n}\n\n/* --------------------------------------------------------------------------\n * Theme 2: Obsidian Deep Space (obsidian + dark)\n * -------------------------------------------------------------------------- */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"obsidian\"] body[data-ds-dark-theme] {\n  color-scheme: dark;\n  --op-surface-0: #0B0B0E;\n  --op-surface-1: #141418;\n  --op-surface-2: #1C1C22;\n  --op-surface-3: #22232B;\n  --op-sidebar: #09090B;\n  --op-overlay: rgba(9, 9, 11, 0.74);\n\n  --op-ink-1: #F2F2F5;\n  --op-ink-2: #C4C4CE;\n  --op-ink-3: #8A8A98;\n  --op-ink-4: #626270;\n  --op-ink-dim: #464652;\n\n  --op-line-1: rgba(218, 228, 255, 0.055);\n  --op-line-2: rgba(218, 228, 255, 0.085);\n  --op-line-3: rgba(218, 228, 255, 0.13);\n  --op-line-4: rgba(218, 228, 255, 0.20);\n\n  --op-accent: #669DF6;\n  --op-accent-deep: #8AB4F8;\n  --op-accent-soft: rgba(102, 157, 246, 0.13);\n  --op-accent-soft-2: rgba(102, 157, 246, 0.21);\n  --op-on-accent: #FFFFFF;\n\n  --op-hover: rgba(255, 255, 255, 0.055);\n  --op-active: rgba(102, 157, 246, 0.16);\n  --op-menu: rgba(13, 14, 18, 0.92);\n  --op-menu-head: rgba(19, 20, 25, 0.96);\n  --op-popover: rgba(23, 24, 30, 0.92);\n  --op-toast-bg: #1A1E29;\n  --op-toast-ink: #F2F2F5;\n  --op-tooltip-bg: #1A1E29;\n  --op-switch-thumb: #F2F2F5;\n\n  --op-code-bg: #101218;\n  --op-code-banner: #151821;\n  --op-code-inline: #1A1E29;\n  --op-bubble: rgba(255, 255, 255, 0.055);\n  --op-bubble-hl: rgba(102, 157, 246, 0.16);\n  --op-selection: rgba(102, 157, 246, 0.28);\n  --op-scroll: rgba(146, 148, 156, 0.34);\n  --op-scroll-hover: rgba(214, 218, 228, 0.54);\n\n  --op-specular: rgba(255, 255, 255, 0.11);\n  --op-menu-sheen: linear-gradient(180deg, rgba(182, 206, 255, 0.06), rgba(255, 255, 255, 0.02) 24%, transparent 56%);\n  --op-shadow-1: 0 2px 6px rgba(0, 0, 0, 0.36);\n  --op-shadow-2: 0 8px 22px -6px rgba(0, 0, 0, 0.56), 0 2px 6px rgba(0, 0, 0, 0.34);\n  --op-shadow-3: 0 0 0 1px rgba(220, 230, 255, 0.09), 0 18px 44px -12px rgba(0, 0, 0, 0.72);\n  --op-aura-a: rgba(66, 133, 244, 0.24);\n  --op-aura-b: rgba(155, 114, 203, 0.18);\n  --op-aura-c: rgba(92, 198, 252, 0.16);\n}\n\n/* --------------------------------------------------------------------------\n * Theme 3: Warm Alabaster Light (warm light OR obsidian + alabaster light)\n * -------------------------------------------------------------------------- */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"warm\"] body:not([data-ds-dark-theme]),\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"obsidian\"][data-dsh-prism-light=\"alabaster\"] body:not([data-ds-dark-theme]) {\n  color-scheme: light;\n  --op-surface-0: #F6F4EE;\n  --op-surface-1: #FFFFFF;\n  --op-surface-2: #F1EEE6;\n  --op-surface-3: #EAE4D8;\n  --op-sidebar: #EBE6DC;\n  --op-overlay: rgba(32, 24, 16, 0.34);\n\n  --op-ink-1: #1C1814;\n  --op-ink-2: #3F3830;\n  --op-ink-3: #574F45;\n  --op-ink-4: #645B50;\n  --op-ink-dim: #9D9385;\n\n  --op-line-1: rgba(42, 32, 20, 0.11);\n  --op-line-2: rgba(42, 32, 20, 0.16);\n  --op-line-3: rgba(42, 32, 20, 0.22);\n  --op-line-4: rgba(42, 32, 20, 0.30);\n\n  --op-accent: #C25934;\n  --op-accent-deep: #B54D28;\n  --op-accent-soft: rgba(194, 89, 52, 0.11);\n  --op-accent-soft-2: rgba(194, 89, 52, 0.18);\n  --op-on-accent: #FFFFFF;\n\n  --op-hover: rgba(42, 32, 20, 0.055);\n  --op-active: rgba(194, 89, 52, 0.13);\n  --op-menu: rgba(253, 251, 247, 0.96);\n  --op-menu-head: rgba(246, 244, 238, 0.97);\n  --op-popover: rgba(255, 255, 255, 0.95);\n  --op-toast-bg: #2B241D;\n  --op-toast-ink: #FAF8F5;\n  --op-tooltip-bg: #2B241D;\n  --op-switch-thumb: #FFFFFF;\n\n  --op-code-bg: #EFECE3;\n  --op-code-banner: #E8E3D8;\n  --op-code-inline: #EFEBE1;\n  --op-bubble: #EFECE2;\n  --op-bubble-hl: #E7DFD1;\n  --op-selection: rgba(194, 89, 52, 0.22);\n  --op-scroll: rgba(102, 92, 78, 0.34);\n  --op-scroll-hover: rgba(194, 89, 52, 0.56);\n\n  --op-specular: rgba(255, 255, 255, 0.95);\n  --op-menu-sheen: linear-gradient(180deg, rgba(255, 255, 255, 0.95), rgba(250, 246, 238, 0.54) 42%, transparent);\n  --op-shadow-1: 0 1px 3px rgba(42, 32, 20, 0.07), 0 1px 2px rgba(42, 32, 20, 0.04);\n  --op-shadow-2: 0 6px 18px -4px rgba(68, 52, 32, 0.10), 0 2px 6px rgba(42, 32, 20, 0.05);\n  --op-shadow-3: 0 0 0 1px rgba(42, 32, 20, 0.08), 0 14px 32px -10px rgba(68, 52, 32, 0.16);\n  --op-aura-a: rgba(194, 89, 52, 0.10);\n  --op-aura-b: rgba(217, 119, 6, 0.08);\n  --op-aura-c: rgba(234, 88, 12, 0.08);\n}\n\n/* --------------------------------------------------------------------------\n * Theme 4: Alabaster Warm Charcoal Dark (warm + dark)\n * -------------------------------------------------------------------------- */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"warm\"] body[data-ds-dark-theme] {\n  color-scheme: dark;\n  --op-surface-0: #141413;\n  --op-surface-1: #1B1A18;\n  --op-surface-2: #22201D;\n  --op-surface-3: #2B2723;\n  --op-sidebar: #10100F;\n  --op-overlay: rgba(0, 0, 0, 0.64);\n\n  --op-ink-1: #F2EFE9;\n  --op-ink-2: #CEC8BC;\n  --op-ink-3: #A39E93;\n  --op-ink-4: #6E6A61;\n  --op-ink-dim: #524E47;\n\n  --op-line-1: rgba(245, 240, 230, 0.06);\n  --op-line-2: rgba(245, 240, 230, 0.09);\n  --op-line-3: rgba(245, 240, 230, 0.14);\n  --op-line-4: rgba(245, 240, 230, 0.22);\n\n  --op-accent: #D97757;\n  --op-accent-deep: #E59377;\n  --op-accent-soft: rgba(217, 119, 87, 0.14);\n  --op-accent-soft-2: rgba(217, 119, 87, 0.22);\n  --op-on-accent: #FFFFFF;\n\n  --op-hover: rgba(245, 240, 230, 0.055);\n  --op-active: rgba(217, 119, 87, 0.17);\n  --op-menu: rgba(24, 22, 20, 0.94);\n  --op-menu-head: rgba(27, 25, 23, 0.96);\n  --op-popover: rgba(25, 24, 22, 0.93);\n  --op-toast-bg: #23201D;\n  --op-toast-ink: #F2EFE9;\n  --op-tooltip-bg: #23201D;\n  --op-switch-thumb: #F2EFE9;\n\n  --op-code-bg: #171614;\n  --op-code-banner: #1E1C19;\n  --op-code-inline: #23201D;\n  --op-bubble: rgba(245, 240, 230, 0.06);\n  --op-bubble-hl: rgba(217, 119, 87, 0.17);\n  --op-selection: rgba(217, 119, 87, 0.28);\n  --op-scroll: rgba(180, 174, 162, 0.34);\n  --op-scroll-hover: rgba(217, 119, 87, 0.56);\n\n  --op-specular: rgba(255, 248, 236, 0.10);\n  --op-menu-sheen: linear-gradient(180deg, rgba(240, 180, 140, 0.07), rgba(255, 248, 236, 0.02) 24%, transparent 56%);\n  --op-shadow-1: 0 2px 6px rgba(0, 0, 0, 0.38);\n  --op-shadow-2: 0 10px 26px -6px rgba(0, 0, 0, 0.54), 0 2px 6px rgba(0, 0, 0, 0.34);\n  --op-shadow-3: 0 0 0 1px rgba(245, 235, 220, 0.10), 0 18px 42px -12px rgba(0, 0, 0, 0.72);\n  --op-aura-a: rgba(217, 119, 87, 0.24);\n  --op-aura-b: rgba(246, 189, 96, 0.16);\n  --op-aura-c: rgba(229, 147, 119, 0.15);\n}\n\n/* --------------------------------------------------------------------------\n * Five Industrial Accent Overrides (Dark & Light)\n * -------------------------------------------------------------------------- */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-accent=\"cobalt\"] body[data-ds-dark-theme] {\n  --op-accent: #669DF6;\n  --op-accent-deep: #8AB4F8;\n  --op-accent-soft: rgba(102, 157, 246, 0.14);\n  --op-accent-soft-2: rgba(102, 157, 246, 0.22);\n  --op-on-accent: #FFFFFF;\n  --op-aura-a: rgba(59, 130, 246, 0.25);\n  --op-aura-b: rgba(56, 189, 248, 0.18);\n  --op-aura-c: rgba(96, 165, 250, 0.16);\n}\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-accent=\"cobalt\"] body:not([data-ds-dark-theme]) {\n  --op-accent: #2563EB;\n  --op-accent-deep: #1D4ED8;\n  --op-accent-soft: rgba(37, 99, 235, 0.10);\n  --op-accent-soft-2: rgba(37, 99, 235, 0.17);\n  --op-on-accent: #FFFFFF;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-accent=\"iris\"] body[data-ds-dark-theme] {\n  --op-accent: #A58AF8;\n  --op-accent-deep: #BBA6FF;\n  --op-accent-soft: rgba(165, 138, 248, 0.15);\n  --op-accent-soft-2: rgba(165, 138, 248, 0.23);\n  --op-on-accent: #FFFFFF;\n  --op-aura-a: rgba(139, 92, 246, 0.26);\n  --op-aura-b: rgba(192, 132, 252, 0.18);\n  --op-aura-c: rgba(167, 139, 250, 0.16);\n}\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-accent=\"iris\"] body:not([data-ds-dark-theme]) {\n  --op-accent: #7C3AED;\n  --op-accent-deep: #6D28D9;\n  --op-accent-soft: rgba(124, 58, 237, 0.10);\n  --op-accent-soft-2: rgba(124, 58, 237, 0.17);\n  --op-on-accent: #FFFFFF;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-accent=\"amber\"] body[data-ds-dark-theme] {\n  --op-accent: #F2B84B;\n  --op-accent-deep: #F6CB75;\n  --op-accent-soft: rgba(242, 184, 75, 0.15);\n  --op-accent-soft-2: rgba(242, 184, 75, 0.24);\n  --op-on-accent: #14120E;\n  --op-aura-a: rgba(245, 158, 11, 0.24);\n  --op-aura-b: rgba(234, 88, 12, 0.16);\n  --op-aura-c: rgba(251, 191, 36, 0.15);\n}\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-accent=\"amber\"] body:not([data-ds-dark-theme]) {\n  --op-accent: #D97706;\n  --op-accent-deep: #B45309;\n  --op-accent-soft: rgba(217, 119, 6, 0.11);\n  --op-accent-soft-2: rgba(217, 119, 6, 0.18);\n  --op-on-accent: #FFFFFF;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-accent=\"mono\"] body[data-ds-dark-theme] {\n  --op-accent: #D4D7E0;\n  --op-accent-deep: #E2E5EE;\n  --op-accent-soft: rgba(212, 215, 224, 0.12);\n  --op-accent-soft-2: rgba(212, 215, 224, 0.20);\n  --op-on-accent: #0E0F14;\n  --op-accent-mul: 0.36;\n  --op-aura-a: rgba(226, 232, 240, 0.14);\n  --op-aura-b: rgba(148, 163, 184, 0.10);\n  --op-aura-c: rgba(203, 213, 225, 0.10);\n}\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-accent=\"mono\"] body:not([data-ds-dark-theme]) {\n  --op-accent: #334155;\n  --op-accent-deep: #1E293B;\n  --op-accent-soft: rgba(51, 65, 85, 0.10);\n  --op-accent-soft-2: rgba(51, 65, 85, 0.16);\n  --op-on-accent: #F8FAFC;\n  --op-accent-mul: 0.36;\n}\n\n/* --------------------------------------------------------------------------\n * Three Corner Geometry Scales\n * -------------------------------------------------------------------------- */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-corners=\"sharp\"] {\n  --op-r-xs: 2px;\n  --op-r-sm: 4px;\n  --op-r-md: 8px;\n  --op-r-lg: 10px;\n  --op-r-xl: 14px;\n}\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-corners=\"balanced\"] {\n  --op-r-xs: 4px;\n  --op-r-sm: 8px;\n  --op-r-md: 12px;\n  --op-r-lg: 16px;\n  --op-r-xl: 20px;\n}\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-corners=\"soft\"] {\n  --op-r-xs: 6px;\n  --op-r-sm: 10px;\n  --op-r-md: 15px;\n  --op-r-lg: 20px;\n  --op-r-xl: 24px;\n}\n\n/* --------------------------------------------------------------------------\n * Semantic Mapping onto DeepSeek Harness `--dsw-*` Design Tokens\n * (Obsidian / Warm own global colors & optical contrast with higher specificity\n * than Cyrene while preserving Cyrene's splash, brand emblem, chat watermark &\n * thinking note; switch `palette=\"host\"` anytime to hand colors back to Cyrene.)\n * -------------------------------------------------------------------------- */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) body {\n  --dsw-alias-bg-base: var(--op-surface-0);\n  --dsw-alias-bg-layer-1: var(--op-surface-1);\n  --dsw-alias-bg-layer-2: var(--op-surface-1);\n  --dsw-alias-bg-layer-3: var(--op-surface-2);\n  --dsw-alias-bg-module-platform: var(--op-surface-2);\n  --dsw-alias-bg-multi-select: var(--op-accent-soft);\n  --dsw-alias-bg-overlay: var(--op-overlay);\n  --dsw-alias-bg-skeleton: var(--op-hover);\n  --dsw-alias-bg-document-preview: var(--op-surface-2);\n  --dsw-alias-bg-document-selection: var(--op-selection);\n  --dsw-alias-label-document-preview: var(--op-ink-2);\n\n  --dsw-alias-label-primary: var(--op-ink-1);\n  --dsw-alias-label-primary-dimmed: var(--op-ink-1);\n  --dsw-alias-label-primary-bluish: var(--op-accent-deep);\n  --dsw-alias-label-primary-foreground: var(--op-on-accent);\n  --dsw-alias-label-primary-inverted: var(--op-surface-0);\n  --dsw-alias-label-secondary: var(--op-ink-2);\n  --dsw-alias-label-tertiary: var(--op-ink-3);\n  --dsw-alias-label-caption: var(--op-ink-4);\n  --dsw-alias-label-dimmed: var(--op-ink-dim);\n  --dsw-alias-label-deep-diving: var(--op-accent);\n  --dsw-alias-label-deep-diving-shimmer: var(--op-accent-deep);\n\n  --dsw-alias-border-l1: var(--op-line-1);\n  --dsw-alias-border-l2: var(--op-line-2);\n  --dsw-alias-border-l2-darkmode-thin: var(--op-line-1);\n  --dsw-alias-border-l3: var(--op-line-3);\n  --dsw-alias-border-l4: var(--op-line-4);\n  --dsw-alias-border-selected: var(--op-accent);\n  --dsw-alias-settings-card-stroke: var(--op-line-2);\n\n  --dsw-alias-brand-primary: var(--op-accent);\n  --dsw-alias-brand-text: var(--op-ink-1);\n  --dsw-alias-brand-primary-invert: var(--op-surface-0);\n  --dsw-alias-button-primary-fill: var(--op-accent);\n  --dsw-alias-button-primary-hover: var(--op-accent-deep);\n  --dsw-alias-button-primary-dimmed: var(--op-accent-soft);\n  --dsw-alias-button-info-fill: var(--op-accent);\n  --dsw-alias-button-info-hover: var(--op-accent-deep);\n  --dsw-alias-button-elevated-fill: var(--op-surface-2);\n  --dsw-alias-button-floating-fill: var(--op-surface-1);\n  --dsw-alias-button-floating-hover: var(--op-surface-2);\n  --dsw-alias-button-ghost-active-fill: var(--op-accent-soft);\n  --dsw-alias-button-ghost-active-hover: var(--op-accent-soft-2);\n  --dsw-alias-button-ghost-active-border: var(--op-line-3);\n  --dsw-alias-appearance-selected-fill: var(--op-accent-soft);\n  --dsw-alias-appearance-selected-border: var(--op-accent);\n  --dsw-alias-state-business-primary: var(--op-accent);\n  --dsw-alias-state-business-tertiary: var(--op-accent-soft);\n  --dsw-alias-link: var(--op-accent-deep);\n  --dsw-alias-menu-icon: var(--op-ink-2);\n\n  --dsw-alias-card-fill: var(--op-surface-1);\n  --dsw-alias-card-fill-hover: var(--op-surface-2);\n  --dsw-alias-card-tile-fill: var(--op-hover);\n  --dsw-alias-hovercard-bg: var(--op-popover);\n  --dsw-alias-hovercard-label-primary: var(--op-ink-1);\n  --dsw-alias-hovercard-label-secondary: var(--op-ink-2);\n  --dsw-alias-hovercard-label-tertiary: var(--op-ink-3);\n  --dsw-alias-turn-trigger-bg: var(--op-hover);\n  --dsw-alias-turn-trigger-bg-hover: var(--op-active);\n\n  --dsw-alias-interactive-bg-hover: var(--op-hover);\n  --dsw-alias-interactive-bg-hover-solid: var(--op-surface-2);\n  --dsw-alias-interactive-bg-hover-accent: var(--op-active);\n  --dsw-alias-interactive-bg-active: var(--op-active);\n\n  --dsw-menu-surface-fill: var(--op-menu);\n  --dsw-specific-menu: var(--op-menu);\n  --dsw-alias-menu-group-header-fill: var(--op-menu-head);\n  --dsw-alias-toast-bg: var(--op-toast-bg);\n  --dsw-alias-toast-label: var(--op-toast-ink);\n  --dsw-alias-tooltip-bg: var(--op-tooltip-bg);\n  --dsw-alias-switch-thumb: var(--op-switch-thumb);\n  --dsw-alias-settings-card-fill: var(--op-surface-1);\n\n  --dsw-specific-sidebar-fill: var(--op-sidebar);\n  --dsw-specific-sidebar-tint: color-mix(in srgb, var(--op-sidebar) 58%, transparent);\n  --dsw-specific-sidebar-glass-fill: var(--op-hover);\n  --dsw-specific-sidebar-glass-hover: var(--op-active);\n  --dsw-specific-sidebar-glass-collapsed-fill: var(--op-hover);\n  --dsw-specific-sidebar-glass-collapsed-hover: var(--op-active);\n  --dsw-specific-sidebar-wash-top: color-mix(in srgb, var(--op-accent) 7%, transparent);\n  --dsw-specific-sidebar-wash-bottom: color-mix(in srgb, var(--op-accent) 4%, transparent);\n  --dsw-specific-sidebar-nav-item-active: var(--op-accent-soft);\n  --dsw-specific-sidebar-nav-item-active-accent: var(--op-accent-soft-2);\n  --dsw-specific-sidebar-nav-item-hover: var(--op-hover);\n  --dsw-specific-input-major: var(--op-surface-1);\n  --dsw-specific-selector: var(--op-surface-2);\n  --dsw-specific-tip: var(--op-surface-2);\n  --dsw-specific-bubble: var(--op-bubble);\n  --dsw-specific-bubble-highlight: var(--op-bubble-hl);\n\n  --dsw-alias-markdown-code-block: var(--op-code-bg);\n  --dsw-alias-markdown-code-block-banner: var(--op-code-banner);\n  --dsw-alias-markdown-inline-code: var(--op-code-inline);\n  --dsw-alias-markdown-tag: var(--op-surface-2);\n  --dsw-alias-markdown-placeholder: var(--op-surface-2);\n  --dsw-alias-markdown-citation: var(--op-surface-2);\n\n  --dsh-scrollbar-thumb: var(--op-scroll);\n  --dsh-scrollbar-thumb-hover: var(--op-scroll-hover);\n  --dsw-alias-scrollbar-bg-l1: var(--op-scroll);\n  --dsw-alias-scrollbar-bg-l2: var(--op-scroll);\n  --dsw-alias-scrollbar-hover-l1: var(--op-scroll-hover);\n  --dsw-alias-scrollbar-hover-l2: var(--op-scroll-hover);\n  --dsw-elevation-stroke-color: var(--op-line-2);\n  --dsw-elevation-soft: var(--op-shadow-1);\n  --dsw-elevation-panel: 0 0 0 0.5px var(--dsw-elevation-stroke-color), var(--op-shadow-2);\n  --dsw-elevation-prominent: 0 0 0 0.5px var(--dsw-elevation-stroke-color), var(--op-shadow-3);\n  --dsw-shadow-lv1: var(--op-shadow-1);\n  --dsw-shadow-lv1-blur: var(--op-shadow-1);\n  --dsw-shadow-lv2: var(--op-shadow-2);\n  --dsw-shadow-lv3: var(--op-shadow-3);\n}\n\n/* Radii apply under Obsidian / Warm palettes (yields when palette=\"host\" or host-first conflict yield) */\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) body {\n  --dsw-radius-xs: var(--op-r-xs);\n  --dsw-radius-sm: var(--op-r-sm);\n  --dsw-radius-md: var(--op-r-md);\n  --dsw-radius-lg: var(--op-r-lg);\n  --dsw-radius-xl: var(--op-r-xl);\n  --dsw-radius-panel: var(--op-r-lg);\n}\n\n/* Harmonize Cyrene's pink/purple ambient wash when Obsidian / Warm leads the canvas\n   so deep obsidian stays crisp while Cyrene's watermark, flower brand, splash & ♪ stay vivid */\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"])[data-cyrene=\"on\"] #cy-theme-ambient {\n  opacity: 0.16 !important;\n}\n\n/* Preserve Cyrene's signature pink/lavender thinking shimmer (`♪ 与你一起，我们无所不能 / 用时…`)\n   when Cyrene is active alongside Obsidian / Warm optical canvas */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"])[data-cyrene=\"on\"] body {\n  --dsw-alias-label-deep-diving: var(--cy-brand, var(--cy-accent, var(--op-accent)));\n  --dsw-alias-label-deep-diving-shimmer: var(--cy-brand-hover, var(--cy-accent-deep, var(--op-accent-deep)));\n}\n\n/* --------------------------------------------------------------------------\n * Live Coexistence Token Bridge for `dsh-theme-cyrene` (`palette=\"host\"` or `host-first`)\n * When yielding global colors to Cyrene, every Prism overlay dynamically adopts\n * Cyrene's live `--cy-*` palette!\n * -------------------------------------------------------------------------- */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] body,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-ext-theme-yield=\"1\"][data-cyrene=\"on\"] body {\n  --op-surface-0: var(--cy-surface-0, var(--dsw-alias-bg-base));\n  --op-surface-1: var(--cy-surface-1, var(--dsw-alias-bg-layer-1));\n  --op-surface-2: var(--cy-surface-2, var(--dsw-alias-bg-layer-2));\n  --op-surface-3: var(--cy-surface-3, var(--dsw-alias-bg-layer-3));\n  --op-sidebar: var(--cy-sidebar, var(--dsw-specific-sidebar-fill));\n  --op-overlay: var(--cy-overlay, var(--dsw-alias-bg-overlay));\n\n  --op-ink-1: var(--cy-ink, var(--dsw-alias-label-primary));\n  --op-ink-2: var(--cy-ink-2, var(--dsw-alias-label-secondary));\n  --op-ink-3: var(--cy-ink-3, var(--dsw-alias-label-tertiary));\n  --op-ink-4: var(--cy-ink-4, var(--dsw-alias-label-caption));\n  --op-ink-dim: var(--cy-ink-dim, var(--dsw-alias-label-dimmed));\n\n  --op-line-1: var(--cy-line-1, var(--dsw-alias-border-l1));\n  --op-line-2: var(--cy-line-2, var(--dsw-alias-border-l2));\n  --op-line-3: var(--cy-line-3, var(--dsw-alias-border-l3));\n  --op-line-4: var(--cy-line-4, var(--dsw-alias-border-l4));\n\n  --op-accent: var(--cy-accent, var(--dsw-alias-brand-primary));\n  --op-accent-deep: var(--cy-accent-deep, var(--cy-brand, var(--dsw-alias-brand-primary)));\n  --op-accent-soft: var(--cy-accent-soft, rgba(160, 140, 220, 0.14));\n  --op-accent-soft-2: var(--cy-accent-soft-2, rgba(160, 140, 220, 0.22));\n  --op-on-accent: var(--cy-on-brand, #FFFFFF);\n\n  --op-hover: var(--cy-hover, var(--dsw-alias-interactive-bg-hover));\n  --op-active: var(--cy-active, var(--dsw-alias-interactive-bg-active));\n  --op-menu: var(--cy-menu, var(--dsw-specific-menu));\n  --op-popover: var(--cy-menu, var(--cy-surface-1, var(--dsw-specific-menu)));\n  --op-menu-head: var(--cy-menu-head, var(--cy-surface-2));\n  --op-toast-bg: var(--cy-toast-bg, var(--cy-surface-2));\n  --op-toast-ink: var(--cy-toast-ink, var(--cy-ink));\n  --op-tooltip-bg: var(--cy-tooltip-bg, var(--cy-surface-2));\n  --op-switch-thumb: var(--cy-switch-thumb, #FFFFFF);\n\n  --op-bubble: var(--cy-bubble, var(--dsw-specific-bubble));\n  --op-bubble-hl: var(--cy-bubble-hl, var(--dsw-specific-bubble-highlight));\n  --op-selection: var(--cy-selection, var(--dsw-alias-bg-document-selection));\n  --op-scroll: var(--cy-scroll, var(--dsh-scrollbar-thumb));\n  --op-scroll-hover: var(--cy-scroll-hover, var(--dsh-scrollbar-thumb-hover));\n  --op-menu-sheen: linear-gradient(180deg, color-mix(in srgb, var(--cy-accent, #ffffff) 9%, transparent), transparent 46%);\n}\n\n/* --------------------------------------------------------------------------\n * Typography Overrides (Chat & Code Fonts + Ligatures)\n * -------------------------------------------------------------------------- */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-chat-font=\"system-sans\"] body {\n  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI Variable', 'Segoe UI', 'PingFang SC', 'Microsoft YaHei UI', system-ui, sans-serif;\n}\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-chat-font=\"noto-sans\"] body {\n  font-family: 'Noto Sans SC', 'Noto Sans', 'PingFang SC', 'Microsoft YaHei UI', system-ui, sans-serif;\n}\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-chat-font=\"inter\"] body {\n  font-family: 'Inter', 'Segoe UI Variable', 'PingFang SC', 'Noto Sans SC', system-ui, sans-serif;\n}\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-chat-font=\"harmony\"] body {\n  font-family: 'HarmonyOS Sans SC', 'HarmonyOS Sans', 'PingFang SC', 'Microsoft YaHei UI', system-ui, sans-serif;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-code-font=\"jetbrains\"] {\n  --op-code-stack: 'JetBrains Mono', 'Cascadia Code', 'Fira Code', Consolas, ui-monospace, monospace;\n}\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-code-font=\"cascadia\"] {\n  --op-code-stack: 'Cascadia Code', 'Cascadia Mono', 'Fira Code', Consolas, ui-monospace, monospace;\n}\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-code-font=\"sfmono\"] {\n  --op-code-stack: 'SF Mono', SFMono-Regular, Menlo, Monaco, Consolas, ui-monospace, monospace;\n}\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-code-font=\"jetbrains\"] pre,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-code-font=\"jetbrains\"] code,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-code-font=\"cascadia\"] pre,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-code-font=\"cascadia\"] code,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-code-font=\"sfmono\"] pre,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-code-font=\"sfmono\"] code {\n  font-family: var(--op-code-stack);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-ligatures=\"1\"] pre,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-ligatures=\"1\"] code {\n  font-variant-ligatures: contextual common-ligatures;\n  font-feature-settings: \"calt\" 1, \"liga\" 1;\n}\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-ligatures=\"0\"] pre,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-ligatures=\"0\"] code {\n  font-variant-ligatures: none;\n  font-feature-settings: \"calt\" 0, \"liga\" 0;\n}\n\n\n/* --- src/client/styles/surfaces.css --- */\n/* ============================================================================\n * Prism Optical for DSH — Smoked Glass Surfaces, Scrollbars, Reading & Aura\n * Zero `filter: blur()` full-screen passes, zero continuous aura animations,\n * zero `:has()` selectors. Strictly scoped under `html[data-dsh-prism=\"on\"]`.\n * ========================================================================== */\n\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) ::selection {\n  background: var(--op-selection, rgba(102, 157, 246, 0.25));\n  color: inherit;\n}\n\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) ::-webkit-scrollbar {\n  width: 6px;\n  height: 6px;\n}\n\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) ::-webkit-scrollbar-track {\n  background: transparent;\n}\n\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) ::-webkit-scrollbar-thumb {\n  background-color: var(--op-scroll, rgba(146, 148, 156, 0.34));\n  border-radius: 999px;\n}\n\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) ::-webkit-scrollbar-thumb:hover {\n  background-color: var(--op-scroll-hover, rgba(214, 218, 228, 0.54));\n}\n\n/* Windows title strip continuity */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-chrome=\"canvas\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) body > span[style*=\"--dsw-specific-sidebar-fill\"] {\n  background-color: var(--op-surface-0) !important;\n}\n\n/* Smoked Glass popovers & dropdown menus ONLY (yields backdrop blur if an external glass engine is active) */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-glass=\"1\"]:not([data-dsh-prism-ext-glass=\"1\"]) [role=\"menu\"]:not([data-op-mp-enhanced=\"1\"]),\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-glass=\"1\"]:not([data-dsh-prism-ext-glass=\"1\"]) [role=\"listbox\"] {\n  backdrop-filter: blur(12px) saturate(125%);\n  -webkit-backdrop-filter: blur(12px) saturate(125%);\n  box-shadow: inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.1)), var(--dsw-shadow-lv3);\n  background-image: var(--op-menu-sheen, none);\n}\n\n/* Crisp specular hairline on dialogs without expensive full-screen backdrop blur */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-glass=\"1\"] [role=\"dialog\"] {\n  box-shadow: inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.1)), var(--dsw-shadow-lv3);\n}\n\n/* Subtle DSH hero & empty-state typography tint matching active palette */\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]) [class*=\"_composerHero\"] [class*=\"_headline\"] {\n  letter-spacing: -0.015em;\n}\n\n/* CJK prose reading rhythm */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-cjk=\"1\"] article p,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-cjk=\"1\"] article li,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-cjk=\"1\"] .markdown-body p,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-cjk=\"1\"] .markdown-body li {\n  line-height: 1.72;\n  letter-spacing: 0.006em;\n}\n\n/* --------------------------------------------------------------------------\n * Dual Light Theme Porcelain Refinement (upstream v1.0.9 #356)\n * Eliminates double borders on light + soft rounded overlay menus & popovers.\n * -------------------------------------------------------------------------- */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-glass=\"1\"] body:not([data-ds-dark-theme]) [role=\"menu\"]:not([data-op-mp-enhanced=\"1\"]),\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-glass=\"1\"] body:not([data-ds-dark-theme]) [role=\"listbox\"] {\n  border-color: rgba(15, 23, 42, 0.11);\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.94), 0 14px 34px -10px rgba(30, 58, 138, 0.16), 0 2px 6px rgba(15, 23, 42, 0.06);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-corners=\"soft\"] body:not([data-ds-dark-theme]) [role=\"menu\"],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-corners=\"soft\"] body:not([data-ds-dark-theme]) [role=\"listbox\"] {\n  outline: none !important;\n}\n\n/* --------------------------------------------------------------------------\n * Ch22 Visual Accents — On-Demand User Message Bubble Material (`prism` / `aura`)\n * Zero extra styles when `bubbleStyle === 'classic'`. Zero `:has()` selectors.\n * -------------------------------------------------------------------------- */\nhtml[data-dsh-prism=\"on\"] {\n  --op-bub-prism-fill: linear-gradient(180deg, #121318 0%, #0F1015 56%, #0E0F13 100%);\n  --op-bub-prism-edge: linear-gradient(180deg, #DCE8FA24 0%, #D2E0F80D 22%, #D2E0F806 58%, #D2E0F803 100%);\n  --op-bub-prism-sh: inset 0 1px 0 #FFFFFF0D, 0 6px 18px -12px #000000B8;\n  --op-bub-prism-hrim: linear-gradient(142deg, #C4DEFF6B 0%, #8EBCF62E 14%, #DCE6F814 38%, #DCE6F808 70%, #E8B88624 90%, #F4CA9842 100%);\n  --op-bub-prism-hsheen: linear-gradient(150deg, #D6E6FF0E 0%, #9AC2F806 26%, transparent 56%, #EEBA8406 100%);\n  --op-bub-prism-hsh: inset 0 1px 0 #E0EEFF22, inset 0 -1px 0 #F0C08A0D;\n  --op-bub-aura-fill: radial-gradient(88% 140% at 10% 6%, #72A6F618 0%, transparent 64%), radial-gradient(86% 136% at 92% 96%, #E0A06C12 0%, transparent 66%), linear-gradient(180deg, #12141BE6 0%, #0E0F14C7 100%);\n  --op-bub-aura-hfill: radial-gradient(92% 144% at 12% 4%, #7CB2FF1A 0%, transparent 66%), radial-gradient(88% 140% at 90% 96%, #EAAA7214 0%, transparent 66%), linear-gradient(180deg, #FFFFFF08 0%, transparent 65%);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"warm\"] body[data-ds-dark-theme] {\n  --op-bub-prism-fill: linear-gradient(180deg, #1A1816 0%, #171614 58%, #161513 100%);\n  --op-bub-prism-edge: linear-gradient(180deg, #F8ECDA22 0%, #F2E4D00D 22%, #F2E4D006 58%, #F2E4D003 100%);\n  --op-bub-prism-hrim: linear-gradient(142deg, #F8E8D261 0%, #E4AE8430 14%, #F5E8D612 38%, #F5E8D608 70%, #E2926629 90%, #F0A87847 100%);\n  --op-bub-prism-hsheen: linear-gradient(150deg, #FFF0DC0D 0%, #E0986C06 26%, transparent 56%, #D9775708 100%);\n  --op-bub-aura-fill: radial-gradient(88% 140% at 10% 6%, #D4C6B214 0%, transparent 64%), radial-gradient(86% 136% at 92% 96%, #DB805616 0%, transparent 66%), linear-gradient(180deg, #1B1916E6 0%, #161513C7 100%);\n  --op-bub-aura-hfill: radial-gradient(92% 144% at 12% 4%, #E2D4BE16 0%, transparent 66%), radial-gradient(88% 140% at 90% 96%, #E68C5E18 0%, transparent 66%), linear-gradient(180deg, #FFF6E808 0%, transparent 65%);\n}\n\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) {\n  --op-bub-prism-fill: linear-gradient(180deg, #FFFFFF 0%, #FAFBFD 60%, #F7F9FD 100%);\n  --op-bub-prism-edge: linear-gradient(180deg, #1E3A8A22 0%, #0F172A10 28%, #0F172A0A 72%, #0F172A07 100%);\n  --op-bub-prism-sh: inset 0 1px 0 #FFFFFF, 0 4px 14px -10px #1E3A8A18;\n  --op-bub-prism-hrim: linear-gradient(142deg, #2563EB5C 0%, #6366F128 14%, #0F172A10 42%, #0F172A09 72%, #D9770626 90%, #E0823442 100%);\n  --op-bub-prism-hsheen: linear-gradient(150deg, #3B82F60A 0%, transparent 52%, #D9770606 100%);\n  --op-bub-prism-hsh: inset 0 1px 0 #FFFFFF, 0 8px 20px -12px #2563EB22;\n  --op-bub-aura-fill: radial-gradient(88% 140% at 10% 6%, #3B82F61A 0%, transparent 64%), radial-gradient(86% 136% at 92% 96%, #D98C4814 0%, transparent 66%), linear-gradient(180deg, #FFFFFFE6 0%, #F6FAFFBA 100%);\n  --op-bub-aura-hfill: radial-gradient(92% 144% at 12% 4%, #3B82F616 0%, transparent 66%), radial-gradient(88% 140% at 90% 96%, #D98C4812 0%, transparent 66%), linear-gradient(180deg, #FFFFFF42 0%, transparent 65%);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"warm\"] body:not([data-ds-dark-theme]),\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"obsidian\"][data-dsh-prism-light=\"alabaster\"] body:not([data-ds-dark-theme]) {\n  --op-bub-prism-fill: linear-gradient(180deg, #FFFDF9 0%, #FBF8F1 60%, #F8F5EC 100%);\n  --op-bub-prism-edge: linear-gradient(180deg, #44342024 0%, #2A201412 28%, #2A20140A 72%, #2A201407 100%);\n  --op-bub-prism-sh: inset 0 1px 0 #FFFFFF, 0 4px 14px -10px #44342018;\n  --op-bub-prism-hrim: linear-gradient(142deg, #40668A52 0%, #907A6224 14%, #2A201410 42%, #2A201409 72%, #C259342B 90%, #C259344A 100%);\n  --op-bub-aura-fill: radial-gradient(88% 140% at 10% 6%, #54769815 0%, transparent 64%), radial-gradient(86% 136% at 92% 96%, #C4623A18 0%, transparent 66%), linear-gradient(180deg, #FFFDF8E6 0%, #F9F5ECBA 100%);\n}\n\n/* DSH 0.3.0+ native floating Session Panel optical surface harmonization */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-glass=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-session-panel] {\n  background-color: var(--op-popover, var(--dsw-alias-bg-layer-1));\n  background-image:\n    radial-gradient(120% 72px at 50% -8px, var(--op-aura-a, rgba(102, 157, 246, 0.14)), transparent 76%),\n    var(--op-menu-sheen, none);\n  border: 1px solid var(--op-line-2, var(--dsw-alias-border-l2));\n  box-shadow: inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.12)), var(--op-shadow-3, var(--dsw-elevation-panel));\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"prism\"] [data-message-bubble],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"prism\"] [class*=\"_bubble_\"] {\n  position: relative !important;\n  isolation: isolate !important;\n  background-color: transparent !important;\n  border: 1px solid transparent !important;\n  background-image: var(--op-bub-prism-fill), var(--op-bub-prism-edge) !important;\n  background-origin: padding-box, border-box !important;\n  background-clip: padding-box, border-box !important;\n  box-shadow: var(--op-bub-prism-sh) !important;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"prism\"] [data-message-bubble]::before,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"prism\"] [class*=\"_bubble_\"]::before {\n  content: \"\";\n  position: absolute;\n  inset: -1px;\n  padding: 1px;\n  border-radius: inherit;\n  pointer-events: none;\n  z-index: 2;\n  background: var(--op-bub-prism-hrim);\n  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);\n  -webkit-mask-composite: xor;\n  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);\n  opacity: 0;\n  transition: opacity 240ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"prism\"] [data-message-bubble]::after,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"prism\"] [class*=\"_bubble_\"]::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  border-radius: inherit;\n  pointer-events: none;\n  z-index: 1;\n  background: var(--op-bub-prism-hsheen);\n  box-shadow: var(--op-bub-prism-hsh);\n  opacity: 0;\n  transition: opacity 240ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"prism\"] [data-message-bubble]:hover::before,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"prism\"] [data-message-bubble]:hover::after,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"prism\"] [class*=\"_bubble_\"]:hover::before,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"prism\"] [class*=\"_bubble_\"]:hover::after {\n  opacity: 1;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"aura\"] [data-message-bubble],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"aura\"] [class*=\"_bubble_\"] {\n  position: relative !important;\n  isolation: isolate !important;\n  background-color: transparent !important;\n  background-image: var(--op-bub-aura-fill) !important;\n  border: 1px solid transparent !important;\n  box-shadow: none !important;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"aura\"] [data-message-bubble]::after,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"aura\"] [class*=\"_bubble_\"]::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  border-radius: inherit;\n  pointer-events: none;\n  z-index: 1;\n  background: var(--op-bub-aura-hfill);\n  opacity: 0;\n  transition: opacity 240ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"aura\"] [data-message-bubble]:hover::after,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-bubble=\"aura\"] [class*=\"_bubble_\"]:hover::after {\n  opacity: 1;\n}\n\n/* Cyrene live-adapted user bubble tints (active when palette=\"host\") */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] body {\n  --op-bub-prism-fill: linear-gradient(180deg, var(--cy-bubble, var(--cy-surface-2)) 0%, var(--cy-surface-1, var(--cy-bubble)) 100%);\n  --op-bub-prism-edge: linear-gradient(180deg, color-mix(in srgb, var(--cy-accent, #E091C0) 36%, transparent) 0%, var(--cy-line-2, rgba(255, 255, 255, 0.12)) 100%);\n  --op-bub-prism-hrim: linear-gradient(142deg, color-mix(in srgb, var(--cy-accent, #E091C0) 72%, #FFFFFF) 0%, color-mix(in srgb, var(--cy-brand, #9B72CB) 48%, transparent) 48%, color-mix(in srgb, var(--cy-accent-deep, #E091C0) 64%, transparent) 100%);\n  --op-bub-prism-hsheen: linear-gradient(150deg, color-mix(in srgb, var(--cy-accent, #E091C0) 12%, transparent) 0%, transparent 62%);\n  --op-bub-aura-fill: radial-gradient(88% 140% at 10% 6%, color-mix(in srgb, var(--cy-accent, #E091C0) 18%, transparent) 0%, transparent 64%), radial-gradient(86% 136% at 92% 96%, color-mix(in srgb, var(--cy-brand, #9B72CB) 16%, transparent) 0%, transparent 66%), linear-gradient(180deg, var(--cy-bubble, var(--cy-surface-2)) 0%, var(--cy-surface-1, var(--cy-bubble)) 100%);\n  --op-bub-aura-hfill: radial-gradient(92% 144% at 12% 4%, color-mix(in srgb, var(--cy-accent, #E091C0) 22%, transparent) 0%, transparent 66%), radial-gradient(88% 140% at 90% 96%, color-mix(in srgb, var(--cy-brand, #9B72CB) 18%, transparent) 0%, transparent 66%), linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, transparent 65%);\n}\n\n/* ============================================================================\n * Ch29 Full-Site Native Optical Skin & Micro-Icon Polish (DSH 0.3.0+ semantic)\n * Optical Restraint: zero harsh frames, zero double borders, zero `:has()`.\n * ========================================================================== */\n\n/* 1. Left Sidebar Workspace Headers & Session Rows */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-sidebar-workspace-header] {\n  letter-spacing: 0.01em;\n  transition: color 140ms ease, background-color 140ms ease;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-sidebar-list-area] [data-row-key] {\n  position: relative;\n  border-radius: var(--op-radius-sm, 8px);\n  transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-sidebar-list-area] [data-row-key][data-active=\"true\"],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-sidebar-list-area] [data-row-key][aria-current=\"page\"],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-sidebar-list-area] [data-row-key][class*=\"_selected_\"] {\n  box-shadow: inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.08));\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-sidebar-list-area] [data-row-key][data-active=\"true\"]::before,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-sidebar-list-area] [data-row-key][aria-current=\"page\"]::before,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-sidebar-list-area] [data-row-key][class*=\"_selected_\"]::before {\n  content: \"\";\n  position: absolute;\n  left: 2px;\n  top: 22%;\n  bottom: 22%;\n  width: 2.5px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  background: var(--op-accent, var(--dsw-alias-brand-primary));\n  pointer-events: none;\n}\n\n/* 2. Thinking / Step Process Collapsible Cards — single-layer restraint (no nested double borders!) */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-turn-process] {\n  border-radius: var(--op-radius-md, 10px);\n  border: 1px solid var(--op-line-1, var(--dsw-alias-border-l1));\n  background: color-mix(in srgb, var(--op-surface-1, var(--dsw-alias-bg-layer-1)) 68%, transparent);\n  box-shadow: inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.05));\n  transition: border-color 180ms ease, background-color 180ms ease, box-shadow 180ms ease;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-turn-process]:hover {\n  border-color: var(--op-line-2, var(--dsw-alias-border-l2));\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-step-process] {\n  border-radius: var(--op-radius-sm, 8px);\n  transition: border-color 160ms ease, background-color 160ms ease;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-step-process][data-streaming],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-turn-process][data-chat-running] {\n  border-color: color-mix(in srgb, var(--op-accent, #669DF6) 36%, var(--op-line-2, transparent));\n  box-shadow:\n    inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.08)),\n    0 0 0 1px color-mix(in srgb, var(--op-accent, #669DF6) 10%, transparent);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"])[data-cyrene=\"on\"] [data-step-process][data-streaming],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"])[data-cyrene=\"on\"] [data-turn-process][data-chat-running] {\n  border-color: color-mix(in srgb, var(--cy-accent, var(--op-accent, #669DF6)) 40%, var(--op-line-2, transparent));\n  box-shadow:\n    inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.08)),\n    0 0 0 1px color-mix(in srgb, var(--cy-accent, var(--op-accent, #669DF6)) 12%, transparent);\n}\n\n/* 3. Tool Call Cards — crisp subtle surface without stacking heavy nested boxes inside `[data-turn-process]` */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-tool],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-program-call] {\n  border-radius: var(--op-radius-sm, 8px);\n  transition: border-color 160ms ease, background-color 160ms ease;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-tool][data-error=\"true\"] {\n  border-color: rgba(248, 113, 113, 0.34);\n}\n\n/* 4. Permission / Approval Cards (`[data-approval-key]`) */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-approval-key] {\n  border-radius: var(--op-radius-lg, 14px);\n  border: 1px solid color-mix(in srgb, var(--op-accent, #669DF6) 24%, var(--op-line-2, rgba(255, 255, 255, 0.14)));\n  background-color: var(--op-surface-1, var(--dsw-alias-bg-layer-1));\n  background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.03), transparent 36%);\n  box-shadow:\n    inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.12)),\n    var(--op-shadow-2, var(--dsw-elevation-panel));\n}\n\n/* 5. Studio Code Blocks, Blockquotes & Markdown Tables */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-chat-turn] pre,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) .markdown-body pre {\n  border: 1px solid var(--op-line-1, var(--dsw-alias-border-l1));\n  border-radius: var(--op-radius-md, 10px);\n  box-shadow: inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.05));\n  transition: border-color 160ms ease;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-chat-turn] pre:hover,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) .markdown-body pre:hover {\n  border-color: var(--op-line-2, var(--dsw-alias-border-l2));\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-chat-turn] blockquote,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) .markdown-body blockquote {\n  border-left: 2.5px solid color-mix(in srgb, var(--op-accent, #669DF6) 55%, var(--op-line-2, transparent));\n  background: color-mix(in srgb, var(--op-surface-1, transparent) 55%, transparent);\n  border-radius: 0 var(--op-radius-sm, 8px) var(--op-radius-sm, 8px) 0;\n  padding: 6px 12px;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) [data-chat-turn] table,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-theme-yield=\"1\"]) .markdown-body table {\n  border-collapse: separate;\n  border-spacing: 0;\n  border: 1px solid var(--op-line-1, var(--dsw-alias-border-l1));\n  border-radius: var(--op-radius-sm, 8px);\n  overflow: hidden;\n}\n\n/* 6. Subtle Animated Micro-Icons & Panel Reveal Transitions */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-motion=\"off\"]) [data-step-process-chevron],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-motion=\"off\"]) [data-section-fold-icon] {\n  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-motion=\"off\"]) [data-sidebar-toggle] svg,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-motion=\"off\"]) [data-sidebar-right-expand] svg {\n  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), color 140ms ease;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-motion=\"off\"]) [data-sidebar-toggle]:hover svg,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-native-skin=\"1\"]:not([data-dsh-prism-motion=\"off\"]) [data-sidebar-right-expand]:hover svg {\n  transform: scale(1.08);\n}\n\n/* 7. Wallpaper 5-Zone Mica Auto-Tint Harmonization (when wallpaper + Mica active) */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-wallpaper=\"on\"][data-dsh-prism-wallpaper-mica=\"1\"]:not([data-dsh-prism-palette=\"host\"]):not([data-dsh-prism-ext-wallpaper=\"1\"]) {\n  --dsw-specific-sidebar-fill: var(--op-mica-side, var(--op-sidebar));\n  --dsw-specific-input-major: var(--op-mica-input, var(--op-surface-1));\n}\n\n/* 8. Wallpaper Admire Mode (Alt+Shift+W or Dock button) */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-admire=\"1\"] body > :not(#dsh-prism-wallpaper-layer):not(#dsh-prism-admire-pill):not(#dsh-prism-studio-host) {\n  opacity: 0.035 !important;\n  pointer-events: none !important;\n  transition: opacity 280ms cubic-bezier(0.16, 1, 0.3, 1) !important;\n}\n\n#dsh-prism-admire-pill {\n  position: fixed;\n  bottom: 24px;\n  left: 50%;\n  transform: translateX(-50%);\n  z-index: 2147483200;\n  display: inline-flex;\n  align-items: center;\n  gap: 10px;\n  padding: 7px 14px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  border: 1px solid rgba(255, 255, 255, 0.18);\n  background: rgba(14, 15, 20, 0.78);\n  backdrop-filter: blur(12px);\n  -webkit-backdrop-filter: blur(12px);\n  color: #F4F5F7;\n  font-size: 12px;\n  font-weight: 500;\n  cursor: pointer;\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);\n}\n\n#dsh-prism-admire-pill:hover {\n  border-color: rgba(255, 255, 255, 0.34);\n  background: rgba(20, 22, 28, 0.9);\n}\n\n\n/* --- src/client/styles/motion.css --- */\n/* ============================================================================\n * Prism Optical for DSH — Phase 2 Motion, Ripple, Rim & Smooth Caret Styles\n * Strictly scoped to plugin-owned nodes so we never fight DSH or `dsh-motion`.\n * ========================================================================== */\n\n#dsh-prism-ripple {\n  position: fixed;\n  inset: 0;\n  z-index: 1;\n  pointer-events: none;\n  display: none;\n}\n\n#dsh-prism-rim-overlay {\n  position: fixed;\n  inset: 0;\n  z-index: 60;\n  pointer-events: none;\n  display: none;\n}\n\n#dsh-prism-caret {\n  position: fixed;\n  top: 0;\n  left: 0;\n  width: 2px;\n  height: 18px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  pointer-events: none;\n  z-index: 99999;\n  opacity: 0;\n  background: var(--op-accent, var(--dsw-alias-brand-primary, #669DF6));\n  box-shadow: 0 0 6px var(--op-accent, rgba(102, 157, 246, 0.55));\n  will-change: transform, opacity;\n  transition:\n    transform 70ms cubic-bezier(0.16, 1, 0.3, 1),\n    height 80ms ease,\n    opacity 110ms ease;\n}\n\n#dsh-prism-caret[data-visible=\"1\"] {\n  opacity: 1;\n  animation: dsh-prism-caret-blink 1.06s cubic-bezier(0.4, 0, 0.2, 1) infinite;\n}\n\n#dsh-prism-caret[data-visible=\"1\"][data-typing=\"1\"] {\n  animation: none;\n  opacity: 1;\n}\n\n[data-dsh-prism-caret-active=\"1\"] {\n  caret-color: transparent !important;\n}\n\n@keyframes dsh-prism-caret-blink {\n  0%, 42% { opacity: 1; }\n  58%, 92% { opacity: 0.12; }\n  100% { opacity: 1; }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  #dsh-prism-ripple,\n  #dsh-prism-rim-overlay,\n  #dsh-prism-caret {\n    display: none !important;\n  }\n  [data-dsh-prism-caret-active=\"1\"] {\n    caret-color: auto !important;\n  }\n}\n\n\n/* --- src/client/styles/workbench.css --- */\n/* ============================================================================\n * Prism Optical for DSH — Phases 3, 4 & 5 Feature Styles\n * Refined visual hierarchy, theme-adaptive ink highlights (Dark & Light safe),\n * unobtrusive compact vial capsule, and clean composer framing. Zero `:has()`.\n * ========================================================================== */\n\n/* --- Phase 3: Custom Static / Video Wallpaper --- */\n#dsh-prism-wallpaper-layer {\n  position: fixed;\n  inset: 0;\n  z-index: 0;\n  pointer-events: none;\n  overflow: hidden;\n  display: none;\n}\n\n#dsh-prism-wallpaper-layer .op-wp-media {\n  position: absolute;\n  inset: -12px;\n  width: calc(100% + 24px);\n  height: calc(100% + 24px);\n  object-fit: cover;\n  opacity: var(--op-wp-opacity, 0.45);\n  filter: blur(var(--op-wp-blur, 4px));\n  transform: translateZ(0);\n}\n\n#dsh-prism-wallpaper-layer .op-wp-scrim {\n  position: absolute;\n  inset: 0;\n  background: var(--op-surface-0, #0B0B0E);\n  opacity: var(--op-wp-scrim, 0.35);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-wallpaper=\"on\"]:not([data-dsh-prism-ext-wallpaper=\"1\"]) body {\n  --dsw-alias-bg-base: color-mix(in srgb, var(--op-surface-0, #0B0B0E) calc(var(--op-wp-conv-overlay, 0.4) * 100%), transparent);\n}\n\n/* External Wallpaper Engine owns the page background; never stack Prism's layer on top. */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-ext-wallpaper=\"1\"] #dsh-prism-wallpaper-layer {\n  display: none !important;\n}\n\n/* --- Phase 4: Free-Floating Pixel Mascot Stage (Zero Constraint Box) --- */\n#dsh-prism-mascot-stage {\n  position: fixed;\n  z-index: 42;\n  cursor: grab;\n  user-select: none;\n  touch-action: none;\n  line-height: 0;\n  border: 0;\n  background: transparent;\n  box-shadow: none;\n  display: none;\n}\n\n#dsh-prism-mascot-stage:active {\n  cursor: grabbing;\n}\n\n#dsh-prism-mascot-stage canvas {\n  display: block;\n  image-rendering: pixelated;\n  image-rendering: crisp-edges;\n}\n\n/* --- Phase 4: Compact Shallow-Water Context Vial HUD --- */\n#dsh-prism-vial-hud {\n  position: fixed;\n  right: 14px;\n  bottom: 76px;\n  z-index: 42;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 3px;\n  padding: 5px 5px 4px;\n  border-radius: 12px;\n  background: var(--op-popover, rgba(23, 24, 30, 0.86));\n  border: 1px solid var(--op-line-2, rgba(218, 228, 255, 0.14));\n  box-shadow: inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.10)), var(--op-shadow-1, 0 2px 8px rgba(0, 0, 0, 0.28));\n  opacity: 0.76;\n  cursor: pointer;\n  user-select: none;\n  transition: transform 150ms var(--op-ease-spring, ease), opacity 160ms ease;\n}\n\n#dsh-prism-vial-hud:hover {\n  opacity: 1;\n  transform: translateY(-2px);\n}\n\n#dsh-prism-vial-hud .op-vial-label {\n  font-size: 9.5px;\n  font-weight: 600;\n  font-variant-numeric: tabular-nums;\n  letter-spacing: 0.01em;\n  color: var(--op-ink-2, var(--dsw-alias-label-secondary));\n  line-height: 1;\n}\n\n/* --- Phase 5: Theme-Adaptive 5-Level Ink Stream Fade-In (Dark & Light safe) --- */\n::highlight(op-stream-f0) { color: color-mix(in srgb, var(--op-ink-1, currentColor) 22%, transparent); }\n::highlight(op-stream-f1) { color: color-mix(in srgb, var(--op-ink-1, currentColor) 44%, transparent); }\n::highlight(op-stream-f2) { color: color-mix(in srgb, var(--op-ink-1, currentColor) 68%, transparent); }\n::highlight(op-stream-f3) { color: color-mix(in srgb, var(--op-ink-1, currentColor) 86%, transparent); }\n::highlight(op-stream-f4) { color: color-mix(in srgb, var(--op-ink-1, currentColor) 95%, transparent); }\n\n/* --- Phase 5: Collapsible Long Code Blocks --- */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-code-fold=\"1\"] pre[data-dsh-prism-long-code=\"1\"] {\n  position: relative;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-code-fold=\"1\"] pre[data-dsh-prism-long-code=\"1\"][data-dsh-prism-collapsed=\"1\"] {\n  max-height: 260px;\n  overflow: hidden;\n  -webkit-mask-image: linear-gradient(180deg, #000 0%, #000 74%, transparent 100%);\n  mask-image: linear-gradient(180deg, #000 0%, #000 74%, transparent 100%);\n}\n\n.op-code-fold-bar {\n  display: flex;\n  justify-content: flex-end;\n  padding: 4px 8px;\n}\n\n.op-code-fold-btn {\n  appearance: none;\n  padding: 2px 9px;\n  font-size: 11px;\n  font-weight: 500;\n  border-radius: 999px;\n  corner-shape: round !important;\n  border: 1px solid var(--op-line-3, var(--dsw-alias-border-l2));\n  background: var(--op-popover, var(--dsw-alias-bg-layer-1));\n  color: var(--op-ink-2, var(--dsw-alias-label-secondary));\n  cursor: pointer;\n  z-index: 3;\n  box-shadow: var(--op-shadow-1, none);\n  transition: color 120ms ease, border-color 120ms ease;\n}\n\n.op-code-fold-btn.is-inline {\n  margin-left: 8px;\n  padding: 1px 8px;\n  font-size: 10.5px;\n  box-shadow: none;\n}\n\n.op-code-fold-btn:hover {\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n  border-color: var(--op-accent, var(--dsw-alias-brand-primary));\n}\n\n/* Keep the host code toolbar visible while reading a long block. The class is\n * added only to a real DSH banner; Prism never creates a second sticky header. */\n.op-code-block-banner-sticky {\n  position: sticky;\n  top: 0;\n  z-index: 2;\n  isolation: isolate;\n}\n\n/* --- Phase 5: Targeted DSH Studio Composer Polish (`[data-composer-card]` on 0.3.0+, `_seat` legacy) --- */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-studio-composer=\"1\"] [data-composer-card],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-studio-composer=\"1\"] [class*=\"_seat\"] {\n  box-shadow: inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.08)), var(--op-shadow-1, none);\n  transition: box-shadow 180ms var(--op-ease-out, ease), border-color 180ms var(--op-ease-out, ease);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-studio-composer=\"1\"] [data-composer-card]:focus-within,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-studio-composer=\"1\"] [class*=\"_seat\"]:focus-within {\n  box-shadow:\n    inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.12)),\n    0 0 0 1px var(--op-accent-soft-2, rgba(102, 157, 246, 0.28)),\n    var(--op-shadow-2, none);\n}\n\n/* CSS.highlights fallback: keep a lightweight, accessible fade on the active\n * stream surface when the browser lacks the Highlights API. */\n[data-dsh-prism-stream-fallback=\"1\"] {\n  animation: op-stream-fallback-fade 360ms ease-out;\n}\n@keyframes op-stream-fallback-fade {\n  from { opacity: .78; }\n  to { opacity: 1; }\n}\n\n.op-mp-periodic-toggle,\n.op-pulse-export-btn {\n  border: 1px solid var(--op-line, rgba(255,255,255,.12));\n  background: transparent;\n  color: inherit;\n  border-radius: 6px;\n  cursor: pointer;\n}\n.op-mp-periodic-toggle[aria-pressed=\"true\"] { color: var(--op-accent, #8ab4ff); }\n.op-mp-list[data-periodic=\"1\"] { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; }\n.op-mp-list[data-periodic=\"1\"] .op-mp-provider-tag { grid-column: 1 / -1; }\n.op-pulse-export-btn { margin-left: 4px; padding: 2px 6px; font-size: 10px; }\n\n/* Read-only non-Git inline Diff affordance.  These classes are fully namespaced\n   so a missing DSH language-service bridge leaves the stock UI untouched. */\n.op-inline-diff-btn {\n  margin-inline-start: 6px;\n  border: 1px solid var(--op-line, rgba(255,255,255,.15));\n  border-radius: 5px;\n  padding: 2px 7px;\n  background: color-mix(in srgb, var(--op-accent, #8ab4ff) 12%, transparent);\n  color: var(--op-accent, #8ab4ff);\n  cursor: pointer;\n  font: inherit;\n  font-size: 11px;\n}\n.op-inline-diff-btn:disabled { opacity: .62; cursor: progress; }\n.op-inline-diff-panel {\n  display: block;\n  margin: 8px 0;\n  overflow: hidden;\n  border: 1px solid var(--op-line, rgba(255,255,255,.15));\n  border-radius: 8px;\n  background: color-mix(in srgb, var(--op-surface, #14161d) 92%, transparent);\n  color: var(--op-text, inherit);\n  font-size: 12px;\n}\n.op-inline-diff-head { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-bottom: 1px solid var(--op-line, rgba(255,255,255,.12)); }\n.op-inline-diff-head strong { min-width: 0; flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.op-inline-diff-stats { color: var(--op-muted, #98a1b2); font-variant-numeric: tabular-nums; }\n.op-inline-diff-close, .op-inline-diff-copy, .op-inline-diff-native { border: 0; background: transparent; color: inherit; cursor: pointer; padding: 2px 4px; }\n.op-inline-diff-body { max-height: 420px; overflow: auto; margin: 0; padding: 5px 0; font-family: var(--op-code-font, ui-monospace, SFMono-Regular, Consolas, monospace); font-size: 11px; line-height: 1.5; white-space: pre-wrap; }\n.op-inline-diff-line { display: block; padding: 0 10px; min-height: 1.5em; }\n.op-inline-diff-panel[data-diff-tone='mixed'] .op-inline-diff-head { box-shadow: inset 3px 0 0 var(--op-accent, #8ab4ff); }\n.op-inline-diff-panel[data-diff-tone='additions'] .op-inline-diff-head { box-shadow: inset 3px 0 0 #65d18a; }\n.op-inline-diff-panel[data-diff-tone='deletions'] .op-inline-diff-head { box-shadow: inset 3px 0 0 #f27f8b; }\n.op-inline-diff-panel[data-diff-tone='mixed'] .op-inline-diff-head::after { content: ''; width: 28px; height: 1px; background: var(--op-accent, #8ab4ff); opacity: .8; animation: op-diff-sweep 1.6s ease-in-out infinite; }\n@keyframes op-diff-sweep { 0%,100% { transform: scaleX(.45); opacity: .25; } 50% { transform: scaleX(1); opacity: .9; } }\n.op-omni-preview-btn[data-preview-state='opened'] { border-color: var(--op-accent, #8ab4ff); box-shadow: 0 0 0 2px color-mix(in srgb, var(--op-accent, #8ab4ff) 18%, transparent); }\n@media (prefers-reduced-motion: reduce) { .op-inline-diff-panel[data-diff-tone='mixed'] .op-inline-diff-head::after { animation: none; } }\n.op-path-editor-select { margin: 5px 0 8px; max-width: 260px; border: 1px solid var(--op-line, rgba(255,255,255,.15)); border-radius: 5px; padding: 4px 6px; background: var(--op-surface, #14161d); color: inherit; }\n.op-omni-preview-btn { margin-inline-start: 6px; border: 1px solid var(--op-line, rgba(255,255,255,.15)); border-radius: 5px; padding: 2px 7px; background: transparent; color: var(--op-accent, #8ab4ff); cursor: pointer; font: inherit; font-size: 11px; }\n.op-omni-preview-btn[data-preview-kind='image'] { color: var(--op-iris, #b8a4ff); }\n.op-omni-preview-btn[data-preview-kind='media'] { color: var(--op-amber, #ffc477); }\n.op-omni-preview-btn[data-preview-kind='document'] { color: var(--op-cobalt, #8ab4ff); }\n.op-side-stage-btn { border: 0; background: transparent; color: var(--op-accent, #8ab4ff); cursor: pointer; padding: 2px 5px; font: inherit; font-size: 11px; }\n.op-side-stage { width: min(1100px, 92vw); height: min(780px, 88vh); max-width: none; max-height: none; padding: 0; border: 1px solid var(--op-line, rgba(255,255,255,.18)); border-radius: 12px; background: var(--op-surface, #14161d); color: var(--op-text, inherit); box-shadow: 0 24px 80px rgba(0,0,0,.45); }\n.op-side-stage::backdrop { background: rgba(3,5,9,.62); backdrop-filter: blur(3px); }\n.op-side-stage-head { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-bottom: 1px solid var(--op-line, rgba(255,255,255,.12)); }\n.op-side-stage-head strong { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.op-side-stage-copy, .op-side-stage-close { border: 0; background: transparent; color: inherit; cursor: pointer; padding: 4px 7px; }\n.op-side-stage-annotation-count { min-width: 1.4em; padding: 1px 5px; border-radius: 999px; background: color-mix(in srgb, var(--op-accent, #8ab4ff) 18%, transparent); color: var(--op-accent, #8ab4ff); text-align: center; font-size: 11px; }\n.op-side-stage-body { height: calc(100% - 45px); overflow: auto; margin: 0; padding: 12px; font-family: var(--op-code-font, ui-monospace, SFMono-Regular, Consolas, monospace); font-size: 12px; line-height: 1.6; white-space: pre-wrap; }\n.op-side-stage-line { display: block; min-height: 1.6em; }\n.op-side-stage-line[role='button'] { cursor: pointer; border-inline-start: 2px solid transparent; padding-inline-start: 6px; }\n.op-side-stage-line[role='button']:focus-visible { outline: 1px solid var(--op-accent, #8ab4ff); outline-offset: -1px; }\n.op-side-stage-line[data-annotated='1'] { border-inline-start-color: var(--op-amber, #ffc477); background: color-mix(in srgb, var(--op-amber, #ffc477) 12%, transparent); }\n.op-side-stage-add { color: var(--op-diff-add, #7ee787); background: color-mix(in srgb, #2ea043 18%, transparent); }\n.op-side-stage-del { color: var(--op-diff-del, #ff9b95); background: color-mix(in srgb, #f85149 18%, transparent); }\n\n/* CodexFlow low-risk rail: data attributes are Prism-owned, content remains DSH-owned. */\n[data-dsh-prism-codex-flow=\"1\"][data-dsh-prism-codex-state] {\n  position: relative;\n  isolation: isolate;\n}\n[data-dsh-prism-codex-flow=\"1\"][data-dsh-prism-codex-state]::before {\n  content: \"\";\n  position: absolute;\n  z-index: -1;\n  inset: 5px auto 5px 0;\n  width: 2px;\n  border-radius: 999px;\n  background: var(--op-line, rgba(255,255,255,.14));\n  opacity: .78;\n}\n[data-dsh-prism-codex-flow=\"1\"][data-dsh-prism-codex-state=\"running\"]::before {\n  background: var(--op-accent, #8ab4ff);\n  box-shadow: 0 0 10px color-mix(in srgb, var(--op-accent, #8ab4ff) 60%, transparent);\n  animation: op-codex-flow-pulse 1.2s ease-in-out infinite alternate;\n}\n[data-dsh-prism-codex-flow=\"1\"][data-dsh-prism-codex-state=\"done\"]::before { background: var(--op-diff-add, #7ee787); }\n[data-dsh-prism-codex-flow=\"1\"][data-dsh-prism-codex-state=\"error\"]::before { background: var(--op-diff-del, #ff9b95); }\n@keyframes op-codex-flow-pulse { from { opacity: .45; } to { opacity: 1; } }\n\n/* Opt-in side-panel vertical tabs.  The host still owns every tab handler. */\n[data-dsh-prism-vtabs=\"1\"] { display: flex !important; flex-direction: column !important; align-items: stretch !important; gap: 4px; overflow-x: hidden; overflow-y: auto; }\n[data-dsh-prism-vtabs=\"1\"] > [data-dsh-prism-vtab-index] { min-width: 0; width: 100%; }\n\n/* Local-only prompt structure preview; it never edits the composer draft. */\n.op-prompt-hints-btn { margin-inline-start: 6px; border: 1px solid var(--op-line, rgba(255,255,255,.14)); border-radius: 5px; padding: 2px 7px; background: transparent; color: var(--op-accent, #8ab4ff); cursor: pointer; font: inherit; font-size: 11px; }\n.op-prompt-hints-dialog { width: min(600px, 88vw); max-width: none; padding: 0; border: 1px solid var(--op-line, rgba(255,255,255,.18)); border-radius: 10px; background: var(--op-surface, #171a22); color: var(--op-text, #e8edf7); box-shadow: 0 18px 60px rgba(0,0,0,.45); }\n.op-prompt-hints-dialog::backdrop { background: rgba(0,0,0,.45); }\n.op-prompt-hints-head { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-bottom: 1px solid var(--op-line, rgba(255,255,255,.12)); }\n.op-prompt-hints-head strong { flex: 1; min-width: 0; font-size: 13px; }\n.op-prompt-hints-head button, .op-prompt-hints-copy { border: 1px solid var(--op-line, rgba(255,255,255,.14)); border-radius: 5px; padding: 4px 8px; background: transparent; color: inherit; cursor: pointer; font: inherit; font-size: 11px; }\n.op-prompt-hints-preset { margin: 10px 12px 0; border: 1px solid var(--op-line, rgba(255,255,255,.14)); border-radius: 5px; padding: 4px 7px; background: transparent; color: inherit; font: inherit; font-size: 11px; }\n.op-prompt-hints-body { margin: 0; padding: 14px; white-space: pre-wrap; font: 12px/1.6 ui-monospace, SFMono-Regular, Consolas, monospace; }\n.op-prompt-hints-copy { margin: 0 6px 12px 12px; }\n\n/* Local-only Theme Gallery cards; no remote/DLC surface is exposed here. */\n.op-theme-gallery { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }\n.op-theme-gallery-card { display: flex; align-items: center; gap: 7px; min-width: 0; padding: 6px; border: 1px solid var(--op-line, rgba(255,255,255,.14)); border-radius: 8px; background: transparent; color: inherit; cursor: pointer; text-align: start; }\n.op-theme-gallery-card[aria-pressed=\"true\"] { border-color: var(--op-accent, #8ab4ff); box-shadow: 0 0 0 1px color-mix(in srgb, var(--op-accent, #8ab4ff) 32%, transparent); }\n.op-theme-gallery-swatch { width: 33px; height: 27px; flex: 0 0 auto; border-radius: 6px; box-shadow: inset 0 -3px 0 var(--op-gallery-accent, transparent); }\n.op-theme-gallery-copy { display: grid; min-width: 0; gap: 2px; }\n.op-theme-gallery-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; }\n.op-theme-gallery-description { color: var(--op-muted, #98a1b2); font-size: 9px; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.op-inline-diff-add { background: color-mix(in srgb, #2ea043 18%, transparent); color: var(--op-diff-add, #7ee787); }\n.op-inline-diff-del { background: color-mix(in srgb, #f85149 18%, transparent); color: var(--op-diff-del, #ff9b95); }\n.op-inline-diff-meta { color: var(--op-muted, #98a1b2); font-style: italic; }\n\n/* Cleanly keep expanded step process bodies steady during virtualized scrolling */\n\n\n/* --- src/client/styles/model-picker.css --- */\n/* ============================================================================\n * Prism Optical for DSH — Unified Obsidian Prism Model Selector & Effort Slider\n * Zero-blur high-contrast smoked obsidian glass surface (avoids Chromium\n * backdrop-filter stall during 120fps slider drag & starfield flow).\n * Strictly scoped under `html[data-dsh-prism=\"on\"]`, zero `:has()`.\n * ========================================================================== */\n\n/* Enhanced DSH model popover container — covers `role=\"menu\"` (model selected),\n   `role=\"group\"` (direct list with a valid selection; initial selection stays native),\n   and DSH 0.3.0+ `[data-model-menu]` */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-model-picker=\"1\"] [data-model-menu][data-op-mp-enhanced=\"1\"],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-model-picker=\"1\"] [role=\"menu\"][data-op-mp-enhanced=\"1\"],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-model-picker=\"1\"] [role=\"group\"][data-op-mp-enhanced=\"1\"] {\n  --dsw-menu-backdrop-filter: none !important;\n  display: flex !important;\n  flex-direction: column !important;\n  gap: 2px !important;\n  min-width: 288px !important;\n  max-width: 344px !important;\n  padding: 8px !important;\n  border-radius: var(--op-radius-lg, 13px) !important;\n  background-color: var(--op-popover, rgba(14, 15, 20, 0.98)) !important;\n  background-image:\n    radial-gradient(110% 48px at 50% 0, rgba(168, 200, 255, 0.065), transparent 72%),\n    var(--op-menu-sheen, linear-gradient(180deg, rgba(182, 206, 255, 0.045), rgba(255, 255, 255, 0.012) 22%, transparent 54%)) !important;\n  border: 1px solid var(--op-line-2, rgba(220, 230, 255, 0.14)) !important;\n  box-shadow:\n    inset 0 1px 0 var(--op-specular, rgba(235, 243, 255, 0.15)),\n    inset 0 0 0 1px rgba(255, 255, 255, 0.03),\n    0 20px 46px -14px rgba(0, 0, 0, 0.76),\n    0 2px 10px -2px rgba(0, 0, 0, 0.45) !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n  overflow: hidden !important;\n  box-sizing: border-box !important;\n}\n\n/* CRITICAL (DSH MenuSurface): hide DSH's inner `_material` div (`blur(40px) saturate(150%)`)\n   so Chromium never runs a full-menu 40px Gaussian backdrop readback during 120fps slider drag! */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-model-picker=\"1\"] [data-model-menu][data-op-mp-enhanced=\"1\"] > div[aria-hidden=\"true\"],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-model-picker=\"1\"] [role=\"menu\"][data-op-mp-enhanced=\"1\"] > div[aria-hidden=\"true\"],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-model-picker=\"1\"] [role=\"group\"][data-op-mp-enhanced=\"1\"] > div[aria-hidden=\"true\"] {\n  display: none !important;\n  backdrop-filter: none !important;\n  -webkit-backdrop-filter: none !important;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-model-picker=\"1\"] body:not([data-ds-dark-theme]) [role=\"menu\"][data-op-mp-enhanced=\"1\"],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-model-picker=\"1\"] body:not([data-ds-dark-theme]) [role=\"group\"][data-op-mp-enhanced=\"1\"] {\n  background-color: var(--op-popover, rgba(252, 253, 255, 0.985)) !important;\n  border-color: var(--op-line-2, rgba(15, 23, 42, 0.12)) !important;\n  box-shadow:\n    inset 0 1px 0 rgba(255, 255, 255, 0.9),\n    0 18px 40px -14px rgba(15, 23, 42, 0.18),\n    0 2px 8px rgba(15, 23, 42, 0.08) !important;\n}\n\n/* Cyrene live-adapted model popover surface & canopy glow */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"][data-dsh-prism-model-picker=\"1\"] [role=\"menu\"][data-op-mp-enhanced=\"1\"],\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"][data-dsh-prism-model-picker=\"1\"] [role=\"group\"][data-op-mp-enhanced=\"1\"] {\n  background-color: var(--cy-menu, var(--cy-surface-1)) !important;\n  background-image:\n    radial-gradient(110% 48px at 50% 0, color-mix(in srgb, var(--cy-accent, #E091C0) 12%, transparent), transparent 72%),\n    linear-gradient(180deg, color-mix(in srgb, var(--cy-accent, #FFFFFF) 6%, transparent), transparent 46%) !important;\n  border-color: var(--cy-line-2, var(--dsw-alias-border-l2)) !important;\n}\n\n/* Keep remaining official sibling rows (e.g. dsh-codex-effort-slider or team toggle) neatly aligned */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-model-picker=\"1\"] [role=\"menu\"][data-op-mp-enhanced=\"1\"] > button[role=\"menuitem\"]:not([data-op-mp-hidden=\"1\"]),\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-model-picker=\"1\"] [role=\"group\"][data-op-mp-enhanced=\"1\"] > button[role=\"menuitem\"]:not([data-op-mp-hidden=\"1\"]) {\n  flex-shrink: 0;\n  border-radius: 9px !important;\n  margin-top: 2px;\n}\n\n.op-mp-root {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  flex: 1 1 auto;\n  min-height: 0;\n  overflow: hidden;\n  font-family: var(--op-font-sans, inherit);\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n  user-select: none;\n}\n\n.op-mp-section-title {\n  flex-shrink: 0;\n  padding: 2px 8px 0;\n  font-size: 11px;\n  font-weight: 500;\n  letter-spacing: 0.02em;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n}\n\n/* Obsidian Prism recessed search bar (matches .agy-fastpick / slash-command-menu) */\n.op-mp-search {\n  flex-shrink: 0;\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  height: 30px;\n  margin: 0 2px;\n  padding: 0 8px 0 9px;\n  border-radius: 8px;\n  corner-shape: round !important;\n  background: var(--op-surface-0, rgba(9, 10, 14, 0.78));\n  border: 1px solid var(--op-line-1, rgba(220, 230, 255, 0.11));\n  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.36);\n  transition: border-color 140ms ease, box-shadow 140ms ease;\n}\n\n.op-mp-search:focus-within {\n  border-color: color-mix(in srgb, var(--op-accent, #669DF6) 54%, transparent);\n  box-shadow:\n    inset 0 1px 2px rgba(0, 0, 0, 0.36),\n    0 0 0 2px color-mix(in srgb, var(--op-accent, #669DF6) 18%, transparent);\n}\n\nbody:not([data-ds-dark-theme]) .op-mp-search {\n  background: rgba(15, 23, 42, 0.035);\n  border-color: rgba(15, 23, 42, 0.11);\n  box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.06);\n}\n\n.op-mp-search-icon {\n  flex: 0 0 auto;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n  opacity: 0.8;\n  pointer-events: none;\n}\n\n.op-mp-search:focus-within .op-mp-search-icon {\n  color: var(--op-accent, #669DF6);\n  opacity: 1;\n}\n\n.op-mp-search-input {\n  flex: 1 1 auto;\n  min-width: 0;\n  height: 100%;\n  padding: 0;\n  border: 0 !important;\n  outline: none !important;\n  background: transparent !important;\n  box-shadow: none !important;\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n  font: inherit;\n  font-size: 12px;\n  line-height: 1;\n}\n\n.op-mp-search-input::placeholder {\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n  opacity: 0.72;\n}\n\n.op-mp-search-clear {\n  appearance: none;\n  flex: 0 0 auto;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 18px;\n  height: 18px;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  corner-shape: round !important;\n  background: rgba(255, 255, 255, 0.07);\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n  cursor: pointer;\n  transition: background-color 110ms ease, color 110ms ease;\n}\n\n.op-mp-search-clear:hover {\n  background: rgba(255, 255, 255, 0.14);\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n}\n\nbody:not([data-ds-dark-theme]) .op-mp-search-clear {\n  background: rgba(15, 23, 42, 0.07);\n}\n\nbody:not([data-ds-dark-theme]) .op-mp-search-clear:hover {\n  background: rgba(15, 23, 42, 0.13);\n}\n\n.op-mp-empty {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 8px;\n  padding: 22px 12px;\n  text-align: center;\n}\n\n.op-mp-empty-text {\n  font-size: 12px;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n}\n\n.op-mp-empty-action {\n  appearance: none;\n  padding: 4px 10px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  border: 1px solid var(--op-line-2, rgba(220, 230, 255, 0.16));\n  background: rgba(156, 192, 255, 0.10);\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n  font: inherit;\n  font-size: 11px;\n  cursor: pointer;\n  transition: background-color 120ms ease, border-color 120ms ease;\n}\n\n.op-mp-empty-action:hover {\n  background: rgba(156, 192, 255, 0.18);\n  border-color: rgba(156, 192, 255, 0.34);\n}\n\n/* Compact horizontal provider filter pills with sleek 4px webkit progress bar (no Windows arrow buttons) */\n.op-mp-providers {\n  flex-shrink: 0;\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  padding: 2px 4px 7px;\n  overflow-x: auto;\n  overflow-y: hidden;\n  overscroll-behavior-x: contain;\n}\n\n.op-mp-providers::-webkit-scrollbar {\n  height: 4px;\n}\n\n.op-mp-providers::-webkit-scrollbar-button {\n  display: none;\n  width: 0;\n  height: 0;\n}\n\n.op-mp-providers::-webkit-scrollbar-track {\n  background: rgba(255, 255, 255, 0.06);\n  border-radius: 999px;\n}\n\n.op-mp-providers::-webkit-scrollbar-thumb {\n  background-color: rgba(176, 200, 255, 0.34);\n  border-radius: 999px;\n  transition: background-color 140ms ease;\n}\n\n.op-mp-providers:hover::-webkit-scrollbar-thumb {\n  background-color: rgba(176, 206, 255, 0.56);\n}\n\n.op-mp-providers::-webkit-scrollbar-thumb:hover,\n.op-mp-providers::-webkit-scrollbar-thumb:active {\n  background-color: rgba(156, 192, 255, 0.80);\n}\n\nbody:not([data-ds-dark-theme]) .op-mp-providers::-webkit-scrollbar-track {\n  background: rgba(15, 23, 42, 0.06);\n}\n\nbody:not([data-ds-dark-theme]) .op-mp-providers::-webkit-scrollbar-thumb {\n  background-color: rgba(15, 23, 42, 0.22);\n}\n\nbody:not([data-ds-dark-theme]) .op-mp-providers:hover::-webkit-scrollbar-thumb {\n  background-color: rgba(37, 99, 235, 0.42);\n}\n\n.op-mp-providers[data-scroll-r=\"1\"]:not([data-scroll-l=\"1\"]) {\n  -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 18px), transparent 100%);\n  mask-image: linear-gradient(90deg, #000 calc(100% - 18px), transparent 100%);\n}\n\n.op-mp-providers[data-scroll-l=\"1\"]:not([data-scroll-r=\"1\"]) {\n  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 18px);\n  mask-image: linear-gradient(90deg, transparent 0, #000 18px);\n}\n\n.op-mp-providers[data-scroll-l=\"1\"][data-scroll-r=\"1\"] {\n  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%);\n  mask-image: linear-gradient(90deg, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%);\n}\n\n.op-mp-provider-pill {\n  appearance: none;\n  flex: 0 0 auto;\n  padding: 3px 9px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  border: 1px solid var(--op-line-1, rgba(220, 230, 255, 0.10));\n  background: rgba(255, 255, 255, 0.03);\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n  font: inherit;\n  font-size: 11px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;\n}\n\n.op-mp-provider-pill:hover {\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n  background: rgba(218, 228, 255, 0.08);\n}\n\n.op-mp-provider-pill[data-active=\"1\"] {\n  background: rgba(156, 192, 255, 0.16);\n  border-color: rgba(156, 192, 255, 0.34);\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n}\n\nbody:not([data-ds-dark-theme]) .op-mp-provider-pill {\n  background: rgba(15, 23, 42, 0.035);\n  border-color: rgba(15, 23, 42, 0.10);\n}\n\nbody:not([data-ds-dark-theme]) .op-mp-provider-pill[data-active=\"1\"] {\n  background: rgba(37, 99, 235, 0.11);\n  border-color: rgba(37, 99, 235, 0.28);\n  color: #1D4ED8;\n}\n\n.op-mp-list {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  flex: 1 1 auto;\n  min-height: 96px;\n  max-height: min(300px, 44vh);\n  overflow-y: auto;\n  overscroll-behavior-y: contain;\n  padding: 2px 2px 4px;\n}\n\n.op-mp-list::-webkit-scrollbar {\n  width: 5px;\n}\n\n.op-mp-list::-webkit-scrollbar-button {\n  display: none;\n  width: 0;\n  height: 0;\n}\n\n.op-mp-list::-webkit-scrollbar-track {\n  background: transparent;\n}\n\n.op-mp-list::-webkit-scrollbar-thumb {\n  background-color: rgba(176, 200, 255, 0.26);\n  border-radius: 999px;\n}\n\n.op-mp-list:hover::-webkit-scrollbar-thumb {\n  background-color: rgba(176, 206, 255, 0.46);\n}\n\n.op-mp-provider-tag {\n  padding: 9px 10px 3px;\n  margin-top: 4px;\n  border-top: 1px solid rgba(220, 232, 255, 0.07);\n  font-size: 10px;\n  font-weight: 600;\n  letter-spacing: 0.05em;\n  text-transform: uppercase;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n  opacity: 0.72;\n}\n\n.op-mp-provider-tag.is-first {\n  padding-top: 2px;\n  margin-top: 0;\n  border-top: 0;\n}\n\nbody:not([data-ds-dark-theme]) .op-mp-provider-tag {\n  border-top-color: rgba(15, 23, 42, 0.07);\n}\n\n.op-mp-row {\n  appearance: none;\n  position: relative;\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  width: 100%;\n  min-height: 34px;\n  padding: 6px 10px;\n  border: 0;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--op-ink-2, var(--dsw-alias-label-secondary));\n  font: inherit;\n  font-size: 12.5px;\n  line-height: 1.35;\n  text-align: left;\n  cursor: pointer;\n  transition: background-color 120ms ease, color 120ms ease, box-shadow 120ms ease, transform 90ms ease;\n}\n\n.op-mp-row:hover {\n  background: rgba(218, 228, 255, 0.065);\n  box-shadow: inset 0 0 0 1px rgba(226, 236, 255, 0.075), inset 0 1px 0 rgba(255, 255, 255, 0.06);\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n}\n\nbody:not([data-ds-dark-theme]) .op-mp-row:hover {\n  background: rgba(15, 23, 42, 0.045);\n  box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.06);\n}\n\n.op-mp-row[data-selected=\"true\"] {\n  background: rgba(156, 192, 255, 0.11);\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n  font-weight: 500;\n  box-shadow: inset 0 0 0 1px rgba(196, 218, 255, 0.12), inset 0 1px 0 rgba(238, 245, 255, 0.10);\n}\n\nbody:not([data-ds-dark-theme]) .op-mp-row[data-selected=\"true\"] {\n  background: rgba(59, 130, 246, 0.085);\n  box-shadow: inset 0 0 0 1px rgba(59, 130, 246, 0.18);\n}\n\n/* Signature 2px left vertical glowing accent bar on selected model */\n.op-mp-row[data-selected=\"true\"]::before {\n  content: \"\";\n  position: absolute;\n  left: 3px;\n  top: 7px;\n  bottom: 7px;\n  width: 2px;\n  border-radius: 999px;\n  background: linear-gradient(180deg, var(--op-accent, #669DF6), var(--op-prism-iris, #9B72CB));\n  box-shadow: 0 0 8px var(--op-accent-soft-2, rgba(102, 157, 246, 0.45));\n  pointer-events: none;\n}\n\n.op-mp-row:active {\n  transform: scale(0.988);\n}\n\n.op-mp-row-main {\n  flex: 1 1 auto;\n  min-width: 0;\n  display: inline-flex;\n  align-items: baseline;\n  gap: 6px;\n}\n\n.op-mp-row-name {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.op-mp-row-effort {\n  flex: 0 0 auto;\n  font-size: 11px;\n  font-weight: 500;\n  letter-spacing: 0.01em;\n  opacity: 0.94;\n}\n\n.op-mp-row-effort[data-tier=\"max\"] { color: #A855F7; }\n.op-mp-row-effort[data-tier=\"high\"] { color: #8B5CF6; }\n.op-mp-row-effort[data-tier=\"medium\"] { color: #669DF6; }\n.op-mp-row-effort[data-tier=\"low\"] { color: #60A5FA; }\n\nbody:not([data-ds-dark-theme]) .op-mp-row-effort[data-tier=\"max\"] { color: #7C3AED; }\nbody:not([data-ds-dark-theme]) .op-mp-row-effort[data-tier=\"high\"] { color: #6D28D9; }\nbody:not([data-ds-dark-theme]) .op-mp-row-effort[data-tier=\"medium\"] { color: #2563EB; }\nbody:not([data-ds-dark-theme]) .op-mp-row-effort[data-tier=\"low\"] { color: #0284C7; }\n\n.op-mp-row-check {\n  flex: 0 0 auto;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  color: var(--op-ink-1, #E8ECF6);\n  opacity: 0.92;\n}\n\n/* Brand SVG glyphs (model rows & collapsed trigger) */\n.op-mp-glyph {\n  flex: 0 0 auto;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 15px;\n  height: 15px;\n  opacity: 0.82;\n  transition: opacity 120ms ease, transform 120ms ease;\n}\n\n.op-mp-glyph[data-brand=\"deepseek\"] { color: #669DF6; }\n.op-mp-glyph[data-brand=\"gemini\"]   { color: #669DF6; }\n.op-mp-glyph[data-brand=\"claude\"]   { color: #D97757; }\n.op-mp-glyph[data-brand=\"openai\"]   { color: #CBD5E1; }\n.op-mp-glyph[data-brand=\"zcode\"]    { color: #7C8CFF; }\n.op-mp-glyph[data-brand=\"qwen\"]     { color: #A78BFA; }\n.op-mp-glyph[data-brand=\"kimi\"]     { color: #38BDF8; }\n.op-mp-glyph[data-brand=\"xiaomi\"]   { color: #FF6900; }\n.op-mp-glyph[data-brand=\"spark\"]    { color: var(--op-accent, #669DF6); }\n\nbody:not([data-ds-dark-theme]) .op-mp-glyph[data-brand=\"openai\"] { color: #334155; }\nbody:not([data-ds-dark-theme]) .op-mp-glyph[data-brand=\"deepseek\"],\nbody:not([data-ds-dark-theme]) .op-mp-glyph[data-brand=\"gemini\"] { color: #2563EB; }\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-accent=\"mono\"] .op-mp-glyph {\n  color: var(--op-ink-2, #CBD5E1) !important;\n  filter: none !important;\n}\n\n.op-mp-row:hover .op-mp-glyph,\n.op-mp-row[data-selected=\"true\"] .op-mp-glyph,\n.op-mp-trigger-glyph {\n  opacity: 1;\n}\n\n.op-mp-row[data-selected=\"true\"] .op-mp-glyph,\n.op-mp-trigger-glyph {\n  filter: drop-shadow(0 0 4px color-mix(in srgb, currentColor 45%, transparent));\n}\n\n.op-mp-trigger-glyph {\n  margin-right: 5px;\n}\n\n/* Hairline gradient separator */\n.op-mp-divider {\n  flex-shrink: 0;\n  height: 1px;\n  margin: 4px 6px;\n  border: 0;\n  background: linear-gradient(90deg, transparent, rgba(220, 232, 255, 0.14) 14%, rgba(220, 232, 255, 0.14) 86%, transparent);\n}\n\n.op-mp-trailing-divider {\n  margin: 4px 6px 2px;\n}\n\nbody:not([data-ds-dark-theme]) .op-mp-divider {\n  background: linear-gradient(90deg, transparent, rgba(15, 23, 42, 0.10) 14%, rgba(15, 23, 42, 0.10) 86%, transparent);\n}\n\n/* ============================================================================\n * Built-in GPU-Composited Reasoning Effort Slider (120fps zero-layout drag)\n * ========================================================================== */\n.op-mp-effort {\n  position: relative;\n  flex-shrink: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 7px 9px 9px;\n  border-radius: 10px;\n  corner-shape: round !important;\n  contain: layout style;\n}\n\n/* Pre-rasterized GPU-only Max-Tier Card Aura (toggled strictly via opacity, zero box-shadow repaint mid-drag!) */\n.op-mp-effort::before {\n  content: '';\n  position: absolute;\n  inset: 0;\n  border-radius: inherit;\n  corner-shape: round !important;\n  pointer-events: none;\n  opacity: 0;\n  will-change: opacity;\n  transition: opacity 150ms ease;\n  z-index: 0;\n  box-shadow:\n    inset 0 0 0 1px rgba(139, 92, 246, 0.44),\n    0 0 14px -4px rgba(139, 92, 246, 0.45);\n  background: rgba(139, 92, 246, 0.06);\n}\n\n.op-mp-effort[data-max=\"1\"]::before {\n  opacity: 1;\n}\n\n.op-mp-effort[data-theme=\"gemini\"]::before {\n  box-shadow:\n    inset 0 0 0 1px rgba(155, 114, 203, 0.52),\n    -4px 0 14px -4px rgba(66, 133, 244, 0.42),\n    4px 0 14px -4px rgba(251, 188, 4, 0.36);\n  background: linear-gradient(90deg, rgba(66, 133, 244, 0.07), rgba(155, 114, 203, 0.07) 40%, rgba(234, 67, 53, 0.06) 72%, rgba(52, 168, 83, 0.07));\n}\n\n.op-mp-effort[data-theme=\"deepseek\"]::before {\n  box-shadow:\n    inset 0 0 0 1px rgba(56, 189, 248, 0.48),\n    0 0 15px -4px rgba(14, 165, 233, 0.48);\n  background: rgba(14, 165, 233, 0.065);\n}\n\n.op-mp-effort[data-theme=\"xiaomi\"]::before {\n  box-shadow:\n    inset 0 0 0 1px rgba(255, 105, 0, 0.50),\n    0 0 15px -4px rgba(255, 105, 0, 0.46);\n  background: rgba(255, 105, 0, 0.065);\n}\n\n.op-mp-effort[data-theme=\"qwen\"]::before {\n  box-shadow:\n    inset 0 0 0 1px rgba(124, 58, 237, 0.46),\n    4px 0 14px -4px rgba(34, 211, 238, 0.40);\n  background: linear-gradient(90deg, rgba(124, 58, 237, 0.07), rgba(34, 211, 238, 0.06));\n}\n\n.op-mp-effort[data-theme=\"openai\"]::before {\n  box-shadow:\n    inset 0 0 0 1px rgba(16, 185, 129, 0.48),\n    0 0 14px -4px rgba(16, 185, 129, 0.42);\n  background: rgba(16, 185, 129, 0.06);\n}\n\n.op-mp-effort[data-theme=\"kimi\"]::before {\n  box-shadow:\n    inset 0 0 0 1px rgba(186, 230, 253, 0.42),\n    0 0 14px -4px rgba(148, 163, 184, 0.42);\n  background: rgba(148, 163, 184, 0.07);\n}\n\n.op-mp-effort[data-theme=\"zcode\"]::before {\n  box-shadow:\n    inset 0 0 0 1px rgba(59, 130, 246, 0.48),\n    0 0 15px -4px rgba(59, 130, 246, 0.45);\n  background: rgba(59, 130, 246, 0.065);\n}\n\nbody:not([data-ds-dark-theme]) .op-mp-effort::before {\n  box-shadow:\n    inset 0 0 0 1px rgba(124, 58, 237, 0.36),\n    0 0 12px -4px rgba(124, 58, 237, 0.28);\n  background: rgba(124, 58, 237, 0.05);\n}\n\n/* Freeze non-essential CSS transitions during active pointer drag for 0ms main-thread overhead */\n.op-mp-effort[data-dragging=\"1\"]::before,\n.op-mp-effort[data-dragging=\"1\"] .op-mp-tick,\n.op-mp-effort[data-dragging=\"1\"] .op-mp-effort-value {\n  transition: none !important;\n}\n\n.op-mp-effort-header {\n  position: relative;\n  z-index: 1;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  font-size: 11.5px;\n  overflow-y: clip;\n  overflow-clip-margin: 8px;\n  contain: layout style;\n}\n\n.op-mp-effort-title {\n  color: var(--op-ink-2, var(--dsw-alias-label-secondary));\n  font-weight: 500;\n}\n\n.op-mp-effort-value {\n  font-weight: 600;\n  font-variant-numeric: tabular-nums;\n  letter-spacing: 0.01em;\n  color: var(--op-ink-2, var(--dsw-alias-label-secondary));\n  transition: color 150ms ease;\n}\n\n@keyframes op-mp-text-rise {\n  0% { transform: translateY(20%) scale(0.98); opacity: 0.2; }\n  60% { opacity: 1; }\n  85% { transform: translateY(-2%) scale(1.01); }\n  100% { transform: none; opacity: 1; }\n}\n\n.op-mp-effort-value.is-rising {\n  animation: op-mp-text-rise 220ms cubic-bezier(0.2, 0.85, 0.25, 1);\n}\n\n.op-mp-track {\n  position: relative;\n  z-index: 1;\n  width: 100%;\n  height: 28px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  background: var(--dsw-alias-border-l1, rgba(255, 255, 255, 0.09));\n  box-shadow:\n    inset 0 1px 2px rgba(0, 0, 0, 0.52),\n    inset 0 0 0 1px rgba(212, 224, 248, 0.12);\n  cursor: pointer;\n  touch-action: none;\n  outline: none;\n  isolation: isolate;\n  contain: layout style paint;\n}\n\n.op-mp-track:focus-visible {\n  box-shadow:\n    inset 0 1px 2px rgba(0, 0, 0, 0.52),\n    0 0 0 2px var(--op-accent, #669DF6);\n}\n\nbody:not([data-ds-dark-theme]) .op-mp-track {\n  background: linear-gradient(180deg, #E2E9F5, #D5DFEE);\n  box-shadow:\n    inset 0 1px 2px rgba(15, 23, 42, 0.16),\n    inset 0 0 0 1px rgba(30, 58, 138, 0.16);\n}\n\n/* Pre-rasterized GPU-only glow halo modulated strictly by opacity (never re-rasters shadow) */\n.op-mp-glow {\n  position: absolute;\n  inset: 0;\n  border-radius: 999px;\n  corner-shape: round !important;\n  box-shadow:\n    0 0 16px rgba(168, 85, 247, 0.50),\n    inset 0 0 0 1px rgba(196, 181, 253, 0.26);\n  opacity: 0;\n  pointer-events: none;\n  will-change: opacity;\n  z-index: 0;\n}\n\n/* Pure GPU-composited opposing-translate3d reveal clip:\n   - `.op-mp-fill-clip` holds the static pill border-radius mask\n   - `.op-mp-fill` shifts left by `-rightClipPx` (clips right edge at exact knob center)\n   - `.op-mp-fill-inner` counter-shifts right by `+rightClipPx` (keeps canvas/gradient/stars stationary)\n   Result: ZERO CSS clip-path mask reallocation, ZERO background-size repaint, and ZERO Canvas2D\n   redraw required to move the fill edge at locked 120fps! */\n.op-mp-fill-clip {\n  position: absolute;\n  inset: 0;\n  border-radius: 999px;\n  corner-shape: round !important;\n  overflow: hidden;\n  pointer-events: none;\n  z-index: 1;\n  contain: layout style paint;\n}\n\n.op-mp-fill {\n  position: absolute;\n  inset: 0;\n  overflow: hidden;\n  pointer-events: none;\n  transform: translate3d(0, 0, 0);\n  will-change: transform;\n}\n\n.op-mp-fill-inner {\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  background-image: linear-gradient(90deg, rgb(77, 147, 248) 0%, rgb(77, 147, 248) 33%, rgb(147, 51, 234) 67%, rgb(76, 29, 149) 100%);\n  background-repeat: no-repeat;\n  background-size: 100% 100%;\n  transform: translate3d(0, 0, 0);\n  will-change: transform;\n}\n\n.op-mp-effort[data-canvas-fx=\"1\"] .op-mp-fill-inner {\n  background-image: none;\n}\n\n/* Violet nebula overlay + smooth continuous sweep */\n.op-mp-nebula {\n  position: absolute;\n  inset: 0;\n  background: linear-gradient(90deg, #3B1178 0%, #6D28D9 30%, #9333EA 62%, #C084FC 100%);\n  background-repeat: no-repeat;\n  background-size: 100% 100%;\n  opacity: 0;\n  pointer-events: none;\n  will-change: opacity;\n}\n\n.op-mp-sweep {\n  position: absolute;\n  inset: 0;\n  background: linear-gradient(102deg, transparent 16%, rgba(255, 255, 255, 0.34) 50%, transparent 84%);\n  transform: translate3d(100%, 0, 0);\n  animation: op-mp-sweep-anim 2.2s linear infinite;\n  will-change: transform;\n  pointer-events: none;\n}\n\n@keyframes op-mp-sweep-anim {\n  0% { transform: translate3d(100%, 0, 0); }\n  100% { transform: translate3d(-100%, 0, 0); }\n}\n\n/* Flowing starfield layer: 16 GPU-composited particles sweeping seamlessly across the filled track */\n.op-mp-stars {\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  will-change: opacity;\n}\n\n.op-mp-star-lane {\n  position: absolute;\n  left: 0;\n  right: 0;\n  height: 3px;\n  margin-top: -1.5px;\n  pointer-events: none;\n  animation-name: op-mp-star-sweep;\n  animation-timing-function: linear;\n  animation-iteration-count: infinite;\n  will-change: transform, opacity;\n}\n\n.op-mp-star-dot {\n  position: absolute;\n  left: 100%;\n  top: 0;\n  width: 3px;\n  height: 3px;\n  margin-left: -1.5px;\n  border-radius: 50%;\n  corner-shape: round !important;\n  background: #F5F3FF;\n  box-shadow: 0 0 5px rgba(216, 180, 254, 0.95);\n}\n\n@keyframes op-mp-star-sweep {\n  0% { transform: translate3d(0, 0, 0); opacity: 0; }\n  7% { opacity: 1; }\n  93% { opacity: 1; }\n  100% { transform: translate3d(-100%, 0, 0); opacity: 0; }\n}\n\n/* Pause only when Off tier or user explicitly sets Prism motionLevel=\"off\" */\n.op-mp-effort[data-energy=\"0\"] .op-mp-sweep,\n.op-mp-effort[data-energy=\"0\"] .op-mp-star-lane,\nhtml[data-dsh-prism-motion=\"off\"] .op-mp-sweep,\nhtml[data-dsh-prism-motion=\"off\"] .op-mp-star-lane {\n  animation-play-state: paused;\n}\n\n.op-mp-ticks-layer {\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  z-index: 2;\n}\n\n.op-mp-tick {\n  position: absolute;\n  top: 50%;\n  width: 3px;\n  height: 3px;\n  margin: -1.5px 0 0 -1.5px;\n  border-radius: 50%;\n  corner-shape: round !important;\n  background: rgba(216, 224, 240, 0.30);\n  pointer-events: none;\n  z-index: 2;\n  transition: opacity 120ms ease, background-color 120ms ease;\n}\n\n/* Codex / Gemini mode hides reached ticks so nebula + starfield stay clean */\n.op-mp-tick[data-on=\"1\"] {\n  opacity: 0;\n}\n\n/* Claude Pixel-Matrix & OpenAI Harmonic keep crisp luminous tick dots visible */\n.op-mp-effort[data-theme=\"claude\"] .op-mp-tick[data-on=\"1\"],\n.op-mp-effort[data-theme=\"openai\"] .op-mp-tick[data-on=\"1\"] {\n  opacity: 1;\n  background: rgba(255, 255, 255, 0.72);\n}\n\n/* Unified Procedural Brand FX Canvas (active for all 8 brand-specific slider themes) */\n.op-mp-fx-canvas {\n  position: absolute;\n  left: 0;\n  top: 0;\n  display: none;\n  pointer-events: none;\n}\n\n.op-mp-effort[data-canvas-fx=\"1\"] .op-mp-nebula,\n.op-mp-effort[data-canvas-fx=\"1\"] .op-mp-stars {\n  display: none !important;\n}\n\n.op-mp-effort[data-canvas-fx=\"1\"] .op-mp-fx-canvas {\n  display: block;\n}\n\n/* Per-Brand Track Glow Halo */\n.op-mp-effort[data-theme=\"gemini\"] .op-mp-glow {\n  box-shadow:\n    -4px 0 16px rgba(66, 133, 244, 0.46),\n    0 0 16px rgba(234, 67, 53, 0.38),\n    4px 0 16px rgba(251, 188, 4, 0.42),\n    inset 0 0 0 1px rgba(255, 255, 255, 0.24);\n}\n\n.op-mp-effort[data-theme=\"claude\"] .op-mp-glow {\n  box-shadow:\n    0 0 16px rgba(167, 139, 250, 0.48),\n    inset 0 0 0 1px rgba(196, 181, 253, 0.24);\n}\n\n.op-mp-effort[data-theme=\"deepseek\"] .op-mp-glow {\n  box-shadow:\n    0 0 16px rgba(56, 189, 248, 0.50),\n    inset 0 0 0 1px rgba(125, 211, 252, 0.28);\n}\n\n.op-mp-effort[data-theme=\"xiaomi\"] .op-mp-glow {\n  box-shadow:\n    0 0 16px rgba(255, 105, 0, 0.52),\n    inset 0 0 0 1px rgba(254, 215, 170, 0.26);\n}\n\n.op-mp-effort[data-theme=\"qwen\"] .op-mp-glow {\n  box-shadow:\n    -3px 0 15px rgba(124, 58, 237, 0.48),\n    3px 0 15px rgba(34, 211, 238, 0.44),\n    inset 0 0 0 1px rgba(165, 243, 252, 0.24);\n}\n\n.op-mp-effort[data-theme=\"openai\"] .op-mp-glow {\n  box-shadow:\n    0 0 16px rgba(16, 185, 129, 0.46),\n    inset 0 0 0 1px rgba(167, 243, 208, 0.24);\n}\n\n.op-mp-effort[data-theme=\"kimi\"] .op-mp-glow {\n  box-shadow:\n    0 0 16px rgba(186, 230, 253, 0.42),\n    inset 0 0 0 1px rgba(241, 245, 249, 0.26);\n}\n\n.op-mp-effort[data-theme=\"zcode\"] .op-mp-glow {\n  box-shadow:\n    0 0 16px rgba(59, 130, 246, 0.50),\n    inset 0 0 0 1px rgba(191, 219, 254, 0.28);\n}\n\n/* 100% GPU-composited knob rail (morphs smoothly across all 9 brand silhouettes) */\n.op-mp-knob-rail {\n  position: absolute;\n  top: 0;\n  bottom: 0;\n  left: 14px;\n  right: 14px;\n  pointer-events: none;\n  z-index: 3;\n}\n\n.op-mp-knob-slide {\n  position: absolute;\n  inset: 0;\n  transform: translate3d(0, 0, 0);\n  will-change: transform;\n}\n\n.op-mp-knob {\n  position: absolute;\n  left: 0;\n  top: 50%;\n  width: 28px;\n  height: 28px;\n  margin: -14px 0 0 -14px;\n  border-radius: 50% !important;\n  corner-shape: round !important;\n  background: #FFFFFF;\n  box-shadow:\n    0 1px 5px rgba(0, 0, 0, 0.34),\n    0 0 0 0.5px rgba(0, 0, 0, 0.06);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  pointer-events: none;\n  transition:\n    width 160ms cubic-bezier(0.22, 1, 0.36, 1),\n    height 160ms cubic-bezier(0.22, 1, 0.36, 1),\n    margin 160ms cubic-bezier(0.22, 1, 0.36, 1),\n    border-radius 160ms ease,\n    box-shadow 180ms ease;\n}\n\n.op-mp-knob-ornament {\n  display: none;\n  box-sizing: border-box;\n  pointer-events: none;\n  transition: all 150ms ease;\n}\n\n/* 1. Gemini: pure-white circular orb with subtle chromatic prism rim + jewel dot */\n.op-mp-effort[data-theme=\"gemini\"] .op-mp-knob {\n  box-shadow:\n    0 1px 6px rgba(0, 0, 0, 0.34),\n    -1.5px 0 6px rgba(66, 133, 244, 0.42),\n    1.5px 0 6px rgba(251, 188, 4, 0.38),\n    0 0 0 1px rgba(255, 255, 255, 0.72);\n}\n\n.op-mp-effort[data-theme=\"gemini\"] .op-mp-knob-ornament {\n  display: block;\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n  corner-shape: round !important;\n  background: conic-gradient(from 45deg, #4285F4, #9B72CB, #EA4335, #FBBC04, #34A853, #4285F4);\n  opacity: 0.78;\n}\n\n/* 2. Claude: 24x30 rounded-rect grip thumb + vertical center notch `|` */\n.op-mp-effort[data-theme=\"claude\"] .op-mp-knob {\n  width: 24px;\n  height: 30px;\n  margin: -15px 0 0 -12px;\n  border-radius: 7px !important;\n  corner-shape: round !important;\n  box-shadow:\n    0 2px 6px rgba(0, 0, 0, 0.40),\n    0 0 0 0.5px rgba(0, 0, 0, 0.12);\n}\n\n.op-mp-effort[data-theme=\"claude\"] .op-mp-knob-ornament {\n  display: block;\n  width: 2px;\n  height: 10px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  background: rgba(0, 0, 0, 0.28);\n}\n\n/* 3. DeepSeek: 28x28 circular orb + abyssal glowing cyan core dot */\n.op-mp-effort[data-theme=\"deepseek\"] .op-mp-knob {\n  box-shadow:\n    0 1px 6px rgba(0, 0, 0, 0.36),\n    0 0 8px rgba(56, 189, 248, 0.42);\n}\n\n.op-mp-effort[data-theme=\"deepseek\"] .op-mp-knob-ornament {\n  display: block;\n  width: 6.5px;\n  height: 6.5px;\n  border-radius: 50%;\n  corner-shape: round !important;\n  background: radial-gradient(circle at 35% 35%, #7DD3FC, #0284C7);\n  box-shadow: 0 0 5px rgba(14, 165, 233, 0.65);\n}\n\n/* 4. Xiaomi / MiMo: 24x30 rounded pill thumb + Hyper Orange indicator dot */\n.op-mp-effort[data-theme=\"xiaomi\"] .op-mp-knob {\n  width: 24px;\n  height: 30px;\n  margin: -15px 0 0 -12px;\n  border-radius: 9px !important;\n  corner-shape: round !important;\n  box-shadow:\n    0 2px 6px rgba(0, 0, 0, 0.38),\n    0 0 8px rgba(255, 105, 0, 0.36);\n}\n\n.op-mp-effort[data-theme=\"xiaomi\"] .op-mp-knob-ornament {\n  display: block;\n  width: 5.5px;\n  height: 5.5px;\n  border-radius: 50%;\n  corner-shape: round !important;\n  background: #FF6900;\n  box-shadow: 0 0 4px rgba(255, 105, 0, 0.65);\n}\n\n/* 5. Qwen: 26x28 soft rounded thumb + astral violet-cyan hollow ring */\n.op-mp-effort[data-theme=\"qwen\"] .op-mp-knob {\n  width: 26px;\n  height: 28px;\n  margin: -14px 0 0 -13px;\n  border-radius: 11px !important;\n  corner-shape: round !important;\n  box-shadow:\n    0 1px 6px rgba(0, 0, 0, 0.36),\n    0 0 8px rgba(124, 58, 237, 0.36);\n}\n\n.op-mp-effort[data-theme=\"qwen\"] .op-mp-knob-ornament {\n  display: block;\n  width: 10px;\n  height: 10px;\n  border-radius: 50%;\n  corner-shape: round !important;\n  border: 1.7px solid #7C3AED;\n  box-shadow: 0 0 4px rgba(34, 211, 238, 0.55);\n}\n\n/* 6. OpenAI / GPT: 24x30 precision vernier-caliper thumb + dual notches `||` */\n.op-mp-effort[data-theme=\"openai\"] .op-mp-knob {\n  width: 24px;\n  height: 30px;\n  margin: -15px 0 0 -12px;\n  border-radius: 7px !important;\n  corner-shape: round !important;\n  box-shadow:\n    0 2px 6px rgba(0, 0, 0, 0.40),\n    0 0 7px rgba(16, 185, 129, 0.30);\n}\n\n.op-mp-effort[data-theme=\"openai\"] .op-mp-knob-ornament {\n  display: block;\n  width: 6px;\n  height: 10px;\n  border-left: 1.6px solid rgba(6, 78, 59, 0.55);\n  border-right: 1.6px solid rgba(6, 78, 59, 0.55);\n}\n\n/* 7. Kimi / Moonshot: 28x28 full-moon orb + cool silver outer halo ring */\n.op-mp-effort[data-theme=\"kimi\"] .op-mp-knob {\n  box-shadow:\n    0 1px 6px rgba(0, 0, 0, 0.36),\n    0 0 0 2px rgba(186, 230, 253, 0.45),\n    0 0 10px rgba(226, 232, 240, 0.45);\n}\n\n.op-mp-effort[data-theme=\"kimi\"] .op-mp-knob-ornament {\n  display: block;\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n  corner-shape: round !important;\n  box-shadow: inset 2.5px -1.5px 0 0 rgba(71, 85, 105, 0.42);\n}\n\n/* 8. GLM / Zhipu (`zcode`): 25x29 crisp beveled prism thumb + rotated diamond facet */\n.op-mp-effort[data-theme=\"zcode\"] .op-mp-knob {\n  width: 25px;\n  height: 29px;\n  margin: -14.5px 0 0 -12.5px;\n  border-radius: 6px !important;\n  corner-shape: round !important;\n  box-shadow:\n    0 2px 6px rgba(0, 0, 0, 0.38),\n    0 0 8px rgba(59, 130, 246, 0.36);\n}\n\n.op-mp-effort[data-theme=\"zcode\"] .op-mp-knob-ornament {\n  display: block;\n  width: 6px;\n  height: 6px;\n  border-radius: 1.5px;\n  background: linear-gradient(135deg, #60A5FA, #1D4ED8);\n  transform: rotate(45deg);\n}\n\n\n/* --- src/client/styles/overview-card.css --- */\n/* ============================================================================\n * Prism Optical for DSH — Top-Right On-Demand Volumetric Overview Card\n * Inspired by Antigravity Obsidian Prism's floating Overview shell & volumetric\n * top canopy light (`style.css` L308-316, L812-838).\n * Strictly scoped under `html[data-dsh-prism=\"on\"]`, zero `:has()` selectors,\n * explicit `corner-shape: round !important;` on circular/pill badges.\n * ========================================================================== */\n\n@keyframes op-ov-breathe {\n  0%, 100% {\n    opacity: 0.42;\n  }\n  50% {\n    opacity: 1;\n  }\n}\n\n@keyframes op-ov-pulse {\n  0%, 100% {\n    opacity: 0.55;\n  }\n  50% {\n    opacity: 1;\n  }\n}\n\n@keyframes op-ov-spin {\n  to {\n    transform: rotate(360deg);\n  }\n}\n\n#dsh-prism-overview-card {\n  position: fixed;\n  top: var(--op-ov-top, 56px);\n  right: var(--op-ov-right, 14px);\n  z-index: 42;\n  width: 228px;\n  max-height: min(560px, calc(100vh - var(--op-ov-top, 56px) - 24px));\n  display: flex;\n  flex-direction: column;\n  isolation: isolate;\n  contain: layout style;\n  border-radius: 13px;\n  border: 1px solid rgba(218, 228, 255, 0.13);\n  background-color: var(--op-surface-2, rgba(16, 18, 24, 0.91));\n  color: var(--dsw-alias-label-primary, #F2F2F5);\n  box-shadow:\n    inset 0 1px 0 rgba(235, 243, 255, 0.22),\n    inset 0 2px 12px -6px rgba(102, 157, 246, 0.20),\n    0 20px 48px -14px rgba(0, 0, 0, 0.72),\n    0 2px 8px -2px rgba(0, 0, 0, 0.44);\n  font-family: var(--op-font-sans, 'Inter', 'Segoe UI Variable', 'PingFang SC', 'Microsoft YaHei UI', system-ui, sans-serif);\n  font-size: 12.5px;\n  line-height: 1.38;\n  font-variant-numeric: tabular-nums;\n  user-select: none;\n  overflow: hidden;\n  transform-origin: right center;\n  will-change: transform, opacity;\n  opacity: 1;\n  visibility: visible;\n  transform: translate3d(0, 0, 0) scale(1);\n  transition:\n    opacity 260ms cubic-bezier(0.16, 1, 0.3, 1),\n    transform 340ms cubic-bezier(0.16, 1, 0.3, 1),\n    visibility 0ms linear 0ms,\n    border-color 260ms ease,\n    box-shadow 260ms ease;\n}\n\n/* A visible DSH/plugin surface owns this corner. The controller first tries a\n * bottom or left-shifted placement; if every candidate intersects, yield\n * instead of covering the host UI. */\n#dsh-prism-overview-card[data-collision=\"1\"] {\n  pointer-events: none;\n  visibility: hidden;\n  opacity: 0;\n}\n\n/* Responsive collision guard: preserve the conversation and native chrome on\n * compact desktop windows instead of letting the floating card dominate the\n * top-right corner. The controller already yields below 960px; these bands\n * keep the card proportionate before that hand-off. */\n@media (max-width: 1240px) {\n  #dsh-prism-overview-card {\n    right: 10px;\n    width: min(228px, calc(100vw - 430px));\n  }\n}\n\n@media (max-width: 1080px) {\n  #dsh-prism-overview-card {\n    right: 8px;\n    width: 196px;\n    font-size: 12px;\n  }\n}\n\n@media (max-width: 959px) {\n  #dsh-prism-overview-card {\n    display: none !important;\n  }\n}\n\n/* Smooth right-to-left entrance & left-to-right exit (matches Antigravity / Codex drawer glide) */\n#dsh-prism-overview-card[data-visible=\"0\"],\nhtml[data-dsh-prism=\"off\"] #dsh-prism-overview-card,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-overview=\"off\"] #dsh-prism-overview-card {\n  opacity: 0;\n  transform: translate3d(calc(100% + 22px), 0, 0) scale(0.985);\n  pointer-events: none;\n  visibility: hidden;\n  transition:\n    opacity 200ms cubic-bezier(0.4, 0, 1, 1),\n    transform 250ms cubic-bezier(0.4, 0, 1, 1),\n    visibility 0ms linear 250ms;\n}\n\nhtml[data-dsh-prism-motion=\"off\"] #dsh-prism-overview-card {\n  transition: none !important;\n}\n\n/* Native DSH top-right header utility button (`conversation.session.header.utilities`) */\n.op-ov-header-toggle {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  height: 28px;\n  padding: 0;\n  border: none;\n  border-radius: 50%;\n  corner-shape: round !important;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, rgba(226, 232, 244, 0.72));\n  cursor: pointer;\n  flex: none;\n  transition:\n    background-color 160ms ease,\n    color 160ms ease,\n    box-shadow 160ms ease;\n}\n\n.op-ov-header-toggle:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(255, 255, 255, 0.08));\n  color: var(--dsw-alias-label-primary, #FFFFFF);\n}\n\n.op-ov-header-toggle[data-active=\"1\"] {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(186, 210, 255, 0.12));\n  color: var(--dsw-alias-label-primary, #FFFFFF);\n  box-shadow: inset 0 1px 0 rgba(235, 243, 255, 0.14);\n}\n\n.op-ov-header-toggle[data-running=\"1\"] {\n  color: var(--dsw-alias-label-primary, #FFFFFF);\n}\n\n.op-ov-header-toggle > svg {\n  width: 15px;\n  height: 15px;\n  flex: none;\n}\n\n.op-ov-header-dot {\n  position: absolute;\n  top: 4px;\n  right: 4px;\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  corner-shape: round !important;\n  background: #5CC6FC;\n  box-shadow: 0 0 6px rgba(92, 198, 252, 0.9);\n  pointer-events: none;\n  animation: op-ov-pulse 2.2s ease-in-out infinite;\n}\n\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) .op-ov-header-toggle[data-active=\"1\"] {\n  background: rgba(15, 23, 42, 0.08);\n  color: #0F172A;\n  box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.08);\n}\n\n/* Volumetric top canopy light (always present as soft optical depth, intensifies when running) */\n#dsh-prism-overview-card::before {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  border-radius: inherit;\n  pointer-events: none;\n  z-index: 0;\n  background-image:\n    radial-gradient(124% 86px at 50% -6px, rgba(102, 157, 246, 0.16) 0%, rgba(155, 114, 203, 0.09) 46%, transparent 78%),\n    linear-gradient(180deg, rgba(235, 244, 255, 0.06), transparent 36%);\n  transition: opacity 260ms ease;\n}\n\n/* Pointer-proximity subtle prismatic edge rim (0fps when pointer away) */\n#dsh-prism-overview-card > .op-ov-rim {\n  position: absolute;\n  inset: 0;\n  border-radius: inherit;\n  padding: 1px;\n  pointer-events: none;\n  z-index: 3;\n  opacity: var(--op-ov-hover, 0);\n  background: radial-gradient(\n    200px circle at var(--op-ov-px, -999px) var(--op-ov-py, -999px),\n    rgba(255, 255, 255, 0.72),\n    rgba(102, 157, 246, 0.42) 28%,\n    rgba(155, 114, 203, 0.22) 56%,\n    transparent 80%\n  );\n  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);\n  -webkit-mask-composite: xor;\n  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);\n  transition: opacity 180ms ease;\n}\n\n/* Running state volumetric halo — faithful port of upstream obsidian-prism style.css L308-309 */\n#dsh-prism-overview-card[data-running=\"1\"] {\n  border-color: rgba(126, 196, 255, 0.28);\n  box-shadow:\n    inset 0 1px 0 rgba(164, 220, 255, 0.38),\n    inset 0 2px 12px -4px rgba(72, 174, 255, 0.28),\n    0 22px 48px -14px rgba(0, 0, 0, 0.76),\n    0 0 28px -12px rgba(66, 158, 255, 0.24);\n}\n\n#dsh-prism-overview-card[data-running=\"1\"]::before {\n  background-image:\n    radial-gradient(118% 82px at 50% 0, rgba(56, 176, 255, 0.22) 0%, rgba(145, 104, 236, 0.12) 48%, transparent 80%),\n    linear-gradient(180deg, rgba(196, 226, 255, 0.06), transparent 38%);\n}\n\n#dsh-prism-overview-card[data-running=\"1\"]::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  border-radius: inherit;\n  pointer-events: none;\n  z-index: 1;\n  contain: paint;\n  transform: translateZ(0);\n  background: radial-gradient(96% 68px at 50% 0, rgba(92, 204, 255, 0.18), rgba(167, 139, 250, 0.10) 50%, transparent 82%);\n  animation: op-ov-breathe 4s ease-in-out infinite;\n}\n\nhtml[data-dsh-prism-motion=\"off\"] #dsh-prism-overview-card[data-running=\"1\"]::after,\nhtml[data-dsh-prism-battery-saver=\"1\"] #dsh-prism-overview-card[data-running=\"1\"]::after {\n  animation: none;\n  opacity: 0.72;\n}\n\n/* Accent-aware volumetric canopy tints */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"warm\"] #dsh-prism-overview-card::before,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-accent=\"amber\"] #dsh-prism-overview-card::before {\n  background-image:\n    radial-gradient(124% 86px at 50% -6px, rgba(242, 184, 75, 0.15) 0%, rgba(217, 119, 87, 0.09) 48%, transparent 78%),\n    linear-gradient(180deg, rgba(255, 240, 224, 0.06), transparent 36%);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-accent=\"iris\"] #dsh-prism-overview-card::before {\n  background-image:\n    radial-gradient(124% 86px at 50% -6px, rgba(155, 114, 203, 0.18) 0%, rgba(102, 157, 246, 0.09) 48%, transparent 78%),\n    linear-gradient(180deg, rgba(235, 228, 255, 0.06), transparent 36%);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-accent=\"mono\"] #dsh-prism-overview-card::before {\n  background-image:\n    radial-gradient(124% 86px at 50% -6px, rgba(216, 224, 237, 0.12) 0%, rgba(148, 163, 184, 0.05) 48%, transparent 78%),\n    linear-gradient(180deg, rgba(255, 255, 255, 0.05), transparent 36%);\n}\n\n/* Inner content sits above volumetric glow layers */\n.op-ov-inner {\n  position: relative;\n  z-index: 2;\n  display: flex;\n  flex-direction: column;\n  padding: 4px;\n  min-height: 0;\n  overflow-y: auto;\n}\n\n.op-ov-inner::-webkit-scrollbar {\n  width: 4px;\n}\n\n.op-ov-inner::-webkit-scrollbar-thumb {\n  background: rgba(214, 224, 242, 0.22);\n  border-radius: 999px;\n  corner-shape: round !important;\n}\n\n.op-ov-head {\n  appearance: none;\n  border: 0;\n  background: transparent;\n  color: inherit;\n  width: 100%;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 5px 8px;\n  border-radius: 9px;\n  cursor: pointer;\n  font: inherit;\n  text-align: left;\n  transition: background-color 130ms ease;\n}\n\n.op-ov-head:hover {\n  background: rgba(186, 210, 255, 0.08);\n}\n\n#dsh-prism-overview-card[data-collapsed=\"1\"] .op-ov-head {\n  padding: 5px 11px;\n  border-radius: 999px;\n  corner-shape: round !important;\n}\n\n.op-ov-title-wrap {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n}\n\n.op-ov-title {\n  font-size: 12px;\n  font-weight: 560;\n  letter-spacing: -0.005em;\n  color: var(--dsw-alias-label-secondary, rgba(235, 240, 250, 0.78));\n}\n\n.op-ov-live-dot {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  corner-shape: round !important;\n  background: #5CC6FC;\n  box-shadow: 0 0 8px rgba(92, 198, 252, 0.85);\n  flex: none;\n  display: none;\n}\n\n#dsh-prism-overview-card[data-running=\"1\"] .op-ov-live-dot {\n  display: inline-block;\n  animation: op-ov-pulse 2.2s ease-in-out infinite;\n}\n\n.op-ov-head-right {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  flex: none;\n  color: var(--dsw-alias-label-tertiary, rgba(206, 216, 235, 0.56));\n}\n\n.op-ov-pill-count {\n  font-size: 11px;\n  font-family: var(--op-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);\n  padding: 0 5px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  background: rgba(186, 210, 255, 0.10);\n  color: var(--dsw-alias-label-primary, #F2F2F5);\n  display: none;\n}\n\n#dsh-prism-overview-card[data-collapsed=\"1\"] .op-ov-pill-count[data-nonzero=\"1\"] {\n  display: inline-flex;\n}\n\n.op-ov-chevron {\n  width: 13px;\n  height: 13px;\n  opacity: 0.58;\n  transition: transform 160ms var(--op-ease-out, ease), opacity 130ms ease;\n}\n\n.op-ov-head:hover .op-ov-chevron {\n  opacity: 0.92;\n}\n\n#dsh-prism-overview-card[data-collapsed=\"1\"] .op-ov-chevron {\n  transform: rotate(-90deg);\n}\n\n.op-ov-body {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n\n#dsh-prism-overview-card[data-collapsed=\"1\"] .op-ov-body {\n  display: none;\n}\n\n.op-ov-group {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n  padding: 2px 0;\n}\n\n.op-ov-divider {\n  height: 1px;\n  margin: 3px 8px;\n  background: linear-gradient(90deg, transparent, rgba(214, 226, 255, 0.12) 14%, rgba(214, 226, 255, 0.12) 86%, transparent);\n  pointer-events: none;\n}\n\n.op-ov-row {\n  position: relative;\n  appearance: none;\n  border: 0;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, rgba(235, 240, 250, 0.84));\n  width: 100%;\n  min-height: 29px;\n  padding: 4px 8px;\n  border-radius: 8px;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  cursor: pointer;\n  font: inherit;\n  text-align: left;\n  contain: layout style;\n  transition: background-color 130ms ease, color 130ms ease, box-shadow 130ms ease;\n}\n\n.op-ov-row:hover {\n  background: rgba(186, 210, 255, 0.09);\n  color: var(--dsw-alias-label-primary, #FFFFFF);\n  box-shadow: inset 0 1px 0 rgba(238, 245, 255, 0.07);\n}\n\n#dsh-prism-overview-card svg.op-ov-ico,\n.op-ov-row > svg.op-ov-ico,\n.op-ov-item > svg.op-ov-ico {\n  width: 14px;\n  height: 14px;\n  min-width: 14px;\n  max-width: 14px;\n  flex: none;\n  opacity: 0.64;\n  transition: opacity 130ms ease;\n}\n\n.op-ov-row:hover > svg.op-ov-ico,\n.op-ov-item:hover > svg.op-ov-ico {\n  opacity: 0.96;\n}\n\n.op-ov-row-label {\n  flex: 1 1 auto;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.op-ov-sec-head {\n  position: relative;\n  appearance: none;\n  border: 0;\n  background: transparent;\n  color: var(--dsw-alias-label-tertiary, rgba(206, 216, 235, 0.68));\n  width: 100%;\n  min-height: 29px;\n  padding: 4px 8px;\n  border-radius: 8px;\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  cursor: pointer;\n  font: inherit;\n  font-size: 12px;\n  text-align: left;\n  transition: background-color 130ms ease, color 130ms ease, box-shadow 130ms ease;\n}\n\n.op-ov-sec-head:hover {\n  background: rgba(186, 210, 255, 0.08);\n  color: var(--dsw-alias-label-primary, #F2F2F5);\n  box-shadow: inset 0 1px 0 rgba(238, 245, 255, 0.06);\n}\n\n.op-ov-sec-head[data-sec-running=\"1\"] {\n  background-image: radial-gradient(84px 140% at 14px 50%, rgba(76, 152, 255, 0.10), transparent);\n  color: var(--dsw-alias-label-primary, #F2F2F5);\n}\n\n.op-ov-sec-count {\n  margin-left: auto;\n  font-family: var(--op-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);\n  font-size: 11.5px;\n  font-weight: 500;\n  opacity: 0.78;\n}\n\n.op-ov-sec-head:hover .op-ov-sec-count {\n  opacity: 1;\n}\n\n.op-ov-sec-head[data-sec-running=\"1\"] .op-ov-sec-count {\n  opacity: 0.94;\n  text-shadow: 0 0 6px rgba(138, 198, 255, 0.38);\n}\n\n.op-ov-sec-chev {\n  width: 12px;\n  height: 12px;\n  opacity: 0.46;\n  flex: none;\n  transition: transform 150ms var(--op-ease-out, ease), opacity 130ms ease;\n}\n\n.op-ov-sec-head[aria-expanded=\"true\"] .op-ov-sec-chev {\n  transform: rotate(90deg);\n}\n\n.op-ov-sec-head:hover .op-ov-sec-chev {\n  opacity: 0.85;\n}\n\n.op-ov-sec-list {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n  padding: 1px 0 2px;\n  max-height: 168px;\n  overflow-y: auto;\n}\n\n.op-ov-sec-list[hidden] {\n  display: none;\n}\n\n.op-ov-item {\n  position: relative;\n  appearance: none;\n  border: 0;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, rgba(226, 232, 244, 0.82));\n  width: 100%;\n  min-height: 27px;\n  padding: 4px 8px 4px 10px;\n  border-radius: 7px;\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  cursor: pointer;\n  font: inherit;\n  font-size: 12px;\n  text-align: left;\n  overflow: hidden;\n  contain: layout style;\n  transition: background-color 130ms ease, color 130ms ease, box-shadow 130ms ease;\n}\n\n.op-ov-item:hover {\n  background: rgba(186, 210, 255, 0.09);\n  color: var(--dsw-alias-label-primary, #FFFFFF);\n  box-shadow: inset 0 1px 0 rgba(238, 245, 255, 0.06);\n}\n\n/* Running subagent / task volumetric left pulse bar — from upstream style.css L316 */\n.op-ov-item[data-row-running=\"1\"] {\n  color: var(--dsw-alias-label-primary, #FFFFFF);\n  background-image:\n    radial-gradient(92px 150% at 18px 50%, rgba(72, 152, 255, 0.14), rgba(155, 114, 203, 0.07) 48%, transparent),\n    linear-gradient(90deg, rgba(66, 133, 244, 0.08), rgba(155, 114, 203, 0.04) 56%, transparent);\n  box-shadow: inset 0 1px 0 rgba(196, 224, 255, 0.07);\n}\n\n.op-ov-item[data-row-running=\"1\"]::before {\n  content: \"\";\n  position: absolute;\n  left: 2px;\n  top: 5px;\n  bottom: 5px;\n  width: 1.5px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  background: linear-gradient(transparent, rgba(92, 198, 252, 0.72) 30%, rgba(167, 139, 250, 0.64) 70%, transparent);\n  animation: op-ov-pulse 2.8s ease-in-out infinite;\n  pointer-events: none;\n}\n\n.op-ov-item-dot {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  corner-shape: round !important;\n  background: rgba(168, 180, 204, 0.42);\n  flex: none;\n}\n\n.op-ov-item[data-row-running=\"1\"] .op-ov-item-dot {\n  background: #5CC6FC;\n  box-shadow: 0 0 6px rgba(66, 142, 255, 0.65), 0 0 12px -2px rgba(155, 114, 203, 0.45);\n}\n\n.op-ov-item[data-row-status=\"failed\"] .op-ov-item-dot {\n  background: #F87171;\n}\n\n.op-ov-item[data-row-status=\"completed\"] .op-ov-item-dot {\n  background: #34D399;\n}\n\n.op-ov-item-text {\n  flex: 1 1 auto;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.op-ov-empty {\n  padding: 4px 10px 6px;\n  font-size: 11.5px;\n  opacity: 0.48;\n}\n\n/* Light theme (Daylight Crystal / Alabaster Warm) */\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) #dsh-prism-overview-card {\n  background-color: rgba(252, 253, 255, 0.94);\n  color: #0F172A;\n  border-color: rgba(15, 23, 42, 0.12);\n  box-shadow:\n    inset 0 1px 0 rgba(255, 255, 255, 0.96),\n    0 1px 3px rgba(15, 23, 42, 0.08),\n    0 18px 40px -14px rgba(15, 23, 42, 0.22);\n}\n\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) #dsh-prism-overview-card::before {\n  background-image:\n    radial-gradient(124% 86px at 50% -6px, rgba(37, 99, 235, 0.09) 0%, rgba(124, 58, 237, 0.05) 48%, transparent 78%),\n    linear-gradient(180deg, rgba(255, 255, 255, 0.72), transparent 36%);\n}\n\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) #dsh-prism-overview-card[data-running=\"1\"] {\n  border-color: rgba(37, 99, 235, 0.24);\n  box-shadow:\n    inset 0 1px 0 rgba(147, 197, 253, 0.65),\n    0 18px 40px -14px rgba(15, 23, 42, 0.24);\n}\n\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) #dsh-prism-overview-card[data-running=\"1\"]::before {\n  background-image:\n    radial-gradient(114% 76px at 50% 0, rgba(37, 99, 235, 0.10), rgba(124, 58, 237, 0.06) 48%, transparent 80%),\n    linear-gradient(180deg, rgba(255, 255, 255, 0.72), transparent 38%);\n}\n\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) #dsh-prism-overview-card[data-running=\"1\"]::after {\n  background: radial-gradient(96% 64px at 50% 0, rgba(37, 99, 235, 0.08), rgba(124, 58, 237, 0.04) 50%, transparent 82%);\n}\n\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) #dsh-prism-overview-card .op-ov-title,\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) #dsh-prism-overview-card .op-ov-row,\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) #dsh-prism-overview-card .op-ov-item {\n  color: rgba(15, 23, 42, 0.84);\n}\n\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) #dsh-prism-overview-card .op-ov-sec-head {\n  color: rgba(15, 23, 42, 0.62);\n}\n\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) #dsh-prism-overview-card .op-ov-row:hover,\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) #dsh-prism-overview-card .op-ov-sec-head:hover,\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) #dsh-prism-overview-card .op-ov-item:hover,\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) #dsh-prism-overview-card .op-ov-head:hover {\n  background: rgba(15, 23, 42, 0.06);\n  color: #0F172A;\n  box-shadow: none;\n}\n\nhtml[data-dsh-prism=\"on\"] body:not([data-ds-dark-theme]) #dsh-prism-overview-card .op-ov-divider {\n  background: linear-gradient(90deg, transparent, rgba(15, 23, 42, 0.10) 14%, rgba(15, 23, 42, 0.10) 86%, transparent);\n}\n\n/* --------------------------------------------------------------------------\n * Live Cyrene Coexistence (`html[data-cyrene=\"on\"]`)\n * Overview card surface, volumetric canopy glow, running halo, pointer rim,\n * pulse bar & top-bar dot dynamically adopt Cyrene's live `--cy-*` palette!\n * -------------------------------------------------------------------------- */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card {\n  background-color: var(--cy-menu, var(--cy-surface-1, rgba(22, 18, 30, 0.92)));\n  color: var(--cy-ink, var(--dsw-alias-label-primary));\n  border-color: var(--cy-line-2, rgba(220, 200, 235, 0.16));\n  box-shadow:\n    inset 0 1px 0 color-mix(in srgb, var(--cy-accent, #FFFFFF) 28%, rgba(255, 255, 255, 0.22)),\n    inset 0 2px 12px -6px color-mix(in srgb, var(--cy-accent, #E091C0) 24%, transparent),\n    0 20px 44px -14px rgba(0, 0, 0, 0.42);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card::before {\n  background-image:\n    radial-gradient(124% 86px at 50% -6px, var(--cy-glow-a, color-mix(in srgb, var(--cy-accent, #E091C0) 20%, transparent)) 0%, var(--cy-glow-b, color-mix(in srgb, var(--cy-brand, #9B72CB) 11%, transparent)) 48%, transparent 78%),\n    linear-gradient(180deg, color-mix(in srgb, var(--cy-accent, #FFFFFF) 8%, transparent), transparent 36%);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card[data-running=\"1\"] {\n  border-color: color-mix(in srgb, var(--cy-accent, #E091C0) 42%, var(--cy-line-2, transparent));\n  box-shadow:\n    inset 0 1px 0 color-mix(in srgb, var(--cy-accent, #FFFFFF) 48%, #FFFFFF),\n    inset 0 2px 12px -4px color-mix(in srgb, var(--cy-accent, #E091C0) 30%, transparent),\n    0 22px 46px -14px rgba(0, 0, 0, 0.46),\n    0 0 28px -12px color-mix(in srgb, var(--cy-accent, #E091C0) 32%, transparent);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card[data-running=\"1\"]::before {\n  background-image:\n    radial-gradient(118% 82px at 50% 0, color-mix(in srgb, var(--cy-accent, #E091C0) 24%, transparent) 0%, color-mix(in srgb, var(--cy-brand, #9B72CB) 14%, transparent) 48%, transparent 80%),\n    linear-gradient(180deg, color-mix(in srgb, var(--cy-accent, #FFFFFF) 9%, transparent), transparent 38%);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card[data-running=\"1\"]::after {\n  background: radial-gradient(96% 68px at 50% 0, color-mix(in srgb, var(--cy-accent, #E091C0) 20%, transparent), color-mix(in srgb, var(--cy-brand, #9B72CB) 12%, transparent) 50%, transparent 82%);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card > .op-ov-rim {\n  background: radial-gradient(\n    200px circle at var(--op-ov-px, -999px) var(--op-ov-py, -999px),\n    color-mix(in srgb, var(--cy-accent, #E091C0) 78%, #FFFFFF),\n    color-mix(in srgb, var(--cy-brand, #9B72CB) 48%, transparent) 34%,\n    transparent 78%\n  );\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card .op-ov-title,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card .op-ov-row,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card .op-ov-item {\n  color: var(--cy-ink-2, var(--cy-ink));\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card .op-ov-sec-head {\n  color: var(--cy-ink-3, var(--cy-ink-2));\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card .op-ov-row:hover,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card .op-ov-sec-head:hover,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card .op-ov-item:hover,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card .op-ov-head:hover {\n  background: var(--cy-hover, rgba(255, 255, 255, 0.08));\n  color: var(--cy-ink, inherit);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card .op-ov-divider {\n  background: linear-gradient(90deg, transparent, var(--cy-line-2, rgba(255, 255, 255, 0.12)) 14%, var(--cy-line-2, rgba(255, 255, 255, 0.12)) 86%, transparent);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card .op-ov-live-dot,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] .op-ov-header-dot,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card .op-ov-item[data-row-running=\"1\"] .op-ov-item-dot {\n  background: var(--cy-accent, #E091C0);\n  box-shadow: 0 0 8px color-mix(in srgb, var(--cy-accent, #E091C0) 78%, transparent);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card .op-ov-item[data-row-running=\"1\"] {\n  background-image:\n    radial-gradient(92px 150% at 18px 50%, color-mix(in srgb, var(--cy-accent, #E091C0) 16%, transparent), color-mix(in srgb, var(--cy-brand, #9B72CB) 8%, transparent) 48%, transparent),\n    linear-gradient(90deg, color-mix(in srgb, var(--cy-accent, #E091C0) 10%, transparent), transparent 56%);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-overview-card .op-ov-item[data-row-running=\"1\"]::before {\n  background: linear-gradient(transparent, var(--cy-accent, #E091C0) 30%, var(--cy-brand, #9B72CB) 70%, transparent);\n}\n\n/* Cohesive page chrome: keep the overview card in the active Prism surface\n * system instead of introducing a separate saturated blue/purple island. */\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]) #dsh-prism-overview-card {\n  background-color: var(--op-surface-2, rgba(16, 18, 24, 0.91));\n  border-color: color-mix(in srgb, var(--op-line-2, rgba(218, 228, 255, 0.13)) 82%, transparent);\n  box-shadow:\n    inset 0 1px 0 color-mix(in srgb, var(--op-ink-1, #FFFFFF) 12%, transparent),\n    inset 0 2px 12px -8px color-mix(in srgb, var(--op-accent, #669DF6) 10%, transparent),\n    0 18px 40px -16px rgba(0, 0, 0, 0.62),\n    0 2px 8px -4px rgba(0, 0, 0, 0.38);\n}\n\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]) #dsh-prism-overview-card::before {\n  background-image:\n    radial-gradient(124% 86px at 50% -6px, color-mix(in srgb, var(--op-accent, #669DF6) 10%, transparent) 0%, color-mix(in srgb, var(--op-accent-deep, #8AB4F8) 6%, transparent) 48%, transparent 78%),\n    linear-gradient(180deg, color-mix(in srgb, var(--op-ink-1, #FFFFFF) 4%, transparent), transparent 36%);\n}\n\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]) #dsh-prism-overview-card > .op-ov-rim {\n  background: radial-gradient(\n    200px circle at var(--op-ov-px, -999px) var(--op-ov-py, -999px),\n    color-mix(in srgb, var(--op-ink-1, #FFFFFF) 46%, transparent),\n    color-mix(in srgb, var(--op-accent, #669DF6) 28%, transparent) 32%,\n    transparent 78%\n  );\n}\n\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]) #dsh-prism-overview-card[data-running=\"1\"] {\n  border-color: color-mix(in srgb, var(--op-accent, #669DF6) 28%, var(--op-line-2, transparent));\n  box-shadow:\n    inset 0 1px 0 color-mix(in srgb, var(--op-accent-deep, #8AB4F8) 22%, transparent),\n    inset 0 2px 12px -6px color-mix(in srgb, var(--op-accent, #669DF6) 16%, transparent),\n    0 20px 42px -16px rgba(0, 0, 0, 0.66),\n    0 0 24px -14px color-mix(in srgb, var(--op-accent, #669DF6) 18%, transparent);\n}\n\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]) #dsh-prism-overview-card[data-running=\"1\"]::before,\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]) #dsh-prism-overview-card[data-running=\"1\"]::after {\n  background-image: radial-gradient(118% 82px at 50% 0, color-mix(in srgb, var(--op-accent, #669DF6) 14%, transparent) 0%, color-mix(in srgb, var(--op-accent-deep, #8AB4F8) 7%, transparent) 48%, transparent 80%), linear-gradient(180deg, color-mix(in srgb, var(--op-ink-1, #FFFFFF) 4%, transparent), transparent 38%);\n}\n\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]) #dsh-prism-overview-card .op-ov-head:hover,\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]) #dsh-prism-overview-card .op-ov-row:hover,\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]) #dsh-prism-overview-card .op-ov-sec-head:hover,\nhtml[data-dsh-prism=\"on\"]:not([data-dsh-prism-palette=\"host\"]) #dsh-prism-overview-card .op-ov-item:hover {\n  background: color-mix(in srgb, var(--op-accent, #669DF6) 9%, transparent);\n}\n\n\n/* --- src/client/styles/telemetry.css --- */\n/* ============================================================================\n * Prism Optical for DSH — Context Vial & Session Telemetry HUD Styles\n * Visual parity with Obsidian Prism's `pulse-vial-bridge.js` & Home Studio\n * panel: compact composer chip + smoked-glass telemetry popover with 24-node\n * shallow-water glass vial, 3-segment context bar, and all-sessions rollup.\n * Strictly scoped under `html[data-dsh-prism=\"on\"]`, zero `:has()`,\n * explicit `corner-shape: round !important` for DSH superellipse safety.\n * ========================================================================== */\n\n/* Native DSH Bottom 3-Item Telemetry Strip (`2 轮 7 步 · 307 tok/s | 1.3M tok · 缓存命中 72% | 17%`) */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-vial=\"1\"] [data-op-pulse-footer=\"1\"] {\n  cursor: pointer !important;\n  border-radius: 999px !important;\n  corner-shape: round !important;\n  padding-inline: 10px;\n  transition: background-color 140ms ease, box-shadow 140ms ease, color 140ms ease;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-vial=\"1\"] [data-op-pulse-footer=\"1\"] * {\n  cursor: pointer !important;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-vial=\"1\"] [data-op-pulse-footer=\"1\"]:hover,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-vial=\"1\"] [data-op-pulse-footer=\"1\"][data-op-pulse-open=\"1\"] {\n  background-color: rgba(156, 192, 255, 0.08) !important;\n  box-shadow: inset 0 0 0 1px rgba(196, 218, 255, 0.14);\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-vial=\"1\"] body:not([data-ds-dark-theme]) [data-op-pulse-footer=\"1\"]:hover,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-vial=\"1\"] body:not([data-ds-dark-theme]) [data-op-pulse-footer=\"1\"][data-op-pulse-open=\"1\"] {\n  background-color: rgba(37, 99, 235, 0.07) !important;\n  box-shadow: inset 0 0 0 1px rgba(37, 99, 235, 0.18);\n}\n\n/* Bottom Telemetry Capsule Skin (`capsule-skin`) — smoked optical capsule frame with Mica sync */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-vial=\"1\"][data-dsh-prism-capsule=\"1\"] [data-op-pulse-footer=\"1\"] {\n  width: fit-content;\n  max-width: 100%;\n  margin-inline: auto;\n  margin-top: 4px;\n  background-color: color-mix(in srgb, var(--op-mica-input, var(--op-surface-1, rgba(22, 24, 30, 0.88))) 88%, transparent) !important;\n  border: 1px solid var(--op-line-2, rgba(220, 230, 255, 0.14));\n  box-shadow: inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.09)), 0 4px 14px -8px rgba(0, 0, 0, 0.55);\n  padding: 2px 12px;\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-vial=\"1\"][data-dsh-prism-capsule=\"1\"] body:not([data-ds-dark-theme]) [data-op-pulse-footer=\"1\"] {\n  background-color: color-mix(in srgb, var(--op-surface-1, rgba(255, 255, 255, 0.9)) 90%, transparent) !important;\n  border-color: rgba(15, 23, 42, 0.10);\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 2px 8px -4px rgba(15, 23, 42, 0.10);\n}\n\n/* Smoked-Glass Telemetry Popover — 1:1 Antigravity Obsidian Prism Compact HUD */\n#dsh-prism-pulse-popover {\n  position: fixed;\n  z-index: 1150;\n  display: flex;\n  flex-direction: column;\n  padding: 0;\n  overflow: hidden;\n  border-radius: var(--op-radius-lg, 14px);\n  corner-shape: round !important;\n  background-color: var(--op-popover, rgba(14, 15, 20, 0.97));\n  background-image:\n    radial-gradient(110% 48px at 50% 0, rgba(168, 200, 255, 0.055), transparent 72%),\n    var(--op-menu-sheen, linear-gradient(180deg, rgba(182, 206, 255, 0.038), rgba(255, 255, 255, 0.008) 22%, transparent 52%));\n  border: 1px solid var(--op-line-2, rgba(220, 230, 255, 0.12));\n  box-shadow:\n    inset 0 1px 0 var(--op-specular, rgba(235, 243, 255, 0.13)),\n    inset 0 0 0 1px rgba(255, 255, 255, 0.025),\n    0 22px 50px -14px rgba(0, 0, 0, 0.80),\n    0 2px 10px -2px rgba(0, 0, 0, 0.45);\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n  font-family: var(--op-font-sans, inherit);\n  font-variant-numeric: tabular-nums;\n  user-select: none;\n  box-sizing: border-box;\n  animation: op-pulse-pop-in 150ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n@keyframes op-pulse-pop-in {\n  0% { opacity: 0; transform: translate3d(0, 6px, 0) scale(0.985); }\n  100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }\n}\n\nbody:not([data-ds-dark-theme]) #dsh-prism-pulse-popover {\n  background-color: var(--op-popover, rgba(252, 253, 255, 0.985));\n  border-color: rgba(15, 23, 42, 0.12);\n  box-shadow:\n    inset 0 1px 0 rgba(255, 255, 255, 0.92),\n    0 20px 44px -14px rgba(15, 23, 42, 0.20),\n    0 2px 8px rgba(15, 23, 42, 0.08);\n}\n\n/* Cyrene live-adapted Context Vial & Telemetry Popover */\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-pulse-popover {\n  background-color: var(--cy-menu, var(--cy-surface-1));\n  background-image:\n    radial-gradient(110% 52px at 50% 0, color-mix(in srgb, var(--cy-accent, #E091C0) 12%, transparent), transparent 72%),\n    linear-gradient(180deg, color-mix(in srgb, var(--cy-accent, #FFFFFF) 6%, transparent), transparent 48%);\n  border-color: var(--cy-line-2, var(--dsw-alias-border-l2));\n  color: var(--cy-ink, var(--dsw-alias-label-primary));\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] .op-pulse-tab[data-active=\"1\"] {\n  background: color-mix(in srgb, var(--cy-accent, #E091C0) 18%, transparent);\n  color: var(--cy-ink, var(--dsw-alias-label-primary));\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] .op-pulse-compact {\n  color: var(--cy-accent-deep, var(--cy-accent));\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] [data-op-pulse-footer=\"1\"]:hover,\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] [data-op-pulse-footer=\"1\"][data-op-pulse-open=\"1\"] {\n  background-color: var(--cy-hover, rgba(255, 255, 255, 0.08)) !important;\n  box-shadow: inset 0 0 0 1px var(--cy-line-2, rgba(255, 255, 255, 0.14));\n}\n\nhtml[data-dsh-prism=\"on\"][data-dsh-prism-palette=\"host\"][data-cyrene=\"on\"] #dsh-prism-context-guard {\n  background: var(--cy-menu, var(--cy-surface-1));\n  border-color: color-mix(in srgb, var(--cy-accent, #E091C0) 44%, var(--cy-line-2, transparent));\n  color: var(--cy-ink, var(--dsw-alias-label-primary));\n}\n\n/* Right-Column Title Row (drag horizontally to slosh) */\n.op-pulse-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  cursor: grab;\n  min-height: 22px;\n}\n\n.op-pulse-head[data-dragging=\"1\"] {\n  cursor: grabbing;\n}\n\n.op-pulse-title {\n  font-size: 12.5px;\n  font-weight: 600;\n  letter-spacing: -0.01em;\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n}\n\n.op-pulse-tabs {\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n  padding: 2px;\n  border-radius: 7px;\n  corner-shape: round !important;\n  background: rgba(255, 255, 255, 0.04);\n  border: 1px solid var(--op-line-1, rgba(220, 230, 255, 0.08));\n}\n\nbody:not([data-ds-dark-theme]) .op-pulse-tabs {\n  background: rgba(15, 23, 42, 0.045);\n  border-color: rgba(15, 23, 42, 0.08);\n}\n\n.op-pulse-tab {\n  appearance: none;\n  padding: 2px 7px;\n  border: 0;\n  border-radius: 5px;\n  corner-shape: round !important;\n  background: transparent;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n  font: inherit;\n  font-size: 10.5px;\n  font-weight: 500;\n  line-height: 1.3;\n  cursor: pointer;\n  transition: background-color 120ms ease, color 120ms ease;\n}\n\n.op-pulse-tab:hover {\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n}\n\n.op-pulse-tab[data-active=\"1\"] {\n  background: rgba(156, 192, 255, 0.16);\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.10);\n}\n\nbody:not([data-ds-dark-theme]) .op-pulse-tab[data-active=\"1\"] {\n  background: #FFFFFF;\n  color: #1D4ED8;\n  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.10);\n}\n\n.op-pulse-acts {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n}\n\n.op-pulse-act {\n  appearance: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 4px;\n  height: 22px;\n  padding: 0 8px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  border: 1px solid var(--op-line-1, rgba(220, 230, 255, 0.11));\n  background: rgba(255, 255, 255, 0.04);\n  color: var(--op-ink-2, var(--dsw-alias-label-secondary));\n  font: inherit;\n  font-size: 10.5px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;\n}\n\n.op-pulse-icon-btn {\n  width: 22px;\n  padding: 0;\n}\n\n.op-pulse-act:hover {\n  background: rgba(156, 192, 255, 0.14);\n  border-color: rgba(156, 192, 255, 0.30);\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n}\n\n.op-pulse-compact {\n  color: #7AB4FF;\n  border-color: rgba(96, 165, 250, 0.22);\n  background: rgba(96, 165, 250, 0.08);\n}\n\nbody:not([data-ds-dark-theme]) .op-pulse-act {\n  background: rgba(15, 23, 42, 0.04);\n  border-color: rgba(15, 23, 42, 0.10);\n}\n\nbody:not([data-ds-dark-theme]) .op-pulse-compact {\n  color: #2563EB;\n  background: rgba(37, 99, 235, 0.07);\n  border-color: rgba(37, 99, 235, 0.22);\n}\n\n/* Clickable Cache Hit Rate KPI toggle (Latest / Avg) & Context Guard Toast */\n.op-pulse-kpi-btn {\n  appearance: none;\n  text-align: left;\n  font: inherit;\n  color: inherit;\n  cursor: pointer;\n  transition: background-color 140ms ease, border-color 140ms ease;\n}\n\n.op-pulse-kpi-btn:hover {\n  background: rgba(156, 192, 255, 0.08);\n  border-color: rgba(156, 192, 255, 0.24);\n}\n\nbody:not([data-ds-dark-theme]) .op-pulse-kpi-btn:hover {\n  background: rgba(37, 99, 235, 0.06);\n  border-color: rgba(37, 99, 235, 0.22);\n}\n\n#dsh-prism-context-guard {\n  position: fixed;\n  left: 50%;\n  bottom: 112px;\n  transform: translateX(-50%);\n  z-index: 64;\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  padding: 6px 10px 6px 12px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  background: var(--op-popover, rgba(18, 20, 28, 0.94));\n  border: 1px solid rgba(251, 188, 4, 0.34);\n  box-shadow: inset 0 1px 0 rgba(255, 240, 200, 0.16), 0 14px 36px -10px rgba(0, 0, 0, 0.68);\n  color: var(--op-ink-1, #F2F2F5);\n  font-family: var(--op-font-sans, inherit);\n  font-size: 12px;\n  font-variant-numeric: tabular-nums;\n  animation: op-pulse-pop-in 180ms cubic-bezier(0.16, 1, 0.3, 1);\n}\n\nbody:not([data-ds-dark-theme]) #dsh-prism-context-guard {\n  background: rgba(255, 253, 248, 0.96);\n  border-color: rgba(217, 119, 6, 0.32);\n  color: #1C1814;\n  box-shadow: inset 0 1px 0 #FFFFFF, 0 14px 32px -10px rgba(15, 23, 42, 0.18);\n}\n\n.op-cg-dot {\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  corner-shape: round !important;\n  background: #F59E0B;\n  box-shadow: 0 0 8px rgba(245, 158, 11, 0.72);\n  flex: none;\n}\n\n.op-cg-btn {\n  appearance: none;\n  border: 1px solid rgba(245, 158, 11, 0.36);\n  background: rgba(245, 158, 11, 0.14);\n  color: #FCD34D;\n  border-radius: 999px;\n  corner-shape: round !important;\n  padding: 2px 9px;\n  font: inherit;\n  font-size: 11px;\n  font-weight: 560;\n  cursor: pointer;\n  transition: background-color 130ms ease, border-color 130ms ease;\n}\n\n.op-cg-btn:hover {\n  background: rgba(245, 158, 11, 0.24);\n  border-color: rgba(251, 191, 36, 0.56);\n}\n\nbody:not([data-ds-dark-theme]) .op-cg-btn {\n  color: #B45309;\n  background: rgba(217, 119, 6, 0.10);\n}\n\n.op-cg-close {\n  appearance: none;\n  border: 0;\n  background: transparent;\n  color: inherit;\n  opacity: 0.62;\n  font-size: 14px;\n  line-height: 1;\n  padding: 0 3px;\n  cursor: pointer;\n}\n\n.op-cg-close:hover {\n  opacity: 1;\n}\n.op-pulse-grid {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);\n  gap: 0;\n  align-items: stretch;\n}\n\n.op-pulse-grid.has-vial {\n  grid-template-columns: 108px minmax(0, 1fr);\n}\n\n.op-pulse-rail {\n  display: flex;\n  flex-direction: column;\n  width: 108px;\n  border-right: 1px solid var(--op-line-1, rgba(220, 230, 255, 0.07));\n  background: rgba(0, 0, 0, 0.14);\n}\n\nbody:not([data-ds-dark-theme]) .op-pulse-rail {\n  border-right-color: rgba(15, 23, 42, 0.08);\n  background: rgba(15, 23, 42, 0.02);\n}\n\n.op-pulse-well {\n  flex: 1 1 auto;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: space-between;\n  gap: 4px;\n  padding: 10px 6px 9px;\n}\n\n.op-pulse-well-hd {\n  width: 100%;\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  padding: 0 5px;\n  font-size: 9.5px;\n  font-weight: 600;\n  letter-spacing: 0.05em;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n}\n\n.op-pulse-well-hd strong {\n  font-size: 10.5px;\n  font-weight: 700;\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n}\n\n.op-pulse-well-hd strong[data-warn=\"warn\"] { color: #F59E0B; }\n.op-pulse-well-hd strong[data-warn=\"crit\"] { color: #F87171; }\n\n.op-pulse-vial-slot {\n  width: 94px;\n  height: 204px;\n  flex: 0 0 auto;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  cursor: pointer;\n}\n\n.op-pulse-vial-cv {\n  display: block;\n  width: 94px;\n  height: 204px;\n  cursor: pointer;\n}\n\n.op-pulse-well-ft {\n  font-family: var(--op-font-mono, ui-monospace, monospace);\n  font-size: 10px;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n  text-align: center;\n  white-space: nowrap;\n}\n\n/* Right Main Column */\n.op-pulse-main {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 11px 13px 11px 12px;\n  min-width: 0;\n}\n\n.op-pulse-hero {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n}\n\n.op-pulse-hero-left {\n  display: inline-flex;\n  align-items: baseline;\n  gap: 6px;\n  min-width: 0;\n}\n\n.op-pulse-hero-pct {\n  font-size: 21px;\n  font-weight: 700;\n  letter-spacing: -0.03em;\n  line-height: 1;\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n}\n\n.op-pulse-hero-pct[data-warn=\"warn\"] { color: #F59E0B; }\n.op-pulse-hero-pct[data-warn=\"crit\"] { color: #F87171; }\n\n.op-pulse-hero-sub {\n  font-size: 10.5px;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n  white-space: nowrap;\n}\n\n.op-pulse-cap {\n  font-family: var(--op-font-mono, ui-monospace, monospace);\n  font-size: 10.5px;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n  white-space: nowrap;\n}\n\n/* Active Model Line + 3-Segment Stacked Context Breakdown Bar */\n.op-pulse-bar-wrap {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n}\n\n.op-pulse-model-line {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  font-family: var(--op-font-mono, ui-monospace, monospace);\n  font-size: 10.5px;\n  color: var(--op-ink-2, var(--dsw-alias-label-secondary));\n  min-width: 0;\n}\n\n.op-pulse-model-dot {\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  corner-shape: round !important;\n  background: var(--op-accent, #5C8DFF);\n  box-shadow: 0 0 6px color-mix(in srgb, var(--op-accent, #5C8DFF) 75%, transparent);\n  flex: none;\n}\n\n.op-pulse-model-line[data-hover=\"0\"] .op-pulse-model-dot { background: #3186FF; }\n.op-pulse-model-line[data-hover=\"1\"] .op-pulse-model-dot { background: #5CC6FC; }\n.op-pulse-model-line[data-hover=\"2\"] .op-pulse-model-dot { background: #9B72CB; }\n\n.op-pulse-model-text {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.op-pulse-bar-trk {\n  position: relative;\n  display: flex;\n  width: 100%;\n  height: 5px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  background: rgba(255, 255, 255, 0.08);\n  overflow: hidden;\n  gap: 1px;\n}\n\nbody:not([data-ds-dark-theme]) .op-pulse-bar-trk {\n  background: rgba(15, 23, 42, 0.09);\n}\n\n.op-pulse-seg {\n  display: block;\n  height: 100%;\n  min-width: 0;\n  cursor: pointer;\n  transition: width 220ms ease, filter 120ms ease;\n}\n\n.op-pulse-seg:hover {\n  filter: brightness(1.22);\n}\n\n.op-pulse-seg.is-s0,\n.op-pulse-dot.is-s0 { background: #3186FF; }\n.op-pulse-seg.is-s1,\n.op-pulse-dot.is-s1 { background: #5CC6FC; }\n.op-pulse-seg.is-s2,\n.op-pulse-dot.is-s2 { background: #9B72CB; }\n\n.op-pulse-thresh {\n  position: absolute;\n  top: 0;\n  bottom: 0;\n  width: 1.5px;\n  background: rgba(245, 158, 11, 0.72);\n  pointer-events: none;\n}\n\n.op-pulse-thresh[data-kind=\"reminder\"] {\n  width: 2px;\n  background: var(--op-ink-1, currentColor);\n  box-shadow: 0 0 0 1px #80808080;\n}\n\n.op-pulse-limits {\n  font-size: 10.5px;\n  line-height: 1.4;\n  font-variant-numeric: tabular-nums;\n  color: var(--op-ink-2, var(--dsw-alias-label-secondary));\n}\n\n.op-pulse-legend {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  font-size: 10px;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n}\n\n.op-pulse-legend-item {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  cursor: pointer;\n  transition: color 120ms ease;\n}\n\n.op-pulse-legend-item:hover {\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n}\n\n.op-pulse-dot {\n  display: inline-block;\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  corner-shape: round !important;\n}\n\n/* Row 4: 3-Column Single-Row Metric Strip (Speed | Latency | Cache) */\n.op-pulse-metrics-3,\n.op-pulse-speed-card {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 6px;\n}\n\n.op-pulse-mcard {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  padding: 6px 8px;\n  border-radius: 9px;\n  corner-shape: round !important;\n  background: rgba(255, 255, 255, 0.032);\n  border: 1px solid var(--op-line-1, rgba(220, 230, 255, 0.075));\n  min-width: 0;\n  text-align: left;\n  font: inherit;\n  color: inherit;\n}\n\n.op-pulse-mcard-btn {\n  appearance: none;\n  cursor: pointer;\n  transition: background-color 130ms ease, border-color 130ms ease;\n}\n\n.op-pulse-mcard-btn:hover {\n  background: rgba(156, 192, 255, 0.08);\n  border-color: rgba(156, 192, 255, 0.24);\n}\n\nbody:not([data-ds-dark-theme]) .op-pulse-mcard {\n  background: rgba(15, 23, 42, 0.03);\n  border-color: rgba(15, 23, 42, 0.08);\n}\n\n.op-pulse-mcard-hd {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 4px;\n  font-size: 9.5px;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n}\n\n.op-pulse-mcard-tag {\n  font-style: normal;\n  font-size: 9px;\n  padding: 0 4px;\n  border-radius: 4px;\n  background: rgba(255, 255, 255, 0.06);\n  color: var(--op-ink-2, var(--dsw-alias-label-secondary));\n}\n\n.op-pulse-mcard-val {\n  display: flex;\n  align-items: baseline;\n  gap: 3px;\n  line-height: 1.2;\n}\n\n.op-pulse-mcard-val b {\n  font-size: 13.5px;\n  font-weight: 700;\n  letter-spacing: -0.02em;\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n}\n\n.op-pulse-mcard-val span {\n  font-size: 9.5px;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n}\n\n.op-pulse-mcard-sub {\n  font-size: 9.5px;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n/* Row 5: Bottom Compact Usage & All-Sessions Panel (Antigravity Quota Card rhythm) */\n.op-pulse-usage {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  padding-top: 8px;\n  border-top: 1px solid var(--op-line-1, rgba(220, 230, 255, 0.07));\n}\n\nbody:not([data-ds-dark-theme]) .op-pulse-usage {\n  border-top-color: rgba(15, 23, 42, 0.08);\n}\n\n.op-pulse-usage-hd {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n\n.op-pulse-usage-left {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n}\n\n.op-pulse-usage-title {\n  font-size: 11px;\n  font-weight: 600;\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n}\n\n.op-pulse-usage-badge {\n  padding: 1px 6px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  font-family: var(--op-font-mono, ui-monospace, monospace);\n  font-size: 9.5px;\n  font-weight: 600;\n  background: rgba(52, 211, 153, 0.14);\n  color: #34D399;\n  border: 1px solid rgba(52, 211, 153, 0.24);\n  white-space: nowrap;\n}\n\n.op-pulse-qrow {\n  display: grid;\n  grid-template-columns: 52px minmax(0, 1fr) auto;\n  align-items: center;\n  gap: 8px;\n  font-size: 10.5px;\n}\n\n.op-pulse-qrow-lbl {\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n  white-space: nowrap;\n}\n\n.op-pulse-qrow-trk {\n  width: 100%;\n  height: 4.5px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  background: rgba(255, 255, 255, 0.08);\n  overflow: hidden;\n}\n\nbody:not([data-ds-dark-theme]) .op-pulse-qrow-trk {\n  background: rgba(15, 23, 42, 0.09);\n}\n\n.op-pulse-qrow-trk > i {\n  display: block;\n  height: 100%;\n  border-radius: 999px;\n  corner-shape: round !important;\n  transition: width 220ms ease;\n}\n\n.op-pulse-qrow-trk > i.is-cyan {\n  background: linear-gradient(90deg, #3186FF, #5CC6FC);\n}\n\n.op-pulse-qrow-trk > i.is-blue {\n  background: linear-gradient(90deg, #3B82F6, #7C8CF8);\n}\n\n.op-pulse-qrow-val {\n  font-family: var(--op-font-mono, ui-monospace, monospace);\n  font-size: 10px;\n  color: var(--op-ink-2, var(--dsw-alias-label-secondary));\n  white-space: nowrap;\n}\n\n/* All-Sessions Sub-View inside Bottom Usage Panel */\n.op-pulse-ranges {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  flex-wrap: wrap;\n}\n\n.op-pulse-range-pill {\n  appearance: none;\n  padding: 2px 7px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  border: 1px solid var(--op-line-1, rgba(220, 230, 255, 0.10));\n  background: rgba(255, 255, 255, 0.03);\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n  font: inherit;\n  font-size: 10px;\n  font-weight: 500;\n  cursor: pointer;\n}\n\n.op-pulse-range-pill[data-active=\"1\"] {\n  background: rgba(156, 192, 255, 0.16);\n  border-color: rgba(156, 192, 255, 0.34);\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n}\n\n.op-pulse-range-meta {\n  margin-left: auto;\n  font-family: var(--op-font-mono, ui-monospace, monospace);\n  font-size: 10px;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n}\n\n.op-pulse-filter-select {\n  max-width: 132px;\n  padding: 2px 5px;\n  border: 1px solid var(--op-line-1, rgba(220, 230, 255, 0.10));\n  border-radius: 6px;\n  background: rgba(255, 255, 255, 0.03);\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n  font: inherit;\n  font-size: 10px;\n}\n\n.op-pulse-filter-clear {\n  margin-inline-start: 4px;\n  border: 1px solid var(--op-line, rgba(255,255,255,.14));\n  border-radius: 4px;\n  padding: 3px 6px;\n  background: transparent;\n  color: var(--op-muted, #98a1b2);\n  cursor: pointer;\n  font: inherit;\n  font-size: 10px;\n}\n.op-pulse-filter-clear:disabled { opacity: .48; cursor: default; }\n\n.op-pulse-sessions {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  max-height: 92px;\n  overflow-y: auto;\n  padding-right: 2px;\n}\n\n.op-pulse-sess-row {\n  appearance: none;\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  width: 100%;\n  padding: 4px 6px;\n  border-radius: 7px;\n  corner-shape: round !important;\n  border: 1px solid transparent;\n  background: rgba(255, 255, 255, 0.025);\n  color: var(--op-ink-2, var(--dsw-alias-label-secondary));\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n  transition: background-color 120ms ease, border-color 120ms ease;\n}\n\n.op-pulse-sess-row:hover {\n  background: rgba(218, 228, 255, 0.07);\n  border-color: rgba(220, 230, 255, 0.12);\n  color: var(--op-ink-1, var(--dsw-alias-label-primary));\n}\n\n.op-pulse-sess-row[data-current=\"1\"] {\n  background: rgba(156, 192, 255, 0.10);\n  border-color: rgba(156, 192, 255, 0.22);\n}\n\n.op-pulse-sess-top {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  font-size: 10.5px;\n}\n\n.op-pulse-sess-title {\n  flex: 1 1 auto;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-weight: 500;\n}\n\n.op-pulse-sess-val {\n  flex: 0 0 auto;\n  font-family: var(--op-font-mono, ui-monospace, monospace);\n  font-size: 10px;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n}\n\n.op-pulse-sess-bar {\n  width: 100%;\n  height: 3px;\n  border-radius: 999px;\n  corner-shape: round !important;\n  background: rgba(255, 255, 255, 0.07);\n  overflow: hidden;\n}\n\n.op-pulse-sess-bar > i {\n  display: block;\n  height: 100%;\n  border-radius: 999px;\n  corner-shape: round !important;\n  background: linear-gradient(90deg, #3186FF, #5CC6FC);\n}\n\n.op-pulse-empty {\n  padding: 12px 6px;\n  text-align: center;\n  font-size: 10.5px;\n  color: var(--op-ink-3, var(--dsw-alias-label-tertiary));\n}\n\n\n/* --- src/client/styles/context-annotations.css --- */\n/* ============================================================================\n * Prism Optical for DSH — Annotation Basket, Context Menu & Share Card Styles\n * Zero `:has()`, explicit `corner-shape: round !important;`, dark & light safe.\n * ========================================================================== */\n\n#dsh-prism-sel-pill {\n  position: fixed;\n  z-index: 1200;\n  padding: 4px;\n  border-radius: 10px;\n  corner-shape: round !important;\n  background: var(--op-popover, rgba(16, 18, 24, 0.96));\n  border: 1px solid var(--op-line-2, rgba(220, 230, 255, 0.16));\n  box-shadow:\n    inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.14)),\n    0 12px 30px -8px rgba(0, 0, 0, 0.65);\n  color: var(--op-ink-1, #F1F5F9);\n}\n\nbody:not([data-ds-dark-theme]) #dsh-prism-sel-pill {\n  background: rgba(255, 255, 255, 0.98);\n  border-color: rgba(15, 23, 42, 0.14);\n  box-shadow: 0 10px 26px -8px rgba(15, 23, 42, 0.22);\n  color: #0F172A;\n}\n\n.op-sel-row {\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n}\n\n.op-sel-btn {\n  appearance: none;\n  border: 0;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  font-size: 11.5px;\n  font-weight: 500;\n  padding: 4px 8px;\n  border-radius: 7px;\n  corner-shape: round !important;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background-color 120ms ease;\n}\n\n.op-sel-btn:hover {\n  background: rgba(255, 255, 255, 0.09);\n}\n\nbody:not([data-ds-dark-theme]) .op-sel-btn:hover {\n  background: rgba(15, 23, 42, 0.06);\n}\n\n.op-sel-btn.is-accent {\n  background: var(--op-accent, #669DF6);\n  color: #FFFFFF;\n}\n\n.op-sel-note-form {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  padding: 2px;\n}\n\n.op-sel-note-input {\n  width: 220px;\n  border: 1px solid var(--op-line-2, rgba(220, 230, 255, 0.16));\n  background: rgba(0, 0, 0, 0.28);\n  color: inherit;\n  border-radius: 7px;\n  padding: 4px 8px;\n  font: inherit;\n  font-size: 12px;\n  outline: none;\n}\n\nbody:not([data-ds-dark-theme]) .op-sel-note-input {\n  background: #F4F7FB;\n  border-color: rgba(15, 23, 42, 0.16);\n}\n\n/* Floating Annotation Basket Dock */\n#dsh-prism-ann-basket {\n  position: fixed;\n  right: 18px;\n  bottom: 108px;\n  z-index: 1120;\n  width: min(340px, calc(100vw - 32px));\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 8px 10px;\n  border-radius: 13px;\n  corner-shape: round !important;\n  background: var(--op-popover, rgba(16, 18, 24, 0.96));\n  border: 1px solid var(--op-line-2, rgba(220, 230, 255, 0.16));\n  box-shadow:\n    inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.14)),\n    0 18px 42px -12px rgba(0, 0, 0, 0.72);\n  color: var(--op-ink-1, #F1F5F9);\n}\n\nbody:not([data-ds-dark-theme]) #dsh-prism-ann-basket {\n  background: rgba(255, 255, 255, 0.98);\n  border-color: rgba(15, 23, 42, 0.14);\n  box-shadow: 0 14px 36px -10px rgba(15, 23, 42, 0.20);\n  color: #0F172A;\n}\n\n.op-ann-list {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  max-height: 220px;\n  overflow-y: auto;\n}\n\n.op-ann-row {\n  display: flex;\n  align-items: flex-start;\n  gap: 7px;\n  padding: 6px 8px;\n  border-radius: 8px;\n  background: rgba(255, 255, 255, 0.035);\n  border: 1px solid var(--op-line-1, rgba(220, 230, 255, 0.08));\n}\n\nbody:not([data-ds-dark-theme]) .op-ann-row {\n  background: #F6F8FC;\n  border-color: rgba(15, 23, 42, 0.08);\n}\n\n.op-ann-num {\n  flex: none;\n  font-size: 12px;\n  color: var(--op-accent, #669DF6);\n  font-weight: 600;\n}\n\n.op-ann-body {\n  flex: 1 1 auto;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n\n.op-ann-quote {\n  font-size: 11px;\n  opacity: 0.7;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.op-ann-note {\n  font-size: 12px;\n  line-height: 1.4;\n}\n\n.op-ann-del {\n  appearance: none;\n  border: 0;\n  background: transparent;\n  color: inherit;\n  opacity: 0.55;\n  cursor: pointer;\n  font-size: 14px;\n  line-height: 1;\n}\n\n.op-ann-del:hover { opacity: 1; }\n\n.op-ann-bar {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.op-ann-toggle {\n  flex: 1 1 auto;\n  appearance: none;\n  border: 0;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  font-size: 12px;\n  font-weight: 600;\n  text-align: left;\n  cursor: pointer;\n}\n\n.op-ann-fill,\n.op-ann-clear {\n  appearance: none;\n  border: 1px solid var(--op-line-2, rgba(220, 230, 255, 0.16));\n  background: rgba(255, 255, 255, 0.06);\n  color: inherit;\n  border-radius: 7px;\n  corner-shape: round !important;\n  padding: 4px 8px;\n  font: inherit;\n  font-size: 11.5px;\n  cursor: pointer;\n}\n\n.op-ann-fill {\n  background: var(--op-accent, #669DF6);\n  border-color: transparent;\n  color: #FFFFFF;\n  font-weight: 500;\n}\n\n/* Enhanced Smoked-Glass Context Menu */\n#dsh-prism-ctx-menu {\n  position: fixed;\n  z-index: 1250;\n  min-width: 176px;\n  padding: 5px;\n  border-radius: 11px;\n  corner-shape: round !important;\n  background: var(--op-popover, rgba(16, 18, 24, 0.97));\n  border: 1px solid var(--op-line-2, rgba(220, 230, 255, 0.15));\n  box-shadow:\n    inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, 0.14)),\n    0 18px 42px -12px rgba(0, 0, 0, 0.78);\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  color: var(--op-ink-1, #F1F5F9);\n}\n\nbody:not([data-ds-dark-theme]) #dsh-prism-ctx-menu {\n  background: rgba(255, 255, 255, 0.985);\n  border-color: rgba(15, 23, 42, 0.12);\n  box-shadow: 0 14px 34px -10px rgba(15, 23, 42, 0.22);\n  color: #0F172A;\n}\n\n.op-ctx-item {\n  appearance: none;\n  border: 0;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  font-size: 12.5px;\n  text-align: left;\n  padding: 6px 10px;\n  border-radius: 7px;\n  cursor: pointer;\n}\n\n.op-ctx-item:hover {\n  background: rgba(255, 255, 255, 0.08);\n}\n\nbody:not([data-ds-dark-theme]) .op-ctx-item:hover {\n  background: rgba(15, 23, 42, 0.06);\n}\n\n/* HiDPI Share Card Modal */\n#dsh-prism-share-modal {\n  position: fixed;\n  inset: 0;\n  z-index: 2147483100;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 20px;\n  background: rgba(6, 7, 10, 0.60);\n  backdrop-filter: blur(8px);\n}\n\n.op-share-dialog {\n  width: min(820px, 94vw);\n  max-height: 88vh;\n  display: flex;\n  flex-direction: column;\n  border-radius: 16px;\n  background: var(--op-popover, #14161D);\n  border: 1px solid var(--op-line-2, rgba(220, 230, 255, 0.14));\n  box-shadow: 0 28px 72px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.10);\n  color: var(--op-ink-1, #F1F5F9);\n  overflow: hidden;\n}\n\nbody:not([data-ds-dark-theme]) .op-share-dialog {\n  background: #FFFFFF;\n  border-color: rgba(15, 23, 42, 0.12);\n  color: #0F172A;\n}\n\n.op-share-head,\n.op-share-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 12px 16px;\n  border-bottom: 1px solid var(--op-line-1, rgba(220, 230, 255, 0.08));\n}\n\n.op-share-foot {\n  border-bottom: 0;\n  border-top: 1px solid var(--op-line-1, rgba(220, 230, 255, 0.08));\n}\n\n.op-share-title { font-size: 14px; font-weight: 600; }\n.op-share-themes { display: flex; gap: 4px; }\n.op-share-theme-btn,\n.op-share-btn {\n  appearance: none;\n  border: 1px solid var(--op-line-2, rgba(220, 230, 255, 0.15));\n  background: rgba(255, 255, 255, 0.05);\n  color: inherit;\n  border-radius: 8px;\n  padding: 5px 10px;\n  font: inherit;\n  font-size: 12px;\n  cursor: pointer;\n}\n\n.op-share-theme-btn[data-active=\"1\"],\n.op-share-btn.is-primary {\n  background: var(--op-accent, #669DF6);\n  border-color: transparent;\n  color: #FFFFFF;\n  font-weight: 500;\n}\n\n.op-share-preview {\n  flex: 1 1 auto;\n  overflow: auto;\n  padding: 16px;\n  display: flex;\n  justify-content: center;\n  background: rgba(0, 0, 0, 0.24);\n}\n\n.op-share-canvas {\n  max-width: 100%;\n  height: auto !important;\n  border-radius: 12px;\n  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.45);\n}\n\n.op-share-msg {\n  flex: 1 1 auto;\n  font-size: 12px;\n  color: var(--op-accent, #8AB4F8);\n}\n\n#op-prism-artifacts,\n#op-prism-outline.op-outline-dialog,\n#op-prism-outline {\n  width: min(680px, 90vw);\n  max-height: min(620px, 80vh);\n  padding: 0;\n  border: 1px solid var(--op-line-2, rgba(220, 230, 255, .18));\n  border-radius: 14px;\n  background: var(--op-popover, #161922);\n  color: var(--op-ink-1, #eef3ff);\n  box-shadow: 0 24px 72px rgba(0, 0, 0, .58);\n}\n#op-prism-artifacts::backdrop,\n#op-prism-outline::backdrop {\n  background:\n    radial-gradient(60% 48% at 50% 42%, rgba(102, 157, 246, .10), transparent 76%),\n    rgba(2, 4, 10, .62) !important;\n  background:\n    radial-gradient(60% 48% at 50% 42%, color-mix(in srgb, var(--op-accent, #669DF6) 9%, transparent), transparent 76%),\n    rgba(2, 4, 10, .62) !important;\n  backdrop-filter: blur(3px) saturate(108%);\n  -webkit-backdrop-filter: blur(3px) saturate(108%);\n}\n#op-prism-outline {\n  position: relative;\n  isolation: isolate;\n  overflow: hidden;\n  width: min(720px, 92vw);\n  max-height: min(680px, 78vh);\n  /* Keep a visible surface even in embedded Chromium builds without color-mix(). */\n  border: 1px solid rgba(153, 174, 224, .46) !important;\n  border-radius: 16px;\n  background:\n    radial-gradient(130% 92% at 0% 0%, rgba(102, 157, 246, .22), transparent 58%),\n    radial-gradient(110% 90% at 100% 100%, rgba(192, 132, 252, .18), transparent 68%),\n    linear-gradient(145deg, rgba(25, 29, 42, .96), rgba(12, 14, 22, .98)) !important;\n  background:\n    radial-gradient(130% 92% at 0% 0%, color-mix(in srgb, var(--op-accent, #669DF6) 19%, transparent), transparent 58%),\n    radial-gradient(110% 90% at 100% 100%, color-mix(in srgb, var(--op-aura-b, #C084FC) 24%, transparent), transparent 68%),\n    linear-gradient(145deg, color-mix(in srgb, var(--op-popover, #161922) 90%, var(--op-accent, #669DF6) 10%), color-mix(in srgb, var(--op-popover, #161922) 94%, black 6%)) !important;\n  background-clip: padding-box !important;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .14),\n    0 28px 90px rgba(0, 0, 0, .64),\n    0 0 0 1px rgba(102, 157, 246, .30),\n    0 0 44px rgba(102, 157, 246, .22) !important;\n  box-shadow: inset 0 1px 0 var(--op-specular, rgba(255, 255, 255, .12)),\n    0 28px 90px rgba(0, 0, 0, .64),\n    0 0 0 1px color-mix(in srgb, var(--op-accent, #669DF6) 24%, transparent),\n    0 0 44px color-mix(in srgb, var(--op-accent, #669DF6) 18%, transparent) !important;\n  backdrop-filter: blur(24px) saturate(150%);\n  -webkit-backdrop-filter: blur(24px) saturate(150%);\n}\n#op-prism-outline::before {\n  content: '';\n  position: absolute;\n  inset: 0;\n  z-index: 0;\n  border-radius: inherit;\n  pointer-events: none;\n  background: linear-gradient(128deg, rgba(177, 209, 255, .72), transparent 30%, transparent 70%, rgba(192, 132, 252, .52)) !important;\n  background: linear-gradient(128deg, color-mix(in srgb, var(--op-accent, #669DF6) 48%, white 18%), transparent 30%, transparent 70%, color-mix(in srgb, var(--op-aura-b, #C084FC) 34%, transparent)) !important;\n  opacity: .48;\n  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);\n  -webkit-mask-composite: xor;\n  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);\n  mask-composite: exclude;\n  padding: 1px;\n}\n#op-prism-outline::after {\n  content: '';\n  position: absolute;\n  inset: 0;\n  z-index: 0;\n  border-radius: inherit;\n  pointer-events: none;\n  background: linear-gradient(166deg, rgba(255,255,255,.12), transparent 22%, transparent 72%, rgba(102, 157, 246, .12)) !important;\n  background: linear-gradient(166deg, rgba(255,255,255,.12), transparent 22%, transparent 72%, color-mix(in srgb, var(--op-accent, #669DF6) 8%, transparent)) !important;\n  opacity: .56;\n}\n#op-prism-outline > .op-outline-head,\n#op-prism-outline > .op-outline-search,\n#op-prism-outline > .op-outline-list {\n  position: relative;\n  z-index: 1;\n}\n#op-prism-outline > .op-outline-head {\n  padding: 15px 16px 13px;\n  background: linear-gradient(180deg, rgba(102, 157, 246, .11), transparent 72%) !important;\n  background: linear-gradient(180deg, color-mix(in srgb, var(--op-accent, #669DF6) 8%, transparent), transparent 72%) !important;\n  border-bottom: 1px solid rgba(153, 174, 224, .24) !important;\n  border-bottom-color: color-mix(in srgb, var(--op-accent, #669DF6) 22%, var(--op-line-1, rgba(220, 230, 255, .1))) !important;\n}\n#op-prism-outline > .op-outline-head::before {\n  content: '';\n  position: absolute;\n  top: 0;\n  left: 16px;\n  right: 16px;\n  height: 1px;\n  background: linear-gradient(90deg, transparent, var(--op-accent, #669DF6), transparent);\n  opacity: .78;\n}\n#op-prism-outline .op-outline-title { font-size: 14px; letter-spacing: .015em; }\n#op-prism-outline .op-outline-close {\n  border: 1px solid var(--op-line-2, rgba(220, 230, 255, .18));\n  border-radius: 7px;\n  padding: 5px 10px;\n  background: rgba(255,255,255,.045);\n  color: var(--op-ink-1, #eef3ff);\n  font: inherit;\n  font-size: 12px;\n  cursor: pointer;\n  transition: border-color .16s ease, background .16s ease, transform .16s ease;\n}\n#op-prism-outline .op-outline-close:hover,\n#op-prism-outline .op-outline-close:focus-visible {\n  border-color: var(--op-accent, #669DF6);\n  background: color-mix(in srgb, var(--op-accent, #669DF6) 13%, transparent);\n  transform: translateY(-1px);\n}\n#op-prism-outline > .op-outline-search {\n  width: calc(100% - 32px);\n  margin: 14px 16px 10px;\n  border-color: color-mix(in srgb, var(--op-accent, #669DF6) 24%, var(--op-line-2, rgba(220, 230, 255, .16)));\n  border-radius: 10px;\n  padding: 9px 11px;\n  background: rgba(10, 14, 24, .66) !important;\n  background: color-mix(in srgb, var(--op-surface-0, #0e1016) 64%, transparent) !important;\n  box-shadow: inset 0 1px 0 var(--op-specular, rgba(255,255,255,.1)), 0 6px 18px rgba(0,0,0,.14) inset;\n  transition: border-color .16s ease, box-shadow .16s ease, background .16s ease;\n}\n#op-prism-outline > .op-outline-search:focus {\n  border-color: var(--op-accent, #669DF6);\n  background: rgba(255,255,255,.075);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--op-accent, #669DF6) 16%, transparent);\n  outline: none;\n}\n#op-prism-outline > .op-outline-list {\n  gap: 6px;\n  max-height: min(470px, 56vh);\n  padding: 2px 16px 16px;\n  scrollbar-color: color-mix(in srgb, var(--op-accent, #669DF6) 55%, transparent) transparent;\n}\n#op-prism-outline .op-outline-item {\n  display: grid;\n  grid-template-columns: 34px minmax(0, 1fr);\n  align-items: start;\n  gap: 9px;\n  min-height: 38px;\n  padding: 9px 10px;\n  border: 1px solid transparent;\n  border-radius: 10px;\n  background: linear-gradient(105deg, rgba(102, 157, 246, .07), rgba(255,255,255,.025) 45%, transparent 70%) !important;\n  background: linear-gradient(105deg, color-mix(in srgb, var(--op-accent, #669DF6) 5%, rgba(255,255,255,.025)), transparent 70%) !important;\n  box-shadow: inset 0 1px 0 rgba(255,255,255,.035);\n  color: var(--op-ink-1, #eef3ff);\n  line-height: 1.45;\n  transition: border-color .16s ease, background .16s ease, transform .16s ease, box-shadow .16s ease;\n}\n#op-prism-outline .op-outline-item:hover,\n#op-prism-outline .op-outline-item:focus-visible {\n  border-color: color-mix(in srgb, var(--op-accent, #669DF6) 64%, transparent);\n  background: linear-gradient(105deg, color-mix(in srgb, var(--op-accent, #669DF6) 15%, transparent), rgba(255,255,255,.035));\n  box-shadow: 0 8px 22px rgba(0,0,0,.16), 0 0 0 1px color-mix(in srgb, var(--op-accent, #669DF6) 10%, transparent) inset;\n  transform: translateY(-1px);\n  outline: none;\n}\n#op-prism-outline .op-outline-index {\n  justify-self: start;\n  min-width: 24px;\n  padding: 3px 5px;\n  border: 1px solid color-mix(in srgb, var(--op-accent, #669DF6) 30%, transparent);\n  border-radius: 6px;\n  background: linear-gradient(145deg, rgba(102, 157, 246, .24), rgba(138, 180, 248, .08)) !important;\n  background: linear-gradient(145deg, color-mix(in srgb, var(--op-accent, #669DF6) 22%, transparent), color-mix(in srgb, var(--op-accent-deep, #8AB4F8) 8%, transparent)) !important;\n  color: var(--op-accent, #8ab4ff);\n  font-size: 11px;\n  font-variant-numeric: tabular-nums;\n  text-align: center;\n}\n#op-prism-outline .op-outline-text { min-width: 0; overflow-wrap: anywhere; }\n#op-prism-artifacts > header,\n#op-prism-outline > header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 14px 16px;\n  border-bottom: 1px solid var(--op-line-1, rgba(220, 230, 255, .1));\n}\n#op-prism-artifacts > input,\n#op-prism-outline > input {\n  box-sizing: border-box;\n  width: calc(100% - 24px);\n  margin: 12px;\n  padding: 8px 10px;\n  border: 1px solid var(--op-line-2, rgba(220, 230, 255, .16));\n  border-radius: 8px;\n  background: rgba(255,255,255,.05);\n  color: inherit;\n  font: inherit;\n}\n.op-question-list {\n  display: grid;\n  gap: 5px;\n  overflow: auto;\n  max-height: 460px;\n  padding: 0 12px 14px;\n}\n.op-question-list button {\n  text-align: left;\n  padding: 8px 10px;\n  border: 1px solid transparent;\n  border-radius: 8px;\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  cursor: pointer;\n}\n.op-question-list button:hover,\n.op-question-list button:focus-visible {\n  border-color: var(--op-accent, #669DF6);\n  background: rgba(102,157,246,.12);\n}\n\n.op-question-list button { overflow-wrap:anywhere; }\n#op-prism-artifacts .op-artifact-row { display:flex; align-items:center; flex-wrap:wrap; gap:4px; }\n#op-prism-artifacts .op-artifact-row > button:first-child { min-width:0; flex:1 1 180px; }\n#op-prism-artifacts .op-artifact-row > button:not(:first-child) { padding:6px 8px; font-size:12px; }\n#op-prism-artifacts small { display:block; opacity:.7; margin-top:4px; }\n#op-prism-artifacts [role=\"status\"]:not(:empty) { padding:0 16px 8px; font-size:12px; }\n#op-reading-return {\n  position:fixed; bottom:22px; right:18px; z-index:1100; display:flex;\n  overflow:hidden; border-radius:18px; border:1px solid var(--op-line-2,#697585);\n  background:var(--op-popover,#161922); color:var(--op-ink-1,#eef3ff);\n  box-shadow:0 4px 16px #0003;\n}\n#op-reading-return button {\n  border:0; font:inherit; font-size:12px; background:transparent; color:inherit;\n  padding:8px 12px; cursor:pointer;\n}\n#op-reading-return button:hover { background:#669df623; }\n#dsh-prism-overview-card .op-ov-outline[hidden] { display:none; }\n#dsh-prism-overview-card .op-ov-all {\n  color:var(--op-accent,#80b0ff); padding:7px 10px; justify-content:center; font-size:12px;\n}\n\n.op-share-pages {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 16px;\n  padding: 8px;\n  font-variant-numeric: tabular-nums;\n}\n.op-share-pages button:disabled { opacity: .45; cursor: default; }\n.op-share-preview { align-items: flex-start; min-height: 0; }\n.op-share-foot { flex-wrap: wrap; }\n\n\n/* --- src/client/styles/settings-ui.css --- */\n/* ============================================================================\n * Prism Optical for DSH — Native `settings.general.item` Row Styles\n * Always uses `--dsw-*` fallbacks so rows look native even when theme is OFF.\n * ========================================================================== */\n\n.op-settings-row {\n  display: flex;\n  align-items: center;\n  gap: 16px;\n  padding: 16px 0;\n  color: var(--dsw-alias-label-primary);\n}\n\n.op-settings-text {\n  flex: 1;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n\n.op-settings-title {\n  font-size: 14px;\n  line-height: 22px;\n  font-weight: 500;\n}\n\n.op-settings-desc {\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-caption);\n}\n\n.op-segmented {\n  display: inline-flex;\n  flex: none;\n  gap: 2px;\n  padding: 2px;\n  border-radius: var(--dsw-radius-sm, 8px);\n  background: var(--dsw-alias-interactive-bg-hover);\n  border: 1px solid var(--dsw-alias-border-l1);\n}\n\n.op-seg-btn {\n  font: inherit;\n  font-size: 13px;\n  line-height: 18px;\n  padding: 4px 11px;\n  border: 0;\n  border-radius: calc(var(--dsw-radius-sm, 8px) - 2px);\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  cursor: pointer;\n  transition: background-color 140ms ease, color 140ms ease;\n}\n\n.op-seg-btn:hover {\n  color: var(--dsw-alias-label-primary);\n}\n\n.op-seg-btn[aria-pressed=\"true\"] {\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-primary);\n  box-shadow: var(--dsw-shadow-lv1);\n}\n\n.op-action-btn {\n  font: inherit;\n  font-size: 13px;\n  line-height: 18px;\n  padding: 6px 13px;\n  border-radius: var(--dsw-radius-sm, 8px);\n  border: 1px solid var(--dsw-alias-border-l2);\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-primary);\n  cursor: pointer;\n  transition: border-color 140ms ease, background-color 140ms ease;\n}\n\n.op-action-btn:hover {\n  border-color: var(--dsw-alias-brand-primary);\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n"

    // === src/shared/config-schema.js ===
/**
 * Single source of truth for Prism Optical for DSH (`dsh-obsidian-prism`) preferences.
 * Zero external dependencies, shared by client runtime and unit tests.
 *
 * Modified / ported for DeepSeek Harness on 2026-12-04 (GPL-3.0-only).
 * Upstream inspiration: Obsidian Prism (https://github.com/RMvdesi/obsidian-prism).
 */

const STORAGE_KEY = 'dsh.obsidianPrism.v1'
const SCHEMA_VERSION = 1

const CONFIG_SCHEMA = Object.freeze({
  enabled: Object.freeze({ type: 'boolean', default: true }),
  language: Object.freeze({ type: 'enum', values: Object.freeze(['auto', 'zh-CN', 'en']), default: 'auto' }),
  palette: Object.freeze({ type: 'enum', values: Object.freeze(['obsidian', 'warm', 'host']), default: 'obsidian' }),
  lightPreset: Object.freeze({ type: 'enum', values: Object.freeze(['crystal', 'alabaster']), default: 'crystal' }),
  accentTone: Object.freeze({ type: 'enum', values: Object.freeze(['follow', 'cobalt', 'iris', 'amber', 'mono']), default: 'follow' }),
  cornerStyle: Object.freeze({ type: 'enum', values: Object.freeze(['sharp', 'balanced', 'soft']), default: 'balanced' }),
  chatFont: Object.freeze({ type: 'enum', values: Object.freeze(['default', 'system-sans', 'noto-sans', 'inter', 'harmony']), default: 'default' }),
  codeFont: Object.freeze({ type: 'enum', values: Object.freeze(['default', 'jetbrains', 'cascadia', 'sfmono']), default: 'default' }),
  codeLigatures: Object.freeze({ type: 'boolean', default: false }),
  glassSurfaces: Object.freeze({ type: 'boolean', default: true }),
  nativeSkin: Object.freeze({ type: 'boolean', default: true }),
  bubbleStyle: Object.freeze({ type: 'enum', values: Object.freeze(['classic', 'prism', 'aura']), default: 'classic' }),
  cjkReading: Object.freeze({ type: 'boolean', default: true }),
  motionLevel: Object.freeze({ type: 'enum', values: Object.freeze(['off', 'subtle', 'standard', 'ultra']), default: 'standard' }),
  rippleMode: Object.freeze({ type: 'enum', values: Object.freeze(['off', 'subtle', 'medium', 'full']), default: 'off' }),
  prismRim: Object.freeze({ type: 'boolean', default: true }),
  smoothCaret: Object.freeze({ type: 'boolean', default: true }),
  springMotion: Object.freeze({ type: 'boolean', default: true }),
  wallpaperEnabled: Object.freeze({ type: 'boolean', default: false }),
  wallpaperMica: Object.freeze({ type: 'boolean', default: true }),
  wallpaperOpacity: Object.freeze({ type: 'integer', min: 10, max: 100, default: 45 }),
  wallpaperBlur: Object.freeze({ type: 'integer', min: 0, max: 24, default: 4 }),
  wallpaperScrim: Object.freeze({ type: 'integer', min: 0, max: 85, default: 35 }),
  wallpaperConvOverlay: Object.freeze({ type: 'integer', min: 0, max: 100, default: 40 }),
  mascot: Object.freeze({ type: 'enum', values: Object.freeze(['off', 'deepy', 'crab', 'quad']), default: 'off' }),
  vialEnabled: Object.freeze({ type: 'boolean', default: true }),
  capsuleSkin: Object.freeze({ type: 'boolean', default: true }),
  vialCeilingK: Object.freeze({ type: 'enum', values: Object.freeze(['128', '200', '512']), default: '200' }),
  streamFade: Object.freeze({ type: 'boolean', default: true }),
  turnOutline: Object.freeze({ type: 'boolean', default: true }),
  readingReturn: Object.freeze({ type: 'boolean', default: true }),
  codeFold: Object.freeze({ type: 'boolean', default: true }),
  studioComposer: Object.freeze({ type: 'boolean', default: true }),
  contextTools: Object.freeze({ type: 'boolean', default: true }),
  inlineDiff: Object.freeze({ type: 'boolean', default: true }),
  omniPreview: Object.freeze({ type: 'boolean', default: true }),
  sideStage: Object.freeze({ type: 'boolean', default: true }),
  codexFlow: Object.freeze({ type: 'boolean', default: true }),
  sidePanelVtabs: Object.freeze({ type: 'boolean', default: false }),
  promptHints: Object.freeze({ type: 'boolean', default: false }),
  unifiedModelPicker: Object.freeze({ type: 'boolean', default: true }),
  overviewCardMode: Object.freeze({ type: 'enum', values: Object.freeze(['auto', 'always', 'off']), default: 'auto' }),
  composerDrafts: Object.freeze({ type: 'boolean', default: true }),
  contextGuard: Object.freeze({ type: 'boolean', default: true }),
  contextGuardThreshold: Object.freeze({ type: 'integer', min: 60, max: 95, default: 85 }),
  telemetryCardOrder: Object.freeze({ type: 'string', default: 'speed,latency,cache', maxLength: 64 }),
  hideTelemetrySpeed: Object.freeze({ type: 'boolean', default: false }),
  hideTelemetryLatency: Object.freeze({ type: 'boolean', default: false }),
  hideTelemetryCache: Object.freeze({ type: 'boolean', default: false }),
  middleAutoscroll: Object.freeze({ type: 'boolean', default: true }),
  strictInputFocus: Object.freeze({ type: 'boolean', default: false }),
  batterySaver: Object.freeze({ type: 'boolean', default: true }),
  conflictMode: Object.freeze({ type: 'enum', values: Object.freeze(['smart', 'host-first', 'prism-first']), default: 'smart' }),
  chromeMatch: Object.freeze({ type: 'enum', values: Object.freeze(['sidebar', 'canvas']), default: 'sidebar' }),
  toggleShortcut: Object.freeze({ type: 'string', default: 'ctrl+alt+shift+x', maxLength: 40 }),
  panelShortcut: Object.freeze({ type: 'string', default: 'ctrl+alt+o', maxLength: 40 }),
  studioPlacement: Object.freeze({ type: 'enum', values: Object.freeze(['center', 'right']), default: 'center' }),
  studioWidth: Object.freeze({ type: 'integer', min: 400, max: 560, default: 480 }),
})

const DEFAULT_CONFIG = Object.freeze(
  Object.fromEntries(Object.entries(CONFIG_SCHEMA).map(([k, spec]) => [k, spec.default]))
)

function validateEntry(key, value) {
  if (!Object.prototype.hasOwnProperty.call(CONFIG_SCHEMA, key)) return false
  const spec = CONFIG_SCHEMA[key]
  if (spec.type === 'boolean') return typeof value === 'boolean'
  if (spec.type === 'integer') {
    return typeof value === 'number' && Number.isInteger(value) && value >= spec.min && value <= spec.max
  }
  if (spec.type === 'enum') return typeof value === 'string' && spec.values.includes(value)
  if (spec.type === 'string') {
    return typeof value === 'string' && value.length > 0 && value.length <= (spec.maxLength || 64) && !/[\0\r\n]/.test(value)
  }
  return false
}

function normalizeConfig(raw) {
  const out = { ...DEFAULT_CONFIG }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out
  for (const [key, spec] of Object.entries(CONFIG_SCHEMA)) {
    if (!Object.prototype.hasOwnProperty.call(raw, key)) continue
    let val = raw[key]
    if (key === 'palette' && val === 'claude') val = 'warm'
    if (spec.type === 'enum' && typeof val === 'number') val = String(val)
    if (spec.type === 'integer' && typeof val === 'string' && /^-?\d+$/.test(val.trim())) val = Number(val.trim())
    if (validateEntry(key, val)) out[key] = val
  }
  return out
}

function exportConfigJson(config) {
  const normalized = normalizeConfig(config)
  return JSON.stringify({
    $schema: 'dsh-obsidian-prism/config/v1',
    schemaVersion: SCHEMA_VERSION,
    config: normalized,
  }, null, 2)
}

function importConfigJson(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('Empty configuration payload')
  }
  const parsed = JSON.parse(text)
  const payload = parsed && typeof parsed === 'object' && parsed.config && typeof parsed.config === 'object'
    ? parsed.config
    : parsed
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Invalid configuration object')
  }
  return normalizeConfig(payload)
}

    // === src/shared/i18n.js ===
/**
 * Bilingual dictionary (`zh-CN` / `en`) for Prism Optical for DSH.
 * Built cleanly for open-source distribution with zero external dependencies.
 */

const MESSAGES = Object.freeze({
  'zh-CN': Object.freeze({
    brandTitle: '黑曜棱镜 · Prism Optical',
    brandSubtitle: 'Obsidian Prism 光学主题套件 · DSH 社区移植版',
    statusOn: '已开启',
    statusOff: '已关闭',
    btnOpenStudio: '打开视觉面板',
    btnClose: '关闭',
    btnReset: '恢复默认',
    btnHotReloadHost: '热重载 DSH 插件',
    btnExport: '导出配置',
    btnImport: '导入配置',
    msgExportCopied: '配置 JSON 已复制到剪贴板',
    msgImportOk: '配置已导入并立即生效',
    msgImportErr: '配置 JSON 格式无效，请检查后重试',
    msgResetOk: '已恢复默认光学配置',
    msgHotReloadPending: '正在请求 DSH 宿主替换插件…',
    msgHotReloadUnavailable: '宿主热替换不可用，请使用页面刷新或 dsh-unlag。',
    msgHotReloadPendingPlugins: '宿主已响应，但仍有插件需要重新打开应用。',
    msgHotReloadNoRefresh: '宿主已响应，页面未自动刷新。',
    secCore: '基础开关与四套主题',
    secOptics: '光学材质与气泡质感',
    secMotion: '动效编排与微交互',
    secWallpaper: '自定义静态 / 动态壁纸',
    secCompanions: '像素宠物与浅水药水瓶',
    secWorkbench: '工作台与阅读体验增强',
    secTypography: '圆角与排版字体',
    secCompat: '环境检测与插件冲突守卫',
    secConfig: '配置备份与快捷键',
    secAbout: '开源声明与致谢',
    lblEnabled: '启用黑曜棱镜主题',
    descEnabled: '关闭后立即无损恢复 DSH 原生视觉（快捷键 {key}）',
    cyreneCoexistNotice: '已检测到「昔涟印象」：当前由黑曜棱镜主导全局配色与光学质感，同时完整保留昔涟的开屏立绘、侧栏花标、对话线稿水印与思考音符 ♪（若想改用昔涟配色，将下方主题配色切为「跟随宿主」即可实时切换）。',
    lblPalette: '主题配色方案',
    descPalette: '深空黑曜、Alabaster 暖岩或跟随 DSH 宿主主题，自动同步明暗模式',
    optPaletteObsidian: 'Obsidian 深空',
    optPaletteWarm: 'Alabaster 暖岩',
    optPaletteHost: '跟随宿主',
    lblLightPreset: '浅色表面质感',
    descLightPreset: '浅色模式下在「白昼冷晶」与「暖白画册」间切换（暖岩自动启用暖白）',
    optLightCrystal: '白昼冷晶',
    optLightAlabaster: '暖白画册',
    lblAccentTone: '工业强调色',
    descAccentTone: '覆盖主按钮、链接、选区与光晕的主色调',
    optAccentFollow: '跟随主题',
    optAccentCobalt: '钴蓝',
    optAccentIris: '鸢尾紫',
    optAccentAmber: '琥珀金',
    optAccentMono: '钛银单色',
    lblGlassSurfaces: '烟熏毛玻璃浮层',
    descGlassSurfaces: '为菜单、弹窗与卡片启用光学毛玻璃与顶边高光',
    lblBubbleStyle: '用户消息气泡质感',
    descBubbleStyle: '为自己发送的消息气泡应用棱镜折射高光边或极光渐变底色（经典为零额外开销）',
    optBubbleClassic: '经典',
    optBubblePrism: '棱镜边',
    optBubbleAura: '极光洗底',
    lblMotionLevel: '四级动效编排档位',
    descMotionLevel: '统一控制字符波纹、近场流光与阻尼弹簧的丰富度（遵循系统减少动态）',
    optMotionOff: '关闭',
    optMotionSubtle: '克制',
    optMotionStandard: '标准',
    optMotionUltra: '极致',
    lblRippleMode: '字符波纹矩阵',
    descRippleMode: '背景字符点阵与点击扩散水波（空闲自动休眠，零高耗）',
    optRippleOff: '关闭',
    optRippleSubtle: '微光',
    optRippleMedium: '标准',
    optRippleFull: '鲜明',
    lblPrismRim: '近场指针边框流光',
    descPrismRim: '指针靠近输入框、弹窗与卡片边缘时点亮光谱棱镜高光',
    lblSmoothCaret: '平滑输入光标',
    descSmoothCaret: '为输入框与编辑器提供阻尼顺滑的光学跟随光标',
    lblSpringMotion: '阻尼弹簧微交互',
    descSpringMotion: '为按钮、标签与浮层启用物理阻尼弹簧回弹曲线',
    lblWallpaperEnabled: '启用自定义壁纸',
    descWallpaperEnabled: '支持本地图片（JPG/PNG/WebP/GIF/AVIF）与动态视频（MP4/WebM），失焦自动 0fps 暂停',
    btnPickWallpaper: '选择本地图片 / 视频',
    btnClearWallpaper: '清除壁纸',
    msgWallpaperSaved: '壁纸已加载并本地持久化', msgWallpaperReplaced: '已替换同名壁纸，旧素材已清理',
    msgWallpaperCleared: '已清除自定义壁纸',
    msgWallpaperErr: '不支持的媒体格式或读取失败',
    lblWallpaperOpacity: '壁纸可见度',
    lblWallpaperBlur: '背景高斯模糊',
    lblWallpaperScrim: '护眼暗幕遮罩',
    lblWallpaperConvOverlay: '对话区蒙版透明度',
    lblMascot: '内置像素桌宠（自由悬浮）',
    descMascot: '推荐直接安装独立透明桌宠 dsh-pet（检测到时自动退让）；开启内置像素宠后无约束框，可自由拖拽到任意位置',
    optMascotOff: '关闭 / 用 dsh-pet',
    optMascotDeepy: '小鲸 Deepy',
    optMascotCrab: '双宠经典',
    optMascotQuad: '四宠同台',
    dshPetDetected: '已检测到 dsh-pet（petApi7340），已自动避让且不施加任何边框约束',
    dshPetHint: '想用透明动态桌宠？运行：dsh plugin --profile desktop add dsh-pet',
    lblVialEnabled: '浅水药水瓶上下文仪表',
    descVialEnabled: '24 节点阻尼浅水波物理模拟，直观展示当前对话上下文估算水位（点击可晃动）',
    lblVialCeiling: '上下文容量刻度',
    descVialCeiling: '设定浅水药水瓶满刻度对应的上下文窗口大小',
    lblStreamFade: '五级水墨流式淡入',
    descStreamFade: '基于 CSS.highlights 对新生成的流式文本做柔和渐显（不支持时自动静默降级）',
    lblCodeFold: '长代码块吸顶与折叠',
    descCodeFold: '为代码顶栏启用吸顶，并给 ≥48 行的长代码块提供一键折叠/展开按钮',
    lblStudioComposer: 'Studio 极简输入框质感',
    descStudioComposer: '为对话输入容器应用柔和光学边框与聚焦微光',
    lblUnifiedModelPicker: 'Obsidian Prism 统一模型面板',
    descUnifiedModelPicker: '将 DSH 两级模型菜单整合为单层烟熏玻璃面板：直出品牌图标模型列表 + 同面板发光推理强度滑条',
    lblOverviewCardMode: '右上角体积光总览浮卡',
    descOverviewCardMode: '仿 Antigravity 右上角悬浮总览卡（含顶部体积光晕与运行态流光），默认仅在存在子智能体、后台任务或产物时按需出现，展开原生右侧栏自动避让',
    optOverviewAuto: '按需自动',
    optOverviewAlways: '始终显示',
    optOverviewOff: '关闭',
    ovTitle: '总览',
    ovAriaLabel: '会话总览',
    ovSlotLabel: 'Prism 会话总览',
    ovToggleOpen: '打开会话总览',
    ovToggleClose: '收起会话总览',
    prevPage: '上一页', nextPage: '下一页', copyPage: '复制本页 PNG', savePage: '下载本页 PNG', shareSaveErr: '下载失败，请重试',
    turnOutline: '会话大纲', outlineHelp: '搜索当前加载的提问 · Alt + ↑ / ↓ 跳转', outlineEmpty: '没有匹配的已加载提问',
    outlineDesc: '从概览或 Alt+Shift+L 打开，使用 Alt+↑/↓ 跳转已加载轮次。',
    openStudio: '视觉面板',
    ovReview: '审查',
    ovFiles: '文件列表',
    ovTerminal: 'Terminal',
    ovPlugins: '插件',
    ovSubagents: '子智能体',
    ovTasks: '后台任务',
    ovArtifacts: '产物文档',
    artifactAll: '查看全部', artifactSearch: '搜索当前会话产物、路径或来源', artifactCard: '会话文档',
    artifactTab: '右栏标签', artifactEmpty: '未找到匹配的产物', artifactStale: '目标已变化，列表已更新，请重新选择。',
    copyArtifactPath: '复制路径', artifactCopied: '已复制路径', navReturn: '返回原位',
    openNativePreview: '打开原生预览', openNativeDiff: '打开原生 Diff', nativeChecking: '正在核对 Git 变更…',
    nativeOpenFailed: '无法打开原生面板，请检查侧栏是否可用。', nativeNoChange: '未找到此文件的 Git 变更，请在原生审查面板中确认。',
    lblInlineDiff: '非 Git 行内 Diff', descInlineDiff: '仅在 DSH 暴露只读 getCodeActionDiff 接口且具备会话步骤标识时显示；不读取文件、不发送网络请求。',
    inlineDiffOpen: '查看行内 Diff', inlineDiffLoading: '正在加载 Diff…', inlineDiffClose: '关闭', inlineDiffCopy: '复制 Diff', inlineDiffCopied: '已复制', inlineDiffCopyFailed: '复制失败', inlineDiffNativePreview: '原生预览', inlineDiffNativeOpened: '已打开', inlineDiffNativeFailed: '原生预览不可用', inlineDiffTitle: 'Diff 预览',
    inlineDiffError: '无法获取行内 Diff', inlineDiffEmpty: '没有可显示的 Diff', inlineDiffSensitive: '敏感路径已阻止', inlineDiffStale: '目标步骤已变化，请重新打开。',
    pathEditorChoice: '选择要插入的编辑器', pathEditorN: '编辑器 {n}',
    lblOmniPreview: 'Omni 原生文件预览', descOmniPreview: '为明确的本地文本、图片、媒体和文档链接提供 DSH 原生预览按钮；不拦截链接、不读取文件、不启动本地服务，超过 200 MiB 的文件交还宿主处理。',
    omniPreviewOpen: '原生预览', omniPreviewOpened: '已打开', omniPreviewFailed: '原生预览不可用',
    lblSideStage: '审查舞台', descSideStage: '将已渲染的 Diff 放入独立审查层，便于放大查看和复制；不读取文件、不修改会话。',
    sideStageTitle: '审查舞台', sideStageOpen: '打开舞台', sideStageCopy: '复制', sideStageCopied: '已复制', sideStageCopyFailed: '复制失败', sideStageClose: '关闭',
    lblCodexFlow: 'CodexFlow 步骤轨道', descCodexFlow: '根据 DSH 已报告的步骤状态显示完成、运行或错误轨道；不折叠内容、不接管滚动。',
    lblSidePanelVtabs: '右栏纵向标签', descSidePanelVtabs: '仅在 DSH 暴露右栏 tablist 时启用纵向布局标记；默认关闭，不创建或接管标签。',
    lblPromptHints: '提示结构预览', descPromptHints: '只根据当前草稿生成本地目标、上下文、约束和格式检查清单；不改写、不发送网络请求。',
    promptHintsTitle: '提示结构检查', promptHintsOpen: '检查提示结构', promptHintsCopy: '复制清单', promptHintsCopied: '已复制', promptHintsScaffold: '复制结构模板', promptHintsScaffoldCopied: '模板已复制', promptHintsFollowups: '复制后续问题', promptHintsFollowupsCopied: '后续问题已复制', promptHintsCopyFailed: '复制失败', promptHintsClose: '关闭',
    promptHintGoal: '明确任务目标或要解决的问题', promptHintContext: '补充必要背景、现状或已有尝试', promptHintConstraints: '写出范围、限制、偏好或不要做的事', promptHintFormat: '指定期望输出格式、顺序或长度', promptHintReproduction: '记录复现步骤或输入', promptHintExpected: '说明预期行为', promptHintActual: '说明实际行为或错误', promptHintMilestones: '列出阶段、里程碑或交付顺序', promptHintAcceptance: '写出验收标准或完成定义', promptHintReady: '目标、背景、约束和格式已经比较完整', promptHintsDraft: '当前草稿',
    promptHintsPreset: '模板类型', promptHintsPresetGeneral: '通用', promptHintsPresetDebug: '调试', promptHintsPresetPlanning: '规划',
    promptFollowupGoal: '最终要达成的结果是什么？', promptFollowupContext: '还需要补充哪些背景或现状？', promptFollowupConstraints: '哪些范围或限制需要明确？', promptFollowupFormat: '期望的输出格式和长度是什么？', promptFollowupEdge: '有哪些边界情况需要检查？', promptFollowupEvidence: '用什么证据可以确认完成？', promptFollowupNext: '下一步最具体的行动是什么？',
    lblThemeGallery: '主题 Gallery', descThemeGallery: '使用内置主题预设一键切换；不下载远程主题、不启用 DLC 自动更新。',
    themeGalleryObsidian: 'Obsidian 深空', themeGalleryObsidianDesc: '冷色高对比，适合长时间编码', themeGalleryWarm: 'Warm 暖岩', themeGalleryWarmDesc: '柔和暖灰，降低蓝光刺激', themeGalleryCrystal: 'Crystal 冷晶', themeGalleryCrystalDesc: '明亮清晰，适合白天审阅', themeGalleryMono: 'Mono 钛银', themeGalleryMonoDesc: '低干扰单色，突出内容层次',
    readingReturn: '跳转后返回原位', readingReturnDesc: '仅保留本会话上一次跳转前的阅读位置，不锁定滚动。',
    outlineLoaded: '已加载提问', insertArtifactPath: '插入路径', insertPathFailed: '未插入：请先定位光标，或使用复制路径。',
    ovEmpty: '当前会话暂无条目',
    ovOpenSubagentPanel: '打开子智能体面板',
    mpSectionModels: '模型',
    mpSlotLabel: 'Prism 模型选择器',
    mpSectionEffort: '推理强度',
    mpFilterAll: '全部',
    mpSearchPlaceholder: '搜索模型或供应商…',
    mpSearchClear: '清空搜索',
    mpPeriodicGrid: '周期模型网格',
    mpSearchEmpty: '未找到匹配的模型',
    mpSearchShowAll: '在全部供应商中搜索',
    pulseChipTip: '点击展开上下文试管与会话统计',
    pulseSlotLabel: 'Prism 上下文与会话统计',
    vialAriaLabel: 'Prism 浅水上下文瓶',
    mascotStage: 'Prism 像素吉祥物（可拖动）',
    pulseChipCache: '缓存',
    pulseWindowTitle: '上下文窗口',
    pulseUsed: '已用',
    pulseRemaining: '剩余',
    pulseCompactShort: '压缩',
    pulseSegSysShort: '系统',
    pulseSegMsgShort: '消息',
    pulseSegToolShort: '工具',
    pulseMetricSpeed: '速度',
    pulseMetricLatency: '延迟',
    pulseMetricCache: '缓存',
    pulseModelTime: '模型',
    pulseToolTime: '工具',
    pulseUsageTitle: '会话用量',
    pulseTabThis: '本会话',
    pulseTabAllShort: '全部',
    pulseBarCache: '缓存命中',
    pulseBarWindow: '窗口余量', pulseQuotaFiveHour: '5 小时额度', pulseQuotaWeekly: '周额度', pulseQuotaRemaining: '剩余',
    pulseTabCurrent: '会话总览',
    pulseTabAll: '全部会话',
    pulseCompactTip: '将 /compact 填入空输入框，无法填入时复制到剪贴板',
    pulseInserted: '已填入',
    pulseCopied: '已复制',
    pulseModeVial: '实体试管',
    pulseModeBar: '极简长条',
    pulseSloshTip: '点击或拖动标题栏晃动浅水药水瓶',
    pulseVialUsage: '上下文 ~{used} / {max}K',
    pulseRunning: '运行中',
    pulseIdle: '待命',
    pulsePaceOk: '充裕',
    pulsePaceWarn: '余量偏紧',
    pulsePaceCrit: '建议压缩',
    pulseSegSystem: '系统与规则',
    pulseSegMessages: '对话消息',
    pulseSegTools: '工具输出',
    pulseFreeWindow: '剩余窗口',
    pulseKpiBilled: '累计 Token',
    pulseKpiCache: '缓存命中',
    pulseKpiSpeed: '执行与速率',
    pulseKpiFree: '上下文余量',
    pulseIn: '入',
    pulseOut: '出',
    pulseNoData: '暂无统计数据',
    pulseCacheRead: '命中读取',
    pulseCacheEmpty: '未命中缓存',
    pulseCacheAvg: '平均',
    pulseCacheLatest: '单次',
    pulseCacheToggleTip: '点击在「会话平均」与「最近单次」缓存命中率间切换',
    lblComposerDrafts: '跨重启输入框草稿保护',
    descComposerDrafts: '按会话自动本地暂存未发送的输入内容，切换会话或重启 DSH 后自动恢复，发送后立即清空',
    lblContextGuard: '上下文高水位 /compact 自动提醒',
    descContextGuard: '达到所选上下文占比时在输入框上方轻提示，并支持一键填入 /compact 压缩',
    lblContextGuardThreshold: '上下文提醒阈值',
    descContextGuardThreshold: '只控制提醒。统计条的橙色容量警戒线固定在 85%，不会自动发送 /compact。',
    pulseCapacityLimit: '容量警戒',
    pulseSharedLimit: '容量警戒与提醒',
    pulseReminder: '个人提醒',
    pulseReminderOff: '提醒已关闭',
    lblTelemetryOrder: '统计卡片顺序',
    optTelemetryOrderSpeed: '速度优先',
    optTelemetryOrderCache: '缓存优先',
    optTelemetryOrderLatency: '延迟优先',
    lblHideTelemetrySpeed: '隐藏速度卡',
    lblHideTelemetryLatency: '隐藏延迟卡',
    lblHideTelemetryCache: '隐藏缓存卡',
    descHideTelemetry: '只隐藏视觉卡片，不影响原始统计数据',
    cgWarnPrefix: '上下文已达',
    cgWarnHint: '建议压缩',
    cgActionCompact: '填入 /compact',
    lblMiddleAutoscroll: 'Windows 鼠标中键平滑滚屏',
    descMiddleAutoscroll: '中键单击切换巡航滚屏或按住拖动平滑滚动长对话（不影响链接与按钮）',
    lblStrictInputFocus: '输入框防抢焦保护',
    descStrictInputFocus: '阻断后台渲染或发送后自动抢回输入框焦点，仅放行主动点击与快捷键',
    lblBatterySaver: '笔记本低电量自动省电降载',
    descBatterySaver: '未插电且电量 ≤ 35% 时自动暂停前台空闲光晕微动效，插电后瞬间恢复（不修改保存配置）',
    lblCustomCss: '自定义 custom.css（即时热生效）',
    descCustomCss: '编写个人微调样式并本地持久化，关闭主题或卸载插件时自动无损移除',
    phCustomCss: '/* 在此输入自定义 CSS，例如：\nhtml[data-dsh-prism="on"] { --op-accent: #8AB4F8; }\n*/',
    btnApplyCustomCss: '应用自定义 CSS',
    btnClearCustomCss: '清空自定义 CSS',
    msgCustomCssSaved: '自定义 CSS 已生效并本地保存',
    msgCustomCssCleared: '已清空自定义 CSS',
    lblConflictMode: '多插件共存策略',
    descConflictMode: '自动扫描本机已启用的其他主题、壁纸、毛玻璃、桌宠与滑条插件并按策略协同退让',
    optConflictSmart: '智能协同',
    optConflictHostFirst: '优先退让其他主题',
    optConflictPrismFirst: '黑曜棱镜主导',
    cgSummaryPrefix: '已检测',
    cgSummaryPlugins: '个共存插件',
    cgSummaryWarns: '项待处理冲突',
    cgEmptyEnv: '未检测到其他视觉或交互类共存插件，当前为纯净 DSH 环境。',
    cgBadgeOk: '已协同',
    cgBadgeWarn: '潜在冲突',
    cgStatusSynced: '已自动完成安全协同',
    cgStatusThemeYielded: '已让出全局配色给对方主题，保留 Prism 交互模块',
    cgStatusCyreneHybrid: '黑曜棱镜主导配色，已自动保留昔涟开屏/花标/水印/音符并避让 Ctrl+Alt+X',
    cgStatusThemeOverlap: '检测到其他主题插件同时覆盖全局配色（已自动关闭重复毛玻璃）',
    cgStatusWallpaperYielded: '检测到外部壁纸插件，Prism 壁纸未启用无叠加冲突',
    cgStatusWallpaperDup: '外部壁纸与 Prism 内置壁纸同时开启，建议只留一个',
    cgStatusEffortYielded: '已自动让出模型推理滑条与触发按钮配色',
    cgStatusPetYielded: '已自动让位给独立桌宠插件并隐藏内置像素宠',
    cgStatusPetCoexist: '独立桌宠正常运行，无冲突',
    cgStatusMotionCoexist: '已限定样式作用域，与动效/流畅优化插件安全共存',
    cgStatusWorkbenchCoexist: '已接入原生槽位与右侧栏避让协议，无布局重叠',
    cgFixUseExtTheme: '改用对方配色',
    cgFixDisablePrismWp: '关闭 Prism 壁纸',
    cgFixApplied: '已应用一键兼容修复',
    btnRescanEnv: '重新扫描环境',
    btnCopyDiag: '复制环境诊断报告',
    msgEnvRescanned: '已完成插件环境重新扫描',
    msgDiagCopied: '脱敏环境诊断 JSON 已复制到剪贴板',
    pulseTurns: '轮',
    pulseSteps: '步',
    pulseWindow: '窗口',
    pulseRangeAll: '全部',
    pulseRange30d: '30 天',
    pulseRange7d: '7 天',
    pulseRangeToday: '今天',
    pulseFilterAll: '全部',
    pulseFilterModel: '模型',
    pulseFilterProvider: '供应商',
    pulseFilterStatus: '状态',
    pulseFilterClear: '清除筛选',
    pulseExportJson: '复制 JSON 会话统计',
    pulseCopyPrompt: '复制会话统计',
    pulseExportCsv: '复制 CSV 会话统计',
    pulseStatusRunning: '运行中',
    pulseStatusIdle: '空闲',
    pulseGlobalSessions: '本地会话数',
    pulseGlobalTokens: '全会话 Token',
    pulseGlobalOut: '累计输出',
    pulseOfTotal: '占比',
    pulseLocalNote: '本机已记录会话',
    btnCodeCollapse: '折叠代码',
    btnCodeExpand: '展开代码',
    lblCornerStyle: '全局圆角比例',
    descCornerStyle: '调节卡片、按钮、输入框与菜单的圆角锐度',
    optCornerSharp: '利落',
    optCornerBalanced: '均衡',
    optCornerSoft: '柔和',
    lblChatFont: '正文字体',
    descChatFont: '调整界面与对话内容的无衬线字体栈',
    optFontDefault: '系统默认',
    optFontSystem: 'System Sans',
    optFontNoto: 'Noto Sans SC',
    optFontInter: 'Inter',
    optFontHarmony: '鸿蒙黑体',
    lblCodeFont: '代码等宽字体',
    descCodeFont: '调整代码块与行内代码的等宽字体栈',
    optCodeJetbrains: 'JetBrains Mono',
    optCodeCascadia: 'Cascadia Code',
    optCodeSfmono: 'SF Mono',
    lblCodeLigatures: '代码编程连字',
    descCodeLigatures: '为代码块启用 calt / liga 编程连字（需字体支持）',
    lblCjkReading: '中文阅读韵律优化',
    descCjkReading: '适度拉开正文行高与字距，提升长文阅读舒适度',
    lblLanguage: '面板语言',
    descLanguage: '切换 Prism Optical 控制面板显示语言',
    optLangAuto: '跟随系统',
    shortcutHint: '点击快捷键录制；如系统拦截，10 秒后自动取消。不能自动识别所有系统热键。',
    dockSearch: '搜索设置', dockFind: '搜索设置 · / 搜索 · 1–6 切页', dockNoHits: '未找到设置，试试「缓存」或「改键」',
    dockPlace: '面板位置', dockCenter: '居中', dockRight: '靠右', dockSize: '拖动调整宽度，或使用左右键',
    dockFallback: '当前空间不足或右栏已打开，暂时居中显示。', dockUndo: '撤销改键',
    shortcutTimeout: '未收到按键，已保留原设置', shortcutHost: 'Ctrl+Alt+O 可能与 DSH「在本地打开」冲突。请检查宿主快捷键。',
    shortcutInvalid: '请使用有效的组合键，避免与现有主题键冲突',
    shortcutPanelLabel: '控制中心快捷键',
    shortcutToggleLabel: '主题开关快捷键',
    shortcutRecorderHint: '至少包含一个 Ctrl、Alt、Shift 或 Meta 修饰键；Esc 取消。',
    shortcutPress: '请按下组合键…',
    shortcutSaved: '快捷键已保存',
    shortcutCancelled: '已取消改键',
    shortcutConflict: '两个功能不能使用同一个快捷键',
    shortcutReset: '恢复默认',
    shortcutResetDone: '已恢复默认快捷键',
    shortcutUnset: '未设置',
    dockTabAppearance: '外观光学',
    dockTabWallpaper: '壁纸工坊',
    dockTabMotion: '动效与流光',
    dockTabWorkbench: '工作台交互',
    dockTabCompanions: '桌宠与遥测',
    dockTabSystem: '系统与兼容',
    dockSpecimenTitle: '实时光学标本预览',
    dockSpecimenUser: '请帮我把这段代码重构得更优雅。',
    dockSpecimenReply: '已采用零冗余结构与光学克制层次完成重构。',
    lblNativeSkin: '全站光学皮肤精修（Ch29）',
    descNativeSkin: '为侧栏分组、思考过程块、工具调用卡、权限审批卡与代码块施加克制的黑曜光学层次与微动效',
    lblWallpaperMica: '壁纸 5 区 Mica 自适应取色',
    descWallpaperMica: '自动从当前壁纸提炼主色调融入侧栏、输入框与底栏胶囊，呈现通透和谐的云母质感',
    btnWallpaperAdmire: '纯享欣赏模式',
    btnWallpaperExitAdmire: '退出欣赏模式',
    wpGalleryTitle: '本地壁纸库（点击即切）',
    wpGalleryEmpty: '尚未保存壁纸，点击上方按钮选择本地图片或视频即可入库',
    wpCleanup: '清理失效素材', wpCleanupDone: '已清理 {n} 个失效素材',
    wpPin: '置顶壁纸',
    wpUnpin: '取消置顶',
    wpMoveUp: '上移壁纸',
    wpMoveDown: '下移壁纸',
    wpDelete: '删除壁纸',
    wpSelect: '选择壁纸',
    wpToggleSelect: '选择或取消选择壁纸',
    wpSelectAll: '全选壁纸',
    wpClearSelection: '清除选择',
    wpDeleteSelected: '删除所选壁纸',
    wpDeleteSelectedConfirm: '确定删除所选的 {n} 个壁纸吗？',
    wpDeleteSelectedDone: '已删除 {n} 个所选壁纸',
    wpAdmireHint: '按 ESC 或点击画面任意处退出纯享欣赏',
    lblCapsuleSkin: '底栏遥测胶囊皮肤与速度曲线',
    descCapsuleSkin: '为输入框底部状态条应用磨砂光学胶囊框，并在试管弹窗内显示实时生成速度曲线与 TTFT 耗时明细',
    pulseSpeedTitle: '吞吐与延迟曲线',
    pulseSpeedLatest: '最近速率',
    pulseSpeedAvg5: '5 步均值',
    pulseSpeedTtft: '首字延迟',
    pulseSpeedLlm: '模型 / 工具耗时',
    lblContextTools: '划词批注篮、增强右键与分享卡片',
    descContextTools: '选中 AI 回复可加入批注篮批量提修改意见或快速引用；右键支持复制、批注与导出高清 PNG 分享卡片（按住 Shift 右键可唤出原生菜单）',
    annAddNote: '加入批注篮',
    annQuickQuote: '快速追问',
    annShareCard: '生成分享卡',
    annCopyText: '复制文本',
    annCopyCode: '复制代码块',
    annCopyTurn: '复制整段回复',
    annNotePlaceholder: '输入你的修改意见（回车确认，Esc 取消）…',
    annConfirm: '添加',
    annBasketTitle: '条修改批注',
    annFillComposer: '填入输入框',
    annCopyFailed: '复制失败，点此重试',
    annClearAll: '清空',
    annPromptHeader: '请按以下 {n} 处批注修改：',
    annFilledToast: '已将批注填入输入框',
    shareTitle: '对话分享卡片导出',
    shareThemeObsidian: '深空黑曜',
    shareThemeWarm: '暖岩雪花',
    shareThemePorcelain: '白昼瓷白',
    shareCopyPng: '复制 PNG 图片',
    shareDownloadPng: '下载 PNG',
    shareCopied: '已复制高清 PNG 到剪贴板',
    shareDownloaded: '已开始下载分享卡片',
    shareCopyErr: '剪贴板写入受限，请直接点击下载 PNG',
    phaseNotice: '当前为 v1.0.0 预览调试版（Prism Dock v3 瑞士光学控制中心 + 全站 Ch29 精修 + 壁纸 Mica/库 + 批注篮/分享卡 + 速度曲线与 WebGL2 试管）。',
    aboutText: '本项目为独立社区开源移植版（GPL-3.0-only），致敬并衍生自 RMvdesi/obsidian-prism 及上游开源贡献者，与 RMvdesi、DeepSeek 或 Google LLC 无隶属或背书关系。',
  }),
  en: Object.freeze({
    brandTitle: 'Prism Optical',
    brandSubtitle: 'Community DSH Port of Obsidian Prism',
    statusOn: 'Enabled',
    statusOff: 'Disabled',
    btnOpenStudio: 'Open Studio',
    btnClose: 'Close',
    btnReset: 'Reset Defaults',
    btnHotReloadHost: 'Hot-reload DSH plugins',
    btnExport: 'Export JSON',
    btnImport: 'Import JSON',
    msgExportCopied: 'Config JSON copied to clipboard',
    msgImportOk: 'Configuration imported and applied live',
    msgImportErr: 'Invalid configuration JSON',
    msgResetOk: 'Restored default optical configuration',
    msgHotReloadPending: 'Requesting a DSH host plugin replacement…',
    msgHotReloadUnavailable: 'Host hot replacement is unavailable; use page refresh or dsh-unlag.',
    msgHotReloadPendingPlugins: 'The host responded, but some plugins still need the app reopened.',
    msgHotReloadNoRefresh: 'The host responded without refreshing this page.',
    secCore: 'Master Switch & Four Optical Themes',
    secOptics: 'Optical Surfaces & Bubble Style',
    secMotion: 'Motion & Micro-Interactions',
    secWallpaper: 'Custom Static & Video Wallpaper',
    secCompanions: 'Pixel Mascots & Liquid Context Vial',
    secWorkbench: 'Workbench & Reading Enhancements',
    secTypography: 'Corners & Typography',
    secCompat: 'Environment & Plugin Conflict Guard',
    secConfig: 'Backup & Shortcuts',
    secAbout: 'License & Attribution',
    lblEnabled: 'Enable Prism Optical Theme',
    descEnabled: 'Turn off anytime for instant lossless restoration ({key})',
    cyreneCoexistNotice: 'Cyrene theme detected: Obsidian Prism leads global optical colors while preserving Cyrene splash art, sidebar flower emblem, chat watermark & thinking ♪ note (switch Color Palette to "Follow Host" anytime to use Cyrene colors).',
    lblPalette: 'Color Palette',
    descPalette: 'Obsidian Dark, Alabaster Warm, or Follow Host; auto-syncs light/dark mode',
    optPaletteObsidian: 'Obsidian',
    optPaletteWarm: 'Alabaster Warm',
    optPaletteHost: 'Follow Host',
    lblLightPreset: 'Daylight Surface Preset',
    descLightPreset: 'Switch between Daylight Crystal and Warm Alabaster in Light mode',
    optLightCrystal: 'Daylight Crystal',
    optLightAlabaster: 'Warm Alabaster',
    lblAccentTone: 'Industrial Accent Tone',
    descAccentTone: 'Override primary controls, links, selection, and aura hue',
    optAccentFollow: 'Follow Palette',
    optAccentCobalt: 'Cobalt',
    optAccentIris: 'Iris',
    optAccentAmber: 'Amber',
    optAccentMono: 'Titanium Mono',
    lblGlassSurfaces: 'Smoked Glass Overlays',
    descGlassSurfaces: 'Enable translucent backdrop blur and top specular edge on menus & popovers',
    lblBubbleStyle: 'User Message Bubble Style',
    descBubbleStyle: 'Apply prismatic hairline rim or dual-corner aurora wash to user bubbles (Classic = zero overhead)',
    optBubbleClassic: 'Classic',
    optBubblePrism: 'Prism Rim',
    optBubbleAura: 'Aura Wash',
    lblMotionLevel: '4-Tier Motion Choreography',
    descMotionLevel: 'Master tier for ripple matrix, prism rim, and spring animations',
    optMotionOff: 'Off',
    optMotionSubtle: 'Subtle',
    optMotionStandard: 'Standard',
    optMotionUltra: 'Ultra',
    lblRippleMode: 'Character Matrix Ripple',
    descRippleMode: 'Interactive glyph matrix wave field on background (auto-sleeps when idle)',
    optRippleOff: 'Off',
    optRippleSubtle: 'Subtle',
    optRippleMedium: 'Medium',
    optRippleFull: 'Full',
    lblPrismRim: 'Pointer-Proximity Prism Rim',
    descPrismRim: 'Iridescent specular border glow near pointer on composer, dialogs & cards',
    lblSmoothCaret: 'Smooth Typing Caret',
    descSmoothCaret: 'Fluid optical caret glide for textareas and rich editors',
    lblSpringMotion: 'Damped-Spring Feedback',
    descSpringMotion: 'Physical damped-spring press/rebound choreography on controls',
    lblWallpaperEnabled: 'Enable Custom Wallpaper',
    descWallpaperEnabled: 'Local images (JPG/PNG/WebP/GIF/AVIF) & videos (MP4/WebM) with 0fps auto-pause on blur',
    btnPickWallpaper: 'Choose Image / Video',
    btnClearWallpaper: 'Clear Wallpaper',
    msgWallpaperSaved: 'Wallpaper saved locally and applied', msgWallpaperReplaced: 'Duplicate wallpaper replaced; old media cleaned',
    msgWallpaperCleared: 'Custom wallpaper cleared',
    msgWallpaperErr: 'Unsupported media format or failed to load',
    lblWallpaperOpacity: 'Wallpaper Opacity',
    lblWallpaperBlur: 'Background Blur',
    lblWallpaperScrim: 'Eye-Care Scrim',
    lblWallpaperConvOverlay: 'Conversation Overlay',
    lblMascot: 'Built-in Pixel Mascots (Free-Float)',
    descMascot: 'Recommended to pair with standalone dsh-pet (auto-yields when detected); built-in sprites have no constraint box and drag freely anywhere',
    optMascotOff: 'Off / Use dsh-pet',
    optMascotDeepy: 'Deepy Whale',
    optMascotCrab: 'Classic Dual',
    optMascotQuad: 'All Four',
    dshPetDetected: 'dsh-pet (petApi7340) detected — built-in mascots auto-yield with zero box constraints',
    dshPetHint: 'For full transparent animated pets: dsh plugin --profile desktop add dsh-pet',
    lblVialEnabled: 'Shallow-Water Context Vial',
    descVialEnabled: '24-node damped shallow-water liquid simulation visualizing live session context fill',
    lblVialCeiling: 'Context Window Scale',
    descVialCeiling: 'Reference context capacity represented by a full liquid vial',
    lblStreamFade: '5-Level Ink Stream Fade-In',
    descStreamFade: 'Gentle CSS.highlights fade-in for newly streamed assistant text (graceful fallback)',
    lblCodeFold: 'Sticky & Collapsible Code Blocks',
    descCodeFold: 'Sticky code headers plus collapse/expand toggle on long blocks (>= 48 lines)',
    lblStudioComposer: 'Studio Composer Framing',
    descStudioComposer: 'Refined optical border and subtle focus halo on the chat composer',
    lblUnifiedModelPicker: 'Obsidian Prism Unified Model Panel',
    descUnifiedModelPicker: 'Unifies DSH model & effort menus into a single smoked-glass panel with brand glyphs and inline glowing effort slider',
    lblOverviewCardMode: 'Top-Right Volumetric Overview Card',
    descOverviewCardMode: 'Antigravity-style floating Overview card with volumetric canopy glow; auto-appears only when subagents, tasks, or artifacts exist and yields to right sidebar',
    optOverviewAuto: 'Auto',
    optOverviewAlways: 'Always',
    optOverviewOff: 'Off',
    ovTitle: 'Overview',
    ovAriaLabel: 'Session Overview',
    ovSlotLabel: 'Prism Session Overview',
    ovToggleOpen: 'Open Session Overview',
    ovToggleClose: 'Close Session Overview',
    prevPage: 'Previous', nextPage: 'Next', copyPage: 'Copy this page', savePage: 'Save this page', shareSaveErr: 'Download failed. Try again.',
    turnOutline: 'Conversation outline', outlineHelp: 'Search loaded prompts · Alt + ↑ / ↓', outlineEmpty: 'No matching loaded prompts',
    outlineDesc: 'Open from Overview or Alt+Shift+L. Use Alt+↑/↓ to navigate loaded turns.',
    openStudio: 'Visual studio',
    ovReview: 'Review',
    ovFiles: 'Files',
    ovTerminal: 'Terminal',
    ovPlugins: 'Plugins',
    ovSubagents: 'Subagents',
    ovTasks: 'Background Tasks',
    ovArtifacts: 'Artifacts',
    artifactAll: 'View all', artifactSearch: 'Search current artifacts, paths or sources', artifactCard: 'Conversation',
    artifactTab: 'Sidebar tab', artifactEmpty: 'No matching artifacts', artifactStale: 'The target changed. Choose again from the refreshed list.',
    copyArtifactPath: 'Copy path', artifactCopied: 'Path copied', navReturn: 'Back to reading',
    openNativePreview: 'Open native preview', openNativeDiff: 'Open native Diff', nativeChecking: 'Checking Git changes…',
    nativeOpenFailed: 'Could not open the native panel. Check the sidebar.', nativeNoChange: 'No matching Git change. Check the native Review panel.',
    lblInlineDiff: 'Non-Git inline Diff', descInlineDiff: 'Shown only when DSH exposes the read-only getCodeActionDiff API with an exact step identity; no file reads or network requests.',
    inlineDiffOpen: 'View inline Diff', inlineDiffLoading: 'Loading Diff…', inlineDiffClose: 'Close', inlineDiffCopy: 'Copy Diff', inlineDiffCopied: 'Copied', inlineDiffCopyFailed: 'Copy failed', inlineDiffNativePreview: 'Native preview', inlineDiffNativeOpened: 'Opened', inlineDiffNativeFailed: 'Native preview unavailable', inlineDiffTitle: 'Diff Preview',
    inlineDiffError: 'Could not load inline Diff', inlineDiffEmpty: 'No Diff to display', inlineDiffSensitive: 'Sensitive path blocked', inlineDiffStale: 'The step changed. Open the Diff again.',
    pathEditorChoice: 'Choose an editor for insertion', pathEditorN: 'Editor {n}',
    lblOmniPreview: 'Omni native file preview', descOmniPreview: 'Adds a DSH native preview button for explicit local text, image, media, and document links; no link interception, file reads, or local server. Files over 200 MiB yield to the host.',
    omniPreviewOpen: 'Native preview', omniPreviewOpened: 'Opened', omniPreviewFailed: 'Native preview unavailable',
    lblSideStage: 'Review Side Stage', descSideStage: 'Moves an already-rendered Diff into an independent review layer for larger viewing and copying; no file reads or session changes.',
    sideStageTitle: 'Review Side Stage', sideStageOpen: 'Open stage', sideStageCopy: 'Copy', sideStageCopied: 'Copied', sideStageCopyFailed: 'Copy failed', sideStageClose: 'Close',
    lblCodexFlow: 'CodexFlow process rail', descCodexFlow: 'Shows done, running, or error rails from DSH-reported process state; never folds content or hijacks scrolling.',
    lblSidePanelVtabs: 'Vertical side-panel tabs', descSidePanelVtabs: 'Adds a vertical layout marker only when DSH exposes a right-sidebar tablist; off by default, with no tab takeover.',
    lblPromptHints: 'Prompt structure preview', descPromptHints: 'Builds a local goal/context/constraints/format checklist from the current draft; no rewrite or network request.',
    promptHintsTitle: 'Prompt structure check', promptHintsOpen: 'Check prompt structure', promptHintsCopy: 'Copy checklist', promptHintsCopied: 'Copied', promptHintsScaffold: 'Copy structure template', promptHintsScaffoldCopied: 'Template copied', promptHintsFollowups: 'Copy follow-up questions', promptHintsFollowupsCopied: 'Follow-ups copied', promptHintsCopyFailed: 'Copy failed', promptHintsClose: 'Close',
    promptHintGoal: 'State the goal or question to solve', promptHintContext: 'Add the relevant background, current state, or prior attempts', promptHintConstraints: 'State scope, limits, preferences, or things to avoid', promptHintFormat: 'Specify the expected format, order, or length', promptHintReproduction: 'Record reproduction steps or input', promptHintExpected: 'Describe the expected behavior', promptHintActual: 'Describe the actual behavior or error', promptHintMilestones: 'List phases, milestones, or delivery order', promptHintAcceptance: 'State acceptance criteria or definition of done', promptHintReady: 'Goal, context, constraints, and format look complete', promptHintsDraft: 'Current draft',
    promptHintsPreset: 'Template type', promptHintsPresetGeneral: 'General', promptHintsPresetDebug: 'Debug', promptHintsPresetPlanning: 'Planning',
    promptFollowupGoal: 'What result should this achieve?', promptFollowupContext: 'What background or current state is still missing?', promptFollowupConstraints: 'Which scope or limits should be explicit?', promptFollowupFormat: 'What output format and length are expected?', promptFollowupEdge: 'Which edge cases should be checked?', promptFollowupEvidence: 'What evidence will confirm completion?', promptFollowupNext: 'What is the next concrete action?',
    lblThemeGallery: 'Theme Gallery', descThemeGallery: 'Switch among built-in theme presets; no remote downloads or DLC auto-updates.',
    themeGalleryObsidian: 'Obsidian', themeGalleryObsidianDesc: 'Cool high contrast for long coding sessions', themeGalleryWarm: 'Warm', themeGalleryWarmDesc: 'Soft charcoal with reduced blue glare', themeGalleryCrystal: 'Crystal', themeGalleryCrystalDesc: 'Bright and clear for daytime review', themeGalleryMono: 'Mono', themeGalleryMonoDesc: 'Low-distraction monochrome surfaces',
    readingReturn: 'Return after a jump', readingReturnDesc: 'Remember one position in this session without locking scrolling.',
    outlineLoaded: 'Loaded questions', insertArtifactPath: 'Insert path', insertPathFailed: 'Set the insertion point or use Copy path.',
    ovEmpty: 'Nothing active in this session',
    ovOpenSubagentPanel: 'Open Subagents Panel',
    mpSectionModels: 'Models',
    mpSlotLabel: 'Prism Model Selector',
    mpSectionEffort: 'Reasoning Effort',
    mpFilterAll: 'All',
    mpSearchPlaceholder: 'Search models or providers…',
    mpSearchClear: 'Clear search',
    mpPeriodicGrid: 'Periodic model grid',
    mpSearchEmpty: 'No matching models',
    mpSearchShowAll: 'Search all providers',
    pulseChipTip: 'Open Context Vial & Session Telemetry',
    pulseSlotLabel: 'Prism Context & Session Telemetry',
    vialAriaLabel: 'Prism Shallow-Water Context Vial',
    mascotStage: 'Prism Pixel Mascots (drag freely)',
    pulseChipCache: 'Cache',
    pulseWindowTitle: 'Context Window',
    pulseUsed: 'used',
    pulseRemaining: 'left',
    pulseCompactShort: 'Compact',
    pulseSegSysShort: 'System',
    pulseSegMsgShort: 'Messages',
    pulseSegToolShort: 'Tools',
    pulseMetricSpeed: 'Speed',
    pulseMetricLatency: 'Latency',
    pulseMetricCache: 'Cache',
    pulseModelTime: 'LLM',
    pulseToolTime: 'Tool',
    pulseUsageTitle: 'Session Usage',
    pulseTabThis: 'Session',
    pulseTabAllShort: 'All',
    pulseBarCache: 'Cache Hit',
    pulseBarWindow: 'Window', pulseQuotaFiveHour: '5h quota', pulseQuotaWeekly: 'Weekly quota', pulseQuotaRemaining: 'left',
    pulseTabCurrent: 'Overview',
    pulseTabAll: 'All Sessions',
    pulseCompactTip: 'Insert /compact into an empty composer, or copy it if unavailable',
    pulseInserted: 'Inserted',
    pulseCopied: 'Copied',
    pulseModeVial: 'Vial',
    pulseModeBar: 'Bar',
    pulseSloshTip: 'Click vial or drag header to slosh',
    pulseVialUsage: 'Context ~{used} / {max}K',
    pulseRunning: 'Running',
    pulseIdle: 'Idle',
    pulsePaceOk: 'Healthy',
    pulsePaceWarn: 'Running Low',
    pulsePaceCrit: 'Compact Soon',
    pulseSegSystem: 'System & Rules',
    pulseSegMessages: 'Messages',
    pulseSegTools: 'Tool Output',
    pulseFreeWindow: 'Free window',
    pulseKpiBilled: 'Billed Tokens',
    pulseKpiCache: 'Cache Hit',
    pulseKpiSpeed: 'Turns & Speed',
    pulseKpiFree: 'Free Context',
    pulseIn: 'In',
    pulseOut: 'Out',
    pulseNoData: 'No usage yet',
    pulseCacheRead: 'Read',
    pulseCacheEmpty: 'No cache reads',
    pulseCacheAvg: 'Avg',
    pulseCacheLatest: 'Latest',
    pulseCacheToggleTip: 'Click to toggle between Session Average and Latest Turn cache hit rate',
    lblComposerDrafts: 'Cross-Restart Composer Drafts',
    descComposerDrafts: 'Auto-saves unsent input per session across switches & restarts, clearing immediately on send',
    lblContextGuard: 'Context High-Water /compact Guard',
    descContextGuard: 'Shows a subtle reminder pill at the selected context fill with one-click /compact insertion',
    lblContextGuardThreshold: 'Context reminder threshold',
    descContextGuardThreshold: 'Only changes the reminder. The amber capacity mark stays at 85%. Prism never sends /compact automatically.',
    pulseCapacityLimit: 'Capacity warning',
    pulseSharedLimit: 'Capacity warning and reminder',
    pulseReminder: 'Reminder',
    pulseReminderOff: 'Reminder off',
    lblTelemetryOrder: 'Telemetry card order',
    optTelemetryOrderSpeed: 'Speed first',
    optTelemetryOrderCache: 'Cache first',
    optTelemetryOrderLatency: 'Latency first',
    lblHideTelemetrySpeed: 'Hide speed card',
    lblHideTelemetryLatency: 'Hide latency card',
    lblHideTelemetryCache: 'Hide cache card',
    descHideTelemetry: 'Hides only the visual card; raw session metrics remain intact',
    cgWarnPrefix: 'Context at',
    cgWarnHint: 'Compact recommended',
    cgActionCompact: 'Insert /compact',
    lblMiddleAutoscroll: 'Middle-Click Smooth Autoscroll',
    descMiddleAutoscroll: 'Click to cruise or hold-and-drag with the middle mouse button to smoothly scroll long threads',
    lblStrictInputFocus: 'Strict Input Focus Guard',
    descStrictInputFocus: 'Blocks programmatic focus steals into the composer unless explicitly clicked or triggered via shortcut',
    lblBatterySaver: 'Low-Battery Power Saver',
    descBatterySaver: 'Automatically pauses foreground idle horizon breathing when unplugged <= 35% battery without altering saved config',
    lblCustomCss: 'Custom CSS Hot-Editor',
    descCustomCss: 'Write persistent personal CSS overrides applied live and removed losslessly when disabled',
    phCustomCss: '/* Enter custom CSS overrides here, e.g.:\nhtml[data-dsh-prism="on"] { --op-accent: #8AB4F8; }\n*/',
    btnApplyCustomCss: 'Apply Custom CSS',
    btnClearCustomCss: 'Clear Custom CSS',
    msgCustomCssSaved: 'Custom CSS applied and saved locally',
    msgCustomCssCleared: 'Custom CSS cleared',
    lblConflictMode: 'Coexistence Policy',
    descConflictMode: 'Auto-detects other themes, wallpapers, glass engines, pets & sliders across diverse DSH setups',
    optConflictSmart: 'Smart Coexist',
    optConflictHostFirst: 'Yield to Other Themes',
    optConflictPrismFirst: 'Prism First',
    cgSummaryPrefix: 'Detected',
    cgSummaryPlugins: 'sibling plugin(s)',
    cgSummaryWarns: 'potential conflict(s)',
    cgEmptyEnv: 'No overlapping visual or companion plugins detected — clean DSH environment.',
    cgBadgeOk: 'Harmonized',
    cgBadgeWarn: 'Overlap',
    cgStatusSynced: 'Running in safe coexistence mode',
    cgStatusThemeYielded: 'Global palette yielded to external theme; Prism interactive modules stay active',
    cgStatusCyreneHybrid: 'Prism leads optics while preserving Cyrene splash, brand, watermark & ♪ note (Ctrl+Alt+X freed)',
    cgStatusThemeOverlap: 'Another theme plugin also styles --dsw-* tokens (double blur auto-guarded)',
    cgStatusWallpaperYielded: 'External wallpaper plugin detected; Prism wallpaper is off (no overlap)',
    cgStatusWallpaperDup: 'Both external wallpaper and Prism wallpaper are enabled — disable one',
    cgStatusEffortYielded: 'Model effort slider & trigger tint auto-yielded',
    cgStatusPetYielded: 'Built-in pixel mascots auto-yielded to external pet plugin',
    cgStatusPetCoexist: 'External pet plugin active with zero overlap',
    cgStatusMotionCoexist: 'Scoped styles coexist cleanly with motion / anti-lag plugins',
    cgStatusWorkbenchCoexist: 'Integrated with native slots & sidebar auto-yield',
    cgFixUseExtTheme: 'Use External Theme',
    cgFixDisablePrismWp: 'Turn Off Prism Wallpaper',
    cgFixApplied: 'Compatibility fix applied',
    btnRescanEnv: 'Rescan Environment',
    btnCopyDiag: 'Copy Diagnostic JSON',
    msgEnvRescanned: 'Plugin environment rescanned',
    msgDiagCopied: 'Redacted diagnostics JSON copied to clipboard',
    pulseTurns: 'turns',
    pulseSteps: 'steps',
    pulseWindow: 'Window',
    pulseRangeAll: 'All',
    pulseRange30d: '30d',
    pulseRange7d: '7d',
    pulseRangeToday: 'Today',
    pulseFilterAll: 'All',
    pulseFilterModel: 'Model',
    pulseFilterProvider: 'Provider',
    pulseFilterStatus: 'Status',
    pulseFilterClear: 'Clear filters',
    pulseExportJson: 'Copy JSON session statistics',
    pulseCopyPrompt: 'Copy session statistics',
    pulseExportCsv: 'Copy CSV session statistics',
    pulseStatusRunning: 'Running',
    pulseStatusIdle: 'Idle',
    pulseGlobalSessions: 'Sessions',
    pulseGlobalTokens: 'Total Tokens',
    pulseGlobalOut: 'Total Output',
    pulseOfTotal: 'of total',
    pulseLocalNote: 'Local saved sessions',
    btnCodeCollapse: 'Collapse',
    btnCodeExpand: 'Expand',
    lblCornerStyle: 'Corner Geometry',
    descCornerStyle: 'Adjust global corner sharpness for cards, buttons, inputs, and menus',
    optCornerSharp: 'Sharp',
    optCornerBalanced: 'Balanced',
    optCornerSoft: 'Soft',
    lblChatFont: 'Interface Font',
    descChatFont: 'Sans-serif font stack for UI and conversation prose',
    optFontDefault: 'Host Default',
    optFontSystem: 'System Sans',
    optFontNoto: 'Noto Sans SC',
    optFontInter: 'Inter',
    optFontHarmony: 'HarmonyOS Sans',
    lblCodeFont: 'Code Font',
    descCodeFont: 'Monospace font stack for code blocks and inline code',
    optCodeJetbrains: 'JetBrains Mono',
    optCodeCascadia: 'Cascadia Code',
    optCodeSfmono: 'SF Mono',
    lblCodeLigatures: 'Code Ligatures',
    descCodeLigatures: 'Enable calt / liga programming ligatures in code blocks',
    lblCjkReading: 'CJK Reading Rhythm',
    descCjkReading: 'Slightly increase line height and letter spacing for prose comfort',
    lblLanguage: 'Panel Language',
    descLanguage: 'Display language for the Prism Optical control studio',
    optLangAuto: 'Auto',
    shortcutHint: 'Press a combination within 10 seconds. Global system shortcuts may not reach Prism.',
    dockSearch: 'Search settings', dockFind: 'Search settings · / Find · 1–6 Tabs', dockNoHits: 'No match. Try cache or shortcut.',
    dockPlace: 'Panel placement', dockCenter: 'Center', dockRight: 'Right', dockSize: 'Drag to resize, or use the left and right arrows',
    dockFallback: 'Centered temporarily: limited space or an open sidebar.', dockUndo: 'Undo shortcut',
    shortcutTimeout: 'No shortcut received. Previous setting kept.', shortcutHost: 'Ctrl+Alt+O may conflict with Open Locally in DSH. Check host shortcuts.',
    shortcutInvalid: 'Use a valid combination that does not conflict with the active theme.',
    shortcutPanelLabel: 'Studio panel shortcut',
    shortcutToggleLabel: 'Theme toggle shortcut',
    shortcutRecorderHint: 'Include Ctrl, Alt, Shift, or Meta; press Esc to cancel.',
    shortcutPress: 'Press a shortcut…',
    shortcutSaved: 'Shortcut saved',
    shortcutCancelled: 'Shortcut capture cancelled',
    shortcutConflict: 'The two actions cannot share one shortcut',
    shortcutReset: 'Restore default',
    shortcutResetDone: 'Default shortcut restored',
    shortcutUnset: 'Not set',
    dockTabAppearance: 'Appearance',
    dockTabWallpaper: 'Wallpaper',
    dockTabMotion: 'Motion & FX',
    dockTabWorkbench: 'Workbench',
    dockTabCompanions: 'Telemetry',
    dockTabSystem: 'System',
    dockSpecimenTitle: 'Live Optical Specimen',
    dockSpecimenUser: 'Refactor this module with clean optical restraint.',
    dockSpecimenReply: 'Done — streamlined with crisp hierarchy and zero clutter.',
    lblNativeSkin: 'Full-Site Native Optical Skin (Ch29)',
    descNativeSkin: 'Applies restrained obsidian optics and subtle micro-motion to sidebar rows, thinking blocks, tool cards, approval cards, and code blocks',
    lblWallpaperMica: '5-Zone Wallpaper Mica Auto-Tint',
    descWallpaperMica: 'Samples the active wallpaper to harmonize sidebar, composer, and bottom capsule tones automatically',
    btnWallpaperAdmire: 'Admire Mode',
    btnWallpaperExitAdmire: 'Exit Admire',
    wpGalleryTitle: 'Saved Wallpaper Library',
    wpGalleryEmpty: 'No saved wallpapers yet — choose an image or video above to add to your library',
    wpCleanup: 'Clean orphaned media', wpCleanupDone: 'Cleaned {n} orphaned media item(s)',
    wpPin: 'Pin wallpaper',
    wpUnpin: 'Unpin wallpaper',
    wpMoveUp: 'Move wallpaper up',
    wpMoveDown: 'Move wallpaper down',
    wpDelete: 'Delete wallpaper',
    wpSelect: 'Select wallpaper',
    wpToggleSelect: 'Select or deselect wallpaper',
    wpSelectAll: 'Select all wallpapers',
    wpClearSelection: 'Clear selection',
    wpDeleteSelected: 'Delete selected wallpapers',
    wpDeleteSelectedConfirm: 'Delete the selected {n} wallpapers?',
    wpDeleteSelectedDone: 'Deleted {n} selected wallpaper(s)',
    wpAdmireHint: 'Press ESC or click anywhere to exit Wallpaper Admire Mode',
    lblCapsuleSkin: 'Bottom Telemetry Capsule & Speed Curve',
    descCapsuleSkin: 'Styles the bottom composer dock as a smoked-glass optical capsule and adds a live TPS sparkline + TTFT breakdown inside the Vial popover',
    pulseSpeedTitle: 'Throughput & Latency',
    pulseSpeedLatest: 'Latest',
    pulseSpeedAvg5: '5-Step Avg',
    pulseSpeedTtft: 'TTFT',
    pulseSpeedLlm: 'LLM / Tool',
    lblContextTools: 'Annotation Basket, Context Menu & Share Card',
    descContextTools: 'Highlight assistant text to collect numbered revision notes or quick-quote; right-click messages to copy, annotate, or export a HiDPI PNG Share Card (Shift+Right-Click for stock menu)',
    annAddNote: 'Annotate',
    annQuickQuote: 'Quick Quote',
    annShareCard: 'Share Card',
    annCopyText: 'Copy Selection',
    annCopyCode: 'Copy Code Block',
    annCopyTurn: 'Copy Full Message',
    annNotePlaceholder: 'Add revision note (Enter to add, Esc to cancel)…',
    annConfirm: 'Add',
    annBasketTitle: 'annotations',
    annFillComposer: 'Fill Composer',
    annCopyFailed: 'Copy failed — retry',
    annClearAll: 'Clear',
    annPromptHeader: 'Please revise according to these {n} annotations:',
    annFilledToast: 'Annotations inserted into composer',
    shareTitle: 'Share Card Exporter',
    shareThemeObsidian: 'Obsidian',
    shareThemeWarm: 'Alabaster',
    shareThemePorcelain: 'Porcelain',
    shareCopyPng: 'Copy PNG',
    shareDownloadPng: 'Download PNG',
    shareCopied: 'HiDPI PNG copied to clipboard',
    shareDownloaded: 'Downloading share card PNG',
    shareCopyErr: 'Clipboard unavailable — use Download PNG instead',
    phaseNotice: 'Preview build (Prism Dock v3 + Ch29 full-site skin + Wallpaper Mica/Library + Annotation Basket/Share Card + Speed Sparkline & WebGL2 Vial).',
    aboutText: 'Independent community port (GPL-3.0-only) derived from RMvdesi/obsidian-prism and upstream contributors. Not affiliated with or endorsed by RMvdesi, DeepSeek, or Google LLC.',
  }),
})

function resolveLocale(setting = 'auto') {
  if (setting === 'zh-CN' || setting === 'en') return setting
  try {
    const lang = (typeof document !== 'undefined' && document.documentElement?.lang)
      || (typeof navigator !== 'undefined' && navigator.language)
      || 'zh-CN'
    return /^zh/i.test(lang) ? 'zh-CN' : 'en'
  } catch {
    return 'zh-CN'
  }
}

function createTranslator(setting = 'auto') {
  const locale = resolveLocale(setting)
  const dict = MESSAGES[locale] || MESSAGES['zh-CN']
  return {
    locale,
    t(key) {
      return Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : key
    },
  }
}

    // === src/client/state.js ===
/**
 * Reactive preference store + `<html>` data-attribute synchronization.
 * Respects `?prism=off` URL escape hatch and exposes clean teardown.
 */

const HTML_ATTRS = [
  'data-dsh-prism',
  'data-dsh-prism-boot',
  'data-dsh-prism-palette',
  'data-dsh-prism-light',
  'data-dsh-prism-accent',
  'data-dsh-prism-corners',
  'data-dsh-prism-chat-font',
  'data-dsh-prism-code-font',
  'data-dsh-prism-ligatures',
  'data-dsh-prism-glass',
  'data-dsh-prism-native-skin',
  'data-dsh-prism-bubble',
  'data-dsh-prism-battery-saver',
  'data-dsh-prism-cjk',
  'data-dsh-prism-motion',
  'data-dsh-prism-ripple',
  'data-dsh-prism-rim',
  'data-dsh-prism-caret',
  'data-dsh-prism-spring',
  'data-dsh-prism-wallpaper',
  'data-dsh-prism-wallpaper-mica',
  'data-dsh-prism-admire',
  'data-dsh-prism-mascot',
  'data-dsh-prism-vial',
  'data-dsh-prism-capsule',
  'data-dsh-prism-stream-fade',
  'data-dsh-prism-code-fold',
  'data-dsh-prism-studio-composer',
  'data-dsh-prism-context-tools',
  'data-dsh-prism-model-picker',
  'data-dsh-prism-overview',
  'data-dsh-prism-conflict-mode',
  'data-dsh-prism-ext-theme',
  'data-dsh-prism-ext-theme-yield',
  'data-dsh-prism-ext-glass',
  'data-dsh-prism-ext-wallpaper',
  'data-dsh-prism-chrome',
]

function isForceDisabledByUrl() {
  try {
    return typeof location !== 'undefined' && /([?&])prism=off(&|$)/.test(location.search)
  } catch {
    return false
  }
}

function loadStoredConfig() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    if (!raw) return { ...DEFAULT_CONFIG }
    return normalizeConfig(JSON.parse(raw))
  } catch {
    return { ...DEFAULT_CONFIG }
  }
}

function saveStoredConfig(cfg) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg))
    }
  } catch {
    // Storage quota or private mode: keep live state in memory.
  }
}

function syncHtmlAttributes(cfg) {
  const root = document.documentElement
  if (!root) return
  root.removeAttribute('data-dsh-prism-boot')
  const active = Boolean(cfg.enabled) && !isForceDisabledByUrl()
  root.setAttribute('data-dsh-prism', active ? 'on' : 'off')
  if (!active) return
  root.setAttribute('data-dsh-prism-palette', cfg.palette)
  root.setAttribute('data-dsh-prism-light', cfg.lightPreset)
  root.setAttribute('data-dsh-prism-accent', cfg.accentTone)
  root.setAttribute('data-dsh-prism-corners', cfg.cornerStyle)
  root.setAttribute('data-dsh-prism-chat-font', cfg.chatFont)
  root.setAttribute('data-dsh-prism-code-font', cfg.codeFont)
  root.setAttribute('data-dsh-prism-ligatures', cfg.codeLigatures ? '1' : '0')
  root.setAttribute('data-dsh-prism-glass', cfg.glassSurfaces ? '1' : '0')
  root.setAttribute('data-dsh-prism-native-skin', cfg.nativeSkin !== false ? '1' : '0')
  root.setAttribute('data-dsh-prism-bubble', cfg.bubbleStyle || 'classic')
  root.setAttribute('data-dsh-prism-cjk', cfg.cjkReading ? '1' : '0')
  root.setAttribute('data-dsh-prism-motion', cfg.motionLevel)
  root.setAttribute('data-dsh-prism-ripple', cfg.rippleMode)
  root.setAttribute('data-dsh-prism-rim', cfg.prismRim ? '1' : '0')
  root.setAttribute('data-dsh-prism-caret', cfg.smoothCaret ? '1' : '0')
  root.setAttribute('data-dsh-prism-spring', cfg.springMotion ? '1' : '0')
  root.setAttribute('data-dsh-prism-mascot', cfg.mascot)
  root.setAttribute('data-dsh-prism-vial', cfg.vialEnabled ? '1' : '0')
  root.setAttribute('data-dsh-prism-capsule', cfg.capsuleSkin !== false ? '1' : '0')
  root.setAttribute('data-dsh-prism-stream-fade', cfg.streamFade ? '1' : '0')
  root.setAttribute('data-dsh-prism-code-fold', cfg.codeFold ? '1' : '0')
  root.setAttribute('data-dsh-prism-studio-composer', cfg.studioComposer ? '1' : '0')
  root.setAttribute('data-dsh-prism-context-tools', cfg.contextTools !== false ? '1' : '0')
  root.setAttribute('data-dsh-prism-model-picker', cfg.unifiedModelPicker ? '1' : '0')
  root.setAttribute('data-dsh-prism-overview', cfg.overviewCardMode || 'auto')
  root.setAttribute('data-dsh-prism-conflict-mode', cfg.conflictMode || 'smart')
  root.setAttribute('data-dsh-prism-chrome', cfg.chromeMatch)
}

function clearHtmlAttributes() {
  const root = document.documentElement
  if (!root) return
  for (const attr of HTML_ATTRS) {
    root.removeAttribute(attr)
  }
}

function createPrismStore() {
  let state = loadStoredConfig()
  const listeners = new Set()

  const get = () => state

  const notify = () => {
    for (const fn of listeners) {
      try {
        fn(state)
      } catch {
        // Isolate subscriber errors.
      }
    }
  }

  const update = (patch) => {
    const next = normalizeConfig({ ...state, ...(patch || {}) })
    state = next
    saveStoredConfig(state)
    syncHtmlAttributes(state)
    notify()
    return state
  }

  const replace = (fullConfig) => {
    state = normalizeConfig(fullConfig)
    saveStoredConfig(state)
    syncHtmlAttributes(state)
    notify()
    return state
  }

  const reset = () => replace(DEFAULT_CONFIG)

  const subscribe = (fn) => {
    listeners.add(fn)
    return () => listeners.delete(fn)
  }

  return { get, update, replace, reset, subscribe }
}

    // === src/client/features/motion-engine.js ===
/**
 * Phase 2 — 4-Tier Damped-Spring Choreography Engine
 *
 * Analytical damped harmonic oscillator solver + WAAPI spring driver adapted
 * for DeepSeek Harness from Obsidian Prism's `motion-engine.js` (GPL-3.0-only,
 * 2026-12-04). Computes CSS `linear(...)` spring curves with LRU caching and
 * applies subtle delegated tactile press/rebound choreography to controls.
 */

const SPRING_PRESETS = Object.freeze({
  snappy: Object.freeze({ stiffness: 420, damping: 30, mass: 0.9 }),
  bouncy: Object.freeze({ stiffness: 380, damping: 20, mass: 1.0 }),
  default: Object.freeze({ stiffness: 380, damping: 26, mass: 1.0 }),
  gentle: Object.freeze({ stiffness: 260, damping: 26, mass: 1.05 }),
  micro: Object.freeze({ stiffness: 440, damping: 24, mass: 0.85 }),
  indicator: Object.freeze({ stiffness: 430, damping: 32, mass: 0.9 }),
})

const SPRING_CACHE = new Map()
const FALLBACK_BEZIER = 'cubic-bezier(0.22, 1.25, 0.36, 1)'

function clampNum(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v))
}

function springLinear(opts = {}) {
  const preset = typeof opts === 'string'
    ? SPRING_PRESETS[opts]
    : (opts && opts.preset ? SPRING_PRESETS[opts.preset] : null)
  const k = clampNum(Number((opts && opts.stiffness) ?? (preset && preset.stiffness) ?? 380), 20, 3000)
  const c = clampNum(Number((opts && opts.damping) ?? (preset && preset.damping) ?? 26), 1, 400)
  const m = clampNum(Number((opts && opts.mass) ?? (preset && preset.mass) ?? 1), 0.05, 20)
  const v0 = clampNum(Number((opts && opts.velocity) ?? 0), -50, 50)
  const n = Math.round(clampNum(Number((opts && opts.sampleCount) ?? 36), 12, 96))

  const key = `${k}|${c}|${m}|${v0}|${n}`
  if (SPRING_CACHE.has(key)) return SPRING_CACHE.get(key)

  const w0 = Math.sqrt(k / m)
  const zeta = c / (2 * Math.sqrt(k * m))
  let pos
  let vel
  if (zeta < 1 - 1e-5) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta)
    const b = (v0 - zeta * w0) / wd
    pos = (t) => (t <= 0 ? 0 : 1 + Math.exp(-zeta * w0 * t) * (-Math.cos(wd * t) + b * Math.sin(wd * t)))
    vel = (t) => {
      if (t <= 0) return v0
      const cv = Math.cos(wd * t)
      const sv = Math.sin(wd * t)
      return Math.exp(-zeta * w0 * t) * (-zeta * w0 * (-cv + b * sv) + wd * sv + b * wd * cv)
    }
  } else if (zeta > 1 + 1e-5) {
    const g = w0 * Math.sqrt(zeta * zeta - 1)
    const r1 = -zeta * w0 + g
    const r2 = -zeta * w0 - g
    const c1 = (v0 + r2) / (2 * g)
    const c2 = -1 - c1
    pos = (t) => (t <= 0 ? 0 : 1 + c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t))
    vel = (t) => (t <= 0 ? v0 : c1 * r1 * Math.exp(r1 * t) + c2 * r2 * Math.exp(r2 * t))
  } else {
    const b = v0 - w0
    pos = (t) => (t <= 0 ? 0 : 1 + Math.exp(-w0 * t) * (-1 + b * t))
    vel = (t) => (t <= 0 ? v0 : Math.exp(-w0 * t) * (-w0 * (-1 + b * t) + b))
  }

  const dt = 1 / 240
  let endT = 0.08
  for (let t = dt; t <= 3.0; t += dt) {
    if (Math.abs(1 - pos(t)) > 0.001 || Math.abs(vel(t)) > 0.001) endT = t
  }
  const sec = clampNum(endT + dt, 0.08, 3.0)
  const samples = new Array(n)
  samples[0] = 0
  for (let i = 1; i < n - 1; i++) {
    samples[i] = Number(pos((i / (n - 1)) * sec).toFixed(4))
  }
  samples[n - 1] = 1

  const result = Object.freeze({
    easing: `linear(${samples.join(', ')})`,
    durationMs: Math.round(sec * 1000),
    samples: Object.freeze(samples),
  })
  if (SPRING_CACHE.size >= 64) SPRING_CACHE.delete(SPRING_CACHE.keys().next().value)
  SPRING_CACHE.set(key, result)
  return result
}

function supportsCssLinear() {
  try {
    return Boolean(typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timing-function', 'linear(0, 1)'))
  } catch {
    return false
  }
}

function createSpringChoreography(store) {
  const activeAnims = new WeakMap()

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const activeTier = () => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.springMotion || cfg.motionLevel === 'off' || reducedMotion()) return 'off'
    return cfg.motionLevel
  }

  const spring = (el, keyframes, opts = {}) => {
    const tier = activeTier()
    if (!el || typeof el.animate !== 'function' || tier === 'off') return null
    const prev = activeAnims.get(el)
    if (prev) {
      try { prev.cancel() } catch { /* ignore */ }
    }
    const solved = tier === 'subtle' ? null : springLinear(opts)
    const duration = tier === 'subtle' ? 120 : (opts.durationMs || solved.durationMs)
    const easing = tier === 'subtle' ? 'ease-out' : (supportsCssLinear() ? solved.easing : FALLBACK_BEZIER)
    try {
      const anim = el.animate(keyframes, { duration, easing, fill: opts.fill || 'none' })
      activeAnims.set(el, anim)
      return anim
    } catch {
      return null
    }
  }

  if (typeof document === 'undefined') {
    return { spring, springLinear, dispose() {} }
  }

  let pressedEl = null

  const findControl = (target) => {
    if (!target || typeof target.closest !== 'function') return null
    const ctl = target.closest('button, [role="button"], [role="tab"]')
    if (!ctl || ctl.disabled || ctl.getAttribute('aria-disabled') === 'true') return null
    if (ctl.hasAttribute('data-dsh-motion-pop')) return null
    // Avoid scaling CSS-anchored popover triggers or menu items, where transient transform/scale
    // layers can jitter portaled anchor positioning in DSH 0.3.0+.
    const hasPopup = ctl.getAttribute('aria-haspopup')
    if (hasPopup === 'menu' || hasPopup === 'dialog') return null
    if (ctl.closest('[role="menu"], [data-model-menu], [data-op-mp-panel="1"], [role="slider"]')) return null
    return ctl
  }

  const onPointerDown = (ev) => {
    if (ev.button !== 0 || activeTier() === 'off') return
    const ctl = findControl(ev.target)
    if (!ctl) return
    pressedEl = ctl
    spring(ctl, [{ scale: '1' }, { scale: '0.965' }], { preset: 'micro', durationMs: 95, fill: 'none' })
  }

  const releasePressed = () => {
    if (!pressedEl) return
    const ctl = pressedEl
    pressedEl = null
    if (activeTier() === 'off') return
    spring(ctl, [{ scale: '0.965' }, { scale: '1' }], { preset: 'snappy' })
  }

  document.addEventListener('pointerdown', onPointerDown, { passive: true })
  document.addEventListener('pointerup', releasePressed, { passive: true })
  document.addEventListener('pointercancel', releasePressed, { passive: true })

  return {
    spring,
    springLinear,
    dispose() {
      pressedEl = null
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('pointerup', releasePressed)
      document.removeEventListener('pointercancel', releasePressed)
    },
  }
}

    // === src/client/features/matrix-ripple.js ===
/**
 * Phase 2 — High-Efficiency Character Matrix Ripple Canvas (`#dsh-prism-ripple`)
 *
 * Wave P3 optimized for DeepSeek Harness (v1.0.1, GPL-3.0-only):
 * - Off by default (`rippleMode: 'off'`) for 0% baseline CPU/GPU cost.
 * - Sparse 24x30 grid at dpr=1, batched base fillStyle, click-only ripple
 *   excitation (no pointermove storm), 30fps cap, and automatic 0fps idle sleep.
 */

const RIPPLE_CANVAS_ID = 'dsh-prism-ripple'
const RIPPLE_DIGITS = '0123456789'
const RIPPLE_LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
const RIPPLE_GLYPHS = RIPPLE_DIGITS + RIPPLE_LETTERS

const RIPPLE_SPECTRA_DARK = Object.freeze({
  default: [[66, 133, 244], [155, 114, 203], [234, 67, 53], [251, 188, 4]],
  warm: [[148, 74, 52], [217, 119, 87], [238, 155, 122], [246, 189, 96]],
  cobalt: [[27, 73, 178], [49, 134, 255], [92, 198, 252], [140, 224, 255]],
  iris: [[91, 33, 182], [139, 92, 246], [165, 138, 248], [221, 214, 254]],
  amber: [[146, 64, 14], [217, 119, 6], [242, 184, 75], [253, 230, 138]],
  mono: [[100, 116, 139], [148, 163, 184], [203, 213, 225], [241, 245, 249]],
})

const RIPPLE_SPECTRA_LIGHT = Object.freeze({
  default: [[37, 99, 235], [124, 58, 237], [234, 67, 53], [217, 119, 6]],
  warm: [[154, 52, 18], [194, 89, 52], [217, 119, 87], [217, 119, 6]],
  cobalt: [[29, 78, 216], [37, 99, 235], [2, 132, 199], [56, 189, 248]],
  iris: [[76, 29, 149], [109, 40, 217], [124, 58, 237], [147, 51, 234]],
  amber: [[120, 53, 15], [180, 83, 9], [217, 119, 6], [234, 88, 12]],
  mono: [[30, 41, 59], [51, 65, 85], [71, 85, 105], [100, 116, 139]],
})

const RIPPLE_INTENSITY_SCALE = Object.freeze({
  off: 0,
  subtle: 0.45,
  medium: 0.72,
  full: 1.0,
})

function rippleHash(a, b) {
  let h = (a * 374761393 + b * 668265263) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function rippleNoise(x, y) {
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const fx = x - x0
  const fy = y - y0
  const sx = fx * fx * (3 - 2 * fx)
  const sy = fy * fy * (3 - 2 * fy)
  const top = rippleHash(x0, y0) + (rippleHash(x0 + 1, y0) - rippleHash(x0, y0)) * sx
  const bot = rippleHash(x0, y0 + 1) + (rippleHash(x0 + 1, y0 + 1) - rippleHash(x0, y0 + 1)) * sx
  return top + (bot - top) * sy
}

function rippleGlyphAt(col, row, tick) {
  const isDigit = rippleHash(col * 7 + tick * 13, row * 11 + tick * 3) < 0.3
  const pick = rippleHash(col * 131 + tick, row * 197 + tick * 7)
  const idx = isDigit
    ? Math.floor(pick * RIPPLE_DIGITS.length)
    : RIPPLE_DIGITS.length + Math.floor(pick * RIPPLE_LETTERS.length)
  return RIPPLE_GLYPHS.charAt(idx)
}

function rippleSpectrumColor(t, dark, key) {
  const bank = dark ? RIPPLE_SPECTRA_DARK : RIPPLE_SPECTRA_LIGHT
  const stops = bank[key] || bank.default
  const wrapped = t - Math.floor(t)
  const scaled = wrapped * 4
  const i = Math.min(3, Math.floor(scaled))
  const f = scaled - i
  const a = stops[i]
  const b = stops[(i + 1) & 3]
  return `${Math.round(a[0] + (b[0] - a[0]) * f)},${Math.round(a[1] + (b[1] - a[1]) * f)},${Math.round(a[2] + (b[2] - a[2]) * f)}`
}

function createMatrixRippleController(store) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {} }
  }

  let canvas = null
  let ctx = null
  let cols = 0
  let rows = 0
  let width = 0
  let height = 0
  let curH = null
  let prevH = null
  let nextH = null
  let mask = null
  let baseGlyphs = null
  let rafId = 0
  let lastFrameAt = 0
  let glyphTick = 0
  let hasEnergy = false
  let destroyed = false
  let blurred = false

  const CELL_W = 24
  const CELL_H = 30

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const isDark = () => Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme'))

  const toneKeyOf = (cfg, dark) => {
    if (cfg.accentTone && cfg.accentTone !== 'follow') return cfg.accentTone
    if (cfg.palette === 'warm' || (!dark && cfg.palette === 'obsidian' && cfg.lightPreset === 'alabaster')) return 'warm'
    return 'default'
  }

  const batterySaverActive = () => document.documentElement?.getAttribute('data-dsh-prism-battery-saver') === '1'

  const isEnabled = () => {
    const cfg = store.get()
    if (!cfg.enabled || batterySaverActive()) return false
    if (cfg.motionLevel === 'off' || cfg.rippleMode === 'off') return false
    if (cfg.ambientIntensity === '0') return false
    if (document.documentElement && document.documentElement.getAttribute('data-dsh-prism-wallpaper') === 'on') return false
    if (reducedMotion()) return false
    return true
  }

  const ambientScale = () => {
    const cfg = store.get()
    const amb = (Number(cfg.ambientIntensity) || 0) / 100
    const modeScale = RIPPLE_INTENSITY_SCALE[cfg.rippleMode] || 0
    const tierScale = cfg.motionLevel === 'subtle' ? 0.55 : cfg.motionLevel === 'standard' ? 0.82 : 1
    return amb * modeScale * tierScale
  }

  const ensureCanvas = () => {
    if (canvas && canvas.isConnected) return Boolean(ctx)
    const existing = document.getElementById(RIPPLE_CANVAS_ID)
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
    canvas = document.createElement('canvas')
    canvas.id = RIPPLE_CANVAS_ID
    canvas.setAttribute('aria-hidden', 'true')
    document.body.appendChild(canvas)
    ctx = canvas.getContext ? canvas.getContext('2d', { alpha: true }) : null
    return Boolean(ctx)
  }

  const resize = () => {
    if (!canvas || !ctx) return
    width = Math.max(1, window.innerWidth || 1024)
    height = Math.max(1, window.innerHeight || 768)
    // dpr=1 keeps background glyph canvas fill-rate 4x lighter on HiDPI screens
    canvas.width = width
    canvas.height = height
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`

    const nextCols = Math.max(4, Math.ceil(width / CELL_W))
    const nextRows = Math.max(4, Math.ceil(height / CELL_H))
    if (nextCols !== cols || nextRows !== rows) {
      cols = nextCols
      rows = nextRows
      const len = cols * rows
      curH = new Float32Array(len)
      prevH = new Float32Array(len)
      nextH = new Float32Array(len)
      mask = new Float32Array(len)
      baseGlyphs = new Array(len)
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c
          const cloud = rippleNoise((c * CELL_W) / 130, (r * CELL_H) / 130)
          const edgeX = Math.min(c / 3, (cols - 1 - c) / 3, 1)
          const edgeY = Math.min(r / 2, (rows - 1 - r) / 2, 1)
          mask[i] = cloud > 0.36 ? (0.3 + 0.7 * cloud) * Math.min(edgeX, edgeY) : 0
          baseGlyphs[i] = rippleGlyphAt(c, r, 0)
        }
      }
    }
  }

  const injectPulse = (clientX, clientY, amplitude) => {
    if (!curH || cols < 4 || rows < 4) return
    const cx = clientX / CELL_W
    const cy = clientY / CELL_H
    const rad = 2.4
    const c0 = Math.max(1, Math.floor(cx - rad))
    const c1 = Math.min(cols - 2, Math.ceil(cx + rad))
    const r0 = Math.max(1, Math.floor(cy - rad))
    const r1 = Math.min(rows - 2, Math.ceil(cy + rad))
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const dx = c - cx
        const dy = r - cy
        const d2 = dx * dx + dy * dy
        if (d2 <= rad * rad) {
          const idx = r * cols + c
          curH[idx] = Math.max(-1.4, Math.min(1.4, curH[idx] + amplitude * Math.exp(-d2 / 2.2)))
        }
      }
    }
    hasEnergy = true
    scheduleFrame()
  }

  const stepWave = () => {
    if (!curH || !prevH || !nextH) return 0
    let maxAbs = 0
    const damping = 0.92
    const spread = 0.22
    for (let r = 1; r < rows - 1; r++) {
      const rowOff = r * cols
      for (let c = 1; c < cols - 1; c++) {
        const i = rowOff + c
        const lap = curH[i - 1] + curH[i + 1] + curH[i - cols] + curH[i + cols] - 4 * curH[i]
        const val = (2 * curH[i] - prevH[i] + spread * lap) * damping
        nextH[i] = val
        const a = val < 0 ? -val : val
        if (a > maxAbs) maxAbs = a
      }
    }
    const tmp = prevH
    prevH = curH
    curH = nextH
    nextH = tmp
    return maxAbs
  }

  const drawFrame = () => {
    if (!ctx || !canvas || !curH || !mask || !baseGlyphs) return
    const cfg = store.get()
    const scale = ambientScale()
    ctx.clearRect(0, 0, width, height)
    if (scale <= 0.001) return

    const dark = isDark()
    const toneKey = toneKeyOf(cfg, dark)
    const baseRgb = dark
      ? (cfg.palette === 'warm' ? '180,174,162' : '146,148,156')
      : (cfg.palette === 'warm' || cfg.lightPreset === 'alabaster' ? '102,92,78' : '85,102,130')
    const baseAlpha = ((dark ? 0.095 : 0.105) * scale).toFixed(3)

    ctx.font = '10px Consolas, ui-monospace, monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    // Pass 1: single batched fillStyle for all quiescent glyphs (1 state change total)
    ctx.fillStyle = `rgba(${baseRgb},${baseAlpha})`
    for (let r = 0; r < rows; r++) {
      const y = r * CELL_H + CELL_H * 0.5
      const rowOff = r * cols
      for (let c = 0; c < cols; c++) {
        const i = rowOff + c
        if (mask[i] <= 0) continue
        const w = curH[i]
        if (w > 0.035 || w < -0.035) continue
        ctx.fillText(baseGlyphs[i], c * CELL_W + CELL_W * 0.5, y)
      }
    }

    // Pass 2: only active wave-excited glyphs get spectral tinting
    if (!hasEnergy) return
    glyphTick = (glyphTick + 1) & 255
    for (let r = 0; r < rows; r++) {
      const y = r * CELL_H + CELL_H * 0.5
      const rowOff = r * cols
      for (let c = 0; c < cols; c++) {
        const i = rowOff + c
        const m = mask[i]
        if (m <= 0) continue
        const w = curH[i]
        const mag = w < 0 ? -w : w
        if (mag <= 0.035) continue
        const boost = Math.min(1, mag * 2.1)
        const specRgb = rippleSpectrumColor(0.2 + (c / cols) * 0.5 + w * 0.4, dark, toneKey)
        const alpha = Math.min(0.62, (0.1 + boost * 0.48 * scale) * m)
        ctx.fillStyle = `rgba(${specRgb},${alpha.toFixed(2)})`
        ctx.fillText(rippleGlyphAt(c, r, glyphTick), c * CELL_W + CELL_W * 0.5, y)
      }
    }
  }

  const cancelFrame = () => {
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    rafId = 0
  }

  const frame = (now) => {
    rafId = 0
    if (destroyed || document.hidden || blurred || !isEnabled()) return
    if (now - lastFrameAt < 33) {
      rafId = requestAnimationFrame(frame)
      return
    }
    lastFrameAt = now
    const maxAmp = hasEnergy ? stepWave() : 0
    drawFrame()
    if (maxAmp > 0.008) {
      rafId = requestAnimationFrame(frame)
    } else {
      hasEnergy = false
      drawFrame()
    }
  }

  const scheduleFrame = () => {
    if (destroyed || rafId || document.hidden || blurred || !isEnabled()) return
    if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(frame)
  }

  const syncState = () => {
    if (destroyed) return
    if (!isEnabled()) {
      cancelFrame()
      if (canvas) {
        canvas.style.display = 'none'
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
      return
    }
    if (!ensureCanvas()) return
    canvas.style.display = 'block'
    resize()
    drawFrame()
  }

  // Click-only excitation: zero CPU work during normal mouse movement
  const onPointerDown = (ev) => {
    if (!isEnabled() || document.hidden || blurred) return
    injectPulse(ev.clientX, ev.clientY, 1.1)
  }

  let resizeTimer = 0
  const onResize = () => {
    if (!isEnabled()) return
    if (resizeTimer) clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => {
      resize()
      drawFrame()
    }, 180)
  }

  const onVis = () => {
    if (document.hidden) cancelFrame()
    else if (hasEnergy) scheduleFrame()
  }
  const onBlur = () => { blurred = true; cancelFrame() }
  const onFocus = () => { blurred = false; if (hasEnergy) scheduleFrame() }
  const onBatterySaver = () => syncState()

  document.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  window.addEventListener('dsh-prism-battery-saver-change', onBatterySaver)

  const unsub = store.subscribe(syncState)
  syncState()

  return {
    sync: syncState,
    dispose() {
      destroyed = true
      cancelFrame()
      if (resizeTimer) clearTimeout(resizeTimer)
      unsub()
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('dsh-prism-battery-saver-change', onBatterySaver)
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas)
      canvas = null
      ctx = null
      curH = prevH = nextH = mask = baseGlyphs = null
    },
  }
}

    // === src/client/features/prism-rim.js ===
/**
 * Phase 2 — Wave P3 Zero-Thrash Pointer-Proximity Prism Rim (`#dsh-prism-rim-overlay`)
 *
 * Optimized for DeepSeek Harness (v1.0.1, GPL-3.0-only):
 * - Persistent dpr=1 viewport canvas (never thrashes GPU texture with width=0).
 * - Targets strictly DSH composer (`[class*="_seat"]`) + open menus/dialogs (<= 6 boxes).
 * - Rects cached for 1800ms and refreshed off hot path on debounced scroll/resize.
 */

const RIM_OVERLAY_ID = 'dsh-prism-rim-overlay'

const RIM_PALETTES = Object.freeze({
  default: Object.freeze({
    dark: [[0, 'rgba(255,255,255,0.90)'], [0.26, '#4285F4'], [0.54, '#9B72CB'], [0.80, '#EA4335'], [1, 'rgba(251,188,4,0)']],
    light: [[0, '#2563EB'], [0.35, '#7C3AED'], [0.70, '#EA4335'], [1, 'rgba(217,119,6,0)']],
  }),
  warm: Object.freeze({
    dark: [[0, 'rgba(255,246,238,0.88)'], [0.30, '#F6BD60'], [0.62, '#D97757'], [1, 'rgba(217,119,87,0)']],
    light: [[0, '#9A3412'], [0.38, '#C25934'], [0.74, '#D97757'], [1, 'rgba(217,119,6,0)']],
  }),
  cobalt: Object.freeze({
    dark: [[0, 'rgba(240,249,255,0.90)'], [0.30, '#7CE2FF'], [0.65, '#4285F4'], [1, 'rgba(27,73,178,0)']],
    light: [[0, '#1D4ED8'], [0.40, '#2563EB'], [0.75, '#0284C7'], [1, 'rgba(56,189,248,0)']],
  }),
  iris: Object.freeze({
    dark: [[0, 'rgba(245,243,255,0.90)'], [0.30, '#DDD6FE'], [0.65, '#A58AF8'], [1, 'rgba(109,40,217,0)']],
    light: [[0, '#5B21B6'], [0.40, '#7C3AED'], [0.75, '#8B5CF6'], [1, 'rgba(168,85,247,0)']],
  }),
  amber: Object.freeze({
    dark: [[0, 'rgba(255,251,235,0.90)'], [0.30, '#FDE68A'], [0.65, '#F2B84B'], [1, 'rgba(217,119,6,0)']],
    light: [[0, '#92400E'], [0.40, '#B45309'], [0.75, '#D97706'], [1, 'rgba(245,158,11,0)']],
  }),
  mono: Object.freeze({
    dark: [[0, 'rgba(248,250,252,0.85)'], [0.35, '#E2E8F0'], [0.70, '#94A3B8'], [1, 'rgba(100,116,139,0)']],
    light: [[0, '#1E293B'], [0.40, '#334155'], [0.75, '#64748B'], [1, 'rgba(148,163,184,0)']],
  }),
})

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w * 0.5, h * 0.5))
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.arcTo(x + w, y, x + w, y + h, rad)
  ctx.arcTo(x + w, y + h, x, y + h, rad)
  ctx.arcTo(x, y + h, x, y, rad)
  ctx.arcTo(x, y, x + w, y, rad)
  ctx.closePath()
}

function createPrismRimController(store) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {} }
  }

  let canvas = null
  let ctx = null
  let width = 0
  let height = 0
  let rafId = 0
  let idleTimer = 0
  let destroyed = false
  let blurred = false
  let hasDrawn = false
  let ptrX = -9999
  let ptrY = -9999
  let lastDrawX = -9999
  let lastDrawY = -9999
  let boxesCache = []
  let boxesCacheAt = 0

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const isDark = () => Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme'))

  const isEnabled = () => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.prismRim) return false
    if (cfg.motionLevel === 'off' || cfg.motionLevel === 'subtle') return false
    if (reducedMotion()) return false
    return true
  }

  let cyRimKey = ''
  let cyRimStops = null

  const resolveCyreneRimStops = (cfg, dark) => {
    const html = document.documentElement
    if (!html || cfg?.palette !== 'host' || html.getAttribute('data-cyrene') !== 'on') return null
    const preset = String(html.getAttribute('data-cyrene-preset') || 'yuebai')
    const cacheKey = `${dark ? 'd' : 'l'}:${preset}`
    if (cacheKey === cyRimKey && cyRimStops) return cyRimStops
    cyRimKey = cacheKey
    let accent = ''
    let brand = ''
    try {
      const cs = typeof getComputedStyle === 'function' ? getComputedStyle(document.body || html) : null
      if (cs) {
        accent = String(cs.getPropertyValue('--cy-accent') || '').trim()
        brand = String(cs.getPropertyValue('--cy-brand') || cs.getPropertyValue('--cy-accent-deep') || '').trim()
      }
    } catch { /* ignore */ }
    const a = accent || (dark ? '#E8A5C8' : '#C86D9E')
    const b = brand || (dark ? '#A98BE8' : '#8A6BC4')
    cyRimStops = dark
      ? [[0, 'rgba(255,248,252,0.88)'], [0.34, a], [0.72, b], [1, 'rgba(255,255,255,0)']]
      : [[0, a], [0.46, b], [0.80, a], [1, 'rgba(255,255,255,0)']]
    return cyRimStops
  }

  const toneKeyOf = (cfg, dark) => {
    if (cfg.accentTone && cfg.accentTone !== 'follow') return cfg.accentTone
    if (cfg.palette === 'warm' || (!dark && cfg.palette === 'obsidian' && cfg.lightPreset === 'alabaster')) return 'warm'
    return 'default'
  }

  const ensureCanvas = () => {
    if (canvas && canvas.isConnected) return Boolean(ctx)
    const existing = document.getElementById(RIM_OVERLAY_ID)
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
    canvas = document.createElement('canvas')
    canvas.id = RIM_OVERLAY_ID
    canvas.setAttribute('aria-hidden', 'true')
    document.body.appendChild(canvas)
    ctx = canvas.getContext ? canvas.getContext('2d', { alpha: true }) : null
    syncSize()
    return Boolean(ctx)
  }

  const syncSize = () => {
    if (!canvas) return
    const nextW = Math.max(1, window.innerWidth || 1024)
    const nextH = Math.max(1, window.innerHeight || 768)
    if (width !== nextW || height !== nextH) {
      width = nextW
      height = nextH
      canvas.width = width
      canvas.height = height
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
    }
  }

  const clearOverlay = () => {
    if (idleTimer) {
      clearTimeout(idleTimer)
      idleTimer = 0
    }
    if (hasDrawn && ctx && width > 0 && height > 0) {
      ctx.clearRect(0, 0, width, height)
      hasDrawn = false
    }
    if (canvas) canvas.style.display = 'none'
  }

  const collectTargetBoxes = (now) => {
    if (now - boxesCacheAt < 900 && boxesCache.length > 0) {
      let allConnected = true
      for (let i = 0; i < boxesCache.length; i++) {
        const el = boxesCache[i].el
        if (!el || !el.isConnected || el.offsetWidth === 0 || el.offsetHeight === 0) {
          allConnected = false
          break
        }
      }
      if (allConnected) return boxesCache
    }
    boxesCacheAt = now
    const seen = new Set()
    const next = []

    const addBox = (el, radius) => {
      if (!el || seen.has(el) || !el.isConnected || !el.getBoundingClientRect) return
      seen.add(el)
      const rect = el.getBoundingClientRect()
      if (rect.width < 160 || rect.height < 40) return
      if (rect.bottom < 0 || rect.top > (window.innerHeight || 900)) return
      next.push({ el, x: rect.left, y: rect.top, w: rect.width, h: rect.height, r: radius })
    }

    // Prefer DSH 0.3.0+ `[data-composer-card]` exclusively when present so unrelated legacy
    // `[class*="_seat"]` slot wrappers never receive stray ghost borders.
    const cards = document.querySelectorAll('[data-composer-card]')
    const seats = cards.length > 0 ? cards : document.querySelectorAll('[class*="_seat"]')
    for (let i = 0; i < seats.length && next.length < 4; i++) {
      addBox(seats[i], 14)
    }

    boxesCache = next
    return boxesCache
  }

  const draw = () => {
    rafId = 0
    if (destroyed || document.hidden || blurred || !isEnabled() || ptrX < -1000) {
      clearOverlay()
      return
    }
    // Yield frame budget completely while the interactive model picker popover is open
    if ((typeof window !== 'undefined' && window.__dshPrismModelMenuOpen) || document.querySelector('[data-op-mp-enhanced="1"]')) {
      clearOverlay()
      return
    }
    if (!ensureCanvas()) return

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now()
    const boxes = collectTargetBoxes(now)
    if (boxes.length === 0) {
      clearOverlay()
      return
    }

    const cfg = store.get()
    const dark = isDark()
    const toneKey = toneKeyOf(cfg, dark)
    const stops = resolveCyreneRimStops(cfg, dark) || (RIM_PALETTES[toneKey] || RIM_PALETTES.default)[dark ? 'dark' : 'light']
    const reach = 130

    let anyLit = false
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i]
      const cx = Math.max(b.x, Math.min(ptrX, b.x + b.w))
      const cy = Math.max(b.y, Math.min(ptrY, b.y + b.h))
      if (Math.hypot(ptrX - cx, ptrY - cy) <= reach) {
        anyLit = true
        break
      }
    }

    if (!anyLit) {
      clearOverlay()
      return
    }

    canvas.style.display = 'block'
    ctx.clearRect(0, 0, width, height)
    hasDrawn = true
    lastDrawX = ptrX
    lastDrawY = ptrY

    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i]
      const cx = Math.max(b.x, Math.min(ptrX, b.x + b.w))
      const cy = Math.max(b.y, Math.min(ptrY, b.y + b.h))
      const dist = Math.hypot(ptrX - cx, ptrY - cy)
      if (dist > reach) continue
      const strength = Math.pow(1 - dist / reach, 1.5) * (dark ? 0.85 : 0.65)
      if (strength < 0.025) continue

      const grad = ctx.createRadialGradient(ptrX, ptrY, 0, ptrX, ptrY, reach)
      for (let s = 0; s < stops.length; s++) grad.addColorStop(stops[s][0], stops[s][1])
      ctx.save()
      ctx.globalAlpha = strength
      ctx.strokeStyle = grad
      ctx.lineWidth = 1.5
      drawRoundedRectPath(ctx, b.x + 0.75, b.y + 0.75, b.w - 1.5, b.h - 1.5, b.r)
      ctx.stroke()
      ctx.restore()
    }

    // Static canvas while pointer stays still costs 0fps/0 CPU — keep the proximity rim
    // cleanly visible until pointer moves away, leaves the window, or the window blurs.
    if (idleTimer) {
      clearTimeout(idleTimer)
      idleTimer = 0
    }
  }

  const scheduleDraw = () => {
    if (destroyed || rafId || document.hidden || blurred || !isEnabled()) return
    if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(draw)
  }

  const invalidateCache = () => {
    boxesCacheAt = 0
    boxesCache = []
  }

  const onScrollOrLayout = () => {
    invalidateCache()
    if (ptrX >= -1000 && !blurred && !document.hidden) scheduleDraw()
  }

  const onPointerMove = (ev) => {
    if (typeof window !== 'undefined' && window.__dshPrismModelMenuOpen) {
      if (hasDrawn) clearOverlay()
      return
    }
    const dx = ev.clientX - lastDrawX
    const dy = ev.clientY - lastDrawY
    if (dx * dx + dy * dy < 4) return
    ptrX = ev.clientX
    ptrY = ev.clientY
    scheduleDraw()
  }

  const onPointerLeave = () => {
    ptrX = -9999
    ptrY = -9999
    clearOverlay()
  }

  const onResize = () => { syncSize(); onScrollOrLayout() }
  const onBlur = () => { blurred = true; clearOverlay() }
  const onFocus = () => { blurred = false }
  const onVis = () => { if (document.hidden) clearOverlay() }

  document.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('pointerleave', onPointerLeave, { passive: true })
  document.addEventListener('pointercancel', onPointerLeave, { passive: true })
  if (document.documentElement) {
    document.documentElement.addEventListener('mouseleave', onPointerLeave, { passive: true })
  }
  window.addEventListener('scroll', onScrollOrLayout, { capture: true, passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  document.addEventListener('visibilitychange', onVis)

  const unsub = store.subscribe(() => {
    invalidateCache()
    if (!isEnabled()) clearOverlay()
  })

  return {
    dispose() {
      destroyed = true
      unsub()
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
      rafId = 0
      clearOverlay()
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('pointercancel', onPointerLeave)
      if (document.documentElement) {
        document.documentElement.removeEventListener('mouseleave', onPointerLeave)
      }
      window.removeEventListener('scroll', onScrollOrLayout, true)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVis)
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas)
      canvas = null
      ctx = null
      boxesCache = []
    },
  }
}

    // === src/client/features/smooth-caret.js ===
/**
 * Phase 2 — FastDOM Smooth Typing Caret (`#dsh-prism-caret`)
 *
 * Adapted for DeepSeek Harness from Obsidian Prism's `smooth-caret.js`
 * (GPL-3.0-only, 2026-12-04). Supports BOTH `<textarea>` (via cached offscreen
 * mirror measurement) and `[contenteditable="true"]` editors (via Selection
 * Range rects). Separates measure/mutate into rAF, glides smoothly via GPU
 * `translate3d`, and restores native caret instantaneously on blur or dispose.
 */

const CARET_ID = 'dsh-prism-caret'
const CARET_HOST_ATTR = 'data-dsh-prism-caret-active'
const SC_BLOCK_RE = /^(P|DIV|BLOCKQUOTE|UL|OL|LI|PRE|H[1-6])$/i
const MIRROR_STYLES = [
  'boxSizing', 'width', 'overflowX', 'overflowY', 'borderTopWidth', 'borderRightWidth',
  'borderBottomWidth', 'borderLeftWidth', 'paddingTop', 'paddingRight', 'paddingBottom',
  'paddingLeft', 'fontStyle', 'fontVariant', 'fontWeight', 'fontStretch', 'fontSize',
  'lineHeight', 'fontFamily', 'textAlign', 'textTransform', 'textIndent', 'letterSpacing',
  'wordSpacing', 'tabSize', 'whiteSpace', 'wordWrap', 'overflowWrap',
]

function scIsValidRect(r) {
  return Boolean(r && r.height > 0 && (r.left > 0 || r.top > 0 || r.right > 0))
}

function scIsBr(node) {
  return Boolean(node && node.nodeType === 1 && String(node.nodeName || node.tagName || '').toUpperCase() === 'BR')
}

function scGetRect(node) {
  if (!node || typeof node.getBoundingClientRect !== 'function') return null
  try {
    return node.getBoundingClientRect()
  } catch {
    return null
  }
}

const SC_CLIP_OVERFLOW_RE = /(hidden|auto|scroll|clip|overlay)/i
const SC_CLIP_CONTAIN_RE = /(paint|strict|content)/i

function scVisibleClipRect(el, elRect, getStyleFn) {
  if (!elRect || !(elRect.width > 0 && elRect.height > 0)) return null
  let left = elRect.left
  let top = elRect.top
  let right = elRect.right
  let bottom = elRect.bottom

  const ownCs = getStyleFn ? getStyleFn(el) : null
  if (ownCs) {
    left += parseFloat(ownCs.borderLeftWidth) || 0
    top += parseFloat(ownCs.borderTopWidth) || 0
    right -= parseFloat(ownCs.borderRightWidth) || 0
    bottom -= parseFloat(ownCs.borderBottomWidth) || 0
  }

  let cur = el && el.parentElement
  let hops = 0
  while (cur && cur.nodeType === 1 && hops < 32) {
    hops += 1
    const tag = String(cur.tagName || cur.nodeName || '').toUpperCase()
    if (tag === 'HTML') break
    const cs = getStyleFn ? getStyleFn(cur) : null
    if (cs) {
      const ov = String(cs.overflow || '')
      const ovX = String(cs.overflowX || ov)
      const ovY = String(cs.overflowY || ov)
      const containClips = SC_CLIP_CONTAIN_RE.test(String(cs.contain || ''))
      const clipsX = containClips || SC_CLIP_OVERFLOW_RE.test(ovX)
      const clipsY = containClips || SC_CLIP_OVERFLOW_RE.test(ovY)
      if (clipsX || clipsY) {
        const cr = scGetRect(cur)
        if (cr && cr.width > 0 && cr.height > 0) {
          if (clipsX) {
            left = Math.max(left, cr.left + (parseFloat(cs.borderLeftWidth) || 0))
            right = Math.min(right, cr.right - (parseFloat(cs.borderRightWidth) || 0))
          }
          if (clipsY) {
            top = Math.max(top, cr.top + (parseFloat(cs.borderTopWidth) || 0))
            bottom = Math.min(bottom, cr.bottom - (parseFloat(cs.borderBottomWidth) || 0))
          }
        }
      }
    }
    if (tag === 'BODY') break
    cur = cur.parentElement
  }

  if (typeof window !== 'undefined' && window.innerWidth > 0 && window.innerHeight > 0) {
    left = Math.max(left, 0)
    top = Math.max(top, 0)
    right = Math.min(right, window.innerWidth)
    bottom = Math.min(bottom, window.innerHeight)
  }

  if (right <= left || bottom <= top) {
    return { left, top, right, bottom, empty: true }
  }
  return { left, top, right, bottom, empty: false }
}

function scClampToClip(left, top, rawH, defaultH, clip) {
  const h = Math.max(15, Math.min(24, Math.round(rawH || defaultH)))
  if (!clip) return { left, top, height: h }
  if (clip.empty) return null
  if (left < clip.left - 2 || left > clip.right + 2) return null
  const visTop = Math.max(top, clip.top)
  const visBottom = Math.min(top + h, clip.bottom)
  const visH = Math.round(visBottom - visTop)
  if (visH < 6) return null
  return { left, top: visTop, height: visH }
}

function scBlockLeft(container, ed, edRect, getStyleFn) {
  let cur = container && container.nodeType === 1 ? container : container?.parentElement || container?.parentNode
  while (cur && cur !== ed && cur.nodeType === 1) {
    if (SC_BLOCK_RE.test(cur.nodeName || cur.tagName || '')) {
      const br = scGetRect(cur)
      if (br && (br.left > 0 || br.top > 0)) {
        const bcs = getStyleFn ? getStyleFn(cur) : null
        return br.left + (parseFloat(bcs?.paddingLeft) || 0)
      }
      break
    }
    cur = cur.parentElement || cur.parentNode
  }
  const ecs = getStyleFn ? getStyleFn(ed) : null
  return (edRect ? edRect.left : 0) + (parseFloat(ecs?.paddingLeft) || 8)
}

/**
 * Resolves exact viewport caret box for a `contenteditable` / Lexical editor,
 * including `Shift+Enter` soft `<br>` breaks, trailing sentinel `<br>` pairs,
 * empty new paragraphs (`<p><br></p>`), and `\n`-terminated text nodes.
 * Exported for deterministic headless unit tests.
 */
function resolveContentEditableCaretBox(ed, sel, getStyleFn) {
  if (!ed || !sel || sel.rangeCount === 0 || !sel.isCollapsed) return null
  if (typeof ed.contains === 'function' && !ed.contains(sel.anchorNode)) return null
  const rawRange = sel.getRangeAt(0)
  if (!rawRange) return null
  const range = typeof rawRange.cloneRange === 'function' ? rawRange.cloneRange() : rawRange
  if (typeof range.collapse === 'function') range.collapse(true)

  const edRect = scGetRect(ed) || { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }
  const cs = getStyleFn ? getStyleFn(ed) : null
  const fs = parseFloat(cs?.fontSize) || 14
  const lineHeight = parseFloat(cs?.lineHeight) || Math.round(fs * 1.45)
  const defaultH = Math.max(15, Math.min(24, Math.round(fs * 1.28)))
  const clip = scVisibleClipRect(ed, edRect, getStyleFn)

  const rects = typeof range.getClientRects === 'function' ? range.getClientRects() : null
  const r0 = rects && rects.length ? rects[rects.length - 1] : scGetRect(range)

  const sc = range.startContainer || sel.anchorNode
  const so = typeof range.startOffset === 'number' ? range.startOffset : (sel.anchorOffset || 0)
  const scIsEl = Boolean(sc && sc.nodeType === 1)
  const scn = scIsEl && sc.childNodes ? sc.childNodes : null

  const clampBox = (left, top, rawH) => scClampToClip(left, top, rawH, defaultH, clip)

  // 1. Shift+Enter / Lexical `<br>` line-break handling (must run BEFORE trusting Chromium's
  //    `range.getClientRects()`, which frequently stays stuck on the previous line's `<br>`!)
  if (scIsEl && scn) {
    const prevChild = so > 0 ? scn[so - 1] : null
    const nextChild = so < scn.length ? scn[so] : null

    // Case 1a: Caret sits immediately after a `<br>` (e.g. `<p>text<br><br></p>` at offset 2,
    // or `<p>text<br></p>` at offset 2 after pressing Shift+Enter).
    if (scIsBr(prevChild)) {
      const prevBrRect = scGetRect(prevChild)
      // If a trailing sentinel `<br>` sits at `scn[so]` on the new line, use its exact rect!
      if (scIsBr(nextChild)) {
        const nextBrRect = scGetRect(nextChild)
        if (scIsValidRect(nextBrRect) && (!scIsValidRect(prevBrRect) || nextBrRect.top > prevBrRect.top + 2)) {
          return clampBox(nextBrRect.left, nextBrRect.top, nextBrRect.height)
        }
      }
      // If `r0` already moved strictly below `prevBrRect`, trust `r0`.
      if (scIsValidRect(r0) && scIsValidRect(prevBrRect) && r0.top > prevBrRect.top + 2) {
        return clampBox(r0.left, r0.top, r0.height)
      }
      // Otherwise compute the new line cleanly below `prevBrRect` (unless sole empty-block `<br>`).
      if (scIsValidRect(prevBrRect)) {
        const isSoleEmptyBr = scn.length === 1
          || (typeof prevChild.hasAttribute === 'function' && prevChild.hasAttribute('data-lexical-managed-linebreak') && scn.length === 1)
        const left = scBlockLeft(sc, ed, edRect, getStyleFn)
        const step = Math.max(prevBrRect.height || 0, lineHeight)
        const top = isSoleEmptyBr ? prevBrRect.top : prevBrRect.top + step
        return clampBox(left, top, prevBrRect.height || defaultH)
      }
    }

    // Case 1b: Caret sits right before a `<br>` (e.g. empty paragraph `<p><br></p>` at offset 0)
    // and Chromium returned an empty/zero range rect.
    if (!scIsValidRect(r0) && scIsBr(nextChild)) {
      const nextBrRect = scGetRect(nextChild)
      if (scIsValidRect(nextBrRect)) {
        return clampBox(nextBrRect.left, nextBrRect.top, nextBrRect.height)
      }
    }
  }

  // 2. Text node ending with `\n` (`pre-wrap` soft break where Chromium reports line 1 rect)
  if (sc && sc.nodeType === 3 && so > 0 && typeof sc.data === 'string' && sc.data.charCodeAt(so - 1) === 10) {
    if (scIsValidRect(r0)) {
      let stuckOnPrevLine = true
      if (so >= 2 && typeof ed.ownerDocument?.createRange === 'function') {
        try {
          const probe = ed.ownerDocument.createRange()
          probe.setStart(sc, so - 2)
          probe.setEnd(sc, so - 1)
          const pr = scGetRect(probe)
          if (scIsValidRect(pr) && r0.top > pr.top + 2) stuckOnPrevLine = false
        } catch { /* ignore */ }
      }
      if (stuckOnPrevLine) {
        const left = scBlockLeft(sc, ed, edRect, getStyleFn)
        const step = Math.max(r0.height || 0, lineHeight)
        return clampBox(left, r0.top + step, r0.height || defaultH)
      }
    }
  }

  // 3. Standard valid collapsed range rect
  if (scIsValidRect(r0)) {
    return clampBox(r0.left, r0.top, r0.height)
  }

  // 4. Empty block / paragraph fallback (uses actual block `sc` rect instead of jumping to Line 1!)
  if (scIsEl && sc !== ed) {
    const sr = scGetRect(sc)
    if (sr && (sr.left > 0 || sr.top > 0)) {
      const scs = getStyleFn ? getStyleFn(sc) : null
      const padL = parseFloat(scs?.paddingLeft) || 0
      const padT = parseFloat(scs?.paddingTop) || 0
      return clampBox(sr.left + padL, sr.top + padT, Math.min(defaultH, sr.height || defaultH))
    }
  }

  // 5. Completely empty editor fallback
  return clampBox(
    edRect.left + (parseFloat(cs?.paddingLeft) || 8),
    edRect.top + (parseFloat(cs?.paddingTop) || 8),
    defaultH,
  )
}

function createSmoothCaretController(store) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {} }
  }

  let caretEl = null
  let mirrorEl = null
  let activeEditor = null
  let editorRo = null
  let rafId = 0
  let followUpFrames = 0
  let blinkTimer = 0
  let destroyed = false
  let pendingTyping = false

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const isEnabled = () => {
    const cfg = store.get()
    return Boolean(cfg.enabled && cfg.smoothCaret && cfg.motionLevel !== 'off' && !reducedMotion())
  }

  const isSupportedEditor = (el) => {
    if (!el || el.nodeType !== 1) return false
    if (el.tagName === 'TEXTAREA' && !el.readOnly && !el.disabled) return true
    if (el.isContentEditable) return true
    return false
  }

  const ensureCaret = () => {
    if (caretEl && caretEl.isConnected) return caretEl
    const existing = document.getElementById(CARET_ID)
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
    caretEl = document.createElement('div')
    caretEl.id = CARET_ID
    caretEl.setAttribute('aria-hidden', 'true')
    caretEl.setAttribute('data-visible', '0')
    document.body.appendChild(caretEl)
    return caretEl
  }

  const ensureMirror = () => {
    if (mirrorEl && mirrorEl.isConnected) return mirrorEl
    mirrorEl = document.createElement('div')
    mirrorEl.setAttribute('aria-hidden', 'true')
    const s = mirrorEl.style
    s.position = 'fixed'
    s.top = '-9999px'
    s.left = '-9999px'
    s.visibility = 'hidden'
    s.pointerEvents = 'none'
    s.whiteSpace = 'pre-wrap'
    s.wordWrap = 'break-word'
    document.body.appendChild(mirrorEl)
    return mirrorEl
  }

  const detachResizeObserver = () => {
    if (editorRo) {
      try { editorRo.disconnect() } catch { /* ignore */ }
      editorRo = null
    }
  }

  const watchEditorResize = (ed) => {
    detachResizeObserver()
    if (!ed || typeof ResizeObserver !== 'function') return
    try {
      editorRo = new ResizeObserver(() => {
        if (!destroyed && activeEditor === ed) schedule(false)
      })
      editorRo.observe(ed)
      // Also watch the nearest clipping/scrolling ancestor (e.g. Lexical composer wrapper)
      let cur = ed.parentElement
      for (let i = 0; i < 6 && cur && cur.nodeType === 1; i++) {
        const tag = String(cur.tagName || '').toUpperCase()
        if (tag === 'BODY' || tag === 'HTML') break
        const cs = typeof getComputedStyle === 'function' ? getComputedStyle(cur) : null
        if (cs && (SC_CLIP_OVERFLOW_RE.test(String(cs.overflowY || cs.overflow || '')) || SC_CLIP_CONTAIN_RE.test(String(cs.contain || '')))) {
          editorRo.observe(cur)
          break
        }
        cur = cur.parentElement
      }
    } catch {
      editorRo = null
    }
  }

  const releaseActiveEditor = () => {
    detachResizeObserver()
    if (activeEditor) {
      try { activeEditor.removeAttribute(CARET_HOST_ATTR) } catch { /* ignore */ }
      activeEditor = null
    }
    if (caretEl) {
      caretEl.setAttribute('data-visible', '0')
      caretEl.setAttribute('data-typing', '0')
    }
  }

  const measureTextareaCaret = (ta) => {
    if (ta.selectionStart !== ta.selectionEnd) return null
    const pos = ta.selectionStart ?? 0
    const rect = ta.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return null

    const cs = getComputedStyle(ta)
    const mirror = ensureMirror()
    for (let i = 0; i < MIRROR_STYLES.length; i++) {
      const prop = MIRROR_STYLES[i]
      mirror.style[prop] = cs[prop]
    }
    mirror.style.width = `${ta.clientWidth}px`

    while (mirror.firstChild) mirror.removeChild(mirror.firstChild)
    const before = ta.value.slice(0, pos)
    mirror.appendChild(document.createTextNode(before))
    const marker = document.createElement('span')
    // Non-empty glyph inside hidden mirror guarantees exact line-box offset after trailing `\n`
    marker.textContent = '|'
    mirror.appendChild(marker)

    const fontSize = parseFloat(cs.fontSize) || 14
    const caretH = Math.max(15, Math.min(24, Math.round(fontSize * 1.28)))
    const left = rect.left + marker.offsetLeft - ta.scrollLeft + (parseFloat(cs.borderLeftWidth) || 0)
    const top = rect.top + marker.offsetTop - ta.scrollTop + (parseFloat(cs.borderTopWidth) || 0)
    const clip = scVisibleClipRect(ta, rect, typeof getComputedStyle === 'function' ? getComputedStyle : null)

    return scClampToClip(left, top, caretH, caretH, clip)
  }

  const measureContentEditableCaret = (ed) => {
    const sel = window.getSelection ? window.getSelection() : null
    return resolveContentEditableCaretBox(ed, sel, typeof getComputedStyle === 'function' ? getComputedStyle : null)
  }

  const syncNow = () => {
    rafId = 0
    if (destroyed || !isEnabled()) {
      followUpFrames = 0
      releaseActiveEditor()
      return
    }
    const focused = document.activeElement
    if (!isSupportedEditor(focused)) {
      followUpFrames = 0
      releaseActiveEditor()
      return
    }

    const box = focused.tagName === 'TEXTAREA'
      ? measureTextareaCaret(focused)
      : measureContentEditableCaret(focused)

    if (!box) {
      releaseActiveEditor()
      return
    }

    if (activeEditor !== focused) {
      if (activeEditor) {
        try { activeEditor.removeAttribute(CARET_HOST_ATTR) } catch { /* ignore */ }
      }
      activeEditor = focused
      activeEditor.setAttribute(CARET_HOST_ATTR, '1')
      watchEditorResize(focused)
    }

    const node = ensureCaret()
    node.style.transform = `translate3d(${Math.round(box.left)}px, ${Math.round(box.top)}px, 0)`
    node.style.height = `${box.height}px`
    node.setAttribute('data-visible', '1')

    if (pendingTyping) {
      pendingTyping = false
      node.setAttribute('data-typing', '1')
      if (blinkTimer) clearTimeout(blinkTimer)
      blinkTimer = setTimeout(() => {
        if (caretEl) caretEl.setAttribute('data-typing', '0')
      }, 480)
    }

    // Lexical commits Shift+Enter `<br>` + upward composer resize asynchronously across 1-2 frames
    if (followUpFrames > 0) {
      followUpFrames -= 1
      if (typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(syncNow)
      }
    }
  }

  const schedule = (typing = false, extraFrames = 0) => {
    if (destroyed) return
    if (typing) pendingTyping = true
    if (extraFrames > followUpFrames) followUpFrames = extraFrames
    if (!rafId && typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(syncNow)
    }
  }

  const onInput = () => schedule(true, 2)
  const onBeforeInput = () => schedule(true, 2)
  const onKey = (ev) => {
    const isLineBreakKey = ev && (ev.key === 'Enter' || ev.key === 'Backspace' || ev.key === 'Delete')
    schedule(true, isLineBreakKey ? 2 : 0)
  }
  const onSelection = () => {
    if (typeof window !== 'undefined' && window.__dshPrismModelMenuOpen) return
    schedule(false, 0)
  }
  const onFocusOut = () => {
    setTimeout(() => {
      if (!isSupportedEditor(document.activeElement)) releaseActiveEditor()
    }, 0)
  }

  document.addEventListener('beforeinput', onBeforeInput, true)
  document.addEventListener('input', onInput, true)
  document.addEventListener('keydown', onKey, true)
  document.addEventListener('keyup', onSelection, true)
  document.addEventListener('pointerup', onSelection, true)
  document.addEventListener('selectionchange', onSelection)
  document.addEventListener('focusin', onSelection, true)
  document.addEventListener('focusout', onFocusOut, true)
  window.addEventListener('scroll', onSelection, { capture: true, passive: true })
  window.addEventListener('resize', onSelection, { passive: true })

  const unsub = store.subscribe(() => {
    if (!isEnabled()) releaseActiveEditor()
    else schedule(false, 0)
  })

  return {
    dispose() {
      destroyed = true
      unsub()
      followUpFrames = 0
      if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
      if (blinkTimer) clearTimeout(blinkTimer)
      rafId = 0
      blinkTimer = 0
      releaseActiveEditor()
      document.removeEventListener('beforeinput', onBeforeInput, true)
      document.removeEventListener('input', onInput, true)
      document.removeEventListener('keydown', onKey, true)
      document.removeEventListener('keyup', onSelection, true)
      document.removeEventListener('pointerup', onSelection, true)
      document.removeEventListener('selectionchange', onSelection)
      document.removeEventListener('focusin', onSelection, true)
      document.removeEventListener('focusout', onFocusOut, true)
      window.removeEventListener('scroll', onSelection, true)
      window.removeEventListener('resize', onSelection)
      if (caretEl && caretEl.parentNode) caretEl.parentNode.removeChild(caretEl)
      if (mirrorEl && mirrorEl.parentNode) mirrorEl.parentNode.removeChild(mirrorEl)
      caretEl = null
      mirrorEl = null
    },
  }
}

    // === src/client/features/wallpaper.js ===
/**
 * Phase 3+ — Wallpaper Studio Engine (`#dsh-prism-wallpaper-layer`)
 *
 * Upgraded to align with upstream Obsidian Prism's Wallpaper Studio (`Ch7`):
 *   - Multi-wallpaper local IndexedDB library (up to 12 images/videos with auto thumbnails,
 *     seamless migration from legacy single-item v1 storage)
 *   - L1 5-Zone Mica downsampling sampler (`30×17` offscreen canvas) publishing readable
 *     `--op-mica-side`, `--op-mica-input`, and `--op-mica-accent` CSS variables
 *   - One-click Wallpaper Admire Mode (`Alt+Shift+W` or Prism Dock button; Escape/click exits)
 *   - 0fps automatic video pause on tab hide / window blur / prefers-reduced-motion
 *
 * Authored for DeepSeek Harness (GPL-3.0-only).
 * Upstream inspiration: Obsidian Prism Wallpaper Studio (`vendor/wallpaper/mica-sampler.js`).
 */

const WP_LAYER_ID = 'dsh-prism-wallpaper-layer'
const WP_ADMIRE_PILL_ID = 'dsh-prism-admire-pill'
const WP_DB_NAME = 'dsh_obsidian_prism_media'
const WP_STORE_NAME = 'wallpapers'
const WP_RECORD_KEY = 'active'
const WP_LIBRARY_KEY = 'library_v2'
const WP_MAX_LIBRARY = 12
const WP_ALLOWED_EXT_RE = /\.(?:jpe?g|png|webp|gif|avif|mp4|webm)$/i
const WP_VIDEO_EXT_RE = /\.(?:mp4|webm)$/i

function normalizeWallpaperName(name) {
  return typeof name === 'string' ? name.trim().toLowerCase() : ''
}

function duplicateWallpaperIds(items, name) {
  const needle = normalizeWallpaperName(name)
  return (Array.isArray(items) ? items : [])
    .filter((item) => item && normalizeWallpaperName(item.name) === needle && item.id)
    .map((item) => item.id)
}

function reorderWallpaperItems(items, id, delta) {
  const list = Array.isArray(items) ? items.slice() : []
  const from = list.findIndex((item) => item && item.id === id)
  if (from < 0) return list
  const to = Math.max(0, Math.min(list.length - 1, from + (Number(delta) || 0)))
  if (to === from) return list
  const [item] = list.splice(from, 1)
  list.splice(to, 0, item)
  return list
}

function prioritizePinnedWallpaperItems(items) {
  return (Array.isArray(items) ? items : []).map((item, index) => ({ item, index }))
    .sort((a, b) => Number(Boolean(b.item?.pinned)) - Number(Boolean(a.item?.pinned)) || a.index - b.index)
    .map(({ item }) => item)
}

function pinWallpaperItem(items, id, pinned = true) {
  const list = Array.isArray(items) ? items.map((item) => ({ ...item })) : []
  const target = list.find((item) => item && item.id === id)
  if (!target) return list
  target.pinned = Boolean(pinned)
  return prioritizePinnedWallpaperItems(list)
}

function orphanWallpaperIds(keys, items) {
  const keep = new Set((Array.isArray(items) ? items : []).map((item) => item?.id).filter(Boolean).map((id) => `item:${id}`))
  return (Array.isArray(keys) ? keys : [])
    .filter((key) => typeof key === 'string' && key.startsWith('item:') && !keep.has(key))
}

function formatWallpaperCleanupNotice(count, translate) {
  const n = Math.max(0, Number(count) || 0)
  const label = typeof translate === 'function' ? translate('wpCleanupDone') : 'Cleaned {n} orphaned wallpaper items'
  return String(label).replace('{n}', String(n))
}

function formatWallpaperSaveNotice(replaced, translate) {
  const key = replaced ? 'msgWallpaperReplaced' : 'msgWallpaperSaved'
  const fallback = replaced ? 'Replaced duplicate wallpaper; old media cleaned' : 'Wallpaper saved locally and applied'
  return typeof translate === 'function' ? translate(key) : fallback
}

function wpClampByte(v) {
  return Math.max(0, Math.min(255, Math.round(v)))
}

/**
 * Pure, headless-testable 5-zone Mica palette derivation from an RGBA downsampled buffer.
 * Keeps surface lightness anchored to dark obsidian or light porcelain so UI text stays crisp.
 */
function computeMicaVarsFromRgba(rgba, width, height, isDark = true) {
  if (!rgba || !rgba.length || width <= 0 || height <= 0) return null
  const avgRect = (x0f, y0f, x1f, y1f) => {
    const x0 = Math.max(0, Math.floor(width * x0f))
    const x1 = Math.min(width, Math.max(x0 + 1, Math.ceil(width * x1f)))
    const y0 = Math.max(0, Math.floor(height * y0f))
    const y1 = Math.min(height, Math.max(y0 + 1, Math.ceil(height * y1f)))
    let r = 0
    let g = 0
    let b = 0
    let count = 0
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        const idx = (y * width + x) * 4
        r += rgba[idx] || 0
        g += rgba[idx + 1] || 0
        b += rgba[idx + 2] || 0
        count += 1
      }
    }
    if (!count) return [20, 22, 28]
    return [r / count, g / count, b / count]
  }

  const sideRaw = avgRect(0, 0, 0.24, 1)
  const inputRaw = avgRect(0.18, 0.76, 0.82, 1)
  const centerRaw = avgRect(0.2, 0.2, 0.8, 0.8)

  const anchor = isDark ? [14, 15, 20] : [248, 250, 253]
  const mix = (raw, weight) => [
    wpClampByte(anchor[0] * (1 - weight) + raw[0] * weight),
    wpClampByte(anchor[1] * (1 - weight) + raw[1] * weight),
    wpClampByte(anchor[2] * (1 - weight) + raw[2] * weight),
  ]

  const sideRgb = mix(sideRaw, isDark ? 0.16 : 0.10)
  const inputRgb = mix(inputRaw, isDark ? 0.14 : 0.08)
  const accRgb = [
    wpClampByte(centerRaw[0] * 0.65 + (isDark ? 70 : 25)),
    wpClampByte(centerRaw[1] * 0.65 + (isDark ? 70 : 25)),
    wpClampByte(centerRaw[2] * 0.65 + (isDark ? 70 : 25)),
  ]

  return {
    side: `rgba(${sideRgb[0]}, ${sideRgb[1]}, ${sideRgb[2]}, ${isDark ? 0.84 : 0.88})`,
    input: `rgba(${inputRgb[0]}, ${inputRgb[1]}, ${inputRgb[2]}, ${isDark ? 0.88 : 0.92})`,
    accent: `rgb(${accRgb[0]}, ${accRgb[1]}, ${accRgb[2]})`,
  }
}

function openWallpaperDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const req = indexedDB.open(WP_DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(WP_STORE_NAME)) {
        db.createObjectStore(WP_STORE_NAME)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error || new Error('Failed to open media DB'))
  })
}

async function wpTransaction(mode, run) {
  const db = await openWallpaperDb()
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(WP_STORE_NAME, mode)
      tx.onabort = tx.onerror = () => reject(tx.error || new Error('Wallpaper transaction aborted'))
      const req = run(tx.objectStore(WP_STORE_NAME))
      tx.oncomplete = () => resolve(req.result ?? null)
    })
  } finally {
    db.close()
  }
}

function idbGetKey(key) {
  return wpTransaction('readonly', (store) => store.get(key))
}

function idbPutKey(key, val) {
  return wpTransaction('readwrite', (store) => store.put(val, key))
}

function idbDeleteKey(key) {
  return wpTransaction('readwrite', (store) => store.delete(key))
}

function idbGetAllKeys() {
  return wpTransaction('readonly', (store) => store.getAllKeys())
}

function wpCaptureThumbnail(mediaEl) {
  try {
    const cv = document.createElement('canvas')
    cv.width = 160
    cv.height = 96
    const ctx = cv.getContext('2d')
    if (!ctx) return ''
    ctx.drawImage(mediaEl, 0, 0, 160, 96)
    return cv.toDataURL('image/jpeg', 0.72)
  } catch {
    return ''
  }
}

function createWallpaperController(store) {
  if (typeof document === 'undefined' || !document.body) {
    return {
      async setFile() { return false },
      async clearMedia() {},
      async selectFromLibrary() { return false },
      async removeFromLibrary() {},
      async removeManyFromLibrary() { return 0 },
      async moveInLibrary() { return false },
      async togglePinInLibrary() { return false },
      async cleanupLibraryOrphans() { return 0 },
      getMeta() { return null },
      getLibrary() { return [] },
      toggleAdmire() {},
      isAdmiring() { return false },
      dispose() {},
    }
  }

  let layer = null
  let mediaEl = null
  let scrimEl = null
  let admirePill = null
  let currentObjectUrl = null
  let currentMeta = null
  let libraryItems = [] // [{ id, name, kind, thumb, savedAt }]
  let destroyed = false
  let blurred = false
  let admiring = false
  let micaSampleCanvas = null

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const revokeUrl = () => {
    if (currentObjectUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      try { URL.revokeObjectURL(currentObjectUrl) } catch { /* ignore */ }
    }
    currentObjectUrl = null
  }

  const clearMicaVars = () => {
    const root = document.documentElement
    if (!root) return
    root.removeAttribute('data-dsh-prism-wallpaper-mica')
    root.style.removeProperty('--op-mica-side')
    root.style.removeProperty('--op-mica-input')
    root.style.removeProperty('--op-mica-accent')
  }

  const sampleMicaFromMedia = () => {
    const cfg = store.get()
    const root = document.documentElement
    if (!root) return
    if (!cfg.enabled || !cfg.wallpaperEnabled || cfg.wallpaperMica === false || !mediaEl) {
      clearMicaVars()
      return
    }
    try {
      if (!micaSampleCanvas) {
        micaSampleCanvas = document.createElement('canvas')
        micaSampleCanvas.width = 30
        micaSampleCanvas.height = 17
      }
      const ctx = micaSampleCanvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) return
      ctx.drawImage(mediaEl, 0, 0, 30, 17)
      const imgData = ctx.getImageData(0, 0, 30, 17)
      const isDark = Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme'))
      const mica = computeMicaVarsFromRgba(imgData.data, 30, 17, isDark)
      if (!mica) return
      root.setAttribute('data-dsh-prism-wallpaper-mica', '1')
      root.style.setProperty('--op-mica-side', mica.side)
      root.style.setProperty('--op-mica-input', mica.input)
      root.style.setProperty('--op-mica-accent', mica.accent)
    } catch {
      clearMicaVars()
    }
  }

  const exitAdmire = () => {
    if (!admiring) return
    admiring = false
    if (document.documentElement) document.documentElement.removeAttribute('data-dsh-prism-admire')
    if (admirePill && admirePill.parentNode) admirePill.parentNode.removeChild(admirePill)
    admirePill = null
  }

  const enterAdmire = () => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.wallpaperEnabled || !currentMeta) return
    if (admiring) return
    admiring = true
    if (document.documentElement) document.documentElement.setAttribute('data-dsh-prism-admire', '1')
    const { t } = createTranslator(cfg.language)
    admirePill = document.createElement('button')
    admirePill.id = WP_ADMIRE_PILL_ID
    admirePill.type = 'button'
    admirePill.textContent = t('wpAdmireHint')
    admirePill.addEventListener('click', (ev) => {
      ev.stopPropagation()
      exitAdmire()
    })
    document.body.appendChild(admirePill)
  }

  const toggleAdmire = () => {
    if (admiring) exitAdmire()
    else enterAdmire()
  }

  const batterySaverActive = () => document.documentElement?.getAttribute('data-dsh-prism-battery-saver') === '1'

  const syncPlayback = () => {
    if (!mediaEl || mediaEl.tagName !== 'VIDEO') return
    const cfg = store.get()
    const shouldPlay = cfg.enabled && cfg.wallpaperEnabled && !document.hidden && !blurred && !reducedMotion() && !batterySaverActive()
    try {
      if (shouldPlay) {
        const p = mediaEl.play()
        if (p && typeof p.catch === 'function') p.catch(() => {})
      } else {
        mediaEl.pause()
      }
    } catch {
      // ignore autoplay restriction
    }
  }

  const applyVisualVars = () => {
    const cfg = store.get()
    const root = document.documentElement
    const active = Boolean(cfg.enabled && cfg.wallpaperEnabled && currentMeta)
    if (!active && admiring) exitAdmire()
    if (root) {
      if (active) root.setAttribute('data-dsh-prism-wallpaper', 'on')
      else root.removeAttribute('data-dsh-prism-wallpaper')
      root.style.setProperty('--op-wp-opacity', String((cfg.wallpaperOpacity || 45) / 100))
      root.style.setProperty('--op-wp-blur', `${cfg.wallpaperBlur || 0}px`)
      root.style.setProperty('--op-wp-scrim', String((cfg.wallpaperScrim || 35) / 100))
      root.style.setProperty('--op-wp-conv-overlay', String((cfg.wallpaperConvOverlay || 40) / 100))
    }
    if (layer) {
      layer.style.display = active ? 'block' : 'none'
    }
    if (active && cfg.wallpaperMica !== false) sampleMicaFromMedia()
    else clearMicaVars()
    syncPlayback()
  }

  const ensureLayer = () => {
    if (layer && layer.isConnected) return
    const existing = document.getElementById(WP_LAYER_ID)
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
    layer = document.createElement('div')
    layer.id = WP_LAYER_ID
    layer.setAttribute('aria-hidden', 'true')
    scrimEl = document.createElement('div')
    scrimEl.className = 'op-wp-scrim'
    layer.appendChild(scrimEl)
    document.body.insertBefore(layer, document.body.firstChild)
  }

  const persistLibraryIndex = async () => {
    try {
      await idbPutKey(WP_LIBRARY_KEY, {
        activeId: currentMeta ? currentMeta.id : null,
        items: libraryItems.slice(0, WP_MAX_LIBRARY),
      })
    } catch { /* ignore */ }
  }

  const cleanupLibraryOrphans = async () => {
    try {
      const keys = await idbGetAllKeys()
      const orphans = orphanWallpaperIds(keys, libraryItems)
      for (const key of orphans) await idbDeleteKey(key)
      return orphans.length
    } catch {
      return 0
    }
  }

  const mountMedia = (src, kind, name, id = 'active') => {
    if (destroyed) return
    ensureLayer()
    if (mediaEl && mediaEl.parentNode) {
      if (mediaEl.tagName === 'VIDEO') {
        try { mediaEl.pause() } catch { /* ignore */ }
      }
      mediaEl.parentNode.removeChild(mediaEl)
      mediaEl = null
    }
    const onReady = () => {
      if (destroyed) return
      sampleMicaFromMedia()
      if (id && libraryItems.length > 0) {
        const entry = libraryItems.find((x) => x.id === id)
        if (entry && !entry.thumb && mediaEl) {
          const thumb = wpCaptureThumbnail(mediaEl)
          if (thumb) {
            entry.thumb = thumb
            void persistLibraryIndex()
          }
        }
      }
    }
    if (kind === 'video') {
      const v = document.createElement('video')
      v.className = 'op-wp-media'
      v.src = src
      v.muted = true
      v.loop = true
      v.playsInline = true
      v.preload = 'auto'
      v.addEventListener('loadeddata', onReady, { once: true })
      mediaEl = v
    } else {
      const img = document.createElement('img')
      img.className = 'op-wp-media'
      img.alt = ''
      img.decoding = 'async'
      img.src = src
      img.addEventListener('load', onReady, { once: true })
      mediaEl = img
    }
    layer.insertBefore(mediaEl, scrimEl)
    currentMeta = { id, kind, name: name || 'wallpaper' }
    applyVisualVars()
  }

  const hydrateFromStorage = async () => {
    try {
      const lib = await idbGetKey(WP_LIBRARY_KEY)
      if (destroyed) return
      if (lib && Array.isArray(lib.items)) {
        libraryItems = prioritizePinnedWallpaperItems(lib.items.slice(0, WP_MAX_LIBRARY))
        await cleanupLibraryOrphans()
        const targetId = lib.activeId || (libraryItems[0] && libraryItems[0].id)
        if (targetId) {
          const rec = await idbGetKey(`item:${targetId}`)
          if (destroyed) return
          if (rec && rec.blob) {
            revokeUrl()
            currentObjectUrl = URL.createObjectURL(rec.blob)
            mountMedia(currentObjectUrl, rec.kind || 'image', rec.name, targetId)
            return
          }
        }
      }
      // Seamless migration from legacy v1 single 'active' key
      const legacy = await idbGetKey(WP_RECORD_KEY)
      if (destroyed) return
      if (legacy && legacy.blob) {
        const migratedId = `wp-${legacy.savedAt || Date.now()}`
        libraryItems = [{ id: migratedId, name: legacy.name || 'wallpaper', kind: legacy.kind || 'image', thumb: '', savedAt: legacy.savedAt || Date.now() }]
        try {
          await idbPutKey(`item:${migratedId}`, legacy)
          await idbPutKey(WP_LIBRARY_KEY, { activeId: migratedId, items: libraryItems })
        } catch { /* ignore */ }
        if (destroyed) return
        revokeUrl()
        currentObjectUrl = URL.createObjectURL(legacy.blob)
        mountMedia(currentObjectUrl, legacy.kind || 'image', legacy.name, migratedId)
        return
      }
    } catch {
      // IndexedDB absent or empty; try optional host folder route.
    }

    if (destroyed || typeof fetch !== 'function') return
    try {
      const resp = await fetch('/api/dsh-obsidian-prism/wallpapers', { cache: 'no-store' })
      if (!resp.ok || destroyed) return
      const data = await resp.json()
      const first = data && Array.isArray(data.items) ? data.items[0] : null
      if (first && first.url) {
        mountMedia(first.url, first.kind || 'image', first.name, 'host-0')
      }
    } catch {
      // No host wallpaper folder configured; stay silent.
    }
  }

  const setFile = async (file) => {
    if (!file || typeof file.name !== 'string') return false
    const isVideo = (file.type && file.type.startsWith('video/')) || WP_VIDEO_EXT_RE.test(file.name)
    const isAllowed = (file.type && (file.type.startsWith('image/') || file.type.startsWith('video/'))) || WP_ALLOWED_EXT_RE.test(file.name)
    if (!isAllowed) return false
    const kind = isVideo ? 'video' : 'image'
    const id = `wp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    const normalizedName = normalizeWallpaperName(file.name)
    const previous = libraryItems.find((item) => normalizeWallpaperName(item.name) === normalizedName)
    const record = { blob: file, kind, name: file.name, savedAt: Date.now() }
    try {
      // Replacing a same-named wallpaper should not leave its old blob orphaned
      // in IndexedDB after the library index drops it.
      for (const oldId of duplicateWallpaperIds(libraryItems, file.name)) {
        if (oldId !== id) await idbDeleteKey(`item:${oldId}`)
      }
      await idbPutKey(`item:${id}`, record)
      await idbPutKey(WP_RECORD_KEY, record)
      libraryItems = prioritizePinnedWallpaperItems([{ id, name: file.name, kind, thumb: '', pinned: Boolean(previous?.pinned), savedAt: record.savedAt }, ...libraryItems.filter((x) => normalizeWallpaperName(x.name) !== normalizedName)]).slice(0, WP_MAX_LIBRARY)
      await idbPutKey(WP_LIBRARY_KEY, { activeId: id, items: libraryItems })
    } catch {
      // Still allow session-only preview even if IndexedDB is blocked
    }
    if (destroyed) return false
    revokeUrl()
    currentObjectUrl = URL.createObjectURL(file)
    mountMedia(currentObjectUrl, kind, file.name, id)
    store.update({ wallpaperEnabled: true })
    return true
  }

  const selectFromLibrary = async (id) => {
    if (!id) return false
    try {
      const rec = await idbGetKey(`item:${id}`)
      if (!rec || !rec.blob || destroyed) return false
      revokeUrl()
      currentObjectUrl = URL.createObjectURL(rec.blob)
      mountMedia(currentObjectUrl, rec.kind || 'image', rec.name, id)
      await persistLibraryIndex()
      if (destroyed) return false
      store.update({ wallpaperEnabled: true })
      return true
    } catch {
      return false
    }
  }

  const removeFromLibrary = async (id) => {
    if (!id) return
    libraryItems = libraryItems.filter((x) => x.id !== id)
    try { await idbDeleteKey(`item:${id}`) } catch { /* ignore */ }
    if (currentMeta && currentMeta.id === id) {
      if (libraryItems.length > 0) {
        await selectFromLibrary(libraryItems[0].id)
        return
      }
      await clearMedia()
      return
    }
    await persistLibraryIndex()
  }

  const removeManyFromLibrary = async (ids) => {
    const wanted = new Set((Array.isArray(ids) ? ids : []).filter(Boolean))
    const removedIds = libraryItems.filter((item) => item && wanted.has(item.id)).map((item) => item.id)
    if (removedIds.length === 0) return 0
    const activeId = currentMeta && currentMeta.id
    libraryItems = libraryItems.filter((item) => !wanted.has(item?.id))
    for (const id of removedIds) {
      try { await idbDeleteKey(`item:${id}`) } catch { /* ignore */ }
    }
    if (activeId && wanted.has(activeId)) {
      if (libraryItems.length > 0) await selectFromLibrary(libraryItems[0].id)
      else await clearMedia()
    } else {
      await persistLibraryIndex()
    }
    return removedIds.length
  }

  const moveInLibrary = async (id, delta) => {
    const next = reorderWallpaperItems(libraryItems, id, delta)
    if (next.every((item, index) => item === libraryItems[index])) return false
    libraryItems = next
    await persistLibraryIndex()
    return true
  }

  const togglePinInLibrary = async (id, pinned) => {
    const current = libraryItems.find((item) => item && item.id === id)
    if (!current) return false
    libraryItems = pinWallpaperItem(libraryItems, id, pinned == null ? !current.pinned : pinned)
    await persistLibraryIndex()
    return true
  }

  const clearMedia = async () => {
    try { await idbDeleteKey(WP_RECORD_KEY) } catch { /* ignore */ }
    if (destroyed) return
    revokeUrl()
    currentMeta = null
    clearMicaVars()
    exitAdmire()
    if (mediaEl && mediaEl.parentNode) {
      if (mediaEl.tagName === 'VIDEO') {
        try { mediaEl.pause() } catch { /* ignore */ }
      }
      mediaEl.parentNode.removeChild(mediaEl)
      mediaEl = null
    }
    await persistLibraryIndex()
    if (destroyed) return
    store.update({ wallpaperEnabled: false })
    applyVisualVars()
  }

  const onVis = () => syncPlayback()
  const onBlur = () => { blurred = true; syncPlayback() }
  const onFocus = () => { blurred = false; syncPlayback() }
  const onBatterySaver = () => syncPlayback()
  const onAdmireKey = (ev) => {
    if (admiring && ev.key === 'Escape') {
      ev.preventDefault()
      exitAdmire()
      return
    }
    if (ev.altKey && ev.shiftKey && !ev.ctrlKey && !ev.metaKey && String(ev.key || '').toLowerCase() === 'w') {
      ev.preventDefault()
      toggleAdmire()
    }
  }
  const onAdmireClick = () => {
    if (admiring) exitAdmire()
  }

  document.addEventListener('visibilitychange', onVis)
  document.addEventListener('keydown', onAdmireKey)
  document.addEventListener('click', onAdmireClick)
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  window.addEventListener('dsh-prism-battery-saver-change', onBatterySaver)

  const unsub = store.subscribe(() => {
    const cfg = store.get()
    if (cfg.enabled && cfg.wallpaperEnabled && !currentMeta) {
      void hydrateFromStorage()
    }
    applyVisualVars()
  })

  if (store.get().wallpaperEnabled) {
    void hydrateFromStorage()
  }
  applyVisualVars()

  return {
    setFile,
    clearMedia,
    selectFromLibrary,
    removeFromLibrary,
    removeManyFromLibrary,
    moveInLibrary,
    togglePinInLibrary,
    cleanupLibraryOrphans,
    toggleAdmire,
    isAdmiring: () => admiring,
    getMeta: () => currentMeta,
    getLibrary: () => libraryItems.slice(),
    dispose() {
      destroyed = true
      unsub()
      exitAdmire()
      clearMicaVars()
      document.removeEventListener('visibilitychange', onVis)
      document.removeEventListener('keydown', onAdmireKey)
      document.removeEventListener('click', onAdmireClick)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('dsh-prism-battery-saver-change', onBatterySaver)
      revokeUrl()
      if (layer && layer.parentNode) layer.parentNode.removeChild(layer)
      layer = null
      mediaEl = null
      scrimEl = null
      currentMeta = null
      micaSampleCanvas = null
      if (document.documentElement) {
        document.documentElement.removeAttribute('data-dsh-prism-wallpaper')
      }
    },
  }
}

    // === src/client/features/pixel-mascots.js ===
/**
 * Phase 4 — Free-Floating Pixel Mascots & `dsh-pet` Coexistence (`#dsh-prism-mascot-stage`)
 *
 * v1.0.2 (GPL-3.0-only):
 * - Auto-detects `PC2005-cloud/dsh-pet` via Cordis client service `ctx.get('petApi7340')`
 *   (zero network) and yields cleanly without adding any bounding/constraint box.
 * - Defaults to `mascot: 'off'` so `dsh-pet` works seamlessly out of the box.
 * - When built-in pixel mascots (`deepy` / `crab` / `quad`) are turned on, they float
 *   freely with ZERO constraint box and can be dragged anywhere on screen (position persisted).
 */


const MASCOT_STAGE_ID = 'dsh-prism-mascot-stage'
const MASCOT_POS_KEY = 'dsh.obsidianPrism.mascotPos.v1'
const MASCOT_PX = 2.5
const MASCOT_SPRITE_W = 16
const MASCOT_SPRITE_H = 10

const MASCOT_PALETTES = Object.freeze({
  deepy: Object.freeze({ '#': '#4e6fff', s: '#3450cf', o: '#141413', U: '#e5f0ff', X: '#38bdf8' }),
  crab: Object.freeze({ '#': '#d97757', s: '#bf684c', o: '#141413', U: '#f1cbbb', X: '#f6bd60' }),
  cat: Object.freeze({ '#': '#947fd6', s: '#735eb5', o: '#141413', U: '#d9cff6', X: '#cfe3ee' }),
  dragon: Object.freeze({ '#': '#d7dfef', s: '#95a1c2', o: '#1e1936', U: '#edf1fc', X: '#818ab2' }),
})

const MASCOT_SPRITES = Object.freeze({
  deepy: Object.freeze({
    open: [
      '.......XX.......',
      '.....X....X.....',
      '...##########...',
      '..############..',
      '.###o######o###.',
      '.###o######o###.',
      '################',
      '.##UUUUUUUUUU##.',
      '..ssUUUUUUUUss..',
      '....ssssssss....',
    ],
    blink: [
      '................',
      '................',
      '...##########...',
      '..############..',
      '.##############.',
      '.##oo######oo##.',
      '################',
      '.##UUUUUUUUUU##.',
      '..ssUUUUUUUUss..',
      '....ssssssss....',
    ],
    spout: [
      '.....X.XX.X.....',
      '......XXXX......',
      '...##########...',
      '..############..',
      '.###o######o###.',
      '.###o######o###.',
      '################',
      '.##UUUUUUUUUU##.',
      '..ssUUUUUUUUss..',
      '....ssssssss....',
    ],
  }),
  crab: Object.freeze({
    open: [
      '..############..',
      '..############..',
      '..##o######o##..',
      '..##o######o##..',
      '..############..',
      '################',
      '################',
      '..ss########ss..',
      '...s.s....s.s...',
      '...s.s....s.s...',
    ],
    blink: [
      '..############..',
      '..############..',
      '..############..',
      '..##oo####oo##..',
      '..############..',
      '################',
      '################',
      '..ss########ss..',
      '...s.s....s.s...',
      '...s.s....s.s...',
    ],
  }),
  cat: Object.freeze({
    open: [
      '..##........##..',
      '..####....####..',
      '..############..',
      '..##o######o##..',
      '..##o##UU##o##..',
      '..############..',
      '.###UUUUUUUU###.',
      '..ss########ss..',
      '...s.s....s.s...',
      '...s.s....s.s...',
    ],
    blink: [
      '..##........##..',
      '..####....####..',
      '..############..',
      '..############..',
      '..##oo#UU#oo##..',
      '..############..',
      '.###UUUUUUUU###.',
      '..ss########ss..',
      '...s.s....s.s...',
      '...s.s....s.s...',
    ],
  }),
  dragon: Object.freeze({
    open: [
      '..XX........XX..',
      '..####....####..',
      '.##############.',
      '..##o######o##..',
      '..##o######o##..',
      'X.############.X',
      'XX#UUUUUUUUUU#XX',
      '..ss########ss..',
      '...s.s....s.s...',
      '...s.s....s.s...',
    ],
    blink: [
      '..XX........XX..',
      '..####....####..',
      '.##############.',
      '..############..',
      '..##oo####oo##..',
      'X.############.X',
      'XX#UUUUUUUUUU#XX',
      '..ss########ss..',
      '...s.s....s.s...',
      '...s.s....s.s...',
    ],
  }),
})

function getMascotRoster(mode) {
  if (mode === 'deepy') return ['deepy']
  if (mode === 'crab') return ['crab', 'cat']
  if (mode === 'quad') return ['deepy', 'crab', 'cat', 'dragon']
  return []
}

function detectDshPetService(ctx) {
  try {
    if (ctx && typeof ctx.get === 'function' && ctx.get('petApi7340')) return true
  } catch {
    // ignore Cordis lookup errors
  }
  try {
    if (typeof document !== 'undefined' && document.querySelector('[id*="dsh-pet"], [data-dsh-pet]')) return true
  } catch {
    // ignore DOM lookup errors
  }
  return false
}

function loadSavedPos() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(MASCOT_POS_KEY) : null
    if (!raw) return null
    const p = JSON.parse(raw)
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) return { x: p.x, y: p.y }
  } catch {
    // ignore
  }
  return null
}

function savePos(x, y) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(MASCOT_POS_KEY, JSON.stringify({ x, y }))
  } catch {
    // ignore
  }
}

function createPixelMascotsController(store, hostCtx = null) {
  if (typeof document === 'undefined' || !document.body) {
    return { isDshPetPresent: () => false, dispose() {} }
  }

  let stage = null
  let canvas = null
  let ctx = null
  let nextTimer = 0
  let destroyed = false
  let blurred = false
  let tick = 0
  let lastActivityAt = Date.now()
  let lastTypingAt = 0
  let hopUntil = 0
  let pos = loadSavedPos()
  let dragging = false
  let movedDuringDrag = false
  let dragOffX = 0
  let dragOffY = 0

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const isDshPetPresent = () => detectDshPetService(hostCtx)

  const batterySaverActive = () => document.documentElement?.getAttribute('data-dsh-prism-battery-saver') === '1'

  const isEnabled = () => {
    const cfg = store.get()
    if (!cfg.enabled || cfg.mascot === 'off' || batterySaverActive()) return false
    if (isDshPetPresent()) return false
    return getMascotRoster(cfg.mascot).length > 0
  }

  const resolveMood = (now) => {
    if (now < hopUntil) return 'hop'
    if (now - lastTypingAt < 1100) return 'typing'
    try {
      if (document.querySelector('[data-chat-running]')) return 'thinking'
    } catch { /* ignore */ }
    if (now - lastActivityAt > 45000) return 'sleeping'
    return 'idle'
  }

  const applyPosition = () => {
    if (!stage) return
    const w = canvas ? canvas.width : 46
    const h = canvas ? canvas.height : 33
    const vw = window.innerWidth || 1280
    const vh = window.innerHeight || 800
    if (!pos) {
      pos = { x: Math.max(12, vw - w - 72), y: Math.max(12, vh - h - 22) }
    }
    const clampedX = Math.max(4, Math.min(vw - w - 4, pos.x))
    const clampedY = Math.max(4, Math.min(vh - h - 4, pos.y))
    stage.style.left = `${Math.round(clampedX)}px`
    stage.style.top = `${Math.round(clampedY)}px`
  }

  const ensureStage = (rosterLen) => {
    const cellW = Math.round(MASCOT_SPRITE_W * MASCOT_PX)
    const cellH = Math.round(MASCOT_SPRITE_H * MASCOT_PX)
    const w = rosterLen * (cellW + 6)
    const h = cellH + 8
    if (!stage || !stage.isConnected) {
      const existing = document.getElementById(MASCOT_STAGE_ID)
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
      stage = document.createElement('div')
      stage.id = MASCOT_STAGE_ID
      stage.setAttribute('role', 'button')
      stage.setAttribute('aria-label', createTranslator(store.get().language).t('mascotStage'))

      stage.addEventListener('pointerdown', (ev) => {
        if (ev.button !== 0) return
        dragging = true
        movedDuringDrag = false
        const rect = stage.getBoundingClientRect ? stage.getBoundingClientRect() : { left: pos?.x || 0, top: pos?.y || 0 }
        dragOffX = ev.clientX - rect.left
        dragOffY = ev.clientY - rect.top
        if (typeof stage.setPointerCapture === 'function') {
          try { stage.setPointerCapture(ev.pointerId) } catch { /* ignore */ }
        }
      })

      stage.addEventListener('pointermove', (ev) => {
        if (!dragging) return
        movedDuringDrag = true
        pos = { x: ev.clientX - dragOffX, y: ev.clientY - dragOffY }
        applyPosition()
      })

      stage.addEventListener('pointerup', () => {
        if (!dragging) return
        dragging = false
        if (movedDuringDrag && pos) {
          savePos(Math.round(pos.x), Math.round(pos.y))
        } else {
          const now = Date.now()
          lastActivityAt = now
          hopUntil = now + 720
          scheduleNext(0)
        }
      })

      canvas = document.createElement('canvas')
      stage.appendChild(canvas)
      document.body.appendChild(stage)
      ctx = canvas.getContext ? canvas.getContext('2d') : null
    }
    if (canvas && (canvas.width !== w || canvas.height !== h)) {
      canvas.width = w
      canvas.height = h
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
    }
    applyPosition()
  }

  const drawSprite = (species, xOff, yOff, mood, isBlink) => {
    const pal = MASCOT_PALETTES[species] || MASCOT_PALETTES.deepy
    const set = MASCOT_SPRITES[species] || MASCOT_SPRITES.deepy
    let grid = isBlink ? set.blink : set.open
    if (species === 'deepy' && (mood === 'thinking' || mood === 'hop') && set.spout && (tick % 4 < 2)) {
      grid = set.spout
    }
    for (let r = 0; r < grid.length; r++) {
      const row = grid[r]
      for (let c = 0; c < row.length; c++) {
        const ch = row[c]
        if (ch === '.') continue
        const color = pal[ch]
        if (!color) continue
        ctx.fillStyle = color
        ctx.fillRect(Math.round(xOff + c * MASCOT_PX), Math.round(yOff + r * MASCOT_PX), Math.ceil(MASCOT_PX), Math.ceil(MASCOT_PX))
      }
    }
  }

  const clearTimers = () => {
    if (nextTimer) { clearTimeout(nextTimer); nextTimer = 0 }
  }

  const renderAndPlan = () => {
    nextTimer = 0
    if (destroyed || document.hidden || blurred || !isEnabled()) return
    const roster = getMascotRoster(store.get().mascot)
    ensureStage(roster.length)
    if (!ctx || !canvas) return

    const now = Date.now()
    const mood = resolveMood(now)
    const rm = reducedMotion() || store.get().motionLevel === 'off'
    const slotW = Math.round(MASCOT_SPRITE_W * MASCOT_PX) + 6
    const isBlink = mood === 'sleeping' || (mood === 'idle' && (tick % 2 === 1))

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    for (let i = 0; i < roster.length; i++) {
      let bob = 0
      if (!rm) {
        if (mood === 'hop') bob = -Math.round(Math.abs(Math.sin((tick + i) * 0.9)) * 6)
        else if (mood === 'typing') bob = (tick + i) % 2 === 0 ? -2 : 0
        else if (mood === 'thinking') bob = Math.round(Math.sin((tick + i * 2) * 0.5) * 2)
      }
      drawSprite(roster[i], i * slotW + 3, 6 + bob, mood, isBlink)
    }

    tick = (tick + 1) & 1023
    if (rm) return
    const delay = (mood === 'hop' || mood === 'typing' || mood === 'thinking')
      ? 160
      : (mood === 'sleeping' ? 8000 : (isBlink ? 180 : 3600))
    nextTimer = setTimeout(renderAndPlan, delay)
  }

  const scheduleNext = (delayMs = 0) => {
    clearTimers()
    if (destroyed || document.hidden || blurred || !isEnabled()) return
    nextTimer = setTimeout(renderAndPlan, delayMs)
  }

  const sync = () => {
    if (destroyed) return
    if (!isEnabled()) {
      clearTimers()
      if (stage) stage.style.display = 'none'
      return
    }
    const roster = getMascotRoster(store.get().mascot)
    ensureStage(roster.length)
    if (stage) stage.style.display = 'block'
    scheduleNext(0)
  }

  const onInput = () => {
    const now = Date.now()
    lastActivityAt = now
    lastTypingAt = now
    if (!destroyed && isEnabled()) scheduleNext(0)
  }

  const onResize = () => { if (stage && isEnabled()) applyPosition() }
  const onVis = () => { if (document.hidden) clearTimers(); else sync() }
  const onBlur = () => { blurred = true; clearTimers() }
  const onFocus = () => { blurred = false; sync() }
  const onBatterySaver = () => { if (blurred) clearTimers(); else sync() }

  document.addEventListener('input', onInput, true)
  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  window.addEventListener('resize', onResize, { passive: true })
  window.addEventListener('dsh-prism-battery-saver-change', onBatterySaver)

  const unsub = store.subscribe(sync)
  sync()

  return {
    isDshPetPresent,
    dispose() {
      destroyed = true
      clearTimers()
      unsub()
      document.removeEventListener('input', onInput, true)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('dsh-prism-battery-saver-change', onBatterySaver)
      if (stage && stage.parentNode) stage.parentNode.removeChild(stage)
      stage = null
      canvas = null
      ctx = null
    },
  }
}

    // === src/client/features/liquid-vial.js ===
/**
 * Phase 4 — Lightweight 24-Node Shallow-Water Context Vial (`#dsh-prism-vial-hud`)
 *
 * Wave P3 optimized for DeepSeek Harness (v1.0.1, GPL-3.0-only):
 * - Compact 26x48px smoked-glass capsule tucked cleanly above bottom-right controls.
 * - Zero `main.textContent` full-DOM serialization loops: reads lightweight
 *   visible token counters or samples at most 32 message blocks on debounced updates.
 * - Automatic 0fps sleep once damped wave energy settles.
 */


const VIAL_HUD_ID = 'dsh-prism-vial-hud'
const VIAL_NODES = 24
const VIAL_FIXED_DT = 1 / 120

function createShallowWaterVialPhysics(initialFill = 0.16) {
  const waveH = new Float32Array(VIAL_NODES)
  const waveV = new Float32Array(VIAL_NODES)
  let fill = Math.max(0.06, Math.min(0.95, Number.isFinite(initialFill) ? initialFill : 0.16))
  let targetFill = fill
  let tiltAngle = 0
  let tiltVel = 0
  let streaming = false
  let streamClock = 0
  let accumulator = 0
  const bubbles = []

  const spawnBubble = (normX = 0) => {
    if (bubbles.length >= 6) bubbles.shift()
    bubbles.push({
      nx: Math.max(-0.72, Math.min(0.72, normX + (Math.random() - 0.5) * 0.3)),
      ny: 0.90 - Math.random() * 0.12,
      vy: -(0.24 + Math.random() * 0.20),
      r: 0.9 + Math.random() * 0.9,
      alpha: 0.78,
    })
  }

  const injectSlosh = (impulse = 1.4) => {
    const s = Math.max(-3.6, Math.min(3.6, Number(impulse) || 0))
    tiltVel += s * 1.8
    for (let i = 0; i < VIAL_NODES; i++) {
      const nm = (i / (VIAL_NODES - 1)) * 2 - 1
      waveV[i] += nm * s * 16.0 + Math.sin(nm * 4.0) * Math.abs(s) * 3.5
    }
    if (Math.abs(s) > 0.7) spawnBubble(s > 0 ? 0.25 : -0.25)
  }

  const subStep = (dt) => {
    const df = targetFill - fill
    fill = Math.abs(df) < 0.0002 ? targetFill : fill + df * Math.min(1, dt * 5.5)

    const omega = 7.2
    const zeta = 0.42
    let torque = 0
    if (streaming) {
      streamClock += dt
      torque = Math.sin(streamClock * 1.6) * 0.20 + Math.sin(streamClock * 2.8 + 1.0) * 0.08
    }
    const acc = -2 * zeta * omega * tiltVel - omega * omega * tiltAngle + torque
    tiltVel += acc * dt
    tiltAngle = Math.max(-0.44, Math.min(0.44, tiltAngle + tiltVel * dt))
    if (!streaming && Math.abs(tiltAngle) < 0.0004 && Math.abs(tiltVel) < 0.0012) {
      tiltAngle = 0
      tiltVel = 0
    }

    const c2 = 360.0
    const damp = 2.75
    const restore = 26.0
    const pump = -acc * 0.28
    for (let i = 0; i < VIAL_NODES; i++) {
      const hL = i > 0 ? waveH[i - 1] : waveH[0]
      const hR = i < VIAL_NODES - 1 ? waveH[i + 1] : waveH[VIAL_NODES - 1]
      const lap = hL + hR - 2 * waveH[i]
      const norm = (i / (VIAL_NODES - 1)) * 2 - 1
      const a = c2 * lap - damp * waveV[i] - restore * waveH[i] + pump * norm
      waveV[i] = Math.max(-60, Math.min(60, waveV[i] + a * dt))
    }
    for (let i = 0; i < VIAL_NODES; i++) {
      waveH[i] = Math.max(-14, Math.min(14, waveH[i] + waveV[i] * dt))
    }

    const surfaceNy = 1 - fill
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i]
      b.ny += b.vy * dt
      b.alpha -= dt * 0.25
      if (b.ny <= surfaceNy + 0.04 || b.alpha <= 0.05) bubbles.splice(i, 1)
    }
  }

  const step = (dtSec) => {
    const clamped = Math.max(0, Math.min(0.05, Number(dtSec) || 0))
    accumulator += clamped
    let steps = 0
    while (accumulator >= VIAL_FIXED_DT && steps < 8) {
      subStep(VIAL_FIXED_DT)
      accumulator -= VIAL_FIXED_DT
      steps++
    }
  }

  const getEnergy = () => {
    let e = Math.abs(tiltAngle) * 12 + Math.abs(tiltVel) * 2 + Math.abs(targetFill - fill) * 20
    for (let i = 0; i < VIAL_NODES; i++) {
      e += Math.abs(waveH[i]) + Math.abs(waveV[i]) * 0.05
    }
    return e + bubbles.length * 0.4
  }

  return {
    waveH,
    bubbles,
    step,
    injectSlosh,
    spawnBubble,
    getEnergy,
    getFill: () => fill,
    getTilt: () => tiltAngle,
    setTargetFill: (v) => { targetFill = Math.max(0.06, Math.min(0.95, Number(v) || 0.06)) },
    setStreaming: (v) => { streaming = Boolean(v) },
    isStreaming: () => streaming,
  }
}

function estimateDshContextTokens() {
  if (typeof document === 'undefined' || !document.body) return { tokens: 0, exact: false }
  try {
    // 1. Check lightweight explicit token counters only (never full-DOM class wildcard scans)
    const explicit = document.querySelectorAll('[data-testid*="token"], [data-testid*="context"]')
    for (let i = 0; i < explicit.length && i < 8; i++) {
      const txt = (explicit[i].textContent || '').trim()
      const km = /(\d+(?:\.\d+)?)\s*k\b/i.exec(txt)
      if (km) return { tokens: Math.round(parseFloat(km[1]) * 1000), exact: true }
    }
    // 2. Sample at most 32 markdown/article blocks instead of serializing all of <main>
    const blocks = document.querySelectorAll('article, .markdown-body')
    if (blocks.length > 0) {
      let chars = 0
      const limit = Math.min(blocks.length, 32)
      for (let i = 0; i < limit; i++) chars += (blocks[i].textContent || '').length
      if (blocks.length > limit) chars = Math.round((chars / limit) * blocks.length)
      return { tokens: Math.max(400, Math.round(chars / 2.6)), exact: false }
    }
    return { tokens: 600, exact: false }
  } catch {
    return { tokens: 600, exact: false }
  }
}

function createLiquidVialController(store) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {} }
  }

  const phys = createShallowWaterVialPhysics(0.14)
  let hud = null
  let canvas = null
  let ctx = null
  let labelEl = null
  let rafId = 0
  let pollTimer = 0
  let lastFrameAt = 0
  let destroyed = false
  let blurred = false
  let lastTokens = 600

  const W = 26
  const H = 48

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const isEnabled = () => {
    const cfg = store.get()
    return Boolean(cfg.enabled && cfg.vialEnabled)
  }

  const formatK = (tokens) => {
    if (tokens >= 1000) return `${(tokens / 1000).toFixed(tokens >= 10000 ? 0 : 1)}K`
    return `${tokens}`
  }

  const ensureHud = () => {
    if (hud && hud.isConnected) return Boolean(ctx)
    const existing = document.getElementById(VIAL_HUD_ID)
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
    hud = document.createElement('div')
    hud.id = VIAL_HUD_ID
    hud.setAttribute('role', 'button')
    hud.setAttribute('aria-label', createTranslator(store.get().language).t('vialAriaLabel'))
    hud.addEventListener('click', () => {
      phys.injectSlosh((Math.random() > 0.5 ? 1 : -1) * 1.9)
      scheduleFrame()
    })

    canvas = document.createElement('canvas')
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    canvas.style.width = `${W}px`
    canvas.style.height = `${H}px`
    ctx = canvas.getContext ? canvas.getContext('2d') : null

    labelEl = document.createElement('div')
    labelEl.className = 'op-vial-label'
    labelEl.textContent = '0.6K'

    hud.appendChild(canvas)
    hud.appendChild(labelEl)
    document.body.appendChild(hud)
    return Boolean(ctx)
  }

  const pickLiquidColors = (fill) => {
    const cfg = store.get()
    if (fill > 0.82) return ['#F59E0B', '#EF4444', 'rgba(254, 215, 170, 0.85)']
    if (fill > 0.60) return ['#8B5CF6', '#6366F1', 'rgba(221, 214, 254, 0.85)']
    if (cfg.palette === 'warm') return ['#F0A37E', '#D97757', 'rgba(255, 237, 213, 0.85)']
    return ['#5CC6FC', '#3186FF', 'rgba(224, 242, 254, 0.90)']
  }

  const draw = () => {
    if (!ctx || !canvas) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W, H)

    const padX = 4
    const padY = 3
    const tubeW = W - padX * 2
    const tubeH = H - padY * 2
    const rad = tubeW * 0.45

    ctx.save()
    ctx.beginPath()
    ctx.moveTo(padX + rad, padY)
    ctx.arcTo(padX + tubeW, padY, padX + tubeW, padY + tubeH, rad)
    ctx.arcTo(padX + tubeW, padY + tubeH, padX, padY + tubeH, rad)
    ctx.arcTo(padX, padY + tubeH, padX, padY, rad)
    ctx.arcTo(padX, padY, padX + tubeW, padY, rad)
    ctx.closePath()
    ctx.clip()

    const fill = phys.getFill()
    const tilt = phys.getTilt()
    const baseY = padY + tubeH * (1 - fill)
    const [topCol, botCol, meniscusCol] = pickLiquidColors(fill)

    const grad = ctx.createLinearGradient(0, baseY - 4, 0, padY + tubeH)
    grad.addColorStop(0, topCol)
    grad.addColorStop(1, botCol)

    ctx.beginPath()
    ctx.moveTo(padX - 2, padY + tubeH + 2)
    for (let i = 0; i < VIAL_NODES; i++) {
      const frac = i / (VIAL_NODES - 1)
      const x = padX + frac * tubeW
      const offsetX = (frac - 0.5) * tubeW
      const y = baseY + Math.tan(tilt) * offsetX + phys.waveH[i] * 0.42
      ctx.lineTo(x, y)
    }
    ctx.lineTo(padX + tubeW + 2, padY + tubeH + 2)
    ctx.closePath()
    ctx.fillStyle = grad
    ctx.fill()

    ctx.beginPath()
    for (let i = 0; i < VIAL_NODES; i++) {
      const frac = i / (VIAL_NODES - 1)
      const x = padX + frac * tubeW
      const offsetX = (frac - 0.5) * tubeW
      const y = baseY + Math.tan(tilt) * offsetX + phys.waveH[i] * 0.42
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = meniscusCol
    ctx.lineWidth = 1.2
    ctx.stroke()

    for (let i = 0; i < phys.bubbles.length; i++) {
      const b = phys.bubbles[i]
      ctx.beginPath()
      ctx.arc(padX + tubeW * (0.5 + b.nx * 0.4), padY + tubeH * b.ny, b.r, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255,255,255,${(b.alpha * 0.65).toFixed(2)})`
      ctx.fill()
    }
    ctx.restore()

    ctx.beginPath()
    ctx.moveTo(padX + rad, padY)
    ctx.arcTo(padX + tubeW, padY, padX + tubeW, padY + tubeH, rad)
    ctx.arcTo(padX + tubeW, padY + tubeH, padX, padY + tubeH, rad)
    ctx.arcTo(padX, padY + tubeH, padX, padY, rad)
    ctx.arcTo(padX, padY, padX + tubeW, padY, rad)
    ctx.closePath()
    ctx.strokeStyle = document.body.hasAttribute('data-ds-dark-theme')
      ? 'rgba(218,228,255,0.26)'
      : 'rgba(15,23,42,0.22)'
    ctx.lineWidth = 1.1
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(padX + 3, padY + 7)
    ctx.lineTo(padX + 3, padY + tubeH - 9)
    ctx.strokeStyle = 'rgba(255,255,255,0.34)'
    ctx.lineWidth = 1.1
    ctx.lineCap = 'round'
    ctx.stroke()
  }

  const cancelFrame = () => {
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
    rafId = 0
  }

  const frame = (now) => {
    rafId = 0
    if (destroyed || document.hidden || blurred || !isEnabled()) return
    const dt = lastFrameAt ? (now - lastFrameAt) / 1000 : 1 / 60
    lastFrameAt = now
    if (!reducedMotion() && store.get().motionLevel !== 'off') phys.step(dt)
    draw()
    if (!reducedMotion() && store.get().motionLevel !== 'off' && (phys.isStreaming() || phys.getEnergy() > 0.08)) {
      rafId = requestAnimationFrame(frame)
    }
  }

  const scheduleFrame = () => {
    if (destroyed || rafId || document.hidden || blurred || !isEnabled()) return
    lastFrameAt = typeof performance !== 'undefined' ? performance.now() : Date.now()
    if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(frame)
  }

  const pollContext = () => {
    if (destroyed || !isEnabled() || document.hidden || blurred) return
    const cfg = store.get()
    const ceiling = (Number(cfg.vialCeilingK) || 200) * 1000
    const { tokens } = estimateDshContextTokens()
    const fill = Math.max(0.08, Math.min(0.95, tokens / ceiling))
    const activeStream = Boolean(document.querySelector('[data-chat-running]'))

    phys.setStreaming(activeStream)
    if (Math.abs(tokens - lastTokens) > 150) {
      phys.injectSlosh(tokens > lastTokens ? 0.55 : -0.4)
      lastTokens = tokens
    }
    phys.setTargetFill(fill)
    if (labelEl) labelEl.textContent = formatK(tokens)
    if (hud) {
      hud.title = createTranslator(cfg.language).t('pulseVialUsage')
        .replace('{used}', formatK(tokens))
        .replace('{max}', String(cfg.vialCeilingK))
    }
    scheduleFrame()
  }

  const sync = () => {
    if (destroyed) return
    if (!isEnabled()) {
      cancelFrame()
      if (hud) hud.style.display = 'none'
      return
    }
    ensureHud()
    if (hud) hud.style.display = 'flex'
    pollContext()
    draw()
  }

  const onInput = () => {
    if (!isEnabled()) return
    phys.injectSlosh(0.35)
    scheduleFrame()
  }

  const onVis = () => { if (document.hidden) cancelFrame(); else scheduleFrame() }
  const onBlur = () => { blurred = true; cancelFrame() }
  const onFocus = () => { blurred = false; scheduleFrame() }

  document.addEventListener('input', onInput, true)
  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  pollTimer = setInterval(pollContext, 6000)

  const unsub = store.subscribe(sync)
  sync()

  return {
    physics: phys,
    dispose() {
      destroyed = true
      cancelFrame()
      if (pollTimer) clearInterval(pollTimer)
      pollTimer = 0
      unsub()
      document.removeEventListener('input', onInput, true)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      if (hud && hud.parentNode) hud.parentNode.removeChild(hud)
      hud = null
      canvas = null
      ctx = null
      labelEl = null
    },
  }
}

    // === src/client/features/vial-core.js ===
/**
 * Optical WebGL2 Physical Water Vial Renderer & 24-Node Shallow-Water Physics.
 *
 * Adapted for DeepSeek Harness (DSH) from Obsidian Prism (`RMvdesi/obsidian-prism`,
 * `vial-core.js`, GPL-3.0-only). Renders a 96x220 borosilicate / dark-obsidian glass
 * capsule via a `#version 300 es` WebGL2 fragment shader (with automatic high-craft
 * 2D fallback & context-loss recovery):
 *   - Exact capsule SDF glass walls, Fresnel air-chamber backing & dome specular
 *   - 24-node 1D damped shallow-water waves + gravity pendulum tilt physics
 *   - 3D perspective elliptical meniscus, capillary wall climb & iridescent wave blade
 *   - 3-octave FBM ionized plasma column + weightless drifting micrometer stardust
 *   - Rising 3D bubbles, falling ionized droplets, and residual glass wetting films
 *   - Right-side dynamic laser graduated token scale ruler (25% / 50% / 75%)
 *   - Interactive pointer finger-poke, click splash droplet, and hover-slice focus ring
 *
 * License: GPL-3.0-only — see LICENSE, NOTICE, and THIRD_PARTY_NOTICES.md.
 */

const DSH_VIAL_CORE = (() => {
  const WAVE_NODES = 24
  const TUBE_X = 34
  const TUBE_OUT_R = 21.6
  const TUBE_IN_R = 19.6
  const LIP_Y = 18.5
  const TOP_OUT = 18.5
  const TOP_IN = 20.5
  const RC_TOP_OUT = 14.5
  const RC_TOP_IN = 12.5
  const HEM_Y = 175.0
  const FLOOR_OUT = 198.0
  const FLOOR_IN = 195.0
  const RC_OUT = 14.5
  const RC_IN = 12.5
  const FIXED_DT = 1 / 120
  const MAX_FRAME_DT = 0.05
  const MAX_SUBSTEPS = 8
  const GRAVITY = 460.0
  const SETTLE_MIN_AGE_SEC = 1.1

  const clampFillVal = (v) => Math.max(0.06, Math.min(0.95, Number.isFinite(+v) ? +v : 0.46))

  function createWaterVialPhysics(initialOptions = {}) {
    const waveH = new Float32Array(WAVE_NODES)
    const waveV = new Float32Array(WAVE_NODES)
    let fill = clampFillVal(initialOptions.fill ?? 0.46)
    let targetFill = fill
    let streaming = initialOptions.streaming !== false
    let tiltAngle = 0
    let tiltVel = 0
    let wetLeft = 0
    let wetRight = 0
    let pendantProgress = 0
    let dropCooldown = 0
    let streamClock = 0
    let dustCooldown = 0.42
    let accumulator = 0
    let tiltAcc = 0
    const fallingDrops = []
    const bubbles = []
    const dropPool = []
    const bubblePool = []

    const getSurfaceYNormalized = () => 1 - fill
    const getSurfacePixelY = () => (HEM_Y + 14) - fill * ((HEM_Y + 14) - (LIP_Y + 8))

    const sampleWaveAt = (nx) => {
      const t = Math.max(0, Math.min(1, (nx + 1) * 0.5)) * (WAVE_NODES - 1)
      const i0 = Math.min(WAVE_NODES - 2, Math.floor(t))
      const f = t - i0
      return waveH[i0] * (1 - f) + waveH[i0 + 1] * f
    }

    const localSurfaceY = (xPx) => getSurfacePixelY() + Math.tan(tiltAngle) * xPx + sampleWaveAt(xPx / TUBE_IN_R)

    const boreHalfWidthAt = (yPx) => {
      if (yPx <= TOP_IN || yPx >= FLOOR_IN) return 0
      const cyTop = TOP_IN + RC_TOP_IN
      if (yPx < cyTop) {
        const dt = cyTop - yPx
        return TUBE_IN_R - RC_TOP_IN + Math.sqrt(Math.max(0, RC_TOP_IN * RC_TOP_IN - dt * dt))
      }
      const db = yPx - (FLOOR_IN - RC_IN)
      return db <= 0
        ? TUBE_IN_R
        : db >= RC_IN
          ? TUBE_IN_R - RC_IN
          : TUBE_IN_R - RC_IN + Math.sqrt(Math.max(0, RC_IN * RC_IN - db * db))
    }

    const spawnSplashBubbles = (normX, count, gentle = false) => {
      const surfY = getSurfacePixelY()
      for (let i = 0; i < count; i += 1) {
        if (bubbles.length >= 10) bubblePool.push(bubbles.shift())
        const b = bubblePool.pop() || {}
        const jx = (Math.random() - 0.5) * 8.0
        b.y = gentle
          ? Math.min(HEM_Y + 10, Math.max(surfY + 14, FLOOR_IN - 12 - Math.random() * 18))
          : Math.min(HEM_Y + 11, surfY + 5 + Math.random() * 14)
        b.r = gentle ? 0.95 + Math.random() * 0.65 : 1.3 + Math.random() * 1.45
        const maxX = Math.max(2, boreHalfWidthAt(b.y) - b.r - 1.2)
        b.x = Math.max(-maxX, Math.min(maxX, normX * (TUBE_IN_R - 4) + jx))
        b.vx = (Math.random() - 0.5) * (gentle ? 3.5 : 9.0)
        b.vy = gentle ? -(14 + Math.random() * 9) : -(22 + Math.random() * 24)
        b.phase = Math.random() * Math.PI * 2
        b.aspect = 1.0
        b.alpha = gentle ? 0.72 : 0.92
        b.gentle = gentle
        bubbles.push(b)
      }
    }

    const injectWaveRange = (cN, wN, aV) => {
      const idxF = Math.max(0, Math.min(WAVE_NODES - 1, ((cN + 1) * 0.5) * (WAVE_NODES - 1)))
      for (let i = 0; i < WAVE_NODES; i += 1) {
        const d = Math.abs(i - idxF)
        if (d <= wN) {
          waveV[i] = Math.max(
            -65,
            Math.min(65, waveV[i] + aV * 0.5 * (1 + Math.cos((d / Math.max(1, wN)) * Math.PI)))
          )
        }
      }
    }

    const injectSlosh = (impulse = 1.6) => {
      const s = Math.max(-3.8, Math.min(3.8, Number(impulse) || 0))
      tiltVel += s * 1.85
      for (let i = 0; i < WAVE_NODES; i += 1) {
        const nm = (i / (WAVE_NODES - 1)) * 2 - 1
        waveV[i] += nm * s * 18.0 + Math.sin(nm * 4.2) * Math.abs(s) * 4.2
      }
      if (Math.abs(s) > 0.85) spawnSplashBubbles(s > 0 ? 0.25 : -0.25, 2, false)
    }

    const injectTilt = (angleOrImpulse = 0.18) => {
      const s = Math.max(-1.6, Math.min(1.6, Number(angleOrImpulse) || 0))
      tiltAngle = Math.max(-0.48, Math.min(0.48, tiltAngle + s * 0.45))
      tiltVel += s * 2.2
      for (let i = 0; i < WAVE_NODES; i += 1) {
        waveV[i] += ((i / (WAVE_NODES - 1)) * 2 - 1) * s * 12.0
      }
    }

    const injectFingerPoke = (normX = 0, normY = 0.5, vx = 0, vy = 0) => {
      const nx = Math.max(-1, Math.min(1, normX))
      const pushX = Math.max(-2.6, Math.min(2.6, vx * 0.14))
      if (Math.abs(normY - getSurfaceYNormalized()) < 0.22) {
        injectWaveRange(nx, 4.5, -24 + vy * 1.4)
        tiltVel += pushX * 0.62
        if (nx < -0.35) wetLeft = Math.min(0.42, wetLeft + 0.16)
        if (nx > 0.35) wetRight = Math.min(0.42, wetRight + 0.16)
        spawnSplashBubbles(nx * 0.7, 2, false)
      } else {
        injectWaveRange(nx, 3.2, -11.5)
        tiltVel += (pushX !== 0 ? pushX : nx * 0.4) * 0.44
      }
    }

    const spawnDropletNow = () => {
      if (fallingDrops.length >= 4) return
      pendantProgress = 0
      dropCooldown = 0.72
      const d = dropPool.pop() || {}
      d.x = (Math.random() - 0.5) * 1.8
      d.y = LIP_Y + 5.0
      d.vx = 0
      d.vy = 38.0
      d.r = 2.55
      fallingDrops.push(d)
    }

    const computeEnergy = () => {
      let e = 0
      for (let i = 0; i < WAVE_NODES; i += 1) e += Math.abs(waveH[i]) + Math.abs(waveV[i]) * 0.05
      return e
    }

    const subStep = (dt) => {
      const diffFill = targetFill - fill
      if (Math.abs(diffFill) < 0.00018) {
        fill = targetFill
      } else {
        fill += diffFill * Math.min(1, dt * 6.0)
      }

      // 1. Damped gravity pendulum
      const omegaT = 7.2
      const zetaT = 0.40
      let streamTorque = 0
      if (streaming) {
        streamClock += dt
        streamTorque = Math.sin(streamClock * 1.55) * 0.22 + Math.sin(streamClock * 2.7 + 1.1) * 0.09
      }
      const accT = -2 * zetaT * omegaT * tiltVel - omegaT * omegaT * tiltAngle + streamTorque
      tiltAcc = accT
      tiltVel += accT * dt
      tiltAngle = Math.max(-0.48, Math.min(0.48, tiltAngle + tiltVel * dt))
      if (!streaming && Math.abs(tiltAngle) < 0.00035 && Math.abs(tiltVel) < 0.0012) {
        tiltAngle = 0
        tiltVel = 0
        tiltAcc = 0
      }
      const sinT = Math.sin(tiltAngle)
      const cosT = Math.cos(tiltAngle)

      if (tiltAngle < -0.11) wetLeft = Math.max(wetLeft, Math.min(0.42, (-tiltAngle - 0.08) * 1.15))
      if (tiltAngle > 0.11) wetRight = Math.max(wetRight, Math.min(0.42, (tiltAngle - 0.08) * 1.15))

      // 2. 24-node 1D damped shallow-water waves
      const c2 = 380.0
      const damp = 2.65
      const restore = 26.0
      const tiltPump = -tiltAcc * 0.30
      for (let i = 0; i < WAVE_NODES; i += 1) {
        const hL = i > 0 ? waveH[i - 1] : waveH[0]
        const hR = i < WAVE_NODES - 1 ? waveH[i + 1] : waveH[WAVE_NODES - 1]
        const lap = hL + hR - 2 * waveH[i]
        const norm = (i / (WAVE_NODES - 1)) * 2 - 1
        const acc = c2 * lap - damp * waveV[i] - restore * waveH[i] + tiltPump * norm
        waveV[i] += acc * dt
      }
      let sumH = 0
      for (let i = 0; i < WAVE_NODES; i += 1) {
        waveH[i] = Math.max(-10, Math.min(10, waveH[i] + waveV[i] * dt))
        sumH += waveH[i]
      }
      const meanFix = (sumH / WAVE_NODES) * 0.025
      let restEnergy = 0
      for (let i = 0; i < WAVE_NODES; i += 1) {
        waveH[i] -= meanFix
        restEnergy += Math.abs(waveH[i]) + Math.abs(waveV[i]) * 0.05
      }
      if (!streaming && tiltAngle === 0 && tiltVel === 0 && restEnergy < 0.05) {
        waveH.fill(0)
        waveV.fill(0)
      }

      const runL = -waveH[0] - 1.2
      const runR = -waveH[WAVE_NODES - 1] - 1.2
      if (runL > 0) wetLeft = Math.max(wetLeft, Math.min(0.42, runL * 0.035))
      if (runR > 0) wetRight = Math.max(wetRight, Math.min(0.42, runR * 0.035))
      wetLeft = Math.max(0, wetLeft - dt * 0.14)
      wetRight = Math.max(0, wetRight - dt * 0.14)

      // 3. Falling droplets & buoyant micro-bubbles
      pendantProgress = Math.max(0, pendantProgress - dt * 2.0)
      if (dropCooldown > 0) dropCooldown = Math.max(0, dropCooldown - dt)
      if (streaming && fill > 0.10 && !fallingDrops.length) {
        dustCooldown -= dt
        if (dustCooldown <= 0 && bubbles.length < 4) {
          dustCooldown = 0.62 + Math.random() * 0.45
          spawnSplashBubbles((Math.random() - 0.5) * 1.1, 1, true)
        }
      }
      for (let i = fallingDrops.length - 1; i >= 0; i -= 1) {
        const d = fallingDrops[i]
        d.vx += -GRAVITY * sinT * dt
        d.vy += GRAVITY * cosT * dt
        d.x += d.vx * dt
        d.y += d.vy * dt
        const limD = Math.max(0, boreHalfWidthAt(d.y) - d.r - 0.6)
        if (d.x < -limD) {
          d.x = -limD
          d.vx = Math.abs(d.vx) * 0.12
          wetLeft = Math.max(wetLeft, 0.12)
        } else if (d.x > limD) {
          d.x = limD
          d.vx = -Math.abs(d.vx) * 0.12
          wetRight = Math.max(wetRight, 0.12)
        }
        if (d.y >= localSurfaceY(d.x) - 1.5) {
          const nx = d.x / TUBE_IN_R
          injectWaveRange(nx, 4.2, -32.0)
          spawnSplashBubbles(nx, 3, false)
          dropPool.push(d)
          fallingDrops.splice(i, 1)
        }
      }
      for (let i = bubbles.length - 1; i >= 0; i -= 1) {
        const b = bubbles[i]
        b.phase += dt * (b.gentle ? 3.8 : 5.8 + 2.0 / b.r)
        const rise = b.gentle ? 16 + b.r * 5 : 25 + b.r * 8
        const relax = Math.min(1, dt * 3.0)
        b.vx += (sinT * rise - b.vx) * relax
        b.vy += (-cosT * rise - b.vy) * relax
        const wob = Math.sin(b.phase) * (b.gentle ? 3.2 : 5.6 + b.r * 2.2)
        b.x += (b.vx + cosT * wob) * dt
        b.y += (b.vy + sinT * wob) * dt
        b.aspect = 1 + (b.gentle ? 0.10 : 0.18) * Math.sin(b.phase * 2 + 0.6)
        const limB = Math.max(0, boreHalfWidthAt(b.y) - b.r - 1.0)
        b.x = Math.max(-limB, Math.min(limB, b.x))
        b.y = Math.min(HEM_Y + 11, b.y)
        if (b.y <= localSurfaceY(b.x) + 2.5) {
          injectWaveRange(b.x / TUBE_IN_R, 2.0, b.gentle ? -0.6 : -4.4)
          bubblePool.push(b)
          bubbles.splice(i, 1)
        }
      }
    }

    const step = (dtRaw) => {
      accumulator += Math.max(0.001, Math.min(MAX_FRAME_DT, Number(dtRaw || 0.016)))
      let n = 0
      while (accumulator >= FIXED_DT && n < MAX_SUBSTEPS) {
        subStep(FIXED_DT)
        accumulator -= FIXED_DT
        n += 1
      }
      if (n >= MAX_SUBSTEPS) accumulator = 0
    }

    const isSettled = () => !streaming
      && !fallingDrops.length
      && !bubbles.length
      && Math.abs(targetFill - fill) < 0.001
      && Math.abs(tiltAngle) < 0.005
      && Math.abs(tiltVel) < 0.015
      && computeEnergy() < 0.24
      && wetLeft < 0.06
      && wetRight < 0.06

    const readSnapshotInto = (out) => Object.assign(out, {
      fill,
      targetFill,
      fillError: Math.abs(targetFill - fill),
      tiltAngle,
      tiltVel,
      waveEnergy: computeEnergy(),
      pendantSize: pendantProgress,
      fallingCount: fallingDrops.length,
      bubbleCount: bubbles.length,
      wetLeft,
      wetRight,
      streaming,
    })

    const getSnapshot = () => {
      const s = readSnapshotInto({})
      s.waveEnergy = Number(s.waveEnergy.toFixed(3))
      return s
    }

    return {
      waveH,
      fallingDrops,
      bubbles,
      readSnapshotInto,
      setTargetFill(next) { targetFill = clampFillVal(next ?? 0.46) },
      snapFillNow(next) { targetFill = fill = clampFillVal(next ?? targetFill) },
      setStreaming(on) { streaming = Boolean(on) },
      injectSlosh,
      injectTilt,
      injectFingerPoke,
      spawnDropletNow,
      getSurfacePixelY,
      isSettled,
      step,
      getSnapshot,
    }
  }

  const VERT_SRC = `#version 300 es
    precision highp float;
    in vec2 a_pos;
    out highp vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `

  const FRAG_SRC = `#version 300 es
    precision mediump float;
    in highp vec2 v_uv;
    out vec4 outColor;

    uniform highp vec2 u_res;
    uniform highp float u_time;
    uniform float u_dark;
    uniform float u_fill;
    uniform float u_tilt;
    uniform vec3 u_tiltTrig;
    uniform vec3 u_tint;
    uniform float u_camp;
    uniform float u_accent;
    uniform float u_critical;
    uniform float u_pendant;
    uniform float u_wetL;
    uniform float u_wetR;
    uniform float u_hoverSlice;
    uniform sampler2D u_waveTex;
    uniform sampler2D u_scaleTex;
    uniform vec4 u_drops[4];
    uniform vec4 u_bubbles[8];
    uniform vec2 u_bubShape[8];
    uniform vec3 u_ratios;

    const highp float CX = 34.0;
    const highp float R_OUT = 21.6;
    const highp float R_IN = 19.6;
    const highp float TOP_OUT = 18.5;
    const highp float TOP_IN = 20.5;
    const highp float LIP_Y = 18.5;
    const highp float HEM_Y = 175.0;
    const highp float FLOOR_OUT = 198.0;
    const highp float FLOOR_IN = 195.0;
    const highp float RC_OUT = 14.5;
    const highp float RC_IN = 12.5;
    const highp float H_BOX_OUT = 89.75;
    const highp float Y_MID_OUT = 108.25;
    const highp float H_BOX_IN = 87.25;
    const highp float Y_MID_IN = 107.75;

    const vec3 ION_DEEP = vec3(0.059, 0.090, 0.227);
    const vec3 ION_SYS = vec3(0.106, 0.286, 0.698);
    const vec3 ION_CONV = vec3(0.192, 0.525, 1.000);
    const vec3 ION_TOOL = vec3(0.361, 0.776, 0.988);
    const vec3 ION_HAZE = vec3(0.690, 0.875, 1.000);

    const vec3 DAY_AIR = vec3(0.880, 0.920, 0.980);
    const vec3 DAY_RIM_REF = vec3(0.118, 0.251, 0.686);
    const vec3 DAY_ROYAL = vec3(0.114, 0.306, 0.847);
    const vec3 DAY_COBALT = vec3(0.145, 0.388, 0.922);
    const vec3 DAY_SKY = vec3(0.008, 0.518, 0.780);
    const vec3 DAY_CROWN = vec3(0.055, 0.600, 0.885);
    const vec3 DAY_MENISCUS = vec3(0.016, 0.275, 0.635);
    const vec3 DAY_VIOLET = vec3(0.486, 0.227, 0.929);
    const vec3 DAY_AMBER_RED = vec3(0.918, 0.345, 0.047);

    const vec3 CLD_CONV = vec3(0.820, 0.490, 0.280);
    const vec3 CAMP_INDIGO = vec3(0.165, 0.275, 0.725);
    const vec3 CAMP_ASTRAL = vec3(0.395, 0.545, 0.980);
    const vec3 CRIT_DEEP = vec3(0.360, 0.145, 0.035);
    const vec3 CRIT_SYS = vec3(0.740, 0.330, 0.075);
    const vec3 CRIT_CONV = vec3(0.945, 0.600, 0.070);
    const vec3 CRIT_TOOL = vec3(0.995, 0.835, 0.310);

    void layerOver(inout vec3 col, inout float alpha, vec3 srcCol, float srcA) {
      float a = clamp(srcA, 0.0, 1.0);
      if (a <= 1e-4) return;
      float outA = a + alpha * (1.0 - a);
      col = (srcCol * a + col * alpha * (1.0 - a)) / max(outA, 1e-4);
      alpha = outA;
    }

    highp float roundedBoxSdf(highp vec2 p, highp vec2 halfExt, highp float r) {
      highp vec2 d = abs(p) - (halfExt - vec2(r));
      return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
    }

    float waveAt(int idx) {
      vec2 rg = texelFetch(u_waveTex, ivec2(idx, 0), 0).rg;
      return (rg.r * 65280.0 + rg.g * 255.0) * (32.0 / 65535.0) - 16.0;
    }

    float sampleWave(float uNorm) {
      float t = clamp((uNorm + 1.0) * 0.5, 0.0, 1.0) * 23.0;
      int i1 = int(clamp(floor(t), 0.0, 22.0));
      float f = t - float(i1);
      float f2 = f * f;
      float p0 = waveAt(max(i1 - 1, 0));
      float p1 = waveAt(i1);
      float p2 = waveAt(i1 + 1);
      float p3 = waveAt(min(i1 + 2, 23));
      return 0.5 * (2.0 * p1 + (-p0 + p2) * f + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * f2 + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * f2 * f);
    }

    float fastAsin(float x) {
      float a = abs(x);
      float r = 1.5707963 - sqrt(max(0.0, 1.0 - a)) * (1.5707288 + a * (-0.2121144 + a * (0.0742610 - 0.0187293 * a)));
      return x < 0.0 ? -r : r;
    }

    float hash12(highp vec2 p) {
      highp vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    float vNoise(highp vec2 p) {
      highp vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
                 mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
    }

    float fbm3(highp vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 3; i++) {
        v += a * vNoise(p);
        p = p * 2.04 + vec2(11.3, 7.9);
        a *= 0.5;
      }
      return v;
    }

    highp float capsuleHalfWidth(highp float yPx, highp float topY, highp float botY, highp float rSide, highp float rc) {
      if (yPx < topY || yPx > botY) return 0.0;
      highp float cyT = topY + rc;
      if (yPx < cyT) {
        highp float dt = cyT - yPx;
        return rSide - rc + sqrt(max(0.0, rc * rc - dt * dt));
      }
      highp float cyB = botY - rc;
      if (yPx > cyB) {
        highp float db = yPx - cyB;
        return rSide - rc + sqrt(max(0.0, rc * rc - db * db));
      }
      return rSide;
    }

    vec3 evalHorizonSpectrum(float hFrac) {
      float h = clamp(hFrac, 0.0, 1.0);
      if (u_dark > 0.5) {
        vec3 crit = mix(CRIT_DEEP, CRIT_SYS, smoothstep(0.0, 0.36, h));
        crit = mix(crit, CRIT_CONV, smoothstep(0.30, 0.76, h));
        crit = mix(crit, CRIT_TOOL, smoothstep(0.68, 1.00, h));
        if (u_accent > 2.5) {
          vec3 monoSea = mix(vec3(0.110, 0.115, 0.128), vec3(0.310, 0.320, 0.345), smoothstep(0.0, 0.40, h));
          monoSea = mix(monoSea, vec3(0.580, 0.595, 0.625), smoothstep(0.34, 0.78, h));
          monoSea = mix(monoSea, vec3(0.865, 0.875, 0.895), smoothstep(0.70, 1.00, h));
          return mix(monoSea, crit, u_critical);
        }
        if (u_accent > 1.5) {
          vec3 ambSea = mix(vec3(0.215, 0.095, 0.025), vec3(0.580, 0.270, 0.055), smoothstep(0.0, 0.40, h));
          ambSea = mix(ambSea, vec3(0.851, 0.467, 0.024), smoothstep(0.34, 0.78, h));
          ambSea = mix(ambSea, vec3(0.984, 0.749, 0.141), smoothstep(0.70, 1.00, h));
          return mix(ambSea, crit, u_critical);
        }
        if (u_accent > 0.5) {
          vec3 irisSea = mix(vec3(0.110, 0.055, 0.255), vec3(0.310, 0.165, 0.720), smoothstep(0.0, 0.40, h));
          irisSea = mix(irisSea, vec3(0.545, 0.361, 0.965), smoothstep(0.34, 0.78, h));
          irisSea = mix(irisSea, vec3(0.768, 0.620, 0.992), smoothstep(0.70, 1.00, h));
          return mix(irisSea, crit, u_critical);
        }
        vec3 sea = mix(ION_DEEP, ION_SYS, smoothstep(0.0, 0.38, h));
        sea = mix(sea, ION_CONV, smoothstep(0.30, 0.78, h));
        sea = mix(sea, ION_TOOL, smoothstep(0.68, 1.00, h));
        vec3 darkCamp = mix(CAMP_INDIGO, CAMP_ASTRAL, smoothstep(0.22, 0.96, h));
        return mix(mix(sea, darkCamp, u_camp * 0.22), crit, u_critical);
      }

      vec3 dayCrit = mix(DAY_VIOLET * 0.86, DAY_VIOLET, smoothstep(0.0, 0.34, h));
      dayCrit = mix(dayCrit, DAY_AMBER_RED, smoothstep(0.28, 0.80, h));
      dayCrit = mix(dayCrit, vec3(0.960, 0.560, 0.065), smoothstep(0.76, 1.00, h));
      if (u_accent > 2.5) {
        vec3 dayMono = mix(vec3(0.153, 0.153, 0.165), vec3(0.322, 0.322, 0.357), smoothstep(0.0, 0.50, h));
        return mix(mix(dayMono, vec3(0.455, 0.455, 0.490), smoothstep(0.45, 1.00, h)), dayCrit, u_critical);
      }
      if (u_accent > 1.5) {
        vec3 dayAmb = mix(vec3(0.706, 0.325, 0.035), vec3(0.851, 0.467, 0.024), smoothstep(0.0, 0.50, h));
        return mix(mix(dayAmb, vec3(0.961, 0.620, 0.043), smoothstep(0.45, 1.00, h)), dayCrit, u_critical);
      }
      if (u_accent > 0.5) {
        vec3 dayIris = mix(vec3(0.357, 0.129, 0.714), vec3(0.486, 0.227, 0.929), smoothstep(0.0, 0.50, h));
        return mix(mix(dayIris, vec3(0.659, 0.333, 0.969), smoothstep(0.45, 1.00, h)), dayCrit, u_critical);
      }
      vec3 daySea = mix(DAY_ROYAL, DAY_COBALT, smoothstep(0.0, 0.48, h));
      daySea = mix(daySea, DAY_SKY, smoothstep(0.42, 0.88, h));
      daySea = mix(daySea, DAY_CROWN, smoothstep(0.82, 1.00, h));
      daySea = mix(daySea, mix(DAY_VIOLET, CLD_CONV, 0.32 * h), u_camp * 0.20);
      float warnShift = smoothstep(0.68, 0.85, u_fill);
      daySea = mix(daySea, mix(DAY_ROYAL, DAY_VIOLET, smoothstep(0.10, 0.78, h)), warnShift * 0.68);
      return mix(daySea, dayCrit, u_critical);
    }

    void drawIonDroplet(inout vec3 col, inout float alpha, highp vec2 px, highp vec2 center, float rad, vec3 dropCol, float darkMode) {
      vec2 p = px - center;
      float rLim = rad * 2.2 + 2.0;
      if (dot(p, p) > rLim * rLim) return;
      vec2 q = vec2(p.x * 1.15, (p.y + 0.35 * rad) * 0.68);
      float rn = length(q) / max(0.7, rad);
      float halo = exp(-rn * rn * 2.4);
      float coreDist = length(vec2(p.x * 1.05, p.y * 0.92)) / max(0.6, rad);
      float core = 1.0 - smoothstep(0.35, 0.88, coreDist);
      vec3 bodyTint = darkMode > 0.5 ? mix(dropCol, ION_HAZE, 0.45) : mix(DAY_ROYAL, DAY_SKY, 0.55);
      layerOver(col, alpha, bodyTint, halo * mix(0.68, 0.62, darkMode));
      if (darkMode <= 0.5) {
        float rim = (1.0 - smoothstep(0.62, 1.02, coreDist)) * smoothstep(0.32, 0.68, coreDist);
        layerOver(col, alpha, DAY_MENISCUS, rim * 0.82);
      }
      layerOver(col, alpha, mix(vec3(0.96, 0.99, 1.0), dropCol, 0.28), core * 0.92);
    }

    void main() {
      highp vec2 scaleUv = vec2(v_uv.x, 1.0 - v_uv.y);
      highp vec2 px = vec2(v_uv.x * 96.0, scaleUv.y * 220.0);
      highp float dx = px.x - CX;

      highp float sdfOut = roundedBoxSdf(vec2(dx, px.y - Y_MID_OUT), vec2(R_OUT, H_BOX_OUT), RC_OUT);
      highp float distOut = -sdfOut;
      if (distOut <= -0.8) {
        outColor = texture(u_scaleTex, scaleUv);
        return;
      }

      highp float sdfIn = roundedBoxSdf(vec2(dx, px.y - Y_MID_IN), vec2(R_IN, H_BOX_IN), RC_IN);
      highp float distIn = -sdfIn;
      highp float rOutAtY = capsuleHalfWidth(px.y, TOP_OUT, FLOOR_OUT, R_OUT, RC_OUT);
      highp float rInAtY = capsuleHalfWidth(px.y, TOP_IN, FLOOR_IN, R_IN, RC_IN);
      bool inInnerBore = distIn > -0.6;

      vec3 col = vec3(0.0);
      float alpha = 0.0;

      highp float topChamber = LIP_Y + 8.0;
      highp float botChamber = HEM_Y + 14.0;
      highp float baseSurfY = botChamber - u_fill * (botChamber - topChamber);
      float uIn = (rInAtY > 0.5) ? clamp(dx / rInAtY, -1.0, 1.0) : clamp(dx / R_IN, -1.0, 1.0);
      float au = abs(uIn);
      float slopeTilt = u_tiltTrig.z * dx;
      float waveDisp = sampleWave(uIn);
      float capillary = -1.55 * (au * au * au);

      highp float surfCenterY = baseSurfY + slopeTilt + waveDisp + capillary;
      float perspAmp = (rInAtY > 0.0) ? (0.205 * rInAtY * sqrt(max(0.0, 1.0 - uIn * uIn))) : 0.0;
      highp float surfBackY = surfCenterY - perspAmp;
      highp float surfFrontY = surfCenterY + perspAmp;

      float sumR = max(1e-3, u_ratios.x + u_ratios.y + u_ratios.z);
      float colH = max(12.0, FLOOR_IN - baseSurfY);
      float hFrac = clamp((FLOOR_IN - (px.y - slopeTilt * 0.72 - waveDisp * 0.45)) / colH, 0.0, 1.0);
      vec3 ionBase = evalHorizonSpectrum(hFrac);
      vec3 surfTint = evalHorizonSpectrum(0.96);

      float bodyAA = smoothstep(-0.55, 0.45, distOut);
      float uOut = clamp(dx / max(1.0, rOutAtY), -1.0, 1.0);
      float auOut = abs(uOut), auOut2 = auOut * auOut, auOutS = sqrt(auOut);
      float lensCurve = auOut2 * auOutS;
      vec3 airBackCol = u_dark > 0.5 ? vec3(0.045, 0.068, 0.125) : DAY_AIR;
      float airBackA = u_dark > 0.5
        ? 0.11 * (0.30 + 0.70 * (auOut2 * auOut * auOutS))
        : mix(0.26, 0.42, lensCurve);
      layerOver(col, alpha, airBackCol, airBackA * bodyAA);

      if (u_dark <= 0.5) {
        float wallBand = smoothstep(3.4, 0.8, distOut) * bodyAA;
        float sideRefract = smoothstep(0.66, 0.98, auOut) * bodyAA;
        float capArc = (smoothstep(TOP_OUT + 6.5, TOP_OUT + 1.2, px.y) + smoothstep(FLOOR_OUT - 7.5, FLOOR_OUT - 1.2, px.y)) * bodyAA;
        float refractMask = clamp(max(wallBand * 0.85, sideRefract * 0.92) + capArc * 0.42, 0.0, 1.0);
        layerOver(col, alpha, DAY_RIM_REF, refractMask * 0.28);
      }

      if (px.y < TOP_OUT + RC_OUT) {
        float dDy = (px.y - (TOP_OUT + 2.8)) / 2.2, dDx = (dx + 5.0) / 10.5;
        float domeGlow = exp(-dDy * dDy - dDx * dDx) * bodyAA;
        vec3 domeCol = u_dark > 0.5 ? mix(ION_HAZE, vec3(1.0), 0.5) : mix(DAY_COBALT, DAY_SKY, 0.45);
        layerOver(col, alpha, domeCol, domeGlow * mix(0.26, 0.32, u_dark));
      }

      if (inInnerBore && px.y >= surfBackY - 0.6) {
        float boreMask = smoothstep(-0.45, 0.55, distIn) * smoothstep(-0.5, 0.5, px.y - surfBackY);
        float depthPx = max(0.0, px.y - surfCenterY);
        float nz = sqrt(max(0.0, 1.0 - uIn * uIn));

        highp vec2 flowUv = vec2(dx / 25.0, (px.y + u_time * 10.5) / 38.0);
        float plasma = fbm3(flowUv + vec2(sin(u_time * 0.38) * 0.22, 0.0));
        float field = smoothstep(0.18, 0.84, plasma) * (0.42 + 0.58 * nz);

        vec3 ionBody;
        if (u_dark > 0.5) {
          vec3 darkEdgeTint = mix(ION_DEEP * 0.84, CRIT_DEEP, u_critical);
          vec3 deepBody = mix(darkEdgeTint, ionBase, 0.28 + 0.66 * nz);
          ionBody = deepBody * (0.72 + 0.26 * nz) * (0.88 + 0.18 * field);
          float horizonCrown = exp(-depthPx / 7.5) * (0.35 + 0.65 * nz);
          ionBody += surfTint * horizonCrown * 0.15;
          float subRim = smoothstep(2.4, 0.35, distIn) * smoothstep(-0.2, 0.5, distIn);
          ionBody = mix(ionBody, mix(surfTint, ION_HAZE, 0.30), subRim * 0.38);
          float bx = dx / 11.0, by = (px.y - (FLOOR_IN - 3.0)) / 3.6;
          ionBody += mix(ION_CONV, CRIT_CONV, u_critical) * exp(-bx * bx - by * by) * 0.16;
        } else {
          vec3 lightEdge = mix(DAY_ROYAL * 0.72, DAY_VIOLET * 0.68, u_critical);
          vec3 richBody = mix(lightEdge, ionBase, 0.32 + 0.68 * nz);
          ionBody = richBody * (0.88 + 0.16 * nz) * (0.92 + 0.14 * field);
          float horizonCrown = exp(-depthPx / 8.5) * (0.40 + 0.60 * nz);
          ionBody = mix(ionBody, mix(surfTint, vec3(0.75, 0.92, 1.0), 0.36), horizonCrown * 0.28);
          float subRim = smoothstep(2.6, 0.35, distIn) * smoothstep(-0.2, 0.5, distIn);
          ionBody = mix(ionBody, mix(DAY_RIM_REF, DAY_MENISCUS, 0.45), subRim * 0.42);
          float bx = dx / 11.5, by = (px.y - (FLOOR_IN - 3.2)) / 3.8;
          ionBody += mix(DAY_COBALT, DAY_AMBER_RED, u_critical) * exp(-bx * bx - by * by) * 0.18;
        }

        layerOver(col, alpha, clamp(ionBody, 0.0, 1.0), boreMask * mix(0.93, 0.91, u_dark));

        if (depthPx > 1.8) {
          float arcX = fastAsin(clamp(uIn, -0.96, 0.96)) * R_IN;
          float waveSyncY = slopeTilt * 0.85 + waveDisp * 0.75;
          highp float pTime = px.y - waveSyncY + u_time * 6.2;
          highp vec2 stardustUv = vec2(arcX / 6.0, pTime / 6.0);
          highp vec2 cellId = floor(stardustUv);
          vec2 cellF = fract(stardustUv) - 0.5;
          float rnd = hash12(cellId + vec2(3.7, 9.1));
          vec2 starOff = cellF - vec2((rnd - 0.5) * 0.28, sin(rnd * 6.283 + u_time * 1.2) * 0.12);
          float dotRad = mix(0.09, 0.20, smoothstep(0.18, 0.95, rnd));
          float dotMask = (1.0 - smoothstep(dotRad - 0.07, dotRad + 0.03, length(starOff)));
          float upperBoost = 0.32 + 0.68 * exp(-depthPx / 54.0);
          float twinkle = 0.65 + 0.35 * sin(u_time * 2.1 + rnd * 12.566);
          float stardustVis = dotMask * step(0.36, rnd) * upperBoost * twinkle * nz * smoothstep(0.6, 2.5, distIn) * boreMask;
          vec3 baseStar = u_dark > 0.5 ? mix(ION_TOOL, ION_HAZE, 0.62) : vec3(0.92, 0.98, 1.0);
          vec3 starCol = mix(mix(baseStar, vec3(0.68, 0.75, 1.0), u_camp * 0.42), CRIT_TOOL, u_critical);
          layerOver(col, alpha, min(starCol * 1.22, 1.0), stardustVis * mix(0.62, 0.70, u_dark));
        }

        if (px.y >= surfCenterY + 1.0) {
          float ca = u_tiltTrig.x, sa = u_tiltTrig.y;
          for (int i = 0; i < 8; i++) {
            vec4 b = u_bubbles[i];
            if (b.w <= 0.0) continue;
            float bRad = b.z, bLim = bRad * 2.2 + 1.4;
            vec2 bp0 = px - vec2(CX + b.x, b.y);
            if (dot(bp0, bp0) > bLim * bLim) continue;
            vec2 bpr = vec2(ca * bp0.x + sa * bp0.y, -sa * bp0.x + ca * bp0.y);
            float asp = max(0.65, u_bubShape[i].x);
            vec2 bp = vec2(bpr.x / asp, bpr.y * asp);
            float bd = length(bp) / max(0.6, bRad);
            float halo = exp(-bd * bd * 1.55) * b.w * boreMask;
            float sparkCore = (1.0 - smoothstep(0.22, 0.76, bd)) * b.w * boreMask;
            layerOver(col, alpha, mix(surfTint, ION_HAZE, 0.45), halo * 0.40);
            if (u_dark <= 0.5) {
              float bubRim = (1.0 - smoothstep(0.72, 1.08, bd)) * smoothstep(0.42, 0.76, bd) * b.w * boreMask;
              layerOver(col, alpha, mix(DAY_MENISCUS, DAY_VIOLET, u_critical), bubRim * 0.85);
            }
            layerOver(col, alpha, vec3(0.95, 0.99, 1.0), sparkCore * 0.88);
          }
        }
      }

      if (inInnerBore) {
        float boreMask = smoothstep(-0.35, 0.55, distIn);
        float dFront = abs(px.y - surfFrontY);
        bool inDisc = px.y >= surfBackY - 0.5 && px.y <= surfFrontY + 0.5;
        bool needSlope = inDisc || (u_dark > 0.5 && dFront < 5.0);
        float wSlopeAbs = 0.0, wCurvAbs = 0.0;
        if (needSlope) {
          float wR = sampleWave(min(1.0, uIn + 0.06));
          float wL = sampleWave(max(-1.0, uIn - 0.06));
          wSlopeAbs = abs(wR - wL);
          wCurvAbs = abs(wL + wR - 2.0 * waveDisp);
        }

        if (inDisc) {
          float discV = clamp((px.y - surfBackY) / max(0.8, surfFrontY - surfBackY), 0.0, 1.0);
          float excite = smoothstep(0.08, 0.40, wSlopeAbs + wCurvAbs * 0.5 + abs(u_tilt) * 0.6);
          vec3 discCol = u_dark > 0.5
            ? mix(surfTint * 0.78, mix(surfTint, ION_HAZE, 0.42), 0.32 + 0.68 * discV)
            : mix(mix(DAY_ROYAL, DAY_SKY, 0.58), mix(DAY_SKY, vec3(0.76, 0.93, 1.0), 0.52), 0.28 + 0.72 * discV);
          discCol = mix(discCol, vec3(0.90, 0.96, 1.0), excite * 0.28);
          float discMask = smoothstep(-0.45, 0.45, px.y - surfBackY) * smoothstep(-0.45, 0.45, surfFrontY - px.y) * boreMask;
          layerOver(col, alpha, discCol, discMask * mix(0.68, 0.54, u_dark));
        }

        float dBack = abs(px.y - surfBackY);
        float backArc = (1.0 - smoothstep(0.18, 0.82, dBack)) * boreMask;
        vec3 backCol = u_dark > 0.5 ? mix(surfTint, ION_HAZE, 0.55) : mix(DAY_MENISCUS, DAY_SKY, 0.45);
        layerOver(col, alpha, backCol, backArc * mix(0.64, 0.50, u_dark));

        float dUnder = abs(px.y - (surfFrontY + 1.2));
        float underShadow = (1.0 - smoothstep(0.2, 0.92, dUnder)) * boreMask * step(px.y, FLOOR_IN - 0.5);
        layerOver(col, alpha, u_dark > 0.5 ? ION_DEEP : DAY_ROYAL * 0.58, underShadow * mix(0.52, 0.46, u_dark));

        float dfS = dFront / 2.1;
        float laserHalo = exp(-dfS * dfS) * boreMask;
        float laserBlade = (1.0 - smoothstep(0.32, 0.95, dFront)) * boreMask;
        if (u_dark > 0.5) {
          float prismShift = smoothstep(0.05, 0.32, wSlopeAbs + abs(u_tilt) * 0.7);
          vec3 baseBladeCol = mix(mix(ION_TOOL, ION_HAZE, 0.68), vec3(0.74, 0.82, 1.0), u_camp * 0.24);
          vec3 prismBladeCol = mix(ION_CONV, mix(CAMP_ASTRAL, ION_TOOL, 0.5 + 0.5 * uIn), clamp((uIn + 1.0) * 0.5, 0.0, 1.0));
          vec3 laserCol = mix(baseBladeCol, prismBladeCol, prismShift * (1.0 - u_critical) * 0.58);
          if (u_critical > 0.5) laserCol = mix(CRIT_TOOL, vec3(1.0, 0.97, 0.86), 0.48);
          layerOver(col, alpha, laserCol, laserHalo * 0.36);
          layerOver(col, alpha, mix(laserCol, vec3(0.97, 0.99, 1.0), 0.44), laserBlade * 0.92);
        } else {
          vec3 dayBlade = u_critical > 0.5 ? mix(vec3(0.76, 0.25, 0.04), DAY_AMBER_RED, 0.5) : DAY_MENISCUS;
          layerOver(col, alpha, dayBlade, laserHalo * 0.38);
          layerOver(col, alpha, dayBlade, laserBlade * 0.95);
          float specLine = (1.0 - smoothstep(0.15, 0.58, abs(px.y - (surfFrontY - 0.55)))) * boreMask * (1.0 - 0.45 * au);
          layerOver(col, alpha, vec3(0.94, 0.99, 1.0), specLine * 0.72);
        }
      }

      if (inInnerBore && px.y < surfCenterY) {
        float wetSpan = 54.0;
        vec3 wetCol = u_dark > 0.5 ? mix(surfTint, ION_HAZE, 0.48) : mix(DAY_COBALT, DAY_SKY, 0.5);
        if (dx < 0.0 && u_wetL > 0.01 && px.y > surfCenterY - u_wetL * wetSpan) {
          float wRatio = 1.0 - clamp((surfCenterY - px.y) / (u_wetL * wetSpan), 0.0, 1.0);
          float wallMask = smoothstep(2.0, 0.3, distIn) * smoothstep(-0.2, 0.3, distIn);
          layerOver(col, alpha, wetCol, wallMask * wRatio * 0.56);
        }
        if (dx > 0.0 && u_wetR > 0.01 && px.y > surfCenterY - u_wetR * wetSpan) {
          float wRatio = 1.0 - clamp((surfCenterY - px.y) / (u_wetR * wetSpan), 0.0, 1.0);
          float wallMask = smoothstep(2.0, 0.3, distIn) * smoothstep(-0.2, 0.3, distIn);
          layerOver(col, alpha, wetCol, wallMask * wRatio * 0.56);
        }
      }

      for (int i = 0; i < 4; i++) {
        vec4 dr = u_drops[i];
        if (dr.w <= 0.0) continue;
        drawIonDroplet(col, alpha, px, vec2(CX + dr.x, dr.y), dr.z, surfTint, u_dark);
      }

      if (px.y > TOP_OUT + 9.0 && px.y < FLOOR_OUT - 9.0) {
        bool submerged = px.y >= surfCenterY;
        float fineAxisX = CX - R_OUT * 0.72 + (submerged ? 1.0 : 0.0);
        float fineThread = (1.0 - smoothstep(0.18, 0.85, abs(px.x - fineAxisX)))
          * smoothstep(TOP_OUT + 9.0, TOP_OUT + 22.0, px.y)
          * (1.0 - smoothstep(FLOOR_OUT - 22.0, FLOOR_OUT - 9.0, px.y))
          * smoothstep(0.8, 1.8, distOut);
        vec3 threadCol = u_dark > 0.5
          ? vec3(0.78, 0.89, 1.0)
          : (submerged ? vec3(0.95, 0.99, 1.0) : mix(DAY_RIM_REF, DAY_COBALT, 0.42));
        layerOver(col, alpha, threadCol, fineThread * (u_dark > 0.5 ? 0.32 : (submerged ? 0.56 : 0.34)));
      }

      if (u_hoverSlice >= -0.5) {
        float midFrac = u_hoverSlice < 0.5
          ? (u_ratios.x * 0.5) / sumR
          : (u_hoverSlice < 1.5 ? (u_ratios.x + u_ratios.y * 0.5) / sumR : (u_ratios.x + u_ratios.y + u_ratios.z * 0.5) / sumR);
        float sliceY = FLOOR_IN - colH * midFrac;
        float sDist = abs(px.y - (sliceY + 0.14 * max(0.0, rOutAtY - abs(dx))));
        float hRing = (1.0 - smoothstep(0.25, 1.15, sDist)) * bodyAA;
        layerOver(col, alpha, u_dark > 0.5 ? ION_HAZE : vec3(1.0), hRing * 0.84);
      }

      float rimMask = smoothstep(1.65, 0.95, distOut) * smoothstep(-0.35, 0.35, distOut);
      float prismGrad = 0.5 + 0.5 * sin(px.y * 0.032 - u_time * 0.40 + dx * 0.04);
      vec3 darkRimLeft = mix(vec3(0.72, 0.85, 0.98), mix(vec3(0.22, 0.48, 0.92), vec3(0.48, 0.56, 0.92), prismGrad), 0.30);
      vec3 lightRim = mix(DAY_RIM_REF, vec3(0.118, 0.161, 0.231), 0.52 + 0.25 * smoothstep(-0.6, 0.7, uOut));
      vec3 rimCol = u_dark > 0.5 ? mix(darkRimLeft, vec3(0.20, 0.30, 0.46), smoothstep(-0.6, 0.7, uOut)) : lightRim;
      layerOver(col, alpha, rimCol, rimMask * mix(0.82, 0.84, u_dark));

      if (u_accent > 2.5 && u_critical < 0.5) {
        float monoLum = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(col, vec3(monoLum * 0.99, monoLum, monoLum * 1.01), 0.94);
      } else if (u_accent > 0.5 && u_dark <= 0.5 && u_critical < 0.5) {
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        vec3 toneTint = u_accent > 1.5 ? vec3(lum * 1.24, lum * 0.88, lum * 0.52) : vec3(lum * 0.96, lum * 0.78, lum * 1.28);
        col = mix(col, clamp(toneTint, 0.0, 1.0), 0.24 * (1.0 - step(surfBackY, px.y)));
      }
      float n1 = hash12(gl_FragCoord.xy + fract(u_time * 7.0) * 31.0);
      float n2 = hash12(gl_FragCoord.xy + vec2(17.31, 41.7));
      float dither = (n1 + n2 - 1.0) / 255.0;
      vec3 vCol = clamp(col + vec3(dither), 0.0, 1.0);
      float vA = clamp(alpha + dither * step(0.01, alpha), 0.0, 1.0);
      vec4 sc = texture(u_scaleTex, scaleUv);
      vec3 pmRgb = sc.rgb + vCol * vA * (1.0 - sc.a);
      float pmA = sc.a + vA * (1.0 - sc.a);
      outColor = clamp(vec4(pmRgb, pmA), 0.0, 1.0);
    }
  `

  function compileProgram(gl, vSrc, fSrc) {
    const compile = (type, src) => {
      const sh = gl.createShader(type)
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(sh) || 'shader error'
        gl.deleteShader(sh)
        throw new Error(log)
      }
      return sh
    }
    const vs = compile(gl.VERTEX_SHADER, vSrc)
    const fs = compile(gl.FRAGMENT_SHADER, fSrc)
    const prog = gl.createProgram()
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || 'link error')
    }
    return prog
  }

  function traceClosedCapsule(ctx, cx, rSide, topY, botY, rTop, rBot) {
    const rt = Math.max(0, Math.min(rTop, rSide))
    const rb = Math.max(0, Math.min(rBot, rSide))
    const leftX = cx - rSide
    const rightX = cx + rSide
    ctx.beginPath()
    ctx.moveTo(leftX + rt, topY)
    ctx.lineTo(rightX - rt, topY)
    ctx.arcTo(rightX, topY, rightX, topY + rt, rt)
    ctx.lineTo(rightX, botY - rb)
    ctx.arcTo(rightX, botY, rightX - rb, botY, rb)
    ctx.lineTo(leftX + rb, botY)
    ctx.arcTo(leftX, botY, leftX, botY - rb, rb)
    ctx.lineTo(leftX, topY + rt)
    ctx.arcTo(leftX, topY, leftX + rt, topY, rt)
    ctx.closePath()
  }

  function traceCapsuleColumn(ctx, cx, rSide, topLeftY, topRightY, floorY, rCorner) {
    const rc = Math.max(0, Math.min(rCorner, rSide))
    const leftX = cx - rSide
    const rightX = cx + rSide
    const cornerStartL = Math.max(topLeftY, floorY - rc)
    const cornerStartR = Math.max(topRightY, floorY - rc)
    ctx.beginPath()
    ctx.moveTo(leftX, topLeftY)
    ctx.lineTo(leftX, cornerStartL)
    ctx.arcTo(leftX, floorY, leftX + rc, floorY, rc)
    ctx.lineTo(rightX - rc, floorY)
    ctx.arcTo(rightX, floorY, rightX, cornerStartR, rc)
    ctx.lineTo(rightX, topRightY)
    ctx.closePath()
  }

  function formatTickTokens(v) {
    if (v >= 1e6) {
      const m = v / 1e6
      return `${Number.isInteger(m) ? m : m.toFixed(1).replace(/\.0$/, '')}M`
    }
    if (v >= 1e3) {
      const k = Math.round(v / 100) / 10
      return `${Number.isInteger(k) ? k : k.toFixed(1)}k`
    }
    return String(Math.round(v))
  }

  function mountPhysicalWaterVial(canvas, options = {}) {
    const cssW = 96
    const cssH = 220
    const reduceMotion = Boolean(options.reduceMotion)
    let ctx2d = null
    let manualFill = clampFillVal(options.fill ?? 0.46)
    let useManualFill = false
    let manualDark = options.isDark !== undefined ? Boolean(options.isDark) : true
    let manualStreaming = options.streaming !== undefined ? Boolean(options.streaming) : false

    const phys = createWaterVialPhysics({
      fill: manualFill,
      streaming: manualStreaming,
    })

    const userGetState = typeof options.getState === 'function' ? options.getState : null
    const readExternalState = () => (userGetState
      ? userGetState()
      : {
          isDark: manualDark,
          camp: 'gemini',
          critical: manualFill >= 0.85,
          fill: manualFill,
          maxTokens: Number(options.maxTokens) > 0 ? Number(options.maxTokens) : 512000,
          hoveredSlice: -1,
          streaming: manualStreaming,
        })

    let lastExtFill = clampFillVal(readExternalState().fill ?? manualFill)
    const resolveEffectiveState = () => {
      const raw = readExternalState() || {}
      const extFill = clampFillVal(raw.fill ?? manualFill)
      if (Math.abs(extFill - lastExtFill) > 1e-6) {
        lastExtFill = extFill
        useManualFill = false
      }
      const effFill = useManualFill ? manualFill : extFill
      const docEl = typeof document !== 'undefined' ? document.documentElement : null
      const rawTone = raw.accentTone || (docEl && docEl.getAttribute && docEl.getAttribute('data-dsh-prism-accent')) || 'follow'
      const rawPal = raw.palette || (docEl && docEl.getAttribute && docEl.getAttribute('data-dsh-prism-palette')) || 'obsidian'
      const effTone = (rawTone === 'iris' || rawTone === 'amber' || rawTone === 'mono' || rawTone === 'cobalt')
        ? rawTone
        : rawPal === 'warm'
          ? 'amber'
          : 'cobalt'
      return {
        isDark: raw.isDark !== undefined ? Boolean(raw.isDark) : manualDark,
        lightPreset: raw.lightPreset || 'crystal',
        accentTone: effTone,
        camp: raw.camp === 'claude' ? 'claude' : 'gemini',
        critical: raw.critical !== undefined ? Boolean(raw.critical) : effFill >= 0.85,
        fill: effFill,
        maxTokens: Number(raw.maxTokens) > 0 ? Number(raw.maxTokens) : 512000,
        hoveredSlice: typeof raw.hoveredSlice === 'number' ? raw.hoveredSlice : -1,
        streaming: raw.streaming !== undefined ? Boolean(raw.streaming) : manualStreaming,
        ratios: Array.isArray(raw.ratios) ? raw.ratios : [0.08, 0.27, 0.12],
      }
    }

    let glState = null
    let glContextLost = false
    let lastScaleSig = ''
    let scaleCanvas = null
    let scaleCtx = null
    const glCanvas = canvas
    let fbCanvas = null
    let ptrToggle = null

    const readVialPerf = () => {
      const h = typeof document !== 'undefined' && document.documentElement
      const m = (h && h.getAttribute && h.getAttribute('data-dsh-prism-motion')) || ''
      if (m === 'off') return 'performance'
      if (m === 'ultra') return 'quality'
      return 'balanced'
    }

    const glOpts = () => ({
      alpha: true,
      antialias: readVialPerf() === 'quality',
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
    })

    const makeTex = (gl, unit, filter) => {
      if (typeof gl.createTexture !== 'function') return null
      const tex = gl.createTexture()
      if (gl.activeTexture) gl.activeTexture((gl.TEXTURE0 || 0x84c0) + unit)
      if (gl.bindTexture) gl.bindTexture(gl.TEXTURE_2D || 0x0de1, tex)
      if (gl.texParameteri) {
        gl.texParameteri(gl.TEXTURE_2D || 0x0de1, gl.TEXTURE_MIN_FILTER || 0x2801, filter)
        gl.texParameteri(gl.TEXTURE_2D || 0x0de1, gl.TEXTURE_MAG_FILTER || 0x2800, filter)
        gl.texParameteri(gl.TEXTURE_2D || 0x0de1, gl.TEXTURE_WRAP_S || 0x2802, gl.CLAMP_TO_EDGE || 0x812f)
        gl.texParameteri(gl.TEXTURE_2D || 0x0de1, gl.TEXTURE_WRAP_T || 0x2803, gl.CLAMP_TO_EDGE || 0x812f)
      }
      return tex
    }

    const buildGlState = (gl) => {
      const prog = compileProgram(gl, VERT_SRC, FRAG_SRC)
      const buf = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buf)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
      const locPos = gl.getAttribLocation(prog, 'a_pos')
      gl.enableVertexAttribArray(locPos)
      gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0)
      gl.useProgram(prog)
      const waveTex = makeTex(gl, 0, gl.NEAREST || 0x2600)
      const scaleTex = makeTex(gl, 1, gl.LINEAR || 0x2601)
      if (waveTex && typeof gl.texImage2D === 'function') {
        if (gl.activeTexture) gl.activeTexture(gl.TEXTURE0 || 0x84c0)
        if (gl.bindTexture) gl.bindTexture(gl.TEXTURE_2D || 0x0de1, waveTex)
        gl.texImage2D(gl.TEXTURE_2D || 0x0de1, 0, gl.RGBA || 0x1908, WAVE_NODES, 1, 0, gl.RGBA || 0x1908, gl.UNSIGNED_BYTE || 0x1401, new Uint8Array(WAVE_NODES * 4))
      }
      if (scaleTex && typeof gl.texImage2D === 'function') {
        if (gl.activeTexture) gl.activeTexture((gl.TEXTURE0 || 0x84c0) + 1)
        if (gl.bindTexture) gl.bindTexture(gl.TEXTURE_2D || 0x0de1, scaleTex)
        gl.texImage2D(gl.TEXTURE_2D || 0x0de1, 0, gl.RGBA || 0x1908, 1, 1, 0, gl.RGBA || 0x1908, gl.UNSIGNED_BYTE || 0x1401, new Uint8Array(4))
      }
      const ul = (n) => gl.getUniformLocation(prog, n)
      const uWaveTex = ul('u_waveTex')
      const uScaleTex = ul('u_scaleTex')
      if (uWaveTex != null && typeof gl.uniform1i === 'function') gl.uniform1i(uWaveTex, 0)
      if (uScaleTex != null && typeof gl.uniform1i === 'function') gl.uniform1i(uScaleTex, 1)
      return {
        gl,
        prog,
        buf,
        waveTex,
        scaleTex,
        u: {
          res: ul('u_res'),
          time: ul('u_time'),
          dark: ul('u_dark'),
          fill: ul('u_fill'),
          tilt: ul('u_tilt'),
          tiltTrig: ul('u_tiltTrig'),
          tint: ul('u_tint'),
          camp: ul('u_camp'),
          accent: ul('u_accent'),
          critical: ul('u_critical'),
          pendant: ul('u_pendant'),
          wetL: ul('u_wetL'),
          wetR: ul('u_wetR'),
          hoverSlice: ul('u_hoverSlice'),
          drops: ul('u_drops[0]'),
          bubbles: ul('u_bubbles[0]'),
          bubShape: ul('u_bubShape[0]'),
          ratios: ul('u_ratios'),
        },
      }
    }

    let cachedCanvasRect = null
    let cachedCanvasRectAt = 0

    const swapCanvasFor2D = () => {
      const docRef = (canvas && canvas.ownerDocument) || (typeof document !== 'undefined' ? document : null)
      const par = canvas && canvas.parentNode
      if (!docRef || !docRef.createElement || !par || !par.replaceChild) return null
      try {
        const cv = docRef.createElement('canvas')
        const c2 = cv && cv.getContext ? cv.getContext('2d') : null
        if (!c2) return null
        cv.width = canvas.width || 0
        cv.height = canvas.height || 0
        if (typeof canvas.className === 'string') cv.className = canvas.className
        if (canvas.style && cv.style && typeof canvas.style.cssText === 'string') cv.style.cssText = canvas.style.cssText
        if (ptrToggle) ptrToggle(canvas, false)
        par.replaceChild(cv, canvas)
        fbCanvas = canvas = cv
        cachedCanvasRect = null
        cachedCanvasRectAt = 0
        if (ptrToggle) ptrToggle(canvas, true)
        return c2
      } catch {
        return null
      }
    }

    const restoreGlCanvas = () => {
      if (!fbCanvas || !glCanvas) return
      try {
        if (ptrToggle) ptrToggle(fbCanvas, false)
        if (fbCanvas.parentNode && fbCanvas.parentNode.replaceChild) {
          fbCanvas.parentNode.replaceChild(glCanvas, fbCanvas)
        }
        fbCanvas.width = fbCanvas.height = 0
      } catch { /* ignore */ }
      fbCanvas = ctx2d = null
      canvas = glCanvas
      cachedCanvasRect = null
      cachedCanvasRectAt = 0
      if (ptrToggle) ptrToggle(canvas, true)
    }

    const ensure2dFallback = () => {
      if (!ctx2d && canvas && canvas.getContext) {
        try { ctx2d = canvas.getContext('2d') } catch { ctx2d = null }
        if (!ctx2d && glContextLost) ctx2d = swapCanvasFor2D()
      }
      return ctx2d
    }

    let dirtyRender = false

    const notifyWake = () => {
      dirtyRender = true
      if (typeof options.onWake === 'function') {
        try { options.onWake() } catch { /* ignore */ }
      }
    }

    const onGlLost = (ev) => {
      if (ev && typeof ev.preventDefault === 'function') ev.preventDefault()
      glContextLost = true
      glState = null
      lastScaleSig = ''
      ensure2dFallback()
      notifyWake()
    }

    const onGlRestored = () => {
      if (!glCanvas) return
      try {
        const gl = glCanvas.getContext('webgl2', glOpts())
        if (gl) {
          restoreGlCanvas()
          glState = buildGlState(gl)
          glContextLost = false
          lastScaleSig = ''
          notifyWake()
        }
      } catch {
        glState = null
      }
    }

    if (canvas && typeof canvas.getContext === 'function') {
      try {
        const gl = canvas.getContext('webgl2', glOpts())
        if (gl) {
          glState = buildGlState(gl)
          if (typeof canvas.addEventListener === 'function') {
            canvas.addEventListener('webglcontextlost', onGlLost)
            canvas.addEventListener('webglcontextrestored', onGlRestored)
          }
          const docRef = canvas.ownerDocument || (typeof document !== 'undefined' ? document : null)
          if (docRef && typeof docRef.createElement === 'function') {
            scaleCanvas = docRef.createElement('canvas')
            scaleCtx = scaleCanvas && typeof scaleCanvas.getContext === 'function' ? scaleCanvas.getContext('2d') : null
          }
        }
      } catch {
        glState = null
      }
      if (!glState) ensure2dFallback()
    }

    const getRendererMode = () => (glState && !glContextLost ? 'webgl2' : '2d')
    let lastPointer = null
    let elapsedTime = 0
    let settleClock = 0
    let renderedSig = ''

    const TINT_HORIZON = new Float32Array([0.192, 0.525, 1.0])
    const TINT_ASTRAL = new Float32Array([0.325, 0.515, 0.98])
    const TINT_CRITICAL = new Float32Array([0.96, 0.62, 0.07])
    const dropArr = new Float32Array(16)
    const bubArr = new Float32Array(32)
    const bubShapeArr = new Float32Array(16)
    const waveTexBuf = new Uint8Array(WAVE_NODES * 4)
    const snapBuf = {}

    const buildVisualSig = (st) =>
      `${st.isDark ? 1 : 0}|${st.lightPreset}|${st.camp}|${st.critical ? 1 : 0}|${st.hoveredSlice}|${st.maxTokens}|${st.fill.toFixed(4)}|${st.accentTone}`

    const readCanvasRect = (force = false) => {
      const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()
      if (!force && cachedCanvasRect && now - cachedCanvasRectAt < 250) return cachedCanvasRect
      cachedCanvasRect = canvas.getBoundingClientRect()
      cachedCanvasRectAt = now
      return cachedCanvasRect
    }

    const onPointerMove = (evt) => {
      const rect = readCanvasRect(false)
      if (!rect || !rect.width || !rect.height) return
      const rx = evt.clientX - rect.left
      const ry = evt.clientY - rect.top
      if (lastPointer) {
        const vx = Math.max(-24, Math.min(24, evt.clientX - lastPointer.cx))
        const vy = Math.max(-24, Math.min(24, evt.clientY - lastPointer.cy))
        const normX = (rx - TUBE_X) / TUBE_IN_R
        const normY = (ry - (LIP_Y + 8)) / (HEM_Y - LIP_Y + 6)
        phys.injectFingerPoke(normX, normY, vx, vy)
        notifyWake()
      }
      lastPointer = { x: rx, y: ry, cx: evt.clientX, cy: evt.clientY }
    }

    const onPointerDown = (evt) => {
      const rect = readCanvasRect(true)
      if (!rect || !rect.width || !rect.height) return
      const rx = evt.clientX - rect.left
      const ry = evt.clientY - rect.top
      const normX = (rx - TUBE_X) / TUBE_IN_R
      const normY = (ry - (LIP_Y + 8)) / (HEM_Y - LIP_Y + 6)
      phys.injectFingerPoke(normX, normY, (Math.random() - 0.5) * 8, -4)
      phys.injectSlosh(normX >= 0 ? 1.35 : -1.35)
      phys.spawnDropletNow()
      notifyWake()
    }

    const onPointerLeave = () => {
      lastPointer = null
      cachedCanvasRect = null
      cachedCanvasRectAt = 0
    }

    ptrToggle = (el, on) => {
      const m = on ? 'addEventListener' : 'removeEventListener'
      if (!el || typeof el[m] !== 'function') return
      el[m]('pointermove', onPointerMove)
      el[m]('pointerdown', onPointerDown)
      el[m]('pointerleave', onPointerLeave)
    }
    ptrToggle(canvas, true)

    const drawScaleMarks = (ctx, st, curFill) => {
      const isDark = Boolean(st.isDark)
      const maxTok = Number(st.maxTokens) > 0 ? Number(st.maxTokens) : 512000
      const tickX = TUBE_X + TUBE_OUT_R + 2.4
      const topChamber = LIP_Y + 8
      const botChamber = HEM_Y + 14
      const hChamber = botChamber - topChamber

      ctx.save()
      ctx.font = '500 9px "JetBrains Mono", "Cascadia Code", ui-monospace, SFMono-Regular, monospace'
      ctx.textBaseline = 'middle'

      for (const subFrac of [0.125, 0.375, 0.625, 0.875]) {
        const sy = Math.round(botChamber - subFrac * hChamber)
        ctx.fillStyle = isDark ? 'rgba(168, 190, 224, 0.18)' : 'rgba(30, 41, 59, 0.24)'
        ctx.fillRect(tickX, sy - 0.4, 2.0, 0.85)
      }

      const tone = st.accentTone || 'cobalt'
      const activeCols = tone === 'mono'
        ? (isDark ? ['#71717A', '#A1A1AA', '#E4E4E7'] : ['#3F3F46', '#52525B', '#71717A'])
        : tone === 'amber'
          ? (isDark ? ['#B45309', '#D97706', '#FBBF24'] : ['#92400E', '#B45309', '#D97706'])
          : tone === 'iris'
            ? (isDark ? ['#6D28D9', '#8B5CF6', '#C4B5FD'] : ['#5B21B6', '#7C3AED', '#9333EA'])
            : [isDark ? '#2A6EE8' : '#1D4ED8', isDark ? '#3186FF' : '#2563EB', isDark ? '#5CC6FC' : '#0284C7']

      const majorSpecs = [
        { frac: 0.25, label: formatTickTokens(maxTok * 0.25), activeCol: activeCols[0] },
        { frac: 0.5, label: formatTickTokens(maxTok * 0.5), activeCol: activeCols[1] },
        { frac: 0.75, label: formatTickTokens(maxTok * 0.75), activeCol: activeCols[2] },
      ]

      for (const item of majorSpecs) {
        const ty = Math.round(botChamber - item.frac * hChamber)
        const reached = curFill >= item.frac - 0.012
        const lineCol = reached
          ? st.critical
            ? (isDark ? '#F59E0B' : '#EA580C')
            : item.activeCol
          : isDark
            ? 'rgba(172, 194, 228, 0.28)'
            : 'rgba(30, 41, 59, 0.38)'

        if (reached) {
          ctx.fillStyle = st.critical
            ? 'rgba(234, 88, 12, 0.20)'
            : tone === 'mono'
              ? 'rgba(161, 161, 170, 0.20)'
              : tone === 'amber'
                ? 'rgba(217, 119, 6, 0.18)'
                : tone === 'iris'
                  ? 'rgba(139, 92, 246, 0.18)'
                  : isDark
                    ? 'rgba(92, 198, 252, 0.18)'
                    : 'rgba(37, 99, 235, 0.16)'
          ctx.fillRect(tickX - 0.5, ty - 1.1, 4.5, 2.2)
        }
        ctx.fillStyle = lineCol
        ctx.fillRect(tickX, ty - 0.5, 3.5, 1.0)

        ctx.fillStyle = reached
          ? (isDark ? 'rgba(222, 236, 252, 0.88)' : 'rgba(15, 23, 42, 0.90)')
          : (isDark ? 'rgba(140, 154, 178, 0.58)' : 'rgba(30, 41, 59, 0.62)')
        ctx.fillText(item.label, tickX + 5.6, ty + 0.3)
      }
      ctx.restore()
    }

    const gradCache = new Map()
    const getIonCylGrad = (ctx, isDark, tone = 'cobalt') => {
      const key = `${isDark ? 'd' : 'l'}:${tone}`
      let g = gradCache.get(key)
      if (g) return g
      g = ctx.createLinearGradient(TUBE_X - TUBE_IN_R, 0, TUBE_X + TUBE_IN_R, 0)
      const edgeL = tone === 'mono'
        ? 'rgba(63, 63, 70, 0.30)'
        : tone === 'amber'
          ? 'rgba(146, 64, 14, 0.30)'
          : tone === 'iris'
            ? 'rgba(91, 33, 182, 0.30)'
            : 'rgba(30, 64, 175, 0.32)'
      const edgeD = tone === 'mono' ? 'rgba(24, 24, 27, 0.58)' : 'rgba(15, 23, 58, 0.58)'
      g.addColorStop(0.0, isDark ? edgeD : edgeL)
      g.addColorStop(0.24, 'rgba(255, 255, 255, 0.08)')
      g.addColorStop(0.5, isDark ? (tone === 'mono' ? 'rgba(228, 228, 231, 0.14)' : 'rgba(168, 220, 255, 0.14)') : 'rgba(255, 255, 255, 0.22)')
      g.addColorStop(0.82, isDark ? (tone === 'mono' ? 'rgba(24, 24, 27, 0.38)' : 'rgba(15, 23, 58, 0.38)') : (tone === 'cobalt' ? 'rgba(30, 64, 175, 0.20)' : edgeL))
      g.addColorStop(1.0, isDark ? (tone === 'mono' ? 'rgba(24, 24, 27, 0.64)' : 'rgba(15, 23, 58, 0.64)') : (tone === 'cobalt' ? 'rgba(30, 64, 175, 0.34)' : edgeL))
      gradCache.set(key, g)
      return g
    }

    const getAirGlassGrad2D = (ctx, tone = 'cobalt') => {
      const key = `airL:${tone}`
      let g = gradCache.get(key)
      if (g) return g
      g = ctx.createLinearGradient(TUBE_X - TUBE_OUT_R, 0, TUBE_X + TUBE_OUT_R, 0)
      const rim = tone === 'mono'
        ? 'rgba(82, 82, 91, 0.28)'
        : tone === 'amber'
          ? 'rgba(146, 64, 14, 0.26)'
          : tone === 'iris'
            ? 'rgba(91, 33, 182, 0.26)'
            : 'rgba(30, 64, 175, 0.28)'
      const mid = tone === 'mono' ? 'rgba(244, 244, 245, 0.34)' : tone === 'amber' ? 'rgba(254, 243, 199, 0.32)' : 'rgba(224, 235, 250, 0.36)'
      g.addColorStop(0.0, rim)
      g.addColorStop(0.14, mid)
      g.addColorStop(0.5, tone === 'mono' ? 'rgba(244, 244, 245, 0.26)' : 'rgba(224, 235, 250, 0.28)')
      g.addColorStop(0.86, mid)
      g.addColorStop(1.0, rim)
      gradCache.set(key, g)
      return g
    }

    const drawFallback2D = (ctx, st) => {
      const isDark = Boolean(st.isDark)
      const tone = st.accentTone || 'cobalt'
      const snap = phys.readSnapshotInto(snapBuf)
      const surfY = phys.getSurfacePixelY()
      const tilt = snap.tiltAngle
      const slope = Math.tan(tilt) * TUBE_IN_R
      const isClaude = st.camp === 'claude'
      const isCrit = Boolean(st.critical)
      const tCol = (m, a, i, c) => (tone === 'mono' ? m : tone === 'amber' ? a : tone === 'iris' ? i : c)
      const bladeCol = isCrit
        ? (isDark ? 'rgba(255, 236, 168, 0.94)' : 'rgba(234, 88, 12, 0.96)')
        : tCol(
            isDark ? 'rgba(244, 244, 245, 0.94)' : 'rgba(39, 39, 42, 0.96)',
            isDark ? 'rgba(253, 224, 71, 0.94)' : 'rgba(180, 83, 9, 0.96)',
            isDark ? 'rgba(221, 214, 254, 0.94)' : 'rgba(109, 40, 217, 0.96)',
            isDark ? 'rgba(176, 224, 255, 0.94)' : 'rgba(3, 105, 161, 0.96)'
          )

      ctx.save()

      traceClosedCapsule(ctx, TUBE_X, TUBE_OUT_R, TOP_OUT, FLOOR_OUT, RC_OUT, RC_OUT)
      ctx.fillStyle = isDark ? (tone === 'mono' ? 'rgba(24, 24, 27, 0.14)' : 'rgba(11, 16, 30, 0.12)') : getAirGlassGrad2D(ctx, tone)
      ctx.fill()

      if (surfY < FLOOR_IN - 0.5) {
        const liqGrad = ctx.createLinearGradient(TUBE_X, FLOOR_IN, TUBE_X, Math.min(FLOOR_IN - 6, surfY))
        const stops = isCrit
          ? (isDark ? [[0, 'rgba(92, 37, 9, 0.92)'], [0.38, 'rgba(189, 84, 19, 0.90)'], [0.75, 'rgba(241, 153, 18, 0.90)'], [1, 'rgba(254, 213, 79, 0.90)']] : [[0, 'rgba(124, 58, 237, 0.94)'], [0.52, 'rgba(234, 88, 12, 0.93)'], [1, 'rgba(245, 158, 11, 0.94)']])
          : tone === 'mono'
            ? (isDark ? [[0, 'rgba(24, 24, 27, 0.92)'], [0.45, 'rgba(82, 82, 91, 0.90)'], [1, 'rgba(212, 212, 216, 0.90)']] : [[0, 'rgba(39, 39, 42, 0.94)'], [0.52, 'rgba(82, 82, 91, 0.93)'], [1, 'rgba(113, 113, 122, 0.94)']])
            : tone === 'amber'
              ? (isDark ? [[0, 'rgba(69, 26, 3, 0.92)'], [0.45, 'rgba(180, 83, 9, 0.90)'], [1, 'rgba(251, 191, 36, 0.90)']] : [[0, 'rgba(146, 64, 14, 0.94)'], [0.52, 'rgba(217, 119, 6, 0.93)'], [1, 'rgba(245, 158, 11, 0.94)']])
              : tone === 'iris'
                ? (isDark ? [[0, 'rgba(46, 16, 101, 0.92)'], [0.45, 'rgba(109, 40, 217, 0.90)'], [1, 'rgba(196, 181, 253, 0.90)']] : [[0, 'rgba(91, 33, 182, 0.94)'], [0.52, 'rgba(124, 58, 237, 0.93)'], [1, 'rgba(168, 85, 247, 0.94)']])
                : isDark
                  ? [[0, 'rgba(15, 23, 58, 0.92)'], [0.36, isClaude ? 'rgba(32, 72, 180, 0.90)' : 'rgba(27, 73, 178, 0.90)'], [0.74, isClaude ? 'rgba(64, 132, 252, 0.90)' : 'rgba(49, 134, 255, 0.90)'], [1, 'rgba(92, 198, 252, 0.90)']]
                  : snap.fill >= 0.72
                    ? [[0, '#1D4ED8'], [0.55, '#4F46E5'], [1, '#7C3AED']]
                    : [[0, 'rgba(29, 78, 216, 0.94)'], [0.52, isClaude ? 'rgba(59, 102, 228, 0.93)' : 'rgba(37, 99, 235, 0.93)'], [1, 'rgba(2, 132, 199, 0.94)']]
        for (const [o, c] of stops) liqGrad.addColorStop(o, c)
        traceCapsuleColumn(ctx, TUBE_X, TUBE_IN_R, surfY - slope, surfY + slope, FLOOR_IN, RC_IN)
        ctx.fillStyle = liqGrad
        ctx.fill()
        traceCapsuleColumn(ctx, TUBE_X, TUBE_IN_R, surfY - slope, surfY + slope, FLOOR_IN, RC_IN)
        ctx.fillStyle = getIonCylGrad(ctx, isDark, tone)
        ctx.fill()
      }

      ctx.fillStyle = isDark
        ? (isClaude ? 'rgba(182, 198, 255, 0.50)' : 'rgba(176, 224, 255, 0.50)')
        : 'rgba(255, 255, 255, 0.68)'
      for (let sy = surfY + 7; sy < FLOOR_IN - 6; sy += 7.5) {
        const half = Math.max(4, Math.min(TUBE_IN_R - 4, TUBE_IN_R - 3))
        for (let sx = -half + 3; sx <= half - 3; sx += 6.2) {
          if (((Math.round(sx + sy) * 37) & 3) === 0) continue
          ctx.beginPath()
          ctx.ellipse(TUBE_X + sx, sy, 0.7, 0.7, 0, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      for (let i = 0; i < Math.min(8, phys.bubbles.length); i += 1) {
        const b = phys.bubbles[i]
        if (b.y <= surfY + 2) continue
        const br = Math.max(0.85, b.r * 0.7)
        ctx.fillStyle = isDark ? 'rgba(220, 242, 255, 0.84)' : 'rgba(240, 249, 255, 0.92)'
        ctx.beginPath()
        ctx.ellipse(TUBE_X + b.x, b.y, br, br, 0, 0, Math.PI * 2)
        ctx.fill()
        if (!isDark) {
          ctx.strokeStyle = isCrit
            ? 'rgba(194, 65, 12, 0.72)'
            : tone === 'mono'
              ? 'rgba(63, 63, 70, 0.68)'
              : tone === 'amber'
                ? 'rgba(180, 83, 9, 0.68)'
                : tone === 'iris'
                  ? 'rgba(109, 40, 217, 0.68)'
                  : 'rgba(29, 78, 216, 0.68)'
          ctx.lineWidth = 0.65
          ctx.stroke()
        }
      }

      for (let i = 0; i < Math.min(4, phys.fallingDrops.length); i += 1) {
        const d = phys.fallingDrops[i]
        ctx.fillStyle = bladeCol
        ctx.beginPath()
        ctx.ellipse(TUBE_X + d.x, d.y, d.r * 0.75, d.r * 1.15, 0, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.save()
      ctx.translate(TUBE_X, surfY)
      ctx.rotate(tilt)
      ctx.fillStyle = isCrit
        ? 'rgba(234, 88, 12, 0.44)'
        : tCol(
            isDark ? 'rgba(212, 212, 216, 0.32)' : 'rgba(82, 82, 91, 0.48)',
            isDark ? 'rgba(251, 191, 36, 0.36)' : 'rgba(217, 119, 6, 0.50)',
            isDark ? 'rgba(196, 181, 253, 0.36)' : 'rgba(124, 58, 237, 0.50)',
            isDark ? 'rgba(92, 198, 252, 0.36)' : 'rgba(2, 132, 199, 0.56)'
          )
      ctx.beginPath()
      ctx.ellipse(0, 0, TUBE_IN_R - 0.3, 4.0, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = tCol(
        isDark ? 'rgba(228, 228, 231, 0.42)' : 'rgba(63, 63, 70, 0.56)',
        isDark ? 'rgba(253, 224, 71, 0.42)' : 'rgba(180, 83, 9, 0.56)',
        isDark ? 'rgba(221, 214, 254, 0.44)' : 'rgba(109, 40, 217, 0.56)',
        isDark ? 'rgba(176, 224, 255, 0.44)' : 'rgba(29, 78, 216, 0.58)'
      )
      ctx.lineWidth = 0.75
      ctx.beginPath()
      ctx.ellipse(0, 0, TUBE_IN_R - 0.3, 4.0, 0, Math.PI, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = bladeCol
      ctx.lineWidth = 1.15
      ctx.beginPath()
      ctx.ellipse(0, 0, TUBE_IN_R - 0.3, 4.0, 0, 0, Math.PI)
      ctx.stroke()
      ctx.restore()

      if (typeof st.hoveredSlice === 'number' && st.hoveredSlice >= 0 && surfY < FLOOR_IN - 2) {
        const rt = Array.isArray(st.ratios) ? st.ratios : [0.08, 0.27, 0.12]
        const sumR = Math.max(1e-3, (Number(rt[0]) || 0) + (Number(rt[1]) || 0) + (Number(rt[2]) || 0))
        const midFrac = st.hoveredSlice < 0.5
          ? ((Number(rt[0]) || 0) * 0.5) / sumR
          : st.hoveredSlice < 1.5
            ? ((Number(rt[0]) || 0) + (Number(rt[1]) || 0) * 0.5) / sumR
            : ((Number(rt[0]) || 0) + (Number(rt[1]) || 0) + (Number(rt[2]) || 0) * 0.5) / sumR
        const colH = Math.max(12, FLOOR_IN - surfY)
        const sliceY = FLOOR_IN - colH * midFrac
        ctx.save()
        ctx.strokeStyle = isDark ? 'rgba(176, 224, 255, 0.85)' : 'rgba(255, 255, 255, 0.92)'
        ctx.lineWidth = 1.1
        ctx.beginPath()
        ctx.ellipse(TUBE_X, sliceY, TUBE_IN_R - 0.8, 2.8, 0, 0, Math.PI)
        ctx.stroke()
        ctx.restore()
      }

      const threadX = TUBE_X - TUBE_OUT_R * 0.72
      const topThreadY = TOP_OUT + 16
      const botThreadY = FLOOR_OUT - 16
      if (isDark) {
        ctx.fillStyle = 'rgba(200, 226, 255, 0.32)'
        ctx.fillRect(threadX, topThreadY, 0.8, botThreadY - topThreadY)
      } else {
        const splitY = Math.max(topThreadY, Math.min(botThreadY, surfY))
        if (splitY > topThreadY) {
          ctx.fillStyle = tone === 'mono'
            ? 'rgba(82, 82, 91, 0.34)'
            : tone === 'amber'
              ? 'rgba(180, 83, 9, 0.32)'
              : tone === 'iris'
                ? 'rgba(109, 40, 217, 0.32)'
                : 'rgba(30, 64, 175, 0.34)'
          ctx.fillRect(threadX, topThreadY, 0.85, splitY - topThreadY)
        }
        if (botThreadY > splitY) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.58)'
          ctx.fillRect(threadX + 1.0, splitY, 0.85, botThreadY - splitY)
        }
      }

      traceClosedCapsule(ctx, TUBE_X, TUBE_OUT_R, TOP_OUT, FLOOR_OUT, RC_OUT, RC_OUT)
      ctx.strokeStyle = tCol(
        isDark ? 'rgba(212, 212, 216, 0.68)' : 'rgba(82, 82, 91, 0.68)',
        isDark ? 'rgba(251, 191, 36, 0.62)' : 'rgba(146, 64, 14, 0.68)',
        isDark ? 'rgba(196, 181, 253, 0.64)' : 'rgba(91, 33, 182, 0.68)',
        isDark ? 'rgba(172, 204, 248, 0.68)' : 'rgba(30, 64, 175, 0.68)'
      )
      ctx.lineWidth = isDark ? 1.0 : 1.15
      ctx.stroke()
      ctx.restore()
    }

    const stepInternal = (dtSec, isInitBoot) => {
      if (!glState && !ctx2d) return
      const dt = Math.max(0.001, Math.min(MAX_FRAME_DT, Number(dtSec || 0.016)))
      const st = resolveEffectiveState()
      phys.setStreaming(Boolean(st.streaming))
      if (reduceMotion) {
        phys.snapFillNow(st.fill)
      } else {
        phys.setTargetFill(st.fill)
        if (!isInitBoot) {
          elapsedTime += dt
          settleClock += dt
          phys.step(dt)
        }
      }

      const pm = readVialPerf()
      const maxDpr = pm === 'performance' ? 1 : 2
      const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, maxDpr)
      const targetW = Math.round(cssW * dpr)
      const targetH = Math.round(cssH * dpr)
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW
        canvas.height = targetH
        lastScaleSig = ''
      }

      const snap = phys.readSnapshotInto(snapBuf)
      const glAlive = Boolean(glState && !glContextLost)
        && (typeof glState.gl.isContextLost !== 'function' || !glState.gl.isContextLost())
      if (glState && !glAlive) {
        glContextLost = true
        glState = null
        lastScaleSig = ''
        ensure2dFallback()
      }

      if (glAlive && glState) {
        const { gl, prog, u, waveTex, scaleTex } = glState
        gl.viewport(0, 0, targetW, targetH)
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.useProgram(prog)

        const tintVec = st.critical ? TINT_CRITICAL : st.camp === 'claude' ? TINT_ASTRAL : TINT_HORIZON
        dropArr.fill(0)
        for (let i = 0; i < Math.min(4, phys.fallingDrops.length); i += 1) {
          const d = phys.fallingDrops[i]
          dropArr[i * 4] = d.x
          dropArr[i * 4 + 1] = d.y
          dropArr[i * 4 + 2] = d.r
          dropArr[i * 4 + 3] = 1.0
        }
        bubArr.fill(0)
        for (let i = 0; i < Math.min(8, phys.bubbles.length); i += 1) {
          const b = phys.bubbles[i]
          bubArr[i * 4] = b.x
          bubArr[i * 4 + 1] = b.y
          bubArr[i * 4 + 2] = b.r
          bubArr[i * 4 + 3] = b.alpha
          bubShapeArr[i * 2] = b.aspect || 1.0
          bubShapeArr[i * 2 + 1] = 0
        }
        for (let j = 0; j < WAVE_NODES; j += 1) {
          const norm = Math.max(0, Math.min(1, (phys.waveH[j] + 16) * (1 / 32)))
          const q = (norm * 65535 + 0.5) | 0
          const o = j << 2
          waveTexBuf[o] = (q >> 8) & 255
          waveTexBuf[o + 1] = q & 255
          waveTexBuf[o + 2] = 0
          waveTexBuf[o + 3] = 255
        }
        if (waveTex) {
          if (gl.activeTexture) gl.activeTexture(gl.TEXTURE0 || 0x84c0)
          if (gl.bindTexture) gl.bindTexture(gl.TEXTURE_2D || 0x0de1, waveTex)
          if (typeof gl.texSubImage2D === 'function') {
            gl.texSubImage2D(gl.TEXTURE_2D || 0x0de1, 0, 0, 0, WAVE_NODES, 1, gl.RGBA || 0x1908, gl.UNSIGNED_BYTE || 0x1401, waveTexBuf)
          } else if (typeof gl.texImage2D === 'function') {
            gl.texImage2D(gl.TEXTURE_2D || 0x0de1, 0, gl.RGBA || 0x1908, WAVE_NODES, 1, 0, gl.RGBA || 0x1908, gl.UNSIGNED_BYTE || 0x1401, waveTexBuf)
          }
        }
        const sSig = `${st.isDark ? 1 : 0}|${st.accentTone}|${st.critical ? 1 : 0}|${st.maxTokens}|${snap.fill >= 0.238 ? 1 : 0}${snap.fill >= 0.488 ? 1 : 0}${snap.fill >= 0.738 ? 1 : 0}|${targetW}x${targetH}`
        if (sSig !== lastScaleSig && scaleTex && scaleCanvas && scaleCtx) {
          if (scaleCanvas.width !== targetW || scaleCanvas.height !== targetH) {
            scaleCanvas.width = targetW
            scaleCanvas.height = targetH
          }
          scaleCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
          scaleCtx.clearRect(0, 0, cssW, cssH)
          drawScaleMarks(scaleCtx, st, snap.fill)
          if (gl.activeTexture) gl.activeTexture((gl.TEXTURE0 || 0x84c0) + 1)
          if (gl.bindTexture) gl.bindTexture(gl.TEXTURE_2D || 0x0de1, scaleTex)
          if (gl.pixelStorei) gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL || 0x9241, true)
          if (gl.texImage2D) gl.texImage2D(gl.TEXTURE_2D || 0x0de1, 0, gl.RGBA || 0x1908, gl.RGBA || 0x1908, gl.UNSIGNED_BYTE || 0x1401, scaleCanvas)
          if (gl.pixelStorei) gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL || 0x9241, false)
          lastScaleSig = sSig
        }

        gl.uniform2f(u.res, targetW, targetH)
        gl.uniform1f(u.time, elapsedTime)
        gl.uniform1f(u.dark, st.isDark ? 1.0 : 0.0)
        gl.uniform1f(u.fill, snap.fill)
        gl.uniform1f(u.tilt, snap.tiltAngle)
        if (u.tiltTrig != null) gl.uniform3f(u.tiltTrig, Math.cos(snap.tiltAngle), Math.sin(snap.tiltAngle), Math.tan(snap.tiltAngle))
        gl.uniform3fv(u.tint, tintVec)
        gl.uniform1f(u.camp, st.camp === 'claude' ? 1.0 : 0.0)
        const accentNum = st.accentTone === 'mono' ? 3.0 : st.accentTone === 'amber' ? 2.0 : st.accentTone === 'iris' ? 1.0 : 0.0
        if (u.accent !== null && u.accent !== undefined) gl.uniform1f(u.accent, accentNum)
        gl.uniform1f(u.critical, st.critical ? 1.0 : 0.0)
        gl.uniform1f(u.pendant, snap.streaming ? snap.pendantSize : 0.0)
        const rt = st.ratios
        gl.uniform3f(u.ratios, Number(rt[0]) || 0, Number(rt[1]) || 0, Number(rt[2]) || 0)
        gl.uniform1f(u.wetL, snap.wetLeft)
        gl.uniform1f(u.wetR, snap.wetRight)
        gl.uniform1f(u.hoverSlice, st.hoveredSlice)
        gl.uniform4fv(u.drops, dropArr)
        gl.uniform4fv(u.bubbles, bubArr)
        gl.uniform2fv(u.bubShape, bubShapeArr)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      } else if (ctx2d) {
        lastScaleSig = ''
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx2d.clearRect(0, 0, cssW, cssH)
        drawFallback2D(ctx2d, st)
        drawScaleMarks(ctx2d, st, snap.fill)
      }

      renderedSig = buildVisualSig(st)
      dirtyRender = false
    }

    const step = (dtSec) => stepInternal(dtSec, false)

    const isSettled = () => {
      if (dirtyRender) return false
      const st = resolveEffectiveState()
      if (buildVisualSig(st) !== renderedSig) return false
      if (reduceMotion) return true
      if (st.streaming) return false
      if (settleClock < SETTLE_MIN_AGE_SEC) return false
      const snap = phys.readSnapshotInto(snapBuf)
      if (Math.abs(st.fill - snap.fill) >= 0.001) return false
      return phys.isSettled()
    }

    stepInternal(0.016, true)

    return {
      step,
      isSettled,
      setLevel(nextFill) {
        manualFill = clampFillVal(nextFill)
        useManualFill = true
        phys.setTargetFill(manualFill)
        notifyWake()
      },
      agitate(strength = 1.6) {
        phys.injectSlosh(strength)
        notifyWake()
      },
      impulse(strength = 1.6) {
        phys.injectSlosh(strength)
        notifyWake()
      },
      tilt(angleOrImpulse = 0.18) {
        phys.injectTilt(angleOrImpulse)
        notifyWake()
      },
      setTheme(isDark) {
        manualDark = Boolean(isDark)
        notifyWake()
      },
      wake() {
        notifyWake()
      },
      spawnDroplet() {
        phys.spawnDropletNow()
        notifyWake()
      },
      getDebugState() {
        return {
          rendererMode: getRendererMode(),
          zeroCopy: Boolean(glState && !glContextLost),
          singleCanvas: true,
          settled: isSettled(),
          settleClock: Number(settleClock.toFixed(3)),
          ...phys.getSnapshot(),
        }
      },
      dispose() {
        if (ptrToggle) {
          ptrToggle(canvas, false)
          if (glCanvas && glCanvas !== canvas) ptrToggle(glCanvas, false)
        }
        if (glCanvas && glCanvas.removeEventListener) {
          glCanvas.removeEventListener('webglcontextlost', onGlLost)
          glCanvas.removeEventListener('webglcontextrestored', onGlRestored)
        }
        if (fbCanvas) {
          try { fbCanvas.width = fbCanvas.height = 0 } catch { /* ignore */ }
          fbCanvas = null
        }
        if (glState) {
          const { gl, prog, buf, waveTex, scaleTex } = glState
          try {
            if (waveTex && gl.deleteTexture) gl.deleteTexture(waveTex)
            if (scaleTex && gl.deleteTexture) gl.deleteTexture(scaleTex)
            gl.deleteProgram(prog)
            gl.deleteBuffer(buf)
            const ext = gl.getExtension('WEBGL_lose_context')
            if (ext) ext.loseContext()
          } catch { /* ignore */ }
          glState = null
        }
        if (scaleCanvas) {
          try { scaleCanvas.width = scaleCanvas.height = 0 } catch { /* ignore */ }
          scaleCanvas = scaleCtx = null
        }
        ctx2d = null
      },
    }
  }

  return {
    WAVE_NODES,
    RC_OUT,
    RC_IN,
    SETTLE_MIN_AGE_SEC,
    createWaterVialPhysics,
    mountPhysicalWaterVial,
  }
})()

function createWaterVialPhysics(initialOptions = {}) {
  return DSH_VIAL_CORE.createWaterVialPhysics(initialOptions)
}

function mountPhysicalWaterVial(canvas, options = {}) {
  return DSH_VIAL_CORE.mountPhysicalWaterVial(canvas, options)
}

    // === src/client/features/workbench-enhancer.js ===
/**
 * Phase 5+ — Velvet Stream Choreography & Workbench Enhancements
 *
 * Upgraded to align with upstream Obsidian Prism's `stream-choreography.js`:
 *   1. Five-level ink streaming feathering via `CSS.highlights` (`op-stream-f0..f4`)
 *      with 52ms coalesced batching and scoped `characterData` incremental slice
 *      tracking strictly inside active DSH `[data-streaming]` surfaces (so actual
 *      streamed tokens feather smoothly from opacity 0.16 → 1.0 over 300ms while
 *      keeping 0% CPU outside streaming turns).
 *   2. Manual Collapse / Expand toggle for long code blocks (`>= 48` lines).
 *
 * Authored for DeepSeek Harness (GPL-3.0-only).
 * Upstream inspiration: Obsidian Prism `stream-choreography.js` & `host-workbench-enhancer.js`.
 */

const HIGHLIGHT_BUCKETS = ['op-stream-f0', 'op-stream-f1', 'op-stream-f2', 'op-stream-f3', 'op-stream-f4']
const STREAM_STEP_MS = 60
const STREAM_BATCH_MS = 52
const MAX_ACTIVE_RANGES = 48
const LONG_CODE_LINE_THRESHOLD = 48
const CODE_FOLD_BTN_CLASS = 'op-code-fold-btn'
const STREAM_SKIP_SEL = 'textarea, input, script, style, pre, code, table, #dsh-prism-studio-host, #dsh-prism-pulse-popover, #dsh-prism-overview-card'
const STREAM_SCOPE_SEL = '[data-streaming]:not([data-streaming="false"]), [data-chat-running]:not([data-chat-running="false"])'

function streamFadeCapability({ enabled = true, streamFade = true, motionLevel = 'full', reducedMotion = false, highlights = true } = {}) {
  const active = Boolean(enabled && streamFade && motionLevel !== 'off' && !reducedMotion)
  const nativeHighlights = active && Boolean(highlights)
  return { active, nativeHighlights, fallback: active && !highlights, mode: !active ? 'off' : nativeHighlights ? 'native' : 'fallback' }
}

function streamFadeMode(capability = {}) {
  if (!capability?.active) return 'off'
  return capability.nativeHighlights ? 'native' : 'fallback'
}

// Re-trigger the CSS fallback when another token batch lands before the prior
// animation has finished. Setting the same attribute value is not enough to
// restart a CSS animation in Chromium/WebKit.
function restartStreamFallback(scope) {
  if (!scope || typeof scope.setAttribute !== 'function' || typeof scope.removeAttribute !== 'function') return false
  try {
    scope.removeAttribute('data-dsh-prism-stream-fallback')
    void scope.offsetWidth
    scope.setAttribute('data-dsh-prism-stream-fallback', '1')
    return true
  } catch {
    return false
  }
}

function countCodeLines(text) {
  if (typeof text !== 'string' || text.length === 0) return 0
  let count = 1
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 10) count++
  }
  return count
}

function createWorkbenchEnhancer(store) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {} }
  }

  let observer = null
  const streamObservers = new Map()
  // Track only our own mounts; removal records and teardown release entries.
  const foldControls = new Map()
  const pendingCode = new Set()
  let fadeTimer = 0
  let batchTimer = 0
  let scanTimer = 0
  let destroyed = false
  const activeRanges = []
  const pendingTextSlices = new Map()
  const knownTextLengths = new WeakMap()
  const fallbackScopes = new Set()
  let fallbackTimer = 0

  const supportsHighlights = () => {
    try {
      return Boolean(typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight === 'function' && typeof Range === 'function')
    } catch {
      return false
    }
  }

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const canStreamFade = () => {
    const cfg = store.get()
    return streamFadeCapability({
      enabled: cfg.enabled,
      streamFade: cfg.streamFade,
      motionLevel: cfg.motionLevel,
      reducedMotion: reducedMotion(),
      highlights: supportsHighlights(),
    }).active
  }

  const clearHighlights = () => {
    activeRanges.length = 0
    pendingTextSlices.clear()
    for (const scope of fallbackScopes) {
      try {
        scope.removeAttribute('data-dsh-prism-stream-fallback')
        scope.removeAttribute('data-dsh-prism-stream-mode')
      } catch { /* ignore */ }
    }
    fallbackScopes.clear()
    if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = 0 }
    if (batchTimer) {
      clearTimeout(batchTimer)
      batchTimer = 0
    }
    if (fadeTimer) {
      clearInterval(fadeTimer)
      fadeTimer = 0
    }
    if (!supportsHighlights()) return
    for (let i = 0; i < HIGHLIGHT_BUCKETS.length; i++) {
      try { CSS.highlights.delete(HIGHLIGHT_BUCKETS[i]) } catch { /* ignore */ }
    }
  }

  const flushHighlights = () => {
    if (!supportsHighlights() || document.hidden) return
    const now = Date.now()
    const buckets = [[], [], [], [], []]
    for (let i = activeRanges.length - 1; i >= 0; i--) {
      const item = activeRanges[i]
      const age = now - item.born
      const step = Math.floor(age / STREAM_STEP_MS)
      if (step >= HIGHLIGHT_BUCKETS.length || !item.node || !item.node.isConnected) {
        activeRanges.splice(i, 1)
      } else {
        buckets[step].push(item.range)
      }
    }
    for (let b = 0; b < HIGHLIGHT_BUCKETS.length; b++) {
      try {
        if (buckets[b].length > 0) CSS.highlights.set(HIGHLIGHT_BUCKETS[b], new Highlight(...buckets[b]))
        else CSS.highlights.delete(HIGHLIGHT_BUCKETS[b])
      } catch {
        // ignore invalid range
      }
    }
    if (activeRanges.length === 0 && fadeTimer) {
      clearInterval(fadeTimer)
      fadeTimer = 0
    }
  }

  const commitPendingSlices = () => {
    batchTimer = 0
    if (destroyed || !canStreamFade()) {
      pendingTextSlices.clear()
      return
    }
    const now = Date.now()
    let addedAny = false
    for (const [textNode, startOffset] of pendingTextSlices.entries()) {
      if (!textNode || !textNode.isConnected || textNode.nodeType !== 3) continue
      const len = textNode.data ? textNode.data.length : 0
      const clampedStart = Math.max(0, Math.min(startOffset, len))
      if (len <= clampedStart) continue
      const sliceText = textNode.data.slice(clampedStart, len)
      if (!sliceText.trim()) continue
      try {
        const range = new Range()
        range.setStart(textNode, clampedStart)
        range.setEnd(textNode, len)
        if (activeRanges.length >= MAX_ACTIVE_RANGES) activeRanges.shift()
        activeRanges.push({ range, node: textNode, born: now })
        knownTextLengths.set(textNode, len)
        addedAny = true
      } catch {
        // ignore detached text nodes
      }
    }
    pendingTextSlices.clear()
    if (addedAny) {
      flushHighlights()
      if (!fadeTimer) {
        fadeTimer = setInterval(flushHighlights, STREAM_STEP_MS)
      }
    }
  }

  const queueTextSlice = (textNode, startOffset) => {
    if (!canStreamFade() || document.hidden) return
    if (!textNode || textNode.nodeType !== 3 || !textNode.data || !textNode.data.trim()) return
    const parent = textNode.parentElement
    if (!parent || typeof parent.closest !== 'function') return
    if (parent.closest(STREAM_SKIP_SEL)) return
    const scope = parent.closest(STREAM_SCOPE_SEL)
    if (!scope) return
    if (!supportsHighlights()) {
      restartStreamFallback(scope)
      try { scope.setAttribute('data-dsh-prism-stream-mode', 'fallback') } catch { /* ignore */ }
      fallbackScopes.add(scope)
      if (fallbackTimer) clearTimeout(fallbackTimer)
      fallbackTimer = setTimeout(() => {
        fallbackTimer = 0
        for (const item of fallbackScopes) {
          try {
            item.removeAttribute('data-dsh-prism-stream-fallback')
            item.removeAttribute('data-dsh-prism-stream-mode')
          } catch { /* ignore */ }
        }
        fallbackScopes.clear()
      }, 360)
      return
    }
    const prev = pendingTextSlices.has(textNode) ? pendingTextSlices.get(textNode) : startOffset
    pendingTextSlices.set(textNode, Math.min(prev, startOffset))
    if (!batchTimer) {
      batchTimer = setTimeout(commitPendingSlices, STREAM_BATCH_MS)
    }
  }

  const enqueueElementText = (el) => {
    if (!el || el.nodeType !== 1) return
    if (typeof el.closest === 'function' && el.closest(STREAM_SKIP_SEL)) return
    const kids = el.childNodes
    if (!kids || kids.length === 0) return
    const limit = Math.min(kids.length, 12)
    for (let i = 0; i < limit; i++) {
      const child = kids[i]
      if (child.nodeType === 3) {
        queueTextSlice(child, 0)
      } else if (child.nodeType === 1 && child.childNodes && child.childNodes.length <= 4) {
        for (let k = 0; k < child.childNodes.length; k++) {
          if (child.childNodes[k].nodeType === 3) queueTextSlice(child.childNodes[k], 0)
        }
      }
    }
  }

  const removeFold = (pre) => {
    const mount = foldControls.get(pre)
    if (!mount) return
    foldControls.delete(pre)
    mount.control.remove()
    mount.ownedBanner?.classList.remove('op-code-block-banner-sticky')
    pre.removeAttribute('data-dsh-prism-long-code')
    pre.removeAttribute('data-dsh-prism-collapsed')
  }

  const foldMountIsLive = (pre, mount) => {
    if (!mount?.control?.isConnected || !mount.button?.isConnected
      || !mount.control.contains(mount.button) || mount.control.parentElement !== pre.parentElement) return false
    if (mount.ownedBanner) {
      return mount.ownedBanner.isConnected && mount.ownedBanner.contains(mount.button)
    }
    return mount.control.previousSibling === pre
  }

  const findScrollContainer = (node) => {
    for (let p = node?.parentElement; p && p !== document.body; p = p.parentElement) {
      try {
        if (p.scrollHeight > p.clientHeight && /^(auto|scroll|overlay)$/.test(getComputedStyle(p).overflowY)) return p
      } catch { /* ignore */ }
    }
    return document.scrollingElement || document.documentElement
  }

  const captureScrollAnchor = (pre) => {
    try {
      const container = findScrollContainer(pre)
      return { container, top: pre.getBoundingClientRect().top }
    } catch {
      return null
    }
  }

  const restoreScrollAnchor = (anchor, pre) => {
    if (!anchor || !pre?.isConnected) return
    const apply = () => {
      try {
        const delta = pre.getBoundingClientRect().top - anchor.top
        if (!delta) return
        if (anchor.container === document.scrollingElement || anchor.container === document.documentElement) {
          window.scrollBy?.(0, delta)
        } else {
          anchor.container.scrollTop += delta
        }
      } catch { /* ignore */ }
    }
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(apply)
    else setTimeout(apply, 0)
  }

  const cleanupCodeFold = () => {
    clearTimeout(scanTimer)
    scanTimer = 0
    pendingCode.clear()
    for (const pre of foldControls.keys()) removeFold(pre)
  }

  const decorateCodeBlocks = () => {
    scanTimer = 0
    if (destroyed) return
    const cfg = store.get()
    if (!cfg.enabled || !cfg.codeFold) {
      cleanupCodeFold()
      return
    }
    const { t } = createTranslator(cfg.language)
    const pres = Array.from(pendingCode)
    pendingCode.clear()
    for (const pre of pres) {
      if (!pre.isConnected || pre.closest('#dsh-prism-studio-host, [data-diff-code], [data-composer-card]') ||
          pre.closest(STREAM_SCOPE_SEL)) {
        removeFold(pre)
        continue
      }
      const lines = countCodeLines(pre.textContent || '')
      const mount = foldControls.get(pre)
      const prev = mount?.control
      if (foldMountIsLive(pre, mount) && prev.dataset.lines === String(lines)
        && prev.dataset.lang === (cfg.language || '')) continue
      const collapsedBefore = pre.getAttribute('data-dsh-prism-collapsed') === '1'
      removeFold(pre)
      if (lines < LONG_CODE_LINE_THRESHOLD) continue

      pre.setAttribute('data-dsh-prism-long-code', '1')
      pre.setAttribute('data-dsh-prism-collapsed', collapsedBefore ? '1' : '0')

      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = CODE_FOLD_BTN_CLASS
      btn.setAttribute('aria-expanded', String(!collapsedBefore))
      btn.textContent = `${t(collapsedBefore ? 'btnCodeExpand' : 'btnCodeCollapse')} (${lines})`
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation()
        if (destroyed || !pre.isConnected || !btn.isConnected || foldControls.get(pre)?.button !== btn) return
        const anchor = captureScrollAnchor(pre)
        const collapsed = pre.getAttribute('data-dsh-prism-collapsed') === '1'
        const nextCollapsed = !collapsed
        pre.setAttribute('data-dsh-prism-collapsed', nextCollapsed ? '1' : '0')
        btn.setAttribute('aria-expanded', String(!nextCollapsed))
        restoreScrollAnchor(anchor, pre)
        const tr = createTranslator(store.get().language).t
        btn.textContent = `${nextCollapsed ? tr('btnCodeExpand') : tr('btnCodeCollapse')} (${lines})`
      })

      // NEVER append inside `<pre>` — keep `pre.textContent` 100% pure for DSH's Copy button
      // and avoid clipping the expand button under the collapsed fade mask!
      const parent = pre.parentElement
      const banner = parent && typeof parent.querySelector === 'function'
        ? parent.querySelector('[data-code-block-banner]')
        : null
      let control = btn
      let ownedBanner = null
      if (banner && !banner.closest('pre') && !banner.contains(pre) && parent.querySelectorAll('pre').length === 1) {
        btn.classList.add('is-inline')
        if (!banner.classList.contains('op-code-block-banner-sticky')) {
          banner.classList.add('op-code-block-banner-sticky')
          ownedBanner = banner
        }
        banner.appendChild(btn)
      } else if (parent) {
        const bar = document.createElement('div')
        control = bar
        bar.className = 'op-code-fold-bar'
        bar.appendChild(btn)
        if (pre.nextSibling) parent.insertBefore(bar, pre.nextSibling)
        else parent.appendChild(bar)
      }
      control.dataset.lines = String(lines)
      control.dataset.lang = cfg.language || ''
      foldControls.set(pre, { control, button: btn, ownedBanner })
    }
  }

  const scheduleCodeScan = (root = document) => {
    if (destroyed || !root) return
    if (root.tagName === 'PRE') pendingCode.add(root)
    else if (root.querySelectorAll) {
      for (const pre of root.querySelectorAll('pre')) pendingCode.add(pre)
    }
    if (!scanTimer && pendingCode.size) scanTimer = setTimeout(decorateCodeBlocks, 260)
  }

  const detachAllStreamObservers = () => {
    for (const obs of streamObservers.values()) {
      try { obs.disconnect() } catch { /* ignore */ }
    }
    streamObservers.clear()
  }

  const syncStreamObservers = () => {
    if (destroyed || !canStreamFade() || typeof MutationObserver !== 'function') {
      detachAllStreamObservers()
      return
    }
    const activeNodes = new Set()
    try {
      for (const node of document.querySelectorAll(STREAM_SCOPE_SEL)) {
        if (node === document.body || node === document.documentElement) continue
        const ancestor = node.parentElement?.closest(STREAM_SCOPE_SEL)
        if (!ancestor || ancestor === document.body || ancestor === document.documentElement) activeNodes.add(node)
      }
    } catch { /* ignore */ }

    for (const [node, obs] of streamObservers.entries()) {
      if (!node.isConnected || !activeNodes.has(node)) {
        try { obs.disconnect() } catch { /* ignore */ }
        streamObservers.delete(node)
      }
    }
    for (const node of activeNodes) {
      if (streamObservers.has(node)) continue
      const subObs = new MutationObserver((records) => {
        if (destroyed || !canStreamFade()) return
        for (let i = 0; i < records.length; i += 1) {
          const rec = records[i]
          if (rec.type === 'characterData') {
            const tNode = rec.target
            const prevLen = knownTextLengths.get(tNode) ?? (typeof rec.oldValue === 'string' ? rec.oldValue.length : 0)
            const curLen = tNode && tNode.data ? tNode.data.length : 0
            if (curLen > prevLen) queueTextSlice(tNode, prevLen)
            else if (tNode) knownTextLengths.set(tNode, curLen)
          }
        }
      })
      try {
        subObs.observe(node, { characterData: true, characterDataOldValue: true, subtree: true })
        streamObservers.set(node, subObs)
      } catch { /* ignore */ }
    }
  }

  const startObserver = () => {
    if (observer || typeof MutationObserver !== 'function') return
    observer = new MutationObserver((records) => {
      if (destroyed) return
      const cfg = store.get()
      const fold = cfg.enabled && cfg.codeFold
      const fade = canStreamFade()
      let syncStreams = false
      for (const rec of records) {
        if (rec.type === 'attributes') {
          syncStreams = true
          // React often removes the streaming flag without replacing the <pre>.
          if (fold) scheduleCodeScan(rec.target)
          continue
        }
        if (fold && rec.target?.nodeType === 1) {
          const insidePre = rec.target.closest?.('pre')
          if (insidePre) scheduleCodeScan(insidePre)
          else if (rec.target.querySelector?.('pre')) scheduleCodeScan(rec.target)
          else {
            const codeMount = rec.target.closest?.('[data-code-block-banner], .op-code-fold-bar')
            if (codeMount?.parentElement?.querySelector?.('pre')) scheduleCodeScan(codeMount.parentElement)
          }
        }
        for (const n of rec.removedNodes) {
          if (n.nodeType !== 1) continue
          if (streamObservers.size && !syncStreams) {
            for (const node of streamObservers.keys()) {
              if (!node.isConnected) { syncStreams = true; break }
            }
          }
          if (fold && foldControls.size && !n.isConnected) {
            if (n.tagName === 'PRE') removeFold(n)
            else if (n.childElementCount) {
              for (const pre of n.querySelectorAll('pre')) removeFold(pre)
            }
          }
        }
        for (const n of rec.addedNodes) {
          if (n.nodeType === 3) {
            if (fade) queueTextSlice(n, 0)
          } else if (n.nodeType === 1) {
            if (fold && (n.tagName === 'PRE' || n.childElementCount)) scheduleCodeScan(n)
            if (!fade) continue
            if (!syncStreams && (n.matches(STREAM_SCOPE_SEL) ||
                (n.childElementCount && n.querySelector(STREAM_SCOPE_SEL)))) syncStreams = true
            if (n.closest(STREAM_SCOPE_SEL)) enqueueElementText(n)
          }
        }
      }
      if (syncStreams) syncStreamObservers()
    })
    // NEVER observe `characterData` on `document.body` — zero overhead on typing, timers, or terminals!
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-streaming', 'data-chat-running', 'data-diff-code'],
    })
  }

  const onVis = () => {
    if (document.hidden) clearHighlights()
  }
  document.addEventListener('visibilitychange', onVis)

  const sync = () => {
    const cfg = store.get()
    if (!cfg.enabled || (!cfg.codeFold && !cfg.streamFade)) {
      observer?.disconnect()
      observer = null
      detachAllStreamObservers()
      clearHighlights()
      cleanupCodeFold()
      return
    }
    startObserver()
    if (!canStreamFade()) {
      detachAllStreamObservers()
      clearHighlights()
    } else {
      syncStreamObservers()
    }
    if (!cfg.codeFold) cleanupCodeFold()
    else scheduleCodeScan()
  }

  const unsub = store.subscribe(sync)
  sync()

  return {
    dispose() {
      destroyed = true
      unsub()
      document.removeEventListener('visibilitychange', onVis)
      detachAllStreamObservers()
      if (observer) {
        observer.disconnect()
        observer = null
      }
      if (scanTimer) {
        clearTimeout(scanTimer)
        scanTimer = 0
      }
      clearHighlights()
      cleanupCodeFold()
    },
  }
}

    // === src/client/features/slider-themes.js ===
/**
 * Multi-Brand Effort Slider Theme & Procedural Canvas Engine.
 *
 * Gives every major model family in DeepSeek Harness its own signature tactile
 * thumb silhouette, color spectrum, max-tier card aura, and animated track texture,
 * while unknown/other models use the classic Codex blue->violet starfield:
 *   - `gemini`   : Google 4-color chromatic prism spectrum + twinkling 4-point stars
 *   - `claude`   : Ultracode 6-row pixel-matrix dithering (GPL-3.0 port from Obsidian Prism)
 *   - `deepseek` : Abyssal bioluminescence (underwater caustic waves + rising micro-bubbles)
 *   - `xiaomi`   : Hyper Orange kinetic speed streaks + molten gold pulse
 *   - `qwen`     : Astral dual-helix violet/cyan sinusoidal energy ribbons
 *   - `openai`   : Precision emerald/silver harmonic vertical spectrum bars
 *   - `kimi`     : Midnight lunar tide + breathing moonlight halo & silver dust
 *   - `zcode`    : Royal-blue crystal facet lattice + sweeping specular blades
 *   - `codex`    : Classic blue->violet cosmic nebula + 22 flowing stars (default/other models)
 *
 * License: GPL-3.0-only — see LICENSE, NOTICE, and THIRD_PARTY_NOTICES.md.
 */

const SLIDER_THEMES_IMPL = (() => {
  const SWEEP_MS = 1400
  const CLAUDE_SWEEP_MS = 1600
  const CANVAS_THEMES = new Set([
    'gemini', 'claude', 'deepseek', 'xiaomi', 'qwen', 'openai', 'kimi', 'zcode',
  ])

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)

  const mixRgbArr = (a, b, t) => {
    const k = clamp01(t)
    const r = Math.round(a[0] + (b[0] - a[0]) * k)
    const g = Math.round(a[1] + (b[1] - a[1]) * k)
    const bl = Math.round(a[2] + (b[2] - a[2]) * k)
    return `rgb(${r},${g},${bl})`
  }

  const hash01 = (a, b, c) => {
    let h = ((a | 0) * 374761393 + (b | 0) * 668265263 + (c | 0) * 1274126177) | 0
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    h ^= h >>> 16
    return ((h >>> 0) % 100000) / 100000
  }

  const resolveSliderTheme = (brand) => {
    const b = String(brand || '').toLowerCase()
    if (CANVAS_THEMES.has(b)) return b
    return 'codex'
  }

  const usesCanvasFx = (theme) => CANVAS_THEMES.has(theme)

  const sweepDurationFor = (theme) => (theme === 'claude' ? CLAUDE_SWEEP_MS : SWEEP_MS)

  // --- Claude Ultracode 6-row Pixel-Matrix precomputed tables ---
  const claudeRowWaves = []
  for (let r = 0; r < 6; r += 1) {
    const w1 = 3 + ((hash01(0, r, 47) * 5) | 0)
    const s1 = (5 + 10 * hash01(0, r, 43)) / 6.2831853
    const w2 = 2 + ((hash01(0, r, 61) * 4) | 0)
    claudeRowWaves.push([w1, s1, hash01(0, r, 53), w2, s1 * (w2 / w1), hash01(0, r, 71)])
  }

  let claudeLightLut = null
  const getClaudeLightLut = () => {
    if (claudeLightLut) return claudeLightLut
    const lut = []
    const cl = (v, a, b) => (v < a ? a : v > b ? b : (v + 0.5) | 0)
    for (let i = 0; i < 256; i += 1) {
      const tv = (i >> 5) / 7
      const ov = -40 + (((i >> 2) & 7) / 7) * 96
      const pv = (i & 3) / 3
      lut.push(
        `rgb(${cl(187 - 32 * tv + ov + 12 * pv, 124, 240)},${cl(184 - 46 * tv + (ov < 0 ? ov : ov * 1.05) + 12 * pv, 100, 232)},${cl(206 + 4 * tv + (ov < 0 ? ov : ov * 0.65) + 8 * pv, 180, 252)})`
      )
    }
    claudeLightLut = lut
    return lut
  }

  const valueNoise = (col, row, timeSec, speed, seed) => {
    const tt = timeSec * speed + hash01(col, row, seed) * 17
    const step = Math.floor(tt)
    const f = tt - step
    const e = f * f * (3 - 2 * f)
    const a = hash01(col, row, (step % 997) + seed * 11)
    const b = hash01(col, row, ((step + 1) % 997) + seed * 11)
    return a + (b - a) * e
  }

  let mergeCache = null
  let mergeCacheKey = ''
  const getMergeMap = (cols, rows) => {
    const key = `${cols}x${rows}`
    if (mergeCache && mergeCacheKey === key) return mergeCache
    const map = new Uint8Array(cols * rows)
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const i = r * cols + c
        if (map[i]) continue
        const h = hash01(c, r, 91)
        if (h < 0.02 && c + 1 < cols && r + 1 < rows && !map[i + 1] && !map[i + cols] && !map[i + cols + 1]) {
          map[i] = 1; map[i + 1] = 2; map[i + cols] = 2; map[i + cols + 1] = 2
        } else if (h < 0.06 && c + 1 < cols && !map[i + 1]) {
          map[i] = 3; map[i + 1] = 2
        } else if (h < 0.08 && r + 1 < rows && !map[i + cols]) {
          map[i] = 4; map[i + cols] = 2
        }
      }
    }
    mergeCache = map
    mergeCacheKey = key
    return map
  }

  const washCache = typeof WeakMap === 'function' ? new WeakMap() : null
  const getCachedLinearBg = (ctx, key, w, stops) => {
    if (key && washCache) {
      const wc = washCache.get(ctx)
      if (wc && wc.k === key) return wc.g
    }
    const g = ctx.createLinearGradient(0, 0, w, 0)
    for (let i = 0; i < stops.length; i += 1) g.addColorStop(stops[i][0], stops[i][1])
    if (key && washCache) washCache.set(ctx, { k: key, g })
    return g
  }

  // Reusable flat highlight buffer for Claude dark-mode 2-pass batching (0 per-frame allocations)
  const claudeHiBuf = []

  // 1. Claude: Ultracode 6-row Pixel-Matrix Dithering
  const paintClaude = (ctx, w, h, dark, progress, timeSec, intensity) => {
    const strength = clamp01(intensity)
    const keepRatio = strength >= 1 ? 1 : 0.25 + 0.75 * strength
    const alphaMul = 0.45 + 0.55 * strength

    const wKey = progress >= 1 ? `cl|${w}|${dark ? 1 : 0}` : ''
    const k = 1 - progress
    const s1 = Math.max(0, Math.min(1, k - 0.08))
    const s2 = Math.max(s1, Math.min(1, k + 0.18))
    const wash = getCachedLinearBg(
      ctx,
      wKey,
      w,
      dark
        ? [[0, 'rgba(112,78,162,0)'], [s1, 'rgba(112,78,162,0)'], [s2, 'rgba(118,84,169,0.3)'], [1, 'rgba(116,84,170,0.75)']]
        : [[0, 'rgba(142,118,192,0)'], [s1, 'rgba(142,118,192,0)'], [s2, 'rgba(142,118,192,0.45)'], [1, 'rgba(142,118,192,1)']]
    )
    ctx.globalAlpha = strength
    ctx.fillStyle = wash
    ctx.fillRect(0, 0, w, h)

    const purple = dark ? 'rgb(208,192,246)' : 'rgb(150,130,205)'
    const rows = 6
    const cell = h / rows > 0 ? h / rows : 28 / 6
    const cols = Math.ceil(w / cell)
    const front = 1 - progress
    const lmap = !dark ? getMergeMap(cols, rows) : null
    const lut = !dark ? getClaudeLightLut() : null
    const size = cell * 0.72
    let hiLen = 0
    if (dark) ctx.fillStyle = purple

    for (let col = 0; col < cols; col += 1) {
      const x = col * cell
      const t = clamp01(x / Math.max(1, w))
      const fade = clamp01((t - 0.02) / 0.48)
      for (let row = 0; row < rows; row += 1) {
        if (keepRatio < 1 && hash01(col, row, 101) > keepRatio) continue
        const base = clamp01((0.92 + 0.08 * t) * (0.25 + 0.75 * hash01(col, row, 7))) * alphaMul
        if (base < 0.05) continue
        const edgeJit = (hash01(col, row, 31) - 0.5) * 0.05
        if (t < front + edgeJit) continue
        const appear = (0.35 + 0.65 * clamp01((t - front - edgeJit) / 0.04)) * (dark ? 1 : alphaMul)
        const rw = claudeRowWaves[row]
        let u1 = (t * rw[0] + timeSec * rw[1] + rw[2]) % 1
        if (u1 < 0) u1 += 1
        let u2 = (t * rw[3] + timeSec * rw[4] + rw[5]) % 1
        if (u2 < 0) u2 += 1
        const p1 = u1 > 0.88 ? 0 : Math.pow(1 - u1, 2.6 + 3.4 * hash01(col, row, 17))
        const p2 = u2 > 0.88 ? 0 : Math.pow(1 - u2, 3.4)
        const pulse = Math.max(p1, p2 * (0.55 + 0.45 * hash01(col, row, 19))) * 0.85
        let wAmt = clamp01(pulse * (0.35 + 0.65 * t)) * (0.55 + 0.45 * hash01(col, row, 71))
        if (progress < 0.999) {
          wAmt = Math.max(wAmt, clamp01(1 - (t - front) / 0.16) * (0.55 + 0.45 * hash01(col, row, 73)))
        }

        if (!dark) {
          const lt = clamp01((t - 0.05) / 0.2)
          if (lt <= 0) continue
          const mv = lmap[row * cols + col]
          if (mv === 2 || hash01(col, row, 95) < 0.03) continue
          const y2 = row * cell
          let off = (hash01(col, row, 93) - 0.42) * (22 + 66 * t)
          if (off > 0) off *= 1.1
          const lw = cell * (mv === 3 || mv === 1 ? 2 : 1) * 0.88
          const lh = cell * (mv === 4 || mv === 1 ? 2 : 1) * 0.88
          const flicker = valueNoise(col, row, timeSec, 0.9, 83)
          const density = clamp01((t - 0.12) / 0.35)
          const presence = density > 0.9 ? 1 : clamp01((0.2 + 0.8 * density - flicker) / 0.2)
          if (presence <= 0.01) continue
          const lAlpha = clamp01(lt * appear * presence * (0.7 + 0.3 * (1 - flicker)) * (0.85 + 0.15 * hash01(col, row, 29)))
          ctx.globalAlpha = lAlpha
          const lutIdx = (Math.min(7, (t * 7.99) | 0) << 5)
            | (Math.max(0, Math.min(7, (((off + 40) / 96) * 7.99) | 0)) << 2)
            | Math.min(3, (pulse * 3.99) | 0)
          ctx.fillStyle = lut[lutIdx]
          ctx.fillRect(x + 0.5, y2 + 0.5, lw, lh)
          if (wAmt > 0.03) {
            ctx.globalAlpha = Math.min(1, (lAlpha / alphaMul) * (0.12 + 0.88 * wAmt))
            ctx.fillStyle = 'rgb(247,243,255)'
            const ins = lw * 0.14
            ctx.fillRect(x + 0.5 + ins, y2 + 0.5 + ins, lw - ins * 2, lh - ins * 2)
          }
          continue
        }

        const flick = valueNoise(col, row, timeSec, 1.5, 5)
        const gap = 0.6 + 0.4 * clamp01((flick - (1 - fade) * 0.5) / 0.3)
        const vis = clamp01((t - 0.2) / 0.18)
        const baseAlpha = 0.04 + 0.96 * vis + 0.06 * clamp01((flick - 0.5) / 0.5) * (1 - vis)
        const gridAlpha = clamp01(base * baseAlpha * gap * appear * 1.15 * (0.9 + 0.1 * hash01(col, row, 29)))
        if (gridAlpha < 0.008) continue
        const y = row * cell
        ctx.globalAlpha = Math.min(1, gridAlpha * 0.55)
        ctx.fillRect(x + 0.5, y + 0.5, size, size)
        if (wAmt > 0.03) {
          claudeHiBuf[hiLen] = x + 0.5
          claudeHiBuf[hiLen + 1] = y + 0.5
          claudeHiBuf[hiLen + 2] = Math.min(1, (gridAlpha / alphaMul) * (0.1 + 0.72 * wAmt))
          hiLen += 3
        }
      }
    }
    if (dark && hiLen > 0) {
      ctx.fillStyle = 'rgb(220, 204, 255)'
      for (let i = 0; i < hiLen; i += 3) {
        ctx.globalAlpha = claudeHiBuf[i + 2]
        ctx.fillRect(claudeHiBuf[i], claudeHiBuf[i + 1], size, size)
      }
    }
    ctx.globalAlpha = 1
  }

  // Helper: 4-point Gemini star sparkle
  const drawFourPointStar = (ctx, cx, cy, r) => {
    const inner = r * 0.26
    ctx.beginPath()
    ctx.moveTo(cx, cy - r)
    ctx.quadraticCurveTo(cx + inner, cy - inner, cx + r, cy)
    ctx.quadraticCurveTo(cx + inner, cy + inner, cx, cy + r)
    ctx.quadraticCurveTo(cx - inner, cy + inner, cx - r, cy)
    ctx.quadraticCurveTo(cx - inner, cy - inner, cx, cy - r)
    ctx.closePath()
    ctx.fill()
  }

  // 2. Gemini: Google 4-Color Chromatic Prism Rainbow + Twinkling 4-Point Stars
  const GEMINI_SPARK_COLORS = ['#93C5FD', '#E9D5FF', '#FCA5A5', '#FDE68A', '#86EFAC', '#FFFFFF']
  const paintGemini = (ctx, w, h, dark, progress, timeSec, intensity) => {
    const str = clamp01(intensity)
    const rev = clamp01(progress)

    // Flowing chromatic rainbow prism gradient that slowly breathes & shifts phase
    const shift = Math.sin(timeSec * 0.75) * 0.08
    const g = ctx.createLinearGradient(0, 0, w, 0)
    g.addColorStop(0, dark ? 'rgba(66,133,244,0.88)' : 'rgba(37,99,235,0.86)')
    g.addColorStop(clamp01(0.28 + shift), dark ? 'rgba(155,114,203,0.92)' : 'rgba(124,58,237,0.88)')
    g.addColorStop(clamp01(0.56 + shift * 0.7), dark ? 'rgba(234,67,53,0.88)' : 'rgba(220,38,38,0.84)')
    g.addColorStop(clamp01(0.80 + shift * 0.5), dark ? 'rgba(251,188,4,0.90)' : 'rgba(217,119,6,0.86)')
    g.addColorStop(1, dark ? 'rgba(52,168,83,0.90)' : 'rgba(22,163,74,0.88)')
    ctx.globalAlpha = (0.35 + 0.65 * str) * rev
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)

    // Diagonal prismatic caustic sheen sweeping smoothly
    const sweepPos = ((timeSec * 0.42) % 1.6) - 0.3
    const sx = sweepPos * w
    const sg = ctx.createLinearGradient(sx - 34, 0, sx + 34, h)
    sg.addColorStop(0, 'rgba(255,255,255,0)')
    sg.addColorStop(0.5, dark ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.46)')
    sg.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.globalAlpha = str * rev
    ctx.fillStyle = sg
    ctx.fillRect(0, 0, w, h)

    // Drifting chromatic dust + iconic 4-point Gemini sparkles
    const count = Math.max(8, Math.round(8 + 14 * str))
    for (let i = 0; i < count; i += 1) {
      const sp = 0.24 + 0.34 * hash01(i, 1, 13)
      const phase = hash01(i, 2, 29)
      const u = 1 - ((timeSec * sp + phase) % 1)
      const x = u * (w + 16) - 8
      const y = (0.16 + 0.68 * hash01(i, 3, 41)) * h
      const edgeFade = Math.min(1, u / 0.12) * Math.min(1, (1 - u) / 0.12)
      const twinkle = 0.48 + 0.52 * Math.sin(timeSec * (3.1 + hash01(i, 4, 53) * 2.5) + i * 1.9)
      ctx.globalAlpha = clamp01(edgeFade * twinkle * str * rev * 0.95)
      ctx.fillStyle = GEMINI_SPARK_COLORS[i % GEMINI_SPARK_COLORS.length]
      if (i % 3 === 0) {
        drawFourPointStar(ctx, x, y, 2.5 + 1.8 * hash01(i, 5, 67))
      } else {
        const r = 0.8 + 0.9 * hash01(i, 6, 79)
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.globalAlpha = 1
  }

  // 3. DeepSeek: Abyssal Bioluminescence (underwater caustic waves + rising micro-bubbles)
  const paintDeepSeek = (ctx, w, h, dark, progress, timeSec, intensity) => {
    const str = clamp01(intensity)
    const rev = clamp01(progress)

    // Deep-sea indigo -> sapphire -> ionized ice-cyan base (cached per ctx/width/mode)
    const bg = getCachedLinearBg(
      ctx,
      `ds|${w}|${dark ? 1 : 0}`,
      w,
      [
        [0, dark ? 'rgba(15, 29, 74, 0.90)' : 'rgba(29, 78, 216, 0.84)'],
        [0.55, dark ? 'rgba(29, 98, 224, 0.92)' : 'rgba(37, 99, 235, 0.88)'],
        [1, dark ? 'rgba(56, 189, 248, 0.94)' : 'rgba(2, 132, 199, 0.92)'],
      ]
    )
    ctx.globalAlpha = (0.45 + 0.55 * str) * rev
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    // Flowing underwater caustic light ribbons (2 gentle phase-shifted wave bands)
    ctx.lineCap = 'round'
    for (let band = 0; band < 2; band += 1) {
      ctx.beginPath()
      const freq = band === 0 ? 0.048 : 0.072
      const speed = band === 0 ? 2.4 : -1.7
      const amp = (band === 0 ? 4.2 : 3.0) * (0.5 + 0.5 * str)
      const baseY = h * (band === 0 ? 0.42 : 0.62)
      for (let x = 0; x <= w; x += 6) {
        const y = baseY + Math.sin(x * freq - timeSec * speed + band * 1.8) * amp
          + Math.cos(x * freq * 0.5 + timeSec * 1.1) * 1.6
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.strokeStyle = band === 0
        ? (dark ? 'rgba(125, 211, 252, 0.42)' : 'rgba(224, 242, 254, 0.55)')
        : (dark ? 'rgba(56, 189, 248, 0.28)' : 'rgba(186, 230, 253, 0.42)')
      ctx.lineWidth = band === 0 ? 2.4 : 1.5
      ctx.globalAlpha = str * rev
      ctx.stroke()
    }

    // Gently rising bioluminescent deep-sea bubbles drifting slightly leftward
    const bubCount = Math.max(6, Math.round(6 + 12 * str))
    ctx.fillStyle = dark ? '#E0F2FE' : '#FFFFFF'
    ctx.strokeStyle = dark ? 'rgba(56, 189, 248, 0.55)' : 'rgba(14, 165, 233, 0.55)'
    ctx.lineWidth = 0.7
    for (let i = 0; i < bubCount; i += 1) {
      const riseSpeed = 0.28 + 0.34 * hash01(i, 7, 19)
      const life = (timeSec * riseSpeed + hash01(i, 8, 31)) % 1
      const baseX = (0.06 + 0.90 * hash01(i, 9, 43)) * w
      const x = baseX - life * 10 + Math.sin(timeSec * 3 + i * 2.1) * 2.2
      const y = h * (1.05 - life * 1.12)
      const r = 0.8 + 1.35 * hash01(i, 10, 59)
      const fade = Math.sin(life * Math.PI)
      ctx.globalAlpha = clamp01(fade * str * rev * 0.88)
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
      if (r > 1.35) ctx.stroke()
    }
    ctx.globalAlpha = 1
  }

  // 4. Xiaomi / MiMo: Hyper Orange Kinetic Speed Streaks + Molten Gold Pulse
  const paintXiaomi = (ctx, w, h, dark, progress, timeSec, intensity) => {
    const str = clamp01(intensity)
    const rev = clamp01(progress)

    const bg = getCachedLinearBg(
      ctx,
      `xm|${w}|${dark ? 1 : 0}`,
      w,
      [
        [0, dark ? 'rgba(92, 42, 18, 0.88)' : 'rgba(194, 65, 12, 0.84)'],
        [0.5, dark ? 'rgba(255, 105, 0, 0.94)' : 'rgba(234, 88, 12, 0.92)'],
        [1, dark ? 'rgba(255, 186, 48, 0.95)' : 'rgba(245, 158, 11, 0.94)'],
      ]
    )
    ctx.globalAlpha = (0.45 + 0.55 * str) * rev
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    // High-speed diagonal kinetic light streaks racing rightward (2-segment zero-gradient strokes!)
    const streakCount = Math.max(5, Math.round(5 + 9 * str))
    const tailColor = dark ? 'rgba(254, 215, 170, 0.44)' : 'rgba(255, 247, 237, 0.52)'
    const headColor = 'rgba(255, 255, 255, 0.94)'
    ctx.lineCap = 'round'
    ctx.globalAlpha = clamp01(str * rev * 0.85)
    for (let i = 0; i < streakCount; i += 1) {
      const sp = (0.85 + 0.9 * hash01(i, 11, 23)) * (0.65 + 0.85 * str)
      const u = (timeSec * sp + hash01(i, 12, 37)) % 1.35 - 0.18
      const len = 14 + 22 * hash01(i, 13, 53)
      const x1 = u * w
      const y1 = (0.14 + 0.72 * hash01(i, 14, 71)) * h
      const dx = len
      const dy = -len * 0.22
      const xm = x1 + dx * 0.58
      const ym = y1 + dy * 0.58
      const x2 = x1 + dx
      const y2 = y1 + dy
      ctx.lineWidth = 1.2 + 1.1 * hash01(i, 15, 89)
      ctx.strokeStyle = tailColor
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
      ctx.strokeStyle = headColor
      ctx.beginPath()
      ctx.moveTo(xm, ym)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }

  // 5. Qwen / 通义千问: Intertwined Dual-Helix Astral Energy Ribbons
  const paintQwen = (ctx, w, h, dark, progress, timeSec, intensity) => {
    const str = clamp01(intensity)
    const rev = clamp01(progress)

    const bg = getCachedLinearBg(
      ctx,
      `qw|${w}|${dark ? 1 : 0}`,
      w,
      [
        [0, dark ? 'rgba(49, 26, 112, 0.92)' : 'rgba(67, 56, 202, 0.86)'],
        [0.55, dark ? 'rgba(124, 58, 237, 0.92)' : 'rgba(109, 40, 217, 0.88)'],
        [1, dark ? 'rgba(34, 211, 238, 0.92)' : 'rgba(8, 145, 178, 0.90)'],
      ]
    )
    ctx.globalAlpha = (0.45 + 0.55 * str) * rev
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    // Intertwined sinusoidal dual ribbons
    const midY = h * 0.5
    const amp = h * 0.24 * (0.45 + 0.55 * str)
    for (let rIdx = 0; rIdx < 2; rIdx += 1) {
      const phase = rIdx * Math.PI
      ctx.beginPath()
      for (let x = 0; x <= w; x += 6) {
        const y = midY + Math.sin(x * 0.055 - timeSec * 2.8 + phase) * amp
        if (x === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.strokeStyle = rIdx === 0
        ? (dark ? 'rgba(165, 243, 252, 0.72)' : 'rgba(224, 242, 254, 0.82)')
        : (dark ? 'rgba(216, 180, 254, 0.65)' : 'rgba(243, 232, 255, 0.75)')
      ctx.lineWidth = rIdx === 0 ? 1.8 : 1.4
      ctx.globalAlpha = str * rev
      ctx.stroke()
    }

    // Glowing phase-crossing star nodes
    const step = 32
    ctx.globalAlpha = clamp01(str * rev * 0.82)
    ctx.fillStyle = '#F0FDFA'
    for (let x = 12; x < w - 4; x += step) {
      const t = (x + timeSec * 42) % w
      const y = midY + Math.sin(t * 0.055 - timeSec * 2.8) * amp
      ctx.beginPath()
      ctx.arc(t, y, 1.5, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  // 6. OpenAI / GPT: Precision Harmonic Vertical Equalizer Bars
  const paintOpenAI = (ctx, w, h, dark, progress, timeSec, intensity) => {
    const str = clamp01(intensity)
    const rev = clamp01(progress)

    const bg = getCachedLinearBg(
      ctx,
      `oa|${w}|${dark ? 1 : 0}`,
      w,
      [
        [0, dark ? 'rgba(15, 42, 38, 0.90)' : 'rgba(15, 118, 110, 0.82)'],
        [0.55, dark ? 'rgba(16, 185, 129, 0.88)' : 'rgba(5, 150, 105, 0.88)'],
        [1, dark ? 'rgba(110, 231, 183, 0.92)' : 'rgba(16, 185, 129, 0.92)'],
      ]
    )
    ctx.globalAlpha = (0.40 + 0.60 * str) * rev
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    // Precision vertical harmonic bars pulsing around vertical centerline
    const pitch = 5
    const barW = 2.2
    const cols = Math.floor(w / pitch)
    const midY = h * 0.5
    ctx.fillStyle = dark ? 'rgba(236, 253, 245, 0.88)' : 'rgba(255, 255, 255, 0.90)'
    for (let c = 1; c < cols; c += 1) {
      const x = c * pitch
      const t = x / Math.max(1, w)
      const w1 = Math.sin(c * 0.62 - timeSec * (3.2 + 2.4 * str) + hash01(c, 1, 11) * 3.1)
      const w2 = Math.cos(c * 1.15 + timeSec * 2.1)
      const env = (0.28 + 0.72 * t) * (0.35 + 0.65 * str)
      const barH = Math.max(3, (0.22 + 0.56 * Math.abs(w1 * 0.65 + w2 * 0.35)) * h * env)
      ctx.globalAlpha = clamp01((0.28 + 0.64 * t) * str * rev)
      ctx.fillRect(x, midY - barH * 0.5, barW, barH)
    }
    ctx.globalAlpha = 1
  }

  // 7. Kimi / Moonshot: Midnight Lunar Tide + Breathing Moonlight Halo
  const paintKimi = (ctx, w, h, dark, progress, timeSec, intensity) => {
    const str = clamp01(intensity)
    const rev = clamp01(progress)

    const bg = getCachedLinearBg(
      ctx,
      `km|${w}|${dark ? 1 : 0}`,
      w,
      [
        [0, dark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(51, 65, 85, 0.85)'],
        [0.58, dark ? 'rgba(71, 85, 105, 0.92)' : 'rgba(100, 116, 139, 0.88)'],
        [1, dark ? 'rgba(203, 213, 225, 0.95)' : 'rgba(148, 163, 184, 0.94)'],
      ]
    )
    ctx.globalAlpha = (0.45 + 0.55 * str) * rev
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    // Soft breathing moonlight aura gliding near the leading edge
    const moonX = w * (0.82 + 0.08 * Math.sin(timeSec * 1.4))
    const rg = ctx.createRadialGradient(moonX, h * 0.5, 2, moonX, h * 0.5, Math.max(26, w * 0.38))
    rg.addColorStop(0, dark ? 'rgba(241, 245, 249, 0.62)' : 'rgba(255, 255, 255, 0.70)')
    rg.addColorStop(0.5, 'rgba(186, 230, 253, 0.24)')
    rg.addColorStop(1, 'rgba(186, 230, 253, 0)')
    ctx.globalAlpha = str * rev
    ctx.fillStyle = rg
    ctx.fillRect(0, 0, w, h)

    // Fine silver-blue lunar stardust tide slowly drifting
    const count = Math.max(8, Math.round(8 + 12 * str))
    for (let i = 0; i < count; i += 1) {
      const sp = 0.14 + 0.18 * hash01(i, 21, 17)
      const u = 1 - ((timeSec * sp + hash01(i, 22, 31)) % 1)
      const x = u * w
      const y = h * (0.5 + 0.34 * Math.sin(u * 5.2 + i * 1.7 + timeSec * 0.8))
      const twinkle = 0.4 + 0.6 * Math.sin(timeSec * 2.2 + i * 2.4)
      ctx.globalAlpha = clamp01(twinkle * str * rev * 0.88)
      ctx.fillStyle = i % 2 === 0 ? '#F8FAFC' : '#BAE6FD'
      ctx.beginPath()
      ctx.arc(x, y, 0.7 + 0.85 * hash01(i, 23, 47), 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  // 8. GLM / Zhipu (`zcode`): Diagonal Crystal Facet Lattice + Razor Specular Blades
  const paintZcode = (ctx, w, h, dark, progress, timeSec, intensity) => {
    const str = clamp01(intensity)
    const rev = clamp01(progress)

    const bg = getCachedLinearBg(
      ctx,
      `zc|${w}|${dark ? 1 : 0}`,
      w,
      [
        [0, dark ? 'rgba(23, 37, 84, 0.92)' : 'rgba(30, 64, 175, 0.86)'],
        [0.55, dark ? 'rgba(37, 99, 235, 0.92)' : 'rgba(59, 130, 246, 0.90)'],
        [1, dark ? 'rgba(147, 197, 253, 0.94)' : 'rgba(96, 165, 250, 0.92)'],
      ]
    )
    ctx.globalAlpha = (0.45 + 0.55 * str) * rev
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)

    // Geometric diamond / crystal facet tessellation
    const cellW = 14
    const cols = Math.ceil(w / cellW) + 2
    const sweepU = (timeSec * 0.52) % 1.4 - 0.2
    ctx.strokeStyle = '#EFF6FF'
    ctx.lineWidth = 0.75
    for (let c = -1; c < cols; c += 1) {
      const x0 = c * cellW
      const t = clamp01(x0 / Math.max(1, w))
      const glint = Math.exp(-Math.pow((t - sweepU) / 0.14, 2))
      const baseFacet = 0.06 + 0.14 * hash01(c, 3, 71) + 0.34 * glint
      ctx.globalAlpha = clamp01(baseFacet * str * rev)
      ctx.fillStyle = c % 2 === 0 ? '#DBEAFE' : '#93C5FD'
      ctx.beginPath()
      ctx.moveTo(x0, h)
      ctx.lineTo(x0 + cellW * 0.65, 0)
      ctx.lineTo(x0 + cellW * 1.15, 0)
      ctx.lineTo(x0 + cellW * 0.5, h)
      ctx.closePath()
      ctx.fill()

      // Crisp diagonal facet edge hairline
      ctx.globalAlpha = clamp01((0.18 + 0.58 * glint) * str * rev)
      ctx.beginPath()
      ctx.moveTo(x0, h)
      ctx.lineTo(x0 + cellW * 0.65, 0)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }

  const paintThemedSliderCanvas = (theme, ctx, w, h, dark, progress, timeSec, intensity) => {
    if (!ctx) return
    ctx.clearRect(0, 0, w, h)
    if (intensity <= 0 || w <= 0 || h <= 0) return
    switch (theme) {
      case 'claude': paintClaude(ctx, w, h, dark, progress, timeSec, intensity); break
      case 'gemini': paintGemini(ctx, w, h, dark, progress, timeSec, intensity); break
      case 'deepseek': paintDeepSeek(ctx, w, h, dark, progress, timeSec, intensity); break
      case 'xiaomi': paintXiaomi(ctx, w, h, dark, progress, timeSec, intensity); break
      case 'qwen': paintQwen(ctx, w, h, dark, progress, timeSec, intensity); break
      case 'openai': paintOpenAI(ctx, w, h, dark, progress, timeSec, intensity); break
      case 'kimi': paintKimi(ctx, w, h, dark, progress, timeSec, intensity); break
      case 'zcode': paintZcode(ctx, w, h, dark, progress, timeSec, intensity); break
      default: break
    }
  }

  const computeThemedVisuals = (pct, level, isOffFn, starTotal, opts = null) => {
    const clamped = clamp01(Number.isFinite(pct) ? pct : 0)
    const theme = opts && opts.theme
      ? resolveSliderTheme(opts.theme)
      : (opts && opts.isClaude ? 'claude' : 'codex')
    const count = opts && Number.isFinite(opts.count) ? opts.count : 0
    const hasOffFirst = Boolean(opts && opts.hasOffFirst)

    if (isOffFn(level)) {
      return {
        pct: clamped,
        energy: 0,
        fxIntensity: 0,
        fxSpeed: 0,
        claudeIntensity: 0,
        claudeSpeed: 0,
        starOpacity: 0,
        starCount: 0,
        speedRate: 0.35,
        fillGradient: theme === 'claude'
          ? 'linear-gradient(90deg, rgba(142,118,192,0.15), rgba(142,118,192,0.15))'
          : 'linear-gradient(90deg, rgb(77,147,248), rgb(77,147,248))',
        textColor: '',
        tier: 'off',
        theme,
      }
    }

    const isCanvas = CANVAS_THEMES.has(theme)
    const energyStart = isCanvas
      ? (hasOffFirst && count > 1 ? 1 / (count - 1) : 0)
      : 1 / 3
    const energyEnd = isCanvas ? (energyStart + 1) / 2 : 2 / 3

    const energy = clamped <= energyStart
      ? 0
      : clamped >= 1
        ? 1
        : clamp01((clamped - energyStart) / Math.max(1e-6, 1 - energyStart))

    const tier = clamped >= 0.85 ? 'max' : clamped >= 0.55 ? 'high' : clamped >= 0.25 ? 'medium' : 'low'

    if (theme === 'claude') {
      const SLATE = [113, 113, 122]
      const LAV = [167, 139, 250]
      const DEEP = [112, 78, 162]
      const endColor = clamped <= energyStart + 1e-6
        ? 'rgb(113,113,122)'
        : clamped <= energyEnd + 1e-6
          ? mixRgbArr(SLATE, LAV, (clamped - energyStart) / Math.max(1e-6, energyEnd - energyStart))
          : mixRgbArr(LAV, DEEP, (clamped - energyEnd) / Math.max(1e-6, 1 - energyEnd))
      const fillGradient = clamped <= 0.05
        ? 'linear-gradient(90deg, rgba(142,118,192,0.16), rgba(142,118,192,0.16))'
        : `linear-gradient(90deg, rgba(142,118,192,0.25), ${endColor})`
      const textColor = clamped >= 0.85
        ? '#C4B5FD'
        : clamped >= 0.35
          ? '#A78BFA'
          : mixRgbArr([148, 163, 184], [196, 181, 253], energy)
      const fxIntensity = energy <= 0 ? 0 : Math.round(Math.pow(energy, 1.5) * 1000) / 1000
      const fxSpeed = Math.min(1, Math.max(0.18, energy))
      return {
        pct: clamped,
        energy,
        fxIntensity,
        fxSpeed,
        claudeIntensity: fxIntensity,
        claudeSpeed: fxSpeed,
        starOpacity: 0,
        starCount: 0,
        speedRate: Math.min(2, Math.max(0.35, 2 * energy)),
        fillGradient,
        textColor,
        tier,
        theme,
      }
    }

    if (theme === 'gemini') {
      // Iconic Google 4-color chromatic prism spectrum
      const fillGradient = 'linear-gradient(90deg, #4285F4 0%, #9B72CB 34%, #EA4335 66%, #FBBC04 88%, #34A853 100%)'
      const textColor = clamped >= 0.85
        ? '#FBBF24'
        : clamped >= 0.55
          ? '#F472B6'
          : clamped >= 0.25
            ? '#A78BFA'
            : '#60A5FA'
      const fxIntensity = Math.max(0.28, Math.pow(Math.max(0.15, energy), 0.85))
      const fxSpeed = 0.45 + 0.95 * energy
      return {
        pct: clamped,
        energy: Math.max(0.25, energy),
        fxIntensity,
        fxSpeed,
        claudeIntensity: fxIntensity,
        claudeSpeed: fxSpeed,
        starOpacity: 0,
        starCount: 0,
        speedRate: 0.7 + 1.3 * energy,
        fillGradient,
        textColor,
        tier,
        theme,
      }
    }

    if (theme === 'deepseek') {
      const endCol = mixRgbArr([29, 78, 216], [56, 189, 248], clamped)
      const fillGradient = `linear-gradient(90deg, #1E3A8A, ${endCol})`
      const textColor = mixRgbArr([96, 165, 250], [56, 189, 248], clamped)
      const fxIntensity = Math.max(0.25, Math.pow(Math.max(0.15, energy), 0.9))
      const fxSpeed = 0.45 + 0.95 * energy
      return {
        pct: clamped,
        energy: Math.max(0.20, energy),
        fxIntensity,
        fxSpeed,
        claudeIntensity: fxIntensity,
        claudeSpeed: fxSpeed,
        starOpacity: 0,
        starCount: 0,
        speedRate: 0.65 + 1.2 * energy,
        fillGradient,
        textColor,
        tier,
        theme,
      }
    }

    if (theme === 'xiaomi') {
      const endCol = mixRgbArr([234, 88, 12], [251, 191, 36], clamped)
      const fillGradient = `linear-gradient(90deg, #7C2D12, ${endCol})`
      const textColor = mixRgbArr([251, 146, 60], [251, 191, 36], clamped)
      const fxIntensity = Math.max(0.26, Math.pow(Math.max(0.15, energy), 0.9))
      const fxSpeed = 0.55 + 1.25 * energy
      return {
        pct: clamped,
        energy: Math.max(0.22, energy),
        fxIntensity,
        fxSpeed,
        claudeIntensity: fxIntensity,
        claudeSpeed: fxSpeed,
        starOpacity: 0,
        starCount: 0,
        speedRate: 0.8 + 1.2 * energy,
        fillGradient,
        textColor,
        tier,
        theme,
      }
    }

    if (theme === 'qwen') {
      const endCol = mixRgbArr([124, 58, 237], [34, 211, 238], clamped)
      const fillGradient = `linear-gradient(90deg, #312E81, ${endCol})`
      const textColor = mixRgbArr([167, 139, 250], [34, 211, 238], clamped)
      const fxIntensity = Math.max(0.26, Math.pow(Math.max(0.15, energy), 0.9))
      const fxSpeed = 0.48 + 0.95 * energy
      return {
        pct: clamped,
        energy: Math.max(0.22, energy),
        fxIntensity,
        fxSpeed,
        claudeIntensity: fxIntensity,
        claudeSpeed: fxSpeed,
        starOpacity: 0,
        starCount: 0,
        speedRate: 0.7 + 1.2 * energy,
        fillGradient,
        textColor,
        tier,
        theme,
      }
    }

    if (theme === 'openai') {
      const endCol = mixRgbArr([16, 185, 129], [110, 231, 183], clamped)
      const fillGradient = `linear-gradient(90deg, #064E3B, ${endCol})`
      const textColor = mixRgbArr([52, 211, 153], [110, 231, 183], clamped)
      const fxIntensity = Math.max(0.26, Math.pow(Math.max(0.15, energy), 0.9))
      const fxSpeed = 0.50 + 1.0 * energy
      return {
        pct: clamped,
        energy: Math.max(0.22, energy),
        fxIntensity,
        fxSpeed,
        claudeIntensity: fxIntensity,
        claudeSpeed: fxSpeed,
        starOpacity: 0,
        starCount: 0,
        speedRate: 0.7 + 1.2 * energy,
        fillGradient,
        textColor,
        tier,
        theme,
      }
    }

    if (theme === 'kimi') {
      const endCol = mixRgbArr([100, 116, 139], [226, 232, 240], clamped)
      const fillGradient = `linear-gradient(90deg, #1E293B, ${endCol})`
      const textColor = mixRgbArr([148, 163, 184], [226, 232, 240], clamped)
      const fxIntensity = Math.max(0.26, Math.pow(Math.max(0.15, energy), 0.9))
      const fxSpeed = 0.40 + 0.75 * energy
      return {
        pct: clamped,
        energy: Math.max(0.20, energy),
        fxIntensity,
        fxSpeed,
        claudeIntensity: fxIntensity,
        claudeSpeed: fxSpeed,
        starOpacity: 0,
        starCount: 0,
        speedRate: 0.6 + 1.0 * energy,
        fillGradient,
        textColor,
        tier,
        theme,
      }
    }

    if (theme === 'zcode') {
      const endCol = mixRgbArr([37, 99, 235], [147, 197, 253], clamped)
      const fillGradient = `linear-gradient(90deg, #172554, ${endCol})`
      const textColor = mixRgbArr([96, 165, 250], [147, 197, 253], clamped)
      const fxIntensity = Math.max(0.26, Math.pow(Math.max(0.15, energy), 0.9))
      const fxSpeed = 0.45 + 0.95 * energy
      return {
        pct: clamped,
        energy: Math.max(0.20, energy),
        fxIntensity,
        fxSpeed,
        claudeIntensity: fxIntensity,
        claudeSpeed: fxSpeed,
        starOpacity: 0,
        starCount: 0,
        speedRate: 0.65 + 1.15 * energy,
        fillGradient,
        textColor,
        tier,
        theme,
      }
    }

    // Default / Other models (`codex`): Classic Blue -> Violet Cosmic Nebula + 22 Flowing Stars
    const BLUE = [77, 147, 248]
    const VIOLET = [147, 51, 234]
    const DEEP = [76, 29, 149]
    const TEXT_VIOLET = [139, 92, 246]
    let endColor
    if (clamped <= energyStart) {
      endColor = 'rgb(77,147,248)'
    } else if (clamped <= energyEnd) {
      endColor = mixRgbArr(BLUE, VIOLET, (clamped - energyStart) / (1 / 3))
    } else {
      endColor = mixRgbArr(VIOLET, DEEP, (clamped - energyEnd) / (1 / 3))
    }
    const fillGradient = `linear-gradient(90deg, rgb(77,147,248), ${endColor})`
    const textColor = clamped <= energyStart
      ? '#4D93F8'
      : mixRgbArr(BLUE, TEXT_VIOLET, energy)
    const starOpacity = energy <= 0 ? 0 : Math.min(1, 0.60 + energy * 0.40)
    const starCount = energy <= 0 ? 0 : Math.max(1, Math.round(energy * starTotal))
    const speedRate = Math.min(2, Math.max(0.55, 3 * clamped - 1))
    return {
      pct: clamped,
      energy,
      fxIntensity: 0,
      fxSpeed: 0,
      claudeIntensity: 0,
      claudeSpeed: 0,
      starOpacity,
      starCount,
      speedRate,
      fillGradient,
      textColor,
      tier,
      theme: 'codex',
    }
  }

  return {
    resolveSliderTheme,
    usesCanvasFx,
    sweepDurationFor,
    paintThemedSliderCanvas,
    computeThemedVisuals,
  }
})()

function resolveSliderTheme(brand) {
  return SLIDER_THEMES_IMPL.resolveSliderTheme(brand)
}

function usesCanvasFxTheme(theme) {
  return SLIDER_THEMES_IMPL.usesCanvasFx(theme)
}

function sweepDurationForTheme(theme) {
  return SLIDER_THEMES_IMPL.sweepDurationFor(theme)
}

function paintThemedSliderCanvas(theme, ctx, w, h, dark, progress, timeSec, intensity) {
  return SLIDER_THEMES_IMPL.paintThemedSliderCanvas(theme, ctx, w, h, dark, progress, timeSec, intensity)
}

function computeThemedSliderVisuals(pct, level, isOffFn, starTotal, opts = null) {
  return SLIDER_THEMES_IMPL.computeThemedVisuals(pct, level, isOffFn, starTotal, opts)
}

    // === src/client/features/search-keys.js ===
// IME candidate keys belong to neither the search action nor the parent
// menu. Don't preventDefault: the input method still needs the keystroke.
function bindPrismSearchKeys(input, handle) {
  let composing = false
  input.addEventListener('compositionstart', () => { composing = true })
  input.addEventListener('compositionend', () => { composing = false })
  input.addEventListener('blur', () => { composing = false })
  input.addEventListener('keydown', ev => {
    if (composing || ev.isComposing || ev.keyCode === 229) {
      ev.stopPropagation()
      return
    }
    if (!ev.defaultPrevented) handle(ev)
  })
}

function bindFirstSearchResult(input, list) {
  bindPrismSearchKeys(input, ev => {
    if (ev.key !== 'Enter') return
    ev.preventDefault()
    list.querySelector('button')?.click()
  })
}

    // === src/client/features/model-picker.js ===
/**
 * Phase 5+: Unified Obsidian Prism Model Selector & Reasoning Effort Slider for DSH.
 *
 * Transforms DSH's nested 2-level model menu into an Obsidian Prism single-surface
 * smoked-glass popover:
 *   - Direct flat model list with brand SVG glyphs, provider filter pills when
 *     multiple providers exist, 2px left accent bar on active model, and checkmark
 *   - Smart coexistence with `dsh-codex-effort-slider`: when detected, yields
 *     ownership of the Reasoning Effort row & trigger effort color; otherwise
 *     renders the built-in 120fps GPU-composited blue->violet Reasoning Effort
 *     slider with continuously flowing starfield nebula
 *   - Render signature memoization so background mutations (e.g. `dsh-pet` or
 *     streaming messages) never tear down/reset live slider CSS animations
 *   - Upward viewport clamping so the enhanced menu floats cleanly above the
 *     composer bar without overlapping the input box or bottom controls
 *   - 100% fail-open: hooks DSH's public `ctx.modelDirectories.directoryFor(sessionId)`
 *     via a Cordis `ctx.inject(...)` sub-plugin and restores all official DOM nodes
 *     and inline styles losslessly on close, disable, or plugin dispose.
 *
 * Security & performance invariants:
 *   - No raw HTML string injection (all SVG/DOM nodes constructed via createElement / createElementNS)
 *   - Zero `:has()` selectors
 *   - Zero `getBoundingClientRect()` calls during `pointermove` (cached once on `pointerdown`
 *     and coalesced via rAF with GPU-only `transform` / `clip-path` / `opacity`)
 */



const SVG_NS = 'http://www.w3.org/2000/svg'

const MODEL_ROW_LABELS = [
  '模型', 'Model', 'モデル', 'Modelo', 'Modèle', 'Modell', 'Модель',
]

const EFFORT_ROW_LABELS = [
  '推理等级', '推理强度', 'Effort', 'Reasoning', '強度', '推論の強さ',
  'Esfuerzo', 'Effort de raisonnement', 'Aufwand', 'Усилие', 'Esforço',
]

const RETRY_DELAYS_MS = [60, 240, 540, 960, 1500, 3000, 3000]
const PERIODIC_MODE_STORAGE_KEY = 'dsh.obsidianPrism.modelPicker.periodic.v1'
const PROVIDER_FILTER_STORAGE_KEY = 'dsh.obsidianPrism.modelPicker.provider.v1'

function readPeriodicModelPreference(storage) {
  try { return storage?.getItem?.(PERIODIC_MODE_STORAGE_KEY) === '1' } catch { return false }
}

function writePeriodicModelPreference(storage, enabled) {
  try {
    if (!storage?.setItem) return false
    storage.setItem(PERIODIC_MODE_STORAGE_KEY, enabled ? '1' : '0')
    return true
  } catch { return false }
}

function readModelProviderPreference(storage) {
  try {
    const value = String(storage?.getItem?.(PROVIDER_FILTER_STORAGE_KEY) || '').trim()
    return value || '__all__'
  } catch { return '__all__' }
}

function writeModelProviderPreference(storage, providerId) {
  try {
    if (!storage?.setItem) return false
    const value = String(providerId || '__all__').trim() || '__all__'
    storage.setItem(PROVIDER_FILTER_STORAGE_KEY, value)
    return true
  } catch { return false }
}

const BRAND_PATHS = Object.freeze({
  deepseek:
    'M22 5c0 0-1 1-1 1-1 0-2 1-2 1 0-1-1-1-1-1-1 0-1-1-2-2 0 0-1 1-1 2 0 1 1 2 2 3 0 0-1 0-2 0-1-1-1-2-2-2 0 0-1-2-1-2 1 0-2 0-3 0 0 0-2 0-3 0-1 0-3 1-4 2 0 2-1 4 0 6 0 2 1 3 3 5 1 1 3 2 5 2 2-1 3-1 5-2 0 0 1 0 1 0 1 0 1 0 2 0 0 0-1-1-2-1 1-2 3-3 3-7 0 0 1-1 2-1 1-1 2-2 2-3 0 0 0 0 0-1zM12 17c-2-1-3-2-3-2-1 0 0 2 0 2 0 0-2 0-2 0-1 0-2-1-3-3-1-1-1-2-1-4 0 0 1 0 2 0 1 0 3 1 4 2 1 1 2 2 2 3 1 1 2 2 2 2 1 1-1 1-1 1zM12.5 11.6a.3.3 0 1 1 .6 0 .3.3 0 1 1-.6 0z',
  gemini:
    'M24 12.024c-6.437.388-11.59 5.539-11.977 11.976h-.047C11.588 17.563 6.436 12.412 0 12.024v-.047C6.437 11.588 11.588 6.437 11.976 0h.047c.388 6.437 5.54 11.588 11.977 11.977z',
  claude:
    'm4.714 15.956l4.718-2.648l.079-.23l-.08-.128h-.23l-.79-.048l-2.695-.073l-2.337-.097l-2.265-.122l-.57-.121l-.535-.704l.055-.353l.48-.321l.685.06l1.518.104l2.277.157l1.651.098l2.447.255h.389l.054-.158l-.133-.097l-.103-.098l-2.356-1.596l-2.55-1.688l-1.336-.972l-.722-.491L2 6.223l-.158-1.008l.656-.722l.88.06l.224.061l.893.686l1.906 1.476l2.49 1.833l.364.304l.146-.104l.018-.072l-.164-.274l-1.354-2.446l-1.445-2.49l-.644-1.032l-.17-.619a3 3 0 0 1-.103-.729L6.287.133L6.7 0l.995.134l.42.364l.619 1.415L9.735 4.14l1.555 3.03l.455.898l.243.832l.09.255h.159V9.01l.127-1.706l.237-2.095l.23-2.695l.08-.76l.376-.91l.747-.492l.583.28l.48.685l-.067.444l-.286 1.851l-.558 2.903l-.365 1.942h.213l.243-.242l.983-1.306l1.652-2.064l.728-.82l.85-.904l.547-.431h1.032l.759 1.129l-.34 1.166l-1.063 1.347l-.88 1.142l-1.263 1.7l-.79 1.36l.074.11l.188-.02l2.853-.606l1.542-.28l1.84-.315l.832.388l.09.395l-.327.807l-1.967.486l-2.307.462l-3.436.813l-.043.03l.049.061l1.548.146l.662.036h1.62l3.018.225l.79.522l.473.638l-.08.485l-1.213.62l-1.64-.389l-3.825-.91l-1.31-.329h-.183v.11l1.093 1.068l2.003 1.81l2.508 2.33l.127.578l-.321.455l-.34-.049l-2.204-1.657l-.85-.747l-1.925-1.62h-.127v.17l.443.649l2.343 3.521l.122 1.08l-.17.353l-.607.213l-.668-.122l-1.372-1.924l-1.415-2.168l-1.141-1.943l-.14.08l-.674 7.254l-.316.37l-.728.28l-.607-.461l-.322-.747l.322-1.476l.388-1.924l.316-1.53l.285-1.9l.17-.632l-.012-.042l-.14.018l-1.432 1.967l-2.18 2.945l-1.724 1.845l-.413.164l-.716-.37l.066-.662l.401-.589l2.386-3.036l1.439-1.882l.929-1.086l-.006-.158h-.055L4.138 18.56l-1.13.146l-.485-.456l.06-.746l.231-.243l1.907-1.312Z',
  openai:
    'M20.562 10.188c.25-.688.313-1.376.25-2.063c-.062-.687-.312-1.375-.625-2c-.562-.937-1.375-1.687-2.312-2.125c-1-.437-2.063-.562-3.125-.312c-.5-.5-1.063-.938-1.688-1.25S11.687 2 11 2a5.17 5.17 0 0 0-3 .938c-.875.624-1.5 1.5-1.813 2.5c-.75.187-1.375.5-2 .875c-.562.437-1 1-1.375 1.562c-.562.938-.75 2-.625 3.063a5.44 5.44 0 0 0 1.25 2.874a4.7 4.7 0 0 0-.25 2.063c.063.688.313 1.375.625 2c.563.938 1.375 1.688 2.313 2.125c1 .438 2.062.563 3.125.313c.5.5 1.062.937 1.687 1.25S12.312 22 13 22a5.17 5.17 0 0 0 3-.937c.875-.625 1.5-1.5 1.812-2.5a4.54 4.54 0 0 0 1.938-.875c.562-.438 1.062-.938 1.375-1.563c.562-.937.75-2 .625-3.062c-.125-1.063-.5-2.063-1.188-2.876m-7.5 10.5c-1 0-1.75-.313-2.437-.875c0 0 .062-.063.125-.063l4-2.312a.5.5 0 0 0 .25-.25a.57.57 0 0 0 .062-.313V11.25l1.688 1v4.625a3.685 3.685 0 0 1-3.688 3.813M5 17.25c-.438-.75-.625-1.625-.438-2.5c0 0 .063.063.125.063l4 2.312a.56.56 0 0 0 .313.063c.125 0 .25 0 .312-.063l4.875-2.812v1.937l-4.062 2.375A3.7 3.7 0 0 1 7.312 19c-1-.25-1.812-.875-2.312-1.75M3.937 8.563a3.8 3.8 0 0 1 1.938-1.626v4.751c0 .124 0 .25.062.312a.5.5 0 0 0 .25.25l4.875 2.813l-1.687 1l-4-2.313a3.7 3.7 0 0 1-1.75-2.25c-.25-.937-.188-2.062.312-2.937M17.75 11.75l-4.875-2.812l1.687-1l4 2.312c.625.375 1.125.875 1.438 1.5s.5 1.313.437 2.063a3.7 3.7 0 0 1-.75 1.937c-.437.563-1 1-1.687 1.25v-4.75c0-.125 0-.25-.063-.312c0 0-.062-.126-.187-.188m1.687-2.5s-.062-.062-.125-.062l-4-2.313c-.125-.062-.187-.062-.312-.062s-.25 0-.313.062L9.812 9.688V7.75l4.063-2.375c.625-.375 1.312-.5 2.062-.5c.688 0 1.375.25 2 .688c.563.437 1.063 1 1.313 1.625s.312 1.375.187 2.062m-10.5 3.5l-1.687-1V7.063c0-.688.187-1.438.562-2C8.187 4.438 8.75 4 9.375 3.688a3.37 3.37 0 0 1 2.062-.313c.688.063 1.375.375 1.938.813c0 0-.063.062-.125.062l-4 2.313a.5.5 0 0 0-.25.25c-.063.125-.063.187-.063.312zm.875-2L12 9.5l2.187 1.25v2.5L12 14.5l-2.188-1.25z',
  zcode:
    'M12.082 4.2L10.383 6.503H3.149L4.847 4.2zM20.778 17.497L19.081 19.8H11.872L13.568 17.497zM21.36 4.2L9.866 19.8H2.64L14.134 4.2z',
  qwen:
    'M12 2.4l2.7 6.1 6.4 2.6-6.4 2.6-2.7 6.1-2.7-6.1-6.4-2.6 6.4-2.6L12 2.4zm0 5.3l-1.2 2.7-2.8 1.1 2.8 1.1L12 15.3l1.2-2.7 2.8-1.1-2.8-1.1L12 7.7z',
  kimi:
    'M14.8 3.2a8.9 8.9 0 1 0 6.1 15.2 7.2 7.2 0 1 1-6.1-15.2z',
  xiaomi:
    'M5.5 3h13A2.5 2.5 0 0 1 21 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-13A2.5 2.5 0 0 1 5.5 3zm1.3 5.2v7.6h2.1v-5.5h3.1c.6 0 1 .4 1 1v4.5h2.1v-4.8c0-1.6-1.3-2.8-2.9-2.8H6.8zm3.1 2.9v4.7h2v-4.7h-2zm6.4-2.9v7.6h2.1V8.2h-2.1z',
  spark:
    'M12 2.1c.26 0 .48.17.54.42.22.8.49 1.58.81 2.34 1.24 2.88 3.42 5.06 6.3 6.3.76.32 1.54.59 2.34.81.25.06.42.28.42.54s-.17.48-.42.54a16.2 16.2 0 0 0-2.34.81c-2.88 1.24-5.06 3.42-6.3 6.3a16.2 16.2 0 0 0-.81 2.34.56.56 0 0 1-1.08 0 16.2 16.2 0 0 0-.81-2.34c-1.24-2.88-3.42-5.06-6.3-6.3a16.2 16.2 0 0 0-2.34-.81.56.56 0 0 1 0-1.08c.8-.22 1.58-.49 2.34-.81 2.88-1.24 5.06-3.42 6.3-6.3.32-.76.59-1.54.81-2.34.06-.25.28-.42.54-.42z',
})

// 22 deterministic flowing starfield particles with decoupled Y-slots & golden-ratio phase
const FLOWING_STARS = Object.freeze([
  { y: 16, b: 0.96, spread: 0.94, phase: 0.04 },
  { y: 74, b: 0.72, spread: 1.05, phase: 0.66 },
  { y: 40, b: 0.88, spread: 0.98, phase: 0.28 },
  { y: 84, b: 0.64, spread: 1.07, phase: 0.90 },
  { y: 24, b: 1.00, spread: 0.93, phase: 0.52 },
  { y: 60, b: 0.78, spread: 1.03, phase: 0.14 },
  { y: 12, b: 0.68, spread: 1.06, phase: 0.76 },
  { y: 48, b: 0.92, spread: 0.96, phase: 0.38 },
  { y: 80, b: 0.82, spread: 1.01, phase: 0.00 },
  { y: 32, b: 0.62, spread: 1.08, phase: 0.61 },
  { y: 68, b: 0.95, spread: 0.95, phase: 0.23 },
  { y: 20, b: 0.74, spread: 1.04, phase: 0.85 },
  { y: 54, b: 0.86, spread: 0.99, phase: 0.47 },
  { y: 88, b: 0.70, spread: 1.06, phase: 0.09 },
  { y: 36, b: 0.90, spread: 0.97, phase: 0.71 },
  { y: 64, b: 0.66, spread: 1.05, phase: 0.33 },
  { y: 18, b: 0.84, spread: 0.95, phase: 0.95 },
  { y: 76, b: 0.94, spread: 1.02, phase: 0.57 },
  { y: 44, b: 0.58, spread: 1.07, phase: 0.19 },
  { y: 86, b: 0.80, spread: 0.98, phase: 0.81 },
  { y: 28, b: 0.98, spread: 0.92, phase: 0.43 },
  { y: 58, b: 0.76, spread: 1.04, phase: 0.05 },
])

function mixRgb(a, b, t) {
  const k = Math.max(0, Math.min(1, t))
  const r = Math.round(a[0] + (b[0] - a[0]) * k)
  const g = Math.round(a[1] + (b[1] - a[1]) * k)
  const bl = Math.round(a[2] + (b[2] - a[2]) * k)
  return `rgb(${r},${g},${bl})`
}

function matchBrandInText(text, includeProviderAliases) {
  if (!text) return null
  if (/\b(claude|sonnet|opus|haiku)\b/.test(text)) return 'claude'
  if (/\b(deepseek\S*|ds-v\d|r1\b|v3\b|v4)\b|深度求索/.test(text)) return 'deepseek'
  if (/\b(xiaomi|mimo\S*)\b|小米/.test(text)) return 'xiaomi'
  if (/\b(qwen\d*|qwq|tongyi)\b|通义|千问/.test(text)) return 'qwen'
  if (/\b(kimi\S*|moonshot)\b/.test(text)) return 'kimi'
  if (/\b(glm\d*|zhipu|chatglm|zcode|z\.ai)\b|智谱/.test(text)) return 'zcode'
  if (/\b(gpt\S*|chatgpt|codex|o1|o3|o4)\b/.test(text)) return 'openai'
  if (/\b(gemini\S*|neon|carbon|hydrogen)\b/.test(text) && !/deepseek/.test(text)) return 'gemini'
  if (includeProviderAliases) {
    if (/\banthropic\b/.test(text)) return 'claude'
    if (/\bgoogle\b/.test(text)) return 'gemini'
    if (/\bopenai\b/.test(text)) return 'openai'
    if (/\b(alibaba|dashscope|aliyun)\b/.test(text)) return 'qwen'
  }
  return null
}

function detectModelBrand(modelName, providerId) {
  const modelText = String(modelName || '').toLowerCase()
  const fromModel = matchBrandInText(modelText, false)
  if (fromModel) return fromModel
  const providerText = String(providerId || '').toLowerCase()
  const fromProvider = matchBrandInText(providerText, true)
  return fromProvider || 'spark'
}

function isOffEffortLevel(level) {
  if (!level) return false
  const id = String(level.id || '').trim().toLowerCase()
  const name = String(level.name || '').trim().toLowerCase()
  return id === 'off' || id === 'none' || id === 'disabled'
    || name === 'off' || name === 'none' || name === '关闭' || name === '无'
}

function resolveEffortTierKey(level, index, total) {
  if (isOffEffortLevel(level)) return 'off'
  const raw = `${String(level?.id || '')} ${String(level?.name || '')}`.toLowerCase()
  if (/\b(max|xhigh|extra|ultra|deepest)\b|最高|超高|极高|超深/.test(raw)) return 'max'
  if (/\b(high|deep)\b|高/.test(raw)) return 'high'
  if (/\b(medium|med|mid|balanced|normal)\b|中/.test(raw)) return 'medium'
  if (/\b(low|minimal|lite|fast)\b|低|极低/.test(raw)) return 'low'
  if (total > 1 && Number.isFinite(index)) {
    const pct = index / (total - 1)
    if (pct >= 0.85) return 'max'
    if (pct >= 0.55) return 'high'
    if (pct >= 0.25) return 'medium'
    return 'low'
  }
  return 'medium'
}

function computeSliderVisuals(pct, level, opts = null) {
  return computeThemedSliderVisuals(pct, level, isOffEffortLevel, FLOWING_STARS.length, opts)
}

function detectExternalEffortSlider(doc) {
  if (!doc) return false
  try {
    if (typeof doc.querySelector === 'function') {
      if (doc.querySelector('style[data-plugin-css="dsh-codex-effort-slider"]')) return true
      if (doc.querySelector('[data-ces-part="anchor"], .ces-inline')) return true
    }
  } catch { /* ignore */ }
  return false
}

function normalizeModelIdentity(value) {
  if (value && typeof value === 'object') {
    return normalizeModelIdentity(value.id ?? value.value ?? value.key ?? '')
  }
  return value == null ? '' : String(value)
}

function periodicModelLayout(models) {
  const list = Array.isArray(models) ? models.slice() : []
  return list.sort((a, b) => `${a.providerName || a.providerId || ''}\0${a.modelName || a.modelId || ''}`.localeCompare(`${b.providerName || b.providerId || ''}\0${b.modelName || b.modelId || ''}`))
}

function modelPanelIsUsable(root, list, viewport = null) {
  if (!root || !list || root.isConnected === false || list.isConnected === false) return false
  if (root.getAttribute?.('aria-hidden') === 'true' || root.hidden) return false
  const rows = list.querySelectorAll?.('.op-mp-row')
  if (!rows || rows.length === 0) return false
  let usableRows = 0
  for (const row of rows) {
    if (row.getAttribute?.('aria-hidden') === 'true' || row.hidden === true
      || row.getAttribute?.('aria-disabled') === 'true' || row.disabled === true) continue
    const label = String(row.textContent || row.getAttribute?.('aria-label') || '').trim()
    if (!label) continue
    if (typeof row.getClientRects === 'function' && row.getClientRects().length === 0) continue
    usableRows += 1
  }
  if (usableRows === 0) return false
  if (viewport && typeof viewport.innerWidth === 'number' && typeof viewport.innerHeight === 'number'
    && typeof list.getBoundingClientRect === 'function') {
    try {
      const rect = list.getBoundingClientRect()
      if (!rect || rect.width <= 0 || rect.height <= 0
        || rect.right <= 0 || rect.bottom <= 0
        || rect.left >= viewport.innerWidth || rect.top >= viewport.innerHeight) return false
    } catch { return false }
  }
  return true
}

function flattenModelSnapshot(snapshot) {
  const groups = Array.isArray(snapshot?.groups)
    ? snapshot.groups
    : (Array.isArray(snapshot?.providers) ? snapshot.providers : [])
  const current = snapshot?.current || snapshot?.selection || snapshot?.selected || null
  const currentProvider = current?.provider ?? current?.providerId ?? current?.providerID
  const currentModel = current?.model ?? current?.modelId ?? current?.modelID
  const flat = []
  for (const group of groups) {
    if (!group || typeof group !== 'object') continue
    const groupId = group.id ?? group.providerId ?? group.providerID ?? group.key
    const groupName = group.name ?? group.providerName ?? group.label ?? groupId
    const models = Array.isArray(group.models)
      ? group.models
      : (Array.isArray(group.items) ? group.items : [])
    for (const model of models) {
      if (!model || typeof model !== 'object') continue
      const modelId = model.id ?? model.modelId ?? model.modelID ?? model.key
      if (!modelId) continue
      const efforts = Array.isArray(model.reasoning?.efforts)
        ? model.reasoning.efforts.filter((e) => e && typeof e.id === 'string')
        : []
      const selected = Boolean(
        current && normalizeModelIdentity(currentProvider) === normalizeModelIdentity(groupId) && normalizeModelIdentity(currentModel) === normalizeModelIdentity(modelId)
      )
      const defaultEffort = typeof model.reasoning?.defaultEffort === 'string'
        ? model.reasoning.defaultEffort
        : (efforts[0]?.id || null)
      flat.push({
        providerId: String(groupId || ''),
        providerName: String(groupName || groupId || ''),
        modelId: String(modelId),
        modelName: String(model.name || model.label || modelId),
        brand: detectModelBrand(`${model.name || model.label || ''} ${modelId || ''}`, `${groupId || ''} ${groupName || ''}`),
        efforts,
        defaultEffort,
        selected,
      })
    }
  }
  return flat
}

function filterModels(flat, providerFilter, query) {
  const list = Array.isArray(flat) ? flat : []
  const byProvider = providerFilter && providerFilter !== '__all__'
    ? list.filter((m) => m.providerId === providerFilter)
    : list
  const raw = String(query || '').trim().toLowerCase()
  if (!raw) return byProvider
  const tokens = raw.split(/\s+/).filter(Boolean)
  if (!tokens.length) return byProvider
  return byProvider.filter((m) => {
    const haystack = `${m.modelName} ${m.modelId} ${m.providerName} ${m.providerId} ${m.brand}`.toLowerCase()
    for (let i = 0; i < tokens.length; i += 1) {
      if (!haystack.includes(tokens[i])) return false
    }
    return true
  })
}

// Rows capture their model and its effort choices in click handlers. A host
// refresh may change these fields without changing any model ID or counts.
function buildRosterKey(flat) {
  return JSON.stringify(flat.map(m => [
    m.providerId, m.providerName, m.modelId, m.modelName, m.brand, m.defaultEffort,
    m.efforts.map(e => [e.id, String(e.name || '')]),
  ]))
}

function buildRenderSignature(cfg, rosterKey, snapshot, useExternalSlider, pendingModelKey, pendingEffortId) {
  const cur = snapshot?.current
  return JSON.stringify([
    cfg.language, useExternalSlider, pendingModelKey, pendingEffortId,
    cur?.provider, cur?.model, cur?.reasoningEffort,
  ]) + rosterKey
}

function createBrandSvgElement(doc, brand, size = 15) {
  const svg = doc.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('fill', 'none')
  const path = doc.createElementNS(SVG_NS, 'path')
  path.setAttribute('d', BRAND_PATHS[brand] || BRAND_PATHS.spark)
  path.setAttribute('fill', 'currentColor')
  path.setAttribute('fill-rule', 'evenodd')
  svg.appendChild(path)
  return svg
}

function createSearchSvgElement(doc) {
  const svg = doc.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('viewBox', '0 0 16 16')
  svg.setAttribute('width', '13')
  svg.setAttribute('height', '13')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('fill', 'none')
  const circle = doc.createElementNS(SVG_NS, 'circle')
  circle.setAttribute('cx', '7')
  circle.setAttribute('cy', '7')
  circle.setAttribute('r', '4.6')
  circle.setAttribute('stroke', 'currentColor')
  circle.setAttribute('stroke-width', '1.45')
  const handle = doc.createElementNS(SVG_NS, 'path')
  handle.setAttribute('d', 'M10.6 10.6L13.6 13.6')
  handle.setAttribute('stroke', 'currentColor')
  handle.setAttribute('stroke-width', '1.45')
  handle.setAttribute('stroke-linecap', 'round')
  svg.appendChild(circle)
  svg.appendChild(handle)
  return svg
}

function createClearSvgElement(doc) {
  const svg = doc.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('viewBox', '0 0 14 14')
  svg.setAttribute('width', '11')
  svg.setAttribute('height', '11')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('fill', 'none')
  const path = doc.createElementNS(SVG_NS, 'path')
  path.setAttribute('d', 'M4 4L10 10M10 4L4 10')
  path.setAttribute('stroke', 'currentColor')
  path.setAttribute('stroke-width', '1.5')
  path.setAttribute('stroke-linecap', 'round')
  svg.appendChild(path)
  return svg
}

function createCheckSvgElement(doc) {
  const svg = doc.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('viewBox', '0 0 16 16')
  svg.setAttribute('width', '13')
  svg.setAttribute('height', '13')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('fill', 'none')
  const path = doc.createElementNS(SVG_NS, 'path')
  path.setAttribute('d', 'M3.2 8.4L6.5 11.6L12.8 4.8')
  path.setAttribute('stroke', 'currentColor')
  path.setAttribute('stroke-width', '1.7')
  path.setAttribute('stroke-linecap', 'round')
  path.setAttribute('stroke-linejoin', 'round')
  svg.appendChild(path)
  return svg
}

function firstSpanText(el) {
  if (!el || typeof el.querySelectorAll !== 'function') return ''
  const spans = el.querySelectorAll('span')
  for (let i = 0; i < spans.length; i += 1) {
    const txt = (spans[i].textContent || '').trim()
    if (txt) return txt
  }
  return (el.textContent || '').trim()
}

function isKnownLabel(text, list) {
  const t = String(text || '').trim().toLowerCase()
  if (!t) return false
  for (let i = 0; i < list.length; i += 1) {
    if (t === list[i].toLowerCase()) return true
  }
  return false
}

function findComposerFromAnchor(anchorEl) {
  let el = anchorEl
  while (el && el.nodeType === 1) {
    if (typeof el.getAttribute === 'function' && el.getAttribute('data-composer-card') !== null) {
      return el
    }
    el = el.parentNode
  }
  return null
}

function findModelTriggerInComposer(composer, knownModelNames, knownEffortNames) {
  if (!composer || typeof composer.querySelectorAll !== 'function') return null
  const triggers = composer.querySelectorAll('button[aria-haspopup="menu"]')
  if (!triggers.length) return null
  for (let i = 0; i < triggers.length; i += 1) {
    const btn = triggers[i]
    const txt = (btn.textContent || '').toLowerCase()
    for (let j = 0; j < knownModelNames.length; j += 1) {
      if (knownModelNames[j] && txt.includes(knownModelNames[j].toLowerCase())) return btn
    }
    for (let j = 0; j < knownEffortNames.length; j += 1) {
      if (knownEffortNames[j] && txt.includes(knownEffortNames[j].toLowerCase())) return btn
    }
  }
  return triggers[0]
}

function createDirectoryAccess(ctx, sessionId) {
  const listeners = new Set()
  let directory = null
  let unsubscribe = null
  let lastSnapshot = null
  let retryIdx = 0
  let retryTimer = null
  let closed = false
  let lastLoadAt = 0

  const notify = () => {
    for (const fn of [...listeners]) {
      try { fn() } catch { /* isolate */ }
    }
  }

  const kickLoad = () => {
    if (closed || !directory || typeof directory.load !== 'function') return
    const now = Date.now()
    if (now - lastLoadAt < 500) return
    lastLoadAt = now
    try {
      Promise.resolve(directory.load()).catch(() => {})
    } catch { /* ignore */ }
  }

  const resolve = () => {
    if (closed) return null
    let fresh = null
    try {
      fresh = ctx && ctx.modelDirectories && typeof ctx.modelDirectories.directoryFor === 'function'
        ? ctx.modelDirectories.directoryFor(sessionId)
        : null
    } catch {
      fresh = null
    }
    if (!fresh || !fresh.store || typeof fresh.store.getSnapshot !== 'function') fresh = null
    if (fresh === directory) return directory
    if (unsubscribe) {
      try { unsubscribe() } catch { /* ignore */ }
      unsubscribe = null
    }
    directory = fresh
    if (directory) {
      retryIdx = 0
      try {
        unsubscribe = typeof directory.store.subscribe === 'function'
          ? directory.store.subscribe(notify)
          : null
      } catch {
        unsubscribe = null
      }
      kickLoad()
    }
    return directory
  }

  const scheduleRetry = () => {
    if (closed || retryTimer !== null || retryIdx >= RETRY_DELAYS_MS.length) return
    const delay = RETRY_DELAYS_MS[retryIdx++]
    retryTimer = setTimeout(() => {
      retryTimer = null
      if (resolve()) {
        notify()
      } else {
        scheduleRetry()
      }
    }, delay)
  }

  return {
    getSnapshot() {
      if (closed) return null
      if (!directory) {
        resolve()
        if (!directory) scheduleRetry()
      }
      if (directory) {
        try {
          const snap = directory.store.getSnapshot()
          if (snap && typeof snap === 'object') lastSnapshot = snap
        } catch { /* keep last */ }
      }
      return lastSnapshot
    },
    subscribe(fn) {
      if (closed) return () => {}
      listeners.add(fn)
      if (!directory) {
        resolve()
        if (!directory) scheduleRetry()
      }
      return () => listeners.delete(fn)
    },
    select(payload) {
      const dir = resolve() || directory
      if (!dir || typeof dir.select !== 'function') return Promise.resolve(false)
      try {
        return Promise.resolve(dir.select(payload))
      } catch {
        return Promise.resolve(false)
      }
    },
    load: kickLoad,
    dispose() {
      closed = true
      listeners.clear()
      if (retryTimer !== null) {
        clearTimeout(retryTimer)
        retryTimer = null
      }
      if (unsubscribe) {
        try { unsubscribe() } catch { /* ignore */ }
        unsubscribe = null
      }
      directory = null
    },
  }
}

/**
 * Pure-DOM menu bridge for a single conversation session composer.
 * Exported for unit tests.
 */
function createSessionModelPickerBridge({
  doc,
  win,
  anchorEl,
  store,
  dirAccess,
}) {
  let disposed = false
  let observer = null
  let scanRaf = 0
  let posRaf = 0
  let dragRaf = 0
  let activeMenu = null
  let activeTrigger = null
  // A fallback belongs to one opening of one portal. A directory update or
  // our own DOM cleanup must not immediately take it back from DSH.
  let nativeMenu = null
  let savedMenuStyle = null
  let panelRoot = null
  let panelView = null
  let lastRenderSig = ''
  let hiddenRows = []
  let decoratedTrigger = null
  let triggerGlyphEl = null
  let triggerEffortSpan = null
  let triggerEffortPrevColor = ''
  let dragState = null
  let pendingModelKey = null
  let pendingEffortId = null
  let pendingSetAt = 0
  let selectionRevision = 0
  let activeProviderFilter = readModelProviderPreference(win?.localStorage)
  let searchQuery = ''
  let periodicMode = readPeriodicModelPreference(win?.localStorage)
  const effortsCacheByModel = new Map()
  const PENDING_DEADLINE_MS = 3000

  const isEnabled = () => {
    const cfg = store.get()
    return Boolean(cfg.enabled && cfg.unifiedModelPicker)
  }

  const restoreTrigger = () => {
    if (triggerGlyphEl && triggerGlyphEl.parentNode) {
      try { triggerGlyphEl.parentNode.removeChild(triggerGlyphEl) } catch { /* ignore */ }
    }
    triggerGlyphEl = null
    if (triggerEffortSpan && triggerEffortSpan.style) {
      try { triggerEffortSpan.style.color = triggerEffortPrevColor } catch { /* ignore */ }
    }
    triggerEffortSpan = null
    triggerEffortPrevColor = ''
    if (decoratedTrigger) {
      try { decoratedTrigger.removeAttribute('data-op-mp-trigger') } catch { /* ignore */ }
    }
    decoratedTrigger = null
  }

  const setMenuOpenFlag = (open) => {
    try {
      const targetWin = win || (typeof window !== 'undefined' ? window : null)
      if (targetWin) targetWin.__dshPrismModelMenuOpen = Boolean(open)
    } catch { /* ignore */ }
  }

  const detachMenu = () => {
    dragState = null
    lastRenderSig = ''
    activeProviderFilter = readModelProviderPreference(win?.localStorage)
    searchQuery = ''
    if (panelView && typeof panelView.detachDragListeners === 'function') {
      try { panelView.detachDragListeners() } catch { /* ignore */ }
    }
    if (panelView && typeof panelView.flushPendingCommit === 'function') {
      try { panelView.flushPendingCommit() } catch { /* ignore */ }
    }
    if (panelView && typeof panelView.stopLoop === 'function') {
      try { panelView.stopLoop() } catch { /* ignore */ }
    }
    if (dragRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(dragRaf)
      dragRaf = 0
    }
    if (posRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(posRaf)
      posRaf = 0
    }
    if (panelRoot && panelRoot.parentNode) {
      try { panelRoot.parentNode.removeChild(panelRoot) } catch { /* ignore */ }
    }
    panelRoot = null
    panelView = null
    for (let i = 0; i < hiddenRows.length; i += 1) {
      const entry = hiddenRows[i]
      try {
        if (entry.el) {
          entry.el.removeAttribute('data-op-mp-hidden')
          if (entry.el.style) entry.el.style.display = entry.prevDisplay
        }
      } catch { /* ignore */ }
    }
    hiddenRows = []
    if (activeMenu) {
      try {
        activeMenu.removeAttribute('data-op-mp-enhanced')
        if (savedMenuStyle && activeMenu.style) {
          activeMenu.style.top = savedMenuStyle.top
          activeMenu.style.bottom = savedMenuStyle.bottom
          activeMenu.style.maxHeight = savedMenuStyle.maxHeight
        }
      } catch { /* ignore */ }
    }
    savedMenuStyle = null
    activeMenu = null
    activeTrigger = null
    setMenuOpenFlag(false)
  }

  const yieldToNative = (menu) => {
    nativeMenu = menu
    selectionRevision++
    pendingModelKey = null
    pendingEffortId = null
    pendingSetAt = 0
    if (panelView) panelView.pendingCommit = null
    detachMenu()
  }

  const isCssAnchoredModelMenu = (menu) => {
    if (!menu || typeof menu.getAttribute !== 'function') return false
    if (menu.getAttribute('data-model-menu') === null) return false
    const styleWin = (win && typeof win.getComputedStyle === 'function')
      ? win
      : (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function' ? window : null)
    if (!styleWin) return false
    try {
      const cs = styleWin.getComputedStyle(menu)
      if (!cs || cs.position !== 'fixed') return false
      const anchor = cs.positionAnchor || cs.getPropertyValue?.('position-anchor') || ''
      return Boolean(anchor && anchor !== 'none' && anchor !== 'auto')
    } catch {
      return false
    }
  }

  const clampMenuAboveTrigger = (menu, trigger) => {
    if (!menu || !trigger || !menu.style) return
    if (typeof trigger.getBoundingClientRect !== 'function' || typeof menu.getBoundingClientRect !== 'function') return
    try {
      const tr = trigger.getBoundingClientRect()
      const mr = menu.getBoundingClientRect()
      if (!tr || !mr || tr.top <= 0) return
      const margin = 12
      const gap = 8
      const availAbove = Math.max(220, Math.floor(tr.top - margin - gap))
      const cappedMax = Math.min(600, availAbove)
      menu.style.maxHeight = `${cappedMax}px`
      // DSH 0.3.0+ uses native CSS Anchor Positioning (`position-anchor: var(--dsh-model-anchor)` +
      // `bottom: calc(anchor(top) + 8px); align-self: safe end`). Never clobber `top`/`bottom`
      // on anchored menus so the popover stays glued 8px above the trigger during live search!
      if (isCssAnchoredModelMenu(menu)) return
      const actualHeight = Math.min(menu.offsetHeight || mr.height || cappedMax, cappedMax)
      if (mr.bottom > tr.top - gap || mr.top + actualHeight > tr.top - gap) {
        const nextTop = Math.max(margin, Math.round(tr.top - actualHeight - gap))
        menu.style.top = `${nextTop}px`
        menu.style.bottom = 'auto'
      }
    } catch { /* non-fatal */ }
  }

  const scheduleReposition = (menu, trigger) => {
    if (posRaf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(posRaf)
    const run = () => {
      posRaf = 0
      if (disposed || activeMenu !== menu) return
      clampMenuAboveTrigger(menu, trigger)
      // Check only on the layout pass, never on pointermove. A mounted but
      // clipped panel is not a usable substitute for the native choices.
      if (win && trigger?.getClientRects?.().length && panelRoot && panelView?.list) {
        const bounds = menu.getBoundingClientRect()
        const root = panelRoot.getBoundingClientRect()
        const list = panelView.list.getBoundingClientRect()
        if (Math.min(bounds.bottom, root.bottom, list.bottom, win.innerHeight) <= Math.max(bounds.top, root.top, list.top, 0) ||
            Math.min(bounds.right, root.right, list.right, win.innerWidth) <= Math.max(bounds.left, root.left, list.left, 0)) {
          yieldToNative(menu)
          return
        }
      }
      if (!dragState && panelView && typeof panelView.syncTrackMetrics === 'function') {
        panelView.syncTrackMetrics()
      }
      if (panelView && typeof panelView.syncProviderScrollEdges === 'function') {
        panelView.syncProviderScrollEdges()
      }
    }
    if (typeof requestAnimationFrame === 'function') {
      posRaf = requestAnimationFrame(run)
    } else {
      run()
    }
  }

  const getCurrentModelEntry = (flat, snapshot) => {
    if (pendingModelKey) {
      const found = flat.find((m) => `${m.providerId}\0${m.modelId}` === pendingModelKey)
      if (found) return found
    }
    const sel = flat.find((m) => m.selected)
    if (sel) return sel
    const cur = snapshot?.current
    if (cur) {
      return flat.find((m) => normalizeModelIdentity(m.providerId) === normalizeModelIdentity(cur.provider) && normalizeModelIdentity(m.modelId) === normalizeModelIdentity(cur.model)) || null
    }
    return null
  }

  const resolveActiveEffort = (modelEntry, snapshot) => {
    if (!modelEntry || !modelEntry.efforts.length) return { index: -1, level: null }
    const effId = pendingEffortId
      || (modelEntry.selected ? snapshot?.current?.reasoningEffort : null)
      || modelEntry.defaultEffort
      || modelEntry.efforts[0].id
    let idx = modelEntry.efforts.findIndex((e) => e.id === effId)
    if (idx < 0) idx = 0
    return { index: idx, level: modelEntry.efforts[idx] }
  }

  const syncTriggerDecoration = (composer, snapshot) => {
    if (!isEnabled() || !composer || !snapshot) {
      restoreTrigger()
      return
    }
    const flat = flattenModelSnapshot(snapshot)
    if (!flat.length) {
      restoreTrigger()
      return
    }
    const activeModel = getCurrentModelEntry(flat, snapshot)
    if (!activeModel) {
      restoreTrigger()
      return
    }
    const modelNames = flat.map((m) => m.modelName)
    const effortNames = activeModel.efforts.map((e) => String(e.name || e.id || ''))
    const trigger = findModelTriggerInComposer(composer, modelNames, effortNames)
    if (!trigger) {
      restoreTrigger()
      return
    }

    if (decoratedTrigger !== trigger) {
      restoreTrigger()
      decoratedTrigger = trigger
      trigger.setAttribute('data-op-mp-trigger', '1')
    }

    if (!triggerGlyphEl || triggerGlyphEl.parentNode !== trigger) {
      const g = doc.createElement('span')
      g.className = 'op-mp-glyph op-mp-trigger-glyph'
      g.setAttribute('aria-hidden', 'true')
      trigger.insertBefore(g, trigger.firstChild)
      triggerGlyphEl = g
    }

    if (triggerGlyphEl.getAttribute('data-brand') !== activeModel.brand) {
      triggerGlyphEl.setAttribute('data-brand', activeModel.brand)
      while (triggerGlyphEl.firstChild) triggerGlyphEl.removeChild(triggerGlyphEl.firstChild)
      triggerGlyphEl.appendChild(createBrandSvgElement(doc, activeModel.brand, 15))
    }

    const { index, level } = resolveActiveEffort(activeModel, snapshot)
    const pct = activeModel.efforts.length > 1 ? index / (activeModel.efforts.length - 1) : 0
    const vis = computeSliderVisuals(pct, level, {
      theme: resolveSliderTheme(activeModel.brand),
      count: activeModel.efforts.length,
      hasOffFirst: activeModel.efforts.length > 0 && isOffEffortLevel(activeModel.efforts[0]),
    })
    triggerGlyphEl.setAttribute('data-tier', vis.tier)

    if (detectExternalEffortSlider(doc)) {
      if (triggerEffortSpan && triggerEffortSpan.style) {
        try { triggerEffortSpan.style.color = triggerEffortPrevColor } catch { /* ignore */ }
      }
      triggerEffortSpan = null
      triggerEffortPrevColor = ''
      return
    }

    const normalizedEfforts = new Set(
      effortNames.map((n) => n.replace(/\s+/g, '').toLowerCase()).filter(Boolean)
    )
    let matchedSpan = null
    if (normalizedEfforts.size > 0) {
      const spans = trigger.querySelectorAll('span')
      for (let i = spans.length - 1; i >= 0; i -= 1) {
        const sp = spans[i]
        if (sp.classList && sp.classList.contains('op-mp-glyph')) continue
        if (typeof sp.getAttribute === 'function' && sp.getAttribute('data-model-id') !== null) continue
        const key = (sp.textContent || '').replace(/\s+/g, '').toLowerCase()
        if (normalizedEfforts.has(key)) {
          matchedSpan = sp
          break
        }
      }
    }
    if (triggerEffortSpan && triggerEffortSpan !== matchedSpan) {
      try { triggerEffortSpan.style.color = triggerEffortPrevColor } catch { /* ignore */ }
      triggerEffortSpan = null
      triggerEffortPrevColor = ''
    }
    if (matchedSpan && matchedSpan.style) {
      if (triggerEffortSpan !== matchedSpan) {
        triggerEffortSpan = matchedSpan
        triggerEffortPrevColor = matchedSpan.style.color || ''
      }
      matchedSpan.style.color = vis.textColor || triggerEffortPrevColor
    }
  }

  const submitSelection = async (payload) => {
    // A late rejection must not undo a newer request, even for A → B → A.
    const revision = ++selectionRevision
    let failed
    try {
      // The directory adapter returns false on unavailable/throwing hosts;
      // a successful fire-and-forget implementation may return undefined.
      failed = (await dirAccess.select(payload)) === false
    } catch {
      failed = true
    }
    if (disposed || revision !== selectionRevision) return
    if (failed) {
      pendingModelKey = null
      pendingEffortId = null
      pendingSetAt = 0
      // A slider can already be moving even if the snapshot never changed.
      lastRenderSig = ''
    }
    scheduleScan()
  }

  const reconcilePendingWithSnapshot = (snapshot) => {
    const now = Date.now()
    if (pendingSetAt && now - pendingSetAt > PENDING_DEADLINE_MS) {
      pendingModelKey = null
      pendingEffortId = null
      pendingSetAt = 0
      return
    }
    const cur = snapshot?.current
    if (!cur) return
    const liveKey = `${cur.provider || ''}\0${cur.model || ''}`
    if (pendingModelKey && liveKey === pendingModelKey) {
      pendingModelKey = null
      if (!pendingEffortId || cur.reasoningEffort === pendingEffortId) {
        pendingEffortId = null
        pendingSetAt = 0
      }
    } else if (!pendingModelKey && pendingEffortId && cur.reasoningEffort === pendingEffortId) {
      pendingEffortId = null
      pendingSetAt = 0
    }
  }

  const normalizeFlatWithCache = (snapshot) => {
    const flat = flattenModelSnapshot(snapshot)
    for (let i = 0; i < flat.length; i += 1) {
      const m = flat[i]
      const key = `${m.providerId}\0${m.modelId}`
      if (m.efforts.length > 0) {
        effortsCacheByModel.set(key, m.efforts)
      } else if (effortsCacheByModel.has(key)) {
        m.efforts = effortsCacheByModel.get(key)
      }
    }
    return flat
  }

  const hideNativeEl = (el) => {
    if (!el || el === panelRoot) return
    if (el.getAttribute && el.getAttribute('data-op-mp-hidden') === '1') return
    hiddenRows.push({ el, prevDisplay: el.style ? el.style.display || '' : '' })
    if (el.setAttribute) el.setAttribute('data-op-mp-hidden', '1')
    if (el.style) el.style.display = 'none'
  }

  const isPluginDetailPane = (menu) => {
    if (!menu || typeof menu.getAttribute !== 'function') return false
    if (menu.getAttribute('role') !== 'group') return false
    if (menu.getAttribute('tabindex') !== '-1') return false
    if (typeof menu.querySelectorAll !== 'function') return false
    if (menu.querySelectorAll('button[role="menuitemradio"]').length > 0) return false
    if (menu.querySelectorAll('input[role="searchbox"]').length > 0) return false
    return true
  }

  const isDirectModelListPane = (menu) => {
    if (!menu || typeof menu.getAttribute !== 'function') return false
    if (menu.getAttribute('role') !== 'group') return false
    if (isPluginDetailPane(menu)) return false
    if (typeof menu.querySelectorAll !== 'function') return false
    if (menu.querySelectorAll('button[role="menuitemradio"]').length > 0) return true
    if (menu.querySelectorAll('input[role="searchbox"]').length > 0) return true
    return false
  }

  const hideNativeMenuRows = (menu, useExternalSlider) => {
    if (!menu || typeof menu.querySelectorAll !== 'function') return
    if (menu.getAttribute && menu.getAttribute('role') === 'group') {
      // Direct `pane="model"` (when no model is selected yet): hide native search & model groups
      // so the exact same unified Obsidian Prism panel renders consistently!
      const kids = menu.children || []
      for (let i = 0; i < kids.length; i += 1) {
        const kid = kids[i]
        if (kid === panelRoot) continue
        if (kid.getAttribute && kid.getAttribute('aria-hidden') === 'true') continue
        hideNativeEl(kid)
      }
      return
    }
    const menuItems = menu.querySelectorAll('button[role="menuitem"]')
    for (let i = 0; i < menuItems.length; i += 1) {
      const row = menuItems[i]
      if (panelRoot && panelRoot.contains(row)) continue
      const lbl = firstSpanText(row)
      const shouldHide = isKnownLabel(lbl, MODEL_ROW_LABELS)
        || (!useExternalSlider && isKnownLabel(lbl, EFFORT_ROW_LABELS))
      if (shouldHide) hideNativeEl(row)
    }
  }

  const ensurePanelView = (menu) => {
    if (panelView && panelRoot && panelRoot.parentNode === menu) return panelView

    panelRoot = doc.createElement('div')
    panelRoot.className = 'op-mp-root'
    panelRoot.setAttribute('data-op-mp-root', '1')
    menu.insertBefore(panelRoot, menu.firstChild)

    const header = doc.createElement('div')
    header.className = 'op-mp-section-title'
    panelRoot.appendChild(header)

    // Persistent Obsidian Prism recessed search bar — never loses focus or IME state
    const searchWrap = doc.createElement('div')
    searchWrap.className = 'op-mp-search'

    const searchIcon = doc.createElement('span')
    searchIcon.className = 'op-mp-search-icon'
    searchIcon.appendChild(createSearchSvgElement(doc))
    searchWrap.appendChild(searchIcon)

    const searchInput = doc.createElement('input')
    searchInput.type = 'text'
    searchInput.className = 'op-mp-search-input'
    searchInput.setAttribute('autocomplete', 'off')
    searchInput.setAttribute('spellcheck', 'false')
    searchInput.value = searchQuery
    searchWrap.appendChild(searchInput)

    const periodicToggle = doc.createElement('button')
    periodicToggle.type = 'button'
    periodicToggle.className = 'op-mp-periodic-toggle'
    periodicToggle.textContent = '▦'
    periodicToggle.setAttribute('aria-label', createTranslator(store.get().language).t('mpPeriodicGrid'))
    periodicToggle.setAttribute('aria-pressed', 'false')
    searchWrap.appendChild(periodicToggle)

    const searchClear = doc.createElement('button')
    searchClear.type = 'button'
    searchClear.className = 'op-mp-search-clear'
    searchClear.style.display = searchQuery ? '' : 'none'
    searchClear.appendChild(createClearSvgElement(doc))
    searchWrap.appendChild(searchClear)
    periodicToggle.addEventListener('click', (ev) => {
      ev.preventDefault()
      ev.stopPropagation()
      periodicMode = !periodicMode
      writePeriodicModelPreference(win?.localStorage, periodicMode)
      periodicToggle.setAttribute('aria-pressed', periodicMode ? 'true' : 'false')
      list.setAttribute('data-periodic', periodicMode ? '1' : '0')
      view.populateModelList?.()
    })

    searchWrap.addEventListener('click', (ev) => {
      ev.stopPropagation()
    })
    panelRoot.appendChild(searchWrap)

    const tabs = doc.createElement('div')
    tabs.className = 'op-mp-providers'
    tabs.setAttribute('role', 'tablist')
    tabs.style.display = 'none'
    const syncProviderScrollEdges = () => {
      const sw = Number(tabs.scrollWidth) || 0
      const cw = Number(tabs.clientWidth) || 0
      const sl = Number(tabs.scrollLeft) || 0
      const canL = sw > cw + 2 && sl > 2
      const canR = sw > cw + 2 && sl + cw < sw - 2
      tabs.setAttribute('data-scroll-l', canL ? '1' : '0')
      tabs.setAttribute('data-scroll-r', canR ? '1' : '0')
    }
    tabs.addEventListener('scroll', syncProviderScrollEdges, { passive: true })
    tabs.addEventListener('wheel', (ev) => {
      const sw = Number(tabs.scrollWidth) || 0
      const cw = Number(tabs.clientWidth) || 0
      const maxScroll = sw - cw
      if (maxScroll <= 1) return
      const modeScale = ev.deltaMode === 1 ? 28 : (ev.deltaMode === 2 ? Math.max(120, cw * 0.85) : 1)
      const dx = (Number(ev.deltaX) || 0) * modeScale
      const dy = (Number(ev.deltaY) || 0) * modeScale
      if (dy !== 0 && Math.abs(dy) >= Math.abs(dx)) {
        if (typeof ev.preventDefault === 'function') ev.preventDefault()
        if (typeof ev.stopPropagation === 'function') ev.stopPropagation()
        const cur = Number(tabs.scrollLeft) || 0
        tabs.scrollLeft = Math.max(0, Math.min(maxScroll, cur + dy))
        syncProviderScrollEdges()
      } else if (dx !== 0) {
        if (typeof ev.stopPropagation === 'function') ev.stopPropagation()
        syncProviderScrollEdges()
      }
    }, { passive: false })
    panelRoot.appendChild(tabs)

    const list = doc.createElement('div')
    list.className = 'op-mp-list'
    list.setAttribute('role', 'radiogroup')
    panelRoot.appendChild(list)

    // Persistent Effort Slider Section — NEVER destroyed on model/effort switches!
    const divider = doc.createElement('div')
    divider.className = 'op-mp-divider'
    divider.setAttribute('role', 'separator')
    divider.style.display = 'none'
    panelRoot.appendChild(divider)

    const effSection = doc.createElement('div')
    effSection.className = 'op-mp-effort'
    effSection.setAttribute('data-energy', '0')
    effSection.setAttribute('data-theme', 'codex')
    effSection.setAttribute('data-max', '0')
    effSection.style.display = 'none'

    const effHeader = doc.createElement('div')
    effHeader.className = 'op-mp-effort-header'

    const effTitle = doc.createElement('span')
    effTitle.className = 'op-mp-effort-title'

    const effValue = doc.createElement('span')
    effValue.className = 'op-mp-effort-value'
    const effValueTextNode = typeof doc.createTextNode === 'function' ? doc.createTextNode('') : null
    if (effValueTextNode) effValue.appendChild(effValueTextNode)

    effHeader.appendChild(effTitle)
    effHeader.appendChild(effValue)
    effSection.appendChild(effHeader)

    const track = doc.createElement('div')
    track.className = 'op-mp-track'
    track.setAttribute('role', 'slider')
    track.setAttribute('tabindex', '0')
    track.setAttribute('aria-valuemin', '0')

    const glowHalo = doc.createElement('div')
    glowHalo.className = 'op-mp-glow'
    track.appendChild(glowHalo)

    const fillClip = doc.createElement('div')
    fillClip.className = 'op-mp-fill-clip'

    const fill = doc.createElement('div')
    fill.className = 'op-mp-fill'

    const fillInner = doc.createElement('div')
    fillInner.className = 'op-mp-fill-inner'

    const nebula = doc.createElement('div')
    nebula.className = 'op-mp-nebula'
    const sweep = doc.createElement('div')
    sweep.className = 'op-mp-sweep'
    nebula.appendChild(sweep)
    fillInner.appendChild(nebula)

    // All 22 stars pre-rendered ONCE per open menu — continuous fixed 2s duration,
    // per-star opacity reveal & Web Animations `playbackRate` scaling (zero rewind!)
    const stars = doc.createElement('div')
    stars.className = 'op-mp-stars'
    const starNodes = []
    const baseStarSec = 2.0
    for (let s = 0; s < FLOWING_STARS.length; s += 1) {
      const seed = FLOWING_STARS[s]
      const dur = baseStarSec * seed.spread
      const lane = doc.createElement('span')
      lane.className = 'op-mp-star-lane'
      lane.style.top = `${seed.y}%`
      lane.style.animationDuration = `${dur.toFixed(3)}s`
      lane.style.animationDelay = `${(-seed.phase * dur).toFixed(3)}s`
      const dot = doc.createElement('span')
      dot.className = 'op-mp-star-dot'
      dot.style.opacity = '0'
      dot.style.transform = `scale(${seed.b})`
      lane.appendChild(dot)
      stars.appendChild(lane)
      starNodes.push({ lane, dot, baseB: seed.b, anims: null })
    }
    fillInner.appendChild(stars)

    // Unified procedural FX canvas shared by all 8 brand-specific slider themes
    const fxCanvas = doc.createElement('canvas')
    fxCanvas.className = 'op-mp-fx-canvas'
    fxCanvas.width = 240
    fxCanvas.height = 28
    fillInner.appendChild(fxCanvas)

    fill.appendChild(fillInner)
    fillClip.appendChild(fill)
    track.appendChild(fillClip)

    const ticksLayer = doc.createElement('div')
    ticksLayer.className = 'op-mp-ticks-layer'
    track.appendChild(ticksLayer)

    const knobRail = doc.createElement('div')
    knobRail.className = 'op-mp-knob-rail'
    const knobSlide = doc.createElement('div')
    knobSlide.className = 'op-mp-knob-slide'
    const knob = doc.createElement('div')
    knob.className = 'op-mp-knob'
    const knobOrnament = doc.createElement('span')
    knobOrnament.className = 'op-mp-knob-ornament'
    knob.appendChild(knobOrnament)
    knobSlide.appendChild(knob)
    knobRail.appendChild(knobSlide)
    track.appendChild(knobRail)

    effSection.appendChild(track)
    panelRoot.appendChild(effSection)

    const trailingSep = doc.createElement('div')
    trailingSep.className = 'op-mp-divider op-mp-trailing-divider'
    trailingSep.setAttribute('role', 'separator')
    trailingSep.style.display = 'none'
    panelRoot.appendChild(trailingSep)

    // Mutable live view state shared by in-place list & persistent slider handlers
    const view = {
      menu,
      header,
      searchInput,
      searchClear,
      periodicToggle,
      tabs,
      syncProviderScrollEdges,
      list,
      divider,
      effSection,
      effTitle,
      effValue,
      effValueTextNode,
      track,
      glowHalo,
      fillClip,
      fill,
      fillInner,
      nebula,
      stars,
      fxCanvas,
      fxCtx: null,
      fxAnimStart: 0,
      fxFlowTime: 0,
      fxLastPaintAt: 0,
      starLastPaintAt: 0,
      fxIntensity: 0,
      fxSpeed: 0,
      knobSlide,
      cachedTrackW: 240,
      cachedTrackH: 28,
      lastGlowOpacity: '',
      lastNebulaOpacity: '',
      lastStarsOpacity: '',
      lastEffText: '',
      sliderTheme: 'codex',
      hasOffFirst: false,
      riseTimer: 0,
      snapping: false,
      pendingCommit: null,
      listModelSig: '',
      starNodes,
      ticksLayer,
      tickEls: [],
      trailingSep,
      providerSig: '',
      providerPillEls: [],
      flat: [],
      providers: [],
      snapshot: null,
      activeModel: null,
      activeEffortInfo: { index: -1, level: null },
      efforts: [],
      effortsKey: '',
      activeRowBadge: null,
      currentVisibleModels: [],
      sliderVisible: false,
      lastAppliedIdx: -1,
      lastEnergyActive: null,
      lastMaxActive: null,
      lastStarRate: -1,
      animState: { x: 0, v: 0, target: 0, lastTs: 0 },
      t: (k) => k,
    }

    const nowMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now())

    const stopLoop = () => {
      if (dragRaf && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(dragRaf)
        dragRaf = 0
      }
      if (view.riseTimer) {
        clearTimeout(view.riseTimer)
        view.riseTimer = 0
      }
      view.animState.lastTs = 0
      view.fxLastPaintAt = 0
      view.starLastPaintAt = 0
      view.snapping = false
      effSection.removeAttribute('data-dragging')
      track.removeAttribute('data-dragging')
    }
    view.stopLoop = stopLoop

    const refreshTrackSize = () => {
      const prevW = view.cachedTrackW
      if (typeof track.getBoundingClientRect === 'function') {
        const r = track.getBoundingClientRect()
        if (r && r.width > 40) {
          view.cachedTrackW = Math.round(r.width)
          if (r.height > 10) view.cachedTrackH = Math.round(r.height)
          return view.cachedTrackW !== prevW
        }
      }
      if (track.clientWidth > 40) view.cachedTrackW = Math.round(track.clientWidth)
      if (track.clientHeight > 10) view.cachedTrackH = Math.round(track.clientHeight)
      return view.cachedTrackW !== prevW
    }

    view.syncTrackMetrics = () => {
      if (!view.sliderVisible || dragState) return
      if (refreshTrackSize()) {
        renderSliderFrame(view.animState.x, indexFromPct(view.animState.x))
        if (usesCanvasFxTheme(view.sliderTheme) && view.fxIntensity > 0) {
          paintCanvasFrame(view.animState.x, nowMs(), 0.004)
        }
      }
    }

    // Proven stable critically-damped params:
    // - MOTION_DRAG tracks pointer tightly with zero lag
    // - MOTION_SNAP glides smoothly into the nearest stop (~180-220ms) with zero overshoot or teleporting
    const MOTION_DRAG = { K: 42, A: 300, k: 42, amax: 220, vmax: 8.5, epsX: 0.001, epsV: 0.015 }
    const MOTION_SNAP = { K: 20, A: 120, k: 40, amax: 200, vmax: 6.0, epsX: 0.0012, epsV: 0.015 }

    const indexFromPct = (p) => {
      const n = view.efforts.length
      if (n <= 1) return 0
      return Math.max(0, Math.min(n - 1, Math.round(p * (n - 1))))
    }

    const syncStarPlaybackRates = (rate) => {
      if (Math.abs(rate - view.lastStarRate) < 0.02) return
      view.lastStarRate = rate
      for (let s = 0; s < view.starNodes.length; s += 1) {
        const entry = view.starNodes[s]
        if (!entry.anims && typeof entry.lane.getAnimations === 'function') {
          try {
            const listAnims = entry.lane.getAnimations()
            if (listAnims && listAnims.length > 0) entry.anims = listAnims
          } catch { /* ignore */ }
        }
        if (entry.anims) {
          for (let a = 0; a < entry.anims.length; a += 1) {
            try { entry.anims[a].playbackRate = rate } catch { /* ignore */ }
          }
        }
      }
    }

    const flushPendingCommit = () => {
      const pending = view.pendingCommit
      if (!pending) return
      view.pendingCommit = null
      const { providerId, modelId, effortId } = pending
      pendingEffortId = effortId
      pendingSetAt = Date.now()
      void submitSelection({
        provider: providerId,
        model: modelId,
        reasoningEffort: effortId,
      })
    }
    view.flushPendingCommit = flushPendingCommit

    // Pure GPU-composited opposing-translate3d reveal clip:
    // ZERO CSS `clip-path` mask reallocation, ZERO `backgroundSize` gradient repaint,
    // ZERO parent `--p` cascade, and ZERO Canvas2D redraw needed to move the fill edge!
    const applyKnobAndFillGeometry = (pct, isCanvasTheme, vis) => {
      const fw = Math.max(28, view.cachedTrackW || 240)
      const usable = Math.max(1, fw - 28)
      const knobX = pct * usable
      const filledPx = 14 + knobX
      const rightClipPx = Math.max(0, fw - filledPx)
      const clipStr = rightClipPx.toFixed(2)

      // 1. Direct GPU transforms ONLY (all 3 commit atomically on the compositor thread)
      knobSlide.style.transform = `translate3d(${knobX.toFixed(2)}px, 0, 0)`
      fill.style.transform = `translate3d(-${clipStr}px, 0, 0)`
      fillInner.style.transform = `translate3d(${clipStr}px, 0, 0)`

      const glowOp = (vis.energy * 0.92).toFixed(3)
      if (view.lastGlowOpacity !== glowOp) {
        view.lastGlowOpacity = glowOp
        glowHalo.style.opacity = glowOp
      }

      if (isCanvasTheme) {
        if (view.lastNebulaOpacity !== '0') {
          view.lastNebulaOpacity = '0'
          nebula.style.opacity = '0'
        }
        if (view.lastStarsOpacity !== '0') {
          view.lastStarsOpacity = '0'
          stars.style.opacity = '0'
        }
      } else {
        const nebOp = vis.energy.toFixed(3)
        if (view.lastNebulaOpacity !== nebOp) {
          view.lastNebulaOpacity = nebOp
          nebula.style.opacity = nebOp
        }
        const stOp = vis.starOpacity.toFixed(3)
        if (view.lastStarsOpacity !== stOp) {
          view.lastStarsOpacity = stOp
          stars.style.opacity = stOp
        }
      }
    }

    const paintCanvasFrame = (_pct, now, dtSec) => {
      if (!usesCanvasFxTheme(view.sliderTheme) || view.fxIntensity <= 0) return
      const cctx = view.fxCtx || (fxCanvas.getContext ? (view.fxCtx = fxCanvas.getContext('2d')) : null)
      if (!cctx) return

      const fw = Math.max(28, view.cachedTrackW || 240)
      const tH = Math.max(16, view.cachedTrackH || 28)
      // Cap DPR at 1.5 (cuts Skia raster fillrate by 44% on 2x displays while staying razor sharp on a 28px bar)
      const rawDpr = (win && win.devicePixelRatio) || (typeof window !== 'undefined' && window.devicePixelRatio) || 1
      const dpr = Math.max(1, Math.min(1.5, rawDpr))
      const bw = Math.max(1, Math.round(fw * dpr))
      const bh = Math.max(1, Math.round(tH * dpr))
      if (fxCanvas.width !== bw) fxCanvas.width = bw
      if (fxCanvas.height !== bh) fxCanvas.height = bh
      if (fxCanvas.style.width !== `${fw}px`) fxCanvas.style.width = `${fw}px`
      if (fxCanvas.style.height !== `${tH}px`) fxCanvas.style.height = `${tH}px`

      const sweepMs = sweepDurationForTheme(view.sliderTheme)
      const pr = Math.min(1, Math.max(0, (now - view.fxAnimStart) / sweepMs))
      view.fxFlowTime += dtSec * Math.max(0.18, view.fxSpeed)

      const dark = Boolean(doc.body && doc.body.hasAttribute && doc.body.hasAttribute('data-ds-dark-theme'))
      if (cctx.setTransform) cctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cctx.clearRect(0, 0, fw, tH)
      // Paint at FIXED full track width `fw` with ZERO Canvas2D clipping:
      // GPU opposing-translate3d on `.op-mp-fill` / `.op-mp-fill-inner` reveals the exact
      // `[0, filledPx]` span at locked 120fps independently of Canvas2D texture cadence!
      paintThemedSliderCanvas(view.sliderTheme, cctx, fw, tH, dark, pr, view.fxFlowTime, view.fxIntensity)
    }

    const renderSliderFrame = (pctFloat, shownIdx, frameNow = 0) => {
      const efforts = view.efforts
      if (efforts.length < 2) return
      const idx = Math.max(0, Math.min(efforts.length - 1, shownIdx))
      const level = efforts[idx]
      const isCanvasTheme = usesCanvasFxTheme(view.sliderTheme)
      const vis = computeSliderVisuals(pctFloat, level, {
        theme: view.sliderTheme,
        count: efforts.length,
        hasOffFirst: view.hasOffFirst,
      })

      applyKnobAndFillGeometry(vis.pct, isCanvasTheme, vis)

      const energyActive = vis.energy > 0
      if (energyActive !== view.lastEnergyActive) {
        view.lastEnergyActive = energyActive
        effSection.setAttribute('data-energy', energyActive ? '1' : '0')
        if (isCanvasTheme && energyActive) {
          view.fxAnimStart = frameNow || nowMs()
        }
      }

      if (isCanvasTheme) {
        const prevIntensity = view.fxIntensity
        view.fxIntensity = vis.fxIntensity
        view.fxSpeed = vis.fxSpeed
        if (vis.fxIntensity <= 0 && view.fxCtx) {
          try { view.fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height) } catch { /* ignore */ }
        } else if (prevIntensity <= 0 && vis.fxIntensity > 0) {
          // Force immediate first canvas paint when dragging out of Off tier
          view.fxLastPaintAt = 0
        }
      } else {
        // Default `codex` smooth per-star reveal opacity + glow scaling:
        // Throttle 22-star DOM style writes to ~30fps during active drag so thumb stays locked 120fps.
        const tsNow = frameNow || nowMs()
        if (!dragState || view.starLastPaintAt === 0 || (tsNow - view.starLastPaintAt) >= 34) {
          view.starLastPaintAt = tsNow
          const starAnchor = 1 / Math.max(1, efforts.length - 1)
          const starSpan = Math.max(1e-6, 1 - starAnchor)
          const starProgress = vis.energy <= 0
            ? 0
            : Math.max(0, Math.min(1, (vis.pct - starAnchor) / starSpan))
          const starGlow = 0.45 + 0.55 * starProgress
          const totalStars = view.starNodes.length
          for (let s = 0; s < totalStars; s += 1) {
            const entry = view.starNodes[s]
            if (starProgress <= 0) {
              if (entry.dot.style.opacity !== '0') entry.dot.style.opacity = '0'
            } else {
              const threshold = s / totalStars
              const reveal = Math.max(0, Math.min(1, (starProgress - threshold) / 0.22))
              const b = entry.baseB * starGlow
              entry.dot.style.opacity = (reveal * b).toFixed(3)
              entry.dot.style.transform = `scale(${b.toFixed(3)})`
            }
          }
          if (energyActive && !dragState) syncStarPlaybackRates(vis.speedRate)
        }
      }

      const isMax = !isOffEffortLevel(level) && efforts.length > 1 && idx === efforts.length - 1
      if (isMax !== view.lastMaxActive) {
        view.lastMaxActive = isMax
        effSection.setAttribute('data-max', isMax ? '1' : '0')
      }

      if (idx !== view.lastAppliedIdx) {
        const prevTxt = view.lastEffText || effValue.textContent || ''
        const nextTxt = String(level.name || level.id)
        view.lastAppliedIdx = idx
        view.lastEffText = nextTxt
        // Update persistent Text node data directly to avoid firing childList MutationObservers on document.body!
        if (view.effValueTextNode) {
          view.effValueTextNode.data = nextTxt
        } else {
          effValue.textContent = nextTxt
        }
        effValue.style.color = vis.textColor || ''
        if (!dragState && prevTxt && prevTxt !== nextTxt && effValue.classList && typeof effValue.classList.add === 'function' && store.get().motionLevel !== 'off') {
          effValue.classList.remove('is-rising')
          if (view.riseTimer) clearTimeout(view.riseTimer)
          effValue.classList.add('is-rising')
          view.riseTimer = setTimeout(() => {
            view.riseTimer = 0
            if (effValue.classList && typeof effValue.classList.remove === 'function') {
              effValue.classList.remove('is-rising')
            }
          }, 240)
        }
        track.setAttribute('aria-valuenow', String(idx))
        track.setAttribute('aria-valuetext', nextTxt)
        for (let k = 0; k < view.tickEls.length; k += 1) {
          const wantOn = k <= idx ? '1' : '0'
          if (view.tickEls[k].getAttribute('data-on') !== wantOn) {
            view.tickEls[k].setAttribute('data-on', wantOn)
          }
        }
        // Defer out-of-containment `.op-mp-list` badge text writes until drag settles
        if (!dragState && view.activeRowBadge) {
          if (isOffEffortLevel(level)) {
            view.activeRowBadge.textContent = ''
            view.activeRowBadge.style.display = 'none'
          } else {
            view.activeRowBadge.style.display = ''
            view.activeRowBadge.setAttribute('data-tier', resolveEffortTierKey(level, idx, efforts.length))
            view.activeRowBadge.textContent = nextTxt
          }
        }
      }
    }

    // SINGLE COMPOSITOR-DRIVEN LOOP:
    // - Active drag (`dragState.direct`): 1:1 direct GPU transform tracking with ZERO spring lag!
    // - Release snap / click jump: smooth critically-damped `MOTION_SNAP` spring (~180ms).
    // - Canvas2D procedural FX: decoupled from thumb edge (GPU opposing-translate handles 120fps
    //   reveal), so Canvas2D paints calmly at ~24fps during drag and ~30fps when calm!
    const stepLoop = (ts) => {
      dragRaf = 0
      if (disposed || activeMenu !== menu || !view.sliderVisible || doc.hidden) {
        view.animState.lastTs = 0
        return
      }
      const aState = view.animState
      const now = typeof ts === 'number' && Number.isFinite(ts) ? ts : nowMs()
      const dt = aState.lastTs > 0 ? Math.min(0.05, Math.max(0.001, (now - aState.lastTs) / 1000)) : 1 / 60
      aState.lastTs = now

      let settled = true

      if (dragState && dragState.direct) {
        // Direct 1:1 pointer tracking — ZERO velocity cap, ZERO rubber-band drag lag
        if (Math.abs(aState.target - aState.x) > 1e-5 || aState.v !== 0) {
          aState.x = aState.target
          aState.v = 0
          renderSliderFrame(aState.x, indexFromPct(aState.x), now)
        }
        settled = true
      } else {
        const p = dragState ? MOTION_DRAG : MOTION_SNAP
        const e = aState.target - aState.x
        const wasMoving = Math.abs(e) >= p.epsX || Math.abs(aState.v) >= p.epsV
        settled = !wasMoving

        if (wasMoving) {
          const vAbs = Math.min(p.vmax, Math.min(p.K * Math.abs(e), Math.sqrt(2 * p.A * Math.abs(e))))
          const vDes = e > 0 ? vAbs : (e < 0 ? -vAbs : 0)
          const acc = Math.max(-p.amax, Math.min(p.amax, p.k * (vDes - aState.v)))
          aState.v = Math.max(-p.vmax, Math.min(p.vmax, aState.v + acc * dt))

          if (e !== 0 && aState.v * e > 0 && Math.abs(aState.v * dt) >= Math.abs(e)) {
            aState.x = aState.target
            aState.v = 0
          } else {
            const xRaw = aState.x + aState.v * dt
            const xClamped = Math.max(0, Math.min(1, xRaw))
            if (xClamped !== xRaw && ((xClamped === 0 && aState.v < 0) || (xClamped === 1 && aState.v > 0))) {
              aState.v = 0
            }
            aState.x = xClamped
          }

          settled = Math.abs(aState.target - aState.x) < p.epsX && Math.abs(aState.v) < p.epsV
          if (settled) {
            aState.x = aState.target
            aState.v = 0
          }
          const liveIdx = settled ? indexFromPct(aState.target) : indexFromPct(aState.x)
          renderSliderFrame(aState.x, liveIdx, now)
        }
      }

      // Decoupled procedural Canvas2D texture cadence:
      // GPU opposing-translate3d already clips at locked 120fps, so Canvas2D never needs 120fps redraws!
      const isCanvasTheme = usesCanvasFxTheme(view.sliderTheme)
      const motionOff = store.get().motionLevel === 'off'
      const needCanvas = isCanvasTheme && view.fxIntensity > 0 && !motionOff
      if (needCanvas) {
        const canvasCadenceMs = dragState ? 42 : 33
        if (view.fxLastPaintAt === 0 || (now - view.fxLastPaintAt) >= canvasCadenceMs) {
          const paintDt = view.fxLastPaintAt > 0 ? Math.min(0.05, Math.max(0.008, (now - view.fxLastPaintAt) / 1000)) : dt
          view.fxLastPaintAt = now
          paintCanvasFrame(aState.x, now, paintDt)
        }
      }

      // Flush deferred DSH commit cleanly the exact frame the auto-snap spring lands!
      if (settled && !dragState && view.snapping) {
        view.snapping = false
        syncActiveRowBadge(indexFromPct(aState.target))
        if (view.pendingCommit) flushPendingCommit()
      }

      const keepRunning = Boolean(dragState) || !settled || needCanvas
      if (keepRunning && typeof requestAnimationFrame === 'function') {
        dragRaf = requestAnimationFrame(stepLoop)
      } else {
        aState.lastTs = 0
      }
    }

    const ensureLoop = () => {
      if (disposed || activeMenu !== menu || !view.sliderVisible || doc.hidden) return
      if (!dragRaf && typeof requestAnimationFrame === 'function') {
        view.animState.lastTs = 0
        dragRaf = requestAnimationFrame(stepLoop)
      }
    }

    const animateTo = (targetPct, immediate = false) => {
      const clamped = Math.max(0, Math.min(1, targetPct))
      const aState = view.animState
      aState.target = clamped
      if (immediate || typeof requestAnimationFrame !== 'function') {
        aState.x = clamped
        aState.v = 0
        renderSliderFrame(clamped, indexFromPct(clamped))
        if (usesCanvasFxTheme(view.sliderTheme) && view.fxIntensity > 0) {
          paintCanvasFrame(clamped, nowMs(), 0.016)
          if (store.get().motionLevel !== 'off') ensureLoop()
        }
        return
      }
      ensureLoop()
    }

    const syncActiveRowBadge = (idx) => {
      if (!view.activeRowBadge || !view.efforts.length) return
      const clampedIdx = Math.max(0, Math.min(view.efforts.length - 1, idx))
      const level = view.efforts[clampedIdx]
      if (!level) return
      if (isOffEffortLevel(level)) {
        view.activeRowBadge.textContent = ''
        view.activeRowBadge.style.display = 'none'
      } else {
        view.activeRowBadge.style.display = ''
        view.activeRowBadge.setAttribute('data-tier', resolveEffortTierKey(level, clampedIdx, view.efforts.length))
        view.activeRowBadge.textContent = String(level.name || level.id)
      }
    }

    const commitEffortIndex = (targetIdx, deferUntilSettled = false) => {
      const efforts = view.efforts
      if (efforts.length < 2 || !view.activeModel) return
      const clampedIdx = Math.max(0, Math.min(efforts.length - 1, targetIdx))
      const level = efforts[clampedIdx]
      if (!level) return
      const snappedPct = clampedIdx / (efforts.length - 1)
      const needsGlide = deferUntilSettled
        && typeof requestAnimationFrame === 'function'
        && Math.abs(view.animState.x - snappedPct) > 0.004

      view.pendingCommit = {
        providerId: view.activeModel.providerId,
        modelId: view.activeModel.modelId,
        effortId: level.id,
      }

      if (needsGlide) {
        // Let the auto-snap spring complete at 120fps with ZERO React/DOM interruption,
        // then flush `dirAccess.select()` on the exact landing frame (or immediately on menu close).
        view.snapping = true
        animateTo(snappedPct, false)
      } else {
        view.snapping = false
        syncActiveRowBadge(clampedIdx)
        animateTo(snappedPct, false)
        flushPendingCommit()
      }
    }

    // Window capture-phase drag listeners guarantee rock-solid 120fps tracking & release
    // even when pointer drifts outside the 28px track or Electron drops pointer capture.
    const dragHostWin = (win && typeof win.addEventListener === 'function')
      ? win
      : (typeof window !== 'undefined' && typeof window.addEventListener === 'function' ? window : null)
    let winDragListenersAttached = false

    const handleDragMove = (ev) => {
      if (!dragState || dragState.pointerId !== ev.pointerId) return
      if (!dragState.touch && typeof ev.buttons === 'number' && ev.buttons === 0) {
        finishDrag(ev)
        return
      }
      if (typeof ev.stopPropagation === 'function') ev.stopPropagation()
      dragState.clientX = ev.clientX
      if (!dragState.direct && Math.abs(ev.clientX - dragState.startClientX) >= 3) {
        dragState.direct = true
      }
      const p = Math.max(0, Math.min(1, (dragState.clientX - dragState.left - 14) / dragState.usable))
      dragState.lastIdx = indexFromPct(p)
      view.animState.target = p
      if (!dragRaf) ensureLoop()
    }

    const detachDragListeners = () => {
      if (!winDragListenersAttached || !dragHostWin) return
      winDragListenersAttached = false
      try {
        dragHostWin.removeEventListener('pointermove', handleDragMove, true)
        dragHostWin.removeEventListener('pointerup', finishDrag, true)
        dragHostWin.removeEventListener('pointercancel', finishDrag, true)
      } catch { /* ignore */ }
    }
    view.detachDragListeners = detachDragListeners

    const attachDragListeners = () => {
      if (winDragListenersAttached || !dragHostWin) return
      winDragListenersAttached = true
      try {
        dragHostWin.addEventListener('pointermove', handleDragMove, true)
        dragHostWin.addEventListener('pointerup', finishDrag, true)
        dragHostWin.addEventListener('pointercancel', finishDrag, true)
      } catch { /* ignore */ }
    }

    function finishDrag(ev) {
      if (!dragState) return
      if (ev && typeof ev.pointerId === 'number' && dragState.pointerId !== ev.pointerId) return
      if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation()
      const cx = ev && typeof ev.clientX === 'number' ? ev.clientX : dragState.clientX
      const p = Math.max(0, Math.min(1, (cx - dragState.left - 14) / dragState.usable))
      const finalIdx = indexFromPct(p)
      const pid = dragState.pointerId
      dragState = null
      detachDragListeners()
      effSection.removeAttribute('data-dragging')
      track.removeAttribute('data-dragging')
      view.starLastPaintAt = 0
      try { track.releasePointerCapture(pid) } catch { /* ignore */ }
      commitEffortIndex(finalIdx, true)
    }

    track.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return
      if (view.efforts.length < 2) return
      ev.preventDefault()
      ev.stopPropagation()
      // Cancel any in-flight deferred snap commit if user grabs the slider again
      view.snapping = false
      view.pendingCommit = null
      try { track.setPointerCapture(ev.pointerId) } catch { /* ignore */ }
      // Measure track rect ONCE on pointerdown — ZERO layout reads during drag or snap!
      const rect = track.getBoundingClientRect()
      if (rect && rect.width > 40) {
        view.cachedTrackW = Math.round(rect.width)
        if (rect.height > 10) view.cachedTrackH = Math.round(rect.height)
      }
      const usable = Math.max(1, (rect ? rect.width : view.cachedTrackW) - 28)
      const left = rect ? rect.left : 0
      const p = Math.max(0, Math.min(1, (ev.clientX - left - 14) / usable))
      const grabbedThumb = Math.abs(p - view.animState.x) * usable <= 18
      dragState = {
        pointerId: ev.pointerId,
        left,
        usable,
        startClientX: ev.clientX,
        clientX: ev.clientX,
        direct: grabbedThumb,
        lastIdx: indexFromPct(p),
        touch: ev.pointerType !== 'mouse',
      }
      effSection.setAttribute('data-dragging', '1')
      track.setAttribute('data-dragging', '1')
      attachDragListeners()
      if (grabbedThumb) {
        view.animState.x = p
        view.animState.v = 0
        view.animState.target = p
        renderSliderFrame(p, indexFromPct(p), nowMs())
        ensureLoop()
      } else {
        animateTo(p, false)
      }
    })

    // Prevent DSH 0.3.0 ModelSelect onBlur from closing the portaled menu when dragging the slider track
    track.addEventListener('mousedown', (ev) => {
      ev.preventDefault()
    })
    track.addEventListener('pointermove', (ev) => {
      if (!winDragListenersAttached) handleDragMove(ev)
    })
    track.addEventListener('pointerup', (ev) => {
      if (!winDragListenersAttached) finishDrag(ev)
    })
    track.addEventListener('pointercancel', (ev) => {
      if (!winDragListenersAttached) finishDrag(ev)
    })
    track.addEventListener('lostpointercapture', (ev) => {
      if (dragState && !winDragListenersAttached) finishDrag(ev)
    })
    track.addEventListener('click', (ev) => {
      ev.stopPropagation()
    })
    track.addEventListener('keydown', (ev) => {
      if (view.efforts.length < 2) return
      const curIdx = Number(track.getAttribute('aria-valuenow')) || 0
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') {
        ev.preventDefault()
        ev.stopPropagation()
        commitEffortIndex(curIdx + 1)
      } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') {
        ev.preventDefault()
        ev.stopPropagation()
        commitEffortIndex(curIdx - 1)
      } else if (ev.key === 'Home') {
        ev.preventDefault()
        ev.stopPropagation()
        commitEffortIndex(0)
      } else if (ev.key === 'End') {
        ev.preventDefault()
        ev.stopPropagation()
        commitEffortIndex(view.efforts.length - 1)
      }
    })

    view.syncProviderPills = () => {
      for (let i = 0; i < view.providerPillEls.length; i += 1) {
        const active = view.providerPillEls[i].id === activeProviderFilter
        view.providerPillEls[i].btn.setAttribute('aria-selected', active ? 'true' : 'false')
        view.providerPillEls[i].btn.setAttribute('data-active', active ? '1' : '0')
        // Keep provider tabs keyboard-navigable without adding every provider
        // to the page tab order.  This mirrors native tablist roving focus and
        // prevents Arrow navigation from falling through to the host menu.
        view.providerPillEls[i].btn.setAttribute('tabindex', active ? '0' : '-1')
      }
    }

    view.selectModelItem = (item) => {
      if (!item) return
      const isSelected = view.activeModel
        ? (item.providerId === view.activeModel.providerId && item.modelId === view.activeModel.modelId)
        : item.selected
      if (isSelected) return
      // Cancel any pending effort-only snap commit from the previous model
      view.snapping = false
      view.pendingCommit = null
      const nextEffortId = item.efforts.length > 0
        ? (
          (view.activeEffortInfo.level && item.efforts.some((e) => e.id === view.activeEffortInfo.level.id))
            ? view.activeEffortInfo.level.id
            : (item.defaultEffort || item.efforts[0].id)
        )
        : undefined
      const nextKey = `${item.providerId}\0${item.modelId}`
      pendingModelKey = nextKey
      pendingEffortId = nextEffortId || null
      pendingSetAt = Date.now()
      renderPanel(menu, view.snapshot, detectExternalEffortSlider(doc), true)
      const payload = {
        provider: item.providerId,
        model: item.modelId,
      }
      if (nextEffortId !== undefined) payload.reasoningEffort = nextEffortId
      void submitSelection(payload)
    }

    view.populateModelList = () => {
      const prevScroll = list.scrollTop || 0
      while (list.firstChild) list.removeChild(list.firstChild)
      view.activeRowBadge = null

      const visibleModels = filterModels(view.flat, activeProviderFilter, searchQuery)
      const arrangedModels = periodicMode ? periodicModelLayout(visibleModels) : visibleModels
      view.currentVisibleModels = arrangedModels

      if (!arrangedModels.length) {
        const empty = doc.createElement('div')
        empty.className = 'op-mp-empty'
        const emptyText = doc.createElement('div')
        emptyText.className = 'op-mp-empty-text'
        emptyText.textContent = view.t('mpSearchEmpty')
        empty.appendChild(emptyText)
        if (activeProviderFilter !== '__all__') {
          const allBtn = doc.createElement('button')
          allBtn.type = 'button'
          allBtn.className = 'op-mp-empty-action'
          allBtn.textContent = view.t('mpSearchShowAll')
          allBtn.addEventListener('click', (ev) => {
            ev.preventDefault()
            ev.stopPropagation()
            activeProviderFilter = '__all__'
            view.syncProviderPills()
            view.populateModelList()
          })
          empty.appendChild(allBtn)
        }
        list.appendChild(empty)
        // Search/provider filtering changes the panel's height; recompute the
        // popover clamp immediately instead of leaving the old anchor position.
        if (activeMenu === menu) scheduleReposition(menu, activeTrigger)
        return
      }

      const showGroupTags = activeProviderFilter === '__all__' && view.providers.length > 1
      let lastProvider = ''
      let groupCount = 0

      for (let i = 0; i < arrangedModels.length; i += 1) {
        const item = arrangedModels[i]
        if (showGroupTags && item.providerId !== lastProvider) {
          lastProvider = item.providerId
          const groupHdr = doc.createElement('div')
          groupHdr.className = groupCount === 0 ? 'op-mp-provider-tag is-first' : 'op-mp-provider-tag'
          groupHdr.textContent = item.providerName
          list.appendChild(groupHdr)
          groupCount += 1
        }

        const isSelected = view.activeModel
          ? (item.providerId === view.activeModel.providerId && item.modelId === view.activeModel.modelId)
          : item.selected

        const rowBtn = doc.createElement('button')
        rowBtn.type = 'button'
        rowBtn.className = 'op-mp-row'
        rowBtn.setAttribute('role', 'menuitemradio')
        rowBtn.setAttribute('aria-checked', isSelected ? 'true' : 'false')
        rowBtn.setAttribute('data-selected', isSelected ? 'true' : 'false')
        rowBtn.setAttribute('data-provider', item.providerId)
        rowBtn.setAttribute('data-model', item.modelId)

        const glyph = doc.createElement('span')
        glyph.className = 'op-mp-glyph op-mp-row-glyph'
        glyph.setAttribute('data-brand', item.brand)
        glyph.setAttribute('data-selected', isSelected ? 'true' : 'false')
        glyph.appendChild(createBrandSvgElement(doc, item.brand, 15))
        rowBtn.appendChild(glyph)

        const labelWrap = doc.createElement('span')
        labelWrap.className = 'op-mp-row-main'

        const nameSpan = doc.createElement('span')
        nameSpan.className = 'op-mp-row-name'
        nameSpan.textContent = item.modelName
        labelWrap.appendChild(nameSpan)

        if (isSelected && item.efforts.length > 0) {
          const badge = doc.createElement('span')
          badge.className = 'op-mp-row-effort'
          if (view.activeEffortInfo.level && !isOffEffortLevel(view.activeEffortInfo.level)) {
            const effTier = resolveEffortTierKey(
              view.activeEffortInfo.level,
              view.activeEffortInfo.index,
              item.efforts.length
            )
            badge.setAttribute('data-tier', effTier)
            badge.textContent = String(view.activeEffortInfo.level.name || view.activeEffortInfo.level.id)
          } else {
            badge.style.display = 'none'
          }
          labelWrap.appendChild(badge)
          view.activeRowBadge = badge
        }
        rowBtn.appendChild(labelWrap)

        if (isSelected) {
          const check = doc.createElement('span')
          check.className = 'op-mp-row-check'
          check.appendChild(createCheckSvgElement(doc))
          rowBtn.appendChild(check)
        }

        rowBtn.addEventListener('click', (ev) => {
          ev.preventDefault()
          ev.stopPropagation()
          view.selectModelItem(item)
        })

        list.appendChild(rowBtn)
      }

      if (prevScroll > 0) list.scrollTop = prevScroll
      // Keep the menu glued to the composer while the visible result count
      // changes, including live search input (not only directory snapshots).
      if (activeMenu === menu) scheduleReposition(menu, activeTrigger)
    }

    view.syncSliderInPlace = (activeModel, efforts, activeIdx, useExternalSlider) => {
      const show = !useExternalSlider && efforts.length >= 2
      const wasVisible = view.sliderVisible
      const prevTheme = view.sliderTheme
      const nextTheme = resolveSliderTheme(activeModel ? activeModel.brand : '')
      const nextIsCanvas = usesCanvasFxTheme(nextTheme)
      view.sliderVisible = show
      view.efforts = efforts
      view.sliderTheme = nextTheme
      view.hasOffFirst = efforts.length > 0 && isOffEffortLevel(efforts[0])

      if (!show) {
        divider.style.display = 'none'
        effSection.style.display = 'none'
        stopLoop()
        return
      }

      divider.style.display = ''
      effSection.style.display = ''
      effSection.setAttribute('data-theme', nextTheme)
      effSection.setAttribute('data-canvas-fx', nextIsCanvas ? '1' : '0')
      track.setAttribute('aria-valuemax', String(efforts.length - 1))
      if (!wasVisible) refreshTrackSize()

      // Trigger fresh theme sweep-in whenever switching brand themes
      if (nextIsCanvas && (prevTheme !== nextTheme || !wasVisible)) {
        view.fxAnimStart = nowMs()
        view.fxLastPaintAt = 0
        view.lastEnergyActive = null
      } else if (!nextIsCanvas && usesCanvasFxTheme(prevTheme)) {
        view.lastEnergyActive = null
        if (view.fxCtx) {
          try { view.fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height) } catch { /* ignore */ }
        }
      }

      // Rebuild tick dots ONLY when the effort list structure actually changes
      const nextEffortsKey = efforts.map((e) => `${e.id}:${e.name || ''}`).join('|')
      if (nextEffortsKey !== view.effortsKey) {
        view.effortsKey = nextEffortsKey
        while (ticksLayer.firstChild) ticksLayer.removeChild(ticksLayer.firstChild)
        view.tickEls = []
        for (let k = 0; k < efforts.length; k += 1) {
          const tick = doc.createElement('span')
          tick.className = 'op-mp-tick'
          const tickPct = efforts.length > 1 ? k / (efforts.length - 1) : 0
          tick.style.left = `calc(14px + ${tickPct} * (100% - 28px))`
          ticksLayer.appendChild(tick)
          view.tickEls.push(tick)
        }
        // Force fresh label/tick paint for the new model's effort names
        view.lastAppliedIdx = -1
      }

      const clampedIdx = activeIdx >= 0 ? Math.min(efforts.length - 1, activeIdx) : 0
      const targetPct = efforts.length > 1 ? clampedIdx / (efforts.length - 1) : 0
      // Smoothly glide when switching models/efforts while already visible; jump only on initial mount
      if (!wasVisible) {
        view.lastAppliedIdx = -1
        view.lastEnergyActive = null
        view.lastMaxActive = null
        animateTo(targetPct, true)
      } else {
        // Re-sync label/theme immediately even if new model shares the same slider position
        view.lastAppliedIdx = -1
        view.lastMaxActive = null
        if (Math.abs(view.animState.x - targetPct) < 0.0015 && Math.abs(view.animState.v) < 0.02) {
          animateTo(targetPct, true)
        } else {
          animateTo(targetPct, false)
        }
      }
    }

    searchInput.addEventListener('input', (ev) => {
      ev.stopPropagation()
      searchQuery = String(searchInput.value || '')
      searchClear.style.display = searchQuery ? '' : 'none'
      view.populateModelList()
    })

    bindPrismSearchKeys(searchInput, (ev) => {
      if (ev.key === 'Escape') {
        if (searchQuery) {
          ev.preventDefault()
          ev.stopPropagation()
          searchQuery = ''
          searchInput.value = ''
          searchClear.style.display = 'none'
          view.populateModelList()
        }
        return
      }
      ev.stopPropagation()
      if (ev.key === 'Enter' && view.currentVisibleModels.length > 0) {
        ev.preventDefault()
        view.selectModelItem(view.currentVisibleModels[0])
      } else if (ev.key === 'ArrowDown') {
        ev.preventDefault()
        const firstRow = list.querySelector ? list.querySelector('.op-mp-row') : null
        if (firstRow && typeof firstRow.focus === 'function') firstRow.focus()
      }
    })

    searchClear.addEventListener('click', (ev) => {
      ev.preventDefault()
      ev.stopPropagation()
      searchQuery = ''
      searchInput.value = ''
      searchClear.style.display = 'none'
      view.populateModelList()
      if (typeof searchInput.focus === 'function') searchInput.focus()
    })

    panelView = view
    return view
  }

  const renderPanel = (menu, snapshot, useExternalSlider, force = false) => {
    const cfg = store.get()
    reconcilePendingWithSnapshot(snapshot)
    const flat = normalizeFlatWithCache(snapshot)
    if (!flat.length) return

    const rosterKey = buildRosterKey(flat)
    const nextSig = buildRenderSignature(
      cfg,
      rosterKey,
      snapshot,
      useExternalSlider,
      pendingModelKey,
      pendingEffortId
    )
    if (!force && panelRoot && panelRoot.parentNode === menu && lastRenderSig === nextSig) {
      return
    }
    lastRenderSig = nextSig

    const view = ensurePanelView(menu)
    const { t } = createTranslator(cfg.language)
    const activeModel = getCurrentModelEntry(flat, snapshot)
    const activeEffortInfo = resolveActiveEffort(activeModel, snapshot)

    const providers = []
    const seenProviders = new Set()
    for (let i = 0; i < flat.length; i += 1) {
      const m = flat[i]
      if (!seenProviders.has(m.providerId)) {
        seenProviders.add(m.providerId)
        providers.push({ id: m.providerId, name: m.providerName })
      }
    }
    if (activeProviderFilter !== '__all__' && !seenProviders.has(activeProviderFilter)) {
      activeProviderFilter = '__all__'
    }

    view.t = t
    view.flat = flat
    view.providers = providers
    view.snapshot = snapshot
    view.activeModel = activeModel
    view.activeEffortInfo = activeEffortInfo

    // Sync localized labels in-place
    view.header.textContent = t('mpSectionModels')
    view.searchInput.setAttribute('placeholder', t('mpSearchPlaceholder'))
    view.searchInput.setAttribute('aria-label', t('mpSearchPlaceholder'))
    view.searchClear.setAttribute('aria-label', t('mpSearchClear'))
    view.periodicToggle.setAttribute('aria-label', t('mpPeriodicGrid'))
    view.list.setAttribute('aria-label', t('mpSectionModels'))
    view.list.setAttribute('data-periodic', periodicMode ? '1' : '0')
    view.periodicToggle.setAttribute('aria-pressed', periodicMode ? 'true' : 'false')
    view.effTitle.textContent = t('mpSectionEffort')
    view.track.setAttribute('aria-label', t('mpSectionEffort'))

    // Sync provider pills only when provider list or language changes
    const nextProvSig = JSON.stringify([cfg.language, providers])
    if (nextProvSig !== view.providerSig) {
      view.providerSig = nextProvSig
      while (view.tabs.firstChild) view.tabs.removeChild(view.tabs.firstChild)
      view.providerPillEls = []
      if (providers.length > 1) {
        view.tabs.style.display = ''
        const addTab = (id, label) => {
          const btn = doc.createElement('button')
          btn.type = 'button'
          btn.className = 'op-mp-provider-pill'
          btn.setAttribute('role', 'tab')
          btn.setAttribute('data-provider-tab', id)
          btn.textContent = label
          btn.addEventListener('click', (ev) => {
            ev.preventDefault()
            ev.stopPropagation()
            if (typeof btn.scrollIntoView === 'function') {
              try { btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' }) } catch { /* ignore */ }
            }
            if (activeProviderFilter === id) return
            activeProviderFilter = id
            writeModelProviderPreference(win?.localStorage, activeProviderFilter)
            view.syncProviderPills()
            view.populateModelList()
          })
          btn.addEventListener('keydown', (ev) => {
            const key = ev.key
            if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'Home' && key !== 'End') return
            ev.preventDefault()
            ev.stopPropagation()
            const current = view.providerPillEls.findIndex((entry) => entry.btn === btn)
            if (current < 0 || view.providerPillEls.length === 0) return
            let next = current
            if (key === 'Home') next = 0
            else if (key === 'End') next = view.providerPillEls.length - 1
            else {
              const delta = key === 'ArrowRight' ? 1 : -1
              next = (current + delta + view.providerPillEls.length) % view.providerPillEls.length
            }
            const target = view.providerPillEls[next]
            activeProviderFilter = target.id
            writeModelProviderPreference(win?.localStorage, activeProviderFilter)
            view.syncProviderPills()
            view.populateModelList()
            if (target.btn && typeof target.btn.focus === 'function') {
              try { target.btn.focus({ preventScroll: true }) } catch { target.btn.focus() }
            }
          })
          view.tabs.appendChild(btn)
          view.providerPillEls.push({ id, btn })
        }
        addTab('__all__', t('mpFilterAll'))
        for (let p = 0; p < providers.length; p += 1) {
          addTab(providers[p].id, providers[p].name)
        }
        view.syncProviderScrollEdges()
      } else {
        view.tabs.style.display = 'none'
      }
    }
    view.syncProviderPills()

    // Rebuild model list ONLY when model roster / active model / language changes
    // (effort-only changes update `activeRowBadge` directly with ZERO list DOM churn or reflow!)
    const nextListSig = JSON.stringify([cfg.language, activeModel?.providerId, activeModel?.modelId]) + rosterKey
    const listChanged = nextListSig !== view.listModelSig
    if (listChanged) {
      view.listModelSig = nextListSig
      view.populateModelList()
    }

    // Update effort slider in-place (NEVER destroys stars or interrupts spring glide!)
    const efforts = activeModel ? activeModel.efforts : []
    view.syncSliderInPlace(activeModel, efforts, activeEffortInfo.index, useExternalSlider)

    const siblings = menu.children || []
    let hasVisibleSibling = false
    for (let i = 0; i < siblings.length; i += 1) {
      const sib = siblings[i]
      if (sib === panelRoot) continue
      if (sib.getAttribute && (sib.getAttribute('data-op-mp-hidden') === '1' || sib.getAttribute('aria-hidden') === 'true')) continue
      hasVisibleSibling = true
      break
    }
    view.trailingSep.style.display = hasVisibleSibling ? '' : 'none'

    if (listChanged) {
      scheduleReposition(menu, activeTrigger)
    }
  }

  const scanMenu = () => {
    if (disposed) return
    // Zero main-thread scan overhead while user is actively dragging or auto-snapping the slider!
    if (activeMenu && isEnabled() && (dragState || (panelView && panelView.snapping))) {
      if (activeMenu.isConnected === false) detachMenu()
      return
    }
    const composer = findComposerFromAnchor(anchorEl)
    const snapshot = dirAccess.getSnapshot()

    try {
      syncTriggerDecoration(composer, snapshot)
    } catch { /* non-fatal */ }

    if (!isEnabled() || !composer) {
      nativeMenu = null
      detachMenu()
      return
    }

    let openSeat = null
    const seats = doc.querySelectorAll('button[aria-haspopup="menu"][aria-expanded="true"]')
    for (let i = 0; i < seats.length; i += 1) {
      if (composer.contains(seats[i])) {
        openSeat = seats[i]
        break
      }
    }
    if (!openSeat) {
      nativeMenu = null
      detachMenu()
      return
    }

    const menuId = openSeat.getAttribute('aria-controls')
    const menu = menuId ? doc.getElementById(menuId) : null
    if (!menu) {
      nativeMenu = null
      detachMenu()
      return
    }
    if (menu === nativeMenu) return
    nativeMenu = null

    const flat = flattenModelSnapshot(snapshot)
    // DSH opens the model list directly for an unset/removed model. Hiding
    // the already-focused native search can blur and dismiss the entire popup.
    // Also yield if a late directory resolves after the user started searching.
    const focused = doc.activeElement
    const editingNative = focused && menu.contains?.(focused) && !panelRoot?.contains(focused) &&
      focused.matches?.('input, [role="searchbox"]')
    const placeholder = /^(?:请?选择模型|(?:select|choose) (?:a )?model)(?:…|\.{3})?$/i
    const unassigned = placeholder.test((openSeat.textContent || '').trim()) ||
      placeholder.test((openSeat.getAttribute('aria-label') || '').trim())
    if (!flat.some(model => model.selected) || unassigned || editingNative) {
      yieldToNative(menu)
      if (!flat.length) dirAccess.load()
      return
    }

    const useExternalSlider = detectExternalEffortSlider(doc)
    const menuItems = menu.querySelectorAll('button[role="menuitem"]')

    if (activeMenu !== menu) {
      // Guard against duplicate bridge instances fighting over the same open menu
      if (menu.getAttribute('data-op-mp-enhanced') === '1') return
      // Never hijack DSH 0.3.0+ plugin `pane.kind === 'detail'` panes
      if (isPluginDetailPane(menu)) {
        detachMenu()
        return
      }
      let isModelPickerMenu = isDirectModelListPane(menu)
      if (!isModelPickerMenu) {
        for (let i = 0; i < menuItems.length; i += 1) {
          const lbl = firstSpanText(menuItems[i])
          if (isKnownLabel(lbl, MODEL_ROW_LABELS) || isKnownLabel(lbl, EFFORT_ROW_LABELS)) {
            isModelPickerMenu = true
            break
          }
        }
      }
      if (!isModelPickerMenu) {
        detachMenu()
        return
      }

      detachMenu()
      activeMenu = menu
      activeTrigger = openSeat
      setMenuOpenFlag(true)
      savedMenuStyle = menu.style
        ? {
          top: menu.style.top || '',
          bottom: menu.style.bottom || '',
          maxHeight: menu.style.maxHeight || '',
        }
        : null
      menu.setAttribute('data-op-mp-enhanced', '1')
      hideNativeMenuRows(menu, useExternalSlider)
      dirAccess.load()
    } else {
      // If user clicked a plugin option row that drilled into a `pane.kind === 'detail'` pane,
      // yield immediately so the plugin's detail pane renders cleanly without obstruction!
      if (isPluginDetailPane(menu)) {
        detachMenu()
        return
      }
      activeTrigger = openSeat
      // Re-hide any native `模型` / `推理等级` rows DSH may re-mount on model switch!
      hideNativeMenuRows(menu, useExternalSlider)
    }

    if (!dragState && !(panelView && panelView.snapping)) {
      renderPanel(menu, snapshot, useExternalSlider, false)
      // Fail open if the host hides/detaches our mounted view after a portal
      // transition; never leave DSH with a blank model menu.
      if (panelRoot && panelRoot.getAttribute?.('aria-hidden') === 'true'
        && !modelPanelIsUsable(panelRoot, panelView?.list, win)) {
        yieldToNative(menu)
      }
    }
  }

  const scan = () => {
    try {
      scanMenu()
    } catch {
      // Menu construction can fail after native rows were hidden. Restore
      // their display, the host's original placement and the open-state flag.
      if (activeMenu) yieldToNative(activeMenu)
    }
  }

  const scheduleScan = () => {
    if (disposed || scanRaf) return
    if (typeof requestAnimationFrame === 'function') {
      scanRaf = requestAnimationFrame(() => {
        scanRaf = 0
        scan()
      })
    } else {
      scan()
    }
  }

  const unsubStore = store.subscribe(() => scheduleScan())
  const unsubDir = dirAccess.subscribe(() => scheduleScan())

  const isRelevantMenuNode = (node) => {
    if (!node || node.nodeType !== 1) return false
    const role = typeof node.getAttribute === 'function' ? node.getAttribute('role') : null
    if (role === 'menu' || role === 'group' || role === 'menuitem' || role === 'menuitemradio') return true
    if (typeof node.querySelector === 'function' && node.querySelector('[role="menu"], [role="group"]')) return true
    return false
  }

  if (typeof MutationObserver === 'function' && doc && doc.body) {
    observer = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i += 1) {
        const m = mutations[i]
        if (panelRoot && m.target && panelRoot.contains(m.target)) continue
        if (m.type === 'attributes') {
          scheduleScan()
          return
        }
        if (m.type === 'childList') {
          if (activeMenu && (m.target === activeMenu || !activeMenu.isConnected)) {
            scheduleScan()
            return
          }
          for (let j = 0; j < m.addedNodes.length; j += 1) {
            if (isRelevantMenuNode(m.addedNodes[j])) {
              scheduleScan()
              return
            }
          }
          for (let j = 0; j < m.removedNodes.length; j += 1) {
            if (isRelevantMenuNode(m.removedNodes[j])) {
              scheduleScan()
              return
            }
          }
        }
      }
    })
    observer.observe(doc.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-expanded', 'aria-controls'],
    })
  }

  scheduleScan()

  return {
    scan,
    dispose() {
      disposed = true
      if (scanRaf && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(scanRaf)
        scanRaf = 0
      }
      if (dragRaf && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(dragRaf)
        dragRaf = 0
      }
      try { unsubStore() } catch { /* ignore */ }
      try { unsubDir() } catch { /* ignore */ }
      if (observer) {
        try { observer.disconnect() } catch { /* ignore */ }
        observer = null
      }
      nativeMenu = null
      detachMenu()
      restoreTrigger()
    },
  }
}

function attachModelPickerController(ctx, React, store) {
  if (!React || typeof React.createElement !== 'function') return () => {}
  const h = React.createElement
  let mounted = false
  let disposed = false
  const disposers = []

  function registerWithScope(scope) {
    if (mounted || disposed) return true
    let slots = null
    let modelDirs = null
    try {
      slots = scope && scope.slots
      modelDirs = scope && scope.modelDirectories
    } catch {
      slots = null
      modelDirs = null
    }
    if (!slots || typeof slots.inject !== 'function' || typeof slots.register !== 'function') return false
    if (!modelDirs || typeof modelDirs.directoryFor !== 'function') return false

    mounted = true

    function ModelPickerAnchor(props) {
      const anchorRef = React.useRef(null)
      const sessionId = props && props.sessionId
      React.useEffect(() => {
        if (!sessionId || !anchorRef.current || typeof document === 'undefined') return undefined
        const dirAccess = createDirectoryAccess(scope, sessionId)
        const bridge = createSessionModelPickerBridge({
          doc: document,
          win: typeof window !== 'undefined' ? window : null,
          anchorEl: anchorRef.current,
          store,
          dirAccess,
        })
        return () => {
          bridge.dispose()
          dirAccess.dispose()
        }
      }, [sessionId])

      return h('span', {
        ref: anchorRef,
        hidden: true,
        'aria-hidden': 'true',
        'data-op-mp-anchor': '1',
      })
    }

    try {
      const disposeSlot = slots.inject('conversation.input.right', () => slots.register({
        name: 'conversation.input.right',
        id: 'dsh-prism-model-picker',
        order: 38,
        label: () => createTranslator(store.get().language).t('mpSlotLabel'),
        inject: (sessionId) => ({ sessionId }),
      }, ModelPickerAnchor))
      if (typeof disposeSlot === 'function') disposers.push(disposeSlot)
      return true
    } catch {
      mounted = false
      return false
    }
  }

  try {
    if (!registerWithScope(ctx) && ctx && typeof ctx.inject === 'function') {
      const disposeInject = ctx.inject(['slots', 'modelDirectories'], (child) => {
        try { registerWithScope(child) } catch { /* fail-open */ }
      })
      if (typeof disposeInject === 'function') disposers.push(disposeInject)
    }
  } catch {
    // Non-fatal: fail-open, stock DSH model menu remains intact.
  }

  return () => {
    disposed = true
    while (disposers.length > 0) {
      const fn = disposers.pop()
      try { if (typeof fn === 'function') fn() } catch { /* ignore */ }
    }
  }
}

    // === src/client/features/native-artifacts.js ===
// Validate before comparing. Do not collapse UNC, dot segments or a POSIX backslash
// into a different file. Windows drive paths alone get case-insensitive matching.
function localPath(value, directory = false) {
  const path = explicitPrismPath(value)
  if (!path) return ''
  const windows = path[0] !== '/'
  const normalized = windows ? path.replace(/\\/g, '/') : path
  const rest = normalized.slice(windows ? 3 : 1)
  if (directory && !rest) return normalized
  const parts = (directory ? rest.replace(/\/$/, '') : rest).split('/')
  if (parts.some(s => !s || s === '.' || s === '..' || s.includes('\\') ||
    (windows && (/[<>:"|?*]/.test(s) || /[. ]$/.test(s))))) return ''
  return normalized.replace(/\/$/, '')
}

function nativeRelativePath(root, target) {
  const base = localPath(root, true)
  const file = localPath(target)
  if (!base || !file) return ''
  const prefix = base.endsWith('/') ? base : base + '/'
  const head = file.slice(0, prefix.length)
  const matches = base.startsWith('/') ? head === prefix : head.toLowerCase() === prefix.toLowerCase()
  return matches ? file.slice(prefix.length) : ''
}

function nativeSessionScope(getService, sessionId) {
  const scope = { sessionId }
  try {
    const row = getService('sessions')?.list?.getSnapshot?.()?.byId?.[sessionId]
    if (localPath(row?.cwd, true)) scope.cwd = row.cwd
  } catch { /* the host may still be hydrating */ }
  return scope
}

// Modern DSH openTabs has a resource address, not necessarily a filePath.
// Only accept its session-scoped file grammar; never parse a title or opaque id.
function nativeTabPath(tab, scope) {
  const sessionId = scope?.sessionId === undefined || scope?.sessionId === null ? '' : String(scope.sessionId)
  if (!sessionId || tab?.sessionId === undefined || tab?.sessionId === null || String(tab.sessionId) !== sessionId) return ''
  const match = /^dsh-resource:\/\/file\/session\/([^/?#]+)\/([^?#]+)$/.exec(tab.contentId || '')
  if (!match) return String(tab.contentId || '').startsWith('dsh-resource://file/') ? '' : explicitPrismPath(tab.filePath)
  try {
    if (decodeURIComponent(match[1]) !== sessionId) return ''
    const segments = match[2].split('/').map(decodeURIComponent)
    if (segments.some(s => /[\\/]/.test(s))) return ''
    const path = segments.join('/')
    if (explicitPrismPath(path)) return localPath(path)
    const base = localPath(scope.cwd, true)
    if (!base || path.startsWith('/') || /^[A-Za-z]:/.test(path)) return ''
    return localPath(base.replace(/\/$/, '') + '/' + path)
  } catch { return '' }
}

// cwd can be a subdirectory OR contain several repositories. Select by the
// longest containing *reported* root; never pass cwd as a linked worktree.
function nativeRepoFor(status, file) {
  if (status?.isRepo !== true || !localPath(status.root, true)) return ''
  let chosen = '', longest = 0
  for (const root of [status.root, ...(Array.isArray(status.repositories) ? status.repositories : [])]) {
    const length = localPath(root, true).length
    if (length > longest && nativeRelativePath(root, file)) {
      chosen = root
      longest = length
    }
  }
  return chosen
}

function nativeDiffRef(status, file) {
  const root = nativeRepoFor(status, file)
  if (!root || root !== status.root || !Array.isArray(status.entries)) return null
  const relative = nativeRelativePath(root, file)
  const entry = status.entries.find(e => e?.path === relative)
  const xy = entry?.xy
  if (typeof xy !== 'string' || !/^(?:\?\?|[ MADRCUT]{2})$/.test(xy) || xy === '  ') return null
  return {kind:'worktree', path:entry.path, staged:xy[1] === ' ', repoRoot:root,
    ...(xy === '??' ? {untracked:true} : {})}
}

async function nativeGitStatus(bs, scope, signal) {
  // Use the host's own base (including dsh-app: and reverse-proxy prefixes).
  const url = new URL(bs.hostRouteUrl('sidebar/api/git.status'))
  if (url.protocol !== location.protocol || url.host !== location.host) throw new Error('Unexpected sidebar origin')
  const response = await fetch(url.href, {
    method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(scope), signal, redirect:'error',
  })
  const result = await response.json()
  if (!response.ok || result?.ok !== true) throw new Error('Git status unavailable')
  return result.value
}

function nativeEnabled(bs, tab, method, ...features) {
  try {
    return typeof bs?.[method] === 'function' && (!bs.features || features.every(f => bs.features.includes(f))) &&
      (tab !== 'diff' || typeof bs.hostRouteUrl === 'function') &&
      (!bs.getTab || !!bs.getTab(tab)) && (!bs.isTabEnabled || bs.isTabEnabled(tab))
  } catch { return false }
}

function nativeArtifactActions(getService, art, session) {
  if (!session || !localPath(art.path)) return {}
  const bs = getService('betterSidebar')
  if (!bs) return {}
  const scope = nativeSessionScope(getService, session)
  const actions = {}
  if (nativeEnabled(bs, 'editor', 'openFile', 'openFile')) {
    actions.openNativePreview = () => bs.openFile(scope, art.path)
  }
  const canDiff = service => nativeEnabled(service, 'diff', 'openTab', 'targetedOpen', 'hostRouteUrl')
  if (nativeRelativePath(scope.cwd, art.path) && canDiff(bs)) {
    actions.openNativeDiff = async (signal, current) => {
      const valid = () => !signal.aborted && current() && nativeSessionScope(getService, session).cwd === scope.cwd
      let status = await nativeGitStatus(bs, scope, signal)
      if (!valid()) return 'artifactStale'
      const root = nativeRepoFor(status, art.path)
      if (!root) return 'nativeNoChange'
      if (root !== status.root) {
        status = await nativeGitStatus(bs, {...scope, repoRoot:root}, signal)
        if (!valid()) return 'artifactStale'
      }
      const diff = nativeDiffRef(status, art.path)
      if (!diff || diff.repoRoot !== root) return 'nativeNoChange'
      const sidebar = getService('betterSidebar')
      if (!canDiff(sidebar)) return 'nativeOpenFailed'
      // The native diff descriptor deduplicates by id, not title.
      const id = 'diff:w:' + encodeURIComponent(root) + (diff.staged ? ':s:' : ':u:') + diff.path
      sidebar.openTab({type:'diff', id, title:diff.path.split('/').pop(), diff}, scope)
    }
  }
  return actions
}

    // === src/client/features/non-git-diff.js ===
/**
 * Guarded non-Git inline Diff for DSH.
 *
 * DSH can expose a read-only `getCodeActionDiff` language-service method for
 * edits that are not present in a Git worktree.  This adapter deliberately
 * does not read files, call fetch, or guess a path: it only adds an affordance
 * when a host bridge and an exact cascade/step identity are already present in
 * the rendered diff row.
 */

const DIFF_MARKER_SELECTOR = [
  '[data-testid="diff-line-count"]',
  '[data-ag-diff-chip="1"]',
  '[data-ag-diff-uri]',
  '[data-code-action-diff]',
].join(', ')
const OWN_BUTTON = 'data-dsh-prism-inline-diff-button'
const OWN_PANEL = 'data-dsh-prism-inline-diff-panel'

function diffPreviewTone(result = {}) {
  const additions = Number(result?.additions) || 0
  const deletions = Number(result?.deletions) || 0
  if (additions === 0 && deletions === 0) return 'neutral'
  if (additions > 0 && deletions > 0) return 'mixed'
  return additions > 0 ? 'additions' : 'deletions'
}
const MAX_BYTES = 196_608
const MAX_LINES = 1_200
const MAX_LINE_CHARS = 240

const SENSITIVE_PATH_RE = /(?:^|[\\/])(?:\.env(?:\.[^\\/]*)?|id_(?:rsa|ed25519|dsa|ecdsa)(?:\.pub)?|credentials(?:\.json)?|secrets?(?:\.(?:json|ya?ml|toml|env))?|\.npmrc|\.netrc|\.pypirc|state\.vscdb(?:-wal|-shm)?)(?:$|[\\/])|\.(?:pem|key|p12|pfx|jks|keystore)$|(?:^|[\\/])\.(?:ssh|aws|kube|gnupg)(?:[\\/]|$)|[\\/]conversations[\\/][^\\/]+\.db(?:-wal|-shm)?$/i

function ngdStr(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function ngdAttr(node, names) {
  if (!node || typeof node.getAttribute !== 'function') return ''
  for (const name of names) {
    const value = ngdStr(node.getAttribute(name))
    if (value) return value
  }
  return ''
}

function numberAttr(node, names) {
  const value = ngdAttr(node, names)
  if (!value || !/^-?\d+$/.test(value)) return null
  const number = Number(value)
  return Number.isSafeInteger(number) && number >= 0 ? number : null
}

function isSensitiveDiffPath(raw) {
  let value = ngdStr(raw)
  if (!value) return false
  try { value = decodeURIComponent(value) } catch { /* keep the raw value */ }
  value = value.replace(/^file:\/\//i, '')
  if (/^\/[A-Za-z]:/.test(value)) value = value.slice(1)
  if (/^\\\\/.test(value) || /(?:^|[\\/])\.\.(?:[\\/]|$)/.test(value)) return true
  return SENSITIVE_PATH_RE.test(value)
}

function parentNodes(node, limit = 14) {
  const out = []
  let current = node
  for (let i = 0; current && i < limit; i++, current = current.parentElement) out.push(current)
  return out
}

function extractNonGitDiffPayload(badge, row, win = globalThis) {
  const nodes = [...new Set([...parentNodes(badge), ...parentNodes(row)])]
  let cascadeId = ''
  let stepIndex = null
  let uri = ''
  let fileName = ''
  let workspaceRoot = ''
  let sessionId = ''
  const bridges = [win?.__agPrismHostLsBridge, win?.__dshPrismHostLsBridge, win?.__dshHostLsBridge].filter(Boolean)
  for (const bridge of bridges) {
    if (typeof bridge.readStepMeta !== 'function') continue
    try {
      const meta = bridge.readStepMeta(badge) || bridge.readStepMeta(row)
      if (meta && typeof meta === 'object') {
        cascadeId = ngdStr(meta.cascadeId || meta.conversationId)
        if (Number.isSafeInteger(Number(meta.stepIndex)) && Number(meta.stepIndex) >= 0) stepIndex = Number(meta.stepIndex)
        uri = ngdStr(meta.uri || meta.filePath || meta.path)
        workspaceRoot = ngdStr(meta.workspaceRoot || meta.cwd)
        sessionId = ngdStr(meta.sessionId || meta.conversationId)
      }
    } catch { /* host metadata is optional */ }
    if (cascadeId && stepIndex !== null) break
  }
  for (const node of nodes) {
    cascadeId ||= ngdAttr(node, ['data-cascade-id', 'data-cascade', 'data-conversation-id'])
    if (stepIndex === null) stepIndex = numberAttr(node, ['data-step-index', 'data-step', 'data-cascade-step'])
    uri ||= ngdAttr(node, ['data-ag-diff-uri', 'data-file-path', 'data-uri', 'data-path', 'data-file'])
    workspaceRoot ||= ngdAttr(node, ['data-workspace-root', 'data-cwd'])
    sessionId ||= ngdAttr(node, ['data-session-id', 'data-cascade-session', 'data-conversation-id'])
    fileName ||= ngdAttr(node, ['data-file-name', 'data-filename'])
  }
  if (!fileName && uri) fileName = uri.split(/[\\/]/).pop() || ''
  return { cascadeId, stepIndex, uri, fileName, workspaceRoot, sessionId }
}

function lineObject(value) {
  if (typeof value === 'string') return { kind: 'context', text: value.slice(0, MAX_LINE_CHARS), oldLine: null, newLine: null }
  if (!value || typeof value !== 'object') return null
  const rawKind = String(value.kind || value.type || value.sign || '').toLowerCase()
  const text = String(value.text ?? value.content ?? value.value ?? value.line ?? '')
  if (!text && !rawKind) return null
  const kind = rawKind === 'add' || rawKind === '+' || rawKind === 'addition' ? 'add'
    : rawKind === 'del' || rawKind === '-' || rawKind === 'deletion' || rawKind === 'remove' ? 'del'
      : rawKind === 'meta' || rawKind === 'hunk' || rawKind === '@@' ? 'meta' : 'context'
  const oldLine = Number.isSafeInteger(Number(value.oldLine ?? value.oldLineNumber)) ? Number(value.oldLine ?? value.oldLineNumber) : null
  const newLine = Number.isSafeInteger(Number(value.newLine ?? value.newLineNumber ?? value.lineNumber)) ? Number(value.newLine ?? value.newLineNumber ?? value.lineNumber) : null
  return { kind, text: text.slice(0, MAX_LINE_CHARS), oldLine, newLine }
}

function parseUnified(text) {
  const source = String(text).slice(0, MAX_BYTES)
  const lines = source.split(/\r?\n/).slice(0, MAX_LINES)
  let isNewFile = false
  let oldLine = null
  let newLine = null
  const result = []
  for (const line of lines) {
    if (line === '--- /dev/null' || line.startsWith('--- /dev/null\t')) isNewFile = true
    if (line === '+++ /dev/null' || line.startsWith('+++ /dev/null\t')) isNewFile = false
    const hunk = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line)
    if (hunk) {
      oldLine = Number(hunk[1]); newLine = Number(hunk[3])
      result.push({ kind: 'meta', text: line.slice(0, MAX_LINE_CHARS), oldLine: null, newLine: null })
    } else if (line.startsWith('+++ ') || line.startsWith('--- ') || line.startsWith('diff ') || line.startsWith('index ')) {
      result.push({ kind: 'meta', text: line.slice(0, MAX_LINE_CHARS), oldLine: null, newLine: null })
    } else if (line.startsWith('+')) {
      result.push({ kind: 'add', text: line.slice(1, MAX_LINE_CHARS + 1), oldLine: null, newLine })
      if (newLine !== null) newLine++
    } else if (line.startsWith('-')) {
      result.push({ kind: 'del', text: line.slice(1, MAX_LINE_CHARS + 1), oldLine, newLine: null })
      if (oldLine !== null) oldLine++
    } else {
      result.push({ kind: 'context', text: line.startsWith(' ') ? line.slice(1, MAX_LINE_CHARS + 1) : line.slice(0, MAX_LINE_CHARS), oldLine, newLine })
      if (oldLine !== null) oldLine++
      if (newLine !== null) newLine++
    }
  }
  return { lines: result, isNewFile }
}

function findRawDiff(raw) {
  if (typeof raw === 'string') return raw
  if (!raw || typeof raw !== 'object') return ''
  for (const key of ['unifiedDiff', 'unified_diff', 'patch', 'diffText', 'rawDiff', 'gitDiff', 'codeDiff', 'diff', 'text', 'content', 'value']) {
    if (typeof raw[key] === 'string' && raw[key].trim()) return raw[key]
  }
  if (raw.result && raw.result !== raw) return findRawDiff(raw.result)
  if (raw.value && raw.value !== raw) return findRawDiff(raw.value)
  return ''
}

function unwrapDiffPayload(raw) {
  let value = raw
  for (let i = 0; i < 4 && value && typeof value === 'object'; i++) {
    if (value.ok === false) return null
    if (Array.isArray(value.lines) || Array.isArray(value.structuredLines) || typeof value.diff === 'string' || typeof value.unifiedDiff === 'string') return value
    const next = value.value ?? value.result ?? value.data ?? value.payload ?? (value.diff && typeof value.diff === 'object' ? value.diff : null)
    if (!next || next === value) break
    value = next
  }
  return value
}

function normalizeNonGitDiffResponse(raw) {
  if (raw && typeof raw === 'object' && raw.ok === false) return null
  const payload = unwrapDiffPayload(raw)
  if (!payload) return null
  const text = findRawDiff(payload)
  let lines = []
  let isNewFile = Boolean(payload?.isNewFile === true || payload?.isCreated === true || payload?.mode === 'new-file')
  if (text) {
    const parsed = parseUnified(text)
    lines = parsed.lines
    isNewFile ||= parsed.isNewFile
  } else {
    const source = Array.isArray(payload?.lines) ? payload.lines : Array.isArray(payload?.structuredLines) ? payload.structuredLines : []
    lines = source.slice(0, MAX_LINES).map(lineObject).filter(Boolean)
  }
  if (!lines.length) return null
  const additions = Number.isFinite(Number(payload?.additions)) ? Number(payload.additions) : lines.filter(line => line.kind === 'add').length
  const deletions = Number.isFinite(Number(payload?.deletions)) ? Number(payload.deletions) : lines.filter(line => line.kind === 'del').length
  return {
    lines,
    additions: Math.max(0, Math.trunc(additions)),
    deletions: Math.max(0, Math.trunc(deletions)),
    isNewFile: Boolean(isNewFile || (additions > 0 && deletions === 0)),
    totalLines: Number.isFinite(Number(payload?.totalLines)) ? Number(payload.totalLines) : lines.length,
    truncated: lines.length >= MAX_LINES || String(text).length > MAX_BYTES,
    fileName: ngdStr(payload?.fileName),
    mode: ngdStr(payload?.mode) || 'ls-step-diff',
  }
}

function ngdGetService(get, name) {
  try { return typeof get === 'function' ? get(name) : undefined } catch { return undefined }
}

function findNonGitDiffProvider(get, win = globalThis) {
  for (const name of ['languageServer', 'languageService', 'ls', 'codeActions', 'codeAction']) {
    const service = ngdGetService(get, name)
    if (typeof service?.getCodeActionDiff === 'function') return { kind: 'service', target: service }
    if (typeof service?.callLs === 'function') return { kind: 'bridge', target: service }
  }
  for (const bridge of [win?.__agPrismHostLsBridge, win?.__dshPrismHostLsBridge, win?.__dshHostLsBridge]) {
    if (typeof bridge?.getCodeActionDiff === 'function') return { kind: 'service', target: bridge }
    if (typeof bridge?.callLs === 'function') return { kind: 'bridge', target: bridge }
  }
  return null
}

async function callNonGitDiff(provider, payload) {
  if (!provider || !payload?.cascadeId || !Number.isSafeInteger(payload.stepIndex)) throw new Error('inlineDiffUnavailable')
  if (payload.uri && isSensitiveDiffPath(payload.uri)) throw new Error('inlineDiffSensitive')
  const request = { cascadeId: String(payload.cascadeId), stepIndex: payload.stepIndex }
  const raw = provider.kind === 'bridge'
    ? await provider.target.callLs('getCodeActionDiff', request)
    : await provider.target.getCodeActionDiff(request)
  const result = normalizeNonGitDiffResponse(raw)
  if (!result) throw new Error('inlineDiffEmpty')
  if (!result.fileName) result.fileName = payload.fileName || ''
  return result
}

function localPreviewPath(raw) {
  let value = ngdStr(raw).replace(/^file:\/\//i, '')
  if (/^\/[A-Za-z]:/.test(value)) value = value.slice(1)
  return /^(?:[A-Za-z]:[\\/]|\/(?!\/))/.test(value) ? value : ''
}

function findNonGitNativePreview(get) {
  const sidebar = ngdGetService(get, 'betterSidebar')
  return typeof sidebar?.openFile === 'function' ? { kind: 'betterSidebar', target: sidebar } : null
}

function openNonGitNativePreview(provider, payload) {
  const path = localPreviewPath(payload?.uri)
  if (!provider || !path || !payload?.sessionId || isSensitiveDiffPath(path)) throw new Error('inlineDiffNativeUnavailable')
  const scope = { sessionId: String(payload.sessionId) }
  if (payload.workspaceRoot && !isSensitiveDiffPath(payload.workspaceRoot)) scope.cwd = payload.workspaceRoot
  provider.target.openFile(scope, path)
  return true
}

function removeOwned(root, attrName) {
  try { for (const node of root.querySelectorAll?.(`[${attrName}="1"]`) || []) node.remove() } catch { /* optional DOM */ }
}

function createNonGitDiffController(ctx, store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  const win = options.window || (typeof window !== 'undefined' ? window : globalThis)
  const get = name => {
    try { return ctx && typeof ctx.get === 'function' ? ctx.get(name) : ctx?.[name] } catch { return undefined }
  }
  if (!doc?.querySelectorAll || !doc?.createElement) return { dispose() {}, scan() {}, getDebugState: () => ({ destroyed: false, mountedButtons: 0, openPanels: 0 }) }
  let destroyed = false
  let timer = null
  let observer = null
  const listeners = new Set()

  const translate = () => createTranslator(store?.get?.().language || 'auto').t
  const cleanup = () => {
    removeOwned(doc, OWN_BUTTON)
    removeOwned(doc, OWN_PANEL)
  }
  const showPanel = (row, payload, result, button) => {
    const old = row.querySelector?.(`[${OWN_PANEL}="1"]`)
    if (old) old.remove()
    const previousFocus = doc.activeElement
    const panel = doc.createElement('section')
    panel.className = 'op-inline-diff-panel'
    panel.setAttribute(OWN_PANEL, '1')
  panel.dataset.diffTone = diffPreviewTone(result)
    const head = doc.createElement('div')
    head.className = 'op-inline-diff-head'
    const title = doc.createElement('strong')
    title.textContent = result.fileName || payload.fileName || translate()('inlineDiffTitle')
    const stats = doc.createElement('span')
    stats.className = 'op-inline-diff-stats'
    stats.textContent = `+${result.additions} / -${result.deletions}`
    const copy = doc.createElement('button')
    copy.type = 'button'
    copy.className = 'op-inline-diff-copy'
    copy.textContent = translate()('inlineDiffCopy')
    copy.addEventListener('click', async () => {
      const text = result.lines.map(line => `${line.kind === 'add' ? '+' : line.kind === 'del' ? '-' : line.kind === 'context' ? ' ' : ''}${line.text}`).join('\n')
      try {
        if (typeof win?.navigator?.clipboard?.writeText !== 'function') throw new Error('clipboardUnavailable')
        await win.navigator.clipboard.writeText(text)
        copy.textContent = translate()('inlineDiffCopied')
      } catch {
        copy.textContent = translate()('inlineDiffCopyFailed')
      }
    })
    const close = doc.createElement('button')
    close.type = 'button'
    close.className = 'op-inline-diff-close'
    close.textContent = translate()('inlineDiffClose')
    const closePanel = () => {
      if (panel.parentNode) panel.remove()
      try {
        if (previousFocus?.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus({ preventScroll: true })
      } catch { /* focus restoration is best effort */ }
    }
    close.addEventListener('click', closePanel, { once: true })
    head.append(title, stats, copy, close)
    const body = doc.createElement('pre')
    body.className = 'op-inline-diff-body'
    for (const line of result.lines) {
      const item = doc.createElement('span')
      item.className = `op-inline-diff-line op-inline-diff-${line.kind}`
      item.setAttribute('data-kind', line.kind)
      if (line.oldLine !== null) item.setAttribute('data-old-line', String(line.oldLine))
      if (line.newLine !== null) item.setAttribute('data-new-line', String(line.newLine))
      const lineNo = line.kind === 'del' ? line.oldLine : line.newLine ?? line.oldLine
      item.textContent = `${lineNo === null || lineNo === undefined ? '' : String(lineNo).padStart(4, ' ')} ${line.text}`
      body.appendChild(item)
    }
    panel.append(head, body)
    row.appendChild(panel)
    try { close.focus({ preventScroll: true }) } catch { /* optional host focus API */ }
    button.textContent = translate()('inlineDiffOpen')
  }
  const attach = (badge) => {
    if (badge.closest?.(`[${OWN_BUTTON}="1"]`) || badge.parentElement?.querySelector?.(`[${OWN_BUTTON}="1"]`)) return
    const row = badge.closest?.('[data-ag-tool-row="1"], [data-testid="changed-files-card"]') || badge.parentElement
    if (!row) return
    const payload = extractNonGitDiffPayload(badge, row, win)
    if (!payload.cascadeId || payload.stepIndex === null || (payload.uri && isSensitiveDiffPath(payload.uri))) return
    const provider = findNonGitDiffProvider(get, win)
    if (!provider) return
    const button = doc.createElement('button')
    button.type = 'button'
    button.className = 'op-inline-diff-btn'
    button.setAttribute(OWN_BUTTON, '1')
    button.textContent = translate()('inlineDiffOpen')
    button.addEventListener('click', async event => {
      event.preventDefault()
      event.stopPropagation()
      button.disabled = true
      button.textContent = translate()('inlineDiffLoading')
      try {
        const fresh = extractNonGitDiffPayload(badge, row, win)
        if (fresh.cascadeId !== payload.cascadeId || fresh.stepIndex !== payload.stepIndex) throw new Error('inlineDiffStale')
        showPanel(row, payload, await callNonGitDiff(provider, payload), button)
      } catch (error) {
        button.disabled = false
        button.textContent = error?.message === 'inlineDiffSensitive'
          ? translate()('inlineDiffSensitive')
          : error?.message === 'inlineDiffStale' ? translate()('inlineDiffStale') : translate()('inlineDiffError')
        setTimeout(() => {
          if (button.isConnected) button.textContent = translate()('inlineDiffOpen')
        }, 1800)
      } finally {
        if (button.isConnected) button.disabled = false
      }
    })
    row.appendChild(button)
    listeners.add(button)
    const native = findNonGitNativePreview(get)
    if (native && payload.sessionId && localPreviewPath(payload.uri)) {
      const preview = doc.createElement('button')
      preview.type = 'button'
      preview.className = 'op-inline-diff-native'
      preview.textContent = translate()('inlineDiffNativePreview')
      preview.addEventListener('click', event => {
        event.preventDefault()
        event.stopPropagation()
        try {
          openNonGitNativePreview(native, payload)
          preview.textContent = translate()('inlineDiffNativeOpened')
          setTimeout(() => { if (preview.isConnected) preview.textContent = translate()('inlineDiffNativePreview') }, 900)
        } catch {
          preview.textContent = translate()('inlineDiffNativeFailed')
          setTimeout(() => { if (preview.isConnected) preview.textContent = translate()('inlineDiffNativePreview') }, 1800)
        }
      })
      row.appendChild(preview)
      listeners.add(preview)
    }
  }
  const scan = () => {
    if (destroyed) return
    if (store?.get?.().inlineDiff === false || store?.get?.().enabled === false) { cleanup(); return }
    try { for (const badge of doc.querySelectorAll(DIFF_MARKER_SELECTOR)) attach(badge) } catch { /* host DOM may be transient */ }
  }
  const schedule = () => { if (timer === null) timer = setTimeout(() => { timer = null; scan() }, 120) }
  try {
    observer = new MutationObserver(schedule)
    observer.observe(doc.body || doc.documentElement, { childList: true, subtree: true })
  } catch { observer = null }
  const unsub = store?.subscribe?.(() => schedule())
  schedule()
  return {
    scan,
    dispose() {
      if (destroyed) return
      destroyed = true
      if (timer !== null) clearTimeout(timer)
      try { observer?.disconnect() } catch { /* ignore */ }
      try { unsub?.() } catch { /* ignore */ }
      for (const node of listeners) try { node.replaceWith(node.cloneNode(true)) } catch { /* ignore */ }
      listeners.clear()
      cleanup()
    },
    getDebugState: () => ({ destroyed, mountedButtons: doc.querySelectorAll?.(`[${OWN_BUTTON}="1"]`).length || 0, openPanels: doc.querySelectorAll?.(`[${OWN_PANEL}="1"]`).length || 0 }),
  }
}

    // === src/client/features/omni-preview.js ===
/**
 * Low-risk Omni file preview subset.
 *
 * This adapter is deliberately stock-first: it never intercepts a native link,
 * reads a path, starts a server, or makes a network request. It only adds an
 * explicit button beside a DSH-rendered local file link when the host has
 * its own session-scoped Better Sidebar `openFile` method.
 */

const FILE_SELECTOR = [
  'a[data-file-path]',
  'a[data-uri^="file://"]',
  'a[href^="file://"]',
  '[data-testid="file-link"]',
  '[data-presented-file]',
  '[data-omni-file]',
].join(', ')
const OMNI_OWN_BUTTON = 'data-dsh-prism-omni-preview-button'
const MAX_PATH = 2048
const MAX_PREVIEW_BYTES = 200 * 1024 * 1024
const OMNI_FORMATS = new Map([
  ...['.txt', '.md', '.markdown', '.mdx', '.json', '.jsonl', '.csv', '.tsv', '.log', '.yaml', '.yml', '.toml', '.ini', '.xml', '.html', '.htm', '.css', '.js', '.jsx', '.ts', '.tsx', '.py', '.rs', '.go', '.java', '.c', '.h', '.cpp', '.hpp', '.sql', '.sh', '.ps1', '.vue', '.svelte'].map(extension => [extension, 'text']),
  ...['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif', '.svg'].map(extension => [extension, 'image']),
  ...['.mp4', '.webm', '.mov', '.mp3', '.wav', '.ogg', '.m4a'].map(extension => [extension, 'media']),
  ['.pdf', 'document'],
])
const OMNI_SENSITIVE_PATH_RE = /(?:^|[\\/])(?:\.env(?:\.[^\\/]*)?|id_(?:rsa|ed25519|dsa|ecdsa)(?:\.pub)?|credentials(?:\.json)?|secrets?(?:\.(?:json|ya?ml|toml|env))?|\.npmrc|\.netrc|\.pypirc|state\.vscdb(?:-wal|-shm)?)(?:$|[\\/])|\.(?:pem|key|p12|pfx|jks|keystore)$|(?:^|[\\/])\.(?:ssh|aws|kube|gnupg)(?:[\\/]|$)|[\\/]conversations[\\/][^\\/]+\.db(?:-wal|-shm)?$/i

function opvStr(value) { return typeof value === 'string' ? value.trim() : '' }

function parseByteSize(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) return value
  const text = opvStr(value).replace(/,/g, '')
  if (!/^\d+(?:\.\d+)?$/.test(text)) return null
  const bytes = Number(text)
  return Number.isFinite(bytes) && bytes >= 0 ? bytes : null
}

function opvAttr(node, names) {
  if (!node || typeof node.getAttribute !== 'function') return ''
  for (const name of names) {
    const value = opvStr(node.getAttribute(name))
    if (value) return value
  }
  return ''
}

function parents(node, limit = 10) {
  const result = []
  let current = node
  for (let i = 0; current && i < limit; i++, current = current.parentElement) result.push(current)
  return result
}

function normalizeOmniLocalPath(raw) {
  let value = opvStr(raw)
  if (!value || value.length > MAX_PATH) return ''
  try { value = decodeURIComponent(value) } catch { /* keep original */ }
  value = value.replace(/^file:\/\//i, '')
  if (/^\/[A-Za-z]:/.test(value)) value = value.slice(1)
  if (/^\\\\/.test(value) || /(?:^|[\\/])\.\.(?:[\\/]|$)/.test(value)) return ''
  return /^(?:[A-Za-z]:[\\/]|\/(?!\/))/.test(value) ? value : ''
}

function isSensitiveOmniPath(raw) {
  const value = normalizeOmniLocalPath(raw)
  return Boolean(value && OMNI_SENSITIVE_PATH_RE.test(value))
}

function getOmniPreviewDescriptor(raw) {
  const value = normalizeOmniLocalPath(raw)
  if (!value || isSensitiveOmniPath(value)) return null
  const match = /(?:^|[\\/])[^\\/]+(\.[A-Za-z0-9]{1,12})$/.exec(value)
  if (!match) return null
  const extension = match[1].toLowerCase()
  const kind = OMNI_FORMATS.get(extension)
  return kind ? { extension, kind } : null
}

function isOmniPreviewablePath(raw, options = {}) {
  const descriptor = getOmniPreviewDescriptor(raw)
  if (!descriptor) return false
  const sizeBytes = parseByteSize(options?.sizeBytes)
  return sizeBytes === null || sizeBytes <= MAX_PREVIEW_BYTES
}

function extractOmniPreviewPayload(node, win = globalThis) {
  const nodes = [...new Set(parents(node))]
  let uri = ''
  let sessionId = ''
  let workspaceRoot = ''
  let sizeBytes = null
  let mimeType = ''
  for (const item of nodes) {
    uri ||= opvAttr(item, ['data-file-path', 'data-file', 'data-uri', 'data-path', 'data-omni-file'])
    sessionId ||= opvAttr(item, ['data-session-id', 'data-cascade-session', 'data-conversation-id'])
    workspaceRoot ||= opvAttr(item, ['data-workspace-root', 'data-cwd'])
    sizeBytes ??= parseByteSize(opvAttr(item, ['data-file-size', 'data-size-bytes', 'data-size']))
    mimeType ||= opvAttr(item, ['data-file-type', 'data-mime-type', 'type'])
  }
  if (!uri) {
    for (const item of nodes) {
      if (String(item.tagName || '').toUpperCase() === 'A') { uri = opvAttr(item, ['href']); if (uri) break }
    }
  }
  const bridge = win?.__agPrismHostLsBridge || win?.__dshPrismHostLsBridge || win?.__dshHostLsBridge
  if (bridge && typeof bridge.readWorkspaceRoot === 'function' && !workspaceRoot) {
    try { workspaceRoot = opvStr(bridge.readWorkspaceRoot()) } catch { /* optional host metadata */ }
  }
  const normalized = normalizeOmniLocalPath(uri)
  return { uri: normalized, sessionId, workspaceRoot, sizeBytes, mimeType, descriptor: getOmniPreviewDescriptor(normalized) }
}

function opvGetService(get, name) {
  try { return typeof get === 'function' ? get(name) : undefined } catch { return undefined }
}

function findOmniPreviewProvider(get) {
  const sidebar = opvGetService(get, 'betterSidebar')
  return typeof sidebar?.openFile === 'function' ? { kind: 'betterSidebar', target: sidebar } : null
}

function openOmniPreview(provider, payload) {
  if (!provider || !payload?.sessionId || !isOmniPreviewablePath(payload.uri, payload) || (payload.sizeBytes != null && parseByteSize(payload.sizeBytes) === null)) throw new Error('omniPreviewUnavailable')
  const scope = { sessionId: String(payload.sessionId) }
  if (payload.workspaceRoot && !isSensitiveOmniPath(payload.workspaceRoot)) scope.cwd = payload.workspaceRoot
  provider.target.openFile(scope, payload.uri)
  return true
}

function createOmniPreviewController(ctx, store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  const win = options.window || (typeof window !== 'undefined' ? window : globalThis)
  const get = name => {
    try { return ctx && typeof ctx.get === 'function' ? ctx.get(name) : ctx?.[name] } catch { return undefined }
  }
  if (!doc?.querySelectorAll || !doc?.createElement) return { dispose() {}, scan() {}, getDebugState: () => ({ destroyed: false, mountedButtons: 0 }) }
  let destroyed = false
  let timer = null
  let observer = null
  const mounted = new Set()
  const translate = () => createTranslator(store?.get?.().language || 'auto').t
  const cleanup = () => {
    try { for (const node of doc.querySelectorAll(`[${OMNI_OWN_BUTTON}="1"]`)) node.remove() } catch { /* optional DOM */ }
    mounted.clear()
  }
  const attach = node => {
    if (!node || node.closest?.(`[${OMNI_OWN_BUTTON}="1"]`)) return
    const rawRow = node.closest?.('[data-ag-tool-row="1"], [data-presented-file], [data-file-row], [data-omni-file]') || node.parentElement
    const row = String(rawRow?.tagName || '').toUpperCase() === 'A' ? rawRow.parentElement : rawRow
    if (!row || row.querySelector?.(`[${OMNI_OWN_BUTTON}="1"]`)) return
    const payload = extractOmniPreviewPayload(node, win)
    if (!payload.sessionId || !isOmniPreviewablePath(payload.uri, payload)) return
    const provider = findOmniPreviewProvider(get)
    if (!provider) return
    const button = doc.createElement('button')
    button.type = 'button'
    button.className = 'op-omni-preview-btn'
    button.setAttribute(OMNI_OWN_BUTTON, '1')
    const descriptor = payload.descriptor || getOmniPreviewDescriptor(payload.uri)
    if (descriptor) button.dataset.previewKind = descriptor.kind
    button.setAttribute('aria-label', `${translate()('omniPreviewOpen')}${descriptor?.extension || ''}`)
    button.title = descriptor ? `${translate()('omniPreviewOpen')} · ${descriptor.kind}` : translate()('omniPreviewOpen')
    button.textContent = translate()('omniPreviewOpen')
    button.addEventListener('click', event => {
      event.preventDefault()
      event.stopPropagation()
      try {
        openOmniPreview(provider, payload)
        button.dataset.previewState = 'opened'
        button.textContent = translate()('omniPreviewOpened')
        setTimeout(() => {
          if (!button.isConnected) return
          button.textContent = translate()('omniPreviewOpen')
          delete button.dataset.previewState
        }, 900)
      } catch { button.textContent = translate()('omniPreviewFailed'); delete button.dataset.previewState }
    })
    row.appendChild(button)
    mounted.add(button)
  }
  const scan = () => {
    if (destroyed) return
    if (store?.get?.().omniPreview === false || store?.get?.().enabled === false) { cleanup(); return }
    const provider = findOmniPreviewProvider(get)
    if (!provider) return
    try { for (const node of doc.querySelectorAll(FILE_SELECTOR)) attach(node) } catch { /* host DOM may be transient */ }
  }
  const schedule = () => { if (timer === null) timer = setTimeout(() => { timer = null; scan() }, 140) }
  try {
    observer = new MutationObserver(schedule)
    observer.observe(doc.body || doc.documentElement, { childList: true, subtree: true })
  } catch { observer = null }
  const unsub = store?.subscribe?.(() => schedule())
  schedule()
  return {
    scan,
    dispose() {
      if (destroyed) return
      destroyed = true
      if (timer !== null) clearTimeout(timer)
      try { observer?.disconnect() } catch { /* ignore */ }
      try { unsub?.() } catch { /* ignore */ }
      cleanup()
    },
    getDebugState: () => ({ destroyed, mountedButtons: doc.querySelectorAll?.(`[${OMNI_OWN_BUTTON}="1"]`).length || 0 }),
  }
}

    // === src/client/features/side-stage.js ===
/**
 * Side Stage low-risk subset.
 *
 * It is a DOM-only review surface for a Diff that Prism already rendered.  The
 * stage never reads the source file, talks to a host service, or changes the
 * conversation.  Closing it removes every node it owns.
 */

const SIDE_STAGE_BUTTON = 'data-dsh-prism-side-stage-button'
const SIDE_STAGE_DIALOG = 'data-dsh-prism-side-stage-dialog'
const MAX_STAGE_LINES = 1_200
const MAX_STAGE_CHARS = 240

function safeText(value) {
  return String(value ?? '').slice(0, MAX_STAGE_CHARS)
}

function collectSideStageLines(source, limit = MAX_STAGE_LINES) {
  const values = Array.isArray(source) ? source : []
  return values.slice(0, limit).map(item => {
    if (typeof item === 'string') return { kind: 'context', text: safeText(item) }
    if (item && typeof item.textContent === 'string') {
      return { kind: String(item.getAttribute?.('data-kind') || 'context'), text: safeText(item.textContent) }
    }
    if (item && typeof item === 'object') return { kind: String(item.kind || 'context'), text: safeText(item.text) }
    return null
  }).filter(Boolean)
}

function collectSideStagePanels(root) {
  if (!root?.querySelectorAll) return []
  return [...root.querySelectorAll('[data-dsh-prism-inline-diff-panel="1"]')]
}

function formatSideStageText(lines, options = {}) {
  const annotated = new Set(Array.isArray(options.annotated) ? options.annotated : options.annotated || [])
  return collectSideStageLines(lines).map((line, index) => {
    const prefix = line.kind === 'add' ? '+' : line.kind === 'del' ? '-' : line.kind === 'context' ? ' ' : ''
    return (annotated.has(index) ? '> ' : '') + prefix + line.text
  }).join('\n')
}

function createSideStageController(store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  const win = options.window || (typeof window !== 'undefined' ? window : globalThis)
  if (!doc?.querySelectorAll || !doc?.createElement) return { dispose() {}, scan() {}, getDebugState: () => ({ destroyed: false, buttons: 0, dialogs: 0 }) }
  let destroyed = false
  let timer = null
  let observer = null
  let activeDialog = null
  const ownedButtons = new Set()
  const translate = () => createTranslator(store?.get?.().language || 'auto').t

  const closeDialog = () => {
    if (!activeDialog) return
    try { activeDialog.close?.() } catch { /* fallback dialog */ }
    activeDialog.remove()
    activeDialog = null
  }

  const openStage = panel => {
    closeDialog()
    const dialog = doc.createElement('dialog')
    dialog.className = 'op-side-stage'
    dialog.setAttribute(SIDE_STAGE_DIALOG, '1')
    dialog.setAttribute('aria-label', translate()('sideStageTitle'))
    const head = doc.createElement('header')
    head.className = 'op-side-stage-head'
    const title = doc.createElement('strong')
    title.textContent = panel.querySelector?.('strong')?.textContent || translate()('sideStageTitle')
    const copy = doc.createElement('button')
    copy.type = 'button'
    copy.className = 'op-side-stage-copy'
    copy.textContent = translate()('sideStageCopy')
    const annotationCount = doc.createElement('span')
    annotationCount.className = 'op-side-stage-annotation-count'
    annotationCount.textContent = '0'
    annotationCount.setAttribute('aria-live', 'polite')
    const close = doc.createElement('button')
    close.type = 'button'
    close.className = 'op-side-stage-close'
    close.textContent = translate()('sideStageClose')
    head.append(title, annotationCount, copy, close)
    const body = doc.createElement('pre')
    body.className = 'op-side-stage-body'
    const lines = collectSideStageLines([...panel.querySelectorAll?.('.op-inline-diff-line') || []])
    const annotated = new Set()
    for (const line of lines) {
      const lineIndex = body.childElementCount
      const item = doc.createElement('span')
      item.className = `op-side-stage-line op-side-stage-${line.kind}`
      item.setAttribute('data-kind', line.kind)
      item.setAttribute('tabindex', '0')
      item.setAttribute('role', 'button')
      item.setAttribute('aria-pressed', 'false')
      item.textContent = line.text
      const toggle = () => {
        if (annotated.has(lineIndex)) {
          annotated.delete(lineIndex)
          item.removeAttribute('data-annotated')
          item.setAttribute('aria-pressed', 'false')
        } else {
          annotated.add(lineIndex)
          item.setAttribute('data-annotated', '1')
          item.setAttribute('aria-pressed', 'true')
        }
        annotationCount.textContent = String(annotated.size)
      }
      item.addEventListener('click', toggle)
      item.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle() }
      })
      body.appendChild(item)
    }
    copy.addEventListener('click', async () => {
      try {
        if (typeof win?.navigator?.clipboard?.writeText !== 'function') throw new Error('clipboardUnavailable')
        await win.navigator.clipboard.writeText(formatSideStageText(lines, { annotated }))
        copy.textContent = translate()('sideStageCopied')
      } catch { copy.textContent = translate()('sideStageCopyFailed') }
    })
    close.addEventListener('click', closeDialog)
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog() })
    dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog() })
    dialog.append(head, body)
    ;(doc.body || doc.documentElement).appendChild(dialog)
    activeDialog = dialog
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
  }

  const attach = panel => {
    if (!panel || panel.querySelector?.(`[${SIDE_STAGE_BUTTON}="1"]`)) return
    const head = panel.querySelector?.('.op-inline-diff-head') || panel
    const button = doc.createElement('button')
    button.type = 'button'
    button.className = 'op-side-stage-btn'
    button.setAttribute(SIDE_STAGE_BUTTON, '1')
    button.textContent = translate()('sideStageOpen')
    button.addEventListener('click', event => {
      event.preventDefault()
      event.stopPropagation()
      openStage(panel)
    })
    head.appendChild(button)
    ownedButtons.add(button)
  }

  const cleanup = () => {
    closeDialog()
    for (const button of ownedButtons) { try { button.remove() } catch { /* ignore */ } }
    ownedButtons.clear()
    try { for (const dialog of doc.querySelectorAll(`[${SIDE_STAGE_DIALOG}="1"]`)) dialog.remove() } catch { /* ignore */ }
  }
  const scan = () => {
    if (destroyed) return
    if (store?.get?.().sideStage === false || store?.get?.().enabled === false) { cleanup(); return }
    try { for (const panel of doc.querySelectorAll('[data-dsh-prism-inline-diff-panel="1"]')) attach(panel) } catch { /* host DOM may be transient */ }
  }
  const schedule = () => { if (timer === null) timer = setTimeout(() => { timer = null; scan() }, 120) }
  try {
    observer = new MutationObserver(schedule)
    observer.observe(doc.body || doc.documentElement, { childList: true, subtree: true })
  } catch { observer = null }
  const unsub = store?.subscribe?.(() => schedule())
  schedule()
  return {
    scan,
    dispose() {
      if (destroyed) return
      destroyed = true
      if (timer !== null) clearTimeout(timer)
      try { observer?.disconnect() } catch { /* ignore */ }
      try { unsub?.() } catch { /* ignore */ }
      cleanup()
    },
    getDebugState: () => ({ destroyed, buttons: doc.querySelectorAll?.(`[${SIDE_STAGE_BUTTON}="1"]`).length || 0, dialogs: doc.querySelectorAll?.(`[${SIDE_STAGE_DIALOG}="1"]`).length || 0 }),
  }
}

    // === src/client/features/codex-flow.js ===
/**
 * CodexFlow low-risk subset.
 *
 * DSH already owns the process nodes.  Prism only classifies their reported
 * state and adds a namespaced visual rail; it never folds content, hijacks
 * scrolling, or changes the process text/handlers.
 */

const FLOW_SELECTOR = '[data-step-process], [data-turn-process]'
const OWN_ATTR = 'data-dsh-prism-codex-flow'
const STATE_ATTR = 'data-dsh-prism-codex-state'
const DEPTH_ATTR = 'data-dsh-prism-codex-depth'

function read(node, names) {
  if (!node || typeof node.getAttribute !== 'function') return ''
  for (const name of names) {
    const value = String(node.getAttribute(name) || '').trim().toLowerCase()
    if (value) return value
  }
  return ''
}

function normalizeCodexFlowState(node) {
  const raw = read(node, ['data-status', 'data-state', 'data-step-status', 'data-turn-status', 'data-process-status'])
  const busy = read(node, ['aria-busy', 'data-streaming', 'data-chat-running'])
  if (busy === 'true' || busy === '1' || busy === 'running' || busy === 'active' || busy === 'streaming') return 'running'
  if (/^(running|active|queued|pending|working|streaming|in_progress)$/.test(raw)) return 'running'
  if (/^(error|failed|failure|rejected|cancelled|canceled|blocked)$/.test(raw)) return 'error'
  if (/^(done|complete|completed|success|succeeded|finished|approved)$/.test(raw)) return 'done'
  return 'idle'
}

function codexFlowSnapshot(nodes) {
  const list = Array.isArray(nodes) ? nodes : []
  return list.map(node => ({ state: normalizeCodexFlowState(node), type: node?.matches?.('[data-turn-process]') ? 'turn' : 'step' }))
}

function createCodexFlowController(store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  if (!doc?.querySelectorAll) return { dispose() {}, scan: () => 0, getDebugState: () => ({ destroyed: false, count: 0 }) }
  let destroyed = false
  let timer = null
  let observer = null
  let count = 0
  const owned = new Set()

  const cleanup = () => {
    for (const node of owned) {
      try {
        node.removeAttribute(OWN_ATTR)
        node.removeAttribute(STATE_ATTR)
        node.removeAttribute(DEPTH_ATTR)
      } catch { /* detached host node */ }
    }
    owned.clear()
    count = 0
  }

  const scan = () => {
    if (destroyed) return 0
    if (store?.get?.().codexFlow === false || store?.get?.().enabled === false) { cleanup(); return 0 }
    let nodes = []
    try { nodes = [...doc.querySelectorAll(FLOW_SELECTOR)] } catch { return 0 }
    const seen = new Set(nodes)
    for (const old of [...owned]) if (!seen.has(old)) owned.delete(old)
    for (const node of nodes) {
      const state = normalizeCodexFlowState(node)
      let depth = 0
      let parent = node.parentElement
      while (parent && depth < 8) {
        if (parent.matches?.(FLOW_SELECTOR)) depth++
        parent = parent.parentElement
      }
      node.setAttribute(OWN_ATTR, '1')
      node.setAttribute(STATE_ATTR, state)
      node.setAttribute(DEPTH_ATTR, String(depth))
      owned.add(node)
    }
    count = nodes.length
    return count
  }
  const schedule = () => { if (timer === null) timer = setTimeout(() => { timer = null; scan() }, 100) }
  try {
    observer = new MutationObserver(records => {
      if (destroyed) return
      for (const record of records) {
        if (record.type === 'attributes' || record.addedNodes.length || record.removedNodes.length) { schedule(); break }
      }
    })
    observer.observe(doc.body || doc.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-status', 'data-state', 'data-step-status', 'data-turn-status', 'data-process-status', 'aria-busy', 'data-streaming', 'data-chat-running'],
    })
  } catch { observer = null }
  const unsub = store?.subscribe?.(() => schedule())
  schedule()
  return {
    scan,
    dispose() {
      if (destroyed) return
      destroyed = true
      if (timer !== null) clearTimeout(timer)
      try { observer?.disconnect() } catch { /* ignore */ }
      try { unsub?.() } catch { /* ignore */ }
      cleanup()
    },
    getDebugState: () => ({ destroyed, count }),
  }
}

    // === src/client/features/theme-gallery.js ===
/**
 * Local Theme Gallery subset.
 *
 * Presets are ordinary Prism config patches.  There is no remote download,
 * signed DLC, watcher, or automatic update in this low-risk port.
 */

const THEME_GALLERY_PRESETS = Object.freeze([
  Object.freeze({ id: 'obsidian', labelKey: 'themeGalleryObsidian', descriptionKey: 'themeGalleryObsidianDesc', mode: 'dark', tags: Object.freeze(['dark', 'focus']), gradient: 'linear-gradient(135deg,#0E0F14,#1B1E2A)', accent: '#669DF6', patch: Object.freeze({ palette: 'obsidian', lightPreset: 'crystal', accentTone: 'cobalt', cornerStyle: 'balanced', bubbleStyle: 'classic' }) }),
  Object.freeze({ id: 'warm', labelKey: 'themeGalleryWarm', descriptionKey: 'themeGalleryWarmDesc', mode: 'dark', tags: Object.freeze(['warm', 'comfort']), gradient: 'linear-gradient(135deg,#181613,#2A251F)', accent: '#D97757', patch: Object.freeze({ palette: 'warm', lightPreset: 'alabaster', accentTone: 'amber', cornerStyle: 'soft', bubbleStyle: 'aura' }) }),
  Object.freeze({ id: 'crystal', labelKey: 'themeGalleryCrystal', descriptionKey: 'themeGalleryCrystalDesc', mode: 'light', tags: Object.freeze(['light', 'clarity']), gradient: 'linear-gradient(135deg,#EAF3FF,#FFFFFF)', accent: '#669DF6', patch: Object.freeze({ palette: 'host', lightPreset: 'crystal', accentTone: 'cobalt', cornerStyle: 'balanced', bubbleStyle: 'prism' }) }),
  Object.freeze({ id: 'mono', labelKey: 'themeGalleryMono', descriptionKey: 'themeGalleryMonoDesc', mode: 'dark', tags: Object.freeze(['mono', 'low-distraction']), gradient: 'linear-gradient(135deg,#111318,#343943)', accent: '#AAB4C3', patch: Object.freeze({ palette: 'obsidian', lightPreset: 'crystal', accentTone: 'mono', cornerStyle: 'sharp', bubbleStyle: 'classic' }) }),
])

function themePresetPresentation(id) {
  const preset = THEME_GALLERY_PRESETS.find(item => item.id === id)
  if (!preset) return null
  return { id: preset.id, labelKey: preset.labelKey, descriptionKey: preset.descriptionKey, mode: preset.mode, tags: [...preset.tags], gradient: preset.gradient, accent: preset.accent }
}

function themePresetPatch(id) {
  const preset = THEME_GALLERY_PRESETS.find(item => item.id === id)
  return preset ? { ...preset.patch } : null
}

function activeThemePreset(config, id) {
  const patch = themePresetPatch(id)
  if (!patch || !config || typeof config !== 'object') return false
  return Object.entries(patch).every(([key, value]) => config[key] === value)
}

    // === src/client/features/side-panel-vtabs.js ===
/**
 * Optional side-panel vertical tabs subset.
 *
 * This module only annotates an existing DSH right-sidebar tablist.  The host
 * remains responsible for tab identity, click handlers, and panel mounting.
 * It is off by default because sidebar markup differs between DSH releases.
 */

const VTABS_ROOT = 'data-dsh-prism-vtabs'
const VTABS_INDEX = 'data-dsh-prism-vtab-index'
const VTABS_SELECTORS = [
  '[data-sidebar-right] [role="tablist"]',
  '[data-sidebar-right-tabs]',
  '[data-testid="sidebar-right-tabs"]',
  '[role="tablist"][data-sidebar="right"]',
].join(', ')

function isTab(node) {
  const tag = String(node?.tagName || '').toUpperCase()
  return tag === 'BUTTON' || node?.getAttribute?.('role') === 'tab'
}

function verticalTabsSnapshot(lists) {
  return (Array.isArray(lists) ? lists : []).map(list => ({
    tabCount: Array.from(list?.children || []).filter(isTab).length,
    marked: list?.getAttribute?.(VTABS_ROOT) === '1',
  }))
}

function createSidePanelVtabsController(store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  if (!doc?.querySelectorAll) return { dispose() {}, scan: () => 0, getDebugState: () => ({ destroyed: false, lists: 0, tabs: 0 }) }
  let destroyed = false
  let timer = null
  let observer = null
  const ownedLists = new Set()
  const ownedTabs = new Set()
  const cleanup = () => {
    for (const tab of ownedTabs) { try { tab.removeAttribute(VTABS_INDEX) } catch { /* detached */ } }
    for (const list of ownedLists) { try { list.removeAttribute(VTABS_ROOT) } catch { /* detached */ } }
    ownedLists.clear(); ownedTabs.clear()
  }
  const scan = () => {
    if (destroyed) return 0
    if (store?.get?.().sidePanelVtabs !== true || store?.get?.().enabled === false) { cleanup(); return 0 }
    let lists = []
    try { lists = [...doc.querySelectorAll(VTABS_SELECTORS)] } catch { return 0 }
    cleanup()
    let tabs = 0
    for (const list of lists) {
      const candidates = Array.from(list.children || []).filter(isTab)
      if (!candidates.length) continue
      list.setAttribute(VTABS_ROOT, '1')
      ownedLists.add(list)
      candidates.forEach((tab, index) => {
        tab.setAttribute(VTABS_INDEX, String(index + 1))
        ownedTabs.add(tab)
        tabs++
      })
    }
    return lists.length
  }
  const schedule = () => { if (timer === null) timer = setTimeout(() => { timer = null; scan() }, 140) }
  try {
    observer = new MutationObserver(schedule)
    observer.observe(doc.body || doc.documentElement, { childList: true, subtree: true })
  } catch { observer = null }
  const unsub = store?.subscribe?.(() => schedule())
  schedule()
  return {
    scan,
    dispose() {
      if (destroyed) return
      destroyed = true
      if (timer !== null) clearTimeout(timer)
      try { observer?.disconnect() } catch { /* ignore */ }
      try { unsub?.() } catch { /* ignore */ }
      cleanup()
    },
    getDebugState: () => ({ destroyed, lists: ownedLists.size, tabs: ownedTabs.size }),
  }
}

    // === src/client/features/prompt-hints.js ===
/**
 * Prompt Enhancer low-risk subset.
 *
 * Generates deterministic local checklist hints and shows them in a preview
 * dialog.  It never calls a model, sends text over the network, or mutates the
 * composer draft.
 */

const PROMPT_HINTS_INPUT_SELECTOR = '[data-composer-card] textarea:not([disabled]), [data-composer-card] [contenteditable="true"][data-composer-input], [data-composer-input][contenteditable="true"]'
const PROMPT_HINTS_OWN_BUTTON = 'data-dsh-prism-prompt-hints-button'
const PROMPT_HINTS_OWN_DIALOG = 'data-dsh-prism-prompt-hints-dialog'
const PROMPT_HINTS_PRESETS = ['general', 'debug', 'planning']

function textOf(input) { return String(input?.value ?? input?.textContent ?? '').trim() }

// Keep CJK goal verbs independent from `\b`: JavaScript word boundaries do not
// exist between adjacent Han characters, so `请帮我修复…` must not be flagged as
// missing a goal merely because the following character is another Han glyph.
function hasPromptGoalSignal(raw) {
  const text = textOf({ value: raw })
  return /(?:请|帮|需要|目标|分析|修复|创建)/.test(text)
    || /\b(?:write|fix|analy[sz]e|create|explain)\b/i.test(text)
}

function buildPromptHints(raw) {
  const text = textOf({ value: raw })
  const hints = []
  if (!text) return ['promptHintGoal', 'promptHintContext', 'promptHintConstraints', 'promptHintFormat']
  if (!hasPromptGoalSignal(text)) hints.push('promptHintGoal')
  if (!/(背景|上下文|原因|现状|context|background|because|current state)/i.test(text)) hints.push('promptHintContext')
  if (!/(约束|限制|不要|必须|范围|constraint|must|不要|avoid|limit|only)/i.test(text)) hints.push('promptHintConstraints')
  if (!/(格式|输出|列表|表格|json|markdown|format|output|steps?)/i.test(text)) hints.push('promptHintFormat')
  return hints.length ? hints : ['promptHintReady']
}

function formatPromptHints(keys, translate) {
  const t = typeof translate === 'function' ? translate : key => key
  return (Array.isArray(keys) ? keys : []).map(key => `• ${t(key)}`).join('\n')
}

function buildPromptFollowupKeys(raw) {
  const text = textOf({ value: raw })
  if (!text) return ['promptFollowupGoal', 'promptFollowupContext', 'promptFollowupFormat']
  const hints = buildPromptHints(text)
  const out = []
  const byHint = [
    ['promptHintGoal', 'promptFollowupGoal'],
    ['promptHintContext', 'promptFollowupContext'],
    ['promptHintConstraints', 'promptFollowupConstraints'],
    ['promptHintFormat', 'promptFollowupFormat'],
  ]
  for (const [hint, followup] of byHint) if (hints.includes(hint)) out.push(followup)
  for (const followup of ['promptFollowupEdge', 'promptFollowupEvidence', 'promptFollowupNext']) {
    if (out.length >= 3) break
    if (!out.includes(followup)) out.push(followup)
  }
  return out.slice(0, 3)
}

function formatPromptFollowups(keys, translate) {
  const t = typeof translate === 'function' ? translate : key => key
  return (Array.isArray(keys) ? keys : []).map(key => `• ${t(key)}`).join('\n')
}

function normalizePromptScaffoldPreset(raw) {
  const value = String(raw || '').trim().toLowerCase()
  return PROMPT_HINTS_PRESETS.includes(value) ? value : 'general'
}

function buildPromptScaffold(raw, translate, preset = 'general') {
  const t = typeof translate === 'function' ? translate : key => key
  const draft = textOf({ value: raw })
  const mode = normalizePromptScaffoldPreset(preset)
  const sections = mode === 'debug'
    ? [`${t('promptHintGoal')}:`, '', `${t('promptHintContext')}:`, '', `${t('promptHintReproduction')}:`, '', `${t('promptHintExpected')}:`, '', `${t('promptHintActual')}:`, '', `${t('promptHintConstraints')}:`]
    : mode === 'planning'
      ? [`${t('promptHintGoal')}:`, '', `${t('promptHintContext')}:`, '', `${t('promptHintMilestones')}:`, '', `${t('promptHintAcceptance')}:`, '', `${t('promptHintFormat')}:`]
      : [`${t('promptHintGoal')}:`, '', `${t('promptHintContext')}:`, '', `${t('promptHintConstraints')}:`, '', `${t('promptHintFormat')}:`]
  if (draft) sections.push('', `${t('promptHintsDraft')}:`, draft)
  return sections.join('\n')
}

function createPromptHintsController(store, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  const win = options.window || (typeof window !== 'undefined' ? window : globalThis)
  if (!doc?.querySelectorAll || !doc?.createElement) return { dispose() {}, scan() {}, getDebugState: () => ({ destroyed: false, buttons: 0, dialogs: 0 }) }
  let destroyed = false
  let timer = null
  let observer = null
  let activeDialog = null
  const buttons = new Set()
  const translate = () => createTranslator(store?.get?.().language || 'auto').t

  const closeDialog = () => {
    if (!activeDialog) return
    try { activeDialog.close?.() } catch { /* fallback dialog */ }
    activeDialog.remove()
    activeDialog = null
  }
  const openDialog = input => {
    closeDialog()
    const t = translate()
    const keys = buildPromptHints(textOf(input))
    const dialog = doc.createElement('dialog')
    dialog.className = 'op-prompt-hints-dialog'
    dialog.setAttribute(PROMPT_HINTS_OWN_DIALOG, '1')
    dialog.setAttribute('aria-label', t('promptHintsTitle'))
    const head = doc.createElement('header')
    head.className = 'op-prompt-hints-head'
    const title = doc.createElement('strong')
    title.textContent = t('promptHintsTitle')
    const close = doc.createElement('button')
    close.type = 'button'
    close.textContent = t('promptHintsClose')
    close.addEventListener('click', closeDialog)
    head.append(title, close)
    const preset = doc.createElement('select')
    preset.className = 'op-prompt-hints-preset'
    preset.setAttribute('aria-label', t('promptHintsPreset'))
    for (const mode of PROMPT_HINTS_PRESETS) {
      const option = doc.createElement('option')
      option.value = mode
      option.textContent = t(`promptHintsPreset${mode[0].toUpperCase()}${mode.slice(1)}`)
      preset.appendChild(option)
    }
    const body = doc.createElement('pre')
    body.className = 'op-prompt-hints-body'
    body.textContent = formatPromptHints(keys, t)
    const copy = doc.createElement('button')
    copy.type = 'button'
    copy.className = 'op-prompt-hints-copy'
    copy.textContent = t('promptHintsCopy')
    copy.addEventListener('click', async () => {
      try {
        if (typeof win?.navigator?.clipboard?.writeText !== 'function') throw new Error('clipboardUnavailable')
        await win.navigator.clipboard.writeText(formatPromptHints(keys, t))
        copy.textContent = t('promptHintsCopied')
      } catch { copy.textContent = t('promptHintsCopyFailed') }
    })
    const scaffold = doc.createElement('button')
    scaffold.type = 'button'
    scaffold.className = 'op-prompt-hints-copy'
    scaffold.textContent = t('promptHintsScaffold')
    scaffold.addEventListener('click', async () => {
      try {
        if (typeof win?.navigator?.clipboard?.writeText !== 'function') throw new Error('clipboardUnavailable')
        await win.navigator.clipboard.writeText(buildPromptScaffold(textOf(input), t, preset.value))
        scaffold.textContent = t('promptHintsScaffoldCopied')
      } catch { scaffold.textContent = t('promptHintsCopyFailed') }
    })
    const followups = doc.createElement('button')
    followups.type = 'button'
    followups.className = 'op-prompt-hints-copy'
    followups.textContent = t('promptHintsFollowups')
    followups.addEventListener('click', async () => {
      try {
        if (typeof win?.navigator?.clipboard?.writeText !== 'function') throw new Error('clipboardUnavailable')
        const keys = buildPromptFollowupKeys(textOf(input))
        await win.navigator.clipboard.writeText(formatPromptFollowups(keys, t))
        followups.textContent = t('promptHintsFollowupsCopied')
      } catch { followups.textContent = t('promptHintsCopyFailed') }
    })
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog() })
    dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog() })
    dialog.append(head, preset, body, copy, scaffold, followups)
    ;(doc.body || doc.documentElement).appendChild(dialog)
    activeDialog = dialog
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
  }
  const attach = input => {
    const card = input.closest?.('[data-composer-card]') || input.parentElement
    if (!card || card.querySelector?.(`[${PROMPT_HINTS_OWN_BUTTON}="1"]`)) return
    const button = doc.createElement('button')
    button.type = 'button'
    button.className = 'op-prompt-hints-btn'
    button.setAttribute(PROMPT_HINTS_OWN_BUTTON, '1')
    button.textContent = translate()('promptHintsOpen')
    button.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); openDialog(input) })
    card.appendChild(button)
    buttons.add(button)
  }
  const cleanup = () => {
    closeDialog()
    for (const button of buttons) { try { button.remove() } catch { /* ignore */ } }
    buttons.clear()
    try { for (const dialog of doc.querySelectorAll(`[${PROMPT_HINTS_OWN_DIALOG}="1"]`)) dialog.remove() } catch { /* ignore */ }
  }
  const scan = () => {
    if (destroyed) return
    if (store?.get?.().promptHints !== true || store?.get?.().enabled === false) { cleanup(); return }
    try { for (const input of doc.querySelectorAll(PROMPT_HINTS_INPUT_SELECTOR)) attach(input) } catch { /* host DOM may be transient */ }
  }
  const schedule = () => { if (timer === null) timer = setTimeout(() => { timer = null; scan() }, 140) }
  try {
    observer = new MutationObserver(schedule)
    observer.observe(doc.body || doc.documentElement, { childList: true, subtree: true })
  } catch { observer = null }
  const unsub = store?.subscribe?.(() => schedule())
  schedule()
  return {
    scan,
    dispose() {
      if (destroyed) return
      destroyed = true
      if (timer !== null) clearTimeout(timer)
      try { observer?.disconnect() } catch { /* ignore */ }
      try { unsub?.() } catch { /* ignore */ }
      cleanup()
    },
    getDebugState: () => ({ destroyed, buttons: doc.querySelectorAll?.(`[${PROMPT_HINTS_OWN_BUTTON}="1"]`).length || 0, dialogs: doc.querySelectorAll?.(`[${PROMPT_HINTS_OWN_DIALOG}="1"]`).length || 0 }),
  }
}

    // === src/client/features/overview-card.js ===
/**
 * Top-Right On-Demand Volumetric Overview Card (`#dsh-prism-overview-card`) for DSH.
 *
 * Inspired by Antigravity Obsidian Prism's floating Overview panel (`style.css` L308-316):
 *   - On-demand by default (`overviewCardMode: 'auto'`): hidden in plain/blank chats,
 *     automatically appears when the active session has subagents, background tasks,
 *     or plans/artifacts; configurable to `always` or `off` in Prism Studio.
 *   - Automatically yields (hides) whenever DSH's native right sidebar is expanded
 *     or on narrow viewports (< 960px).
 *   - Volumetric top canopy light + cyan-violet breathing halo when running +
 *     1.5px glowing pulse bar on active subagents/tasks + pointer-proximity edge rim.
 *   - Wired strictly to real DSH services (`sessions`, `jobs`, `sidebarRight`,
 *     `betterSidebar`, `uiWorkspace`) and live DOM cards with zero synthetic items.
 *   - Pure DOM creation (zero raw HTML injection) and lossless teardown on dispose.
 */



const OV_CARD_ID = 'dsh-prism-overview-card'
const OV_HEADER_SLOT_NAME = 'conversation.session.header.utilities'
const OV_HEADER_SLOT_ID = 'dsh-obsidian-prism:overview-toggle'
const OV_SVG_NS = 'http://www.w3.org/2000/svg'

function ovIsSideThread(summary) {
  if (!summary || typeof summary !== 'object') return false
  const title = String(summary.displayTitle || summary.title || '').trim()
  return title.startsWith('Side: ')
}

function ovIsRunning(value) {
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    return normalized === 'true' || normalized === '1' || normalized === 'running' || normalized === 'stopping' || normalized === 'active'
  }
  return value === true || value === 1
}

function collectSessionSubagents(byId, activeSessionId) {
  if (!byId || typeof byId !== 'object' || !activeSessionId) {
    return { items: [], runningCount: 0, treeIds: new Set(activeSessionId ? [activeSessionId] : []) }
  }
  const activeId = String(activeSessionId)
  const treeIds = new Set([activeId])
  // Iteratively expand uninterrupted subagent lineage under activeSessionId
  let grew = true
  // `treeIds` is the termination guard: every successful pass adds at least
  // one previously unseen session, so finite DSH snapshots always converge.
  // Do not cap depth; long-running plans can legitimately nest beyond 16.
  while (grew) {
    grew = false
    for (const [rawId, row] of Object.entries(byId)) {
      const id = String(rawId)
      if (!row || treeIds.has(id)) continue
      const parentId = row.parentId === undefined || row.parentId === null
        ? ''
        : String(row.parentId)
      if (row.origin === 'subagent' && parentId && treeIds.has(parentId) && !ovIsSideThread(row)) {
        treeIds.add(id)
        grew = true
      }
    }
  }

  const items = []
  let runningCount = 0
  for (const id of treeIds) {
    if (id === activeId) continue
    const row = byId[id]
    if (!row) continue
    const running = ovIsRunning(row.running)
    if (running) runningCount += 1
    items.push({
      id,
      title: String(row.displayTitle || row.title || id).trim(),
      running,
      updatedAt: Number(row.updatedAt) || 0,
    })
  }
  items.sort((a, b) => {
    if (a.running !== b.running) return a.running ? -1 : 1
    return b.updatedAt - a.updatedAt
  })
  return { items, runningCount, treeIds }
}

function collectSessionJobs(jobsSnapshot, treeIds, byId = {}) {
  const rowsMap = jobsSnapshot && typeof jobsSnapshot === 'object' && jobsSnapshot.rows && typeof jobsSnapshot.rows === 'object'
    ? jobsSnapshot.rows
    : null
  if (!rowsMap || !treeIds || treeIds.size === 0) {
    return { items: [], runningCount: 0 }
  }
  const seen = new Set()
  const items = []
  let runningCount = 0
  for (const [watchedId, list] of Object.entries(rowsMap)) {
    if (!Array.isArray(list)) continue
    for (const job of list) {
      if (!job || job.id === undefined || job.id === null || String(job.id).trim() === '') continue
      const jobKey = String(job.id)
      if (seen.has(jobKey)) continue
      // DSH snapshots may omit owner, use null/empty owner, or serialize IDs
      // as numbers. The row key is the authoritative owner for unowned jobs;
      // normalize all accepted identities before checking the active tree.
      const owner = (job.owner === undefined || job.owner === null || String(job.owner).trim() === '')
        ? String(watchedId)
        : String(job.owner)
      if (!treeIds.has(owner)) continue
      seen.add(jobKey)
      const status = String(job.status || 'running').trim()
      const statusKey = status.toLowerCase()
      const running = statusKey === 'running' || statusKey === 'stopping'
        || statusKey === 'active' || statusKey === 'queued' || statusKey === 'pending'
      if (running) runningCount += 1
      const label = String(job.command || job.title || job.description || job.id).trim()
      const ownerLabel = String(byId[owner]?.displayTitle || '').trim()
      items.push({
        id: job.id,
        label,
        ownerLabel,
        status,
        running,
      })
    }
  }
  items.sort((a, b) => (a.running === b.running ? 0 : a.running ? -1 : 1))
  return { items, runningCount }
}

function shouldShowOverviewCard({
  enabled,
  mode,
  rightSidebarOpen,
  nativeSessionPanelOpen = false,
  viewportWidth,
  inConversation,
  subagentCount,
  taskCount,
  artifactCount,
}) {
  if (!enabled || mode === 'off') return false
  if (rightSidebarOpen || nativeSessionPanelOpen) return false
  if (typeof viewportWidth === 'number' && viewportWidth > 0 && viewportWidth < 960) return false
  if (!inConversation) return false
  if (mode === 'always') return true
  return (Number(subagentCount) || 0) > 0 || (Number(taskCount) || 0) > 0 || (Number(artifactCount) || 0) > 0
}

function shouldStartOverviewCollapsed(mode) {
  return String(mode || '').toLowerCase() === 'auto'
}

function ovClamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function ovRectArea(rect) {
  const width = Math.max(0, Number(rect?.right) - Number(rect?.left))
  const height = Math.max(0, Number(rect?.bottom) - Number(rect?.top))
  return width * height
}

function ovIntersectionArea(a, b) {
  const left = Math.max(Number(a.left) || 0, Number(b.left) || 0)
  const top = Math.max(Number(a.top) || 0, Number(b.top) || 0)
  const right = Math.min(Number(a.right) || 0, Number(b.right) || 0)
  const bottom = Math.min(Number(a.bottom) || 0, Number(b.bottom) || 0)
  return Math.max(0, right - left) * Math.max(0, bottom - top)
}

/**
 * Pick a fixed-card position that does not cover a known DSH floating surface.
 * The controller supplies only visible, top-right candidates, so this remains
 * deterministic and cheap while still allowing a bottom or left-shift fallback.
 */
function computeOverviewCardPlacement(options = {}) {
  const viewportWidth = Math.max(320, Number(options.viewportWidth) || 1280)
  const viewportHeight = Math.max(240, Number(options.viewportHeight) || 900)
  const cardWidth = ovClamp(Number(options.cardWidth) || 228, 160, viewportWidth - 24)
  const cardHeight = ovClamp(Number(options.cardHeight) || 420, 120, viewportHeight - 24)
  const safeRight = Math.max(8, Number(options.safeRight) || 14)
  const safeBottom = Math.max(8, Number(options.safeBottom) || 16)
  const headerBottom = Math.max(Number(options.safeTop) || 48, Number(options.headerBottom) || 56)
  const gap = Math.max(6, Number(options.gap) || 10)
  const maxTop = Math.max(headerBottom, viewportHeight - cardHeight - safeBottom)
  const top = Math.min(headerBottom + gap, maxTop)
  const bottom = Math.max(headerBottom, viewportHeight - cardHeight - safeBottom)
  const shiftRight = safeRight + cardWidth + gap
  const rawOccluders = Array.isArray(options.occluders) ? options.occluders : []
  const occluders = rawOccluders.filter((rect) => ovRectArea(rect) > 0)
  const candidates = [
    { placement: 'top-right', top, right: safeRight },
    { placement: 'bottom-right', top: bottom, right: safeRight },
    { placement: 'top-right-shifted', top, right: shiftRight },
  ].map((candidate, order) => ({
    ...candidate,
    order,
    right: ovClamp(candidate.right, safeRight, Math.max(safeRight, viewportWidth - cardWidth - 12)),
  }))
  const scored = candidates.map((candidate) => {
    const left = viewportWidth - candidate.right - cardWidth
    const rect = { left, top: candidate.top, right: left + cardWidth, bottom: candidate.top + cardHeight }
    const collisionArea = occluders.reduce((sum, occluder) => sum + ovIntersectionArea(rect, occluder), 0)
    return { ...candidate, left, collisionArea }
  })
  scored.sort((a, b) => a.collisionArea - b.collisionArea || a.order - b.order)
  const chosen = scored[0]
  if (!chosen || chosen.collisionArea > 0) {
    return { hidden: true, placement: 'yield', top, right: safeRight, left: viewportWidth - safeRight - cardWidth, collisionArea: chosen?.collisionArea || 0 }
  }
  const { order, ...result } = chosen
  return { hidden: false, ...result }
}

function isEditSummaryLabel(label) {
  return /^(?:已编辑\s*\d+\s*个文件|\d+\s*个文件已修改|edited\s+\d+\s+files?|\d+\s+files?\s+changed)$/i.test(label.trim())
}

function ovCreateSvgIcon(paths, className = 'op-ov-ico', size = 14) {
  const mk = (tag) => (typeof document.createElementNS === 'function'
    ? document.createElementNS(OV_SVG_NS, tag)
    : document.createElement(tag))
  const svg = mk('svg')
  svg.setAttribute('viewBox', '0 0 16 16')
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '1.4')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('class', className)
  for (const d of paths) {
    const p = mk('path')
    p.setAttribute('d', d)
    svg.appendChild(p)
  }
  return svg
}

const OV_ICONS = Object.freeze({
  review: ['M9.5 2H4a1.2 1.2 0 0 0-1.2 1.2v9.6A1.2 1.2 0 0 0 4 14h8a1.2 1.2 0 0 0 1.2-1.2V5.7L9.5 2z', 'M9.5 2v3.7h3.7', 'M5.5 9.4l1.6 1.6 3.4-3.4'],
  files: ['M4 2.2h5.2L12.8 5.8V13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1z', 'M9.2 2.2v3.6h3.6', 'M5.5 8.5h5', 'M5.5 11h3.4'],
  terminal: ['M2.2 3.2h11.6a1 1 0 0 1 1 1v7.6a1 1 0 0 1-1 1H2.2a1 1 0 0 1-1-1V4.2a1 1 0 0 1 1-1z', 'M4.8 6.4L7 8.4l-2.2 2', 'M8.5 10.4h2.8'],
  plugins: ['M6.3 2.5a1.5 1.5 0 0 1 3 0v1.1h2.4a1 1 0 0 1 1 1v2.4h1.1a1.5 1.5 0 0 1 0 3h-1.1v2.4a1 1 0 0 1-1 1H4.3a1 1 0 0 1-1-1V4.6a1 1 0 0 1 1-1h2V2.5z'],
  artifact: ['M4 2.2h5.2L12.8 5.8V13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1z', 'M9.2 2.2v3.6h3.6', 'M5.6 9.2h4.8'],
  chevronDown: ['M4.2 6.2L8 10l3.8-3.8'],
  chevronRight: ['M6.2 4.2L10 8l-3.8 3.8'],
  panelRightClose: ['M2.2 2.8h11.6a1 1 0 0 1 1 1v8.4a1 1 0 0 1-1 1H2.2a1 1 0 0 1-1-1V3.8a1 1 0 0 1 1-1z', 'M10.2 2.8v10.4', 'M5.4 6.2L7.4 8l-2 1.8'],
  panelRightOpen: ['M2.2 2.8h11.6a1 1 0 0 1 1 1v8.4a1 1 0 0 1-1 1H2.2a1 1 0 0 1-1-1V3.8a1 1 0 0 1 1-1z', 'M10.2 2.8v10.4', 'M7.4 6.2L5.4 8l2 1.8'],
})

function ovIsElementVisible(el) {
  if (!el || !el.isConnected) return false
  try {
    const rect = typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null
    if (rect && (rect.width <= 0 || rect.height <= 0)) return false
    if (typeof getComputedStyle === 'function') {
      const st = getComputedStyle(el)
      if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') return false
    }
    return true
  } catch {
    return false
  }
}

function createOverviewCardController(store, ctx, deps = {}) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {}, refresh() {} }
  }

  let disposed = false
  let collapsed = false
  let subExpanded = false
  let taskExpanded = false
  let artExpanded = true
  let watchedSessionId = null
  let lastSessionId = null
  let lastOverviewMode = null
  let releaseJobWatch = null
  let pollTimer = null
  let revealRafId = 0
  let wantsCardVisible = false
  let hasAnimatedEntry = false
  let lastRenderSig = ''
  let shownNodes = []
  const headerListeners = new Set()
  let headerSnap = { showButton: false, open: false, running: false, totalCount: 0, label: 'Overview' }

  const publishHeaderSnap = (next) => {
    if (
      next.showButton === headerSnap.showButton
      && next.open === headerSnap.open
      && next.running === headerSnap.running
      && next.totalCount === headerSnap.totalCount
      && next.label === headerSnap.label
    ) return
    headerSnap = next
    for (const fn of headerListeners) {
      try { fn(headerSnap) } catch { /* ignore */ }
    }
  }

  const card = document.createElement('aside')
  card.id = OV_CARD_ID
  card.setAttribute('aria-label', createTranslator(store.get().language).t('ovAriaLabel'))
  card.setAttribute('data-visible', '0')
  card.setAttribute('data-collapsed', '0')
  card.setAttribute('data-running', '0')

  const rim = document.createElement('div')
  rim.className = 'op-ov-rim'
  rim.setAttribute('aria-hidden', 'true')
  card.appendChild(rim)

  const inner = document.createElement('div')
  inner.className = 'op-ov-inner'
  card.appendChild(inner)

  // Header
  const headBtn = document.createElement('button')
  headBtn.type = 'button'
  headBtn.className = 'op-ov-head'
  const titleWrap = document.createElement('span')
  titleWrap.className = 'op-ov-title-wrap'
  const liveDot = document.createElement('span')
  liveDot.className = 'op-ov-live-dot'
  const titleSpan = document.createElement('span')
  titleSpan.className = 'op-ov-title'
  titleWrap.appendChild(liveDot)
  titleWrap.appendChild(titleSpan)

  const headRight = document.createElement('span')
  headRight.className = 'op-ov-head-right'
  const pillCount = document.createElement('span')
  pillCount.className = 'op-ov-pill-count'
  const headChev = ovCreateSvgIcon(OV_ICONS.panelRightClose, 'op-ov-chevron')
  headRight.appendChild(pillCount)
  headRight.appendChild(headChev)
  headBtn.appendChild(titleWrap)
  headBtn.appendChild(headRight)
  inner.appendChild(headBtn)

  const body = document.createElement('div')
  body.className = 'op-ov-body'
  inner.appendChild(body)

  // Quick actions group
  const actionsGroup = document.createElement('div')
  actionsGroup.className = 'op-ov-group'
  body.appendChild(actionsGroup)

  const mkActionRow = (iconKey, onClick) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'op-ov-row'
    const ico = ovCreateSvgIcon(OV_ICONS[iconKey])
    const lbl = document.createElement('span')
    lbl.className = 'op-ov-row-label'
    btn.appendChild(ico)
    btn.appendChild(lbl)
    btn.addEventListener('click', (e) => {
      e.stopPropagation()
      onClick()
    })
    return { btn, lbl }
  }

  const getService = (name) => {
    try {
      if (ctx && typeof ctx.get === 'function') return ctx.get(name)
      return ctx?.[name]
    } catch {
      return undefined
    }
  }

  const openSidebarTab = (type, fallbackLabel, dshTabKinds = [type]) => {
    try {
      const bs = getService('betterSidebar')
      if (bs && typeof bs.openTab === 'function') {
        bs.openTab({ type, title: fallbackLabel })
        return true
      }
    } catch { /* ignore */ }
    try {
      const sr = getService('sidebarRight')
      if (sr && typeof sr.openTab === 'function') {
        for (const kind of dshTabKinds) {
          try {
            sr.openTab(kind)
            return true
          } catch { /* try next registered kind */ }
        }
      }
    } catch { /* ignore */ }
    try {
      const expandBtn = document.querySelector('[data-sidebar-right-expand]')
      if (expandBtn && typeof expandBtn.click === 'function') {
        expandBtn.click()
        return true
      }
    } catch { /* ignore */ }
    return false
  }

  const openPluginsView = () => {
    try {
      const navCandidates = document.querySelectorAll('nav button, nav a, aside button, aside a, [role="navigation"] button, [role="navigation"] a')
      for (const node of navCandidates) {
        if (!ovIsElementVisible(node)) continue
        const txt = String(node.textContent || '').trim()
        if (txt === '插件' || txt === 'Plugins') {
          node.click()
          return true
        }
      }
    } catch { /* ignore */ }
    try {
      if (deps.studio && typeof deps.studio.open === 'function') {
        deps.studio.open()
        return true
      }
    } catch { /* ignore */ }
    return false
  }

  const rowReview = mkActionRow('review', () => openSidebarTab('git', 'Git', ['changes-review', 'git']))
  const rowFiles = mkActionRow('files', () => openSidebarTab('editor', 'Files', ['files', 'editor']))
  const rowTerminal = mkActionRow('terminal', () => openSidebarTab('terminal', 'Terminal', ['terminal']))
  const rowPlugins = mkActionRow('plugins', openPluginsView)
  const rowOutline = mkActionRow('artifact', () => deps.turnOutline?.open())
  rowOutline.btn.className += ' op-ov-outline'
  actionsGroup.appendChild(rowOutline.btn)
  actionsGroup.appendChild(rowReview.btn)
  actionsGroup.appendChild(rowFiles.btn)
  actionsGroup.appendChild(rowTerminal.btn)
  actionsGroup.appendChild(rowPlugins.btn)

  const mkDivider = () => {
    const d = document.createElement('div')
    d.className = 'op-ov-divider'
    d.setAttribute('aria-hidden', 'true')
    return d
  }

  const mkAccordion = (initialExpanded, onToggle) => {
    const wrap = document.createElement('div')
    wrap.className = 'op-ov-group'
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'op-ov-sec-head'
    btn.setAttribute('aria-expanded', initialExpanded ? 'true' : 'false')
    const lbl = document.createElement('span')
    const count = document.createElement('span')
    count.className = 'op-ov-sec-count'
    count.textContent = '0'
    const chev = ovCreateSvgIcon(OV_ICONS.chevronRight, 'op-ov-sec-chev')
    btn.appendChild(lbl)
    btn.appendChild(count)
    btn.appendChild(chev)

    const list = document.createElement('div')
    list.className = 'op-ov-sec-list'
    if (!initialExpanded) list.hidden = true

    btn.addEventListener('click', (e) => {
      e.stopPropagation()
      onToggle()
    })
    wrap.appendChild(btn)
    wrap.appendChild(list)
    return { wrap, btn, lbl, count, list }
  }

  body.appendChild(mkDivider())
  const secSubagents = mkAccordion(subExpanded, () => {
    subExpanded = !subExpanded
    secSubagents.btn.setAttribute('aria-expanded', subExpanded ? 'true' : 'false')
    secSubagents.list.hidden = !subExpanded
  })
  body.appendChild(secSubagents.wrap)

  body.appendChild(mkDivider())
  const secTasks = mkAccordion(taskExpanded, () => {
    taskExpanded = !taskExpanded
    secTasks.btn.setAttribute('aria-expanded', taskExpanded ? 'true' : 'false')
    secTasks.list.hidden = !taskExpanded
  })
  body.appendChild(secTasks.wrap)

  body.appendChild(mkDivider())
  const secArtifacts = mkAccordion(artExpanded, () => {
    artExpanded = !artExpanded
    secArtifacts.btn.setAttribute('aria-expanded', artExpanded ? 'true' : 'false')
    secArtifacts.list.hidden = !artExpanded
  })
  body.appendChild(secArtifacts.wrap)

  const setCardVisible = (nextVisible, animateFromRight = false) => {
    wantsCardVisible = nextVisible
    if (revealRafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(revealRafId)
      revealRafId = 0
    }
    if (!nextVisible) {
      card.setAttribute('data-visible', '0')
      return
    }
    const alreadyOpen = card.getAttribute('data-visible') === '1'
    if (alreadyOpen && !animateFromRight) return
    if (typeof requestAnimationFrame === 'function' && (!hasAnimatedEntry || animateFromRight)) {
      hasAnimatedEntry = true
      card.setAttribute('data-visible', '0')
      revealRafId = requestAnimationFrame(() => {
        revealRafId = requestAnimationFrame(() => {
          revealRafId = 0
          if (!disposed && wantsCardVisible) {
            card.setAttribute('data-visible', '1')
          }
        })
      })
    } else {
      hasAnimatedEntry = true
      card.setAttribute('data-visible', '1')
    }
  }

  const toggleCollapsed = () => {
    collapsed = !collapsed
    card.setAttribute('data-collapsed', collapsed ? '1' : '0')
    headBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true')
    if (collapsed) {
      setCardVisible(false)
    } else {
      setCardVisible(true, true)
    }
    const cfg = store.get()
    const { t } = createTranslator(cfg.language)
    card.setAttribute('aria-label', t('ovAriaLabel'))
    publishHeaderSnap({
      ...headerSnap,
      open: headerSnap.showButton && !collapsed,
      label: collapsed ? t('ovToggleOpen') : t('ovToggleClose'),
    })
  }

  headBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    if (!collapsed) toggleCollapsed()
  })

  // Pointer-proximity optical rim inside card (zero animation loop)
  const onPointerMove = (e) => {
    try {
      const rect = card.getBoundingClientRect()
      card.style.setProperty('--op-ov-px', `${(e.clientX - rect.left).toFixed(1)}px`)
      card.style.setProperty('--op-ov-py', `${(e.clientY - rect.top).toFixed(1)}px`)
      card.style.setProperty('--op-ov-hover', '1')
    } catch { /* ignore */ }
  }
  const onPointerLeave = () => {
    try {
      card.style.setProperty('--op-ov-hover', '0')
    } catch { /* ignore */ }
  }
  card.addEventListener('pointermove', onPointerMove, { passive: true })
  card.addEventListener('pointerleave', onPointerLeave, { passive: true })

  document.body.appendChild(card)

  // Integrate toggle button directly into DSH's native top-right session header bar
  const React = deps.React || null
  let disposeHeaderSlot = null
  const registerHeaderSlot = (scope) => {
    if (disposeHeaderSlot || !React || !scope) return false
    const slots = typeof scope.get === 'function' ? (scope.get('slots') || scope.slots) : scope.slots
    if (!slots || typeof slots.register !== 'function' || typeof slots.inject !== 'function') return false
    const h = React.createElement
    const OverviewHeaderToggle = () => {
      const [snap, setSnap] = React.useState(() => headerSnap)
      React.useEffect(() => {
        setSnap(headerSnap)
        headerListeners.add(setSnap)
        return () => { headerListeners.delete(setSnap) }
      }, [])
      if (!snap.showButton) return null
      const iconPaths = snap.open ? OV_ICONS.panelRightClose : OV_ICONS.panelRightOpen
      return h(
        'button',
        {
          type: 'button',
          className: 'op-ov-header-toggle',
          'data-op-ov-header-toggle': '1',
          'data-active': snap.open ? '1' : '0',
          'data-running': snap.running ? '1' : '0',
          'aria-label': snap.label,
          'aria-pressed': snap.open,
          title: snap.label,
          onClick: (ev) => {
            if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation()
            toggleCollapsed()
          },
        },
        h(
          'svg',
          {
            viewBox: '0 0 16 16',
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: '1.45',
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
            'aria-hidden': 'true',
          },
          iconPaths.map((d, idx) => h('path', { key: idx, d }))
        ),
        snap.running ? h('span', { className: 'op-ov-header-dot', 'aria-hidden': 'true' }) : null
      )
    }
    try {
      disposeHeaderSlot = slots.inject(OV_HEADER_SLOT_NAME, () => slots.register({
        name: OV_HEADER_SLOT_NAME,
        id: OV_HEADER_SLOT_ID,
        order: 12,
        label: () => createTranslator(store.get().language).t('ovSlotLabel'),
        registrant: 'dsh-obsidian-prism',
      }, OverviewHeaderToggle))
      return true
    } catch {
      disposeHeaderSlot = null
      return false
    }
  }
  let disposeHeaderInject = null
  try {
    if (!registerHeaderSlot(ctx) && ctx && typeof ctx.inject === 'function') {
      disposeHeaderInject = ctx.inject(['slots'], (child) => {
        try { registerHeaderSlot(child) } catch { /* fail-open */ }
      })
    }
  } catch { /* fail-open */ }

  const readRightSidebarOpen = () => {
    try {
      // DSH 0.3.0+ DockKit SidebarPanel sets boolean `data-sidebar-right-open` (value "" or "true") when expanded
      for (const el of document.querySelectorAll('[data-sidebar-right-open]')) {
        const val = el.getAttribute ? el.getAttribute('data-sidebar-right-open') : null
        if (val !== 'false' && ovIsElementVisible(el)) return true
      }
      for (const el of document.querySelectorAll('[data-sidebar-right-expand]')) {
        if (ovIsElementVisible(el)) return false
      }
      for (const el of document.querySelectorAll('[data-sidebar-right-toggle]')) {
        if (ovIsElementVisible(el)) return true
      }
      const sr = getService('sidebarRight')
      if (typeof sr?.isExpanded === 'function') return Boolean(sr.isExpanded())
    } catch { /* ignore */ }
    return false
  }

  // DSH 0.3.0+ ships a native top-right floating/docked Session Panel (`[data-session-panel]`).
  // Auto-yield Prism's Overview card whenever the native panel is open so the two never overlap.
  const readNativeSessionPanelOpen = () => {
    try {
      for (const el of document.querySelectorAll('[data-session-panel]')) {
        if (el.getAttribute && el.getAttribute('data-session-panel-motion') === 'exit') continue
        if (ovIsElementVisible(el)) return true
      }
    } catch { /* ignore */ }
    return false
  }

  const readActiveSessionId = () => prismSessionId(ctx)

  const detectInConversation = (activeSessionId) => {
    if (activeSessionId) return true
    try {
      const composer = document.querySelector('[data-composer-card], [contenteditable="true"], textarea')
      return Boolean(composer && ovIsElementVisible(composer))
    } catch {
      return false
    }
  }

  const scanDomSubagentBadge = () => {
    try {
      const candidates = document.querySelectorAll('header button, header span, [class*="header"] button, [class*="topBar"] button')
      for (const el of candidates) {
        if (!ovIsElementVisible(el)) continue
        const txt = String(el.textContent || '').trim()
        if (!txt || txt.length > 40) continue
        const m = /(\d+)\s*(?:个子智能体|subagents?)/i.exec(txt)
        if (m) return Number(m[1]) || 0
      }
    } catch { /* ignore */ }
    return 0
  }

  const nodeIds = new WeakMap()
  let nextId = 0
  const scanArtifacts = (activeSessionId) => {
    const results = []
    const seenKeys = new Set()

    // 1. Live DSH plan / artifact / deliverable DOM cards in current conversation
    // Exclude `[data-changed-files]` edit-count summary bars (`已编辑 N 个文件`) so only
    // genuine artifact/plan/presented document cards appear in Artifacts.
    try {
      const nodes = document.querySelectorAll('[data-plan-card], [data-plan-artifacts] button, [data-presented-file], [data-testid*="artifact-card"], [class*="planCard"]')
      for (const node of nodes) {
        if (!ovIsElementVisible(node) || !prismOwnsNode(node, activeSessionId) ||
          node.closest('[hidden],[inert],[aria-hidden="true"],[role="dialog"],[data-changed-files]')) continue
        const heading = node.querySelector('h1, h2, h3, h4, strong, [class*="title"]')
        const rawLabel = String(heading?.textContent || node.getAttribute('aria-label') || node.textContent || '').trim()
        const label = rawLabel.split('\n')[0].trim()
        if (!label || isEditSummaryLabel(label)) continue
        // Titles are display text only. Never collapse unnamed nodes by text.
        const id = node.getAttribute('data-artifact-id') || node.getAttribute('data-document-id')
        if (!id && !nodeIds.has(node)) nodeIds.set(node, ++nextId)
        const key = JSON.stringify([activeSessionId, id ? 'doc' : 'node', id || nodeIds.get(node)])
        if (seenKeys.has(key)) continue
        seenKeys.add(key)
        const path = activeSessionId ? explicitPrismPath(node.getAttribute('data-file-path')) : ''
        results.push({ key, label, kind: 'dom', node, path })
      }
    } catch { /* ignore */ }

    // 2. Open right-sidebar tabs bound to the active session (files/diffs/previews)
    try {
      const sr = getService('sidebarRight')
      const openTabs = typeof sr?.openTabs?.getSnapshot === 'function' ? sr.openTabs.getSnapshot() : null
      if (Array.isArray(openTabs)) {
        const activeId = activeSessionId === undefined || activeSessionId === null ? '' : String(activeSessionId)
        const scope = nativeSessionScope(getService, activeId)
        for (const tab of openTabs) {
          if (!tab?.tabId || (tab.sessionId !== undefined && tab.sessionId !== null && String(tab.sessionId) !== activeId)) continue
          if (tab.kind === 'subagent' || tab.kind === 'terminal') continue
          const path = nativeTabPath(tab, scope)
          const label = String(tab.title || path.split(/[\\/]/).pop() || tab.contentId || tab.kind || '').trim()
          if (!label) continue
          const key = JSON.stringify([activeId, 'tab', tab.tabId, tab.contentId || ''])
          if (seenKeys.has(key)) continue
          seenKeys.add(key)
          results.push({ key, label, kind: 'tab', tabId: tab.tabId, path })
        }
      }
    } catch { /* ignore */ }

    return results
  }

  const resolveArtifact = (art, session) => {
    if (disposed || session !== readActiveSessionId()) return null
    return scanArtifacts(session).find(x => x.key === art.key && x.label === art.label && x.path === art.path)
  }
  const activateArtifact = (art, session) => {
    const current = resolveArtifact(art, session)
    if (!current) { render(); return }
    if (current.kind === 'dom') {
      deps.reading?.remember(current.node)
      current.node.scrollIntoView?.({ behavior: 'instant', block: 'center' })
    } else {
      try { getService('sidebarRight')?.focus?.(current.tabId) } catch { /* tab just closed */ }
    }
  }
  const picker = createArtifactPicker({
    read: readActiveSessionId, scan: scanArtifacts, resolve: resolveArtifact, activate: activateArtifact, store,
    nativeActions: (art, session) => nativeArtifactActions(getService, art, session),
  })
  let outlineOnly = false

  const syncJobWatcher = (activeSessionId, visible) => {
    const targetId = visible && activeSessionId ? activeSessionId : null
    if (targetId === watchedSessionId) return
    if (typeof releaseJobWatch === 'function') {
      try { releaseJobWatch() } catch { /* ignore */ }
      releaseJobWatch = null
    }
    watchedSessionId = targetId
    if (!targetId) return
    try {
      const jobsSvc = getService('jobs')
      if (jobsSvc && typeof jobsSvc.watchRows === 'function') {
        releaseJobWatch = jobsSvc.watchRows(targetId)
      }
    } catch { /* ignore */ }
  }

  let lastTopPx = -1
  let lastRightPx = -1
  let needTopSync = true

  const readHeaderBottom = () => {
    let bottom = 56
    try {
      const nodes = document.querySelectorAll(
        'header, [role="banner"], [data-topbar], [data-sidebar-right-expand], [data-op-ov-header-toggle="1"]',
      )
      for (const el of nodes) {
        if (!ovIsElementVisible(el)) continue
        const rect = el.getBoundingClientRect?.()
        if (!rect || rect.top > 180 || rect.height > 180) continue
        bottom = Math.max(bottom, Number(rect.bottom) || 0)
      }
    } catch { /* ignore */ }
    return bottom
  }

  const readTopRightOccluders = () => {
    const result = []
    try {
      const nodes = document.querySelectorAll([
        '[data-session-panel]',
        '[data-dsh-plugin-panel]',
        '[data-dsh-floating-panel]',
        '[data-dsh-modal]',
        '[data-sidebar-right-panel]',
        '[role="dialog"]',
      ].join(','))
      for (const el of nodes) {
        if (el === card || card.contains?.(el) || !ovIsElementVisible(el)) continue
        const rect = el.getBoundingClientRect?.()
        if (!rect || rect.width < 120 || rect.height < 48 || rect.top > (window.innerHeight || 900) * 0.78) continue
        if (rect.right < (window.innerWidth || 1280) * 0.52) continue
        result.push({ left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom })
      }
    } catch { /* ignore */ }
    return result
  }

  const syncTopOffset = (force = false) => {
    if (!force && !needTopSync) return
    needTopSync = false
    const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1280
    const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 900
    const cardRect = card.getBoundingClientRect?.()
    const placement = computeOverviewCardPlacement({
      viewportWidth,
      viewportHeight,
      cardWidth: cardRect?.width || 228,
      cardHeight: cardRect?.height || 420,
      headerBottom: readHeaderBottom(),
      occluders: readTopRightOccluders(),
    })
    const topPx = Math.round(placement.top)
    const rightPx = Math.round(placement.right)
    try {
      card.style.setProperty('--op-ov-top', `${topPx}px`)
      card.style.setProperty('--op-ov-right', `${rightPx}px`)
      card.setAttribute('data-collision', placement.hidden ? '1' : '0')
    } catch { /* ignore */ }
    if (topPx !== lastTopPx || rightPx !== lastRightPx) {
      lastTopPx = topPx
      lastRightPx = rightPx
      card.style.top = `${topPx}px`
      card.style.right = `${rightPx}px`
    }
    return placement
  }

  const clearChildren = (node) => {
    while (node.firstChild) node.removeChild(node.firstChild)
  }

  const render = () => {
    if (disposed) return
    deps.turnOutline?.sync()
    deps.reading?.sync()
    const cfg = store.get()
    const { t } = createTranslator(cfg.language)

    if (!cfg.enabled || cfg.overviewCardMode === 'off' || document.hidden) {
      picker.sync()
      if (pollTimer) clearInterval(pollTimer)
      pollTimer = null
      syncJobWatcher(null, false)
      setCardVisible(false)
      publishHeaderSnap({ showButton: false, open: false, running: false, totalCount: 0, label: t('ovToggleOpen') })
      return
    }
    if (!pollTimer) pollTimer = setInterval(render, 650)
    const rightOpen = readRightSidebarOpen()
    const nativePanelOpen = readNativeSessionPanelOpen()
    const activeSessionId = readActiveSessionId()
    const inConversation = detectInConversation(activeSessionId)

    const sessSvc = getService('sessions')
    const sessSnap = typeof sessSvc?.list?.getSnapshot === 'function' ? sessSvc.list.getSnapshot() : null
    const byId = sessSnap?.byId || {}
    const activeRow = activeSessionId ? byId[activeSessionId] : null

    const subData = collectSessionSubagents(byId, activeSessionId)
    const domSubCount = subData.items.length === 0 ? scanDomSubagentBadge() : 0
    const subagentCount = Math.max(subData.items.length, domSubCount)

    const jobsSvc = getService('jobs')
    const jobsSnap = typeof jobsSvc?.state?.getSnapshot === 'function' ? jobsSvc.state.getSnapshot() : null
    const jobData = collectSessionJobs(jobsSnap, subData.treeIds, byId)
    const taskCount = jobData.items.length

    const artifacts = scanArtifacts(activeSessionId)
    picker.sync(artifacts)
    const artifactCount = artifacts.length

    const sessionChanged = activeSessionId !== lastSessionId
    const modeChanged = cfg.overviewCardMode !== lastOverviewMode
    if (sessionChanged || modeChanged) {
      lastSessionId = activeSessionId
      lastOverviewMode = cfg.overviewCardMode
      collapsed = shouldStartOverviewCollapsed(cfg.overviewCardMode)
      card.setAttribute('data-collapsed', collapsed ? '1' : '0')
      headBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true')
    }

    // Keep plain chats quiet, but let the user explicitly open the overview via its native header toggle.
    const quiet = cfg.overviewCardMode === 'auto' && !!deps.turnOutline && cfg.turnOutline &&
      !artifactCount && !subagentCount && !taskCount && !!document.querySelector('[data-user-message],[data-message-bubble],[data-message-role="user"]')
    if (quiet && (!outlineOnly || sessionChanged)) {
      collapsed = true
      card.setAttribute('data-collapsed', '1')
      headBtn.setAttribute('aria-expanded', 'false')
    } else if (outlineOnly && !quiet) {
      collapsed = false
      card.setAttribute('data-collapsed', '0')
      headBtn.setAttribute('aria-expanded', 'true')
    }
    outlineOnly = quiet
    const eligible = shouldShowOverviewCard({
      enabled: cfg.enabled,
      mode: quiet ? 'always' : cfg.overviewCardMode || 'auto',
      rightSidebarOpen: rightOpen,
      nativeSessionPanelOpen: nativePanelOpen,
      viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 1280,
      inConversation,
      subagentCount,
      taskCount,
      artifactCount,
    })

    syncJobWatcher(activeSessionId, eligible)
    if (!eligible) {
      setCardVisible(false)
      publishHeaderSnap({
        showButton: false,
        open: false,
        running: false,
        totalCount: 0,
        label: t('ovToggleOpen'),
      })
      return
    }

    const placement = syncTopOffset(sessionChanged || !wantsCardVisible)
    if (placement?.hidden) {
      setCardVisible(false)
      publishHeaderSnap({
        showButton: false,
        open: false,
        running: false,
        totalCount: 0,
        label: t('ovToggleOpen'),
      })
      return
    }

    const isRunning = Boolean(activeRow?.running) || subData.runningCount > 0 || jobData.runningCount > 0
    card.setAttribute('data-running', isRunning ? '1' : '0')

    const totalCount = subagentCount + taskCount + artifactCount
    const isOpen = !collapsed

    publishHeaderSnap({
      showButton: true,
      open: isOpen,
      running: isRunning,
      totalCount,
      label: isOpen ? t('ovToggleClose') : t('ovToggleOpen'),
    })

    if (collapsed) {
      setCardVisible(false)
    } else {
      setCardVisible(true, sessionChanged)
    }
    const sig = [
      cfg.turnOutline,
      cfg.language,
      isRunning ? 1 : 0,
      subagentCount,
      subData.runningCount,
      taskCount,
      jobData.runningCount,
      artifactCount,
      activeSessionId,
      subData.items.slice(0, 8).map((x) => `${x.id}:${x.running ? 1 : 0}:${x.title}`).join('|'),
      jobData.items.slice(0, 8).map((x) => `${x.id}:${x.status}:${x.label}`).join('|'),
      JSON.stringify(artifacts.slice(0, 8).map(x => [x.key, x.label, x.path])),
    ].join('::')

    // Virtualized cards may be replaced in place without a change to their labels.
    const nodes = artifacts.slice(0, 8).map((a) => a.node)
    if (sig === lastRenderSig && nodes.every((n, i) => shownNodes[i] === n)) return
    shownNodes = nodes
    lastRenderSig = sig

    // Labels
    titleSpan.textContent = t('ovTitle')
    pillCount.textContent = String(totalCount)
    pillCount.setAttribute('data-nonzero', totalCount > 0 ? '1' : '0')
    rowReview.lbl.textContent = t('ovReview')
    rowFiles.lbl.textContent = t('ovFiles')
    rowTerminal.lbl.textContent = t('ovTerminal')
    rowPlugins.lbl.textContent = t('ovPlugins')
    rowOutline.lbl.textContent = t('turnOutline')
    rowOutline.btn.hidden = !deps.turnOutline || !cfg.turnOutline
    rowOutline.btn.title = t('outlineDesc')

    secSubagents.lbl.textContent = t('ovSubagents')
    secSubagents.count.textContent = String(subagentCount)
    secSubagents.btn.setAttribute('data-sec-running', subData.runningCount > 0 ? '1' : '0')

    secTasks.lbl.textContent = t('ovTasks')
    secTasks.count.textContent = String(taskCount)
    secTasks.btn.setAttribute('data-sec-running', jobData.runningCount > 0 ? '1' : '0')

    secArtifacts.lbl.textContent = t('ovArtifacts')
    secArtifacts.count.textContent = String(artifactCount)

    // Render subagent rows
    clearChildren(secSubagents.list)
    if (subData.items.length === 0) {
      if (domSubCount > 0) {
        const openRow = document.createElement('button')
        openRow.type = 'button'
        openRow.className = 'op-ov-item'
        const dot = document.createElement('span')
        dot.className = 'op-ov-item-dot'
        const txt = document.createElement('span')
        txt.className = 'op-ov-item-text'
        txt.textContent = t('ovOpenSubagentPanel')
        openRow.appendChild(dot)
        openRow.appendChild(txt)
        openRow.addEventListener('click', () => openSidebarTab('subagent', t('ovSubagents')))
        secSubagents.list.appendChild(openRow)
      } else {
        const empty = document.createElement('div')
        empty.className = 'op-ov-empty'
        empty.textContent = t('ovEmpty')
        secSubagents.list.appendChild(empty)
      }
    } else {
      for (const item of subData.items.slice(0, 8)) {
        const rowBtn = document.createElement('button')
        rowBtn.type = 'button'
        rowBtn.className = 'op-ov-item'
        rowBtn.setAttribute('data-row-running', item.running ? '1' : '0')
        rowBtn.title = item.title
        const dot = document.createElement('span')
        dot.className = 'op-ov-item-dot'
        const txt = document.createElement('span')
        txt.className = 'op-ov-item-text'
        txt.textContent = item.title
        rowBtn.appendChild(dot)
        rowBtn.appendChild(txt)
        rowBtn.addEventListener('click', () => {
          try {
            const ws = getService('uiWorkspace')
            if (ws && typeof ws.openSession === 'function') {
              ws.openSession(item.id)
              return
            }
          } catch { /* ignore */ }
          openSidebarTab('subagent', t('ovSubagents'))
        })
        secSubagents.list.appendChild(rowBtn)
      }
    }

    // Render background task rows
    clearChildren(secTasks.list)
    if (jobData.items.length === 0) {
      const empty = document.createElement('div')
      empty.className = 'op-ov-empty'
      empty.textContent = t('ovEmpty')
      secTasks.list.appendChild(empty)
    } else {
      for (const job of jobData.items.slice(0, 8)) {
        const rowBtn = document.createElement('button')
        rowBtn.type = 'button'
        rowBtn.className = 'op-ov-item'
        rowBtn.setAttribute('data-row-running', job.running ? '1' : '0')
        rowBtn.setAttribute('data-row-status', job.status)
        rowBtn.title = job.label
        const dot = document.createElement('span')
        dot.className = 'op-ov-item-dot'
        const txt = document.createElement('span')
        txt.className = 'op-ov-item-text'
        txt.textContent = job.label
        rowBtn.appendChild(dot)
        rowBtn.appendChild(txt)
        rowBtn.addEventListener('click', () => openSidebarTab('subagent', t('ovTasks')))
        secTasks.list.appendChild(rowBtn)
      }
    }

    // Render artifact rows
    clearChildren(secArtifacts.list)
    if (artifacts.length === 0) {
      const empty = document.createElement('div')
      empty.className = 'op-ov-empty'
      empty.textContent = t('ovEmpty')
      secArtifacts.list.appendChild(empty)
    } else {
      for (const art of artifacts.slice(0, 8)) {
        const rowBtn = document.createElement('button')
        rowBtn.type = 'button'
        rowBtn.className = 'op-ov-item'
        rowBtn.title = art.path || art.label
        const ico = ovCreateSvgIcon(OV_ICONS.artifact)
        const txt = document.createElement('span')
        txt.className = 'op-ov-item-text'
        txt.textContent = art.label
        rowBtn.appendChild(ico)
        rowBtn.appendChild(txt)
        rowBtn.addEventListener('click', () => activateArtifact(art,activeSessionId))
        secArtifacts.list.appendChild(rowBtn)
      }
      const more = document.createElement('button')
      more.type = 'button'
      more.className = 'op-ov-row op-ov-all'
      more.textContent = t('artifactAll') + ' · ' + artifactCount
      more.addEventListener('click', () => {
        if (activeSessionId === readActiveSessionId()) picker.open()
        else render()
      })
      secArtifacts.list.appendChild(more)
    }
  }

  // Event-driven subscriptions
  const unsubs = []
  unsubs.push(store.subscribe(() => render()))

  try {
    const sessSvc = getService('sessions')
    if (typeof sessSvc?.list?.subscribe === 'function') {
      unsubs.push(sessSvc.list.subscribe(() => render()))
    }
  } catch { /* ignore */ }

  try {
    const srSvc = getService('sidebarRight')
    if (typeof srSvc?.mounted?.subscribe === 'function') {
      unsubs.push(srSvc.mounted.subscribe(() => render()))
    }
    if (typeof srSvc?.openTabs?.subscribe === 'function') {
      unsubs.push(srSvc.openTabs.subscribe(() => render()))
    }
  } catch { /* ignore */ }

  try {
    const jobsSvc = getService('jobs')
    if (typeof jobsSvc?.state?.subscribe === 'function') {
      unsubs.push(jobsSvc.state.subscribe(() => render()))
    }
  } catch { /* ignore */ }

  const onResize = () => {
    needTopSync = true
    render()
  }
  const onVis = () => render()
  window.addEventListener('resize', onResize, { passive: true })
  document.addEventListener('visibilitychange', onVis)

  render()

  return {
    refresh: render,
    toggle: toggleCollapsed,
    getHeaderState: () => headerSnap,
    dispose() {
      disposed = true
      if (typeof picker.dispose === 'function') picker.dispose()
      else picker.close()
      if (pollTimer) clearInterval(pollTimer)
      if (revealRafId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(revealRafId)
        revealRafId = 0
      }
      if (typeof disposeHeaderSlot === 'function') {
        try { disposeHeaderSlot() } catch { /* ignore */ }
        disposeHeaderSlot = null
      }
      if (typeof disposeHeaderInject === 'function') {
        try { disposeHeaderInject() } catch { /* ignore */ }
        disposeHeaderInject = null
      }
      headerListeners.clear()
      if (typeof releaseJobWatch === 'function') {
        try { releaseJobWatch() } catch { /* ignore */ }
        releaseJobWatch = null
      }
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
      card.removeEventListener('pointermove', onPointerMove)
      card.removeEventListener('pointerleave', onPointerLeave)
      for (const u of unsubs) {
        try { if (typeof u === 'function') u() } catch { /* ignore */ }
      }
      try {
        if (card.parentNode) card.parentNode.removeChild(card)
      } catch { /* ignore */ }
    },
  }
}

    // === src/client/features/session-telemetry.js ===
/**
 * Phase 5+: Obsidian Prism Context Vial & Session Telemetry HUD for DSH.
 *
 * Mirrors Antigravity Obsidian Prism's `pulse-vial-bridge.js` & `home-studio-panel.js`:
 *   - Inline compact smoked-glass telemetry pill in DSH's `conversation.input.right`
 *     toolbar (mini liquid fill bar + live context % + throughput / cache hit)
 *   - Clicking opens a smoked-glass popover floating cleanly above the composer:
 *       Tab 1 ("当前上下文"):
 *         • 24-node physical shallow-water glass vial canvas (toggleable `实体试管` / `极简长条`,
 *           click/drag-to-slosh, rising micro-bubbles, 0fps idle sleep)
 *         • Real DSH `contextPressure` & `contextBreakdown` 3-segment stacked bar
 *           (System & Rules / Messages / Tool Output) with separate capacity and reminder marks
 *         • One-click `/compact` insert/copy action
 *         • 4 real-data KPI tiles (Billed Tokens, Cache Hit Rate, Turns/Speed, Free Window)
 *         • Literary book token equivalent (`《道德经》`/`《三体》`/`《红楼梦》`…)
 *       Tab 2 ("全部会话统计"):
 *         • Cross-session usage rollup across DSH's `sessions.list` with range filter
 *           (`全部` / `30天` / `7天` / `今天`), global cache hit rate, book equivalent,
 *           and clickable top sessions list (`uiWorkspace.openSession`)
 *
 * Security & performance invariants:
 *   - No raw HTML string injection (pure createElement / createElementNS)
 *   - Zero `:has()` selectors, `corner-shape: round` safe
 *   - 100% fail-open via non-blocking Cordis `ctx.inject(['slots', 'sessions'], ...)`
 */





// The color scale is about capacity; it is not the user's /compact reminder.
const PULSE_CAPACITY_PCT = 85

// These projections can arrive after the usage counters, without another turn.
const PULSE_DETAIL_FIELDS = [
  'tps', 'ttftMs', 'llmMs', 'toolMs', 'model', 'cacheRead', 'cacheHitRate',
  'latestCacheRead', 'latestCacheHitRate', 'usedTokens', 'contextWindow',
]

function pulseDetailsChanged(prev, next) {
  return PULSE_DETAIL_FIELDS.some(key => prev[key] !== next[key])
    || next.breakdown.some((seg, i) => seg.tokens !== prev.breakdown[i].tokens || seg.ratio !== prev.breakdown[i].ratio)
}

function contextReminderPercent(value) {
  const n = Number(value)
  return Number.isFinite(n) && n > 1 ? Math.max(60, Math.min(95, Math.round(n))) : 85
}

function contextCapacityBand(fraction) {
  return fraction >= PULSE_CAPACITY_PCT / 100 ? 'crit' : fraction >= 0.70 ? 'warn' : 'ok'
}

function pulseBooleanFlag(value) {
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    return normalized === 'true' || normalized === '1' || normalized === 'running' || normalized === 'stopping' || normalized === 'active'
  }
  return value === true || value === 1
}

function paintContextLimits(track, legend, cfg) {
  const { t } = createTranslator(cfg.language)
  const reminder = cfg.contextGuard ? contextReminderPercent(cfg.contextGuardThreshold) : null
  const together = reminder === PULSE_CAPACITY_PCT
  const capacity = t(together ? 'pulseSharedLimit' : 'pulseCapacityLimit') + ' ' + PULSE_CAPACITY_PCT + '%'
  const notice = reminder === null ? t('pulseReminderOff') : t('pulseReminder') + ' ' + reminder + '%'
  const text = together ? capacity : capacity + ' · ' + notice
  if (legend.textContent === text) return
  legend.textContent = text
  for (const old of track.querySelectorAll('.op-pulse-thresh')) old.remove()
  const mark = (value, kind) => {
    const tick = track.ownerDocument.createElement('i')
    tick.className = 'op-pulse-thresh'
    tick.dataset.kind = kind
    tick.style.left = value + '%'
    tick.setAttribute('aria-hidden', 'true')
    track.appendChild(tick)
  }
  mark(PULSE_CAPACITY_PCT, 'capacity')
  if (!together && reminder !== null) mark(reminder, 'reminder')
}

const VIAL_MODE_STORAGE_KEY = 'dsh.obsidianPrism.vialMode.v1'
const CACHE_MODE_STORAGE_KEY = 'dsh.obsidianPrism.cacheMode.v1'
const POPOVER_ID = 'dsh-prism-pulse-popover'

const BOOK_SCALE = Object.freeze([
  { tokens: 7607, zh: '《道德经》', en: 'Tao Te Ching' },
  { tokens: 27557, zh: '《变形记》', en: 'Metamorphosis' },
  { tokens: 39000, zh: '《动物农场》', en: 'Animal Farm' },
  { tokens: 65763, zh: '《了不起的盖茨比》', en: 'The Great Gatsby' },
  { tokens: 100000, zh: '《哈利·波特与魔法石》', en: 'Harry Potter & the Philosopher’s Stone' },
  { tokens: 136278, zh: '《一九八四》', en: 'Nineteen Eighty-Four' },
  { tokens: 202000, zh: '《三体》', en: 'The Three-Body Problem' },
  { tokens: 307000, zh: '《三体Ⅱ·黑暗森林》', en: 'The Dark Forest' },
  { tokens: 638009, zh: '《三国演义》', en: 'Romance of the Three Kingdoms' },
  { tokens: 783200, zh: '《西游记》', en: 'Journey to the West' },
  { tokens: 903956, zh: '《红楼梦》', en: 'Dream of the Red Chamber' },
  { tokens: 1409000, zh: '《哈利·波特》全集', en: 'the Harry Potter series' },
])

function formatCompactTokens(n) {
  if (!Number.isFinite(n) || n < 0) return '—'
  if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(n >= 1e5 ? 0 : 1).replace(/\.0$/, '')}k`
  return String(Math.round(n))
}

function pickBookEquivalent(tokens, locale = 'zh-CN') {
  if (!Number.isFinite(tokens) || tokens < 3500) return ''
  let chosen = BOOK_SCALE[0]
  for (let i = 0; i < BOOK_SCALE.length; i += 1) {
    if (tokens >= BOOK_SCALE[i].tokens * 0.9) chosen = BOOK_SCALE[i]
  }
  const ratio = tokens / chosen.tokens
  const countStr = ratio >= 10
    ? String(Math.round(ratio))
    : ratio.toFixed(1).replace(/\.0$/, '')
  if (locale === 'en') {
    return `Equivalent to ~${countStr}× ${chosen.en}`
  }
  return `累计用量约等于 ${countStr} 本${chosen.zh}`
}

function toFiniteNonNeg(v) {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null
}

function normalizeQuotaWindow(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const used = toFiniteNonNeg(source.usedTokens ?? source.used ?? source.consumed ?? source.consumedTokens)
  const limit = toFiniteNonNeg(source.limitTokens ?? source.limit ?? source.capacity ?? source.maxTokens)
  if (used === null || limit === null || limit <= 0) return null
  const fraction = Math.max(0, Math.min(1, used / limit))
  const resetAt = toFiniteNonNeg(source.resetAt ?? source.resetAtMs ?? source.resetTimestamp)
  return { used, limit, remaining: Math.max(0, limit - used), fraction, resetAt }
}

function extractQuotaSnapshot(row) {
  const proj = row && typeof row === 'object' ? (row.projectionValues || row.projections || row) : null
  const raw = proj && typeof proj === 'object' ? (proj.quota || proj.quotaUsage || proj.usageQuota) : null
  if (!raw || typeof raw !== 'object') return null
  const fiveHour = normalizeQuotaWindow(raw.fiveHour || raw['5h'] || raw.short || raw.hourly)
  const weekly = normalizeQuotaWindow(raw.weekly || raw['7d'] || raw.week || raw.long)
  return fiveHour || weekly ? { fiveHour, weekly } : null
}

function extractSessionMetrics(row, fallbackCeilingK = 200) {
  const fallbackWindow = (Number(fallbackCeilingK) || 200) * 1000
  const proj = row && typeof row === 'object' ? (row.projectionValues || row.projections || null) : null
  const cp = proj && typeof proj.contextPressure === 'object' ? proj.contextPressure : null
  const cb = proj && typeof proj.contextBreakdown === 'object' ? proj.contextBreakdown : null
  const tu = proj && typeof proj.tokenUsage === 'object' ? proj.tokenUsage : null
  const tl = proj && typeof proj.contextTimeline === 'object' ? proj.contextTimeline : null
  const ss = proj && typeof proj.sessionStats === 'object' ? proj.sessionStats : null

  const contextWindow = toFiniteNonNeg(cp?.contextWindow) || fallbackWindow
  let usedTokens = toFiniteNonNeg(cp?.projectedTokens)
  if (usedTokens === null) usedTokens = toFiniteNonNeg(cp?.pressureTokens)

  const sysTok = toFiniteNonNeg(cb?.systemTokens)
  const msgTok = toFiniteNonNeg(cb?.messageTokens)
  const toolTok = toFiniteNonNeg(cb?.toolsTokens)
  const hasExactBreakdown = sysTok !== null && msgTok !== null && toolTok !== null

  if (usedTokens === null && hasExactBreakdown) {
    usedTokens = sysTok + msgTok + toolTok
  }

  let exact = usedTokens !== null
  if (usedTokens === null) {
    usedTokens = 0
  }

  const usedFraction = contextWindow > 0
    ? Math.max(0, Math.min(1, usedTokens / contextWindow))
    : 0

  let breakdown
  if (hasExactBreakdown && contextWindow > 0) {
    breakdown = [
      { key: 'system', tokens: sysTok, ratio: Math.min(1, sysTok / contextWindow) },
      { key: 'messages', tokens: msgTok, ratio: Math.min(1, msgTok / contextWindow) },
      { key: 'tools', tokens: toolTok, ratio: Math.min(1, toolTok / contextWindow) },
    ]
  } else {
    // Proportional fallback matching Obsidian Prism's `computeLayerRatios`
    const sRatio = usedFraction > 0
      ? Math.min(usedFraction * 0.34, Math.max(0.02, Math.min(0.12, 14000 / contextWindow)))
      : 0
    const rem = Math.max(0, usedFraction - sRatio)
    const tRatio = rem * 0.28
    const mRatio = Math.max(0, rem - tRatio)
    breakdown = [
      { key: 'system', tokens: Math.round(sRatio * contextWindow), ratio: sRatio },
      { key: 'messages', tokens: Math.round(mRatio * contextWindow), ratio: mRatio },
      { key: 'tools', tokens: Math.round(tRatio * contextWindow), ratio: tRatio },
    ]
  }

  const uncachedIn = toFiniteNonNeg(tu?.uncachedInputTokens) || 0
  const outputTokens = toFiniteNonNeg(tu?.outputTokens) || 0
  const cacheRead = toFiniteNonNeg(tu?.cacheReadTokens) || 0
  const cacheWrite = toFiniteNonNeg(tu?.cacheWriteTokens) || 0
  const inputTotal = uncachedIn + cacheRead + cacheWrite
  const billedTotal = inputTotal + outputTokens
  const cacheHitRate = inputTotal > 0 ? cacheRead / inputTotal : null

  // Latest-turn cache hit rate from contextTimeline.requests (upstream v1.0.9 #365)
  let latestCacheHitRate = null
  let latestCacheRead = 0
  if (Array.isArray(tl?.requests) && tl.requests.length > 0) {
    for (let i = tl.requests.length - 1; i >= 0; i -= 1) {
      const req = tl.requests[i]
      if (!req || typeof req !== 'object') continue
      const u = req.usage || req.tokenUsage || req
      const rRead = toFiniteNonNeg(u.cacheReadTokens ?? u.cache_read_input_tokens)
      const rUncached = toFiniteNonNeg(u.uncachedInputTokens ?? u.inputTokens ?? u.input_tokens)
      const rWrite = toFiniteNonNeg(u.cacheWriteTokens ?? u.cache_creation_input_tokens) || 0
      if (rRead !== null || rUncached !== null) {
        const tot = (rRead || 0) + (rUncached || 0) + rWrite
        if (tot > 0) {
          latestCacheRead = rRead || 0
          latestCacheHitRate = latestCacheRead / tot
          break
        }
      }
    }
  }

  const turns = toFiniteNonNeg(ss?.turns)
    ?? toFiniteNonNeg(tl?.counts?.turns)
  const steps = toFiniteNonNeg(ss?.steps)
    ?? toFiniteNonNeg(tl?.counts?.steps)
    ?? (Array.isArray(tl?.requests) ? tl.requests.length : null)

  let tps = null
  const decodeMs = toFiniteNonNeg(ss?.decodeMs)
  const decodeTokens = toFiniteNonNeg(ss?.decodeTokens)
  if (decodeMs && decodeMs > 50 && decodeTokens && decodeTokens > 0) {
    tps = decodeTokens / (decodeMs / 1000)
  } else {
    const modelMs = toFiniteNonNeg(tl?.timing?.modelMs)
    if (modelMs && modelMs > 100 && outputTokens > 0) {
      tps = outputTokens / (modelMs / 1000)
    }
  }

  const ttftRawMs = toFiniteNonNeg(ss?.ttftMs)
  const ttftSteps = toFiniteNonNeg(ss?.ttftSteps)
  const ttftMs = (ttftRawMs !== null && ttftSteps && ttftSteps > 0)
    ? (ttftRawMs / ttftSteps)
    : null
  const llmMs = toFiniteNonNeg(ss?.llmMs) || 0
  const toolMs = toFiniteNonNeg(ss?.toolMs) || 0

  return {
    exact,
    title: String(row?.displayTitle || row?.title || '').trim(),
    running: pulseBooleanFlag(row?.running),
    updatedAt: toFiniteNonNeg(row?.updatedAt) || 0,
    usedTokens,
    contextWindow,
    usedFraction,
    freeTokens: Math.max(0, contextWindow - usedTokens),
    breakdown,
    billedTotal,
    inputTotal,
    outputTokens,
    cacheRead,
    cacheHitRate,
    latestCacheRead,
    latestCacheHitRate,
    turns,
    steps,
    tps,
    ttftMs,
    llmMs,
    toolMs,
    model: typeof tl?.model === 'string' ? tl.model : '',
    provider: String(tl?.provider || tl?.providerId || row?.provider || row?.providerId || '').trim(),
    status: String(row?.status || (pulseBooleanFlag(row?.running) ? 'running' : 'idle')).trim().toLowerCase(),
    quota: extractQuotaSnapshot(row),
  }
}

function filterSessionStatsRows(rows, filters = {}) {
  const list = Array.isArray(rows) ? rows : []
  const model = String(filters.model || '').trim().toLowerCase()
  const provider = String(filters.provider || '').trim().toLowerCase()
  const status = String(filters.status || '').trim().toLowerCase()
  return list.filter((row) => {
    const rowModel = String(row?.model || '').trim().toLowerCase()
    const rowProvider = String(row?.provider || '').trim().toLowerCase()
    const rowStatus = String(row?.status || (row?.running ? 'running' : 'idle')).trim().toLowerCase()
    return (!model || rowModel === model) && (!provider || rowProvider === provider) && (!status || rowStatus === status)
  })
}

function normalizeSessionStatsFilters(filters = {}, facets = {}) {
  const selectFacet = (value, values) => {
    const needle = String(value || '').trim().toLowerCase()
    if (!needle || !Array.isArray(values)) return ''
    return values.find((entry) => String(entry).toLowerCase() === needle) || ''
  }
  return {
    model: selectFacet(filters.model, facets.models),
    provider: selectFacet(filters.provider, facets.providers),
    status: selectFacet(filters.status, facets.statuses),
  }
}

function clearSessionStatsFilters() {
  return { model: '', provider: '', status: '' }
}

const SESSION_STATS_FILTERS_KEY = 'dsh.obsidianPrism.sessionStatsFilters.v1'

function loadSessionStatsFilters(storage = (typeof globalThis !== 'undefined' ? globalThis.localStorage : null)) {
  try {
    if (!storage || typeof storage.getItem !== 'function') return clearSessionStatsFilters()
    const raw = JSON.parse(storage.getItem(SESSION_STATS_FILTERS_KEY) || '{}')
    return {
      model: String(raw?.model || '').trim(),
      provider: String(raw?.provider || '').trim(),
      status: String(raw?.status || '').trim(),
    }
  } catch {
    return clearSessionStatsFilters()
  }
}

function saveSessionStatsFilters(filters = {}, storage = (typeof globalThis !== 'undefined' ? globalThis.localStorage : null)) {
  const next = {
    model: String(filters.model || '').trim(),
    provider: String(filters.provider || '').trim(),
    status: String(filters.status || '').trim(),
  }
  try { if (storage && typeof storage.setItem === 'function') storage.setItem(SESSION_STATS_FILTERS_KEY, JSON.stringify(next)) } catch { /* storage is optional */ }
  return next
}

function aggregateAllSessions(byId, rangeDays = 0, nowMs = Date.now(), filters = {}) {
  const rows = []
  const cutoff = rangeDays > 0 ? nowMs - rangeDays * 86400000 : 0
  if (byId && typeof byId === 'object') {
    const keys = Object.keys(byId)
    for (let i = 0; i < keys.length; i += 1) {
      const id = keys[i]
      const raw = byId[id]
      if (!raw || typeof raw !== 'object' || pulseBooleanFlag(raw.blank)) continue
      const m = extractSessionMetrics(raw)
      if (cutoff > 0 && m.updatedAt > 0 && m.updatedAt < cutoff) continue
      rows.push({ id, ...m })
    }
  }

  const facets = {
    models: [...new Set(rows.map((row) => row.model).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    providers: [...new Set(rows.map((row) => row.provider).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    statuses: [...new Set(rows.map((row) => row.status || (row.running ? 'running' : 'idle')).filter(Boolean))].sort(),
  }
  const normalizedFilters = normalizeSessionStatsFilters(filters, facets)
  const selectedRows = filterSessionStatsRows(rows, normalizedFilters)
  let totalBilled = 0
  let totalInput = 0
  let totalOutput = 0
  let totalCacheRead = 0
  let activeCount = 0

  for (let i = 0; i < selectedRows.length; i += 1) {
    const r = selectedRows[i]
    totalBilled += r.billedTotal
    totalInput += r.inputTotal
    totalOutput += r.outputTokens
    totalCacheRead += r.cacheRead
    if (r.running) activeCount += 1
  }

  selectedRows.sort((a, b) => (b.billedTotal - a.billedTotal) || (b.updatedAt - a.updatedAt))

  return {
    sessionCount: selectedRows.length,
    activeCount,
    totalBilled,
    totalInput,
    totalOutput,
    totalCacheRead,
    cacheHitRate: totalInput > 0 ? totalCacheRead / totalInput : null,
    sessions: selectedRows,
    topSessions: selectedRows.slice(0, 12),
    facets,
    filters: normalizedFilters,
  }
}

function serializeSessionStatsJson(aggregate) {
  return JSON.stringify(aggregate && typeof aggregate === 'object' ? aggregate : {}, null, 2)
}

function serializeSessionStatsCsv(aggregate) {
  const rows = Array.isArray(aggregate?.sessions)
    ? aggregate.sessions
    : (Array.isArray(aggregate?.topSessions) ? aggregate.topSessions : [])
  const esc = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`
  const lines = ['id,title,model,provider,status,billedTotal,usedFraction,running,updatedAt']
  for (const row of rows) {
    lines.push([row.id, row.title || '', row.model || '', row.provider || '', row.status || (row.running ? 'running' : 'idle'), row.billedTotal, row.usedFraction, row.running, row.updatedAt].map(esc).join(','))
  }
  return lines.join('\n')
}

function findNativeFooterStrip(composerEl) {
  if (!composerEl || composerEl.nodeType !== 1) return null
  // A percentage alone can be a warning or upload progress, not the DSH dock.
  const STAT_RE = /(?:tok\/s|\btok(?:ens?)?\b|缓存(?:命中)?|cache|轮\s*(?:·\s*)?\d+\s*步|\bturns?\b|\bsteps?\b)/i
  const excluded = node => node.closest?.(
    `#${POPOVER_ID}, #dsh-prism-context-guard, [hidden], [inert], [aria-hidden="true"], [role="dialog"], [role="menu"]`
  )
  const isCandidate = (node) => {
    if (!node || node.nodeType !== 1 || node === composerEl) return false
    if (node.getAttribute && node.getAttribute('data-composer-card') !== null) return false
    if (node.id === POPOVER_ID || excluded(node)) return false
    const text = (node.textContent || '').replace(/\s+/g, ' ').trim()
    if (!text || text.length > 220) return false
    const hasOfficialStat = Boolean(node.querySelector && node.querySelector('[data-composer-stat]'))
    if (!hasOfficialStat && !node.hasAttribute?.('data-composer-dock') && !STAT_RE.test(text)) return false
    if (node.querySelector && node.querySelector('textarea, [contenteditable="true"], article, [data-composer-card]')) return false
    return true
  }

  // 0. DSH 0.3.0+ official `[data-composer-dock]` directly beneath `[data-composer-card]`
  const parent = composerEl.parentElement
  if (parent && typeof parent.querySelector === 'function') {
    const dock = parent.querySelector('[data-composer-dock]')
    if (dock && !excluded(dock) && (isCandidate(dock) || (dock.querySelector && dock.querySelector('[data-composer-stat], button')))) {
      return dock
    }
  }

  // 1. Walk up to 5 ancestor levels from `[data-composer-card]` checking following siblings
  let cur = composerEl
  for (let depth = 0; depth < 5 && cur; depth += 1) {
    let sib = cur.nextElementSibling
    while (sib) {
      if (isCandidate(sib)) return sib
      sib = sib.nextElementSibling
    }
    cur = cur.parentElement
  }

  // 2. Geometric fallback: locate a compact stats strip directly beneath the composer card
  if (typeof composerEl.getBoundingClientRect === 'function') {
    try {
      const cr = composerEl.getBoundingClientRect()
      if (cr && cr.bottom > 0) {
        const scope = (composerEl.parentElement && composerEl.parentElement.parentElement && composerEl.parentElement.parentElement.parentElement)
          || (composerEl.parentElement && composerEl.parentElement.parentElement)
          || composerEl.parentElement
        if (scope && typeof scope.querySelectorAll === 'function') {
          const els = scope.querySelectorAll('div, footer, section')
          let best = null
          let bestSpan = 0
          for (let i = 0; i < els.length; i += 1) {
            const el = els[i]
            if (!isCandidate(el)) continue
            if (typeof el.getBoundingClientRect !== 'function') continue
            const r = el.getBoundingClientRect()
            if (!r || r.height <= 0 || r.height > 54) continue
            if (r.top < cr.bottom - 10 || r.top > cr.bottom + 84) continue
            if (r.width > bestSpan) {
              bestSpan = r.width
              best = el
            }
          }
          if (best) return best
        }
      }
    } catch { /* non-fatal */ }
  }
  return null
}

function parseComposerStatusFallback(composerEl, footerEl = null) {
  const out = { turns: null, steps: null, tps: null, billedTotal: null, cacheHitRate: null, pct: null }
  const target = footerEl || (composerEl ? (composerEl.parentElement || composerEl) : null)
  if (!target) return out
  try {
    const text = (target.textContent || '').replace(/\s+/g, ' ')
    const turnMatch = /(\d+)\s*(?:轮|turns?)\s*(?:·\s*)?(\d+)\s*(?:步|steps?)/i.exec(text)
    if (turnMatch) {
      out.turns = Number(turnMatch[1])
      out.steps = Number(turnMatch[2])
    }
    const tpsMatch = /(\d+(?:\.\d+)?)\s*tok\/s/i.exec(text)
    if (tpsMatch) out.tps = parseFloat(tpsMatch[1])

    const tokMatch = /(\d+(?:\.\d+)?)\s*([kKmM])\s*tok(?:ens?)?\b/i.exec(text)
    if (tokMatch) {
      const val = parseFloat(tokMatch[1])
      out.billedTotal = Math.round(val * (tokMatch[2].toLowerCase() === 'm' ? 1e6 : 1e3))
    }
    const cacheMatch = /(?:缓存(?:命中)?\s*|cache(?:\s*hit)?[^0-9]{0,8})(\d+(?:\.\d+)?)\s*%/i.exec(text)
    if (cacheMatch) out.cacheHitRate = Math.min(1, parseFloat(cacheMatch[1]) / 100)

    // Extract trailing context percentage (avoid matching the cache hit percentage)
    const stripped = text.replace(/(?:缓存(?:命中)?\s*|cache(?:\s*hit)?[^0-9]{0,8})\d+(?:\.\d+)?\s*%/gi, '')
    const pctMatch = /(\d+(?:\.\d+)?)\s*%/.exec(stripped)
    if (pctMatch) out.pct = Math.max(0, Math.min(1, parseFloat(pctMatch[1]) / 100))
  } catch { /* ignore */ }
  return out
}

function loadSavedVialMode() {
  try {
    const v = typeof localStorage !== 'undefined' ? localStorage.getItem(VIAL_MODE_STORAGE_KEY) : null
    return v === 'bar' ? 'bar' : 'vial'
  } catch {
    return 'vial'
  }
}

function saveVialMode(mode) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(VIAL_MODE_STORAGE_KEY, mode)
  } catch { /* ignore */ }
}

async function insertCompactIntoComposer(doc, composerEl, sessionId, readSession) {
  const cmd = '/compact'
  const stale = () => readSession && readSession() !== sessionId
  if (stale()) return 'stale'
  try {
    const emptyComposer = () => {
      const el = findPrismComposer(doc, sessionId)
      if (!el || (composerEl && !composerEl.contains(el))) return null
      const draft = el.value ?? el.innerText ?? el.textContent ?? ''
      return String(draft).replace(/\u200b/g, '').trim() ? null : el
    }
    const editor = emptyComposer()
    if (editor) {
      editor.focus({ preventScroll: true })
      // DSH may restore an unsent draft, switch sessions or replace the
      // editor synchronously on focus. Never overwrite that new state.
      if (stale()) return 'stale'
      if (emptyComposer() === editor) {
        if (editor.tagName === 'TEXTAREA') {
          const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set
          if (setter) setter.call(editor, cmd)
          else editor.value = cmd
          editor.dispatchEvent(new Event('input', { bubbles: true }))
          return 'inserted'
        }
        if (prismComposerHasCaret(doc, editor) && doc.execCommand?.('insertText', false, cmd)) return 'inserted'
      }
    }
  } catch { /* fall back to clipboard */ }
  if (stale()) return 'stale'
  try {
    await navigator.clipboard.writeText(cmd)
    return 'copied'
  } catch { return 'failed' }
}

/**
 * Mounts the Obsidian Prism Context Vial & Session Telemetry HUD into DSH's
 * `conversation.input.right` slot via non-blocking Cordis sub-injection.
 */
function detectComposerModelName(composerEl) {
  if (!composerEl || typeof composerEl.querySelectorAll !== 'function') return ''
  try {
    const btns = composerEl.querySelectorAll('button')
    for (let i = 0; i < btns.length; i += 1) {
      const btn = btns[i]
      const txt = (btn.textContent || '').replace(/\s+/g, ' ').trim()
      if (!txt || txt.length < 3 || txt.length > 64) continue
      if (/(?:claude|deepseek|gemini|gpt|o1|o3|o4|qwen|kimi|glm|minimax|llama|mistral|sonnet|opus|haiku|flash|pro|codex)/i.test(txt)) {
        return txt.replace(/\s+(?:Max|High|Medium|Low|Off|Minimal|None)$/i, '').trim()
      }
    }
  } catch { /* ignore */ }
  return ''
}

function formatWallMs(ms) {
  const { num, unit } = formatLatencySplit(ms)
  return num + unit
}

function formatLatencySplit(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return { num: '—', unit: '' }
  const millis = Math.round(ms)
  if (millis < 1000) return { num: String(millis), unit: 'ms' }
  const tenths = Math.round(ms / 100)
  if (tenths < 600) return { num: (tenths / 10).toFixed(1), unit: 's' }
  // Round the whole duration first so seconds carry into the next minute.
  const seconds = Math.round(ms / 1000)
  return { num: `${Math.floor(seconds / 60)}m${seconds % 60}`, unit: 's' }
}

function renderSpeedSparklinePoints(samples, w = 220, h = 28) {
  if (!Array.isArray(samples) || samples.length === 0) return { line: '', area: '' }
  const vals = samples.length === 1 ? [samples[0], samples[0]] : samples
  const maxV = Math.max(1, ...vals)
  const minV = Math.min(...vals) * 0.65
  const span = Math.max(1, maxV - minV)
  const pts = vals.map((v, idx) => {
    const x = (idx / (vals.length - 1)) * (w - 4) + 2
    const y = h - 3 - ((v - minV) / span) * (h - 6)
    return [Number(x.toFixed(1)), Number(y.toFixed(1))]
  })
  const line = pts.map(([x, y]) => `${x},${y}`).join(' ')
  const area = `${pts[0][0]},${h} ${line} ${pts[pts.length - 1][0]},${h}`
  return { line, area }
}

function attachSessionTelemetryController(ctx, React, store) {
  if (!React || typeof React.createElement !== 'function') return () => {}
  const h = React.createElement
  let registered = false
  let disposedRoot = false
  const rootDisposers = []

  function registerWithScope(scope) {
    if (registered || disposedRoot) return true
    let slots = null
    try {
      slots = scope && scope.slots
    } catch {
      slots = null
    }
    if (!slots || typeof slots.inject !== 'function' || typeof slots.register !== 'function') return false
    registered = true

    function SessionTelemetryBridge(props) {
      const anchorRef = React.useRef(null)
      const footerRef = React.useRef(null)
      const sessionId = props && props.sessionId

      const [cfg, setCfg] = React.useState(() => store.get())
      const [open, setOpen] = React.useState(false)

      React.useEffect(() => store.subscribe((next) => setCfg(next)), [])

      const findComposer = React.useCallback(() => {
        let cur = anchorRef.current
        while (cur && cur.nodeType === 1) {
          if (cur.getAttribute && cur.getAttribute('data-composer-card') !== null) return cur
          cur = cur.parentNode
        }
        return null
      }, [])

      const readLive = React.useCallback(() => {
        const currentCfg = store.get()
        let sessionsSvc = null
        try {
          sessionsSvc = (scope.get && scope.get('sessions')) || scope.sessions || null
        } catch {
          sessionsSvc = null
        }
        let byId = null
        try {
          const snap = sessionsSvc && sessionsSvc.list && typeof sessionsSvc.list.getSnapshot === 'function'
            ? sessionsSvc.list.getSnapshot()
            : null
          byId = snap && snap.byId ? snap.byId : null
        } catch {
          byId = null
        }
        const row = byId && sessionId ? byId[sessionId] : null
        // DSH 0.3.0+ excludes `sessionStats` from summary list rows (`SessionProjectionSummaryExcluded`);
        // enrich from the live per-session binding projections when available.
        let enrichedRow = row
        try {
          const binding = sessionId && sessionsSvc && typeof sessionsSvc.binding === 'function'
            ? sessionsSvc.binding(sessionId)
            : null
          const faces = binding && binding.session && binding.session.projections
          if (faces && typeof faces.faceOf === 'function') {
            const readFace = (key) => {
              try {
                const face = faces.faceOf(key)
                return face && typeof face.getSnapshot === 'function' ? face.getSnapshot() : undefined
              } catch {
                return undefined
              }
            }
            const liveStats = readFace('sessionStats')
            const livePressure = readFace('contextPressure')
            const liveBreakdown = readFace('contextBreakdown')
            const liveUsage = readFace('tokenUsage')
            const liveQuota = readFace('quota') ?? readFace('quotaUsage')
            if (liveStats !== undefined || livePressure !== undefined || liveBreakdown !== undefined || liveUsage !== undefined || liveQuota !== undefined) {
              const baseProj = (row && (row.projectionValues || row.projections)) || {}
              enrichedRow = {
                ...(row || {}),
                projectionValues: {
                  ...baseProj,
                  ...(livePressure !== undefined ? { contextPressure: livePressure } : {}),
                  ...(liveBreakdown !== undefined ? { contextBreakdown: liveBreakdown } : {}),
                  ...(liveUsage !== undefined ? { tokenUsage: liveUsage } : {}),
                  ...(liveStats !== undefined ? { sessionStats: liveStats } : {}),
                  ...(liveQuota !== undefined ? { quota: liveQuota } : {}),
                },
              }
            }
          }
        } catch { /* ignore */ }
        const m = extractSessionMetrics(enrichedRow, currentCfg.vialCeilingK)

        const composer = findComposer()
        const footer = footerRef.current && footerRef.current.isConnected
          ? footerRef.current
          : findNativeFooterStrip(composer)
        if (!m.model) {
          const detectedModel = detectComposerModelName(composer)
          if (detectedModel) m.model = detectedModel
        }
        const domFb = parseComposerStatusFallback(composer, footer)
        if (m.tps === null && domFb.tps !== null) m.tps = domFb.tps
        if (m.turns === null && domFb.turns !== null) m.turns = domFb.turns
        if (m.steps === null && domFb.steps !== null) m.steps = domFb.steps
        if (m.billedTotal === 0 && domFb.billedTotal !== null) m.billedTotal = domFb.billedTotal
        if (m.cacheHitRate === null && domFb.cacheHitRate !== null) m.cacheHitRate = domFb.cacheHitRate
        if (!m.exact && domFb.pct !== null) {
          m.usedFraction = domFb.pct
          m.usedTokens = Math.round(domFb.pct * m.contextWindow)
          m.freeTokens = Math.max(0, m.contextWindow - m.usedTokens)
        } else if (!m.exact && m.usedTokens === 0) {
          const est = estimateDshContextTokens()
          m.usedTokens = est.tokens
          m.usedFraction = Math.max(0, Math.min(1, est.tokens / m.contextWindow))
          m.freeTokens = Math.max(0, m.contextWindow - est.tokens)
        }
        return { metrics: m, byId, composer, footer, sessionsSvc }
      }, [sessionId, findComposer])

      // Attach click interception & subtle Obsidian Prism hover polish directly to DSH's native bottom 3-item strip
      React.useEffect(() => {
        if (!cfg.enabled || !cfg.vialEnabled || typeof document === 'undefined') {
          setOpen(false)
          return undefined
        }

        let boundFooter = null
        let previousTitle = null
        let observer = null
        let scanRaf = 0

        const onWindowClickCapture = (ev) => {
          if (!boundFooter || !boundFooter.isConnected) {
            bindIfFound()
          }
          if (!boundFooter) return
          const target = ev.target
          if (!target || !boundFooter.contains(target)) return
          // Shift+Click always falls through to DSH's native Activity/Usage/ContextMeter dialog;
          // normal left-click anywhere on the bottom dock opens Prism's unified WebGL2 Vial & Telemetry HUD.
          if (ev.shiftKey) return
          ev.preventDefault()
          ev.stopPropagation()
          if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation()
          setOpen((prev) => !prev)
        }

        const unbind = () => {
          if (!boundFooter) return
          try {
            boundFooter.removeAttribute('data-op-pulse-footer')
            boundFooter.removeAttribute('data-op-pulse-open')
            if (previousTitle === null) boundFooter.removeAttribute('title')
            else boundFooter.setAttribute('title', previousTitle)
          } catch { /* ignore */ }
          boundFooter = null
          footerRef.current = null
        }

        const bindIfFound = () => {
          const composer = findComposer()
          const nextFooter = findNativeFooterStrip(composer)
          if (nextFooter === boundFooter) {
            if (boundFooter) boundFooter.setAttribute('data-op-pulse-open', open ? '1' : '0')
            return
          }
          unbind()
          if (!nextFooter) return
          boundFooter = nextFooter
          footerRef.current = nextFooter
          const { t } = createTranslator(store.get().language)
          boundFooter.setAttribute('data-op-pulse-footer', '1')
          boundFooter.setAttribute('data-op-pulse-open', open ? '1' : '0')
          previousTitle = boundFooter.getAttribute('title')
          boundFooter.setAttribute('title', t('pulseChipTip'))
        }

        const scheduleBind = () => {
          if (scanRaf) return
          if (typeof requestAnimationFrame === 'function') {
            scanRaf = requestAnimationFrame(() => {
              scanRaf = 0
              bindIfFound()
            })
          } else {
            bindIfFound()
          }
        }

        bindIfFound()
        window.addEventListener('click', onWindowClickCapture, true)

        const composer = findComposer()
        const observeRoot = (composer && composer.parentElement && composer.parentElement.parentElement && composer.parentElement.parentElement.parentElement)
          || (composer && composer.parentElement && composer.parentElement.parentElement)
          || (composer && composer.parentElement)
          || document.body
        if (typeof MutationObserver === 'function' && observeRoot) {
          observer = new MutationObserver(() => {
            if (!boundFooter?.isConnected) scheduleBind()
          })
          // Rebinding needs structural changes only, never a whole-page text observer.
          observer.observe(observeRoot, { childList: true, subtree: true })
        }

        return () => {
          window.removeEventListener('click', onWindowClickCapture, true)
          if (scanRaf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(scanRaf)
          if (observer) {
            try { observer.disconnect() } catch { /* ignore */ }
          }
          unbind()
        }
      }, [cfg.enabled, cfg.vialEnabled, cfg.language, open, sessionId, findComposer])

      // Popover portal (pure DOM, anchored cleanly above DSH's native bottom 3-item strip)
      React.useEffect(() => {
        if (!open || !cfg.enabled || !cfg.vialEnabled || typeof document === 'undefined') return undefined

        const doc = document
        const existing = doc.getElementById(POPOVER_ID)
        if (existing && existing.parentNode) existing.parentNode.removeChild(existing)

        let activeTab = 'current'
        let vialMode = loadSavedVialMode()
        let rangeDays = 0
        const rememberedStatsFilters = loadSessionStatsFilters()
        let statsModelFilter = rememberedStatsFilters.model
        let statsProviderFilter = rememberedStatsFilters.provider
        let statsStatusFilter = rememberedStatsFilters.status
        let hoveredSlice = -1
        let compactResetTimer = 0
        let rafId = 0
        let lastTs = 0
        let disposed = false
        let dragSlosh = false
        let dragLastX = 0

        const initialSnap = readLive()
        let latestMetrics = initialSnap.metrics
        let lastInteractionAt = Date.now()

        const pop = doc.createElement('div')
        pop.id = POPOVER_ID
        pop.className = 'op-pulse-pop'
        pop.setAttribute('role', 'dialog')
        pop.setAttribute('data-mode', vialMode)

        const stopRaf = () => {
          if (rafId && typeof cancelAnimationFrame === 'function') {
            cancelAnimationFrame(rafId)
            rafId = 0
          }
          lastTs = 0
        }

        let vialInst = null
        let hasBootSplashed = false
        const VIAL_W = 94
        const VIAL_H = 204

        const disposeVial = () => {
          stopRaf()
          if (vialInst) {
            try { vialInst.dispose() } catch { /* ignore */ }
            vialInst = null
          }
        }

        const renderVialFrame = (ts) => {
          rafId = 0
          if (disposed || !vialInst || vialMode !== 'vial' || doc.hidden) {
            lastTs = 0
            return
          }
          // Run full frame rate while actively splashing/interacting/generating;
          // gently throttle ambient plasma/stardust shimmer to ~30fps when calm.
          const dbg = vialInst.getDebugState ? vialInst.getDebugState() : null
          const calm = !dragSlosh
            && hoveredSlice < 0
            && !latestMetrics.running
            && (Date.now() - lastInteractionAt > 900)
            && dbg
            && !dbg.fallingCount
            && dbg.waveEnergy < 0.35
          const minGapMs = calm ? 32 : 8
          if (lastTs > 0 && (ts - lastTs) < minGapMs) {
            if (!vialInst.isSettled()) rafId = requestAnimationFrame(renderVialFrame)
            else lastTs = 0
            return
          }
          const dt = lastTs > 0 ? Math.min(0.05, Math.max(0.004, (ts - lastTs) / 1000)) : 0.016
          lastTs = ts
          try { vialInst.step(dt) } catch { /* ignore */ }
          if (!vialInst.isSettled()) {
            rafId = requestAnimationFrame(renderVialFrame)
          } else {
            lastTs = 0
          }
        }

        const wakeVial = (markInteractive = false) => {
          if (markInteractive) lastInteractionAt = Date.now()
          if (disposed || !vialInst || vialMode !== 'vial' || doc.hidden) return
          try { vialInst.wake() } catch { /* ignore */ }
          if (!rafId && typeof requestAnimationFrame === 'function') {
            lastTs = 0
            rafId = requestAnimationFrame(renderVialFrame)
          }
        }

        const positionPopover = () => {
          const anchor = (footerRef.current && footerRef.current.isConnected)
            ? footerRef.current
            : findComposer()
          if (!anchor || typeof anchor.getBoundingClientRect !== 'function') return
          const ar = anchor.getBoundingClientRect()
          const vw = window.innerWidth || 1280
          const vh = window.innerHeight || 800
          const width = vialMode === 'vial' ? 452 : 348
          const clampedW = Math.min(width, vw - 24)
          pop.style.width = `${clampedW}px`
          const centeredLeft = Math.round(ar.left + ar.width / 2 - clampedW / 2)
          const left = Math.max(12, Math.min(vw - clampedW - 12, centeredLeft))
          const bottom = Math.max(14, Math.round(vh - ar.top + 10))
          pop.style.left = `${left}px`
          pop.style.bottom = `${bottom}px`
          pop.style.top = 'auto'
        }

        let currentTabRefs = null

        const readCacheMode = () => {
          try {
            if (typeof localStorage !== 'undefined' && localStorage.getItem(CACHE_MODE_STORAGE_KEY) === 'latest') {
              return 'latest'
            }
          } catch { /* ignore */ }
          return 'avg'
        }

        const updateCurrentTabInPlace = (m) => {
          if (!currentTabRefs) return false
          const curCfg = store.get()
          const { locale, t } = createTranslator(curCfg.language)
          const pctInt = Math.round(m.usedFraction * 100)
          const pctText = m.usedFraction < 0.1 && m.usedFraction > 0
            ? `${(m.usedFraction * 100).toFixed(1)}%`
            : `${pctInt}%`
          const remInt = Math.max(0, 100 - pctInt)
          const warnLevel = contextCapacityBand(m.usedFraction)

          if (currentTabRefs.ctxPct) {
            currentTabRefs.ctxPct.setAttribute('data-warn', warnLevel)
            currentTabRefs.ctxPct.textContent = pctText
          }
          if (currentTabRefs.wellFt) {
            currentTabRefs.wellFt.textContent = m.tps !== null
              ? `${m.tps >= 100 ? m.tps.toFixed(0) : m.tps.toFixed(1)} tok/s`
              : (m.running ? t('pulseRunning') : t('pulseIdle'))
          }
          if (currentTabRefs.heroPct) {
            currentTabRefs.heroPct.setAttribute('data-warn', warnLevel)
            currentTabRefs.heroPct.textContent = pctText
          }
          if (currentTabRefs.heroSub) {
            currentTabRefs.heroSub.textContent = `${t('pulseUsed')} · ${remInt}% ${t('pulseRemaining')}`
          }
          if (currentTabRefs.capLine) {
            currentTabRefs.capLine.textContent = `${formatCompactTokens(m.usedTokens)} / ${formatCompactTokens(m.contextWindow)}`
          }
          for (let s = 0; s < 3; s += 1) {
            const seg = m.breakdown[s]
            if (currentTabRefs.segEls[s]) {
              currentTabRefs.segEls[s].style.width = `${(Math.min(1, seg.ratio) * 100).toFixed(2)}%`
            }
          }
          if (typeof currentTabRefs.updateModelLine === 'function') currentTabRefs.updateModelLine()

          // Row 4: 3-column horizontal metric strip
          if (currentTabRefs.speedNum) {
            currentTabRefs.speedNum.textContent = m.tps !== null
              ? (m.tps >= 100 ? m.tps.toFixed(0) : m.tps.toFixed(1))
              : '—'
          }
          if (currentTabRefs.speedUnit) {
            currentTabRefs.speedUnit.textContent = m.tps !== null ? 'tok/s' : ''
          }
          if (currentTabRefs.speedSub) {
            currentTabRefs.speedSub.textContent = (m.turns !== null || m.steps !== null)
              ? `${m.turns ?? 0} ${t('pulseTurns')} ${m.steps ?? 0} ${t('pulseSteps')}`
              : (m.running ? t('pulseRunning') : t('pulseIdle'))
          }

          const latPrimary = m.ttftMs !== null ? formatLatencySplit(m.ttftMs) : formatLatencySplit(m.llmMs)
          if (currentTabRefs.latNum) currentTabRefs.latNum.textContent = latPrimary.num
          if (currentTabRefs.latUnit) currentTabRefs.latUnit.textContent = latPrimary.unit
          if (currentTabRefs.latSub) {
            if (m.llmMs > 0) {
              currentTabRefs.latSub.textContent = m.toolMs > 0
                ? `${t('pulseModelTime')} ${formatWallMs(m.llmMs)} · ${t('pulseToolTime')} ${formatWallMs(m.toolMs)}`
                : `${t('pulseModelTime')} ${formatWallMs(m.llmMs)}`
            } else {
              currentTabRefs.latSub.textContent = m.running ? t('pulseRunning') : t('pulseIdle')
            }
          }

          const cacheMode = readCacheMode()
          const useLatestCache = cacheMode === 'latest' && m.latestCacheHitRate !== null
          const shownCacheRate = useLatestCache ? m.latestCacheHitRate : m.cacheHitRate
          const shownCacheRead = useLatestCache ? m.latestCacheRead : m.cacheRead
          const cacheModeTag = useLatestCache ? t('pulseCacheLatest') : t('pulseCacheAvg')
          if (currentTabRefs.cacheTag) currentTabRefs.cacheTag.textContent = cacheModeTag
          if (currentTabRefs.cacheVal) {
            currentTabRefs.cacheVal.textContent = shownCacheRate !== null
              ? `${(shownCacheRate * 100).toFixed(shownCacheRate >= 0.995 || shownCacheRate === 0 ? 0 : 1)}%`
              : '—'
          }
          if (currentTabRefs.cacheSub) {
            if (useLatestCache && m.cacheHitRate !== null) {
              currentTabRefs.cacheSub.textContent = `${t('pulseCacheAvg')} ${Math.round(m.cacheHitRate * 100)}%`
            } else {
              currentTabRefs.cacheSub.textContent = shownCacheRead > 0
                ? `${t('pulseCacheRead')} ${formatCompactTokens(shownCacheRead)}`
                : t('pulseCacheEmpty')
            }
          }

          // Row 5: Bottom compact usage bars (when in 'current' sub-view)
          if (currentTabRefs.usageBadge && activeTab === 'current') {
            currentTabRefs.usageBadge.textContent = m.billedTotal > 0
              ? `${formatCompactTokens(m.billedTotal)} tok`
              : t('pulseIdle')
          }
          if (currentTabRefs.barCacheFill) {
            const cPct = m.cacheHitRate !== null ? Math.round(m.cacheHitRate * 100) : 0
            currentTabRefs.barCacheFill.style.width = `${Math.max(0, Math.min(100, cPct))}%`
            if (currentTabRefs.barCacheVal) {
              currentTabRefs.barCacheVal.textContent = m.cacheHitRate !== null
                ? `${cPct}% · ${formatCompactTokens(m.cacheRead)}`
                : '—'
            }
          }
          if (currentTabRefs.barWinFill) {
            currentTabRefs.barWinFill.style.width = `${remInt}%`
            if (currentTabRefs.barWinVal) {
              currentTabRefs.barWinVal.textContent = `${remInt}% · ${formatCompactTokens(m.freeTokens)}`
            }
            const bookTip = pickBookEquivalent(m.billedTotal || m.usedTokens, locale)
            if (bookTip && currentTabRefs.usageWrap) currentTabRefs.usageWrap.title = bookTip
          }
          return true
        }

        const renderPopoverBody = () => {
          disposeVial()
          currentTabRefs = null
          while (pop.firstChild) pop.removeChild(pop.firstChild)

          const live = readLive()
          const m = live.metrics
          latestMetrics = m
          const curCfg = store.get()
          const { locale, t } = createTranslator(curCfg.language)

          pop.setAttribute('data-mode', vialMode)

          const pctInt = Math.round(m.usedFraction * 100)
          const pctText = m.usedFraction < 0.1 && m.usedFraction > 0
            ? `${(m.usedFraction * 100).toFixed(1)}%`
            : `${pctInt}%`
          const remInt = Math.max(0, 100 - pctInt)
          const warnLevel = contextCapacityBand(m.usedFraction)

          const grid = doc.createElement('div')
          grid.className = vialMode === 'vial' ? 'op-pulse-grid has-vial' : 'op-pulse-grid'

          let ctxPctEl = null
          let wellFtEl = null

          // Left Full-Height Shallow-Water Physical Vial Rail (1:1 Antigravity Obsidian Prism geometry)
          if (vialMode === 'vial') {
            const rail = doc.createElement('aside')
            rail.className = 'op-pulse-rail'

            const well = doc.createElement('div')
            well.className = 'op-pulse-well'

            const wellHd = doc.createElement('div')
            wellHd.className = 'op-pulse-well-hd'
            const ctxLbl = doc.createElement('span')
            ctxLbl.textContent = 'CTX'
            const ctxPct = doc.createElement('strong')
            ctxPct.setAttribute('data-warn', warnLevel)
            ctxPct.textContent = pctText
            ctxPctEl = ctxPct
            wellHd.appendChild(ctxLbl)
            wellHd.appendChild(ctxPct)
            well.appendChild(wellHd)

            const cvWrap = doc.createElement('div')
            cvWrap.className = 'op-pulse-vial-slot'
            cvWrap.title = t('pulseSloshTip')
            const cv = doc.createElement('canvas')
            cv.className = 'op-pulse-vial-cv'
            cv.width = VIAL_W
            cv.height = VIAL_H
            cv.style.width = `${VIAL_W}px`
            cv.style.height = `${VIAL_H}px`
            cvWrap.appendChild(cv)
            well.appendChild(cvWrap)

            const isDarkNow = Boolean(doc.body && doc.body.hasAttribute('data-ds-dark-theme'))
            const reduceM = store.get().motionLevel === 'off'
            vialInst = mountPhysicalWaterVial(cv, {
              isDark: isDarkNow,
              streaming: !reduceM,
              fill: Math.max(0.06, Math.min(0.95, m.usedFraction)),
              maxTokens: m.contextWindow,
              reduceMotion: reduceM,
              onWake: () => wakeVial(true),
              getState: () => {
                const cfgNow = store.get()
                const darkNow = Boolean(doc.body && doc.body.hasAttribute('data-ds-dark-theme'))
                const fNow = Math.max(0.06, Math.min(0.95, latestMetrics.usedFraction))
                const modelTxt = latestMetrics.model || (live.composer && live.composer.textContent) || ''
                const campNow = /claude|anthropic/i.test(modelTxt) ? 'claude' : 'gemini'
                return {
                  isDark: darkNow,
                  lightPreset: cfgNow.lightPreset || 'crystal',
                  accentTone: cfgNow.accentTone || 'follow',
                  palette: cfgNow.palette || 'obsidian',
                  camp: campNow,
                  critical: contextCapacityBand(latestMetrics.usedFraction) === 'crit',
                  fill: fNow,
                  maxTokens: latestMetrics.contextWindow || 512000,
                  hoveredSlice,
                  streaming: cfgNow.motionLevel !== 'off',
                  ratios: latestMetrics.breakdown.map((b) => b.ratio),
                }
              },
            })

            const wellFt = doc.createElement('div')
            wellFt.className = 'op-pulse-well-ft'
            wellFt.textContent = m.tps !== null
              ? `${m.tps >= 100 ? m.tps.toFixed(0) : m.tps.toFixed(1)} tok/s`
              : (m.running ? t('pulseRunning') : t('pulseIdle'))
            wellFtEl = wellFt
            well.appendChild(wellFt)

            rail.appendChild(well)
            grid.appendChild(rail)
          }

          // Right Compact Swiss Dashboard Column
          const col = doc.createElement('div')
          col.className = 'op-pulse-main'

          // Row 1: Title Bar + Mode icon + Compact pill (drag horizontally to slosh!)
          const head = doc.createElement('div')
          head.className = 'op-pulse-head'
          head.addEventListener('pointerdown', (ev) => {
            if (ev.target && ev.target.closest && ev.target.closest('button')) return
            if (vialMode !== 'vial') return
            dragSlosh = true
            dragLastX = ev.clientX || 0
            head.setAttribute('data-dragging', '1')
          })

          const titleEl = doc.createElement('div')
          titleEl.className = 'op-pulse-title'
          titleEl.textContent = t('pulseWindowTitle')
          head.appendChild(titleEl)

          const acts = doc.createElement('div')
          acts.className = 'op-pulse-acts'

          const modeBtn = doc.createElement('button')
          modeBtn.type = 'button'
          modeBtn.className = 'op-pulse-act op-pulse-icon-btn'
          modeBtn.title = vialMode === 'vial' ? t('pulseModeBar') : t('pulseModeVial')
          modeBtn.setAttribute('aria-label', modeBtn.title)
          const SVG_NS = 'http://www.w3.org/2000/svg'
          const modeSvg = doc.createElementNS(SVG_NS, 'svg')
          modeSvg.setAttribute('width', '12')
          modeSvg.setAttribute('height', '12')
          modeSvg.setAttribute('viewBox', '0 0 16 16')
          modeSvg.setAttribute('fill', 'none')
          modeSvg.setAttribute('stroke', 'currentColor')
          modeSvg.setAttribute('stroke-width', '1.5')
          const modePath = doc.createElementNS(SVG_NS, 'path')
          modePath.setAttribute('d', vialMode === 'vial'
            ? 'M2 5h12M2 8h8M2 11h10'
            : 'M5.5 2.5h5v9.5a2.5 2.5 0 0 1-5 0V2.5zM5.5 8h5')
          modePath.setAttribute('stroke-linecap', 'round')
          modePath.setAttribute('stroke-linejoin', 'round')
          modeSvg.appendChild(modePath)
          modeBtn.appendChild(modeSvg)
          modeBtn.addEventListener('click', (ev) => {
            ev.stopPropagation()
            vialMode = vialMode === 'vial' ? 'bar' : 'vial'
            saveVialMode(vialMode)
            hasBootSplashed = false
            renderPopoverBody()
          })
          acts.appendChild(modeBtn)

          const compactBtn = doc.createElement('button')
          compactBtn.type = 'button'
          compactBtn.className = 'op-pulse-act op-pulse-compact'
          compactBtn.textContent = `✦ ${t('pulseCompactShort')}`
          compactBtn.title = t('pulseCompactTip')
          compactBtn.addEventListener('click', async (ev) => {
            ev.stopPropagation()
            if (disposed || !compactBtn.isConnected) return
            compactBtn.disabled = true
            const readSession = () => prismSessionId(scope) || sessionId
            const result = await insertCompactIntoComposer(doc, live.composer, sessionId, readSession)
            if (disposed || !compactBtn.isConnected) return
            compactBtn.disabled = false
            if (result === 'stale' || readSession() !== sessionId) return
            compactBtn.textContent = result === 'failed' ? t('annCopyFailed')
              : '✓ ' + t(result === 'inserted' ? 'pulseInserted' : 'pulseCopied')
            if (compactResetTimer) clearTimeout(compactResetTimer)
            compactResetTimer = setTimeout(() => {
              if (!disposed) compactBtn.textContent = `✦ ${t('pulseCompactShort')}`
            }, 1400)
          })
          acts.appendChild(compactBtn)
          head.appendChild(acts)
          col.appendChild(head)

          // Row 2: Hero Stat Line (`52%  已用 · 48% 剩余`  + right-aligned `266.8k / 512k`)
          const hero = doc.createElement('div')
          hero.className = 'op-pulse-hero'
          const heroLeftWrap = doc.createElement('div')
          heroLeftWrap.className = 'op-pulse-hero-left'
          const heroPct = doc.createElement('span')
          heroPct.className = 'op-pulse-hero-pct'
          heroPct.setAttribute('data-warn', warnLevel)
          heroPct.textContent = pctText
          const heroSub = doc.createElement('span')
          heroSub.className = 'op-pulse-hero-sub'
          heroSub.textContent = `${t('pulseUsed')} · ${remInt}% ${t('pulseRemaining')}`
          heroLeftWrap.appendChild(heroPct)
          heroLeftWrap.appendChild(heroSub)

          const capLine = doc.createElement('div')
          capLine.className = 'op-pulse-cap'
          capLine.textContent = `${formatCompactTokens(m.usedTokens)} / ${formatCompactTokens(m.contextWindow)}`
          hero.appendChild(heroLeftWrap)
          hero.appendChild(capLine)
          col.appendChild(hero)

          // Row 3: Active Model Indicator + 3-Segment Breakdown Bar + Compact Dot Legend
          const segNamesFull = [t('pulseSegSystem'), t('pulseSegMessages'), t('pulseSegTools')]
          const segNamesShort = [t('pulseSegSysShort'), t('pulseSegMsgShort'), t('pulseSegToolShort')]
          const segWrap = doc.createElement('div')
          segWrap.className = 'op-pulse-bar-wrap'

          const modelLine = doc.createElement('div')
          modelLine.className = 'op-pulse-model-line'
          const modelDot = doc.createElement('i')
          modelDot.className = 'op-pulse-model-dot'
          const modelText = doc.createElement('span')
          modelText.className = 'op-pulse-model-text'
          modelLine.appendChild(modelDot)
          modelLine.appendChild(modelText)

          const updateModelLine = () => {
            const cur = latestMetrics || m
            if (hoveredSlice >= 0 && hoveredSlice <= 2) {
              const seg = cur.breakdown[hoveredSlice]
              modelLine.setAttribute('data-hover', String(hoveredSlice))
              modelText.textContent = `${segNamesFull[hoveredSlice]} · ${formatCompactTokens(seg.tokens)} (${(seg.ratio * 100).toFixed(1)}%)`
            } else {
              modelLine.removeAttribute('data-hover')
              modelText.textContent = cur.model || `${t('pulseFreeWindow')} ${formatCompactTokens(cur.freeTokens)}`
            }
          }
          updateModelLine()
          segWrap.appendChild(modelLine)

          const trk = doc.createElement('div')
          trk.className = 'op-pulse-bar-trk'
          const segEls = []
          for (let s = 0; s < 3; s += 1) {
            const seg = m.breakdown[s]
            const segEl = doc.createElement('span')
            segEl.className = `op-pulse-seg is-s${s}`
            segEl.style.width = `${(Math.min(1, seg.ratio) * 100).toFixed(2)}%`
            segEl.addEventListener('pointerenter', () => {
              hoveredSlice = s
              updateModelLine()
              wakeVial()
            })
            segEl.addEventListener('pointerleave', () => {
              if (hoveredSlice === s) {
                hoveredSlice = -1
                updateModelLine()
                wakeVial()
              }
            })
            trk.appendChild(segEl)
            segEls.push(segEl)
          }
          const limits = doc.createElement('div')
          limits.className = 'op-pulse-limits'
          paintContextLimits(trk, limits, curCfg)
          segWrap.appendChild(trk)
          segWrap.appendChild(limits)

          const legendRow = doc.createElement('div')
          legendRow.className = 'op-pulse-legend'
          for (let s = 0; s < 3; s += 1) {
            const item = doc.createElement('span')
            item.className = 'op-pulse-legend-item'
            const dot = doc.createElement('i')
            dot.className = `op-pulse-dot is-s${s}`
            const txt = doc.createElement('span')
            txt.textContent = segNamesShort[s]
            item.appendChild(dot)
            item.appendChild(txt)
            item.addEventListener('pointerenter', () => {
              hoveredSlice = s
              updateModelLine()
              wakeVial()
            })
            item.addEventListener('pointerleave', () => {
              if (hoveredSlice === s) {
                hoveredSlice = -1
                updateModelLine()
                wakeVial()
              }
            })
            legendRow.appendChild(item)
          }
          segWrap.appendChild(legendRow)
          col.appendChild(segWrap)

          // Row 4: 3-Column Horizontal Metric Strip (`速度` | `延迟` | `缓存`) — 1:1 Antigravity layout
          const strip = doc.createElement('div')
          strip.className = 'op-pulse-metrics-3 op-pulse-speed-card'

          // Metric 1: Speed
          const mSpeed = doc.createElement('div')
          mSpeed.className = 'op-pulse-mcard'
          const mSpeedLbl = doc.createElement('div')
          mSpeedLbl.className = 'op-pulse-mcard-hd'
          mSpeedLbl.textContent = t('pulseMetricSpeed')
          const mSpeedVal = doc.createElement('div')
          mSpeedVal.className = 'op-pulse-mcard-val'
          const speedNum = doc.createElement('b')
          speedNum.textContent = m.tps !== null ? (m.tps >= 100 ? m.tps.toFixed(0) : m.tps.toFixed(1)) : '—'
          const speedUnit = doc.createElement('span')
          speedUnit.textContent = m.tps !== null ? 'tok/s' : ''
          mSpeedVal.appendChild(speedNum)
          mSpeedVal.appendChild(speedUnit)
          const speedSub = doc.createElement('div')
          speedSub.className = 'op-pulse-mcard-sub'
          speedSub.textContent = (m.turns !== null || m.steps !== null)
            ? `${m.turns ?? 0} ${t('pulseTurns')} ${m.steps ?? 0} ${t('pulseSteps')}`
            : (m.running ? t('pulseRunning') : t('pulseIdle'))
          mSpeed.appendChild(mSpeedLbl)
          mSpeed.appendChild(mSpeedVal)
          mSpeed.appendChild(speedSub)

          // Metric 2: Latency (TTFT + LLM/Tool wall time)
          const mLat = doc.createElement('div')
          mLat.className = 'op-pulse-mcard'
          const mLatLbl = doc.createElement('div')
          mLatLbl.className = 'op-pulse-mcard-hd'
          mLatLbl.textContent = t('pulseMetricLatency')
          const latInit = m.ttftMs !== null ? formatLatencySplit(m.ttftMs) : formatLatencySplit(m.llmMs)
          const mLatVal = doc.createElement('div')
          mLatVal.className = 'op-pulse-mcard-val'
          const latNum = doc.createElement('b')
          latNum.textContent = latInit.num
          const latUnit = doc.createElement('span')
          latUnit.textContent = latInit.unit
          mLatVal.appendChild(latNum)
          mLatVal.appendChild(latUnit)
          const latSub = doc.createElement('div')
          latSub.className = 'op-pulse-mcard-sub'
          latSub.textContent = m.llmMs > 0
            ? (m.toolMs > 0
              ? `${t('pulseModelTime')} ${formatWallMs(m.llmMs)} · ${t('pulseToolTime')} ${formatWallMs(m.toolMs)}`
              : `${t('pulseModelTime')} ${formatWallMs(m.llmMs)}`)
            : (m.running ? t('pulseRunning') : t('pulseIdle'))
          mLat.appendChild(mLatLbl)
          mLat.appendChild(mLatVal)
          mLat.appendChild(latSub)

          // Metric 3: Cache Hit (clickable toggle Avg / Latest)
          const cacheMode = readCacheMode()
          const useLatestCache = cacheMode === 'latest' && m.latestCacheHitRate !== null
          const shownCacheRate = useLatestCache ? m.latestCacheHitRate : m.cacheHitRate
          const shownCacheRead = useLatestCache ? m.latestCacheRead : m.cacheRead
          const cacheModeTag = useLatestCache ? t('pulseCacheLatest') : t('pulseCacheAvg')

          const mCache = doc.createElement('button')
          mCache.type = 'button'
          mCache.className = 'op-pulse-mcard op-pulse-mcard-btn'
          mCache.title = t('pulseCacheToggleTip')
          const mCacheHd = doc.createElement('div')
          mCacheHd.className = 'op-pulse-mcard-hd'
          const cacheLblTxt = doc.createElement('span')
          cacheLblTxt.textContent = t('pulseMetricCache')
          const cacheTag = doc.createElement('em')
          cacheTag.className = 'op-pulse-mcard-tag'
          cacheTag.textContent = cacheModeTag
          mCacheHd.appendChild(cacheLblTxt)
          mCacheHd.appendChild(cacheTag)
          const mCacheVal = doc.createElement('div')
          mCacheVal.className = 'op-pulse-mcard-val'
          const cacheVal = doc.createElement('b')
          cacheVal.textContent = shownCacheRate !== null
            ? `${(shownCacheRate * 100).toFixed(shownCacheRate >= 0.995 || shownCacheRate === 0 ? 0 : 1)}%`
            : '—'
          mCacheVal.appendChild(cacheVal)
          const cacheSub = doc.createElement('div')
          cacheSub.className = 'op-pulse-mcard-sub'
          cacheSub.textContent = (useLatestCache && m.cacheHitRate !== null)
            ? `${t('pulseCacheAvg')} ${Math.round(m.cacheHitRate * 100)}%`
            : (shownCacheRead > 0 ? `${t('pulseCacheRead')} ${formatCompactTokens(shownCacheRead)}` : t('pulseCacheEmpty'))
          mCache.appendChild(mCacheHd)
          mCache.appendChild(mCacheVal)
          mCache.appendChild(cacheSub)
          mCache.addEventListener('click', (ev) => {
            ev.stopPropagation()
            const nextMode = readCacheMode() === 'latest' ? 'avg' : 'latest'
            try {
              if (typeof localStorage !== 'undefined') localStorage.setItem(CACHE_MODE_STORAGE_KEY, nextMode)
            } catch { /* ignore */ }
            updateCurrentTabInPlace(latestMetrics || m)
          })
          const curTelemetryCfg = store.get()
          const metricCards = { speed: mSpeed, latency: mLat, cache: mCache }
          const hiddenMetrics = new Set([
            curTelemetryCfg.hideTelemetrySpeed ? 'speed' : '',
            curTelemetryCfg.hideTelemetryLatency ? 'latency' : '',
            curTelemetryCfg.hideTelemetryCache ? 'cache' : '',
          ])
          const metricOrder = String(curTelemetryCfg.telemetryCardOrder || 'speed,latency,cache')
            .split(',')
            .map((x) => x.trim())
            .filter((x, i, all) => metricCards[x] && all.indexOf(x) === i)
          for (const id of ['speed', 'latency', 'cache']) {
            if (!metricOrder.includes(id)) metricOrder.push(id)
          }
          for (const id of metricOrder) {
            if (!hiddenMetrics.has(id)) {
              metricCards[id].setAttribute('data-op-metric', id)
              strip.appendChild(metricCards[id])
            }
          }
          col.appendChild(strip)

          // Row 5: Bottom Compact Usage / All-Sessions Section (mirrors Antigravity bottom Quota block!)
          const usageWrap = doc.createElement('div')
          usageWrap.className = 'op-pulse-usage'
          const bookTipInit = pickBookEquivalent(m.billedTotal || m.usedTokens, locale)
          if (bookTipInit) usageWrap.title = bookTipInit

          const usageHd = doc.createElement('div')
          usageHd.className = 'op-pulse-usage-hd'
          const usageLeft = doc.createElement('div')
          usageLeft.className = 'op-pulse-usage-left'
          const usageTitle = doc.createElement('span')
          usageTitle.className = 'op-pulse-usage-title'
          usageTitle.textContent = t('pulseUsageTitle')
          const usageBadge = doc.createElement('span')
          usageBadge.className = 'op-pulse-usage-badge'
          usageLeft.appendChild(usageTitle)
          usageLeft.appendChild(usageBadge)

          const segSwitch = doc.createElement('div')
          segSwitch.className = 'op-pulse-tabs'
          segSwitch.setAttribute('role', 'tablist')
          const mkSubTab = (id, label) => {
            const btn = doc.createElement('button')
            btn.type = 'button'
            btn.className = 'op-pulse-tab'
            btn.setAttribute('role', 'tab')
            btn.setAttribute('aria-selected', activeTab === id ? 'true' : 'false')
            btn.setAttribute('data-active', activeTab === id ? '1' : '0')
            btn.textContent = label
            btn.addEventListener('click', (ev) => {
              ev.stopPropagation()
              if (activeTab === id) return
              activeTab = id
              renderPopoverBody()
            })
            return btn
          }
          segSwitch.appendChild(mkSubTab('current', t('pulseTabThis')))
          segSwitch.appendChild(mkSubTab('all', t('pulseTabAllShort')))

          usageHd.appendChild(usageLeft)
          usageHd.appendChild(segSwitch)
          usageWrap.appendChild(usageHd)

          let barCacheFill = null
          let barCacheVal = null
          let barWinFill = null
          let barWinVal = null

          if (activeTab === 'current') {
            usageBadge.textContent = m.billedTotal > 0 ? `${formatCompactTokens(m.billedTotal)} tok` : t('pulseIdle')

            const mkQuotaRow = (lbl, pct, valText, toneCls) => {
              const rowEl = doc.createElement('div')
              rowEl.className = 'op-pulse-qrow'
              const lEl = doc.createElement('span')
              lEl.className = 'op-pulse-qrow-lbl'
              lEl.textContent = lbl
              const barTrk = doc.createElement('div')
              barTrk.className = 'op-pulse-qrow-trk'
              const fill = doc.createElement('i')
              fill.className = toneCls
              fill.style.width = `${Math.max(0, Math.min(100, pct))}%`
              barTrk.appendChild(fill)
              const vEl = doc.createElement('span')
              vEl.className = 'op-pulse-qrow-val'
              vEl.textContent = valText
              rowEl.appendChild(lEl)
              rowEl.appendChild(barTrk)
              rowEl.appendChild(vEl)
              usageWrap.appendChild(rowEl)
              return { fill, vEl }
            }

            const cPct = m.cacheHitRate !== null ? Math.round(m.cacheHitRate * 100) : 0
            const r1 = mkQuotaRow(
              t('pulseBarCache'),
              cPct,
              m.cacheHitRate !== null ? `${cPct}% · ${formatCompactTokens(m.cacheRead)}` : '—',
              'is-cyan'
            )
            barCacheFill = r1.fill
            barCacheVal = r1.vEl

            const r2 = mkQuotaRow(
              t('pulseBarWindow'),
              remInt,
              `${remInt}% · ${formatCompactTokens(m.freeTokens)}`,
              'is-blue'
            )
            barWinFill = r2.fill
            barWinVal = r2.vEl

            const quotaRows = [
              [m.quota?.fiveHour, t('pulseQuotaFiveHour')],
              [m.quota?.weekly, t('pulseQuotaWeekly')],
            ]
            for (const [window, label] of quotaRows) {
              if (!window) continue
              const usedPct = Math.round(window.fraction * 100)
              mkQuotaRow(label, usedPct, `${usedPct}% · ${formatCompactTokens(window.remaining)} ${t('pulseQuotaRemaining')}`, 'is-amber')
            }
          } else {
            const agg = aggregateAllSessions(live.byId, rangeDays, Date.now(), {
              model: statsModelFilter,
              provider: statsProviderFilter,
              status: statsStatusFilter,
            })
            statsModelFilter = agg.filters.model
            statsProviderFilter = agg.filters.provider
            statsStatusFilter = agg.filters.status
            saveSessionStatsFilters({ model: statsModelFilter, provider: statsProviderFilter, status: statsStatusFilter })
            usageBadge.textContent = agg.totalBilled > 0
              ? `${formatCompactTokens(agg.totalBilled)} · ${agg.sessionCount}`
              : String(agg.sessionCount)

            const rangeBar = doc.createElement('div')
            rangeBar.className = 'op-pulse-ranges'
            const ranges = [
              [0, t('pulseRangeAll')],
              [30, t('pulseRange30d')],
              [7, t('pulseRange7d')],
              [1, t('pulseRangeToday')],
            ]
            for (let r = 0; r < ranges.length; r += 1) {
              const [days, label] = ranges[r]
              const btn = doc.createElement('button')
              btn.type = 'button'
              btn.className = 'op-pulse-range-pill'
              btn.setAttribute('data-active', rangeDays === days ? '1' : '0')
              btn.textContent = label
              btn.addEventListener('click', (ev) => {
                ev.stopPropagation()
                if (rangeDays === days) return
                rangeDays = days
                renderPopoverBody()
              })
              rangeBar.appendChild(btn)
            }
            if (agg.cacheHitRate !== null) {
              const gCache = doc.createElement('span')
              gCache.className = 'op-pulse-range-meta'
              gCache.textContent = `${t('pulseChipCache')} ${Math.round(agg.cacheHitRate * 100)}%`
              rangeBar.appendChild(gCache)
            }
            const filterSelect = (label, value, values, onChange, display = x => x) => {
              const select = doc.createElement('select')
              select.className = 'op-pulse-filter-select'
              select.setAttribute('aria-label', label)
              const all = doc.createElement('option')
              all.value = ''
              all.textContent = `${label}: ${t('pulseFilterAll')}`
              select.appendChild(all)
              for (const optionValue of values) {
                const option = doc.createElement('option')
                option.value = optionValue
                option.textContent = display(optionValue)
                select.appendChild(option)
              }
              select.value = values.includes(value) ? value : ''
              select.addEventListener('change', (ev) => {
                ev.stopPropagation()
                onChange(select.value)
                renderPopoverBody()
              })
              return select
            }
            rangeBar.appendChild(filterSelect(t('pulseFilterModel'), statsModelFilter, agg.facets.models, value => { statsModelFilter = value; saveSessionStatsFilters({ model: statsModelFilter, provider: statsProviderFilter, status: statsStatusFilter }) }))
            rangeBar.appendChild(filterSelect(t('pulseFilterProvider'), statsProviderFilter, agg.facets.providers, value => { statsProviderFilter = value; saveSessionStatsFilters({ model: statsModelFilter, provider: statsProviderFilter, status: statsStatusFilter }) }))
            rangeBar.appendChild(filterSelect(
              t('pulseFilterStatus'),
              statsStatusFilter,
              agg.facets.statuses,
              value => { statsStatusFilter = value; saveSessionStatsFilters({ model: statsModelFilter, provider: statsProviderFilter, status: statsStatusFilter }) },
              value => value === 'running' ? t('pulseStatusRunning') : value === 'idle' ? t('pulseStatusIdle') : value
            ))
            const clearFilters = doc.createElement('button')
            clearFilters.type = 'button'
            clearFilters.className = 'op-pulse-filter-clear'
            clearFilters.textContent = t('pulseFilterClear')
            clearFilters.setAttribute('aria-label', t('pulseFilterClear'))
            clearFilters.disabled = !statsModelFilter && !statsProviderFilter && !statsStatusFilter
            clearFilters.onclick = (ev) => {
              ev.stopPropagation()
              const cleared = clearSessionStatsFilters()
              statsModelFilter = cleared.model
              statsProviderFilter = cleared.provider
              statsStatusFilter = cleared.status
              saveSessionStatsFilters(cleared)
              renderPopoverBody()
            }
            rangeBar.appendChild(clearFilters)
            const exportStats = async (format) => {
              const text = format === 'csv' ? serializeSessionStatsCsv(agg) : serializeSessionStatsJson(agg)
              try {
                if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text)
                else throw new Error('clipboard unavailable')
              } catch {
                try { window.prompt(t('pulseCopyPrompt'), text) } catch { /* ignore */ }
              }
            }
            for (const format of ['json', 'csv']) {
              const btn = doc.createElement('button')
              btn.type = 'button'
              btn.className = 'op-pulse-export-btn'
              btn.textContent = format.toUpperCase()
              btn.setAttribute('aria-label', t(format === 'json' ? 'pulseExportJson' : 'pulseExportCsv'))
              btn.onclick = (ev) => { ev.stopPropagation(); void exportStats(format) }
              rangeBar.appendChild(btn)
            }
            usageWrap.appendChild(rangeBar)

            const listWrap = doc.createElement('div')
            listWrap.className = 'op-pulse-sessions'
            if (!agg.topSessions.length) {
              const empty = doc.createElement('div')
              empty.className = 'op-pulse-empty'
              empty.textContent = t('pulseNoData')
              listWrap.appendChild(empty)
            } else {
              const peak = Math.max(1, agg.topSessions[0].billedTotal || 1)
              for (let i = 0; i < agg.topSessions.length; i += 1) {
                const item = agg.topSessions[i]
                const rowBtn = doc.createElement('button')
                rowBtn.type = 'button'
                rowBtn.className = 'op-pulse-sess-row'
                rowBtn.setAttribute('data-current', item.id === sessionId ? '1' : '0')

                const topLine = doc.createElement('div')
                topLine.className = 'op-pulse-sess-top'
                const sTitle = doc.createElement('span')
                sTitle.className = 'op-pulse-sess-title'
                sTitle.textContent = item.title || item.id.slice(0, 12)
                const sVal = doc.createElement('span')
                sVal.className = 'op-pulse-sess-val'
                sVal.textContent = `${formatCompactTokens(item.billedTotal)} · ${Math.round(item.usedFraction * 100)}%`
                topLine.appendChild(sTitle)
                topLine.appendChild(sVal)

                const bar = doc.createElement('div')
                bar.className = 'op-pulse-sess-bar'
                const barFill = doc.createElement('i')
                barFill.style.width = `${Math.max(4, Math.round((item.billedTotal / peak) * 100))}%`
                bar.appendChild(barFill)

                rowBtn.appendChild(topLine)
                rowBtn.appendChild(bar)

                rowBtn.addEventListener('click', (ev) => {
                  ev.stopPropagation()
                  try {
                    const ws = scope.get && scope.get('uiWorkspace')
                    if (ws && typeof ws.openSession === 'function') {
                      ws.openSession(item.id)
                      setOpen(false)
                    }
                  } catch { /* ignore */ }
                })
                listWrap.appendChild(rowBtn)
              }
            }
            usageWrap.appendChild(listWrap)
          }

          col.appendChild(usageWrap)
          grid.appendChild(col)
          pop.appendChild(grid)

          currentTabRefs = {
            ctxPct: ctxPctEl,
            wellFt: wellFtEl,
            heroPct,
            heroSub,
            capLine,
            segEls,
            trk, limits,
            updateModelLine,
            speedNum,
            speedUnit,
            speedSub,
            latNum,
            latUnit,
            latSub,
            cacheTag,
            cacheVal,
            cacheSub,
            usageWrap,
            usageBadge,
            barCacheFill,
            barCacheVal,
            barWinFill,
            barWinVal,
          }

          if (vialInst) {
            if (!hasBootSplashed && store.get().motionLevel !== 'off') {
              hasBootSplashed = true
              vialInst.impulse(1.1)
              vialInst.spawnDroplet()
            }
            wakeVial(true)
          }

          positionPopover()
        }

        const onWindowMove = (ev) => {
          if (!dragSlosh) return
          const x = ev.clientX || 0
          const dx = x - dragLastX
          dragLastX = x
          if (Math.abs(dx) >= 1 && vialInst) {
            vialInst.impulse(Math.max(-3.2, Math.min(3.2, dx * 0.16)))
            wakeVial(true)
          }
        }
        const onWindowUp = () => {
          if (!dragSlosh) return
          dragSlosh = false
          const hd = pop.querySelector('.op-pulse-head')
          if (hd) hd.removeAttribute('data-dragging')
        }
        const onOutsideDown = (ev) => {
          const target = ev.target
          if (pop.contains(target)) return
          if (footerRef.current && footerRef.current.contains(target)) return
          setOpen(false)
        }
        const onKey = (ev) => {
          if (ev.key === 'Escape') setOpen(false)
        }

        doc.body.appendChild(pop)
        renderPopoverBody()
        try {
          window.__dshPrismSlosh = (imp = 1.6) => {
            if (vialInst) {
              vialInst.impulse(imp)
              wakeVial(true)
            }
          }
        } catch { /* ignore */ }

        window.addEventListener('pointermove', onWindowMove, true)
        window.addEventListener('pointerup', onWindowUp, true)
        window.addEventListener('pointercancel', onWindowUp, true)
        window.addEventListener('resize', positionPopover, { passive: true })
        doc.addEventListener('pointerdown', onOutsideDown, true)
        doc.addEventListener('keydown', onKey, true)

        // Preserve the canvas, hover targets and open tab when only the reminder changes.
        const stopLimits = store.subscribe(next => {
          if (!disposed && currentTabRefs && activeTab === 'current') {
            paintContextLimits(currentTabRefs.trk, currentTabRefs.limits, next)
          }
        })
        const refreshTimer = setInterval(() => {
          if (!disposed && !doc.hidden && !dragSlosh && activeTab === 'current') {
            const { metrics: next } = readLive()
            const activity = next.billedTotal !== latestMetrics.billedTotal
              || next.running !== latestMetrics.running
              || next.turns !== latestMetrics.turns
              || next.steps !== latestMetrics.steps
            const levelChanged = next.usedFraction !== latestMetrics.usedFraction
            if (activity || levelChanged || pulseDetailsChanged(latestMetrics, next)) {
              latestMetrics = next
              // A late timing or cache update should not wake a sleeping vial.
              if (vialInst && (activity || levelChanged)) {
                vialInst.setLevel(Math.max(0.06, Math.min(0.95, next.usedFraction)))
                if (activity && next.running) vialInst.impulse(0.35)
                wakeVial(true)
              }
              // Update labels, bars, and KPI tiles in-place — NEVER destroy/recreate WebGL2 canvas!
              if (!updateCurrentTabInPlace(next)) {
                renderPopoverBody()
              }
            }
          }
        }, 2200)

        return () => {
          disposed = true
          disposeVial()
          stopLimits()
          clearInterval(refreshTimer)
          if (compactResetTimer) clearTimeout(compactResetTimer)
          window.removeEventListener('pointermove', onWindowMove, true)
          window.removeEventListener('pointerup', onWindowUp, true)
          window.removeEventListener('pointercancel', onWindowUp, true)
          window.removeEventListener('resize', positionPopover)
          doc.removeEventListener('pointerdown', onOutsideDown, true)
          doc.removeEventListener('keydown', onKey, true)
          try { delete window.__dshPrismSlosh } catch { /* ignore */ }
          if (pop.parentNode) pop.parentNode.removeChild(pop)
        }
      }, [open, cfg.enabled, cfg.vialEnabled, readLive, findComposer])

      // Invisible session anchor — ZERO extra button inside the composer toolbar!
      // Clicking DSH's own bottom 3-item status bar directly opens our unified Obsidian Prism popover.
      return h('span', {
        ref: anchorRef,
        hidden: true,
        'aria-hidden': 'true',
        'data-op-pulse-anchor': '1',
        'data-op-session-id': sessionId || '',
      })
    }

    try {
      const disposeSlot = slots.inject('conversation.input.right', () => slots.register({
        name: 'conversation.input.right',
        id: 'dsh-prism-session-telemetry',
        order: 36,
        label: () => createTranslator(store.get().language).t('pulseSlotLabel'),
        inject: (sessionId) => ({ sessionId }),
      }, SessionTelemetryBridge))
      if (typeof disposeSlot === 'function') rootDisposers.push(disposeSlot)
      return true
    } catch {
      registered = false
      return false
    }
  }

  try {
    if (!registerWithScope(ctx) && ctx && typeof ctx.inject === 'function') {
      const disposeInject = ctx.inject(['slots', 'sessions'], (child) => {
        try { registerWithScope(child) } catch { /* fail-open */ }
      })
      if (typeof disposeInject === 'function') rootDisposers.push(disposeInject)
    }
  } catch {
    // Non-fatal: fail-open cleanly.
  }

  return () => {
    disposedRoot = true
    while (rootDisposers.length > 0) {
      const fn = rootDisposers.pop()
      try { if (typeof fn === 'function') fn() } catch { /* ignore */ }
    }
  }
}

    // === src/client/features/composer-target.js ===
// DSH can keep a previous composer mounted during a session change. Never
// guess between editors or use a background editor for a foreground draft.
function findPrismComposer(doc, session) {
  const editors = Array.from(doc.querySelectorAll(
    '[data-composer-input][contenteditable="true"],' +
    '[data-composer-card] [data-lexical-editor="true"][contenteditable="true"],' +
    '[data-composer-card] [contenteditable="true"][role="textbox"],' +
    '[data-composer-card] textarea:not([readonly]):not(:disabled)'
  )).filter(el => prismOwnsNode(el, session)
    && !el.closest('[hidden],[inert],[aria-hidden="true"],[aria-disabled="true"],[aria-readonly="true"],[role="dialog"],[role="menu"]')
    && el.checkVisibility?.({ visibilityProperty: true }) !== false)
  return editors.length === 1 ? editors[0] : null
}

function prismComposerHasCaret(doc, editor) {
  const selection = doc.getSelection()
  return doc.activeElement === editor && selection?.isCollapsed && editor.contains(selection.anchorNode)
}

    // === src/client/features/session-guards.js ===
/**
 * Practical Session Guards for DSH (`dsh-obsidian-prism`):
 *   1. Cross-Restart Composer Draft Protection (inspired by Obsidian Prism v1.0.9 Ch25)
 *      - Automatically saves unsent composer text per session to `localStorage` (LRU 32)
 *      - Restores unsent draft cleanly after DSH restart or session switch when composer is empty
 *      - Clears immediately when the message is submitted or manually cleared
 *   2. Context Auto-Compact Guard (inspired by Obsidian Prism v1.0.9 Ch24)
 *      - Watches live DSH session `contextPressure`
 *      - Shows a sleek smoked-glass non-intrusive reminder pill at the chosen fill (default 85%) with one-click `/compact`
 *      - Remembers per-session dismissal until confirmed usage drops 15 points below the reminder (floor 55%)
 *
 * Pure DOM creation (zero raw HTML injection), lossless teardown on dispose.
 */



const SG_DRAFTS_KEY = 'dsh.obsidianPrism.drafts.v1'
const SG_GUARD_ID = 'dsh-prism-context-guard'
const SG_MAX_SESSIONS = 32
const SG_MAX_DRAFT_CHARS = 32768

function sgReadDraftStore(storage) {
  try {
    const raw = storage?.getItem?.(SG_DRAFTS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function sgWriteDraftStore(storage, map) {
  try {
    if (!storage || typeof storage.setItem !== 'function') return false
    const entries = Object.entries(map)
      .filter(([, v]) => v && typeof v.text === 'string' && v.text.trim().length > 0)
      .sort((a, b) => (Number(b[1].at) || 0) - (Number(a[1].at) || 0))
      .slice(0, SG_MAX_SESSIONS)
    const pruned = Object.fromEntries(entries)
    storage.setItem(SG_DRAFTS_KEY, JSON.stringify(pruned))
    return true
  } catch {
    return false
  }
}

function saveComposerDraft(storage, sessionId, text) {
  const key = String(sessionId || '').trim()
  if (!key || !storage) return false
  const map = sgReadDraftStore(storage)
  const clean = typeof text === 'string' ? text.slice(0, SG_MAX_DRAFT_CHARS) : ''
  if (!clean.trim()) {
    if (Object.prototype.hasOwnProperty.call(map, key)) {
      delete map[key]
      sgWriteDraftStore(storage, map)
    }
    return false
  }
  map[key] = { text: clean, at: Date.now() }
  return sgWriteDraftStore(storage, map)
}

function loadComposerDraft(storage, sessionId) {
  const key = String(sessionId || '').trim()
  if (!key || !storage) return ''
  const map = sgReadDraftStore(storage)
  const entry = map[key]
  return entry && typeof entry.text === 'string' ? entry.text : ''
}

function clearComposerDraft(storage, sessionId) {
  const key = String(sessionId || '').trim()
  if (!key || !storage) return false
  const map = sgReadDraftStore(storage)
  if (!Object.prototype.hasOwnProperty.call(map, key)) return false
  delete map[key]
  return sgWriteDraftStore(storage, map)
}

function evaluateContextGuard({
  enabled,
  contextGuard,
  sessionId,
  usedFraction,
  threshold = 85,
  dismissedSessions,
}) {
  if (!enabled || !contextGuard) return false
  const sid = String(sessionId || '').trim()
  if (!sid) return false
  const frac = Number(usedFraction)
  const watermark = contextReminderPercent(threshold) / 100
  if (!Number.isFinite(frac) || frac < watermark) return false
  if (dismissedSessions && typeof dismissedSessions.has === 'function' && dismissedSessions.has(sid)) {
    return false
  }
  return true
}

function sgReadEditorText(el) {
  if (!el) return ''
  if (String(el.tagName || '').toUpperCase() === 'TEXTAREA') {
    return String(el.value || '')
  }
  return String(el.innerText ?? el.textContent ?? '').replace(/\u200b/g, '')
}

function sgWriteEditorText(doc, el, text, { preserveFocus, stillCurrent }) {
  if (!el || !text) return false
  const prevActive = preserveFocus && doc ? doc.activeElement : null
  try {
    const isTextarea = String(el.tagName || '').toUpperCase() === 'TEXTAREA'
    if (isTextarea) {
      if (!preserveFocus && typeof el.focus === 'function') el.focus()
      const proto = typeof HTMLTextAreaElement !== 'undefined' ? HTMLTextAreaElement.prototype : null
      const desc = proto ? Object.getOwnPropertyDescriptor(proto, 'value') : null
      if (desc && typeof desc.set === 'function') desc.set.call(el, text)
      else el.value = text
      el.dispatchEvent(new Event('input', { bubbles: true }))
      return true
    }
    // Lexical contenteditable: NEVER directly assign `el.textContent`, which corrupts Lexical's managed DOM!
    if (typeof doc.execCommand === 'function') {
      el.focus({ preventScroll: true })
      const ok = stillCurrent() && prismComposerHasCaret(doc, el) && !sgReadEditorText(el).trim()
        && doc.execCommand('insertText', false, text)
      if (preserveFocus && prevActive && prevActive !== el && typeof prevActive.focus === 'function') {
        try { prevActive.focus() } catch { /* ignore */ }
      }
      return Boolean(ok)
    }
    return false
  } catch {
    return false
  }
}

function createSessionGuardsController(store, ctx) {
  if (typeof document === 'undefined' || !document.body) {
    return { dispose() {}, checkNow() {} }
  }

  let disposed = false
  let saveTimer = null
  let pendingDraft = null
  let submitTimer = null
  let restoreTimer = null
  let pollTimer = null
  let lastSessionId = null
  const restoredForSession = new Set()
  const dismissedSessions = new Set()
  let dismissalThreshold = null
  let guardNode = null
  let guardLabel = null
  let guardCompactBtn = null
  let currentGuardSid = ''

  let storage = null
  try { storage = window.localStorage } catch { /* storage blocked by host */ }

  const getService = (name) => {
    try {
      if (ctx && typeof ctx.get === 'function') return ctx.get(name)
      return ctx?.[name]
    } catch {
      return undefined
    }
  }

  const readActiveSessionId = () => {
    try {
      const sr = getService('sidebarRight')
      const mid = typeof sr?.mounted?.getSnapshot === 'function' ? sr.mounted.getSnapshot() : null
      if (mid) return mid
    } catch { /* ignore */ }
    try {
      const anchor = document.querySelector('[data-op-pulse-anchor][data-op-session-id]')
      const aid = anchor?.getAttribute('data-op-session-id')
      if (aid) return aid
    } catch { /* ignore */ }
    return null
  }

  const removeGuardBanner = () => {
    try {
      if (guardNode && guardNode.parentNode) guardNode.parentNode.removeChild(guardNode)
    } catch { /* ignore */ }
    guardNode = null
    guardLabel = null
    guardCompactBtn = null
    currentGuardSid = ''
  }

  const ensureGuardBanner = (sid, pctInt) => {
    const cfg = store.get()
    const { t } = createTranslator(cfg.language)
    // Pending clipboard work belongs to this banner, even across A -> B -> A.
    if (guardNode && (currentGuardSid !== sid || !guardNode.isConnected)) removeGuardBanner()
    if (!guardNode) {
      const wrap = document.createElement('div')
      wrap.id = SG_GUARD_ID
      wrap.setAttribute('role', 'status')
      wrap.setAttribute('aria-live', 'polite')

      const dot = document.createElement('span')
      dot.className = 'op-cg-dot'
      dot.setAttribute('aria-hidden', 'true')

      const lbl = document.createElement('span')
      lbl.className = 'op-cg-text'

      const act = document.createElement('button')
      act.type = 'button'
      act.className = 'op-cg-btn'
      act.addEventListener('click', async (ev) => {
        ev.stopPropagation()
        if (disposed || act !== guardCompactBtn || !act.isConnected || act.disabled) return
        act.disabled = true
        const result = await insertCompactIntoComposer(document, null, sid, readActiveSessionId)
        if (disposed || act !== guardCompactBtn || !act.isConnected) return
        act.disabled = false
        if (result === 'stale' || sid !== readActiveSessionId()) return
        if (result === 'failed') {
          act.textContent = t('annCopyFailed')
          return
        }
        dismissedSessions.add(sid)
        removeGuardBanner()
      })

      const close = document.createElement('button')
      close.type = 'button'
      close.className = 'op-cg-close'
      close.textContent = '×'
      close.addEventListener('click', (ev) => {
        ev.stopPropagation()
        if (disposed || wrap !== guardNode || !close.isConnected || sid !== readActiveSessionId()) return
        dismissedSessions.add(sid)
        removeGuardBanner()
      })

      wrap.appendChild(dot)
      wrap.appendChild(lbl)
      wrap.appendChild(act)
      wrap.appendChild(close)
      document.body.appendChild(wrap)
      guardNode = wrap
      guardLabel = lbl
      guardCompactBtn = act
    }

    currentGuardSid = sid
    if (guardLabel) {
      guardLabel.textContent = `${t('cgWarnPrefix')} ${pctInt}% · ${t('cgWarnHint')}`
    }
    if (guardCompactBtn) {
      guardCompactBtn.textContent = t('cgActionCompact')
    }
  }

  const checkContextGuard = () => {
    if (disposed) return
    const cfg = store.get()
    if (!cfg.enabled || !cfg.contextGuard) {
      removeGuardBanner()
      return
    }
    const sid = readActiveSessionId()
    if (!sid) {
      removeGuardBanner()
      return
    }
    const sessSvc = getService('sessions')
    const snap = typeof sessSvc?.list?.getSnapshot === 'function' ? sessSvc.list.getSnapshot() : null
    const row = snap?.byId?.[sid] || null
    if (!row) {
      removeGuardBanner()
      return
    }
    const metrics = extractSessionMetrics(row, cfg.vialCeilingK)
    const threshold = contextReminderPercent(cfg.contextGuardThreshold)
    // Dismissals belong to the previous limit, not to a newly requested one.
    if (threshold !== dismissalThreshold) {
      dismissedSessions.clear()
      dismissalThreshold = threshold
    }
    const resetWatermark = Math.max(55, threshold - 15) / 100
    // A temporarily missing projection is not evidence of compaction.
    if (metrics.exact && metrics.usedFraction < resetWatermark && dismissedSessions.has(sid)) {
      dismissedSessions.delete(sid)
    }
    const show = evaluateContextGuard({
      enabled: cfg.enabled,
      contextGuard: cfg.contextGuard,
      sessionId: sid,
      usedFraction: metrics.usedFraction,
      threshold,
      dismissedSessions,
    })
    if (!show) {
      removeGuardBanner()
      return
    }
    ensureGuardBanner(sid, Math.round(metrics.usedFraction * 100))
  }

  const tryRestoreDraft = (sid) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.composerDrafts || !sid || !storage) return
    if (restoredForSession.has(sid)) return
    const saved = loadComposerDraft(storage, sid)
    if (!saved.trim()) {
      restoredForSession.add(sid)
      return
    }
    if (restoreTimer) clearTimeout(restoreTimer)
    // Yield 280ms so DSH 0.3.0's native `draft.ts` Lexical restoration settles first;
    // only restore if the composer is still empty afterwards, without stealing focus from modals/inputs.
    restoreTimer = setTimeout(() => {
      restoreTimer = null
      const current = store.get()
      if (disposed || !current.enabled || !current.composerDrafts ||
          readActiveSessionId() !== sid || restoredForSession.has(sid)) return
      const editor = findPrismComposer(document, sid)
      if (!editor) return
      restoredForSession.add(sid)
      const currentText = sgReadEditorText(editor).trim()
      if (currentText.length > 0) return
      const active = document.activeElement
      const userBusyElsewhere = active && active !== document.body && active !== document.documentElement && active !== editor
      if (userBusyElsewhere) return
      sgWriteEditorText(document, editor, saved, {
        preserveFocus: true,
        stillCurrent: () => !disposed && readActiveSessionId() === sid && findPrismComposer(document, sid) === editor,
      })
    }, 280)
  }

  const flushDraft = () => {
    clearTimeout(saveTimer)
    saveTimer = null
    const draft = pendingDraft
    pendingDraft = null
    if (!draft) return
    if (draft.text.trim()) saveComposerDraft(storage, draft.sid, draft.text)
    else clearComposerDraft(storage, draft.sid)
  }

  const scheduleDraftSave = (editor, sid) => {
    if (disposed || !storage || !sid) return
    if (pendingDraft && pendingDraft.sid !== sid) flushDraft()
    clearTimeout(saveTimer)
    // Never read the next session's editor from a previous session's timer.
    pendingDraft = { sid, text: sgReadEditorText(editor).slice(0, SG_MAX_DRAFT_CHARS) }
    restoredForSession.add(sid)
    saveTimer = setTimeout(flushDraft, 260)
  }

  const confirmSubmit = (editor, sid) => {
    if (!sid || !editor) return
    clearTimeout(submitTimer)
    submitTimer = setTimeout(() => {
      submitTimer = null
      if (disposed || readActiveSessionId() !== sid || !store.get().composerDrafts ||
          !store.get().enabled || findPrismComposer(document, sid) !== editor) return
      if (sgReadEditorText(editor).trim()) return
      if (pendingDraft?.sid === sid) {
        pendingDraft = null
        clearTimeout(saveTimer)
      }
      clearComposerDraft(storage, sid)
    }, 150)
  }

  const onInput = (ev) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.composerDrafts) return
    const t = ev.target
    if (!t) return
    const sid = readActiveSessionId()
    const editor = sid && findPrismComposer(document, sid)
    if (editor && (t === editor || (typeof editor.contains === 'function' && editor.contains(t)))) {
      scheduleDraftSave(editor, sid)
    }
  }

  const onKeyDown = (ev) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.composerDrafts || !storage) return
    if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing && ev.keyCode !== 229
        && !ev.ctrlKey && !ev.altKey && !ev.metaKey) {
      const sid = readActiveSessionId()
      const editor = sid && findPrismComposer(document, sid)
      if (editor && (ev.target === editor || (typeof editor.contains === 'function' && editor.contains(ev.target)))) {
        confirmSubmit(editor, sid)
      }
    }
  }

  const onClick = (ev) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.composerDrafts || !storage) return
    const btn = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('button') : null
    const card = btn?.closest('[data-composer-card]') || btn?.closest('[data-composer-dock]')
    if (!card) return
    const aria = String(btn.getAttribute('aria-label') || '')
    const isSubmit = btn.type === 'submit' || /\b(?:send|submit)\b|发送/i.test(aria)
    if (isSubmit) {
      const sid = readActiveSessionId()
      const editor = sid && findPrismComposer(document, sid)
      if (editor && card.contains(editor)) confirmSubmit(editor, sid)
    }
  }

  const syncAll = () => {
    if (disposed) return
    const sid = readActiveSessionId()
    if (!store.get().enabled || !store.get().composerDrafts) {
      clearTimeout(saveTimer)
      pendingDraft = null
    }
    if (sid !== lastSessionId) {
      if (pendingDraft && pendingDraft.sid !== sid) flushDraft()
      restoredForSession.clear()
      lastSessionId = sid
      if (sid) tryRestoreDraft(sid)
    } else if (sid && !restoredForSession.has(sid)) {
      tryRestoreDraft(sid)
    }
    checkContextGuard()
  }

  window.addEventListener('pagehide', flushDraft)
  document.addEventListener('input', onInput, true)
  document.addEventListener('keydown', onKeyDown, true)
  document.addEventListener('click', onClick, true)

  const unsubs = [store.subscribe(() => syncAll())]
  try {
    const sessSvc = getService('sessions')
    if (typeof sessSvc?.list?.subscribe === 'function') {
      unsubs.push(sessSvc.list.subscribe(() => checkContextGuard()))
    }
  } catch { /* ignore */ }
  try {
    const srSvc = getService('sidebarRight')
    if (typeof srSvc?.mounted?.subscribe === 'function') {
      unsubs.push(srSvc.mounted.subscribe(() => syncAll()))
    }
  } catch { /* ignore */ }

  pollTimer = setInterval(() => {
    if (!document.hidden) syncAll()
  }, 1500)

  syncAll()

  return {
    checkNow: syncAll,
    dispose() {
      disposed = true
      window.removeEventListener('pagehide', flushDraft)
      flushDraft()
      clearTimeout(submitTimer)
      if (restoreTimer) clearTimeout(restoreTimer)
      if (pollTimer) clearInterval(pollTimer)
      document.removeEventListener('input', onInput, true)
      document.removeEventListener('keydown', onKeyDown, true)
      document.removeEventListener('click', onClick, true)
      for (const u of unsubs) {
        try { if (typeof u === 'function') u() } catch { /* ignore */ }
      }
      removeGuardBanner()
    },
  }
}

    // === src/client/features/ux-enhancements.js ===
/**
 * Interactive UX & Power Enhancements for DSH (`dsh-obsidian-prism`):
 *   1. Custom `custom.css` Live Hot-Editor & Persistence (inspired by v1.0.9 Ch19)
 *   2. Windows Middle-Click Hold/Cruise Autoscroll (GPL-3.0 port of v1.0.9 `middle-autoscroll.js`)
 *   3. Strict Input Focus Anti-Steal Guard (inspired by v1.0.9 `strict-input-focus.js`)
 *   4. Low-Battery Transient Power Saver (inspired by v1.0.9 `battery-power-guard.js`)
 *
 * Pure DOM creation (zero raw HTML injection), zero `:has()`, lossless teardown.
 */

const UX_CUSTOM_CSS_KEY = 'dsh.obsidianPrism.customCss.v1'
const UX_CUSTOM_STYLE_ID = 'dsh-prism-custom-css'
const UX_RETICLE_ID = 'dsh-prism-mid-scroll-reticle'
const UX_BATTERY_ATTR = 'data-dsh-prism-battery-saver'
const UX_MAX_CUSTOM_CSS = 65536
const UX_DEADZONE_PX = 8
const UX_HOLD_DRAG_PX = 10
const UX_HOLD_MAX_CLICK_MS = 260
const UX_INTERACTIVE_SEL =
  'a[href],area[href],button,input,textarea,select,option,[contenteditable=""],[contenteditable="true"],[role="button"],[role="tab"],[role="link"],[role="menuitem"],[role="option"],[role="switch"],[role="slider"],summary'

function computeAutoscrollVelocity(dy) {
  const abs = Math.abs(Number(dy) || 0) - UX_DEADZONE_PX
  if (abs <= 0) return 0
  const sign = dy > 0 ? 1 : -1
  const speed = Math.min(3200, abs * 4.2 + Math.pow(abs, 1.55) * 0.42)
  return sign * speed
}

function evaluateBatterySaving({ enabled, batterySaver, charging, level }) {
  if (!enabled || !batterySaver) return false
  if (charging !== false) return false
  const lvl = Number(level)
  if (!Number.isFinite(lvl)) return true
  return lvl <= 0.35
}

function loadCustomCssText(storage) {
  try {
    const raw = storage?.getItem?.(UX_CUSTOM_CSS_KEY)
    return typeof raw === 'string' ? raw.slice(0, UX_MAX_CUSTOM_CSS) : ''
  } catch {
    return ''
  }
}

function saveCustomCssText(storage, text) {
  try {
    if (!storage || typeof storage.setItem !== 'function') return ''
    const clean = typeof text === 'string' ? text.slice(0, UX_MAX_CUSTOM_CSS) : ''
    if (!clean.trim()) {
      if (typeof storage.removeItem === 'function') storage.removeItem(UX_CUSTOM_CSS_KEY)
      else storage.setItem(UX_CUSTOM_CSS_KEY, '')
      return ''
    }
    storage.setItem(UX_CUSTOM_CSS_KEY, clean)
    return clean
  } catch {
    return ''
  }
}

function uxIsInteractive(node) {
  if (!node) return false
  const el = node.nodeType === 1 ? node : node.parentElement
  if (!el) return false
  if (el.isContentEditable) return true
  return Boolean(typeof el.closest === 'function' && el.closest(UX_INTERACTIVE_SEL))
}

function uxFindScrollContainer(startNode, doc, win) {
  let cur = startNode && startNode.nodeType === 1 ? startNode : startNode?.parentElement || null
  const gcs = typeof win?.getComputedStyle === 'function' ? win.getComputedStyle.bind(win) : null
  while (cur && cur.nodeType === 1) {
    const sh = Number(cur.scrollHeight) || 0
    const ch = Number(cur.clientHeight) || 0
    if (sh > ch + 4) {
      let oy = ''
      if (gcs) {
        try { oy = String(gcs(cur)?.overflowY || '').toLowerCase() } catch { /* ignore */ }
      }
      const isRoot = cur === doc?.documentElement || cur === doc?.body
      if (oy === 'auto' || oy === 'scroll' || oy === 'overlay' || (!gcs && !isRoot) || (isRoot && oy !== 'hidden' && oy !== 'clip')) {
        return cur
      }
    }
    if (cur === doc?.body || cur === doc?.documentElement) break
    cur = cur.parentElement
  }
  return null
}

function uxIsComposerInput(el) {
  if (!el || typeof el !== 'object') return false
  const tag = String(el.tagName || '').toUpperCase()
  const isComposerAttr = el.getAttribute?.('data-composer-input') !== null && el.getAttribute?.('data-composer-input') !== undefined
  const isEditable = tag === 'TEXTAREA'
    || isComposerAttr
    || el.isContentEditable === true
    || el.getAttribute?.('contenteditable') === 'true'
    || el.getAttribute?.('data-lexical-editor') === 'true'
  if (!isEditable) return false
  if (typeof el.closest === 'function') {
    if (el.closest('[role="dialog"], #dsh-prism-studio-host, [role="menu"]')) return false
    if (el.closest('[data-composer-card], [data-composer-input], [class*="_seat"], form')) return true
  }
  return isComposerAttr || el.getAttribute?.('data-lexical-editor') === 'true'
}

function createUxEnhancementsController(store) {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return {
      getCustomCss: () => '',
      setCustomCss: () => '',
      clearCustomCss: () => {},
      isBatterySaving: () => false,
      dispose() {},
    }
  }

  let disposed = false
  let storage = null
  try { storage = typeof localStorage !== 'undefined' ? localStorage : null } catch { /* storage blocked */ }

  // =========================================================================
  // 1. Custom CSS Live Hot-Injection
  // =========================================================================
  let customCss = loadCustomCssText(storage)

  const syncCustomCss = () => {
    const cfg = store.get()
    const existing = document.getElementById(UX_CUSTOM_STYLE_ID)
    if (!cfg.enabled || !customCss.trim()) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
      return
    }
    let styleEl = existing
    if (!styleEl) {
      styleEl = document.createElement('style')
      styleEl.id = UX_CUSTOM_STYLE_ID
      ;(document.head || document.documentElement).appendChild(styleEl)
    }
    styleEl.textContent = customCss
  }

  const setCustomCss = (nextText) => {
    customCss = saveCustomCssText(storage, nextText)
    syncCustomCss()
    return customCss
  }

  const clearCustomCss = () => {
    customCss = saveCustomCssText(storage, '')
    syncCustomCss()
  }

  // =========================================================================
  // 2. Windows Middle-Click Hold / Cruise Autoscroll
  // =========================================================================
  let midActive = false
  let midMode = ''
  let midScrollEl = null
  let midAnchorX = 0
  let midAnchorY = 0
  let midCurX = 0
  let midCurY = 0
  let midDownAt = 0
  let midRafId = 0
  let midLastTs = 0
  let midReticle = null
  let midUpArrow = null
  let midDnArrow = null
  let midBound = false

  const nowMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now())

  const removeReticle = () => {
    try {
      if (midReticle && midReticle.parentNode) midReticle.parentNode.removeChild(midReticle)
    } catch { /* ignore */ }
    midReticle = null
    midUpArrow = null
    midDnArrow = null
  }

  const mountReticle = (x, y) => {
    if (!document.body) return
    removeReticle()
    const dark = Boolean(document.body.hasAttribute('data-ds-dark-theme'))
    const ring = document.createElement('div')
    ring.id = UX_RETICLE_ID
    ring.setAttribute('aria-hidden', 'true')
    ring.style.cssText =
      `position:fixed;left:${Math.round(x - 13)}px;top:${Math.round(y - 13)}px;width:26px;height:26px;border-radius:999px;corner-shape:round;` +
      'pointer-events:none;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:space-between;' +
      'padding:3px 0;box-sizing:border-box;backdrop-filter:blur(8px);' +
      (dark
        ? 'background:rgba(16,19,27,0.84);border:1px solid rgba(180,205,255,0.34);box-shadow:0 4px 16px rgba(0,0,0,0.48),inset 0 1px 0 rgba(255,255,255,0.16);'
        : 'background:rgba(248,250,254,0.92);border:1px solid rgba(15,23,42,0.22);box-shadow:0 4px 14px rgba(15,23,42,0.18),inset 0 1px 0 rgba(255,255,255,0.9);')

    const mkArrow = (up) => {
      const sp = document.createElement('span')
      sp.style.cssText =
        'width:0;height:0;border-left:3.5px solid transparent;border-right:3.5px solid transparent;opacity:0.36;transition:opacity 90ms ease;' +
        (up
          ? `border-bottom:4px solid ${dark ? '#d9e6ff' : '#1e293b'};`
          : `border-top:4px solid ${dark ? '#d9e6ff' : '#1e293b'};`)
      return sp
    }
    const dot = document.createElement('span')
    dot.style.cssText = `width:4px;height:4px;border-radius:999px;corner-shape:round;background:${dark ? '#8ab4f8' : '#2563eb'};`
    midUpArrow = mkArrow(true)
    midDnArrow = mkArrow(false)
    ring.appendChild(midUpArrow)
    ring.appendChild(dot)
    ring.appendChild(midDnArrow)
    document.body.appendChild(ring)
    midReticle = ring
  }

  const updateReticleArrows = (dy) => {
    if (!midUpArrow || !midDnArrow) return
    midUpArrow.style.opacity = dy < -UX_DEADZONE_PX ? '0.96' : '0.32'
    midDnArrow.style.opacity = dy > UX_DEADZONE_PX ? '0.96' : '0.32'
  }

  const stopAutoscroll = () => {
    if (midRafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(midRafId)
      midRafId = 0
    }
    midLastTs = 0
    midActive = false
    midMode = ''
    midScrollEl = null
    removeReticle()
    if (midBound) {
      midBound = false
      window.removeEventListener('pointermove', onMidMove, true)
      window.removeEventListener('pointerup', onMidUp, true)
      window.removeEventListener('pointercancel', onMidPointerCancel, true)
      document.removeEventListener('visibilitychange', onMidVisibility)
      window.removeEventListener('wheel', onMidCancel, true)
      window.removeEventListener('keydown', onMidKey, true)
      window.removeEventListener('blur', stopAutoscroll)
    }
  }

  const stepAutoscroll = (ts) => {
    midRafId = 0
    if (disposed || !midActive || !midScrollEl || !midScrollEl.isConnected) {
      stopAutoscroll()
      return
    }
    const dt = midLastTs ? Math.min(0.05, Math.max(0, (ts - midLastTs) / 1000)) : 0.016
    midLastTs = ts
    const dy = midCurY - midAnchorY
    updateReticleArrows(dy)
    const vel = computeAutoscrollVelocity(dy)
    if (vel !== 0) {
      midScrollEl.scrollTop += vel * dt
    }
    midRafId = requestAnimationFrame(stepAutoscroll)
  }

  const onMidMove = (ev) => {
    if (!midActive || ev.pointerType === 'touch') return
    midCurX = ev.clientX
    midCurY = ev.clientY
    const dist = Math.hypot(midCurX - midAnchorX, midCurY - midAnchorY)
    if (midMode === 'pending' && dist >= UX_HOLD_DRAG_PX) {
      midMode = 'hold'
    }
    updateReticleArrows(midCurY - midAnchorY)
  }

  const onMidUp = (ev) => {
    if (!midActive || ev.pointerType === 'touch' || ev.button !== 1) return
    const elapsed = nowMs() - midDownAt
    if (midMode === 'hold' || elapsed > UX_HOLD_MAX_CLICK_MS) {
      stopAutoscroll()
    } else if (midMode === 'pending') {
      midMode = 'cruise'
    }
  }

  const onMidPointerCancel = (ev) => { if (ev.pointerType !== 'touch') stopAutoscroll() }
  const onMidVisibility = () => { if (document.hidden) stopAutoscroll() }
  const onMidCancel = () => stopAutoscroll()
  const onMidKey = (ev) => {
    if (ev.key === 'Escape') stopAutoscroll()
  }

  const onMidDown = (ev) => {
    if (disposed || (!midActive && ev.button !== 1)) return
    const target = ev.composedPath?.()[0] || ev.target
    // One handler must own both transitions. A window capture listener used
    // to stop cruise before this handler restarted it from the very same event.
    if (midActive) {
      if (ev.button === 1 && !uxIsInteractive(target)) ev.preventDefault()
      stopAutoscroll()
      return
    }
    const cfg = store.get()
    if (!cfg.enabled || !cfg.middleAutoscroll || document.hidden || ev.defaultPrevented || uxIsInteractive(target)) return
    const scroller = uxFindScrollContainer(ev.target, document, window)
    if (!scroller) return
    ev.preventDefault()
    midActive = true
    midMode = 'pending'
    midScrollEl = scroller
    midAnchorX = midCurX = ev.clientX
    midAnchorY = midCurY = ev.clientY
    midDownAt = nowMs()
    mountReticle(midAnchorX, midAnchorY)
    if (!midBound) {
      midBound = true
      window.addEventListener('pointermove', onMidMove, true)
      window.addEventListener('pointerup', onMidUp, true)
      window.addEventListener('pointercancel', onMidPointerCancel, true)
      document.addEventListener('visibilitychange', onMidVisibility)
      window.addEventListener('wheel', onMidCancel, true)
      window.addEventListener('keydown', onMidKey, true)
      window.addEventListener('blur', stopAutoscroll)
    }
    if (typeof requestAnimationFrame === 'function') {
      midRafId = requestAnimationFrame(stepAutoscroll)
    }
  }

  document.addEventListener('mousedown', onMidDown, true)

  // =========================================================================
  // 3. Strict Input Focus Anti-Steal Guard
  // =========================================================================
  let focusAuthUntil = 0
  let postSendBlockUntil = 0

  const onFocusPointerDown = (ev) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.strictInputFocus) return
    const now = nowMs()
    const t = ev.target
    if (uxIsComposerInput(t) || (typeof t?.closest === 'function' && t.closest('[data-composer-input], [data-composer-card] [contenteditable="true"], [data-composer-card] textarea, [class*="_seat"] [contenteditable="true"]'))) {
      focusAuthUntil = now + 900
      postSendBlockUntil = 0
      return
    }
    const btn = typeof t?.closest === 'function' ? t.closest('button') : null
    if (btn && (btn.type === 'submit' || /\b(?:send|submit)\b|发送/i.test(String(btn.getAttribute('aria-label') || '')))) {
      focusAuthUntil = 0
      postSendBlockUntil = now + 1200
    } else {
      focusAuthUntil = 0
    }
  }

  const onFocusKeyDown = (ev) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.strictInputFocus) return
    const now = nowMs()
    if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && ['l', 'k', 'i', '/'].includes(String(ev.key || '').toLowerCase())) {
      focusAuthUntil = now + 600
      postSendBlockUntil = 0
    } else if (ev.key === 'Tab') {
      focusAuthUntil = now + 350
    } else if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing && ev.keyCode !== 229 && uxIsComposerInput(ev.target)) {
      focusAuthUntil = 0
      postSendBlockUntil = now + 1200
    }
  }

  const onFocusIn = (ev) => {
    const cfg = store.get()
    if (!cfg.enabled || !cfg.strictInputFocus) return
    const target = ev.target
    if (!uxIsComposerInput(target)) return
    const now = nowMs()
    if (now <= postSendBlockUntil || now > focusAuthUntil) {
      try {
        if (typeof target.blur === 'function') target.blur()
      } catch { /* ignore */ }
    }
  }

  document.addEventListener('pointerdown', onFocusPointerDown, true)
  document.addEventListener('keydown', onFocusKeyDown, true)
  document.addEventListener('focusin', onFocusIn, true)

  // =========================================================================
  // 4. Laptop Low-Battery Transient Power Saver
  // =========================================================================
  let batteryMgr = null
  let batteryCharging = null
  let batteryLevel = null
  let batterySaving = false

  const syncBatteryState = () => {
    if (disposed) return
    const cfg = store.get()
    const nextSaving = evaluateBatterySaving({
      enabled: cfg.enabled,
      batterySaver: cfg.batterySaver,
      charging: batteryCharging,
      level: batteryLevel,
    })
    const changed = batterySaving !== nextSaving
    batterySaving = nextSaving
    const root = document.documentElement
    if (!root) return
    if (nextSaving) root.setAttribute(UX_BATTERY_ATTR, '1')
    else root.removeAttribute(UX_BATTERY_ATTR)
    if (changed) {
      try {
        window.dispatchEvent(new CustomEvent('dsh-prism-battery-saver-change', {
          detail: { active: nextSaving },
        }))
      } catch { /* optional host event */ }
    }
  }

  const onBatteryChange = () => {
    if (!batteryMgr || disposed) return
    batteryCharging = Boolean(batteryMgr.charging)
    batteryLevel = Number(batteryMgr.level)
    syncBatteryState()
  }

  try {
    if (typeof navigator !== 'undefined' && typeof navigator.getBattery === 'function') {
      Promise.resolve(navigator.getBattery()).then((mgr) => {
        if (disposed || !mgr) return
        batteryMgr = mgr
        batteryCharging = Boolean(mgr.charging)
        batteryLevel = Number(mgr.level)
        if (typeof mgr.addEventListener === 'function') {
          mgr.addEventListener('chargingchange', onBatteryChange)
          mgr.addEventListener('levelchange', onBatteryChange)
        }
        syncBatteryState()
      }).catch(() => { /* ignore */ })
    }
  } catch { /* ignore */ }

  const unsubStore = store.subscribe(() => {
    syncCustomCss()
    syncBatteryState()
    const cfg = store.get()
    if (!cfg.enabled || !cfg.middleAutoscroll) stopAutoscroll()
  })

  syncCustomCss()
  syncBatteryState()

  return {
    getCustomCss: () => customCss,
    setCustomCss,
    clearCustomCss,
    isBatterySaving: () => batterySaving,
    dispose() {
      disposed = true
      stopAutoscroll()
      document.removeEventListener('mousedown', onMidDown, true)
      document.removeEventListener('pointerdown', onFocusPointerDown, true)
      document.removeEventListener('keydown', onFocusKeyDown, true)
      document.removeEventListener('focusin', onFocusIn, true)
      if (batteryMgr && typeof batteryMgr.removeEventListener === 'function') {
        batteryMgr.removeEventListener('chargingchange', onBatteryChange)
        batteryMgr.removeEventListener('levelchange', onBatteryChange)
      }
      try { if (typeof unsubStore === 'function') unsubStore() } catch { /* ignore */ }
      try {
        const st = document.getElementById(UX_CUSTOM_STYLE_ID)
        if (st && st.parentNode) st.parentNode.removeChild(st)
        document.documentElement?.removeAttribute(UX_BATTERY_ATTR)
      } catch { /* ignore */ }
    },
  }
}

    // === src/client/features/conflict-guard.js ===
/**
 * Universal Plugin Coexistence & Conflict Guard for `dsh-obsidian-prism`.
 *
 * Designed for arbitrary user DSH Desktop environments with unknown third-party
 * plugin combinations:
 *   - Detects both well-known DSH ecosystem plugins (`dsh-theme-cyrene`,
 *     `@michengai/dsh-codex-ui`, `dsh-plugin-wallpaper-engine`, `dsh-pet`,
 *     `dsh-codex-effort-slider`, `dsh-better-sidebar`, `dsh-motion`, `dsh-unlag`,
 *     `dsh-context`) AND unknown third-party themes / wallpaper engines / sliders
 *     via generic DOM, stylesheet (`data-plugin-css` & `--dsw-alias-bg-base`),
 *     and runtime service heuristics.
 *   - Automatically sets non-destructive coordination attributes on `<html>`:
 *       • `data-dsh-prism-ext-theme="1"` when any external skin/theme is active
 *       • `data-dsh-prism-ext-theme-yield="1"` when `conflictMode === 'host-first'`
 *         and an external theme is detected (yields global `--dsw-*` automatically)
 *       • `data-dsh-prism-ext-glass="1"` when an external glass engine (e.g.
 *         `dsh-codex-ui`) is active so Prism avoids double Gaussian `backdrop-filter`
 *       • `data-dsh-prism-ext-wallpaper="1"` when an external wallpaper engine is active
 *   - Produces a clean, privacy-safe diagnostic report (zero user/session data)
 *     for the Studio Panel and GitHub issue debugging.
 */

const CG_ATTRS = Object.freeze([
  'data-dsh-prism-ext-theme',
  'data-dsh-prism-ext-theme-yield',
  'data-dsh-prism-ext-glass',
  'data-dsh-prism-ext-wallpaper',
])

const KNOWN_PLUGIN_CSS_PATTERNS = Object.freeze([
  { id: 'dsh-theme-cyrene', name: 'dsh-theme-cyrene', category: 'theme', re: /cyrene/i },
  { id: 'dsh-codex-ui', name: '@michengai/dsh-codex-ui', category: 'theme', re: /codex-ui/i },
  { id: 'dsh-claude-style', name: 'dsh-claude-style', category: 'theme', re: /claude-style/i },
  { id: 'dsh-ui-appearance', name: 'dsh-ui-appearance', category: 'theme', re: /dsh-ui-appearance|ui-appearance/i, hasGlass: true },
  { id: 'dsh-pretty-extension', name: 'dsh-pretty-extension', category: 'theme', re: /dsh-pretty-extension|pretty-theme/i, hasGlass: true },
  { id: 'dsh-client-ui-aqua', name: 'dsh-transparent-ui-plugin', category: 'theme', re: /dsh-transparent-ui-plugin|dsh-client-ui-aqua/i, hasGlass: true },
  { id: '@dshthemes/ui', name: '@dshthemes/ui', category: 'theme', re: /@dshthemes\/ui|dshthemes/i },
  { id: 'dsh-dream-skin', name: 'dsh-dream-skin', category: 'theme', re: /dsh-dream-skin/i },
  { id: 'dsh-deep-whale', name: 'dsh-deep-whale', category: 'theme', re: /dsh-deep-whale|abyssal-whale/i },
  { id: 'dsh-catppuccin-theme', name: 'dsh-catppuccin-theme', category: 'theme', re: /dsh-catppuccin-theme/i },
  { id: 'dsh-opencode-palette', name: 'dsh-opencode-palette', category: 'theme', re: /dsh-opencode-palette/i },
  { id: 'dsh-theme-cyberpunk2077', name: 'dsh-theme-cyberpunk2077', category: 'theme', re: /dsh-theme-cyberpunk2077/i },
  { id: 'dsh-plugin-wallpaper-engine', name: 'dsh-plugin-wallpaper-engine', category: 'wallpaper', re: /wallpaper-engine|we-wallpaper/i },
  { id: 'dsh-codex-effort-slider', name: 'dsh-codex-effort-slider', category: 'effort', re: /codex-effort-slider/i },
  { id: 'dsh-pet', name: 'dsh-pet', category: 'pet', re: /dsh-pet/i },
  { id: 'dsh-better-sidebar', name: 'dsh-better-sidebar', category: 'workbench', re: /better-sidebar/i },
  { id: 'dsh-motion', name: 'dsh-motion', category: 'motion', re: /dsh-motion/i },
  { id: 'dsh-unlag', name: 'dsh-unlag', category: 'motion', re: /dsh-unlag/i },
  { id: 'dsh-context', name: 'dsh-context', category: 'workbench', re: /dsh-context/i },
])

// Built-in official DeepSeek Harness core styles must NEVER be misclassified as third-party themes!
const OFFICIAL_CORE_STYLE_RE = /^@?deepseek-ai\/|^dsh-client-ui-|^dsh-theme-default|^dsh-core-|^vite-dev-id/i

function cgLooksLikeExternalThemeCss(cssText) {
  if (typeof cssText !== 'string' || cssText.length < 40) return false
  let hits = 0
  if (cssText.includes('--dsw-alias-bg-base')) hits += 1
  if (cssText.includes('--dsw-alias-label-primary')) hits += 1
  if (cssText.includes('--dsw-alias-brand-primary')) hits += 1
  if (cssText.includes('--dsw-specific-sidebar-fill')) hits += 1
  return hits >= 3
}

/**
 * Pure, headless-testable environment analyzer.
 * Accepts a plain snapshot of DOM/window/service signals and current Prism config.
 */
function analyzePluginConflicts(signals, cfg = {}) {
  const s = signals && typeof signals === 'object' ? signals : {}
  const detected = new Map()
  const add = (id, entry) => {
    if (!detected.has(id)) detected.set(id, { id, ...entry })
  }

  // 1. Known theme / glass / wallpaper / companion signals
  if (s.cyreneActive) {
    add('dsh-theme-cyrene', {
      name: 'dsh-theme-cyrene',
      category: 'theme',
      active: true,
      hasGlass: false,
    })
  }
  if (s.codexUiActive) {
    add('dsh-codex-ui', {
      name: '@michengai/dsh-codex-ui',
      category: 'theme',
      active: true,
      hasGlass: true,
    })
  }
  if (s.uiAppearanceActive) {
    add('dsh-ui-appearance', {
      name: 'dsh-ui-appearance',
      category: 'theme',
      active: true,
      hasGlass: true,
    })
  }
  if (s.prettyExtensionActive) {
    add('dsh-pretty-extension', {
      name: 'dsh-pretty-extension',
      category: 'theme',
      active: true,
      hasGlass: true,
    })
  }
  if (s.aquaThemeActive) {
    add('dsh-client-ui-aqua', {
      name: 'dsh-transparent-ui-plugin',
      category: 'theme',
      active: true,
      hasGlass: true,
    })
  }
  if (s.extWallpaperActive) {
    add('dsh-plugin-wallpaper-engine', {
      name: s.extWallpaperName || 'External Wallpaper Plugin',
      category: 'wallpaper',
      active: true,
      hasGlass: s.extWallpaperGlassActive === true,
    })
  }
  if (s.effortSliderActive) {
    add('dsh-codex-effort-slider', {
      name: 'dsh-codex-effort-slider',
      category: 'effort',
      active: true,
    })
  }
  if (s.dshPetActive) {
    add('dsh-pet', {
      name: 'dsh-pet',
      category: 'pet',
      active: true,
    })
  }
  if (s.betterSidebarActive) {
    add('dsh-better-sidebar', {
      name: 'dsh-better-sidebar',
      category: 'workbench',
      active: true,
    })
  }
  if (s.dshMotionActive) {
    add('dsh-motion', {
      name: 'dsh-motion',
      category: 'motion',
      active: true,
    })
  }
  if (s.dshUnlagActive) {
    add('dsh-unlag', {
      name: 'dsh-unlag',
      category: 'motion',
      active: true,
    })
  }
  if (s.dshContextActive) {
    add('dsh-context', {
      name: 'dsh-context',
      category: 'workbench',
      active: true,
    })
  }

  // 2. Generic stylesheet scan (catches arbitrary unknown third-party skins/plugins!)
  const styles = Array.isArray(s.styles) ? s.styles : []
  for (const st of styles) {
    if (!st || typeof st !== 'object') continue
    const id = String(st.id || '')
    const pluginCss = String(st.pluginCss || '')
    const text = String(st.text || '')
    if (id === 'dsh-obsidian-prism-styles' || id === 'dsh-prism-custom-css') continue
    if (/obsidian-prism/i.test(pluginCss)) continue
    if (OFFICIAL_CORE_STYLE_RE.test(pluginCss) || OFFICIAL_CORE_STYLE_RE.test(id)) continue

    let matchedKnown = false
    for (const spec of KNOWN_PLUGIN_CSS_PATTERNS) {
      if (spec.re.test(pluginCss) || spec.re.test(id)) {
        matchedKnown = true
        add(spec.id, {
          name: spec.name,
          category: spec.category,
          active: true,
          hasGlass: spec.hasGlass === true || spec.id === 'dsh-codex-ui',
        })
        break
      }
    }
    if (!matchedKnown && cgLooksLikeExternalThemeCss(text)) {
      const label = pluginCss || id || 'unknown-dsh-theme'
      add(`ext-theme:${label}`, {
        name: label,
        category: 'theme',
        active: true,
        generic: true,
        hasGlass: /backdrop-filter\s*:\s*blur/i.test(text),
      })
    }
  }

  const items = Array.from(detected.values())
  const hasExternalTheme = items.some((x) => x.category === 'theme')
  const hasExternalGlass = items.some((x) => x.hasGlass === true) || Boolean(s.extWallpaperGlassActive)
  const hasExternalWallpaper = items.some((x) => x.category === 'wallpaper')

  const conflictMode = cfg.conflictMode || 'smart'
  const shouldYieldTheme = Boolean(cfg.enabled) && hasExternalTheme && (conflictMode === 'host-first' || cfg.palette === 'host')
  const shouldYieldGlass = Boolean(cfg.enabled) && hasExternalGlass && conflictMode !== 'prism-first'

  // Build actionable per-plugin status & quick-fix suggestions
  const entries = items.map((item) => {
    let severity = 'ok'
    let statusKey = 'cgStatusSynced'
    let fixAction = null

    if (item.category === 'theme') {
      if (shouldYieldTheme) {
        severity = 'ok'
        statusKey = 'cgStatusThemeYielded'
      } else if (item.id === 'dsh-theme-cyrene') {
        severity = 'ok'
        statusKey = 'cgStatusCyreneHybrid'
        fixAction = { id: 'yield-theme', patch: { palette: 'host' }, labelKey: 'cgFixUseExtTheme' }
      } else {
        severity = 'warn'
        statusKey = 'cgStatusThemeOverlap'
        fixAction = { id: 'yield-theme', patch: { palette: 'host' }, labelKey: 'cgFixUseExtTheme' }
      }
    } else if (item.category === 'wallpaper') {
      if (cfg.wallpaperEnabled) {
        severity = 'warn'
        statusKey = 'cgStatusWallpaperDup'
        fixAction = { id: 'disable-prism-wallpaper', patch: { wallpaperEnabled: false }, labelKey: 'cgFixDisablePrismWp' }
      } else {
        severity = 'ok'
        statusKey = 'cgStatusWallpaperYielded'
      }
    } else if (item.category === 'effort') {
      severity = 'ok'
      statusKey = 'cgStatusEffortYielded'
    } else if (item.category === 'pet') {
      if (cfg.mascot && cfg.mascot !== 'off') {
        severity = 'ok'
        statusKey = 'cgStatusPetYielded'
      } else {
        severity = 'ok'
        statusKey = 'cgStatusPetCoexist'
      }
    } else if (item.category === 'motion') {
      severity = 'ok'
      statusKey = 'cgStatusMotionCoexist'
    } else if (item.category === 'workbench') {
      severity = 'ok'
      statusKey = 'cgStatusWorkbenchCoexist'
    }

    return {
      ...item,
      severity,
      statusKey,
      fixAction,
    }
  })

  const warningCount = entries.filter((e) => e.severity === 'warn').length
  return {
    entries,
    count: entries.length,
    warningCount,
    hasExternalTheme,
    hasExternalGlass,
    hasExternalWallpaper,
    shouldYieldTheme,
    shouldYieldGlass,
  }
}

function cgCollectDomSignals(ctx) {
  const html = typeof document !== 'undefined' ? document.documentElement : null
  const body = typeof document !== 'undefined' ? document.body : null
  const win = typeof window !== 'undefined' ? window : null

  const hasSel = (sel) => {
    try {
      return Boolean(typeof document !== 'undefined' && document.querySelector(sel))
    } catch {
      return false
    }
  }

  const getSvc = (name) => {
    try {
      return ctx && typeof ctx.get === 'function' ? ctx.get(name) : ctx?.[name]
    } catch {
      return undefined
    }
  }

  const styles = []
  try {
    if (typeof document !== 'undefined' && document.querySelectorAll) {
      for (const el of document.querySelectorAll('style')) {
        const id = el.id || ''
        const pluginCss = el.getAttribute?.('data-plugin-css') || ''
        if (id === 'dsh-obsidian-prism-styles' || id === 'dsh-prism-custom-css') continue
        // Only read text for candidate plugin styles (keeps scan < 0.2ms)
        const text = pluginCss || id ? String(el.textContent || '').slice(0, 6000) : ''
        if (pluginCss || id) styles.push({ id, pluginCss, text })
      }
    }
  } catch { /* ignore */ }

  const cyreneActive = Boolean(
    html?.getAttribute?.('data-cyrene') === 'on'
    || win?.__cyrene
    || hasSel('#cy-theme-styles')
  )
  const codexUiActive = Boolean(
    html?.hasAttribute?.('data-dsh-glass')
    || body?.hasAttribute?.('data-dsh-glass')
    || hasSel('[data-dsh-glass-frame]')
  )
  const extWallpaperActive = Boolean(
    hasSel('[data-we-wallpaper], [data-cyrene-wallpaper]')
    || hasSel('#dsw-appearance-bg, [data-dsh-ui-appearance-wallpaper], [data-ui-appearance-wallpaper]')
    || hasSel('[id*="wallpaper-layer"]:not(#dsh-prism-wallpaper-layer), [id*="wallpaper-bg"]:not(#dsh-prism-wallpaper-layer), .dsh-wallpaper-layer:not(#dsh-prism-wallpaper-layer)')
  )
  const extWallpaperGlassActive = Boolean(
    hasSel('[data-we-glass-page], [data-we-glass-frame], [data-dsh-glass-frame]')
  )
  const uiAppearanceActive = Boolean(
    hasSel('[data-dsh-ui-appearance], [data-ui-appearance], style[data-plugin-css*="dsh-ui-appearance"], style[data-plugin-css*="ui-appearance"]')
  )
  const prettyExtensionActive = Boolean(
    hasSel('[data-dsh-pretty], [data-pretty-theme], style[data-plugin-css*="dsh-pretty-extension"], style[data-plugin-css*="pretty-theme"]')
  )
  const aquaThemeActive = Boolean(
    hasSel('[data-dsh-aqua], [data-dsh-transparent-ui], style[data-plugin-css*="dsh-client-ui-aqua"], style[data-plugin-css*="transparent-ui-plugin"]')
  )
  const effortSliderActive = Boolean(
    hasSel('[data-ces-key], style[data-plugin-css*="codex-effort-slider"]')
  )
  const dshPetActive = Boolean(
    win?.petApi7340
    || hasSel('[data-dsh-pet-alpha-fix], style[data-plugin-css*="dsh-pet"]')
  )
  const betterSidebarActive = Boolean(
    getSvc('betterSidebar')
    || hasSel('[data-dsh-better-sidebar], style[data-plugin-css*="better-sidebar"]')
  )
  const dshMotionActive = Boolean(
    hasSel('[data-dsh-motion], style[data-plugin-css*="dsh-motion"]')
  )
  const dshUnlagActive = Boolean(
    win?.__DSH_UNLAG_SLOW_POLL_MS__ !== undefined
    || hasSel('style[data-plugin-css*="dsh-unlag"]')
  )
  const dshContextActive = Boolean(
    hasSel('[data-lc-surface], style[data-plugin-css*="dsh-context"]')
  )

  return {
    cyreneActive,
    codexUiActive,
    extWallpaperActive,
    extWallpaperGlassActive,
    extWallpaperName: hasSel('[data-we-wallpaper]')
      ? 'dsh-plugin-wallpaper-engine'
      : hasSel('#dsw-appearance-bg, [data-dsh-ui-appearance-wallpaper], [data-ui-appearance-wallpaper]')
        ? 'dsh-ui-appearance'
        : '',
    uiAppearanceActive,
    prettyExtensionActive,
    aquaThemeActive,
    effortSliderActive,
    dshPetActive,
    betterSidebarActive,
    dshMotionActive,
    dshUnlagActive,
    dshContextActive,
    styles,
  }
}

function createConflictGuardController(store, ctx, version = '1.0.0') {
  if (typeof document === 'undefined') {
    return {
      getReport: () => analyzePluginConflicts({}, store.get()),
      getDiagnosticsJson: () => '{}',
      scan: () => {},
      dispose() {},
    }
  }

  let disposed = false
  let debounceTimer = null
  let latestReport = analyzePluginConflicts({}, store.get())
  const listeners = new Set()

  const applyRootAttrs = (report) => {
    const html = document.documentElement
    if (!html) return
    const setOrDel = (attr, on) => {
      if (on) html.setAttribute(attr, '1')
      else html.removeAttribute(attr)
    }
    setOrDel('data-dsh-prism-ext-theme', report.hasExternalTheme)
    setOrDel('data-dsh-prism-ext-theme-yield', report.shouldYieldTheme)
    setOrDel('data-dsh-prism-ext-glass', report.shouldYieldGlass)
    setOrDel('data-dsh-prism-ext-wallpaper', report.hasExternalWallpaper)
  }

  const scan = () => {
    if (disposed) return latestReport
    const cfg = store.get()
    const next = analyzePluginConflicts(cgCollectDomSignals(ctx), cfg)
    const prevSig = JSON.stringify(latestReport.entries.map((e) => `${e.id}:${e.severity}:${e.statusKey}`))
      + `|${latestReport.shouldYieldTheme}|${latestReport.shouldYieldGlass}`
    const nextSig = JSON.stringify(next.entries.map((e) => `${e.id}:${e.severity}:${e.statusKey}`))
      + `|${next.shouldYieldTheme}|${next.shouldYieldGlass}`
    latestReport = next
    applyRootAttrs(next)
    if (prevSig !== nextSig) {
      for (const fn of listeners) {
        try { fn(latestReport) } catch { /* ignore */ }
      }
    }
    return latestReport
  }

  const scheduleScan = () => {
    if (disposed) return
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      debounceTimer = null
      scan()
    }, 280)
  }

  let headObs = null
  let htmlObs = null
  if (typeof MutationObserver === 'function') {
    if (document.head) {
      headObs = new MutationObserver(scheduleScan)
      headObs.observe(document.head, { childList: true })
    }
    if (document.documentElement) {
      htmlObs = new MutationObserver(scheduleScan)
      htmlObs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: [
          'data-cyrene',
          'data-dsh-glass',
          'data-we-wallpaper',
          'data-we-glass-page',
          'data-we-surface-preserve',
          'data-dsh-skin',
        ],
      })
    }
  }

  const unsubStore = store.subscribe(() => scan())

  // Initial scan + 1 delayed scan after sibling plugins finish hydrating
  scan()
  const lateTimer = setTimeout(() => {
    if (!disposed) scan()
  }, 1800)

  return {
    getReport: () => latestReport,
    scan,
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    getDiagnosticsJson() {
      const cfg = store.get()
      return JSON.stringify({
        plugin: 'dsh-obsidian-prism',
        version,
        conflictMode: cfg.conflictMode || 'smart',
        palette: cfg.palette,
        enabled: cfg.enabled,
        darkTheme: Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme')),
        detectedCount: latestReport.count,
        warningCount: latestReport.warningCount,
        shouldYieldTheme: latestReport.shouldYieldTheme,
        shouldYieldGlass: latestReport.shouldYieldGlass,
        detectedPlugins: latestReport.entries.map((e) => ({
          id: e.id,
          name: e.name,
          category: e.category,
          severity: e.severity,
          status: e.statusKey,
          generic: Boolean(e.generic),
        })),
      }, null, 2)
    },
    dispose() {
      disposed = true
      if (debounceTimer) clearTimeout(debounceTimer)
      clearTimeout(lateTimer)
      listeners.clear()
      try { if (headObs) headObs.disconnect() } catch { /* ignore */ }
      try { if (htmlObs) htmlObs.disconnect() } catch { /* ignore */ }
      try { if (typeof unsubStore === 'function') unsubStore() } catch { /* ignore */ }
      try {
        const html = document.documentElement
        if (html) {
          for (const attr of CG_ATTRS) html.removeAttribute(attr)
        }
      } catch { /* ignore */ }
    },
  }
}

    // === src/client/features/context-annotations.js ===
/**
 * Ch16 & M2/M3 — Annotation Basket, Enhanced Conversation Context Menu & HiDPI Share Card
 *
 * Adapted for DeepSeek Harness (`dsh-obsidian-prism`, GPL-3.0-only) from upstream
 * Obsidian Prism's `src/runtime/annotation-basket.js` & `vendor/context-menu/context-menu-share-card.js`:
 *   1. Selection Action Pill (`#dsh-prism-sel-pill`): highlight text in any DSH chat turn to
 *      add an inline numbered revision annotation, quick-quote into the composer, or export a Share Card.
 *   2. Floating Annotation Basket (`#dsh-prism-ann-basket`): collects numbered (`①②③…`) notes and
 *      inserts them into DSH's Lexical composer with 1 click.
 *   3. Enhanced Context Menu (`#dsh-prism-ctx-menu`): right-click any turn/bubble/code block
 *      (hold Shift+Right-Click for stock menu) to copy, annotate, quote, or export a PNG Share Card.
 *   4. HiDPI 2× Canvas Share Card Modal (`#dsh-prism-share-modal`): Obsidian / Alabaster / Porcelain
 *      optical themes, code block highlighting, copy PNG to clipboard & download PNG.
 *
 * Zero raw HTML injection, zero `:has()`, zero external deps, lossless teardown on dispose.
 */




const CA_CIRCLED = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳'
const CA_SEL_PILL_ID = 'dsh-prism-sel-pill'
const CA_BASKET_ID = 'dsh-prism-ann-basket'
const CA_CTX_MENU_ID = 'dsh-prism-ctx-menu'
const CA_SHARE_MODAL_ID = 'dsh-prism-share-modal'
const CA_TURN_SEL = '[data-chat-turn], [data-text-interaction-surface], [data-message-bubble], .markdown-body'

const CA_SHARE_THEMES = Object.freeze({
  obsidian: Object.freeze({
    outerBg: '#0B0C10',
    cardBg: '#13151C',
    cardBorder: 'rgba(218, 228, 255, 0.12)',
    headerText: '#F4F5F8',
    bodyText: '#D6DAE5',
    mutedText: '#8A91A2',
    quoteBg: 'rgba(102, 157, 246, 0.08)',
    codeBg: '#0B0C11',
    codeBorder: 'rgba(218, 228, 255, 0.09)',
    accent: '#669DF6',
    divider: 'rgba(218, 228, 255, 0.09)',
  }),
  warm: Object.freeze({
    outerBg: '#12110F',
    cardBg: '#1B1916',
    cardBorder: 'rgba(246, 232, 212, 0.13)',
    headerText: '#F7F1E8',
    bodyText: '#DDD4C8',
    mutedText: '#9B9184',
    quoteBg: 'rgba(217, 119, 87, 0.10)',
    codeBg: '#131210',
    codeBorder: 'rgba(246, 232, 212, 0.09)',
    accent: '#D97757',
    divider: 'rgba(246, 232, 212, 0.09)',
  }),
  porcelain: Object.freeze({
    outerBg: '#F1F5FB',
    cardBg: '#FFFFFF',
    cardBorder: 'rgba(15, 23, 42, 0.10)',
    headerText: '#0F172A',
    bodyText: '#334155',
    mutedText: '#64748B',
    quoteBg: 'rgba(37, 99, 235, 0.06)',
    codeBg: '#F4F7FB',
    codeBorder: 'rgba(15, 23, 42, 0.09)',
    accent: '#2563EB',
    divider: 'rgba(15, 23, 42, 0.08)',
  }),
})

function formatAnnotationBasketPrompt(items, headerTemplate = '请按以下 {n} 处批注修改：') {
  if (!Array.isArray(items) || items.length === 0) return ''
  const header = String(headerTemplate || '').replace('{n}', String(items.length))
  const lines = [header]
  for (let i = 0; i < items.length; i += 1) {
    const it = items[i]
    if (!it) continue
    const badge = i < CA_CIRCLED.length ? CA_CIRCLED.charAt(i) : `${i + 1}.`
    const quote = String(it.quote || '')
    const note = String(it.note || '').trim()
    if (quote && note) {
      lines.push(`${badge} 原文：「${quote}」\n   意见：${note}`)
    } else if (quote) {
      lines.push(`${badge} 「${quote}」`)
    } else if (note) {
      lines.push(`${badge} ${note}`)
    }
  }
  return lines.join('\n\n')
}

function caWrapLines(ctx, text, maxWidth) {
  const out = []
  const paragraphs = String(text || '').replace(/\r\n?/g, '\n').split('\n')
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null
  for (let p = 0; p < paragraphs.length; p += 1) {
    const para = paragraphs[p]
    if (!para) {
      out.push('')
      continue
    }
    let line = ''
    for (const part of segmenter ? segmenter.segment(para) : para) {
      const ch = segmenter ? part.segment : part
      const next = line + ch
      if (ctx.measureText(next).width > maxWidth && line.length > 0) {
        out.push(line)
        line = ch
      } else {
        line = next
      }
    }
    if (line) out.push(line)
  }
  return out
}

function caRoundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.lineTo(x + w - rr, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr)
  ctx.lineTo(x + w, y + h - rr)
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h)
  ctx.lineTo(x + rr, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr)
  ctx.lineTo(x, y + rr)
  ctx.quadraticCurveTo(x, y, x + rr, y)
  ctx.closePath()
}

/**
 * Pure Canvas2D 2× HiDPI Share Card renderer (headless-safe for tests).
 */
function renderShareCardToCanvas(canvas, payload, themeKey = 'obsidian') {
  if (!canvas || typeof canvas.getContext !== 'function') return { width: 0, height: 0 }
  const theme = CA_SHARE_THEMES[themeKey] || CA_SHARE_THEMES.obsidian
  const dpr = 2
  const logicalW = 760
  const padOuter = 28
  const padCard = 28
  const cardW = logicalW - padOuter * 2
  const contentW = cardW - padCard * 2
  const bodyFont = '15px "Segoe UI Variable", "PingFang SC", "Microsoft YaHei UI", sans-serif'
  const titleFont = '600 17px "Segoe UI Variable", "PingFang SC", "Microsoft YaHei UI", sans-serif'
  const metaFont = '12px "Segoe UI Variable", "PingFang SC", sans-serif'

  const measureCtx = canvas.getContext('2d')
  if (!measureCtx) return { width: 0, height: 0 }
  measureCtx.font = bodyFont
  const lines = payload?.layout || caWrapLines(measureCtx, payload?.text, contentW)
  const pages = Math.max(1, Math.ceil(lines.length / 64))
  const page = Math.min(pages, Math.max(1, Math.floor(payload?.page) || 1))
  const bodyLines = lines.slice((page - 1) * 64, page * 64)
  const lineH = 24
  const headerH = 54
  const footerH = 44
  const bodyH = Math.max(48, bodyLines.length * lineH)
  const cardH = padCard + headerH + bodyH + footerH + padCard * 0.6
  const logicalH = Math.min(2600, Math.round(cardH + padOuter * 2))

  canvas.width = logicalW * dpr
  canvas.height = logicalH * dpr
  if (canvas.style) {
    canvas.style.width = `${logicalW}px`
    canvas.style.height = `${logicalH}px`
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) return { width: logicalW, height: logicalH }
  ctx.save()
  ctx.scale(dpr, dpr)

  // Outer canvas
  ctx.fillStyle = theme.outerBg
  ctx.fillRect(0, 0, logicalW, logicalH)

  // Elevated Optical Card
  caRoundRect(ctx, padOuter, padOuter, cardW, cardH, 16)
  ctx.fillStyle = theme.cardBg
  ctx.fill()
  ctx.strokeStyle = theme.cardBorder
  ctx.lineWidth = 1
  ctx.stroke()

  // Top subtle prismatic accent hairline
  const grad = ctx.createLinearGradient(padOuter + 60, 0, padOuter + cardW - 60, 0)
  grad.addColorStop(0, 'transparent')
  grad.addColorStop(0.5, theme.accent)
  grad.addColorStop(1, 'transparent')
  ctx.fillStyle = grad
  ctx.fillRect(padOuter + 60, padOuter, cardW - 120, 1.5)

  const leftX = padOuter + padCard
  let curY = padOuter + padCard

  // Header
  ctx.fillStyle = theme.accent
  caRoundRect(ctx, leftX, curY + 2, 10, 10, 3)
  ctx.fill()

  ctx.font = titleFont
  ctx.fillStyle = theme.headerText
  ctx.textBaseline = 'top'
  const titleText = String(payload?.title || 'DeepSeek Harness').slice(0, 56)
  ctx.fillText(titleText, leftX + 18, curY - 2)

  ctx.font = metaFont
  ctx.fillStyle = theme.mutedText
  ctx.fillText(payload?.subtitle || 'Obsidian Prism Share Card', leftX + 18, curY + 22)

  curY += headerH - 8
  ctx.fillStyle = theme.divider
  ctx.fillRect(leftX, curY, contentW, 1)
  curY += 16

  // Body lines
  ctx.font = bodyFont
  ctx.fillStyle = theme.bodyText
  for (let i = 0; i < bodyLines.length; i += 1) {
    ctx.fillText(bodyLines[i], leftX, curY)
    curY += lineH
  }

  // Footer
  const footY = padOuter + cardH - footerH + 8
  ctx.fillStyle = theme.divider
  ctx.fillRect(leftX, footY - 12, contentW, 1)
  ctx.font = metaFont
  ctx.fillStyle = theme.mutedText
  ctx.fillText('DeepSeek Harness · Prism Optical' + (pages > 1 ? '   ·   ' + page + ' / ' + pages : ''), leftX, footY)
  const dateStr = new Date().toLocaleDateString()
  const dateW = ctx.measureText(dateStr).width
  ctx.fillText(dateStr, leftX + contentW - dateW, footY)

  ctx.restore()
  return { width: logicalW, height: logicalH, page, pages, layout: lines }
}

function caInsertIntoComposer(doc, text, ctx) {
  if (!doc || !text) return false
  try {
    const session = prismSessionId(ctx)
    const editor = findPrismComposer(doc, session)
    if (editor) {
      editor.focus({ preventScroll: true })
      // Focusing can synchronously switch a session or replace its editor.
      if (prismSessionId(ctx) !== session || findPrismComposer(doc, session) !== editor) return false
      if (String(editor.tagName || '').toUpperCase() === 'TEXTAREA') {
        const cur = String(editor.value || '')
        const next = cur ? `${cur}\n\n${text}` : text
        const proto = typeof HTMLTextAreaElement !== 'undefined' ? HTMLTextAreaElement.prototype : null
        const desc = proto ? Object.getOwnPropertyDescriptor(proto, 'value') : null
        if (desc && typeof desc.set === 'function') desc.set.call(editor, next)
        else editor.value = next
        editor.dispatchEvent(new Event('input', { bubbles: true }))
        return true
      }
      if (typeof doc.execCommand === 'function') {
        // insertText uses the document selection, not the element we found.
        if (!prismComposerHasCaret(doc, editor)) return false
        const ok = doc.execCommand('insertText', false, text)
        if (ok) return true
      }
    }
  } catch { /* ignore */ }
  return false
}

const CA_NON_BODY = '[data-step-process], [data-turn-process], [data-tool], [data-program-call], [data-approval-key], [data-code-block-banner], .op-code-fold-bar, .op-code-fold-btn, button, [role="button"], [hidden], [aria-hidden="true"]'

function caExtractCleanTurnText(turnEl) {
  if (!turnEl || turnEl.closest(CA_NON_BODY)) return ''
  const selector = '.markdown-body, [data-message-bubble]'
  const bodies = turnEl.matches(selector) ? [turnEl] : Array.from(turnEl.querySelectorAll(selector))
  const parts = []
  for (const body of bodies.length ? bodies : [turnEl]) {
    if (body.closest(CA_NON_BODY)) continue
    // A bubble may contain multiple markdown blocks. Read each subtree exactly once.
    if (body !== turnEl && turnEl.contains(body.parentElement?.closest(selector))) continue
    let content = body
    if (body.querySelector(CA_NON_BODY)) {
      content = body.cloneNode(true)
      for (const node of content.querySelectorAll(CA_NON_BODY)) node.remove()
      for (const br of content.querySelectorAll('br')) br.replaceWith('\n')
      for (const block of content.querySelectorAll('p, li, pre, h1, h2, h3, h4, .markdown-body')) block.append('\n')
    }
    const text = String(content.innerText ?? content.textContent ?? '').trim()
    if (text) parts.push(text)
  }
  return parts.join('\n\n')
}

function caQuote(doc, text, ctx) {
  if (!caInsertIntoComposer(doc, text, ctx)) void caCopyText(text)
}

async function caCopyText(text) {
  if (!text) return false
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch { /* ignore */ }
  return false
}

function createContextAnnotationsController(store, ctx) {
  if (typeof document === 'undefined' || !document.body) {
    return {
      getItems: () => [],
      addItem: () => {},
      clearItems: () => {},
      dispose() {},
    }
  }

  let disposed = false
  let basketExpanded = false
  let filling = false
  let feedback = ''
  let feedbackTimer = 0
  const items = []
  let basketSession = null
  let selPill = null
  let basketEl = null
  let ctxMenuEl = null
  let shareModalEl = null
  let selTimer = 0

  const isEnabled = () => {
    const cfg = store.get()
    return Boolean(cfg.enabled && cfg.contextTools !== false)
  }

  const readBasketSession = () => prismSessionId(ctx) || ''

  const syncBasketSession = () => {
    const next = readBasketSession()
    if (basketSession === null) {
      basketSession = next
      return false
    }
    if (next === basketSession) return false
    basketSession = next
    items.length = 0
    basketExpanded = false
    feedback = ''
    closeSelPill()
    closeCtxMenu()
    closeShareModal()
    removeEl(basketEl)
    basketEl = null
    return true
  }

  const removeEl = (node) => {
    try {
      if (node && node.parentNode) node.parentNode.removeChild(node)
    } catch { /* ignore */ }
  }

  const cancelSelectionTimer = () => {
    if (selTimer) clearTimeout(selTimer)
    selTimer = 0
  }

  const closeSelPill = () => {
    cancelSelectionTimer()
    removeEl(selPill)
    selPill = null
  }

  const closeCtxMenu = () => {
    removeEl(ctxMenuEl)
    ctxMenuEl = null
  }

  const closeShareModal = () => {
    removeEl(shareModalEl)
    shareModalEl = null
  }

  const renderBasket = () => {
    syncBasketSession()
    removeEl(basketEl)
    basketEl = null
    if (disposed || !isEnabled() || (!items.length && !feedback)) return

    const { t } = createTranslator(store.get().language)
    const wrap = document.createElement('div')
    wrap.id = CA_BASKET_ID
    wrap.setAttribute('data-expanded', basketExpanded ? '1' : '0')

    if (basketExpanded) {
      const list = document.createElement('div')
      list.className = 'op-ann-list'
      for (let i = 0; i < items.length; i += 1) {
        const it = items[i]
        const row = document.createElement('div')
        row.className = 'op-ann-row'

        const num = document.createElement('span')
        num.className = 'op-ann-num'
        num.textContent = i < CA_CIRCLED.length ? CA_CIRCLED.charAt(i) : `${i + 1}`

        const body = document.createElement('div')
        body.className = 'op-ann-body'
        const q = document.createElement('div')
        q.className = 'op-ann-quote'
        q.textContent = it.quote.length > 96 ? it.quote.slice(0, 96) + '…' : it.quote
        const n = document.createElement('div')
        n.className = 'op-ann-note'
        n.textContent = it.note
        body.appendChild(q)
        if (it.note) body.appendChild(n)

        const del = document.createElement('button')
        del.type = 'button'
        del.className = 'op-ann-del'
        del.textContent = '×'
        del.addEventListener('click', (ev) => {
          ev.stopPropagation()
          items.splice(i, 1)
          if (items.length === 0) basketExpanded = false
          renderBasket()
        })

        row.appendChild(num)
        row.appendChild(body)
        row.appendChild(del)
        list.appendChild(row)
      }
      wrap.appendChild(list)
    }

    const bar = document.createElement('div')
    bar.className = 'op-ann-bar'

    const toggleBtn = document.createElement('button')
    toggleBtn.type = 'button'
    toggleBtn.className = 'op-ann-toggle'
    toggleBtn.textContent = `${items.length} ${t('annBasketTitle')} ${basketExpanded ? '▾' : '▴'}`
    toggleBtn.addEventListener('click', (ev) => {
      ev.stopPropagation()
      basketExpanded = !basketExpanded
      renderBasket()
    })

    const fillBtn = document.createElement('button')
    fillBtn.type = 'button'
    fillBtn.className = 'op-ann-fill'
    fillBtn.textContent = feedback || t('annFillComposer')
    fillBtn.disabled = filling || !items.length
    fillBtn.setAttribute('aria-live', 'polite')
    fillBtn.addEventListener('click', async (ev) => {
      ev.stopPropagation()
      if (disposed || filling || !isEnabled()) return
      const sent = new Set(items)
      const prompt = formatAnnotationBasketPrompt(items, t('annPromptHeader'))
      if (!prompt) return
      filling = true
      fillBtn.disabled = true
      const inserted = caInsertIntoComposer(document, prompt, ctx)
      const delivered = inserted || await caCopyText(prompt)
      filling = false
      if (disposed) return
      // The basket can be edited while the clipboard permission dialog is open.
      if (delivered) {
        for (let i = items.length - 1; i >= 0; i--) {
          if (sent.has(items[i])) items.splice(i, 1)
        }
        if (!items.length) basketExpanded = false
      }
      clearTimeout(feedbackTimer)
      feedback = inserted ? '' : t(delivered ? 'pulseCopied' : 'annCopyFailed')
      if (feedback) {
        feedbackTimer = setTimeout(() => {
          feedback = ''
          if (!disposed) renderBasket()
        }, 1600)
      }
      renderBasket()
    })

    const clearBtn = document.createElement('button')
    clearBtn.type = 'button'
    clearBtn.className = 'op-ann-clear'
    clearBtn.textContent = t('annClearAll')
    clearBtn.addEventListener('click', (ev) => {
      ev.stopPropagation()
      items.length = 0
      basketExpanded = false
      renderBasket()
    })

    bar.appendChild(toggleBtn)
    bar.appendChild(fillBtn)
    bar.appendChild(clearBtn)
    wrap.appendChild(bar)

    document.body.appendChild(wrap)
    basketEl = wrap
  }

  const addItem = (quote, note = '') => {
    syncBasketSession()
    const cleanQ = String(quote || '')
    if (!cleanQ.trim()) return
    feedback = ''
    items.push({ quote: cleanQ, note: String(note || '').trim() })
    renderBasket()
  }

  const openShareModal = (text, title) => {
    closeShareModal()
    closeSelPill()
    closeCtxMenu()
    if (!text || !text.trim()) return

    const cfg = store.get()
    const { t } = createTranslator(cfg.language)
    const isLightNow = !(document.body && document.body.hasAttribute('data-ds-dark-theme'))
    let themeKey = isLightNow ? 'porcelain' : (cfg.palette === 'warm' ? 'warm' : 'obsidian')

    const backdrop = document.createElement('div')
    backdrop.id = CA_SHARE_MODAL_ID
    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) closeShareModal()
    })

    const dialog = document.createElement('div')
    dialog.className = 'op-share-dialog'
    dialog.setAttribute('role', 'dialog')
    dialog.setAttribute('aria-label', t('shareTitle'))

    const head = document.createElement('div')
    head.className = 'op-share-head'
    const hTitle = document.createElement('span')
    hTitle.className = 'op-share-title'
    hTitle.textContent = t('shareTitle')

    const themeBar = document.createElement('div')
    themeBar.className = 'op-share-themes'

    const closeBtn = document.createElement('button')
    closeBtn.type = 'button'
    closeBtn.className = 'op-share-btn'
    closeBtn.textContent = t('btnClose')
    closeBtn.addEventListener('click', closeShareModal)

    head.appendChild(hTitle)
    head.appendChild(themeBar)
    head.appendChild(closeBtn)

    const previewWrap = document.createElement('div')
    previewWrap.className = 'op-share-preview'
    const cv = document.createElement('canvas')
    cv.className = 'op-share-canvas'
    previewWrap.appendChild(cv)

    const foot = document.createElement('div')
    foot.className = 'op-share-foot'
    const msgEl = document.createElement('span')
    msgEl.className = 'op-share-msg'

    const copyBtn = document.createElement('button')
    copyBtn.type = 'button'
    copyBtn.className = 'op-share-btn is-primary'
    copyBtn.textContent = t('shareCopyPng')
    copyBtn.addEventListener('click', () => {
      try {
        cv.toBlob(async (blob) => {
          if (!blob) { msgEl.textContent = t('shareCopyErr'); return }
          try {
            if (typeof ClipboardItem === 'function' && navigator.clipboard && navigator.clipboard.write) {
              await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
              msgEl.textContent = t('shareCopied')
              return
            }
          } catch { /* fallback message */ }
          msgEl.textContent = t('shareCopyErr')
        }, 'image/png')
      } catch {
        msgEl.textContent = t('shareCopyErr')
      }
    })

    const dlBtn = document.createElement('button')
    dlBtn.type = 'button'
    dlBtn.className = 'op-share-btn'
    dlBtn.textContent = t('shareDownloadPng')
    dlBtn.addEventListener('click', () => {
      try {
        const url = cv.toDataURL('image/png')
        const a = document.createElement('a')
        a.href = url
        a.download = `dsh-prism-share-${Date.now()}-${page}.png`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        msgEl.textContent = t('shareDownloaded')
      } catch { msgEl.textContent = t('shareSaveErr') }
    })

    foot.appendChild(msgEl)
    foot.appendChild(dlBtn)
    foot.appendChild(copyBtn)

    const sessionTitle = String(title || document.title || 'DeepSeek Harness').replace(/\s*[—-]\s*DeepSeek Harness.*$/i, '').trim() || 'DeepSeek Harness'
    let page = 1
    let layout
    const pager = document.createElement('div')
    pager.className = 'op-share-pages'
    const counter = document.createElement('span')
    counter.setAttribute('aria-live', 'polite')
    const pageBtn = (key, step) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'op-share-btn'
      b.textContent = t(key)
      b.addEventListener('click', () => { page += step; repaint() })
      return b
    }
    const prev = pageBtn('prevPage', -1)
    const next = pageBtn('nextPage', 1)
    pager.append(prev, counter, next)
    const repaint = () => {
      const result = renderShareCardToCanvas(cv, { title: sessionTitle, text, page, layout }, themeKey)
      msgEl.textContent = ''
      previewWrap.scrollTop = 0
      layout = result.layout
      if (result.pages > 1) {
        page = result.page
        counter.textContent = page + ' / ' + result.pages
        prev.disabled = page === 1
        next.disabled = page === result.pages
        copyBtn.textContent = t('copyPage')
        dlBtn.textContent = t('savePage')
        if (!pager.isConnected) dialog.insertBefore(pager, foot)
      }
    }

    const themeSpecs = [
      ['obsidian', t('shareThemeObsidian')],
      ['warm', t('shareThemeWarm')],
      ['porcelain', t('shareThemePorcelain')],
    ]
    const themeBtns = []
    for (const [k, lbl] of themeSpecs) {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'op-share-theme-btn'
      b.setAttribute('data-active', themeKey === k ? '1' : '0')
      b.textContent = lbl
      b.addEventListener('click', () => {
        themeKey = k
        for (let i = 0; i < themeBtns.length; i += 1) {
          themeBtns[i].el.setAttribute('data-active', themeBtns[i].key === themeKey ? '1' : '0')
        }
        repaint()
      })
      themeBtns.push({ key: k, el: b })
      themeBar.appendChild(b)
    }

    dialog.appendChild(head)
    dialog.appendChild(previewWrap)
    dialog.appendChild(foot)
    backdrop.appendChild(dialog)
    document.body.appendChild(backdrop)
    shareModalEl = backdrop
    repaint()
  }

  const showSelectionPill = (selectedText, rect) => {
    closeSelPill()
    if (!isEnabled() || !selectedText || !rect) return
    const { t } = createTranslator(store.get().language)

    const pill = document.createElement('div')
    pill.id = CA_SEL_PILL_ID

    const mkBtn = (label, onClick) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'op-sel-btn'
      b.textContent = label
      b.addEventListener('mousedown', (ev) => ev.preventDefault())
      b.addEventListener('click', (ev) => {
        ev.stopPropagation()
        onClick()
      })
      return b
    }

    const actionsRow = document.createElement('div')
    actionsRow.className = 'op-sel-row'

    const openInlineNote = () => {
      while (pill.firstChild) pill.removeChild(pill.firstChild)
      const form = document.createElement('div')
      form.className = 'op-sel-note-form'
      const inp = document.createElement('input')
      inp.type = 'text'
      inp.className = 'op-sel-note-input'
      inp.placeholder = t('annNotePlaceholder')
      const okBtn = document.createElement('button')
      okBtn.type = 'button'
      okBtn.className = 'op-sel-btn is-accent'
      okBtn.textContent = t('annConfirm')
      const commit = () => {
        if (selPill !== pill || !pill.isConnected) return
        closeSelPill()
        addItem(selectedText, inp.value)
      }
      okBtn.addEventListener('click', (ev) => { ev.stopPropagation(); commit() })
      // Let an active IME consume candidate-confirmation keys. The shared
      // guard also covers engines that report the legacy keyCode 229.
      bindPrismSearchKeys(inp, (ev) => {
        if (selPill !== pill || (ev.key !== 'Enter' && ev.key !== 'Escape')) return
        ev.preventDefault()
        ev.stopPropagation()
        if (ev.key === 'Enter') commit()
        else closeSelPill()
      })
      form.appendChild(inp)
      form.appendChild(okBtn)
      pill.appendChild(form)
      // Re-clamp horizontally after expanding into inline note input so it never clips off-screen
      try {
        const vwNow = window.innerWidth || 1280
        const curLeft = parseInt(pill.style.left, 10) || 12
        const estW = Math.max(276, pill.offsetWidth || 276)
        pill.style.left = `${Math.max(12, Math.min(vwNow - estW - 12, curLeft))}px`
      } catch { /* ignore */ }
      inp.focus()
    }

    actionsRow.appendChild(mkBtn(`+ ${t('annAddNote')}`, openInlineNote))
    actionsRow.appendChild(mkBtn(t('annQuickQuote'), () => {
      const quoted = selectedText.split('\n').map((l) => `> ${l}`).join('\n') + '\n\n'
      caQuote(document, quoted, ctx)
      closeSelPill()
    }))
    actionsRow.appendChild(mkBtn(t('annShareCard'), () => openShareModal(selectedText)))
    pill.appendChild(actionsRow)

    document.body.appendChild(pill)
    const vw = window.innerWidth || 1280
    const left = Math.max(12, Math.min(vw - 260, Math.round(rect.left + rect.width / 2 - 110)))
    const top = Math.max(12, Math.round(rect.top - 42))
    pill.style.left = `${left}px`
    pill.style.top = `${top}px`
    selPill = pill
  }

  const showContextMenu = (ev, turnEl, codeEl, selectedText) => {
    closeCtxMenu()
    closeSelPill()
    const { t } = createTranslator(store.get().language)

    const menu = document.createElement('div')
    menu.id = CA_CTX_MENU_ID
    menu.setAttribute('role', 'menu')

    const addEntry = (label, onClick) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'op-ctx-item'
      b.setAttribute('role', 'menuitem')
      b.textContent = label
      b.addEventListener('click', (e) => {
        e.stopPropagation()
        closeCtxMenu()
        onClick()
      })
      menu.appendChild(b)
    }

    if (selectedText) {
      addEntry(t('annCopyText'), () => { void caCopyText(selectedText) })
      addEntry(`+ ${t('annAddNote')}`, () => { addItem(selectedText, '') })
      addEntry(t('annQuickQuote'), () => {
        caQuote(document, selectedText.split('\n').map((l) => `> ${l}`).join('\n') + '\n\n', ctx)
      })
    }
    if (codeEl) {
      addEntry(t('annCopyCode'), () => { void caCopyText(String(codeEl.textContent || '').trim()) })
    }
    const turnText = caExtractCleanTurnText(turnEl)
    if (turnText) {
      addEntry(t('annCopyTurn'), () => { void caCopyText(turnText) })
      addEntry(t('annShareCard'), () => openShareModal(selectedText || turnText))
    }

    if (!menu.firstChild) return false
    document.body.appendChild(menu)
    const vw = window.innerWidth || 1280
    const vh = window.innerHeight || 800
    const x = Math.max(10, Math.min(vw - 196, ev.clientX || 0))
    const y = Math.max(10, Math.min(vh - 210, ev.clientY || 0))
    menu.style.left = `${x}px`
    menu.style.top = `${y}px`
    ctxMenuEl = menu
    return true
  }

  const onMouseUp = (ev) => {
    if (disposed || !isEnabled()) return
    cancelSelectionTimer()
    if (ev.button !== 0 || ctxMenuEl || shareModalEl) return
    if (selPill && selPill.contains(ev.target)) return
    selTimer = setTimeout(() => {
      selTimer = 0
      if (disposed || !isEnabled()) return
      const sel = typeof window !== 'undefined' && window.getSelection ? window.getSelection() : null
      const txt = sel ? String(sel.toString() || '').replace(/^\s+$/, '') : ''
      if (txt.length < 2 || !sel || sel.rangeCount === 0) {
        closeSelPill()
        return
      }
      const anchorNode = sel.anchorNode
      const hostEl = anchorNode && anchorNode.nodeType === 1 ? anchorNode : anchorNode?.parentElement
      if (!hostEl || typeof hostEl.closest !== 'function') {
        closeSelPill()
        return
      }
      if (hostEl.closest('[data-composer-card], textarea, input, #dsh-prism-studio-host, [role="dialog"]')) {
        closeSelPill()
        return
      }
      if (!hostEl.closest(CA_TURN_SEL)) {
        closeSelPill()
        return
      }
      try {
        const rect = sel.getRangeAt(0).getBoundingClientRect()
        if (rect && rect.width > 0) showSelectionPill(txt, rect)
      } catch {
        closeSelPill()
      }
    }, 60)
  }

  const onContextMenu = (ev) => {
    // This includes Shift+right-click and native menus we leave to DSH.
    cancelSelectionTimer()
    if (disposed || !isEnabled() || ev.shiftKey) return
    const target = ev.target
    if (!target || typeof target.closest !== 'function') return
    // Preserve DSH native context menus on composer, interactive controls, tool/thinking cards, and native menu triggers
    if (target.closest(
      '[data-composer-card], textarea, input, a[href], img, video, button, [role="button"], '
      + '[data-context-menu-trigger], [data-tool], [data-program-call], [data-step-process], [data-turn-process], [data-approval-key], '
      + '#dsh-prism-studio-host, [role="dialog"], [role="menu"]'
    )) return
    const turnEl = target.closest(CA_TURN_SEL)
    if (!turnEl) return
    const codeEl = target.closest('pre')
    // A context click need not clear an existing document-wide selection.
    // Only offer selection actions for text in the clicked message.
    const sel = window.getSelection?.()
    let selectedText = ''
    if (sel?.rangeCount === 1 && !sel.isCollapsed) {
      const range = sel.getRangeAt(0)
      if (turnEl.contains(range.commonAncestorContainer) && range.intersectsNode(target)) {
        selectedText = String(sel).replace(/^\s+$/, '')
      }
    }
    if (showContextMenu(ev, turnEl, codeEl, selectedText)) {
      ev.preventDefault()
      ev.stopPropagation()
    }
  }

  const onPointerDown = (ev) => {
    cancelSelectionTimer()
    if (ctxMenuEl && !ctxMenuEl.contains(ev.target)) closeCtxMenu()
    if (selPill && !selPill.contains(ev.target)) closeSelPill()
  }

  const onKeyDown = (ev) => {
    if (ev.key === 'Escape') {
      // Capture runs before the note's composition-aware key handler. Let
      // that handler decide, including when only compositionstart was sent.
      if (ev.defaultPrevented || ev.isComposing || ev.keyCode === 229) return
      if (selPill?.contains(ev.target) && ev.target.matches?.('.op-sel-note-input')) return
      cancelSelectionTimer()
      if (shareModalEl) { ev.preventDefault(); closeShareModal() }
      else if (ctxMenuEl) { ev.preventDefault(); closeCtxMenu() }
      else if (selPill) { ev.preventDefault(); closeSelPill() }
    }
  }

  document.addEventListener('mouseup', onMouseUp, true)
  document.addEventListener('contextmenu', onContextMenu, true)
  document.addEventListener('pointerdown', onPointerDown, true)
  document.addEventListener('keydown', onKeyDown, true)

  let unsubSession = null
  try {
    const mounted = ctx?.sidebarRight?.mounted
    if (typeof mounted?.subscribe === 'function') {
      unsubSession = mounted.subscribe(() => {
        if (syncBasketSession()) renderBasket()
      })
    }
  } catch { /* optional host service */ }

  const unsub = store.subscribe(() => {
    syncBasketSession()
    if (!isEnabled()) {
      closeSelPill()
      closeCtxMenu()
      closeShareModal()
      removeEl(basketEl)
      basketEl = null
    } else {
      renderBasket()
    }
  })

  return {
    getItems: () => { syncBasketSession(); return items.slice() },
    addItem,
    clearItems() {
      items.length = 0
      basketExpanded = false
      renderBasket()
    },
    openShareModal,
    dispose() {
      disposed = true
      clearTimeout(feedbackTimer)
      unsub()
      try { unsubSession?.() } catch { /* optional host service */ }
      document.removeEventListener('mouseup', onMouseUp, true)
      document.removeEventListener('contextmenu', onContextMenu, true)
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown, true)
      closeSelPill()
      closeCtxMenu()
      closeShareModal()
      removeEl(basketEl)
      basketEl = null
    },
  }
}

    // === src/client/features/turn-outline.js ===
// Resolve on demand: a virtual list can reuse a wrapper for another turn.
const OUTLINE_SKIP = '[hidden],[inert],[aria-hidden="true"],[data-tool],[data-turn-process],[data-step-process],[data-composer-card],aside,[role="dialog"]'
const OUTLINE_QUESTION = '[data-user-message],[data-message-role="user"],[data-role="user"],[data-message-bubble]'

function loadedQuestions(doc, accepts = () => true) {
  const result = []
  const seen = new Set()
  const candidates = doc.querySelectorAll(OUTLINE_QUESTION)
  for (const node of candidates) {
    if (node.closest(OUTLINE_SKIP + ',[data-message-role="assistant"],[data-role="assistant"],[data-assistant-message]')) continue
    if (!accepts(node)) continue
    const target = node.closest('[data-chat-turn]') || node
    if (seen.has(target) || node.parentElement?.closest(OUTLINE_QUESTION)) continue
    const prompt = String(node.innerText ?? node.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (!prompt) continue
    seen.add(target)
    // A virtualized turn may be recycled for a repeated, identical question.
    const turnId = target.getAttribute?.('data-turn-id') || target.getAttribute?.('data-chat-turn')
    const messageId = node.getAttribute?.('data-message-id') || target.getAttribute?.('data-message-id')
    result.push({ target, prompt, turnId, messageId })
  }
  return result
}

function prismScrollContainer(node) {
  for (let p = node?.parentElement; p && p !== document.body; p = p.parentElement) {
    if (p.scrollHeight > p.clientHeight && /^(auto|scroll|overlay)$/.test(getComputedStyle(p).overflowY)) return p
  }
  return document.scrollingElement || document.documentElement
}

function createTurnOutline(store, reading) {
  let dialog = null
  let session = null
  const sid = () => reading?.sid() ?? null
  const questions = () => {
    const active = sid()
    return loadedQuestions(document, node => !reading || reading.owns(node, active))
  }
  const enabled = () => store.get().enabled && store.get().turnOutline
  const close = () => {
    const current = dialog
    dialog = null
    if (current?.open && typeof current.close === 'function') current.close()
    current?.remove()
  }
  const jump = (entry) => {
    if (!entry?.target.isConnected) return
    if (dialog && session !== sid()) { close(); return }
    close()
    reading?.remember(entry.target)
    entry.target.scrollIntoView?.({ block: 'start', behavior: 'instant', inline: 'nearest' })
  }
  const open = () => {
    if (!enabled() || dialog || document.querySelector('#dsh-prism-studio-host[data-open="1"]')) return
    session = sid()
    const { t } = createTranslator(store.get().language)
    const view = document.createElement('dialog')
    dialog = view
    const dismissView = () => { if (dialog === view) close() }
    dialog.id = 'op-prism-outline'
    dialog.className = 'op-outline-dialog'
    dialog.setAttribute('data-prism-surface', 'outline')
    dialog.setAttribute('aria-label', t('turnOutline'))
    const title = document.createElement('strong')
    title.className = 'op-outline-title'
    title.textContent = t('turnOutline')
    const dismiss = document.createElement('button')
    dismiss.type = 'button'
    dismiss.className = 'op-outline-close'
    dismiss.textContent = t('btnClose')
    dismiss.addEventListener('click', dismissView)
    const head = document.createElement('header')
    head.className = 'op-outline-head'
    head.append(title, dismiss)
    const search = document.createElement('input')
    search.type = 'search'
    search.className = 'op-outline-search'
    search.placeholder = t('outlineHelp')
    search.setAttribute('aria-label', search.placeholder)
    const list = document.createElement('div')
    list.className = 'op-question-list op-outline-list'
    const renderList = () => {
      if (dialog !== view) return
      if (sid() !== session) { close(); return }
      const terms = search.value.trim().toLowerCase().split(/\s+/)
      const fragment = document.createDocumentFragment()
      const items = questions()
      title.textContent = t('turnOutline') + ' · ' + t('outlineLoaded') + ' ' + items.length
      items.forEach(({ prompt, target, turnId, messageId }, i) => {
        const label = (i + 1) + ' · ' + prompt
        const lower = label.toLowerCase()
        if (!terms.every(term => lower.includes(term))) return
        const item = document.createElement('button')
        item.type = 'button'
        item.className = 'op-outline-item'
        item.setAttribute('aria-label', label)
        item.title = prompt
        const index = document.createElement('span')
        index.className = 'op-outline-index'
        index.textContent = `${i + 1} ·`
        const text = document.createElement('span')
        text.className = 'op-outline-text'
        text.textContent = prompt
        item.append(index, text)
        item.addEventListener('click', () => {
          if (dialog !== view || !list.contains(item)) return
          if (session !== sid()) { close(); return }
          const current = questions().find(q => q.target === target && q.prompt === prompt
            && q.turnId === turnId && q.messageId === messageId)
          if (current) jump(current)
          else renderList()
        })
        fragment.appendChild(item)
      })
      list.replaceChildren(fragment)
      if (!list.childElementCount) list.textContent = t('outlineEmpty')
    }
    search.addEventListener('input', renderList)
    bindFirstSearchResult(search, list)
    dialog.append(head, search, list)
    dialog.addEventListener('cancel', dismissView)
    dialog.addEventListener('click', ev => { if (ev.target === view) dismissView() })
    document.body.appendChild(dialog)
    renderList()
    if (dialog !== view) return
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
    search.focus({ preventScroll: true })
  }
  const keydown = ev => {
    if (!enabled() || ev.defaultPrevented || ev.isComposing || ev.keyCode === 229
      || ev.ctrlKey || ev.metaKey || !ev.altKey || ev.repeat) return
    const source = ev.composedPath?.()[0] || ev.target
    if (source?.closest?.('textarea,input,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="menu"],[role="combobox"],[role="listbox"],[data-terminal],.xterm,.monaco-editor,.cm-editor') ||
        document.querySelector('dialog[open],[role="dialog"]:not([aria-hidden="true"]),[role="menu"]:not([aria-hidden="true"]),#dsh-prism-studio-host[data-open="1"]')) return
    if (ev.shiftKey && ev.key.toLowerCase() === 'l') {
      ev.preventDefault()
      open()
      return
    }
    if (ev.shiftKey || !['ArrowUp','ArrowDown'].includes(ev.key)) return
    const rows = questions()
    if (!rows.length) return
    const scroller = prismScrollContainer(rows[0].target)
    const top = scroller.getBoundingClientRect().top
    const edge = (scroller === document.scrollingElement ? 0 : top) + 8
    const next = ev.key === 'ArrowDown'
      ? rows.find(q => q.target.getBoundingClientRect().top > edge)
      : rows.reverse().find(q => q.target.getBoundingClientRect().top < edge - 10)
    if (!next) return
    ev.preventDefault()
    jump(next)
  }
  const unsub = store.subscribe(() => { if (!enabled()) close() })
  document.addEventListener('keydown', keydown)
  return { open, close, sync() { if (dialog && session !== sid()) close() },
    dispose() { close(); unsub(); document.removeEventListener('keydown', keydown) } }
}

    // === src/client/features/reading-nav.js ===
function prismSessionId(ctx) {
  try {
    const sidebar = typeof ctx?.get === 'function' ? ctx.get('sidebarRight') : ctx?.sidebarRight
    const mounted = sidebar?.mounted?.getSnapshot?.()
    if (typeof mounted === 'string' && mounted) return mounted
  } catch { /* optional desktop service */ }
  try {
    const sid = document.querySelector('[data-op-pulse-anchor][data-op-session-id]')?.getAttribute('data-op-session-id')
    if (sid) return sid
    const match = /\/sessions?\/([^/?#]+)/i.exec(window.location.pathname + window.location.hash)
    if (match) return decodeURIComponent(match[1])
  } catch { /* unknown session: no persistent return target */ }
  return null
}

function prismOwnsNode(node, sid) {
  const owner = node.closest?.('[data-session-id],[data-op-session-id]')
  const tagged = owner?.getAttribute('data-session-id') || owner?.getAttribute('data-op-session-id')
  return !tagged || tagged === sid
}

const READING_ANCHORS = '[data-chat-turn],[data-presented-file],' + OUTLINE_QUESTION
const PATH_EDITOR_SEL = '[data-composer-card] textarea:not(:disabled):not([readonly]),[data-composer-card] [contenteditable="true"][data-composer-input],[data-composer-card] [contenteditable="true"][data-lexical-editor]'

function eligibleReadingAnchor(el, session) {
  return !el.closest('[hidden],[inert],[aria-hidden="true"],aside,[role="dialog"]') && prismOwnsNode(el, session)
}

function readingIdentity(el) {
  // Virtualized turns may reuse a node for two long prompts with a common
  // prefix. Compare the complete prompt only when saving or using the mark.
  const prompt = el.matches(OUTLINE_QUESTION) ? el : el.querySelector(OUTLINE_QUESTION) || el
  return {
    id: el.getAttribute('data-turn-id') || el.getAttribute('data-message-id') || el.getAttribute('data-chat-turn'),
    message: prompt.getAttribute('data-message-id'),
    text: prompt.textContent.trim(),
  }
}

// A single explicit return, never a scroll listener or continuous scroll lock.
function createReadingNav(store, ctx) {
  let mark = null
  const sid = () => prismSessionId(ctx)
  const clear = () => { mark?.box.remove(); mark = null }
  const sync = () => {
    if (mark && (mark.sid !== sid() || !mark.anchor.isConnected || !store.get().enabled || !store.get().readingReturn)) clear()
  }
  const remember = target => {
    clear()
    const session = sid()
    if (!session || !target?.isConnected || !store.get().readingReturn) return
    const container = prismScrollContainer(target)
    const isPage = container === document.scrollingElement || container === document.documentElement
    const edges = () => isPage ? { top:0, bottom:window.innerHeight } : container.getBoundingClientRect()
    const bounds = edges()
    let anchor = null
    for (const el of container.querySelectorAll(READING_ANCHORS)) {
      if (!eligibleReadingAnchor(el, session)) continue
      const rect = el.getBoundingClientRect()
      if (rect.height > 0 && rect.bottom > bounds.top + 4 && rect.top < bounds.bottom) { anchor = el; break }
    }
    if (!anchor) return
    const offset = anchor.getBoundingClientRect().top - bounds.top
    const identity = readingIdentity(anchor)
    const {t} = createTranslator(store.get().language)
    const box = document.createElement('div')
    box.id = 'op-reading-return'
    const back = document.createElement('button')
    back.type = 'button'
    back.textContent = '↩ ' + t('navReturn')
    back.onclick = () => {
      if (mark?.box !== box) return
      clear()
      if (session !== sid() || !anchor.isConnected || !container.contains(anchor)
        || !anchor.matches(READING_ANCHORS) || !eligibleReadingAnchor(anchor, session)) return
      const current = readingIdentity(anchor)
      if (current.id !== identity.id || current.message !== identity.message || current.text !== identity.text) return
      const rect = anchor.getBoundingClientRect()
      if (rect.height > 0) container.scrollTop += rect.top - edges().top - offset
    }
    const dismiss = document.createElement('button')
    dismiss.type = 'button'
    dismiss.setAttribute('aria-label', t('btnClose'))
    dismiss.textContent = '×'
    dismiss.onclick = () => { if (mark?.box === box) clear() }
    box.append(back,dismiss)
    document.body.appendChild(box)
    mark = { sid:session, box, anchor }
  }
  const unsub = store.subscribe(sync)
  return { remember, sync, sid, owns: prismOwnsNode, dispose(){ clear(); unsub() } }
}

// Plain local paths only. DSH's typed session-file address has a separate decoder.
function explicitPrismPath(value) {
  if (typeof value !== 'string' || /[\x00-\x1f\x7f]/.test(value)) return ''
  return /^(?:[A-Za-z]:[\\/]|\/(?!\/))/.test(value) ? value : ''
}

function pickPathEditor(editors, activeElement = null, rememberedEditor = null) {
  const list = Array.isArray(editors) ? editors.filter(Boolean) : []
  if (activeElement && list.includes(activeElement)) return activeElement
  if (rememberedEditor && list.includes(rememberedEditor)) return rememberedEditor
  return list.length === 1 ? list[0] : null
}

function findPathEditors(session) {
  return Array.from(document.querySelectorAll(
    PATH_EDITOR_SEL
  )).filter(el => prismOwnsNode(el, session)
    && !el.closest('[hidden],[inert],[aria-hidden="true"],[aria-disabled="true"],[aria-readonly="true"],aside,[role="dialog"],[role="menu"]')
    && el.getClientRects().length && el.checkVisibility?.({ visibilityProperty: true }) !== false)
}

function pathEditor(session, rememberedEditor = null) {
  const editors = findPathEditors(session)
  return pickPathEditor(editors, document.activeElement, rememberedEditor)
}

// Plain-text only; prefer the browser's undo-aware insertion. Never simulate Enter or replace a selection.
function capturePathInsertion(session, rememberedEditor = null, explicitEditor = null) {
  if (!session || !document.queryCommandSupported?.('insertText')) return null
  const editor = explicitEditor || pathEditor(session, rememberedEditor)
  if (!editor) return null
  const text = () => editor.value ?? editor.textContent
  const previous = text()
  const initialEditorCount = findPathEditors(session).length
  const pos = editor.selectionStart
  const selection = pos == null ? document.getSelection() : null
  const range = selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : null
  // Even a cloned Range is live: replacing its text node can move it to the parent.
  const node = range?.startContainer
  const offset = range?.startOffset
  const samePoint = () => pos != null
    ? editor.selectionStart === pos && editor.selectionEnd === pos
    : range?.collapsed && editor.contains(node) && range.startContainer === node && range.startOffset === offset
  if (!samePoint()) return null
  return (path, read) => {
    const valid = () => read() === session && findPathEditors(session).length === initialEditorCount
      && pathEditor(session, editor) === editor && text() === previous && samePoint()
    if (!valid()) return false
    editor.focus({preventScroll:true})
    if (document.activeElement !== editor || !valid()) return false
    if (range) {
      if (!selection.isCollapsed) return false
      selection.removeAllRanges()
      selection.addRange(range)
      if (selection.anchorNode !== node || selection.anchorOffset !== offset || !selection.isCollapsed) return false
    }
    return document.execCommand('insertText',false,path)
  }
}

function createArtifactPicker({ read, scan, activate, resolve, store, nativeActions }) {
  let state = null
  let lastFocusedEditor = null
  const rememberFocusedEditor = (ev) => {
    const target = ev?.target
    if (target?.matches?.(PATH_EDITOR_SEL)) lastFocusedEditor = target
  }
  document.addEventListener('focusin', rememberFocusedEditor, true)
  function close() {
    const dialog = state?.dialog
    state?.pending?.abort()
    state = null
    if (dialog?.open) dialog.close?.()
    dialog?.remove()
  }
  function sync(artifacts) {
    if (state && (state.session !== read() || !store.get().enabled || store.get().overviewCardMode === 'off')) close()
    if (state && artifacts && !state.pending) state.update(artifacts)
  }
  function open(query = '') {
    if (state || !store.get().enabled || store.get().overviewCardMode === 'off') return
    const session = read()
    const {t} = createTranslator(store.get().language)
    const editorCandidates = findPathEditors(session)
    const preferredEditor = pickPathEditor(editorCandidates, document.activeElement, lastFocusedEditor)
    const editorInsertions = editorCandidates.map(editor => {
      try { return capturePathInsertion(session, null, editor) } catch { return null }
    })
    const preferredIndex = preferredEditor ? editorCandidates.indexOf(preferredEditor) : -1
    const insert = preferredIndex >= 0 ? editorInsertions[preferredIndex] : editorCandidates.length === 1 ? editorInsertions[0] : null
    const dialog = document.createElement('dialog')
    state = {session,dialog}
    const dismissDialog = () => { if (state?.dialog === dialog) close() }
    dialog.id = 'op-prism-artifacts'
    dialog.setAttribute('aria-label',t('ovArtifacts'))
    const head = document.createElement('header')
    const title = document.createElement('strong')
    const dismiss = document.createElement('button')
    dismiss.type = 'button'
    dismiss.textContent = t('btnClose')
    dismiss.onclick = dismissDialog
    head.append(title,dismiss)
    const input = document.createElement('input')
    input.type = 'search'
    input.value = query
    input.placeholder = t('artifactSearch')
    input.setAttribute('aria-label',input.placeholder)
    const list = document.createElement('div')
    list.className = 'op-question-list'
    const notice = document.createElement('div')
    notice.setAttribute('role','status')
    let editorChoice = null
    if (!insert && editorCandidates.length > 1) {
      editorChoice = document.createElement('select')
      editorChoice.className = 'op-path-editor-select'
      editorChoice.setAttribute('aria-label', t('pathEditorChoice'))
      const placeholder = document.createElement('option')
      placeholder.value = ''
      placeholder.textContent = t('pathEditorChoice')
      editorChoice.appendChild(placeholder)
      editorCandidates.forEach((_, index) => {
        const option = document.createElement('option')
        option.value = String(index)
        option.textContent = t('pathEditorN').replace('{n}', String(index + 1))
        editorChoice.appendChild(option)
      })
    }
    let snapshot = scan(session)
    // Reuse Overview's full scan, not just the eight preview cards. Keep the
    // search field and result nodes intact on unchanged snapshots.
    state.update = next => {
      if (next.length === snapshot.length && next.every((art, i) =>
        art.key === snapshot[i].key && art.label === snapshot[i].label && art.path === snapshot[i].path)) return
      const wasInList = list.contains(document.activeElement)
      snapshot = next
      refresh()
      if (wasInList && state?.dialog === dialog) input.focus({ preventScroll: true })
    }
    function refresh() {
      sync()
      if (state?.dialog !== dialog) return
      const terms = input.value.toLowerCase().trim().split(/\s+/)
      const fragment = document.createDocumentFragment()
      let count = 0
      snapshot.forEach((art,i) => {
        const source = art.kind === 'tab' ? t('artifactTab') : t('artifactCard')
        const detail = [source,art.path].filter(Boolean).join(' · ')
        const label = (i+1) + ' · ' + art.label
        const hay = (label + ' ' + detail).toLowerCase()
        if (!terms.every(s => hay.includes(s))) return
        count++
        const row = document.createElement('div')
        row.className = 'op-artifact-row'
        const go = document.createElement('button')
        go.type = 'button'
        go.textContent = label
        const meta = document.createElement('small')
        meta.textContent = detail
        go.appendChild(meta)
        const current = () => {
          sync()
          if (state?.dialog !== dialog || !list.contains(row)) return null
          const fresh = resolve(art,session)
          if (!fresh) {
            notice.textContent = t('artifactStale')
            snapshot = scan(session)
            refresh()
          }
          return fresh
        }
        go.onclick = () => {
          const fresh = current()
          if (!fresh) return
          close()
          activate(fresh,session)
        }
        row.appendChild(go)
        for (const key of Object.keys(nativeActions?.(art,session) || {})) {
          const button = document.createElement('button')
          button.type = 'button'
          button.textContent = t(key)
          button.onclick = async () => {
            const fresh = current()
            if (!fresh || state.pending) return
            const action = nativeActions(fresh,session)[key]
            if (!action) { notice.textContent = t('nativeOpenFailed'); return }
            const pending = new AbortController()
            state.pending = pending
            const timeout = setTimeout(() => pending.abort(), 15000)
            button.disabled = true
            notice.textContent = key === 'openNativeDiff' ? t('nativeChecking') : ''
            try {
              const error = await action(pending.signal, current)
              if (state?.dialog !== dialog) return
              if (error) notice.textContent = t(error)
              else close()
            } catch {
              if (state?.dialog === dialog) notice.textContent = t('nativeOpenFailed')
            } finally {
              clearTimeout(timeout)
              if (state?.pending === pending) state.pending = null
              button.disabled = false
            }
          }
          row.appendChild(button)
        }
        if (art.path && navigator.clipboard?.writeText) {
          const copy = document.createElement('button')
          copy.type = 'button'
          copy.textContent = t('copyArtifactPath')
          copy.onclick = async () => {
            const fresh = current()
            if (!fresh?.path) return
            try {
              await navigator.clipboard.writeText(fresh.path)
              notice.textContent = t('artifactCopied')
            } catch { notice.textContent = t('annCopyFailed') }
          }
          row.appendChild(copy)
        }
        if (art.path && (insert || editorChoice)) {
          const add = document.createElement('button')
          add.type = 'button'
          add.textContent = t('insertArtifactPath')
          add.onclick = () => {
            const fresh = current()
            if (!fresh?.path) return
            const query = input.value
            const chosen = editorChoice && editorChoice.value !== '' ? editorInsertions[Number(editorChoice.value)] : insert
            if (!chosen) {
              notice.textContent = t('pathEditorChoice')
              return
            }
            close()
            try { if (chosen(fresh.path, read)) return } catch { /* detached selection */ }
            if (!state && session === read()) {
              open(query)
              const status = state?.dialog.querySelector('[role="status"]')
              if (status) status.textContent = t('insertPathFailed')
            }
          }
          row.appendChild(add)
        }
        fragment.appendChild(row)
      })
      title.textContent = t('ovArtifacts') + ' · ' + count + ' / ' + snapshot.length
      list.replaceChildren(fragment)
      if (!count) list.textContent = t('artifactEmpty')
    }
    input.oninput = refresh
    bindFirstSearchResult(input, list)
    dialog.append(head,input,notice,...(editorChoice ? [editorChoice] : []),list)
    dialog.addEventListener('cancel', dismissDialog)
    dialog.addEventListener('click',e=>{ if(e.target===dialog)dismissDialog() })
    document.body.appendChild(dialog)
    refresh()
    if (state?.dialog !== dialog) return
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open','')
    input.focus({preventScroll:true})
  }
  return {
    open,
    close,
    sync,
    dispose() {
      close()
      document.removeEventListener('focusin', rememberFocusedEditor, true)
      lastFocusedEditor = null
    },
  }
}

    // === src/client/dock-tools.js ===
// Metadata only: never mount dormant tabs (some of them access the wallpaper library).
const DOCK_INDEX = {
  appearance: 'lblPalette lblLightPreset lblAccentTone lblNativeSkin lblGlassSurfaces lblBubbleStyle lblCornerStyle lblChatFont lblCodeFont lblCodeLigatures lblCjkReading lblLanguage',
  wallpaper: 'secWallpaper lblWallpaperEnabled lblWallpaperMica lblWallpaperOpacity lblWallpaperBlur lblWallpaperScrim lblWallpaperConvOverlay',
  motion: 'lblMotionLevel lblStreamFade lblRippleMode lblPrismRim lblSmoothCaret lblSpringMotion lblBatterySaver',
  workbench: 'lblUnifiedModelPicker lblOverviewCardMode lblContextTools turnOutline readingReturn lblCodeFold lblStudioComposer lblComposerDrafts lblContextGuard lblContextGuardThreshold lblTelemetryOrder lblHideTelemetrySpeed lblHideTelemetryLatency lblHideTelemetryCache lblMiddleAutoscroll lblStrictInputFocus',
  companions: 'lblVialEnabled lblCapsuleSkin lblVialCeiling lblMascot',
  system: 'dockPlace lblConflictMode lblCustomCss shortcutPanelLabel shortcutToggleLabel secConfig secAbout',
}
const DOCK_TERMS = {
  shortcutPanelLabel: '改键 热键 快捷键 按键 面板 rebind keybind hotkey shortcut panel',
  shortcutToggleLabel: '改键 主题切换 rebind hotkey shortcut theme',
  lblContextGuardThreshold: '阈值 75 85 90 压缩 compact threshold',
  lblTelemetryOrder: '统计 排序 顺序 缓存 速度 延迟 cache speed latency sort',
  turnOutline: '导航 跳转 搜索 outline navigation',
  lblHideTelemetryCache: '缓存命中率 cache hit',
  dockPlace: '停靠 宽度 侧边位置 靠右 resize position docking',
  secConfig: '导出 导入 备份 重置 import export reset',
}
function prismSettingIndex(tabs) {
  const zh = createTranslator('zh-CN').t
  const en = createTranslator('en').t
  return tabs.flatMap(({ id, labelKey }) => DOCK_INDEX[id].split(' ').map(key => ({
    key, tab: id, labelKey,
    terms: [zh(key), en(key), zh(labelKey), en(labelKey), DOCK_TERMS[key]].join(' ').toLowerCase(),
  })))
}

function prismSettingsSearch(index, query) {
  const terms = query.trim().toLowerCase().split(/\s+/)
  return index.filter(entry => terms.every(term => entry.terms.includes(term)))
}

function effectivePrismKey(field, raw) {
  const key = String(raw || '').toLowerCase().replace(/\s+/g, '')
  if (field !== 'toggleShortcut' || key !== 'ctrl+alt+x' || typeof document === 'undefined') return key
  const html = document.documentElement
  return html?.getAttribute('data-cyrene') === 'on' || html?.getAttribute('data-dsh-prism-ext-theme') === '1'
    ? 'ctrl+alt+shift+x' : key
}

// matchCombo uses the final key and the presence of each modifier, not their
// order. Compare the same way without rewriting the user's stored shortcuts.
function prismBindingIdentity(combo) {
  const parts = combo.split('+').filter(Boolean)
  const modifiers = ['ctrl', 'alt', 'shift', 'meta'].filter(mod => parts.includes(mod))
  return [...modifiers, parts.at(-1)].join('+')
}

function prismBindingProblem(field, raw, cfg) {
  const other = field === 'panelShortcut' ? 'toggleShortcut' : 'panelShortcut'
  const value = effectivePrismKey(field, raw)
  if (prismBindingIdentity(value) === prismBindingIdentity(effectivePrismKey(other, cfg[other]))) return 'shortcutConflict'
  if (value !== String(raw).toLowerCase() || value === 'ctrl+alt+x' && effectivePrismKey('toggleShortcut', raw) !== value) return 'shortcutInvalid'
  return ''
}

function dockPlacement(width, available, height, occupied) {
  const size = Math.min(560, Math.round(width), Math.floor(available * 0.44))
  return occupied || available < 980 || size < 400 || height < 460 ? 0 : size
}

    // === src/client/studio-panel.js ===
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

function createStudioPanel(store, services = {}) {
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

    // === src/client/settings-rows.js ===
/**
 * Native DSH `settings.general.item` slot rows for Prism Optical.
 * Uses `React.createElement` resolved once during client factory execution.
 */


function attachSettingsRows(ctx, React, store, studio) {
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

    // === src/client/hot-reload.js ===
/**
 * Page lifecycle + DSH host hot-reload bridge.
 *
 * A normal page refresh creates a new client realm, but a soft rebuild can keep
 * the old realm alive for a moment.  The pagehide hook lets the Prism owner
 * tear down every listener/surface before that happens.  The host bridge uses
 * dsh-unlag's documented reload endpoint when it is available; it never turns
 * a failed host request into a destructive navigation.
 */

const HOST_RELOAD_PATH = '/dsh-unlag/reload'

function defaultFetch() {
  try {
    return typeof fetch === 'function' ? fetch.bind(globalThis) : null
  } catch {
    return null
  }
}

function defaultLocation() {
  try {
    return typeof location !== 'undefined' ? location : null
  } catch {
    return null
  }
}

function refreshPage(locationLike) {
  if (locationLike && typeof locationLike.reload === 'function') {
    locationLike.reload()
    return true
  }
  if (locationLike && typeof locationLike.replace === 'function' && typeof locationLike.href === 'string') {
    locationLike.replace(locationLike.href)
    return true
  }
  return false
}

function requestId(now) {
  let stamp = 0
  try { stamp = Number(now?.()) || Date.now() } catch { stamp = Date.now() }
  return `dsh-obsidian-prism:${stamp}`
}

/**
 * Create a safe, single-flight bridge to DSH's running-plugin replacement.
 * The dependencies are injectable so the contract can be tested without a
 * desktop window or a network request.
 */
function createHostHotReloadBridge({
  fetchImpl = defaultFetch(),
  locationLike = defaultLocation(),
  now = Date.now,
  reloadPath = HOST_RELOAD_PATH,
} = {}) {
  let disposed = false
  let inFlight = null

  const reloadHost = ({ refresh = true } = {}) => {
    if (disposed) return Promise.resolve({ ok: false, status: 'disposed' })
    if (inFlight) return inFlight
    if (typeof fetchImpl !== 'function') {
      return Promise.resolve({ ok: false, status: 'unavailable', reason: 'fetch-unavailable' })
    }

    const url = `${reloadPath}?requestId=${encodeURIComponent(requestId(now))}`
    inFlight = (async () => {
      try {
        const response = await fetchImpl(url, {
          method: 'POST',
          cache: 'no-store',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json', 'x-dsh-unlag': '1' },
          // Current dsh-unlag accepts the same switch shape as its refresh
          // button. Older hosts ignore the extra fields and keep the request
          // backward-compatible with the empty-body contract.
          body: JSON.stringify({ plugins: true, page: true }),
        })
        let data = null
        try { data = await response.json() } catch { /* non-JSON host errors stay observable */ }
        if (!response.ok) {
          return { ok: false, status: 'failed', httpStatus: response.status, data }
        }

        const pending = Array.isArray(data?.pending) ? data.pending.slice() : []
        const restartReason = typeof data?.restartReason === 'string' ? data.restartReason : ''
        const status = typeof data?.status === 'string' ? data.status : 'done'
        const replaceable = pending.length === 0 && restartReason === ''
          && (status === 'done' || status === 'ok')
        let reloaded = false
        if (replaceable && refresh) reloaded = refreshPage(locationLike)
        return {
          ok: true,
          status,
          replaceable,
          reloaded,
          pending,
          restartReason,
          operationId: typeof data?.operationId === 'number' ? data.operationId : null,
          data,
        }
      } catch (error) {
        return { ok: false, status: 'lost', error: error?.message || String(error) }
      } finally {
        inFlight = null
      }
    })()
    return inFlight
  }

  return {
    reloadHost,
    dispose() {
      disposed = true
    },
    isDisposed() {
      return disposed
    },
  }
}

/** Attach a non-cancelable page lifecycle hook and return its cleanup. */
function attachPageReloadLifecycle(windowLike, dispose, { hotReload = null, locationLike = defaultLocation() } = {}) {
  if (!windowLike || typeof windowLike.addEventListener !== 'function' || typeof dispose !== 'function') {
    return () => {}
  }
  const onPageHide = () => {
    try { dispose() } catch { /* teardown is best-effort during navigation */ }
  }
  const onRefreshGesture = (event) => {
    if (!hotReload || event?.defaultPrevented || event?.isComposing) return
    const key = String(event?.key || '').toLowerCase()
    const ctrlRefresh = key === 'r' && (event?.ctrlKey || event?.metaKey)
      && !event?.altKey && !event?.shiftKey
    const f5Refresh = String(event?.key || '') === 'F5'
      && !event?.ctrlKey && !event?.altKey && !event?.shiftKey && !event?.metaKey
    if (!ctrlRefresh && !f5Refresh) return
    event.preventDefault?.()
    Promise.resolve(hotReload.reloadHost({ refresh: true })).then((result) => {
      // If dsh-unlag is absent, preserve the normal refresh gesture. A pending
      // host response is intentionally not followed by a stale-page reload.
      if (!result?.ok && result?.status !== 'disposed') refreshPage(locationLike)
    }).catch(() => refreshPage(locationLike))
  }
  windowLike.addEventListener('pagehide', onPageHide, { once: true })
  if (hotReload && typeof hotReload.reloadHost === 'function') {
    windowLike.addEventListener('keydown', onRefreshGesture, true)
  }
  return () => {
    try { windowLike.removeEventListener('pagehide', onPageHide) } catch { /* ignore */ }
    try { windowLike.removeEventListener('keydown', onRefreshGesture, true) } catch { /* ignore */ }
  }
}

    // === src/client/main.js ===
/**
 * Client bootstrapper for `dsh-obsidian-prism`.
 * Mounts optical CSS, ambient aura, keyboard shortcuts, settings rows, and
 * the Shadow-DOM Studio panel, with complete lossless teardown on dispose.
 */



























const STYLE_ELEMENT_ID = 'dsh-obsidian-prism-styles'

function matchCombo(ev, combo) {
  if (!combo || typeof combo !== 'string') return false
  const parts = combo.toLowerCase().split('+').map((s) => s.trim()).filter(Boolean)
  const key = parts[parts.length - 1]
  const needCtrl = parts.includes('ctrl')
  const needAlt = parts.includes('alt')
  const needShift = parts.includes('shift')
  const needMeta = parts.includes('meta')
  return ev.ctrlKey === needCtrl
    && ev.altKey === needAlt
    && ev.shiftKey === needShift
    && ev.metaKey === needMeta
    && String(ev.key || '').toLowerCase() === key
}

function createClientPlugin(React, bundledCss, version) {
  let mounted = false
  const ownerToken = {}

  return {
    apply(ctx) {
      try {
        let cancelled = false
        let teardown = null
        const start = () => {
          if (cancelled || mounted || typeof document === 'undefined') return
          // Global single-instance owner guard: DSH Desktop can evaluate a client bundle
          // twice across restarts/reloads; never allow two copies to fight over DOM/menus,
          // but re-mount cleanly if the previous <style> element was detached during a rebuild.
          if (typeof window !== 'undefined') {
            const prevOwner = window.__dshObsidianPrismOwner
            if (prevOwner && prevOwner.token !== ownerToken) {
              const prevStyleAlive = Boolean(document.getElementById(STYLE_ELEMENT_ID))
              if (prevOwner.version === version && prevOwner.active && prevStyleAlive) return
              try {
                if (typeof prevOwner.dispose === 'function') prevOwner.dispose()
              } catch { /* ignore */ }
            }
          }
          mounted = true

          const store = createPrismStore()
          syncHtmlAttributes(store.get())
          try { document.documentElement.setAttribute('data-dsh-prism-build', version) } catch { /* ignore */ }

          let styleEl = document.getElementById(STYLE_ELEMENT_ID)
          if (!styleEl) {
            styleEl = document.createElement('style')
            styleEl.id = STYLE_ELEMENT_ID
            styleEl.setAttribute('data-version', version)
            styleEl.textContent = bundledCss
            ;(document.head || document.documentElement).appendChild(styleEl)
          } else {
            styleEl.setAttribute('data-version', version)
            styleEl.textContent = bundledCss
          }

          const wallpaper = createWallpaperController(store)
          const ripple = createMatrixRippleController(store)
          const prismRim = createPrismRimController(store)
          const smoothCaret = createSmoothCaretController(store)
          const motion = createSpringChoreography(store)
          const mascots = createPixelMascotsController(store, ctx)
          const workbench = createWorkbenchEnhancer(store)
          const stopModelPicker = attachModelPickerController(ctx, React, store)
          const nonGitDiff = createNonGitDiffController(ctx, store)
          const omniPreview = createOmniPreviewController(ctx, store)
          const sideStage = createSideStageController(store)
          const codexFlow = createCodexFlowController(store)
          const sidePanelVtabs = createSidePanelVtabsController(store)
          const promptHints = createPromptHintsController(store)
          const stopTelemetry = attachSessionTelemetryController(ctx, React, store)
          const sessionGuards = createSessionGuardsController(store, ctx)
          const uxEnhancements = createUxEnhancementsController(store)
          const conflictGuard = createConflictGuardController(store, ctx, version)
          const contextAnnotations = createContextAnnotationsController(store, ctx)
          const reading = createReadingNav(store, ctx)
          const turnOutline = createTurnOutline(store, reading)
          let hostHotReload = createHostHotReloadBridge()
          const studio = createStudioPanel(store, { wallpaper, mascots, uxEnhancements, conflictGuard, hotReload: hostHotReload, version })
          const overviewCard = createOverviewCardController(store, ctx, { studio, React, turnOutline, reading })
          const stopSettings = attachSettingsRows(ctx, React, store, studio)
          let removePageReloadLifecycle = null

          const onGlobalKey = (ev) => {
            if (ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229) return
            const cfg = store.get()
            const effectiveToggle = effectivePrismKey('toggleShortcut', cfg.toggleShortcut)
            if (matchCombo(ev, cfg.panelShortcut)) {
              ev.preventDefault()
              studio.toggle()
            } else if (matchCombo(ev, effectiveToggle)) {
              ev.preventDefault()
              store.update({ enabled: !cfg.enabled })
            }
          }
          document.addEventListener('keydown', onGlobalKey)

          try {
            window.__dshObsidianPrism = {
              version,
              getConfig: () => store.get(),
              updateConfig: (patch) => store.update(patch),
              openStudio: () => studio.open(),
              closeStudio: () => studio.close(),
              toggleStudio: () => studio.toggle(),
              toggleTheme: () => store.update({ enabled: !store.get().enabled }),
              getConflicts: () => conflictGuard.getReport(),
              getDiagnostics: () => conflictGuard.getDiagnosticsJson(),
              reloadHost: (options) => hostHotReload?.reloadHost(options),
              spring: motion.spring,
              springLinear: motion.springLinear,
              sloshVial: (impulse = 1.6) => {
                try {
                  if (typeof window !== 'undefined' && typeof window.__dshPrismSlosh === 'function') {
                    window.__dshPrismSlosh(impulse)
                  }
                } catch { /* ignore */ }
              },
            }
          } catch {
            // ignore window property errors
          }

          let disposed = false
          const dispose = () => {
            // The old Cordis effect may run again after a newer plugin takes ownership.
            if (disposed) return
            disposed = true
            try { removePageReloadLifecycle?.() } catch { /* ignore */ }
            removePageReloadLifecycle = null
            try { hostHotReload?.dispose() } catch { /* ignore */ }
            hostHotReload = null
            document.removeEventListener('keydown', onGlobalKey)
            try { stopSettings() } catch { /* ignore */ }
            try { overviewCard.dispose() } catch { /* ignore */ }
            try { studio.dispose() } catch { /* ignore */ }
            try { contextAnnotations.dispose() } catch { /* ignore */ }
            try { turnOutline.dispose() } catch { /* ignore */ }
            try { reading.dispose() } catch { /* ignore */ }
            try { conflictGuard.dispose() } catch { /* ignore */ }
            try { uxEnhancements.dispose() } catch { /* ignore */ }
            try { sessionGuards.dispose() } catch { /* ignore */ }
            try { stopTelemetry() } catch { /* ignore */ }
            try { stopModelPicker() } catch { /* ignore */ }
            try { nonGitDiff.dispose() } catch { /* ignore */ }
            try { omniPreview.dispose() } catch { /* ignore */ }
            try { sideStage.dispose() } catch { /* ignore */ }
            try { codexFlow.dispose() } catch { /* ignore */ }
            try { sidePanelVtabs.dispose() } catch { /* ignore */ }
            try { promptHints.dispose() } catch { /* ignore */ }
            try { workbench.dispose() } catch { /* ignore */ }
            try { mascots.dispose() } catch { /* ignore */ }
            try { motion.dispose() } catch { /* ignore */ }
            try { smoothCaret.dispose() } catch { /* ignore */ }
            try { prismRim.dispose() } catch { /* ignore */ }
            try { ripple.dispose() } catch { /* ignore */ }
            try { wallpaper.dispose() } catch { /* ignore */ }
            try {
              const s = document.getElementById(STYLE_ELEMENT_ID)
              if (s && s.parentNode) s.parentNode.removeChild(s)
            } catch { /* ignore */ }
            clearHtmlAttributes()
            try { document.documentElement.removeAttribute('data-dsh-prism-build') } catch { /* ignore */ }
            try {
              if (typeof window !== 'undefined') {
                if (window.__dshObsidianPrismOwner && window.__dshObsidianPrismOwner.token === ownerToken) {
                  window.__dshObsidianPrismOwner.active = false
                  delete window.__dshObsidianPrismOwner
                }
                delete window.__dshObsidianPrism
                window.__dshPrismModelMenuOpen = false
              }
            } catch { /* ignore */ }
            mounted = false
          }

          removePageReloadLifecycle = attachPageReloadLifecycle(window, dispose, { hotReload: hostHotReload })

          try {
            if (typeof window !== 'undefined') {
              window.__dshObsidianPrismOwner = { token: ownerToken, version, active: true, dispose }
            }
          } catch { /* ignore */ }

          teardown = dispose
        }

        if (typeof document === 'undefined') return
        if (ctx && typeof ctx.effect === 'function') {
          try {
            ctx.effect(() => () => {
              cancelled = true
              document.removeEventListener('DOMContentLoaded', start)
              teardown?.()
            }, 'dsh-obsidian-prism: optical skin')
          } catch { /* optional Cordis lifecycle */ }
        }
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', start, { once: true })
        } else {
          start()
        }
      } catch (error) {
        console.error('[dsh-obsidian-prism] apply failed; stock DSH UI left intact', error)
      }
    },
  }
}

    return createClientPlugin(React, BUNDLED_CSS, VERSION)
  },
})
