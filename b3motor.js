"use strict";
/* Gerçek zamanlı insan ve mekân çizimi (WebGL2). Dışarıdan kütüphane kullanmaz.
   Işık: yumuşak kutu ışıklı stüdyo, gölge haritası, köşe başına çevre kapanması; cilt, göz, saç ve kumaş ayrı gölgelenir.
   Eşya ve binalar: köşeleri birkaç ortak sayfada, malzemeleri tek tabloda, küçük dokuları tek dizide durur; bir grup çoğu zaman tek çizimle biter.
   b3Motor(tuval, ayar) → { ag, agOrtak, esyaAg, malSatir, katman, doku(resim, o), kapanma, kapanmaG, kapanmaS, ciz(sahne), resim(sahne, n) } ; WebGL2 yoksa null. */

const B3_KEMIK = 60;
/* ================= insan ================= */
const B3_KOSE = `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in uvec4 aBi; layout(location=4) in vec4 aBw; layout(location=5) in vec3 aD1; layout(location=6) in vec3 aD2; layout(location=7) in vec3 aD3; layout(location=8) in vec3 aD4; layout(location=9) in vec3 aD5;
uniform vec4 K[${B3_KEMIK * 3}]; uniform vec2 uD; uniform vec3 uD3;`;
const B3_VS = `#version 300 es
precision highp float; precision highp sampler2D;
${B3_KOSE}
uniform mat4 PV; uniform mat4 LV; uniform vec4 uM[9]; uniform vec2 uKat2; uniform vec3 uCek; uniform sampler2D tKap;
out vec3 vP; out vec3 vN; out vec3 vT; out vec2 vU; out vec4 vL; out float vK;
void main(){
  bool sac = uM[8].x > .5; vec4 p = vec4(aP + (sac ? vec3(0.) : aD1 * uD.x + aD2 * uD.y + aD3 * uD3.x + aD4 * uD3.y + aD5 * uD3.z) + aN * uKat2.x + uCek * uKat2.x, 1.); vec3 n = aN; vec4 r0 = vec4(0.), r1 = r0, r2 = r0;
  for (int i = 0; i < 4; i++) { int b = int(aBi[i]) * 3; float w = aBw[i]; r0 += K[b] * w; r1 += K[b+1] * w; r2 += K[b+2] * w; }
  vP = vec3(dot(r0, p), dot(r1, p), dot(r2, p)); vN = vec3(dot(r0.xyz, n), dot(r1.xyz, n), dot(r2.xyz, n)); vT = sac ? vec3(dot(r0.xyz, aD1), dot(r1.xyz, aD1), dot(r2.xyz, aD1)) : vec3(0.); vU = aU;
  vL = LV * vec4(vP, 1.); vK = uM[7].z > .5 ? texelFetch(tKap, ivec2(gl_VertexID & 511, (gl_VertexID >> 9) + int(uM[7].w + .5)), 0).r : 1.;
  gl_Position = PV * vec4(vP, 1.);
}`;
const B3_FS = `#version 300 es
precision highp float; precision highp sampler2DShadow; precision highp sampler2D;
in vec3 vP; in vec3 vN; in vec3 vT; in vec2 vU; in vec4 vL; in float vK; out vec4 C;
/* uTur: 0 cilt 1 göz 2 saç 3 kumaş 4 deri 5 kirpik/kaş 6 cam 7 metal 8 kornea 9 tüy 10 gölge 11 ışıklı ; malzeme sayıları tek dizide gelir */
uniform vec4 uM[9]; uniform vec2 uKat2;
#define uRenk uM[0]
#define uRenk2 uM[1]
#define uA uM[2]
#define uB uM[3]
#define uC uM[4]
#define uYuz uM[5]
#define uDes uM[6]
#define uDesM uM[7].y
#define uSus uM[8]
#define uKat uKat2.y
uniform sampler2D tRenk, tNor, tPuru, tEk, tBoya; uniform sampler2DShadow tGol;
uniform vec3 uGoz, uIsik, uIR, uTon; uniform float uPoz; uniform int uTap; uniform float uYay;
uniform vec4 uArk; /* yan/arka ışık rengi ve gücü */
uniform vec4 uLam[4]; uniform vec3 uLamR; uniform int uLamN; uniform float uSapma; /* odadaki lambalar: konum ve erim */
vec3 lamba(vec3 n){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { if (i >= uLamN) break; vec3 d = uLam[i].xyz - vP; float r = length(d), w = uLam[i].w; c += (max(0., dot(n, d / max(r, .01))) * .85 + .15) / (1. + r * r / (w * w)); } return c * uLamR; }
const float PI = 3.14159265;
vec3 sr(vec3 c){ return c * (c * (c * .305306011 + .682171111) + .012522878); }
float gol(vec3 n){ if (uTap < 1) return 1.; vec3 q = vL.xyz * .5 + .5; if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 1.;
  float b = (.0016 + .0035 * (1. - clamp(dot(n, uIsik), 0., 1.))) * uSapma; q.z -= b; float s = 0.; float a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832; vec2 e = vec2(1.) / vec2(textureSize(tGol, 0));
  float k = float(uTap); for (int i = 0; i < 12; i++) { if (i >= uTap) break; float f = float(i), r = sqrt((f + .5) / k) * uYay, t = f * 2.39996 + a; s += texture(tGol, vec3(q.xy + vec2(cos(t), sin(t)) * r * e, q.z)); } return s / k; }
/* stüdyo: üstte geniş tavan ışığı, önde sıcak kutu, arkada iki soğuk şerit */
float kutu(vec3 d, vec3 m, vec2 b, float r){ vec3 x = normalize(cross(vec3(0,1,0), m)), y = cross(m, x); float z = dot(d, m); if (z <= 0.) return 0.; vec2 q = vec2(dot(d, x), dot(d, y)) / z; float s = .04 + r * 1.15; vec2 e = smoothstep(b + s, b - s, abs(q)); return e.x * e.y * mix(1., .34, r); }
vec3 ortam(vec3 d, float r){
  float u = d.y * .5 + .5; vec3 c = mix(vec3(.05,.045,.045), vec3(.30,.32,.36), smoothstep(0., 1., u)) * uTon;
  c += uIR * .42 * kutu(d, uIsik, vec2(.42, .55), r);
  c += uArk.rgb * uArk.a * (kutu(d, normalize(vec3(-.95,.25,-.62)), vec2(.25,.9), r) + .8 * kutu(d, normalize(vec3(.95,.3,-.7)), vec2(.22,.9), r));
  c += vec3(.5,.55,.62) * uTon * kutu(d, normalize(vec3(-.75,.2,.7)), vec2(.3,.5), r) * .8; return c; }
vec3 isinim(vec3 n){ float u = n.y * .5 + .5; vec3 c = mix(vec3(.12,.09,.08), vec3(.30,.32,.36), u) * uTon;
  c += uIR * .10 * max(0., dot(n, uIsik) * .5 + .5); c += uArk.rgb * uArk.a * .22 * (pow(max(0., dot(n, normalize(vec3(-.95,.25,-.62)))), 1.5) + pow(max(0., dot(n, normalize(vec3(.95,.3,-.7)))), 1.5));
  c += vec3(.5,.55,.62) * uTon * .16 * max(0., dot(n, normalize(vec3(-.75,.2,.7)))); if (uLamN > 0) c += lamba(n); return c; }
mat3 tbn(vec3 n, vec2 uv){ vec3 a = dFdx(vP), b = dFdy(vP); vec2 c = dFdx(uv), d = dFdy(uv); vec3 e = cross(b, n), f = cross(n, a); vec3 T = e * c.x + f * d.x, B = e * c.y + f * d.y; float m = inversesqrt(max(max(dot(T,T), dot(B,B)), 1e-20)); return mat3(T * m, B * m, n); }
float D(float nh, float a){ float q = a * a, f = (nh * q - nh) * nh + 1.; return q / (PI * f * f + 1e-7); }
float V(float nv, float nl, float a){ float k = a * .5; return .25 / ((nv * (1. - k) + k) * (nl * (1. - k) + k) + 1e-5); }
vec2 brdf(float r, float nv){ vec4 q = r * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a = min(q.x * q.x, exp2(-9.28 * nv)) * q.x + q.y; return vec2(-1.04, 1.04) * a + q.zw; }
vec3 tonla(vec3 x){ x *= uPoz; float g = dot(x, vec3(.25,.6,.15)); x = max(vec3(0.), mix(vec3(g), x, 1.06)); vec3 y = .46 + .54 * (1. - exp(-(x - .46) / .54)); x = mix(x, y, step(.46, x)); return clamp(x * (1. + .12 * x) / 1.1, 0., 1.); }
void main(){ int uTur = int(uM[7].x + .5);
  vec3 N = normalize(vN), Vv = normalize(uGoz - vP), G = N; bool ters = !gl_FrontFacing && dot(N, Vv) < -.15; if (!gl_FrontFacing && dot(N, Vv) < .05) { N = -N; G = N; } /* kıvrımda ters dönen küçük üçgen, komşusuyla aynı ışığı alsın */
  vec4 t = texture(tRenk, vU); float alfa = t.a * uRenk.a; vec3 renk; float r = uA.y, f0 = .04, ao = vK, parla = 0.; vec3 ek = vec3(0.);
  vec2 kucuk = vU * uA.w;
  if (uTur == 0) {
    renk = sr(t.rgb) * uRenk.rgb; float L = dot(t.rgb, vec3(.3,.59,.11));
    if (uYuz.z > 0.) { vec2 q = (vU - uYuz.xy) / uYuz.zw; if (q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1.) { vec4 y = texture(tEk, vec2(q.x, q.y)); vec2 dq = (q - vec2(.768, .5)) / vec2(.062, .056); float du = (1. - smoothstep(.55, 1., length(dq))) * smoothstep(.19, .33, y.r - y.g); vec3 dr = sr(y.rgb); if (uC.z > 0.) y.rgb = mix(y.rgb, textureLod(tEk, q, 4.6).rgb, uC.z); vec2 k = smoothstep(vec2(0.), vec2(.04), q) * smoothstep(vec2(1.), vec2(.96), q); renk = mix(renk, sr(y.rgb) * uRenk.rgb, k.x * k.y); L = dot(y.rgb, vec3(.3,.59,.11)); vec4 m = texture(tNor, q); renk = mix(renk, uRenk2.rgb * (.35 + .9 * L), clamp(m.r * uRenk2.a, 0., .93));  if (abs(q.y - .5) < .19 && q.x > .42) ters = false;
      vec2 y1 = (q - vec2(.652, .392)) / vec2(.078, .058), y2 = (q - vec2(.652, .608)) / vec2(.078, .058), y3 = (q - vec2(.672, .5)) / vec2(.03, .03); float al = exp(-dot(y1, y1)) + exp(-dot(y2, y2)) + .55 * exp(-dot(y3, y3)); renk *= mix(vec3(1.), vec3(1.07, .76, .72), min(1., al) * uB.x);
      renk = mix(renk, dr * uRenk.rgb * mix(vec3(1.), vec3(1.06, .74, .76), uB.y), du * .85); r = mix(r, .34, du * .7); parla = du;
      if (uDesM > .5) { /* makyaj: yüzün ön yarısına giyilen ince boya katı; altındaki gözenek ve kıvrım görünmeye devam eder */ vec2 e = (q.yx - uDes.xy) * uDes.zw; if (e.x > 0. && e.y > 0. && e.x < 1. && e.y < 1.) { vec4 b = texture(tBoya, e); if (b.a > .004) { float l0 = dot(renk, vec3(.3,.59,.11)), lo = max(.002, dot(uRenk.rgb, vec3(.3,.59,.11)) * .42), dk = step(.62, e.y) * step(abs(e.x - .5), .14); vec3 z = sr(b.rgb / b.a) * mix(1., clamp(l0 / lo * 1.35, .55, 1.25), mix(.35, .8, dk)); z = mix(z, sr(b.rgb / b.a) * min(vec3(1.), uRenk.rgb * 1.2), step(.36, e.y) * (1. - dk)); /* allık ten rengine göre koyulaşır */ renk = mix(renk, z, b.a); parla = mix(parla, mix(uSus.y, uSus.z, dk), b.a); r = mix(r, mix(mix(.6, .36, uSus.z), mix(.58, .22, uSus.y), dk), b.a); } } } } }
    renk = max(vec3(0.), mix(vec3(dot(renk, vec3(.3,.59,.11))), renk, 1.1));
    if (ters && uYuz.z > 0. && ((vU.x > uYuz.x && vU.y > uYuz.y && vU.y < uYuz.y + uYuz.w) || (vU.x > .24 && vU.x < .52 && vU.y < .09))) { /* aralık dudaktan başın ve ensenin içi görünür: ağız içi karanlıktır */ renk = vec3(.022, .006, .005); r = .95; }
  } else if (uTur == 3 || uTur == 4) {
    vec3 a = sr(t.rgb); float l = dot(a, vec3(.3,.59,.11)), b = uA.z * clamp(t.a * 2.008 - 1.008, 0., 1.); vec3 z = uRenk.rgb;
    if (uDesM > .5) { vec2 q = vU * uDes.zw + uDes.xy; if (uDesM < 1.5 || (q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1.)) { vec4 e = texture(tEk, q); z = mix(z, sr(e.rgb / max(e.a, .004)), e.a); } }
    renk = mix(a * uRenk2.rgb, z * l * uB.x, b); alfa = 1.;
  } else if (uTur == 9) { vec2 q = (vU - uYuz.xy) / uYuz.zw; float m = texture(tNor, q).b; float h = uKat; vec2 ku = vU * uA.w; vec4 y = texture(tPuru, ku); if (uC.z > .5) { float w = texture(tPuru, vU * uA.w * .23).g * 6.28; ku += .085 * h * vec2(cos(h * 11. + w), sin(h * 11. + w)); y = texture(tPuru, ku); y.r = max(y.r, 1.05 - h * 2.2); } if (m < .06 || y.r * smoothstep(0., .55, m) < h * .92 + .04) discard; renk = uRenk.rgb * (.35 + 1.1 * h) * (.45 + 1.1 * y.g); alfa = 1.; ao *= .45 + .55 * h;
  } else if (uTur == 2 || uTur == 5) { vec3 a = sr(t.rgb); float l = dot(a, vec3(.3,.59,.11)); renk = mix(a, uRenk.rgb * mix(.55, 1.5, clamp(l * uB.x, 0., 1.)), uA.z);
    if (uTur == 2) { float w = max(fwidth(alfa), 1e-3); alfa = clamp((alfa - uB.y) / w + .5, 0., 1.); } if (alfa < .02) discard;
  } else if (uTur == 1) { /* iris: biraz iri, kenarı koyu halkalı, altı aydınlık; üst kapağın gölgesi düşer */
    vec2 c1 = vec2(.2895, .7100), c2 = vec2(.7050, .2965), c = distance(vU, c1) < distance(vU, c2) ? c1 : c2, d = vU - c; float l = length(d) / (.116 * 1.13); t = texture(tRenk, c + d * mix(1. / 1.13, 1., smoothstep(1., 2., l))); renk = sr(t.rgb);
    float ir = 1. - smoothstep(.95, 1.03, l), bk = smoothstep(.30, .40, l); vec3 g = renk * uRenk.rgb + uRenk2.rgb * bk; g *= (.72 + .62 * clamp(d.y / .13 + .3, 0., 1.)) * mix(1., .30, smoothstep(.80, .99, l)); renk = mix(renk * vec3(.93, .92, .93), g, ir) * mix(.50, 1., smoothstep(-.125, -.035, d.y)); alfa = 1.;
  } else renk = sr(t.rgb) * uRenk.rgb;
  if (uTur == 11) { vec3 k = max(vec3(0.), renk * uB.x); k = mix(k * 12.92, 1.055 * pow(max(k, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, k)); C = vec4(min(k, vec3(1.)) * alfa, alfa); return; }
  if (uTur == 3 && uB.w > 0. && t.a < uB.w) discard;
  if (uTur != 9 && (uA.x > 0. || uA.w > 0.)) { mat3 M = tbn(N, vU); vec3 q = vec3(0., 0., 1.); if (uA.x > 0.) { vec3 m = texture(tNor, vU).xyz * 2. - 1.; q.xy += vec2(m.x, -m.y) * uA.x; }
    if (uA.w > 0.) { vec3 m = texture(tPuru, kucuk).xyz * 2. - 1.; q.xy += m.xy * uB.z; } N = normalize(M * vec3(q.xy, 1.)); }
  float nl = dot(N, uIsik), gl = dot(G, uIsik), nv = max(dot(N, Vv), 1e-3); vec3 H = normalize(Vv + uIsik); float nh = max(dot(N, H), 0.), vh = max(dot(Vv, H), 0.);
  float s = gol(G); if (uTur == 10) { float w = 1. - smoothstep(.35, 1., length(vU)); C = vec4(0., 0., 0., clamp((1. - s) * .26 * uC.x + (1. - ao) * .62, 0., .78) * w); return; }
  vec3 isin = isinim(N) * ao, dif, spe = vec3(0.); vec3 R = reflect(-Vv, N);
  if (uTur == 0) { s = mix(.26, 1., s); /* saçın yüze düşen gölgesi yumuşak kalsın */
    vec3 w = vec3(.27, .17, .125) * uC.x; vec3 nlm = mix(vec3(nl), vec3(gl), vec3(.75, .35, .2)); vec3 d = max(vec3(0.), (nlm + w) / ((1. + w) * (1. + w)));
    vec3 sg = vec3(pow(s, .76), pow(s, .93), s); sg = mix(sg, vec3(1.), (1. - smoothstep(-.1, .25, gl)) * vec3(.16,.05,.02));
    dif = renk * (uIR * d * sg / 1. + isin * mix(vec3(1.), vec3(1.12, .97, .92), 1. - ao));
    float a1 = r * r, a2 = a1 * .42; float F = .028 + .972 * pow(1. - vh, 5.); float oy = mix(.35, 1., smoothstep(.12, .5, dot(t.rgb, vec3(.33))));
    float sp = (D(nh, a1) * V(nv, max(nl, 0.), a1) * .7 + D(nh, a2) * V(nv, max(nl, 0.), a2) * .3) * F * max(nl, 0.);
    float mt = mix(.50, 1.5, parla); spe = uIR * sp * s * oy * uC.y * PI * .5 * mt; vec2 b = brdf(r, nv); spe += ortam(R, r) * (.028 * b.x + b.y * .7) * ao * oy * uC.y * mix(.62, 1.1, parla);
    ek += renk * uArk.rgb * uArk.a * pow(1. - nv, 3.) * .25 * ao;
  } else if (uTur == 9) { float dn = max(0., (gl + .4) / 1.4); dif = renk * (uIR * dn * dn * s + isin); float q = pow(1. - abs(dot(N, H)), 2.); spe = uIR * s * .11 * uKat * uC.y * pow(max(0., 1. - q), 5.) * max(gl, 0.);
  } else if (uTur == 2 || uTur == 5) {
    vec3 T = uTur == 2 ? normalize(vT + 1e-5) : vec3(0., 1., 0.); T = normalize(T - N * dot(N, T) * .8 + 1e-5); float o = (texture(tRenk, vU).g - .5) * .22; vec3 T1 = normalize(T + N * (o - .02)), T2 = normalize(T + N * (o + .16));
    float w = .5, dn = max(0., (gl + w) / ((1. + w))); float s2 = mix(.42, 1., s); dif = renk * (uIR * dn * dn * s2 * .85 + isinim(N) * mix(.45, 1.12, ao));
    #define KK(t, l, e) (pow(sqrt(max(0., 1. - pow(dot(t, normalize(l + Vv)), 2.))), e))
    vec3 sR = mix(vec3(.35), renk, .55); float ks = uTur == 2 ? uC.y : .15;
    spe = uIR * s * ks * (sR * .30 * KK(T1, uIsik, 110.) + renk * .8 * KK(T2, uIsik, 26.)) * smoothstep(-.3, .4, gl);
    vec3 l1 = normalize(vec3(-.95,.25,-.62)), l2 = normalize(vec3(.95,.3,-.7)); spe += uArk.rgb * uArk.a * ks * ao * (sR * .35 * (KK(T1, l1, 40.) * smoothstep(-.4,.5,dot(G,l1)) + KK(T1, l2, 40.) * smoothstep(-.4,.5,dot(G,l2))));
    spe += uTon * vec3(.4,.43,.5) * ks * ao * sR * .25 * KK(T1, normalize(vec3(0.,1.,.25)), 30.);
  } else if (uTur == 1 || uTur == 8) {
    float k = mix(1., ao, .85); dif = renk * (uIR * max(0., (gl + .3) / 1.3) * mix(1., s, .7) * .8 + isinim(G) * k); vec3 R2 = reflect(-Vv, G); float F = .03 + .97 * pow(1. - max(dot(G, Vv), 0.), 5.); spe = ortam(R2, .03) * F * k * 1.5;
    if (uTur == 8) { vec3 sg = normalize(cross(Vv, vec3(0., 1., 0.))); float yn = dot(uIsik, sg) < 0. ? -1. : 1.; vec3 p1 = normalize(Vv + vec3(0., .62, 0.) + sg * yn * .52), p2 = normalize(Vv - vec3(0., .50, 0.) - sg * yn * .46); spe += uIR * .8 * (smoothstep(.962, .978, dot(R2, p1)) + .12 * smoothstep(.955, .985, dot(R2, p2))) * mix(1., k, .4);
      alfa = clamp(dot(spe, vec3(.5)), 0., 1.); dif = vec3(0.); }
  } else {
    float a1 = r * r; float d = max(nl, 0.); dif = renk * (uIR * mix(d, (d + .15) / 1.15, uC.x) * s + isin); float F = f0 + (1. - f0) * pow(1. - vh, 5.);
    spe = uIR * D(nh, a1) * V(nv, d, a1) * F * d * s * PI * uC.y * .5; vec2 b = brdf(r, nv); spe += ortam(R, r) * (f0 * b.x + b.y) * ao * uC.y;
    if (uTur == 3) { float tuy = pow(1. - nv, 3.5) * uC.x; ek += (renk * .6 + .04) * tuy * (isinim(N) * 1.6 + uIR * .25 * s * max(0., nl * .5 + .5)) * ao; }
    if (uTur == 7) { dif *= .15; spe = renk * (ortam(R, r) * 2.2 * ao + uIR * D(nh, a1) * V(nv, d, a1) * d * s * 1.5); }
    if (uTur == 6) { float F2 = .06 + .94 * pow(1. - nv, 5.); spe = ortam(R, .02) * F2 * 2.; dif = renk * uRenk.a * .6; alfa = clamp(uRenk.a + dot(spe, vec3(.5)), 0., 1.); }
    if (uC.w > 0.) alfa = uC.w * (.35 + .65 * (1. - nv)); /* tül */
  }
  vec3 c = tonla(dif + spe + ek); c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c)); C = vec4(c * alfa, alfa);
}`;
/* yalnız derinlik (gölge) */
const B3_DVS = `#version 300 es
precision highp float;
${B3_KOSE}
uniform mat4 PV; uniform vec3 uSa; out vec2 vU;
void main(){ vec4 p = vec4(aP + (uSa.x > .5 ? vec3(0.) : aD1 * uD.x + aD2 * uD.y + aD3 * uD3.x + aD4 * uD3.y + aD5 * uD3.z), 1.); vec4 r0 = vec4(0.), r1 = r0, r2 = r0;
  for (int i = 0; i < 4; i++) { int b = int(aBi[i]) * 3; float w = aBw[i]; r0 += K[b] * w; r1 += K[b+1] * w; r2 += K[b+2] * w; } vU = aU; gl_Position = PV * vec4(dot(r0, p), dot(r1, p), dot(r2, p), 1.); }`;
