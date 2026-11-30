// sol-plan-surf.js: the Planning surface in one place, as GLSL (dots, lines and stream points) and as a JS mirror (machines, checks).
// The displayed ground in Planning is a pure function of (x, z) and four numbers (uPlanA / uPlanB):
//   existing ground  hE = hF + edit delta (the visitor's dig stays)          design  hD
//   current surface  hC = mix(hE, hD, q)   q = this point's share of the progress (a slow wave along the haul line)
//   displayed        y  = yref + (hC - yref) * gain      gain = lift * K_EXAG (0 flat drawing, K with the relief shown larger)
// Everything that sits on the ground (dots, contour lines, outlines, stream points) calls this one function, so nothing floats.
import { SITE, hF, hD, H_GLSL, D_GLSL } from './sol-terrain.js';

export const PLAN = {
  K: 2.0,                                   // vertical exaggeration at full lift (hills and valleys read; other tabs keep true heights)
  yref: 0.6,                                // m: the height the flat drawing sits at (about the site's mean ground)
  bx: 9, bz: -7.5, bhx: 43, bhz: 32,          // site boundary: centre and half sizes (m); everything in Planning stays inside it
  stag: 0.35,                               // how far the progress wave leads and lags across the site (share of the run)
  tol: 0.08,                                // m: within this of target the tint is zero (neutral)
};
// the wave runs along the haul line, pit to pad
const dx = SITE.pad.x - SITE.pit.x, dz = SITE.pad.z - SITE.pit.z, dl = Math.hypot(dx, dz);
PLAN.dirx = dx / dl; PLAN.dirz = dz / dl; PLAN.ext = 55;

const f = v => (Math.abs(v) < 1e-6 ? '0.' : v.toFixed(4));

// the edit field's bilinear fetch (the same as createField().at): R = height delta, G = track marks
export const FIELD_GLSL = /* glsl */ `
uniform sampler2D uField; uniform vec4 uFieldT;
vec4 fieldAt(vec2 p, out vec2 grad){
  vec2 u = (p - uFieldT.xy) / uFieldT.z - .5; grad = vec2(0.);
  if (u.x < 0. || u.y < 0. || u.x > uFieldT.w - 1.01 || u.y > uFieldT.w - 1.01) return vec4(0.);
  ivec2 i = ivec2(u); vec2 f = u - vec2(i);
  vec2 a = texelFetch(uField, i, 0).rg, b = texelFetch(uField, i + ivec2(1, 0), 0).rg, c = texelFetch(uField, i + ivec2(0, 1), 0).rg, d = texelFetch(uField, i + ivec2(1, 1), 0).rg;
  grad = vec2(mix(b.r - a.r, d.r - c.r, f.y), mix(c.r - a.r, d.r - b.r, f.x)) / uFieldT.z;
  return vec4(mix(mix(a, b, f.x), mix(c, d, f.x), f.y), 0., 0.);
}`;

// needs H_GLSL, D_GLSL and FIELD_GLSL above it. uPlanA = (gain, progress, tint, fade), uPlanB = (yref, lift, 0, 0)
export const PLAN_GLSL = /* glsl */ `
uniform vec4 uPlanA, uPlanB;
float planQ(vec2 p){
  float late = clamp(dot(p, vec2(${f(PLAN.dirx)}, ${f(PLAN.dirz)})) / ${f(PLAN.ext * 2)} + .5 - dot(vec2(${f(SITE.centre.x)}, ${f(SITE.centre.z)}), vec2(${f(PLAN.dirx)}, ${f(PLAN.dirz)})) / ${f(PLAN.ext * 2)}, 0., 1.);
  float q = clamp(uPlanA.y*(1. + ${f(PLAN.stag)}) - ${f(PLAN.stag)}*late, 0., 1.);
  return q*q*(3. - 2.*q);
}
// displayed height at p; tgt > .5 gives the target grade instead of the current surface
float planDisp(vec2 p, float tgt){
  float h0 = hF(p); vec2 fg; vec4 fd = fieldAt(p, fg);
  float hE = h0 + fd.x - fd.y*.05, hT = hD(p, h0), hC = tgt > .5 ? hT : mix(hE, hT, planQ(p));
  return uPlanB.x + (hC - uPlanB.x)*uPlanA.x;
}`;
export const SURF_GLSL = H_GLSL + D_GLSL + FIELD_GLSL + PLAN_GLSL;

// ---------------------------------------------------------------- JS mirror (same maths; checked against the GPU by qa.plan.parity)
const sstep = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export function planLate(x, z) {
  return Math.min(1, Math.max(0, ((x - SITE.centre.x) * PLAN.dirx + (z - SITE.centre.z) * PLAN.dirz) / (PLAN.ext * 2) + 0.5));
}
export function planQ(prog, x, z) {
  const q = Math.min(1, Math.max(0, prog * (1 + PLAN.stag) - PLAN.stag * planLate(x, z)));
  return q * q * (3 - 2 * q);
}
// existing ground with the visitor's dig (field may be null: the analytic ground only)
export const planExist = (field, x, z) => hF(x, z) + (field ? field.at(x, z, 0) - field.at(x, z, 1) * 0.05 : 0);
// current surface in real metres (what is left to cut or fill is this minus hD)
export function planCur(field, x, z, prog) {
  const hE = planExist(field, x, z), hT = hD(x, z);
  return hE + (hT - hE) * planQ(prog, x, z);
}
// displayed height (world y); st = { gain, prog }
export function planDisp(field, x, z, st, target = false) {
  const hT = hD(x, z), hC = target ? hT : planCur(field, x, z, st.prog);
  return PLAN.yref + (hC - PLAN.yref) * st.gain;
}
// inside the site boundary (m of margin)
export const inSite = (x, z, m = 0) => Math.abs(x - PLAN.bx) <= PLAN.bhx - m && Math.abs(z - PLAN.bz) <= PLAN.bhz - m;
export { sstep };
