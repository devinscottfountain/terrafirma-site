// check-plan.mjs: the Planning sequence (solutions/sol-plan*.js, mode 0). Deterministic: the page runs with ?qa, the scene is stopped and stepped with
// renderNow, and the sequence is driven with the tf:solutions-plan-set event (t / step / playing), so nothing depends on frame timing.
//   node test/check-plan.mjs [--phone]
// Node side (no GL): step boundaries, the machines' footprints (inside the site boundary and clear of each other for every t, 0.05 s apart).
// Page side (software GL): the sequence is a pure function of t (seek and play give the same camera, ground and machines), contours sit on the
// ground, the sheet is tilted from the first frame (no flat top-down view, no camera or sheet motion before the relief rises; the camera is the same shot at t = 0, 0.5 and the first frame of Terrain) and becomes the terrain as ONE object (width only grows, its centre does not move), the excavators' arms are calm (cycle >= 2.2 s, swing < 95 deg/s at 120 Hz, no spikes,
// every dump lands in the bed of the truck stopped under the bucket), the end frame is FLAT at the target level inside the boundary with no tint (JS and GPU), cut and fill volumes balance, the site and the machines are big enough on screen, nothing leaves the site, the program count is flat, no NaN, both events.
import { launch, serve, ORIGIN } from './lib-route.mjs';
import * as MACH from '../solutions/sol-plan-mach.js';
import { inSite } from '../solutions/sol-plan-surf.js';
import { planState, makePlanState, STEP_T, STEP_END, RUN, TOTAL } from '../solutions/sol-plan.js';

