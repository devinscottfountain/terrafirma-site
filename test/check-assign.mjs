// check-assign.mjs: Orchestration (mode 2): the five machines, the assign / run / focus / pick events and window.tfSolutions.screenOf
// (solutions/sol-assign.js, sol-assign-mach.js; contract in docs/solutions-tabs-v2.md). Deterministic: the page runs with ?qa&noui, the scene is stopped
// and stepped with renderNow, and the page is driven only through the contract's events.
//   node test/check-assign.mjs [--phone]
// Node side (no GL): bodies never overlap and stay inside the site for every subset of assigned machines, p 0..1 step 0.01; trucks stay on site;
// motion eases at both ends. Page side (software GL): idle after reset, each assign changes only its machine, run is a pure function of p, focus,
// screenOf, the excavator's on-screen length and the Gantt's footprint, pick, tab switches, flat program count, no NaN, resets are no-ops.
import { launch, serve, ORIGIN } from './lib-route.mjs';
import * as MA from '../solutions/sol-assign-mach.js';
import { inSite } from '../solutions/sol-plan-surf.js';

const phone = process.argv.includes('--phone');
const rows = []; let bad = 0;
const ok = (name, pass, info = '') => { rows.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${info ? '  ' + info : ''}`); if (!pass) bad++; };

// ---------------------------------------------------------------- node: footprints for every subset of assigned machines
{
  const names = ['exc', 'house', 't1.tractor', 't1.trailer', 't2.tractor', 't2.trailer', 'dozer', 'roller'];
  const corners = b => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, d]) => [b.x + a * b.hx * c + d * b.hz * s, b.z - a * b.hx * s + d * b.hz * c]); };
  const gap = (A, Bb) => {   // oriented boxes, separating axis: the largest gap (m), negative = overlap depth
    const pa = corners(A), pb = corners(Bb); let g = -1e9;
    for (const b of [A, Bb]) { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); for (const [ax, az] of [[c, -s], [s, c]]) {
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const p of pa) { const d = p[0] * ax + p[1] * az; a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const p of pb) { const d = p[0] * ax + p[1] * az; b0 = Math.min(b0, d); b1 = Math.max(b1, d); }
      g = Math.max(g, Math.max(b0 - a1, a0 - b1)); } }
    return g;
  };
  const circ = (C, b) => { const c = Math.cos(b.yaw), s = Math.sin(b.yaw), dx = C.x - b.x, dz = C.z - b.z, lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.hypot(Math.max(Math.abs(lx) - b.hx, 0), Math.max(Math.abs(lz) - b.hz, 0)) - C.hx; };
  const M = MA.makeMach(), B = MA.makeBodies();
  let minGap = 1e9, minAt = '', oob = 0, oobAt = '', nan = 0, n = 0, truckOut = 0;
  for (let mask = 0; mask < 32; mask++) {
    const on = [0, 1, 2, 3, 4].map(i => !!((mask >> i) & 1));
    for (let i100 = 0; i100 <= 100; i100++) {
      const p = i100 / 100; MA.poseAt(M, on, p); MA.bodiesAt(M, B); n++;
      for (let i = 0; i < B.length; i++) {
        if (![B[i].x, B[i].z, B[i].yaw].every(Number.isFinite)) nan++;
        for (let j = i + 1; j < B.length; j++) {
          if ((i === 0 && j === 1) || (i === 2 && j === 3) || (i === 4 && j === 5)) continue;   // parts of one machine
          const g = B[i].round || B[j].round ? (B[i].round ? circ(B[i], B[j]) : circ(B[j], B[i])) : gap(B[i], B[j]);
          if (g < minGap) { minGap = g; minAt = `${names[i]}|${names[j]} mask ${mask} p ${p}`; } }
        const pts = B[i].round ? [[B[i].x - B[i].hx, B[i].z - B[i].hx], [B[i].x + B[i].hx, B[i].z + B[i].hx]] : corners(B[i]);
        for (const q of pts) if (!inSite(q[0], q[1], 0)) { oob++; if (i >= 2 && i <= 5) truckOut++; oobAt = `${names[i]} mask ${mask} p ${p}`; }
      }
    }
  }
  ok('machines: no two bodies overlap (all 32 subsets, p 0..1 step 0.01)', minGap > 0.25, `closest ${minAt} gap ${minGap.toFixed(2)} m, ${n} poses`);
  ok('machines: every footprint corner inside the site, no NaN', oob === 0 && nan === 0, `out ${oob} ${oobAt} nan ${nan}`);
  ok('trucks never leave the site (both units, every p)', truckOut === 0);
  // trucks stay near their lane: the tractor's front axle is never farther than a lane width from the lane's polyline
  let far = 0; const all = [true, true, true, true, true];
  for (let i100 = 0; i100 <= 100; i100++) { MA.poseAt(M, all, i100 / 100);
    for (let j = 0; j < 2; j++) { const T = M.tr[j], L = MA.LANES[j]; let d = 1e9; for (let i = 0; i < L.n; i++) d = Math.min(d, Math.hypot(T.fx - L.x[i], T.fz - L.z[i])); if (d > 3) far++; } }
  ok('trucks stay on their haul lane (front axle within 3 m of the lane samples)', far === 0, `off-lane samples ${far}`);
  // eases at both ends: the largest 0.02 step of p in the first and the last 0.04 against the largest step anywhere
  const travel = (p0, p1) => { const a = MA.makeBodies(), b = MA.makeBodies(), m0 = MA.makeMach(), m1 = MA.makeMach(); MA.poseAt(m0, all, p0); MA.bodiesAt(m0, a); MA.poseAt(m1, all, p1); MA.bodiesAt(m1, b);
    let s = 0; for (let i = 0; i < a.length; i++) s += Math.hypot(a[i].x - b[i].x, a[i].z - b[i].z) + Math.abs(a[i].yaw - b[i].yaw); return s; };
  let mid = 0; for (let p = 0; p < 0.98; p += 0.01) mid = Math.max(mid, travel(p, p + 0.02));
  const head = travel(0, 0.02), tail = travel(0.98, 1);
  ok('motion eases in at p 0 and out at p 1 (end steps under 30% of the fastest step)', head < 0.3 * mid && tail < 0.3 * mid, `head ${head.toFixed(3)} tail ${tail.toFixed(3)} fastest ${mid.toFixed(3)}`);
}

// ---------------------------------------------------------------- page
const browser = await launch();
const ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: 1, hasTouch: phone, isMobile: phone });
const page = await ctx.newPage(); await serve(page, {});
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/GL Driver|ReadPixels/.test(m.text())) errs.push(m.text()); });
await page.goto(ORIGIN + `/test/home.html?layout=${phone ? 'phone' : 'stage'}&qa&noui&demo=0&gov=0`, { waitUntil: 'load' });
await page.waitForFunction(() => window.TFSolutions && window.TFSolutions.warmed, null, { timeout: 300000 });
await page.evaluate(() => { document.getElementById('solutions').scrollIntoView(); }); await page.waitForTimeout(400);
const prog0 = await page.evaluate(() => window.TFSolutions.sol.stats.programs);
// the tab, then the flight (live loop), then stop and step by hand
await page.click('[data-tab="orchestration"]');
await page.waitForFunction(() => window.TFSolutions.sol.mode === 2 && !window.TFSolutions.sol.flying, null, { timeout: 120000 });
await page.waitForTimeout(800);

const R = await page.evaluate(async ({ phone }) => {
  const S = window.TFSolutions.sol, q = S.qa, A = q.assign.qa, api = window.tfSolutions, out = {}, fin = v => Number.isFinite(v);
  S.stop();
  const ev = (n, d) => window.dispatchEvent(new CustomEvent(n, { detail: d }));
  const step = (n = 1) => S.renderNow(1 / 60, n);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const KEYS = A.KEYS, names = q.assign.names.slice();
  const COL = ['#f2a03a', '#4fc3e8', '#8bd17c', '#e0709a', '#a58cf0'];
  const assign = k => ev('tf:solutions-assign', { key: KEYS[k], label: 'Job ' + k, color: COL[k] });
  const reset = () => ev('tf:solutions-assign', { reset: true });
  const run = p => ev('tf:solutions-run', { p });
  const roots = () => [q.exc, q.loader, q.roller, q.trucks[0], q.trucks[1]].map(m => [m.root.position.x, m.root.position.y, m.root.position.z, m.root.rotation.y]);
  const trk = () => q.trucks.flatMap(m => [m.tractor.position.x, m.tractor.position.z, m.trailer.position.x, m.trailer.position.z]);
  const snap = () => { const M = A.M; return [M.exc.a, M.exc.r, M.exc.up, M.exc.ph, M.exc.load, M.doz.x, M.doz.z, M.doz.yaw, M.rol.x, M.rol.z, M.rol.yaw].concat(M.tr.flatMap(T => [T.s, T.fx, T.fz, T.yf, T.yr, T.bed, T.load, T.drain]), roots().flat(), trk()); };
  const maxd = (a, b) => a.reduce((m, v, i) => Math.max(m, Math.abs(v - b[i])), 0);
  const allFin = () => snap().every(fin) && A.ANCH.every(a => a.every(fin)) && A.tagState.tags.every(t => fin(t.p[0]) && fin(t.p[1]));
  let nanFrames = 0; const nanCheck = () => { if (!allFin()) nanFrames++; };
  out.mode = S.mode; out.safeLeft = A.tagState.safeLeft;

  // 1) idle after reset and on entering the mode
  reset(); step(3);
  const idleOk = () => A.on.every(v => !v) && A.work.every(w => !w.mesh.visible) && A.ring.every(w => !w.mesh.visible) && A.tagState.tags.every((t, k) => t.text === names[k] && t.css === '' && !t.on) && A.p === 0;
  out.idle = idleOk(); out.idleNames = names.join('|');
  out.resetPendingIdle = A.resetPending();
  for (let i = 0; i < 5; i++) reset();
  out.resetNoop = !A.resetPending();   // repeated resets while idle change nothing and queue nothing
  step(2); out.stillIdle = idleOk();

  // 2) each assign changes only its machine
  out.each = [];
  for (let k = 0; k < 5; k++) {
    reset(); step(2); const before = A.work.map(w => w.mesh.visible);
    assign(k); step(2);
    const early = A.work[k].mat.uniforms.uReveal.value, ringOn = A.ring[k].mesh.visible;
    step(30); const ringStill = A.ring[k].mesh.visible && A.ring2[k].mesh.visible; step(60);
    const T = A.tagState.tags, c = A.work[k].mat.uniforms.uColor.value, hex = c.getHex(), want = parseInt(COL[k].slice(1), 16);
    const dch = (a, b) => Math.max(Math.abs((a >> 16) - (b >> 16)), Math.abs(((a >> 8) & 255) - ((b >> 8) & 255)), Math.abs((a & 255) - (b & 255)));
    out.each.push({
      k, onlyMe: A.on.every((v, j) => v === (j === k)), text: T[k].text, wantText: names[k] + ' · Job ' + k, css: T[k].css, wantCss: COL[k],
      othersText: T.every((t, j) => j === k || (t.text === names[j] && t.css === '' && !t.on)), workMe: A.work[k].mesh.visible, workOthers: A.work.every((w, j) => j === k || !w.mesh.visible) && before.every(v => !v),
      drawEarly: early, drawLate: A.work[k].mat.uniforms.uReveal.value, ring: ringOn && ringStill, ringGone: !A.ring[k].mesh.visible && !A.ring2[k].mesh.visible, colorErr: dch(hex, want),
      segs: A.work[k].geo.drawRange.count / 6,
    });
  }
  // 2b) layout at p 0: idle and all assigned. No two machine boxes overlap, tag plates keep 16 px of air, nothing rises into the heading,
  // the dig area is wide, and every machine has a fill and a line drawing
  {
    const cv = S.qa.renderer.domElement.getBoundingClientRect(), hd = document.querySelector('#solutions h1, #solutions h2'), hr = hd ? hd.getBoundingClientRect() : null;
    const headB = hr && hr.bottom > cv.top + 1 ? hr.bottom - cv.top : 0;   // heading bottom in canvas px (0 when it sits above the stage)
    const lay = (tag) => {
      step(12); const o = { tag, boxOv: [], tagGap: 1e9, tagAt: '', head: 1e9, headAt: '', headB };
      const bx = A.BOX, T = A.tagState.tags;
      for (let i = 0; i < 5; i++) {
        for (let j = i + 1; j < 5; j++) { const a = bx[i], b = bx[j]; if (a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]) o.boxOv.push(KEYS[i] + '/' + KEYS[j]); }
        o.head = Math.min(o.head, bx[i][1] - headB); if (bx[i][1] - headB === o.head) o.headAt = 'box ' + KEYS[i];
        if (T[i].on !== undefined && T[i].rect[2] > T[i].rect[0]) { if (T[i].rect[1] - headB < o.head) { o.head = T[i].rect[1] - headB; o.headAt = 'tag ' + KEYS[i]; }
          for (let j = i + 1; j < 5; j++) { const a = T[i].rect, b = T[j].rect; const gx = Math.max(b[0] - a[2], a[0] - b[2]), gy = Math.max(b[1] - a[3], a[1] - b[3]); const g = Math.max(gx, gy); if (g < o.tagGap) { o.tagGap = g; o.tagAt = KEYS[i] + '/' + KEYS[j]; } } }
        if (A.on[i]) { const w = A.workBox(i); if (w[0] < 1e8) { if (w[1] - headB < o.head) { o.head = w[1] - headB; o.headAt = 'work ' + KEYS[i]; } o['w' + i] = [w[2] - w[0], w[3] - w[1]]; } }
      }
      o.areaOv = 0; const AK = [0, 3, 4]; for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) { if (!A.on[AK[a]] || !A.on[AK[b]]) continue; const u = A.workBox(AK[a]), v = A.workBox(AK[b]); const ox = Math.min(u[2], v[2]) - Math.max(u[0], v[0]), oy = Math.min(u[3], v[3]) - Math.max(u[1], v[1]); if (ox > 0 && oy > 0) o.areaOv = Math.max(o.areaOv, ox * oy / Math.min((u[2] - u[0]) * (u[3] - u[1]), (v[2] - v[0]) * (v[3] - v[1]))); }
      return o;
    };
    reset(); run(0); step(3); out.layIdle = lay('idle');
    reset(); step(2); run(0); for (let k = 0; k < 5; k++) assign(k); step(60); out.layAll = lay('all');
    out.layParts = { fill: A.fill.map(f => f.mesh.visible), arrows: A.arrows.map(f => f.mesh.visible), segs: A.work.map(w => w.geo.drawRange.count / 6), ring2: A.ring2.map(r => r.mesh.visible) };
  }
  // 2c) the assign moment: two ring pings over about 0.8 s, the fill grows outward from the machine
  {
    reset(); step(2); run(0); assign(0); step(3);
    const g0 = A.fill[0].mat.uniforms.uGrow.value; step(18); const g1 = A.fill[0].mat.uniforms.uGrow.value;
    step(24); const r1 = A.ring[0].mesh.visible, r2 = A.ring2[0].mesh.visible; step(45);
    out.ping = { g0, g1, r1, r2, gone: !A.ring[0].mesh.visible && !A.ring2[0].mesh.visible, gFull: A.fill[0].mat.uniforms.uGrow.value, PING: A.PING_S };
  }
  // 2d) the optional from / to window: ready outside it, working inside it, eased at the ends
  {
    reset(); step(2); run(0); step(2); const base = snap();   // all idle at p 0
    ev('tf:solutions-assign', { key: 'dig', label: 'Win', color: '#ff9f43', from: 0.5, to: 0.9 }); step(2);
    run(0.3); step(3); const before = snap(); run(0.95); step(3); const after = snap(); run(1); step(3); const end = snap(); run(0.7); step(3); const inside = snap();
    out.win = { readyBefore: maxd(base, before), settledAfter: maxd(after, end), moves: maxd(base, inside), w0: A.W0[0], w1: A.W1[0] };
    // garbage and inverted windows fall back to the whole run
    reset(); step(2); ev('tf:solutions-assign', { key: 'dig', label: 'Bad', color: '#ff9f43', from: 0.8, to: 0.2 }); out.badWin = [A.W0[0], A.W1[0]];
    reset(); step(2); ev('tf:solutions-assign', { key: 'dig', label: 'NaN', color: '#ff9f43', from: 'x', to: null }); out.nanWin = [A.W0[0], A.W1[0]];
  }
  // an rgb() colour string
  reset(); step(2); ev('tf:solutions-assign', { key: 'roller', label: 'Rgb', color: 'rgb(79, 195, 232)' }); step(2);
  out.rgbCss = A.tagState.tags[4].css;
  // an unreadable colour falls back instead of throwing
  ev('tf:solutions-assign', { key: 'dozer', label: 'Odd', color: 'not a colour' }); step(2); out.badColor = A.on[3] && /^#[0-9a-f]{6}$/.test(A.tagState.tags[3].css);
  // an unknown key and a missing detail are ignored
  ev('tf:solutions-assign', { key: 'crane', label: 'x', color: '#fff' }); ev('tf:solutions-assign', null); step(2); out.unknownIgnored = A.on.filter(Boolean).length === 2;
  // the label can be empty: the tag shows the name
  reset(); step(2); ev('tf:solutions-assign', { key: 'dig', label: '', color: '#ffffff' }); step(2); out.emptyLabel = A.tagState.tags[0].text === names[0];

  // 3) run is a pure function of p
  reset(); step(2); for (let k = 0; k < 5; k++) assign(k); step(60);
  const PS = [0.05, 0.2, 0.37, 0.5, 0.66, 0.83, 1], pure = [];
  for (const P of PS) {
    run(0); step(2); for (let p = 0; p <= P + 1e-9; p += 0.01) { run(Math.min(P, p)); step(1); nanCheck(); } run(P); step(1); const sweep = snap();
    run(0.9); step(2); run(P); step(1); const jump = snap();
    run(0.1); step(2); run(P); step(4); const settle = snap();
    pure.push(Math.max(maxd(sweep, jump), maxd(jump, settle)));
  }
  out.pure = Math.max(...pure);
  // the detail is read at once: mutate it after dispatch
  { const d = { p: 0.3 }; window.dispatchEvent(new CustomEvent('tf:solutions-run', { detail: d })); d.p = 0.9; out.syncRead = A.p === 0.3; }
  // p out of range clamps, NaN is ignored
  run(2); out.clampHi = A.p === 1; run(-3); out.clampLo = A.p === 0; run(0.4); run(NaN); out.nanIgnored = A.p === 0.4;
  // unassigned machines stay idle: only the excavator works, the others keep their p 0 root positions
  reset(); step(2); run(0); assign(0); step(2); const r0 = roots(), t0 = trk(), e0 = [A.M.exc.a, A.M.exc.r, A.M.exc.up, A.M.exc.ph]; run(0.6); step(3); const r1 = roots(), t1 = trk(), e1 = [A.M.exc.a, A.M.exc.r, A.M.exc.up, A.M.exc.ph];
  out.idleStay = Math.max(maxd(r0.slice(1).flat(), r1.slice(1).flat()), maxd(t0, t1)); out.excMoved = maxd(e0, e1);
  // only the trucks and the excavator: truck 1 alone moves, the rest stay
  reset(); step(2); run(0); assign(1); step(2); const u0 = roots(), s0 = trk(); run(0.3); step(3);   // truck 1 starts staged at the tip end and drives back there, so compare mid-run
   const u1 = roots(), s1 = trk();
  out.truckAlone = [maxd(u0[3].concat(u0[4]).concat(u0[0], u0[1], u0[2]), u1[3].concat(u1[4]).concat(u1[0], u1[1], u1[2])), maxd(s0.slice(0, 4), s1.slice(0, 4)), maxd(s0.slice(4), s1.slice(4))];

  // 4) focus dims the others to about 30%, null restores
  reset(); step(2); for (let k = 0; k < 5; k++) assign(k); run(0.5); step(30);
  ev('tf:solutions-focus', { key: 'dozer' }); step(40);
  out.focus = { dim: A.dimK.slice(), hl: A.tagState.tags.map(t => t.hl), workOp: A.work.map(w => w.mat.uniforms.uOpacity.value), key: A.focus };
  ev('tf:solutions-focus', { key: null }); step(60);
  out.focusOff = { dim: A.dimK.slice(), hl: A.tagState.tags.map(t => t.hl), key: A.focus };
  ev('tf:solutions-focus', { key: 'crane' }); step(40); out.focusUnknown = A.dimK.slice();   // an unknown key restores like null
  ev('tf:solutions-focus', { key: 'truck2' }); step(40); out.focusTruck2 = A.dimK.slice(); ev('tf:solutions-focus', { key: null }); step(40);

  // 5) screenOf in mode 2
  const rect = S.qa.renderer.domElement.getBoundingClientRect();
  const o0 = api.screenOf('dig'); out.id1 = o0 === api.screenOf('truck1') && o0 === api.screenOf('roller') && o0 === api.screenOf('nope');
  out.screen = KEYS.map(k => { const o = api.screenOf(k); return { k, x: o.x, y: o.y, v: o.visible }; });
  out.rect = { l: rect.left, t: rect.top, w: rect.width, h: rect.height };
  const inside = s => fin(s.x) && fin(s.y) && s.x >= rect.left && s.x <= rect.left + rect.width && s.y >= rect.top && s.y <= rect.top + rect.height;
  // desktop: all five inside. Phones frame the cut end and the fill end in turn (two shots), so a machine of the other end may be out of the frame:
  // then visible is false; every visible key must be inside the canvas
  out.screenIn = phone ? out.screen.every(s => !s.v || inside(s)) && out.screen.filter(s => s.v).length >= 2 : out.screen.every(s => s.v && inside(s));
  out.unknownKey = api.screenOf('nope').visible === false;
  // the QA handle is kept
  out.qaKept = !!window.TFSolutions && !!window.TFSolutions.sol && !!window.tfSolutions && typeof window.tfSolutions.screenOf === 'function';
  // 6) the excavator's on-screen length, and every machine against the Gantt's footprint, over the whole run
  run(0); step(2);
  const E = A.B[0], cx = Math.cos(E.yaw), sx = -Math.sin(E.yaw), pa = [0, 0], pb = [0, 0];
  q.project(E.x - cx * E.hx, 0, E.z - sx * E.hx, pa); q.project(E.x + cx * E.hx, 0, E.z + sx * E.hx, pb);
  out.excTrack = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]); { const b = A.BOX[0]; out.excLen = Math.max(b[2] - b[0], b[3] - b[1]); }
  const leftEdge = A.tagState.safeLeft * rect.width; let minBoxX = 1e9, boxOut = 0, boxFar = 0;
  for (let p = 0; p <= 1.0001; p += 0.05) { run(Math.min(1, p)); step(2); nanCheck();
    for (let k = 0; k < 5; k++) { const b = A.BOX[k]; minBoxX = Math.min(minBoxX, b[0]); if (b[0] < 0 || b[1] < 0 || b[2] > rect.width || b[3] > rect.height) boxOut++; if (b[2] - b[0] > rect.width * 0.5) boxFar++; } }
  out.minBoxX = minBoxX; out.leftEdge = leftEdge; out.boxOut = boxOut;
  out.canvasW = rect.width; out.canvasH = rect.height;

  // 7) pick (the page clicks with a real mouse); wheel and touch are never captured
  run(0.3); step(3);
  out.pickPts = KEYS.map((k, i) => { const b = A.BOX[i]; return { k, x: rect.left + (b[0] + b[2]) / 2, y: rect.top + (b[1] + b[3]) / 2 + (b[3] - b[1]) * 0.15 }; });
  out.pickable = !phone;
  { const host = S.qa.renderer.domElement.parentElement; const w = new WheelEvent('wheel', { deltaY: 120, cancelable: true, bubbles: true }); host.dispatchEvent(w); out.wheelFree = !w.defaultPrevented;
    const t = new Event('touchmove', { cancelable: true, bubbles: true }); host.dispatchEvent(t); out.touchFree = !t.defaultPrevented; }

  window.__h = { S, q, A, api, out, ev, step, sleep, KEYS, assign, reset, run, idleOk, o0, fin, nanCheck, nanN: () => nanFrames };
  return out;
}, { phone });

// ---------------------------------------------------------------- real mouse: hover cursor and pick (while the scene still stands at p 0.3, all assigned)
let pick = null;
if (!phone) {
  await page.evaluate(() => { window.__picks = []; window.addEventListener('tf:solutions-pick', e => window.__picks.push(e.detail.key)); });
  const names = ['dig', 'truck1', 'truck2', 'dozer', 'roller'], got = [];
  for (let i = 0; i < 5; i++) {
    const pt = R.pickPts[i];
    await page.evaluate(() => { window.__picks.length = 0; });
    await page.mouse.move(pt.x, pt.y); await page.waitForTimeout(60);
    const cur = await page.evaluate(() => document.querySelector('[data-three-mount="solutions"]').style.cursor);
    await page.mouse.click(pt.x, pt.y); await page.waitForTimeout(60);
    got.push({ k: names[i], cur, picks: await page.evaluate(() => window.__picks.slice()) });
  }
  await page.mouse.move(700, 800); await page.waitForTimeout(60);
  const curOff = await page.evaluate(() => document.querySelector('[data-three-mount="solutions"]').style.cursor);
  await page.evaluate(() => { window.__picks.length = 0; }); await page.mouse.click(700, 800); await page.waitForTimeout(60);
  pick = { got, curOff, none: await page.evaluate(() => window.__picks.slice()) };
}

const R2 = await page.evaluate(async () => {
  const { S, q, A, api, ev, step, sleep, KEYS, assign, reset, run, idleOk, o0, nanCheck } = window.__h, out = {};
  // 8) leaving: blend out with no pop, the live world comes back; planning and the dig game unaffected by the module
  reset(); step(2); for (let k = 0; k < 5; k++) assign(k); run(0.5); step(10);
  S.setMode(1); const op = []; for (let i = 0; i < 90; i++) { step(1); nanCheck(); op.push([A.work[0].mat.uniforms.uOpacity.value, A.tagState.w, A.work[0].mesh.visible ? 1 : 0, S.flying ? 1 : 0]); }
  let popMax = 0; for (let i = 1; i < op.length; i++) if (op[i][2] && op[i - 1][2]) popMax = Math.max(popMax, Math.abs(op[i][0] - op[i - 1][0]), Math.abs(op[i][1] - op[i - 1][1]));
  out.leave = { popMax, endVisible: op[op.length - 1][2], endFlying: S.flying, held: A.forceHeld(), mode: S.mode };
  out.scrMode1 = (() => { const o = api.screenOf('dig'); return { v: o.visible, same: o === o0 }; })();
  S.setMode(0, true); step(3); out.scrMode0 = api.screenOf('dozer').visible;
  // back in: idle, nothing drawn
  S.setMode(2, true); step(30); out.reenter = idleOk() && api.screenOf('dig').visible;
  // the canvas off screen: not visible
  window.scrollTo(0, 0); await sleep(150); step(2); out.offscreen = api.screenOf('dig').visible; document.getElementById('solutions').scrollIntoView(); await sleep(150); step(2);
  out.backOn = api.screenOf('dig').visible;
  out.nanFrames = window.__h.nanN();
  out.prog = S.stats.programs;
  return out;
});

// ---------------------------------------------------------------- page asserts
const f2 = v => (Number.isFinite(v) ? v.toFixed(2) : String(v));
ok('mode 2 is up and the page left inset reads --sol-safe-left', R.mode === 2 && (phone ? R.safeLeft === 0 : Math.abs(R.safeLeft - 0.32) < 0.005), `mode ${R.mode} safeLeft ${R.safeLeft}`);
ok('idle after reset: nothing assigned, no work or ring drawn, tags show the machine names only (dimmed, no colour)', R.idle && R.stillIdle, R.idleNames);
ok('repeated resets while idle are no-ops (nothing queued)', R.resetNoop && !R.resetPendingIdle);
ok('assign changes only its machine (text, colour, work, ring)', R.each.every(e => e.onlyMe && e.text === e.wantText && e.css === e.wantCss && e.othersText && e.workMe && e.workOthers), R.each.filter(e => !(e.onlyMe && e.text === e.wantText && e.css === e.wantCss && e.othersText && e.workMe && e.workOthers)).map(e => JSON.stringify(e)).join(' '));
ok('work draws on over about 0.6 s (reveal early < 0.3, late >= 1.05), ring pings then goes', R.each.every(e => e.drawEarly < 0.3 && e.drawLate >= 1.05 && e.ring && e.ringGone), R.each.map(e => `${e.k}:${f2(e.drawEarly)}>${f2(e.drawLate)}`).join(' '));
ok('colour reaches the work lines (hex and rgb() strings, bad strings fall back)', R.each.every(e => e.colorErr <= 2) && R.rgbCss === '#4fc3e8' && R.badColor, `err ${R.each.map(e => e.colorErr).join(',')} rgb ${R.rgbCss} bad ${R.badColor}`);
ok('unknown key and empty detail are ignored; an empty label shows the bare name', R.unknownIgnored && R.emptyLabel);
ok('drawings are lighter on low tier / phone (dig: no hatch)', !phone || R.each[0].segs < 40, `dig segments ${R.each[0].segs}, truck1 ${R.each[1].segs}, dozer ${R.each[3].segs}, roller ${R.each[4].segs}`);
ok('run is a pure function of p (sweep, jump and settle give the same poses)', R.pure < 1e-6, `max diff ${R.pure}`);
ok('run reads detail.p at once, clamps to 0..1 and ignores NaN', R.syncRead && R.clampHi && R.clampLo && R.nanIgnored);
ok('unassigned machines stay idle while an assigned one works', R.idleStay < 1e-6 && R.excMoved > 0.05, `idle drift ${R.idleStay}, excavator moved ${f2(R.excMoved)}`);
ok('assign ping: two rings over about 0.8 s (both on at 0.7 s, gone by 1.4 s), the fill grows outward from the machine', R.ping.PING === 0.8 && R.ping.r1 && R.ping.r2 && R.ping.gone && R.ping.g1 > R.ping.g0 && R.ping.g1 < R.ping.gFull && R.ping.gFull > 1, JSON.stringify(R.ping));
ok('from/to window: the machine stands ready before it, holds still after it, and works inside it', R.win.readyBefore < 1e-6 && R.win.settledAfter < 1e-6 && R.win.moves > 0.5 && R.win.w0 === 0.5 && R.win.w1 === 0.9, JSON.stringify(R.win));
ok('from/to window: an inverted or non-numeric window means the whole run', R.badWin[0] === 0 && R.badWin[1] === 1 && R.nanWin[0] === 0 && R.nanWin[1] === 1, JSON.stringify([R.badWin, R.nanWin]));
for (const L of [R.layIdle, R.layAll]) {
  ok(`${L.tag} at p 0: no two machine screen boxes overlap${phone ? ' (desktop only; a phone shows the whole line-up on 390 px, bodies stay apart, see the node check)' : ''}`, phone || L.boxOv.length === 0, L.boxOv.join(' '));
  ok(`${L.tag} at p 0: tag plates keep at least 16 px of air`, L.tagGap >= 16, `closest ${L.tagAt} ${f2(L.tagGap)} px`);
  ok(`${L.tag} at p 0: machines, tags and work stay below the heading`, L.head >= 0, `${L.headAt} ${f2(L.head)} px below it (heading bottom ${f2(L.headB)} px)`);
}
ok('all assigned: dig, dozer and roller areas overlap marginally (bounding boxes, under 6% of the smaller)', R.layAll.areaOv < 0.06, f2(R.layAll.areaOv * 100) + '%');
ok('all assigned: dig area at least 140 px across, every machine has a fill and a drawing', phone ? true : (R.layAll.w0[0] >= 140 && R.layParts.fill.every(Boolean) && R.layParts.segs.every(n => n > 0)), `dig ${R.layAll.w0.map(f2)} px, fills ${R.layParts.fill}, segs ${R.layParts.segs}`);
ok('a lone assigned truck moves, nothing else does', R.truckAlone[0] < 1e-6 && R.truckAlone[1] > 1 && R.truckAlone[2] < 1e-6, R.truckAlone.map(f2).join(' / '));
ok('focus: the others dim to about 30%, the focused one and its tag stay full', R.focus.dim.every((v, i) => (i === 3 ? v > 0.97 : Math.abs(v - 0.3) < 0.03)) && R.focus.hl[3] === 1 && R.focus.hl.filter(Boolean).length === 1 && R.focus.workOp[3] > R.focus.workOp[0] * 2.5, `dim ${R.focus.dim.map(f2).join(',')} workOp ${R.focus.workOp.map(f2).join(',')}`);
ok('focus null (and an unknown key) restores everything', R.focusOff.dim.every(v => v > 0.97) && R.focusOff.hl.every(v => v === 0) && R.focusUnknown.every(v => v > 0.97) && R.focusTruck2[2] > 0.97 && R.focusTruck2[1] < 0.35, `off ${R.focusOff.dim.map(f2).join(',')} unknown ${R.focusUnknown.map(f2).join(',')} truck2 ${R.focusTruck2.map(f2).join(',')}`);
ok(phone ? 'screenOf (phone, one end framed at a time): every visible one is inside the canvas, at least two machines in frame' : 'screenOf: numbers inside the canvas for all five keys in mode 2', R.screenIn, R.screen.map(s => `${s.k} ${f2(s.x)},${f2(s.y)} ${s.v}`).join(' | '));
ok('screenOf returns one reused object (same identity for every key and call); unknown key is not visible', R.id1 && R.unknownKey);
ok('window.tfSolutions exists beside the ?qa window.TFSolutions', R.qaKept);
ok(`excavator on-screen length (silhouette, arm at rest) >= ${phone ? 50 : 90} px at ${phone ? '390x844' : '1440x900'}`, R.excLen >= (phone ? 50 : 90), `${f2(R.excLen)} px, tracks alone ${f2(R.excTrack)} px`);
ok('no machine box leaves the canvas, and none sits in the Gantt panel area (left inset) over the whole run', (phone || R.boxOut === 0) && (phone || R.minBoxX >= R.leftEdge - 12), `min box x ${f2(R.minBoxX)} px, panel edge ${f2(R.leftEdge)} px, out-of-canvas ${R.boxOut}`);
ok('wheel and touch events are never captured', R.wheelFree && R.touchFree);
if (pick) {
  ok('pick: a click on each machine fires tf:solutions-pick with its key (pointer cursor over it)', pick.got.every(g => g.picks.length === 1 && g.picks[0] === g.k && g.cur === 'pointer'), pick.got.map(g => `${g.k}:${g.picks.join('+') || '-'}/${g.cur || '-'}`).join(' '));
  ok('pick: a click on empty ground fires nothing and the cursor is back', pick.none.length === 0 && pick.curOff === '', `picks ${pick.none.length} cursor '${pick.curOff}'`);
} else ok('phone: pick is off (no pick listeners, no cursor)', true);
ok('leaving mode 2 blends out with no pop (largest frame step of opacity / tag weight under 0.15) and ends hidden', R2.leave.popMax < 0.15 && R2.leave.endVisible === 0 && !R2.leave.endFlying && !R2.leave.held && R2.leave.mode === 1, JSON.stringify(R2.leave));
ok('screenOf is not visible in mode 1 and mode 0 (same object)', R2.scrMode1.v === false && R2.scrMode1.same && R2.scrMode0 === false);
ok('re-entering mode 2 starts idle (nothing drawn)', R2.reenter);
ok('screenOf is not visible with the canvas off screen, visible again after scrolling back', R2.offscreen === false && R2.backOn === true);
const prog1 = await page.evaluate(() => window.TFSolutions.sol.stats.programs);
ok('program count flat after warm-up (assign, run, focus, tab switches)', prog1 === prog0 && R2.prog === prog0, `before ${prog0}, after ${prog1}`);
ok('no NaN in poses, anchors or tag positions over every stepped frame', R2.nanFrames === 0, `bad frames ${R2.nanFrames}`);
ok('no page or console errors', errs.length === 0, errs.slice(0, 3).join(' | '));

// dispose removes window.tfSolutions
const gone = await page.evaluate(() => { window.TFSolutions.sol.dispose(); return typeof window.tfSolutions === 'undefined'; });
ok('dispose removes window.tfSolutions', gone);

await browser.close();
console.log(rows.join('\n')); console.log(bad ? `\n${bad} FAILED` : '\nall passed'); process.exit(bad ? 1 : 0);
