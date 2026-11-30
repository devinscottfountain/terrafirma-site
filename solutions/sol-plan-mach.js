// sol-plan-mach.js: who does what on the site in the Planning simulation, as pure closed-form functions of the simulation time
// tau (0..9 s), in the style of film/yard.js: no state, no THREE, so scrubbing and jumping are free and node can check them.
// Only xz and the machines' own joints are decided here; heights come from the displayed surface (sol-plan.js seats the models).
// Plan (the target is one flat level): the excavator at its home digs the central ridge and swings west to the truck in the bay. Truck B was loaded
// before and is at the tip stop in the big western valley: it tips first, makes a U-turn and waits south of the bay; truck A is loaded in the bay (two
// buckets on top of a third), drives out west and tips second. The dozer works the top-left hill: one push east into the northern valley, then one
// south toward the western valley. The roller follows on the western valley's fill. Nothing leaves the site boundary (PLAN.b*).
// World m, yaw: forward = (cos yaw, -sin yaw), as everywhere in the scene.
import { SITE } from './sol-terrain.js';
import { haulDims } from './sol-haul.js';
import { HAUL } from './sol-machines.js';

export const MS = 1.4;                       // machine scale (model m -> world), as MSCALE in solutions.js
export const DUR = 9;                        // s: the whole simulation step
export const TRK = haulDims(MS);             // the hauler's units in world m: LF, LR, T = tractor [x0, x1, hz], R = trailer [x0, x1, hz]
export const TIP = HAUL.tip;                 // rad: body fully up
export const FOOT = SITE.FOOT;               // dozer / roller footprints (hx, hz, off), excavator tracks and house
const sm = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---------------------------------------------------------------- roads: front-axle paths as polylines with rounded corners
// Route A: out of the bay, west along z = 0.5 to the tip stop in the big western valley. Route B: from the tip stop (truck B starts there, loaded)
// round a U-turn and back east along z = 7.7 to wait south of the bay.
const E = SITE.E;
export const BAY = { bx: -3.8, bz: 0.5, yaw: Math.PI };    // bed centre of the truck in the bay, heading (west)
const bedBack = (TRK.LF + TRK.LR - TRK.bedC);                // front axle to bed centre
export const STOP = { x: -27.5, z: 0.5 };                    // front axle at the tip stop (tail over the valley)
function route(W, rc) {
  const N = 400, X = new Float32Array(N), Z = new Float32Array(N), S = new Float32Array(N); let n = 0;
  const add = (x, z) => { if (n && Math.hypot(x - X[n - 1], z - Z[n - 1]) < 0.05) return; X[n] = x; Z[n] = z; S[n] = n ? S[n - 1] + Math.hypot(x - X[n - 1], z - Z[n - 1]) : 0; n++; };
  add(W[0][0], W[0][1]);
  for (let i = 1; i < W.length - 1; i++) {
    const p = W[i - 1], q = W[i], r = W[i + 1], d0 = Math.hypot(q[0] - p[0], q[1] - p[1]), d1 = Math.hypot(r[0] - q[0], r[1] - q[1]), k0 = Math.min(rc, d0 * 0.45), k1 = Math.min(rc, d1 * 0.45);
    const a = [q[0] + (p[0] - q[0]) / d0 * k0, q[1] + (p[1] - q[1]) / d0 * k0], b = [q[0] + (r[0] - q[0]) / d1 * k1, q[1] + (r[1] - q[1]) / d1 * k1];
    add(a[0], a[1]); for (let j = 1; j < 12; j++) { const t = j / 12, u = 1 - t; add(u * u * a[0] + 2 * u * t * q[0] + t * t * b[0], u * u * a[1] + 2 * u * t * q[1] + t * t * b[1]); }
    add(b[0], b[1]);
  }
  add(W[W.length - 1][0], W[W.length - 1][1]);
  return { X, Z, S, n, len: S[n - 1] };
}
const F0 = [BAY.bx - bedBack, BAY.bz];
const RA = route([F0, [STOP.x, STOP.z]], 1);
const RB = route([[STOP.x, STOP.z], [STOP.x - 1.2, STOP.z], [STOP.x - 1.8, 7.7], [STOP.x + 8, 7.7], [-9.5, 7.7]], 4);
export const ROUTE_LEN = RA.len, ROUTE_B_LEN = RB.len;
// path point and heading at arc length s (straight extensions beyond both ends); no allocation
function routeAt(R, s, o) {
  const { X, Z, S, n } = R;
  if (s <= 0 || s >= S[n - 1]) { const e = s <= 0 ? 0 : n - 1, f = s <= 0 ? 1 : n - 2, dx = s <= 0 ? X[1] - X[0] : X[n - 1] - X[n - 2], dz = s <= 0 ? Z[1] - Z[0] : Z[n - 1] - Z[n - 2], l = Math.hypot(dx, dz), ex = s <= 0 ? s : s - S[n - 1]; void f; o.x = X[e] + dx / l * ex; o.z = Z[e] + dz / l * ex; o.yaw = Math.atan2(-dz, dx); return o; }
  let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
  const dx = X[hi] - X[lo], dz = Z[hi] - Z[lo], l = S[hi] - S[lo] || 1, k = (s - S[lo]) / l;
  o.x = X[lo] + dx * k; o.z = Z[lo] + dz * k; o.yaw = Math.atan2(-dz, dx); return o;
}
export const PATH_PTS = { n: () => RA.n + RB.n, x: i => (i < RA.n ? RA.X[i] : RB.X[i - RA.n]), z: i => (i < RA.n ? RA.Z[i] : RB.Z[i - RA.n]) };