const B3_DFS = `#version 300 es
precision highp float; in vec2 vU; uniform sampler2D tRenk; uniform vec3 uSa; out vec4 C; void main(){ if (uSa.y > .5 && texture(tRenk, vU).a < uSa.z) discard; C = vec4(1.); }`;
const B3_BFS = `#version 300 es
precision mediump float; out vec4 C; void main(){ C = vec4(1.); }`;
/* köşe başına çevre kapanması: her yönden derinlik haritası çizilir, köşeler nokta olarak bir dokuya toplanır */
const B3_AVS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=3) in uvec4 aBi; layout(location=4) in vec4 aBw;
uniform vec4 K[${B3_KEMIK * 3}]; uniform mat4 LV; uniform vec3 uYon; uniform sampler2DShadow tGol; uniform vec2 uBoy, uSa; uniform int uKy; out float vR;
void main(){ vec4 p = vec4(aP, 1.); vec4 r0 = vec4(0.), r1 = r0, r2 = r0;
  for (int i = 0; i < 4; i++) { int b = int(aBi[i]) * 3; float w = aBw[i]; r0 += K[b] * w; r1 += K[b+1] * w; r2 += K[b+2] * w; }
  vec3 P = vec3(dot(r0, p), dot(r1, p), dot(r2, p)), N = normalize(vec3(dot(r0.xyz, aN), dot(r1.xyz, aN), dot(r2.xyz, aN))); float d = max(0., dot(N, uYon));
  vec4 q = LV * vec4(P + N * uSa.x, 1.); vec3 s = q.xyz * .5 + .5; s.z -= .004; vR = texture(tGol, s) * d * uSa.y;
  gl_Position = vec4((vec2(float(gl_VertexID & 511), float((gl_VertexID >> 9) + uKy)) + .5) / uBoy * 2. - 1., 0., 1.); gl_PointSize = 1.; }`;
const B3_AFS = `#version 300 es
precision highp float; in float vR; out vec4 C; void main(){ C = vec4(vR, 0., 0., 1.); }`;

/* ================= eşya ve bina ================= */
/* aM: parça içindeki malzeme sırası; uMal: parçanın tablodaki ilk satırı */
const B3_EKOSE = `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in uint aM;
uniform vec4 K[3]; uniform int uMal; uniform sampler2D tMal; vec4 mal(int i){ int m = (uMal + int(aM)) * 4 + i; return texelFetch(tMal, ivec2(m & 511, m >> 9), 0); }`;
const B3_EVS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
${B3_EKOSE}
uniform mat4 PV; uniform mat4 LV; uniform sampler2D tKap; uniform float uKapVar;
out vec3 vP; out vec3 vN; out vec2 vU; out vec4 vL; out float vK; out vec4 m0; out vec4 m1; out vec4 m2; out vec4 m3;
void main(){ vec4 p = vec4(aP, 1.); vP = vec3(dot(K[0], p), dot(K[1], p), dot(K[2], p)); vN = vec3(dot(K[0].xyz, aN), dot(K[1].xyz, aN), dot(K[2].xyz, aN)); vU = aU; vL = LV * vec4(vP, 1.);
  m0 = mal(0); m1 = mal(1); m2 = mal(2); m3 = mal(3); vK = uKapVar > .5 ? texelFetch(tKap, ivec2(gl_VertexID & 255, gl_VertexID >> 8), 0).r : 1.; gl_Position = PV * vec4(vP, 1.); }`;
