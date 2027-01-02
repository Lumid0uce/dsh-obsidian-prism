/**
 * Phase 4+ — Upstream Obsidian Prism Dual-Mascot Rig & Bond Codex Host Bridge for DSH
 * (`#dsh-prism-mascot-stage`)
 *
 * Strictly mounts upstream `RMvdesi/obsidian-prism`:
 *   - `dual-mascot-rig.js` (4 main pixel species: Clawd Crab, Purple Cat, Ice Dragon, DeepSeek Whale;
 *     3 mini crabs: Cowboy, Shades, Wizard; 11 time-of-day illuminated habitat props;
 *     full drag/throw/bounce/stack/poke/feed/duet/slash-theater/typing/rim-light physics rig)
 *   - `mascot-winter-decor.js` (Clawd pixel Santa hat, shell/claw snow dust & warm red-gold scarf)
 *   - `mascot-hop-transition.js` (cross-pane dive-out -> pop-in & vertical roof hop-up / gravity-land)
 *   - `mascot-bond-core.js` + `mascot-bond-i18n.js` (Lv.1–Lv.5 intimacy + 18-entry interaction Codex)
 *   - `mascot-codex-theme.js` + `mascot-codex-ui.js` (Swiss Optical v3 Bond Codex modal & Dock summary card)
 *
 * DSH 0.4.0 integration:
 *   - Session-owned `[data-composer-card]` anchoring (respects `prismSessionId`, `prismOwnsNode`,
 *     `data-composer-session` / `data-conversation-session`, and excludes `[data-conversation-variant="embedded"]`).
 *   - Preserves live `<canvas>` stage across in-place composer card replacements while animating cross-card hops
 *     and queued/attachment roof vertical transitions (`roof-land`).
 *   - Bridges all 13 upstream `NOTIFY` events (`send`, `slash-cmd`, `streamDone`, `aura-complete`, `files-changed`,
 *     `code-copied`, `ripple`, `vial-opened`, `vial-high`, `campSwitch`, `model-shift`, `orchestrator`, `effort-tier`,
 *     plus `activity`, `roof-land`, `host-sleep`) so all 18 Codex entries (including secret `#chroma_cat`) unlock naturally.
 */
import { createTranslator } from '../../shared/i18n.js'
import { prismOwnsNode, prismSessionId } from './reading-nav.js'
import { initMascotWinterDecor } from './mascot-winter-decor.js'
import { initMascotHopTransition } from './mascot-hop-transition.js'
import { initDualMascotRig } from './dual-mascot-rig.js'
import { initMascotBondI18n } from './mascot-bond-i18n.js'
import { initMascotBondCore } from './mascot-bond-core.js'
import { initMascotCodexTheme } from './mascot-codex-theme.js'
import { initMascotCodexUi } from './mascot-codex-ui.js'
import { initMascotTavernAtlas } from './mascot-tavern-atlas.js'
import { initMascotTavernWebGL } from './mascot-tavern-webgl.js'
import { initMascotTavernStage } from './mascot-tavern-stage.js'

const MASCOT_STAGE_ID = 'dsh-prism-mascot-stage'
const TAVERN_STYLE_ID = 'dsh-prism-tavern-css'
const TAVERN_MODAL_ATTR = 'data-ag-mascot-tavern-modal'
const PULSE_POPOVER_ID = 'dsh-prism-pulse-popover'
const ANCHOR_ATTR = 'data-ag-cs-crab-anchor'
const SEAT_ATTR = 'data-ag-cs-crab-seat'
const HAS_CRAB_ATTR = 'data-ag-cs-has-crab'
const LONG_TASK_AURA_MS = 15000

const TAVERN_MODAL_CSS = `
[${TAVERN_MODAL_ATTR}="1"] {
  --ink-primary: #F1F5F9;
  --ink-muted: #94A3B8;
  --hairline-strong: rgba(148, 163, 184, 0.24);
  --recessed: rgba(148, 163, 184, 0.08);
  position: fixed;
  inset: 0;
  z-index: 2147483641;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(7, 8, 12, 0.68);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  color: var(--ink-primary);
}
[${TAVERN_MODAL_ATTR}="1"][data-light="1"] {
  --ink-primary: #0F172A;
  --ink-muted: #64748B;
  --hairline-strong: rgba(15, 23, 42, 0.16);
  --recessed: rgba(15, 23, 42, 0.05);
  background: rgba(15, 23, 42, 0.42);
}
.dsh-prism-tavern-dialog {
  width: min(740px, 95vw);
  max-height: 92vh;
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(18, 20, 28, 0.96);
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.58), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  overflow: hidden;
}
[${TAVERN_MODAL_ATTR}="1"][data-light="1"] .dsh-prism-tavern-dialog {
  border-color: rgba(15, 23, 42, 0.12);
  background: rgba(248, 250, 252, 0.97);
  box-shadow: 0 24px 64px rgba(15, 23, 42, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.9);
}
.dsh-prism-tavern-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 16px;
  border-bottom: 1px solid var(--hairline-strong);
}
.dsh-prism-tavern-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 650;
  letter-spacing: -0.01em;
}
.dsh-prism-tavern-close {
  appearance: none;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid var(--hairline-strong);
  background: var(--recessed);
  color: var(--ink-primary);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  line-height: 1;
}
.dsh-prism-tavern-close:hover {
  background: rgba(148, 163, 184, 0.18);
}
.dsh-prism-tavern-body {
  padding: 14px 16px 12px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.dsh-prism-tavern-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 11px 16px;
  border-top: 1px solid var(--hairline-strong);
}
[${TAVERN_MODAL_ATTR}="1"] .prism-row-desc {
  font-size: 11px;
  line-height: 1.4;
  color: var(--ink-muted);
}
[${TAVERN_MODAL_ATTR}="1"] .dock-btn-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
[${TAVERN_MODAL_ATTR}="1"] .dock-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  padding: 0 11px;
  border-radius: 8px;
  border: 1px solid var(--hairline-strong);
  background: var(--recessed);
  color: var(--ink-primary);
  font: inherit;
  font-size: 12px;
  font-weight: 550;
  cursor: pointer;
  transition: background 140ms ease, border-color 140ms ease, transform 120ms ease;
}
[${TAVERN_MODAL_ATTR}="1"] .dock-btn:hover {
  background: rgba(148, 163, 184, 0.16);
}
[${TAVERN_MODAL_ATTR}="1"] .dock-btn.is-sm {
  height: 27px;
  padding: 0 10px;
  font-size: 11.5px;
}
[${TAVERN_MODAL_ATTR}="1"] .dock-btn.is-primary {
  background: #2563EB;
  border-color: #3B82F6;
  color: #FFFFFF;
}
[${TAVERN_MODAL_ATTR}="1"] .dock-btn.is-primary:hover {
  background: #1D4ED8;
}
`

const MIRRORED_HTML_ATTRS = Object.freeze([
  'data-ag-cs-theme',
  'data-ag-cs-palette',
  'data-ag-cs-light-preset',
  'data-ag-cs-accent',
  'data-ag-cs-motion',
  'data-ag-cs-win-blur',
  'data-ag-cs-model-menu',
  HAS_CRAB_ATTR,
])

const SLASH_CMD_RE = /^\/(plan|goal|boost|teamwork|swarm|browser|compact|schedule|grill-me|grill|learn)(?:\s|$)/i

/**
 * Normalize a slash command draft prefix into an upstream `dual-mascot-rig` slash theater key.
 */
export function normalizeMascotSlashCmd(rawText) {
  const m = SLASH_CMD_RE.exec(String(rawText || '').trim())
  if (!m) return ''
  const cmd = m[1].toLowerCase()
  return cmd === 'grill' ? 'grill-me' : cmd
}

/**
 * Translate DSH config mascot mode into upstream `dual-mascot-rig` spec string.
 * Preserves full backwards compatibility with `off`, `deepy`, `crab`, `minis`, `quad`,
 * `quad-minis`, and custom `r:...` roster specs.
 */
export function toUpstreamMascotSpec(mode) {
  const m = String(mode || 'off').trim()
  if (!m || m === 'off') return 'off'
  if (m === 'deepy') return 'r:w1'
  if (m === 'dual') return 'crab'
  if (m === 'crab' || m === 'minis' || m === 'quad' || m === 'quad-minis') return m
  if (/^r:(?:[ckdw][0-4](?:,[ckdw][0-4])*)?(?:\+m)?$/.test(m)) return m
  return 'off'
}

export function parseMascotRoster(raw) {
  const spec = toUpstreamMascotSpec(raw)
  if (spec === 'off') return { c: 0, k: 0, d: 0, w: 0, minis: false }
  if (spec === 'crab') return { c: 1, k: 1, d: 0, w: 0, minis: false }
  if (spec === 'minis') return { c: 1, k: 1, d: 0, w: 0, minis: true }
  if (spec === 'quad') return { c: 1, k: 1, d: 1, w: 1, minis: false }
  if (spec === 'quad-minis') return { c: 1, k: 1, d: 1, w: 1, minis: true }
  const out = { c: 0, k: 0, d: 0, w: 0, minis: spec.endsWith('+m') }
  const body = spec.slice(2).replace(/\+m$/, '')
  if (body) {
    for (const tok of body.split(',')) {
      if ('ckdw'.includes(tok[0]) && Number(tok.slice(1)) > 0) out[tok[0]] = 1
    }
  }
  return out
}

export function encodeMascotRoster(spec = {}) {
  const c = spec.c > 0 ? 1 : 0
  const k = spec.k > 0 ? 1 : 0
  const d = spec.d > 0 ? 1 : 0
  const w = spec.w > 0 ? 1 : 0
  const m = Boolean(spec.minis)
  if (!c && !k && !d && !w && !m) return 'off'
  if (c && k && !d && !w) return m ? 'minis' : 'crab'
  if (c && k && d && w) return m ? 'quad-minis' : 'quad'
  const parts = [['c1', c], ['k1', k], ['d1', d], ['w1', w]].filter((p) => p[1]).map((p) => p[0])
  return `r:${parts.join(',')}${m ? '+m' : ''}`
}

export function getMascotRoster(mode) {
  const m = String(mode || 'off').trim()
  if (m === 'deepy') return ['deepy']
  if (m === 'crab' || m === 'dual' || m === 'minis') return ['crab', 'cat']
  if (m === 'quad' || m === 'quad-minis') return ['deepy', 'crab', 'cat', 'dragon']
  if (/^r:/.test(m)) {
    const out = []
    const body = m.slice(2).replace(/\+m$/, '')
    if (body) {
      for (const tok of body.split(',')) {
        const ch = tok[0]
        const cnt = Number(tok.slice(1)) || 0
        if (cnt <= 0) continue
        if (ch === 'w') out.push('deepy')
        else if (ch === 'c') out.push('crab')
        else if (ch === 'k') out.push('cat')
        else if (ch === 'd') out.push('dragon')
      }
    }
    return out
  }
  return []
}

/**
 * Pure Mascot Bond state resolver mapping live session signals to mood, pixel emote & bubble key.
 */
export function resolveMascotBondState(signals = {}) {
  if (signals.hopping) return { mood: 'hop', emote: 'heart', bubbleKey: 'mascotGreet' }
  if (signals.hasError) return { mood: 'error', emote: 'bang', bubbleKey: 'mascotError' }
  if (signals.celebrating) return { mood: 'celebrate', emote: 'spark', bubbleKey: 'mascotDone' }
  if (signals.toolActive) return { mood: 'tool', emote: 'spark', bubbleKey: 'mascotTool' }
  if (signals.running) return { mood: 'thinking', emote: 'note', bubbleKey: 'mascotThinking' }
  if (signals.typing) return { mood: 'typing', emote: '', bubbleKey: '' }
  if (signals.sleeping) return { mood: 'sleeping', emote: 'z', bubbleKey: '' }
  if ((signals.rosterLen || 1) >= 2 && signals.duetActive) {
    return { mood: 'bond', emote: 'heart', bubbleKey: 'mascotBond' }
  }
  return { mood: 'idle', emote: '', bubbleKey: '' }
}

