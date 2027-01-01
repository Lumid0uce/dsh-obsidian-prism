/**
 * Conversation Bottom Ambient Aura (`conv-aura.js`)
 *
 * Faithful community port of upstream RMvdesi/obsidian-prism:
 *   - `conv-aura.js` (7-phase semantic state machine & `computeConvAuraOptics`)
 *   - `ripple-core.js` (`HORIZON_FRAGMENT_SHADER`, `computeHorizonUniforms`,
 *     `createBrandHorizonGLRenderer`, `sampleHorizonTone2D`, `HORIZON_SEMANTIC_MODES`)
 *   - `style.css` L170-172 & L332 (`.ag-cs-conv-aura-host`, ambient intensity scaling)
 *
 * DSH 0.4.0 Layering:
 *   DSH renders `[data-composer-seat]` as `position: sticky; bottom: 0; z-index: 9`
 *   with an opaque `linear-gradient(180deg, transparent 0px, var(--dsw-alias-bg-base) 36px)`
 *   backdrop to mask scrolled chat messages. Mounting `.op-conv-aura-host` inside
 *   `[data-composer-seat]` (with `isolation: isolate`, aura at `z-index: 0`, composer
 *   children at `z-index: 1`) guarantees the living WebGL2 horizon glow:
 *     1. Is NEVER buried behind `[data-composer-seat]`'s opaque backdrop,
 *     2. NEVER covers or washes out scrolled chat messages above the composer,
 *     3. Always sits cleanly behind `[data-composer-card]` and `[data-composer-dock]`,
 *     4. Feathers seamlessly to zero before the top edge (zero horizontal seam).
 */

const CA_HOST_ID = 'dsh-prism-conv-aura'
const CA_SEAT_ATTR = 'data-op-conv-aura-seat'
const CA_PHASE_ATTR = 'data-op-aura-phase'
const CA_SLEEP_ATTR = 'data-op-aura-sleep'
const CA_HEIGHT_RATIO = 0.32
const CA_START_MS = 1150
const CA_COMP_MS = 1400
const CA_IDLE_MS = 1200
const CA_DEC_MS = 1600
const CA_DEC_CLR_MS = 400
const CA_ERR_MS = 900
const CA_LONG_TH_MS = 15000
const CA_LONG_C_MS = 1200
const CA_FOC_MS = 600
const CA_TAU = Math.PI * 2

export const CA_SEMANTIC_MODES = Object.freeze({
  none: 0,
  'awaiting-decision': 1,
  decision: 1,
  'error-halted': 2,
  error: 2,
  'long-task-complete': 3,
})

// Exact upstream `ripple-core.js` L1722-1724 semantic & spectrum RGB stops (2D fallback)
const CA_T2D_LA = [217, 119, 6, -37, -36, 3]
const CA_T2D_SEM = {
  1: [[242, 184, 75, 8, 28, 47], CA_T2D_LA], // awaiting-decision (amber-gold)
  2: [[217, 88, 93, -41, -28, -25], [220, 38, 38, -62, -10, -8]], // error-halted (crimson)
  3: [[80, 190, 147, 12, 8, 105], [5, 150, 105, -3, -18, 94]], // long-task-complete (emerald-jade)
}
const CA_T2D_SPC = {
  0: [[49, 134, 255, 63, 44, -8], [37, 99, 235, -18, 38, -24]], // obsidian default (cobalt-cyan-prism)
  1: [[217, 119, 87, 25, 45, 22], [194, 89, 52, -28, 16, -22]], // warm terracotta
  2: [[49, 134, 255, 43, 64, -3], [37, 99, 235, -35, 33, -36]], // cobalt
  3: [[112, 92, 209, 69, 51, 36], [124, 58, 237, -45, 12, -8]], // iris
  4: [[209, 139, 51, 33, 45, 24], CA_T2D_LA], // amber
  5: [[158, 168, 185, 58, 56, 52], [68, 81, 102, 38, 40, 43]], // mono
}

const CA_DA_V = [0.7, 0.82, 0.94, 0.92, 0.98, 0.265, 0.298]
const CA_DA_B = [0.52, 0.63, 0.76, 0.86, 0.93, 0.23, 0.26]
const CA_DA_S = [0.34, 0.44, 0.58, 0.76, 0.84, 0.195, 0.222]

// Exact upstream `ripple-core.js` WebGL2 horizon shader uniform tables
const CA_Z3 = [0, 0, 0]
const CA_L0 = [0.145, 0.388, 0.922]
const CA_L1 = [0.008, 0.518, 0.78]
const CA_L4 = [0.851, 0.467, 0.024]
const CA_L5 = [0.706, 0.325, 0.035]
const CA_H_BASE_D = [
  [0, CA_Z3, CA_Z3],
  [1, [0.54, 0.27, 0.19], [0.74, 0.44, 0.26]],
  [0, CA_Z3, CA_Z3],
  [1, [0.44, 0.36, 0.82], [0.608, 0.447, 0.796]],
  [1, [0.82, 0.545, 0.2], [0.949, 0.722, 0.294]],
  [1, [0.62, 0.659, 0.725], [0.847, 0.878, 0.929]],
  [0, CA_Z3, CA_Z3],
]
const CA_H_PRISM_D = [
  [0, CA_Z3, CA_Z3],
  [3, [0.86, 0.41, 0.25], [0.95, 0.62, 0.25]],
  [1, [0.259, 0.522, 0.957], [0.361, 0.776, 0.988]],
  [1, [0.608, 0.447, 0.796], [0.71, 0.56, 0.96]],
  [1, [0.949, 0.722, 0.294], [0.933, 0.682, 0.365]],
  [1, [0.62, 0.659, 0.725], [0.847, 0.878, 0.929]],
  [2, CA_Z3, CA_Z3],
]
const CA_H_LIGHT = [
  [0, CA_L0, CA_L1],
  [2, [0.761, 0.349, 0.204], [0.635, 0.247, 0.141]],
  [3, CA_L0, CA_L1],
  [1, [0.486, 0.227, 0.929], [0.31, 0.275, 0.898]],
  [1, CA_L4, CA_L5],
  [4, [0.267, 0.318, 0.4], [0.416, 0.475, 0.569]],
  [1, [0.149, 0.478, 0.961], [0.71, 0.243, 0.725]],
]
const CA_H_SEM_D = {
  1: [[0.949, 0.722, 0.294], [0.95985, 0.76155, 0.3591]],
  2: [[0.851, 0.345, 0.365], [0.7866, 0.301, 0.325]],
  3: [[0.314, 0.745, 0.576], [0.33186, 0.75678, 0.73256]],
}
const CA_H_SEM_L = {
  1: [CA_L4, [0.793, 0.4102, 0.0284]],
  2: [[0.863, 0.149, 0.149], [0.77795, 0.13535, 0.13885]],
  3: [[0.02, 0.588, 0.412], [0.01496, 0.5586, 0.56656]],
}
const CA_HSL = { 0: [0.361, 0.776, 0.988], 1: [0.933, 0.682, 0.365], 5: [0.847, 0.878, 0.929] }
const CA_HCL = { 0: [0.839, 0.933, 1], 1: CA_HSL[1], 5: CA_HSL[5] }
const CA_HHA = { 0: [0.19956, 0.36224, 0.92312], 1: [0.635, 0.247, 0.141], 5: [0.267, 0.318, 0.4] }
const CA_HG3 = ['baseA', 'baseB', 'prismA', 'prismB', 'lightA', 'lightB', 'surgeLead', 'chimeLead', 'hotAnchor', 'semA', 'semB']
const CA_UNIFORM_NAMES = [
  'uRes', 'uDpr', 'uTime', 'uDark', 'uReach', 'uIntensity', 'uPresence', 'uPrism', 'uSurge', 'uSpeed',
  'uSpectrum', 'uSemantic', 'uPre0', 'uPre1', 'uSpecModes',
  'uBaseA', 'uBaseB', 'uPrismA', 'uPrismB', 'uLightA', 'uLightB', 'uSurgeLead', 'uChimeLead', 'uHotAnchor', 'uSemA', 'uSemB',
]

