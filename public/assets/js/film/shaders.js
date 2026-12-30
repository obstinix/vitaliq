// GLSL for the sample's film. It keeps the ray-traced glass of Vitaliq's
// original tube; the studio around it is driven by uniforms, so each chapter
// relights the same object instead of tinting a finished picture.

const STUDIO = /* glsl */`
uniform vec3 uBack, uHalo, uRim, uKeyCol;
uniform float uField;   // 0 dark-field (bright edges on black), 1 bright-field (dark edges on paper)
uniform float uCursor;  // degrees the softbox swings with the pointer
uniform float uDoor;    // 0 shut, 1 open: daylight entering behind the tube
const vec3 PAPER = vec3(0.9560, 0.9560, 0.9301);
float box(float x, float a, float b, float s){ return smoothstep(a - s, a + s, x) * (1.0 - smoothstep(b - s, b + s, x)); }
vec3 studio(vec3 d){
  float az = degrees(atan(d.x, -d.z)), el = degrees(asin(clamp(d.y, -1.0, 1.0)));
  float side = abs(az), flat_ = cos(radians(el));
  // Through the doors it is already day, so the glass bends a real opening.
  float gap = uDoor * 105.0, day = max(uField, uDoor > 0.0 ? 1.0 - smoothstep(gap - 5.0, gap + 5.0, side) : 0.0);
  vec3 back = mix(uBack, PAPER, max(day - uField, 0.0) / max(1.0 - uField, 1e-3));
  vec3 behind = back + uHalo * (1.0 - day) * exp(-(az * az) / 700.0 - (el - 4.0) * (el - 4.0) / 900.0);
  vec3 card = mix(uRim * 1.5, vec3(0.038, 0.044, 0.038), day);
  vec3 room = mix(uBack * 1.4 + uHalo * 0.12, vec3(0.20, 0.215, 0.205), max(uField, uDoor * 0.8));
  float edge = mix(box(side, 38.0, 66.0, 9.0), smoothstep(17.0, 40.0, side), day) * smoothstep(0.1, 0.5, flat_);
  vec3 c = mix(behind, card, edge);
  c = mix(c, room, smoothstep(105.0, 150.0, side));
  float k = az - uCursor;
  c += uKeyCol * 8.6 * box(k, -143.0, -121.0, 1.6) * box(el, -34.0, 52.0, 2.5) * (0.72 + 0.28 * smoothstep(-34.0, 52.0, el));
  c += (uKeyCol * 0.5 + uRim * 0.6) * 3.4 * box(k, 116.0, 123.0, 1.2) * box(el, -30.0, 46.0, 3.0);
  c = mix(c, mix(uHalo * 0.5 + uRim * 0.25, vec3(1.15, 1.15, 1.12), uField), smoothstep(50.0, 76.0, el));
  c = mix(c, back * mix(0.7, 0.86, day), smoothstep(-8.0, -46.0, el) * 0.9);
  return c;
}`;

export const envVertex = `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
export const envFragment = `varying vec3 vDir; ${STUDIO} void main(){ gl_FragColor = vec4(studio(normalize(vDir)), 1.0); }`;
export const tubeVertex = `varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