/* m0: renk, tür (3 kumaş 4 deri 6 cam 7 metal 11 ışıklı 12 tül) ; m1: pürüz, boya, ayrıntı sıklığı ve gücü ; m2: parlaklık (camda saydamlık), yumuşaklık, yansıma, delik eşiği (tülde saydamlık) ; m3: ikinci renk, doku katı + 128 × ayrıntı katı + 16384 × kenarı tekrar etmesin */
const b3EFs = (kes) => `#version 300 es
precision highp float; precision highp sampler2DShadow; precision highp sampler2D; precision highp sampler2DArray;
in vec3 vP; in vec3 vN; in vec2 vU; in vec4 vL; in float vK; in vec4 m0; in vec4 m1; in vec4 m2; in vec4 m3; out vec4 C;
uniform sampler2DArray tDizi; uniform sampler2D tOzel; uniform float uOzel; uniform sampler2DShadow tGol;
uniform vec3 uGoz, uIsik, uIR, uTon; uniform float uPoz; uniform int uTap; uniform float uYay;
uniform vec4 uArk; /* yan/arka ışık rengi ve gücü */
uniform vec4 uLam[4]; uniform vec3 uLamR; uniform int uLamN; uniform float uSapma; /* odadaki lambalar: konum ve erim */
vec3 lamba(vec3 n){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { if (i >= uLamN) break; vec3 d = uLam[i].xyz - vP; float r = length(d), w = uLam[i].w; c += (max(0., dot(n, d / max(r, .01))) * .85 + .15) / (1. + r * r / (w * w)); } return c * uLamR; }
const float PI = 3.14159265;
vec3 sr(vec3 c){ return c * (c * (c * .305306011 + .682171111) + .012522878); }
float gol(vec3 n){ if (uTap < 1) return 1.; vec3 q = vL.xyz * .5 + .5; if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 1.;
  float b = (.0016 + .0035 * (1. - clamp(dot(n, uIsik), 0., 1.))) * uSapma; q.z -= b; float s = 0.; float a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832; vec2 e = vec2(1.) / vec2(textureSize(tGol, 0));
  float k = float(uTap); for (int i = 0; i < 12; i++) { if (i >= uTap) break; float f = float(i), r = sqrt((f + .5) / k) * uYay, t = f * 2.39996 + a; s += texture(tGol, vec3(q.xy + vec2(cos(t), sin(t)) * r * e, q.z)); } return s / k; }
/* stüdyo: üstte geniş tavan ışığı, önde sıcak kutu, arkada iki soğuk şerit */
float kutu(vec3 d, vec3 m, vec2 b, float r){ vec3 x = normalize(cross(vec3(0,1,0), m)), y = cross(m, x); float z = dot(d, m); if (z <= 0.) return 0.; vec2 q = vec2(dot(d, x), dot(d, y)) / z; float s = .04 + r * 1.15; vec2 e = smoothstep(b + s, b - s, abs(q)); return e.x * e.y * mix(1., .34, r); }
vec3 ortam(vec3 d, float r){
  float u = d.y * .5 + .5; vec3 c = mix(vec3(.05,.045,.045), vec3(.30,.32,.36), smoothstep(0., 1., u)) * uTon;
  c += uIR * .42 * kutu(d, uIsik, vec2(.42, .55), r);
  c += uArk.rgb * uArk.a * (kutu(d, normalize(vec3(-.95,.25,-.62)), vec2(.25,.9), r) + .8 * kutu(d, normalize(vec3(.95,.3,-.7)), vec2(.22,.9), r));
  c += vec3(.5,.55,.62) * uTon * kutu(d, normalize(vec3(-.75,.2,.7)), vec2(.3,.5), r) * .8; return c; }
vec3 isinim(vec3 n){ float u = n.y * .5 + .5; vec3 c = mix(vec3(.12,.09,.08), vec3(.30,.32,.36), u) * uTon;
  c += uIR * .10 * max(0., dot(n, uIsik) * .5 + .5); c += uArk.rgb * uArk.a * .22 * (pow(max(0., dot(n, normalize(vec3(-.95,.25,-.62)))), 1.5) + pow(max(0., dot(n, normalize(vec3(.95,.3,-.7)))), 1.5));
  c += vec3(.5,.55,.62) * uTon * .16 * max(0., dot(n, normalize(vec3(-.75,.2,.7)))); if (uLamN > 0) c += lamba(n); return c; }
mat3 tbn(vec3 n, vec2 uv){ vec3 a = dFdx(vP), b = dFdy(vP); vec2 c = dFdx(uv), d = dFdy(uv); vec3 e = cross(b, n), f = cross(n, a); vec3 T = e * c.x + f * d.x, B = e * c.y + f * d.y; float m = inversesqrt(max(max(dot(T,T), dot(B,B)), 1e-20)); return mat3(T * m, B * m, n); }
float D(float nh, float a){ float q = a * a, f = (nh * q - nh) * nh + 1.; return q / (PI * f * f + 1e-7); }
float V(float nv, float nl, float a){ float k = a * .5; return .25 / ((nv * (1. - k) + k) * (nl * (1. - k) + k) + 1e-5); }
vec2 brdf(float r, float nv){ vec4 q = r * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a = min(q.x * q.x, exp2(-9.28 * nv)) * q.x + q.y; return vec2(-1.04, 1.04) * a + q.zw; }
vec3 tonla(vec3 x){ x *= uPoz; float g = dot(x, vec3(.25,.6,.15)); x = max(vec3(0.), mix(vec3(g), x, 1.06)); vec3 y = .46 + .54 * (1. - exp(-(x - .46) / .54)); x = mix(x, y, step(.46, x)); return clamp(x * (1. + .12 * x) / 1.1, 0., 1.); }
void main(){
  vec3 N = normalize(vN), Vv = normalize(uGoz - vP); if (!gl_FrontFacing) N = -N; vec3 G = N;
  float tur = floor(m0.w + .5), kod = floor(m3.w + .5), sb = floor(kod / 16384.); kod -= sb * 16384.; float dt = floor(kod / 128.), kt = kod - dt * 128.;
  vec4 t = vec4(1.); if (uOzel > .5) t = texture(tOzel, vU); else if (kt < 126.5) t = texture(tDizi, vec3(sb > .5 ? clamp(vU, .003, .997) : vU, kt));
  ${kes ? "if (t.a < m2.w) discard;" : ""}
  vec3 a = sr(t.rgb), renk; float r = m1.x, ao = vK, alfa = 1.;
  if (tur < 4.5 || tur > 11.5) renk = mix(a * m3.rgb, m0.rgb * dot(a, vec3(.3,.59,.11)) * m2.x, m1.y * clamp(t.a * 2.008 - 1.008, 0., 1.)); else renk = a * m0.rgb;
  if (tur > 10.5 && tur < 11.5) { vec3 k = max(vec3(0.), renk * m2.x); k = mix(k * 12.92, 1.055 * pow(max(k, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, k)); C = vec4(min(k, vec3(1.)) * t.a, m2.w > 1.5 ? 0. : t.a); return; }
  if (m1.z > 0.) { vec3 m = texture(tDizi, vec3(vU * m1.z, dt)).xyz * 2. - 1.; N = normalize(tbn(N, vU) * vec3(m.xy * m1.w, 1.)); }
  float nl = dot(N, uIsik), nv = max(dot(N, Vv), 1e-3); vec3 H = normalize(Vv + uIsik); float nh = max(dot(N, H), 0.), vh = max(dot(Vv, H), 0.), s = gol(G), a1 = r * r, d = max(nl, 0.);
  vec3 isin = isinim(N) * ao, spe, ek = vec3(0.), R = reflect(-Vv, N), dif = renk * (uIR * mix(d, (d + .15) / 1.15, m2.y) * s + isin); float dv = D(nh, a1) * V(nv, d, a1) * d * s;
  if (tur > 6.5 && tur < 7.5) { dif *= .15; spe = renk * (ortam(R, r) * 2.2 * ao + uIR * dv * 1.5); }
  else if (tur > 5.5 && tur < 6.5) { float F2 = .06 + .94 * pow(1. - nv, 5.); spe = ortam(R, .02) * F2 * 2.; dif = renk * m2.x * .6; alfa = clamp(m2.x + dot(spe, vec3(.5)), 0., 1.); }
  else { vec2 b = brdf(r, nv); spe = uIR * dv * (.04 + .96 * pow(1. - vh, 5.)) * PI * m2.z * .5 + ortam(R, r) * (.04 * b.x + b.y) * ao * m2.z;
    if (tur < 3.5 || tur > 11.5) ek = (renk * .6 + .04) * pow(1. - nv, 3.5) * m2.y * (isinim(N) * 1.6 + uIR * .25 * s * max(0., nl * .5 + .5)) * ao; if (tur > 11.5) alfa = m2.w * (.35 + .65 * (1. - nv)); }
  vec3 c = tonla(dif + spe + ek); c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c)); C = vec4(c * alfa, alfa);
}`;
const B3_EDVS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; uniform vec4 K[3]; uniform mat4 PV; void main(){ vec4 p = vec4(aP, 1.); gl_Position = PV * vec4(dot(K[0], p), dot(K[1], p), dot(K[2], p), 1.); }`;
const B3_EKVS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
${B3_EKOSE}
uniform mat4 PV; out vec3 vU; out float vE; void main(){ vec4 p = vec4(aP, 1.); vU = vec3(aU, mod(floor(mal(3).w + .5), 128.)); vE = mal(2).w; gl_Position = PV * vec4(dot(K[0], p), dot(K[1], p), dot(K[2], p), 1.); }`;
const B3_EKFS = `#version 300 es
precision highp float; precision highp sampler2DArray; in vec3 vU; in float vE; uniform sampler2DArray tDizi; out vec4 C; void main(){ if (vU.z < 126.5 && texture(tDizi, vec3(vU.xy, floor(vU.z + .5))).a < vE) discard; C = vec4(1.); }`;
const B3_EAVS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; uniform vec4 K[3]; uniform mat4 LV; uniform vec3 uYon; uniform sampler2DShadow tGol; uniform vec2 uBoy, uSa; out float vR;
void main(){ vec4 p = vec4(aP, 1.); vec3 P = vec3(dot(K[0], p), dot(K[1], p), dot(K[2], p)), N = normalize(vec3(dot(K[0].xyz, aN), dot(K[1].xyz, aN), dot(K[2].xyz, aN))); float d = max(0., dot(N, uYon));
  vec4 q = LV * vec4(P + N * uSa.x, 1.); vec3 s = q.xyz * .5 + .5; s.z -= .004; vR = texture(tGol, s) * d * uSa.y;
  gl_Position = vec4((vec2(float(gl_VertexID & 255), float(gl_VertexID >> 8)) + .5) / uBoy * 2. - 1., 0., 1.); gl_PointSize = 1.; }`;

/* ---------- küçük matris takımı (sütun öncelikli) ---------- */
const b3Carp = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const b3Bir = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const b3Cap = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const b3Nok = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function b3Bak(g, h) { const z = b3Bir([g[0] - h[0], g[1] - h[1], g[2] - h[2]]), x = b3Bir(b3Cap(Math.abs(z[1]) > 0.99 ? [0, 0, 1] : [0, 1, 0], z)), y = b3Cap(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -b3Nok(x, g), -b3Nok(y, g), -b3Nok(z, g), 1]); }
const b3Pers = (aci, en, y, u) => { const f = 1 / Math.tan(aci / 2); return new Float32Array([f / en, 0, 0, 0, 0, f, 0, 0, 0, 0, (u + y) / (y - u), -1, 0, 0, (2 * u * y) / (y - u), 0]); };
const b3Orto = (g, y, u) => new Float32Array([1 / g, 0, 0, 0, 0, 1 / g, 0, 0, 0, 0, -2 / (u - y), 0, 0, 0, -(u + y) / (u - y), 1]);

/* bir bellekte yer dağıtımı: boş aralıklar listesi */
function b3Bosluk(n) { const L = [[0, n]]; return { al: (k) => { for (let i = 0; i < L.length; i++) if (L[i][1] >= k) { const b = L[i][0]; L[i][0] += k; L[i][1] -= k; if (!L[i][1]) L.splice(i, 1); return b; } return -1; }, ver: (b, k) => { let i = 0; while (i < L.length && L[i][0] < b) i++; L.splice(i, 0, [b, k]); if (i + 1 < L.length && b + k === L[i + 1][0]) { L[i][1] += L[i + 1][1]; L.splice(i + 1, 1); } if (i && L[i - 1][0] + L[i - 1][1] === L[i][0]) { L[i - 1][1] += L[i][1]; L.splice(i, 1); } } }; }

function b3Motor(tuval, ayar) {
  const gl = tuval.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const M = { gl, tuval, ayar: ayar || { gol: 2048, tap: 12, yay: 4.2 } }, kop = () => gl.isContextLost();
  /* gölgeleyiciler sırayla değil birlikte derlenir; sonucu ancak ilk kullanımda sorulur ki ekran takılmasın */
  const kos = gl.getExtension("KHR_parallel_shader_compile"), PR = {};
  const prog = (ad, v, f) => { const p = gl.createProgram(), H = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); return h; }); gl.linkProgram(p); return (PR[ad] = { p, H, u: null, ad }); };
  const bitir = (q) => { const { p, H } = q; if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !kop()) throw new Error("b3 gölgeleyici " + q.ad + ": " + (H.map((h) => gl.getShaderInfoLog(h)).join(" ") || gl.getProgramInfoLog(p)).slice(0, 400)); H.forEach((h) => gl.deleteShader(h)); q.H = null; q.u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace("[0]", ""); q.u[a] = gl.getUniformLocation(p, a); } gl.useProgram(p); for (const [a, b] of Object.entries(q.birim || {})) if (q.u[a]) gl.uniform1i(q.u[a], b); };
  const kul = (q) => { if (!q.u) bitir(q); else gl.useProgram(q.p); return q.u; };
  /* tDizi ayrı bir doku türüdür: kullanılmasa bile kendi birimi ilk çizimden önce atanır */
  const BE = { tDizi: 0, tGol: 1, tOzel: 2, tMal: 3, tKap: 4 }, BK = { tRenk: 0, tGol: 1, tNor: 2, tPuru: 3, tEk: 4, tKap: 5, tBoya: 6 };
  const ana = prog("kişi", B3_VS, B3_FS), gp = prog("kişi derinlik", B3_DVS, B3_DFS), kp = prog("kişi kapanma", B3_AVS, B3_AFS); ana.birim = BK; gp.birim = BK; kp.birim = BK;
  let ep, ek, edp, edk, ekp; M.mekan = () => { if (ep) return; ep = prog("eşya", B3_EVS, b3EFs(0)); edp = prog("eşya derinlik", B3_EDVS, B3_BFS); ekp = prog("eşya kapanma", B3_EAVS, B3_AFS); ek = prog("eşya kesik", B3_EVS, b3EFs(1)); edk = prog("eşya kesik derinlik", B3_EKVS, B3_EKFS); for (const q of [ep, edp, ekp, ek, edk]) q.birim = BE; };
  /* derleme bitene kadar ekranı dondurmadan bekler */
  M.derlendi = async () => { for (const q of Object.values(PR)) { if (q.u) continue; if (kos) for (let i = 0; i < 600 && !kop() && !gl.getProgramParameter(q.p, kos.COMPLETION_STATUS_KHR); i++) await new Promise((r) => setTimeout(r, 12)); if (kop()) return false; bitir(q); await new Promise((r) => setTimeout(r, 0)); } return !kop(); };
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic"); gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_color_buffer_half_float");
  const T2 = gl.TEXTURE_2D, TD = gl.TEXTURE_2D_ARRAY, FB = gl.FRAMEBUFFER, par = (h, L) => { for (const [k, v] of L) gl.texParameteri(h, k, v); }, NOK = [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]];
  const harita = (n) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T2, t); gl.texStorage2D(T2, 1, gl.DEPTH_COMPONENT16, n, n); par(T2, [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]); const f = gl.createFramebuffer(); gl.bindFramebuffer(FB, f); gl.framebufferTexture2D(FB, gl.DEPTH_ATTACHMENT, T2, t, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(FB, null); return { t, f, n }; };
  const haritaSil = (h) => { if (h) { gl.deleteTexture(h.t); gl.deleteFramebuffer(h.f); } };
  let golH = null, kapH = null; const golge = () => { const n = M.ayar.gol; if (!golH || golH.n !== n) { haritaSil(golH); golH = harita(n); } return golH; };
  const tekRenk = (r, g, b, a) => { const t = gl.createTexture(); gl.bindTexture(T2, t); gl.texImage2D(T2, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([r, g, b, a])); par(T2, NOK); return t; };
  const beyaz = (M.beyaz = tekRenk(255, 255, 255, 255)), duz = (M.duz = tekRenk(128, 128, 255, 255));

  /* ---------- dokular ---------- */
  const boyut = new Map(); M.dokuB = 0; const yaz = (t, n) => { M.dokuB += n - (boyut.get(t) || 0); if (n) boyut.set(t, n); else boyut.delete(t); };
  M.dokuBoy = (t) => boyut.get(t) || 0;
  M.doku = (res, o) => { o = o || {}; const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T2, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, o.carp ? 1 : 0); gl.texImage2D(T2, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, res); gl.generateMipmap(T2); const w = o.tekrar ? gl.REPEAT : gl.CLAMP_TO_EDGE; par(T2, [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, w], [gl.TEXTURE_WRAP_T, o.tekrar === 2 ? gl.CLAMP_TO_EDGE : w]]); if (aniso) gl.texParameterf(T2, aniso.TEXTURE_MAX_ANISOTROPY_EXT, M.ayar.aniso || 8); yaz(t, Math.round((res.width * res.height * 16) / 3)); return t; };
  M.silDoku = (t) => { if (t) { yaz(t, 0); gl.deleteTexture(t); } };
  /* küçük döşeme dokularının hepsi tek dizide durur: aralarında geçiş, dokuyu değiştirmeden olur */
  const KN = 256, KS = Math.log2(KN) + 1; let dz = null; const kat = new Map(); M.katKul = new Set();
  const diziYap = (n) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(TD, t); gl.texStorage3D(TD, KS, gl.RGBA8, KN, KN, n); par(TD, [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]); if (aniso) gl.texParameterf(TD, aniso.TEXTURE_MAX_ANISOTROPY_EXT, M.ayar.aniso || 8); if (dz) { const f = gl.createFramebuffer(); gl.bindFramebuffer(FB, f); for (const i of kat.values()) { gl.framebufferTextureLayer(FB, gl.COLOR_ATTACHMENT0, dz.t, 0, i); gl.copyTexSubImage3D(TD, 0, 0, 0, i, 0, 0, KN, KN); } gl.bindFramebuffer(FB, null); gl.deleteFramebuffer(f); gl.deleteTexture(dz.t); } dz = { t, n, kir: 1 }; };
  M.katman = (ad, uret) => { M.katKul.add(ad); let i = kat.get(ad); if (i != null) return i; if (!dz) diziYap(12); for (i = 0; i < dz.n; i++) if (![...kat.values()].includes(i)) break; if (i >= dz.n) { const e = [...kat].find(([k]) => !M.katKul.has(k)); if (e) { i = e[1]; kat.delete(e[0]); } else diziYap(Math.min(120, dz.n + 8)); } const r = uret(KN); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(TD, dz.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0); gl.texSubImage3D(TD, 0, 0, 0, i, KN, KN, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(r.data.buffer)); dz.kir = 1; kat.set(ad, i); return i; };

  M.katBirak = (re) => { for (const k of [...kat.keys()]) if (re.test(k)) { kat.delete(k); M.katKul.delete(k); } };

  /* ---------- malzeme tablosu: her malzeme 4 noktalık bir satır ---------- */
  const TURNO = { kumas: 3, deri: 4, cam: 6, metal: 7, isikli: 11, tul: 12 }, MW = 512, MH_ = 32, malV = new Float32Array(MW * MH_ * 4), malO = new Map(); let malT = null, malN = 0, malK = [1e9, -1];
  M.malSatir = (L) => { const V = []; for (const x of L) { const s = [...(x.renk || [1, 1, 1]).slice(0, 3), x.tul ? 12 : TURNO[x.tur], x.puruz == null ? 0.6 : x.puruz, x.boya || 0, x.det != null ? x.ayr || 0 : 0, x.ayrG || 0, x.tur === "cam" ? x.renk[3] : x.parlak || 1, x.yumusak == null ? 1 : x.yumusak, x.yansi == null ? 1 : x.yansi, x.tul || x.kes || 0, ...(x.renk2 || [1, 1, 1]).slice(0, 3), (x.kat == null ? 127 : x.kat) + 128 * (x.det || 0) + (x.sabit ? 16384 : 0)]; V.push(...s); }
    const k = V.map((v) => +v.toFixed(4)).join(), e = malO.get(k); if (e != null) return e; const b = malN; if ((b + L.length) * 4 > MW * MH_) return 0; malV.set(V, b * 16); malN += L.length; malO.set(k, b); malK = [Math.min(malK[0], b), Math.max(malK[1], malN)]; return b; };
  M.malTemiz = () => { malO.clear(); malN = 0; };
  /* satırın rengini ve parlaklığını yerinde değiştirir: sahne ışıkları her karede böyle yanar söner */
  M.malRenk = (b, r, p) => { const i = b * 16; malV[i] = r[0]; malV[i + 1] = r[1]; malV[i + 2] = r[2]; malV[i + 8] = p; malK = [Math.min(malK[0], b), Math.max(malK[1], b + 1)]; };
  const malBagla = () => { gl.activeTexture(gl.TEXTURE3); if (!malT) { malT = gl.createTexture(); gl.bindTexture(T2, malT); gl.texStorage2D(T2, 1, gl.RGBA32F, MW, MH_); par(T2, NOK); } else gl.bindTexture(T2, malT); if (malK[1] >= 0) { const a = Math.floor((malK[0] * 4) / MW), b = Math.min(MH_, Math.ceil((malK[1] * 4) / MW)); gl.texSubImage2D(T2, 0, 0, a, MW, b - a, gl.RGBA, gl.FLOAT, malV.subarray(a * MW * 4, b * MW * 4)); malK = [1e9, -1]; } };
  const diziBagla = () => { if (!dz) diziYap(1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(TD, dz.t); if (dz.kir) { gl.generateMipmap(TD); dz.kir = 0; } };

  /* ---------- eşya ağları: çok sayıda küçük parça birkaç ortak sayfada durur ---------- */
  const SV = 32768, SI = 147456, BY = 28; let SY = []; M.sayfaSay = () => SY.length;
  const sayfa = (v, i) => { const y = { V: b3Bosluk(v), I: b3Bosluk(i), n: 0, h: Math.ceil(v / 256), kap: null }; y.vao = gl.createVertexArray(); y.vb = gl.createBuffer(); y.ib = gl.createBuffer(); gl.bindVertexArray(y.vao); gl.bindBuffer(gl.ARRAY_BUFFER, y.vb); gl.bufferData(gl.ARRAY_BUFFER, v * BY, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, BY, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.SHORT, true, BY, 12); gl.enableVertexAttribArray(3); gl.vertexAttribIPointer(3, 1, gl.UNSIGNED_SHORT, BY, 18); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, BY, 20); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, y.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i * 2, gl.STATIC_DRAW); gl.bindVertexArray(null); SY.push(y); return y; };
  /* v: { p, n, u: diziler, m: köşe başına parça içi malzeme sırası, i: üçgenler } */
  M.esyaAg = (v) => { const kn = v.p.length / 3, n = v.i.length; let y = null, b = -1, s = -1; for (const q of SY) { b = q.V.al(kn); if (b < 0) continue; s = q.I.al(n); if (s < 0) { q.V.ver(b, kn); continue; } y = q; break; } if (!y) { y = sayfa(Math.max(SV, Math.min(65536, Math.ceil(kn / 256) * 256)), Math.max(SI, n)); b = y.V.al(kn); s = y.I.al(n); }
    const A = new ArrayBuffer(kn * BY), F = new Float32Array(A), H = new Int16Array(A), U = new Uint16Array(A), { p, n: N, u, m } = v; for (let i = 0, f = 0, h = 6; i < kn; i++, f += 7, h += 14) { const j = i * 3; F[f] = p[j]; F[f + 1] = p[j + 1]; F[f + 2] = p[j + 2]; H[h] = Math.round(N[j] * 32767); H[h + 1] = Math.round(N[j + 1] * 32767); H[h + 2] = Math.round(N[j + 2] * 32767); U[h + 3] = m[i]; F[f + 5] = u[i * 2]; F[f + 6] = u[i * 2 + 1]; }
    const I = new Uint16Array(n); for (let i = 0; i < n; i++) I[i] = v.i[i] + b; gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, y.vb); gl.bufferSubData(gl.ARRAY_BUFFER, b * BY, F); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, y.ib); gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, s * 2, I); y.n++; return { sy: y, bas: b, kn, ilk: s, n, kv: 0 }; };
  const sayfaSil = (y) => { gl.deleteVertexArray(y.vao); gl.deleteBuffer(y.vb); gl.deleteBuffer(y.ib); if (y.kap) haritaSil(y.kap); SY = SY.filter((q) => q !== y); };

  /* ---------- insan ağları: { p, n, u, bi, bw, d1..d5 }, idx ; bütün köşe bilgisi tek bellekte ---------- */
  const kisa4 = (d, n) => { const o = new Int16Array(n * 4); for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) o[i * 4 + e] = Math.max(-1, Math.min(1, d[i * 3 + e])) * 32767; return o; }, sigar = (d) => { for (let i = 0; i < d.length; i++) if (d[i] > 1 || d[i] < -1) return false; return true; };
  const dizin = (a, idx) => { a.n = idx.length; a.tip = idx instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT; const e = gl.createBuffer(); a.b.push(e); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null); return a; };
  const nitelik = (a) => { gl.bindBuffer(gl.ARRAY_BUFFER, a.vb); for (const [i, n, t, tam, norm, o] of a.L) { gl.enableVertexAttribArray(i); if (tam) gl.vertexAttribIPointer(i, n, t, 0, o); else gl.vertexAttribPointer(i, n, t, norm, 0, o); } };
  M.ag = (v) => { const kn = v.p.length / 3; if (!v.bi) { const w = new Uint8Array(kn * 4); for (let i = 0; i < kn; i++) w[i * 4] = 255; v = { ...v, bi: new Uint8Array(kn * 4), bw: w }; }
    const a = { vao: gl.createVertexArray(), vb: gl.createBuffer(), kn, L: [], kv: 0, yn: v.n.length }, P = []; a.b = [a.vb]; let o = 0; const kt = (i, d, n, t, tam, norm) => { a.L.push([i, n, t, tam, norm, o]); P.push([o, d]); o += Math.ceil(d.byteLength / 4) * 4; }; kt(0, v.p, 3, gl.FLOAT); a.nO = o; kt(1, kisa4(v.n, kn), 4, gl.SHORT, 0, true); kt(2, v.u, 2, gl.FLOAT); kt(3, v.bi, 4, gl.UNSIGNED_BYTE, 1); kt(4, v.bw, 4, gl.UNSIGNED_BYTE, 0, true); a.d = [v.d1, v.d2, v.d3, v.d4, v.d5].map((d, i) => { if (!d) return false; if (sigar(d)) kt(5 + i, kisa4(d, kn), 4, gl.SHORT, 0, true); else kt(5 + i, d, 3, gl.FLOAT); return true; });
    gl.bindVertexArray(a.vao); gl.bindBuffer(gl.ARRAY_BUFFER, a.vb); gl.bufferData(gl.ARRAY_BUFFER, o, gl.STATIC_DRAW); for (const [k, d] of P) gl.bufferSubData(gl.ARRAY_BUFFER, k, d); nitelik(a); return dizin(a, v.idx); };
  /* aynı köşelerin yalnız bir bölümü: köşeler ikinci kez yüklenmez */
  M.agOrtak = (ana_, idx) => { const a = { vao: gl.createVertexArray(), vb: ana_.vb, kn: ana_.kn, L: ana_.L, d: ana_.d, ana: ana_, b: [] }; gl.bindVertexArray(a.vao); nitelik(a); return dizin(a, idx); };
  /* yalnız konum ve yön değişti: köşe sayısı aynı kalır */
  M.tazele = (a, p, n) => { gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, a.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, p); gl.bufferSubData(gl.ARRAY_BUFFER, a.nO, kisa4(n, a.kn)); };
  M.silAg = (a) => { if (!a || a.silik) return; a.silik = 1; if (a.sy) { const y = a.sy; y.V.ver(a.bas, a.kn); y.I.ver(a.ilk, a.n); if (--y.n < 1) sayfaSil(y); return; } gl.deleteVertexArray(a.vao); a.b.forEach((b) => gl.deleteBuffer(b)); if (a.ks) { a.ks.B.ver(a.ky, a.kh); a.ks.n--; a.ks = null; } };
  const bagla = (a) => { gl.bindVertexArray(a.vao); for (let i = 0; i < 5; i++) if (!a.d[i]) gl.vertexAttrib4f(5 + i, 0, 0, 0, 0); };

  /* ---------- gölge ve çevre kapanması ---------- */
  const isikMat = (yon, m, g) => b3Carp(b3Orto(g, 0, g * 4), b3Bak([m[0] + yon[0] * g * 2, m[1] + yon[1] * g * 2, m[2] + yon[2] * g * 2], m));
  /* gruplar: [{ parca, kemik (60 kemik) ya da mat (tek kemik, 12 sayı), d: [göz, gülüş, konuşma, üzgün, kızgın], gizli }] */
  const grupYaz = (u, g, K) => { gl.uniform4fv(u.K, K); const d = g.d || [0, 0]; gl.uniform2f(u.uD, d[0] || 0, d[1] || 0); gl.uniform3f(u.uD3, d[2] || 0, d[3] || 0, d[4] || 0); };
  const derinlik = (H, LV, GR, suz, gen) => {
    gl.bindFramebuffer(FB, H.f); gl.viewport(0, 0, H.n, H.n); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); const E = [], P = []; let kes = 0;
    for (const g of GR) { if (g.gizli || g.golsuz) continue; if (gen && g.mer && g.yar) { const m = g.mer, r = 1 + g.yar / gen; if (Math.abs(LV[0] * m[0] + LV[4] * m[1] + LV[8] * m[2] + LV[12]) > r || Math.abs(LV[1] * m[0] + LV[5] * m[1] + LV[9] * m[2] + LV[13]) > r) continue; } const q = [g, g.mat || g.kemik]; let e = 0, p = 0; for (const x of g.parca) if (!x.golsuz) { if (x.tur === "toplu") { e = 1; if (x.kesik) kes = 1; } else p = 1; } if (e) E.push(q); if (p) P.push(q); }
    for (const k of E.length ? (kes ? [0, 1] : [0]) : []) { const u = kul(k ? edk : edp); gl.uniformMatrix4fv(u.PV, false, LV); if (k) { diziBagla(); malBagla(); } let sy = null, sg = null; for (const [g, K] of E) for (const x of g.parca) { if (x.tur !== "toplu" || x.golsuz || (x.kesik ? 1 : 0) !== k) continue; if (sg !== g) { gl.uniform4fv(u.K, K); sg = g; } if (x.ag.sy !== sy) { sy = x.ag.sy; gl.bindVertexArray(sy.vao); } if (k) gl.uniform1i(u.uMal, x.mal); gl.drawElements(gl.TRIANGLES, x.ag.n, gl.UNSIGNED_SHORT, x.ag.ilk * 2); } }
    if (P.length) { const u = kul(gp); gl.uniformMatrix4fv(u.PV, false, LV); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T2, beyaz); for (const [g, K] of P) { grupYaz(u, g, K); for (const x of g.parca) { if (x.tur === "toplu" || x.golsuz || (suz && !suz(x))) continue; bagla(x.ag); const al = x.tur === "sac" || x.kesik; gl.uniform3f(u.uSa, x.tur === "sac" ? 1 : 0, al ? 1 : 0, x.esik || 0.5); if (al) gl.bindTexture(T2, x.renkD || beyaz); gl.drawElements(gl.TRIANGLES, x.ag.n, x.ag.tip, 0); } } }
  };
  /* sonuçların yazıldığı yüzeyler: kişilerinki ortak 512 enli sayfalarda satır satır, eşyalarınki köşe sırasıyla sayfanın kendi dokusunda */
  const kapYuz = (w, h) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T2, t); gl.texStorage2D(T2, 1, gl.R16F, w, h); par(T2, NOK); const f = gl.createFramebuffer(); gl.bindFramebuffer(FB, f); gl.framebufferTexture2D(FB, gl.COLOR_ATTACHMENT0, T2, t, 0); const ok = gl.checkFramebufferStatus(FB) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(FB, null); if (ok) return { t, f, w, h }; gl.deleteTexture(t); gl.deleteFramebuffer(f); return null; };
  let KA = [], kapYok = false;
  const kapBas = (alan) => {
    if (kapYok || kop()) return null; if (!kapH) kapH = harita(512); const Y = new Map(), S = new Map(), hed = (f, w, h) => { let q = Y.get(f); if (!q) Y.set(f, (q = { f, w, h, L: [] })); return q; };
    for (const g of alan) for (const x of g.parca) { const a = x.ag.ana || x.ag; if (x.ag.ana) continue; S.set(a, (S.get(a) || 0) + 1); } const K = new Map(); for (const g of alan) K.set(g, g.mat || g.kemik);
    for (const [a] of S) { if (a.sy) { if (!a.sy.kap && !(a.sy.kap = kapYuz(256, a.sy.h))) { kapYok = true; return null; } } else if (!a.ks) { a.kh = Math.ceil(a.kn / 512); let y = null; for (const q of KA) { a.ky = q.B.al(a.kh); if (a.ky >= 0) { y = q; break; } } if (!y) { const q = kapYuz(512, 512); if (!q) { kapYok = true; return null; } y = { ...q, B: b3Bosluk(512), n: 0 }; KA.push(y); a.ky = y.B.al(a.kh); } y.n++; a.ks = y; } a.kv = 0; }
    for (const g of alan) for (const x of g.parca) { const a = x.ag; if (a.ana) continue; const h = a.sy ? hed(a.sy.kap.f, 256, a.sy.h) : hed(a.ks.f, 512, a.ks.h); h.L.push([a, K.get(g), 0.0625 / S.get(a)]); }
    const c = { S, Y: [...Y.values()] }; kapNok(c, [0, 1, 0], b3Kim4, 0, 0); return c;
  };
  const b3Kim4 = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const kapNok = (c, y, LV, sap, dolu) => { gl.disable(gl.DEPTH_TEST); if (dolu) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); } else gl.disable(gl.BLEND); for (const h of c.Y) { gl.bindFramebuffer(FB, h.f); gl.viewport(0, 0, h.w, h.h); const es = !!h.L[0][0].sy, u = kul(es ? ekp : kp); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(T2, kapH.t); gl.uniformMatrix4fv(u.LV, false, LV); gl.uniform3fv(u.uYon, y); gl.uniform2f(u.uBoy, h.w, h.h); let sk = null, sy = null; for (const [a, K, w] of h.L) { if (K !== sk) { gl.uniform4fv(u.K, K); sk = K; } gl.uniform2f(u.uSa, sap, dolu ? w : 0); if (es) { if (sy !== a.sy) { sy = a.sy; gl.bindVertexArray(sy.vao); } gl.drawArrays(gl.POINTS, a.bas, a.kn); } else { bagla(a); gl.uniform1i(u.uKy, a.ky); gl.drawArrays(gl.POINTS, 0, a.kn); } } } gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.bindFramebuffer(FB, null); };
  const kapSuz = (x) => x.tur !== "kas" && x.tur !== "cam";
  const kapYon = (c, i, N, veren, merkez, g, sap) => { if (!kapH) kapH = harita(512); const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963, Y = [Math.cos(a) * r, y, Math.sin(a) * r], LV = isikMat(Y, merkez, g); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); derinlik(kapH, LV, veren, kapSuz, g); kapNok(c, Y, LV, sap, 48 / N); };
  const kapSon = (c) => { for (const [a] of c.S) if (!a.silik) a.kv = 1; };
  M.kapanma = (P, kem, merkez, g, N = 48) => { const G = [{ parca: P, kemik: kem }]; return M.kapanmaG(G, G, merkez, g, N); };
  /* alan: sonucu alacak gruplar, veren: ışığı kesen gruplar */
  M.kapanmaG = (alan, veren, merkez, g, N = 48, sap = 0.03) => { const c = kapBas(alan); if (!c) return false; for (let i = 0; i < N; i++) kapYon(c, i, N, veren, merkez, g, sap); kapSon(c); return true; };
  /* ekran kartı elindeki işi bitirene kadar bekler (iş yığılırsa telefon görüntüyü bırakıyor) */
  M.nefes = () => new Promise((ok) => { if (kop()) return ok(false); const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t0 = performance.now(); gl.flush(); const bak = () => { if (kop() || !s) return ok(false); if (gl.clientWaitSync(s, 0, 0) === gl.TIMEOUT_EXPIRED && performance.now() - t0 < 4000) setTimeout(bak, 3); else { gl.deleteSync(s); ok(true); } }; setTimeout(bak, 0); });
  /* aynı iş, küçük parçalarla: her parçadan sonra ekran kartı beklenir ; sur() yanlış dönerse bırakılır */
  M.kapanmaS = async (alan, veren, merkez, g, N, sap, sur) => { const c = kapBas(alan); if (!c) return false; let p = 4, k = 0; for (let i = 0; i < N; i++) { kapYon(c, i, N, veren, merkez, g, sap); if (++k >= p || i === N - 1) { const t = performance.now(); if (!(await M.nefes()) || !sur()) return false; const ms = performance.now() - t; p = ms > 45 ? Math.max(3, p >> 1) : ms < 16 ? Math.min(12, p + 2) : p; k = 0; } } kapSon(c); return true; };

  /* ---------- çizim ---------- */
  const TUR = { ten: 0, goz: 1, sac: 2, kumas: 3, deri: 4, kas: 5, cam: 6, metal: 7, kornea: 8, tuy: 9, zemin: 10, isikli: 11 }, mv = new Float32Array(36);
  M.cizim = 0;
  /* s: { parca: [...], kemik, d:[göz kapama, gülüş], goz:[x,y,z], hedef, aci, isik, ir, ton, ark, poz, merkez, gen, fbo } */
  M.ciz = (s) => {
    const GR = (s.grup || [{ parca: s.parca, kemik: s.kemik, d: s.d }]).filter((g) => !g.gizli), W = s.fbo ? s.fbo.n : tuval.width, H = s.fbo ? s.fbo.m : tuval.height, isik = b3Bir(s.isik || [0.55, 0.62, 0.72]), LV = isikMat(isik, s.merkez, s.gen), gh = golge(), tap = M.ayar.tap;
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthFunc(gl.LEQUAL); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); derinlik(gh, LV, GR, null, s.gen); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(FB, s.fbo ? s.fbo.f : null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const PR = b3Pers(s.aci, s.oran || W / H, s.yakin || 2, s.uzak || 200); /* kes: karenin yalnız bir bölgesi çizilir [sol, alt, sağ, üst], -1..1 */ if (s.kes) { const [x0, y0, x1, y1] = s.kes; PR[0] *= 2 / (x1 - x0); PR[5] *= 2 / (y1 - y0); PR[8] = (x1 + x0) / (x1 - x0); PR[9] = (y1 + y0) / (y1 - y0); } const PV = b3Carp(PR, b3Bak(s.goz, s.hedef)), LM = s.lamba || [], lam = new Float32Array(16); LM.slice(0, 4).forEach((q, i) => lam.set(q.slice(0, 4), i * 4));
    const genel = (q) => { const u = kul(q); gl.uniformMatrix4fv(u.PV, false, PV); gl.uniformMatrix4fv(u.LV, false, LV); gl.uniform3fv(u.uGoz, s.goz); gl.uniform1i(u.uLamN, Math.min(4, LM.length)); if (LM.length) gl.uniform4fv(u.uLam, lam); gl.uniform3fv(u.uLamR, s.lambaR || [0, 0, 0]); gl.uniform1f(u.uSapma, s.sapma || 1); gl.uniform3fv(u.uIsik, isik); gl.uniform3fv(u.uIR, s.ir || [2.75, 2.5, 2.28]); gl.uniform3fv(u.uTon, s.ton || [1, 1, 1]); gl.uniform4fv(u.uArk, s.ark || [1, 1.1, 1.3, 1.6]); gl.uniform1f(u.uPoz, s.poz || 0.42); gl.uniform1i(u.uTap, tap); gl.uniform1f(u.uYay, M.ayar.yay); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(T2, gh.t); return u; };
    let say = 0, topluVar = 0, kesVar = 0, camVar = 0; for (const g of GR) for (const x of g.parca) if (x.tur === "toplu") { topluVar = 1; if (x.kesik) kesVar = 1; if (x.saydam) camVar = 1; }
    /* eşyalar: kip 0 düz, 1 delikli (yaprak), 2 saydam (cam, tül) */
    const esya = (kip) => { const u = genel(kip === 1 ? ek : ep); diziBagla(); malBagla(); let sy = null, sg = null, so, sm = -1, sk = -1; for (const g of GR) for (const x of g.parca) { if (x.tur !== "toplu" || x.gizli || (x.saydam ? 2 : x.kesik ? 1 : 0) !== kip) continue; const a = x.ag; if (sg !== g) { gl.uniform4fv(u.K, g.mat || g.kemik); sg = g; } if (sy !== a.sy) { sy = a.sy; gl.bindVertexArray(sy.vao); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(T2, sy.kap ? sy.kap.t : beyaz); } if (sk !== a.kv) gl.uniform1f(u.uKapVar, (sk = a.kv)); if (sm !== x.mal) gl.uniform1i(u.uMal, (sm = x.mal)); const oz = x.renkD || null; if (so !== oz) { so = oz; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(T2, oz || beyaz); gl.uniform1f(u.uOzel, oz ? 1 : 0); } gl.drawElements(gl.TRIANGLES, a.n, gl.UNSIGNED_SHORT, a.ilk * 2); say++; } };
    /* insanlar: bütün malzeme sayıları tek seferde gönderilir, değişmeyen doku yeniden bağlanmaz */
    const saydam = (x) => x.tul > 0 || x.tur === "zemin" || x.tur === "kas" || x.tur === "cam" || x.tur === "kornea"; let ku = null, bg = []; const tex = (i, t) => { if (bg[i] !== t) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(T2, t); bg[i] = t; } };
    const tek = (x) => { const u = ku, a = x.ag.ana || x.ag; bagla(x.ag); tex(0, x.renkD || beyaz); tex(2, x.norD || duz); tex(3, x.puruD || duz); tex(4, x.ekD || beyaz); if (x.boyaD) tex(6, x.boyaD); tex(5, a.kv ? a.ks.t : beyaz); const r = x.renk, z = x.renk2, y = x.yuz, d = x.des; mv[0] = r ? r[0] : 1; mv[1] = r ? r[1] : 1; mv[2] = r ? r[2] : 1; mv[3] = r ? r[3] : 1; mv[4] = z ? z[0] : 1; mv[5] = z ? z[1] : 1; mv[6] = z ? z[2] : 1; mv[7] = z ? z[3] : 0; mv[8] = x.norD && x.tur !== "ten" ? x.nor || 1 : 0; mv[9] = x.puruz == null ? 0.6 : x.puruz; mv[10] = x.boya || 0; mv[11] = x.puruD ? x.ayr || 0 : 0; mv[12] = x.parlak || 1; mv[13] = x.esik || 0.5; mv[14] = x.ayrG || 0; mv[15] = x.kes || 0; mv[16] = x.yumusak == null ? 1 : x.yumusak; mv[17] = x.yansi == null ? 1 : x.yansi; mv[18] = x.kiv || 0; mv[19] = x.tul || 0; for (let i = 0; i < 4; i++) { mv[20 + i] = y ? y[i] : 0; mv[24 + i] = d ? d[i] : i > 1 ? 1 : 0; } mv[28] = TUR[x.tur]; mv[29] = x.desM || 0; mv[30] = a.kv ? 1 : 0; mv[31] = a.ky || 0; mv[32] = x.tur === "sac" ? 1 : 0; mv[33] = x.susP || 0; mv[34] = x.susS || 0; gl.uniform4fv(u.uM, mv); say++;
      if (x.tur === "tuy") { gl.uniform3fv(u.uCek, x.cek || [0, 0, 0]); const n = Math.max(4, Math.round(x.kat * (s.tuyK || 1))); for (let i = 1; i <= n; i++) { gl.uniform2f(u.uKat2, (x.boy * i) / n, i / n); gl.drawElements(gl.TRIANGLES, x.ag.n, x.ag.tip, 0); } gl.uniform3f(u.uCek, 0, 0, 0); gl.uniform2f(u.uKat2, 0, 0); return; } gl.drawElements(gl.TRIANGLES, x.ag.n, x.ag.tip, 0); };
    const hep = (f) => { for (const g of GR) { let y = 0; for (const x of g.parca) if (x.tur !== "toplu" && !x.gizli && f(x)) { if (!y) { grupYaz(ku, g, g.mat || g.kemik); y = 1; } tek(x); } } }, kisi = () => { ku = genel(ana); bg = []; gl.uniform2f(ku.uKat2, 0, 0); gl.uniform3f(ku.uCek, 0, 0, 0); };
    const insanVar = GR.some((g) => g.parca.some((x) => x.tur !== "toplu")); if (insanVar) { kisi(); hep((x) => x.tur !== "sac" && !saydam(x)); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); /* yarım kalan kenar pikseli arkasındaki saçla karışsın, sayfanın zemini görünmesin */ gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); hep((x) => x.tur === "sac"); gl.disable(gl.BLEND); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); }
    if (topluVar) { esya(0); if (kesVar) esya(1); } gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); if (camVar) esya(2); if (insanVar) { kisi(); hep(saydam); } gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null); M.cizim = say;
  };
  /* ekrana değil resme çizim: portreler, ürün resimleri ve sahne kareleri (n: en, m: boy). Ekran kartı bitirince okunur, oyun beklemez → ImageData */
  let RF = null; const resimYuz = (n, m) => { if (RF && RF.n === n && RF.m === m) return RF; M.resimSil(1); const rb = (o, f) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); if (o) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), f, n, m); else gl.renderbufferStorage(gl.RENDERBUFFER, f, n, m); return r; }, c = rb(1, gl.RGBA8), d = rb(1, gl.DEPTH_COMPONENT16), e = rb(0, gl.RGBA8), f = gl.createFramebuffer(), g = gl.createFramebuffer(); gl.bindFramebuffer(FB, f); gl.framebufferRenderbuffer(FB, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); gl.framebufferRenderbuffer(FB, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); gl.bindFramebuffer(FB, g); gl.framebufferRenderbuffer(FB, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, e); gl.bindFramebuffer(FB, null); return (RF = { n, m, f, g, R: [c, d, e] }); };
  let okuV = null; M.resimSil = (boy) => { if (!boy) okuV = null; if (!RF) return; RF.R.forEach((r) => gl.deleteRenderbuffer(r)); gl.deleteFramebuffer(RF.f); gl.deleteFramebuffer(RF.g); RF = null; };
  M.resim = async (s, n, m = n) => { const F = resimYuz(n, m); M.ciz({ ...s, fbo: F }); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, F.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.g); gl.blitFramebuffer(0, 0, n, m, 0, 0, n, m, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(FB, F.g); const b = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.bufferData(gl.PIXEL_PACK_BUFFER, n * m * 4, gl.STREAM_READ); gl.readPixels(0, 0, n, m, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindFramebuffer(FB, null); if (!(await M.nefes())) return null; /* okuma alanı her resimde yeniden ayrılmaz */ const V = okuV && okuV.length >= n * m * 4 ? okuV.subarray(0, n * m * 4) : (okuV = new Uint8Array(n * m * 4)); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, V); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.deleteBuffer(b); if (kop()) return null;
    const O = new ImageData(n, m), D = O.data; for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, j = ((m - 1 - y) * n + x) * 4, a = V[j + 3]; if (!a) continue; const k = 255 / a; D[i] = V[j] * k; D[i + 1] = V[j + 1] * k; D[i + 2] = V[j + 2] * k; D[i + 3] = a; } return O; };
  M.boyut = (w, h) => { if (tuval.width !== w) tuval.width = w; if (tuval.height !== h) tuval.height = h; };
  /* kullanılmayan ara yüzeyleri bırakır */
  M.hafifle = () => { M.resimSil(); haritaSil(kapH); kapH = null; KA = KA.filter((y) => y.n > 0 || (gl.deleteTexture(y.t), gl.deleteFramebuffer(y.f), false)); };
  return M;
}
