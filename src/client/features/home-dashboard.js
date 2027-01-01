/**
 * Faithful 1:1 Home Studio Panel (`#dsh-prism-home-dashboard`) for DSH.
 *
 * Direct community port of upstream RMvdesi/obsidian-prism:
 *   - `home-studio-panel.js` (Overview KPIs, 26-week 5-level heatmap + floating
 *     pill hover tooltip, workspace selector, Total/Billable & All/30d/7d pills)
 *   - `src/runtime/home-studio-models-chart.js` (30-day stacked bar chart +
 *     Catmull-Rom cubic Bezier spline + area fill + clickable dots + peak dot +
 *     click-to-focus highlight + model camp color palette + Show more/less)
 *   - `src/runtime/home-studio-expand.js` (in-place 520px <-> full composer
 *     column 2-column expand with 240ms GPU clip-path/transform FLIP motion)
 *   - `usage-core.js` (64-book literary equivalent, `axisMax`, `homeChartTicks`)
 *
 * 100% real local DSH data (`sessions.list` + `workspaces.list`), including
 * per-request daily/model breakdown from `contextTimeline.requests` when present.
 * Pure DOM creation (zero raw HTML parsing), `#root`-scoped observer ignoring
 * own mutations, signature-gated renders (never tearing down interactive controls
 * mid-click), and lossless teardown on `off` / `dispose()`.
 */
import { detectModelBrand } from './model-picker.js'
import { createTranslator } from '../../shared/i18n.js'
import { extractSessionMetrics, formatCompactTokens } from './session-telemetry.js'

export const HOME_DASH_ID = 'dsh-prism-home-dashboard'
export const HOME_DASH_MODAL_ID = 'dsh-prism-home-modal'
export const HOME_DASH_COLLAPSE_KEY = 'dsh.obsidianPrism.homeDashCollapsed.v1'
export const HOME_DASH_EXPAND_KEY = 'dsh.obsidianPrism.homeStudioExpanded.v1'
const HOME_DASH_METRIC_KEY = 'dsh.obsidianPrism.homeTokenScope.v1'

const HD_HERO_ATTR = 'data-dsh-prism-hero-active'
const HD_SVG_NS = 'http://www.w3.org/2000/svg'
const HD_COMPACT_WIDTH = 520
const HD_MODEL_ROWS = 6
const HD_EXPAND_MS = 240
const HD_COLLAPSE_FADE_MS = 110
const HD_COLLAPSE_SETTLE_MS = 190

// Upstream 64-book scale from RMvdesi/obsidian-prism/usage-core.js
const HD_BOOKS = [
  'tao|7607|道德经|Tao Te Ching',
  'yellow|7778|黄色壁纸|The Yellow Wallpaper',
  'meta|27557|变形记|Metamorphosis',
  'jekyll|34713|化身博士|The Strange Case of Dr Jekyll and Mr Hyde',
  'alice|37248|爱丽丝漫游奇境|Alice\'s Adventures in Wonderland',
  'animal|39000|动物农场|Animal Farm',
  'carol|40306|圣诞颂歌|A Christmas Carol',
  'wild|42383|野性的呼唤|The Call of the Wild',
  'time|42817|时间机器|The Time Machine',
  'oz|51004|绿野仙踪|The Wonderful Wizard of Oz',
  'darkness|52163|黑暗之心|Heart of Darkness',
  'faust|53930|浮士德|Faust',
  'screw|57484|螺丝在拧紧|The Turn of the Screw',
  'aesop|60707|伊索寓言|Aesop\'s Fables',
  'peter|63821|彼得·潘|Peter Pan',
  'gatsby|65763|了不起的盖茨比|The Great Gatsby',
  'prince|66670|君主论|The Prince',
  'invisible|68163|隐形人|The Invisible Man',
  'andersen|73931|安徒生童话|Andersen\'s Fairy Tales',
  'worlds|80168|世界大战|The War of the Worlds',
  'beyond|89836|善恶的彼岸|Beyond Good and Evil',
  'whitefang|96418|白牙|White Fang',
  'meditations|96973|沉思录|Meditations',
  'frankenstein|97886|弗兰肯斯坦|Frankenstein',
  'stone|100000|哈利·波特与魔法石|Harry Potter and the Philosopher\'s Stone',
  'dorian|106339|道林·格雷的画像|The Picture of Dorian Gray',
  'tolive|115000|活着|To Live',
  'hobbit|123000|霍比特人|The Hobbit',
  'grimm|132467|格林童话|Grimms\' Fairy Tales',
  '1984|136278|一九八四|Nineteen Eighty-Four',
  'sherlock|138725|福尔摩斯冒险史|The Adventures of Sherlock Holmes',
  'gulliver|138958|格列佛游记|Gulliver\'s Travels',
  'walden|152659|瓦尔登湖|Walden',
  'crusoe|153596|鲁滨逊漂流记|Robinson Crusoe',
  'huck|154263|哈克贝利·费恩历险记|Adventures of Huckleberry Finn',
  'divine|157765|神曲|The Divine Comedy',
  'bovary|159575|包法利夫人|Madame Bovary',
  'zarathustra|161488|查拉图斯特拉如是说|Thus Spoke Zarathustra',
  'pride|171701|傲慢与偏见|Pride and Prejudice',
  'odyssey|173150|奥德赛|The Odyssey',
  'twocities|187333|双城记|A Tale of Two Cities',
  'threebody|202000|三体|The Three-Body Problem',
  'dracula|213648|德古拉|Dracula',
  'expectations|252176|远大前程|Great Expectations',
  'janeeyre|256179|简·爱|Jane Eyre',
  'republic|279539|理想国|The Republic',
  'crime|285009|罪与罚|Crime and Punishment',
  'leviathan|304696|利维坦|Leviathan',
  'moby|306522|白鲸|Moby-Dick',
  'darkforest|307000|三体Ⅱ·黑暗森林|The Dark Forest',
  'deathsend|336000|三体Ⅲ·死神永生|Death\'s End',
  'anna|481659|安娜·卡列尼娜|Anna Karenina',
  'karamazov|487590|卡拉马佐夫兄弟|The Brothers Karamazov',
  'quixote|574243|堂吉诃德|Don Quixote',
  'lotr|625000|魔戒|The Lord of the Rings',
  'kingdoms|638009|三国演义|Romance of the Three Kingdoms',
  'montecristo|651128|基督山伯爵|The Count of Monte Cristo',
  'warpeace|769001|战争与和平|War and Peace',
  'journeywest|783200|西游记|Journey to the West',
  'miserables|801791|悲惨世界|Les Misérables',
  'redchamber|903956|红楼梦|Dream of the Red Chamber',
  'watermargin|958242|水浒传|Water Margin',
  'ordinary|998000|平凡的世界|Ordinary World',
  'harrypotter|1409000|《哈利·波特》全集|the entire Harry Potter series',
  'losttime|1647000|追忆似水年华|In Search of Lost Time',
].map((row) => {
  const [key, tk, z0, en] = row.split('|')
  const zh = z0.startsWith('《') ? z0 : `《${z0}》`
  return { key, tokens: Number(tk), zh, en }
})

// Upstream model camp palettes from src/runtime/home-studio-models-chart.js
const hdParsePalette = (s) => s.split(' ').map((p) => p.split('/').map((x) => `#${x}`))
const [HD_P_GM, HD_P_CL, HD_P_GP, HD_P_DS, HD_P_OV] =
  '4F8BFF/2563EB 22D3EE/0891B2 818CF8/4F46E5 2DD4BF/0D9488 93C5FD/1E40AF|F59E0B/D97706 FB7185/E11D48 F97316/C2410C FBBF24/B45309 F43F5E/BE123C|34D399/059669 A3E635/65A30D 4ADE80/16A34A 5EEAD4/0F766E|A78BFA/7C3AED E879F9/C026D3 C084FC/9333EA F472B6/DB2777|38BDF8/0284C7 EC4899/BE185D 84CC16/4D7C0F FB923C/EA580C C4B5FD/6D28D9 FACC15/CA8A04 14B8A6/115E59 94A3B8/475569'
    .split('|')
    .map(hdParsePalette)
const HD_CAMP_PALETTES = { gemini: HD_P_GM, claude: HD_P_CL, gpt: HD_P_GP, deepseek: HD_P_DS }
const HD_ALL_FALLBACKS = [...HD_P_OV, ...HD_P_GM, ...HD_P_CL, ...HD_P_GP, ...HD_P_DS]

function hdBoolFlag(value) {
  if (typeof value === 'string') {
    const norm = value.trim().toLowerCase()
    return norm === 'true' || norm === '1'
  }
  return value === true || value === 1
}

function hdFiniteNonNeg(v) {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null
}

function hdToMs(v) {
  if (typeof v === 'number' && Number.isFinite(v) && v > 0) return v > 1e11 ? v : v * 1000
  if (typeof v === 'string' && v.trim()) {
    const p = Date.parse(v)
    if (Number.isFinite(p) && p > 0) return p
    const n = Number(v)
    if (Number.isFinite(n) && n > 0) return n > 1e11 ? n : n * 1000
  }
  return 0
}

function hdBasename(rawPath) {
  const s = String(rawPath || '').trim().replace(/[\\/]+$/, '')
  if (!s) return ''
  const parts = s.split(/[\\/]/).filter(Boolean)
  return parts.length > 0 ? parts[parts.length - 1] : s
}

function hdShortModelLabel(rawModel) {
  const s = String(rawModel || '').trim()
  if (!s) return ''
  const slashIdx = s.lastIndexOf('/')
  const bare = slashIdx >= 0 ? s.slice(slashIdx + 1) : s
  return bare.replace(/-\d{8}$/, '').trim() || bare
}

function hdFormatTokens(n) {
  if (!Number.isFinite(n) || n < 0) return '—'
  if (n >= 1e9) return `${(Math.round((n / 1e9) * 10) / 10)}B`
  if (n >= 1e6) return `${(Math.round((n / 1e6) * 10) / 10)}M`
  if (n >= 1e3) return `${(Math.round((n / 1e3) * 10) / 10)}k`
  return formatCompactTokens(n)
}

function hdFormatCount(n) {
  if (!Number.isFinite(n) || n < 0) return '0'
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

function hdFormatPct(rate, digits = 1) {
  if (!Number.isFinite(rate)) return '—'
  return `${(rate * 100).toFixed(digits)}%`
}

function hdLocalDateKey(ms) {
  const d = new Date(ms)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function hdShortDate(dateKey, lang) {
  const parts = String(dateKey || '').split('-')
  if (parts.length !== 3) return String(dateKey || '')
  try {
    const fmt = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'zh-CN', { month: 'short', day: 'numeric' })
    return fmt.format(new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])))
  } catch {
    return `${Number(parts[1])}/${Number(parts[2])}`
  }
}

export function hdDetectModelCamp(id) {
  const brand = detectModelBrand(id)
  // Keep the dashboard's existing palette names for OpenAI and unknown models.
  if (brand === 'openai') return 'gpt'
  return brand === 'spark' ? 'other' : brand
}

function hdHslToHex(hDeg, sPct, lPct) {
  const h = (((hDeg % 360) + 360) % 360) / 360
  const s = sPct / 100
  const l = lPct / 100
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const ch = (t) => {
    const k = t < 0 ? t + 1 : t > 1 ? t - 1 : t
    const v = k < 1 / 6 ? p + (q - p) * 6 * k : k < 0.5 ? q : k < 2 / 3 ? p + (q - p) * (2 / 3 - k) * 6 : p
    return Math.round(v * 255).toString(16).padStart(2, '0').toUpperCase()
  }
  return `#${ch(h + 1 / 3)}${ch(h)}${ch(h - 1 / 3)}`
}

export function hdResolveModelColours(ids) {
  const usedD = new Set()
  const usedL = new Set()
  const out = Object.create(null)
  let seq = 0
  const uniq = [...new Set((Array.isArray(ids) ? ids : []).filter(Boolean))].sort()
  for (let idx = 0; idx < uniq.length; idx += 1) {
    const id = uniq[idx]
    const camp = hdDetectModelCamp(id)
    let picked = [...(HD_CAMP_PALETTES[camp] || []), ...HD_ALL_FALLBACKS].find((p) => !usedD.has(p[0]) && !usedL.has(p[1])) || null
    if (!picked) {
      let h = 2166136261
      for (let i = 0; i < id.length; i += 1) h = Math.imul(h ^ id.charCodeAt(i), 16777619)
      for (let st = 0, bH = (h >>> 0) % 360; st < 360; st += 1) {
        const hue = (bH + st * 137.508) % 360
        const dH = hdHslToHex(hue, 76, st % 2 ? 54 : 64)
        const lH = hdHslToHex(hue, 72, st % 2 ? 34 : 42)
        if (!usedD.has(dH) && !usedL.has(lH)) {
          picked = [dH, lH]
          break
        }
      }
    }
    if (!picked) picked = ['#4F8BFF', '#2563EB']
    usedD.add(picked[0])
    usedL.add(picked[1])
    out[id] = { idx: seq % 10, dark: picked[0], light: picked[1], camp }
    seq += 1
  }
  return out
}

const HD_TIER_ALIASES = new Map([
  ['ultra', 'Ultra'],
  ['max', 'Max'],
  ['extra high', 'XHigh'],
  ['extra-high', 'XHigh'],
  ['extra_high', 'XHigh'],
  ['extrahigh', 'XHigh'],
  ['xhigh', 'XHigh'],
  ['x-high', 'XHigh'],
  ['x_high', 'XHigh'],
  ['extra', 'XHigh'],
  ['high', 'High'],
  ['medium', 'Medium'],
  ['med', 'Medium'],
  ['low', 'Low'],
  ['minimal', 'Minimal'],
  ['min', 'Minimal'],
  ['auto', 'Auto'],
  ['none', 'None'],
  ['无', 'None'],
  ['無', 'None'],
])

const HD_PAREN_SUBVARIANTS = new Map([
  ['neon', 'Neon'],
  ['carbon', 'Carbon'],
])

const HD_TIER_RANK = new Map([
  ['Ultra', 10],
  ['Max', 9],
  ['XHigh', 8],
  ['High', 7],
  ['Medium', 6],
  ['Low', 5],
  ['Minimal', 4],
  ['Auto', 3],
  ['None', 2],
  ['Neon', 1],
  ['Carbon', 1],
  ['', 0],
])

function hdSplitModelTier(rawId) {
  const s = String(rawId ?? '').trim()
  if (!s) return { baseId: '', tier: '' }

  const parenMatch = /^(.+?)\s*[（(]\s*([^()（）]+?)\s*[)）]$/.exec(s)
  if (parenMatch) {
    const candidateBase = parenMatch[1].trim()
    const rawTag = parenMatch[2].trim().toLowerCase().replace(/\s+/g, ' ')
    const mapped = HD_TIER_ALIASES.get(rawTag) || HD_PAREN_SUBVARIANTS.get(rawTag) || ''
    if (candidateBase && mapped) {
      return { baseId: candidateBase, tier: mapped }
    }
  }

  const suffixMatch = /^(.+?)[._-](extra[._-]?high|x[._-]?high|extra|ultra|max|high|medium|med|low|minimal|min|none|auto|无|無)$/i.exec(s)
  if (suffixMatch) {
    const candidateBase = suffixMatch[1].trim()
    const rawSuffix = suffixMatch[2].toLowerCase()
    const mapped = HD_TIER_ALIASES.get(rawSuffix) || ''
    if (candidateBase && mapped) {
      return { baseId: candidateBase, tier: mapped }
    }
  }

  return { baseId: s, tier: '' }
}

function hdMakeTierKey(baseId, tier) {
  return JSON.stringify([String(baseId ?? ''), String(tier ?? '')])
}

function hdReadMetricNum(v) {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0
}

