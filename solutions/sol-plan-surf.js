// sol-plan-surf.js: the Planning surface in one place, as GLSL (dots, lines, wash and stream points) and as a JS mirror (machines, checks).
// The target grade is ONE FLAT LEVEL inside the site boundary (the area mean of the existing ground there, so cut and fill balance); the site is
// graded to it by four cut-to-fill pairings (hill into its neighbouring valley), each with its own progress. The displayed ground in Planning is a
// pure function of (x, z) and a few numbers (uPlanA / uPlanB / uPlanC):
//   existing ground  hE = hF + edit delta (the visitor's dig stays)          target  L (flat, uPlanB.z)
//   current surface  hC = mix(hE, L, q)   q = the pairings' progress blended by distance to their hill and valley centres, times the site mask
//   displayed        y  = yref + (hC - yref) * gain      gain = lift * K_EXAG (0 flat drawing, K with the relief shown larger)
// Everything that sits on the ground (dots, contour lines, outlines, wash, stream points) calls this one function, so nothing floats.
import { hF, H_GLSL, D_GLSL } from './sol-terrain.js';

export const PLAN = {
  K: 2.0,                                   // vertical exaggeration at full lift (hills and valleys read; other tabs keep true heights)
  yref: 0.6,                                // m: the height the flat drawing sits at (about the site's mean ground)
  bx: 9, bz: -7.5, bhx: 43, bhz: 32,          // site boundary: centre and half sizes (m); everything in Planning stays inside it
  tol: 0.08,                                // m: within this of target the tint is zero (neutral)
  edge: 3,                                  // m: the grading mask fades out over this distance outside the boundary
};
// the four pairings: [x, z, pairing] for each hill centre (first four) and each valley centre it drains into (last four), and the blend radius
//   0 the central ridge  -> the big western valley (excavator and two trucks)      1 the top-left hill's east half -> the northern valley (dozer, pass 1)
//   2 the top-left hill's south half -> the western valley's north end (dozer, pass 2)      3 the bottom-right hill -> the right-middle valley (particles only)
export const PAIR = { R: 16, C: [[9, -3, 0], [-15, -33, 1], [-27, -27, 2], [36, 18, 3], [-16, 8, 0], [6, -33, 1], [-25, -13, 2], [38, -3, 3]] };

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

// needs H_GLSL and FIELD_GLSL above it. uPlanA = (gain, any progress, tint, fade), uPlanB = (yref, lift, level, 0), uPlanC = progress of pairings 0..3
export const PLAN_GLSL = /* glsl */ `
uniform vec4 uPlanA, uPlanB, uPlanC;
const vec3 PAIRC[8] = vec3[8](${PAIR.C.map(c => `vec3(${f(c[0])}, ${f(c[1])}, ${c[2]}.)`).join(', ')});
float planProg(vec2 p){
  float num = 0., den = 1e-4;
  for (int i = 0; i < 8; i++) {
    vec2 d = (p - PAIRC[i].xy) / ${f(PAIR.R)}; float w = exp(-dot(d, d)), k = PAIRC[i].z;
    num += w*(k < .5 ? uPlanC.x : k < 1.5 ? uPlanC.y : k < 2.5 ? uPlanC.z : uPlanC.w); den += w;
  }
  return num / den;
}
float planIn(vec2 p){ vec2 bq = abs(p - vec2(${f(PLAN.bx)}, ${f(PLAN.bz)})) - vec2(${f(PLAN.bhx)}, ${f(PLAN.bhz)}); return 1. - smoothstep(0., ${f(PLAN.edge)}, max(bq.x, bq.y)); }
float planQ(vec2 p){ if (uPlanA.y <= 0.) return 0.; float q = planProg(p); return q*q*(3. - 2.*q)*planIn(p); }
// the current surface in real metres (what is left to cut or fill is this minus the level)
float planCurH(vec2 p){
  float h0 = hF(p); vec2 fg; vec4 fd = fieldAt(p, fg);
  return mix(h0 + fd.x - fd.y*.05, uPlanB.z, planQ(p));
}
// displayed height at p; tgt > .5 gives the target level instead of the current surface
float planDisp(vec2 p, float tgt){
  float hC = tgt > .5 ? uPlanB.z : planCurH(p);
  return uPlanB.x + (hC - uPlanB.x)*uPlanA.x;
}`;
export const SURF_GLSL = H_GLSL + D_GLSL + FIELD_GLSL + PLAN_GLSL;

// ---------------------------------------------------------------- JS mirror (same maths; checked against the GPU by check-plan.mjs)
const sstep = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export function planProg(pp, x, z) {
  let num = 0, den = 1e-4;
  for (let i = 0; i < PAIR.C.length; i++) { const c = PAIR.C[i], dx = (x - c[0]) / PAIR.R, dz = (z - c[1]) / PAIR.R, w = Math.exp(-(dx * dx + dz * dz)); num += w * pp[c[2]]; den += w; }
  return num / den;
}
export function planIn(x, z) {
  const bx = Math.abs(x - PLAN.bx) - PLAN.bhx, bz = Math.abs(z - PLAN.bz) - PLAN.bhz;
  return 1 - sstep(0, PLAN.edge, Math.max(bx, bz));
}
export function planQ(pp, x, z) {
  if (pp[0] <= 0 && pp[1] <= 0 && pp[2] <= 0 && pp[3] <= 0) return 0;
  const q = planProg(pp, x, z); return q * q * (3 - 2 * q) * planIn(x, z);
}
// existing ground with the visitor's dig (field may be null: the analytic ground only)
export const planExist = (field, x, z) => hF(x, z) + (field ? field.at(x, z, 0) - field.at(x, z, 1) * 0.05 : 0);
// the flat target level: the area mean of the existing ground over the boundary (cells of cs m), so cut equals fill
export function planLevel(field, cs = 2) {
  const nx = Math.ceil(2 * PLAN.bhx / cs), nz = Math.ceil(2 * PLAN.bhz / cs); let s = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) s += planExist(field, PLAN.bx - PLAN.bhx + (i + 0.5) * cs, PLAN.bz - PLAN.bhz + (j + 0.5) * cs);
  return s / (nx * nz);
}
// current surface in real metres; st = { pp (progress per pairing), level }
export function planCur(field, x, z, st) {
  const hE = planExist(field, x, z);
  return hE + (st.level - hE) * planQ(st.pp, x, z);
}
// displayed height (world y); st = { gain, pp, level }
export function planDisp(field, x, z, st, target = false) {
  const hC = target ? st.level : planCur(field, x, z, st);
  return PLAN.yref + (hC - PLAN.yref) * st.gain;
}
// inside the site boundary (m of margin)
export const inSite = (x, z, m = 0) => Math.abs(x - PLAN.bx) <= PLAN.bhx - m && Math.abs(z - PLAN.bz) <= PLAN.bhz - m;
export { sstep };