// ---------------------------------------------------------------- excavator: dig the ridge, swing to the bay, dump, back
export const EXC = { x: E.x, z: E.z, yaw: E.yaw, Tc: 1.15, t0: 0.2, passes: 2 };
const DIG = { x: 4.5, z: -1.0 }, BED = { x: BAY.bx, z: BAY.bz };   // the dig is on the central ridge, the bucket swings west to the bay
const bearing = (x, z) => Math.atan2(-(z - E.z), x - E.x);
const aD = bearing(DIG.x, DIG.z), aB0 = bearing(BED.x, BED.z), aB = aD + wrap(aB0 - aD);
const rD = Math.hypot(DIG.x - E.x, DIG.z - E.z), rB = Math.hypot(BED.x - E.x, BED.z - E.z);
// keyframes over one cycle: phase, bearing, reach (m), tip height over the ground under it (m), bucket angle
const KF = [[0, aD, rD + 0.7, 0.9, -0.8], [0.17, aD, rD - 0.6, -0.5, -1.4], [0.30, aD, rD - 1.3, 1.6, -1.05], [0.58, aB, rB, 5.6, -0.55], [0.68, aB, rB, 5.4, 0.1], [1.0, aD, rD + 0.7, 0.9, -0.8]];
function cycle(ph, o) {
  let i = 0; while (i < KF.length - 2 && ph >= KF[i + 1][0]) i++;
  const A = KF[i], B = KF[i + 1], k = sm(0, 1, (ph - A[0]) / (B[0] - A[0]));
  o.a = A[1] + (B[1] - A[1]) * k; o.r = A[2] + (B[2] - A[2]) * k; o.up = A[3] + (B[3] - A[3]) * k; o.ph = A[4] + (B[4] - A[4]) * k;
}
const skim = { a: 0, r: 0, up: 0, ph: 0 }, cyc = { a: 0, r: 0, up: 0, ph: 0 };
function excAt(tau, o) {
  const pe = EXC.Tc * EXC.passes, tc = tau - EXC.t0;
  if (tc < 0) { cycle(0, o); o.load = 0; return; }
  if (tc < pe) { const ph = (tc / EXC.Tc) % 1; cycle(ph, o); o.load = sm(0.17, 0.30, ph) * (1 - sm(0.62, 0.72, ph)); return; }
  // after the last pass: it trims the pit floor, the bucket skimming along it
  cycle(1, cyc); const w = tau - EXC.t0 - pe;
  skim.a = aD + 0.2 * Math.sin(w * 1.5); skim.r = rD + 0.2 + 0.5 * Math.sin(w * 1.1 + 1); skim.up = -0.12 + 0.12 * Math.sin(w * 3); skim.ph = -1.25;
  const k = sm(0, 0.7, w);
  o.a = cyc.a + (skim.a - cyc.a) * k; o.r = cyc.r + (skim.r - cyc.r) * k; o.up = cyc.up + (skim.up - cyc.up) * k; o.ph = cyc.ph + (skim.ph - cyc.ph) * k; o.load = 0;
}
// the dump times (s): when each bucket opens over the bay truck
export const DUMPS = [EXC.t0 + EXC.Tc * 0.64, EXC.t0 + EXC.Tc * 1.64];

// ---------------------------------------------------------------- trucks, dozer, roller
const tipUp = (a, b, c, d, tau) => TIP * (sm(a, b, tau) - sm(c, d, tau));
const pn = { x: 0, z: 0, yaw: 0 }, pp = { x: 0, z: 0, yaw: 0 }, pb = { x: 0, z: 0, yaw: 0 };
// tractor on its route at s; the trailer follows the same road (pin and bogie are where the road was LF and LF + LR behind)
function truckAt(R, s, T) {
  routeAt(R, s, pn); routeAt(R, s - TRK.LF, pp); routeAt(R, s - TRK.LF - TRK.LR, pb);
  T.s = s; T.fx = pn.x; T.fz = pn.z; T.yf = pn.yaw; T.yr = Math.atan2(-(pp.z - pb.z), pp.x - pb.x);
}
// dozer: two pushes on the top-left hill, east into the northern valley (z = -31), then south toward the western valley (x = -27)
const DZ = { x0: -24.5, z0: -31, x1: -10, z1: -18 };
// roller: works the western valley's fill (x -12 .. -23 at z = -9) once the trucks' and the dozer's material is down
const RO = { z: -9, x0: -12, x1: -22 };
export const makeMach = () => ({ exc: { a: 0, r: 0, up: 0, ph: 0, load: 0 }, tr: [0, 1].map(() => ({ s: 0, fx: 0, fz: 0, yf: 0, yr: 0, bed: 0, load: 0, drain: 0 })),
  doz: { x: 0, z: 0, yaw: 0, lift: 0, tilt: 0, drive: 0 }, rol: { x: 0, z: 0, yaw: 0, drive: 0, art: 0 } });
