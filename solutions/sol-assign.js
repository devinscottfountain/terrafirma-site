// sol-assign.js: Orchestration (scene mode 2) on the THREE side. The page owns the clock (a Gantt in the DOM) and talks to the scene only
// through window events (docs/solutions-tabs-v2.md); the machines and their work are pure functions of the run progress p (sol-assign-mach.js).
//   tf:solutions-assign { key, label, color }  the machine pings, its tag reads "<name> . <label>" in color, its work draws on in color
//   tf:solutions-assign { reset: true }        everyone idle, nothing drawn (repeated resets are no-ops)
//   tf:solutions-run    { p }                  every assigned machine works its assignment at p (read synchronously, no reference kept)
//   tf:solutions-focus  { key } | { key: null } highlight one machine, its tag and its work; the rest drop to 30 %
//   tf:solutions-pick   { key }                (out) a click on a machine, desktop with a fine pointer only
//   window.tfSolutions.screenOf(key)           (out) one reused { x, y, visible } in viewport px: the tag anchor
// This module only seats the machines while Orchestration is up (the world is held still then, as in Planning); poses, lines and tags are
// written without allocating. Every line set uses the existing line material (one program), so warm() compiles nothing new.
import * as MA from './sol-assign-mach.js';
import { solveArm } from './sol-game.js';
import { lineMaterial, lineSet } from './sol-fx.js';
import { HAUL } from './sol-machines.js';
import { SITE, hD } from './sol-terrain.js';
import { createAssignHud } from './sol-hud.js';

const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const { KEYS, MS, TRK } = MA;
const NK = KEYS.length;
const MODEL = [0, 3, 4, 1, 2];   // key -> index in solutions.js's machine order [exc, dozer, roller, truck 1, truck 2]; see MACH below
const FOCUS_DIM = 0.3, DRAW_S = 0.6, PING_S = 1.15;

// colour strings from the page: "#rgb", "#rrggbb", "rgb(r, g, b)" / "rgba(...)". Parsed into o = [r, g, b] (0..255); false when unreadable.
function parseColor(s, o) {
  if (typeof s !== 'string') return false;
  s = s.trim();
  let m = /^#([0-9a-f]{3})$/i.exec(s);
  if (m) { const h = m[1]; o[0] = parseInt(h[0] + h[0], 16); o[1] = parseInt(h[1] + h[1], 16); o[2] = parseInt(h[2] + h[2], 16); return true; }
  m = /^#([0-9a-f]{6})/i.exec(s);
  if (m) { const n = parseInt(m[1], 16); o[0] = n >> 16; o[1] = (n >> 8) & 255; o[2] = n & 255; return true; }
  m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(s);
  if (m) { o[0] = Math.min(255, +m[1]); o[1] = Math.min(255, +m[2]); o[2] = Math.min(255, +m[3]); return true; }
  return false;
}
const hex2 = n => { n = Math.round(n); return (n < 16 ? '0' : '') + n.toString(16); };