function hdHexToOklch(hex) {
  const clean = String(hex || '').replace(/^#/, '')
  if (clean.length !== 6) return { l: 0.65, c: 0.16, h: 255 }
  const r = parseInt(clean.slice(0, 2), 16) / 255
  const g = parseInt(clean.slice(2, 4), 16) / 255
  const b = parseInt(clean.slice(4, 6), 16) / 255
  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) {
    return { l: 0.65, c: 0.16, h: 255 }
  }
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const lr = lin(r)
  const lg = lin(g)
  const lb = lin(b)
  const l_ = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m_ = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s_ = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  const L = 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_
  const a = 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_
  const bLab = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_
  const C = Math.hypot(a, bLab)
  const H = C < 1e-6 ? 0 : (((Math.atan2(bLab, a) * 180) / Math.PI) + 360) % 360
  return { l: L, c: C, h: H }
}

function hdComputeTierOklch(baseColor, step) {
  const s = Math.max(0, Math.min(1, Number.isFinite(step) ? step : 1))
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
  const dBase = hdHexToOklch(baseColor?.dark || '#4F8BFF')
  const lBase = hdHexToOklch(baseColor?.light || '#2563EB')

  const dL = clamp(dBase.l - 0.11 + s * 0.17, 0.44, 0.83)
  const dC = clamp(dBase.c * (0.55 + s * 0.50), 0.025, 0.24)
  const dH = (((dBase.h + (1 - s) * 10 - 3) % 360) + 360) % 360

  const lL = clamp(lBase.l + 0.14 - s * 0.18, 0.38, 0.72)
  const lC = clamp(lBase.c * (0.55 + s * 0.50), 0.025, 0.24)
  const lH = (((lBase.h + (1 - s) * 10 - 3) % 360) + 360) % 360

  return {
    dark: `oklch(${dL.toFixed(3)} ${dC.toFixed(3)} ${dH.toFixed(1)})`,
    light: `oklch(${lL.toFixed(3)} ${lC.toFixed(3)} ${lH.toFixed(1)})`,
    fallbackDark: baseColor?.dark || '#4F8BFF',
    fallbackLight: baseColor?.light || '#2563EB',
    hue: Number(dH.toFixed(1)),
    step: s,
  }
}

function hdFormatTierBadge(tier, lang) {
  if (!tier) return lang === 'en' ? 'Default' : '默认'
  if (tier === 'None') return lang === 'en' ? 'None' : '无'
  return tier
}

function hdFormatTierCount(count, lang) {
  return lang === 'en' ? `${count} tiers` : `${count} 档`
}

function hdFormatTierToggleAria(baseId, count, expanded, lang) {
  if (lang === 'en') {
    return expanded ? `Collapse ${count} tiers for ${baseId}` : `Expand ${count} tiers for ${baseId}`
  }
  return expanded ? `收起 ${baseId} 的 ${count} 个档位` : `展开 ${baseId} 的 ${count} 个档位`
}

/**
 * Pure helper (Upstream PR #574): groups flat model usage records and daily
 * columns into base-model families with ranked effort sub-tiers and OKLCH
 * ladder colors. Never mutates `models` or `modelDays`, and uses `Map` plus
 * null-prototype objects to prevent prototype pollution.
 */
export function groupHomeModels(models, modelDays = []) {
  const rawModels = Array.isArray(models) ? models : []
  const rawDays = Array.isArray(modelDays) ? modelDays : []
  const groupMap = new Map()

  for (let i = 0; i < rawModels.length; i += 1) {
    const m = rawModels[i]
    if (!m || typeof m !== 'object') continue
    const modelId = String(m.model ?? m.id ?? '').trim()
    if (!modelId) continue
    const { baseId, tier } = hdSplitModelTier(modelId)
    if (!baseId) continue

    const tokens = hdReadMetricNum(m.tokens)
    const inputTotal = hdReadMetricNum(m.inputTotal ?? m.input ?? m.inputDisplay)
    const input = hdReadMetricNum(m.input ?? m.inputTotal ?? m.inputDisplay)
    const inputDisplay = hdReadMetricNum(m.inputDisplay ?? m.input ?? m.inputTotal)
    const output = hdReadMetricNum(m.output ?? m.outputTokens)
    const cacheWrite = hdReadMetricNum(m.cacheWrite ?? m.cacheWriteTokens)
    const sessions = hdReadMetricNum(m.sessions)
    const subagentTokens = hdReadMetricNum(m.subagentTokens)

    const explicitCacheRead = hdFiniteNonNeg(m.cacheRead ?? m.cacheReadTokens)
    let cacheRead = 0
    let hasCache = false
    if (explicitCacheRead !== null) {
      cacheRead = explicitCacheRead
      hasCache = inputTotal > 0
    } else if (typeof m.cacheHitRate === 'number' && Number.isFinite(m.cacheHitRate) && inputTotal > 0) {
      cacheRead = m.cacheHitRate * inputTotal
      hasCache = true
    }

    let group = groupMap.get(baseId)
    if (!group) {
      group = {
        baseId,
        camp: hdDetectModelCamp(baseId),
        tokens: 0,
        input: 0,
        inputDisplay: 0,
        inputTotal: 0,
        output: 0,
        cacheRead: 0,
        cacheWrite: 0,
        sessions: 0,
        subagentTokens: 0,
        hasCacheSource: false,
        tierMap: new Map(),
      }
      groupMap.set(baseId, group)
    }

    group.tokens += tokens
    group.input += input
    group.inputDisplay += inputDisplay
    group.inputTotal += inputTotal
    group.output += output
    group.cacheRead += cacheRead
    group.cacheWrite += cacheWrite
    group.sessions += sessions
    group.subagentTokens += subagentTokens
    if (hasCache) group.hasCacheSource = true

    let tb = group.tierMap.get(tier)
    if (!tb) {
      tb = {
        tier,
        tokens: 0,
        input: 0,
        inputDisplay: 0,
        inputTotal: 0,
        output: 0,
        cacheRead: 0,
        cacheWrite: 0,
        sessions: 0,
        subagentTokens: 0,
        hasCacheSource: false,
        sourceModels: [],
        rawModels: [],
      }
      group.tierMap.set(tier, tb)
    }

    tb.tokens += tokens
    tb.input += input
    tb.inputDisplay += inputDisplay
    tb.inputTotal += inputTotal
    tb.output += output
    tb.cacheRead += cacheRead
    tb.cacheWrite += cacheWrite
    tb.sessions += sessions
    tb.subagentTokens += subagentTokens
    if (hasCache) tb.hasCacheSource = true
    if (!tb.sourceModels.includes(modelId)) tb.sourceModels.push(modelId)
    const rawName = String(m.rawModel || modelId).trim()
    if (rawName && !tb.rawModels.includes(rawName)) tb.rawModels.push(rawName)
  }

  const allBaseIds = new Set(groupMap.keys())
  const cols = []
  for (let ci = 0; ci < rawDays.length; ci += 1) {
    const col = rawDays[ci]
    if (!col || typeof col !== 'object') continue
    const dayModels = Object.create(null)
    const dayTiers = Object.create(null)
    let dayTotal = 0
    const src = col.models
    const pairs = src instanceof Map
      ? [...src.entries()]
      : (src && typeof src === 'object' ? Object.keys(src).map((k) => [k, src[k]]) : [])

    for (let pi = 0; pi < pairs.length; pi += 1) {
      const [rawModelId, rawTok] = pairs[pi]
      const tok = hdReadMetricNum(rawTok)
      if (tok <= 0) continue
      const { baseId, tier } = hdSplitModelTier(rawModelId)
      if (!baseId) continue
      allBaseIds.add(baseId)
      const tKey = hdMakeTierKey(baseId, tier)
      dayModels[baseId] = (dayModels[baseId] || 0) + tok
      dayTiers[tKey] = (dayTiers[tKey] || 0) + tok
      dayTotal += tok
    }

    cols.push({
      date: String(col.date || ''),
      total: dayTotal,
      models: dayModels,
      tiers: dayTiers,
    })
  }

  const colourMap = hdResolveModelColours([...allBaseIds])
  let totalTokens = 0
  let totalSessions = 0
  for (const g of groupMap.values()) {
    totalTokens += g.tokens
    totalSessions += g.sessions
  }

  const sortedGroups = [...groupMap.values()].sort(
    (a, b) => (b.tokens - a.tokens) || (b.sessions - a.sessions) || a.baseId.localeCompare(b.baseId),
  )

  const groups = sortedGroups.map((g) => {
    const baseColor = colourMap[g.baseId] || { idx: 0, dark: '#4F8BFF', light: '#2563EB', camp: g.camp }
    const sortedTiers = [...g.tierMap.values()].sort((a, b) => {
      const ra = HD_TIER_RANK.get(a.tier) ?? -1
      const rb = HD_TIER_RANK.get(b.tier) ?? -1
      if (rb !== ra) return rb - ra
      if (b.tokens !== a.tokens) return b.tokens - a.tokens
      return a.tier.localeCompare(b.tier)
    })

    const multi = sortedTiers.length > 1
    const builtTiers = sortedTiers.map((tb, idx) => {
      const step = multi ? (sortedTiers.length - 1 - idx) / (sortedTiers.length - 1) : 1
      const color = hdComputeTierOklch(baseColor, step)
      const groupShare = g.tokens > 0
        ? tb.tokens / g.tokens
        : (g.sessions > 0 ? tb.sessions / g.sessions : 0)
      const shareRatio = totalTokens > 0
        ? tb.tokens / totalTokens
        : (totalSessions > 0 ? tb.sessions / totalSessions : 0)
      const representativeModel = tb.sourceModels.length === 1
        ? tb.sourceModels[0]
        : (tb.tier ? `${g.baseId} (${tb.tier})` : g.baseId)

      return {
        key: hdMakeTierKey(g.baseId, tb.tier),
        baseId: g.baseId,
        tier: tb.tier,
        rank: HD_TIER_RANK.get(tb.tier) ?? 0,
        step,
        model: representativeModel,
        rawModel: tb.rawModels[0] || representativeModel,
        sourceModels: [...tb.sourceModels],
        tokens: tb.tokens,
        input: tb.input,
        inputDisplay: tb.inputDisplay,
        inputTotal: tb.inputTotal,
        output: tb.output,
        cacheRead: tb.cacheRead,
        cacheWrite: tb.cacheWrite,
        sessions: tb.sessions,
        subagentTokens: tb.subagentTokens,
        cacheHitRate: (tb.hasCacheSource && tb.inputTotal > 0) ? tb.cacheRead / tb.inputTotal : null,
        groupShare,
        groupSharePct: Math.round(groupShare * 100),
        sharePct: Math.round(shareRatio * 100),
        shareExact: (Math.round(shareRatio * 1000) / 10).toFixed(1),
        color,
      }
    })

    const groupShareOfTotal = totalTokens > 0
      ? g.tokens / totalTokens
      : (totalSessions > 0 ? g.sessions / totalSessions : 0)

    return {
      id: g.baseId,
      baseId: g.baseId,
      label: !multi && builtTiers[0] ? builtTiers[0].model : g.baseId,
      rawModel: builtTiers[0]?.rawModel || g.baseId,
      camp: baseColor.camp || g.camp,
      multi,
      tokens: g.tokens,
      input: g.input,
      inputDisplay: g.inputDisplay,
      inputTotal: g.inputTotal,
      output: g.output,
      cacheRead: g.cacheRead,
      cacheWrite: g.cacheWrite,
      sessions: g.sessions,
      subagentTokens: g.subagentTokens,
      cacheHitRate: (g.hasCacheSource && g.inputTotal > 0) ? g.cacheRead / g.inputTotal : null,
      sharePct: Math.round(groupShareOfTotal * 100),
      shareExact: (Math.round(groupShareOfTotal * 1000) / 10).toFixed(1),
      color: {
        idx: baseColor.idx,
        dark: baseColor.dark,
        light: baseColor.light,
        camp: baseColor.camp,
      },
      sourceModels: builtTiers.flatMap((tb) => tb.sourceModels),
      tiers: builtTiers,
    }
  })

  return { groups, cols, totalTokens }
}

export function hdAxisMax(peak) {
  const p = Number(peak)
  if (!(p > 0)) return 0
  const m = 10 ** Math.floor(Math.log10(p))
  const s = p / m
  return (s <= 1 ? 1 : s <= 2 ? 2 : s <= 2.5 ? 2.5 : s <= 5 ? 5 : 10) * m
}

export function hdHomeChartTicks(widths, axisW, gap = 8, colGap = 2) {
  const n = widths.length
  const col = n && axisW > 0 ? (axisW - colGap * (n - 1)) / n : 0
  if (!(col > 0)) return []
  const w0 = Math.max(0, ...widths)
  const need = w0 + gap + Math.max(0, (w0 - col) / 2)
  let step = 1
  while (step < n && step * (col + colGap) < need) step += 1
  const boxes = []
  const kept = []
  for (let i = n - 1; i >= 0; i -= step) {
    boxes.unshift({
      index: i,
      left: Math.min(Math.max(i * (col + colGap) + (col - widths[i]) / 2, 0), Math.max(axisW - widths[i], 0)),
    })
  }
  for (let i = boxes.length - 1; i >= 0; i -= 1) {
    if (!kept[0] || boxes[i].left + widths[boxes[i].index] + gap <= kept[0].left) {
      kept.unshift(boxes[i])
    }
  }
  return kept
}

export function hdBuildSplinePaths(series, top, nP) {
  const f = (v) => v.toFixed(1)
  const cl = (v, a, b) => Math.max(a, Math.min(b, v))
  const pts = series.map((v, i) => [
    nP < 2 ? 500 : ((i + 0.5) / nP) * 1000,
    Math.max(2, 160 - (top > 0 ? (v / top) * 160 : 0)),
  ])
  let dl = nP < 2 ? `M0 ${f(pts[0][1])} L1000 ${f(pts[0][1])}` : `M${f(pts[0][0])} ${f(pts[0][1])}`
  for (let i = 0; i < nP - 1; i += 1) {
    const a = pts[i ? i - 1 : 0]
    const b = pts[i]
    const c = pts[i + 1]
    const e = pts[i + 2 < nP ? i + 2 : nP - 1]
    const lo = Math.min(b[1], c[1])
    const hi = Math.max(b[1], c[1])
    dl += ` C${f(b[0] + (c[0] - a[0]) / 6)} ${f(cl(b[1] + (c[1] - a[1]) / 6, lo, hi))} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(cl(c[1] - (e[1] - b[1]) / 6, lo, hi))} ${f(c[0])} ${f(c[1])}`
  }
  const areaD = `${dl} L${nP < 2 ? 1000 : f(pts[nP - 1][0])} 160 L${nP < 2 ? 0 : f(pts[0][0])} 160 Z`
  return { pts, lineD: dl, areaD }
}

function hdPickUpstreamBook(tokens, bookPick, metric, lang) {
  if (!Number.isFinite(tokens) || tokens <= 0) return ''
  const pk = typeof bookPick === 'number' && Number.isFinite(bookPick) ? Math.max(0, Math.min(0.999999, bookPick)) : 0.07
  let idx = Math.min(HD_BOOKS.length - 1, Math.floor(pk * HD_BOOKS.length))
  while (idx >= 0 && tokens < HD_BOOKS[idx].tokens) idx -= 1
  if (idx < 0) return ''
  const b = HD_BOOKS[idx]
  const count = hdFormatCount(Math.max(1, Math.round(tokens / b.tokens)))
  if (lang === 'en') {
    return metric === 'billed'
      ? `Your billable token usage equals ~${count}× ${b.en}.`
      : `You've used ~${count}× the tokens in ${b.en}.`
  }
  return metric === 'billed'
    ? `你的计费 Token 用量相当于 ${count} 本${b.zh}。`
    : `你的 Token 用量相当于 ${count} 本${b.zh}。`
}