export function detectDshPetService(ctx) {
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

function readNodeRect(el) {
  if (!el || typeof el.getBoundingClientRect !== 'function') return null
  try {
    const r = el.getBoundingClientRect()
    const width = Number(r?.width) || 0
    const height = Number(r?.height) || 0
    if (!r || !Number.isFinite(r.left) || !Number.isFinite(r.top) || width <= 0 || height <= 0) return null
    return {
      left: r.left,
      top: r.top,
      width,
      height,
      right: Number.isFinite(r.right) ? r.right : r.left + width,
      bottom: Number.isFinite(r.bottom) ? r.bottom : r.top + height,
      cx: r.left + width * 0.5,
      cy: r.top,
    }
  } catch {
    return null
  }
}

function isNodeVisible(el) {
  if (!el || el.isConnected === false || el.hidden) return false
  if (el.getAttribute?.('aria-hidden') === 'true' || el.hasAttribute?.('inert')) return false
  if (el.style?.display === 'none' || el.style?.visibility === 'hidden') return false
  if (el.closest?.('[hidden], [inert], [aria-hidden="true"]')) return false
  return true
}

function isNodeComputedVisible(el) {
  if (!isNodeVisible(el)) return false
  try {
    const view = el.ownerDocument?.defaultView || (typeof window !== 'undefined' ? window : null)
    if (view && typeof view.getComputedStyle === 'function' && typeof view.Element === 'function' && el instanceof view.Element) {
      const cs = view.getComputedStyle(el)
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false
    }
  } catch { /* ignore non-DOM test mocks */ }
  return true
}

/**
 * Resolve whether Clawd winter decor (Santa hat, shell/claw snow dust & warm scarf) is active.
 * `mascotWinter`: `'on'` | `'off'` | `'auto'` (default `'auto'`: Dec/Jan or host winter overlay).
 */
export function resolveMascotWinter(cfg = {}, doc = null, now = new Date()) {
  const mode = String(cfg?.mascotWinter || 'auto').trim().toLowerCase()
  if (mode === 'on') return true
  if (mode === 'off') return false
  try {
    const d = doc || (typeof document !== 'undefined' ? document : null)
    if (d && typeof d.querySelectorAll === 'function') {
      const overlays = d.querySelectorAll('[data-testid="holiday-snow-overlay"], [data-dsh-winter="1"], [data-holiday-snow="1"]')
      for (let i = 0; i < overlays.length; i += 1) {
        if (isNodeVisible(overlays[i])) return true
      }
    }
  } catch { /* ignore */ }
  const dt = now instanceof Date ? now : new Date(now)
  const month = Number.isFinite(dt.getTime()) ? dt.getMonth() : -1
  return month === 11 || month === 0
}

function classifyCampFromText(raw) {
  const s = String(raw || '').toLowerCase()
  if (!s) return ''
  if (/claude|sonnet|opus|haiku|anthropic/.test(s)) return 'claude'
  if (/gemini|gemma|neon|carbon|helium|hydrogen|google/.test(s) && !/deepseek/.test(s)) return 'gemini'
  if (/gpt|chatgpt|o1|o3|o4|codex|openai/.test(s)) return 'gpt'
  if (/deepseek|ds-v\d|\br1\b|\bv3\b|\bv4\b|深度求索/.test(s)) return 'deepseek'
  return ''
}

function classifyEffortTierFromText(raw) {
  const s = String(raw || '').trim().toLowerCase()
  if (!s) return ''
  if (/\b(max|xhigh|extra|ultra|deepest)\b|最高|超高|极高|超深/.test(s)) return 'xhigh'
  if (/\b(high|deep)\b|(?:^|[\s·/|-])高(?:$|[\s·/|-])/.test(s)) return 'high'
  if (/\b(medium|med|mid|balanced|normal)\b|(?:^|[\s·/|-])中(?:$|[\s·/|-])/.test(s)) return 'medium'
  if (/\b(low|minimal|lite|fast)\b|极低|(?:^|[\s·/|-])低(?:$|[\s·/|-])/.test(s)) return 'low'
  if (/\b(off|none|disabled)\b|关闭/.test(s)) return 'off'
  return ''
}

function cleanModelSignature(raw) {
  return String(raw || '')
    .replace(/\s+/g, ' ')
    .replace(/\s*(?:·|-|\|)?\s*(?:Max|XHigh|High|Medium|Low|Minimal|Off|None|最高|超高|极高|高|中|低|关闭)\s*$/i, '')
    .trim()
    .toLowerCase()
}

function parseTeamEnabledText(text) {
  const s = String(text || '').trim().toLowerCase()
  if (!s) return null
  if (s === '开启' || s === '已开启' || s === 'on' || s === 'enabled' || s === 'true') return true
  if (s === '关闭' || s === '已关闭' || s === 'off' || s === 'disabled' || s === 'false') return false
  if (s.includes('已开启') || /\benabled\b/.test(s)) return true
  if (s.includes('已关闭') || /\bdisabled\b/.test(s)) return false
  return null
}

/**
 * Inspect active DSH session services (`modelDirectories`, `sessions`) and composer DOM
 * for live model camp, model identity, reasoning effort tier, and Agent Team / Orchestrator status.
 */
export function detectSessionModelSignals(card, hostCtx = null, sessionId = null, doc = null) {
  const d = doc || card?.ownerDocument || (typeof document !== 'undefined' ? document : null)
  let camp = ''
  let modelName = ''
  let tier = ''
  let orchestrator = false
  let hasOrchSignal = false

  // 1. Cordis modelDirectories snapshot (authoritative per-session model & effort selection)
  try {
    const modelDirs = typeof hostCtx?.get === 'function' ? hostCtx.get('modelDirectories') : hostCtx?.modelDirectories
    const dir = modelDirs && typeof modelDirs.directoryFor === 'function'
      ? modelDirs.directoryFor(sessionId || undefined)
      : null
    const snap = dir?.store?.getSnapshot?.() || null
    const cur = snap?.current || snap?.selection || snap?.selected || null
    if (cur && typeof cur === 'object') {
      const provider = String(cur.provider ?? cur.providerId ?? cur.providerID ?? '').trim()
      const model = String(cur.model ?? cur.modelId ?? cur.modelID ?? '').trim()
      const effort = String(cur.reasoningEffort ?? cur.effort ?? cur.thinkingEffort ?? '').trim()
      if (model || provider) {
        modelName = model || provider
        camp = classifyCampFromText(`${model} ${provider}`)
        if (/orchestrator/i.test(model)) { orchestrator = true; hasOrchSignal = true }
      }
      if (effort) tier = classifyEffortTierFromText(effort) || effort.toLowerCase()
    }
  } catch { /* ignore */ }

  // 2. Cordis sessions service active row fallback
  try {
    const sessSvc = typeof hostCtx?.get === 'function' ? hostCtx.get('sessions') : hostCtx?.sessions
    const snap = sessSvc?.list?.getSnapshot?.()
    const sid = sessionId || sessSvc?.active?.getSnapshot?.() || sessSvc?.currentId || null
    const activeSess = sid && snap?.byId ? snap.byId[sid] : null
    if (activeSess && typeof activeSess === 'object') {
      const rawModel = activeSess.model || activeSess.modelId || activeSess.projectionValues?.contextTimeline?.model || ''
      const rawProv = activeSess.provider || activeSess.providerId || activeSess.projectionValues?.contextTimeline?.provider || ''
      if (!modelName && rawModel) modelName = String(rawModel).trim()
      if (!camp) camp = classifyCampFromText(`${rawModel} ${rawProv}`)
      if (!tier && activeSess.reasoningEffort) tier = classifyEffortTierFromText(activeSess.reasoningEffort)
      for (const k of ['agentTeam', 'teamEnabled', 'orchestrator', 'isOrchestrator', 'swarm']) {
        if (typeof activeSess[k] === 'boolean') {
          orchestrator = activeSess[k]
          hasOrchSignal = true
          break
        }
      }
    }
  } catch { /* ignore */ }

  // 3. Composer card DOM attributes & model trigger button text fallback
  try {
    if (card) {
      const attrModel = card.getAttribute?.('data-model') || card.getAttribute?.('data-model-id') || ''
      const attrEffort = card.getAttribute?.('data-effort') || card.getAttribute?.('data-reasoning-effort') || ''
      if (attrModel) {
        if (!modelName) modelName = attrModel
        if (!camp) camp = classifyCampFromText(attrModel)
        if (/orchestrator/i.test(attrModel)) { orchestrator = true; hasOrchSignal = true }
      }
      if (attrEffort && !tier) tier = classifyEffortTierFromText(attrEffort)

      const trigger = card.querySelector?.(
        '[data-op-mp-trigger], [data-testid="model-selector-trigger"], [class*="_model"] button, button[aria-haspopup="menu"]'
      )
      const btnTxt = String(trigger?.textContent || '').replace(/\s+/g, ' ').trim()
      if (btnTxt) {
        if (!camp) camp = classifyCampFromText(btnTxt)
        if (!modelName) modelName = cleanModelSignature(btnTxt)
        if (!tier) tier = classifyEffortTierFromText(btnTxt)
        if (/orchestrator/i.test(btnTxt)) { orchestrator = true; hasOrchSignal = true }
      } else if (!camp && typeof card.textContent === 'string') {
        camp = classifyCampFromText(card.textContent)
        if (!modelName && camp) modelName = cleanModelSignature(card.textContent).slice(0, 48)
        if (!tier) tier = classifyEffortTierFromText(card.textContent)
      }

      for (const attr of ['data-orchestrator', 'data-agent-team']) {
        const v = card.getAttribute?.(attr) ?? card.closest?.(`[${attr}]`)?.getAttribute?.(attr)
        if (v !== null && v !== undefined) {
          orchestrator = v === '1' || v === 'true' || v === 'on'
          hasOrchSignal = true
        }
      }
    }
  } catch { /* ignore */ }

  // 4. DSH Agent Team menu item / effort bar DOM inspection
  try {
    if (!hasOrchSignal && d && typeof d.querySelector === 'function') {
      const teamBtn = d.querySelector('button[data-model-menu-pane="agent-team"], [data-op-mp-team-toggle]')
      if (teamBtn) {
        const aria = teamBtn.getAttribute?.('aria-checked') ?? teamBtn.getAttribute?.('aria-pressed')
        if (aria === 'true' || aria === 'false') {
          orchestrator = aria === 'true'
        } else {
          const parsed = parseTeamEnabledText(teamBtn.textContent)
          if (parsed !== null) orchestrator = parsed
        }
      } else if (d.querySelector('[data-testid="orchestrator-effort-bar"], [data-agent-team-active="1"]')) {
        orchestrator = true
      }
    }
  } catch { /* ignore */ }

  const resolvedCamp = camp || 'deepseek'
  const cleanSig = cleanModelSignature(modelName)
  const modelSig = cleanSig ? `${resolvedCamp}:${cleanSig}` : resolvedCamp
  const isHighTier = tier === 'high' || tier === 'xhigh'
  return {
    camp: resolvedCamp,
    modelSig,
    tier: tier || '',
    isHighTier,
    orchestrator: Boolean(orchestrator),
  }
}

/**
 * Locate any visible queued message / steering / notice / todo roof card directly above `[data-composer-card]`
 * within the same composer seat, plus top attachment shelf height inside the card.
 */
export function findQueuedRoofAnchor(card) {
  if (!card || !card.isConnected) return { anchor: null, height: 0, attachHeight: 0 }
  let attachHeight = 0
  try {
    const att = card.querySelector?.('[class*="_attachments"], [data-composer-attachments]')
    if (att && isNodeVisible(att)) {
      attachHeight = Math.round(Number(att.offsetHeight) || Number(readNodeRect(att)?.height) || 0)
    }
  } catch { /* ignore */ }

  const isOwnPluginEl = (el) => {
    if (!el || el.nodeType !== 1) return true
    const id = String(el.id || '')
    if (id === MASCOT_STAGE_ID || id === 'dsh-prism-conv-aura' || id === 'dsh-prism-context-guard') return true
    if (el.hasAttribute?.('data-ag-owned') || el.hasAttribute?.('data-op-pe-owned')) return true
    const cls = typeof el.className === 'string' ? el.className : ''
    return /(?:^|\s)(?:ag-cs-|ag-v2-|op-conv-aura|op-pe-)/.test(cls)
  }

  const isIgnoredRoofSibling = (el) => {
    if (!el || el.nodeType !== 1) return true
    if (el.matches?.('[role="status"], [role="alert"], [data-composer-overlay], [data-composer-dock], [class*="_heroWorkspaceRow"], [class*="_toast"], [class*="_notice"]')) return true
    if (el.querySelector?.('[class*="_headline"], [class*="_titleGroup"], [class*="_fishHitbox"]')) return true
    return false
  }

  const QUEUED_ROOF_SEL = '[data-testid="todo-panel"], [data-queue-dock], [data-testid="queued-messages-card"], [data-queued-messages], [data-composer-queue], [data-pending-steering]'
  const DSH_QUEUE_DOCK_SEL = '[data-slot="conversation.input.dock"], [class*="_dock"]:not([data-composer-dock])'
  const cardHasMeasuredRect = Boolean(readNodeRect(card) || Number(card.offsetHeight) > 0)

  const isAntigravityHiddenTodo = (target) => {
    if (!target?.matches?.('[data-testid="todo-panel"]')) return false
    const html = target.ownerDocument?.documentElement
    if (html && html.getAttribute?.('data-dsh-prism') === 'on' && html.getAttribute?.('data-dsh-prism-todo-mode') === 'antigravity') {
      return true
    }
    return false
  }

  const measureCandidate = (el) => {
    if (!el || el === card || isOwnPluginEl(el) || isIgnoredRoofSibling(el) || !isNodeComputedVisible(el)) return null

    // Collect explicit roof candidates in DOM order (topmost visible roof wins: e.g. visible todo-panel above queue-dock;
    // when todo-panel is hidden via CSS display:none in antigravity mode, skip it and fall through to queue-dock or card).
    const explicitCandidates = []
    if (el.matches?.(QUEUED_ROOF_SEL)) explicitCandidates.push(el)
    if (typeof el.querySelectorAll === 'function') {
      const nested = el.querySelectorAll(QUEUED_ROOF_SEL)
      for (let i = 0; i < nested.length; i += 1) {
        if (nested[i] !== el) explicitCandidates.push(nested[i])
      }
    } else if (typeof el.querySelector === 'function') {
      const nested = el.querySelector(QUEUED_ROOF_SEL)
      if (nested && nested !== el) explicitCandidates.push(nested)
    }

    for (let i = 0; i < explicitCandidates.length; i += 1) {
      const target = explicitCandidates[i]
      if (!isNodeComputedVisible(target) || isOwnPluginEl(target) || isIgnoredRoofSibling(target) || isAntigravityHiddenTodo(target)) {
        continue
      }
      const h = Math.round(Number(target.offsetHeight) || Number(readNodeRect(target)?.height) || 0)
      if (h > 1) return { anchor: target, height: h, attachHeight }
      if (target.matches?.('[data-testid="todo-panel"]')) {
        // Ignore 0px-height todo-panel when layout measurements are available (real browser or mocked rects)
        if (cardHasMeasuredRect) continue
        return { anchor: target, height: 48, attachHeight }
      }
      return { anchor: target, height: 48, attachHeight }
    }

    if (explicitCandidates.length > 0) return null

    const queueDock = Boolean(el.matches?.(DSH_QUEUE_DOCK_SEL) || el.querySelector?.('[class*="_panel"] [class*="_pendingRow"], [class*="_dock"] [class*="_row"]'))
    if (!queueDock) return null
    const h = Math.round(Number(el.offsetHeight) || Number(readNodeRect(el)?.height) || 0)
    if (h > 1) return { anchor: el, height: h, attachHeight }
    return null
  }

  // 1. Check preceding siblings inside `card.parentElement` (e.g. InputBar notice / queued banner)
  const parent = card.parentElement
  if (parent && parent !== card.ownerDocument?.body) {
    const kids = Array.from(parent.children || [])
    const cardIdx = kids.indexOf(card)
    for (let i = cardIdx - 1; i >= 0; i -= 1) {
      const hit = measureCandidate(kids[i])
      if (hit) return hit
    }
  }

  // 2. Check preceding siblings inside `[data-composer-seat]` / `composerBar` above `InputBar`
  const seat = card.closest?.('[data-composer-seat]')
  if (seat) {
    let stop = card
    while (stop.parentElement && stop.parentElement !== seat) {
      const wrap = stop.parentElement
      const kids = Array.from(wrap.children || [])
      const idx = kids.indexOf(stop)
      for (let i = idx - 1; i >= 0; i -= 1) {
        const hit = measureCandidate(kids[i])
        if (hit) return hit
      }
      stop = wrap
    }
    const seatKids = Array.from(seat.children || [])
    const stopIdx = seatKids.indexOf(stop)
    for (let i = stopIdx - 1; i >= 0; i -= 1) {
      const hit = measureCandidate(seatKids[i])
      if (hit) return hit
    }

    // 3. Also inspect preceding siblings of `[data-composer-seat]` inside the composer bar container
    const seatParent = seat.parentElement
    if (seatParent && seatParent !== card.ownerDocument?.body) {
      const spKids = Array.from(seatParent.children || [])
      const seatIdx = spKids.indexOf(seat)
      for (let i = seatIdx - 1; i >= 0; i -= 1) {
        const sib = spKids[i]
        if (sib?.matches?.('[data-conversation-scroll], [data-chat-turn], [data-slot="conversation.view"], [data-slot="conversation.session"]')) break
        const hit = measureCandidate(sib)
        if (hit) return hit
      }
    }
  }

  return { anchor: null, height: 0, attachHeight }
}

/**
 * Measure roof widgets (such as `.op-pe-root[data-pe-dock="top"]`) to compute `leftReserveWidth`
 * and `rightReserveWidth` so mascots never step on top-docked buttons.
 */
export function measureRoofReserveWidths(card, anchorTarget = null) {
  const host = anchorTarget || card
  if (!card || !host) return { leftReserveWidth: 0, rightReserveWidth: 0, shouldPeek: false }

  const cr = readNodeRect(host) || readNodeRect(card)
  const sw = Math.round(cr?.width || Number(host.offsetWidth) || Number(card.offsetWidth) || 0)
  const widgets = []
  try {
    const peTopWrap = card.querySelector?.('.op-pe-root[data-pe-dock="top"] .op-pe-ear-wrap')
    if (peTopWrap && isNodeVisible(peTopWrap)) widgets.push({ el: peTopWrap, side: 'left' })
    const peAboveUndo = card.querySelector?.('.op-pe-root[data-pe-dock="right"][data-pe-undo-pos="above"] .op-pe-undo')
    if (peAboveUndo && isNodeVisible(peAboveUndo)) widgets.push({ el: peAboveUndo, side: 'right' })
    const customRoof = host.querySelectorAll?.('[data-ag-cs-top-toolbar] button, [data-ag-cs-top-toolbar] [role="button"], [data-composer-roof-widget]') || []
    for (let i = 0; i < customRoof.length; i += 1) {
      if (isNodeVisible(customRoof[i])) widgets.push({ el: customRoof[i], side: 'auto' })
    }
  } catch { /* ignore */ }

  if (!widgets.length) return { leftReserveWidth: 0, rightReserveWidth: 0, shouldPeek: false }

  if (cr && sw > 0) {
    const spans = []
    for (const w of widgets) {
      const r = readNodeRect(w.el)
      if (!r || r.width <= 1 || r.height <= 1) continue
      const l = Math.max(0, r.left - cr.left)
      const u = Math.min(sw, r.right - cr.left)
      if (u > l + 1) spans.push([Math.max(0, l - 6), Math.min(sw, u + 8)])
    }
    if (spans.length > 0) {
      spans.sort((a, b) => a[0] - b[0])
      let b0 = 0
      let b1 = 0
      let bw = 0
      let cur = 0
      for (const [l, u] of spans) {
        if (l - cur > bw) { b0 = cur; b1 = l; bw = l - cur }
        if (u > cur) cur = u
      }
      if (sw - cur > bw) { b0 = cur; b1 = sw; bw = sw - cur }
      if (bw < 104) return { leftReserveWidth: 0, rightReserveWidth: 0, shouldPeek: true }
      return {
        leftReserveWidth: Math.round(b0),
        rightReserveWidth: Math.round(sw - b1),
        shouldPeek: false,
      }
    }
  }

  // Headless / JSDOM fallback when layout rects are 0x0
  let leftReserveWidth = 0
  let rightReserveWidth = 0
  for (const w of widgets) {
    const ow = Math.round(Number(w.el.offsetWidth) || 0)
    if (w.side === 'left') {
      if (ow > 0) {
        leftReserveWidth = Math.max(leftReserveWidth, 10 + ow + 8)
      } else {
        const hasUndo = Boolean(w.el.querySelector?.('.op-pe-undo:not([hidden])'))
        leftReserveWidth = Math.max(leftReserveWidth, hasUndo ? 152 : 86)
      }
    } else if (w.side === 'right') {
      rightReserveWidth = Math.max(rightReserveWidth, ow > 0 ? ow + 12 : 68)
    }
  }
  return { leftReserveWidth, rightReserveWidth, shouldPeek: false }
}

function rectsOverlap(a, b, pad = 6) {
  return (
    b.right > a.left - pad &&
    b.left < a.right + pad &&
    b.bottom > a.top - pad &&
    b.top < a.bottom + pad
  )
}

function estimateStageRect(stageEl, anchorTarget) {
  const sr = readNodeRect(stageEl)
  if (sr) return sr
  const ar = readNodeRect(anchorTarget)
  if (!ar) return null
  const top = ar.top - 75
  return {
    left: ar.left,
    right: ar.right,
    top,
    bottom: ar.top + 9,
    width: ar.width,
    height: 84,
    cx: ar.cx,
    cy: top,
  }
}

/**
 * Evaluate whether floating menus/popovers (`[data-op-mp-enhanced="1"]`, `#dsh-prism-pulse-popover`,
 * composer `[role="listbox"]`, etc.) are open and overlapping the mascot stage.
 */
export function shouldMascotPeekForOverlays(doc, win, stageEl, anchorTarget) {
  const d = doc || (typeof document !== 'undefined' ? document : null)
  if (!d) return { peek: false, vialOpen: false, modelMenuOpen: false }

  const stageRect = estimateStageRect(stageEl, anchorTarget)
  const popEl = typeof d.getElementById === 'function' ? d.getElementById(PULSE_POPOVER_ID) : null
  const vialOpen = Boolean(popEl && isNodeVisible(popEl))

  const overlapsStage = (el, defaultWhenUnmeasured = true) => {
    if (!el || !isNodeVisible(el)) return false
    const pr = readNodeRect(el)
    if (stageRect && pr) return rectsOverlap(stageRect, pr, 8)
    return defaultWhenUnmeasured
  }

  let peek = false
  let modelMenuOpen = false
  let triggerMenuOpen = false

  if (vialOpen && overlapsStage(popEl, true)) {
    peek = true
  }

  const globalFlagOpen = Boolean(win && win.__dshPrismModelMenuOpen)
  const menuCandidates = typeof d.querySelectorAll === 'function'
    ? d.querySelectorAll('[data-op-mp-enhanced="1"], [data-model-menu], [role="menu"][data-state="open"]')
    : []
  let sawVisibleMenu = false
  for (let i = 0; i < menuCandidates.length; i += 1) {
    const m = menuCandidates[i]
    if (!isNodeVisible(m) || m.getAttribute?.('data-state') === 'closed') continue
    sawVisibleMenu = true
    if (overlapsStage(m, true)) {
      modelMenuOpen = true
      peek = true
    }
  }
  if (!sawVisibleMenu && globalFlagOpen) {
    modelMenuOpen = true
    peek = true
  }

  const anchorSidePanel = anchorTarget?.closest?.('[data-sidebar-right-panel], [data-dockkit-float]') || null
  const listboxes = typeof d.querySelectorAll === 'function'
    ? d.querySelectorAll('[data-trigger-menu], [data-composer-overlay] [role="listbox"], [role="listbox"], [data-testid="slash-command-menu"], .op-pe-menu:not([hidden]), .wcu-composer-menu')
    : []
  for (let i = 0; i < listboxes.length; i += 1) {
    const lb = listboxes[i]
    if (!isNodeVisible(lb)) continue
    // Ignore unrelated listboxes inside dialogs or foreign sidebars when unmeasured,
    // while allowing a perched subagent/sidebar composer's own autocomplete listbox to peek.
    const lbSidePanel = lb.closest?.('[data-sidebar-right-panel], [data-dockkit-float]') || null
    const inForeignScope = Boolean(
      lb.closest?.('[role="dialog"], #dsh-prism-studio-host') ||
      (lbSidePanel && lbSidePanel !== anchorSidePanel) ||
      (!anchorSidePanel && lb.closest?.('aside'))
    )
    if (inForeignScope && !stageRect) continue
    if (overlapsStage(lb, !inForeignScope)) {
      peek = true
      if (lb.hasAttribute?.('data-trigger-menu') || lb.closest?.('[data-trigger-menu]')) {
        triggerMenuOpen = true
      }
      if (triggerMenuOpen) break
    }
  }

  if (d.documentElement?.getAttribute?.('data-ag-pp-open') === '1') {
    peek = true
  }

  return { peek, vialOpen, modelMenuOpen, triggerMenuOpen }
}

export function createPixelMascotsController(store, hostCtx = null, options = {}) {
  if (typeof document === 'undefined' || !document.body) {
    return {
      isDshPetPresent: () => false,
      setRimLight() {},
      notify() {},
      triggerDemo() {},
      poke() {},
      feed() { return false },
      setHabitatPreview() { return 'auto' },
      openCodex() { return false },
      openTavern() { return false },
      closeTavern() {},
      isTavernOpen: () => false,
      getBondSummary: () => ({ lv: 1, done: 0, total: 18 }),
      getDebugState: () => null,
      dispose() {},
    }
  }

  const nowFn = typeof options.now === 'function' ? options.now : () => Date.now()
  let stageEl = null
  let anchorEl = null
  let anchorSeatEl = null
  let focusedCard = null
  let lastMainSessionId = null
  let rigApi = null
  let rigMod = null
  let hopMod = null
  let winterMod = null
  let bondMod = null
  let codexUiMod = null
  let codexDialog = null
  let tavernPanelMod = null
  let tavernSession = null
  let codexThemeObs = null
  const stopCodexThemeObs = () => {
    if (codexThemeObs) {
      try { codexThemeObs.disconnect() } catch { /* ignore */ }
      codexThemeObs = null
    }
  }
  const closeCodex = () => {
    const dlg = codexDialog
    codexDialog = null
    stopCodexThemeObs()
    try { dlg?.dispose?.() } catch { /* already detached */ }
    if (destroyed || !isEnabled()) syncMirroredRootAttrs(false, false)
  }
  const removeTavernStyle = () => {
    try { document.getElementById(TAVERN_STYLE_ID)?.remove?.() } catch { /* ignore */ }
  }
  const closeTavern = () => {
    const sess = tavernSession
    tavernSession = null
    if (sess) {
      try { sess.dispose() } catch { /* ignore */ }
    }
    removeTavernStyle()
  }
  const ensureTavernModules = () => {
    const g = typeof globalThis !== 'undefined' ? globalThis : window
    try { initMascotTavernAtlas(g) } catch { /* optional WebP atlas */ }
    try { initMascotTavernWebGL(g) } catch { /* optional WebGL2 stage */ }
    if (!tavernPanelMod) {
      try { tavernPanelMod = initMascotTavernStage(g) } catch { tavernPanelMod = null }
    }
    return Boolean(tavernPanelMod && typeof tavernPanelMod.openStage === 'function')
  }
  let pollTimer = 0
  let domObs = null
  let htmlTodoModeObs = null
  let roofResizeObs = null
  let observedRoofEl = null
  let domSyncTimer = 0
  const disconnectRoofResizeObs = () => {
    if (roofResizeObs) {
      try { roofResizeObs.disconnect() } catch { /* ignore */ }
      roofResizeObs = null
    }
    observedRoofEl = null
  }
  const syncRoofResizeObs = (roofTarget) => {
    if (!roofTarget || destroyed || !isEnabled()) {
      disconnectRoofResizeObs()
      return
    }
    if (observedRoofEl === roofTarget && roofResizeObs) return
    disconnectRoofResizeObs()
    if (typeof ResizeObserver !== 'function') return
    try {
      observedRoofEl = roofTarget
      roofResizeObs = new ResizeObserver(() => {
        if (destroyed || isDocBgHidden() || !isEnabled()) return
        const nextH = Math.round(Number(roofTarget.offsetHeight) || Number(readNodeRect(roofTarget)?.height) || 0)
        if (nextH !== lastQueuedRoofH) {
          clearDomSync()
          syncStage()
        }
      })
      roofResizeObs.observe(roofTarget)
    } catch {
      disconnectRoofResizeObs()
    }
  }
  const isDocBgHidden = () => Boolean(document.hidden && document.visibilityState !== 'prerender')
  const scheduleDomSync = () => {
    if (destroyed || domSyncTimer || isDocBgHidden() || blurred || !isEnabled()) return
    domSyncTimer = setTimeout(() => {
      domSyncTimer = 0
      if (!destroyed && !isDocBgHidden() && !blurred && isEnabled()) syncStage()
    }, 180)
  }
  const clearDomSync = () => {
    if (domSyncTimer) { clearTimeout(domSyncTimer); domSyncTimer = 0 }
  }
  let destroyed = false
  let blurred = false
  let wasRunning = false
  let runStartedAt = 0
  let runSessionKey = ''
  let wasVialOpen = false
  let wasVialHigh = false
  let vialHighSessionKey = ''
  let lastCamp = null
  let lastModelSig = ''
  let lastModelCtx = ''
  let lastOrchestrator = null
  let lastEffortTier = null
  let lastHostSleep = false
  let lastSlashCmd = ''
  let lastSlashAt = 0
  let lastCopyAt = 0
  let lastActivityAt = 0
  let lastRoofKind = ''
  let lastQueuedRoofH = 0
  let lastAttachRoofH = null
  let lastCardRef = null
  let lastCardLogicalKey = ''
  let lastAnchorRect = null
  let trackedFilesSessionKey = ''
  const seenChangedFileNodes = new WeakSet()
  let ownsAgPrismBridge = false

  const syncAgPrismBridge = (active) => {
    if (typeof window === 'undefined') return
    if (active) {
      if (!window.__agPrism) {
        ownsAgPrismBridge = true
        window.__agPrism = {
          getState: () => {
            const c = store.get()
            const enabledNow = isEnabled()
            const spec = enabledNow ? toUpstreamMascotSpec(c?.mascot) : 'off'
            return { cfg: { mascot: spec, features: { mascot: enabledNow && spec !== 'off' } } }
          },
        }
      }
    } else if (ownsAgPrismBridge) {
      ownsAgPrismBridge = false
      try { delete window.__agPrism } catch { window.__agPrism = undefined }
    }
  }

  const ensureUpstreamModules = () => {
    const g = typeof globalThis !== 'undefined' ? globalThis : window
    if (!winterMod) {
      try { winterMod = initMascotWinterDecor(g) } catch { winterMod = null }
    }
    if (!hopMod) {
      try { hopMod = initMascotHopTransition(g) } catch { hopMod = null }
    }
    if (!rigMod) {
      try { rigMod = initDualMascotRig(g) } catch { rigMod = null }
    }
    if (!bondMod) {
      try { initMascotBondI18n(g) } catch { /* ignore */ }
      try { bondMod = initMascotBondCore(g) } catch { bondMod = null }
    }
    if (!codexUiMod) {
      try { initMascotCodexTheme(g) } catch { /* ignore */ }
      try { codexUiMod = initMascotCodexUi(g) } catch { codexUiMod = null }
    }
    return Boolean(rigMod && typeof rigMod.mountDualMascotStage === 'function')
  }

  const reducedMotion = () => {
    try {
      return Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch { return false }
  }

  const isDshPetPresent = () => detectDshPetService(hostCtx)
  const batterySaverActive = () => document.documentElement?.getAttribute('data-dsh-prism-battery-saver') === '1'

  const isEnabled = () => {
    const cfg = store.get()
    if (!cfg || !cfg.enabled || cfg.mascot === 'off' || batterySaverActive()) return false
    if (cfg.conflictMode === 'host-first' && isDshPetPresent()) return false
    return toUpstreamMascotSpec(cfg.mascot) !== 'off'
  }

  const isRippleActive = () => {
    const cfg = store.get()
    if (!cfg || !cfg.enabled || batterySaverActive() || reducedMotion()) return false
    if (cfg.motionLevel === 'off' || !cfg.rippleMode || cfg.rippleMode === 'off') return false
    if (cfg.ambientIntensity === 0 || cfg.ambientIntensity === '0') return false
    if (document.documentElement?.getAttribute('data-dsh-prism-wallpaper') === 'on') return false
    return true
  }

  const resolveActiveSessionId = () => {
    const navSid = prismSessionId(hostCtx)
    if (navSid !== null && navSid !== undefined && String(navSid).trim() !== '') {
      return String(navSid).trim()
    }
    try {
      const sessSvc = typeof hostCtx?.get === 'function' ? hostCtx.get('sessions') : hostCtx?.sessions
      const activeId = sessSvc?.active?.getSnapshot?.() ?? sessSvc?.currentId ?? null
      if (activeId !== null && activeId !== undefined && String(activeId).trim() !== '') {
        return String(activeId).trim()
      }
    } catch { /* ignore */ }
    return null
  }

  const readCardSessionTag = (node) => {
    if (!node) return ''
    try {
      const direct = node.getAttribute?.('data-composer-session') || node.getAttribute?.('data-conversation-session')
      if (direct) return String(direct).trim()
      const owner = node.closest?.('[data-composer-session], [data-conversation-session], [data-session-id], [data-op-session-id]')
      if (!owner) return ''
      return String(
        owner.getAttribute?.('data-composer-session') ||
        owner.getAttribute?.('data-conversation-session') ||
        owner.getAttribute?.('data-session-id') ||
        owner.getAttribute?.('data-op-session-id') ||
        ''
      ).trim()
    } catch {
      return ''
    }
  }

  const isSecondaryComposerCard = (card) => {
    if (!card) return false
    return Boolean(
      card.closest?.('[data-conversation-variant="embedded"], [data-sidebar-chat], [data-sidechat], [data-dockkit-pane], [data-dockkit-float]') ||
      hopMod?.isSidePanelElement?.(card)
    )
  }

  const isComposerCardVisible = (c) => {
    if (!c || !c.isConnected || c.hidden || c.style?.display === 'none' || c.style?.visibility === 'hidden') return false
    if (c.closest?.('[hidden], [inert], [aria-hidden="true"], [role="dialog"], [data-content-phase="settling"], [data-phase="settling"]')) return false
    // DSH right sidebar keeps docked panes mounted off-screen (`visibility: hidden`) when collapsed
    // (missing, `0` or `false` open flag). Floating panes stay visible.
    const rightPanel = c.closest?.('[data-sidebar-right-panel]')
    if (rightPanel && !c.closest?.('[data-dockkit-float]')) {
      const open = rightPanel.getAttribute('data-sidebar-right-open')
      if (open === null || open === '0' || open === 'false') return false
    }
    if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
      try {
        const cs = window.getComputedStyle(c)
        if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false
        const dockHost = c.closest?.('[data-dockkit-host="dock"]')
        if (dockHost) {
          const dcs = window.getComputedStyle(dockHost)
          if (dcs && (dcs.display === 'none' || dcs.visibility === 'hidden')) return false
        }
      } catch { /* ignore */ }
    }
    return true
  }

  const belongsToActiveRightSidebar = (c, sid) => {
    if (!sid) return true
    const srSession = c.closest?.('[data-sidebar-right-session]')
    if (!srSession) return true
    const ownerSid = String(srSession.getAttribute?.('data-sidebar-right-session') || '').trim()
    return !ownerSid || ownerSid === sid
  }

  const cardLogicalKeyOf = (card, sid) => {
    if (!card) return ''
    const suffix = isSecondaryComposerCard(card) ? ':embedded' : ''
    if (card.closest?.('[data-phase="hero"], [data-content-phase="hero"]')) return `hero${suffix}`
    const tag = readCardSessionTag(card)
    if (tag) return `session:${tag}${suffix}`
    return sid ? `session:${sid}${suffix}` : `default${suffix}`
  }

  const listPrimaryComposerCards = (sid) => {
    const out = []
    try {
      const cards = document.querySelectorAll('[data-composer-card]')
      for (let i = 0; i < cards.length; i += 1) {
        const c = cards[i]
        if (!isComposerCardVisible(c)) continue
        if (isSecondaryComposerCard(c)) continue
        if (sid) {
          if (!prismOwnsNode(c, sid)) continue
          const tagged = readCardSessionTag(c)
          if (tagged && tagged !== sid) continue
        }
        out.push(c)
      }
    } catch { /* ignore */ }
    return out
  }

  const listSecondaryComposerCards = (sid) => {
    const out = []
    try {
      const cards = document.querySelectorAll('[data-composer-card]')
      for (let i = 0; i < cards.length; i += 1) {
        const c = cards[i]
        if (!isComposerCardVisible(c)) continue
        if (!isSecondaryComposerCard(c)) continue
        if (!belongsToActiveRightSidebar(c, sid)) continue
        out.push(c)
      }
    } catch { /* ignore */ }
    return out
  }

  const listEligibleComposerCards = (sid) => {
    const primary = listPrimaryComposerCards(sid)
    const secondary = listSecondaryComposerCards(sid)
    return secondary.length ? [...primary, ...secondary] : primary
  }

  const findComposerCard = (sid = resolveActiveSessionId()) => {
    if (sid && lastMainSessionId && sid !== lastMainSessionId) {
      focusedCard = null
    }
    const primary = listPrimaryComposerCards(sid)
    const secondary = listSecondaryComposerCards(sid)
    let preferredPrimary = primary
    if (sid) {
      const exact = primary.filter((c) => readCardSessionTag(c) === sid)
      if (exact.length > 0) preferredPrimary = exact
    }
    if (focusedCard) {
      if (preferredPrimary.includes(focusedCard) || secondary.includes(focusedCard)) {
        return focusedCard
      }
      focusedCard = null
    }
    const activeCard = document.activeElement?.closest?.('[data-composer-card]') || null
    if (activeCard && (preferredPrimary.includes(activeCard) || secondary.includes(activeCard))) {
      focusedCard = activeCard
      return activeCard
    }
    return preferredPrimary[0] || null
  }

  const syncCodexHostAttrs = () => {
    const html = document.documentElement
    if (!html) return
    syncAgPrismBridge(true)
    const cfg = store.get()
    const isDark = Boolean(document.body?.hasAttribute?.('data-ds-dark-theme'))
    const setAttr = (k, v) => {
      if (v === null || v === undefined || v === '') {
        if (html.hasAttribute(k)) html.removeAttribute(k)
      } else if (html.getAttribute(k) !== String(v)) {
        html.setAttribute(k, String(v))
      }
    }
    setAttr('data-ag-cs-theme', isDark ? 'dark' : 'light')
    setAttr('data-ag-cs-palette', cfg.palette || 'obsidian')
    setAttr('data-ag-cs-light-preset', cfg.lightPreset || 'crystal')
    setAttr('data-ag-cs-accent', cfg.accentTone || 'follow')
    setAttr('data-ag-cs-motion', cfg.motionLevel || 'standard')
  }

  const startCodexThemeObs = () => {
    stopCodexThemeObs()
    if (typeof MutationObserver !== 'function' || !document.body) return
    try {
      codexThemeObs = new MutationObserver(() => {
        if (destroyed || !codexDialog) return
        syncCodexHostAttrs()
      })
      codexThemeObs.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-ds-dark-theme'],
      })
    } catch { codexThemeObs = null }
  }

  const syncMirroredRootAttrs = (active, modelMenuOpen = false) => {
    const html = document.documentElement
    if (!html) return
    if (!active) {
      if (!destroyed && codexDialog) {
        html.removeAttribute('data-ag-cs-win-blur')
        html.removeAttribute('data-ag-cs-model-menu')
        html.removeAttribute(HAS_CRAB_ATTR)
        syncCodexHostAttrs()
        return
      }
      for (const a of MIRRORED_HTML_ATTRS) html.removeAttribute(a)
      syncAgPrismBridge(false)
      return
    }
    syncCodexHostAttrs()
    const setAttr = (k, v) => {
      if (v === null || v === undefined || v === '') {
        if (html.hasAttribute(k)) html.removeAttribute(k)
      } else if (html.getAttribute(k) !== String(v)) {
        html.setAttribute(k, String(v))
      }
    }
    setAttr('data-ag-cs-win-blur', blurred || document.hidden ? '1' : null)
    setAttr('data-ag-cs-model-menu', modelMenuOpen ? '1' : null)
    setAttr(HAS_CRAB_ATTR, '1')
  }

  const resolveConversationScope = (card) => {
    return card?.closest?.('[data-conversation-content]') || document
  }

  const probeLiveSession = (card, sid) => {
    let running = false
    let hasError = false
    let contextRatio = 0
    const cfg = store.get()
    const scope = resolveConversationScope(card)

    try {
      const sessSvc = typeof hostCtx?.get === 'function' ? hostCtx.get('sessions') : hostCtx?.sessions
      const snap = sessSvc?.list?.getSnapshot?.()
      const activeId = sid || sessSvc?.active?.getSnapshot?.() || sessSvc?.currentId || null
      const activeRow = snap?.byId && activeId ? snap.byId[activeId] : null
      if (activeRow?.running) running = true

      let cp = activeRow?.projectionValues?.contextPressure || activeRow?.projections?.contextPressure || null
      try {
        const binding = activeId && sessSvc && typeof sessSvc.binding === 'function' ? sessSvc.binding(activeId) : null
        const liveCp = binding?.session?.projections?.faceOf?.('contextPressure')?.getSnapshot?.()
        if (liveCp && typeof liveCp === 'object') cp = liveCp
      } catch { /* ignore */ }
      if (cp && typeof cp === 'object') {
        const used = Number(cp.projectedTokens ?? cp.pressureTokens)
        const winTokens = Number(cp.contextWindow) || (Number(cfg?.vialCeilingK) || 200) * 1000
        if (Number.isFinite(used) && used > 0 && winTokens > 0) {
          contextRatio = Math.max(0, Math.min(1, used / winTokens))
        }
      }
    } catch { /* ignore */ }

    if (!running) {
      try {
        running = Boolean(scope.querySelector?.(
          '[data-chat-running]:not([data-chat-running="0"]):not([data-chat-running="false"]), [data-streaming="true"], [data-streaming="1"], [data-running="true"], [data-dsh-prism-codex-state="running"], button[aria-label*="Stop"], button[aria-label*="停止"], button[aria-label*="取消生成"]'
        ))
      } catch { /* ignore */ }
    }

    try {
      const errNodes = scope.querySelectorAll?.('[data-chat-flow-kind="turn-error"], [data-dsh-prism-codex-state="error"], [role="alert"][data-error="true"]') || []
      if (errNodes.length > 0) {
        const lastErr = errNodes[errNodes.length - 1]
        const allSteps = scope.querySelectorAll?.('[data-dsh-prism-codex-flow="1"]') || []
        hasError = allSteps.length === 0 || allSteps[allSteps.length - 1] === lastErr
      }
    } catch { /* ignore */ }

    if (contextRatio <= 0) {
      try {
        const guardBanner = document.getElementById('dsh-prism-context-guard')
        if (guardBanner && isNodeVisible(guardBanner)) {
          contextRatio = Math.max(0.85, (Number(cfg?.contextGuardThreshold) || 85) / 100)
        } else if (card) {
          const dock = card.parentElement?.querySelector?.('[data-composer-dock]') || null
          const txt = String(dock?.textContent || '').replace(/(?:缓存(?:命中)?\s*|cache(?:\s*hit)?[^0-9]{0,8})\d+(?:\.\d+)?\s*%/gi, '')
          const m = /(\d+(?:\.\d+)?)\s*%/.exec(txt)
          if (m) contextRatio = Math.max(0, Math.min(1, parseFloat(m[1]) / 100))
        }
      } catch { /* ignore */ }
    }

    return { running, hasError, contextRatio }
  }

  const scanChangedFilesForSession = (card, sid, sessionKey, isInitialMount) => {
    const scope = resolveConversationScope(card)
    if (!scope || typeof scope.querySelectorAll !== 'function') return false
    const sessionSwitched = trackedFilesSessionKey !== sessionKey
    trackedFilesSessionKey = sessionKey
    const cardIsEmbedded = isSecondaryComposerCard(card)
    let sawNew = false
    try {
      const nodes = scope.querySelectorAll('[data-changed-files]')
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i]
        if (!n) continue
        if (!cardIsEmbedded && n.closest?.('[data-conversation-variant="embedded"]')) continue
        if (sid && !cardIsEmbedded) {
          if (!prismOwnsNode(n, sid)) continue
          const tag = readCardSessionTag(n)
          if (tag && tag !== sid) continue
        }
        if (!seenChangedFileNodes.has(n)) {
          seenChangedFileNodes.add(n)
          if (!isInitialMount && !sessionSwitched) sawNew = true
        }
      }
    } catch { /* ignore */ }
    return sawNew
  }

  const clearPoll = () => {
    if (pollTimer) { clearTimeout(pollTimer); pollTimer = 0 }
  }

  const unmountStage = () => {
    clearPoll()
    if (domObs) { try { domObs.disconnect() } catch { /* ignore */ } domObs = null }
    if (htmlTodoModeObs) { try { htmlTodoModeObs.disconnect() } catch { /* ignore */ } htmlTodoModeObs = null }
    disconnectRoofResizeObs()
    clearDomSync()
    if (stageEl) {
      try { hopMod?.cancelForStage?.(stageEl) } catch { /* ignore */ }
    }
    if (rigApi) {
      try { rigApi.dispose() } catch { /* ignore */ }
      rigApi = null
    }
    if (stageEl && stageEl.parentNode) {
      stageEl.parentNode.removeChild(stageEl)
    }
    if (anchorEl) {
      try { anchorEl.removeAttribute(ANCHOR_ATTR) } catch { /* ignore */ }
      anchorEl = null
    }
    if (anchorSeatEl) {
      try { anchorSeatEl.removeAttribute(SEAT_ATTR) } catch { /* ignore */ }
      anchorSeatEl = null
    }
    stageEl = null
    focusedCard = null
    lastMainSessionId = null
    wasRunning = false
    runStartedAt = 0
    runSessionKey = ''
    wasVialOpen = false
    wasVialHigh = false
    vialHighSessionKey = ''
    lastCamp = null
    lastModelSig = ''
    lastModelCtx = ''
    lastOrchestrator = null
    lastEffortTier = null
    lastHostSleep = false
    lastRoofKind = ''
    lastQueuedRoofH = 0
    lastAttachRoofH = null
    lastCardRef = null
    lastCardLogicalKey = ''
    lastAnchorRect = null
    trackedFilesSessionKey = ''
    syncMirroredRootAttrs(false, false)
  }

  const canMountRealCanvas = () => {
    try {
      const probe = document.createElement('canvas')
      if (!probe || typeof probe.getContext !== 'function') return false
      if (/jsdom/i.test(window?.navigator?.userAgent || '') && Function.prototype.toString.call(probe.getContext).includes('esValue[implSymbol]')) return false
      return Boolean(probe.getContext('2d'))
    } catch {
      return false
    }
  }

  const sameComposerSeat = (a, b) => {
    if (!a || !b) return false
    if (a === b) return true
    const seatA = a.closest?.('[data-composer-seat]')
    const seatB = b.closest?.('[data-composer-seat]')
    if (seatA && seatB) return seatA === seatB
    const pA = a.parentElement
    const pB = b.parentElement
    return Boolean(pA && pB && pA !== document.body && pA === pB)
  }

  const buildRigState = (card, anchorTarget, sid) => {
    const cfg = store.get()
    const spec = toUpstreamMascotSpec(cfg.mascot)
    const { running, hasError, contextRatio } = probeLiveSession(card, sid)
    const modelSignals = detectSessionModelSignals(card, hostCtx, sid, document)
    const reserve = measureRoofReserveWidths(card, anchorTarget)
    const overlayState = shouldMascotPeekForOverlays(document, window, stageEl, anchorTarget)
    const shouldPeek = Boolean(overlayState.peek || reserve.shouldPeek)
    const isReduced = reducedMotion() || cfg.motionLevel === 'off'
    const winterNow = resolveMascotWinter(cfg, document)
    const streamTier = modelSignals.isHighTier || modelSignals.orchestrator ? 3 : 2
    return {
      rigState: {
        camp: modelSignals.camp,
        mascot: spec,
        streaming: running,
        streamTier,
        hasError,
        yieldMode: shouldPeek ? 'peek' : 'none',
        leapOffsetY: 0,
        popoverRightWidth: 0,
        leftReserveWidth: reserve.leftReserveWidth,
        rightReserveWidth: reserve.rightReserveWidth,
        miniPileEnabled: /minis$|\+m$/.test(spec),
        orchestrator: modelSignals.orchestrator,
        reducedMotion: isReduced,
        winter: winterNow,
      },
      modelSignals,
      overlayState,
      contextRatio,
    }
  }

  const isOwnMascotMutation = (rec) => {
    const checkNode = (n) => {
      if (!n) return true
      const el = n.nodeType === 1 ? n : n.parentElement
      if (!el) return false
      if (el.id === MASCOT_STAGE_ID || el.id === 'ag-prism-mascot-hop-style' || el.id === 'ag-prism-habitat-light-css') return true
      return Boolean(el.closest?.(`#${MASCOT_STAGE_ID}, [data-ag-mascot-codex-modal="1"]`))
    }
    if (rec.type === 'attributes') return checkNode(rec.target)
    if (checkNode(rec.target)) return true
    const added = rec.addedNodes
    const removed = rec.removedNodes
    const aLen = added ? added.length : 0
    const rLen = removed ? removed.length : 0
    if (aLen === 0 && rLen === 0) return false
    for (let i = 0; i < aLen; i += 1) {
      if (!checkNode(added[i])) return false
    }
    for (let i = 0; i < rLen; i += 1) {
      if (!checkNode(removed[i])) return false
    }
    return true
  }

  const syncStage = () => {
    if (destroyed) return
    if (!isEnabled()) {
      unmountStage()
      return
    }
    ensureUpstreamModules()
    const cfg = store.get()
    const sid = resolveActiveSessionId()
    const card = findComposerCard(sid)
    if (sid) lastMainSessionId = sid
    const activeCardSid = readCardSessionTag(card) || sid
    const roofInfo = card ? findQueuedRoofAnchor(card) : { anchor: null, height: 0, attachHeight: 0 }
    const queuedCrabAnchor = roofInfo.anchor
    const roofH = roofInfo.height
    const attachH = roofInfo.attachHeight
    const targetHost = queuedCrabAnchor || card || document.body
    const nextAnchorKind = queuedCrabAnchor ? 'queued' : (card ? 'composer' : 'fallback')
    const nextCardLogicalKey = cardLogicalKeyOf(card, sid)
    const isInitialMount = !stageEl

    // The rig owns canvases and listeners on this exact node. Move it together
    // with its children when DSH replaces or switches the composer card.
    if (!stageEl) {
      const existing = document.getElementById(MASCOT_STAGE_ID)
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
      stageEl = document.createElement('div')
      stageEl.id = MASCOT_STAGE_ID
      stageEl.className = 'ag-cs-crab ag-cs-dual-stage'
      stageEl.setAttribute('data-mascot-stage', 'true')
      stageEl.setAttribute('aria-label', createTranslator(cfg.language).t('mascotStage'))
    }

    const prevParent = stageEl.parentElement || stageEl.parentNode || null
    const prevAnchorKind = (prevParent && prevParent.getAttribute?.(ANCHOR_ATTR)) || lastRoofKind
    const isReduced = reducedMotion() || cfg.motionLevel === 'off'
    const hopBase = {
      stageEl,
      motionLevel: cfg.motionLevel || 'standard',
      reducedMotion: isReduced,
      doc: document,
      win: window,
    }

    const commitAnchor = () => {
      if (!stageEl || !targetHost || targetHost.isConnected === false) return false
      const curParent = stageEl.parentElement || stageEl.parentNode || null
      if (anchorEl && anchorEl !== targetHost) {
        try { anchorEl.removeAttribute(ANCHOR_ATTR) } catch { /* ignore */ }
      }
      const nextSeat = card ? (targetHost.closest?.('[data-composer-seat]') || card.closest?.('[data-composer-seat]') || null) : null
      if (anchorSeatEl && anchorSeatEl !== nextSeat) {
        try { anchorSeatEl.removeAttribute(SEAT_ATTR) } catch { /* ignore */ }
      }
      anchorEl = card ? targetHost : null
      anchorSeatEl = nextSeat
      if (card) {
        targetHost.setAttribute(ANCHOR_ATTR, nextAnchorKind)
        if (nextSeat) nextSeat.setAttribute(SEAT_ATTR, '1')
        stageEl.removeAttribute('data-op-mascot-fallback')
      } else {
        stageEl.setAttribute('data-op-mascot-fallback', '1')
      }
      if (curParent !== targetHost) {
        targetHost.appendChild(stageEl)
        return true
      }
      return false
    }

    const runVert = (fromAnchor, toAnchor, dir, deltaPx) => {
      hopMod?.runVerticalRoofTransition?.({
        ...hopBase,
        fromAnchor,
        toAnchor,
        direction: dir,
        deltaPx,
        onComplete: () => {
          if (!destroyed && dir === 'gravity-land') {
            try { rigApi?.notify?.('roof-land', {}) } catch { /* ignore */ }
          }
        },
      })
    }

    let reattached = false
    if (!prevParent) {
      reattached = commitAnchor()
    } else if (prevParent !== targetHost) {
      const prevStillVisible = prevParent.isConnected !== false && isComposerCardVisible(prevParent)
      const isVertRoof = Boolean(
        card &&
        ((prevAnchorKind === 'composer' && nextAnchorKind === 'queued' && sameComposerSeat(prevParent, targetHost)) ||
         (prevAnchorKind === 'queued' && nextAnchorKind === 'composer' && (sameComposerSeat(prevParent, targetHost) || prevParent.isConnected === false || prevParent.hidden)))
      )
      if (isVertRoof && !document.hidden && !blurred && typeof hopMod?.runVerticalRoofTransition === 'function') {
        reattached = commitAnchor()
        runVert(prevParent, targetHost, nextAnchorKind === 'queued' ? 'hop-up' : 'gravity-land', roofH > 0 ? roofH : (lastQueuedRoofH || 48))
      } else if (card && !document.hidden && !blurred && prevAnchorKind !== 'fallback' && prevStillVisible && typeof hopMod?.runMascotHopTransition === 'function') {
        const hopRes = hopMod.runMascotHopTransition({
          ...hopBase,
          fromAnchor: prevParent,
          toAnchor: targetHost,
          anchorKind: nextAnchorKind,
          onCommitAnchor: () => {
            if (destroyed || !stageEl || targetHost.isConnected === false) return false
            commitAnchor()
            try { rigApi?.syncPowerState?.() } catch { /* ignore */ }
            return true
          },
        })
        if (!hopRes?.animated) reattached = commitAnchor()
      } else {
        const detachedCrossRoute = Boolean(
          card &&
          prevAnchorKind !== 'fallback' &&
          !prevStillVisible &&
          lastCardLogicalKey &&
          nextCardLogicalKey &&
          lastCardLogicalKey !== nextCardLogicalKey &&
          lastAnchorRect
        )
        const cachedFromRect = lastAnchorRect
        reattached = commitAnchor()
        if (detachedCrossRoute && typeof hopMod?.runPopInTransition === 'function') {
          hopMod.runPopInTransition({
            ...hopBase,
            fromRect: cachedFromRect,
            toAnchor: targetHost,
          })
        }
      }
    } else {
      const ts = hopMod?.getTransitionState?.()
      if (ts?.active && ts.phase !== 'hop-up' && ts.phase !== 'gravity-land' && typeof hopMod?.runMascotHopTransition === 'function') {
        hopMod.runMascotHopTransition({ ...hopBase, fromAnchor: prevParent, toAnchor: targetHost })
      }
      reattached = commitAnchor()
      if (nextAnchorKind === 'queued' && roofH > 0 && lastQueuedRoofH > 0 && Math.abs(roofH - lastQueuedRoofH) >= 12) {
        runVert(targetHost, targetHost, roofH > lastQueuedRoofH ? 'hop-up' : 'gravity-land', Math.abs(roofH - lastQueuedRoofH))
      } else if (
        nextAnchorKind === 'composer' &&
        card &&
        lastCardRef === card &&
        lastAttachRoofH !== null &&
        Math.abs(attachH - lastAttachRoofH) >= 12
      ) {
        runVert(targetHost, targetHost, attachH > lastAttachRoofH ? 'hop-up' : 'gravity-land', Math.abs(attachH - lastAttachRoofH))
      }
    }

    if (nextAnchorKind === 'queued' && roofH > 0) lastQueuedRoofH = roofH
    syncRoofResizeObs(nextAnchorKind === 'queued' ? queuedCrabAnchor : null)
    if (card) {
      lastAttachRoofH = attachH
      lastCardRef = card
      lastCardLogicalKey = nextCardLogicalKey
      const measuredRect = readNodeRect(targetHost)
      if (measuredRect) lastAnchorRect = measuredRect
    }
    lastRoofKind = nextAnchorKind

    const { rigState: nextState, modelSignals, overlayState, contextRatio } = buildRigState(card, targetHost, activeCardSid)
    syncMirroredRootAttrs(true, overlayState.modelMenuOpen)

    if (nextState.yieldMode === 'peek') stageEl.setAttribute('data-ag-mascot-peek', '1')
    else stageEl.removeAttribute('data-ag-mascot-peek')

    if (overlayState.triggerMenuOpen) stageEl.setAttribute('data-ag-mascot-trigger-yield', '1')
    else stageEl.removeAttribute('data-ag-mascot-trigger-yield')

    const sawNewChangedFiles = scanChangedFilesForSession(card, activeCardSid, nextCardLogicalKey, isInitialMount)

    // Isolate streaming lifecycle per logical card context (main vs embedded subagent / other session)
    // so switching focus from a streaming main chat to an idle subagent composer never falsely fires streamDone.
    if (runSessionKey !== nextCardLogicalKey) {
      runSessionKey = nextCardLogicalKey
      wasRunning = Boolean(nextState.streaming)
      runStartedAt = nextState.streaming ? nowFn() : 0
    }

    if (!rigApi && canMountRealCanvas()) {
      try {
        rigApi = rigMod.mountDualMascotStage(stageEl, nextState)
        const hab = cfg.mascotHabitat || 'auto'
        if (hab && hab !== 'auto') rigApi?.setHabitatPreview?.(hab)
      } catch {
        rigApi = null
      }
    } else if (rigApi) {
      try {
        const prevCamp = lastCamp
        rigApi.setState(nextState)
        if (reattached) rigApi.syncPowerState?.()

        // 1. Streaming lifecycle (`streamDone` + `aura-complete` for >= 15s long tasks)
        if (!wasRunning && nextState.streaming) {
          runStartedAt = nowFn()
        } else if (wasRunning && !nextState.streaming) {
          const runElapsed = runStartedAt > 0 ? nowFn() - runStartedAt : 0
          runStartedAt = 0
          rigApi.notify('streamDone', { error: nextState.hasError })
          if (!nextState.hasError && runElapsed >= LONG_TASK_AURA_MS) {
            rigApi.notify('aura-complete', {})
          }
        }

        // 2. New `[data-changed-files]` card in active session
        if (sawNewChangedFiles) {
          rigApi.notify('files-changed', {})
        }

        // 3. Context Vial popover opened (`#dsh-prism-pulse-popover`)
        if (overlayState.vialOpen && !wasVialOpen) {
          rigApi.notify('vial-opened', {})
        }

        // 4. High context pressure warning (`>= 85%` or configured guard threshold, 10m cooldown inside rig)
        const warnRatio = Math.min(0.95, Math.max(0.6, (Number(cfg.contextGuardThreshold) || 85) / 100))
        if (vialHighSessionKey !== nextCardLogicalKey) {
          vialHighSessionKey = nextCardLogicalKey
          wasVialHigh = false
        }
        const isVialHigh = contextRatio >= warnRatio
        if (isVialHigh && !wasVialHigh) {
          rigApi.notify('vial-high', { ratio: contextRatio })
        }
        wasVialHigh = isVialHigh

        // 5. Same-session model camp switch, model shift, orchestrator toggle & high/xhigh effort tier
        const sameModelCtx = Boolean(lastModelCtx && lastModelCtx === nextCardLogicalKey)
        if (sameModelCtx) {
          if (prevCamp && nextState.camp !== prevCamp) {
            rigApi.notify('campSwitch', { camp: nextState.camp, prevCamp })
            rigApi.notify('model-shift', { camp: nextState.camp, model: modelSignals.modelSig })
          } else if (lastModelSig && modelSignals.modelSig !== lastModelSig) {
            rigApi.notify('model-shift', { camp: nextState.camp, model: modelSignals.modelSig })
          }
          if (lastOrchestrator !== null && lastOrchestrator !== nextState.orchestrator) {
            rigApi.notify('orchestrator', { on: nextState.orchestrator })
          }
          if (lastEffortTier !== null && lastEffortTier !== modelSignals.tier && modelSignals.isHighTier) {
            rigApi.notify('effort-tier', { tier: modelSignals.tier })
          }
        }

        // 6. Host chat sleep mode sync
        const chatSleep = document.documentElement?.getAttribute?.('data-ag-prism-mode') === 'chat'
        if (chatSleep !== lastHostSleep) {
          lastHostSleep = chatSleep
          rigApi.notify('host-sleep', { sleep: chatSleep })
        }
      } catch { /* ignore */ }
    }

    if (nextState.streaming && !wasRunning && runStartedAt === 0) {
      runStartedAt = nowFn()
    } else if (!nextState.streaming) {
      runStartedAt = 0
    }
    wasRunning = nextState.streaming
    wasVialOpen = overlayState.vialOpen
    lastCamp = nextState.camp
    lastModelSig = modelSignals.modelSig
    lastModelCtx = nextCardLogicalKey
    lastOrchestrator = nextState.orchestrator
    lastEffortTier = modelSignals.tier

    if (!domObs && typeof MutationObserver === 'function' && document.body) {
      try {
        domObs = new MutationObserver((records) => {
          if (destroyed || isDocBgHidden() || !isEnabled()) return
          if (Array.isArray(records) && records.length > 0 && records.every(isOwnMascotMutation)) return
          // Synchronously react to structural panel/phase attribute flips, composer-roof/overlay changes,
          // and popover/status cards without waking on streaming text chunks.
          const URGENT_MASCOT_SEL = `#${PULSE_POPOVER_ID}, [data-testid="todo-panel"], [data-trigger-menu], [data-composer-overlay], [data-composer-seat], [data-composer-card], [data-changed-files], [data-chat-running], [data-model-menu], [data-op-mp-enhanced], [role="listbox"], [data-testid="slash-command-menu"], .op-pe-menu, .wcu-composer-menu`
          const PROSE_ONLY_TAGS = new Set([
            'P', 'LI', 'UL', 'OL', 'SPAN', 'CODE', 'STRONG', 'EM', 'B', 'I', 'A', 'BR',
            'PRE', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
            'BLOCKQUOTE', 'HR', 'SMALL', 'DEL', 'SUB', 'SUP',
          ])
          const isUrgentMascotNode = (n, inTranscript) => {
            if (!n || n.nodeType !== 1) return false
            if (inTranscript && PROSE_ONLY_TAGS.has(n.tagName)) return false
            if (
              n.id === PULSE_POPOVER_ID ||
              n.getAttribute?.('data-testid') === 'todo-panel' ||
              n.hasAttribute?.('data-trigger-menu') ||
              n.hasAttribute?.('data-composer-overlay') ||
              n.hasAttribute?.('data-composer-seat') ||
              n.hasAttribute?.('data-composer-card') ||
              n.hasAttribute?.('data-changed-files') ||
              n.hasAttribute?.('data-chat-running') ||
              n.hasAttribute?.('data-model-menu') ||
              n.hasAttribute?.('data-op-mp-enhanced') ||
              n.getAttribute?.('role') === 'listbox' ||
              n.getAttribute?.('data-testid') === 'slash-command-menu' ||
              n.classList?.contains?.('op-pe-menu') ||
              n.classList?.contains?.('wcu-composer-menu')
            ) return true
            return n.childElementCount > 0 && Boolean(n.querySelector?.(URGENT_MASCOT_SEL))
          }
          let urgentSync = false
          let sawRelevant = false
          if (Array.isArray(records)) {
            for (let i = 0; i < records.length; i += 1) {
              const rec = records[i]
              if (rec?.type === 'attributes') {
                urgentSync = true
                break
              }
              const t = rec?.target
              if (t && t.nodeType === 1 && (
                t.hasAttribute?.('data-composer-seat') ||
                t.hasAttribute?.('data-composer-overlay') ||
                t.hasAttribute?.('data-trigger-menu') ||
                t.closest?.('[data-composer-seat], [data-composer-overlay]')
              )) {
                urgentSync = true
                break
              }
              const inTranscript = Boolean(
                t && t.nodeType === 1
                && t.closest?.('[data-conversation-scroll]')
                && !t.closest?.('[data-composer-seat], [data-composer-card], [data-composer-overlay]')
              )
              // Ignore elapsed-clock ticks inside an already-mounted `[data-chat-running]` bar
              if (inTranscript && t.closest?.('[data-chat-running]')) continue
              const added = rec?.addedNodes
              if (added && added.length) {
                for (let j = 0; j < added.length; j += 1) {
                  if (isUrgentMascotNode(added[j], inTranscript)) {
                    urgentSync = true
                    break
                  }
                }
                if (urgentSync) break
              }
              const removed = rec?.removedNodes
              if (removed && removed.length) {
                for (let j = 0; j < removed.length; j += 1) {
                  if (isUrgentMascotNode(removed[j], inTranscript)) {
                    urgentSync = true
                    break
                  }
                }
                if (urgentSync) break
              }
              if (!inTranscript) sawRelevant = true
            }
          }
          if (urgentSync || !stageEl || !stageEl.isConnected || !stageEl.parentNode?.isConnected) {
            clearDomSync()
            syncStage()
            return
          }
          if (sawRelevant && !blurred) scheduleDomSync()
        })
        domObs.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-sidebar-right-open', 'hidden', 'data-content-phase'],
        })
      } catch { domObs = null }
    }

    if (!htmlTodoModeObs && typeof MutationObserver === 'function' && document.documentElement) {
      try {
        htmlTodoModeObs = new MutationObserver(() => {
          if (destroyed || isDocBgHidden() || !isEnabled()) return
          clearDomSync()
          syncStage()
        })
        htmlTodoModeObs.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-dsh-prism-todo-mode'],
        })
      } catch { htmlTodoModeObs = null }
    }

    schedulePoll()
  }

  function renderAndPlan() {
    pollTimer = 0
    if (destroyed || isDocBgHidden() || blurred || !isEnabled()) return
    syncStage()
  }

  const schedulePoll = () => {
    clearPoll()
    if (destroyed || isDocBgHidden() || blurred || !isEnabled()) return
    pollTimer = setTimeout(renderAndPlan, 1200)
  }

  const readComposerEditorText = (card) => {
    if (!card) return ''
    const ed = card.querySelector?.('[data-composer-input], textarea, [contenteditable="true"], input')
    if (!ed) return ''
    if (typeof ed.value === 'string') return ed.value
    return String(ed.innerText ?? ed.textContent ?? '')
  }

  const dispatchComposerSubmit = (card, explicitText = null) => {
    if (destroyed || !isEnabled() || !rigApi) return
    const rawTxt = String(explicitText !== null ? explicitText : readComposerEditorText(card)).trim()
    const slashCmd = normalizeMascotSlashCmd(rawTxt)
    if (slashCmd) {
      const now = nowFn()
      if (slashCmd !== lastSlashCmd || now - lastSlashAt >= 800) {
        lastSlashCmd = slashCmd
        lastSlashAt = now
        try { rigApi.notify('slash-cmd', { cmd: slashCmd }) } catch { /* ignore */ }
      }
      return
    }
    try { rigApi.notify('send', {}) } catch { /* ignore */ }
  }

  const resolveCardForInteractionTarget = (target) => {
    if (!target || typeof target.closest !== 'function') return null
    const direct = target.closest('[data-composer-card]')
    if (direct) return direct
    const seat = target.closest('[data-composer-seat]')
    if (seat) {
      const inSeat = seat.querySelector?.('[data-composer-card]')
      if (inSeat) return inSeat
    }
    const conv = target.closest('[data-conversation-content]')
    if (conv) {
      const inConv = conv.querySelector?.('[data-composer-card]')
      if (inConv) return inConv
    }
    return null
  }

  const trackActiveComposerFromTarget = (target) => {
    if (destroyed || !target?.closest || !isEnabled()) return
    const card = resolveCardForInteractionTarget(target)
    if (!card) return
    const sid = resolveActiveSessionId()
    const eligible = listEligibleComposerCards(sid)
    if (!eligible.includes(card)) return
    const currentCard = (focusedCard && eligible.includes(focusedCard)) ? focusedCard : lastCardRef
    if (card === currentCard) return
    const decision = hopMod?.shouldTransferMascotFocus
      ? hopMod.shouldTransferMascotFocus({ target, targetCard: card, currentCard, cards: eligible, doc: document })
      : { allow: true, transfer: true }
    if (decision?.allow && decision?.transfer !== false) {
      focusedCard = card
      syncStage()
    }
  }

  const healStaleBlur = (forceClear = false) => {
    if (destroyed || document.hidden || !blurred) return false
    let focused = forceClear
    if (!focused) {
      try { focused = typeof document.hasFocus === 'function' && Boolean(document.hasFocus()) } catch { focused = false }
    }
    if (!focused) return false
    blurred = false
    syncStage()
    try { rigApi?.syncPowerState?.() } catch { /* ignore */ }
    return true
  }

  const onInput = (ev) => {
    if (destroyed || !isEnabled()) return
    healStaleBlur(true)
    const t = ev?.target
    const card = t?.closest?.('[data-composer-card]')
    if (!card || !isComposerCardVisible(card)) return
    trackActiveComposerFromTarget(t)
    if (!rigApi) return
    const activeCard = lastCardRef || focusedCard || anchorEl
    if (activeCard && activeCard !== card) return
    const text = typeof t.value === 'string' ? t.value : String(t.innerText ?? t.textContent ?? '')
    try { rigApi.onUserType(text) } catch { /* ignore */ }
    const slashCmd = normalizeMascotSlashCmd(text)
    if (slashCmd) {
      const now = nowFn()
      if (slashCmd !== lastSlashCmd || now - lastSlashAt > 4000) {
        lastSlashCmd = slashCmd
        lastSlashAt = now
        try { rigApi.notify('slash-cmd', { cmd: slashCmd }) } catch { /* ignore */ }
      }
    }
  }

  const onKeyDown = (ev) => {
    if (destroyed || !isEnabled() || !ev) return
    healStaleBlur(true)
    if (!rigApi) return
    if (ev.key !== 'Enter' || ev.shiftKey || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return
    const t = ev.target
    const card = t?.closest?.('[data-composer-card]')
    if (!card || !isComposerCardVisible(card)) return
    const editable = t.closest?.('[data-composer-input], textarea, [contenteditable="true"], [role="textbox"]')
    if (!editable) return
    // Do not treat autocomplete selection Enter as message submission
    const popup = card.querySelector?.('[data-composer-overlay] [role="listbox"]') || document.querySelector?.('[data-testid="slash-command-menu"]')
    if (popup && isNodeVisible(popup)) return
    const draft = typeof editable.value === 'string' ? editable.value : String(editable.innerText ?? editable.textContent ?? '')
    const hasAttachment = Boolean(card.querySelector?.('[class*="_attachments"] img, [data-attachment]'))
    if (!draft.trim() && !hasAttachment) return
    trackActiveComposerFromTarget(editable)
    dispatchComposerSubmit(card, draft)
  }

  const isSendButtonCandidate = (btn, card) => {
    if (!btn || !card || !card.contains(btn)) return false
    if (btn.disabled || btn.getAttribute?.('aria-disabled') === 'true') return false
    if (btn.closest?.('[data-op-pe-owned="1"], [data-composer-overlay]')) return false
    const label = `${btn.getAttribute?.('aria-label') || ''} ${btn.getAttribute?.('title') || ''} ${btn.getAttribute?.('data-testid') || ''} ${btn.textContent || ''}`.trim()
    if (/stop|cancel|停止|取消|中断/i.test(label)) return false
    if (btn.matches?.('[data-testid="send-button"], [data-testid="input-send-button"], button[type="submit"]')) return true
    if (/\b(?:send|submit)\b|发送|提交/i.test(label)) return true
    const cls = typeof btn.className === 'string' ? btn.className : ''
    if (/_primary\b/.test(cls)) {
      // DSH InputBar primary button renders `<rect>` when acting as Stop, and arrow `<path>` when acting as Send
      if (btn.querySelector?.('svg rect') && !btn.querySelector?.('svg path')) return false
      return true
    }
    return false
  }

  const isCodeCopyButtonCandidate = (btn) => {
    if (!btn || btn.disabled || btn.getAttribute?.('aria-disabled') === 'true') return false
    if (btn.closest?.('#dsh-prism-studio-host, [role="dialog"], [data-composer-card]')) return false
    if (btn.getAttribute?.('data-op-ai') === 'copy-check') return true
    if (btn.hasAttribute?.('data-copy') || btn.hasAttribute?.('data-copy-code')) return true
    const metaLabel = `${btn.getAttribute?.('aria-label') || ''} ${btn.getAttribute?.('title') || ''} ${btn.getAttribute?.('data-testid') || ''} ${btn.getAttribute?.('data-action') || ''}`
    const inInlineCode = Boolean(btn.closest?.('code') && !btn.closest?.('pre'))
    if (inInlineCode) return /copy|复制/i.test(metaLabel)
    const label = `${metaLabel} ${btn.textContent || ''}`
    if (/copy|复制/i.test(label)) {
      if (btn.closest?.('pre, [data-code-block]')) return true
      let cur = btn.parentElement
      for (let depth = 0; cur && cur !== document.body && depth < 4; depth += 1, cur = cur.parentElement) {
        if (cur.querySelector?.('pre, code')) return true
      }
      return false
    }
    if (!btn.closest?.('code') && btn.closest?.('pre')) {
      if (btn.closest?.('[class*="toolbar"], [class*="header"], [class*="banner"], [class*="actions"], [role="toolbar"]')) {
        return true
      }
    }
    return false
  }

  const fireCodeCopied = () => {
    if (destroyed || !isEnabled() || !rigApi) return
    const now = nowFn()
    if (now - lastCopyAt < 350) return
    lastCopyAt = now
    try { rigApi.notify('code-copied', {}) } catch { /* ignore */ }
  }

  const onDocClick = (ev) => {
    if (destroyed || !isEnabled()) return
    healStaleBlur(true)
    const t = ev?.target
    if (!t || typeof t.closest !== 'function') return
    const btn = t.closest('button, [role="button"]')
    if (!btn) return

    const card = btn.closest('[data-composer-card]')
    if (card && isComposerCardVisible(card) && isSendButtonCandidate(btn, card)) {
      trackActiveComposerFromTarget(btn)
      dispatchComposerSubmit(card)
      return
    }

    if (rigApi && isCodeCopyButtonCandidate(btn)) {
      fireCodeCopied()
    }
  }

  const onDocCopy = (ev) => {
    if (destroyed || !isEnabled() || !rigApi) return
    const toEl = (n) => (n && n.nodeType === 1 ? n : n?.parentElement || null)
    const tgtEl = toEl(ev?.target)
    if (tgtEl?.closest?.('pre, code')) {
      fireCodeCopied()
      return
    }
    try {
      const sel = document.getSelection?.()
      if (toEl(sel?.anchorNode)?.closest?.('pre, code') || toEl(sel?.focusNode)?.closest?.('pre, code')) {
        fireCodeCopied()
      }
    } catch { /* ignore */ }
  }

  const onDocPointerDown = (ev) => {
    if (destroyed || !isEnabled() || document.hidden) return
    healStaleBlur(true)
    const t = ev?.target
    if (t && typeof t.closest === 'function') {
      trackActiveComposerFromTarget(t)
    }
    if (!rigApi) return
    const now = nowFn()
    if (now - lastActivityAt >= 1000) {
      lastActivityAt = now
      try { rigApi.notify('activity', {}) } catch { /* ignore */ }
    }
    if (isRippleActive() && stageEl && Number.isFinite(ev?.clientX)) {
      const inOwnUi = Boolean(
        stageEl.contains?.(t) ||
        t?.closest?.(`#dsh-prism-studio-host, [data-ag-mascot-codex-modal="1"], [${TAVERN_MODAL_ATTR}="1"]`)
      )
      if (!inOwnUi) {
        const sr = readNodeRect(stageEl)
        const relX = Number(ev.clientX) - (sr ? sr.left : 0)
        if (Number.isFinite(relX)) {
          try { rigApi.notify('ripple', { x: relX }) } catch { /* ignore */ }
        }
      }
    }
  }

  const onDocPointerMove = () => {
    if (!blurred || destroyed || document.hidden || !isEnabled()) return
    healStaleBlur(false)
  }

  const onFocusIn = (ev) => {
    if (!destroyed && isEnabled() && ev?.target?.closest) {
      healStaleBlur(true)
      trackActiveComposerFromTarget(ev.target)
    }
  }

  const onRimLightEvent = (ev) => {
    if (destroyed || !rigApi || !isEnabled()) return
    const detail = ev?.detail || null
    if (detail?.active && detail.cardEl && lastCardRef && detail.cardEl !== lastCardRef) {
      try { rigApi.setRimLight({ active: false, localX: -9999, strength: 0, toneKey: detail.toneKey || 'default', dark: detail.dark !== false }) } catch { /* ignore */ }
      return
    }
    try { rigApi.setRimLight(detail) } catch { /* ignore */ }
  }

  const onVis = () => {
    if (document.hidden) {
      clearPoll()
      clearDomSync()
      syncMirroredRootAttrs(isEnabled(), false)
      try { rigApi?.syncPowerState?.() } catch { /* ignore */ }
    } else {
      if (blurred) {
        try {
          if (typeof document.hasFocus === 'function' && document.hasFocus()) blurred = false
        } catch { /* ignore */ }
      }
      syncStage()
      try { rigApi?.syncPowerState?.() } catch { /* ignore */ }
    }
  }

  const onBlur = () => {
    blurred = true
    clearPoll()
    clearDomSync()
    syncMirroredRootAttrs(isEnabled(), false)
    try { rigApi?.syncPowerState?.() } catch { /* ignore */ }
  }

  const onFocus = () => {
    blurred = false
    syncStage()
    try { rigApi?.syncPowerState?.() } catch { /* ignore */ }
  }

  const onBatterySaver = () => {
    if (!isEnabled()) unmountStage()
    else syncStage()
  }

  document.addEventListener('input', onInput, true)
  document.addEventListener('compositionend', onInput, true)
  document.addEventListener('keydown', onKeyDown, true)
  document.addEventListener('click', onDocClick, true)
  document.addEventListener('copy', onDocCopy, true)
  document.addEventListener('pointerdown', onDocPointerDown, { capture: true, passive: true })
  document.addEventListener('pointermove', onDocPointerMove, { capture: true, passive: true })
  document.addEventListener('focusin', onFocusIn, true)
  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  window.addEventListener('dsh-prism-battery-saver-change', onBatterySaver)
  window.addEventListener('dsh-prism-rim-light', onRimLightEvent)

  const unsub = store.subscribe((cfg) => {
    if (!cfg?.enabled) {
      closeCodex()
      closeTavern()
    }
    if (!isEnabled()) {
      unmountStage()
      if (codexDialog) {
        syncCodexHostAttrs()
        try { codexDialog.panel?.sync?.() } catch { /* ignore */ }
      }
      return
    }
    syncStage()
    if (codexDialog) {
      try { codexDialog.panel?.sync?.() } catch { /* ignore */ }
    }
    if (rigApi && cfg?.mascotHabitat) {
      try { rigApi.setHabitatPreview(cfg.mascotHabitat) } catch { /* ignore */ }
    }
  })

  let unsubSidebar = null
  let unsubSessions = null
  try {
    const sidebar = typeof hostCtx?.get === 'function' ? hostCtx.get('sidebarRight') : hostCtx?.sidebarRight
    if (typeof sidebar?.mounted?.subscribe === 'function') {
      unsubSidebar = sidebar.mounted.subscribe(() => { if (!destroyed && isEnabled()) syncStage() })
    }
  } catch { /* optional desktop service */ }
  try {
    const sessSvc = typeof hostCtx?.get === 'function' ? hostCtx.get('sessions') : hostCtx?.sessions
    if (typeof sessSvc?.list?.subscribe === 'function') {
      unsubSessions = sessSvc.list.subscribe(() => { if (!destroyed && isEnabled()) syncStage() })
    }
  } catch { /* optional desktop service */ }

  syncStage()

  return {
    isDshPetPresent,
    sync: syncStage,
    notify(event, payload = {}) {
      if (!destroyed && rigApi && typeof rigApi.notify === 'function') {
        try { rigApi.notify(event, payload) } catch { /* ignore */ }
      }
    },
    setRimLight(info) {
      if (!destroyed && rigApi) {
        try { rigApi.setRimLight(info) } catch { /* ignore */ }
      }
    },
    triggerDemo(kind) {
      if (!destroyed && rigApi && typeof rigApi.triggerDemo === 'function') {
        try { rigApi.triggerDemo(kind) } catch { /* ignore */ }
      }
    },
    poke(id) {
      if (!destroyed && rigApi && typeof rigApi.poke === 'function') {
        try { rigApi.poke(id) } catch { /* ignore */ }
      }
    },
    feed(id, item = 'donut') {
      if (!destroyed && rigApi && typeof rigApi.feed === 'function') {
        try { return rigApi.feed(id, item) } catch { return false }
      }
      return false
    },
    setHabitatPreview(mode = 'auto') {
      if (!destroyed && rigApi && typeof rigApi.setHabitatPreview === 'function') {
        try { return rigApi.setHabitatPreview(mode) } catch { return 'auto' }
      }
      return mode
    },
    getBondSummary(snapOverride = null) {
      ensureUpstreamModules()
      let snap = snapOverride && typeof snapOverride === 'object' ? snapOverride : null
      if (!snap) {
        try { snap = bondMod?.readSnapshot?.(window) || null } catch { snap = null }
      }
      if (!snap) {
        try {
          const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('ag-prism:mascot-bond-v1') : null
          if (raw) snap = JSON.parse(raw)
        } catch { snap = null }
      }
      const total = Array.isArray(bondMod?.CODEX_CATALOG) && bondMod.CODEX_CATALOG.length ? bondMod.CODEX_CATALOG.length : 18
      const pets = ['clawd', 'cat', 'dragon', 'whale']
      const thresholds = [0, 30, 90, 200, 360]
      let lv = 1
      const petLevels = {}
      for (const k of pets) {
        const xp = Math.max(0, Math.floor(Number(snap?.pets?.[k]?.xp) || 0))
        let petLv = 1
        for (let i = 1; i < thresholds.length; i += 1) {
          if (xp >= thresholds[i]) petLv = i + 1
        }
        petLevels[k] = { lv: petLv, xp }
        if (petLv > lv) lv = petLv
      }
      let done = 0
      const cdx = snap?.codex && typeof snap.codex === 'object' ? snap.codex : null
      if (cdx) {
        for (const rec of Object.values(cdx)) {
          if (rec && typeof rec === 'object' && ((Array.isArray(rec.p) && rec.p.length > 0) || (Number(rec.n) || 0) > 0)) {
            done += 1
          }
        }
      }
      return { lv, done, total, pets: petLevels }
    },
    mountSummaryCard(opts = {}) {
      if (destroyed) return null
      ensureUpstreamModules()
      if (!codexUiMod || typeof codexUiMod.mountDockSummaryCard !== 'function') return null
      try {
        return codexUiMod.mountDockSummaryCard({
          doc: opts.doc || document,
          win: opts.win || window,
          styleRoot: opts.styleRoot || null,
          container: opts.container || null,
          tr: opts.tr,
          onOpenCodex: opts.onOpenCodex,
        })
      } catch {
        return null
      }
    },
    openCodex(selectedPet) {
      if (destroyed || !store.get().enabled) return false
      ensureUpstreamModules()
      if (!codexUiMod || typeof codexUiMod.openCodex !== 'function') return false
      try {
        closeCodex()
        syncCodexHostAttrs()
        startCodexThemeObs()
        codexDialog = codexUiMod.openCodex({
          doc: document,
          win: window,
          selectedPet: selectedPet || undefined,
          getLang: () => createTranslator(store.get().language).locale,
          onClose: () => {
            codexDialog = null
            stopCodexThemeObs()
            if (destroyed || !isEnabled()) syncMirroredRootAttrs(false, false)
          },
        })
        if (!codexDialog?.ok) {
          codexDialog = null
          stopCodexThemeObs()
          if (destroyed || !isEnabled()) syncMirroredRootAttrs(false, false)
          return false
        }
        return true
      } catch {
        codexDialog = null
        stopCodexThemeObs()
        if (destroyed || !isEnabled()) syncMirroredRootAttrs(false, false)
        return false
      }
    },
    isTavernOpen() {
      return Boolean(tavernSession)
    },
    closeTavern,
    openTavern(opts = {}) {
      if (destroyed || !store.get().enabled) return false
      if (tavernSession) {
        closeTavern()
        return false
      }
      ensureUpstreamModules()
      if (!ensureTavernModules()) return false
      try {
        const cfg0 = store.get()
        const trFn = createTranslator(cfg0.language).t
        const tavernTr = (key) => {
          const map = {
            masTavernTitle: 'masTavernTitle',
            masTavernHint: 'masTavernHint',
            masTavernClose: 'masTavernClose',
            masTavernOn: 'masTavernOn',
            masTavernOff: 'masTavernOff',
            masTavern2dNote: 'masTavern2dNote',
            masRoleCrab: 'masRoleClawd',
            masRoleCat: 'masRoleCat',
            masRoleDragon: 'masRoleDragon',
            masRoleWhale: 'masRoleWhale',
            masRoleMinis: 'masRoleMinis',
            masCrab: 'masCrabTitle',
            masQuad: 'masQuadTitle',
            masQuadMinis: 'masQuadMinisTitle',
            masOff: 'masOffTitle',
          }
          return trFn(map[key] || key)
        }

        if (!document.getElementById(TAVERN_STYLE_ID)) {
          const st = document.createElement('style')
          st.id = TAVERN_STYLE_ID
          st.textContent = TAVERN_MODAL_CSS
          ;(document.head || document.documentElement).appendChild(st)
        }

        let overlay = null
        let stageHandle = null
        let keyListener = null
        let tavernThemeObs = null
        let sessionDisposed = false

        const cleanupSession = () => {
          if (sessionDisposed) return
          sessionDisposed = true
          if (tavernThemeObs) {
            try { tavernThemeObs.disconnect() } catch { /* ignore */ }
            tavernThemeObs = null
          }
          if (keyListener) {
            document.removeEventListener('keydown', keyListener, true)
            keyListener = null
          }
          const h = stageHandle
          stageHandle = null
          if (h && typeof h.dispose === 'function') {
            try { h.dispose(false) } catch { /* ignore */ }
          }
          if (overlay && overlay.parentNode) {
            try { overlay.parentNode.removeChild(overlay) } catch { /* ignore */ }
          }
          overlay = null
          removeTavernStyle()
          if (tavernSession && tavernSession.dispose === cleanupSession) {
            tavernSession = null
          }
          try { opts.onClose?.() } catch { /* ignore */ }
        }

        const openModal = ({ title, content, actions, onClose, onCancel }) => {
          const syncOverlayTheme = () => {
            if (!overlay) return
            const isLightNow = !document.body?.hasAttribute?.('data-ds-dark-theme')
            if (isLightNow) overlay.setAttribute('data-light', '1')
            else overlay.removeAttribute('data-light')
          }
          overlay = document.createElement('div')
          overlay.setAttribute(TAVERN_MODAL_ATTR, '1')
          overlay.setAttribute('data-ag-owned', '1')
          syncOverlayTheme()
          if (typeof MutationObserver === 'function' && document.body) {
            try {
              tavernThemeObs = new MutationObserver(() => {
                if (!sessionDisposed) syncOverlayTheme()
              })
              tavernThemeObs.observe(document.body, {
                attributes: true,
                attributeFilter: ['data-ds-dark-theme'],
              })
            } catch { tavernThemeObs = null }
          }
          overlay.setAttribute('role', 'dialog')
          overlay.setAttribute('aria-modal', 'true')
          overlay.setAttribute('aria-label', String(title || tavernTr('masTavernTitle')))

          const dialog = document.createElement('div')
          dialog.className = 'dsh-prism-tavern-dialog'
          const head = document.createElement('div')
          head.className = 'dsh-prism-tavern-head'
          const titleEl = document.createElement('div')
          titleEl.className = 'dsh-prism-tavern-title'
          titleEl.textContent = String(title || tavernTr('masTavernTitle'))
          const xBtn = document.createElement('button')
          xBtn.type = 'button'
          xBtn.className = 'dsh-prism-tavern-close'
          xBtn.setAttribute('aria-label', tavernTr('masTavernClose'))
          xBtn.textContent = '×'
          head.appendChild(titleEl)
          head.appendChild(xBtn)

          const body = document.createElement('div')
          body.className = 'dsh-prism-tavern-body'
          if (content) body.appendChild(content)

          const foot = document.createElement('div')
          foot.className = 'dsh-prism-tavern-foot'

          const closeModal = (cancelled = false) => {
            if (sessionDisposed) return
            try { cancelled ? onCancel?.() : onClose?.() } catch { /* ignore */ }
            cleanupSession()
          }

          xBtn.addEventListener('click', () => closeModal(true))
          overlay.addEventListener('click', (ev) => {
            if (ev.target === overlay) closeModal(true)
          })

          if (Array.isArray(actions)) {
            for (const act of actions) {
              const b = document.createElement('button')
              b.type = 'button'
              b.className = act.variant === 'primary' ? 'dock-btn is-primary' : 'dock-btn'
              b.textContent = String(act.label || tavernTr('masTavernClose'))
              b.addEventListener('click', () => {
                if (typeof act.onClick === 'function') act.onClick(() => closeModal(false))
                else closeModal(false)
              })
              foot.appendChild(b)
            }
          }

          dialog.appendChild(head)
          dialog.appendChild(body)
          dialog.appendChild(foot)
          overlay.appendChild(dialog)
          document.body.appendChild(overlay)

          keyListener = (ev) => {
            if (ev.key === 'Escape') {
              ev.preventDefault()
              ev.stopPropagation()
              closeModal(true)
            }
          }
          document.addEventListener('keydown', keyListener, true)
          return { close: () => closeModal(false) }
        }

        const tavernCtx = {
          win: window,
          doc: document,
          state: {
            get config() { return store.get() },
            get theme() { return document.body?.hasAttribute?.('data-ds-dark-theme') ? 'dark' : 'light' },
          },
          openModal,
        }

        tavernSession = { dispose: cleanupSession }
        stageHandle = tavernPanelMod.openStage(tavernCtx, {
          tr: tavernTr,
          parseRosterSpec: parseMascotRoster,
          encodeRosterSpec: encodeMascotRoster,
          applyMascotConfig: (_c, encoded) => {
            if (!destroyed) store.update({ mascot: encoded })
          },
          onRosterUpdated: (encoded) => {
            try { opts.onRosterUpdated?.(encoded) } catch { /* ignore */ }
          },
          onDispose: () => {
            if (!sessionDisposed) cleanupSession()
          },
        })
        return Boolean(stageHandle && overlay && overlay.isConnected)
      } catch {
        closeTavern()
        return false
      }
    },
    getDebugState() {
      return rigApi?.getDebugState?.() || null
    },
    dispose() {
      if (destroyed) return
      destroyed = true
      unsub()
      try { unsubSidebar?.() } catch { /* ignore */ }
      try { unsubSessions?.() } catch { /* ignore */ }
      unsubSidebar = null
      unsubSessions = null
      document.removeEventListener('input', onInput, true)
      document.removeEventListener('compositionend', onInput, true)
      document.removeEventListener('keydown', onKeyDown, true)
      document.removeEventListener('click', onDocClick, true)
      document.removeEventListener('copy', onDocCopy, true)
      document.removeEventListener('pointerdown', onDocPointerDown, true)
      document.removeEventListener('pointermove', onDocPointerMove, true)
      document.removeEventListener('focusin', onFocusIn, true)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('dsh-prism-battery-saver-change', onBatterySaver)
      window.removeEventListener('dsh-prism-rim-light', onRimLightEvent)
      closeTavern()
      closeCodex()
      unmountStage()
      syncAgPrismBridge(false)
      try { hopMod?.dispose?.(document) } catch { /* ignore */ }
      try { codexUiMod?.dispose?.(document) } catch { /* ignore */ }
      try { rigMod?.dispose?.(document) } catch { /* ignore */ }
    },
  }
}