export const tubeFragment = /* glsl */`
precision highp float;
varying vec3 vPos;
uniform vec3 uEye; uniform mat3 uToWorld;
uniform float uSpin, uLevel, uRipple, uVortex, uPrint, uSwab, uScan, uScanA, uGlow, uLabelLight, uSeal;
uniform float uTime, uDrop, uPull, uFoam, uFilm, uDew; // the drop, the pull of the leaving swab, bubbles, the draining film, condensation
uniform vec2 uSlope; uniform sampler2D uLabel; uniform vec4 uLabelBox;
uniform float uCapY, uStopY, uTableY, uTableR; uniform vec3 uTable, uBeam;
${STUDIO}
const float RO = 1.0, RI = 0.872, CI = 0.07, N_GLASS = 1.50, N_LIQ = 1.345, FAR = 1e4;
const vec3 S_GLASS = vec3(0.040, 0.012, 0.026), S_LIQ_DAY = vec3(0.045, 0.205, 0.760);
#define S_LIQ mix(vec3(0.10, 0.62, 1.9), S_LIQ_DAY, uField)
vec3 sky(vec3 d){ return studio(uToWorld * d); }
float hash1(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float soft1(float x){ float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(hash1(vec2(i, 7.0)), hash1(vec2(i + 1.0, 7.0)), f); }
// Round things scattered on a wall: xy is the slope of the nearest one, z how much of it covers this point.
vec3 beads(vec2 q, float size, float share, float seed){
  vec2 c = floor(q / size), f = fract(q / size) - 0.5; float h = hash1(c + seed);
  if (h > share) return vec3(0.0);
  vec2 o = (vec2(hash1(c + seed + 3.7), hash1(c + seed + 9.1)) - 0.5) * 0.5, v = f - o; float rad = mix(0.12, 0.26, hash1(c + seed + 5.3)), l = length(v) / rad;
  return vec3(v / rad, 1.0 - smoothstep(0.86, 1.0, l));
}
float fresnel(float c, float n1, float n2){
  float s2 = (n1 / n2) * (n1 / n2) * (1.0 - c * c); if (s2 >= 1.0) return 1.0;
  float t = sqrt(1.0 - s2), a = (n1 * c - n2 * t) / (n1 * c + n2 * t), b = (n1 * t - n2 * c) / (n1 * t + n2 * c);
  return 0.5 * (a * a + b * b);
}
float leaveTube(vec3 o, vec3 d, float r, float c){
  float a = max(dot(d.xz, d.xz), 1e-7), b = dot(o.xz, d.xz), q = dot(o.xz, o.xz) - r * r;
  float t = (-b + sqrt(max(b * b - a * q, 0.0))) / a; if (o.y + d.y * t >= c) return t;
  vec3 k = o - vec3(0.0, c, 0.0); b = dot(k, d); return -b + sqrt(max(b * b - dot(k, k) + r * r, 0.0));
}
float enterTube(vec3 o, vec3 d, float r, float c){
  float a = max(dot(d.xz, d.xz), 1e-7), b = dot(o.xz, d.xz), q = dot(o.xz, o.xz) - r * r, best = FAR, h = b * b - a * q;
  if (h > 0.0) { float t = (-b - sqrt(h)) / a; if (t > 1e-4 && o.y + d.y * t >= c) best = t; }
  vec3 k = o - vec3(0.0, c, 0.0); b = dot(k, d); h = b * b - dot(k, k) + r * r;
  if (h > 0.0) { float t = -b - sqrt(h); if (t > 1e-4 && k.y + d.y * t < 0.0) best = min(best, t); }
  return best;
}
vec3 tubeNormal(vec3 p, float c){ return normalize(vec3(p.x, min(p.y - c, 0.0), p.z)); }
// Surface: tilt, meniscus, ripple, and the bowl a vortex mixer pulls into it.
float liquid(vec2 q){
  float r = min(length(q) / RI, 1.0);
  return uLevel + dot(uSlope, q) * (1.0 - 0.16 * r * r) + 0.085 * exp(-(1.0 - r) * 15.0) + uRipple * cos(3.6 * r) / (1.0 + r) + uVortex * (r * r - 0.5) + uPull * exp(-r * r * 14.0);
}
vec3 liquidNormal(vec2 q){ const float e = 0.004;
  return normalize(vec3(liquid(q - vec2(e, 0)) - liquid(q + vec2(e, 0)), 2.0 * e, liquid(q - vec2(0, e)) - liquid(q + vec2(0, e)))); }
float hitLiquid(vec3 o, vec3 d, float tMax){
  float reach = length(uSlope) * RI + 0.11 + abs(uRipple) + abs(uVortex) * 0.5 + uPull, lo = uLevel - reach - 0.013, hi = uLevel + reach, t0 = 1e-3, t1 = tMax;
  if (abs(d.y) > 1e-5) { float a = (lo - o.y) / d.y, b = (hi - o.y) / d.y; t0 = max(t0, min(a, b)); t1 = min(t1, max(a, b)); }
  else if (o.y < lo || o.y > hi) return FAR;
  if (t1 <= t0) return FAR;
  vec3 p = o + d * t0; float f0 = p.y - liquid(p.xz), dt = (t1 - t0) / 14.0, t = t0;
  for (int i = 0; i < 14; i++) {
    float tn = t + dt; p = o + d * tn; float f1 = p.y - liquid(p.xz);
    if (f0 * f1 <= 0.0) { float a = t, b = tn, fa = f0;
      for (int j = 0; j < 5; j++) { float m = 0.5 * (a + b); p = o + d * m; float fm = p.y - liquid(p.xz); if (fa * fm < 0.0) b = m; else { a = m; fa = fm; } }
      return 0.5 * (a + b); }
    f0 = f1; t = tn;
  }
  return FAR;
}
// The swab: a cotton tip on a thin shaft, traced so glass and liquid bend it.
float hitSwab(vec3 o, vec3 d, out vec3 n, out float cotton){
  float best = FAR; n = vec3(0.0); cotton = 0.0;
  if (uDrop > 0.0) { // stretched a little by its fall
    vec3 k = (o - vec3(0.03, uDrop, 0.0)) / vec3(0.075, 0.10, 0.075), e = d / vec3(0.075, 0.10, 0.075); float a = dot(e, e), b = dot(k, e), h = b * b - a * (dot(k, k) - 1.0);
    if (h > 0.0) { float t = (-b - sqrt(h)) / a; if (t > 1e-3) { best = t; n = normalize(k + e * t); cotton = -1.0; } }
  }
  if (uSwab > 12.0) return best;
  const vec3 R = vec3(0.19, 0.55, 0.19); vec3 c = vec3(0.0, uSwab + 0.55, 0.0), k = (o - c) / R, e = d / R;
  float a = dot(e, e), b = dot(k, e), h = b * b - a * (dot(k, k) - 1.0);
  if (h > 0.0) { float t = (-b - sqrt(h)) / a; if (t > 1e-3 && t < best) { best = t; n = normalize((k + e * t) / R); cotton = 1.0; } }
  a = max(dot(d.xz, d.xz), 1e-7); b = dot(o.xz, d.xz); h = b * b - a * (dot(o.xz, o.xz) - 0.0036);
  if (h > 0.0) { float t = (-b - sqrt(h)) / a; if (t > 1e-3 && t < best && o.y + d.y * t > uSwab + 0.9) { best = t; n = normalize(vec3((o + d * t).xz, 0.0).xzy); cotton = 0.0; } }
  return best;
}
vec2 labelUv(vec3 p){ float a = atan(p.x, p.z) - uSpin; a = mod(a + 3.14159265, 6.2831853) - 3.14159265;
  return vec2(a / (2.0 * uLabelBox.x) + 0.5, (p.y - uLabelBox.y) / (uLabelBox.z - uLabelBox.y)); }
float labelEdge(vec2 uv){
  vec2 half_ = vec2(uLabelBox.x, 0.5 * (uLabelBox.z - uLabelBox.y)), q = abs((uv - 0.5) * 2.0 * half_) - half_ + uLabelBox.w;
  float e = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uLabelBox.w;
  return max(e, (uv.y - uPrint * 1.01) * 2.0 * half_.y);
}
vec3 outside(vec3 p, vec3 d){
  vec3 o = uToWorld * p, w = uToWorld * d;
  if (w.y < -1e-3) { float t = (uTableY - o.y) / w.y; float r = length((o + w * t).xz);
    if (t > 0.0 && r < uTableR) return uTable * mix(0.45, 1.0, smoothstep(0.95, 1.9, r)); }
  return studio(w);
}
vec3 beam(float y){ return uBeam * uScanA * exp(-(y - uScan) * (y - uScan) * 70.0); }
vec3 trace(vec3 p, vec3 d){
  vec3 n = tubeNormal(p, 0.0), col, thr = vec3(1.0); float mist = 0.0;
  if (uDew > 0.0 && p.y > 0.0) { // cold glass in the early morning: fine beads, and a few that have run together
    vec2 q = vec2(atan(p.x, p.z), p.y); float where = smoothstep(0.25, 0.75, soft1(q.x * 1.7 + 4.0) * 0.6 + soft1(p.y * 0.9) * 0.4) * uDew;
    vec3 a = beads(q, 0.085, 0.62 * where, 11.0), b = beads(q + 0.31, 0.21, 0.34 * where, 29.0), k = b.z > 0.0 ? b : a;
    vec3 across = normalize(vec3(n.z, 0.0, -n.x)); n = normalize(n + (across * k.x + vec3(0.0, k.y, 0.0)) * 0.55 * k.z); mist = where * (1.0 - k.z) * 0.10;
  }
  float f = fresnel(max(-dot(d, n), 0.0), 1.0, N_GLASS);
  col = f * sky(reflect(d, n)) + beam(p.y) * 0.05 + (uHalo * 0.5 + uRim * 0.12) * mist; thr *= 1.0 - f; d = refract(d, n, 1.0 / N_GLASS); p -= n * 1e-4;
  int medium = 1;
  for (int i = 0; i < 12; i++) {
    if (medium == 1) {
      float tOut = leaveTube(p, d, RO, 0.0), tIn = enterTube(p, d, RI, CI);
      if (tOut < tIn) {
        p += d * tOut; thr *= exp(-S_GLASS * tOut); n = tubeNormal(p, 0.0);
        if (p.y > uCapY) return col + thr * vec3(0.010, 0.066, 0.044) * (0.6 + 0.5 * exp(-(p.y - uCapY) * 3.0));
        if (labelEdge(labelUv(p)) < 0.0) return col + thr * uLabelLight * (0.40 + 0.24 * smoothstep(-0.9, 0.5, -(uToWorld * n).x)) * vec3(1.0, 1.0, 0.96);
        f = fresnel(max(dot(d, n), 0.0), N_GLASS, 1.0);
        if (f >= 1.0) { d = reflect(d, n); p -= n * 1e-4; continue; }
        return col + thr * ((1.0 - f) * outside(p, refract(d, -n, N_GLASS)) + f * mix(uRim * 0.25, vec3(0.38, 0.40, 0.38), uField));
      }
      p += d * tIn; thr *= exp(-S_GLASS * tIn); n = tubeNormal(p, CI);
      medium = p.y < liquid(p.xz) ? 2 : 0; float n2 = medium == 2 ? N_LIQ : 1.0;
      f = fresnel(max(-dot(d, n), 0.0), N_GLASS, n2);
      if (i < 2) col += thr * min(f, 0.6) * sky(reflect(d, n));
      float turn_ = atan(p.x, p.z);
      if (medium == 0 && uFilm > 0.0) { // liquid thrown up the wall, thinning into fingers as it drains
        float foot = liquid(p.xz), run = uFilm * (0.30 + 0.55 * soft1(turn_ * 2.3 + 2.0) + 0.30 * soft1(turn_ * 5.0 + 9.0)), edge_ = foot + run, inFilm = smoothstep(edge_ + 0.05, edge_ - 0.22, p.y) * smoothstep(0.0, 0.25, uFilm);
        thr *= mix(vec3(1.0), exp(-S_LIQ * 0.30), inFilm);
      }
      if (medium == 2 && uFoam > 0.0) {
        float up_ = uTime * 0.22, crowd = uFoam * smoothstep(-3.6, 0.0, p.y - uLevel);
        vec3 a = beads(vec2(turn_, p.y - up_), 0.115, 0.55 * crowd, 3.0), b = beads(vec2(turn_ + 0.4, p.y - up_ * 1.6), 0.19, 0.30 * crowd, 17.0), k = b.z > 0.0 ? b : a;
        float ring_ = k.z * smoothstep(0.55, 0.95, length(k.xy)), spark = k.z * smoothstep(0.35, 0.0, length(k.xy - vec2(-0.38, 0.42)));
        thr *= 1.0 - 0.42 * ring_; col += thr * (uKeyCol * 1.3 * spark + (uRim * 0.35 + vec3(0.25, 0.15, 0.04)) * ring_ * 0.35);
      }
      if (f >= 1.0) { d = reflect(d, n); p += n * 1e-4; medium = 1; continue; }
      thr *= 1.0 - f; d = refract(d, n, N_GLASS / n2); p -= n * 1e-4;
    } else {
      float n1 = medium == 2 ? N_LIQ : 1.0, tWall = leaveTube(p, d, RI, CI), tTop = d.y > 0.0 ? (uStopY - p.y) / d.y : FAR;
      float tSurf = hitLiquid(p, d, min(tWall, tTop)), t = min(tWall, min(tTop, tSurf)), cotton; vec3 sn;
      float tSwab = hitSwab(p, d, sn, cotton); bool swab = tSwab < t; if (swab) t = tSwab;
      if (medium == 2) {
        float y = p.y + d.y * t * 0.5;
        col += thr * mix(vec3(0.95, 0.40, 0.055), vec3(0.50, 0.255, 0.050), uField) * (uGlow * (0.55 + 0.45 * smoothstep(-1.0, 5.0, y)) + dot(beam(y), vec3(0.8))) * (1.0 - exp(-0.13 * t));
        col += thr * beam(y) * 0.40 * t; thr *= exp(-S_LIQ * t);
      }
      p += d * t;
      if (swab) {
        if (cotton < 0.0) return col + thr * (mix(vec3(0.95, 0.42, 0.06), vec3(0.75, 0.45, 0.10), uField) * (0.35 + 0.9 * max(sn.y * -0.4 + 0.5, 0.0)) + sky(reflect(d, sn)) * 0.12);
        vec3 w = uToWorld * sn; float l = 0.16 + 0.75 * max(dot(w, normalize(vec3(-0.6, 0.35, 0.7))), 0.0);
        float fibre = cotton * 0.10 * sin(p.y * 90.0 + sin(atan(p.x, p.z) * 9.0) * 2.0);
        return col + thr * ((uKeyCol * l + uRim * 0.35 * pow(1.0 - abs(dot(d, sn)), 3.0)) * mix(vec3(0.82), vec3(0.95, 0.94, 0.90), cotton) * (1.0 + fibre));
      }
      if (t == tSurf) {
        n = liquidNormal(p.xz); if (dot(n, d) > 0.0) n = -n; float n2 = medium == 2 ? 1.0 : N_LIQ;
        f = fresnel(max(-dot(d, n), 0.0), n1, n2);
        if (f >= 1.0) { d = reflect(d, n); p += n * 1e-3; continue; }
        col += thr * f * (medium == 2 ? vec3(0.59, 0.46, 0.25) * uGlow : sky(reflect(d, n)));
        thr *= 1.0 - f; d = refract(d, n, n1 / n2); p -= n * 1e-3; medium = 2 - medium;
      } else if (t == tTop) {
        return col + thr * mix(vec3(0.02, 0.05, 0.04), vec3(0.20, 0.215, 0.205), uField) * (0.55 + 0.45 * smoothstep(1.0, 0.7, length(p.xz) / RI));
      } else {
        n = tubeNormal(p, CI); f = fresnel(max(dot(d, n), 0.0), n1, N_GLASS);
        thr *= 1.0 - f; d = refract(d, -n, n1 / N_GLASS); p += n * 1e-4; medium = 1;
      }
    }
  }
  return col + thr * mix(uHalo * 0.3, vec3(0.25, 0.26, 0.24), uField);
}
void main(){
  vec3 d = normalize(vPos - uEye), p = vPos, n = tubeNormal(p, 0.0);
  vec2 uv = labelUv(p), gx = dFdx(uv), gy = dFdy(uv);
  if (abs(gx.x) > 0.5) gx.x = 0.0; if (abs(gy.x) > 0.5) gy.x = 0.0;
  float e = labelEdge(uv), aa = max(length(vec2(dFdx(e), dFdy(e))), 1e-4), cover = 1.0 - smoothstep(-0.6 * aa, 0.6 * aa, e);
  vec3 col = vec3(0.0);
  if (cover < 1.0) { col = trace(p, d); col *= 1.0 - 0.28 * exp(-max(e, 0.0) * 38.0); }
  if (cover > 0.0) {
    vec3 w = uToWorld * n, r = uToWorld * reflect(d, n), albedo = textureGrad(uLabel, uv, gx, gy).rgb;
    float light = 0.24 + 0.76 * max(dot(w, normalize(vec3(-0.60, 0.22, 0.77))), 0.0), f = fresnel(max(-dot(d, n), 0.0), 1.0, 1.46), az = degrees(atan(r.x, -r.z)) - uCursor;
    vec3 paper = albedo * (light * uKeyCol * uLabelLight + uRim * 0.22 * (1.0 - uField) * smoothstep(0.35, 1.0, abs(w.x)));
    paper += f * 1.5 * mix(0.35, 1.0, uField) * uKeyCol * (box(az, -152.0, -112.0, 16.0) * 1.3 + 0.12) + beam(p.y) * (0.5 + albedo);
    // The edge being printed glows for a moment, like a thermal head.
    paper += uBeam * 1.6 * exp(-abs(uv.y - uPrint) * 90.0) * step(0.004, uPrint) * step(uPrint, 0.996);
    col = mix(col, paper * (1.0 - 0.16 * smoothstep(-0.05, 0.0, e)), cover);
  }
  gl_FragColor = vec4(col * (1.0 - 0.55 * uSeal * exp(-(7.15 - p.y) * 5.0)), 1.0);
}`;

