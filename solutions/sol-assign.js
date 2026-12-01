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
const FOCUS_DIM = 0.3, DRAW_S = 0.6, PING_S = 0.8;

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
  const W0 = [0, 0, 0, 0, 0], W1 = [1, 1, 1, 1, 1];   // each machine's window of p (the assign's from / to), default the whole run

  // ------------------------------------------------------------------ work drawings: per machine a translucent fill (grown from the machine outward), a solid outline,
  // moving direction chevrons, and two ping rings; all in the task colour. Lines use the one line program; the fill is one small flat-colour program (warm() compiles it).
  const mkLines = (maxSeg, width) => {
    const s = lineSet(THREE, lineMaterial(THREE, RES, PRU, TU, new THREE.Color(pal.accent), { width }), maxSeg);
    s.mesh.renderOrder = 5; s.mesh.visible = false; scene.add(s.mesh); return s;
  };
  const W_LINE = LOWQ ? 1.8 : 2.4, W_ARROW = LOWQ ? 1.6 : 2.0, W_RING = LOWQ ? 1.6 : 2.2, FILL_A = LOWQ ? 0.2 : 0.26;
  const work = KEYS.map(() => mkLines(240, W_LINE)), arrows = KEYS.map(() => mkLines(160, W_ARROW));
  const ring = KEYS.map(() => mkLines(48, W_RING)), ring2 = KEYS.map(() => mkLines(48, W_RING));
  // the fill: positions + aD (distance from the machine, 0..1, for the grow); preallocated, written when the task lands
  const FILL_V = 400, FILL_I = 6 * 300;
  const mkFill = () => {
    const pos = new Float32Array(FILL_V * 3), ad = new Float32Array(FILL_V), af = new Float32Array(FILL_V), idx = new Uint16Array(FILL_I);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aD', new THREE.BufferAttribute(ad, 1)); geo.setAttribute('aF', new THREE.BufferAttribute(af, 1)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); geo.setDrawRange(0, 0);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(pal.accent) }, uOpacity: { value: 0 }, uGrow: { value: 0 } },
      transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide,
      vertexShader: 'attribute float aD, aF; varying float vD, vF; void main(){ vD = aD; vF = aF; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
      fragmentShader: 'uniform vec3 uColor; uniform float uOpacity, uGrow; varying float vD, vF; void main(){ float a = uOpacity*vF*(1. - smoothstep(uGrow - .1, uGrow, vD)); if (a < .004) discard; gl_FragColor = vec4(uColor, a); }',
    });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.visible = false; scene.add(mesh);
    return { mesh, geo, mat, pos, ad, af, idx, nv: 0, ni: 0, ox: 0, oz: 0 };
  };
  const fill = KEYS.map(mkFill);
  const gY = (x, z) => ground(x, z) + 0.2, gF = (x, z) => ground(x, z) + 0.12;
  // fill writers: begin(f, ox, oz) sets the grow origin; vtx(f, x, z) appends a vertex (draped); quad(f, a, b, c, d) two triangles; end(f) normalises aD and commits
  const fBegin = (f, ox, oz) => { f.nv = 0; f.ni = 0; f.ox = ox; f.oz = oz; };
  const fVtx = (f, x, z) => { const i = f.nv++; f.pos[i * 3] = x; f.pos[i * 3 + 1] = gF(x, z); f.pos[i * 3 + 2] = z; f.ad[i] = Math.hypot(x - f.ox, z - f.oz); f.af[i] = 1; return i; };
  const fQuad = (f, a, b, c, d) => { const o = f.ni; f.idx[o] = a; f.idx[o + 1] = b; f.idx[o + 2] = c; f.idx[o + 3] = a; f.idx[o + 4] = c; f.idx[o + 5] = d; f.ni += 6; };
  const fEnd = (f) => { let m = 1e-3; for (let i = 0; i < f.nv; i++) if (f.ad[i] > m) m = f.ad[i]; for (let i = 0; i < f.nv; i++) f.ad[i] /= m;
    const A = f.geo.attributes; A.position.needsUpdate = true; A.aD.needsUpdate = true; A.aF.needsUpdate = true; f.geo.index.needsUpdate = true; f.geo.setDrawRange(0, f.ni); };
  // a grid over a mapped rectangle: fn(a, b) with a, b in 0..1 writes pa
  const pa = [0, 0], pb = [0, 0], pp = { x: 0, z: 0, yaw: 0 };
  function fGrid(f, fn, na, nb) {
    const base = f.nv;
    for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) { fn(i / na, j / nb, pa); fVtx(f, pa[0], pa[1]); }
    for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const a = base + j * (na + 1) + i; fQuad(f, a, a + 1, a + na + 2, a + na + 1); }
  }
  // line writers (the outline's t runs along its whole length so the draw-on follows it)
  let wI = 0, wTot = 1, wAcc = 0;
  function seg(set, ax, az, bx, bz, k) {   // one draped segment, a long one is cut so it stays on the ground
    const n = Math.max(1, Math.min(8, Math.ceil(Math.hypot(bx - ax, bz - az) / 1.2)));
    for (let q = 0; q < n && wI < set.max; q++) {
      const f0 = q / n, f1 = (q + 1) / n, x0 = ax + (bx - ax) * f0, z0 = az + (bz - az) * f0, x1 = ax + (bx - ax) * f1, z1 = az + (bz - az) * f1, l = Math.hypot(x1 - x0, z1 - z0);
      set.set(wI++, x0, gY(x0, z0), z0, x1, gY(x1, z1), z1, wAcc / wTot, (wAcc + l) / wTot, k); wAcc += l;
    }
  }
  const chev = (set, x, z, dx, dz, sz, k) => {   // an arrow head ">" at (x, z) pointing along (dx, dz), sz m half-width
    const nx = -dz, nz = dx;
    seg(set, x - dx * sz + nx * sz, z - dz * sz + nz * sz, x + dx * sz * 0.6, z + dz * sz * 0.6, k);
    seg(set, x - dx * sz - nx * sz, z - dz * sz - nz * sz, x + dx * sz * 0.6, z + dz * sz * 0.6, k);
  };
  function twice(set, fn) { wI = 0; wAcc = 0; wTot = 1e9; fn(set); wTot = Math.max(1, wAcc); wI = 0; wAcc = 0; fn(set); set.commit(wI); }
  const padPt = (u, v, out) => { out[0] = MA.padX(u, v); out[1] = MA.padZ(u, v); return out; };
  const WZ = { x: [0, 0, 0, 0, 0], z: [0, 0, 0, 0, 0] };   // where the leader from the tag lands: the middle of each work area
  const WPTS = KEYS.map(() => new Float32Array(2 * 24)), WN = [0, 0, 0, 0, 0];   // screen-box points of each area (world x, z), for the shot's envelope and the checks
  const wPts = (k, i, x, z) => { WPTS[k][i * 2] = x; WPTS[k][i * 2 + 1] = z; if (i + 1 > WN[k]) WN[k] = i + 1; };
  // a closed rectangle outline plus its corner ticks
  function rectOutline(s, P) { for (let i = 0; i < 4; i++) seg(s, P[i][0], P[i][1], P[(i + 1) % 4][0], P[(i + 1) % 4][1], 1); }

  function buildDig(k) {
    const Z = SITE.pit, c = Math.cos(Z.rot), sn = Math.sin(Z.rot), hx = Z.hx + MA.DIG_M, hz = Z.hz + MA.DIG_M;
    const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [Z.x + a * hx * c + b * hz * sn, Z.z - a * hx * sn + b * hz * c]);
    const f = fill[k]; fBegin(f, E.x, E.z);
    fGrid(f, (a, b, o) => { const la = (a * 2 - 1) * hx, lb = (b * 2 - 1) * hz; o[0] = Z.x + la * c + lb * sn; o[1] = Z.z - la * sn + lb * c; }, 8, 8); fEnd(f);
    twice(work[k], s => rectOutline(s, P));
    arrowsOff(k);
    WN[k] = 0; for (let i = 0; i < 4; i++) wPts(k, i, P[i][0], P[i][1]);
    WZ.x[k] = Z.x; WZ.z[k] = Z.z;
  }
  const arrowsOff = k => { arrows[k].commit(0); };
  // the roads: truck 1 draws the outbound road (head slot, round the U-turn, east to the edge of the stage), truck 2 the inbound road (from the edge back to the
  // head). Both run on past the visible ground (to u = +36) and fade out there; the camera's envelope only takes them to u = +18.
  const R_U_END = 36, R_U_VIS = 18;
  const sAtOut = u => (MA.RING.UE - MA.RING.UC) + Math.PI * MA.RING.RU + (u - MA.RING.UC);   // s of the outbound lane at u (front axle)
  function buildTruck(k, j) {
    const R = MA.RING, half = MA.ROAD_W / 2, f = fill[k];
    const s0 = j === 0 ? R.S_HEAD - 2 : R.UE - R_U_END, s1 = j === 0 ? sAtOut(R_U_END) : R.S_HEAD + 2, len = s1 - s0, fadeL = 10;
    MA.ringAt(j === 0 ? R.S_HEAD : R.S_TAIL, pp); fBegin(f, pp.x, pp.z);
    const n = Math.max(2, Math.ceil(len / 1.6)), base = f.nv;
    for (let i = 0; i <= n; i++) {
      const d = len * i / n; MA.ringAt(s0 + d, pp); const nx = Math.sin(pp.yaw), nz = Math.cos(pp.yaw);   // left normal of (cos yaw, -sin yaw)
      const a = Math.min(1, (j === 0 ? len - d : d) / fadeL);   // fades out toward the stage edge
      const i0 = fVtx(f, pp.x + nx * half, pp.z + nz * half), i1 = fVtx(f, pp.x - nx * half, pp.z - nz * half); f.af[i0] = f.af[i1] = a;
    }
    for (let i = 0; i < n; i++) { const a = base + i * 2; fQuad(f, a, a + 1, a + 3, a + 2); }
    fEnd(f);
    // the two edges of the road (no end bar: it runs off the stage)
    twice(work[k], s => {
      for (const side of [1, -1]) for (let i = 0; i < n; i++) {
        MA.ringAt(s0 + len * i / n, pp); const x0 = pp.x + Math.sin(pp.yaw) * half * side, z0 = pp.z + Math.cos(pp.yaw) * half * side;
        MA.ringAt(s0 + len * (i + 1) / n, pp); seg(s, x0, z0, pp.x + Math.sin(pp.yaw) * half * side, pp.z + Math.cos(pp.yaw) * half * side, 1);
      }
    });
    // chevrons inside the road, moving along it (the line shader's flow)
    twice(arrows[k], s => { const step = LOWQ ? 5 : 3.6; for (let d = 2.4; d < len - 6; d += step) { MA.ringAt(s0 + d, pp); chev(s, pp.x, pp.z, Math.cos(pp.yaw), -Math.sin(pp.yaw), 0.9, 1); } });
    // the shot's points: the visible part of the road only
    WN[k] = 0; const vs0 = j === 0 ? s0 : R.UE - R_U_VIS, vs1 = j === 0 ? sAtOut(R_U_VIS) : s1;
    for (let i = 0; i <= 11; i++) { MA.ringAt(vs0 + (vs1 - vs0) * i / 11, pp); wPts(k, i, pp.x, pp.z); }
    MA.ringAt(j === 0 ? (vs0 + vs1) / 2 : (vs0 + vs1) / 2, pp); WZ.x[k] = pp.x; WZ.z[k] = pp.z;
  }
  function buildRect(k, A, ox, oz, kind) {   // dozer / roller: a pad-frame rectangle
    const f = fill[k]; fBegin(f, ox, oz);
    fGrid(f, (a, b, o) => padPt(A.u0 + (A.u1 - A.u0) * a, A.v0 + (A.v1 - A.v0) * b, o), 10, 6); fEnd(f);
    twice(work[k], s => {
      const P = [[A.u0, A.v0], [A.u1, A.v0], [A.u1, A.v1], [A.u0, A.v1]].map(([u, v]) => padPt(u, v, [0, 0]));
      rectOutline(s, P);
      if (kind === 'rol') { const L = MA.ROLLER_LANES; for (let i = 0; i < L.v.length; i++) { padPt(L.u0 - 1.6, L.v[i], pa); padPt(L.u1 + 4.6, L.v[i], pb); seg(s, pa[0], pa[1], pb[0], pb[1], 0.7); } }
    });
    const dx = Math.cos(SITE.pad.rot), dz = -Math.sin(SITE.pad.rot);
    twice(arrows[k], s => {
      if (kind === 'doz') { for (let u = A.u0 + 2; u < A.u1 - 1; u += LOWQ ? 4.2 : 3.2) { padPt(u, MA.DOZER_LINE.v, pa); chev(s, pa[0], pa[1], dx, dz, 0.95, 1); } }
      else { const L = MA.ROLLER_LANES; for (let i = 0; i < L.v.length; i++) for (let u = L.u0 - 0.5; u < L.u1 + 4; u += LOWQ ? 3.6 : 2.8) { padPt(u, L.v[i], pa); chev(s, pa[0], pa[1], i & 1 ? dx : -dx, i & 1 ? dz : -dz, 0.7, 1); } }
    });
    WN[k] = 0; wPts(k, 0, padPt(A.u0, A.v0, pa)[0], pa[1]); wPts(k, 1, padPt(A.u1, A.v0, pa)[0], pa[1]); wPts(k, 2, padPt(A.u1, A.v1, pa)[0], pa[1]); wPts(k, 3, padPt(A.u0, A.v1, pa)[0], pa[1]);
    padPt((A.u0 + A.u1) / 2, (A.v0 + A.v1) / 2, pa); WZ.x[k] = pa[0]; WZ.z[k] = pa[1];
  }
  const BUILD = [buildDig, k => buildTruck(k, 0), k => buildTruck(k, 1), k => buildRect(3, MA.AREA.doz, MA.READY.doz[0], MA.READY.doz[1], 'doz'), k => buildRect(4, MA.AREA.rol, MA.READY.rol[0], MA.READY.rol[1], 'rol')];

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
    MA.poseAt(M, on, p, W0, W1);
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
      m.setRoll(T.roll / MS, T.roll / MS); m.setBed(T.bed);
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
  const tagState = { w: 0, t: 0, safeTop: 0.2, safeBottom: 0.3, safeLeft: 0, tags: KEYS.map((k, i) => ({ key: k, a: 0, p: [0, 0], text: '', name: '', label: '', css: '', dim: 1, on: false, hl: 0, box: BOX[i], wp: [0, 0], wa: 0, rect: new Float32Array(4) })) };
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
    // the nearest box centre wins where boxes overlap
    for (let k = 0; k < NK; k++) {
      const b = BOX[k], pad4 = 6; if (!SCR[k].on) continue;
      if (x >= b[0] - pad4 && x <= b[2] + pad4 && y >= b[1] - pad4 && y <= b[3] + pad4) { const d = (x - (b[0] + b[2]) * 0.5) ** 2 + (y - (b[1] + b[3]) * 0.5) ** 2; if (d < bd) { bd = d; best = k; } }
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
    for (let k = 0; k < NK; k++) { on[k] = false; label[k] = ''; assignT[k] = -1e9; pingT[k] = -1e9; drawn[k] = false; W0[k] = 0; W1[k] = 1; work[k].mesh.visible = arrows[k].mesh.visible = fill[k].mesh.visible = ring[k].mesh.visible = ring2[k].mesh.visible = false; dimK[k] = dimGoal[k] = 1; }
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
    work[k].mat.uniforms.uColor.value.set(css[k]); arrows[k].mat.uniforms.uColor.value.set(css[k]); ring[k].mat.uniforms.uColor.value.set(css[k]); ring2[k].mat.uniforms.uColor.value.set(css[k]); fill[k].mat.uniforms.uColor.value.set(css[k]);
    // the machine's window of the schedule (optional fractions of p); a missing or empty window is the whole run
    const f0 = +d.from, f1 = +d.to; W0[k] = Number.isFinite(f0) ? clamp01(f0) : 0; W1[k] = Number.isFinite(f1) ? clamp01(f1) : 1; if (W1[k] - W0[k] < 1e-3) { W0[k] = 0; W1[k] = 1; }
    BUILD[k](k); drawn[k] = true;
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
  function refreshText(k) { const T = tagState.tags[k]; T.name = names[k]; T.label = on[k] ? label[k] : ''; T.text = T.label ? names[k] + ' · ' + T.label : names[k]; T.css = on[k] ? css[k] : ''; T.on = on[k]; }

  // ------------------------------------------------------------------ rings (the ping when a machine receives its task)
  const RING_N = 44, ringBase = [7.5, 9.5, 9.5, 8.5, 7], RING2_DELAY = 0.22;
  function ringFrame(k, set, delay) {   // two rings, the second a little behind the first
    const age = clockT - pingT[k] - delay, S = set.mat.uniforms;
    if (age < 0 || age > PING_S) { set.mesh.visible = false; return; }
    const f = age / PING_S, rad = ringBase[k] * (0.45 + 1.0 * (1 - (1 - f) * (1 - f))), cx = ANCH[k][0], cz = ANCH[k][2];
    // the ring is centred on the machine's middle (the tag anchor's ground point; trucks: the point between the units)
    let mx = cx, mz = cz;
    if (k === 1 || k === 2) { const T = M.tr[k - 1], hx = T.fx - Math.cos(T.yf) * TRK.LF, hz = T.fz + Math.sin(T.yf) * TRK.LF; mx = (T.fx + hx) / 2 - Math.cos(T.yr) * 1.5; mz = (T.fz + hz) / 2 + Math.sin(T.yr) * 1.5; }
    for (let i = 0; i < RING_N; i++) {
      const a0 = i / RING_N * Math.PI * 2, a1 = (i + 1) / RING_N * Math.PI * 2, x0 = mx + Math.cos(a0) * rad, z0 = mz + Math.sin(a0) * rad, x1 = mx + Math.cos(a1) * rad, z1 = mz + Math.sin(a1) * rad;
      set.set(i, x0, gY(x0, z0), z0, x1, gY(x1, z1), z1, i / RING_N, (i + 1) / RING_N, 1);
    }
    set.commit(RING_N); set.mesh.visible = true; S.uOpacity.value = Math.pow(1 - f, 1.2) * 1.0 * Math.min(1, lastW * 2 - 0.2);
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
    if (!show) { hud.clear(); for (let k = 0; k < NK; k++) { work[k].mesh.visible = arrows[k].mesh.visible = fill[k].mesh.visible = ring[k].mesh.visible = ring2[k].mesh.visible = false; SCR[k].on = false; } pickable = false; setCursor(false); return held; }
    if (hold) {
      seat(t); shadows();
      const a = clamp01((wE - 0.5) / 0.4);
      for (let k = 0; k < NK; k++) setOp(MODEL[k], a * dimK[k]);
    }
    // dim factors ease toward their goal (about 0.1 s)
    const kd = 1 - Math.exp(-dt * 14);
    for (let k = 0; k < NK; k++) dimK[k] += (dimGoal[k] - dimK[k]) * kd;
    // the work: the fill grows out from the machine and the outline draws on over DRAW_S after the assign, dimmed by focus; the chevrons flow; two rings
    const vis0 = Math.min(1, wE * 2 - 0.5);
    for (let k = 0; k < NK; k++) {
      const U = work[k].mat.uniforms, age = t - assignT[k], vis = on[k] && drawn[k], e = MA.sm(0, 1, age / DRAW_S), dk = (focus === k ? 1 : 0.85) * dimK[k] * vis0;
      work[k].mesh.visible = arrows[k].mesh.visible = fill[k].mesh.visible = vis;
      if (vis) {
        U.uReveal.value = 1.08 * e; U.uOpacity.value = dk;
        const A = arrows[k].mat.uniforms; A.uReveal.value = 1.08 * MA.sm(0.25, 1, age / (DRAW_S * 1.6)); A.uOpacity.value = dk * 0.95;
        const F = fill[k].mat.uniforms; F.uGrow.value = 1.12 * e; F.uOpacity.value = FILL_A * dk * (focus === k ? 1.35 : 1);
      }
      if (hold && pingT[k] > -1e8) { ringFrame(k, ring[k], 0); ringFrame(k, ring2[k], RING2_DELAY); } else ring[k].mesh.visible = ring2[k].mesh.visible = false;
    }
    // tags and screen boxes
    if (hold) boxes();
    const w = clamp01((wE - 0.6) / 0.4);
    for (let k = 0; k < NK; k++) {
      const T = tagState.tags[k], A = ANCH[k], S = SCR[k];
      const mg = phone ? 8 : 0;   // the anchor must be on the canvas: a truck that has driven off the stage loses its tag, its leader and screenOf
      S.on = hold && project(A[0], A[1], A[2], pt) && pt[0] > mg && pt[0] < view.w - mg && pt[1] > mg && pt[1] < view.h - mg;
      if (S.on) { S.x = pt[0]; S.y = pt[1]; }
      T.a = S.on ? 1 : 0; T.p[0] = S.x; T.p[1] = S.y; T.dim = dimK[k]; T.hl = focus === k ? 1 : 0;
      // the leader's far end: the middle of the work area, once the task has landed
      T.wa = on[k] && drawn[k] && project(WZ.x[k], ground(WZ.x[k], WZ.z[k]) + 0.2, WZ.z[k], pt) ? 1 : 0; if (T.wa) { T.wp[0] = pt[0]; T.wp[1] = pt[1]; }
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
    const midU0 = (x, z) => ((x - SITE.pad.x) * Math.cos(SITE.pad.rot) - (z - SITE.pad.z) * Math.sin(SITE.pad.rot));
    const addB = (bd, only, trk) => {
      if (bd.round) return; const c = Math.cos(bd.yaw), s = Math.sin(bd.yaw);
      for (let q = 0; q < 4; q++) { const x = bd.x + ((q & 1) ? 1 : -1) * bd.hx * c + ((q & 2) ? 1 : -1) * bd.hz * s, z = bd.z - ((q & 1) ? 1 : -1) * bd.hx * s + ((q & 2) ? 1 : -1) * bd.hz * c;
        if (only && !only(x, z)) continue; if (trk && midU0(x, z) > 21) continue; const g = hD(x, z); pts.push(new THREEv3(x, g, z), new THREEv3(x, g + H, z)); }
    };
    const midU = (x, z) => ((x - SITE.pad.x) * Math.cos(SITE.pad.rot) - (z - SITE.pad.z) * Math.sin(SITE.pad.rot));
    const only = sub === 'cut' ? (x, z) => midU(x, z) < -16 : sub === 'fill' ? (x, z) => midU(x, z) > -17 : null;
    for (let i = 0; i <= 24; i++) { MA.poseAt(mm, all, i / 24); MA.bodiesAt(mm, bodies); for (let b = 0; b < MA.NBODY; b++) addB(bodies[b], only, b >= 2 && b <= 5); }
    // the work areas: the grown pit, the two roads, the dozer's and the roller's rectangles
    const lp = { x: 0, z: 0, yaw: 0 }, gp = (x, z, h = 0) => pts.push(new THREEv3(x, hD(x, z) + h, z));
    if (sub !== 'fill') {
      const Z = SITE.pit, c = Math.cos(Z.rot), sn = Math.sin(Z.rot), hx = Z.hx + MA.DIG_M, hz = Z.hz + MA.DIG_M;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) gp(Z.x + a * hx * c + b * hz * sn, Z.z - a * hx * sn + b * hz * c);
      gp(E.x, E.z, 10);
    }
    { const R = MA.RING; for (let i = 0; i <= 14; i++) { MA.ringAt(R.S_HEAD - 2 + (sAtOut(18) - R.S_HEAD + 2) * i / 14, lp); gp(lp.x, lp.z); } for (let i = 0; i <= 8; i++) { MA.ringAt(R.UE - 18 + (R.S_HEAD + 2 - (R.UE - 18)) * i / 8, lp); gp(lp.x, lp.z); } }
    if (sub !== 'cut') for (const A of [MA.AREA.doz, MA.AREA.rol]) for (const [u, v] of [[A.u0, A.v0], [A.u1, A.v0], [A.u1, A.v1], [A.u0, A.v1]]) gp(MA.padX(u, v), MA.padZ(u, v));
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
    qa: { fill, arrows, ring2, WZ, WPTS, WN, W0, W1, PING_S, workBox: k => { const o = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < WN[k]; i++) { const x = WPTS[k][i * 2], z = WPTS[k][i * 2 + 1]; if (project(x, ground(x, z) + 0.2, z, pt)) { o[0] = Math.min(o[0], pt[0]); o[1] = Math.min(o[1], pt[1]); o[2] = Math.max(o[2], pt[0]); o[3] = Math.max(o[3], pt[1]); } } return o; }, M, B, on, label, css, rgb, work, ring, SCR, BOX, tagState, dimK, get p() { return p; }, get focus() { return focus; }, get reset() { return resetPending; }, KEYS, boxes, seat, hud, tip, ANCH, OUT, get mode2() { return mode2; }, resetPending: () => resetPending, forceHeld: () => held },
    dispose() {
      if (hasWin) {
        removeEventListener('tf:solutions-assign', onAssign); removeEventListener('tf:solutions-run', onRun); removeEventListener('tf:solutions-focus', onFocus);
        removeEventListener('scroll', dirty, { capture: true }); removeEventListener('resize', dirty);
      }
      if (canPick) { host.removeEventListener('pointermove', onMove); host.removeEventListener('click', onClick); host.removeEventListener('pointerleave', onLeave); host.style.cursor = ''; }
      if (heapsOwned) heapRestore();
      for (const s of work.concat(arrows, ring, ring2, fill)) { s.geo.dispose(); s.mat.dispose(); }
      hud.dispose();
    },
  };
}
