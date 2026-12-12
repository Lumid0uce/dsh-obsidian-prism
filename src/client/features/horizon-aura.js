/**
 * Volumetric WebGL2 Prism Horizon Glow (`#dsh-prism-aura`) for DeepSeek Harness.
 *
 * GPL-3.0-only faithful port inspired by upstream Obsidian Prism
 * (`RMvdesi/obsidian-prism`: `ripple-core.js` HORIZON_FRAGMENT_SHADER + `conv-aura.js`
 * state-reactive optics).
 *
 * Highlights:
 *   - `#version 300 es` WebGL2 volumetric horizon dispersion (5-stop cobalt/iris/coral/amber/cyan
 *     prism, neon, warm terracotta, mono titanium, daylight ink wash, anti-banding IGN dithering)
 *   - Automatic Canvas2D pixel fallback when WebGL2 is unavailable
 *   - 0.5x DPR render scale & strict 0fps idle sleep (draws 1 static frame at rest, wakes only
 *     when DSH is actively running, awaiting approval, or playing a start/complete wave)
 *   - Respects all Studio settings (`darkAuraStyle`, `darkAura`, `ambientIntensity`, `accentTone`,
 *     `palette`, `lightPreset`, `motionLevel`, `wallpaperEnabled`) and releases WebGL2 cleanly on dispose
 */