/** How far the doors travel, as a share of half the picture's width. film.js uses it to turn the header as the light arrives. */
export const DOOR_SPAN = '1.9';

// Backdrop: a halo behind the tube and a soft shaft of light with slow haze.
export const backVertex = `varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }`;
export const backFragment = /* glsl */`
varying vec2 vP; uniform vec3 uBack, uHalo, uRim; uniform float uField, uTime, uAspect, uShaft, uDoor; uniform vec2 uCentre;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec2 q = (vP - uCentre) * vec2(uAspect, 1.0);
  vec3 c = uBack + uHalo * exp(-dot(q * vec2(1.0, 0.75), q * vec2(1.0, 0.75)) * 1.5);
  vec2 s = q - vec2(-1.5, 1.7); float along = dot(s, normalize(vec2(0.66, -0.75))), across = abs(dot(s, normalize(vec2(0.75, 0.66))));
  float haze = 0.55 + 0.45 * noise(q * 2.2 + vec2(uTime * 0.05, -uTime * 0.03)) * (0.6 + 0.8 * noise(q * 5.0 - uTime * 0.04));
  c += (uHalo * 0.9 + uRim * 0.05) * uShaft * haze * smoothstep(0.16 + along * 0.26, 0.0, across) * smoothstep(3.6, 0.2, along);
  if (uDoor > 0.0) { // two tall doors part behind the tube
    float x = abs(vP.x - uCentre.x), gap = uDoor * ${DOOR_SPAN}, inside = 1.0 - smoothstep(gap - 0.006, gap + 0.006, x), past = max(x - gap, 0.0);
    vec3 leaf = c * 0.9 + vec3(0.95, 0.93, 0.86) * (0.55 * exp(-past * 60.0) + 0.20 * exp(-past * 5.0)) * smoothstep(0.0, 0.12, uDoor);
    c = mix(leaf, vec3(0.9560, 0.9560, 0.9301), inside);
  }
  gl_FragColor = vec4(c, 1.0);
}`;