export function createAssign({ THREE, scene, RES, PRU, TU, field, pal, low, phone, host, canvas, view, project, interactive, exc, loader, roller, trucks, haul, dig, setOp, setBox, ground: gnd }) {
  const ground = gnd || field.ground;
  const LOWQ = low || phone;
  const hasWin = typeof window !== 'undefined';
  const E = SITE.E;

  // ------------------------------------------------------------------ state
  const on = [false, false, false, false, false], label = ['', '', '', '', ''], rgb = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const css = ['', '', '', '', ''];
  const assignT = [-1e9, -1e9, -1e9, -1e9, -1e9], pingT = [-1e9, -1e9, -1e9, -1e9, -1e9];
  const dimK = [1, 1, 1, 1, 1], dimGoal = [1, 1, 1, 1, 1];
  const drawn = [false, false, false, false, false];   // the work lines of this key were built for its current assignment
  let p = 0, focus = -1, wAsg = 0, resetPending = false, held = false, clockT = 0, lastW = 0;
  const M = MA.makeMach(), B = MA.makeBodies();
  const idleOn = [false, false, false, false, false];

  // ------------------------------------------------------------------ work drawings: one line set per machine (its own colour), one ring set per machine
  const mkLines = (maxSeg, width) => {
    const s = lineSet(THREE, lineMaterial(THREE, RES, PRU, TU, new THREE.Color(pal.accent), { width }), maxSeg);
    s.mesh.renderOrder = 4; s.mesh.visible = false; scene.add(s.mesh); return s;
  };
  const W_WORK = LOWQ ? 1.1 : 1.5, W_RING = LOWQ ? 1.4 : 1.9;
  const work = KEYS.map(() => mkLines(260, W_WORK)), ring = KEYS.map(() => mkLines(48, W_RING));
  const gY = (x, z) => ground(x, z) + 0.2;
  // polyline of points (arrays of [x, z]) into a set, subdivided to about 1 m so it follows the ground; t runs over the whole drawing (draw-on order)
  let wI = 0, wTot = 1, wAcc = 0;
  function seg(set, ax, az, bx, bz, k) {   // one draped segment, a long one is cut so it stays on the ground
    const n = Math.max(1, Math.min(8, Math.ceil(Math.hypot(bx - ax, bz - az) / 1.2)));
    for (let q = 0; q < n && wI < set.max; q++) {
      const f0 = q / n, f1 = (q + 1) / n, x0 = ax + (bx - ax) * f0, z0 = az + (bz - az) * f0, x1 = ax + (bx - ax) * f1, z1 = az + (bz - az) * f1, l = Math.hypot(x1 - x0, z1 - z0);
      set.set(wI++, x0, gY(x0, z0), z0, x1, gY(x1, z1), z1, wAcc / wTot, (wAcc + l) / wTot, k); wAcc += l;
    }
  }
  const chev = (set, x, z, dx, dz, k) => {   // an arrow head ">" at (x, z) pointing along (dx, dz)
    const nx = -dz, nz = dx;
    seg(set, x - dx * 0.9 + nx * 0.95, z - dz * 0.9 + nz * 0.95, x + dx * 0.55, z + dz * 0.55, k);
    seg(set, x - dx * 0.9 - nx * 0.95, z - dz * 0.9 - nz * 0.95, x + dx * 0.55, z + dz * 0.55, k);
  };
  const pad = (u, v, out) => { out[0] = MA.padX(u, v); out[1] = MA.padZ(u, v); return out; };
  const pa = [0, 0], pb = [0, 0];
  // pass 1 only measures the length (wTot), pass 2 writes with t = distance / length
  function twice(set, fn) { wI = 0; wAcc = 0; wTot = 1e9; fn(set); wTot = Math.max(1, wAcc); wI = 0; wAcc = 0; fn(set); set.commit(wI); }
  function buildDig(set) {
    twice(set, s => {
      const P = MA.CUT; for (let i = 0; i < 4; i++) seg(s, P[i][0], P[i][1], P[(i + 1) % 4][0], P[(i + 1) % 4][1], 1);
      if (LOWQ) return;
      // hatch: diagonal strokes across the pit, clipped to its rectangle (pit frame), a light fill
      const Z = SITE.pit, c = Math.cos(Z.rot), sn = Math.sin(Z.rot), gap = 1.45;
      for (let d = -Z.hx - Z.hz + gap * 0.5; d < Z.hx + Z.hz; d += gap) {
        // line lz = lx - d, inside |lx| <= hx, |lz| <= hz
        const lx0 = Math.max(-Z.hx, d - Z.hz), lx1 = Math.min(Z.hx, d + Z.hz); if (lx1 - lx0 < 0.3) continue;
        const ax = Z.x + lx0 * c + (lx0 - d) * sn, az = Z.z - lx0 * sn + (lx0 - d) * c, bx = Z.x + lx1 * c + (lx1 - d) * sn, bz = Z.z - lx1 * sn + (lx1 - d) * c;
        seg(s, ax, az, bx, bz, 0.45);
      }
    });
  }
  function buildTruck(set, j) {
    const R = MA.LANES[j];
    twice(set, s => {
      for (let i = 0; i + 1 < R.n; i += 1) seg(s, R.x[i], R.z[i], R.x[i + 1], R.z[i + 1], 1);
      // direction ticks every 4 m, a bar across the lane at the tip stop
      const st = LOWQ ? 6 : 4; MA.laneAt(j, 0, pp);
      for (let d = 3; d < R.len - 2; d += st) { MA.laneAt(j, d, pp); chev(s, pp.x, pp.z, Math.cos(pp.yaw), -Math.sin(pp.yaw), 1); }
      MA.laneAt(j, R.len, pp); const dx = Math.cos(pp.yaw), dz = -Math.sin(pp.yaw);
      seg(s, pp.x - dz * 2.6 + dx * 0.4, pp.z + dx * 2.6 + dz * 0.4, pp.x + dz * 2.6 + dx * 0.4, pp.z - dx * 2.6 + dz * 0.4, 1);
    });
  }
  const pp = { x: 0, z: 0, yaw: 0 };
  function buildDozer(set) {
    const L = MA.DOZER_LINE;
    twice(set, s => {
      pad(L.u0, L.v, pa); pad(L.u1, L.v, pb); seg(s, pa[0], pa[1], pb[0], pb[1], 1);
      const dx = Math.cos(SITE.pad.rot), dz = -Math.sin(SITE.pad.rot), st = LOWQ ? 4.5 : 3;
      for (let u = L.u0 + 2; u < L.u1 - 0.5; u += st) { pad(u, L.v, pa); chev(s, pa[0], pa[1], dx, dz, 1); }
      // the blade's width at the start and at the end of the push
      for (const u of [L.u0, L.u1]) { pad(u, L.v - 3.4, pa); pad(u, L.v + 3.4, pb); seg(s, pa[0], pa[1], pb[0], pb[1], 0.55); }
    });
  }
  function buildRoller(set) {
    const L = MA.ROLLER_LANES;
    twice(set, s => {
      const dx = -Math.cos(SITE.pad.rot), dz = Math.sin(SITE.pad.rot);   // forward is west along the pad
      for (let i = 0; i < L.v.length; i++) {
        pad(L.u0, L.v[i], pa); pad(L.u1, L.v[i], pb); seg(s, pa[0], pa[1], pb[0], pb[1], 1);
        for (let u = L.u0 + 1.4; u < L.u1 - 0.6; u += LOWQ ? 3.2 : 2.4) { pad(u, L.v[i], pa); chev(s, pa[0], pa[1], dx, dz, 1); }
        if (i + 1 < L.v.length) { pad(L.u1, L.v[i], pa); pad(L.u1, L.v[i + 1], pb); seg(s, pa[0], pa[1], pb[0], pb[1], 0.55); }   // the step over to the next lane
      }
    });
  }
  const BUILD = [buildDig, s => buildTruck(s, 0), s => buildTruck(s, 1), buildDozer, buildRoller];

  // ------------------------------------------------------------------ machines on the ground (pose from the pure functions)
    function seatXZ(m, x, z, yaw, e, w, kk = 0.8) {   // as sol-crew.js seat(): height from four points, tilt from their slopes
    const fx = Math.cos(yaw), fz = -Math.sin(yaw);
    const gF = ground(x + fx * e, z + fz * e), gB = ground(x - fx * e, z - fz * e), gR = ground(x - fz * w, z + fx * w), gL = ground(x + fz * w, z - fx * w);
    m.root.position.set(x, (gF + gB + gR + gL) / 4 - 0.05, z);
    m.root.rotation.set(-Math.atan((gR - gL) / (2 * w)) * kk, yaw, Math.atan((gF - gB) / (2 * e)) * kk);
  }
  const NU = 13, NW = 7, HB = HAUL.bed;
  const hMax = (a, b) => { const u = a / (NU - 1), w = b / (NW - 1), cu = Math.sin(Math.PI * Math.min(1, u * 1.15)), cw = Math.sin(Math.PI * w); return (HB.rail - HB.floor) * (0.55 + 0.45 * Math.min(1, cw * 2)) + 0.5 * Math.pow(cu * cw, 0.6); };
  const HMX = new Float32Array(NU * NW); for (let b = 0; b < NW; b++) for (let a = 0; a < NU; a++) HMX[b * NU + a] = hMax(a, b);
  let heapsOwned = false;
  function heapWrite(h, frac, drain) {   // the load in the body: its height per grid point, from the load share and how much has slid out of the tail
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
    heapsOwned = false;
  }
  const ARM = { a1: 0, a2: 0, a3: 0, pe: 0 }, tip = { x: 0, y: 0, z: 0 };
  const ANCH = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];   // tag anchors (world), key order
  const idleLife = (k, t) => (on[k] ? 1 - MA.sm(0, 0.04, p) : 1) * Math.sin(t * (0.7 + k * 0.13) + k * 1.9);   // a little life while it waits (never past p 0.04)
  function seat(t) {
    MA.poseAt(M, on, p);
    // excavator: body at its home, arm to the pose
    const X = M.exc, ya = E.yaw, life = idleLife(0, t);
    seatXZ(exc, E.x, E.z, ya, 1.8, 1.8, 0.7);
    const rootY = exc.root.position.y, a = X.a + 0.012 * life, r = X.r, tx = E.x + Math.cos(a) * r, tz = E.z - Math.sin(a) * r, ty = ground(tx, tz) + X.up + 0.05 * life;
    solveArm(r / MS, (ty - rootY) / MS, X.ph + 0.03 * life, ARM);
    exc.setArm(ARM.a1, ARM.a2, ARM.a3, MA.wrap(a - ya)); if (exc.setTracks) exc.setTracks(0, 0);
    tip.x = tx; tip.y = ty; tip.z = tz;
    dig.showLoad(X.load);
    // trucks (as sol-haul.js seat(): tractor at the front axle, trailer at the pin, positions in model m)
    for (let i = 0; i < 2; i++) {
      const T = M.tr[i], m = trucks[i], hx = T.fx - Math.cos(T.yf) * TRK.LF, hz = T.fz + Math.sin(T.yf) * TRK.LF;
      const bxw = hx - Math.cos(T.yr) * TRK.LR, bzw = hz + Math.sin(T.yr) * TRK.LR, W = HAUL.tz * MS;
      const gF = ground(T.fx, T.fz), gH = ground(hx, hz), gB = ground(bxw, bzw);
      const lf = ground(T.fx - Math.sin(T.yf) * W, T.fz - Math.cos(T.yf) * W), rf = ground(T.fx + Math.sin(T.yf) * W, T.fz + Math.cos(T.yf) * W);
      const lb = ground(bxw - Math.sin(T.yr) * W, bzw - Math.cos(T.yr) * W), rb = ground(bxw + Math.sin(T.yr) * W, bzw + Math.cos(T.yr) * W);
      m.tractor.position.set(T.fx / MS, gF / MS, T.fz / MS); m.tractor.rotation.order = 'YXZ'; m.tractor.rotation.set(-Math.atan((rf - lf) / (2 * W)) * 0.8, T.yf, Math.atan((gF - gH) / TRK.LF) * 0.9);
      m.trailer.position.set(hx / MS, gH / MS, hz / MS); m.trailer.rotation.order = 'YXZ'; m.trailer.rotation.set(-Math.atan((rb - lb) / (2 * W)) * 0.8, T.yr, Math.atan((gH - gB) / TRK.LR) * 0.9);
      m.setRoll(T.s / MS, T.s / MS); m.setBed(T.bed);
      const h = haul.trucks[i].heap; if (h) { heapWrite(h, T.load, T.drain); heapsOwned = true; }
      if (m.root.updateMatrixWorld) m.root.updateMatrixWorld(true);
    }
    const D = M.doz; seatXZ(loader, D.x, D.z, D.yaw, 2.4, 1.6); loader.setDrive(D.drive / MS); if (loader.setBlade) loader.setBlade(D.lift + 0.008 * idleLife(3, t), D.tilt);
    const R = M.rol; seatXZ(roller, R.x, R.z, R.yaw, 1.8, 1.0); roller.setDrive(R.drive / MS); if (roller.setSteer) roller.setSteer(R.art);
    // tag anchors: above each machine's cab
    const gE = ground(E.x, E.z); ANCH[0][0] = E.x; ANCH[0][1] = gE + 6.8; ANCH[0][2] = E.z;
    for (let i = 0; i < 2; i++) { const T = M.tr[i]; ANCH[1 + i][0] = T.fx - Math.cos(T.yf) * 0.6; ANCH[1 + i][1] = ground(T.fx, T.fz) + 6.1; ANCH[1 + i][2] = T.fz + Math.sin(T.yf) * 0.6; }
    ANCH[3][0] = D.x; ANCH[3][1] = ground(D.x, D.z) + 5.6; ANCH[3][2] = D.z;
    ANCH[4][0] = R.x; ANCH[4][1] = ground(R.x, R.z) + 5.2; ANCH[4][2] = R.z;
  }

  // shadow boxes (the dots darken in the lee of the machines): the live ones sit where the held world left them, so write these instead
  function shadows() {
    const X = M.exc, a = X.a, ya = E.yaw; void ya;
    setBox(0, E.x - Math.cos(a) * 0.6, E.z + Math.sin(a) * 0.6, a, 3.1, 2.1, 4.3, 0.72);
    const mx = (E.x + tip.x) / 2, mz = (E.z + tip.z) / 2, len = Math.hypot(tip.x - E.x, tip.z - E.z) / 2;
    setBox(1, mx, mz, a, Math.max(0.5, len), 0.45, Math.max(1, tip.y - ground(mx, mz) + 1.5), 0.6);
    const D = M.doz, R = M.rol;
    setBox(2, D.x + Math.cos(D.yaw) * 0.4, D.z - Math.sin(D.yaw) * 0.4, D.yaw, 5.0, 2.6, 5.4, 0.7);
    setBox(3, R.x - Math.cos(R.yaw) * 0.6, R.z + Math.sin(R.yaw) * 0.6, R.yaw, 3.6, 1.6, 4.2, 0.7);
    for (let j = 0; j < 2; j++) {
      const T = M.tr[j], hx = T.fx - Math.cos(T.yf) * TRK.LF, hz = T.fz + Math.sin(T.yf) * TRK.LF, c = Math.cos(T.yr), sn = Math.sin(T.yr), a0 = TRK.R[0], b0 = TRK.LF + TRK.T[1], mid = (a0 + b0) / 2;
      setBox(4 + j, hx + c * mid, hz - sn * mid, T.yr, (b0 - a0) / 2, TRK.R[2], 4.4, 0.7);
    }
  }

  // ------------------------------------------------------------------ screen: tag anchors, machine boxes (tag layout, picking, the page's chip)
  const SCR = KEYS.map(() => ({ x: 0, y: 0, on: false })), BOX = KEYS.map(() => new Float32Array(4)), pt = [0, 0];
  const hud = createAssignHud(host, pal, { phone: phone, prMax: 2 });
  const tagState = { w: 0, t: 0, safeTop: 0.2, safeBottom: 0.3, safeLeft: 0, tags: KEYS.map((k, i) => ({ key: k, a: 0, p: [0, 0], text: '', css: '', dim: 1, on: false, hl: 0, box: BOX[i] })) };
  const TOPH = [5.4, 5.6, 5.6, 5.4, 4.8];   // box heights over the ground (m)
  function grow(k, x, y, z) { if (!project(x, y, z, pt)) return; const b = BOX[k]; b[0] = Math.min(b[0], pt[0]); b[1] = Math.min(b[1], pt[1]); b[2] = Math.max(b[2], pt[0]); b[3] = Math.max(b[3], pt[1]); }
  function growBody(k, bd, h) {
    const c = Math.cos(bd.yaw), s = Math.sin(bd.yaw);
    if (bd.round) return;
    for (let q = 0; q < 8; q++) {
      const lx = ((q & 1) ? 1 : -1) * bd.hx, lz = ((q & 2) ? 1 : -1) * bd.hz, x = bd.x + lx * c + lz * s, z = bd.z - lx * s + lz * c;
      grow(k, x, ground(x, z) + ((q & 4) ? h : 0), z);
    }
  }
  function boxes() {
    MA.bodiesAt(M, B);
    for (let k = 0; k < NK; k++) { const b = BOX[k]; b[0] = b[1] = 1e9; b[2] = b[3] = -1e9; }
    growBody(0, B[0], TOPH[0]); grow(0, tip.x, tip.y, tip.z); grow(0, E.x, ground(E.x, E.z) + 7.4, E.z);
    growBody(1, B[2], TOPH[1]); growBody(1, B[3], TOPH[1] - 0.8); growBody(2, B[4], TOPH[2]); growBody(2, B[5], TOPH[2] - 0.8);
    growBody(3, B[6], TOPH[3]); growBody(4, B[7], TOPH[4]);
  }
  // viewport position of the canvas, refreshed when the page scrolls or resizes (no rect read in screenOf unless one of those happened)
  const rc = { l: 0, t: 0, w: 1, h: 1, dirty: true };
  const dirty = () => { rc.dirty = true; };
  function readRect() { const r = canvas.getBoundingClientRect(); rc.l = r.left; rc.t = r.top; rc.w = r.width || 1; rc.h = r.height || 1; rc.dirty = false; }
  if (hasWin) { addEventListener('scroll', dirty, { passive: true, capture: true }); addEventListener('resize', dirty, { passive: true }); }
  const OUT = { x: 0, y: 0, visible: false };
  let mode2 = false;   // set by update(): Orchestration is the current mode and its view is up
  function screenOf(key) {
    const k = KEYS.indexOf(key), o = OUT; o.visible = false;
    if (k < 0 || !mode2) return o;
    if (rc.dirty) readRect();
    const S = SCR[k]; if (!S.on) return o;
    const vw = typeof innerWidth === 'number' ? innerWidth : 1e9, vh = typeof innerHeight === 'number' ? innerHeight : 1e9;
    o.x = rc.l + S.x * (rc.w / view.w); o.y = rc.t + S.y * (rc.h / view.h);
    o.visible = S.x >= 0 && S.y >= 0 && S.x <= view.w && S.y <= view.h && rc.l < vw && rc.l + rc.w > 0 && rc.t < vh && rc.t + rc.h > 0;
    return o;
  }

  // ------------------------------------------------------------------ pick (desktop, fine pointer): a click on a machine
  const canPick = !!interactive && !phone && hasWin && typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches;
  const pickEv = hasWin && typeof CustomEvent === 'function' ? new CustomEvent('tf:solutions-pick', { detail: { key: '' } }) : null;
  let cursorOn = false, pickable = false;
  function hit(e) {
    if (!pickable) return -1;
    if (rc.dirty) readRect();
    const x = (e.clientX - rc.l) * (view.w / rc.w), y = (e.clientY - rc.t) * (view.h / rc.h); let best = -1, bd = 1e9;
    for (let k = 0; k < NK; k++) {
      const b = BOX[k], pad4 = 6; if (!SCR[k].on) continue;
      if (x >= b[0] - pad4 && x <= b[2] + pad4 && y >= b[1] - pad4 && y <= b[3] + pad4) { const d = (x - SCR[k].x) ** 2 + (y - SCR[k].y) ** 2; if (d < bd) { bd = d; best = k; } }
    }
    return best;
  }
  const setCursor = v => { if (v !== cursorOn) { cursorOn = v; host.style.cursor = v ? 'pointer' : ''; } };
  const onMove = e => { if (e.pointerType === 'touch') return; setCursor(hit(e) >= 0); };
  const onClick = e => { if (e.pointerType === 'touch') return; const k = hit(e); if (k >= 0 && pickEv) { pickEv.detail.key = KEYS[k]; window.dispatchEvent(pickEv); } };
  const onLeave = () => setCursor(false);
  if (canPick) { host.addEventListener('pointermove', onMove, { passive: true }); host.addEventListener('click', onClick); host.addEventListener('pointerleave', onLeave, { passive: true }); }

  // ------------------------------------------------------------------ events from the page
  const rgbTmp = [0, 0, 0];
  function clearAll() {
    for (let k = 0; k < NK; k++) { on[k] = false; label[k] = ''; assignT[k] = -1e9; pingT[k] = -1e9; drawn[k] = false; work[k].mesh.visible = false; ring[k].mesh.visible = false; dimK[k] = dimGoal[k] = 1; }
    p = 0; focus = -1; resetPending = false;
  }
  const idleState = () => { for (let k = 0; k < NK; k++) if (on[k] || drawn[k]) return false; return p === 0 && focus < 0 && !resetPending; };
  const onAssign = e => {
    const d = e && e.detail; if (!d) return;
    if (d.reset) { if (!idleState()) resetPending = true; return; }
    const k = KEYS.indexOf(d.key); if (k < 0) return;
    if (resetPending) { resetPending = false; clearAll(); }   // an assign after a reset that has not been applied yet: apply it first
    if (!parseColor(d.color, rgbTmp)) { rgbTmp[0] = 244; rgbTmp[1] = 228; rgbTmp[2] = 200; }
    rgb[k][0] = rgbTmp[0]; rgb[k][1] = rgbTmp[1]; rgb[k][2] = rgbTmp[2]; css[k] = '#' + hex2(rgbTmp[0]) + hex2(rgbTmp[1]) + hex2(rgbTmp[2]);
    label[k] = typeof d.label === 'string' ? d.label : ''; on[k] = true; assignT[k] = clockT; pingT[k] = clockT;
    work[k].mat.uniforms.uColor.value.set(css[k]); ring[k].mat.uniforms.uColor.value.set(css[k]);
    BUILD[k](work[k]); drawn[k] = true;
    refreshText(k);
  };
  const onRun = e => { const v = e && e.detail ? +e.detail.p : NaN; if (Number.isFinite(v)) p = clamp01(v); };
  const onFocus = e => {
    const key = e && e.detail ? e.detail.key : null, k = key ? KEYS.indexOf(key) : -1;
    focus = k;
    for (let q = 0; q < NK; q++) dimGoal[q] = k < 0 || q === k ? 1 : FOCUS_DIM;
  };
  if (hasWin) { addEventListener('tf:solutions-assign', onAssign); addEventListener('tf:solutions-run', onRun); addEventListener('tf:solutions-focus', onFocus); }

  // tag words: machine names from the section's data-sol-tag-* attributes (set by solutions.js through setNames)
  const names = ['Excavator 01', 'Truck 01', 'Truck 02', 'Dozer 02', 'Roller 03'];
  function refreshText(k) { tagState.tags[k].text = on[k] && label[k] ? names[k] + ' · ' + label[k] : names[k]; tagState.tags[k].css = on[k] ? css[k] : ''; tagState.tags[k].on = on[k]; }

  // ------------------------------------------------------------------ rings (the ping when a machine receives its task)
  const RING_N = 44, ringBase = [7.5, 9.5, 9.5, 8.5, 7];
  function ringFrame(k) {
    const age = clockT - pingT[k], S = ring[k].mat.uniforms;
    if (age < 0 || age > PING_S) { ring[k].mesh.visible = false; return; }
    const f = age / PING_S, rad = ringBase[k] * (0.55 + 0.9 * (1 - (1 - f) * (1 - f))), cx = ANCH[k][0], cz = ANCH[k][2];
    // the ring is centred on the machine's middle (the tag anchor's ground point; trucks: the point between the units)
    let mx = cx, mz = cz;
    if (k === 1 || k === 2) { const T = M.tr[k - 1], hx = T.fx - Math.cos(T.yf) * TRK.LF, hz = T.fz + Math.sin(T.yf) * TRK.LF; mx = (T.fx + hx) / 2 - Math.cos(T.yr) * 1.5; mz = (T.fz + hz) / 2 + Math.sin(T.yr) * 1.5; }
    const set = ring[k];
    for (let i = 0; i < RING_N; i++) {
      const a0 = i / RING_N * Math.PI * 2, a1 = (i + 1) / RING_N * Math.PI * 2, x0 = mx + Math.cos(a0) * rad, z0 = mz + Math.sin(a0) * rad, x1 = mx + Math.cos(a1) * rad, z1 = mz + Math.sin(a1) * rad;
      set.set(i, x0, gY(x0, z0), z0, x1, gY(x1, z1), z1, i / RING_N, (i + 1) / RING_N, 1);
    }
    set.commit(RING_N); set.mesh.visible = true; S.uOpacity.value = Math.pow(1 - f, 1.4) * 0.95 * Math.min(1, lastW * 2 - 0.2);
  }

  // ------------------------------------------------------------------ per frame
  // wE: this mode's weight in the camera flight. The world is held while wE >= 0.5 (update returns true then).
  function update(dt, t, wE, curMode, flying, safeTop, safeBottom, safeLeft) {
    clockT = t; lastW = wE;
    const hold = wE >= 0.5;
    if (hold !== held) { held = hold; if (!hold) { if (heapsOwned) heapRestore(); } }
    if (resetPending && (curMode === 2 || wE < 0.02)) { clearAll(); for (let k = 0; k < NK; k++) refreshText(k); resetPending = false; }
    mode2 = curMode === 2 && wE > 0.5;
    const show = wE > 0.004;
    if (!show) { hud.clear(); for (let k = 0; k < NK; k++) { work[k].mesh.visible = false; ring[k].mesh.visible = false; SCR[k].on = false; } pickable = false; setCursor(false); return held; }
    if (hold) {
      seat(t); shadows();
      const a = clamp01((wE - 0.5) / 0.4);
      for (let k = 0; k < NK; k++) setOp(MODEL[k], a * dimK[k]);
    }
    // dim factors ease toward their goal (about 0.1 s)
    const kd = 1 - Math.exp(-dt * 14);
    for (let k = 0; k < NK; k++) dimK[k] += (dimGoal[k] - dimK[k]) * kd;
    // work lines: draw on over DRAW_S after the assign, dimmed by focus; rings
    for (let k = 0; k < NK; k++) {
      const s = work[k], U = s.mat.uniforms, age = t - assignT[k], vis = on[k] && drawn[k];
      s.mesh.visible = vis;
      if (vis) { U.uReveal.value = 1.08 * MA.sm(0, 1, age / DRAW_S); U.uOpacity.value = Math.min(1, wE * 2 - 0.5) * (focus === k ? 1 : 0.85) * dimK[k]; }
      if (hold && pingT[k] > -1e8) ringFrame(k); else ring[k].mesh.visible = false;
    }
    // tags and screen boxes
    if (hold) boxes();
    const w = clamp01((wE - 0.6) / 0.4);
    for (let k = 0; k < NK; k++) {
      const T = tagState.tags[k], A = ANCH[k], S = SCR[k];
      S.on = hold && project(A[0], A[1], A[2], pt) && (!phone || (pt[0] > 8 && pt[0] < view.w - 8 && pt[1] > 8 && pt[1] < view.h - 8));
      if (S.on) { S.x = pt[0]; S.y = pt[1]; }
      T.a = S.on ? 1 : 0; T.p[0] = S.x; T.p[1] = S.y; T.dim = dimK[k]; T.hl = focus === k ? 1 : 0;
    }
    tagState.w = w; tagState.t = t; tagState.safeTop = safeTop; tagState.safeBottom = safeBottom; tagState.safeLeft = safeLeft;
    pickable = canPick && curMode === 2 && !flying && wE > 0.9;
    if (!pickable) setCursor(false);
    hud.draw(tagState);
    return held;
  }

  // ------------------------------------------------------------------ the shot: what to frame in Orchestration
  // The work envelope: every body's corners (ground and roof) over the whole run with everything assigned, plus the pit and pad corners.
  function envelope(THREEv3, sub) {   // sub: 'all' | 'cut' (excavator, bays, pit, lanes' first third) | 'fill' (tip stops, dozer, roller)
    const pts = [], H = 5.2, bodies = MA.makeBodies(), mm = MA.makeMach(), all = [true, true, true, true, true];
    const addB = (bd, only) => {
      if (bd.round) return; const c = Math.cos(bd.yaw), s = Math.sin(bd.yaw);
      for (let q = 0; q < 4; q++) { const x = bd.x + ((q & 1) ? 1 : -1) * bd.hx * c + ((q & 2) ? 1 : -1) * bd.hz * s, z = bd.z - ((q & 1) ? 1 : -1) * bd.hx * s + ((q & 2) ? 1 : -1) * bd.hz * c;
        if (only && !only(x, z)) continue; const g = hD(x, z); pts.push(new THREEv3(x, g, z), new THREEv3(x, g + H, z)); }
    };
    const midU = (x, z) => ((x - SITE.pad.x) * Math.cos(SITE.pad.rot) - (z - SITE.pad.z) * Math.sin(SITE.pad.rot));
    const only = sub === 'cut' ? (x, z) => midU(x, z) < -16 : sub === 'fill' ? (x, z) => midU(x, z) > -17 : null;
    for (let i = 0; i <= 24; i++) { MA.poseAt(mm, all, i / 24); MA.bodiesAt(mm, bodies); for (let b = 0; b < MA.NBODY; b++) addB(bodies[b], only); }
    if (sub !== 'fill') { for (const [x, z] of MA.CUT) { const g = hD(x, z); pts.push(new THREEv3(x, g, z)); } pts.push(new THREEv3(E.x, hD(E.x, E.z) + 10, E.z)); }
    if (sub !== 'cut') { const P = SITE.pad; for (const [u, v] of [[-14, -5.5], [14, -5.5], [14, 5.5], [-14, 5.5]]) { const x = MA.padX(u, v), z = MA.padZ(u, v), g = hD(x, z); pts.push(new THREEv3(x, g, z)); } void P; }
    return pts;
  }

  return {
    update, screenOf, names, envelope,
    // entering Orchestration: everyone idle, nothing drawn
    enter() { clearAll(); for (let k = 0; k < NK; k++) refreshText(k); },
    // machine names (the section's data-sol-tag-* attributes), key order
    setNames(a) { for (let k = 0; k < NK; k++) if (typeof a[k] === 'string' && a[k]) names[k] = a[k]; for (let k = 0; k < NK; k++) refreshText(k); },
    resizeHud(w, h, dpr) { hud.resize(w, h, dpr); },
    get held() { return held; },
    // QA
    qa: { M, B, on, label, css, rgb, work, ring, SCR, BOX, tagState, dimK, get p() { return p; }, get focus() { return focus; }, get reset() { return resetPending; }, KEYS, boxes, seat, hud, tip, ANCH, OUT, get mode2() { return mode2; }, resetPending: () => resetPending, forceHeld: () => held },
    dispose() {
      if (hasWin) {
        removeEventListener('tf:solutions-assign', onAssign); removeEventListener('tf:solutions-run', onRun); removeEventListener('tf:solutions-focus', onFocus);
        removeEventListener('scroll', dirty, { capture: true }); removeEventListener('resize', dirty);
      }
      if (canPick) { host.removeEventListener('pointermove', onMove); host.removeEventListener('click', onClick); host.removeEventListener('pointerleave', onLeave); host.style.cursor = ''; }
      if (heapsOwned) heapRestore();
      for (const s of work.concat(ring)) { s.geo.dispose(); s.mat.dispose(); }
      hud.dispose();
    },
  };
}