function hdNormalizeWorkspaces(workspaces) {
  const byId = new Map()
  const byPath = new Map()
  if (!workspaces || typeof workspaces !== 'object') return { byId, byPath }

  const register = (key, ws) => {
    if (!ws || typeof ws !== 'object') return
    const id = String(ws.id ?? key ?? '').trim()
    const rawPath = String(ws.path || ws.cwd || ws.rootPath || ws.directory || '').trim()
    const label = String(ws.name || ws.displayName || ws.title || ws.label || hdBasename(rawPath) || id).trim()
    if (!id && !rawPath) return
    const entry = { id: id || rawPath, label: label || id || rawPath, path: rawPath }
    if (entry.id) byId.set(entry.id, entry)
    if (rawPath) byPath.set(rawPath.replace(/[\\/]+$/, '').toLowerCase(), entry)
  }

  if (Array.isArray(workspaces)) {
    for (let i = 0; i < workspaces.length; i += 1) register(null, workspaces[i])
  } else if (workspaces.byId && typeof workspaces.byId === 'object') {
    for (const [k, v] of Object.entries(workspaces.byId)) register(k, v)
  } else if (Array.isArray(workspaces.items)) {
    for (let i = 0; i < workspaces.items.length; i += 1) register(null, workspaces.items[i])
  } else if (Array.isArray(workspaces.list)) {
    for (let i = 0; i < workspaces.list.length; i += 1) register(null, workspaces.list[i])
  } else {
    for (const [k, v] of Object.entries(workspaces)) {
      if (v && typeof v === 'object') register(k, v)
    }
  }
  return { byId, byPath }
}

function hdResolveProject(raw, wsIndex, lang) {
  const wsId = raw && raw.workspaceId !== undefined && raw.workspaceId !== null
    ? String(raw.workspaceId).trim()
    : ''
  const rawCwd = String(raw?.cwd || raw?.workspacePath || raw?.projectPath || raw?.workingDirectory || '').trim()
  const normCwd = rawCwd.replace(/[\\/]+$/, '').toLowerCase()

  if (wsId && wsIndex.byId.has(wsId)) {
    const hit = wsIndex.byId.get(wsId)
    return { id: hit.id, label: hit.label }
  }
  if (normCwd && wsIndex.byPath.has(normCwd)) {
    const hit = wsIndex.byPath.get(normCwd)
    return { id: hit.id, label: hit.label }
  }
  if (wsId) return { id: wsId, label: hdBasename(rawCwd) || wsId }
  if (rawCwd) return { id: normCwd, label: hdBasename(rawCwd) || rawCwd }
  return { id: '__default__', label: lang === 'en' ? 'Default' : '默认工作区' }
}

function hdExtractSessionBilledTokens(raw, metrics) {
  const proj = raw && typeof raw === 'object' ? (raw.projectionValues || raw.projections || null) : null
  const tu = proj && typeof proj.tokenUsage === 'object' ? proj.tokenUsage : null
  const explicitBilled = hdFiniteNonNeg(tu?.billedTokens)
  if (explicitBilled !== null) return explicitBilled
  return Math.max(0, (metrics.inputTotal - metrics.cacheRead) + metrics.outputTokens)
}

function hdSumBuckets(buckets) {
  let inputTotal = 0, outputTokens = 0, cacheRead = 0, cacheWrite = 0, billedTokens = 0
  for (const b of buckets) {
    inputTotal += b.inputTotal
    outputTokens += b.output
    cacheRead += b.cacheRead
    cacheWrite += b.cacheWrite || 0
    billedTokens += b.billed
  }
  return { inputTotal, outputTokens, cacheRead, cacheWrite, billedTokens }
}

function hdBuildHeatmap(dailyMap, nowMs, weeks) {
  const safeWeeks = weeks === 36 ? 36 : (weeks === 24 ? 24 : 26)
  const nowDate = new Date(nowMs)
  const todayMidnight = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate())
  const todayKey = hdLocalDateKey(todayMidnight.getTime())

  let startMidnight
  let endMidnight
  if (safeWeeks === 26) {
    // Exact upstream usage-core.js hGrid(): 182 days aligned back to Sunday, ending on today
    startMidnight = new Date(todayMidnight)
    startMidnight.setDate(startMidnight.getDate() - 181)
    startMidnight.setDate(startMidnight.getDate() - startMidnight.getDay())
    endMidnight = todayMidnight
  } else {
    const totalCells = safeWeeks * 7
    const todayDow = todayMidnight.getDay()
    endMidnight = new Date(todayMidnight.getFullYear(), todayMidnight.getMonth(), todayMidnight.getDate() + (6 - todayDow))
    startMidnight = new Date(endMidnight.getFullYear(), endMidnight.getMonth(), endMidnight.getDate() - (totalCells - 1))
  }

  const cells = []
  let peakTokens = 0
  let peakSessions = 0

  for (const cur = new Date(startMidnight); cur <= endMidnight; cur.setDate(cur.getDate() + 1)) {
    const dateKey = hdLocalDateKey(cur.getTime())
    const isFuture = dateKey > todayKey
    const bucket = !isFuture ? dailyMap.get(dateKey) : null
    const tokens = bucket ? bucket.tokens : 0
    const sessions = bucket ? bucket.sessions : 0
    if (tokens > peakTokens) peakTokens = tokens
    if (sessions > peakSessions) peakSessions = sessions
    cells.push({ dateKey, tokens, sessions, level: 0, future: isFuture })
  }

  // Exact upstream 5-level scale: Math.max(1, Math.min(5, Math.ceil((tokens / peak) * 5)))
  for (let i = 0; i < cells.length; i += 1) {
    const c = cells[i]
    if (c.future || (c.tokens <= 0 && c.sessions <= 0)) {
      c.level = 0
      continue
    }
    const ratio = peakTokens > 0
      ? c.tokens / peakTokens
      : (peakSessions > 0 ? c.sessions / peakSessions : 0)
    c.level = Math.max(1, Math.min(5, Math.ceil(ratio * 5)))
  }
  return cells
}

/**
 * Pure aggregator for the Home Studio Panel.
 * Computes KPI metrics, 30-day per-model daily chart series (`modelDays`),
 * model & workspace rankings, 26-week 5-level heatmap, quota windows (when
 * present on DSH snapshots), and upstream 64-book literary equivalent.
 */
export function aggregateHomeDashboard(byId, workspaces = null, options = {}) {
  const projectId = String(options.projectId || 'all').trim() || 'all'
  const metric = options.metric === 'billed' ? 'billed' : 'total'
  const rangeDays = Number(options.rangeDays) === 7 ? 7 : (Number(options.rangeDays) === 30 ? 30 : 0)
  const nowMs = Number.isFinite(Number(options.nowMs)) ? Number(options.nowMs) : Date.now()
  const weeks = Number(options.weeks) === 36 ? 36 : (Number(options.weeks) === 24 ? 24 : 26)
  const lang = options.lang === 'en' ? 'en' : 'zh-CN'
  const bookPick = typeof options.bookPick === 'number' && Number.isFinite(options.bookPick) ? options.bookPick : 0.07

  const chartDays = rangeDays > 0 && rangeDays < 30 ? rangeDays : 30
  const chartCutoffDate = new Date(nowMs)
  chartCutoffDate.setHours(0, 0, 0, 0)
  chartCutoffDate.setDate(chartCutoffDate.getDate() - chartDays + 1)
  const chartStartKey = hdLocalDateKey(chartCutoffDate.getTime())
  const cutoff = rangeDays > 0 ? chartCutoffDate.getTime() : 0

  const wsIndex = hdNormalizeWorkspaces(workspaces)
  const rangeRows = []
  let latestProjectId = ''
  let latestProjectTs = 0
  let latestQuota = null
  let latestQuotaTs = 0

  if (byId && typeof byId === 'object') {
    const keys = Object.keys(byId)
    for (let i = 0; i < keys.length; i += 1) {
      const id = keys[i]
      const raw = byId[id]
      if (!raw || typeof raw !== 'object' || hdBoolFlag(raw.blank)) continue
      const m = extractSessionMetrics(raw)
      const ts = hdToMs(raw.updatedAt)
        || hdToMs(raw.lastActivityAt)
        || hdToMs(raw.createdAt)
        || hdToMs(m.updatedAt)
        || 0

      if (m.quota && ts >= latestQuotaTs) {
        latestQuota = m.quota
        latestQuotaTs = ts
      }

      const proj = hdResolveProject(raw, wsIndex, lang)
      const isSubagent = Boolean(raw.parentSessionId || raw.parentId || raw.origin === 'subagent')

      const projVals = raw.projectionValues || raw.projections || null
      const sessionBilled = hdExtractSessionBilledTokens(raw, m)
      let messages = m.turns !== null
        ? m.turns
        : (m.steps !== null ? m.steps : (hdFiniteNonNeg(raw.messageCount) || 0))

      // Extract per-request breakdown if contextTimeline.requests carries timestamps + usage
      const tlReqs = Array.isArray(projVals?.contextTimeline?.requests) ? projVals.contextTimeline.requests : null
      let reqBuckets = []
      if (tlReqs && tlReqs.length > 0) {
        for (let ri = 0; ri < tlReqs.length; ri += 1) {
          const rq = tlReqs[ri]
          if (!rq || typeof rq !== 'object') continue
          const u = rq.usage || rq.tokenUsage || rq
          const rIn = hdFiniteNonNeg(u.uncachedInputTokens ?? u.inputTokens ?? u.input_tokens) || 0
          const rCr = hdFiniteNonNeg(u.cacheReadTokens ?? u.cache_read_input_tokens) || 0
          const rCw = hdFiniteNonNeg(u.cacheWriteTokens ?? u.cache_creation_input_tokens) || 0
          const rOut = hdFiniteNonNeg(u.outputTokens ?? u.output_tokens) || 0
          const rTot = rIn + rCr + rCw + rOut
          if (rTot <= 0) continue
          const rBil = hdFiniteNonNeg(u.billedTokens) ?? (rIn + rCw + rOut)
          const rTs = hdToMs(rq.timestamp ?? rq.createdAt ?? rq.startedAt ?? rq.time)
          reqBuckets.push({
            ts: rTs,
            modelRaw: rq.model || m.model,
            inputTotal: rIn + rCr + rCw,
            cacheRead: rCr,
            cacheWrite: rCw,
            output: rOut,
            billed: rBil,
          })
        }
      }

      // A truncated timeline cannot partition the host's totals reliably. Use
      // one session bucket for every view in that case, including CSV export.
      const totals = hdSumBuckets(reqBuckets)
      const sessionCacheWrite = hdFiniteNonNeg(projVals?.tokenUsage?.cacheWriteTokens) || 0
      const consistent = !projVals?.tokenUsage || (
        totals.inputTotal === m.inputTotal && totals.outputTokens === m.outputTokens &&
        totals.cacheRead === m.cacheRead && totals.billedTokens === sessionBilled
      )
      const complete = consistent && reqBuckets.length > 0 && reqBuckets.every(b => b.ts > 0)
      if (!complete) {
        reqBuckets = [{
          ts, modelRaw: m.model,
          inputTotal: projVals?.tokenUsage ? m.inputTotal : totals.inputTotal,
          cacheRead: projVals?.tokenUsage ? m.cacheRead : totals.cacheRead,
          cacheWrite: projVals?.tokenUsage ? sessionCacheWrite : totals.cacheWrite,
          output: projVals?.tokenUsage ? m.outputTokens : totals.outputTokens,
          billed: projVals?.tokenUsage ? sessionBilled : totals.billedTokens,
        }]
      }
      if (cutoff) {
        reqBuckets = reqBuckets.filter(b => b.ts >= cutoff && b.ts <= nowMs)
        if (!reqBuckets.length) continue
        if (complete && m.turns === null && messages === tlReqs.length) messages = reqBuckets.length
      }
      if (!isSubagent && ts >= latestProjectTs && proj.id !== '__default__') {
        latestProjectTs = ts
        latestProjectId = proj.id
      }
      const { inputTotal, outputTokens, cacheRead, billedTokens } = hdSumBuckets(reqBuckets)
      const totalTokens = inputTotal + outputTokens
      rangeRows.push({
        id,
        ts,
        projectId: proj.id,
        projectLabel: proj.label,
        isSubagent,
        messages,
        totalTokens,
        billedTokens,
        displayTokens: metric === 'billed' ? billedTokens : totalTokens,
        inputTotal,
        cacheRead,
        reqBuckets,
      })
    }
  }

  // Build full in-range projects summary (for project filter dropdown + Projects tab)
  const allProjectMap = new Map()
  let allRangeDisplayTokens = 0
  for (let i = 0; i < rangeRows.length; i += 1) {
    const r = rangeRows[i]
    allRangeDisplayTokens += r.displayTokens
    let entry = allProjectMap.get(r.projectId)
    if (!entry) {
      entry = { id: r.projectId, label: r.projectLabel, tokens: 0, sessions: 0, inputTotal: 0, cacheRead: 0 }
      allProjectMap.set(r.projectId, entry)
    }
    entry.tokens += r.displayTokens
    entry.sessions += 1
    entry.inputTotal += r.inputTotal
    entry.cacheRead += r.cacheRead
  }
  const allProjects = [...allProjectMap.values()]
    .sort((a, b) => (b.tokens - a.tokens) || (b.sessions - a.sessions) || a.label.localeCompare(b.label))
    .map((p) => ({
      id: p.id,
      label: p.label,
      tokens: p.tokens,
      sessions: p.sessions,
      cacheHitRate: p.inputTotal > 0 ? p.cacheRead / p.inputTotal : null,
      sharePct: allRangeDisplayTokens > 0
        ? Math.round((p.tokens / allRangeDisplayTokens) * 100)
        : (rangeRows.length > 0 ? Math.round((p.sessions / rangeRows.length) * 100) : 0),
    }))

  const projectOptions = [
    { id: 'all', label: lang === 'en' ? 'All Projects' : '全部项目', sessions: rangeRows.length, tokens: allRangeDisplayTokens, current: false },
    ...allProjects.map((p) => ({
      id: p.id,
      label: p.label,
      sessions: p.sessions,
      tokens: p.tokens,
      current: Boolean(latestProjectId && p.id === latestProjectId),
    })),
  ]

  // Apply project filter
  const selectedRows = projectId === 'all'
    ? rangeRows
    : rangeRows.filter((r) => r.projectId === projectId)

  let mainSessionCount = 0
  let subagentSessionCount = 0
  let messageCount = 0
  let totalTokens = 0
  let billedTokens = 0
  let displayTokens = 0
  let mainDisplayTokens = 0
  let subagentDisplayTokens = 0
  let totalInput = 0
  let totalCacheRead = 0

  const activeDaySet = new Set()
  const dailyMap = new Map()
  const dayModelMap = new Map()
  const modelMap = new Map()
  const projectMap = new Map()

  const addDayBucket = (dk, tok, sessInc, modelName) => {
    if (!dk) return
    activeDaySet.add(dk)
    let db = dailyMap.get(dk)
    if (!db) {
      db = { tokens: 0, sessions: 0 }
      dailyMap.set(dk, db)
    }
    db.tokens += tok
    db.sessions += sessInc
    if (modelName && tok > 0 && dk >= chartStartKey) {
      let dm = dayModelMap.get(dk)
      if (!dm) {
        dm = Object.create(null)
        dayModelMap.set(dk, dm)
      }
      dm[modelName] = (dm[modelName] || 0) + tok
    }
  }

  for (let i = 0; i < selectedRows.length; i += 1) {
    const r = selectedRows[i]
    if (r.isSubagent) {
      subagentSessionCount += 1
      subagentDisplayTokens += r.displayTokens
    } else {
      mainSessionCount += 1
      mainDisplayTokens += r.displayTokens
    }
    messageCount += r.messages
    totalTokens += r.totalTokens
    billedTokens += r.billedTokens
    displayTokens += r.displayTokens
    totalInput += r.inputTotal
    totalCacheRead += r.cacheRead

    const seenDays = new Set()
    const seenModels = new Set()
    for (const rb of r.reqBuckets) {
      const model = hdShortModelLabel(rb.modelRaw)
      const tokens = metric === 'billed' ? rb.billed : rb.inputTotal + rb.output
      if (rb.ts > 0) {
        const day = hdLocalDateKey(rb.ts)
        addDayBucket(day, tokens, seenDays.has(day) ? 0 : 1, model)
        seenDays.add(day)
      }
      if (!model) continue
      let mb = modelMap.get(model)
      if (!mb) {
        mb = {
          model,
          rawModel: rb.modelRaw,
          tokens: 0,
          subagentTokens: 0,
          sessions: 0,
          inputTotal: 0,
          inputBilled: 0,
          output: 0,
          cacheRead: 0,
          cacheWrite: 0,
        }
        modelMap.set(model, mb)
      }
      mb.tokens += tokens
      if (r.isSubagent) mb.subagentTokens += tokens
      if (!seenModels.has(model)) mb.sessions += 1
      seenModels.add(model)
      mb.inputTotal += rb.inputTotal
      mb.inputBilled += Math.max(0, rb.inputTotal - rb.cacheRead)
      mb.output += rb.output
      mb.cacheRead += rb.cacheRead
      mb.cacheWrite += rb.cacheWrite || 0
    }

    let pb = projectMap.get(r.projectId)
    if (!pb) {
      pb = { id: r.projectId, label: r.projectLabel, tokens: 0, sessions: 0, inputTotal: 0, cacheRead: 0 }
      projectMap.set(r.projectId, pb)
    }
    pb.tokens += r.displayTokens
    pb.sessions += 1
    pb.inputTotal += r.inputTotal
    pb.cacheRead += r.cacheRead
  }

  const sessionCount = selectedRows.length
  let mainSharePct = 0
  let subagentSharePct = 0
  if (displayTokens > 0) {
    mainSharePct = Math.round((mainDisplayTokens / displayTokens) * 100)
    subagentSharePct = Math.max(0, 100 - mainSharePct)
  } else if (sessionCount > 0) {
    mainSharePct = Math.round((mainSessionCount / sessionCount) * 100)
    subagentSharePct = Math.max(0, 100 - mainSharePct)
  }

  const cacheHitRate = totalInput > 0 ? totalCacheRead / totalInput : null

  const models = [...modelMap.values()]
    .sort((a, b) => (b.tokens - a.tokens) || (b.sessions - a.sessions) || a.model.localeCompare(b.model))
    .map((m) => ({
      model: m.model,
      rawModel: m.rawModel,
      tokens: m.tokens,
      subagentTokens: m.subagentTokens,
      input: m.inputTotal,
      inputTotal: m.inputTotal,
      inputDisplay: metric === 'billed' ? m.inputBilled : m.inputTotal,
      output: m.output,
      cacheRead: m.cacheRead,
      cacheWrite: m.cacheWrite,
      sharePct: displayTokens > 0
        ? Math.round((m.tokens / displayTokens) * 100)
        : (sessionCount > 0 ? Math.round((m.sessions / sessionCount) * 100) : 0),
      shareExact: displayTokens > 0
        ? (Math.round((m.tokens / displayTokens) * 1000) / 10).toFixed(1)
        : (sessionCount > 0 ? (Math.round((m.sessions / sessionCount) * 1000) / 10).toFixed(1) : '0.0'),
      sessions: m.sessions,
      cacheHitRate: m.inputTotal > 0 ? m.cacheRead / m.inputTotal : null,
      camp: hdDetectModelCamp(m.model),
    }))

  const projects = [...projectMap.values()]
    .sort((a, b) => (b.tokens - a.tokens) || (b.sessions - a.sessions) || a.label.localeCompare(b.label))
    .map((p) => ({
      id: p.id,
      label: p.label,
      tokens: p.tokens,
      cacheHitRate: p.inputTotal > 0 ? p.cacheRead / p.inputTotal : null,
      sharePct: displayTokens > 0
        ? Math.round((p.tokens / displayTokens) * 100)
        : (sessionCount > 0 ? Math.round((p.sessions / sessionCount) * 100) : 0),
      sessions: p.sessions,
    }))

  const modelDays = [...dayModelMap.keys()]
    .sort()
    .map((date) => ({ date, models: dayModelMap.get(date) }))

  const topModel = models.length > 0 ? models[0].model : ''
  const heatmap = hdBuildHeatmap(dailyMap, nowMs, weeks)
  const book = hdPickUpstreamBook(displayTokens, bookPick, metric, lang)

  return {
    metric,
    rangeDays,
    projectId,
    sessionCount,
    mainSessionCount,
    subagentSessionCount,
    messageCount,
    totalTokens,
    billedTokens,
    displayTokens,
    mainSharePct,
    subagentSharePct,
    activeDays: activeDaySet.size,
    cacheHitRate,
    totalInput,
    totalCacheRead,
    topModel,
    models,
    modelDays,
    projects,
    allProjects,
    projectOptions,
    heatmap,
    book,
    quota: latestQuota,
  }
}