const HORIZON_CORE = (() => {
  const M = Math
  const TAU = M.PI * 2
  const LITTLE_ENDIAN = (() => {
    try {
      const b = new ArrayBuffer(4)
      new Uint32Array(b)[0] = 0x0a0b0c0d
      return new Uint8Array(b)[0] === 0x0d
    } catch {
      return true
    }
  })()

  const DEFAULT_HORIZON_AURA = Object.freeze({
    reach: 0.47,
    prism: 0,
    surge: 0,
    speed: 1,
  })

  const HORIZON_SPECTRUM_MODES = Object.freeze({
    default: 0,
    follow: 0,
    warm: 1,
    alabaster: 1,
    claude: 1,
    cobalt: 2,
    iris: 3,
    amber: 4,
    mono: 5,
    graphite: 5,
    neon: 6,
  })

  const HORIZON_SEMANTIC_MODES = Object.freeze({
    none: 0,
    'awaiting-decision': 1,
    decision: 1,
    'error-halted': 2,
    error: 2,
    'long-task-complete': 3,
    'complete-jade': 3,
  })

  const HORIZON_PRISM_STOPS = [[66, 133, 244], [155, 114, 203], [234, 67, 53], [251, 188, 4], [92, 198, 252]]
  const HORIZON_NEON_STOPS = [[86, 196, 248], [142, 108, 235], [220, 92, 224], [67, 130, 246]]
  const HORIZON_DAYLIGHT_STOPS = [[37, 99, 235], [124, 58, 237], [234, 67, 53], [217, 119, 6], [2, 132, 199]]
  const HP_IDX = [0, 1, 2, 3, 2, 1, 4]

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
  const smooth = (t) => {
    const x = clamp01(t)
    return x * x * (3 - 2 * x)
  }
  const clampFinite = (v, fb, lo, hi) => {
    const n = Number(v)
    if (!Number.isFinite(n)) return fb
    return M.max(lo, M.min(hi, n))
  }
  const hash2 = (x, y) => {
    const s = M.sin(x * 127.1 + y * 311.7) * 43758.5453123
    return s - M.floor(s)
  }
  const valueNoise = (x, y) => {
    const ix = M.floor(x)
    const iy = M.floor(y)
    const fx = smooth(x - ix)
    const fy = smooth(y - iy)
    const a = hash2(ix, iy)
    const b = hash2(ix + 1, iy)
    const c = hash2(ix, iy + 1)
    const d = hash2(ix + 1, iy + 1)
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
  }
  const expClamp = (v) => (v > 40 ? 0 : M.exp(-v))

  function resolveCode(v, tbl, max) {
    if (typeof v === 'number' && Number.isFinite(v)) return M.max(0, M.min(max, M.round(v)))
    const key = String(v || '').trim().toLowerCase()
    return Object.prototype.hasOwnProperty.call(tbl, key) ? tbl[key] : 0
  }

  function resolveHorizonSpectrumCode(mode) {
    return resolveCode(mode, HORIZON_SPECTRUM_MODES, 6)
  }

  function resolveHorizonSemanticCode(mode) {
    return resolveCode(mode, HORIZON_SEMANTIC_MODES, 3)
  }

  function horizonPrismRgb(t, out, dark = true) {
    const stops = dark === 2 ? HORIZON_NEON_STOPS : dark === false ? HORIZON_DAYLIGHT_STOPS : HORIZON_PRISM_STOPS
    const idx = dark && dark !== 2 ? HP_IDX : 0
    const n = idx ? 7 : stops.length
    let f = (t - M.floor(t)) * n
    const i = M.min(n - 1, M.floor(f))
    f = smooth(f - i)
    const a = stops[idx ? idx[i] : i]
    const b = stops[idx ? idx[(i + 1) % n] : (i + 1) % n]
    for (let k = 0; k < 3; k += 1) out[k] = a[k] + (b[k] - a[k]) * f
    return out
  }

  const GLOW_VERT_SHADER = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`

  const HORIZON_FRAGMENT_SHADER = `#version 300 es
precision mediump float;
uniform highp vec2 uRes;
uniform float uDpr;
uniform highp float uTime;
uniform float uDark;
uniform float uReach;
uniform float uIntensity;
uniform float uPresence;
uniform float uPrism;
uniform float uSurge;
uniform float uSpeed;
uniform float uSpectrum;
uniform float uSemantic;
uniform vec4 uPre0;
uniform vec4 uPre1;
uniform vec4 uSpecModes;
uniform vec3 uBaseA;
uniform vec3 uBaseB;
uniform vec3 uPrismA;
uniform vec3 uPrismB;
uniform vec3 uLightA;
uniform vec3 uLightB;
uniform vec3 uSurgeLead;
uniform vec3 uChimeLead;
uniform vec3 uHotAnchor;
uniform vec3 uSemA;
uniform vec3 uSemB;
out vec4 outColor;

float hash(highp vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float ign(highp vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}
float noise(highp vec2 p) {
  highp vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float fbm(highp vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}
float fbm3(highp vec2 p) {
  float v = 0.0625, a = 0.5;
  for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}
float halftone(highp vec2 px, highp vec2 res, float y, highp float t, float cell, float msk) {
  float persp = 1.0 / (0.55 + y);
  highp vec2 g = vec2((px.x - res.x * 0.5) * persp, res.y * log(0.55 + y));
  g.y += 10.0 * sin(g.x * 0.007 + t * 0.42) + 3.2 * sin(g.x * 0.019 - t * 0.28) - t * 1.5;
  vec2 c = fract(g / cell) - 0.5;
  float dist = length(c);
  float aa = clamp(fwidth(dist) * 1.15, 0.035, 0.14);
  float r = 0.08 + 0.16 * msk;
  return (1.0 - smoothstep(r - aa, r + aa * 0.35, dist)) * msk;
}
const float INV_FIELD_NORM = 1.1304178;
const vec3 DEEP_SPACE_BLUE = vec3(0.059, 0.090, 0.227);
const vec3 ZENITH_BLUE = vec3(0.192, 0.525, 1.000);
const vec3 SKY_BLUE = vec3(0.361, 0.776, 0.988);
const vec3 HAZE_BLUE = vec3(0.733, 0.886, 1.000);
const vec3 PRISM_COBALT = vec3(0.259, 0.522, 0.957);
const vec3 PRISM_IRIS = vec3(0.608, 0.447, 0.796);
const vec3 DAY_COBALT = vec3(0.145, 0.388, 0.922);
const vec3 DAY_IRIS = vec3(0.486, 0.227, 0.929);
const vec3 DAY_CORAL = vec3(0.918, 0.263, 0.208);
const vec3 DAY_AMBER = vec3(0.851, 0.467, 0.024);
const vec3 DAY_CERULEAN = vec3(0.008, 0.518, 0.780);
const vec3 DAY_TERRACOTTA = vec3(0.761, 0.349, 0.204);
const vec3 DAY_SIENNA = vec3(0.635, 0.247, 0.141);
highp float sf(highp float t){return smoothstep(0.,1.,fract(t));}
highp vec3 lmix(highp vec3 a,highp vec3 b,highp float f){return sqrt(max(mix(a*a,b*b,clamp(f,0.,1.)),vec3(0.)));}
highp vec3 blueLoop(highp float x){
  highp float t=fract(x)*4.,f=sf(t);
  highp vec3 i=lmix(DEEP_SPACE_BLUE,ZENITH_BLUE,.84),c=lmix(SKY_BLUE,HAZE_BLUE,.35);
  return t<1.?lmix(ZENITH_BLUE,i,f):t<2.?lmix(i,SKY_BLUE,f):t<3.?lmix(SKY_BLUE,c,f):lmix(c,ZENITH_BLUE,f);
}
highp vec3 prismLoop(highp float x){
  highp float t=fract(x)*7.,f=sf(t);
  highp vec3 cr=vec3(.94,.4,.48),am=vec3(.95,.64,.32);
  return t<1.?lmix(PRISM_COBALT,PRISM_IRIS,f):t<2.?lmix(PRISM_IRIS,cr,f):t<3.?lmix(cr,am,f):t<4.?lmix(am,cr,f):t<5.?lmix(cr,PRISM_IRIS,f):t<6.?lmix(PRISM_IRIS,SKY_BLUE,f):lmix(SKY_BLUE,PRISM_COBALT,f);
}
highp vec3 neonLoop(highp float x){
  highp float t=fract(x)*4.,f=sf(t);
  highp vec3 m=vec3(.863,.361,.878);
  return t<1.?lmix(SKY_BLUE,PRISM_IRIS,f):t<2.?lmix(PRISM_IRIS,m,f):t<3.?lmix(m,PRISM_COBALT,f):lmix(PRISM_COBALT,SKY_BLUE,f);
}
vec3 daylightInkLoop(float x){
  float t=fract(x)*5.,f=sf(t);
  return t<1.?mix(DAY_COBALT,DAY_IRIS,f):t<2.?mix(DAY_IRIS,DAY_CORAL,f):t<3.?mix(DAY_CORAL,DAY_AMBER,f):t<4.?mix(DAY_AMBER,DAY_CERULEAN,f):mix(DAY_CERULEAN,DAY_COBALT,f);
}
highp vec3 evalBaseDark(highp float ph){
  return uSpecModes.x>.5?lmix(uBaseA,uBaseB,.5+.5*sin(ph*6.2831853)):blueLoop(ph);
}
highp vec3 evalPrismDark(highp float ph){
  if(uSpecModes.y>.5)return uSpecModes.y>1.5?neonLoop(ph):lmix(uPrismA,uPrismB,.5+.5*sin(ph*6.2831853+1.1));
  return prismLoop(ph);
}
vec3 evalInkLight(float ph,float washPh){
  float m=uSpecModes.z;
  if(m<.5)return daylightInkLoop(ph);
  float w=.5+.5*sin(ph*6.2831853),sw=.5+.5*sin(washPh);
  if(m<1.5)return mix(uLightA,uLightB,w);
  if(m<2.5)return mix(DAY_TERRACOTTA,mix(DAY_AMBER,DAY_SIENNA,sw),.45+.45*w);
  if(m<3.5)return mix(uLightA,uLightB,sw);
  return mix(uLightA,uLightB,.5*(w+sw));
}
vec3 sm(vec3 a,float p){return uPre1.y>.001?mix(a,mix(uSemA,uSemB,.5+.5*sin(p*6.2831853)),uPre1.y):a;}
void main() {
  highp vec2 uv = gl_FragCoord.xy / max(uRes, vec2(1.0));
  float reach = max(uReach, 0.01);
  float stretch = uPre1.w;
  float surgeUp = max(uSurge, 0.0);
  highp float y=uv.y/reach,yCut=y-.25*stretch;
  if(yCut>1.6+.22*surgeUp){outColor=vec4(0.);return;}
  highp float topFeather=1.-smoothstep(1.15+.14*surgeUp,1.58+.22*surgeUp,yCut),t=uTime;
  highp float waveA=sin(uv.x*5.2-t*.68),waveB=sin(uv.x*8.6+t*.46+1.4),curtain=.5+.32*waveA+.18*waveB;
  highp float xEdge=mix(.35,1.,smoothstep(0.,.3,uv.x)*(1.-smoothstep(.7,1.,uv.x))),jutWave=(waveA*.65+waveB*.35)*.24;
  highp float hMin=max(y+stretch*(.36*(-.2975+jutWave)-.048125),0.);
  highp float glowUpper=exp(-hMin*hMin*4.)*(.76+.42*curtain)*xEdge;
  if(glowUpper * topFeather < 0.0008&&abs(uSurge)<.0001){outColor=vec4(0.);return;}
  highp vec2 px=gl_FragCoord.xy/max(uDpr,.5),res=uRes/max(uDpr,.5),p=(px-res*.5)/max(res.y,1.);
  highp vec2 q=p+.09*vec2(fbm3(p * 2.0+vec2(t*.16,0.)),fbm3(p * 2.0+vec2(3.1,-t*.13)))-.045;
  highp float jut=(fbm3(vec2(px.x/220.+t*.18,t*.11))-.5)*.68+jutWave;
  highp float h=max(y+stretch*(.36*jut+.11*(fbm3(vec2(px.x/90.-t*.21,t*.14+3.))-.5)),0.);
  highp float glow=exp(-h*h*4.)*(.76+.42*curtain)*xEdge;
  if (glow * topFeather < 0.0008 && abs(uSurge) < 0.0001) { outColor = vec4(0.0); return; }
  highp float basePhase=px.x/max(res.x,1.)*.9+t*.15+.22*fbm3(q*1.5);
  float semW=uPre1.y;
  highp vec3 base=sm(evalBaseDark(basePhase),basePhase);
  highp float n=fbm(q*3.+t*.16),field=(1.-exp(-1.8*glow*(.75+.45*n)))*INV_FIELD_NORM;
  float effPrism = uPre1.z;
  float pPhase = 0.0;
  if (uDark <= 0.5 || effPrism > 0.0001 || abs(uSurge) > 0.0001) {
    pPhase = uv.x * 1.18 - t * 0.18 + 0.28 * fbm3(q * 2.1 + vec2(0.0, t * 0.12)) + 0.14 * y;
  }
  vec3 dotPrismTint = vec3(0.0);
  float dotPrismMix = 0.0, dotBoost = 0.0, surgeArc = 0.0, surgeDy = 0.0, chimeWave = 0.0, chimePhase = 0.0;
  if (effPrism > 0.0001 || abs(uSurge) > 0.0001) {
    vec3 pCol = sm(evalPrismDark(pPhase), pPhase);
    if (effPrism > 0.0001) {
      float wing=smoothstep(.04,.34,field)*(1.-.18*smoothstep(.76,.99,field)),caustics=.62+.38*smoothstep(-.24,.26,jut);
      base = mix(base, pCol, clamp(effPrism * 1.45, 0.0, 1.0)) * (0.86 + 0.28 * wing * caustics);
      dotPrismTint=pCol;dotPrismMix=clamp(effPrism*1.25*(.45+.55*caustics),0.,.78);
    }
    if (uSurge > 0.0001) {
      float sp = clamp(uSurge, 0.0, 1.0), xRel = (uv.x - 0.5) * 2.0, xSpan = smoothstep(0.0, 0.22, uv.x) * (1.0 - smoothstep(0.78, 1.0, uv.x)), frontY = uPre0.y - 0.15 * xRel * xRel + 0.06 * jut, dy = y - frontY, arc = (dy >= 0.0 ? exp(-dy * dy * 24.0) : exp(-dy * dy * 5.2)) * uPre0.x * xSpan;
      surgeArc = arc; surgeDy = dy - sp * 0.35;
      vec3 surgeLead = sm(uSurgeLead, pPhase + 0.2), surgeTrail = sm(evalPrismDark(pPhase + surgeDy * 1.3), pPhase + surgeDy * 1.3), surgeCol = mix(surgeLead, surgeTrail, 0.62);
      field = clamp(field + arc * 0.52, 0.0, 1.0);
      base = mix(base, surgeCol, clamp(arc * 0.78, 0.0, 0.85));
      dotBoost += arc * 0.58; dotPrismTint = mix(dotPrismTint, surgeCol, clamp(arc * 0.85, 0.0, 1.0)); dotPrismMix = max(dotPrismMix, clamp(arc * 0.82, 0.0, 0.85));
    } else if (uSurge < -0.0001) {
      float cp = clamp(-uSurge, 0.0, 1.0), rx = abs(uv.x - 0.5), dr = (rx - uPre0.y) / 0.135, hRip = exp(-dr * dr) + 0.32 * (1.0 - cp) * exp(-rx * rx * 18.0), dsy = y - uPre0.z, vSet = exp(-dsy * dsy * 13.5) * (1.0 - smoothstep(1.05, 1.35, y)), chime = hRip * vSet * uPre0.x;
      chimeWave = chime; chimePhase = uv.x * 1.5 + rx * 2.0 - cp * 0.35;
      vec3 chimeLead = sm(uChimeLead, chimePhase), chimeCol = mix(mix(chimeLead, evalPrismDark(chimePhase), 0.22), chimeLead, semW);
      field = clamp(field + chime * 0.46, 0.0, 1.0);
      base = mix(base, chimeCol, clamp(chime * 0.82, 0.0, 0.88));
      dotBoost += chime * 0.42; dotPrismTint = mix(dotPrismTint, chimeCol, clamp(chime * 0.8, 0.0, 1.0)); dotPrismMix = max(dotPrismMix, clamp(chime * 0.75, 0.0, 0.82));
    }
  }
  float hot = 0.75 * smoothstep(0.65, 1.0, field);
  field *= topFeather;
  dotBoost *= topFeather;
  float band = smoothstep(0.3, 0.55, field) * (1.0 - smoothstep(0.7, 0.98, field));
  float dotMsk = clamp(band * 0.8 * smoothstep(0.12, 0.32, -jut) + dotBoost, 0.0, 1.0);
  float dA = dotMsk > 0.001 ? halftone(px, res, uv.y, t, 7.0, dotMsk) : 0.0;
  float grain=hash(px+fract(t*7.)*91.)-.5;
  vec3 c,dc;float a,da;
  if(uDark>.5){
    vec3 fill=base*(1.+.28*hot)*mix(.92,1.24,uIntensity);
    c=fill+grain*.024;dc=min(fill*1.6,1.);
    if(dotPrismMix>.0001)dc=mix(dc,min(dotPrismTint*1.22+.08,1.),dotPrismMix);
    float breathMod=mix(.68,1.24,clamp(uIntensity,0.,1.));
    a=clamp(field*.56*breathMod*uPresence,0.,1.);
    da=clamp(dA*sqrt(a)*.78,0.,1.);
  }else{
    float washPh = uv.x * 3.1 + t * 0.48 + 1.3 * n;
    vec3 prismInk = sm(evalInkLight(pPhase, washPh), pPhase);
    vec3 washBase = sm(uSpecModes.w > 0.5 ? mix(DAY_COBALT, DAY_CERULEAN, 0.5 + 0.5 * sin(washPh)) : evalInkLight(basePhase, washPh), basePhase);
    float causticsL = 0.48 + 0.52 * smoothstep(-0.24, 0.26, jut);
    float dichroicW = clamp((0.48 + 0.46 * effPrism) * (0.58 + 0.42 * causticsL), 0.0, 0.94);
    vec3 inkRgb = mix(washBase, prismInk, dichroicW);
    if (surgeArc > 0.0001) {
      vec3 surgeInk = sm(mix(washBase, evalInkLight(pPhase + surgeDy * 1.3, washPh), 0.68), pPhase + surgeDy * 1.3);
      inkRgb = mix(inkRgb, surgeInk, clamp(surgeArc * 0.85, 0.0, 0.90));
    } else if (chimeWave > 0.0001) {
      vec3 chimeInk = sm(mix(washBase, evalInkLight(chimePhase, washPh), 0.45), chimePhase);
      inkRgb = mix(inkRgb, chimeInk, clamp(chimeWave * 0.86, 0.0, 0.90));
    }
    vec3 hotAnchor = mix(uHotAnchor, washBase * 0.88, semW);
    inkRgb = mix(inkRgb, hotAnchor, hot * 0.24);
    c = clamp(inkRgb + grain * 0.022, 0.0, 1.0);
    dc = clamp(mix(washBase * 0.86, prismInk * 0.92, clamp(0.26 + dotPrismMix * 0.68, 0.0, 0.90)), 0.0, 1.0);
    float effPres = uPre0.w;
    float washGain = mix(1.02, 1.62, clamp(uIntensity, 0.0, 1.0));
    a = clamp(field * 0.66 * washGain * effPres, 0.0, 0.84);
    da = clamp(dA * (0.52 + 0.44 * sqrt(a)) * effPres, 0.0, 0.88);
  }
  highp float outAlpha=clamp(a+da*(1.-a),0.,1.);
  highp vec3 premulRgb=clamp(c,0.,1.)*a*(1.-da)+clamp(dc,0.,1.)*da;
  if(outAlpha>.0006){
    highp vec2 dp=gl_FragCoord.xy+fract(t*1.7)*vec2(37.,19.);
    highp vec3 d3=vec3(ign(dp)-ign(dp.yx+vec2(11.3,27.1)),ign(dp+vec2(17.1,31.7))-ign(dp.yx+vec2(43.9,7.3)),ign(dp+vec2(53.3,13.9))-ign(dp.yx+vec2(29.7,61.1)));
    highp float dF=smoothstep(.0006,.008,outAlpha);
    outAlpha=clamp(outAlpha+d3.x*(.85/255.)*dF,0.,1.);
    premulRgb=clamp(premulRgb+d3*(1.15/255.)*dF,vec3(0.),vec3(outAlpha));
  }
  outColor=clamp(vec4(premulRgb,outAlpha),0.,1.);
}`

  const H_BASE_D = [
    [0, [0, 0, 0], [0, 0, 0]],
    [1, [0.67485, 0.35195, 0.25195], [0.851, 0.467, 0.341]],
    [0, [0, 0, 0], [0, 0, 0]],
    [1, [0.44, 0.36, 0.82], [0.608, 0.447, 0.796]],
    [1, [0.82, 0.545, 0.2], [0.949, 0.722, 0.294]],
    [1, [0.62, 0.659, 0.725], [0.847, 0.878, 0.929]],
    [0, [0, 0, 0], [0, 0, 0]],
  ]
  const H_PRISM_D = [
    [0, [0, 0, 0], [0, 0, 0]],
    [1, [0.851, 0.467, 0.341], [0.933, 0.682, 0.365]],
    [1, [0.259, 0.522, 0.957], [0.361, 0.776, 0.988]],
    [1, [0.608, 0.447, 0.796], [0.71, 0.56, 0.96]],
    [1, [0.949, 0.722, 0.294], [0.933, 0.682, 0.365]],
    [1, [0.62, 0.659, 0.725], [0.847, 0.878, 0.929]],
    [2, [0, 0, 0], [0, 0, 0]],
  ]
  const H_LIGHT = [
    [0, [0.145, 0.388, 0.922], [0.008, 0.518, 0.78]],
    [2, [0.761, 0.349, 0.204], [0.635, 0.247, 0.141]],
    [3, [0.145, 0.388, 0.922], [0.008, 0.518, 0.78]],
    [1, [0.486, 0.227, 0.929], [0.31, 0.275, 0.898]],
    [1, [0.851, 0.467, 0.024], [0.706, 0.325, 0.035]],
    [4, [0.267, 0.318, 0.4], [0.416, 0.475, 0.569]],
    [1, [0.851, 0.467, 0.024], [0.706, 0.325, 0.035]],
  ]
  const H_SEM_D = {
    1: [[0.949, 0.722, 0.294], [0.95985, 0.76155, 0.3591]],
    2: [[0.851, 0.345, 0.365], [0.7866, 0.301, 0.325]],
    3: [[0.314, 0.745, 0.576], [0.33186, 0.75678, 0.73256]],
  }
  const H_SEM_L = {
    1: [[0.851, 0.467, 0.024], [0.793, 0.4102, 0.0284]],
    2: [[0.863, 0.149, 0.149], [0.77795, 0.13535, 0.13885]],
    3: [[0.02, 0.588, 0.412], [0.01496, 0.5586, 0.56656]],
  }
  const HSL = { 0: [0.361, 0.776, 0.988], 1: [0.933, 0.682, 0.365], 5: [0.847, 0.878, 0.929] }
  const HCL = { 0: [0.839, 0.933, 1], 1: HSL[1], 5: HSL[5] }
  const HHA = { 0: [0.19956, 0.36224, 0.92312], 1: [0.635, 0.247, 0.141], 5: [0.267, 0.318, 0.4] }
  const HG3 = 'baseA,baseB,prismA,prismB,lightA,lightB,surgeLead,chimeLead,hotAnchor,semA,semB'.split(',')
  const uCap = (k) => 'u' + k[0].toUpperCase() + k.slice(1)

  function computeHorizonUniforms(dark, presence, prism, surge, speed, spectrumCode, semanticCode) {
    const sp = surge > 1e-4 ? M.min(1, M.max(0, surge)) : 0
    const cp = surge < -1e-4 ? M.min(1, M.max(0, -surge)) : 0
    const p1m = sp > 0 ? M.pow(1 - sp, 1.45) : cp > 0 ? M.pow(1 - cp, 1.35) : 1
    const sc = M.max(0, M.min(6, M.round(Number(spectrumCode) || 0)))
    const semId = M.floor((Number(semanticCode) || 0) + 0.001)
    const bd = H_BASE_D[sc] || H_BASE_D[0]
    const pd = H_PRISM_D[sc] || H_PRISM_D[0]
    const ld = H_LIGHT[sc] || H_LIGHT[0]
    const semPair = (dark ? H_SEM_D : H_SEM_L)[semId < 1.5 ? 1 : semId < 2.5 ? 2 : 3]
    return {
      pre0: [
        sp > 0 ? M.sin(sp * M.PI) * (1 - 0.32 * sp) : cp > 0 ? M.sin(cp * M.PI) * (1 - 0.28 * cp) : 0,
        sp > 0 ? 1.15 * (1 - p1m) : cp > 0 ? 0.04 + 0.43 * (1 - p1m) : 0,
        cp > 0 ? 0.7 * p1m + 0.04 : 0,
        M.pow(M.max(0, M.min(1, presence)), 0.68),
      ],
      pre1: [
        semId,
        semId > 0.5 ? M.max(0, M.min(1, 1 - (semanticCode - semId) / 0.98)) : 0,
        sc === 5 ? prism * 0.28 : prism,
        0.6 * (1 + 0.08 * (speed - 1)),
      ],
      modes: [bd[0], pd[0], ld[0], sc === 0 ? 1 : 0],
      baseA: bd[1],
      baseB: bd[2],
      prismA: pd[1],
      prismB: pd[2],
      lightA: ld[1],
      lightB: ld[2],
      surgeLead: HSL[sc] || HSL[0],
      chimeLead: HCL[sc] || HCL[0],
      hotAnchor: HHA[sc] || HHA[0],
      semA: semPair[0],
      semB: semPair[1],
    }
  }

  function linkGlProgram(gl, vsSrc, fsSrc, uniformNames) {
    const compile = (type, src) => {
      const sh = gl.createShader(type)
      if (!sh) throw new Error('createShader failed')
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(sh) || 'compile error'
        gl.deleteShader(sh)
        throw new Error(log)
      }
      return sh
    }
    const vs = compile(gl.VERTEX_SHADER, vsSrc)
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc)
    const prog = gl.createProgram()
    if (!prog) {
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      throw new Error('createProgram failed')
    }
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(prog) || 'link error'
      gl.deleteProgram(prog)
      throw new Error(log)
    }
    const u = {}
    for (const name of uniformNames) {
      u[name] = gl.getUniformLocation(prog, name)
    }
    return { prog, u }
  }

  function createGLRenderer(canvas) {
    let gl = null
    try {
      gl = canvas?.getContext?.('webgl2', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        preserveDrawingBuffer: false,
        powerPreference: 'low-power',
      }) || null
    } catch {
      gl = null
    }
    if (!gl || gl.isContextLost?.()) return null
    let prog = null
    let u = {}
    const free = () => {
      if (prog) {
        try { gl.deleteProgram(prog) } catch { /* ignore */ }
      }
      prog = null
    }
    function build() {
      free()
      const names = 'uRes,uDpr,uTime,uDark,uReach,uIntensity,uPresence,uPrism,uSurge,uSpeed,uSpectrum,uSemantic,uPre0,uPre1,uSpecModes'
        .split(',')
        .concat(HG3.map(uCap))
      const built = linkGlProgram(gl, GLOW_VERT_SHADER, HORIZON_FRAGMENT_SHADER, names)
      prog = built.prog
      u = built.u
    }
    try {
      build()
    } catch {
      free()
      return null
    }
    const u1 = (loc, v) => { if (loc) gl.uniform1f(loc, v) }
    const u3 = (loc, v) => { if (loc && typeof gl.uniform3f === 'function') gl.uniform3f(loc, v[0], v[1], v[2]) }
    const u4 = (loc, v) => { if (loc && typeof gl.uniform4f === 'function') gl.uniform4f(loc, v[0], v[1], v[2], v[3]) }
    return {
      mode: 'webgl2',
      build,
      isContextLost: () => Boolean(gl.isContextLost?.()),
      clear() {
        if (!prog || gl.isContextLost?.()) return
        gl.viewport(0, 0, canvas.width || 1, canvas.height || 1)
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
      },
      draw(w, h, dpr, timeSec, dark, intensity, presence, reach = DEFAULT_HORIZON_AURA.reach, prism = 0, surge = 0, speed = 1, spectrumCode = 0, semanticCode = 0) {
        if (!prog || gl.isContextLost?.() || w <= 0 || h <= 0) return
        const hu = computeHorizonUniforms(dark, presence, prism, surge, speed, spectrumCode, semanticCode)
        gl.viewport(0, 0, w, h)
        gl.useProgram(prog)
        if (u.uRes) gl.uniform2f(u.uRes, w, h)
        u1(u.uDpr, dpr)
        u1(u.uTime, timeSec)
        u1(u.uDark, dark ? 1 : 0)
        u1(u.uReach, reach)
        u1(u.uIntensity, intensity)
        u1(u.uPresence, presence)
        u1(u.uPrism, prism)
        u1(u.uSurge, surge)
        u1(u.uSpeed, speed)
        u1(u.uSpectrum, spectrumCode)
        u1(u.uSemantic, semanticCode)
        u4(u.uPre0, hu.pre0)
        u4(u.uPre1, hu.pre1)
        u4(u.uSpecModes, hu.modes)
        for (const k of HG3) u3(u[uCap(k)], hu[k])
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      },
      dispose() {
        free()
        try { gl.getExtension?.('WEBGL_lose_context')?.loseContext?.() } catch { /* ignore */ }
      },
    }
  }

  function sampleHorizonTone2D(spectrumCode, semanticCode, dark, phase, out) {
    const w = 0.5 + 0.5 * M.sin(phase * TAU)
    const set = (r, g, b) => { out[0] = r; out[1] = g; out[2] = b; return out }
    if (semanticCode === 1) return dark ? set(242 + 8 * w, 184 + 28 * w, 75 + 47 * w) : set(217 - 37 * w, 119 - 36 * w, 6 + 3 * w)
    if (semanticCode === 2) return dark ? set(217 - 41 * w, 88 - 28 * w, 93 - 25 * w) : set(220 - 62 * w, 38 - 10 * w, 38 - 8 * w)
    if (semanticCode >= 3) return dark ? set(80 + 12 * w, 190 + 8 * w, 147 + 105 * w) : set(5 - 3 * w, 150 - 18 * w, 105 + 94 * w)
    if (spectrumCode === 6) return horizonPrismRgb(phase, out, 2)
    if (spectrumCode === 5) return dark ? set(158 + 58 * w, 168 + 56 * w, 185 + 52 * w) : set(68 + 38 * w, 81 + 40 * w, 102 + 43 * w)
    if (spectrumCode === 4) return dark ? set(209 + 33 * w, 139 + 45 * w, 51 + 24 * w) : set(217 - 37 * w, 119 - 36 * w, 6 + 3 * w)
    if (spectrumCode === 3) return dark ? set(112 + 69 * w, 92 + 51 * w, 209 + 36 * w) : set(124 - 45 * w, 58 + 12 * w, 237 - 8 * w)
    if (spectrumCode === 2) return dark ? set(49 + 43 * w, 134 + 64 * w, 255 - 3 * w) : set(37 - 35 * w, 99 + 33 * w, 235 - 36 * w)
    if (spectrumCode === 1) return dark ? set(168 + 64 * w, 86 + 72 * w, 58 + 35 * w) : set(194 - 28 * w, 89 + 16 * w, 52 - 22 * w)
    return horizonPrismRgb(phase, out, dark)
  }

  function create2DRenderer(canvas) {
    let ctx = null
    try {
      ctx = canvas?.getContext?.('2d') || null
    } catch {
      ctx = null
    }
    if (!ctx || typeof ctx.createImageData !== 'function') return null
    let image = null
    let pixels = null
    const prismRgb = [0, 0, 0]
    const surgeRgb = [0, 0, 0]
    const toneRgb = [0, 0, 0]
    const ensureImage = (w, h) => {
      if (!image || image.width !== w || image.height !== h) {
        image = ctx.createImageData(w, h)
        pixels = new Uint32Array(image.data.buffer)
      }
    }
    return {
      mode: '2d',
      build() {},
      isContextLost: () => false,
      clear() {
        if (typeof ctx.clearRect === 'function') ctx.clearRect(0, 0, canvas.width || 0, canvas.height || 0)
      },
      draw(w, h, dpr, timeSec, dark, intensity, presence, reach = DEFAULT_HORIZON_AURA.reach, prism = 0, surge = 0, speed = 1, spectrumCode = 0, semanticCode = 0) {
        if (w <= 0 || h <= 0) return
        ensureImage(w, h)
        pixels.fill(0)
        const { max, min, sin, exp, pow, round, abs, floor, sqrt, log } = M
        const cl255 = (v) => round(min(255, max(0, v))) & 255
        const semInt = floor((Number(semanticCode) || 0) + 0.001)
        const sTone = (dk, ph, out) => sampleHorizonTone2D(spectrumCode, semInt, dk, ph, out)
        const rEff = max(0.01, reach)
        const stretchScale = 1 + 0.08 * (speed - 1)
        const surgeUp = max(0, surge)
        const effPrism = spectrumCode === 5 ? prism * 0.28 : prism
        const hasPrism = effPrism > 0.0001
        const hasSurge = abs(surge) > 0.0001
        const customMode = spectrumCode > 0 || semInt > 0
        const dprS = max(0.5, dpr)
        const cssW = w / dprS
        const cssH = h / dprS
        const step = max(2, round(dpr * 2))
        const effPresL = dark ? presence : pow(clamp01(presence), 0.68)
        const washGainL = dark ? 1 : (1.02 + 0.6 * clamp01(intensity))
        const darkBreathMod = dark ? (0.68 + 0.56 * clamp01(intensity)) : 1
        const sp0 = surge > 0.0001 ? min(1, surge) : 0
        const cp0 = surge < -0.0001 ? min(1, -surge) : 0
        const sEnv = sp0 ? sin(sp0 * M.PI) * (1 - 0.32 * sp0) : 0
        const fY0 = sp0 ? 1.15 * (1 - pow(1 - sp0, 1.45)) : 0
        const cEnv = cp0 ? sin(cp0 * M.PI) * (1 - 0.28 * cp0) : 0
        const p1c = cp0 ? pow(1 - cp0, 1.35) : 1
        const rR0 = 0.04 + 0.43 * (1 - p1c)
        const sY0 = 0.7 * p1c + 0.04

        for (let py = 0; py < h; py += step) {
          const uvY = 1 - py / h
          const yNorm = uvY / rEff
          if (yNorm > 1.48 + 0.25 * surgeUp) continue
          const persp = 1 / (0.55 + uvY)
          const gyBase = cssH * log(0.55 + uvY)
          for (let px = 0; px < w; px += step) {
            const uvX = px / w
            const cssX = px / dprS
            const waveA = sin(uvX * 5.2 - timeSec * 0.68)
            const waveB = sin(uvX * 8.6 + timeSec * 0.46 + 1.4)
            const curtain = 0.5 + 0.32 * waveA + 0.18 * waveB
            const jut = (valueNoise(cssX / 220 + timeSec * 0.18, timeSec * 0.11) - 0.5) * 0.68 + (waveA * 0.65 + waveB * 0.35) * 0.24
            const hJut = max(0, yNorm + 0.25 * stretchScale * jut)
            const edgeFade = uvX < 0.3 ? 0.35 + 0.65 * smooth(uvX / 0.3) : uvX > 0.7 ? 0.35 + 0.65 * smooth((1 - uvX) / 0.3) : 1
            const gVal = exp(-hJut * hJut * 4) * (0.76 + 0.42 * curtain) * edgeFade
            let field = dark ? min(1, gVal * 1.12 * darkBreathMod * presence) : min(1, gVal * 1.12)
            if (!hasSurge && (dark ? field < 0.008 : field * effPresL < 0.008)) continue
            const mixSky = 0.5 + 0.5 * sin(uvX * 3.2 + timeSec * 0.48)
            const pPhase = uvX * 1.18 - timeSec * 0.18 + 0.28 * valueNoise(uvX * 3.1 + 1.7, yNorm * 1.6 - timeSec * 0.12) + 0.14 * yNorm
            let baseR; let baseG; let baseB
            let dotR = 0; let dotG = 0; let dotB = 0
            if (dark) {
              if (customMode) {
                sTone(true, uvX * 0.8 + timeSec * 0.12, toneRgb)
                baseR = toneRgb[0]; baseG = toneRgb[1]; baseB = toneRgb[2]
              } else {
                baseR = 49 + 43 * mixSky; baseG = 134 + 64 * mixSky; baseB = 255 - 3 * mixSky
              }
            } else {
              if (customMode) {
                sTone(false, pPhase, prismRgb)
                sTone(false, uvX * 0.5 + timeSec * 0.08, toneRgb)
              } else {
                horizonPrismRgb(pPhase, prismRgb, false)
                toneRgb[0] = 37 - 35 * mixSky; toneRgb[1] = 99 + 33 * mixSky; toneRgb[2] = 235 - 36 * mixSky
              }
              const causticsL = 0.48 + 0.52 * smooth((jut + 0.24) / 0.5)
              const ep2 = customMode ? effPrism : prism
              const dW = min(0.94, (0.48 + 0.46 * ep2) * (0.58 + 0.42 * causticsL))
              baseR = toneRgb[0] + (prismRgb[0] - toneRgb[0]) * dW
              baseG = toneRgb[1] + (prismRgb[1] - toneRgb[1]) * dW
              baseB = toneRgb[2] + (prismRgb[2] - toneRgb[2]) * dW
              const dm = min(0.9, 0.26 + ep2 * 0.64)
              dotR = (customMode ? toneRgb[0] * 0.86 : 32) * (1 - dm) + prismRgb[0] * 0.92 * dm
              dotG = (customMode ? toneRgb[1] * 0.86 : 85) * (1 - dm) + prismRgb[1] * 0.92 * dm
              dotB = (customMode ? toneRgb[2] * 0.86 : 202) * (1 - dm) + prismRgb[2] * 0.92 * dm
            }
            let dotBoost = 0
            if (hasPrism || hasSurge) {
              if (dark && hasPrism) {
                sTone(true, pPhase + 0.18, prismRgb)
                const wP = min(0.92, (0.35 + 0.65 * effPrism) * smooth((field - 0.04) / 0.32) * (1 - 0.18 * smooth((field - 0.72) / 0.27)) * (0.62 + 0.38 * smooth((jut + 0.24) / 0.5)))
                baseR += (prismRgb[0] - baseR) * wP
                baseG += (prismRgb[1] - baseG) * wP
                baseB += (prismRgb[2] - baseB) * wP
              }
              if (sp0) {
                const xRel = (uvX - 0.5) * 2
                const xSpan = smooth(uvX / 0.22) * (1 - smooth((uvX - 0.78) / 0.22))
                const dy = yNorm - (fY0 - 0.15 * xRel * xRel + 0.06 * jut)
                const arc = (dy >= 0 ? exp(-dy * dy * 24) : exp(-dy * dy * 5.2)) * sEnv * xSpan
                field = min(1, field + arc * 0.52 * (dark ? presence : 1))
                sTone(dark, pPhase + dy * 1.3 - sp0 * 0.35, surgeRgb)
                const wA = min(0.88, arc * 0.82)
                baseR += ((customMode ? surgeRgb[0] : dark ? 92 : 37) * 0.34 + surgeRgb[0] * 0.66 - baseR) * wA
                baseG += ((customMode ? surgeRgb[1] : dark ? 198 : 99) * 0.34 + surgeRgb[1] * 0.66 - baseG) * wA
                baseB += ((customMode ? surgeRgb[2] : dark ? 252 : 235) * 0.34 + surgeRgb[2] * 0.66 - baseB) * wA
                dotBoost += arc * 0.58 * (dark ? presence : 1)
              } else if (cp0) {
                const rx = abs(uvX - 0.5)
                const dr = (rx - rR0) / 0.135
                const dsy = yNorm - sY0
                const chime = (exp(-dr * dr) + 0.32 * (1 - cp0) * expClamp(rx * rx * 18)) * exp(-dsy * dsy * 13.5) * (1 - smooth((yNorm - 1.05) / 0.3)) * cEnv
                field = min(1, field + chime * 0.46 * (dark ? presence : 1))
                sTone(dark, uvX * 1.5 + rx * 2 - cp0 * 0.35, surgeRgb)
                const wC = min(0.88, chime * 0.84)
                baseR += ((customMode ? surgeRgb[0] : dark ? 214 * 0.78 + surgeRgb[0] * 0.22 : 2 * 0.55 + surgeRgb[0] * 0.45) - baseR) * wC
                baseG += ((customMode ? surgeRgb[1] : dark ? 238 * 0.78 + surgeRgb[1] * 0.22 : 132 * 0.55 + surgeRgb[1] * 0.45) - baseG) * wC
                baseB += ((customMode ? surgeRgb[2] : dark ? 255 * 0.78 + surgeRgb[2] * 0.22 : 199 * 0.55 + surgeRgb[2] * 0.45) - baseB) * wC
                dotBoost += chime * 0.42 * (dark ? presence : 1)
              }
            }
            if (dark ? field < 0.008 : field * effPresL < 0.008) continue
            const gx = (cssX - cssW * 0.5) * persp
            const gy = gyBase + 10 * sin(gx * 0.007 + timeSec * 0.42) - timeSec * 1.4
            const cX = gx / 7 - floor(gx / 7) - 0.5
            const cY = gy / 7 - floor(gy / 7) - 0.5
            const dist = sqrt(cX * cX + cY * cY)
            const band = min(1, smooth((field - 0.25) / 0.25) * (1 - smooth((field - 0.72) / 0.26)) + dotBoost)
            let fillA; let dotA; let R; let G; let B
            if (dark) {
              dotA = dist < 0.26 ? (1 - smooth((dist - 0.12) / 0.14)) * band * 0.65 : 0
              fillA = field * 0.48
              const dL = spectrumCode === 5 ? 36 : 56
              R = cl255(baseR + dotA * (spectrumCode === 5 ? 36 : 72))
              G = cl255(baseG + dotA * dL)
              B = cl255(baseB + dotA * (spectrumCode === 5 ? 38 : 24))
            } else {
              fillA = min(0.84, field * 0.66 * washGainL * effPresL)
              dotA = dist < 0.24 ? min(0.88, (1 - smooth((dist - 0.14) / 0.1)) * band * (0.52 + 0.44 * sqrt(fillA)) * effPresL) : 0
              const hL = 0.24 * smooth((field - 0.65) / 0.35)
              const compA = fillA + dotA * (1 - fillA)
              if (compA <= 0.002) continue
              const wF = (fillA * (1 - dotA)) / compA
              const wD = dotA / compA
              R = cl255((baseR * (1 - hL) + (customMode ? baseR * 0.85 : 46) * hL) * wF + dotR * wD)
              G = cl255((baseG * (1 - hL) + (customMode ? baseG * 0.85 : 92) * hL) * wF + dotG * wD)
              B = cl255((baseB * (1 - hL) + (customMode ? baseB * 0.85 : 235) * hL) * wF + dotB * wD)
            }
            const A = round(clamp01(fillA + dotA * (1 - fillA)) * 255) & 255
            if (A === 0) continue
            const packed = LITTLE_ENDIAN
              ? ((A << 24) | (B << 16) | (G << 8) | R) >>> 0
              : ((R << 24) | (G << 16) | (B << 8) | A) >>> 0
            for (let sy = 0; sy < step && py + sy < h; sy += 1) {
              for (let sx = 0, ro = (py + sy) * w + px; sx < step && px + sx < w; sx += 1) {
                pixels[ro + sx] = packed
              }
            }
          }
        }
        ctx.putImageData(image, 0, 0)
      },
      dispose() {},
    }
  }

  // Upstream conv-aura.js state-reactive optics constants
  const CONV_AURA_HEIGHT_RATIO = 0.34
  const START_MS = 1150
  const COMP_MS = 1400
  const DEC_MS = 1600
  const DA_V = [0.62, 0.76, 0.88, 0.68, 0.90, 0.24, 0.28]
  const DA_B = [0.46, 0.60, 0.74, 0.50, 0.80, 0.20, 0.25]
  const scaleConvReach = (r) => M.max(0.08, M.min(0.98, +(r / CONV_AURA_HEIGHT_RATIO).toFixed(4)))

  function computeConvAuraOptics(phase, phaseAt, now, dark, wasRunning, da = 'balanced') {
    const dt = dark ? (da === 'vivid' ? DA_V : da === 'balanced' ? DA_B : null) : null
    const idleStr = dt ? dt[0] : dark ? 0.24 : 0.52
    const runBase = dt ? dt[1] : dark ? 0.34 : 0.64
    const peakStr = dt ? dt[2] : dark ? 0.48 : 0.78
    const idlePrism = dt ? dt[3] : dark ? 0.22 : 0.28
    const runPrism = dt ? dt[4] : 0.72
    const idleReach = dt ? dt[5] : 0.17
    const runReach = dt ? dt[6] : 0.23
    const prog = (ms) => {
      const v = (now - phaseAt) / ms
      return v < 0 ? 0 : v > 1 ? 1 : v
    }
    const ep = (ms, pw) => 1 - M.pow(1 - prog(ms), pw)
    const fx = (n) => Number(n.toFixed(4))
    const mk = (strength, reach, prism, surge, speed, semantic, frameMs) => ({
      strength,
      reach: scaleConvReach(reach),
      prism,
      surge,
      speed,
      semantic,
      frameMs,
    })

    if (phase === 'start') {
      const p = prog(START_MS)
      const s = M.sin(p * M.PI)
      const endStr = wasRunning ? runBase : idleStr
      const endFullReach = wasRunning ? runReach : idleReach
      const rawReach = p <= 0.5 ? idleReach + (0.26 - idleReach) * s : endFullReach + (0.26 - endFullReach) * s
      const endPrism = wasRunning ? runPrism : idlePrism
      const settleEase = M.pow(p, 2.4)
      const endSpeed = wasRunning ? 1.45 : 0.72
      return mk(
        p <= 0.5 ? idleStr + (peakStr - idleStr) * s : endStr + (peakStr - endStr) * s,
        rawReach,
        p <= 0.5 ? idlePrism + (0.74 - idlePrism) * s : endPrism + (0.74 - endPrism) * s,
        fx(0.50 * (1 - 0.32 * settleEase)),
        fx(1.95 - (1.95 - endSpeed) * settleEase),
        'none',
        26
      )
    }
    if (phase === 'running') {
      return mk(
        runBase + (dark ? 0.035 : 0.045) * M.sin(now * 0.0021),
        runReach,
        runPrism,
        0.025 * (1 + M.sin(now * 0.0016)),
        1.45,
        'none',
        34
      )
    }
    if (phase === 'awaiting-decision') {
      const p = prog(DEC_MS)
      const wave = p < 1 ? M.sin(p * M.PI * 2) * (1 - 0.35 * p) : 0
      const baseHold = dark ? 0.28 : 0.44
      return mk(
        M.max(0.10, baseHold + (dark ? 0.045 : 0.065) * wave),
        0.19 + 0.025 * M.max(0, wave),
        0.34,
        p < 1 ? fx(0.12 * wave) : 0,
        p < 1 ? 0.85 : 0,
        'awaiting-decision',
        38
      )
    }
    if (phase === 'complete') {
      const ease = ep(COMP_MS, 2.1)
      const startStr = dark ? 0.42 : 0.70
      return mk(
        startStr + (idleStr - startStr) * ease,
        0.24 + (idleReach - 0.24) * ease,
        0.78 + (idlePrism - 0.78) * ease,
        -0.36 * (1 - ease * 0.85),
        1.45 + (0.72 - 1.45) * ease,
        'none',
        30
      )
    }
    return mk(
      idleStr + (dark ? 0.024 : 0.036) * M.sin(now * 0.0014) + (dark ? 0.012 : 0.018) * M.sin(now * 0.0023 + 1.1),
      idleReach,
      idlePrism,
      0,
      0.48,
      'none',
      85
    )
  }

  function resolveConfigSpectrum(cfg, dark) {
    if (!cfg || typeof cfg !== 'object') return 'default'
    if (cfg.accentTone && cfg.accentTone !== 'follow') return cfg.accentTone
    if (cfg.palette === 'warm') return 'warm'
    if (!dark && cfg.lightPreset === 'alabaster') return 'warm'
    if (dark && cfg.darkAuraStyle === 'neon') return 'neon'
    return 'default'
  }

  function mountHorizonCanvas(canvas) {
    if (!canvas) return null
    const ren = createGLRenderer(canvas) || create2DRenderer(canvas)
    if (!ren) return null
    let cssW = 0
    let cssH = 0
    let dpr = 0.5
    let flowSec = 2.4
    let lastClk = null
    let holdSem = 0
    let semMix = 0

    const onContextLost = (e) => {
      try { e?.preventDefault?.() } catch { /* ignore */ }
    }
    const onContextRestored = () => {
      try { ren.build() } catch { /* ignore */ }
    }
    if (typeof canvas.addEventListener === 'function') {
      canvas.addEventListener('webglcontextlost', onContextLost)
      canvas.addEventListener('webglcontextrestored', onContextRestored)
    }

    function resize(w, h, nextDpr) {
      const nw = M.max(0, M.round(Number(w) || 0))
      const nh = M.max(0, M.round(Number(h) || 0))
      const nd = clampFinite(nextDpr, 0.5, 0.5, 1.25)
      if (nw <= 0 || nh <= 0) return false
      const pw = M.max(1, M.round(nw * nd))
      const ph = M.max(1, M.round(nh * nd))
      if (nw !== cssW || nh !== cssH || nd !== dpr || canvas.width !== pw || canvas.height !== ph) {
        cssW = nw
        cssH = nh
        dpr = nd
        canvas.width = pw
        canvas.height = ph
        return true
      }
      return false
    }

    function drawFrame(nowMs, params) {
      if (canvas.width <= 0 || canvas.height <= 0) return false
      const dark = params.dark !== false
      const amb = clampFinite(params.ambientIntensity, 1, 0, 1)
      const str = clampFinite(params.strength, 0.5, 0, 1) * amb
      if (amb <= 0 || str <= 0) {
        ren.clear()
        return false
      }
      const still = Boolean(params.still)
      const speed = clampFinite(params.speed, 1, 0, 3)
      const reach = clampFinite(params.reach, DEFAULT_HORIZON_AURA.reach, 0.05, 1)
      const prism = clampFinite(params.prism, 0.35, 0, 1)
      const surge = clampFinite(params.surge, 0, -1, 1)
      const specCode = resolveHorizonSpectrumCode(params.spectrum)
      const semCode = resolveHorizonSemanticCode(params.semantic)

      let dt = 0
      if (still) {
        if (flowSec === 0) flowSec = 2.4
        lastClk = nowMs
      } else {
        if (lastClk === null || nowMs < lastClk) {
          lastClk = nowMs
        } else {
          dt = M.min(0.25, M.max(0, (nowMs - lastClk) / 1000))
          lastClk = nowMs
          flowSec += dt * speed
        }
      }

      if (semCode > 0) holdSem = semCode
      if (still) {
        semMix = semCode > 0 ? 1 : 0
      } else {
        const tgt = semCode > 0 ? 1 : 0
        semMix += (tgt - semMix) * M.min(1, M.max(0.05, dt / 0.42))
        if (M.abs(tgt - semMix) < 0.01) semMix = tgt
      }
      const effSem = holdSem > 0 && semMix > 0.005 ? holdSem + (1 - semMix) * 0.98 : 0
      const breath = still ? 0.66 : 0.50 + 0.22 * M.sin(flowSec * 1.15) + 0.06 * M.sin(flowSec * 2.05 + 0.9)
      const inten = breath * (0.55 + 0.45 * str)
      const pres = str >= 0.999 ? 1 : M.pow(str, 0.78)
      ren.draw(
        canvas.width,
        canvas.height,
        dpr,
        12 + flowSec,
        dark,
        inten,
        pres,
        reach,
        prism,
        surge,
        speed,
        specCode,
        effSem
      )
      return true
    }

    return {
      mode: ren.mode,
      resize,
      drawFrame,
      clear: () => ren.clear(),
      dispose() {
        if (typeof canvas.removeEventListener === 'function') {
          canvas.removeEventListener('webglcontextlost', onContextLost)
          canvas.removeEventListener('webglcontextrestored', onContextRestored)
        }
        ren.dispose()
      },
    }
  }

  return {
    HORIZON_FRAGMENT_SHADER,
    START_MS,
    COMP_MS,
    DEC_MS,
    computeHorizonUniforms,
    computeConvAuraOptics,
    resolveHorizonSpectrumCode,
    resolveHorizonSemanticCode,
    resolveConfigSpectrum,
    mountHorizonCanvas,
  }
})()

export function computeHorizonAuraOptics(phase, phaseAt, now, dark, wasRunning, darkAura = 'balanced') {
  return HORIZON_CORE.computeConvAuraOptics(phase, phaseAt, now, dark, wasRunning, darkAura)
}

export function resolveHorizonSpectrum(cfg, dark = true) {
  return HORIZON_CORE.resolveConfigSpectrum(cfg, dark)
}

export function computeHorizonShaderUniforms(dark, presence, prism, surge, speed, spectrumCode, semanticCode) {
  return HORIZON_CORE.computeHorizonUniforms(dark, presence, prism, surge, speed, spectrumCode, semanticCode)
}

export function createHorizonAuraController(store, ctx) {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return { dispose() {}, triggerPhase() {} }
  }

  const host = document.getElementById('dsh-prism-aura')
  if (!host) return { dispose() {}, triggerPhase() {} }

  let canvas = host.querySelector('canvas.op-horizon-canvas')
  if (!canvas) {
    canvas = document.createElement('canvas')
    canvas.className = 'op-horizon-canvas'
    canvas.setAttribute('aria-hidden', 'true')
    host.appendChild(canvas)
  }

  const renderer = HORIZON_CORE.mountHorizonCanvas(canvas)
  if (!renderer) {
    if (canvas.parentNode === host) host.removeChild(canvas)
    return { dispose() {}, triggerPhase() {} }
  }

  host.setAttribute('data-horizon-mode', renderer.mode)

  let disposed = false
  let rafId = 0
  let pollTimer = null
  let windowBlurred = false
  let phase = 'idle'
  let phaseAt = 0
  let wasRunning = false
  let lastDrawAt = -Infinity
  let dirty = true

  const nowMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now())

  const isDarkTheme = () => {
    try {
      return Boolean(document.body && document.body.hasAttribute('data-ds-dark-theme'))
    } catch {
      return true
    }
  }

  const prefersReducedMotion = () => {
    try {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    } catch {
      return false
    }
  }

  const readAmbientScale = (cfg) => {
    const raw = Number(cfg?.ambientIntensity)
    if (!Number.isFinite(raw)) return 1
    return raw <= 0 ? 0 : Math.min(1, raw / 100)
  }

  const isSuppressed = (cfg) => {
    if (!cfg || !cfg.enabled) return true
    if (readAmbientScale(cfg) <= 0) return true
    if (cfg.wallpaperEnabled && document.documentElement?.getAttribute('data-dsh-prism-wallpaper') === 'on') {
      return true
    }
    return false
  }

  const detectDshActivity = () => {
    let running = false
    let awaiting = false
    try {
      const sessSvc = ctx && typeof ctx.get === 'function' ? (ctx.get('sessions') || ctx.sessions) : ctx?.sessions
      const srSvc = ctx && typeof ctx.get === 'function' ? ctx.get('sidebarRight') : null
      const activeId = (typeof srSvc?.mounted?.getSnapshot === 'function' ? srSvc.mounted.getSnapshot() : null)
        || document.querySelector('[data-op-pulse-anchor][data-op-session-id]')?.getAttribute('data-op-session-id')
        || null
      const snap = typeof sessSvc?.list?.getSnapshot === 'function' ? sessSvc.list.getSnapshot() : null
      if (snap && snap.byId) {
        if (activeId && snap.byId[activeId]) {
          running = Boolean(snap.byId[activeId].running)
        } else {
          for (const row of Object.values(snap.byId)) {
            if (row && row.running && row.origin !== 'subagent') {
              running = true
              break
            }
          }
        }
      }
    } catch { /* ignore */ }

    if (!running) {
      try {
        const stopBtn = document.querySelector(
          'button[aria-label*="Stop" i], button[aria-label*="停止"], [data-testid="stop-button"], [data-testid="input-cancel-button"]'
        )
        if (stopBtn && stopBtn.offsetParent !== null) running = true
      } catch { /* ignore */ }
    }

    try {
      const decNode = document.querySelector('[data-approval-key], [data-question-key]')
      if (decNode && decNode.offsetParent !== null) awaiting = true
    } catch { /* ignore */ }

    return { running, awaiting }
  }

  const syncCanvasSize = () => {
    const w = Math.max(1, Math.round(window.innerWidth || 0))
    const h = Math.max(1, Math.round((window.innerHeight || 0) * 0.34))
    const rawDpr = Number(window.devicePixelRatio) || 1
    const scaledDpr = Math.max(0.5, Math.min(1.0, +(rawDpr * 0.5).toFixed(3)))
    if (renderer.resize(w, h, scaledDpr)) {
      dirty = true
    }
  }

  const stopLoop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
  }

  const isBatterySaving = () => {
    try {
      return document.documentElement?.getAttribute('data-dsh-prism-battery-saver') === '1'
    } catch {
      return false
    }
  }

  const shouldAnimate = (cfg) => {
    if (disposed || document.hidden || windowBlurred) return false
    if (isSuppressed(cfg)) return false
    if (cfg.motionLevel === 'off' || prefersReducedMotion() || isBatterySaving()) return false
    if (phase === 'running' || phase === 'start' || phase === 'complete' || phase === 'awaiting-decision') return true
    // Upstream v1.0.9 #213: gentle low-frequency dual-harmonic idle micro-motion in foreground focus
    return phase === 'idle' && (cfg.motionLevel === 'standard' || cfg.motionLevel === 'ultra')
  }

  const renderOnce = (still) => {
    if (disposed) return
    const cfg = store.get()
    if (isSuppressed(cfg)) {
      renderer.clear()
      stopLoop()
      return
    }
    syncCanvasSize()
    const now = nowMs()
    const dark = isDarkTheme()
    const optics = HORIZON_CORE.computeConvAuraOptics(phase, phaseAt, now, dark, wasRunning, cfg.darkAura || 'balanced')
    const spectrum = HORIZON_CORE.resolveConfigSpectrum(cfg, dark)
    const ambScale = readAmbientScale(cfg)
    const motionMul = cfg.motionLevel === 'ultra' ? 1.12 : cfg.motionLevel === 'subtle' ? 0.88 : 1
    renderer.drawFrame(now, {
      dark,
      still,
      strength: Math.min(1, optics.strength * motionMul),
      reach: optics.reach,
      prism: optics.prism,
      surge: optics.surge,
      speed: optics.speed,
      semantic: optics.semantic,
      spectrum,
      ambientIntensity: ambScale,
    })
    lastDrawAt = now
    dirty = false
  }

  const tick = () => {
    rafId = 0
    if (disposed) return
    const cfg = store.get()
    if (!shouldAnimate(cfg)) {
      if (!isSuppressed(cfg) && !document.hidden) renderOnce(true)
      return
    }
    const now = nowMs()
    if (phase === 'start' && now - phaseAt >= HORIZON_CORE.START_MS) {
      phase = wasRunning ? 'running' : 'idle'
      phaseAt = now
    } else if (phase === 'complete' && now - phaseAt >= HORIZON_CORE.COMP_MS) {
      phase = 'idle'
      phaseAt = now
      renderOnce(true)
      return
    }
    const dark = isDarkTheme()
    const optics = HORIZON_CORE.computeConvAuraOptics(phase, phaseAt, now, dark, wasRunning, cfg.darkAura || 'balanced')
    if (dirty || now - lastDrawAt >= optics.frameMs) {
      renderOnce(false)
    }
    if (shouldAnimate(cfg)) {
      rafId = requestAnimationFrame(tick)
    }
  }

  const scheduleRender = (forceStatic = false) => {
    if (disposed) return
    const cfg = store.get()
    if (isSuppressed(cfg)) {
      stopLoop()
      renderer.clear()
      return
    }
    if (document.hidden || windowBlurred) {
      stopLoop()
      return
    }
    if (forceStatic || !shouldAnimate(cfg)) {
      stopLoop()
      renderOnce(true)
      return
    }
    if (!rafId) {
      rafId = requestAnimationFrame(tick)
    }
  }

  const syncActivityPhase = () => {
    if (disposed || document.hidden) return
    const cfg = store.get()
    if (isSuppressed(cfg)) return
    const { running, awaiting } = detectDshActivity()
    const now = nowMs()
    if (awaiting) {
      if (phase !== 'awaiting-decision') {
        phase = 'awaiting-decision'
        phaseAt = now
        dirty = true
        scheduleRender()
      }
      return
    }
    if (running) {
      if (!wasRunning) {
        wasRunning = true
        phase = 'start'
        phaseAt = now
        dirty = true
        scheduleRender()
      } else if (phase !== 'running' && phase !== 'start') {
        phase = 'running'
        phaseAt = now
        dirty = true
        scheduleRender()
      }
      return
    }
    if (wasRunning) {
      wasRunning = false
      phase = 'complete'
      phaseAt = now
      dirty = true
      scheduleRender()
    } else if (phase === 'awaiting-decision') {
      phase = 'idle'
      phaseAt = now
      dirty = true
      scheduleRender(true)
    }
  }

  let resizeTimer = null
  const onResize = () => {
    if (resizeTimer) clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => {
      resizeTimer = null
      syncCanvasSize()
      scheduleRender()
    }, 90)
  }

  const onVisibility = () => {
    if (document.hidden) {
      stopLoop()
    } else {
      dirty = true
      syncActivityPhase()
      scheduleRender()
    }
  }

  const onBlur = () => {
    windowBlurred = true
    stopLoop()
  }

  const onFocus = () => {
    windowBlurred = false
    dirty = true
    syncActivityPhase()
    scheduleRender()
  }

  window.addEventListener('resize', onResize, { passive: true })
  window.addEventListener('blur', onBlur)
  window.addEventListener('focus', onFocus)
  document.addEventListener('visibilitychange', onVisibility)

  // Observe body dark-theme attribute + html wallpaper attribute changes
  let bodyObs = null
  let htmlObs = null
  if (typeof MutationObserver === 'function') {
    bodyObs = new MutationObserver(() => {
      dirty = true
      scheduleRender()
    })
    if (document.body) {
      bodyObs.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] })
    }
    htmlObs = new MutationObserver(() => {
      dirty = true
      scheduleRender()
    })
    if (document.documentElement) {
      htmlObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-dsh-prism-wallpaper', 'data-dsh-prism-battery-saver'] })
    }
  }

  const unsubStore = store.subscribe(() => {
    dirty = true
    scheduleRender()
  })

  // Subscribe to DSH sessions list if available for instant start/complete pulses
  let unsubSessions = null
  try {
    const sessSvc = ctx && typeof ctx.get === 'function' ? (ctx.get('sessions') || ctx.sessions) : ctx?.sessions
    if (typeof sessSvc?.list?.subscribe === 'function') {
      unsubSessions = sessSvc.list.subscribe(() => syncActivityPhase())
    }
  } catch { /* ignore */ }

  // Low-frequency fallback poll (700ms) only when visible
  pollTimer = setInterval(() => {
    if (!document.hidden && !windowBlurred) syncActivityPhase()
  }, 700)

  // Initial render (static or gentle foreground idle breath)
  syncCanvasSize()
  syncActivityPhase()
  scheduleRender(false)

  return {
    mode: renderer.mode,
    triggerPhase(nextPhase) {
      if (disposed) return
      phase = String(nextPhase || 'idle')
      phaseAt = nowMs()
      wasRunning = phase === 'running' || phase === 'start'
      dirty = true
      scheduleRender()
    },
    dispose() {
      disposed = true
      stopLoop()
      if (resizeTimer) clearTimeout(resizeTimer)
      if (pollTimer) clearInterval(pollTimer)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVisibility)
      try { if (bodyObs) bodyObs.disconnect() } catch { /* ignore */ }
      try { if (htmlObs) htmlObs.disconnect() } catch { /* ignore */ }
      try { if (unsubStore) unsubStore() } catch { /* ignore */ }
      try { if (unsubSessions) unsubSessions() } catch { /* ignore */ }
      try { renderer.dispose() } catch { /* ignore */ }
      try {
        host.removeAttribute('data-horizon-mode')
        if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas)
      } catch { /* ignore */ }
    },
  }
}
