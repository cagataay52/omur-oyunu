"use strict";
/* Gerçek zamanlı insan çizimi (WebGL2). Dışarıdan kütüphane kullanmaz.
   Işık: yumuşak kutu ışıklı stüdyo, gölge haritası, köşe başına çevre kapanması; cilt, göz, saç ve kumaş ayrı gölgelenir.
   b3Motor(tuval) → { ag(veri), doku(resim, o), sil(x), kapanma(parcalar, kemik), ciz(sahne), boyut(w, h) } ; WebGL2 yoksa null. */

const B3_KEMIK = 60;
const B3_VS = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU;
layout(location=3) in uvec4 aBi; layout(location=4) in vec4 aBw; layout(location=5) in vec3 aD1; layout(location=6) in vec3 aD2; layout(location=7) in vec3 aD3; layout(location=8) in vec3 aD4; layout(location=9) in vec3 aD5;
uniform vec4 K[${B3_KEMIK * 3}]; uniform mat4 PV; uniform mat4 LV; uniform vec2 uD; uniform vec3 uD3; uniform float uKab; uniform vec3 uCek;
uniform sampler2D tKap; uniform float uKapVar;
out vec3 vP; out vec3 vN; out vec3 vT; uniform float uSac; out vec2 vU; out vec4 vL; out vec4 vK;
void main(){
  vec4 p = vec4(aP + (uSac > .5 ? vec3(0.) : aD1 * uD.x + aD2 * uD.y + aD3 * uD3.x + aD4 * uD3.y + aD5 * uD3.z) + aN * uKab + uCek * uKab, 1.); vec3 n = aN; vec4 r0 = vec4(0.), r1 = r0, r2 = r0;
  for (int i = 0; i < 4; i++) { int b = int(aBi[i]) * 3; float w = aBw[i]; r0 += K[b] * w; r1 += K[b+1] * w; r2 += K[b+2] * w; }
  vP = vec3(dot(r0, p), dot(r1, p), dot(r2, p)); vN = vec3(dot(r0.xyz, n), dot(r1.xyz, n), dot(r2.xyz, n)); vT = uSac > .5 ? vec3(dot(r0.xyz, aD1), dot(r1.xyz, aD1), dot(r2.xyz, aD1)) : vec3(0.); vU = aU;
  vL = LV * vec4(vP, 1.); ivec2 t = ivec2(gl_VertexID & 511, gl_VertexID >> 9);
  vK = uKapVar > .5 ? texelFetch(tKap, t, 0) : vec4(0., 0., 0., 1.);
  gl_Position = PV * vec4(vP, 1.);
}`;
const B3_FS = `#version 300 es
precision highp float; precision highp sampler2DShadow; precision highp sampler2D;
in vec3 vP; in vec3 vN; in vec3 vT; in vec2 vU; in vec4 vL; in vec4 vK; out vec4 C;
uniform int uTur; /* 0 cilt 1 göz 2 saç 3 kumaş 4 deri 5 kirpik/kaş 6 cam 7 metal 8 kornea 9 tüy 10 gölge 11 ışıklı */
uniform sampler2D tRenk, tNor, tPuru, tEk; uniform sampler2DShadow tGol;
uniform vec4 uRenk, uRenk2; uniform vec4 uA; /* normal gücü, pürüz, doku karışımı, ayrıntı ölçeği */
uniform vec4 uB; /* tür başına ek ayarlar */ uniform vec4 uC; uniform vec4 uYuz, uDes; uniform float uDesM, uKat; uniform vec3 uGoz, uIsik, uIR, uTon; uniform float uGolge, uPoz;
uniform vec4 uArk; /* yan/arka ışık rengi ve gücü */
uniform vec4 uLam[4]; uniform vec3 uLamR; uniform int uLamN; uniform float uSapma; /* odadaki lambalar: konum ve erim */
vec3 lamba(vec3 n){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { if (i >= uLamN) break; vec3 d = uLam[i].xyz - vP; float r = length(d), w = uLam[i].w; c += (max(0., dot(n, d / max(r, .01))) * .85 + .15) / (1. + r * r / (w * w)); } return c * uLamR; }
const float PI = 3.14159265;
vec3 sr(vec3 c){ return c * (c * (c * .305306011 + .682171111) + .012522878); }
float gol(vec3 n){ if (uGolge < .5) return 1.; vec3 q = vL.xyz * .5 + .5; if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 1.;
  float b = (.0016 + .0035 * (1. - clamp(dot(n, uIsik), 0., 1.))) * uSapma; q.z -= b; float s = 0.; float a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832; vec2 e = vec2(1.) / vec2(textureSize(tGol, 0));
  for (int i = 0; i < 12; i++) { float f = float(i), r = sqrt((f + .5) / 12.) * 4.2, t = f * 2.39996 + a; s += texture(tGol, vec3(q.xy + vec2(cos(t), sin(t)) * r * e, q.z)); } return s / 12.; }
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
  vec3 N = normalize(vN), Vv = normalize(uGoz - vP), G = N; if (!gl_FrontFacing) { N = -N; G = N; }
  vec4 t = texture(tRenk, vU); float alfa = t.a * uRenk.a; vec3 renk; float r = uA.y, f0 = .04, ao = vK.w; vec3 ek = vec3(0.);
  vec2 kucuk = vU * uA.w;
  if (uTur == 0) {
    renk = sr(t.rgb) * uRenk.rgb; float L = dot(t.rgb, vec3(.3,.59,.11));
    if (uYuz.z > 0.) { vec2 q = (vU - uYuz.xy) / uYuz.zw; if (q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1.) { vec4 y = texture(tEk, vec2(q.x, q.y)); if (uC.z > 0.) y.rgb = mix(y.rgb, textureLod(tEk, q, 4.6).rgb, uC.z); vec2 k = smoothstep(vec2(0.), vec2(.04), q) * smoothstep(vec2(1.), vec2(.96), q); renk = mix(renk, sr(y.rgb) * uRenk.rgb, k.x * k.y); L = dot(y.rgb, vec3(.3,.59,.11)); vec4 m = texture(tNor, q); renk = mix(renk, uRenk2.rgb * (.35 + .9 * L), clamp(m.r * uRenk2.a, 0., .93)); renk = mix(renk, renk * vec3(1.02,.62,.62) , m.g); } }
  } else if (uTur == 3 || uTur == 4) {
    vec3 a = sr(t.rgb); float l = dot(a, vec3(.3,.59,.11)), b = uA.z * clamp(t.a * 2.008 - 1.008, 0., 1.); vec3 z = uRenk.rgb;
    if (uDesM > .5) { vec2 q = vU * uDes.zw + uDes.xy; if (uDesM < 1.5 || (q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1.)) { vec4 e = texture(tEk, q); z = mix(z, sr(e.rgb / max(e.a, .004)), e.a); } }
    renk = mix(a * uRenk2.rgb, z * l * uB.x, b); alfa = 1.;
  } else if (uTur == 9) { vec2 q = (vU - uYuz.xy) / uYuz.zw; float m = texture(tNor, q).b; float h = uKat; vec2 ku = vU * uA.w; vec4 y = texture(tPuru, ku); if (uC.z > .5) { float w = texture(tPuru, vU * uA.w * .23).g * 6.28; ku += .085 * h * vec2(cos(h * 11. + w), sin(h * 11. + w)); y = texture(tPuru, ku); y.r = max(y.r, 1.05 - h * 2.2); } if (m < .06 || y.r * smoothstep(0., .55, m) < h * .92 + .04) discard; renk = uRenk.rgb * (.35 + 1.1 * h) * (.45 + 1.1 * y.g); alfa = 1.; ao *= .45 + .55 * h;
  } else if (uTur == 2 || uTur == 5) { vec3 a = sr(t.rgb); float l = dot(a, vec3(.3,.59,.11)); renk = mix(a, uRenk.rgb * mix(.55, 1.5, clamp(l * uB.x, 0., 1.)), uA.z);
    if (uTur == 2) { float w = max(fwidth(alfa), 1e-3); alfa = clamp((alfa - uB.y) / w + .5, 0., 1.); } if (alfa < .02) discard;
  } else renk = sr(t.rgb) * uRenk.rgb;
  if (uTur == 11) { vec3 k = max(vec3(0.), renk * uB.x); k = mix(k * 12.92, 1.055 * pow(max(k, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, k)); C = vec4(min(k, vec3(1.)) * alfa, alfa); return; }
  if (uTur == 3 && uB.w > 0. && t.a < uB.w) discard;
  if (uTur != 9 && (uA.x > 0. || uA.w > 0.)) { mat3 M = tbn(N, vU); vec3 q = vec3(0., 0., 1.); if (uA.x > 0.) { vec3 m = texture(tNor, vU).xyz * 2. - 1.; q.xy += vec2(m.x, -m.y) * uA.x; }
    if (uA.w > 0.) { vec3 m = texture(tPuru, kucuk).xyz * 2. - 1.; q.xy += m.xy * uB.z; } N = normalize(M * vec3(q.xy, 1.)); }
  float nl = dot(N, uIsik), gl = dot(G, uIsik), nv = max(dot(N, Vv), 1e-3); vec3 H = normalize(Vv + uIsik); float nh = max(dot(N, H), 0.), vh = max(dot(Vv, H), 0.);
  float s = gol(G); if (uTur == 10) { float w = 1. - smoothstep(.35, 1., length(vU)); C = vec4(0., 0., 0., clamp((1. - s) * .26 * uC.x + (1. - ao) * .62, 0., .78) * w); return; }
  vec3 isin = isinim(N) * ao, dif, spe = vec3(0.); vec3 R = reflect(-Vv, N);
  if (uTur == 0) {
    vec3 w = vec3(.42, .14, .07) * uC.x; vec3 nlm = mix(vec3(nl), vec3(gl), vec3(.75, .35, .2)); vec3 d = max(vec3(0.), (nlm + w) / ((1. + w) * (1. + w)));
    vec3 sg = vec3(pow(s, .55), pow(s, .86), s); sg = mix(sg, vec3(1.), (1. - smoothstep(-.1, .25, gl)) * vec3(.35,.05,.0));
    dif = renk * (uIR * d * sg / 1. + isin * mix(vec3(1.), vec3(1.18, .96, .9), 1. - ao));
    float a1 = r * r, a2 = a1 * .42; float F = .028 + .972 * pow(1. - vh, 5.); float oy = mix(.35, 1., smoothstep(.12, .5, dot(t.rgb, vec3(.33))));
    float sp = (D(nh, a1) * V(nv, max(nl, 0.), a1) * .7 + D(nh, a2) * V(nv, max(nl, 0.), a2) * .3) * F * max(nl, 0.);
    spe = uIR * sp * s * oy * uC.y * PI * .5; vec2 b = brdf(r, nv); spe += ortam(R, r) * (.028 * b.x + b.y) * ao * oy * uC.y;
    ek += renk * uArk.rgb * uArk.a * pow(1. - nv, 3.) * .25 * ao;
  } else if (uTur == 9) { float dn = max(0., (gl + .4) / 1.4); dif = renk * (uIR * dn * dn * s + isin); float q = pow(1. - abs(dot(N, H)), 2.); spe = uIR * s * .11 * uKat * uC.y * pow(max(0., 1. - q), 5.) * max(gl, 0.);
  } else if (uTur == 2 || uTur == 5) {
    vec3 T = uTur == 2 ? normalize(vT + 1e-5) : vec3(0., 1., 0.); T = normalize(T - N * dot(N, T) * .8 + 1e-5); float o = (texture(tRenk, vU).g - .5) * .22; vec3 T1 = normalize(T + N * (o - .02)), T2 = normalize(T + N * (o + .16));
    float w = .5, dn = max(0., (gl + w) / ((1. + w))); dif = renk * (uIR * dn * dn * s * .85 + isin * ao);
    #define KK(t, l, e) (pow(sqrt(max(0., 1. - pow(dot(t, normalize(l + Vv)), 2.))), e))
    vec3 sR = mix(vec3(.35), renk, .55); float ks = uTur == 2 ? uC.y : .15;
    spe = uIR * s * ks * (sR * .30 * KK(T1, uIsik, 110.) + renk * .8 * KK(T2, uIsik, 26.)) * smoothstep(-.3, .4, gl);
    vec3 l1 = normalize(vec3(-.95,.25,-.62)), l2 = normalize(vec3(.95,.3,-.7)); spe += uArk.rgb * uArk.a * ks * ao * (sR * .35 * (KK(T1, l1, 40.) * smoothstep(-.4,.5,dot(G,l1)) + KK(T1, l2, 40.) * smoothstep(-.4,.5,dot(G,l2))));
    spe += uTon * vec3(.4,.43,.5) * ks * ao * sR * .25 * KK(T1, normalize(vec3(0.,1.,.25)), 30.);
  } else if (uTur == 1 || uTur == 8) {
    float k = mix(1., ao, .85); dif = renk * (uIR * max(0., (gl + .3) / 1.3) * mix(1., s, .7) * .8 + isinim(G) * k); vec3 R2 = reflect(-Vv, G); float F = .03 + .97 * pow(1. - max(dot(G, Vv), 0.), 5.); spe = (ortam(R2, .03) * 1.6 + uIR * 16. * kutu(R2, normalize(uIsik + vec3(0., -.12, .25)), vec2(.13,.17), .0)) * F * mix(1., k, .5) * 2.2;
    if (uTur == 8) { alfa = clamp(dot(spe, vec3(.5)), 0., 1.); dif = vec3(0.); }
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
const B3_GFS = `#version 300 es
precision highp float; in vec2 vU; uniform sampler2D tRenk; uniform vec4 uB; uniform float uAlfa; out vec4 C; void main(){ if (uAlfa > .5 && texture(tRenk, vU).a < uB.y) discard; C = vec4(1.); }`;
/* köşe başına çevre kapanması: her yönden derinlik haritası çizilir, köşeler nokta olarak bir dokuya toplanır */
const B3_KVS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=3) in uvec4 aBi; layout(location=4) in vec4 aBw;
uniform vec4 K[${B3_KEMIK * 3}]; uniform mat4 LV; uniform vec3 uYon; uniform sampler2DShadow tGol; uniform vec2 uBoy; uniform float uSap; out vec4 vR;
void main(){ vec4 p = vec4(aP, 1.); vec4 r0 = vec4(0.), r1 = r0, r2 = r0; for (int i = 0; i < 4; i++) { int b = int(aBi[i]) * 3; float w = aBw[i]; r0 += K[b] * w; r1 += K[b+1] * w; r2 += K[b+2] * w; }
  vec3 P = vec3(dot(r0, p), dot(r1, p), dot(r2, p)), N = normalize(vec3(dot(r0.xyz, aN), dot(r1.xyz, aN), dot(r2.xyz, aN))); float d = max(0., dot(N, uYon));
  vec4 q = LV * vec4(P + N * uSap, 1.); vec3 s = q.xyz * .5 + .5; s.z -= .004; float v = texture(tGol, s) * d; vR = vec4(uYon * v * .5 + .0, v); vR = vec4(d, 0., 0., v) * .0625;
  vec2 t = vec2(float(gl_VertexID & 511) + .5, float(gl_VertexID >> 9) + .5) / uBoy * 2. - 1.; gl_Position = vec4(t, 0., 1.); gl_PointSize = 1.; }`;
const B3_KFS = `#version 300 es
precision highp float; in vec4 vR; out vec4 C; void main(){ C = vR; }`;

/* ---------- küçük matris takımı (sütun öncelikli) ---------- */
const b3Carp = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const b3Bir = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const b3Cap = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const b3Nok = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function b3Bak(g, h) { const z = b3Bir([g[0] - h[0], g[1] - h[1], g[2] - h[2]]), x = b3Bir(b3Cap(Math.abs(z[1]) > 0.99 ? [0, 0, 1] : [0, 1, 0], z)), y = b3Cap(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -b3Nok(x, g), -b3Nok(y, g), -b3Nok(z, g), 1]); }
const b3Pers = (aci, en, y, u) => { const f = 1 / Math.tan(aci / 2); return new Float32Array([f / en, 0, 0, 0, 0, f, 0, 0, 0, 0, (u + y) / (y - u), -1, 0, 0, (2 * u * y) / (y - u), 0]); };
const b3Orto = (g, y, u) => new Float32Array([1 / g, 0, 0, 0, 0, 1 / g, 0, 0, 0, 0, -2 / (u - y), 0, 0, 0, -(u + y) / (u - y), 1]);

function b3Motor(tuval) {
  const gl = tuval.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); gl.deleteShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("b3 golge: " + gl.getShaderInfoLog(h)); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error("b3 bag: " + gl.getProgramInfoLog(p)); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace("[0]", ""); u[a] = gl.getUniformLocation(p, a); } return { p, u }; };
  const ana = prog(B3_VS, B3_FS), gp = prog(B3_VS, B3_GFS), kp = prog(B3_KVS, B3_KFS);
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic"); gl.getExtension("EXT_color_buffer_float"); const yari = gl.getExtension("EXT_color_buffer_half_float");
  const harita = (n) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, n, n); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, n }; };
  const golH = harita(2048), kapH = harita(512);
  const tekRenk = (r, g, b, a) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([r, g, b, a])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); return t; };
  const beyaz = tekRenk(255, 255, 255, 255), duz = tekRenk(128, 128, 255, 255);
  const M = { gl, tuval, beyaz, duz };
  M.doku = (res, o = {}) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, res); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const w = o.tekrar ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; };
  /* v: { p, n, u, bi, bw, d1, d2 } Float32Array / Uint8Array, idx: Uint16/32Array */
  M.ag = (v) => { /* eşyalar tek parça: kemik bilgisi yine de verilir, boş bırakınca bazı ekran kartları çizmiyor olabilir */ if (!v.bi) { const n = v.p.length / 3, w = new Uint8Array(n * 4); for (let i = 0; i < n; i++) w[i * 4] = 255; v = { ...v, bi: new Uint8Array(n * 4), bw: w }; } const a = { vao: gl.createVertexArray(), b: [], n: v.idx.length, kn: v.p.length / 3, tip: v.idx instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT }; gl.bindVertexArray(a.vao);
    const kat = (i, d, n, t, tam, norm) => { if (!d) { gl.disableVertexAttribArray(i); if (tam) gl.vertexAttribI4ui(i, 0, 0, 0, 0); else gl.vertexAttrib4f(i, i === 4 ? 1 : 0, 0, 0, 0); return; } const b = gl.createBuffer(); a.b.push(b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); if (tam) gl.vertexAttribIPointer(i, n, t, 0, 0); else gl.vertexAttribPointer(i, n, t, !!norm, 0, 0); };
    kat(0, v.p, 3, gl.FLOAT); kat(1, v.n, 3, gl.FLOAT); kat(2, v.u, 2, gl.FLOAT); kat(3, v.bi, 4, gl.UNSIGNED_BYTE, 1); kat(4, v.bw, 4, gl.UNSIGNED_BYTE, 0, 1); kat(5, v.d1, 3, gl.FLOAT); kat(6, v.d2, 3, gl.FLOAT); kat(7, v.d3, 3, gl.FLOAT); kat(8, v.d4, 3, gl.FLOAT); kat(9, v.d5, 3, gl.FLOAT); a.d = [!!v.d1, !!v.d2, !!v.d3, !!v.d4, !!v.d5];
    const e = gl.createBuffer(); a.b.push(e); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, v.idx, gl.STATIC_DRAW); gl.bindVertexArray(null); return a; };
  /* yalnız konum ve yön değişti: köşe sayısı aynı kalır */
  M.tazele = (a, p, n) => { gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, a.b[0]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, p); gl.bindBuffer(gl.ARRAY_BUFFER, a.b[1]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, n); };
  M.silAg = (a) => { if (!a) return; gl.deleteVertexArray(a.vao); a.b.forEach((b) => gl.deleteBuffer(b)); if (a.kap) { gl.deleteTexture(a.kap); gl.deleteFramebuffer(a.kf); } };
  M.silDoku = (t) => t && gl.deleteTexture(t);
  const bagla = (a) => { gl.bindVertexArray(a.vao); for (let i = 0; i < 5; i++) if (!a.d[i]) gl.vertexAttrib4f(5 + i, 0, 0, 0, 0); };
  const isikMat = (yon, m, g) => b3Carp(b3Orto(g, 0, g * 4), b3Bak([m[0] + yon[0] * g * 2, m[1] + yon[1] * g * 2, m[2] + yon[2] * g * 2], m));
  /* gruplar: [{ parca, kemik (60 kemik) ya da mat (tek kemik, 12 sayı), d: [göz, gülüş, konuşma, üzgün, kızgın], gizli }] */
  const grupYaz = (u, g) => { gl.uniform4fv(u.K, g.mat || g.kemik); const d = g.d || [0, 0]; gl.uniform2f(u.uD, d[0] || 0, d[1] || 0); gl.uniform3f(u.uD3, d[2] || 0, d[3] || 0, d[4] || 0); };
  const derinlik = (H, LV, GR, suz) => { gl.bindFramebuffer(gl.FRAMEBUFFER, H.f); gl.viewport(0, 0, H.n, H.n); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(gp.p); gl.uniformMatrix4fv(gp.u.PV, false, LV); gl.uniform1f(gp.u.uSac, 0); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(gp.u.tRenk, 0); for (const g of GR) { if (g.gizli || g.golsuz) continue; grupYaz(gp.u, g); for (const x of g.parca) { if (x.golsuz || (suz && !suz(x))) continue; bagla(x.ag); const al = x.tur === "sac" || x.kesik; gl.uniform1f(gp.u.uSac, x.tur === "sac" ? 1 : 0); gl.uniform1f(gp.u.uAlfa, al ? 1 : 0); if (al) { gl.bindTexture(gl.TEXTURE_2D, x.renkD || beyaz); gl.uniform4f(gp.u.uB, 0, x.esik || 0.5, 0, 0); } gl.drawElements(gl.TRIANGLES, x.ag.n, x.ag.tip, 0); } } };
  /* P: [{ ag, tur, renkD, esik }] ; sonucu her ağın kendi dokusuna yazar */
  M.kapanma = (P, kem, merkez, g, N = 48) => { const G = [{ parca: P, kemik: kem }]; return M.kapanmaG(G, G, merkez, g, N); };
  /* alan: sonucu alacak gruplar, veren: ışığı kesen gruplar */
  M.kapanmaG = (alan, veren, merkez, g, N = 48, sap = 0.03) => {
    const yon = [], P = alan.flatMap((q) => q.parca); for (let i = 0; i < N; i++) { const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963; yon.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
    for (const x of P) { const a = x.ag; if (a.kap) { gl.deleteTexture(a.kap); gl.deleteFramebuffer(a.kf); } a.kh = Math.ceil(a.kn / 512); a.kap = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, a.kap); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, 512, a.kh); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); a.kf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, a.kf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, a.kap, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { P.forEach((q) => { if (q.ag.kap) { gl.deleteTexture(q.ag.kap); gl.deleteFramebuffer(q.ag.kf); q.ag.kap = null; } }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return false; } gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    for (const y of yon) { const LV = isikMat(y, merkez, g); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); derinlik(kapH, LV, veren, (x) => x.tur !== "kas" && x.tur !== "cam");
      gl.useProgram(kp.p); gl.uniformMatrix4fv(kp.u.LV, false, LV); gl.uniform3fv(kp.u.uYon, y); gl.uniform1f(kp.u.uSap, sap); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, kapH.t); gl.uniform1i(kp.u.tGol, 1); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      for (const q of alan) { gl.uniform4fv(kp.u.K, q.mat || q.kemik); for (const x of q.parca) { gl.bindFramebuffer(gl.FRAMEBUFFER, x.ag.kf); gl.viewport(0, 0, 512, x.ag.kh); bagla(x.ag); gl.uniform2f(kp.u.uBoy, 512, x.ag.kh); gl.drawArrays(gl.POINTS, 0, x.ag.kn); } } }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); return true; };
  const TUR = { ten: 0, goz: 1, sac: 2, kumas: 3, deri: 4, kas: 5, cam: 6, metal: 7, kornea: 8, tuy: 9, zemin: 10, isikli: 11 };
  /* s: { parca: [...], kemik, d:[göz kapama, gülüş], goz:[x,y,z], hedef, aci, isik, ir, ton, ark, poz, merkez, gen, ark } */
  M.ciz = (s) => {
    const GR = s.grup || [{ parca: s.parca, kemik: s.kemik, d: s.d }], W = tuval.width, H = tuval.height, isik = b3Bir(s.isik || [0.55, 0.62, 0.72]), LV = isikMat(isik, s.merkez, s.gen);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthFunc(gl.LEQUAL); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); derinlik(golH, LV, GR); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const PV = b3Carp(b3Pers(s.aci, W / H, s.yakin || 2, s.uzak || 200), b3Bak(s.goz, s.hedef)), u = ana.u; gl.useProgram(ana.p); gl.uniformMatrix4fv(u.PV, false, PV); gl.uniformMatrix4fv(u.LV, false, LV); gl.uniform3fv(u.uGoz, s.goz); const LM = s.lamba || []; gl.uniform1i(u.uLamN, LM.length); if (LM.length) { const l = new Float32Array(16); LM.slice(0, 4).forEach((q, i) => l.set(q, i * 4)); gl.uniform4fv(u.uLam, l); } gl.uniform3fv(u.uLamR, s.lambaR || [0, 0, 0]); gl.uniform1f(u.uSapma, s.sapma || 1); gl.uniform3fv(u.uIsik, isik); gl.uniform3fv(u.uIR, s.ir || [2.75, 2.5, 2.28]); gl.uniform3fv(u.uTon, s.ton || [1, 1, 1]); gl.uniform4fv(u.uArk, s.ark || [1, 1.1, 1.3, 1.6]); gl.uniform1f(u.uPoz, s.poz || 0.42); gl.uniform1f(u.uGolge, 1);
    const birim = (i, ad, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[ad], i); }; birim(1, "tGol", golH.t);
    const tek = (x) => { bagla(x.ag); gl.uniform1i(u.uTur, TUR[x.tur]); gl.uniform1f(u.uSac, x.tur === "sac" ? 1 : 0); gl.uniform1f(u.uKab, x.kab || 0); birim(0, "tRenk", x.renkD || beyaz); birim(2, "tNor", x.norD || duz); birim(3, "tPuru", x.puruD || duz); birim(4, "tEk", x.ekD || beyaz); birim(5, "tKap", x.ag.kap || beyaz); gl.uniform1f(u.uKapVar, x.ag.kap ? 1 : 0); gl.uniform4fv(u.uRenk, x.renk || [1, 1, 1, 1]); gl.uniform4f(u.uA, x.norD && x.tur !== "ten" ? x.nor || 1 : 0, x.puruz == null ? 0.6 : x.puruz, x.boya || 0, x.puruD ? x.ayr || 0 : 0); gl.uniform4f(u.uB, x.parlak || 1, x.esik || 0.5, x.ayrG || 0, x.kes || 0); gl.uniform4f(u.uC, x.yumusak == null ? 1 : x.yumusak, x.yansi == null ? 1 : x.yansi, x.kiv || 0, x.tul || 0); gl.uniform4fv(u.uYuz, x.yuz || [0, 0, 0, 0]); gl.uniform4fv(u.uRenk2, x.renk2 || [1, 1, 1, 0]); gl.uniform4fv(u.uDes, x.des || [0, 0, 1, 1]); gl.uniform1f(u.uDesM, x.desM || 0); if (x.tur === "tuy") { gl.uniform3fv(u.uCek, x.cek || [0, 0, 0]); for (let i = 1; i <= x.kat; i++) { gl.uniform1f(u.uKab, (x.boy * i) / x.kat); gl.uniform1f(u.uKat, i / x.kat); gl.drawElements(gl.TRIANGLES, x.ag.n, x.ag.tip, 0); } gl.uniform3f(u.uCek, 0, 0, 0); return; } gl.drawElements(gl.TRIANGLES, x.ag.n, x.ag.tip, 0); };
    const hep = (f) => { for (const g of GR) { if (g.gizli) continue; let y = 0; for (const x of g.parca) if (!x.gizli && f(x)) { if (!y) { grupYaz(u, g); y = 1; } tek(x); } } }, saydam = (x) => x.tul > 0 || x.tur === "zemin" || x.tur === "kas" || x.tur === "cam" || x.tur === "kornea";
    hep((x) => x.tur !== "sac" && !saydam(x));
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); hep((x) => x.tur === "sac"); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.depthFunc(gl.LEQUAL); hep(saydam); gl.depthMask(true); gl.disable(gl.BLEND);
  };
  M.boyut = (w, h) => { if (tuval.width !== w) tuval.width = w; if (tuval.height !== h) tuval.height = h; };
  return M;
}
