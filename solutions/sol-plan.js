// sol-plan.js: the Planning sequence (scene mode 0). A self-playing loop with its own clock, four steps:
//   0 Drawing  (0 to 0.9 s)   a short beat: the site drawing is ALREADY tilted into the 3D shot (same camera as the end of the old tilt) and lies flat as a sheet (dot field + contour lines); it fades in and the contours draw on fast. No camera or sheet motion.
//   1 Terrain  (0.9 to 5.9)   the relief rises out of the sheet (0.9 to 4.7); the contours stay on the surface
//   2 Cut/fill (5.9 to 10.9)  the target grade (ONE flat level, the area mean, so cut = fill) appears; the ground tints red above it, blue below it
//   3 Simulate (10.9 to 19.9) our machines carry it out in four hill-into-valley pairings, work fronts spread over the whole site; material streams cut to fill, red lowers, blue rises, the site ends flat
// then a 1.5 s hold on the end frame and the loop restarts (21.4 s). The camera is the tilted shot from t = 0 on, so the restart never shows a flat view. Everything on screen is a pure function of the sequence time t
// (planState below, the surface in sol-plan-surf.js, the machines in sol-plan-mach.js), so a seek or a jump needs no history. The only
// live input is the edit field (the visitor's dig), which solutions.js freezes while Planning is up. Nothing leaves the site boundary.
import { hF } from './sol-terrain.js';
import { PLAN, PAIR, SURF_GLSL, planDisp, planCur, planExist, planLevel, inSite, sstep } from './sol-plan-surf.js';
import { lineSet, LINE_VS } from './sol-fx.js';
import { solveArm } from './sol-game.js';
import { HAUL } from './sol-machines.js';
import { DUR, MS, FRONTS, TRK, makeMach, planMachines, pairProg } from './sol-plan-mach.js';

const D1 = 0.9, SH = 2.5 - D1;   // step 0 is a 0.9 s beat; SH = how much earlier everything after it starts than in the version with the flat intro (2.5 s)
export const STEP_T = [0, D1, 5.9, 10.9], STEP_END = [D1, 5.9, 10.9, 19.9];
export const RUN = 19.9, HOLD = 1.5, TOTAL = RUN + HOLD, DAYS = 9, STEPS = 4;
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const LOOKK = ['fogD', 'siteR', 'siteW', 'minS', 'sizeK', 'near', 'moteA', 'skyA', 'moteW', 'maxPx'];

// ---------------------------------------------------------------- the sequence as a pure function of t
const sst5 = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10));   // smootherstep: C2, no speed jump at either end
export function planState(t, o) {
  t = t < 0 ? 0 : t > TOTAL ? TOTAL : t;
  const tt = t > RUN ? RUN : t;   // the hold shows the end frame
  o.t = t;
  const step = tt < STEP_T[1] ? 0 : tt < STEP_T[2] ? 1 : tt < STEP_T[3] ? 2 : 3;
  o.step = step; o.stepT = clamp01((tt - STEP_T[step]) / (STEP_END[step] - STEP_T[step]));
  const to = tt + SH;                                                         // the clock of the old sequence (with the flat intro), for everything after step 0
  o.reveal = clamp01(tt / 0.8); o.bound = clamp01(tt / 0.5);                  // contours and boundary draw on fast, inside the beat
  o.sheet = 0;                                                                // no flat-drawing sheet border, title or elevation labels (they only fit the top-down view; kept in the state for the HUD)
  o.cam = 1;                                                                  // the tilted 3D shot from the first frame (the pose the old tilt ended in); the fit, the lens and the sheet margin follow
  o.lift = sst5((tt - D1) / 3.8);                                             // the relief rises out of the flat sheet, 0.9 to 4.7
  o.gain = o.lift * PLAN.K;
  o.orbit = 0.26 * sst5((to - 7.5) / 7.0) * (1 - sst5((to - 14.5) / 7.0));    // a slow swing out and back from step 2 on: the end frame is square on
  o.zoom = 0;
  o.target = sstep(7.5, 8.7, to);                                             // the target plane fades in
  const tau = tt > STEP_T[3] ? tt - STEP_T[3] : 0;
  o.tau = tau;
  let sum = 0;
  for (let k = 0; k < 4; k++) {
    const p = pairProg(k, tau); o.pp[k] = p; sum += p;                         // each event of a pairing's machines (a tip, a push) moves its share
    o.pf[k] = sstep(0.3, 1.0, tau) * (1 - sstep(8.0, 8.8, tau));              // material streaming along pairing k
  }
  o.prog = sum / 4;                                                           // mean share of the cut and fill moved
  o.tint = sstep(8.2, 10.4, to) * (1 - sstep(8.0, 9.0, tau));                // red / blue colour: in at step 2, gone as grade is reached
  o.labels = sstep(9.6, 10.6, to) * (1 - sstep(0, 0.6, tau));                // volume labels: step 2 only (gone in the first 0.6 s of Simulate, before the machines are in)
  o.flow = sstep(0.3, 1.2, tau);                                              // material streaming (per pairing: pf)
  o.mach = sstep(0, 0.6, tau);                                                // machines fade in as the step starts
  o.fade = sstep(0, 0.4, t) * (1 - sstep(TOTAL - 0.4, TOTAL, t));            // short dip across the loop restart (no hard cut)
  o.hole = sstep(0.9, 1.6, tt) * (1 - sstep(0.55, 0.95, o.prog));            // the visitor's dig outline
  return o;
}
export const makePlanState = () => planState(0, { t: 0, step: 0, stepT: 0, reveal: 0, bound: 0, sheet: 0, cam: 0, lift: 0, gain: 0, orbit: 0, zoom: 0, target: 0, tau: 0, pp: new Float64Array(4), pf: new Float64Array(4), prog: 0, tint: 0, labels: 0, flow: 0, mach: 0, fade: 0, hole: 0 });
// camera pose for state st: the aim point and yaw are fixed (the site's centre never moves on screen), the pitch tilts from straight down (A) to the 3D shot (B) in
// step 1 and the lens eases with it; the swing out and back is added to the yaw. The distance is not here: solutions.js fits it to the band every frame (planFit).
export function planCam(st, A, B, o) {
  const k = st.cam;
  o.tx = B.tx; o.ty = B.ty; o.tz = B.tz; o.yaw = A.yaw + st.orbit; o.pitch = lerp(A.pitch, B.pitch, k); o.fov = lerp(A.fov, B.fov, k); o.dist = B.dist; o.sy = B.sy;
  for (let i = 0; i < LOOKK.length; i++) { const n = LOOKK[i]; o[n] = B[n]; }
  return o;
}

