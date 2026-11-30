// sol-plan-mach.js: who does what on the site in the Planning simulation, as pure closed-form functions of the simulation time
// tau (0..9 s), in the style of film/yard.js: no state, no THREE, so scrubbing and jumping are free and node can check them.
// Only xz and the machines' own joints are decided here; heights come from the displayed surface (sol-plan.js seats the models).
// Plan: the excavator at its home E digs the main cut (the pit) and swings left to the truck in the bay. Truck B was loaded before
// and is already on the haul road: it tips first on the main fill (the pad); truck A is loaded in the bay (two buckets on top of a
// third) and tips second. Both go in on the pad's north lane, tip with the tail toward the west end, and B drives on to park at the
// east end. The dozer works the middle lane of the pad's west half (spreading), the roller the south lane of its east half. Lanes
// keep the machines side by side with clear air, and nothing leaves the site boundary (PLAN.b*).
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

// ---------------------------------------------------------------- pad frame: u along the long axis (east-north-east), v across (south-east)
const PAD = SITE.pad, pc = Math.cos(PAD.rot), ps = Math.sin(PAD.rot);
export const padX = (u, v) => PAD.x + u * pc + v * ps;
export const padZ = (u, v) => PAD.z - u * ps + v * pc;
const LANE_T = -6.2, LANE_D = 0.4, LANE_R = 3.2;           // trucks (north lane, on the soft edge), dozer (middle), roller (south)
const TAIL_U = -10, PARK_U = 17.0;                          // truck tips with its tail at u = TAIL_U; B parks with its front axle at u = PARK_U

// ---------------------------------------------------------------- the haul road: the front axle's path, bay -> lane entry -> tip stop -> park
const E = SITE.E;
export const BAY = { bx: -0.5, bz: -2.8, yaw: 0.88 };      // bed centre of the truck in the bay (3 m behind its hitch), heading
const bedBack = (TRK.LF + TRK.LR - TRK.bedC);                // front axle to bed centre
const F0 = [BAY.bx + Math.cos(BAY.yaw) * bedBack, BAY.bz - Math.sin(BAY.yaw) * bedBack];
const L0 = [padX(-14, LANE_T), padZ(-14, LANE_T)];
const NS = 120, RX = new Float32Array(NS + 2), RZ = new Float32Array(NS + 2), RS = new Float32Array(NS + 2);
let RN = 0;
{ // Bezier from the bay to the lane entry (tangents along the headings), sampled; the lane after it is straight
  const d = Math.hypot(L0[0] - F0[0], L0[1] - F0[1]), k = d * 0.4, hx0 = Math.cos(BAY.yaw), hz0 = -Math.sin(BAY.yaw), hx1 = pc, hz1 = -ps;
  const X = [F0[0], F0[0] + hx0 * k, L0[0] - hx1 * k, L0[0]], Z = [F0[1], F0[1] + hz0 * k, L0[1] - hz1 * k, L0[1]];
  for (let i = 0; i <= NS; i++) {
    const t = i / NS, a = (1 - t) ** 3, b = 3 * t * (1 - t) ** 2, c = 3 * t * t * (1 - t), e = t ** 3;
    RX[i] = a * X[0] + b * X[1] + c * X[2] + e * X[3]; RZ[i] = a * Z[0] + b * Z[1] + c * Z[2] + e * Z[3];
    RS[i] = i ? RS[i - 1] + Math.hypot(RX[i] - RX[i - 1], RZ[i] - RZ[i - 1]) : 0;
  }
  RN = NS + 1;
  // the lane: straight to the park stop (the pad's north lane), one more point
  const ex = padX(PARK_U + 6, LANE_T), ez = padZ(PARK_U + 6, LANE_T);
  RX[RN] = ex; RZ[RN] = ez; RS[RN] = RS[RN - 1] + Math.hypot(ex - RX[RN - 1], ez - RZ[RN - 1]); RN++;
}
export const ROUTE_LEN = RS[RN - 1];
const S_LANE = RS[NS];                                       // arc length at the lane entry
// the front axle stop for the tip: the tail (trailer back end) at u = TAIL_U; the tail is |R0| + LF behind the front axle
const TAIL_BEHIND = TRK.LF - TRK.R[0];                       // m from the front axle to the trailer's back end (R[0] < 0)
export const S_TIPSTOP = S_LANE + (TAIL_U + TAIL_BEHIND + 14);
export const S_PARK = S_LANE + (PARK_U + 14);
const S_A0 = 0, S_B0 = S_LANE + 6;
// path point and heading at arc length s (straight extensions beyond both ends); no allocation
export function routeAt(s, o) {
  if (s <= 0) { const dx = RX[1] - RX[0], dz = RZ[1] - RZ[0], l = Math.hypot(dx, dz); o.x = RX[0] + dx / l * s; o.z = RZ[0] + dz / l * s; o.yaw = Math.atan2(-dz, dx); return o; }
  if (s >= RS[RN - 1]) { const dx = RX[RN - 1] - RX[RN - 2], dz = RZ[RN - 1] - RZ[RN - 2], l = Math.hypot(dx, dz); o.x = RX[RN - 1] + dx / l * (s - RS[RN - 1]); o.z = RZ[RN - 1] + dz / l * (s - RS[RN - 1]); o.yaw = Math.atan2(-dz, dx); return o; }
  let lo = 0, hi = RN - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (RS[m] <= s) lo = m; else hi = m; }
  const dx = RX[hi] - RX[lo], dz = RZ[hi] - RZ[lo], l = RS[hi] - RS[lo] || 1, k = (s - RS[lo]) / l;
  o.x = RX[lo] + dx * k; o.z = RZ[lo] + dz * k; o.yaw = Math.atan2(-dz, dx); return o;
}