export const floorVertex = `varying vec2 vQ; varying vec4 vMirror; uniform mat4 uMirror; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vQ = w.xz; vMirror = uMirror * w; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const floorFragment = /* glsl */`
varying vec2 vQ; varying vec4 vMirror;
uniform float uTableR, uField, uFull, uMap, uDoor, uDoorW, uMirrorA; uniform vec3 uHalo, uRim, uBack; uniform vec2 uLean; uniform sampler2D uReflection;
void main(){
  float r = length(vQ), d = max(r - uTableR + 0.10, 0.0);
  // Daylight spreads from the opening towards the camera.
  float wide = uDoorW * (1.0 + (vQ.y + 30.0) / 55.0), lit = max(uField, uDoor > 0.0 ? 1.0 - smoothstep(wide - 0.5, wide + 0.9, abs(vQ.x)) : 0.0);
  vec2 dir = normalize(vec2(0.86, -0.50) + uLean * 0.8); float along = dot(vQ / max(r, 1e-3), dir) * 0.5 + 0.5;
  float a = 0.52 * exp(-d * 9.0) + mix(0.10, 0.24, along) * exp(-d * mix(1.5, 0.85, along));
  a *= (1.0 - smoothstep(3.4, 7.0, r)) * mix(1.0, 0.4, uMap);
  // On the dark sets the floor is black acrylic: it holds the halo, the light focused by the sample, and a true reflection.
  float pool = exp(-r * r * 0.012), s = dot(vQ, vec2(-dir.y, dir.x)), f = dot(vQ, dir);
  float focus = exp(-s * s * 1.7) * smoothstep(uTableR - 0.2, uTableR + 0.6, f) * exp(-(f - uTableR) * 0.32);
  vec3 seen = vec3(0.0);
  if (uMirrorA > 0.0) { // sharp where it touches, softer the further it falls
    vec2 at = vMirror.xy / vMirror.w; float far = clamp((r - uTableR) / 9.0, 0.0, 1.0), rad = 0.0015 + 0.022 * far;
    for (int i = 0; i < 12; i++) { float q = float(i) + 0.5, t = q * 2.39996, m = sqrt(q / 12.0) * rad; vec4 c = texture2D(uReflection, at + vec2(cos(t), sin(t) * 1.6) * m); seen += min(c.rgb, vec3(2.0)) * c.a; }
    seen *= uMirrorA * mix(0.040, 0.010, far) * smoothstep(1.0, 0.55, far);
  }
  vec3 night = uHalo * pool * 0.85 * (1.0 - a) + seen + vec3(0.55, 0.27, 0.05) * focus * uFull * 0.5;
  vec3 paper = vec3(0.9560, 0.9560, 0.9301); float open_ = max(lit - uField, 0.0); // only the doors' own light covers what is behind
  gl_FragColor = vec4(night * (1.0 - lit) + paper * open_ * (1.0 - a) + vec3(0.035, 0.055, 0.045) * a * lit, max(a, open_));
}`;
export const tableFragment = /* glsl */`
varying vec2 vQ; uniform vec2 uLean; uniform float uTableR, uFull;
void main(){
  float r = length(vQ), d = max(r - 1.0, 0.0); vec2 dir = normalize(vec2(0.86, -0.50) + uLean * 0.8);
  float s = dot(vQ, vec2(-dir.y, dir.x)), f = dot(vQ, dir), a = 0.55 * exp(-d * 7.0) + 0.16 * exp(-d * 1.7);
  a = max(a, 0.34 * smoothstep(1.25, 0.35, abs(s)) * smoothstep(0.0, 0.9, f));
  vec3 glow = vec3(0.55, 0.33, 0.08) * uFull * exp(-s * s * 26.0) * smoothstep(0.9, 1.25, f) * (1.0 - smoothstep(1.5, uTableR, f));
  float edge = 1.0 - smoothstep(uTableR - 0.22, uTableR - 0.10, r);
  gl_FragColor = vec4((vec3(0.02, 0.035, 0.03) * a + glow) * edge, a * edge);
}`;

export const dustVertex = /* glsl */`
attribute vec3 aSeed; uniform float uTime, uSize; varying float vA;
void main(){
  vec3 p = position + vec3(sin(uTime * 0.11 + aSeed.x * 6.28), mod(uTime * 0.12 * (0.4 + aSeed.y) + aSeed.z * 16.0, 16.0) - 3.0, cos(uTime * 0.09 + aSeed.y * 6.28));
  vec4 m = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m;
  float blur = pow(aSeed.x, 7.0) * 15.0; gl_PointSize = uSize * (1.5 + blur) * 34.0 / -m.z; vA = (0.35 + 0.65 * sin(uTime * 0.5 + aSeed.z * 30.0) * 0.5 + 0.3) / (1.0 + blur * 1.6);
}`;
export const dustFragment = `varying float vA; uniform vec3 uRim; uniform float uField; void main(){ float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(uRim * vA * 0.55 * smoothstep(0.5, 0.1, r) * (1.0 - uField), 1.0); }`;

export const quadVertex = `varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export const presentFragment = /* glsl */`
varying vec2 vUv; uniform sampler2D uMap; uniform float uField, uTime; 
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main(){
  vec2 v = vUv - 0.5; float k = dot(v, v); vec2 shift = v * k * 0.006 * (1.0 - uField);
  vec3 c = vec3(texture2D(uMap, vUv + shift).r, texture2D(uMap, vUv).g, texture2D(uMap, vUv - shift).b);
  vec3 film = c / (1.0 + max(c - 0.55, 0.0) * 0.8);            // soft shoulder on the dark sets only
  c = clamp(mix(film * (1.0 - k * 0.95), c, uField), 0.0, 1.0); // paper must stay exactly paper
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  float g = hash(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5;
  gl_FragColor = vec4(c + g * mix(0.030, 0.004, uField), 1.0);
}`;
