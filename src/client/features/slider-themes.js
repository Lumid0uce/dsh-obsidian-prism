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

export function resolveSliderTheme(brand) {
  return SLIDER_THEMES_IMPL.resolveSliderTheme(brand)
}

export function usesCanvasFxTheme(theme) {
  return SLIDER_THEMES_IMPL.usesCanvasFx(theme)
}

export function sweepDurationForTheme(theme) {
  return SLIDER_THEMES_IMPL.sweepDurationFor(theme)
}

export function paintThemedSliderCanvas(theme, ctx, w, h, dark, progress, timeSec, intensity) {
  return SLIDER_THEMES_IMPL.paintThemedSliderCanvas(theme, ctx, w, h, dark, progress, timeSec, intensity)
}

export function computeThemedSliderVisuals(pct, level, isOffFn, starTotal, opts = null) {
  return SLIDER_THEMES_IMPL.computeThemedVisuals(pct, level, isOffFn, starTotal, opts)
}
