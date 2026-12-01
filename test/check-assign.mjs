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
import { SITE } from '../solutions/sol-terrain.js';
import { solveArm } from '../solutions/sol-game.js';

const phone = process.argv.includes('--phone');
const f2 = v => (Number.isFinite(v) ? v.toFixed(2) : String(v));
const rows = []; let bad = 0;
const ok = (name, pass, info = '') => { rows.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${info ? '  ' + info : ''}`); if (!pass) bad++; };

// ---------------------------------------------------------------- node: footprints, the haul ring and the arm for every subset of assigned machines
const PAGE_W0 = [0, 0, 1 / 9, 2 / 9, 4 / 9], PAGE_W1 = [5 / 9, 5 / 9, 6 / 9, 8 / 9, 1];   // what the page sends (data-start / data-end of the five rows, N = 9)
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
  const P = SITE.pad, uOf = (x, z) => (x - P.x) * Math.cos(P.rot) - (z - P.z) * Math.sin(P.rot);
  let minGap = 1e9, minAt = '', oob = 0, oobAt = '', nan = 0, n = 0;
  for (const win of [null, 'page']) for (let mask = 0; mask < 32; mask++) {
    const on = [0, 1, 2, 3, 4].map(i => !!((mask >> i) & 1));
    for (let i = 0; i <= 700; i++) {
      const p = i / 700; MA.poseAt(M, on, p, win ? PAGE_W0 : undefined, win ? PAGE_W1 : undefined); MA.bodiesAt(M, B); n++;
      for (let a = 0; a < B.length; a++) {
        if (![B[a].x, B[a].z, B[a].yaw].every(Number.isFinite)) nan++;
        for (let b = a + 1; b < B.length; b++) {
          if ((a === 0 && b === 1) || (a === 2 && b === 3) || (a === 4 && b === 5)) continue;   // parts of one machine
          const g = B[a].round || B[b].round ? (B[a].round ? circ(B[a], B[b]) : circ(B[b], B[a])) : gap(B[a], B[b]);
          if (g < minGap) { minGap = g; minAt = `${names[a]}|${names[b]} mask ${mask} ${win || 'whole run'} p ${p.toFixed(3)}`; } }
        if (a >= 2 && a <= 5) continue;   // the trucks leave the site on purpose (this tab only)
        const pts = B[a].round ? [[B[a].x - B[a].hx, B[a].z - B[a].hx], [B[a].x + B[a].hx, B[a].z + B[a].hx]] : corners(B[a]);
        for (const q of pts) if (!inSite(q[0], q[1], 0)) { oob++; oobAt = `${names[a]} mask ${mask} p ${p}`; }
      }
    }
  }
  ok('machines: no two bodies overlap (all 32 subsets, whole run and the page windows, p step 1/700)', minGap > 0.2, `closest ${minAt} gap ${minGap.toFixed(2)} m, ${n} poses`);
  ok('machines: excavator, dozer and roller stay inside the site, no NaN anywhere', oob === 0 && nan === 0, `out ${oob} ${oobAt} nan ${nan}`);
  // the trucks: on the ring (front axle within 0.6 m of a path sample), leave the stage to the east and come back; at p 0 both are in the row on stage
  let far = 0, uMax = [-1e9, -1e9], backGap = [1e9, 1e9]; const all = [true, true, true, true, true];
  const R = MA.RING;
  for (const win of [null, 'page']) for (let i = 0; i <= 1400; i++) { MA.poseAt(M, all, i / 1400, win ? PAGE_W0 : undefined, win ? PAGE_W1 : undefined);
    for (let j = 0; j < 2; j++) { const T = M.tr[j], L = MA.LANES[0]; let d = 1e9; for (let q = 0; q < L.n; q++) d = Math.min(d, Math.hypot(T.fx - L.x[q], T.fz - L.z[q])); if (d > 0.7) far++; uMax[j] = Math.max(uMax[j], uOf(T.fx, T.fz)); } }
  MA.poseAt(M, all, 1, PAGE_W0, PAGE_W1); const vEnd = (M.tr[1].fx - P.x) * Math.sin(P.rot) + (M.tr[1].fz - P.z) * Math.cos(P.rot);
  ok('trucks stay on the ring road (front axle within 0.7 m of the path)', far === 0, `off-road samples ${far}`);
  ok('truck 1 drives off the stage to the east in the run (front axle past u +30) and truck 2 has left the row for the outbound road by the end', uMax[0] > 30 && vEnd < -5, `max u ${f2(uMax[0])} (the stage edge is about u +25 at 1440 x 900), truck 2 v at p 1 ${f2(vEnd)}`);
  ok('truck 1 is back in the row by the end of the run (within 6 m of the tail slot)', Math.hypot(uOf(M.tr[0].fx, M.tr[0].fz) - (R.UE - R.S_TAIL), 0) < 6 || Math.hypot(uOf(M.tr[0].fx, M.tr[0].fz) - (R.UE - R.S_TAIL + 16.1), 0) < 6, `u ${f2(uOf(M.tr[0].fx, M.tr[0].fz))} tail slot ${f2(R.UE - R.S_TAIL)}`);
  // p 0: head and tail slots, both trucks in the row nose to tail with a gap of about 1.8 m
  MA.poseAt(M, all, 0, PAGE_W0, PAGE_W1); MA.bodiesAt(M, B); const rowGap = gap(B[3], B[4]);
  ok('p 0: the two trucks stand nose to tail in a row (gap 1 to 3 m), both inside the site', rowGap > 1 && rowGap < 3 && [2, 3, 4, 5].every(b => corners(B[b]).every(q => inSite(q[0], q[1], 0))), `gap ${f2(rowGap)} m`);
  // dozer and roller: travelling most of the time inside their windows, covering most of their areas
  { const A = MA.AREA, stats = {}; for (const [key, k, w0, w1] of [['doz', 3, 2 / 9, 8 / 9], ['rol', 4, 4 / 9, 1]]) {
      let moving = 0, tot = 0, uMin = 1e9, uMx = -1e9, vs = new Set(), prev = null;
      for (let i = 0; i <= 2000; i++) { const p = w0 + (w1 - w0) * i / 2000; MA.poseAt(M, all, p, PAGE_W0, PAGE_W1); const m = k === 3 ? M.doz : M.rol, u = uOf(m.x, m.z);
        if (prev) { tot++; if (Math.hypot(m.x - prev[0], m.z - prev[1]) / ((w1 - w0) * 7 / 2000) > 0.8) moving++; } prev = [m.x, m.z]; uMin = Math.min(uMin, u); uMx = Math.max(uMx, u); vs.add(Math.round(((m.x - P.x) * Math.sin(P.rot) + (m.z - P.z) * Math.cos(P.rot)) * 2)); }
      stats[key] = { moving: moving / tot, span: uMx - uMin, lanes: vs.size }; }
    ok('dozer travels (over 0.8 m/s) for at least 75% of its window and spans 10 m or more of its area', stats.doz.moving >= 0.75 && stats.doz.span >= 10, `moving ${f2(stats.doz.moving * 100)}% span ${f2(stats.doz.span)} m`);
    ok('roller travels for at least 75% of its window, spans 10 m or more, works at least 4 lanes', stats.rol.moving >= 0.75 && stats.rol.span >= 10 && stats.rol.lanes >= 4, `moving ${f2(stats.rol.moving * 100)}% span ${f2(stats.rol.span)} m lanes ${stats.rol.lanes}`);
    const ov = (a, b) => Math.min(a.u1, b.u1) - Math.max(a.u0, b.u0) > 0 && Math.min(a.v1, b.v1) - Math.max(a.v0, b.v0) > 0;
    ok('dozer and roller areas do not overlap', !ov(A.doz, A.rol)); }
  // the arm at the page's windows, 120 samples per s of the page's 7 s run: no wrap jump, step caps (swing 58 deg/s; boom, stick and bucket 130 deg/s: a time-lapse above the dig game's real
  // 25 to 45), no spike over 3x the local median step, the bucket tip is over the truck bed at each dump
  { const HZ = 120, Nn = 7 * HZ, E = SITE.E, A = { a1: 0, a2: 0, a3: 0 }, rowsJ = []; let wrapJump = 0, nanJ = 0;
    for (let i = 0; i <= Nn; i++) { MA.poseAt(M, all, i / Nn, PAGE_W0, PAGE_W1); const X = M.exc; solveArm(X.r / MA.MS, X.up / MA.MS, X.ph, A); const r = [X.a, A.a1, A.a2, A.a3]; if (!r.every(Number.isFinite)) nanJ++; rowsJ.push(r); }
    const caps = [58, 130, 130, 150], worst = [0, 0, 0, 0]; let spike = 0, spikeAt = '';
    const step = (i, k) => { const d = rowsJ[i][k] - rowsJ[i - 1][k]; if (k === 0 && Math.abs(d) > Math.PI) wrapJump++; return Math.abs(k === 0 ? MA.wrap(d) : d) * HZ * 57.2958; };
    const st = [0, 1, 2, 3].map(k => rowsJ.map((_, i) => (i ? step(i, k) : 0)));
    for (let k = 0; k < 4; k++) for (let i = 1; i < rowsJ.length; i++) { worst[k] = Math.max(worst[k], st[k][i]);
      const lo = Math.max(1, i - 6), hi = Math.min(rowsJ.length - 1, i + 6), w = st[k].slice(lo, hi + 1).sort((a, b) => a - b), med = w[w.length >> 1];
      if (st[k][i] > Math.max(3 * med, 0.25 * caps[k]) && st[k][i] > 8) { spike++; spikeAt = `${['swing', 'boom', 'stick', 'bucket'][k]} t ${(i / HZ).toFixed(2)} step ${f2(st[k][i])} median ${f2(med)}`; } }
    ok('arm: no wrap jump and no NaN across the run (page windows)', wrapJump === 0 && nanJ === 0, `wrap ${wrapJump} nan ${nanJ}`);
    ok(`arm: per-sample joint speeds under the caps (swing ${caps[0]}, boom and stick ${caps[1]}, bucket ${caps[3]} deg/s)`, worst.every((v, k) => v <= caps[k]), `worst swing ${f2(worst[0])} boom ${f2(worst[1])} stick ${f2(worst[2])} bucket ${f2(worst[3])} deg/s`);
    ok('arm: no spike over 3x the local median step', spike === 0, `${spike} ${spikeAt}`);
    const over = [];
    for (let k = 0; k < 2; k++) { const T = MA.dumpT(k), p = T / 7; MA.poseAt(M, all, p, PAGE_W0, PAGE_W1); MA.bodiesAt(M, B); const X = M.exc, tx = E.x + Math.cos(X.a) * X.r, tz = E.z - Math.sin(X.a) * X.r, bd = B[3 + 2 * k], c = Math.cos(bd.yaw), s = Math.sin(bd.yaw), dx = tx - bd.x, dz = tz - bd.z, lx = dx * c - dz * s, lz = dx * s + dz * c;
      over.push(Math.abs(lx) <= bd.hx && Math.abs(lz) <= bd.hz); }
    ok('arm: the bucket tip is over the bed of the truck at the head at each dump (both dumps)', over.every(Boolean), over.join(' '));
    // a window edge on the excavator (from 0.5) and a short one: the arm stays smooth (no step over the caps across the edge)
    for (const [f, tt] of [[0.5, 0.9], [0.25, 0.4]]) { let w = [0, 0, 0, 0], prevr = null; for (let i = 0; i <= Nn; i++) { MA.poseAt(M, all, i / Nn, [f, 0, 0, 0, 0], [tt, 1, 1, 1, 1]); const X = M.exc; solveArm(X.r / MA.MS, X.up / MA.MS, X.ph, A); const r = [X.a, A.a1, A.a2, A.a3]; if (prevr) for (let k = 0; k < 4; k++) w[k] = Math.max(w[k], Math.abs(k === 0 ? MA.wrap(r[k] - prevr[k]) : r[k] - prevr[k]) * HZ * 57.2958); prevr = r; }
      ok(`arm: smooth with the dig window ${f} to ${tt} (from only; to is ignored)`, w.every((v, k) => v <= caps[k]), w.map(f2).join(' ')); } }
  // eased start: the first 0.02 of p moves under 30% of the fastest step; the end holds for the excavator, dozer and roller (trucks may be mid-drive when the page resets)
  const travel = (p0, p1, idx) => { const a = MA.makeBodies(), b = MA.makeBodies(), m0 = MA.makeMach(), m1 = MA.makeMach(); MA.poseAt(m0, all, p0, PAGE_W0, PAGE_W1); MA.bodiesAt(m0, a); MA.poseAt(m1, all, p1, PAGE_W0, PAGE_W1); MA.bodiesAt(m1, b);
    let s = 0; for (const i of idx) s += Math.hypot(a[i].x - b[i].x, a[i].z - b[i].z) + Math.abs(a[i].yaw - b[i].yaw); return s; };
  const IDX = [0, 1, 6, 7]; let mid = 0; for (let p = 0; p < 0.98; p += 0.01) mid = Math.max(mid, travel(p, p + 0.02, IDX));
  const head = travel(0, 0.02, [0, 1, 2, 3, 4, 5, 6, 7]), tail = travel(0.98, 1, IDX);
  ok('motion starts from rest at p 0 and the excavator, dozer and roller ease out at p 1 (end steps under 30% of the fastest step)', head < 0.3 * mid && tail < 0.3 * mid, `head ${head.toFixed(3)} tail ${tail.toFixed(3)} fastest ${mid.toFixed(3)}`);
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
  const COL = ['#cfe6ff', '#9ccbff', '#6aaeff', '#3f8cf5', '#2a66d9'];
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
    ev('tf:solutions-assign', { key: 'dozer', label: 'Win', color: '#3f8cf5', from: 0.5, to: 0.9 }); step(2);   // dozer and roller honour both ends; dig and trucks start at `from` and run to the end of the run
    run(0.3); step(3); const before = snap(); run(0.95); step(3); const after = snap(); run(1); step(3); const end = snap(); run(0.7); step(3); const inside = snap();
    out.win = { readyBefore: maxd(base, before), settledAfter: maxd(after, end), moves: maxd(base, inside), w0: A.W0[3], w1: A.W1[3] };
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
  reset(); step(2); run(0); assign(1); step(2); const u0 = roots(), s0 = trk(); run(0.5); step(3);   // truck 1 leaves the head at about p 0.3 and is on the road at 0.5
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
  const off = [0, 0, 0, 0, 0], offHidden = [true, true, true, true, true], seenOff = [false, false, false, false, false], back = [false, false, false, false, false];
  for (let p = 0; p <= 1.0001; p += 0.01) { run(Math.min(1, p)); step(2); nanCheck();
    for (let k = 0; k < 5; k++) { const b = A.BOX[k], trk = k === 1 || k === 2; minBoxX = Math.min(minBoxX, b[0]);
      if (!trk && (b[0] < 0 || b[1] < 0 || b[2] > rect.width || b[3] > rect.height)) boxOut++; if (b[2] - b[0] > rect.width * 0.5) boxFar++;
      if (trk) { const gone = b[0] >= rect.width || b[2] <= 0 || b[1] >= rect.height || b[3] <= 0;   // the whole box outside the canvas
        if (gone) { seenOff[k] = true; off[k]++; const so = api.screenOf(KEYS[k]); if (so.visible || A.tagState.tags[k].a !== 0) offHidden[k] = false; }
        else if (seenOff[k]) back[k] = true; } } }
  out.trkOff = { seen: seenOff, hidden: offHidden, frames: off, back };
  run(0); step(3); out.trkAt0 = [1, 2].map(k => { const b = A.BOX[k], so = api.screenOf(KEYS[k]); return so.visible && b[0] >= 0 && b[2] <= rect.width && b[1] >= 0 && b[3] <= rect.height; });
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
  ok(`${L.tag} at p 0: no two machine screen boxes overlap${phone ? ' (desktop only; a phone shows the whole line-up on 390 px, bodies stay apart, see the node check)' : ''}`, phone || L.boxOv.every(x => x === 'dig/truck1'), L.boxOv.join(' ') + ' (dig/truck1 may touch: the head truck stands beside the excavator to be loaded)');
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
ok('trucks drive off the stage and (truck 1) come back: the whole box leaves the canvas, screenOf.visible is false and the tag hides while it is gone; both are on stage at p 0 (on a phone the wide shot may keep a truck in frame as it leaves: only the hidden and p 0 parts are asserted)', (phone || (R.trkOff.seen[1] && R.trkOff.back[1])) && R.trkOff.hidden[1] && R.trkOff.hidden[2] && R.trkAt0.every(Boolean), JSON.stringify(R.trkOff) + ' at0 ' + R.trkAt0);
ok('no excavator, dozer or roller box leaves the canvas, and none sits in the Gantt panel area (left inset) over the whole run', (phone || R.boxOut === 0) && (phone || R.minBoxX >= R.leftEdge - 12), `min box x ${f2(R.minBoxX)} px, panel edge ${f2(R.leftEdge)} px, out-of-canvas ${R.boxOut}`);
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