/**
 * Pure geometry calculator aligning `#dsh-prism-home-dashboard` identically
 * to upstream RMvdesi/obsidian-prism:
 *   - Left-aligned to the composer column's left edge (`columnRect.left`)
 *   - Compact width = `min(520, columnWidth)`
 *   - Expanded 2-column width = `columnWidth` (full composer column edge-to-edge)
 */
export function computeHomeDashboardRect(heroRects, mode = 'antigravity', expanded = false) {
  if (!heroRects || !heroRects.scrollRect || mode === 'off') {
    return { visible: false, top: 0, left: 0, width: HD_COMPACT_WIDTH, maxHeight: 0 }
  }
  const scrollRect = heroRects.scrollRect
  const headlineRect = heroRects.headlineRect || null
  const bodyRect = heroRects.bodyRect || null
  const columnRect = heroRects.columnRect || null
  const scrollWidth = Number(scrollRect.width) || 0
  if (scrollWidth < 300) {
    return { visible: false, top: 0, left: 0, width: 0, maxHeight: 0 }
  }

  const colWidth = columnRect && Number.isFinite(columnRect.width) && columnRect.width >= 320
    ? Math.min(Math.floor(columnRect.width), Math.floor(scrollWidth - 24))
    : Math.min(768, Math.floor(scrollWidth - 32))
  const width = expanded
    ? Math.max(320, colWidth)
    : Math.max(280, Math.min(HD_COMPACT_WIDTH, colWidth))

  let left
  if (columnRect && Number.isFinite(columnRect.left)) {
    left = Math.round(columnRect.left)
  } else {
    left = Math.round(scrollRect.left + Math.max(16, (scrollWidth - colWidth) / 2))
  }

  if (mode === 'above') {
    const anchorTop = scrollRect.top + 14
    const targetBottom = headlineRect && Number.isFinite(headlineRect.top)
      ? headlineRect.top - 12
      : (scrollRect.top + Math.min(340, scrollRect.height * 0.45))
    const maxHeight = Math.floor(targetBottom - anchorTop)
    if (maxHeight < 140) {
      return { visible: false, top: Math.round(anchorTop), left, width, maxHeight: Math.max(0, maxHeight) }
    }
    return { visible: true, top: Math.round(anchorTop), left, width, maxHeight }
  }

  // Default: 'antigravity' mode — directly below left-aligned greeting, bounded above workspaceRow/composer
  const headlineBottom = headlineRect && Number.isFinite(headlineRect.bottom)
    ? headlineRect.bottom
    : (scrollRect.top + 88)
  const bodyTop = bodyRect && Number.isFinite(bodyRect.top)
    ? bodyRect.top
    : (scrollRect.bottom - 180)
  const top = Math.round(headlineBottom + 10)
  const maxHeight = Math.floor(bodyTop - headlineBottom - 22)
  if (maxHeight < 140) {
    return { visible: false, top, left, width, maxHeight: Math.max(0, maxHeight) }
  }
  return { visible: true, top, left, width, maxHeight }
}

export function serializeHomeDashboardJson(data) {
  return JSON.stringify(data && typeof data === 'object' ? data : {}, null, 2)
}

export function serializeHomeDashboardCsv(data) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const lines = ['section,name,tokens,sharePct,sessions,cacheHitPct']
  const models = Array.isArray(data?.models) ? data.models : []
  for (let i = 0; i < models.length; i += 1) {
    const m = models[i]
    const ch = m.cacheHitRate !== null && Number.isFinite(m.cacheHitRate) ? Math.round(m.cacheHitRate * 100) : ''
    lines.push(['model', m.model, m.tokens, m.sharePct, m.sessions, ch].map(esc).join(','))
  }
  const projects = Array.isArray(data?.projects) ? data.projects : []
  for (let i = 0; i < projects.length; i += 1) {
    const p = projects[i]
    lines.push(['project', p.label, p.tokens, p.sharePct, p.sessions, ''].map(esc).join(','))
  }
  const heat = Array.isArray(data?.heatmap) ? data.heatmap : []
  for (let i = 0; i < heat.length; i += 1) {
    const c = heat[i]
    if (!c.future && (c.tokens > 0 || c.sessions > 0)) {
      lines.push(['day', c.dateKey, c.tokens, '', c.sessions, ''].map(esc).join(','))
    }
  }
  return lines.join('\n')
}

function hdReadPref(key) {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null
  } catch {
    return null
  }
}

function hdWritePref(key, val) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, String(val))
  } catch { /* ignore */ }
}

function hdIsVisibleNode(el) {
  if (!el || el.nodeType !== 1 || !el.isConnected) return false
  if (el.hidden) return false
  if (typeof el.closest === 'function' && el.closest('[hidden], [inert], [aria-hidden="true"]')) return false
  const getCS = typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
    ? window.getComputedStyle
    : null
  if (getCS) {
    for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
      if (cur.hidden || cur.hasAttribute?.('hidden') || cur.hasAttribute?.('inert') || cur.getAttribute?.('aria-hidden') === 'true') {
        return false
      }
      try {
        const cs = getCS(cur)
        if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse')) return false
      } catch { /* ignore */ }
      if (typeof document !== 'undefined' && (cur === document.body || cur === document.documentElement)) break
    }
  }
  if (typeof el.getBoundingClientRect === 'function') {
    const r = el.getBoundingClientRect()
    if (!r || r.width <= 0 || r.height <= 0) return false
  }
  return true
}

function hdEl(tag, attrs, children) {
  const node = document.createElement(tag)
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue
      if (k === 'className') node.className = v
      else if (k === 'text') node.textContent = String(v)
      else if (k === 'onClick') node.addEventListener('click', v)
      else if (k === 'onChange') node.addEventListener('change', v)
      else node.setAttribute(k, String(v))
    }
  }
  if (Array.isArray(children)) {
    for (let i = 0; i < children.length; i += 1) {
      const c = children[i]
      if (c) node.appendChild(c)
    }
  }
  return node
}

function hdSvg(tag, attrs, children) {
  const node = document.createElementNS(HD_SVG_NS, tag)
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== null && v !== undefined) node.setAttribute(k, String(v))
    }
  }
  if (Array.isArray(children)) {
    for (let i = 0; i < children.length; i += 1) {
      if (children[i]) node.appendChild(children[i])
    }
  }
  return node
}

function hdClearNode(node) {
  while (node && node.firstChild) node.removeChild(node.firstChild)
}

function hdMakeIconSvg(pathData) {
  return hdSvg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, [
    hdSvg('path', { d: pathData }),
  ])
}

function hdApplySwatch(el, spec) {
  if (!el || !spec) return el
  if (el.style && typeof el.style.setProperty === 'function') {
    el.style.setProperty('--op-hd-mc-d', spec.dark)
    el.style.setProperty('--op-hd-mc-l', spec.light)
  }
  return el
}

function hdIsLightTheme() {
  if (typeof document === 'undefined' || !document.body) return false
  return !document.body.hasAttribute('data-ds-dark-theme')
}

function hdCopyOrDownload(text, filename, mime, onFeedback) {
  const fallbackDownload = () => {
    try {
      if (typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        const blob = new Blob([text], { type: mime })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.setAttribute('href', url)
        a.setAttribute('download', filename)
        document.body.appendChild(a)
        a.click()
        if (a.parentNode) a.parentNode.removeChild(a)
        URL.revokeObjectURL(url)
        onFeedback(true)
        return
      }
    } catch { /* ignore */ }
    onFeedback(false)
  }
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(() => onFeedback(true), fallbackDownload)
      return
    }
  } catch { /* fall through */ }
  fallbackDownload()
}