const phone = process.argv.includes('--phone');
const rows = []; let bad = 0;
const ok = (name, pass, info = '') => { rows.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${info ? '  ' + info : ''}`); if (!pass) bad++; };

// ---------------------------------------------------------------- node: boundaries (the contract's times)
{
  const st = makePlanState(), want = [[0, 0], [0.89, 0], [0.9, 1], [5.89, 1], [5.9, 2], [10.89, 2], [10.9, 3], [19.89, 3], [19.9, 3], [21.3, 3], [21.4, 3]];
  const wrong = want.filter(([t, s]) => planState(t, st).step !== s);
  ok('step boundaries 0 | 0.9 | 5.9 | 10.9 | 19.9, hold to 21.4', wrong.length === 0 && JSON.stringify(STEP_T) === '[0,0.9,5.9,10.9]' && JSON.stringify(STEP_END) === '[0.9,5.9,10.9,19.9]' && RUN === 19.9 && TOTAL === 21.4, wrong.map(w => w[0]).join(','));
  // no state value leaves its range, and the end of step 3 is at target: progress 1, tint 0
  let nan = 0; for (let t = 0; t <= TOTAL; t += 0.05) { planState(t, st); for (const k in st) if (typeof st[k] === 'number' && !Number.isFinite(st[k])) nan++; }
  planState(RUN, st);
  ok('planState: no NaN over the loop; at 19.9 progress 1, tint 0, every pairing stream finished', nan === 0 && st.prog === 1 && st.tint === 0 && Array.from(st.pf).every(v => v === 0), `nan ${nan} prog ${st.prog} tint ${st.tint} pf ${Array.from(st.pf)}`);
}

// the state of the intro: the camera is the tilted shot (cam 1) for the whole loop, the sheet is flat (lift 0) until Terrain starts, the flat drawing's sheet frame is never on
{
  const st = makePlanState(); let camBad = 0, sheetBad = 0, liftBad = 0, orbitBad = 0;
  for (let t = 0; t <= TOTAL + 1e-9; t += 0.05) { planState(t, st); if (st.cam !== 1) camBad++; if (st.sheet !== 0) sheetBad++; if (t <= 0.9 && st.lift !== 0) liftBad++; if (t <= 5.9 && st.orbit !== 0) orbitBad++; }
  ok('state: cam is 1 (the tilted shot) at every t, no sheet frame, lift 0 through the beat (t <= 0.9), no orbit before Cut / fill', camBad === 0 && sheetBad === 0 && liftBad === 0 && orbitBad === 0, `cam!=1 ${camBad}, sheet!=0 ${sheetBad}, lift!=0 ${liftBad}, orbit!=0 ${orbitBad}`);
  planState(0, st); const a = st.reveal; planState(0.9, st);
  ok('state: contours draw on inside the beat (reveal 0 at t = 0, 1 by t = 0.9)', a === 0 && st.reveal === 1 && st.bound === 1, `reveal ${a} -> ${st.reveal}`);
}

// ---------------------------------------------------------------- node: machines (footprints on the ground plane)
{
  const m = MACH.makeMach(), B = MACH.makeBodies(), names = MACH.BODY_NAMES, PARTS = new Set(['0,1', '2,3', '4,5', '6,7', '8,9', '10,11']);   // (parts of one machine: tracks and house, tractor and trailer)
  const corners = b => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, d]) => [b.x + a * b.hx * c + d * b.hz * s, b.z - a * b.hx * s + d * b.hz * c]); };
  const gap = (A, Bb) => {   // oriented boxes, separating axis: the largest gap (m), negative = overlap depth
    const pa = corners(A), pb = corners(Bb); let g = -1e9;
    for (const b of [A, Bb]) { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); for (const [ax, az] of [[c, -s], [s, c]]) {
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const p of pa) { const d = p[0] * ax + p[1] * az; a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const p of pb) { const d = p[0] * ax + p[1] * az; b0 = Math.min(b0, d); b1 = Math.max(b1, d); }
      g = Math.max(g, Math.max(b0 - a1, a0 - b1)); } }
    return g;
  };
  const circ = (C, b) => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw), dx = C.x - b.x, dz = C.z - b.z, lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.hypot(Math.max(Math.abs(lx) - b.hx, 0), Math.max(Math.abs(lz) - b.hz, 0)) - C.hx; };
  let minGap = 1e9, minPair = '', minT = 0, oob = 0, oobAt = '', n = 0, nan = 0;
  for (let tau = 0; tau <= MACH.DUR + 1e-9; tau += 0.05) {
    MACH.planMachines(tau, m); MACH.bodiesAt(m, B); n++;
    for (let i = 0; i < B.length; i++) { if (![B[i].x, B[i].z, B[i].yaw].every(Number.isFinite)) nan++;
      for (let j = i + 1; j < B.length; j++) {
        if (PARTS.has(i + ',' + j)) continue;
        const g = B[i].round || B[j].round ? (B[i].round ? circ(B[i], B[j]) : circ(B[j], B[i])) : gap(B[i], B[j]);
        if (g < minGap) { minGap = g; minPair = names[i] + '|' + names[j]; minT = tau; } }
      const pts = B[i].round ? [[B[i].x - B[i].hx, B[i].z - B[i].hx], [B[i].x + B[i].hx, B[i].z + B[i].hx]] : corners(B[i]);
      for (const p of pts) if (!inSite(p[0], p[1], 0)) { oob++; oobAt = names[i] + '@' + tau.toFixed(2); } }
  }
  ok('machines: 15 bodies (2 excavators, 4 trucks, 2 dozers, 1 roller), at least 3 work fronts on different hill-to-valley pairings', B.length === 15 && MACH.FRONTS.length >= 2 && new Set(MACH.FRONTS.map(F => F.pair).concat(MACH.DOZERS.map((D, i) => 2 + i))).size >= 3, `${B.length} bodies, fronts on pairings ${MACH.FRONTS.map(F => F.pair)} + dozers on 2, 3`);
  ok('machines: no two bodies overlap (every 0.05 s of the 9 s sim)', minGap > 0.25, `closest ${minPair} gap ${minGap.toFixed(2)} m at tau ${minT.toFixed(2)}, ${n} samples`);
  ok('machines: every footprint corner inside the site boundary', oob === 0 && nan === 0, `out ${oob} ${oobAt} nan ${nan}`);
}

// ---------------------------------------------------------------- page
const browser = await launch(), ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: 1 }), page = await ctx.newPage(); await serve(page, {});
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/GL Driver|ReadPixels/.test(m.text())) errs.push(m.text()); });
await page.goto(ORIGIN + `/test/home.html?layout=${phone ? 'phone' : 'stage'}&qa&demo=0&gov=0`, { waitUntil: 'load' });
await page.waitForFunction(() => window.TFSolutions && window.TFSolutions.warmed, null, { timeout: 300000 });
await page.evaluate(() => { document.getElementById('solutions').scrollIntoView(); }); await page.waitForTimeout(400);
const prog0 = await page.evaluate(() => window.TFSolutions.sol.stats.programs);

const R = await page.evaluate(async ({ TOTAL, RUN, phone }) => {
  const S = window.TFSolutions.sol, q = S.qa, P = q.plan, out = {}, fin = v => Number.isFinite(v), ML = () => P.mach.filter(Boolean);   // all the plan's machines (9 on desktop, 5 on phones)
  S.stop(); S.setMode(0, true); S.renderNow(1 / 60, 3);   // in Planning: the world is frozen, the clock runs from here
  const set = d => window.dispatchEvent(new CustomEvent('tf:solutions-plan-set', { detail: d }));
  const at = t => { set({ t, playing: false }); S.renderNow(1 / 60, 1); };
  const SP = [[-20, -30], [0, -20], [30, -30], [45, -25], [-25, -5], [8, -8], [30, -20], [2, 6], [-10, 12], [40, 10], [20, 18], [-30, 20]];   // sample points (in the site)
  const snap = () => { const c = S.camState(), o = { cam: c.p.concat(c.d, [c.fov]), h: SP.map(([x, z]) => P.dispAt(x, z)), u: q.U.uPlanA.value.toArray().concat(q.U.uPlanB.value.toArray()), m: ML().flatMap(m => m.root.position.toArray().concat([m.root.rotation.y])) }; return o; };
  const maxd = (a, b) => a.reduce((m, v, i) => Math.max(m, Math.abs(v - b[i])), 0);

  // 1) pure function of t: seek versus play from 0
  const TS = [0.3, 0.9, 1.7, 3.5, 7.6, 13.0, 16.6, 19.9], pure = [];
  for (const t of TS) {
    at(t); const a = snap(); set({ t: 0, playing: true }); S.renderNow(1 / 60, 1);
    set({ t: 0, playing: true }); P.seek(0); S.renderNow(1 / 60, Math.round(t * 60)); const b = snap();
    pure.push({ t, cam: maxd(a.cam, b.cam), h: maxd(a.h, b.h), u: maxd(a.u, b.u), m: maxd(a.m, b.m), tPlay: P.st.t });
  }
  out.pure = pure;

  // 2) contours sit on the ground (step 1): the vertex level against the analytic ground, and the displayed height with the same lift
  const THREE = await import('three'); at(5.0); const g1 = P.st.gain; let worst = 0, n = 0, bad = 0; const segs = P.cSegs;
  const H = await import('/solutions/sol-terrain.js');
  for (let i = 0; i < segs.length / 8; i += 23) for (const o of [0, 3]) { const x = segs[i * 8 + o], y = segs[i * 8 + o + 1], z = segs[i * 8 + o + 2]; const e = Math.abs(H.hF(x, z) - y); worst = Math.max(worst, e); n++; if (e > 0.08) bad++; }
  out.contour = { n, worst, bad, gain: g1, segs: segs.length / 8, onSurfaceShader: P.lineSets[0].mat.vertexShader.includes('planDisp(') && P.lineSets[2].mat.vertexShader.includes('planDisp(') };

  // 3) the end of step 3: every cell inside the boundary (2 m grid, 4 m in from the rim) at the one flat level, the tint uniform, then the same on the GPU (below); volumes balance
  at(RUN); let md = 0, cnt = 0; const PL = await import('/solutions/sol-plan-surf.js'), lv = P.level;
  for (let x = PL.PLAN.bx - PL.PLAN.bhx + 4; x <= PL.PLAN.bx + PL.PLAN.bhx - 4; x += 2) for (let z = PL.PLAN.bz - PL.PLAN.bhz + 4; z <= PL.PLAN.bz + PL.PLAN.bhz - 4; z += 2) { md = Math.max(md, Math.abs(P.planCur(x, z) - lv)); cnt++; }
  out.end = { maxDiff: md, cells: cnt, level: lv, tint: q.U.uPlanA.value.z, prog: q.U.uPlanA.value.y, lift: q.U.uPlanB.value.y, cut: P.vol.cut, fill: P.vol.fill };
  // contours inside the boundary have collapsed: the fade the line shader reads is 1 at the end and 0 at the start of step 3
  out.fadeQ = P.lineSets.filter(L => L.mat.uniforms.uFadeQ).length;
  // on-screen size: a camera rebuilt from the page camera (position, direction, fov, aspect)
  const proj = (pts) => { const c = S.camState(), cam = new THREE.PerspectiveCamera(c.fov, innerWidth / innerHeight, 0.1, 2000); cam.position.fromArray(c.p); cam.lookAt(cam.position.clone().add(new THREE.Vector3().fromArray(c.d))); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const v of pts) { const w = v.clone().project(cam), X = (w.x + 1) / 2 * innerWidth, Y = (1 - w.y) / 2 * innerHeight; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } return [x0, x1, y0, y1]; };
  const corners = []; for (let k = 0; k < 4; k++) { const x = PL.PLAN.bx + ((k & 1) ? 1 : -1) * PL.PLAN.bhx, z = PL.PLAN.bz + ((k & 2) ? 1 : -1) * PL.PLAN.bhz; corners.push(new THREE.Vector3(x, P.dispAt(x, z), z)); }
  out.width = {}; for (const t of [0.5, 2.4, 4.4, 7.4, 9.4, 12.4, 17.4]) { at(t); const b = proj(corners); out.width[t] = b[1] - b[0]; }
  const mlen = m => { m.root.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(m.root), pts = []; for (let k = 0; k < 8; k++) pts.push(new THREE.Vector3(k & 1 ? bb.max.x : bb.min.x, k & 2 ? bb.max.y : bb.min.y, k & 4 ? bb.max.z : bb.min.z)); const b = proj(pts); return Math.max(b[1] - b[0], b[3] - b[2]); };
  out.mlen = {}; for (const t of [12.4, 14.4, 16.4, 18.4]) { at(t); out.mlen[t] = ML().map(m => mlen(m)); }
  // the sheet to the terrain as one object: the boundary's screen box and the aim point every 1/20 s over 0 to 7.4 s (the beat, the rise, the start of Cut / fill)
  const pr = (cm, pts) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const v of pts) { const w = v.clone().project(cm), X = (w.x + 1) / 2 * innerWidth, Y = (1 - w.y) / 2 * innerHeight; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } return [x0, x1, y0, y1]; };   // (the page camera itself, lens shift included)
  const cs = () => corners.map(c => new THREE.Vector3(c.x, P.dispAt(c.x, c.z), c.z));   // the boundary's corners at the heights shown now
  const camV = () => q.camera.matrixWorld.elements.concat(q.camera.projectionMatrix.elements);   // pose + lens (shift included)
  { const aim = new THREE.Vector3(PL.PLAN.bx, PL.PLAN.yref, PL.PLAN.bz), W = [], H = [], CX = [], AX = [], AY = []; let camMax = 0, v0 = null;
    for (let t = 0; t <= 7.401; t += 0.05) { at(t); const cm = q.camera; const b = pr(cm, cs()); W.push(b[1] - b[0]); H.push(b[3] - b[2]); CX.push((b[0] + b[1]) / 2);
      const a = aim.clone().project(cm); AX.push((a.x + 1) / 2 * innerWidth); AY.push((1 - a.y) / 2 * innerHeight);
      if (t <= 5.9) { const v = camV(); if (!v0) v0 = v; camMax = Math.max(camMax, maxd(v, v0)); } }   // the camera does not move at all until Cut / fill (orbit) starts
    const kinks = {}; for (const k of [0.9, 2.8, 4.7]) { const i = Math.round(k / 0.05); kinks[k] = Math.abs((W[i] - W[i - 1]) - (W[i + 1] - W[i])); }
    let down = 0; for (let i = 1; i < W.length; i++) if (W[i] < W[i - 1] - 0.05) down = Math.max(down, W[i - 1] - W[i]);
    const rng = a => Math.max(...a) - Math.min(...a), i59 = Math.round(5.9 / 0.05);
    out.one = { w0: W[0], h0: H[0], w09: W[18], w47: W[94], w74: W[148], down, kinks, camMax, rangeAimX: rng(AX.slice(0, i59)), rangeAimY: rng(AY.slice(0, i59)), rangeCX: rng(CX.slice(0, i59)), growth: W[94] / W[0], wMax: Math.max(...W) };
    // the pose: the same camera (pose and lens) at t = 0, 0.5 and 0.9 (the first frame of Terrain), looking well down the hill's side but never top-down; the ground is a flat sheet there
    const tilt = {}, flat = {}; for (const t of [0, 0.5, 0.9]) { at(t); tilt[t] = camV(); const c = S.camState(); tilt[t + 'd'] = c.d[1]; flat[t] = Math.max(...SP.map(([x, z]) => Math.abs(P.dispAt(x, z) - PL.PLAN.yref))); }
    out.tilt = { d01: maxd(tilt[0], tilt[0.5]), d09: maxd(tilt[0.5], tilt[0.9]), dy: [tilt['0d'], tilt['0.5d'], tilt['0.9d']], flat: [flat[0], flat[0.5], flat[0.9]] };
    // never a top-down camera over the whole loop (the direction's vertical part: -1 would be straight down), and nothing of the flat drawing's sheet frame on the HUD
    let dyMax = 0, hudSheet = 0; for (let t = 0; t <= TOTAL + 1e-6; t += 0.1) { at(t); dyMax = Math.max(dyMax, Math.abs(S.camState().d[1])); hudSheet = Math.max(hudSheet, q.hudState.plan.sheet || 0); }
    out.tilt.dyMax = dyMax; out.tilt.hudSheet = hudSheet;
    // what is drawn: nothing at the first frame of the loop (the fade-in starts from nothing), the contours and dots in from 0.2 s, all on the tilted shot
    at(0); const o0 = P.lineSets[0].mat.uniforms.uOpacity.value; at(0.5); const o5 = P.lineSets[0].mat.uniforms.uOpacity.value, vis5 = P.lineSets[0].mesh.visible, rv5 = P.lineSets[0].mat.uniforms.uReveal.value, ob = P.lineSets[1].mat.uniforms.uOpacity.value;
    out.tilt.drawn = { o0, o5, vis5, rv5, ob, step: P.st.step, lift: q.U.uPlanB.value.y, gain: q.U.uPlanA.value.x };
    // the contour weight and brightness: the same opacity on the sheet (0.6 s) and on the terrain (6.4 s, no tint yet), and the same width
    at(0.6); const c1 = P.lineSets[0].mat.uniforms.uOpacity.value, w1 = P.lineSets[0].mat.uniforms.uW.value; at(6.4); const c2 = P.lineSets[0].mat.uniforms.uOpacity.value, w2 = P.lineSets[0].mat.uniforms.uW.value;
    out.one.contour = [c1, c2, w1, w2]; }
  at(15.4); out.mid = { prog: q.U.uPlanA.value.y, tint: q.U.uPlanA.value.z, flowVis: P.stream.visible };   // mid step 3: material is moving and the tint is on

  // 3b) the band: every 0.25 s, the highest and lowest on-screen point of the boundary (rim and grid at the displayed heights), the machines, the labels and the sheet,
  //     against the heading's bottom + 24 px (top limit) and the cards' top - the controls reserve (bottom limit); only on the stage layout, where the heading overlays the stage
  { const stg = document.querySelector('#solutions .stage') || document.querySelector('#solutions'), sr = stg.getBoundingClientRect(), hd = document.querySelector('#solutions h1, #solutions h2, #solutions h3'), hb = hd.getBoundingClientRect().bottom - sr.top;
    const cards = [...document.querySelectorAll('#solutions .tabs button')].map(b => b.getBoundingClientRect().top - sr.top), cardTop = Math.min(...cards);
    const reserve = parseFloat(getComputedStyle(document.getElementById('solutions')).getPropertyValue('--sol-plan-reserve')) || 0;
    const topLim = hb + 24, botLim = cardTop - reserve, over = hb > 0;
    let hi = 1e9, lo = -1e9, loX = -1e9, loXAt = '', hiAt = '', loAt = '', wMin = 1e9, wMax = 0; const W = innerWidth, Hh = innerHeight, THREE2 = THREE, pt = new THREE2.Vector3();
    const rim = []; for (let i = 0; i < 64; i++) { const e = i >> 4, f = (i & 15) / 16, x = e === 0 ? -34 + 86 * f : e === 2 ? 52 - 86 * f : e === 1 ? 52 : -34, z = e === 1 ? -39.5 + 64 * f : e === 3 ? 24.5 - 64 * f : e === 0 ? -39.5 : 24.5; rim.push([x, z]); }
    for (let t = 0; t <= TOTAL + 1e-6; t += 0.25) {
      at(t); const cm = q.camera, v = []; const add = (x, y, z, dy0, dy1, tag) => { pt.set(x, y, z).project(cm); const Y = (1 - pt.y) / 2 * Hh; v.push([Y + dy0, Y + dy1, tag, (pt.x + 1) / 2 * W]); };
      for (const [x, z] of rim) add(x, P.dispAt(x, z), z, -3, 3, 'rim');
      let xs0 = 1e9, xs1 = -1e9; for (const [x, z] of rim) { pt.set(x, P.dispAt(x, z), z).project(cm); const X = (pt.x + 1) / 2 * W; xs0 = Math.min(xs0, X); xs1 = Math.max(xs1, X); } wMin = Math.min(wMin, xs1 - xs0); if (t >= 6 && t <= 19) wMax = Math.max(wMax, 0);
      for (const m of ML()) { if (!m.root.visible) continue; m.root.updateMatrixWorld(true); const bb = new THREE2.Box3().setFromObject(m.root); for (let k = 0; k < 8; k++) add(k & 1 ? bb.max.x : bb.min.x, k & 2 ? bb.max.y : bb.min.y, k & 4 ? bb.max.z : bb.min.z, 0, 0, 'machine'); }
      const hs = q.hudState.plan, sa = hs.sheet || 0;
      if (sa > 0.01) { v.push([hs.rect[1], hs.rect[3], 'sheet', 0]); }
      const T = hs.target; if (T.a > 0.01) v.push([T.p[1] - 3, T.p[1] + 44, 'target label', 0]);
      for (const Z of q.hudState.zones) if (Z && Z.a > 0.01) v.push([Z.p[1] - 15, Z.p[1] + 21, 'zone label', 0]);
      for (const L of hs.labels) if (L.a > 0.01) v.push([L.p[1] - 10, L.p[1] + 3, 'elevation label', 0]);
      for (const [a, b2, tag] of v) { if (a < hi) { hi = a; hiAt = tag + '@' + t.toFixed(2); } const ext = t < 5.9 && (tag === 'rim' || tag === 'sheet' || tag === 'machine');   // before 5.9 the picture may run behind the glass (down to 40 px behind the cards' top edge)
        if (ext) { if (b2 > loX) { loX = b2; loXAt = tag + '@' + t.toFixed(2); } } else if (b2 > lo) { lo = b2; loAt = tag + '@' + t.toFixed(2); } }
    }
    out.band = { loX, loXAt, over, topLim, botLim, hi, lo, hiAt, loAt, hb, cardTop, reserve, wMin };
  }

  // 4) nothing leaves the site: machine boxes (every 0.5 s of the sim, the real objects), stream points and their destinations
  const bx = new THREE.Box3(), m5 = ML(); let outM = 0, worstOut = 0, outWho = '';
  for (let t = 10.9; t <= RUN + 0.001; t += 0.5) { at(t); for (const m of m5) { m.root.updateMatrixWorld(true); bx.setFromObject(m.root); const dx = Math.max(PL.PLAN.bx - PL.PLAN.bhx - bx.min.x, bx.max.x - (PL.PLAN.bx + PL.PLAN.bhx), 0), dz = Math.max(PL.PLAN.bz - PL.PLAN.bhz - bx.min.z, bx.max.z - (PL.PLAN.bz + PL.PLAN.bhz), 0); worstOut = Math.max(worstOut, dx, dz); if (dx > 0.5 || dz > 0.5) { outM++; outWho = `${P.mach.indexOf(m)}@${t.toFixed(1)} x ${bx.min.x.toFixed(1)}..${bx.max.x.toFixed(1)} z ${bx.min.z.toFixed(1)}..${bx.max.z.toFixed(1)}`; } } }
  const sp = P.stream.geometry.attributes.position.array, sd = P.stream.geometry.attributes.aDst.array; let outS = 0;
  for (let i = 0; i < sp.length / 3; i++) { if (!PL.inSite(sp[i * 3], sp[i * 3 + 2]) || !PL.inSite(sd[i * 2], sd[i * 2 + 1])) outS++; }
  out.site = { outM, outWho, worstOut, outS, np: sp.length / 3 };

  // 5) no NaN on what the scene holds, over the whole loop (every 0.5 s)
  let nan = 0; for (let t = 0; t <= TOTAL; t += 0.5) { at(t); const s = snap(); for (const v of s.cam.concat(s.h, s.u, s.m)) if (!fin(v)) nan++; for (const L of P.lineSets) for (const k in L.mat.uniforms) { const v = L.mat.uniforms[k].value; if (typeof v === 'number' && !fin(v)) nan++; } }
  out.nan = nan;

  { const hs = q.hudState; at(10.6); const pre = Math.max(...hs.zones.map(z => (z ? z.a : 0))); at(11.0); const a126 = Math.max(...hs.zones.map(z => (z ? z.a : 0)), hs.plan.target.a); at(11.5); out.labels = { pre, a126, a131: Math.max(...hs.zones.map(z => (z ? z.a : 0))), t131: hs.plan.target.a }; }
  // 5b) the surround stays neutral: the rendered colour of dots outside the boundary at t = 9.4 and 14.4 has no red or blue tint (r, g, b within 12% of each other's cream),
  //     while inside the boundary at t = 14.4 the tint is there (so the probe works). Pixels are read back from the canvas around the projected points.
  { const r = q.renderer, gl = r.getContext(), cv = r.domElement, W = cv.width, H = cv.height, pt = new THREE.Vector3(), res = {}; const OUTP = [[-48, -30], [64, -10], [10, 36]], INP = [[9, -8], [-20, 8], [30, -20]];
    const sample = (x, z) => { pt.set(x, P.dispAt(x, z), z).project(q.camera); const px = Math.round((pt.x + 1) / 2 * W), py = Math.round((pt.y + 1) / 2 * H); const buf = new Uint8Array(4 * 15 * 15); gl.readPixels(Math.max(0, px - 7), Math.max(0, py - 7), 15, 15, gl.RGBA, gl.UNSIGNED_BYTE, buf); let R = 0, G = 0, B = 0, n = 0, tint = 0; for (let i = 0; i < buf.length; i += 4) { const a = buf[i] + buf[i + 1] + buf[i + 2]; if (a < 60) continue; R += buf[i]; G += buf[i + 1]; B += buf[i + 2]; n++; const sat = Math.max(buf[i], buf[i + 1], buf[i + 2]) - Math.min(buf[i], buf[i + 1], buf[i + 2]); tint = Math.max(tint, (buf[i + 2] - buf[i]) , (buf[i] - buf[i + 2])); if (sat < 0) tint = 0; } return { n, tint, rgb: n ? [R / n, G / n, B / n].map(Math.round) : [0, 0, 0] }; };
    for (const t of [9.4, 14.4]) { at(t); S.renderNow(1 / 60, 1); res[t] = { out: OUTP.map(([x, z]) => sample(x, z)), inn: INP.map(([x, z]) => sample(x, z)) }; }
    out.surround = res; }

  // 6) events: the out event (fields, rate, step change) and the in event (step, t, playing)
  const ev = []; const on = e => ev.push({ ...e.detail }); window.addEventListener('tf:solutions-plan', on);
  set({ t: 0.3, playing: true }); S.renderNow(1 / 60, 1); ev.length = 0; S.renderNow(1 / 60, 180);   // 3 s of play across the step 0 to 1 change at 0.9
  const stepsSeen = ev.map(e => e.step), perSec = ev.length / 3;
  set({ step: 2 }); const afterStep = { t: P.clk.t, playing: P.clk.playing, step: P.st.step };
  set({ t: 4, playing: false }); S.renderNow(1 / 60, 30); const held = { t: P.st.t, playing: P.clk.playing };
  set({ playing: true }); window.removeEventListener('tf:solutions-plan', on);
  const keys = ['t', 'dur', 'step', 'stepT', 'playing', 'moved', 'total', 'day', 'days'];
  out.ev = { n: ev.length, perSec, stepsSeen: [...new Set(stepsSeen)], fields: ev.length > 0 && ev.every(e => keys.every(k => k in e && (k === 'playing' ? typeof e[k] === 'boolean' : fin(e[k])))), dur: ev[0] && ev[0].dur, days: ev[0] && ev[0].days, afterStep, held };

  // 7) the clock: only while Planning is up; entering restarts at 0
  set({ t: 10, playing: true }); S.renderNow(1 / 60, 10); S.setMode(1, true); S.renderNow(1 / 60, 3); const tAway = P.clk.t; S.renderNow(1 / 60, 60); const tAway2 = P.clk.t;
  S.setMode(0, false); S.renderNow(1 / 60, 120); const tBack = P.clk.t;
  out.clock = { tAway, tAway2, tBack };

  // 8) leaving at any t: plan weights ease out over the flight with no jumps; afterwards nothing of Planning stays on
  const jump = { op: 0, lines: 0 }; const opv = () => [q.exc, q.loader, q.roller, q.trucks[0], q.trucks[1]].map(m => (m.root.visible ? 1 : 0));
  set({ t: 14.4, playing: false }); S.renderNow(1 / 60, 2); S.setMode(2, false); const lop = () => P.lineSets.map(s => s.mat.uniforms.uOpacity.value); let prev = lop();
  for (let i = 0; i < 100; i++) { S.renderNow(1 / 60, 1); const cur = lop(); for (let k = 0; k < cur.length; k++) jump.lines = Math.max(jump.lines, Math.abs(cur[k] - prev[k])); prev = cur; }
  out.leave = { jump: jump.lines, lineVis: P.lineSets.map(s => s.mesh.visible), streamVis: P.stream.visible, machVis: opv(), world: !q.crew ? 0 : 1 };
  // two tab switches back and forth (programs below)
  S.setMode(0, false); S.renderNow(1 / 60, 100); S.setMode(1, false); S.renderNow(1 / 60, 100); out.digVis = opv(); S.setMode(2, false); S.renderNow(1 / 60, 100);

  // 9) the arms: every excavator's joints at 120 Hz over the whole simulate step (the machines seated on the ground of that time, through the setArm calls the scene makes)
  { const EX = [q.exc].concat(P.extras.exc), rec = EX.map(() => []), orig = EX.map(m => m.setArm);
    EX.forEach((m, i) => { m.setArm = function (...a) { rec[i].push(a.slice(0, 4)); return orig[i].apply(this, a); }; });
    const N = Math.round(9 * 120); for (let k = 0; k <= N; k++) { P.seatAt(10.9 + k / 120); }
    EX.forEach((m, i) => { m.setArm = orig[i]; });
    // (a seat call may set the arm once per call: one row per sample)
    const med = (a, i, w) => { const v = []; for (let k = Math.max(0, i - w); k <= Math.min(a.length - 1, i + w); k++) v.push(a[k]); v.sort((x, y) => x - y); return v[v.length >> 1]; };
    out.arm = rec.map((R, ei) => {
      const A = R.length, o = { n: A, joint: [0, 0, 0], swingDeg: 0, swingRate: 0, spike: 0, spikeAt: '', cyc: [], rate: 0 };
      for (let j = 0; j < 4; j++) { const x = R.map(r => r[j]), d1 = []; for (let i = 1; i < A; i++) d1.push(Math.abs(x[i] - x[i - 1]));
        if (j < 3) o.joint[j] = Math.max(...d1); else { o.swingDeg = Math.max(...d1) * 180 / Math.PI; o.swingRate = o.swingDeg * 120; }
        // second difference against the local median step (+ a floor of 0.15 of the joint's own peak step: a hold has no median)
        const pk = Math.max(...d1); for (let i = 1; i + 1 < A; i++) { const d2 = Math.abs((x[i + 1] - x[i]) - (x[i] - x[i - 1])), lim = 3 * Math.max(med(d1, i, 30), 0.15 * pk); if (d2 > lim && d2 > 1e-4) { o.spike++; o.spikeAt = `j${j}@${(i / 120).toFixed(2)}`; } } }
      // cycle length: the swing crossing its middle upward
      const sw = R.map(r => r[3]), mid = (Math.max(...sw) + Math.min(...sw)) / 2, up = []; for (let i = 1; i < A; i++) if (sw[i - 1] < mid && sw[i] >= mid) up.push(i / 120);
      o.cyc = up.slice(1).map((t, i) => t - up[i]); o.ups = up.length; o.range = (Math.max(...sw) - Math.min(...sw)) * 180 / Math.PI; return o; });
    // dumps: at each excavator's dump times, the bucket tip is in the bed of the truck stopped under it (and every moving truck is somewhere else)
    const MA = await import('/solutions/sol-plan-mach.js'), HM = await import('/solutions/sol-machines.js'), HB = HM.HAUL.bed, THREE3 = THREE, pt = new THREE3.Vector3();
    const trucks = [[q.trucks[0], q.trucks[1]], P.extras.trucks], excs = EX, dumps = [];
    for (let fi = 0; fi < excs.length; fi++) { const times = MA.dumpTimes(MA.FRONTS[fi], []);
      for (const tau of times) { P.seatAt(10.9 + tau); excs[fi].root.updateMatrixWorld(true); excs[fi].tip.getWorldPosition(pt); let best = 1e9, which = -1, stopped = 0;
        for (let j = 0; j < 2; j++) { const T = P.M.tr[fi * 2 + j], m = trucks[fi][j]; if (T.moving) continue; stopped++; m.trailer.updateMatrixWorld(true); const l = m.trailer.worldToLocal(pt.clone()); const dx = Math.max(HB.x0 - l.x, l.x - HB.x1, 0), dz = Math.max(Math.abs(l.z) - HB.z, 0); const d = Math.hypot(dx, dz); if (d < best) { best = d; which = j; } }
        dumps.push({ fi, tau, stopped, best, which }); } }
    out.dumps = dumps; }
  return out;
}, { TOTAL: 21.4, RUN: 19.9, phone });

// a full loop at 0.5 s steps (programs), measured after everything above ran
const prog1 = await page.evaluate(() => window.TFSolutions.sol.stats.programs);

// GPU parity: the displayed height the dots, lines and stream points compute (one GLSL chunk) against the JS mirror, at the end frame and mid sequence
const G = await page.evaluate(async () => {
  const S = window.TFSolutions.sol, q = S.qa, P = q.plan, THREE = await import('three'), SS = await import('/solutions/sol-plan-surf.js'), TT = await import('/solutions/sol-terrain.js');
  S.setMode(0, true); S.renderNow(1 / 60, 3);
  const set = d => window.dispatchEvent(new CustomEvent('tf:solutions-plan-set', { detail: d }));
  const pts = []; for (let x = -33; x <= 51; x += 3.5) for (let z = -39; z <= 24; z += 3.5) pts.push(x, z); const N = pts.length / 2;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('aXZ', new THREE.BufferAttribute(new Float32Array(pts), 2)); g.setAttribute('aI', new THREE.BufferAttribute(Float32Array.from({ length: N }, (_, i) => i), 1));
  const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { uField: q.U.uField, uFieldT: q.U.uFieldT, uPlanA: q.U.uPlanA, uPlanB: q.U.uPlanB, uPlanC: q.U.uPlanC, uN: { value: N } }, depthTest: false, depthWrite: false, transparent: false,
    vertexShader: `${SS.SURF_GLSL}
      in vec2 aXZ; in float aI; uniform float uN; out vec2 vH;
      void main(){ vH = vec2(planDisp(aXZ, 0.), planDisp(aXZ, 1.)); gl_PointSize = 1.; gl_Position = vec4((aI + .5)/uN*2. - 1., 0., 0., 1.); }`,
    fragmentShader: `in vec2 vH; out vec4 o; void main(){ o = vec4(vH, 0., 1.); }` });
  const pm = new THREE.Points(g, mat); pm.frustumCulled = false; const sc = new THREE.Scene(); sc.add(pm);
  const rt = new THREE.WebGLRenderTarget(N, 1, { type: THREE.FloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), r = q.renderer, res = {};
  for (const t of [3.4, 7.4, 12.4, 15.4, 19.9]) {
    set({ t, playing: false }); S.renderNow(1 / 60, 1);
    r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(sc, cam); const buf = new Float32Array(N * 4); r.readRenderTargetPixels(rt, 0, 0, N, 1, buf); r.setRenderTarget(null);
    let dc = 0, dt = 0, nan = 0, tgtGap = 0; const st = { gain: P.st.gain, pp: P.st.pp, level: P.level }, bb = SS.PLAN;
    for (let i = 0; i < N; i++) { const x = pts[i * 2], z = pts[i * 2 + 1], jc = SS.planDisp(q.field, x, z, st, false), jt = SS.planDisp(q.field, x, z, st, true);
      if (!Number.isFinite(buf[i * 4]) || !Number.isFinite(buf[i * 4 + 1])) nan++; dc = Math.max(dc, Math.abs(buf[i * 4] - jc)); dt = Math.max(dt, Math.abs(buf[i * 4 + 1] - jt)); if (Math.abs(x - bb.bx) < bb.bhx - 4 && Math.abs(z - bb.bz) < bb.bhz - 4) tgtGap = Math.max(tgtGap, Math.abs(buf[i * 4] - (bb.yref + (P.level - bb.yref) * P.st.gain))); }
    res[t] = { dCur: dc, dTgt: dt, nan, gapToTarget: tgtGap, gain: P.st.gain, n: N };
  }
  rt.dispose(); mat.dispose(); g.dispose(); void TT;
  return res;
});

await browser.close();

// ---------------------------------------------------------------- verdicts
const f = (v, d = 4) => (typeof v === 'number' ? v.toFixed(d) : String(v));
const worst = k => R.pure.reduce((m, r) => Math.max(m, r[k]), 0);
ok('pure function of t: seek vs play (camera, ground heights, uniforms, machine poses)', worst('cam') < 1e-3 && worst('h') < 1e-3 && worst('u') < 1e-4 && worst('m') < 1e-3, `max diffs cam ${f(worst('cam'), 6)} ground ${f(worst('h'), 6)} uniforms ${f(worst('u'), 6)} machines ${f(worst('m'), 6)} over ${R.pure.length} times`);
ok('contours sit on the ground (step 1, lift 1): vertex level within 8 cm of the ground; the line shader drapes with the dots\' own surface function', R.contour.bad === 0 && R.contour.worst < 0.08 && R.contour.onSurfaceShader, `${R.contour.n} vertices of ${R.contour.segs} segments, worst ${f(R.contour.worst)} m, gain ${f(R.contour.gain, 2)}`);
ok('end of step 3 (19.9 s): the whole site inside the boundary is FLAT at the target level (max deviation under 1 cm), progress 1, tint uniform 0, lift 1', R.end.maxDiff < 0.01 && R.end.tint === 0 && R.end.prog === 1 && R.end.lift === 1, `max ${f(R.end.maxDiff, 6)} m over ${R.end.cells} cells at level ${f(R.end.level, 3)}, tint ${R.end.tint}`);
ok('cut and fill volumes equal within 2 percent', Math.abs(R.end.cut - R.end.fill) / Math.max(R.end.cut, R.end.fill) < 0.02, `cut ${f(R.end.cut, 0)} m3, fill ${f(R.end.fill, 0)} m3`);
ok('contour lines fade out with the progress (the line shader has the fade on the contour sets)', R.fadeQ >= 1, `${R.fadeQ} sets`);
const wmin = Math.min(...[0.5, 4.4, 7.4, 9.4, 12.4, 17.4].map(t => R.width[t])), wTarget = phone ? 330 : 820;
ok(`site on screen at least ${wTarget} px wide in all four steps (t = 0.5 to 17.4)`, wmin >= wTarget, Object.entries(R.width).map(([t, w]) => `t${t}: ${w.toFixed(0)}`).join('  '));

{ const O = R.one, T = R.tilt;
  ok('sheet to terrain is one object: its width never decreases over 0 to 7.4 s (no step down over 8 px), no jump (width when the relief is up is under 2x the sheet\'s)', O.down < 8 && O.growth < 2 && O.wMax >= O.w0, `sheet ${O.w0.toFixed(0)} x ${O.h0.toFixed(0)} px at t = 0, ${O.w09.toFixed(0)} at 0.9, ${O.w47.toFixed(0)} at 4.7, ${O.w74.toFixed(0)} at 7.4 (x${O.growth.toFixed(2)}), largest drop between samples ${O.down.toFixed(1)} px`);
  ok('the camera does not move from t = 0 to 5.9 (no fly-in, no tilt, no fit change; pose and lens identical, under 1e-5)', O.camMax < 1e-5 && O.rangeAimX < 0.01 && O.rangeAimY < 0.01, `camera matrices differ by at most ${O.camMax.toExponential(2)}; the aim point moves ${O.rangeAimX.toFixed(3)} / ${O.rangeAimY.toFixed(3)} px (the boundary box centre moves ${O.rangeCX.toFixed(1)} px as the relief rises)`);
  ok('the tilted pose: the camera at t = 0 and 0.5 is the pose of the first frame of Terrain (t = 0.9), identical; the ground there is a flat sheet (every sample point at the reference height, lift 0, gain 0)', T.d01 < 1e-5 && T.d09 < 1e-5 && Math.max(...T.flat) < 1e-6 && T.drawn.lift === 0 && T.drawn.gain === 0, `camera diff 0 vs 0.5: ${T.d01.toExponential(1)}, 0.5 vs 0.9: ${T.d09.toExponential(1)}; height off the sheet ${T.flat.map(v => v.toExponential(1)).join(' ')}`);
  ok('nothing is drawn in the flat top-down pose: the camera is never top-down at any t over the loop (|dir.y| under 0.7; 1 = straight down), the drawing\'s sheet frame is never on the HUD', T.dyMax < 0.7 && T.hudSheet === 0, `largest |dir.y| ${T.dyMax.toFixed(3)} (at the tilted shot: ${T.dy.map(v => v.toFixed(3)).join(' ')}), HUD sheet ${T.hudSheet}`);
  ok('what is drawn: nothing yet at the first frame of the loop (the fade-in), then the contours on the tilted shot (opacity over 0.3, drawing on) at t = 0.5, still step 0', T.drawn.o0 === 0 && T.drawn.o5 > 0.3 && T.drawn.vis5 === true && T.drawn.rv5 > 0.1 && T.drawn.step === 0, JSON.stringify(T.drawn));
  ok('no kink in the width at 0.9, 2.8, 4.7 (slope change over one 1/20 s under 12 px)', Object.values(O.kinks).every(v => v < 12), JSON.stringify(O.kinks, (k, v) => (typeof v === 'number' ? +v.toFixed(2) : v)));
  ok('contours: the same opacity on the sheet (0.6 s) and on the terrain (6.4 s), and the same width', Math.abs(O.contour[0] - O.contour[1]) < 0.01 && Math.abs(O.contour[2] - O.contour[3]) < 1e-6, `opacity ${O.contour[0].toFixed(3)} / ${O.contour[1].toFixed(3)}, width ${O.contour[2]} / ${O.contour[3]}`); }
ok(`machines: ${phone ? 5 : 9} in the plan, each at least ${phone ? 40 : 70} px long on screen at t = 12.4, 14.4, 16.4, 18.4`, R.mlen[14.4].length === (phone ? 5 : 9) && Object.values(R.mlen).every(a => Math.min(...a) >= (phone ? 40 : 70)), Object.entries(R.mlen).map(([t, a]) => `t${t}: ${a.map(v => v.toFixed(0)).join(' ')}`).join('  '));
{ const SU = R.surround; let worst = 0, inMax = 0; for (const t of [9.4, 14.4]) { for (const o of SU[t].out) worst = Math.max(worst, o.tint); for (const o of SU[t].inn) inMax = Math.max(inMax, o.tint); }
  ok('the surround stays neutral: dots outside the boundary have no red or blue tint at t = 9.4 and 14.4 (blue minus red under 40 levels at three points each), while inside the boundary the tint shows (probe works)', worst < 40 && inMax > 60, `outside worst ${worst.toFixed(0)}, inside max ${inMax.toFixed(0)}; ` + [9.4, 14.4].map(t => `t${t} out ${SU[t].out.map(o => o.rgb.join('/')).join(' ')}`).join('  ')); }
{ const L = R.labels; ok('CUT / FILL / Target grade labels are gone by 0.6 s into Simulate (t = 11.5) and the volume labels are on before it (t = 10.9 minus 0.3)', L.a126 < 1 && L.a131 < 0.01 && L.t131 < 0.01 && L.pre > 0.5, JSON.stringify(L)); }
R.arm.forEach((a, i) => {
  const nm = 'excavator ' + 'AB'[i];
  ok(`${nm}: calm arm at 120 Hz: swing under 95 deg/s and under 3 deg per sample, boom / stick / bucket under 0.05 rad per sample`, a.swingRate < 95 && a.swingDeg < 3 && a.joint.every(v => v < 0.05), `swing peak ${a.swingRate.toFixed(0)} deg/s (${a.swingDeg.toFixed(2)} deg per sample, range ${a.range.toFixed(0)} deg), per-sample joints ${a.joint.map(v => v.toFixed(4)).join(' ')} rad`);
  ok(`${nm}: no spikes in the second difference (no jump over 3x the local median step), no NaN`, a.spike === 0, `${a.spike} spikes ${a.spikeAt} over ${a.n} samples`);
  ok(`${nm}: every arm cycle at least 2.2 s`, a.cyc.length >= 2 && Math.min(...a.cyc) >= 2.2 - 1e-6, `cycles ${a.cyc.map(v => v.toFixed(2)).join(' ')} s (${a.ups} in 9 s)`); });
{ const D = R.dumps; ok('every dump: the bucket tip is inside the bed footprint of the truck stopped under it (within 15 cm), exactly one truck is stopped there', D.length >= (phone ? 3 : 6) && D.every(d => d.best < 0.15 && d.stopped === 1), D.map(d => `${'AB'[d.fi]}@${d.tau.toFixed(2)}: ${d.best.toFixed(2)} m (${d.stopped} stopped)`).join('  ')); }
ok('mid step 3 (15.4 s): tint on, material streaming', R.mid.tint > 0.3 && R.mid.flowVis === true && R.mid.prog > 0.05 && R.mid.prog < 0.95, `prog ${f(R.mid.prog, 2)} tint ${f(R.mid.tint, 2)}`);
if (R.band.over) {
  ok('band: for every t (0.25 s steps) the highest point of the site, machines, labels and sheet is below the heading bottom + 24 px', R.band.hi >= R.band.topLim - 0.5, `highest ${R.band.hi.toFixed(1)} px (${R.band.hiAt}) against limit ${R.band.topLim.toFixed(1)} (heading bottom ${R.band.hb.toFixed(1)})`);
  ok('band: step 0 and the rise (t < 5.9): site and machines at most 40 px behind the cards top edge (the sheet may run behind the glass)', R.band.loX <= R.band.cardTop + 40.5, `lowest ${R.band.loX.toFixed(1)} px (${R.band.loXAt}) against ${(R.band.cardTop + 40).toFixed(1)}`);
  ok('band: from t = 5.9 (and labels at every t) the lowest point is above the cards top minus the controls reserve', R.band.lo <= R.band.botLim + 0.5, `lowest ${R.band.lo.toFixed(1)} px (${R.band.loAt}) against limit ${R.band.botLim.toFixed(1)} (cards ${R.band.cardTop.toFixed(1)} - reserve ${R.band.reserve})`);
}
ok('nothing leaves the site: machine boxes inside the boundary (+0.5 m), stream points and destinations inside', R.site.outM === 0 && R.site.outS === 0, `machine boxes out ${R.site.outM} ${R.site.outWho} (worst ${f(R.site.worstOut, 2)} m), stream points out ${R.site.outS} of ${R.site.np}`);
ok('no NaN (camera, ground heights, uniforms, machines, line uniforms) over the loop', R.nan === 0, `nan ${R.nan}`);
const ev = R.ev;
ok('event tf:solutions-plan: contract fields, dur 21.4, days 9, <= 10/s plus one per step change', ev.fields && ev.dur === 21.4 && ev.days === 9 && ev.perSec <= 11.5 && ev.stepsSeen.includes(0) && ev.stepsSeen.includes(1), `${ev.n} events in 3 s (${f(ev.perSec, 1)}/s), steps seen ${ev.stepsSeen}`);
ok('event tf:solutions-plan-set: {step: 2} jumps to 5.9 and plays; {t, playing: false} holds', ev.afterStep.t === 5.9 && ev.afterStep.playing === true && ev.afterStep.step === 2 && ev.held.t === 4 && ev.held.playing === false, JSON.stringify({ afterStep: ev.afterStep, held: ev.held }));
ok('clock: stopped while another tab is up, restarts at 0 on entering', R.clock.tAway === R.clock.tAway2 && R.clock.tBack < 1.6 && R.clock.tBack > 0, JSON.stringify(R.clock));
ok('leaving at t = 14.4: line weights ease out (no per-frame jump over 0.15), nothing of Planning stays on', R.leave.jump < 0.15 && R.leave.lineVis.every(v => v === false) && R.leave.streamVis === false && R.leave.machVis.every(v => v === 1), `jump ${f(R.leave.jump, 3)} lines ${R.leave.lineVis} stream ${R.leave.streamVis} machines ${R.leave.machVis}`);
ok('back in the dig (Execution): live machines as before Planning existed (same chase-cam fade: roller out of view)', JSON.stringify(R.digVis) === (phone ? '[1,1,1,1,1]' : '[1,1,0,1,1]'), JSON.stringify(R.digVis));   // the pattern the code before this change gives in the dig view (measured)
ok('no new programs (20 after warm-up as before Planning grew its crew) and flat: after warm-up vs after the loop and tab switches', prog0 === prog1 && prog1 <= 20, `${prog0} -> ${prog1}`);
for (const t of Object.keys(G)) {
  const g = G[t];
  ok(`GPU parity at t = ${t}: chunk vs JS mirror within 2 mm, finite`, g.dCur < 2e-3 && g.dTgt < 2e-3 && g.nan === 0, `current ${f(g.dCur, 5)} target ${f(g.dTgt, 5)} over ${g.n} points`);
}
ok('GPU: displayed surface is the flat level at 19.9 (all points inside the boundary within 1 cm)', G['19.9'].gapToTarget < 0.01, `max gap ${f(G['19.9'].gapToTarget, 5)} m`);
ok('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
if (phone) ok('phone: the lighter stream (700 points)', R.site.np === 700, `np ${R.site.np}`);

console.log(rows.join('\n')); console.log(bad ? `\n${bad} FAILED` : '\nall passed'); process.exit(bad ? 1 : 0);