// Exact upstream `VERTEX_SHADER` + `HORIZON_FRAGMENT_SHADER` (`ripple-core.js` L1440-1607)
const CA_VERT_SHADER = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`

const CA_HORIZON_FRAG_SHADER = `#version 300 es
precision mediump float;
uniform highp vec2 uRes;
uniform highp float uTime;
uniform float uDpr,uDark,uIntensity,uPresence;
uniform float uReach;
uniform float uPrism;
uniform float uSurge;
uniform float uSpeed;
uniform float uSpectrum;
uniform float uSemantic;
uniform vec4 uPre0,uPre1,uSpecModes;
uniform vec3 uBaseA,uBaseB,uPrismA,uPrismB,uLightA,uLightB,uSurgeLead,uChimeLead,uHotAnchor,uSemA,uSemB;
out vec4 outColor;
const float PI2=6.2831853,INV_FIELD_NORM=1.1304178;
float hash(highp vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ign(highp vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float noise(highp vec2 p){
  highp vec2 i=floor(p);vec2 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);
}
float fbm(highp vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+17.1;a*=.5;}return v;}
float fbm3(highp vec2 p){float v=0.0625,a=.5;for(int i=0;i<3;i++){v+=a*noise(p);p=p*2.03+17.1;a*=.5;}return v;}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float cl(float x){return clamp(x,0.,1.);}
vec3 cl3(vec3 x){return clamp(x,0.,1.);}
float lu(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float halftone(highp vec2 px,highp vec2 res,float y,highp float t,float cell,float msk){
  float ps=1./(.55+y);
  highp vec2 g=vec2((px.x-res.x*.5)*ps,res.y*log(.55+y));
  g.y+=10.*sin(g.x*.007+t*.42)+3.2*sin(g.x*.019-t*.28)-t*1.5;
  float dist=length(fract(g/cell)-.5),aa=clamp(fwidth(dist)*1.15,.035,.14),r=.08+.16*msk;
  return(1.-ss(r-aa,r+aa*.35,dist))*msk;
}
const vec3 ZENITH_BLUE=vec3(.192,.525,1.),SKY_BLUE=vec3(.361,.776,.988),PRISM_COBALT=vec3(.247,.490,.878),PRISM_IRIS=vec3(.529,.392,.784),DAY_COBALT=vec3(.145,.388,.922),DAY_IRIS=vec3(.486,.227,.929),DAY_CORAL=vec3(.918,.263,.208),DAY_AMBER=vec3(.851,.467,.024),DAY_CERULEAN=vec3(.008,.518,.780),DAY_TERRACOTTA=vec3(.761,.349,.204);
highp float sf(highp float t){return smoothstep(0.,1.,fract(t));}
highp vec3 lmix(highp vec3 a,highp vec3 b,highp float f){return sqrt(max(mix(a*a,b*b,clamp(f,0.,1.)),vec3(0.)));}
highp vec3 q4(highp float x,vec3 c0,vec3 c1,vec3 c2,vec3 c3){
  highp float a=x*PI2,co=cos(a),si=sin(a);highp vec4 w=1.+vec4(co,si,-co,-si);w*=w*w*.1;
  return sqrt(max(c0*c0*w.x+c1*c1*w.y+c2*c2*w.z+c3*c3*w.w,vec3(0.)));
}
highp vec3 blueLoop(highp float x){
  highp vec3 i=lmix(vec3(.059,.090,.227),ZENITH_BLUE,.84),c=lmix(SKY_BLUE,vec3(.733,.886,1.),.35);
  return q4(x,ZENITH_BLUE,i,SKY_BLUE,c);
}
highp vec3 prismLoop(highp float x){
  highp float t=fract(x)*6.,f=sf(t);highp vec3 cr=vec3(.808,.345,.424),ir=vec3(.494,.408,.831),sk=vec3(.29,.643,.847),em=vec3(.176,.604,.51);
  return t<1.?lmix(PRISM_COBALT,PRISM_IRIS,f):t<2.?lmix(PRISM_IRIS,cr,f):t<3.?lmix(cr,ir,f):t<4.?lmix(ir,sk,f):t<5.?lmix(sk,em,f):lmix(em,PRISM_COBALT,f);
}
highp vec3 neonLoop(highp float x){return q4(x,vec3(.15,.75,.92),vec3(.23,.48,.96),PRISM_IRIS,vec3(.79,.34,.72));}
highp vec3 warmLoop(highp float x){return q4(x,vec3(.86,.41,.25),vec3(.95,.62,.25),vec3(.96,.76,.39),vec3(.71,.33,.24));}
vec3 daylightInkLoop(float x){
  float t=fract(x)*5.,f=sf(t);
  return t<1.?mix(DAY_COBALT,DAY_IRIS,f):t<2.?mix(DAY_IRIS,DAY_CORAL,f):t<3.?mix(DAY_CORAL,DAY_AMBER,f):t<4.?mix(DAY_AMBER,DAY_CERULEAN,f):mix(DAY_CERULEAN,DAY_COBALT,f);
}
highp vec3 evalBaseDark(highp float ph){return uSpecModes.x>.5?lmix(uBaseA,uBaseB,.5+.5*sin(ph*PI2)):blueLoop(ph);}
highp vec3 evalPrismDark(highp float ph){
  float m=uSpecModes.y;
  return m<.5?prismLoop(ph):m<1.5?lmix(uPrismA,uPrismB,.5+.5*sin(ph*PI2+1.1)):m<2.5?neonLoop(ph):warmLoop(ph);
}
vec3 evalInkLight(float ph,float wP){
  float m=uSpecModes.z;
  if(m<.5)return daylightInkLoop(ph);
  float w=.5+.5*sin(ph*PI2),sw=.5+.5*sin(wP);
  return m<1.5?mix(uLightA,uLightB,w):m<2.5?mix(DAY_TERRACOTTA,mix(DAY_AMBER,vec3(.635,.247,.141),sw),.45+.45*w):m<3.5?mix(uLightA,uLightB,sw):mix(uLightA,uLightB,.5*(w+sw));
}
vec3 sm(vec3 a,float p){return uPre1.y>.001?mix(a,mix(uSemA,uSemB,.5+.5*sin(p*PI2)),uPre1.y):a;}
void main(){
  highp vec2 uv=gl_FragCoord.xy/max(uRes,vec2(1.));
  float reach=max(uReach,.01),stretch=uPre1.w,sU=max(uSurge,0.);
  bool dk=uDark>.5,cv=dk&&uPre1.x>4.,isP=uSpecModes.w>.5;
  highp float y=uv.y/reach,yCut=y-.25*stretch;
  if(yCut>(cv?1.78:1.6)+.22*sU){outColor=vec4(0.);return;}
  highp float t=uTime;
  float fc=cv?ss(.06,.52,uPresence):1.;
  highp float topFeather=1.-ss((cv?1.08:1.15)+.14*sU,(cv?1.72:1.58)+.22*sU,yCut);
  if(cv)topFeather*=1.-ss(.62,.98,uv.y);
  else topFeather*=1.-ss(.68,.98,uv.y);
  highp float wA=sin(uv.x*5.2-t*.68),wB=sin(uv.x*8.6+t*.46+1.4),cu=.5+.32*wA+.18*wB;
  highp float xD=(abs(uv.x-.5)-.33)/.14;
  highp float xE=cv?mix(.56,1.,ss(0.,.16,uv.x)*(1.-ss(.84,1.,uv.x)))*(1.+.16*exp(-xD*xD)):mix(.35,1.,ss(0.,.3,uv.x)*(1.-ss(.7,1.,uv.x)));
  highp float jW=(wA*.65+wB*.35)*.24,hMin=max(y+stretch*(.36*(-.2975+jW)-.048125),0.);
  highp float glowUpper=(cv?(.76*exp(-hMin*hMin*2.75)+.24*exp(-hMin*2.15))*(.78+.4*cu)+exp(-uv.y*4.5)*.18*(1.-ss(.6,1.3,y)):exp(-hMin*hMin*4.)*(.76+.42*cu))*xE;
  if (glowUpper * topFeather < 0.0008 && abs(uSurge) < 1e-4) { outColor = vec4(0.); return; }
  highp vec2 px=gl_FragCoord.xy/max(uDpr,.5),res=uRes/max(uDpr,.5),p=(px-res*.5)/max(res.y,1.);
  highp vec2 q=p+.09*vec2(fbm3(p * 2.0 + vec2(t*.16,0.)),fbm3(p * 2.0 + vec2(3.1,-t*.13)))-.045;
  highp vec2 jC=vec2(.24*sin(uv.y*3.8-t*.15)+.16*q.x,uv.y*1.35+.28*sin(uv.x*3.1+t*.22)+.18*q.y);
  highp float jut=(fbm3(vec2(px.x/220.+t*.18,t*.11)+jC)-.5)*.68+jW;
  highp float h=max(y+stretch*(.36*jut+.11*(fbm3(vec2(px.x/90.-t*.21,t*.14+3.)+jC*1.4)-.5)),0.);
  highp float glow=cv?((.76*exp(-h*h*mix(2.75,3.45,fc))+.24*exp(-h*mix(2.25,2.15,fc)))*(.78+.4*cu)+exp(-uv.y*4.5)*.18*(.15+.85*fc)*(1.-ss(.6,1.3,y))*ss(.02,.25,uPre1.z+uPresence*.35))*xE:exp(-h*h*4.)*(.76+.42*cu)*xE;
  if (glow * topFeather < 0.0008 && abs(uSurge) < 1e-4) { outColor = vec4(0.); return; }
  highp float xQ=uv.x+.055*sin(uv.x*PI2),basePhase=cv?xQ*.85+t*.11+.18*fbm3(q*1.45):px.x/max(res.x,1.)*.9+t*.15+.22*fbm3(q*1.5),pP=0.;
  float sW=uPre1.y,eP=uPre1.z,dPM=0.,dB=0.,sA=0.,sDy=0.,cW=0.,cPh=0.;
  highp vec3 base=sm(evalBaseDark(basePhase),basePhase);
  highp float n=fbm(q*3.+t*.16),fd=(1.-exp(-1.8*glow*(.75+.45*n)))*INV_FIELD_NORM;
  if(!dk||eP>1e-4||abs(uSurge)>1e-4)pP=cv?xQ*(isP?.78:1.05)-t*.11+(isP?.06:0.)+.31*fbm3(q*1.75+vec2(t*.06,-t*.1))+.24*y+.1*jut:uv.x*1.18-t*.18+.28*fbm3(q*2.1+vec2(0.,t*.12))+.14*y;
  vec3 dPT=vec3(0.);
  if(eP>1e-4||abs(uSurge)>1e-4){
    vec3 pC=sm(evalPrismDark(pP),pP);
    if(eP>1e-4){
      float ca=.62+.38*ss(-.36,.38,jut);
      if(cv){
        highp vec3 pL=pC*pC,cL=base*base;
        float pm=ss(0.,1.,eP),bL=lu(cL),pu=.82+.14*ss(.25,.92,uPresence*.55+eP*.45);
        float wM = cl((pL.r - max(pL.b, isP ? pL.g * .82 : 0.)) * 1.65);
        cL=mix(mix(cL,bL * vec3(1.14, .94, .66), wM * ss(.04, .52, pm)),mix(vec3(lu(pL)),pL,pu),pm);
        base=sqrt(max(cL,vec3(0.)));
      }else if(dk){float wing=ss(.04,.34,fd)*(1.-.18*ss(.76,.99,fd));base=mix(base,pC,cl(eP*1.45))*(.86+.28*wing*ca);}
      dPT=pC;dPM=clamp(eP*1.25*(.45+.55*ca),0.,.78);
    }
    if(uSurge>1e-4){
      float sp=cl(uSurge),xR=(uv.x-.5)*2.,dy=y-(uPre0.y-.15*xR*xR+.06*jut);
      float arc=(dy>=0.?exp(-dy*dy*24.):exp(-dy*dy*5.2))*uPre0.x*ss(0.,.22,uv.x)*(1.-ss(.78,1.,uv.x));
      sA=arc;sDy=dy-sp*.35;
      vec3 sC=mix(sm(uSurgeLead,pP+.2),sm(evalPrismDark(pP+sDy*1.3),pP+sDy*1.3),.62);
      fd=cl(fd+arc*(cv?.4:.52));
      if(dk)base=cv?lmix(base,min(sC*1.12,1.),clamp(arc*.68,0.,.78)):mix(base,sC,clamp(arc*.78,0.,.85));
      dB+=arc*.58;dPT=mix(dPT,sC,cl(arc*.85));dPM=max(dPM,clamp(arc*.82,0.,.85));
    }else if(uSurge<-1e-4){
      float cp=cl(-uSurge),rx=abs(uv.x-.5),dr=(rx-uPre0.y)/.135,ds=y-uPre0.z;
      float ch=(exp(-dr*dr)+.32*(1.-cp)*exp(-rx*rx*18.))*exp(-ds*ds*13.5)*(1.-ss(1.05,1.35,y))*uPre0.x;
      cW=ch;cPh=uv.x*1.5+rx*2.-cp*.35;
      vec3 cL=sm(uChimeLead,cPh),cC=mix(mix(cL,evalPrismDark(cPh),.22),cL,sW);
      fd=cl(fd+ch*.46);
      if(dk)base=cv?lmix(base,min(cC*1.08,1.),clamp(ch*.78,0.,.86)):mix(base,cC,clamp(ch*.82,0.,.88));
      dB+=ch*.42;dPT=mix(dPT,cC,cl(ch*.8));dPM=max(dPM,clamp(ch*.75,0.,.82));
    }
  }
  float hot=.75*ss(.65,1.,fd);
  fd*=topFeather;dB*=topFeather;
  float dotMsk=cl((cv?ss(.18,.44,fd)*(1.-ss(.74,.99,fd))*(.88*(.45+.55*fc))*(.34+.66*ss(-.22,.34,-jut)):ss(.3,.55,fd)*(1.-ss(.7,.98,fd))*.8*ss(-.06,.38,-jut))+dB);
  float dA = dotMsk > 0.001 ? halftone(px,res,uv.y,t,cv?10.5:7.,dotMsk) : 0.;
  float gr=hash(px+fract(t*7.)*91.)-.5,a,da;
  vec3 c,dc;
  if(cv){
    highp vec3 fl=base*base*(1.18+.24*ss(-.34,.36,jut)*ss(.06,.38,fd)*(1.-.14*ss(.76,.99,fd))*(.45+.55*fc))*(1.+.24*hot*(.5+.5*fc))*mix(.94,1.18,cl(uIntensity));
    fl/=(1.+.26*fl);
    c=cl3(sqrt(max(fl,vec3(0.)))+gr*.015);
    dc=cl3(sqrt(max(fl*1.72+vec3(.048),vec3(0.))));
    if(dPM>1e-4)dc=mix(dc,cl3(dPT*1.24+.1),dPM*.74);
    a=clamp(fd*.56*mix(.78,1.12,cl(uIntensity))*uPresence,0.,.72);
    da=clamp(dA*sqrt(a)*.68,0.,.62);
  }else if(dk){
    vec3 fill=base*(1.+.28*hot)*mix(.92,1.24,uIntensity);
    c=fill+gr*.024;dc=min(fill*1.6,1.);
    if(dPM>1e-4)dc=mix(dc,cl3(dPT*1.22+.08),dPM);
    a=clamp(fd*.52*mix(.68,1.2,cl(uIntensity))*uPresence,0.,.82);
    da=clamp(dA*sqrt(a)*.74,0.,.82);
  }else{
    float wP=uv.x*3.1+t*.48+1.3*n,dW=clamp((.48+.46*eP)*(.58+.42*(.48+.52*ss(-.36,.38,jut))),0.,.94),ePr=uPre0.w;
    vec3 pI=sm(evalInkLight(pP,wP),pP),wB=sm(isP?mix(DAY_COBALT,DAY_CERULEAN,.5+.5*sin(wP)):evalInkLight(basePhase,wP),basePhase),iR=mix(wB,pI,dW);
    if(sA>1e-4)iR=mix(iR,sm(mix(wB,evalInkLight(pP+sDy*1.3,wP),.68),pP+sDy*1.3),clamp(sA*.85,0.,.9));
    else if(cW>1e-4)iR=mix(iR,sm(mix(wB,evalInkLight(cPh,wP),.45),cPh),clamp(cW*.86,0.,.9));
    c=cl3(mix(iR,mix(uHotAnchor,wB*.88,sW),hot*.24)+gr*.022);
    dc=cl3(mix(wB*.86,pI*.92,clamp(.26+dPM*.68,0.,.9)));
    a=clamp(fd*.44*mix(.92,1.38,cl(uIntensity))*ePr,0.,.68);
    da=clamp(dA*(.48+.42*sqrt(a))*ePr,0.,.72);
  }
  highp float outAlpha=clamp(a+da*(1.-a),0.,1.);
  highp vec3 premulRgb=clamp(c,0.,1.)*a*(1.-da)+clamp(dc,0.,1.)*da;
  if(outAlpha>.0006){
    highp vec2 dp = gl_FragCoord.xy + fract(t * 1.7) * vec2(37., 19.);
    highp vec3 d3=vec3(ign(dp)-ign(dp.yx+vec2(11.3,27.1)),ign(dp+vec2(17.1,31.7))-ign(dp.yx+vec2(43.9,7.3)),ign(dp+vec2(53.3,13.9))-ign(dp.yx+vec2(29.7,61.1)));
    highp float dF=smoothstep(.0006,.008,outAlpha);
    outAlpha = clamp(outAlpha + d3.x * (.85 / 255.) * dF, 0., 1.);
    premulRgb=clamp(premulRgb+d3*(1.15/255.)*dF,vec3(0.),vec3(outAlpha));
  }
  outColor = clamp(vec4(premulRgb, outAlpha), 0., 1.);
}`

function caFx(n) {
  return +n.toFixed(4)
}

function caClamp01(v) {
  const n = Number(v)
  return Number.isFinite(n) ? (n < 0 ? 0 : n > 1 ? 1 : n) : 0
}

function caScaleReach(r) {
  return Math.max(0.08, Math.min(0.98, caFx(r / CA_HEIGHT_RATIO)))
}

function caParseRgbTriplet(raw) {
  if (!raw || typeof raw !== 'string') return null
  const parts = raw.split(',').map((s) => Number(s.trim()))
  if (parts.length < 3 || parts.some((n) => !Number.isFinite(n))) return null
  return [
    Math.max(0, Math.min(255, parts[0])),
    Math.max(0, Math.min(255, parts[1])),
    Math.max(0, Math.min(255, parts[2])),
  ]
}

function caReadWallpaperGlow(doc, cfg) {
  const html = doc?.documentElement
  if (!html) return null
  const yieldToExt = html.getAttribute?.('data-dsh-prism-ext-theme-yield') === '1'
    || (cfg?.palette === 'host' && html.getAttribute?.('data-dsh-prism-ext-theme') === '1')
  if (yieldToExt) return null
  if (html.getAttribute?.('data-dsh-prism-wallpaper') !== 'on') return null
  if (html.getAttribute?.('data-dsh-prism-wp-tint') !== '1' || html.getAttribute?.('data-dsh-prism-wp-brand') !== '1') return null
  const r0 = caParseRgbTriplet(html.style?.getPropertyValue?.('--op-wp-glow-0-rgb'))
  if (!r0) return null
  const r1 = caParseRgbTriplet(html.style?.getPropertyValue?.('--op-wp-glow-1-rgb')) || r0
  const r2 = caParseRgbTriplet(html.style?.getPropertyValue?.('--op-wp-glow-2-rgb')) || r1
  const norm = (c) => [c[0] / 255, c[1] / 255, c[2] / 255]
  return {
    rgb255: [r0, r1, r2],
    a: norm(r0),
    b: norm(r1),
    c: norm(r2),
  }
}

function caComputeHorizonUniforms(dark, presence, prism, surge, speed, spectrumCode, semanticCode, wpGlow = null) {
  const sp = surge > 1e-4 ? caClamp01(surge) : 0
  const cp = surge < -1e-4 ? caClamp01(-surge) : 0
  const p1m = sp > 0 ? Math.pow(1 - sp, 1.45) : cp > 0 ? Math.pow(1 - cp, 1.35) : 1
  const sc = Math.max(0, Math.min(6, Math.round(Number(spectrumCode) || 0)))
  const semId = Math.floor((Number(semanticCode) || 0) + 0.001)
  const bd = CA_H_BASE_D[sc] || CA_H_BASE_D[0]
  const pd = CA_H_PRISM_D[sc] || CA_H_PRISM_D[0]
  const ld = CA_H_LIGHT[sc] || CA_H_LIGHT[0]
  const semPair = (dark ? CA_H_SEM_D : CA_H_SEM_L)[semId < 1.5 ? 1 : semId < 2.5 ? 2 : 3]
  const useWp = Boolean(wpGlow && semId < 0.5)
  return {
    pre0: [
      sp > 0 ? Math.sin(sp * Math.PI) * (1 - 0.32 * sp) : cp > 0 ? Math.sin(cp * Math.PI) * (1 - 0.28 * cp) : 0,
      sp > 0 ? 1.15 * (1 - p1m) : cp > 0 ? 0.04 + 0.43 * (1 - p1m) : 0,
      cp > 0 ? 0.7 * p1m + 0.04 : 0,
      Math.pow(caClamp01(presence), 0.68),
    ],
    pre1: [
      semId + 8, // conversation mode (`cv = true`)
      semId > 0.5 ? caClamp01(1 - (semanticCode - semId) / 0.98) : 0,
      !useWp && sc === 5 ? prism * 0.28 : prism,
      0.6 * (1 + 0.08 * (speed - 1)),
    ],
    modes: useWp ? [1, 1, 1, 0] : [bd[0], pd[0], ld[0], sc === 0 ? 1 : 0],
    baseA: useWp ? wpGlow.a : bd[1],
    baseB: useWp ? wpGlow.b : bd[2],
    prismA: useWp ? wpGlow.b : pd[1],
    prismB: useWp ? wpGlow.c : pd[2],
    lightA: useWp ? wpGlow.a : ld[1],
    lightB: useWp ? wpGlow.b : ld[2],
    surgeLead: useWp ? wpGlow.c : (CA_HSL[sc] || CA_HSL[0]),
    chimeLead: useWp ? wpGlow.a : (CA_HCL[sc] || CA_HCL[0]),
    hotAnchor: useWp ? wpGlow.b : (CA_HHA[sc] || CA_HHA[0]),
    semA: semPair[0],
    semB: semPair[1],
  }
}

function caResolveAmbientIntensity(cfg) {
  const raw = cfg?.ambientIntensity
  if (raw === undefined || raw === null || raw === '') return 100
  const n = Number(raw)
  if (!Number.isFinite(n)) return 100
  return Math.max(0, Math.min(100, n))
}

function createHorizonWebGL2Renderer(canvas, outInfo = null) {
  let gl = null
  try {
    gl = canvas?.getContext?.('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      preserveDrawingBuffer: false,
      powerPreference: 'low-power',
    }) || null
  } catch { gl = null }
  if (gl && outInfo) outInfo.glAcquired = true
  if (!gl || gl.isContextLost?.()) return null

  let prog = null
  const u = {}

  const compile = (type, src) => {
    const sh = gl.createShader(type)
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh) || 'shader compile error'
      try { gl.deleteShader(sh) } catch { /* ignore */ }
      throw new Error(log)
    }
    return sh
  }

  const free = () => {
    if (prog) {
      try { gl.deleteProgram(prog) } catch { /* ignore */ }
      prog = null
    }
  }

  try {
    const vs = compile(gl.VERTEX_SHADER, CA_VERT_SHADER)
    const fs = compile(gl.FRAGMENT_SHADER, CA_HORIZON_FRAG_SHADER)
    prog = gl.createProgram()
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    try { gl.deleteShader(vs); gl.deleteShader(fs) } catch { /* ignore */ }
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(prog) || 'program link error'
      free()
      throw new Error(log)
    }
    for (let i = 0; i < CA_UNIFORM_NAMES.length; i += 1) {
      const name = CA_UNIFORM_NAMES[i]
      u[name] = gl.getUniformLocation(prog, name)
    }
  } catch {
    free()
    try { gl.getExtension?.('WEBGL_lose_context')?.loseContext?.() } catch { /* ignore */ }
    return null
  }
  const hg3Locs = CA_HG3.map((k) => u['u' + k[0].toUpperCase() + k.slice(1)])

  return {
    mode: 'webgl2',
    isLost: () => Boolean(gl.isContextLost?.()),
    clear() {
      if (!prog || gl.isContextLost?.()) return
      gl.viewport(0, 0, canvas.width || 1, canvas.height || 1)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
    },
    draw(w, h, dpr, timeSec, dark, intensity, opt, spectrumCode, wpGlow = null) {
      if (!prog || gl.isContextLost?.() || w <= 0 || h <= 0) return
      const semCode = CA_SEMANTIC_MODES[opt.semantic] || 0
      const presence = caClamp01(opt.strength) * caClamp01(intensity)
      if (presence <= 0.004) {
        this.clear()
        return
      }
      const hu = caComputeHorizonUniforms(
        dark,
        presence,
        caClamp01(opt.prism),
        Number(opt.surge) || 0,
        Number(opt.speed) || 0.72,
        spectrumCode,
        semCode,
        wpGlow,
      )
      gl.viewport(0, 0, w, h)
      gl.useProgram(prog)
      if (u.uRes) gl.uniform2f(u.uRes, w, h)
      if (u.uDpr) gl.uniform1f(u.uDpr, Math.max(0.5, dpr || 1))
      if (u.uTime) gl.uniform1f(u.uTime, timeSec)
      if (u.uDark) gl.uniform1f(u.uDark, dark ? 1 : 0)
      if (u.uReach) gl.uniform1f(u.uReach, Math.max(0.08, Math.min(0.98, Number(opt.reach) || 0.55)))
      if (u.uIntensity) gl.uniform1f(u.uIntensity, caClamp01(intensity))
      if (u.uPresence) gl.uniform1f(u.uPresence, presence)
      if (u.uPrism) gl.uniform1f(u.uPrism, caClamp01(opt.prism))
      if (u.uSurge) gl.uniform1f(u.uSurge, Number(opt.surge) || 0)
      if (u.uSpeed) gl.uniform1f(u.uSpeed, Number(opt.speed) || 0.72)
      if (u.uSpectrum) gl.uniform1f(u.uSpectrum, spectrumCode)
      if (u.uSemantic) gl.uniform1f(u.uSemantic, semCode)
      if (u.uPre0) gl.uniform4f(u.uPre0, hu.pre0[0], hu.pre0[1], hu.pre0[2], hu.pre0[3])
      if (u.uPre1) gl.uniform4f(u.uPre1, hu.pre1[0], hu.pre1[1], hu.pre1[2], hu.pre1[3])
      if (u.uSpecModes) gl.uniform4f(u.uSpecModes, hu.modes[0], hu.modes[1], hu.modes[2], hu.modes[3])
      for (let i = 0; i < CA_HG3.length; i += 1) {
        const loc = hg3Locs[i]
        const v = hu[CA_HG3[i]]
        if (loc && v) gl.uniform3f(loc, v[0], v[1], v[2])
      }
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose(releaseContext = true) {
      free()
      if (releaseContext) {
        try { gl.getExtension?.('WEBGL_lose_context')?.loseContext?.() } catch { /* ignore */ }
      }
    },
  }
}

/**
 * Exact upstream `computeConvAuraOptics()` from `conv-aura.js` L103-131.
 */
export function computeConvAuraOptics(phase, phaseAt, now, dark, wasRunning, out = {}, darkStyle = 'subtle') {
  const dt = dark ? (darkStyle === 'vivid' ? CA_DA_V : darkStyle === 'balanced' ? CA_DA_B : CA_DA_S) : null
  const d = Boolean(dark)
  const iS = dt ? dt[0] : 0.52
  const rB = dt ? dt[1] : 0.64
  const pS = dt ? dt[2] : 0.78
  const iP = dt ? dt[3] : 0.26
  const rP = dt ? dt[4] : 0.7
  const iR = dt ? dt[5] : 0.16
  const rR = dt ? dt[6] : 0.22
  const prog = (ms) => {
    const v = (now - phaseAt) / ms
    return v < 0 ? 0 : v > 1 ? 1 : v
  }
  const ep = (ms, p2) => 1 - Math.pow(1 - prog(ms), p2)
  const fill = (strength, reach, prism, surge, speed, semantic, frameMs) => {
    out.strength = strength
    out.reach = caScaleReach(reach)
    out.prism = prism
    out.surge = surge
    out.speed = speed
    out.semantic = semantic
    out.frameMs = frameMs
    return out
  }

  if (phase === 'start') {
    const p = prog(CA_START_MS)
    const s = Math.sin(p * Math.PI)
    const c = p > 0.5 && wasRunning
    const eS = c ? rB : iS
    const eR = c ? rR : iR
    const eP = c ? rP : iP
    const sE = Math.pow(p, 2.4)
    const eV = wasRunning ? 1.45 : 0.72
    return fill(
      eS + (pS - eS) * s,
      eR + (0.26 - eR) * s,
      eP + (0.74 - eP) * s,
      caFx(0.5 * (1 - 0.32 * sE)),
      caFx(1.95 - (1.95 - eV) * sE),
      'none',
      22,
    )
  }
  if (phase === 'running') {
    return fill(
      rB + (d ? 0.035 : 0.045) * Math.sin(now * 0.0021),
      rR,
      rP,
      0.025 * (1 + Math.sin(now * 0.0016)),
      1.45,
      'none',
      32,
    )
  }
  if (phase === 'awaiting-decision') {
    const p = prog(CA_DEC_MS)
    const wv = p < 1 ? Math.sin(p * Math.PI * 2) * (1 - 0.35 * p) : 0
    const bH = d ? 0.22 : 0.42
    return fill(
      Math.max(0.08, bH + (d ? 0.045 : 0.065) * wv),
      0.18 + 0.025 * Math.max(0, wv),
      0.32,
      p < 1 ? caFx(0.12 * wv) : 0,
      p < 1 ? 0.85 : 0,
      'awaiting-decision',
      36,
    )
  }
  if (phase === 'decision-clear') {
    const e = ep(CA_DEC_CLR_MS, 2)
    return fill((d ? 0.22 : 0.42) * (1 - e), 0.18 - 0.04 * e, 0.24 * (1 - e), -0.14 * (1 - e), 0.65 * (1 - e), 'awaiting-decision', 28)
  }
  if (phase === 'error-halted') {
    const e = ep(CA_ERR_MS, 2.2)
    return fill((d ? 0.26 : 0.46) * (1 - e), 0.21 - 0.09 * e, 0.36 * (1 - e), caFx(-0.44 * (1 - e)), 0.9 * (1 - 0.6 * e), 'error-halted', 28)
  }
  if (phase === 'long-task-complete') {
    const e = ep(CA_LONG_C_MS, 2.05)
    const sS = d ? 0.36 : 0.62
    const hS = d ? 0.16 : 0.3
    return fill(sS + (hS - sS) * e, 0.24 + (0.17 - 0.24) * e, 0.52 + (0.24 - 0.52) * e, caFx(-0.48 * (1 - e * 0.92)), 1.25 + (0.55 - 1.25) * e, 'long-task-complete', 28)
  }
  if (phase === 'focus-fade') {
    const e = ep(CA_FOC_MS, 2)
    const hS = d ? 0.16 : 0.3
    return fill(hS + (iS - hS) * e, 0.17 + (0.16 - 0.17) * e, 0.24 + (iP - 0.24) * e, 0, 0.55 + (0.72 - 0.55) * e, 'none', 32)
  }
  if (phase === 'complete') {
    const e = ep(CA_COMP_MS, 2.1)
    const sS = d ? 0.38 : 0.7
    return fill(sS + (iS - sS) * e, 0.24 + (0.16 - 0.24) * e, 0.76 + (iP - 0.76) * e, -0.36 * (1 - e * 0.85), 1.45 + (0.72 - 1.45) * e, 'none', 28)
  }
  const mw = 0.65 * Math.sin(now * 0.00084) + 0.35 * Math.sin(now * 0.00051 + 1.3)
  return fill(iS * (1 + (d ? 0.048 : 0.056) * mw), iR + 0.008 * mw, iP, 0, 0.72, 'none', 165)
}

/**
 * Exact upstream `sampleHorizonTone2D()` from `ripple-core.js` L1725-1740.
 */
export function caSampleHorizonTone(spectrumCode, semanticCode, dark, phase, out = [0, 0, 0]) {
  const w = 0.5 + 0.5 * Math.sin(phase * CA_TAU)
  const evalStop = (t) => {
    out[0] = Math.max(0, Math.min(255, Math.round(t[0] + t[3] * w)))
    out[1] = Math.max(0, Math.min(255, Math.round(t[1] + t[4] * w)))
    out[2] = Math.max(0, Math.min(255, Math.round(t[2] + t[5] * w)))
    return out
  }
  const sk = semanticCode === 1 ? 1 : semanticCode === 2 ? 2 : semanticCode >= 3 ? 3 : 0
  if (sk) return evalStop(CA_T2D_SEM[sk][dark ? 0 : 1])
  const sp = CA_T2D_SPC[spectrumCode] || CA_T2D_SPC[0]
  return evalStop(sp[dark ? 0 : 1])
}

export function caResolveSpectrumCode(cfg) {
  const acc = String(cfg?.accentTone || 'follow').toLowerCase()
  if (acc === 'mono') return 5
  if (acc === 'amber') return 4
  if (acc === 'iris') return 3
  if (acc === 'cobalt') return 2
  if (String(cfg?.palette || '') === 'warm') return 1
  return 0
}

/**
 * Graceful 2D Canvas fallback when WebGL2 is unavailable (e.g. headless jsdom tests).
 * Uses strictly `source-over` compositing with restrained horizon translucency.
 */
export function caDrawHorizonFrame(ctx2d, w, h, nowMs, dark, opt, spectrumCode, ambientMul, wpGlow = null) {
  if (!ctx2d || w <= 0 || h <= 0) return
  ctx2d.clearRect(0, 0, w, h)
  const alphaMul = Math.max(0, Math.min(1, ambientMul)) * Math.max(0, Math.min(1, opt.strength || 0))
  if (alphaMul <= 0.005) return

  const semCode = CA_SEMANTIC_MODES[opt.semantic] || 0
  const tSec = nowMs * 0.001 * Math.max(0.25, opt.speed || 0.72)
  const reachPx = Math.max(24, h * Math.max(0.32, Math.min(0.95, opt.reach || 0.6)))

  const useWp = Boolean(wpGlow && wpGlow.rgb255 && !semCode)
  const c1 = useWp ? wpGlow.rgb255[0] : caSampleHorizonTone(spectrumCode, semCode, dark, 0.15 + tSec * 0.04, [0, 0, 0])
  const c2 = useWp ? wpGlow.rgb255[1] : caSampleHorizonTone(spectrumCode, semCode, dark, 0.52 - tSec * 0.032, [0, 0, 0])
  const c3 = useWp ? wpGlow.rgb255[2] : caSampleHorizonTone(spectrumCode, semCode, dark, 0.84 + tSec * 0.028, [0, 0, 0])

  const baseAlpha = dark ? 0.28 : 0.18
  const surgeBoost = Math.abs(opt.surge || 0) * (dark ? 0.16 : 0.11)
  const peakA = Math.min(dark ? 0.42 : 0.28, (baseAlpha + surgeBoost) * alphaMul)

  ctx2d.save()
  ctx2d.globalCompositeOperation = 'source-over'

  const lobes = [
    { x: w * (0.22 + 0.07 * Math.sin(tSec * 0.48)), rx: w * 0.46, ry: reachPx * 0.88, col: c1, a: peakA * 0.65 },
    { x: w * (0.50 + 0.06 * Math.cos(tSec * 0.39 + 1.1)), rx: w * 0.56, ry: reachPx * 0.96, col: c2, a: peakA * 0.82 },
    { x: w * (0.78 + 0.07 * Math.sin(tSec * 0.43 + 2.4)), rx: w * 0.46, ry: reachPx * 0.84, col: c3, a: peakA * 0.62 },
  ]

  for (let i = 0; i < lobes.length; i += 1) {
    const lb = lobes[i]
    ctx2d.save()
    ctx2d.translate(lb.x, h + reachPx * 0.14)
    ctx2d.scale(1, Math.max(0.18, lb.ry / Math.max(1, lb.rx)))
    const g = ctx2d.createRadialGradient(0, 0, 0, 0, 0, lb.rx)
    g.addColorStop(0, `rgba(${lb.col[0]}, ${lb.col[1]}, ${lb.col[2]}, ${lb.a.toFixed(4)})`)
    g.addColorStop(0.38, `rgba(${lb.col[0]}, ${lb.col[1]}, ${lb.col[2]}, ${(lb.a * 0.45).toFixed(4)})`)
    g.addColorStop(0.72, `rgba(${lb.col[0]}, ${lb.col[1]}, ${lb.col[2]}, ${(lb.a * 0.12).toFixed(4)})`)
    g.addColorStop(1, `rgba(${lb.col[0]}, ${lb.col[1]}, ${lb.col[2]}, 0)`)
    ctx2d.fillStyle = g
    ctx2d.beginPath()
    ctx2d.arc(0, 0, lb.rx, 0, CA_TAU)
    ctx2d.fill()
    ctx2d.restore()
  }

  if (Math.abs(opt.surge || 0) > 0.04) {
    const sA = Math.min(0.2, Math.abs(opt.surge) * (dark ? 0.2 : 0.14) * alphaMul)
    const arcH = Math.max(12, reachPx * 0.5)
    const arc = ctx2d.createLinearGradient(0, h, 0, Math.max(0, h - arcH))
    arc.addColorStop(0, `rgba(${c2[0]}, ${c2[1]}, ${c2[2]}, ${sA.toFixed(4)})`)
    arc.addColorStop(0.55, `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, ${(sA * 0.28).toFixed(4)})`)
    arc.addColorStop(1, `rgba(${c1[0]}, ${c1[1]}, ${c1[2]}, 0)`)
    ctx2d.fillStyle = arc
    ctx2d.fillRect(0, Math.max(0, h - arcH), w, arcH)
  }

  ctx2d.restore()
}

export function createConvAuraController(store, ctx, options = {}) {
  const doc = options.document || (typeof document !== 'undefined' ? document : null)
  const win = options.window || (typeof window !== 'undefined' ? window : globalThis)
  if (!doc?.createElement || !doc?.querySelector) {
    return { sync() {}, dispose() {}, getDebugState: () => ({ destroyed: false, mounted: false, phase: 'off' }) }
  }

  let destroyed = false
  let hostEl = null
  let canvasEl = null
  let glRenderer = null
  let glContextLost = false
  let boundGlCanvas = null
  let onGlCtxLost = null
  let onGlCtxRestored = null
  let ctx2d = null
  let convRoot = null
  let seatParent = null
  let phase = 'idle'
  let phaseAt = 0
  let wasRunning = false
  let runStartedAt = 0
  let unfocusedHold = false
  let sleeping = true
  let timerId = 0
  let rafId = 0
  let pollTimer = 0
  let syncTimer = 0
  let resizeObs = null
  let mountObs = null
  let mountedUnsub = null
  let winBlurred = false
  let drawW = 0
  let drawH = 0
  let drawDpr = 1
  const seenErrors = typeof WeakSet === 'function' ? new WeakSet() : null
  const opticsBuf = {}

  const nowMs = () => (typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now())

  const reducedMotion = () => {
    try {
      return Boolean(win?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
    } catch { return false }
  }

  const isDarkTheme = () => {
    try { return Boolean(doc.body?.hasAttribute?.('data-ds-dark-theme')) } catch { return true }
  }

  const isEnabled = () => {
    const cfg = store?.get?.()
    if (!cfg || cfg.enabled === false || cfg.convAura === false) return false
    if (cfg.motionLevel === 'off' || reducedMotion()) return false
    if (caResolveAmbientIntensity(cfg) <= 0) return false
    if (doc.documentElement?.getAttribute?.('data-dsh-prism-battery-saver') === '1') return false
    return true
  }

  const resolveActiveSessionId = () => {
    try {
      const sr = typeof ctx?.get === 'function' ? ctx.get('sidebarRight') : ctx?.sidebarRight
      const mounted = sr?.mounted?.getSnapshot?.()
      if (typeof mounted === 'string' && mounted.trim()) return mounted.trim()
      if (typeof mounted === 'number' && Number.isFinite(mounted)) return String(mounted)
    } catch { /* ignore */ }
    try {
      const sessSvc = typeof ctx?.get === 'function' ? ctx.get('sessions') : ctx?.sessions
      const activeId = sessSvc?.active?.getSnapshot?.() ?? sessSvc?.currentId ?? null
      if (typeof activeId === 'string' && activeId.trim()) return activeId.trim()
      if (typeof activeId === 'number' && Number.isFinite(activeId)) return String(activeId)
    } catch { /* ignore */ }
    try {
      const anchorSid = doc.querySelector?.('[data-op-pulse-anchor][data-op-session-id]')?.getAttribute?.('data-op-session-id')
      if (anchorSid && String(anchorSid).trim()) return String(anchorSid).trim()
    } catch { /* ignore */ }
    try {
      const loc = win?.location
      if (loc) {
        const match = /\/sessions?\/([^/?#]+)/i.exec(`${loc.pathname || ''}${loc.hash || ''}`)
        if (match) return decodeURIComponent(match[1])
      }
    } catch { /* ignore */ }
    return null
  }

  const readPaneSessionTag = (pane) => {
    if (!pane) return ''
    try {
      const direct = pane.getAttribute?.('data-conversation-session')
        || pane.getAttribute?.('data-session-id')
        || pane.getAttribute?.('data-op-session-id')
      if (direct && String(direct).trim()) return String(direct).trim()
      const card = pane.querySelector?.('[data-composer-session]')
      const cardSid = card?.getAttribute?.('data-composer-session')
      if (cardSid && String(cardSid).trim()) return String(cardSid).trim()
      const owner = pane.closest?.('[data-conversation-session], [data-session-id], [data-op-session-id]')
      const ownerSid = owner?.getAttribute?.('data-conversation-session')
        || owner?.getAttribute?.('data-session-id')
        || owner?.getAttribute?.('data-op-session-id')
      if (ownerSid && String(ownerSid).trim()) return String(ownerSid).trim()
    } catch { /* ignore */ }
    return ''
  }

  const isPaneVisuallyHidden = (el) => {
    if (!el || el.isConnected === false || el.hidden) return true
    if (el.getAttribute?.('aria-hidden') === 'true' || el.hasAttribute?.('inert')) return true
    if (el.style?.display === 'none' || el.style?.visibility === 'hidden') return true
    if (el.closest?.('[hidden], [inert], [aria-hidden="true"]')) return true
    if (typeof win?.getComputedStyle === 'function') {
      try {
        const cs = win.getComputedStyle(el)
        if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return true
      } catch { /* ignore */ }
    }
    return false
  }

  const hasPositiveRect = (el) => {
    if (!el || typeof el.getBoundingClientRect !== 'function') return false
    try {
      const r = el.getBoundingClientRect()
      return Boolean(r && Number(r.width) > 0 && Number(r.height) > 0)
    } catch {
      return false
    }
  }

  const readServiceRunning = () => {
    try {
      const sessSvc = typeof ctx?.get === 'function' ? ctx.get('sessions') : ctx?.sessions
      const snap = sessSvc?.list?.getSnapshot?.()
      const activeId = readPaneSessionTag(convRoot) || resolveActiveSessionId()
      if (snap?.byId && activeId && snap.byId[activeId]?.running) return true
    } catch { /* ignore */ }
    return false
  }

  let lastDomSignalAt = 0
  let prevSvcRunning = false
  let cachedDomSignals = { running: false, awaiting: false, errorHit: false }
  let cachedWpGlowKey = ''
  let cachedWpGlowVal = null
  let sizeDirty = true

  const invalidateAuraCaches = () => {
    lastDomSignalAt = 0
    prevSvcRunning = false
    cachedDomSignals = { running: false, awaiting: false, errorHit: false }
    cachedWpGlowKey = ''
    sizeDirty = true
  }

  const readCachedWpGlow = (cfg) => {
    const root = doc?.documentElement
    const wpOn = root?.getAttribute?.('data-dsh-prism-wallpaper') === 'on'
    const tint = root?.getAttribute?.('data-dsh-prism-wp-tint') || ''
    const extYield = root?.getAttribute?.('data-dsh-prism-ext-theme-yield') || ''
    const extTheme = root?.getAttribute?.('data-dsh-prism-ext-theme') || ''
    const wpBrand = root?.getAttribute?.('data-dsh-prism-wp-brand') || ''
    const glow0 = typeof root?.style?.getPropertyValue === 'function'
      ? (root.style.getPropertyValue('--op-wp-glow-0-rgb') || '')
      : ''
    const dark = isDarkTheme() ? '1' : '0'
    const key = `${wpOn ? '1' : '0'}|${tint}|${extYield}|${extTheme}|${wpBrand}|${glow0}|${dark}|${cfg.palette || ''}|${cfg.wallpaperSwatchIndex ?? 0}|${cfg.wallpaperDirectorMood || ''}`
    if (key !== cachedWpGlowKey) {
      cachedWpGlowKey = key
      cachedWpGlowVal = caReadWallpaperGlow(doc, cfg)
    }
    return cachedWpGlowVal
  }

  const detectConvSignals = (scope, now = 0) => {
    const root = scope || doc
    const svcRunning = readServiceRunning()
    const svcFlipped = svcRunning !== prevSvcRunning
    prevSvcRunning = svcRunning
    if (!svcFlipped && now > 0 && lastDomSignalAt > 0 && (now - lastDomSignalAt) < 420) {
      return {
        running: svcRunning || cachedDomSignals.running,
        awaiting: cachedDomSignals.awaiting,
        errorHit: false,
      }
    }
    lastDomSignalAt = now || nowMs()
    let domRunning = false
    if (!svcRunning) {
      domRunning = Boolean(root.querySelector?.(
        '[data-streaming="true"], [data-streaming="1"], [data-running="true"], [data-running="1"], [data-state="running"], [data-state="preparing"], button[aria-label*="Stop"], button[aria-label*="停止"], button[aria-label*="取消生成"]'
      ))
    }
    const awaiting = Boolean(root.querySelector?.(
      '[data-permission-request], [data-chat-flow-kind="question-reply"][data-pending="true"], [data-testid="interaction-takeover-card"]'
    ))
    let errorHit = false
    if (!(svcRunning || domRunning) && seenErrors && typeof root.querySelectorAll === 'function') {
      const errs = root.querySelectorAll('[data-chat-flow-kind="turn-error"], [data-state="error"][role="alert"], [role="alert"][data-error="true"]')
      for (let i = 0; i < errs.length; i += 1) {
        if (!seenErrors.has(errs[i])) {
          seenErrors.add(errs[i])
          errorHit = true
        }
      }
    }
    cachedDomSignals = { running: domRunning, awaiting, errorHit: false }
    return { running: svcRunning || domRunning, awaiting, errorHit }
  }

  /**
   * Locate the active DSH conversation mount target (both Active chats and Hero / New Conversations).
   * - Active chat (`data-content-phase !== 'hero'`): prefers `[data-composer-seat]` so the aura sits
   *   above DSH's sticky composer backdrop and strictly behind `[data-composer-card]`.
   * - Hero / New Conversation (`data-content-phase === 'hero'`): mounts on `[data-conversation-content]`
   *   (`mode="pane"`) because Hero's `[data-composer-seat]` is static/non-sticky; pinning to the bottom
   *   of the Hero pane anchors the living horizon glow smoothly beneath the composer card.
   */
  const findConvTarget = () => {
    const panes = doc.querySelectorAll('[data-conversation-content]:not([data-conversation-variant="embedded"])')
    const candidates = []
    for (let i = 0; i < panes.length; i += 1) {
      const pane = panes[i]
      if (!pane || isPaneVisuallyHidden(pane)) continue
      const isHero = pane.getAttribute?.('data-content-phase') === 'hero'
        || Boolean(pane.closest?.('[data-phase="hero"]'))
      const composerSeat = isHero ? null : (pane.querySelector?.('[data-composer-seat]') || null)
      const usableSeat = Boolean(composerSeat && !isPaneVisuallyHidden(composerSeat))
      const seat = usableSeat ? composerSeat : pane
      const visibleRect = hasPositiveRect(seat) || hasPositiveRect(pane)
      const tag = readPaneSessionTag(pane)
      candidates.push({ root: pane, seat, isComposerSeat: usableSeat, visibleRect, tag })
    }
    if (!candidates.length) return null
    const pool = candidates.some((c) => c.visibleRect)
      ? candidates.filter((c) => c.visibleRect)
      : candidates
    const activeSid = resolveActiveSessionId()
    const chosen = (activeSid && (pool.find((c) => c.tag && c.tag === activeSid) || pool.find((c) => !c.tag)))
      || pool[0]
    return chosen ? { root: chosen.root, seat: chosen.seat, isComposerSeat: chosen.isComposerSeat } : null
  }

  const stopLoop = () => {
    if (timerId) { clearTimeout(timerId); timerId = 0 }
    if (rafId && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(rafId); rafId = 0 }
    sleeping = true
    if (hostEl) hostEl.setAttribute(CA_SLEEP_ATTR, '1')
  }

  const detachGlContextListeners = () => {
    if (boundGlCanvas) {
      try {
        if (onGlCtxLost) boundGlCanvas.removeEventListener?.('webglcontextlost', onGlCtxLost)
        if (onGlCtxRestored) boundGlCanvas.removeEventListener?.('webglcontextrestored', onGlCtxRestored)
      } catch { /* ignore */ }
      boundGlCanvas = null
      onGlCtxLost = null
      onGlCtxRestored = null
    }
    glContextLost = false
  }

  const unmountHost = () => {
    stopLoop()
    if (resizeObs) { try { resizeObs.disconnect() } catch { /* ignore */ } resizeObs = null }
    detachGlContextListeners()
    if (glRenderer) { try { glRenderer.dispose(true) } catch { /* ignore */ } glRenderer = null }
    if (canvasEl) { try { canvasEl.width = 0; canvasEl.height = 0 } catch { /* ignore */ } }
    if (hostEl && hostEl.parentNode) hostEl.parentNode.removeChild(hostEl)
    if (seatParent) {
      try {
        seatParent.removeAttribute(CA_SEAT_ATTR)
        seatParent.removeAttribute('data-op-conv-aura-mode')
      } catch { /* ignore */ }
    }
    hostEl = null
    canvasEl = null
    ctx2d = null
    convRoot = null
    seatParent = null
    drawW = 0
    drawH = 0
    phase = 'idle'
    wasRunning = false
    runStartedAt = 0
    unfocusedHold = false
    lastDomSignalAt = 0
    lastSessionId = ''
    prevSvcRunning = false
    cachedDomSignals = { running: false, awaiting: false, errorHit: false }
    sizeDirty = true
  }

  const stopWatching = () => {
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = 0 }
    if (pollTimer) { clearInterval(pollTimer); pollTimer = 0 }
    if (mountObs) { try { mountObs.disconnect() } catch { /* ignore */ } mountObs = null }
    if (mountedUnsub) { try { mountedUnsub() } catch { /* ignore */ } mountedUnsub = null }
  }

  const unmount = () => {
    stopWatching()
    unmountHost()
  }

  const scheduleSync = () => {
    if (destroyed || syncTimer) return
    syncTimer = setTimeout(() => {
      syncTimer = 0
      if (!destroyed) sync()
    }, 64)
  }

  const isDocBgHidden = () => Boolean(doc?.hidden && doc.visibilityState !== 'prerender')

  const ensureWatching = () => {
    if (destroyed) return
    if (!pollTimer) {
      pollTimer = setInterval(() => {
        if (!destroyed && !isDocBgHidden() && !winBlurred) {
          sizeDirty = true
          sync()
        }
      }, 1800)
    }
    if (!mountObs && typeof MutationObserver === 'function') {
      const obsRoot = doc.documentElement || doc.body
      if (obsRoot) {
        try {
          mountObs = new MutationObserver((records) => {
            if (destroyed || isDocBgHidden()) return
            let shouldSync = false
            for (let i = 0; i < records.length; i += 1) {
              const rec = records[i]
              if (hostEl && rec.target && (rec.target === hostEl || hostEl.contains?.(rec.target))) continue
              if (rec.type === 'attributes') {
                sizeDirty = true
                lastDomSignalAt = 0
                shouldSync = true
                break
              }
              if (rec.type === 'childList' && (rec.addedNodes?.length || rec.removedNodes?.length)) {
                if (!hostEl || !hostEl.isConnected || !seatParent?.isConnected) {
                  shouldSync = true
                  break
                }
              }
            }
            if (shouldSync && !syncTimer) scheduleSync()
          })
          mountObs.observe(obsRoot, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['data-content-phase', 'data-phase', 'data-global-panel', 'data-session-panel-reserve', 'data-dsh-prism-ov-open', 'hidden', 'aria-hidden', 'inert', 'data-conversation-session'],
          })
        } catch { mountObs = null }
      }
    }
    if (!mountedUnsub) {
      try {
        const sr = typeof ctx?.get === 'function' ? ctx.get('sidebarRight') : ctx?.sidebarRight
        if (typeof sr?.mounted?.subscribe === 'function') {
          mountedUnsub = sr.mounted.subscribe(() => {
            sizeDirty = true
            lastDomSignalAt = 0
            scheduleSync()
          })
        }
      } catch { mountedUnsub = null }
    }
  }

  const syncEndCompensation = () => {
    if (!hostEl || !seatParent) return
    try {
      const isComposerSeat = seatParent.getAttribute?.('data-op-conv-aura-mode') === 'composer-seat'
      const ovOpen = doc.documentElement?.getAttribute?.('data-dsh-prism-ov-open') === '1'
      if (isComposerSeat && !ovOpen && convRoot?.hasAttribute?.('data-session-panel-reserve')) {
        const scroller = seatParent.parentElement
        const padEnd = scroller && typeof win?.getComputedStyle === 'function'
          ? parseFloat(win.getComputedStyle(scroller).paddingInlineEnd || '0')
          : 0
        const nextRight = Number.isFinite(padEnd) && padEnd > 0.5 ? `-${Math.round(padEnd)}px` : ''
        if (hostEl.style.right !== nextRight) hostEl.style.right = nextRight
      } else if (hostEl.style.right) {
        hostEl.style.right = ''
      }
    } catch { /* ignore */ }
  }

  const syncCanvasSize = () => {
    if (!canvasEl || !hostEl) return false
    sizeDirty = false
    syncEndCompensation()
    const rect = hostEl.getBoundingClientRect?.()
    const cw = Math.max(0, Math.round(rect?.width || seatParent?.clientWidth || 0))
    const ch = Math.max(0, Math.round(rect?.height || Math.min(260, seatParent?.clientHeight || 0)))
    if (cw < 24 || ch < 16) return false
    const rawDpr = Math.max(1, Math.min(2, Number(win?.devicePixelRatio) || 1))
    const effDpr = glRenderer ? Math.max(0.5, Math.min(1, rawDpr * 0.6)) : Math.min(0.45, 320 / Math.max(320, cw))
    const bw = Math.max(64, Math.round(cw * effDpr))
    const bh = Math.max(24, Math.round(ch * effDpr))
    if (bw !== drawW || bh !== drawH || effDpr !== drawDpr) {
      drawW = bw
      drawH = bh
      drawDpr = effDpr
      canvasEl.width = bw
      canvasEl.height = bh
      return true
    }
    return false
  }

  let lastSessionId = ''

  const advancePhase = (now) => {
    const curSid = readPaneSessionTag(convRoot) || resolveActiveSessionId() || ''
    if (curSid !== lastSessionId) {
      lastSessionId = curSid
      wasRunning = false
      runStartedAt = 0
      unfocusedHold = false
      prevSvcRunning = false
      lastDomSignalAt = 0
      cachedDomSignals = { running: false, awaiting: false, errorHit: false }
      phase = 'idle'
      phaseAt = now - CA_IDLE_MS
      if (hostEl && hostEl.getAttribute(CA_PHASE_ATTR) !== 'idle') hostEl.setAttribute(CA_PHASE_ATTR, 'idle')
    }
    const sig = detectConvSignals(convRoot || seatParent, now)
    const setPh = (next, at = now) => {
      phase = next
      phaseAt = at
      if (hostEl && hostEl.getAttribute(CA_PHASE_ATTR) !== next) hostEl.setAttribute(CA_PHASE_ATTR, next)
    }

    if (sig.errorHit) {
      unfocusedHold = false
      wasRunning = false
      setPh('error-halted')
    } else if (sig.awaiting) {
      wasRunning = sig.running
      unfocusedHold = false
      if (phase !== 'awaiting-decision') setPh('awaiting-decision')
    } else if (phase === 'awaiting-decision') {
      if (sig.running) {
        wasRunning = true
        runStartedAt = now
        setPh('start')
      } else {
        setPh('decision-clear')
      }
    } else if (sig.running && !wasRunning) {
      unfocusedHold = false
      wasRunning = true
      runStartedAt = now
      if (phase !== 'start') setPh('start')
    } else if (!sig.running && wasRunning) {
      wasRunning = false
      const dur = runStartedAt > 0 ? now - runStartedAt : 0
      runStartedAt = 0
      if (dur >= CA_LONG_TH_MS) {
        unfocusedHold = winBlurred
        setPh('long-task-complete')
      } else {
        setPh('complete')
      }
    }

    const age = now - phaseAt
    if (phase === 'start' && age >= CA_START_MS) setPh(wasRunning ? 'running' : 'idle')
    else if ((phase === 'complete' && age >= CA_COMP_MS) || (phase === 'decision-clear' && age >= CA_DEC_CLR_MS) || (phase === 'error-halted' && age >= CA_ERR_MS)) {
      setPh('idle', now - CA_IDLE_MS)
    } else if ((phase === 'focus-fade' && age >= CA_FOC_MS) || (phase === 'long-task-complete' && !unfocusedHold && age >= CA_LONG_C_MS)) {
      setPh('idle', now - CA_IDLE_MS)
    }
    return phase
  }

  const renderFrame = (now) => {
    const cfg = store.get()
    const ph = advancePhase(now)
    const dark = isDarkTheme()
    const darkStyle = cfg.motionLevel === 'ultra' ? 'vivid' : cfg.motionLevel === 'standard' ? 'balanced' : 'subtle'
    const opt = computeConvAuraOptics(ph, phaseAt, now, dark, wasRunning, opticsBuf, darkStyle)
    if (sizeDirty || drawW <= 0 || drawH <= 0) syncCanvasSize()
    if (drawW > 0 && drawH > 0) {
      const amb = caResolveAmbientIntensity(cfg) / 100
      const specCode = caResolveSpectrumCode(cfg)
      const wpGlow = readCachedWpGlow(cfg)
      if (glRenderer && !glRenderer.isLost()) {
        glRenderer.draw(drawW, drawH, drawDpr, now * 0.001, dark, amb, opt, specCode, wpGlow)
      } else if (ctx2d) {
        caDrawHorizonFrame(ctx2d, drawW, drawH, now, dark, opt, specCode, amb, wpGlow)
      }
    }
    return opt
  }

  const tick = () => {
    timerId = 0
    rafId = 0
    if (destroyed || !hostEl || !hostEl.isConnected || !isEnabled()) {
      stopLoop()
      return
    }
    if (isDocBgHidden() || winBlurred || (glContextLost && !ctx2d)) {
      stopLoop()
      return
    }
    const opt = renderFrame(nowMs())
    sleeping = false
    hostEl.setAttribute(CA_SLEEP_ATTR, '0')
    const gap = Math.max(glRenderer ? 24 : 32, opt.frameMs || (glRenderer ? 56 : 110))
    timerId = setTimeout(() => {
      if (destroyed) return
      if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(tick)
      else tick()
    }, gap)
  }

  const replaceCanvasFor2D = () => {
    if (!hostEl) return null
    const fresh = doc.createElement('canvas')
    fresh.className = 'op-conv-aura-canvas'
    if (canvasEl && canvasEl.parentNode === hostEl) {
      if (typeof hostEl.replaceChild === 'function') {
        hostEl.replaceChild(fresh, canvasEl)
      } else {
        try { hostEl.removeChild(canvasEl) } catch { /* ignore */ }
        hostEl.appendChild(fresh)
      }
      try { canvasEl.width = 0; canvasEl.height = 0 } catch { /* ignore */ }
    } else {
      hostEl.appendChild(fresh)
    }
    canvasEl = fresh
    drawW = 0
    drawH = 0
    try { ctx2d = canvasEl.getContext?.('2d') || null } catch { ctx2d = null }
    return ctx2d
  }

  const sync = () => {
    if (destroyed) return
    if (!isEnabled()) {
      unmount()
      return
    }
    ensureWatching()
    const target = findConvTarget()
    if (!target) {
      unmountHost()
      return
    }
    if (!hostEl || !hostEl.isConnected || seatParent !== target.seat || convRoot !== target.root) {
      unmountHost()
      convRoot = target.root
      seatParent = target.seat
      try {
        seatParent.setAttribute(CA_SEAT_ATTR, '1')
        seatParent.setAttribute('data-op-conv-aura-mode', target.isComposerSeat ? 'composer-seat' : 'pane')
      } catch { /* ignore */ }
      hostEl = doc.createElement('div')
      hostEl.id = CA_HOST_ID
      hostEl.className = 'op-conv-aura-host'
      hostEl.setAttribute('aria-hidden', 'true')
      hostEl.setAttribute(CA_PHASE_ATTR, 'idle')
      hostEl.setAttribute(CA_SLEEP_ATTR, '1')

      canvasEl = doc.createElement('canvas')
      canvasEl.className = 'op-conv-aura-canvas'
      hostEl.appendChild(canvasEl)

      const glProbe = { glAcquired: false }
      glRenderer = createHorizonWebGL2Renderer(canvasEl, glProbe)
      if (!glRenderer) {
        if (glProbe.glAcquired) {
          replaceCanvasFor2D()
        } else {
          try { ctx2d = canvasEl.getContext?.('2d') || null } catch { ctx2d = null }
        }
      } else {
        const boundCanvas = canvasEl
        boundGlCanvas = boundCanvas
        onGlCtxLost = (e) => {
          if (destroyed || canvasEl !== boundCanvas) return
          try { e?.preventDefault?.() } catch { /* ignore */ }
          glContextLost = true
          stopLoop()
        }
        onGlCtxRestored = () => {
          if (destroyed || canvasEl !== boundCanvas || !boundCanvas.isConnected) return
          glContextLost = false
          try { glRenderer?.dispose?.(false) } catch { /* ignore */ }
          glRenderer = createHorizonWebGL2Renderer(boundCanvas)
          if (!glRenderer) {
            detachGlContextListeners()
            replaceCanvasFor2D()
          }
          if (!isDocBgHidden() && !winBlurred && isEnabled()) tick()
        }
        boundCanvas.addEventListener?.('webglcontextlost', onGlCtxLost)
        boundCanvas.addEventListener?.('webglcontextrestored', onGlCtxRestored)
      }

      // Append inside seatParent (safer for React reconciliation); CSS z-index: 0 vs 1 handles stacking
      seatParent.appendChild(hostEl)

      phase = 'idle'
      phaseAt = nowMs() - CA_IDLE_MS
      syncCanvasSize()
      if (typeof ResizeObserver === 'function') {
        try {
          resizeObs = new ResizeObserver(() => {
            if (destroyed || !hostEl || !hostEl.isConnected) return
            // Resizing `canvas.width/height` clears the WebGL2/2D backbuffer;
            // repaint synchronously before browser composite to prevent strobing during sidebar transitions.
            if (syncCanvasSize() && !isDocBgHidden() && !winBlurred && isEnabled()) {
              renderFrame(nowMs())
            }
          })
          resizeObs.observe(seatParent)
        } catch { resizeObs = null }
      }
    }
    if (!isDocBgHidden() && !winBlurred && sleeping && !(glContextLost && !ctx2d)) {
      tick()
    }
  }

  const onWinBlur = () => {
    winBlurred = true
    stopLoop()
  }
  const onWinFocus = () => {
    winBlurred = false
    if (unfocusedHold) {
      unfocusedHold = false
      phase = 'focus-fade'
      phaseAt = nowMs()
      if (hostEl) hostEl.setAttribute(CA_PHASE_ATTR, 'focus-fade')
    }
    if (!destroyed && isEnabled()) sync()
  }
  const onUserInteract = () => {
    if (!winBlurred) return
    onWinFocus()
  }
  const onVis = () => {
    if (isDocBgHidden()) stopLoop()
    else if (!destroyed && isEnabled()) {
      sizeDirty = true
      lastDomSignalAt = 0
      try {
        if (typeof doc.hasFocus === 'function' && doc.hasFocus()) winBlurred = false
      } catch { /* ignore */ }
      sync()
    }
  }

  const onWpOpticsChange = () => { cachedWpGlowKey = '' }
  const onWinResize = () => { sizeDirty = true }
  const onBatterySaverChange = () => { invalidateAuraCaches(); sync() }
  let reducedMotionMql = null
  const onReducedMotionChange = () => { invalidateAuraCaches(); sync() }
  try {
    if (typeof win?.matchMedia === 'function') {
      const mql = win.matchMedia('(prefers-reduced-motion: reduce)')
      if (mql && typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', onReducedMotionChange)
        reducedMotionMql = mql
      } else if (mql && typeof mql.addListener === 'function') {
        mql.addListener(onReducedMotionChange)
        reducedMotionMql = mql
      }
    }
  } catch { reducedMotionMql = null }

  win?.addEventListener?.('blur', onWinBlur, { passive: true })
  win?.addEventListener?.('focus', onWinFocus, { passive: true })
  win?.addEventListener?.('resize', onWinResize, { passive: true })
  win?.addEventListener?.('dsh-prism-wp-optics-change', onWpOpticsChange, { passive: true })
  win?.addEventListener?.('dsh-prism-battery-saver-change', onBatterySaverChange, { passive: true })
  doc.addEventListener?.('pointerdown', onUserInteract, { passive: true })
  doc.addEventListener?.('visibilitychange', onVis)
  const unsub = store?.subscribe?.(() => { invalidateAuraCaches(); sync() })
  sync()

  return {
    sync,
    dispose() {
      if (destroyed) return
      destroyed = true
      if (reducedMotionMql) {
        try {
          if (typeof reducedMotionMql.removeEventListener === 'function') {
            reducedMotionMql.removeEventListener('change', onReducedMotionChange)
          } else if (typeof reducedMotionMql.removeListener === 'function') {
            reducedMotionMql.removeListener(onReducedMotionChange)
          }
        } catch { /* ignore */ }
        reducedMotionMql = null
      }
      win?.removeEventListener?.('blur', onWinBlur)
      win?.removeEventListener?.('focus', onWinFocus)
      win?.removeEventListener?.('resize', onWinResize)
      win?.removeEventListener?.('dsh-prism-wp-optics-change', onWpOpticsChange)
      win?.removeEventListener?.('dsh-prism-battery-saver-change', onBatterySaverChange)
      doc.removeEventListener?.('pointerdown', onUserInteract)
      doc.removeEventListener?.('visibilitychange', onVis)
      try { unsub?.() } catch { /* ignore */ }
      unmount()
    },
    getDebugState: () => ({
      destroyed,
      mounted: Boolean(hostEl && hostEl.isConnected),
      phase,
      sleeping,
      renderer: glRenderer ? 'webgl2' : ctx2d ? '2d' : 'none',
      seatMode: seatParent?.getAttribute?.('data-op-conv-aura-mode') || 'none',
    }),
  }
}