// ---------------------------------------------------------------- excavator: dig in the pit, swing to the bay, dump, back
export const EXC = { x: E.x, z: E.z, yaw: E.yaw, Tc: 1.15, t0: 0.2, passes: 2 };
const DIG = { x: -5.6, z: 6.2 }, BED = { x: BAY.bx, z: BAY.bz };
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
// tractor on the path at s; the trailer follows the same road (pin and bogie are where the road was LF and LF + LR behind)
function truckAt(s, T) {
  routeAt(s, pn); routeAt(s - TRK.LF, pp); routeAt(s - TRK.LF - TRK.LR, pb);
  T.s = s; T.fx = pn.x; T.fz = pn.z; T.yf = pn.yaw; T.yr = Math.atan2(-(pp.z - pb.z), pp.x - pb.x);
}
export const makeMach = () => ({ exc: { a: 0, r: 0, up: 0, ph: 0, load: 0 }, tr: [0, 1].map(() => ({ s: 0, fx: 0, fz: 0, yf: 0, yr: 0, bed: 0, load: 0, drain: 0 })),
  doz: { x: 0, z: 0, yaw: 0, lift: 0, tilt: 0, drive: 0 }, rol: { x: 0, z: 0, yaw: 0, drive: 0, art: 0 } });
export function planMachines(tau, M) {
  tau = tau < 0 ? 0 : tau > DUR ? DUR : tau;
  excAt(tau, M.exc);
  // truck A (index 0): loaded in the bay, leaves at 2.5 s, tips second. Truck B (index 1): loaded already, on the road, tips first, parks
  const A = M.tr[0], B = M.tr[1];
  truckAt(S_A0 + (S_TIPSTOP - S_A0) * sm(2.5, 6.1, tau), A);
  A.bed = tipUp(6.1, 7.4, 8.0, 8.9, tau); A.drain = sm(7.2, 8.0, tau);
  A.load = 0.34 + 0.33 * sm(DUMPS[0] - 0.1, DUMPS[0] + 0.2, tau) + 0.33 * sm(DUMPS[1] - 0.1, DUMPS[1] + 0.2, tau);
  truckAt(S_B0 + (S_TIPSTOP - S_B0) * sm(0.3, 1.7, tau) + (S_PARK - S_TIPSTOP) * sm(3.8, 5.4, tau), B);
  B.bed = tipUp(1.7, 3.0, 3.2, 3.8, tau); B.drain = sm(2.5, 3.3, tau); B.load = 1;
  // dozer: pushes east along its lane twice (blade down), backs between, then holds with the blade up
  const D = M.doz, u0 = -9, u1 = -2, u2 = 0;
  const du = (u1 - u0) * sm(1.0, 3.4, tau) - (u1 - u0) * sm(3.4, 5.0, tau) + (u2 - u0) * sm(5.0, 7.4, tau);
  const push = sm(0.8, 1.3, tau) * (1 - sm(3.3, 3.6, tau)) + sm(4.9, 5.3, tau) * (1 - sm(7.3, 7.7, tau));
  D.x = padX(u0 + du, LANE_D); D.z = padZ(u0 + du, LANE_D); D.yaw = PAD.rot; D.drive = u0 + du; D.lift = 0.16 - 0.175 * push; D.tilt = 0.02 * Math.sin(tau * 0.9) * push;
  // roller: faces west; works the east half of the south lane: west, back east, west
  const R = M.rol, hu = 13 - 2.6 * sm(3.0, 5.0, tau) + 2.6 * sm(5.2, 6.8, tau) - 2.1 * sm(7.0, 8.6, tau);
  R.x = padX(hu, LANE_R); R.z = padZ(hu, LANE_R); R.yaw = PAD.rot + Math.PI; R.drive = 13 - hu; R.art = 0;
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
export const PATH_PTS = { n: () => RN, x: i => RX[i], z: i => RZ[i] };
export { wrap, sm };