export function createHomeDashboardController(store, ctx) {
  let disposed = false
  let active = false
  let cardEl = null
  let bodyWrapEl = null
  let heatTipEl = null
  let shownHeatCell = null
  let pendingHeatCell = null
  let pendingHeatGrid = null
  let heatTipRaf = 0

  let activeTab = 'overview' // 'overview' | 'models' | 'projects'
  let projectId = 'all'
  let metric = hdReadPref(HOME_DASH_METRIC_KEY) === 'billable' ? 'billed' : 'total'
  let rangeDays = 0 // 0 | 30 | 7
  let isExpanded = hdReadPref(HOME_DASH_EXPAND_KEY) === '1'
  let modelsExpanded = false
  let focusedModelId = ''
  let modelsFocusCtl = null
  const expandedGroups = new Set()
  let bookPick = 0.07
  let wasHero = false
  let exportFeedback = ''
  let feedbackTimer = 0

  // Expand/collapse GPU FLIP animation state
  let animSeq = 0
  let animTimer = 0
  let animCleanTimer = 0
  let animRaf = 0

  let mutObs = null
  let resizeObs = null
  let observedScrollEl = null
  let unsubSessions = null
  let unsubWorkspaces = null
  let rafId = 0
  let lastCardSig = ''
  let lastHeroRef = null
  let lastPosTop = ''
  let lastPosLeft = ''
  let lastPosWidth = ''
  let lastPosMaxH = ''
  let lastCardVis = ''
  let lastCardYield = ''

  const getService = (name) => {
    try {
      if (ctx && typeof ctx.get === 'function') return ctx.get(name)
      return ctx?.[name]
    } catch {
      return undefined
    }
  }

  const readSnapshots = () => {
    let byId = null
    let workspaces = null
    try {
      const sessionsSvc = getService('sessions')
      const snap = sessionsSvc && sessionsSvc.list && typeof sessionsSvc.list.getSnapshot === 'function'
        ? sessionsSvc.list.getSnapshot()
        : null
      byId = snap && snap.byId ? snap.byId : null
    } catch {
      byId = null
    }
    try {
      const wsSvc = getService('workspaces')
      workspaces = wsSvc && wsSvc.list && typeof wsSvc.list.getSnapshot === 'function'
        ? wsSvc.list.getSnapshot()
        : (wsSvc && typeof wsSvc.getSnapshot === 'function' ? wsSvc.getSnapshot() : null)
    } catch {
      workspaces = null
    }
    return { byId, workspaces }
  }

  const findVisibleHero = () => {
    if (typeof document === 'undefined') return null
    const heroSel = '[data-phase="hero"] [data-conversation-scroll], [data-conversation-content][data-content-phase="hero"]:not([data-conversation-variant="embedded"]) [data-conversation-scroll]'
    let candidates = []
    if (typeof document.querySelectorAll === 'function') {
      candidates = Array.from(document.querySelectorAll(heroSel))
    } else if (typeof document.querySelector === 'function') {
      const hit = document.querySelector('[data-phase="hero"] [data-conversation-scroll]')
        || document.querySelector('[data-conversation-content][data-content-phase="hero"]:not([data-conversation-variant="embedded"]) [data-conversation-scroll]')
      if (hit) candidates = [hit]
    }
    let scrollEl = null
    for (let i = 0; i < candidates.length; i += 1) {
      const cand = candidates[i]
      if (!cand || cand.closest?.('[data-conversation-variant="embedded"]')) continue
      if (hdIsVisibleNode(cand)) {
        scrollEl = cand
        break
      }
    }
    if (!scrollEl) return null
    const headlineEl = scrollEl.querySelector('[class*="_headline"]')
    const bodyEl = scrollEl.querySelector('[class*="_heroWorkspaceRow"]')
      || scrollEl.querySelector('[data-composer-card]')
      || scrollEl.querySelector('[data-composer-seat] [contenteditable]')
      || null
    const columnEl = scrollEl.querySelector('[data-composer-card]')
      || scrollEl.querySelector('[class*="_stack"]')
      || scrollEl.querySelector('[class*="_composerHero"]')
      || null
    return { scrollEl, headlineEl, bodyEl, columnEl }
  }

  const setHeroAttr = (on) => {
    const root = typeof document !== 'undefined' ? document.documentElement : null
    if (!root) return
    if (on) root.setAttribute(HD_HERO_ATTR, '1')
    else root.removeAttribute(HD_HERO_ATTR)
  }

  const resetAnimInline = () => {
    if (!cardEl) return
    cardEl.removeAttribute('data-op-hd-anim')
    const st = cardEl.style
    if (!st) return
    st.transition = ''
    st.transform = ''
    st.transformOrigin = ''
    st.clipPath = ''
    st.willChange = ''
  }

  const cancelPanelAnim = () => {
    animSeq += 1
    if (animTimer) { clearTimeout(animTimer); animTimer = 0 }
    if (animCleanTimer) { clearTimeout(animCleanTimer); animCleanTimer = 0 }
    if (animRaf && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(animRaf); animRaf = 0 }
    resetAnimInline()
    return animSeq
  }

  const isMotionOff = () => {
    const root = typeof document !== 'undefined' ? document.documentElement : null
    if (root && root.getAttribute('data-dsh-prism-motion') === 'off') return true
    try {
      if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
        return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches)
      }
    } catch { /* ignore */ }
    return false
  }

  const hideHeatTip = () => {
    shownHeatCell = null
    pendingHeatCell = null
    pendingHeatGrid = null
    if (heatTipRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(heatTipRaf)
      heatTipRaf = 0
    }
    if (heatTipEl) heatTipEl.removeAttribute('data-shown')
  }

  const flushHeatTip = () => {
    heatTipRaf = 0
    const cell = pendingHeatCell
    const grid = pendingHeatGrid
    const tipText = cell && cell.isConnected !== false && grid && heatTipEl ? cell.getAttribute('data-tip') : ''
    if (!tipText) return
    shownHeatCell = cell
    const gW = grid.clientWidth || 480
    const gH = grid.clientHeight || 96
    const cL = cell.offsetLeft || 0
    const cT = cell.offsetTop || 0
    const cW = cell.offsetWidth || 14
    const cH = cell.offsetHeight || 14
    const estW = Math.max(92, Math.min(240, tipText.length * 6.8 + 18))
    const left = Math.min(Math.max(cL + (cW - estW) * 0.5, 0), Math.max(0, gW - estW))
    const bH = gH - cT - cH
    const top = bH > cT && bH >= 30 ? cT + cH + 6 : cT - 30
    heatTipEl.style.transform = `translate3d(${Math.round(left)}px,${Math.round(top)}px,0)`
    if (heatTipEl.textContent !== tipText) heatTipEl.textContent = tipText
    heatTipEl.setAttribute('data-shown', 'true')
  }

  const showHeatTip = (cell, grid) => {
    if (!cell || !heatTipEl || cell === shownHeatCell) return
    pendingHeatCell = cell
    pendingHeatGrid = grid
    if (typeof requestAnimationFrame === 'function') {
      if (!heatTipRaf) heatTipRaf = requestAnimationFrame(flushHeatTip)
    } else {
      flushHeatTip()
    }
  }

  const ensureCard = () => {
    if (cardEl && cardEl.isConnected && bodyWrapEl && bodyWrapEl.parentNode === cardEl) return cardEl
    if (typeof document === 'undefined' || !document.body) return null
    const existing = document.getElementById(HOME_DASH_ID)
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
    cardEl = hdEl('section', {
      id: HOME_DASH_ID,
      role: 'region',
      'data-visible': '0',
      'data-expanded': isExpanded ? '1' : '0',
    })
    bodyWrapEl = hdEl('div', { className: 'op-hd-panel-body' })
    cardEl.appendChild(bodyWrapEl)
    document.body.appendChild(cardEl)
    return cardEl
  }

  const removeCard = () => {
    cancelPanelAnim()
    hideHeatTip()
    lastCardSig = ''
    lastPosTop = ''
    lastPosLeft = ''
    lastPosWidth = ''
    lastPosMaxH = ''
    lastCardVis = ''
    lastCardYield = ''
    modelsFocusCtl = null
    if (feedbackTimer) { clearTimeout(feedbackTimer); feedbackTimer = 0 }
    exportFeedback = ''
    if (cardEl && cardEl.parentNode) cardEl.parentNode.removeChild(cardEl)
    cardEl = null
    bodyWrapEl = null
    heatTipEl = null
  }

  let lastTrackedSessionId = null
  const bindDataSubscriptions = () => {
    if (!unsubSessions) {
      try {
        const s = getService('sessions')
        if (s && s.list && typeof s.list.subscribe === 'function') {
          unsubSessions = s.list.subscribe(() => {
            const curId = s.active?.getSnapshot?.() ?? s.currentId ?? null
            const switched = curId !== lastTrackedSessionId
            lastTrackedSessionId = curId
            if (wasHero || switched) scheduleUpdate()
          })
        }
      } catch { /* ignore */ }
    }
    if (!unsubWorkspaces) {
      try {
        const w = getService('workspaces')
        if (w && w.list && typeof w.list.subscribe === 'function') {
          unsubWorkspaces = w.list.subscribe(() => { if (wasHero) scheduleUpdate() })
        }
      } catch { /* ignore */ }
    }
  }

  const unbindDataSubscriptions = () => {
    try { unsubSessions?.() } catch { /* ignore */ }
    unsubSessions = null
    try { unsubWorkspaces?.() } catch { /* ignore */ }
    unsubWorkspaces = null
  }

  const positionCard = (hero, mode) => {
    if (!hero || !cardEl) return
    const scrollRect = typeof hero.scrollEl.getBoundingClientRect === 'function'
      ? hero.scrollEl.getBoundingClientRect()
      : null
    const headlineRect = hero.headlineEl && typeof hero.headlineEl.getBoundingClientRect === 'function'
      ? hero.headlineEl.getBoundingClientRect()
      : null
    const bodyRect = hero.bodyEl && typeof hero.bodyEl.getBoundingClientRect === 'function'
      ? hero.bodyEl.getBoundingClientRect()
      : null
    const columnRect = hero.columnEl && typeof hero.columnEl.getBoundingClientRect === 'function'
      ? hero.columnEl.getBoundingClientRect()
      : null
    const rect = computeHomeDashboardRect({ scrollRect, headlineRect, bodyRect, columnRect }, mode, isExpanded)

    if (!rect.visible) {
      if (lastCardVis !== '0') {
        cardEl.setAttribute('data-visible', '0')
        lastCardVis = '0'
      }
      if (lastCardYield !== '0') {
        cardEl.removeAttribute('data-op-hd-yield')
        lastCardYield = '0'
      }
      return
    }

    // Read trigger-menu & card height BEFORE mutating inline styles to avoid write-then-read layout thrash
    let shouldYield = false
    try {
      const triggerMenu = typeof hero.scrollEl.querySelector === 'function'
        ? hero.scrollEl.querySelector('[data-trigger-menu]')
        : null
      if (
        triggerMenu
        && !triggerMenu.hidden
        && triggerMenu.getAttribute?.('aria-hidden') !== 'true'
        && typeof triggerMenu.getBoundingClientRect === 'function'
      ) {
        const mr = triggerMenu.getBoundingClientRect()
        if (mr && mr.height > 0 && mr.width > 0) {
          const cr = typeof cardEl.getBoundingClientRect === 'function' ? cardEl.getBoundingClientRect() : null
          const cardBottom = (cr && cr.height > 0)
            ? Math.min(rect.top + cr.height, rect.top + rect.maxHeight)
            : (rect.top + rect.maxHeight)
          if (mr.top < cardBottom + 4) shouldYield = true
        }
      }
    } catch { /* ignore */ }

    const nextTop = `${rect.top}px`
    const nextLeft = `${rect.left}px`
    const nextWidth = `${rect.width}px`
    const nextMaxH = `${rect.maxHeight}px`
    if (nextTop !== lastPosTop) { cardEl.style.setProperty('--op-hd-top', nextTop); lastPosTop = nextTop }
    if (nextLeft !== lastPosLeft) { cardEl.style.setProperty('--op-hd-left', nextLeft); lastPosLeft = nextLeft }
    if (nextWidth !== lastPosWidth) { cardEl.style.setProperty('--op-hd-width', nextWidth); lastPosWidth = nextWidth }
    if (nextMaxH !== lastPosMaxH) { cardEl.style.setProperty('--op-hd-max-h', nextMaxH); lastPosMaxH = nextMaxH }
    if (lastCardVis !== '1') {
      cardEl.setAttribute('data-visible', '1')
      lastCardVis = '1'
    }
    const nextYield = shouldYield ? '1' : '0'
    if (nextYield !== lastCardYield) {
      if (shouldYield) cardEl.setAttribute('data-op-hd-yield', '1')
      else cardEl.removeAttribute('data-op-hd-yield')
      lastCardYield = nextYield
    }
  }

  const toggleExpandAnimated = () => {
    const nextExpanded = !isExpanded
    const seq = cancelPanelAnim()
    const canMeasure = Boolean(cardEl && typeof cardEl.getBoundingClientRect === 'function')
    const firstRect = canMeasure ? cardEl.getBoundingClientRect() : null
    const hasGeom = Boolean(firstRect && firstRect.width > 0 && firstRect.height > 0)

    const commit = () => {
      isExpanded = nextExpanded
      hdWritePref(HOME_DASH_EXPAND_KEY, isExpanded ? '1' : '0')
      if (cardEl) cardEl.setAttribute('data-expanded', isExpanded ? '1' : '0')
      lastCardSig = ''
      const cfg = store.get()
      if (lastHeroRef) positionCard(lastHeroRef, cfg.homeDashboardMode || 'antigravity')
      renderAll(true)
    }

    if (!cardEl || !hasGeom || typeof requestAnimationFrame !== 'function' || isMotionOff()) {
      commit()
      return
    }

    if (nextExpanded) {
      commit()
      const lastRect = cardEl.getBoundingClientRect()
      const dx = Math.round(firstRect.left - lastRect.left)
      const dy = Math.round(firstRect.top - lastRect.top)
      const clipRight = Math.max(0, Math.round(lastRect.width - firstRect.width))
      const clipBottom = Math.max(0, Math.round(lastRect.height - firstRect.height))
      if (clipRight <= 2 && Math.abs(dx) <= 1 && Math.abs(dy) <= 1) return
      cardEl.setAttribute('data-op-hd-anim', 'expand')
      const st = cardEl.style
      st.willChange = 'transform, clip-path'
      st.transition = 'none'
      st.transformOrigin = '0 0'
      st.transform = `translate3d(${dx}px,${dy}px,0)`
      st.clipPath = `inset(0 ${clipRight}px ${clipBottom}px 0 round 13px)`
      void cardEl.offsetWidth
      animRaf = requestAnimationFrame(() => {
        animRaf = 0
        if (animSeq !== seq || !cardEl) return
        st.transition = `transform ${HD_EXPAND_MS}ms cubic-bezier(.22,1,.36,1),clip-path ${HD_EXPAND_MS}ms cubic-bezier(.22,1,.36,1)`
        st.transform = 'translate3d(0,0,0)'
        st.clipPath = 'inset(0 0 0 0 round 13px)'
      })
      animCleanTimer = setTimeout(() => {
        animCleanTimer = 0
        if (animSeq !== seq) return
        cancelPanelAnim()
      }, HD_EXPAND_MS + 145)
      return
    }

    const hasSidePane = Boolean(cardEl.querySelector && cardEl.querySelector('.op-hd-hs-side'))
    const finishCollapse = () => {
      if (animSeq !== seq || !cardEl) return
      resetAnimInline()
      commit()
      cardEl.setAttribute('data-op-hd-anim', 'collapse-in')
      const st = cardEl.style
      st.willChange = 'transform'
      st.transition = 'none'
      st.transformOrigin = '0 0'
      st.transform = 'translate3d(0,0,0) scale(1.015,.994)'
      void cardEl.offsetWidth
      animRaf = requestAnimationFrame(() => {
        animRaf = 0
        if (animSeq !== seq || !cardEl) return
        st.transition = `transform ${HD_COLLAPSE_SETTLE_MS}ms cubic-bezier(.22,1,.36,1)`
        st.transform = 'translate3d(0,0,0) scale(1,1)'
      })
      animCleanTimer = setTimeout(() => {
        animCleanTimer = 0
        if (animSeq !== seq) return
        cancelPanelAnim()
      }, HD_COLLAPSE_SETTLE_MS + 35)
    }

    if (hasSidePane && firstRect.width > HD_COMPACT_WIDTH + 2) {
      const targetClip = Math.max(0, Math.round(firstRect.width - HD_COMPACT_WIDTH))
      cardEl.setAttribute('data-op-hd-anim', 'collapse-out')
      const st = cardEl.style
      st.willChange = 'clip-path'
      st.transition = 'none'
      st.clipPath = 'inset(0 0 0 0 round 13px)'
      void cardEl.offsetWidth
      animRaf = requestAnimationFrame(() => {
        animRaf = 0
        if (animSeq !== seq || !cardEl) return
        st.transition = `clip-path ${HD_COLLAPSE_FADE_MS}ms cubic-bezier(.32,0,.67,0)`
        st.clipPath = `inset(0 ${targetClip}px 0 0 round 13px)`
      })
      animTimer = setTimeout(() => {
        animTimer = 0
        finishCollapse()
      }, HD_COLLAPSE_FADE_MS + 8)
      return
    }

    finishCollapse()
  }

  const triggerExportToast = (ok, t) => {
    exportFeedback = ok ? t('hdExportCopied') : t('hdExportFailed')
    if (feedbackTimer) clearTimeout(feedbackTimer)
    feedbackTimer = setTimeout(() => {
      exportFeedback = ''
      renderAll(true)
    }, 1800)
    renderAll(true)
  }

  const buildKpiStats = (data, t) => {
    const tokLabel = data.metric === 'billed' ? t('hdKpiBilledTokens') : t('hdKpiTotalTokens')
    const subShareText = data.subagentSessionCount > 0 && data.displayTokens > 0
      ? `${t('hdMainSession')} ${data.mainSharePct}% · ${t('hdSubagent')} ${data.subagentSharePct}%`
      : t('hdLocalOnly')
    const sessSub = data.subagentSessionCount > 0
      ? `${t('hdMainShort')} ${data.mainSessionCount} · ${t('hdSubShort')} ${data.subagentSessionCount}`
      : ''
    const cacheVal = data.cacheHitRate !== null ? hdFormatPct(data.cacheHitRate, 1) : '—'
    const cacheTitle = data.cacheHitRate !== null
      ? `${t('hdCacheShort')}: ${hdFormatTokens(data.totalCacheRead)} / ${hdFormatTokens(data.totalInput)}`
      : '—'
    const topModel = data.topModel || '—'

    const specs = [
      ['sessions', t('hdKpiSessions'), hdFormatCount(data.sessionCount), `${data.sessionCount} ${t('hdUnitSessions')}`, sessSub],
      ['calls', t('hdKpiMessages'), hdFormatCount(data.messageCount), String(data.messageCount), ''],
      ['tokens', tokLabel, hdFormatTokens(data.displayTokens), `${hdFormatCount(data.displayTokens)} ${t('hdTokenUnit')}`, subShareText],
      ['days', t('hdKpiActiveDays'), hdFormatCount(data.activeDays), `${data.activeDays} ${t('hdUnitDays')}`, ''],
      ['cache', t('hdKpiCacheHit'), cacheVal, cacheTitle, t('hdLocalOnly')],
      ['model', t('hdKpiTopModel'), topModel, data.models[0]?.rawModel || topModel, ''],
    ]

    return hdEl('div', { className: 'op-hd-stats' }, specs.map(([key, label, value, tip, sub]) => {
      const valEl = hdEl('span', { className: 'op-hd-stat-value', text: value, title: tip })
      const subEl = sub ? hdEl('span', { className: 'op-hd-stat-sub', text: sub, title: tip }) : null
      return hdEl('div', { className: 'op-hd-stat', 'data-stat': key }, [
        hdEl('span', { className: 'op-hd-stat-label', text: label }),
        valEl,
        subEl,
      ])
    }))
  }

  const buildHeatmap = (data, lang, t) => {
    hideHeatTip()
    const heat = hdEl('div', {
      className: 'op-hd-heat',
      role: 'img',
      'aria-label': t('hdHeatmapAria'),
      'data-local-only': '1',
    })
    const unitTok = t('hdTokenUnit')
    for (let i = 0; i < data.heatmap.length; i += 1) {
      const c = data.heatmap[i]
      const tip = `${hdShortDate(c.dateKey, lang)} — ${hdFormatTokens(c.tokens)} ${unitTok}`
      heat.appendChild(hdEl('span', {
        className: 'op-hd-heat-cell',
        'data-level': String(c.level),
        'data-tip': tip,
        'aria-label': tip,
      }))
    }
    heatTipEl = hdEl('span', { className: 'op-hd-heat-hint', 'aria-hidden': 'true' })
    heat.appendChild(heatTipEl)
    heat.addEventListener('mouseover', (ev) => {
      const cell = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('.op-hd-heat-cell') : null
      if (cell) showHeatTip(cell, heat)
    })
    heat.addEventListener('mouseleave', hideHeatTip)
    return heat
  }

  const buildExpandedSidePane = (data, t) => {
    const hasQuota = Boolean(data.quota && (data.quota.fiveHour || data.quota.weekly))
    const side = hdEl('div', {
      className: 'op-hd-hs-side',
      role: 'region',
      'aria-label': hasQuota ? t('hdSideQuotasTitle') : t('hdSidePulseTitle'),
    })

    const sideTitle = hdEl('span', { className: 'op-hd-hs-side-title' }, [
      hdEl('i', { className: 'op-hd-hs-dot', 'aria-hidden': 'true' }),
      hdEl('span', { text: hasQuota ? t('hdSideQuotasTitle') : t('hdSidePulseTitle') }),
    ])
    const sideActs = hdEl('div', { className: 'op-hd-hs-side-acts' }, [
      exportFeedback ? hdEl('span', { className: 'op-hd-toast', text: exportFeedback }) : null,
      hdEl('button', {
        type: 'button',
        className: 'op-hd-hs-sync',
        text: t('hdExportJson'),
        onClick: () => hdCopyOrDownload(serializeHomeDashboardJson(data), 'dsh-usage-dashboard.json', 'application/json', (ok) => triggerExportToast(ok, t)),
      }),
      hdEl('button', {
        type: 'button',
        className: 'op-hd-hs-sync',
        text: t('hdExportCsv'),
        onClick: () => hdCopyOrDownload(serializeHomeDashboardCsv(data), 'dsh-usage-dashboard.csv', 'text/csv', (ok) => triggerExportToast(ok, t)),
      }),
    ])
    side.appendChild(hdEl('div', { className: 'op-hd-hs-side-head' }, [sideTitle, sideActs]))

    const poolsWrap = hdEl('div', { className: 'op-hd-hs-pools' })

    if (hasQuota) {
      const wins = []
      if (data.quota.fiveHour) wins.push([t('hdFiveHour'), data.quota.fiveHour])
      if (data.quota.weekly) wins.push([t('hdWeekly'), data.quota.weekly])
      let minRem = 1
      for (let i = 0; i < wins.length; i += 1) {
        const rem = Math.max(0, Math.min(1, 1 - wins[i][1].fraction))
        if (rem < minRem) minRem = rem
      }
      const pace = minRem <= 0.15 ? ['low', t('hdQuotaLow')] : minRem <= 0.35 ? ['tight', t('hdQuotaTight')] : ['ok', t('hdQuotaHealthy')]
      const tracksEl = hdEl('div', { className: 'op-hd-hs-tracks' }, wins.map(([lbl, w]) => {
        const rem = Math.max(0, Math.min(1, 1 - w.fraction))
        const fill = hdEl('i', { className: 'op-hd-hs-fill' })
        fill.style.width = `${(rem * 100).toFixed(1)}%`
        return hdEl('div', { className: 'op-hd-hs-track' }, [
          hdEl('div', { className: 'op-hd-hs-track-row' }, [
            hdEl('span', { className: 'op-hd-hs-track-lbl', text: lbl }),
            hdEl('span', { className: 'op-hd-hs-track-val', text: `${Math.round(rem * 100)}%` }),
          ]),
          hdEl('div', { className: 'op-hd-hs-bar' }, [fill]),
        ])
      }))
      poolsWrap.appendChild(hdEl('div', { className: 'op-hd-hs-pool', 'data-kind': 'deepseek' }, [
        hdEl('div', { className: 'op-hd-hs-pool-head' }, [
          hdEl('span', { className: 'op-hd-hs-pool-name', text: t('hdSideQuotasTitle') }),
          hdEl('span', { className: 'op-hd-hs-pace', 'data-pace': pace[0], text: pace[1] }),
        ]),
        tracksEl,
      ]))
    }

    // Top Models pool cards (exact upstream `ag-cs-hs-pool` geometry)
    const topModels = data.models.slice(0, hasQuota ? 2 : 3)
    if (topModels.length > 0) {
      for (let i = 0; i < topModels.length; i += 1) {
        const m = topModels[i]
        const fill = hdEl('i', { className: 'op-hd-hs-fill' })
        fill.style.width = `${Math.max(4, Math.min(100, m.sharePct))}%`
        const cacheBadge = m.cacheHitRate !== null ? `${Math.round(m.cacheHitRate * 100)}% ${t('hdCacheShort')}` : `${m.sessions} ${t('hdUnitSessions')}`
        poolsWrap.appendChild(hdEl('button', {
          type: 'button',
          className: 'op-hd-hs-pool op-hd-hs-pool-btn',
          'data-kind': m.camp || 'other',
          title: m.rawModel || m.model,
          onClick: () => {
            focusedModelId = m.model
            activeTab = 'models'
            renderAll(true)
          },
        }, [
          hdEl('div', { className: 'op-hd-hs-pool-head' }, [
            hdEl('span', { className: 'op-hd-hs-pool-name', text: m.model }),
            hdEl('span', { className: 'op-hd-hs-pace', 'data-pace': 'ok', text: `${m.shareExact}%` }),
          ]),
          hdEl('div', { className: 'op-hd-hs-track' }, [
            hdEl('div', { className: 'op-hd-hs-track-row' }, [
              hdEl('span', { className: 'op-hd-hs-track-lbl', text: cacheBadge }),
              hdEl('span', { className: 'op-hd-hs-track-val', text: hdFormatTokens(m.tokens) }),
            ]),
            hdEl('div', { className: 'op-hd-hs-bar' }, [fill]),
          ]),
        ]))
      }
    } else {
      poolsWrap.appendChild(hdEl('div', { className: 'op-hd-empty', text: t('hdEmptyData') }))
    }
    side.appendChild(poolsWrap)

    const summaryText = `${t('hdSideModelsCount').replace('{n}', String(data.models.length))} · ${t('hdSideProjectsCount').replace('{n}', String(data.allProjects.length))}`
    const inspectBtn = hdEl('button', {
      type: 'button',
      className: 'op-hd-hs-inspect',
      onClick: () => {
        activeTab = activeTab === 'projects' ? 'models' : 'projects'
        renderAll(true)
      },
    }, [
      hdEl('span', { text: t('hdSideInspect') }),
      hdMakeIconSvg('M9 6l6 6-6 6'),
    ])
    side.appendChild(hdEl('div', { className: 'op-hd-hs-side-foot' }, [
      hdEl('span', { className: 'op-hd-hs-summary' }, [
        hdEl('i', { className: 'op-hd-hs-dot', 'aria-hidden': 'true' }),
        hdEl('span', { text: summaryText }),
      ]),
      inspectBtn,
    ]))

    return side
  }

  // Upstream PR #574: base-model grouping + expandable OKLCH tier ladder + stacked chart focus
  const buildModelsView = (data, lang, t) => {
    const models = data.models || []
    if (models.length === 0) {
      modelsFocusCtl = null
      return hdEl('div', { className: 'op-hd-empty', text: t('hdEmptyData') })
    }

    const grouped = groupHomeModels(models, data.modelDays || [])
    const groups = grouped.groups
    const columns = grouped.cols
    const totalAll = grouped.totalTokens

    const groupById = new Map()
    const tierByKey = new Map()
    const rawModelToFocus = new Map()
    for (let gi = 0; gi < groups.length; gi += 1) {
      const g = groups[gi]
      groupById.set(g.id, g)
      for (let ti = 0; ti < g.tiers.length; ti += 1) {
        const tier = g.tiers[ti]
        tierByKey.set(tier.key, { group: g, tier })
        for (let si = 0; si < tier.sourceModels.length; si += 1) {
          const srcId = tier.sourceModels[si]
          rawModelToFocus.set(
            srcId,
            g.multi
              ? { kind: 'tier', groupId: g.id, tierKey: tier.key, id: tier.key }
              : { kind: 'group', groupId: g.id, tierKey: '', id: g.id },
          )
        }
      }
    }

    const extraBaseIds = []
    for (let ci = 0; ci < columns.length; ci += 1) {
      const dm = columns[ci].models || {}
      for (const baseId of Object.keys(dm)) {
        if (!groupById.has(baseId)) extraBaseIds.push(baseId)
      }
    }
    const extraColours = extraBaseIds.length > 0 ? hdResolveModelColours(extraBaseIds) : Object.create(null)
    const groupColorOf = (baseId) => {
      const g = groupById.get(baseId)
      if (g) return g.color
      return extraColours[baseId] || { idx: 0, dark: '#4F8BFF', light: '#2563EB', camp: 'other' }
    }

    const applyTierSwatch = (el, baseColor, tierColor, useTierOklch) => {
      hdApplySwatch(el, baseColor)
      if (useTierOklch && tierColor && el?.style && typeof el.style.setProperty === 'function') {
        el.style.setProperty('--op-hd-tier-d', tierColor.dark)
        el.style.setProperty('--op-hd-tier-l', tierColor.light)
        el.setAttribute('data-has-tier-color', '1')
      } else if (el && typeof el.removeAttribute === 'function') {
        el.removeAttribute('data-has-tier-color')
      }
      return el
    }

    const resolveFocus = (raw) => {
      if (!raw) return null
      if (typeof raw === 'object') {
        if (raw.kind === 'tier' && raw.tierKey && tierByKey.has(raw.tierKey)) {
          const hit = tierByKey.get(raw.tierKey)
          return { kind: 'tier', groupId: hit.group.id, tierKey: hit.tier.key, id: hit.tier.key }
        }
        if (raw.kind === 'group' && raw.groupId && (groupById.has(raw.groupId) || extraColours[raw.groupId])) {
          return { kind: 'group', groupId: raw.groupId, tierKey: '', id: raw.groupId }
        }
        return null
      }
      const key = String(raw)
      if (tierByKey.has(key)) {
        const hit = tierByKey.get(key)
        return { kind: 'tier', groupId: hit.group.id, tierKey: hit.tier.key, id: hit.tier.key }
      }
      if (groupById.has(key) || extraColours[key]) {
        return { kind: 'group', groupId: key, tierKey: '', id: key }
      }
      if (rawModelToFocus.has(key)) {
        return rawModelToFocus.get(key)
      }
      return null
    }

    let activeFocus = resolveFocus(focusedModelId)
    focusedModelId = activeFocus ? activeFocus.id : ''
    if (activeFocus && activeFocus.kind === 'tier') {
      expandedGroups.add(activeFocus.groupId)
    }

    const lightNow = hdIsLightTheme()
    const wrap = hdEl('div', {
      className: 'op-hd-models-wrap',
      'data-has-focus': activeFocus ? '1' : '0',
      'data-focused-model': activeFocus ? activeFocus.id : '',
      'data-focus-kind': activeFocus ? activeFocus.kind : '',
    })

    const interactiveTargets = []
    let trendAreaEl = null
    let trendLineEl = null
    let peakDotEl = null
    let dayTotals = []
    let chartTop = 0

    const focusSwatch = hdEl('span', { className: 'op-hd-focus-swatch' })
    const focusText = hdEl('span', { className: 'op-hd-focus-text' })
    const focusResetBtn = hdEl('button', {
      type: 'button',
      className: 'op-hd-focus-reset',
      text: t('hdFocusReset'),
      onClick: (ev) => {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation()
        setFocus(null)
      },
    })
    const focusBar = hdEl('div', { className: 'op-hd-focus-bar' }, [
      hdEl('span', { className: 'op-hd-focus-info' }, [focusSwatch, focusText]),
      focusResetBtn,
    ])
    focusBar.hidden = !activeFocus

    const updateFocusUi = (nextRaw) => {
      activeFocus = resolveFocus(nextRaw)
      focusedModelId = activeFocus ? activeFocus.id : ''
      wrap.setAttribute('data-has-focus', activeFocus ? '1' : '0')
      wrap.setAttribute('data-focused-model', activeFocus ? activeFocus.id : '')
      wrap.setAttribute('data-focus-kind', activeFocus ? activeFocus.kind : '')

      for (let i = 0; i < interactiveTargets.length; i += 1) {
        const item = interactiveTargets[i]
        const targetKind = item.getAttribute('data-target-kind') || ''
        const gId = item.getAttribute('data-group-id') || ''
        const tKey = item.getAttribute('data-tier-key') || ''
        if (!activeFocus) {
          item.setAttribute('data-focus', 'none')
        } else if (activeFocus.kind === 'group') {
          item.setAttribute('data-focus', gId === activeFocus.groupId ? 'active' : 'dim')
        } else if (targetKind === 'group-row') {
          item.setAttribute('data-focus', gId === activeFocus.groupId ? 'parent' : 'dim')
        } else if (targetKind === 'dot') {
          const ci = Number(item.getAttribute('data-col-idx'))
          const colHit = Number.isInteger(ci) && columns[ci] && (columns[ci].tiers[activeFocus.tierKey] || 0) > 0
          item.setAttribute('data-focus', colHit ? 'active' : 'dim')
        } else {
          item.setAttribute('data-focus', tKey === activeFocus.tierKey ? 'active' : 'dim')
        }
      }

      if (activeFocus) {
        if (activeFocus.kind === 'tier') {
          const hit = tierByKey.get(activeFocus.tierKey)
          const g = hit?.group
          const tier = hit?.tier
          applyTierSwatch(focusSwatch, g?.color || groupColorOf(activeFocus.groupId), tier?.color, true)
          const badge = hdFormatTierBadge(tier?.tier || '', lang)
          const detail = tier ? ` (${hdFormatTokens(tier.tokens)}${totalAll > 0 ? ` · ${tier.shareExact}%` : ''})` : ''
          focusText.textContent = `${t('hdFocusLabel')}: ${g ? g.baseId : activeFocus.groupId} · ${badge}${detail}`
        } else {
          const g = groupById.get(activeFocus.groupId)
          applyTierSwatch(focusSwatch, groupColorOf(activeFocus.groupId), null, false)
          const detail = g ? ` (${hdFormatTokens(g.tokens)}${totalAll > 0 ? ` · ${g.shareExact}%` : ''})` : ''
          focusText.textContent = `${t('hdFocusLabel')}: ${g ? g.label : activeFocus.groupId}${detail}`
        }
      }
      focusBar.hidden = !activeFocus

      if (trendLineEl && trendAreaEl && columns.length > 0 && chartTop > 0) {
        const series = !activeFocus
          ? dayTotals
          : activeFocus.kind === 'tier'
            ? columns.map((col) => (col.tiers && col.tiers[activeFocus.tierKey]) || 0)
            : columns.map((col) => (col.models && col.models[activeFocus.groupId]) || 0)
        const { lineD, areaD } = hdBuildSplinePaths(series, chartTop, columns.length)
        trendAreaEl.setAttribute('d', areaD)
        trendLineEl.setAttribute('d', lineD)
        if (peakDotEl) {
          let pVal = 0
          let pIdx = 0
          for (let i = 0; i < series.length; i += 1) {
            if (series[i] > pVal) { pVal = series[i]; pIdx = i }
          }
          peakDotEl.style.left = `${columns.length < 2 ? 50 : ((pIdx + 0.5) / columns.length) * 100}%`
          peakDotEl.style.bottom = `${Math.min(99, (pVal / chartTop) * 100).toFixed(2)}%`
        }
      }
    }

    const setFocus = (nextRaw) => {
      const resolved = resolveFocus(nextRaw)
      const isSame = Boolean(resolved && activeFocus && resolved.kind === activeFocus.kind && resolved.id === activeFocus.id)
      updateFocusUi(isSame ? null : resolved)
    }

    if (columns.length > 0) {
      let peak = 0
      let peakIdx = -1
      dayTotals = columns.map((col, ci) => {
        const sum = col.total || 0
        if (sum > peak) { peak = sum; peakIdx = ci }
        return sum
      })
      chartTop = hdAxisMax(peak)

      const plot = hdEl('div', { className: 'op-hd-chart-plot' })
      const bars = hdEl('div', { className: 'op-hd-chart-bars' })

      const tickPoints = [1, 0.75, 0.5, 0.25, 0]
      for (let ti = 0; ti < tickPoints.length; ti += 1) {
        const at = tickPoints[ti]
        const tick = hdEl('span', { className: 'op-hd-chart-tick', text: chartTop > 0 ? hdFormatTokens(chartTop * at) : '' })
        tick.style.bottom = `${at * 100}%`
        plot.appendChild(tick)
      }

      const dayTopGroups = []
      for (let ci = 0; ci < columns.length; ci += 1) {
        const col = columns[ci]
        const dayTotal = dayTotals[ci]
        const colEl = hdEl('span', {
          className: 'op-hd-chart-col',
          title: `${hdShortDate(col.date, lang)} · ${hdFormatTokens(dayTotal)}`,
        })
        colEl.style.height = `${chartTop > 0 ? (dayTotal / chartTop) * 100 : 0}%`

        const sortedGroupsForDay = Object.keys(col.models || {})
          .map((gId) => [gId, col.models[gId]])
          .sort((a, b) => (b[1] - a[1]) || a[0].localeCompare(b[0]))
        if (sortedGroupsForDay[0]) dayTopGroups[ci] = sortedGroupsForDay[0][0]

        for (let gi = 0; gi < sortedGroupsForDay.length; gi += 1) {
          const [gId, gDayTok] = sortedGroupsForDay[gi]
          const gObj = groupById.get(gId)
          const baseColor = groupColorOf(gId)

          if (gObj && gObj.multi) {
            for (let ti = 0; ti < gObj.tiers.length; ti += 1) {
              const tier = gObj.tiers[ti]
              const tierTok = (col.tiers && col.tiers[tier.key]) || 0
              if (tierTok <= 0) continue
              const seg = applyTierSwatch(
                hdEl('span', {
                  className: 'op-hd-chart-seg',
                  'data-target-kind': 'seg',
                  'data-group-id': gId,
                  'data-tier-key': tier.key,
                  'data-model-id': tier.model,
                  title: `${gObj.baseId} · ${hdFormatTierBadge(tier.tier, lang)} — ${hdFormatTokens(tierTok)}`,
                }),
                baseColor,
                tier.color,
                true,
              )
              seg.style.height = `${dayTotal > 0 ? (tierTok / dayTotal) * 100 : 0}%`
              seg.addEventListener('click', (ev) => {
                if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation()
                setFocus({ kind: 'tier', groupId: gId, tierKey: tier.key })
              })
              interactiveTargets.push(seg)
              colEl.appendChild(seg)
            }
          } else {
            const singleTierKey = gObj && gObj.tiers[0] ? gObj.tiers[0].key : hdMakeTierKey(gId, '')
            const seg = applyTierSwatch(
              hdEl('span', {
                className: 'op-hd-chart-seg',
                'data-target-kind': 'seg',
                'data-group-id': gId,
                'data-tier-key': singleTierKey,
                'data-model-id': gObj ? gObj.label : gId,
                title: `${gObj ? gObj.label : gId} — ${hdFormatTokens(gDayTok)}`,
              }),
              baseColor,
              null,
              false,
            )
            seg.style.height = `${dayTotal > 0 ? (gDayTok / dayTotal) * 100 : 0}%`
            seg.addEventListener('click', (ev) => {
              if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation()
              setFocus({ kind: 'group', groupId: gId })
            })
            interactiveTargets.push(seg)
            colEl.appendChild(seg)
          }
        }
        bars.appendChild(colEl)
      }
      plot.appendChild(bars)

      if (chartTop > 0 && typeof document.createElementNS === 'function') {
        const nP = dayTotals.length
        const gradId = 'op-hd-area-grad'
        const lg = hdSvg('linearGradient', { id: gradId, x1: 0, y1: 0, x2: 0, y2: 1 }, [
          hdSvg('stop', { offset: '0%', 'stop-color': 'currentColor', 'stop-opacity': 0.22 }),
          hdSvg('stop', { offset: '62%', 'stop-color': 'currentColor', 'stop-opacity': 0.05 }),
          hdSvg('stop', { offset: '100%', 'stop-color': 'currentColor', 'stop-opacity': 0 }),
        ])
        const svgChildren = [hdSvg('defs', null, [lg])]
        const gridYs = [0, 40, 80, 120]
        for (let gi = 0; gi < gridYs.length; gi += 1) {
          svgChildren.push(hdSvg('line', {
            class: 'op-hd-chart-grid',
            x1: 0,
            y1: gridYs[gi],
            x2: 1000,
            y2: gridYs[gi],
            'vector-effect': 'non-scaling-stroke',
          }))
        }
        const { pts, lineD, areaD } = hdBuildSplinePaths(dayTotals, chartTop, nP)
        trendAreaEl = hdSvg('path', { class: 'op-hd-chart-area', d: areaD, fill: `url(#${gradId})` })
        trendLineEl = hdSvg('path', { class: 'op-hd-chart-line', d: lineD, fill: 'none', 'vector-effect': 'non-scaling-stroke' })
        svgChildren.push(trendAreaEl, trendLineEl)

        for (let ci = 0; ci < pts.length; ci += 1) {
          const domGroup = dayTopGroups[ci]
          if (!domGroup) continue
          const spec = groupColorOf(domGroup)
          const dotNode = hdSvg('circle', {
            class: 'op-hd-chart-dot',
            cx: pts[ci][0].toFixed(1),
            cy: pts[ci][1].toFixed(1),
            r: '3',
            fill: lightNow ? spec.light : spec.dark,
            'data-target-kind': 'dot',
            'data-col-idx': String(ci),
            'data-group-id': domGroup,
            'data-model-id': domGroup,
          })
          dotNode.addEventListener('click', (ev) => {
            if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation()
            setFocus({ kind: 'group', groupId: domGroup })
          })
          interactiveTargets.push(dotNode)
          svgChildren.push(dotNode)
        }
        plot.appendChild(hdSvg('svg', {
          class: 'op-hd-chart-svg',
          viewBox: '0 0 1000 160',
          preserveAspectRatio: 'none',
          'aria-hidden': 'true',
        }, svgChildren))

        if (peak > 0 && peakIdx >= 0) {
          peakDotEl = hdEl('span', { className: 'op-hd-chart-peak', 'aria-hidden': 'true' })
          peakDotEl.style.left = `${nP < 2 ? 50 : ((peakIdx + 0.5) / nP) * 100}%`
          peakDotEl.style.bottom = `${Math.min(99, (peak / chartTop) * 100).toFixed(2)}%`
          plot.appendChild(peakDotEl)
        }
      }

      const axis = hdEl('div', { className: 'op-hd-chart-axis' })
      wrap.appendChild(hdEl('div', { className: 'op-hd-chart' }, [plot, axis]))

      const renderAxisTicks = () => {
        if (disposed || !axis.isConnected) return
        const labels = columns.map((c) => hdShortDate(c.date, lang))
        const ticks = hdHomeChartTicks(labels.map((l) => Math.max(32, l.length * 6.5)), plot.clientWidth || 420)
        hdClearNode(axis)
        for (let ti = 0; ti < ticks.length; ti += 1) {
          const tk = ticks[ti]
          const lb = hdEl('span', { className: 'op-hd-chart-label', text: labels[tk.index] })
          lb.style.left = `${tk.left}px`
          axis.appendChild(lb)
        }
      }
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(renderAxisTicks)
      else renderAxisTicks()
    }

    wrap.appendChild(focusBar)

    const shown = modelsExpanded ? groups : groups.slice(0, HD_MODEL_ROWS)
    const listEl = hdEl('div', { className: 'op-hd-models' })

    for (let i = 0; i < shown.length; i += 1) {
      const g = shown[i]
      const isGroupExpanded = g.multi && expandedGroups.has(g.id)
      const cachePart = g.cacheHitRate !== null ? ` · ${Math.round(g.cacheHitRate * 100)}% ${t('hdCacheShort')}` : ''
      const splitText = `${hdFormatTokens(g.inputDisplay)} ${t('hdInShort')} · ${hdFormatTokens(g.output)} ${t('hdOutShort')}${cachePart}`

      const groupWrap = hdEl('div', {
        className: 'op-hd-model-group',
        'data-group-id': g.id,
        'data-multi': g.multi ? '1' : '0',
        'data-expanded': g.multi ? (isGroupExpanded ? '1' : '0') : null,
      })

      const rowChildren = [
        hdApplySwatch(hdEl('span', { className: 'op-hd-model-swatch' }), g.color),
        hdEl('span', { className: 'op-hd-model-name', text: g.label }),
      ]

      let toggleBtn = null
      let tierListEl = null

      if (g.multi) {
        const toggleAria = hdFormatTierToggleAria(g.baseId, g.tiers.length, isGroupExpanded, lang)
        const chevSvg = hdSvg('svg', {
          class: 'op-hd-tier-chev',
          viewBox: '0 0 12 12',
          width: '12',
          height: '12',
          'aria-hidden': 'true',
          focusable: 'false',
        }, [hdSvg('path', { d: 'M4.25 2.75L7.75 6l-3.5 3.25' })])
        toggleBtn = hdEl('button', {
          type: 'button',
          className: 'op-hd-tier-toggle',
          'aria-expanded': isGroupExpanded ? 'true' : 'false',
          'aria-label': toggleAria,
          title: toggleAria,
        }, [
          hdEl('span', { className: 'op-hd-tier-count', text: hdFormatTierCount(g.tiers.length, lang) }),
          chevSvg,
        ])
        rowChildren.push(toggleBtn)
      }

      rowChildren.push(
        hdEl('span', { className: 'op-hd-model-split', text: splitText }),
        hdEl('span', { className: 'op-hd-model-share', text: `${g.shareExact}%` }),
      )

      const row = hdEl('div', {
        className: 'op-hd-model',
        'data-target-kind': 'group-row',
        'data-group-id': g.id,
        'data-model-id': g.label,
        'data-multi': g.multi ? '1' : '0',
        title: `${g.rawModel || g.label} · ${g.sessions} ${t('hdUnitSessions')}`,
      }, rowChildren)
      row.addEventListener('click', (ev) => {
        if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation()
        setFocus({ kind: 'group', groupId: g.id })
      })
      interactiveTargets.push(row)
      groupWrap.appendChild(row)

      if (g.multi) {
        tierListEl = hdEl('div', {
          className: 'op-hd-tier-list',
          'data-group-id': g.id,
        })
        tierListEl.hidden = !isGroupExpanded

        for (let ti = 0; ti < g.tiers.length; ti += 1) {
          const tier = g.tiers[ti]
          const badgeText = hdFormatTierBadge(tier.tier, lang)
          const fillWidth = tier.groupShare > 0
            ? `${Math.max(3, Math.min(100, tier.groupShare * 100)).toFixed(1)}%`
            : '0%'
          const fillEl = hdEl('i', { className: 'op-hd-tier-fill' })
          fillEl.style.width = fillWidth

          const tierCachePart = tier.cacheHitRate !== null ? ` · ${Math.round(tier.cacheHitRate * 100)}% ${t('hdCacheShort')}` : ''
          const tierTip = `${g.baseId} · ${badgeText} — ${hdFormatTokens(tier.tokens)} (${tier.groupSharePct}% / ${tier.shareExact}%)${tierCachePart}`

          const tierRow = applyTierSwatch(
            hdEl('div', {
              className: 'op-hd-tier-row',
              'data-target-kind': 'tier-row',
              'data-group-id': g.id,
              'data-tier-key': tier.key,
              'data-model-id': tier.model,
              'data-tier': tier.tier,
              'data-step': String(Number(tier.step.toFixed(4))),
              title: tierTip,
            }, [
              hdEl('span', { className: 'op-hd-tier-swatch', 'aria-hidden': 'true' }),
              hdEl('span', { className: 'op-hd-tier-badge', text: badgeText }),
              hdEl('span', { className: 'op-hd-tier-bar', 'aria-hidden': 'true' }, [fillEl]),
              hdEl('span', { className: 'op-hd-tier-tokens', text: hdFormatTokens(tier.tokens) }),
              hdEl('span', { className: 'op-hd-tier-share', text: `${tier.shareExact}%` }),
            ]),
            g.color,
            tier.color,
            true,
          )
          tierRow.addEventListener('click', (ev) => {
            if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation()
            setFocus({ kind: 'tier', groupId: g.id, tierKey: tier.key })
          })
          interactiveTargets.push(tierRow)
          tierListEl.appendChild(tierRow)
        }

        toggleBtn.addEventListener('click', (ev) => {
          if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation()
          const nextOpen = !expandedGroups.has(g.id)
          if (nextOpen) expandedGroups.add(g.id)
          else expandedGroups.delete(g.id)
          groupWrap.setAttribute('data-expanded', nextOpen ? '1' : '0')
          toggleBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false')
          const nextAria = hdFormatTierToggleAria(g.baseId, g.tiers.length, nextOpen, lang)
          toggleBtn.setAttribute('aria-label', nextAria)
          toggleBtn.setAttribute('title', nextAria)
          tierListEl.hidden = !nextOpen
        })

        groupWrap.appendChild(tierListEl)
      }

      listEl.appendChild(groupWrap)
    }

    if (groups.length > HD_MODEL_ROWS) {
      const rem = groups.length - HD_MODEL_ROWS
      listEl.appendChild(hdEl('button', {
        type: 'button',
        className: 'op-hd-models-more',
        text: modelsExpanded ? t('hdShowLess') : t('hdShowMoreFmt').replace('{0}', String(rem)),
        onClick: (ev) => {
          if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation()
          modelsExpanded = !modelsExpanded
          renderAll(true)
        },
      }))
    }

    wrap.addEventListener('click', () => {
      if (activeFocus) setFocus(null)
    })

    updateFocusUi(activeFocus)
    modelsFocusCtl = { setFocus, getFocus: () => (activeFocus ? activeFocus.id : '') }
    wrap.appendChild(listEl)
    return wrap
  }

  const buildProjectsView = (data, t) => {
    const wrap = hdEl('div', { className: 'op-hd-proj-wrap' })
    const toolbar = hdEl('div', { className: 'op-hd-proj-toolbar' }, [
      hdEl('span', { text: `${t('hdTopProjects')} (${data.allProjects.length})` }),
      hdEl('div', { className: 'op-hd-hs-side-acts' }, [
        exportFeedback ? hdEl('span', { className: 'op-hd-toast', text: exportFeedback }) : null,
        hdEl('button', {
          type: 'button',
          className: 'op-hd-hs-sync',
          text: t('hdExportJson'),
          onClick: () => hdCopyOrDownload(serializeHomeDashboardJson(data), 'dsh-usage-dashboard.json', 'application/json', (ok) => triggerExportToast(ok, t)),
        }),
        hdEl('button', {
          type: 'button',
          className: 'op-hd-hs-sync',
          text: t('hdExportCsv'),
          onClick: () => hdCopyOrDownload(serializeHomeDashboardCsv(data), 'dsh-usage-dashboard.csv', 'text/csv', (ok) => triggerExportToast(ok, t)),
        }),
      ]),
    ])
    wrap.appendChild(toolbar)

    if (!data.allProjects || data.allProjects.length === 0) {
      wrap.appendChild(hdEl('div', { className: 'op-hd-empty', text: t('hdEmptyData') }))
      return wrap
    }

    const grid = hdEl('div', { className: 'op-hd-proj-grid' }, data.allProjects.slice(0, 12).map((p) => {
      const isSelected = projectId === p.id
      const fill = hdEl('i', { className: 'op-hd-hs-fill' })
      fill.style.width = `${Math.max(4, Math.min(100, p.sharePct))}%`
      const subLbl = p.cacheHitRate !== null
        ? `${p.sessions} ${t('hdUnitSessions')} · ${Math.round(p.cacheHitRate * 100)}% ${t('hdCacheShort')}`
        : `${p.sessions} ${t('hdUnitSessions')}`
      return hdEl('button', {
        type: 'button',
        className: 'op-hd-hs-pool op-hd-hs-pool-btn',
        'data-active': isSelected ? '1' : '0',
        title: t('hdFilterProjectTip'),
        onClick: () => {
          projectId = isSelected ? 'all' : p.id
          renderAll(true)
        },
      }, [
        hdEl('div', { className: 'op-hd-hs-pool-head' }, [
          hdEl('span', { className: 'op-hd-hs-pool-name', text: p.label }),
          hdEl('span', { className: 'op-hd-hs-pace', 'data-pace': isSelected ? 'ok' : 'idle', text: `${p.sharePct}%` }),
        ]),
        hdEl('div', { className: 'op-hd-hs-track' }, [
          hdEl('div', { className: 'op-hd-hs-track-row' }, [
            hdEl('span', { className: 'op-hd-hs-track-lbl', text: subLbl }),
            hdEl('span', { className: 'op-hd-hs-track-val', text: hdFormatTokens(p.tokens) }),
          ]),
          hdEl('div', { className: 'op-hd-hs-bar' }, [fill]),
        ]),
      ])
    }))
    wrap.appendChild(grid)
    return wrap
  }

  const computeDataSig = (lang, data) => {
    const modelsSig = (data.models || []).slice(0, 12).map((m) => `${m.model}:${m.tokens}:${m.sessions}`).join('|')
    const daysSig = (data.modelDays || []).map((d) => `${d.date}:${Object.values(d.models || {}).reduce((a, b) => a + b, 0)}`).join(',')
    const projSig = (data.allProjects || []).slice(0, 12).map((p) => `${p.id}:${p.tokens}:${p.sessions}`).join('|')
    const optsSig = (data.projectOptions || []).map((p) => `${p.id}:${p.label}:${p.tokens}`).join('|')
    const heatSig = (data.heatmap || []).reduce((acc, c) => acc + (c.tokens > 0 ? `${c.dateKey}:${c.level};` : ''), '')
    const qWinSig = (w) => (w ? `${Math.round((Number(w.fraction) || 0) * 1000)}:${w.used ?? ''}:${w.limit ?? ''}:${w.remaining ?? ''}:${w.resetAt ?? ''}` : '-')
    const quotaSig = data.quota
      ? `${qWinSig(data.quota.fiveHour)}/${qWinSig(data.quota.weekly)}`
      : 'none'
    const isDark = !hdIsLightTheme()
    return [
      lang,
      isDark ? '1' : '0',
      activeTab,
      projectId,
      metric,
      rangeDays,
      isExpanded ? '1' : '0',
      modelsExpanded ? '1' : '0',
      data.sessionCount,
      data.mainSessionCount,
      data.subagentSessionCount,
      data.messageCount,
      data.displayTokens,
      data.activeDays,
      data.cacheHitRate === null ? 'n' : Math.round(data.cacheHitRate * 1000),
      data.topModel,
      quotaSig,
      optsSig,
      modelsSig,
      daysSig,
      projSig,
      heatSig,
      exportFeedback,
    ].join('~')
  }

  const renderCard = (lang, t, data, force = false) => {
    const card = ensureCard()
    if (!card || !bodyWrapEl) return
    const sig = computeDataSig(lang, data)
    if (!force && bodyWrapEl.firstChild && sig === lastCardSig) return
    lastCardSig = sig

    card.setAttribute('aria-label', t('hdAriaLabel'))
    card.setAttribute('data-expanded', isExpanded ? '1' : '0')
    hdClearNode(bodyWrapEl)

    // Header: Tabs on left, Workspace + Metric + Range + ⤢ Expand on right (exact upstream order)
    const tabs = hdEl('div', { className: 'op-hd-tabs', role: 'tablist' }, [
      ['overview', 'hdTabOverview'],
      ['models', 'hdTabModels'],
      ['projects', 'hdTabProjects'],
    ].map(([id, key]) => {
      const attrs = {
        type: 'button',
        role: 'tab',
        className: 'op-hd-tab',
        'data-tab': id,
        'aria-selected': activeTab === id ? 'true' : 'false',
        text: t(key),
        onClick: () => {
          if (activeTab === id) return
          activeTab = id
          if (id !== 'models') {
            focusedModelId = ''
            modelsFocusCtl = null
          }
          renderAll(true)
        },
      }
      if (activeTab === id) attrs['data-active'] = ''
      return hdEl('button', attrs)
    }))

    const headLeft = hdEl('div', { className: 'op-hd-head-left' }, [tabs])
    const headRightItems = []

    if (data.projectOptions.length > 1) {
      const sel = hdEl('select', {
        className: 'op-hd-ws-select',
        'aria-label': t('hdProjectFilterAria'),
        onChange: (ev) => {
          projectId = ev.target.value || 'all'
          renderAll(true)
        },
      })
      for (let i = 0; i < data.projectOptions.length; i += 1) {
        const opt = data.projectOptions[i]
        const labelText = opt.id === 'all'
          ? opt.label
          : `${opt.current ? '● ' : ''}${opt.label} (${hdFormatTokens(opt.tokens)})`
        const optEl = hdEl('option', { value: opt.id, text: labelText })
        if (opt.id === projectId) optEl.selected = true
        sel.appendChild(optEl)
      }
      headRightItems.push(sel)
    }

    const metricGroup = hdEl('div', { className: 'op-hd-metrics', role: 'group', 'aria-label': t('hdMetricToggleAria') }, [
      ['total', 'hdMetricTotal', 'hdMetricTotalTip'],
      ['billed', 'hdMetricBilled', 'hdMetricBilledTip'],
    ].map(([mId, lblKey, tipKey]) => {
      const isAct = metric === mId
      const attrs = {
        type: 'button',
        className: 'op-hd-metric',
        'aria-pressed': isAct ? 'true' : 'false',
        title: t(tipKey),
        text: t(lblKey),
        onClick: () => {
          if (metric === mId) return
          metric = mId
          hdWritePref(HOME_DASH_METRIC_KEY, metric === 'billed' ? 'billable' : 'all')
          renderAll(true)
        },
      }
      if (isAct) attrs['data-active'] = ''
      return hdEl('button', attrs)
    }))
    headRightItems.push(metricGroup)

    const rangeGroup = hdEl('div', { className: 'op-hd-ranges', role: 'group', 'aria-label': t('hdRangeToggleAria') }, [
      [0, 'hdRangeAll'],
      [30, 'hdRange30d'],
      [7, 'hdRange7d'],
    ].map(([days, lblKey]) => {
      const isAct = rangeDays === days
      const attrs = {
        type: 'button',
        className: 'op-hd-range',
        'aria-pressed': isAct ? 'true' : 'false',
        text: t(lblKey),
        onClick: () => {
          if (rangeDays === days) return
          rangeDays = days
          renderAll(true)
        },
      }
      if (isAct) attrs['data-active'] = ''
      return hdEl('button', attrs)
    }))
    headRightItems.push(rangeGroup)

    const expTip = isExpanded ? t('hdCollapse2Col') : t('hdExpand2Col')
    const expIconPath = isExpanded
      ? 'M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7'
      : 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7'
    const expBtn = hdEl('button', {
      type: 'button',
      className: 'op-hd-exp-btn',
      'data-op-hd-expand': '1',
      'aria-expanded': isExpanded ? 'true' : 'false',
      'aria-label': expTip,
      title: expTip,
      onClick: () => toggleExpandAnimated(),
    }, [hdMakeIconSvg(expIconPath)])
    headRightItems.push(expBtn)

    const headRight = hdEl('div', { className: 'op-hd-head-right' }, headRightItems)
    bodyWrapEl.appendChild(hdEl('div', { className: 'op-hd-panel-head' }, [headLeft, headRight]))

    if (activeTab === 'models') {
      bodyWrapEl.appendChild(buildModelsView(data, lang, t))
      return
    }
    if (activeTab === 'projects') {
      modelsFocusCtl = null
      bodyWrapEl.appendChild(buildProjectsView(data, t))
      return
    }

    modelsFocusCtl = null
    const statsEl = buildKpiStats(data, t)
    const heatEl = buildHeatmap(data, lang, t)
    const funEl = hdEl('span', { className: 'op-hd-fun', text: data.book || t('hdBookEmpty') })

    if (isExpanded) {
      const mainCol = hdEl('div', { className: 'op-hd-hs-main' }, [statsEl, heatEl, funEl])
      const sideCol = buildExpandedSidePane(data, t)
      bodyWrapEl.appendChild(hdEl('div', { className: 'op-hd-hs-split', 'data-op-hd-layout': '2col' }, [mainCol, sideCol]))
    } else {
      bodyWrapEl.appendChild(statsEl)
      bodyWrapEl.appendChild(heatEl)
      bodyWrapEl.appendChild(funEl)
    }
  }

  const renderAll = (force = false) => {
    if (disposed || !active) return
    const cfg = store.get()
    const { locale, t } = createTranslator(cfg.language)
    const { byId, workspaces } = readSnapshots()
    let data = aggregateHomeDashboard(byId, workspaces, {
      projectId,
      metric,
      rangeDays,
      weeks: 26,
      lang: locale,
      bookPick,
    })
    if (projectId !== 'all' && !data.projectOptions.some((p) => p.id === projectId)) {
      projectId = 'all'
      data = aggregateHomeDashboard(byId, workspaces, {
        projectId,
        metric,
        rangeDays,
        weeks: 26,
        lang: locale,
        bookPick,
      })
    }
    renderCard(locale, t, data, force)
  }

  const updateLayoutAndRender = () => {
    if (disposed || !active) return
    const cfg = store.get()
    const mode = cfg.homeDashboardMode || 'antigravity'
    if (!cfg.enabled || mode === 'off') {
      deactivate()
      return
    }

    const hero = findVisibleHero()
    lastHeroRef = hero
    if (!hero) {
      wasHero = false
      setHeroAttr(false)
      hideHeatTip()
      if (cardEl) {
        if (lastCardVis !== '0') {
          cardEl.setAttribute('data-visible', '0')
          lastCardVis = '0'
        }
        if (lastCardYield !== '0') {
          cardEl.removeAttribute('data-op-hd-yield')
          lastCardYield = '0'
        }
      }
      if (resizeObs && observedScrollEl) {
        try { resizeObs.unobserve(observedScrollEl) } catch { /* ignore */ }
        observedScrollEl = null
      }
      return
    }

    if (!wasHero) {
      wasHero = true
      bookPick = Math.random()
    }
    const wasHeroActive = document.documentElement?.getAttribute(HD_HERO_ATTR) === '1'
    setHeroAttr(true)

    if (resizeObs && observedScrollEl !== hero.scrollEl) {
      if (observedScrollEl) {
        try { resizeObs.unobserve(observedScrollEl) } catch { /* ignore */ }
      }
      try {
        resizeObs.observe(hero.scrollEl)
        observedScrollEl = hero.scrollEl
      } catch { /* ignore */ }
    }

    renderAll(false)
    positionCard(hero, mode)
    if (!wasHeroActive && typeof requestAnimationFrame === 'function') {
      scheduleUpdate()
    }
  }

  const scheduleUpdate = () => {
    if (disposed || !active) return
    if (rafId) return
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(() => {
        rafId = 0
        updateLayoutAndRender()
      })
    } else {
      updateLayoutAndRender()
    }
  }

  const onWindowResize = () => scheduleUpdate()

  const onDocKeyDown = (ev) => {
    if (ev && ev.key === 'Escape' && focusedModelId) {
      focusedModelId = ''
      if (modelsFocusCtl && typeof modelsFocusCtl.setFocus === 'function') {
        modelsFocusCtl.setFocus('')
      }
    }
  }

  const activate = () => {
    if (disposed || active || typeof document === 'undefined') return
    active = true
    bindDataSubscriptions()

    if (typeof MutationObserver === 'function' && document.body) {
      const mayAffectHero = (records) => {
        if (!Array.isArray(records) || records.length === 0) return false
        for (let i = 0; i < records.length; i += 1) {
          const rec = records[i]
          const target = rec && rec.target
          if (!target) continue
          if (cardEl && (target === cardEl || (typeof cardEl.contains === 'function' && cardEl.contains(target)))) continue
          if (rec.type === 'attributes') {
            if (!wasHero && rec.attributeName === 'data-ds-dark-theme') continue
            return true
          }
          if (!wasHero) {
            if (target.nodeType === 1 && target.closest?.('[data-phase="hero"], [data-content-phase="hero"]')) return true
            // While in an active chat conversation, ignore streaming mutations inside the non-hero scrollport
            if (target.nodeType === 1 && target.closest?.('[data-conversation-scroll]')) continue
            const added = rec.addedNodes
            if (added && added.length > 0) {
              for (let j = 0; j < added.length; j += 1) {
                const n = added[j]
                if (!n || n.nodeType !== 1) continue
                if (n.hasAttribute?.('data-phase') || n.hasAttribute?.('data-content-phase')
                  || n.hasAttribute?.('data-conversation-scroll')
                  || (n.childElementCount > 0 && n.querySelector?.('[data-phase="hero"], [data-content-phase="hero"], [data-conversation-scroll]'))) {
                  return true
                }
              }
            }
            const removed = rec.removedNodes
            if (removed && removed.length > 0) {
              for (let j = 0; j < removed.length; j += 1) {
                const n = removed[j]
                if (!n || n.nodeType !== 1) continue
                if (n.hasAttribute?.('data-global-panel') || n.hasAttribute?.('data-conversation-content')
                  || n.hasAttribute?.('data-conversation-scroll')
                  || (n.childElementCount > 0 && n.querySelector?.('[data-global-panel], [data-conversation-content], [data-conversation-scroll]'))) {
                  return true
                }
              }
            }
            continue
          }
          return true
        }
        return false
      }
      mutObs = new MutationObserver((records) => {
        if (disposed) return
        if (mayAffectHero(records)) scheduleUpdate()
      })
      const obsTarget = (typeof document.getElementById === 'function' && document.getElementById('root')) || document.body
      try {
        mutObs.observe(obsTarget, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-phase', 'data-content-phase', 'hidden', 'aria-hidden', 'inert', 'data-ds-dark-theme'],
        })
        if (obsTarget !== document.body && document.body) {
          mutObs.observe(document.body, {
            attributes: true,
            attributeFilter: ['data-ds-dark-theme'],
          })
        }
      } catch { /* ignore */ }
    }

    if (typeof ResizeObserver === 'function') {
      resizeObs = new ResizeObserver(() => scheduleUpdate())
    }

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('resize', onWindowResize, { passive: true })
    }
    document.addEventListener('keydown', onDocKeyDown)

    updateLayoutAndRender()
  }

  const deactivate = () => {
    active = false
    wasHero = false
    lastHeroRef = null
    focusedModelId = ''
    expandedGroups.clear()
    if (rafId) {
      if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId)
      rafId = 0
    }
    if (mutObs) {
      try { mutObs.disconnect() } catch { /* ignore */ }
      mutObs = null
    }
    if (resizeObs) {
      try { resizeObs.disconnect() } catch { /* ignore */ }
      resizeObs = null
    }
    observedScrollEl = null
    unbindDataSubscriptions()
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('resize', onWindowResize)
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', onDocKeyDown)
    }
    removeCard()
    setHeroAttr(false)
  }

  const syncWithConfig = (cfg) => {
    if (disposed) return
    const shouldRun = Boolean(cfg && cfg.enabled) && (cfg.homeDashboardMode || 'antigravity') !== 'off'
    if (shouldRun) {
      if (!active) activate()
      else updateLayoutAndRender()
    } else {
      deactivate()
    }
  }

  const unsubStore = store.subscribe((next) => syncWithConfig(next))
  syncWithConfig(store.get())

  return {
    refresh: () => updateLayoutAndRender(),
    isActive: () => active,
    dispose() {
      if (disposed) return
      disposed = true
      try { unsubStore?.() } catch { /* ignore */ }
      deactivate()
    },
  }
}