export function planMachines(tau, M) {
  tau = tau < 0 ? 0 : tau > DUR ? DUR : tau;
  excAt(tau, M.exc);
  // truck A: loaded in the bay by the first two buckets (on top of a third), leaves at 2.5 s, tips at the stop second. Truck B: loaded already at the stop, tips first,
  // then makes the U-turn and waits south of the bay
  const A = M.tr[0], B = M.tr[1];
  truckAt(RA, RA.len * sm(2.5, 6.0, tau), A);
  A.bed = tipUp(6.0, 7.3, 7.9, 8.8, tau); A.drain = sm(7.0, 7.9, tau);
  A.load = 0.34 + 0.33 * sm(DUMPS[0] - 0.1, DUMPS[0] + 0.2, tau) + 0.33 * sm(DUMPS[1] - 0.1, DUMPS[1] + 0.2, tau);
  truckAt(RB, RB.len * sm(1.5, 4.2, tau), B);
  B.bed = tipUp(0.1, 1.1, 1.2, 2.0, tau); B.drain = sm(0.6, 1.4, tau); B.load = 1;
  // dozer: pass 1 east, back, turn, pass 2 south (blade down on the pushes)
  const D = M.doz, push1 = sm(0.8, 1.3, tau) * (1 - sm(3.5, 3.8, tau)), push2 = sm(5.9, 6.3, tau) * (1 - sm(8.2, 8.6, tau));
  const e1 = sm(1.0, 3.6, tau) - sm(3.6, 5.0, tau), e2 = sm(5.8, 8.4, tau), turn = sm(5.0, 5.8, tau);
  D.yaw = -turn * Math.PI / 2;
  D.x = DZ.x0 + (DZ.x1 - DZ.x0) * e1; D.z = DZ.z0 + (DZ.z1 - DZ.z0) * e2;
  D.drive = (DZ.x1 - DZ.x0) * e1 + (DZ.z1 - DZ.z0) * e2; D.lift = 0.16 - 0.175 * Math.max(push1, push2); D.tilt = 0.02 * Math.sin(tau * 0.9) * Math.max(push1, push2);
  // roller (faces west): waits, then west, back east, west again on the fill that has reached grade
  const R = M.rol, hu = RO.x0 - (RO.x0 - RO.x1) * 0.8 * sm(3.0, 5.0, tau) + (RO.x0 - RO.x1) * 0.8 * sm(5.2, 6.8, tau) - (RO.x0 - RO.x1) * 0.9 * sm(7.0, 8.6, tau);
  R.x = hu; R.z = RO.z; R.yaw = Math.PI; R.drive = RO.x0 - hu; R.art = 0;
  return M;
}

// ---------------------------------------------------------------- footprints (for the checks and the HUD): oriented boxes { x, z, yaw, hx, hz } in world m
// body 0 excavator tracks, 1 its house disc (circle: hx = r), 2 truck A tractor, 3 A trailer, 4 B tractor, 5 B trailer, 6 dozer, 7 roller
export const NBODY = 8;
export const makeBodies = () => Array.from({ length: NBODY }, () => ({ x: 0, z: 0, yaw: 0, hx: 0, hz: 0, round: false }));
const set = (b, x, z, yaw, hx, hz, off = 0) => { b.x = x + Math.cos(yaw) * off; b.z = z - Math.sin(yaw) * off; b.yaw = yaw; b.hx = hx; b.hz = hz; };
export function bodiesAt(M, out) {
  const F = FOOT;
  set(out[0], EXC.x, EXC.z, EXC.yaw, F.dig.hx, F.dig.hz); set(out[1], EXC.x, EXC.z, 0, Math.hypot(F.house.hx, F.house.hz), 0); out[1].round = true;   // the house's tail swing disc
  for (let i = 0; i < 2; i++) {
    const T = M.tr[i], hx = T.fx - Math.cos(T.yf) * TRK.LF, hz = T.fz + Math.sin(T.yf) * TRK.LF;
    set(out[2 + i * 2], T.fx, T.fz, T.yf, (TRK.T[1] - TRK.T[0]) / 2, TRK.T[2], (TRK.T[0] + TRK.T[1]) / 2);
    set(out[3 + i * 2], hx, hz, T.yr, (TRK.R[1] - TRK.R[0]) / 2, TRK.R[2], (TRK.R[0] + TRK.R[1]) / 2);
  }
  set(out[6], M.doz.x, M.doz.z, M.doz.yaw, F.haul.hx, F.haul.hz, F.haul.off);
  set(out[7], M.rol.x, M.rol.z, M.rol.yaw, F.grade.hx, F.grade.hz, F.grade.off);
  return out;
}
export { wrap, sm };