// ---------------------------------------------------------------- shaders: the plan line (on the displayed surface) and the stream point
function planLineMaterial(THREE, U, RES, PRU, color, { width = 1, surf = 0, lift = 0.06, fadeQ = 0 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uW: { value: width }, uOpacity: { value: 0 }, uReveal: { value: 1 }, uSurf: { value: surf }, uLift: { value: lift }, uFadeQ: { value: fadeQ },
      uRes: RES, uPR: PRU, uField: U.uField, uFieldT: U.uFieldT, uPlanA: U.uPlanA, uPlanB: U.uPlanB, uPlanC: U.uPlanC },
    transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec3 aOther; attribute vec2 aSE; attribute float aT, aK; uniform vec2 uRes; uniform float uW, uPR, uSurf, uLift, uFadeQ; varying float vD, vT, vK, vF;
      ${SURF_GLSL}
      ${LINE_VS}
      vec3 onSurf(vec3 q){ return vec3(q.x, planDisp(q.xz, uSurf) + uLift, q.z); }   // the line's height is the surface's (the dots' own function)
      void main(){
        vec4 p = projectionMatrix*modelViewMatrix*vec4(onSurf(position), 1.), q = projectionMatrix*modelViewMatrix*vec4(onSurf(aOther), 1.);
        vec2 h = uRes*.5; float d;
        vec2 o = lineOff(p.xy / p.w*h, q.xy / q.w*h, aSE, uW*uPR*(.75 + .5*aK), d); vD = d; vT = aT; vK = aK;
        vF = 1. - uFadeQ*smoothstep(.72, .97, planQ(position.xz));   // contours vanish where the ground has reached the flat target
        p.xy += o / h*p.w; gl_Position = p;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uW, uPR, uOpacity, uReveal; varying float vD, vT, vK, vF;
      void main(){
        float a = clamp(uW*uPR*(.75 + .5*vK)*.5 + .5 - abs(vD), 0., 1.)*uOpacity;
        a *= (1. - smoothstep(uReveal - .06, uReveal, vT))*vF;
        if (a < .004) discard;
        gl_FragColor = vec4(uColor*(.7 + .5*vK), a);
      }`,
  });
}
function streamMaterial(THREE, U, PRU) {
  return new THREE.ShaderMaterial({
    uniforms: { uTau: { value: 0 }, uFlow: { value: 0 }, uPairF: { value: new THREE.Vector4() }, uPx: U.uPx, uPR: PRU, uPCut: U.uPCut, uPFill: U.uPFill, uField: U.uField, uFieldT: U.uFieldT, uPlanA: U.uPlanA, uPlanB: U.uPlanB, uPlanC: U.uPlanC },
    transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      attribute vec2 aDst; attribute vec4 aP; uniform float uTau, uFlow, uPx, uPR; uniform vec4 uPairF; uniform vec3 uPCut, uPFill; varying vec4 vC;
      ${SURF_GLSL}
      void main(){
        // one particle: from its cut point to its fill point (both on the site, in its own pairing) on a low arc over the displayed ground, looping while that pairing moves material
        float pk = floor(aP.w), rn = aP.w - pk, pf = pk < .5 ? uPairF.x : pk < 1.5 ? uPairF.y : pk < 2.5 ? uPairF.z : uPairF.w;
        float u = fract(uTau / aP.y + aP.x), len = distance(position.xz, aDst);
        vec2 xz = mix(position.xz, aDst, u);
        float y = planDisp(xz, 0.) + .3 + 3.*u*(1. - u)*(1. + .04*len);
        vec4 mv = modelViewMatrix*vec4(xz.x, y, xz.y, 1.); gl_Position = projectionMatrix*mv;
        float a = uFlow*pf*uPlanA.w*smoothstep(0., .1, u)*(1. - smoothstep(.88, 1., u))*(.6 + .4*rn);
        vC = vec4(mix(uPCut, uPFill, smoothstep(.15, .85, u))*1.8, a);
        gl_PointSize = a < .01 ? 0. : clamp(aP.z*uPx / max(.1, -mv.z), 2., 8.)*uPR;
      }`,
    fragmentShader: /* glsl */ `
      varying vec4 vC;
      void main(){ float d = length(gl_PointCoord - .5), a = vC.a*smoothstep(.5, .15, d); if (a < .004) discard; gl_FragColor = vec4(vC.rgb, a); }`,
  });
}
// the wash: a soft translucent sheet draped on the displayed ground inside the boundary, red where it is above the target, blue below, deeper for more
// (so the cut and fill read as fields, not just dots). Its vertices use the same surface function as everything else.
function washMaterial(THREE, U) {
  return new THREE.ShaderMaterial({
    uniforms: { uWash: { value: 0 }, uPCut: U.uPCut, uPFill: U.uPFill, uField: U.uField, uFieldT: U.uFieldT, uPlanA: U.uPlanA, uPlanB: U.uPlanB, uPlanC: U.uPlanC },
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying float vC;
      ${SURF_GLSL}
      void main(){
        vec2 p = position.xz; float hC = planCurH(p);
        vC = (hC - uPlanB.z)*planIn(p);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p.x, uPlanB.x + (hC - uPlanB.x)*uPlanA.x + .04, p.y, 1.);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uPCut, uPFill; uniform vec4 uPlanA; uniform float uWash; varying float vC;
      void main(){
        float aT = abs(vC), a = uWash*uPlanA.z*uPlanA.w*smoothstep(${PLAN.tol.toFixed(3)}, ${(PLAN.tol * 3).toFixed(3)}, aT)*(.35 + .65*smoothstep(.1, 1.5, aT));
        if (a < .003) discard;
        gl_FragColor = vec4((vC > 0. ? uPCut : uPFill)*1.15, a);
      }`,
  });
}

// ---------------------------------------------------------------- geometry builders
// contours of the existing ground (analytic hF) over the site boundary: marching squares, every `interval` m, every 4th an index contour.
// Segments are [x0, level, z0, x1, level, z1, t, k]: the level rides in y (the shader puts the line on the surface), t = draw-on order, k = weight.
function* contoursGen(step, interval) {
  const x0 = PLAN.bx - PLAN.bhx, z0 = PLAN.bz - PLAN.bhz, nx = Math.round(2 * PLAN.bhx / step) + 1, nz = Math.round(2 * PLAN.bhz / step) + 1;
  const H = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) { if ((j & 7) === 0) yield; for (let i = 0; i < nx; i++) H[j * nx + i] = hF(x0 + i * step, z0 + j * step); }
  let lo = 1e9, hi = -1e9; for (let i = 0; i < H.length; i++) { lo = Math.min(lo, H[i]); hi = Math.max(hi, H[i]); }
  const out = [], X = i => x0 + i * step, Z = j => z0 + j * step, lp = (a, b, va, vb, L) => a + (b - a) * ((L - va) / (vb - va));
  const SEG = { 1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 0], [1, 2]], 6: [[0, 2]], 7: [[3, 2]], 8: [[2, 3]], 9: [[0, 2]], 10: [[0, 1], [2, 3]], 11: [[1, 2]], 12: [[1, 3]], 13: [[0, 1]], 14: [[0, 3]] };
  for (let j = 0; j < nz - 1; j++) {
    if ((j & 7) === 0) yield;
    for (let i = 0; i < nx - 1; i++) {
      const a = H[j * nx + i], b = H[j * nx + i + 1], c = H[(j + 1) * nx + i + 1], d = H[(j + 1) * nx + i];
      const mn = Math.min(a, b, c, d), mx = Math.max(a, b, c, d);
      for (let li = Math.floor(mn / interval) + 1; li * interval <= mx; li++) {
        const L = li * interval, code = (a > L ? 1 : 0) | (b > L ? 2 : 0) | (c > L ? 4 : 0) | (d > L ? 8 : 0), sg = SEG[code]; if (!sg) continue;
        const xa = X(i), xb = X(i + 1), za = Z(j), zb = Z(j + 1);
        const e = [[lp(xa, xb, a, b, L), za], [xb, lp(za, zb, b, c, L)], [lp(xa, xb, d, c, L), zb], [xa, lp(za, zb, a, d, L)]];
        const major = ((li % 4) + 4) % 4 === 0;
        for (const [p, q] of sg) {
          const t = 0.72 * ((e[p][0] + e[q][0]) / 2 - x0) / (2 * PLAN.bhx) + 0.28 * (L - lo) / (hi - lo);   // a plotter sweep west to east, a little by level
          out.push(e[p][0], L, e[p][1], e[q][0], L, e[q][1], t, major ? 1.7 : 0.8);
        }
      }
    }
  }
  return out;
}
// a polyline in segments about `sub` m long (the shader drapes every vertex, so short pieces follow the relief); returns the next segment index
function polyline(set, i, pts, closed, sub, t0 = 0, t1 = 0, k = 1) {
  const n = pts.length - (closed ? 0 : 1); let L = 0; for (let a = 0; a < n; a++) { const p = pts[a], q = pts[(a + 1) % pts.length]; L += Math.hypot(q[0] - p[0], q[1] - p[1]); }
  let acc = 0;
  for (let a = 0; a < n; a++) {
    const p = pts[a], q = pts[(a + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(l / sub));
    for (let s = 0; s < m; s++) {
      const f0 = s / m, f1 = (s + 1) / m;
      set.set(i++, lerp(p[0], q[0], f0), 0, lerp(p[1], q[1], f0), lerp(p[0], q[0], f1), 0, lerp(p[1], q[1], f1), lerp(t0, t1, (acc + l * f0) / L), lerp(t0, t1, (acc + l * f1) / L), k);
    }
    acc += l;
  }
  return i;
}
const rng = seed => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

export async function createPlan({ THREE, scene, U, RES, PRU, TU, field, pal, low, phone, P, exc, loader, roller, trucks, haul, dig, spawn }) {
  // ------------------------------------------------------------------ uniforms the dot, line and stream shaders read
  // (U.uPlanA gain/progress/tint/fade and U.uPlanB yref/lift live in solutions.js's U: the dot material is built before the plan)
  const st = makePlanState(), clk = { t: 0, playing: true, step: -1, evT: 0 };
  const col = h => new THREE.Color(h);

  // ------------------------------------------------------------------ lines
  const L = (color, width, maxSeg, opts) => { const s = lineSet(THREE, planLineMaterial(THREE, U, RES, PRU, color, { width, ...opts }), maxSeg); s.mesh.renderOrder = 4; s.mesh.visible = false; scene.add(s.mesh); return s; };
  await P.step();
  const cSegs = await P.run(contoursGen(low ? 1.2 : 0.8, 0.5));
  const contours = L(col(pal.accent), 1, cSegs.length / 8, { fadeQ: 1 });
  await P.run((function* () { for (let i = 0, n = cSegs.length / 8; i < n; i++) { if ((i & 2047) === 0) yield; const o = i * 8; contours.set(i, cSegs[o], cSegs[o + 1], cSegs[o + 2], cSegs[o + 3], cSegs[o + 4], cSegs[o + 5], cSegs[o + 6], cSegs[o + 6], cSegs[o + 7]); } })());
  contours.commit(cSegs.length / 8);
  const bound = L(col(pal.accent), 1.2, 260);
  { const bx0 = PLAN.bx - PLAN.bhx, bx1 = PLAN.bx + PLAN.bhx, bz0 = PLAN.bz - PLAN.bhz, bz1 = PLAN.bz + PLAN.bhz; bound.commit(polyline(bound, 0, [[bx0, bz0], [bx1, bz0], [bx1, bz1], [bx0, bz1]], true, 1.5, 0, 1, 1.5)); }
  // the target plane: a flat grid of lines at the target level (8 m apart) inside a rim, drawn on the target level whatever the ground does; hills pierce it, valleys sink below it
  const target = L(col(pal.accent), 0.9, 1400, { surf: 1, lift: 0.08 });
  { const bx0 = PLAN.bx - PLAN.bhx, bx1 = PLAN.bx + PLAN.bhx, bz0 = PLAN.bz - PLAN.bhz, bz1 = PLAN.bz + PLAN.bhz; let i = polyline(target, 0, [[bx0, bz0], [bx1, bz0], [bx1, bz1], [bx0, bz1]], true, 3, 0, 0, 1.5);
    for (let x = bx0 + 8; x < bx1 - 1; x += 8) i = polyline(target, i, [[x, bz0], [x, bz1]], false, 3, 0, 0, 0.6);
    for (let z = bz0 + 8; z < bz1 - 1; z += 8) i = polyline(target, i, [[bx0, z], [bx1, z]], false, 3, 0, 0, 0.6);
    target.commit(i); }
  const holeL = L(col(pal.accent), 1.2, 900, { lift: 0.12 });   // the visitor's dig, outlined on the current surface (rebuilt at each entry)
  const lineSets = [contours, bound, target, holeL];
  // the wash (a draped sheet under the dots, tinted by cut and fill)
  const WS = 1.5, WNX = Math.round(2 * PLAN.bhx / WS) + 1, WNZ = Math.round(2 * PLAN.bhz / WS) + 1;
  const wGeo = new THREE.BufferGeometry(), wPos = new Float32Array(WNX * WNZ * 3), wIdx = new Uint32Array((WNX - 1) * (WNZ - 1) * 6);
  for (let j = 0; j < WNZ; j++) for (let i = 0; i < WNX; i++) { const k = (j * WNX + i) * 3; wPos[k] = PLAN.bx - PLAN.bhx + i * WS; wPos[k + 2] = PLAN.bz - PLAN.bhz + j * WS; }
  for (let j = 0, n = 0; j < WNZ - 1; j++) for (let i = 0; i < WNX - 1; i++) { const a = j * WNX + i, b = a + 1, c = a + WNX, d = c + 1; wIdx[n++] = a; wIdx[n++] = c; wIdx[n++] = b; wIdx[n++] = b; wIdx[n++] = c; wIdx[n++] = d; }
  wGeo.setAttribute('position', new THREE.BufferAttribute(wPos, 3)); wGeo.setIndex(new THREE.BufferAttribute(wIdx, 1)); wGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(PLAN.bx, 0, PLAN.bz), 1e3);
  const wMat = washMaterial(THREE, U), wash = new THREE.Mesh(wGeo, wMat); wash.frustumCulled = false; wash.renderOrder = 2; wash.visible = false; scene.add(wash);
  // index contour labels for the drawing (elevation, m): one every ~12 m along the major lines, away from the edge
  const labels = [];
  for (let i = 0, n = cSegs.length / 8; i < n && labels.length < 16; i++) {
    if (cSegs[i * 8 + 7] < 1.5) continue;
    const x = (cSegs[i * 8] + cSegs[i * 8 + 3]) / 2, z = (cSegs[i * 8 + 2] + cSegs[i * 8 + 5]) / 2; if (!inSite(x, z, 6)) continue;
    let near = false; for (let q = 0; q < labels.length; q++) if (Math.hypot(labels[q].x - x, labels[q].z - z) < 13) { near = true; break; }
    if (!near) labels.push({ x, z, y: cSegs[i * 8 + 1], text: cSegs[i * 8 + 1].toFixed(1), a: 0, p: [0, 0] });
  }

  // ------------------------------------------------------------------ stream points (material moving from cut to fill)
  const NP = low ? 700 : 1400, sPos = new Float32Array(NP * 3), sDst = new Float32Array(NP * 2), sP = new Float32Array(NP * 4);
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3)); sGeo.setAttribute('aDst', new THREE.BufferAttribute(sDst, 2)); sGeo.setAttribute('aP', new THREE.BufferAttribute(sP, 4));
  sGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  const sMat = streamMaterial(THREE, U, PRU), stream = new THREE.Points(sGeo, sMat); stream.frustumCulled = false; stream.renderOrder = 6; stream.visible = false; scene.add(stream);
  // a start state so the first warm draw has valid attributes (prep() fills the real ones)
  for (let i = 0; i < NP; i++) { sPos[i * 3] = PLAN.bx + (i % 7 - 3) * 3; sPos[i * 3 + 2] = PLAN.bz; sDst[i * 2] = PLAN.bx; sDst[i * 2 + 1] = PLAN.bz + 5; sP[i * 4 + 1] = 1.5; sP[i * 4 + 2] = 0.14; sP[i * 4 + 3] = 0.5; }

  // ------------------------------------------------------------------ prep: what the visitor's ground needs, once per entry (the edit field is frozen from then on)
  const CS = 2, CNX = Math.ceil(2 * PLAN.bhx / CS), CNZ = Math.ceil(2 * PLAN.bhz / CS), NC = CNX * CNZ;
  const cX = new Float32Array(NC), cZ = new Float32Array(NC), cD = new Float32Array(NC), cPair = new Uint8Array(NC);
  const lstC = Array.from({ length: 4 }, () => new Int32Array(NC)), cumC = Array.from({ length: 4 }, () => new Float32Array(NC)), nC = new Int32Array(4);   // per pairing: its cut cells and their cumulative depth
  const lstF = Array.from({ length: 4 }, () => new Int32Array(NC)), cumF = Array.from({ length: 4 }, () => new Float32Array(NC)), nF4 = new Int32Array(4);   // and its fill cells
  const HG = 80, hH = new Float32Array((HG + 1) * (HG + 1));   // hole sampling grid (1 m over the edit field)
  const vol = { cut: 0, fill: 0, cx: 0, cz: 0, fx: 0, fz: 0 };   // volumes (m3, equal: the target is the mean) and where the biggest cut and fill sit (label spots)
  let prepped = false, level = 0;
  const pairOf = (x, z) => { let bd = 1e9, k = 0; for (let i = 0; i < PAIR.C.length; i++) { const c = PAIR.C[i], d = (x - c[0]) * (x - c[0]) + (z - c[1]) * (z - c[1]); if (d < bd) { bd = d; k = c[2]; } } return k; };
  function bsearch(cum, n, r) { let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < r) lo = m + 1; else hi = m; } return lo; }
  function prep() {
    // the flat target level (area mean of the ground as it stands, the visitor's dig included), then the cut / fill cells over the boundary and their pairing
    level = planLevel(field, CS); dstate.level = level;
    const x0 = PLAN.bx - PLAN.bhx, z0 = PLAN.bz - PLAN.bhz; let cut = 0, fill = 0;
    nC.fill(0); nF4.fill(0);
    for (let j = 0; j < CNZ; j++) for (let i = 0; i < CNX; i++) {
      const k = j * CNX + i, x = x0 + (i + 0.5) * CS, z = z0 + (j + 0.5) * CS, d = planExist(field, x, z) - level, pk = pairOf(x, z);
      cX[k] = x; cZ[k] = z; cD[k] = d; cPair[k] = pk;
      if (d > 0) cut += d * CS * CS; else fill -= d * CS * CS;
      if (d > PLAN.tol) { lstC[pk][nC[pk]] = k; cumC[pk][nC[pk]] = (nC[pk] ? cumC[pk][nC[pk] - 1] : 0) + d; nC[pk]++; }
      else if (d < -PLAN.tol) { lstF[pk][nF4[pk]] = k; cumF[pk][nF4[pk]] = (nF4[pk] ? cumF[pk][nF4[pk] - 1] : 0) - d; nF4[pk]++; }
    }
    vol.cut = cut; vol.fill = fill;
    // label spots: the cell whose 3 x 3 block holds the most cut, and the most fill
    let bc = -1, bf = -1;
    for (let j = 1; j < CNZ - 1; j++) for (let i = 1; i < CNX - 1; i++) {
      let c3 = 0, f3 = 0;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const d = cD[(j + b) * CNX + i + a]; if (d > PLAN.tol) c3 += d; else if (d < -PLAN.tol) f3 -= d; }
      const k = j * CNX + i; if (c3 > bc) { bc = c3; vol.cx = cX[k]; vol.cz = cZ[k]; } if (f3 > bf) { bf = f3; vol.fx = cX[k]; vol.fz = cZ[k]; }
    }
    // particles: each belongs to a pairing (by that pairing's share of the cut), leaves one of its cut cells (weighted by depth) for one of its fill cells (weighted by depth)
    const rnd = rng(7); let tot = 0; const vk = [0, 0, 0, 0]; for (let k = 0; k < 4; k++) { vk[k] = nC[k] ? cumC[k][nC[k] - 1] : 0; tot += vk[k]; }
    for (let n = 0; n < NP; n++) {
      let r = rnd() * tot, pk = 0; while (pk < 3 && r > vk[pk]) { r -= vk[pk]; pk++; }
      if (!nC[pk] || !nF4[pk]) { pk = vk.indexOf(Math.max(vk[0], vk[1], vk[2], vk[3])); }
      const co = lstC[pk][bsearch(cumC[pk], nC[pk], rnd() * cumC[pk][nC[pk] - 1])], cf = nF4[pk] ? lstF[pk][bsearch(cumF[pk], nF4[pk], rnd() * cumF[pk][nF4[pk] - 1])] : co;
      const ox = cX[co] + (rnd() - 0.5) * CS, oz = cZ[co] + (rnd() - 0.5) * CS;
      const dx = Math.min(PLAN.bx + PLAN.bhx - 1, Math.max(PLAN.bx - PLAN.bhx + 1, cX[cf] + (rnd() - 0.5) * CS)), dz = Math.min(PLAN.bz + PLAN.bhz - 1, Math.max(PLAN.bz - PLAN.bhz + 1, cZ[cf] + (rnd() - 0.5) * CS));
      const dist = Math.hypot(dx - ox, dz - oz);
      sPos[n * 3] = ox; sPos[n * 3 + 1] = 0; sPos[n * 3 + 2] = oz; sDst[n * 2] = dx; sDst[n * 2 + 1] = dz;
      sP[n * 4] = rnd(); sP[n * 4 + 1] = Math.max(1.1, dist / 10); sP[n * 4 + 2] = 0.1 + rnd() * 0.08; sP[n * 4 + 3] = pk + Math.min(0.99, rnd());
    }
    sGeo.attributes.position.needsUpdate = sGeo.attributes.aDst.needsUpdate = sGeo.attributes.aP.needsUpdate = true;
    // the dug hole: marching squares of the edit delta at -0.25 m on a 1 m grid, drawn as short dashes
    const fx0 = field.ox, fz0 = field.oz, W = HG + 1; let n = 0;
    for (let j = 0; j <= HG; j++) for (let i = 0; i <= HG; i++) hH[j * W + i] = field.at(fx0 + i, fz0 + j, 0);
    const LV = -0.25, lp = (a, b, va, vb) => a + (b - a) * ((LV - va) / (vb - va));
    for (let j = 0; j < HG && n < 880; j++) for (let i = 0; i < HG && n < 880; i++) {
      const a = hH[j * W + i], b = hH[j * W + i + 1], c = hH[(j + 1) * W + i + 1], d = hH[(j + 1) * W + i];
      const code = (a < LV ? 1 : 0) | (b < LV ? 2 : 0) | (c < LV ? 4 : 0) | (d < LV ? 8 : 0); if (code === 0 || code === 15) continue;
      const xa = fx0 + i, xb = xa + 1, za = fz0 + j, zb = za + 1;
      const e0x = lp(xa, xb, a, b), e0z = za, e1x = xb, e1z = lp(za, zb, b, c), e2x = lp(xa, xb, d, c), e2z = zb, e3x = xa, e3z = lp(za, zb, a, d);
      const seg = (px, pz, qx, qz) => { if (n < 900) holeL.set(n++, px, 0, pz, qx, 0, qz, 0, 0, 1.4); };
      switch (code) { case 1: case 14: seg(e3x, e3z, e0x, e0z); break; case 2: case 13: seg(e0x, e0z, e1x, e1z); break; case 3: case 12: seg(e3x, e3z, e1x, e1z); break; case 4: case 11: seg(e1x, e1z, e2x, e2z); break;
        case 5: seg(e3x, e3z, e0x, e0z); seg(e1x, e1z, e2x, e2z); break; case 6: case 9: seg(e0x, e0z, e2x, e2z); break; case 7: case 8: seg(e3x, e3z, e2x, e2z); break; case 10: seg(e0x, e0z, e1x, e1z); seg(e2x, e2z, e3x, e3z); break; default: }
    }
    holeL.commit(n); prepped = true;
  }

  // ------------------------------------------------------------------ machines: pose from the pure plan, on the displayed surface
  const M = makeMach(), dstate = { gain: 0, pp: st.pp, level: 0 };
  const dispAt = (x, z) => planDisp(field, x, z, dstate);
  const ARM = { a1: 0, a2: 0, a3: 0, pe: 0 };
  function seatXZ(m, x, z, yaw, e, w, kk = 0.8) {   // as crew.js seat(): height from four points, tilt from their slopes
    const fx = Math.cos(yaw), fz = -Math.sin(yaw);
    const gF = dispAt(x + fx * e, z + fz * e), gB = dispAt(x - fx * e, z - fz * e), gR = dispAt(x - fz * w, z + fx * w), gL = dispAt(x + fz * w, z - fx * w);
    m.root.position.set(x, (gF + gB + gR + gL) / 4 - 0.05, z);
    m.root.rotation.set(-Math.atan((gR - gL) / (2 * w)) * kk, yaw, Math.atan((gF - gB) / (2 * e)) * kk);
  }
  const NU = 13, NW = 7, HB = HAUL.bed;
  const hMax = (a, b) => { const u = a / (NU - 1), w = b / (NW - 1), cu = Math.sin(Math.PI * Math.min(1, u * 1.15)), cw = Math.sin(Math.PI * w); return (HB.rail - HB.floor) * (0.55 + 0.45 * Math.min(1, cw * 2)) + 0.5 * Math.pow(cu * cw, 0.6); };
  const HMX = new Float32Array(NU * NW); for (let b = 0; b < NW; b++) for (let a = 0; a < NU; a++) HMX[b * NU + a] = hMax(a, b);
  let heapsOwned = false;
  function heapWrite(h, frac, drain) {   // the load in the body: its height per grid point, from the load share and how much of it has slid out of the tail
    const pos = h.g.attributes.position.array; let top = 0;
    for (let b = 0; b < NW; b++) for (let a = 0; a < NU; a++) {
      const keep = Math.min(1, Math.max(0, (a / (NU - 1) - 1.15 * drain) * 5 + 1)), v = HMX[b * NU + a] * frac * keep;
      pos[(b * NU + a) * 3 + 1] = HB.floor - HAUL.hinge[1] + 0.02 + v; if (v > top) top = v;
    }
    h.g.attributes.position.needsUpdate = true; h.grp.visible = top > 0.02;
  }
  function heapRestore() {   // hand the heaps back to the haul sim exactly as it left them
    for (let i = 0; i < 2; i++) {
      const h = haul.trucks[i].heap; if (!h) continue; const pos = h.g.attributes.position.array; let top = 0;
      for (let k = 0; k < NU * NW; k++) { pos[k * 3 + 1] = HB.floor - HAUL.hinge[1] + 0.02 + h.cur[k]; if (h.cur[k] > top) top = h.cur[k]; }
      h.g.attributes.position.needsUpdate = true; h.grp.visible = top > 0.02;
    }
    for (const h of ownHeaps) h.grp.visible = false;
    heapsOwned = false;
  }
  // ------------------------------------------------------------------ the crew: the live machines plus (desktop) a second excavator, two more trucks and a second dozer, the same models
  // (shared geometry, their own materials of the same programs). The plan seats them all on the displayed surface. Setting-opacity order (setOp): 0 excavator A, 1 dozer 1, 2 roller,
  // 3 and 4 trucks 0 and 1, 5 excavator B, 6 dozer 2, 7 and 8 trucks 2 and 3. Phones keep the live five.
  // These are drawn at their true size: this is a diagram of the plan, but with the whole site in frame a truck is already 180 px long on a desktop stage.
  const ownHeaps = [];
  function makeHeap(m) {   // a load for a truck the haul sim does not own (as sol-haul.js makeHeap: a mound over the body floor, same material kind and the truck's line material)
    const pos = new Float32Array(NU * NW * 3), idx = [], edg = [];
    for (let b = 0; b < NW; b++) for (let a = 0; a < NU; a++) { const k = (b * NU + a) * 3; pos[k] = HB.x0 + 0.08 + (HB.x1 - HB.x0 - 0.16) * a / (NU - 1) - HAUL.hinge[0]; pos[k + 1] = HB.floor - HAUL.hinge[1]; pos[k + 2] = (b / (NW - 1) - 0.5) * 2 * (HB.z - 0.06); }
    for (let b = 0; b + 1 < NW; b++) for (let a = 0; a + 1 < NU; a++) { const k = b * NU + a; idx.push(k, k + NU, k + 1, k + 1, k + NU, k + NU + 1); if (b > 0) edg.push(k, k + 1); if (a > 0) edg.push(k, k + NU); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx); g.computeBoundingSphere(); g.boundingSphere.radius += 2;
    const e = new THREE.BufferGeometry(); e.setAttribute('position', g.attributes.position); e.setIndex(edg); e.boundingSphere = g.boundingSphere.clone();
    const mat = new THREE.MeshBasicMaterial({ color: 0x9a7452, transparent: true, opacity: 1 });
    const grp = new THREE.Group(); grp.visible = false;
    grp.add(Object.assign(new THREE.Mesh(g, mat), { renderOrder: 3 }), Object.assign(new THREE.LineSegments(e, m.line), { renderOrder: 3 }));
    m.bed.add(grp); const h = { grp, g, e, mat }; ownHeaps.push(h); return h;
  }
  const mkLoad = m => {   // the bucket's load for an excavator the dig game does not drive: a few dirt points in the bucket (as sol-game.js), shown by showLoadB
    const lp = new Float32Array(90 * 3); for (let k = 0; k < 90; k++) { lp[k * 3] = 0.45 + ((k * 37) % 100) / 125; lp[k * 3 + 1] = -0.7 + ((k * 53) % 100) / 143; lp[k * 3 + 2] = (((k * 29) % 100) / 100 - 0.5); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(lp, 3));
    const mat = new THREE.PointsMaterial({ size: 0.13, color: 0xe7c9a0, transparent: true, opacity: 0, depthWrite: false }), pts = new THREE.Points(geo, mat); pts.renderOrder = 3; m.bucket.add(pts);
    return { geo, mat, pts };
  };
  const exB = spawn && spawn.exc(), dzB = spawn && spawn.doz(), trB = spawn ? [spawn.truck(), spawn.truck()] : [];
  const loadB = exB ? mkLoad(exB) : null;
  for (const m of [exB, dzB, ...trB]) if (m) m.setOpacity(0);
  const heapB = trB.map(m => makeHeap(m));
  const extras = { exc: exB ? [exB] : [], doz: dzB ? [dzB] : [], trucks: trB };
  const mach = [exc, loader, roller, trucks[0], trucks[1], exB, dzB, trB[0], trB[1]], opLast = new Float32Array(9).fill(-1);
  // setOpacity walks the machine's materials: only call it when the value moved (one cache for the live fades in solutions.js too)
  function setOp(i, a) { if (a !== opLast[i]) { opLast[i] = a; mach[i].setOpacity(a); } }
  // excavator: body at its front, the arm to the pose. The swing is relative to the body, which faces the middle of the swing (so it never wraps), the tip height is over the displayed ground under it.
  function seatExc(m, F, X) {
    seatXZ(m, F.E[0], F.E[1], F.yaw, 1.8, 1.8, 0.7);
    const rootY = m.root.position.y, tx = F.E[0] + Math.cos(X.a) * X.r, tz = F.E[1] - Math.sin(X.a) * X.r, ty = dispAt(tx, tz) + X.up;
    solveArm(X.r / MS, (ty - rootY) / MS, X.ph, ARM);
    m.setArm(ARM.a1, ARM.a2, ARM.a3, X.a - F.yaw); if (m.setTracks) m.setTracks(0, 0);
  }
  function seatTruck(m, T, heap) {   // (as sol-haul.js seat(): tractor at the front axle, trailer at the pin, positions in model m)
    const hx = T.fx - Math.cos(T.yf) * TRK.LF, hz = T.fz + Math.sin(T.yf) * TRK.LF;
    const bxw = hx - Math.cos(T.yr) * TRK.LR, bzw = hz + Math.sin(T.yr) * TRK.LR, W = HAUL.tz * MS;
    const gF = dispAt(T.fx, T.fz), gH = dispAt(hx, hz), gB = dispAt(bxw, bzw);
    const lf = dispAt(T.fx - Math.sin(T.yf) * W, T.fz - Math.cos(T.yf) * W), rf = dispAt(T.fx + Math.sin(T.yf) * W, T.fz + Math.cos(T.yf) * W);
    const lb = dispAt(bxw - Math.sin(T.yr) * W, bzw - Math.cos(T.yr) * W), rb = dispAt(bxw + Math.sin(T.yr) * W, bzw + Math.cos(T.yr) * W);
    m.tractor.position.set(T.fx / MS, gF / MS, T.fz / MS); m.tractor.rotation.order = 'YXZ'; m.tractor.rotation.set(-Math.atan((rf - lf) / (2 * W)) * 0.8, T.yf, Math.atan((gF - gH) / TRK.LF) * 0.9);
    m.trailer.position.set(hx / MS, gH / MS, hz / MS); m.trailer.rotation.order = 'YXZ'; m.trailer.rotation.set(-Math.atan((rb - lb) / (2 * W)) * 0.8, T.yr, Math.atan((gH - gB) / TRK.LR) * 0.9);
    m.setRoll(T.s / MS, T.s / MS); m.setBed(T.bed);
    if (heap) { heapWrite(heap, T.load, T.drain); heapsOwned = true; }
    if (m.root.updateMatrixWorld) m.root.updateMatrixWorld(true);
  }
  function seatMachines() {
    planMachines(st.tau, M); dstate.gain = st.gain;
    seatExc(exc, FRONTS[0], M.exc[0]); dig.showLoad(M.exc[0].load);
    seatTruck(trucks[0], M.tr[0], haul.trucks[0].heap); seatTruck(trucks[1], M.tr[1], haul.trucks[1].heap);
    const D = M.doz[0]; seatXZ(loader, D.x, D.z, D.yaw, 2.4, 1.6); loader.setDrive(D.drive / MS); if (loader.setBlade) loader.setBlade(D.lift, D.tilt);
    const R = M.rol; seatXZ(roller, R.x, R.z, R.yaw, 1.8, 1.0); roller.setDrive(R.drive / MS); if (roller.setSteer) roller.setSteer(R.art);
    if (exB) {
      seatExc(exB, FRONTS[1], M.exc[1]); loadB.mat.opacity = clamp01(M.exc[1].load * 1.6); loadB.pts.scale.setScalar(0.6 + 0.4 * M.exc[1].load);
      seatTruck(trB[0], M.tr[2], heapB[0]); seatTruck(trB[1], M.tr[3], heapB[1]);
      const D2 = M.doz[1]; seatXZ(dzB, D2.x, D2.z, D2.yaw, 2.4, 1.6); dzB.setDrive(D2.drive / MS); if (dzB.setBlade) dzB.setBlade(D2.lift, D2.tilt);
    }
  }

  // ------------------------------------------------------------------ events
  const hasWin = typeof window !== 'undefined' && typeof CustomEvent === 'function';
  const detail = { t: 0, dur: TOTAL, step: 0, stepT: 0, playing: true, moved: 0, total: 0, day: 1, days: DAYS };
  const evOut = hasWin ? new CustomEvent('tf:solutions-plan', { detail }) : null;
  function emit(force) {
    if (!evOut) return;
    if (!force && st.step === clk.step && clk.evT < 0.1) return;
    clk.evT = 0; clk.step = st.step;
    detail.t = Math.round(st.t * 100) / 100; detail.step = st.step; detail.stepT = Math.round(st.stepT * 1000) / 1000; detail.playing = clk.playing;
    detail.total = Math.round(vol.cut); detail.moved = Math.round(vol.cut * st.prog); detail.day = 1 + Math.min(DAYS - 1, Math.floor(st.stepT * DAYS)); detail.days = DAYS;
    window.dispatchEvent(evOut);
  }
  const onSet = e => {
    const d = e && e.detail; if (!d) return;
    if (Number.isFinite(+d.t) && d.t !== null) clk.t = Math.min(TOTAL, Math.max(0, +d.t));
    if (d.step != null && Number.isFinite(+d.step)) { clk.t = STEP_T[Math.min(STEPS - 1, Math.max(0, d.step | 0))]; clk.playing = true; }
    if (d.playing != null) clk.playing = !!d.playing;
    planState(clk.t, st); emit(true);
  };
  if (hasWin) window.addEventListener('tf:solutions-plan-set', onSet);

  // ------------------------------------------------------------------ per frame
  const set = (s, op, rev = 1.08) => { s.mesh.visible = op > 0.004; s.mat.uniforms.uOpacity.value = op; s.mat.uniforms.uReveal.value = rev; };   // (made once: no closure per frame)
  const api = {
    st, clk, vol, M, lineSets, stream, wash, setOp, extras, mach,
    get prepped() { return prepped; },
    // entering the tab: restart the loop
    enter() { clk.t = 0; clk.playing = true; clk.step = -1; planState(0, st); },
    // freezing the world: what the visitor's dig left is read once (cut / fill volumes, the dig outline, the stream)
    freeze() { prep(); },
    release() { prepped = false; if (heapsOwned) heapRestore(); },
    // the clock (only while Planning is the active tab); returns the state
    tick(dt) {
      if (clk.playing) { clk.t += dt; if (clk.t >= TOTAL) clk.t -= TOTAL; }
      planState(clk.t, st); clk.evT += dt; emit(false);
      return st;
    },
    // (QA) the machines at plan time t, seated on the ground of that time, with no drawing: for the arm and truck traces
    seatAt(t) { planState(t, st); dstate.pp = st.pp; seatMachines(); },
    seek(t) { clk.t = Math.min(TOTAL, Math.max(0, t)); planState(clk.t, st); return st; },
    // uniforms, line and stream opacities, machine poses: wP is the plan's weight in the camera flight (0 other tabs, 1 Planning)
    apply(wP, machA) {
      const v = clamp01((wP - 0.55) / 0.45), f = st.fade;
      dstate.gain = st.gain;
      U.uPlanA.value.set(st.gain, st.prog, st.tint, f); U.uPlanB.value.set(PLAN.yref, st.lift, level, 0); U.uPlanC.value.set(st.pp[0], st.pp[1], st.pp[2], st.pp[3]);
      set(contours, 0.62 * v * f * (1 - 0.35 * st.tint), st.reveal * 1.08);   // (the same weight, colour and brightness from the drawing to the terrain) set(bound, 0.95 * v * f, st.bound * 1.08);
      set(target, 0.8 * v * f * st.target); set(holeL, 0.95 * v * f * st.hole);
      stream.visible = st.flow * v * f > 0.004; sMat.uniforms.uTau.value = st.tau; sMat.uniforms.uFlow.value = st.flow * v; sMat.uniforms.uPairF.value.set(st.pf[0], st.pf[1], st.pf[2], st.pf[3]);
      wMat.uniforms.uWash.value = 0.5 * v; wash.visible = v * f * st.tint > 0.004;
      if (machA > 0.01) { const a = machA * st.mach * f; if (a > 0.004) seatMachines(); for (let i = 0; i < 9; i++) if (mach[i]) setOp(i, a); } else { for (let i = 5; i < 9; i++) if (mach[i]) setOp(i, 0); if (heapsOwned) heapRestore(); }
      return v;
    },
    dispAt, planCur: (x, z) => planCur(field, x, z, dstate), labels, get level() { return level; },
    dispose() {
      if (hasWin) window.removeEventListener('tf:solutions-plan-set', onSet);
      for (const s of lineSets) { s.geo.dispose(); s.mat.dispose(); }
      sGeo.dispose(); sMat.dispose(); wGeo.dispose(); wMat.dispose();
      for (const h of ownHeaps) { h.g.dispose(); h.e.dispose(); h.mat.dispose(); h.grp.removeFromParent(); }
      if (loadB) { loadB.geo.dispose(); loadB.mat.dispose(); loadB.pts.removeFromParent(); }
      for (const m of [exB, dzB, ...trB]) if (m) { m.root.removeFromParent(); if (m.dispose) m.dispose(); }
    },
  };
  api.dstate = dstate; api.cSegs = cSegs; api.contourStep = low ? 1.2 : 0.8;
  void inSite; void DUR; void TU;
  return api;
}
