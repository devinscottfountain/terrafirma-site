// sol-assign-mach.js: Orchestration (scene mode 2), the machines and their work as pure closed-form functions of the schedule progress p
// (0..1), in the style of sol-plan-mach.js and film/yard.js: no state, no THREE, so a jump to any p needs no history and node can check them.
// Five machines stand ready (the idle pose is the pose at p 0 with nothing assigned). An assigned machine works ITS assignment:
//   dig      the excavator digs the pit (the cut zone) pass by pass and loads truck 1 (3 buckets), then truck 2, then trims the floor
//   truck1/2 each leaves its bay when loaded, drives its lane to the fill, tips, and backs home again (one shared lane, two offset lines)
//   dozer    shuttles its push line on the pad's south half (blade down going, up coming back)
//   roller   works three parallel lanes on the east of the pad (forward, then back stepping over to the next lane)
// An unassigned machine keeps its p = 0 pose. Time inside the run is TSIM sim seconds, mapped from p by a trapezoid (so a machine eases
// in and out at p near 0 and 1). World m; yaw: forward = (cos yaw, -sin yaw), as everywhere in the scene.
import { SITE, rectPoly } from './sol-terrain.js';
import { haulDims } from './sol-haul.js';
import { HAUL } from './sol-machines.js';

export const KEYS = ['dig', 'truck1', 'truck2', 'dozer', 'roller'];
export const MS = 1.4;                       // machine scale (model m -> world), as MSCALE in solutions.js
export const TRK = haulDims(MS);             // the hauler's units in world m
export const TIP = HAUL.tip;                 // rad: body fully up
export const FOOT = SITE.FOOT;
export const TSIM = 9;                       // sim seconds in one run (p 0..1)
const sm = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export { sm, wrap };

// run time from p: speed ramps up over the first 8 % and down over the last 8 % (a trapezoid), so every machine eases in and out
const RAMP = 0.08;
export function simT(p) {
  p = clamp(p, 0, 1); const v = 1 / (1 - RAMP);
  if (p < RAMP) return TSIM * v * p * p / (2 * RAMP);
  if (p > 1 - RAMP) { const r = 1 - p; return TSIM * (1 - v * r * r / (2 * RAMP)); }
  return TSIM * v * (p - RAMP / 2);
}

// ---------------------------------------------------------------- frames
const PAD = SITE.pad, pc = Math.cos(PAD.rot), ps = Math.sin(PAD.rot), E = SITE.E;
export const padX = (u, v) => PAD.x + u * pc + v * ps;      // pad frame: u along the long axis (east-north-east), v across (toward the dig)
export const padZ = (u, v) => PAD.z - u * ps + v * pc;
const fwd = y => [Math.cos(y), -Math.sin(y)];

// ---------------------------------------------------------------- ready poses and the work layout (the numbers to tune)
const HT = 0.75;                                              // trucks' heading at the bays: away from the excavator, toward the pad
const BAY_R = 8.3, BAY_D = 4.2;                               // bed centres this far from E along HT, and +-BAY_D across it (8.4 m between the trucks)
const bedBack = TRK.LF + TRK.LR - TRK.bedC;                   // front axle to bed centre
const Q = [E.x + Math.cos(HT) * BAY_R, E.z - Math.sin(HT) * BAY_R], PERP = [Math.sin(HT), Math.cos(HT)];
const BED = [[Q[0] + PERP[0] * BAY_D, Q[1] + PERP[1] * BAY_D], [Q[0] - PERP[0] * BAY_D, Q[1] - PERP[1] * BAY_D]];   // truck 1 (outer bay), truck 2 (inner bay)
export const BAYS = BED;
const LANE_V = [7.0, 3.2], TAIL_U = [-8, -24.5];                // lane lines across the pad (truck 1 outer), and where each tail stops (truck 1 deeper, truck 2 behind it)
const TAIL_BEHIND = TRK.LF - TRK.R[0];                        // front axle to the trailer's back end
const ENTRY_U = -19;                                          // where each lane joins the pad's axis direction
const DOZ = { v: -3.4, u0: -10, u1: 1, t0: 0.2, push: 2.0, back: 1.5, BL: 3.76 * MS };
const ROL = { v: [-3.0, 0, 3.0], uE: 14.0, uW: 9.6, t0: 2.6, fwd: 1.5, rev: 1.7 };

// ---------------------------------------------------------------- truck lanes: the front axle's path, bay -> lane entry -> tip stop (sampled)
const NS = 48;
function makeLane(j) {
  const f0 = fwd(HT), F0 = [BED[j][0] + f0[0] * bedBack, BED[j][1] + f0[1] * bedBack];
  const L0 = [padX(ENTRY_U, LANE_V[j]), padZ(ENTRY_U, LANE_V[j])];
  const Sx = padX(TAIL_U[j] + TAIL_BEHIND, LANE_V[j]), Sz = padZ(TAIL_U[j] + TAIL_BEHIND, LANE_V[j]);
  const d = Math.hypot(L0[0] - F0[0], L0[1] - F0[1]), k = d * 0.45, h1 = fwd(PAD.rot);
  const X = [F0[0], F0[0] + f0[0] * k, L0[0] - h1[0] * k, L0[0]], Z = [F0[1], F0[1] + f0[1] * k, L0[1] - h1[1] * k, L0[1]];
  const px = [], pz = [], ps_ = [];
  for (let i = 0; i <= NS; i++) {
    const t = i / NS, a = (1 - t) ** 3, b = 3 * t * (1 - t) ** 2, c = 3 * t * t * (1 - t), e = t ** 3;
    px.push(a * X[0] + b * X[1] + c * X[2] + e * X[3]); pz.push(a * Z[0] + b * Z[1] + c * Z[2] + e * Z[3]);
  }
  const nS = Math.max(2, Math.ceil(Math.hypot(Sx - L0[0], Sz - L0[1]) / 1));   // the straight to the tip stop, about 1 m apart
  for (let i = 1; i <= nS; i++) { px.push(L0[0] + (Sx - L0[0]) * i / nS); pz.push(L0[1] + (Sz - L0[1]) * i / nS); }
  for (let i = 0; i < px.length; i++) ps_.push(i ? ps_[i - 1] + Math.hypot(px[i] - px[i - 1], pz[i] - pz[i - 1]) : 0);
  return { x: px, z: pz, s: ps_, n: px.length, len: ps_[ps_.length - 1] };
}
const LANE = [makeLane(0), makeLane(1)];
export const LANES = LANE;
// path point and heading at arc length s (straight extensions past both ends); no allocation
export function laneAt(j, s, o) {
  const R = LANE[j], n = R.n;
  if (s <= 0) { const dx = R.x[1] - R.x[0], dz = R.z[1] - R.z[0], l = Math.hypot(dx, dz); o.x = R.x[0] + dx / l * s; o.z = R.z[0] + dz / l * s; o.yaw = Math.atan2(-dz, dx); return o; }
  if (s >= R.len) { const dx = R.x[n - 1] - R.x[n - 2], dz = R.z[n - 1] - R.z[n - 2], l = Math.hypot(dx, dz); o.x = R.x[n - 1] + dx / l * (s - R.len); o.z = R.z[n - 1] + dz / l * (s - R.len); o.yaw = Math.atan2(-dz, dx); return o; }
  let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R.s[m] <= s) lo = m; else hi = m; }
  const dx = R.x[hi] - R.x[lo], dz = R.z[hi] - R.z[lo], l = R.s[hi] - R.s[lo] || 1, k = (s - R.s[lo]) / l;
  o.x = R.x[lo] + dx * k; o.z = R.z[lo] + dz * k; o.yaw = Math.atan2(-dz, dx); return o;
}
const pn = { x: 0, z: 0, yaw: 0 }, pp = { x: 0, z: 0, yaw: 0 }, pb = { x: 0, z: 0, yaw: 0 };
// tractor on the lane at s; the trailer follows the same road (pin and bogie are where the road was LF and LF + LR behind)
function truckAt(j, s, T) {
  laneAt(j, s, pn); laneAt(j, s - TRK.LF, pp); laneAt(j, s - TRK.LF - TRK.LR, pb);
  T.s = s; T.fx = pn.x; T.fz = pn.z; T.yf = pn.yaw; T.yr = Math.atan2(-(pp.z - pb.z), pp.x - pb.x);
}

// ---------------------------------------------------------------- excavator: dig in the pit, swing to the truck in its bay, dump, back
const DIGP = { x: -5.6, z: 6.2 };
const bearing = (x, z) => Math.atan2(-(z - E.z), x - E.x);
const aD = bearing(DIGP.x, DIGP.z), rD = Math.hypot(DIGP.x - E.x, DIGP.z - E.z);
const aB = [0, 1].map(j => aD + wrap(bearing(BED[j][0], BED[j][1]) - aD)), rB = [0, 1].map(j => Math.hypot(BED[j][0] - E.x, BED[j][1] - E.z));
const TC = 0.5, NPASS = 3, PASS0 = 0.15;                     // s per bucket, buckets per truck, first bucket
// keyframes over one cycle: phase, bearing (0 = the pit, 1 = the truck), reach, tip height over the ground under it (m), bucket angle
const KF = [[0, 0, 0.7, 0.9, -0.8], [0.17, 0, -0.6, -0.5, -1.4], [0.30, 0, -1.3, 1.6, -1.05], [0.58, 1, 0, 5.6, -0.55], [0.68, 1, 0, 5.4, 0.1], [1.0, 0, 0.7, 0.9, -0.8]];
function cycle(ph, j, o) {
  let i = 0; while (i < KF.length - 2 && ph >= KF[i + 1][0]) i++;
  const A = KF[i], B = KF[i + 1], k = sm(0, 1, (ph - A[0]) / (B[0] - A[0]));
  const wa = A[1] + (B[1] - A[1]) * k, ra = (A[1] ? rB[j] : rD) + A[2], rb = (B[1] ? rB[j] : rD) + B[2];
  o.a = aD + (aB[j] - aD) * wa; o.r = ra + (rb - ra) * k; o.up = A[3] + (B[3] - A[3]) * k; o.ph = A[4] + (B[4] - A[4]) * k;
}
const cyc = { a: 0, r: 0, up: 0, ph: 0 };
const N_ALL = NPASS * 2, T_END_PASS = PASS0 + TC * N_ALL;
export const dumpT = k => PASS0 + TC * (k + 0.64);          // when bucket k opens over its truck
function excAt(T, on, o) {
  const tc = on ? T - PASS0 : -1;
  if (tc < 0) { cycle(0, 0, o); o.load = 0; return; }
  if (tc < TC * N_ALL) { const k = Math.floor(tc / TC), ph = tc / TC - k; cycle(ph, k < NPASS ? 0 : 1, o); o.load = sm(0.17, 0.30, ph) * (1 - sm(0.62, 0.72, ph)); return; }
  cycle(1, 1, cyc); const w = T - T_END_PASS;   // trims the pit floor, the bucket skimming along it
  const sa = aD + 0.2 * Math.sin(w * 1.5), sr = rD + 0.2 + 0.5 * Math.sin(w * 1.1 + 1), su = -0.12 + 0.12 * Math.sin(w * 3), k = sm(0, 0.7, w);
  o.a = cyc.a + (sa - cyc.a) * k; o.r = cyc.r + (sr - cyc.r) * k; o.up = cyc.up + (su - cyc.up) * k; o.ph = cyc.ph + (-1.25 - cyc.ph) * k; o.load = 0;
}

// ---------------------------------------------------------------- trucks: load, drive out, tip, back home
// per truck: leaves when its three buckets are in; the drive takes len / SPEED s; the body is up for 1.5 s; truck 1 backs off 0.4 s after truck 2
const SPEED = 12.5, TIP_UP = 0.7, TIP_HOLD = 0.6, TIP_DN = 0.6;
const T_DEP = [PASS0 + TC * NPASS + 0.05, PASS0 + TC * N_ALL + 0.05];
const T_OUT = [LANE[0].len / SPEED, LANE[1].len / SPEED];
const T_ARR = [T_DEP[0] + T_OUT[0], T_DEP[1] + T_OUT[1]];
const T_TIPEND = [T_ARR[0] + TIP_UP + TIP_HOLD + TIP_DN, T_ARR[1] + TIP_UP + TIP_HOLD + TIP_DN];
const T_BACK = [Math.max(T_TIPEND[0], T_TIPEND[1] + 0.15), T_TIPEND[1]];   // truck 2 leaves first (it is the one behind), truck 1 follows right after
const T_HOME = [T_BACK[0] + T_OUT[0], T_BACK[1] + T_OUT[1]];
export const SCHED = { T_DEP, T_ARR, T_BACK, T_HOME, T_END_PASS };
function truckPose(j, T, on, exc, o) {
  let s;
  if (!on) s = 0;
  else if (T < T_ARR[j]) s = LANE[j].len * sm(T_DEP[j], T_ARR[j], T);
  else if (T < T_BACK[j]) s = LANE[j].len;
  else s = LANE[j].len * (1 - sm(T_BACK[j], T_HOME[j], T));
  truckAt(j, s, o);
  const a1 = T_ARR[j], a2 = a1 + TIP_UP, a3 = a2 + TIP_HOLD, a4 = a3 + TIP_DN;
  o.bed = on ? TIP * (sm(a1, a2, T) - sm(a3, a4, T)) : 0;
  o.drain = on ? sm(a1 + 0.3, a3, T) : 0;
  // load: the three buckets from the excavator (when it works too), else already loaded
  let load = 1;
  if (exc) { load = 0; for (let b = 0; b < NPASS; b++) { const t = dumpT(j * NPASS + b); load += sm(t - 0.1, t + 0.2, T) / NPASS; } }
  o.load = on ? load : 0;
}

// ---------------------------------------------------------------- dozer: push line on the pad's south half, east, then back
function dozerPose(T, on, o) {
  let u = DOZ.u0, push = 0;
  if (on) {
    const C = DOZ.push + DOZ.back, tc = T - DOZ.t0;
    if (tc > 0) { const ph = tc % C; if (ph < DOZ.push) { u = DOZ.u0 + (DOZ.u1 - DOZ.u0) * sm(0, DOZ.push, ph); push = sm(0, 0.25, ph) * (1 - sm(DOZ.push - 0.3, DOZ.push, ph)); } else u = DOZ.u1 + (DOZ.u0 - DOZ.u1) * sm(DOZ.push, C, ph); }
  }
  o.x = padX(u, DOZ.v); o.z = padZ(u, DOZ.v); o.yaw = PAD.rot; o.drive = u - DOZ.u0; o.lift = 0.16 - 0.175 * push; o.tilt = 0.02 * Math.sin(T * 0.9) * push;
}

// ---------------------------------------------------------------- roller: three lanes, forward (west) then back (east) stepping over to the next
const ROLE = { u: 0, v: 0, dpsi: 0 };
function rollerAt(T, o) {
  let u = ROL.uE, v = ROL.v[0], dpsi = 0; const leg = ROL.fwd + ROL.rev;
  let tc = T - ROL.t0;
  if (tc > 0) {
    const nL = ROL.v.length; let lane = Math.floor(tc / leg); if (lane >= nL) { lane = nL - 1; tc = leg * lane + ROL.fwd; }   // done: parked at the end of the last lane
    const w = tc - lane * leg; v = ROL.v[lane];
    if (w < ROL.fwd) u = ROL.uE + (ROL.uW - ROL.uE) * sm(0, ROL.fwd, w);
    else if (lane < nL - 1) { const k = sm(0, ROL.rev, w - ROL.fwd); u = ROL.uW + (ROL.uE - ROL.uW) * k; v = ROL.v[lane] + (ROL.v[lane + 1] - ROL.v[lane]) * k; dpsi = Math.atan2((ROL.v[lane + 1] - ROL.v[lane]) * 1.5 * 6 * k * (1 - k), (ROL.uE - ROL.uW) * 1.0) * 0.5; }
    else u = ROL.uW;
  }
  o.x = padX(u, v); o.z = padZ(u, v); o.yaw = PAD.rot + Math.PI + dpsi; o.drive = ROL.uE - u; o.art = dpsi * 0.9;
  ROLE.u = u; ROLE.v = v;
}

// ---------------------------------------------------------------- the whole fleet
export const makeMach = () => ({ exc: { a: 0, r: 0, up: 0, ph: 0, load: 0 }, tr: [0, 1].map(() => ({ s: 0, fx: 0, fz: 0, yf: 0, yr: 0, bed: 0, load: 0, drain: 0 })),
  doz: { x: 0, z: 0, yaw: 0, lift: 0, tilt: 0, drive: 0 }, rol: { x: 0, z: 0, yaw: 0, drive: 0, art: 0 } });
// on: boolean per key (KEYS order); a machine that is not on keeps its p = 0 pose
export function poseAt(M, on, p) {
  const T = simT(p);
  excAt(T, on[0], M.exc);
  truckPose(0, T, on[1], on[0], M.tr[0]); truckPose(1, T, on[2], on[0], M.tr[1]);
  dozerPose(T, on[3], M.doz);
  if (on[4]) rollerAt(T, M.rol); else rollerAt(-1, M.rol);
  return M;
}

// ---------------------------------------------------------------- work drawings (world xz, drawn by sol-assign.js)
export const CUT = rectPoly(SITE.pit);                           // the dig's zone
export const DOZER_LINE = { u0: DOZ.u0 + DOZ.BL, u1: DOZ.u1 + DOZ.BL, v: DOZ.v };            // the blade edge's path (pad frame)
export const ROLLER_LANES = { v: ROL.v, u0: ROL.uW - 1.5 * MS, u1: ROL.uE - 1.5 * MS };      // the drum's lanes (pad frame)

// ---------------------------------------------------------------- footprints (for the checks, the screen boxes): oriented boxes { x, z, yaw, hx, hz } in world m
// body 0 excavator tracks, 1 its house disc (round: hx = r), 2 truck 1 tractor, 3 its trailer, 4 truck 2 tractor, 5 its trailer, 6 dozer, 7 roller
export const NBODY = 8;
export const makeBodies = () => Array.from({ length: NBODY }, () => ({ x: 0, z: 0, yaw: 0, hx: 0, hz: 0, round: false }));
const set = (b, x, z, yaw, hx, hz, off = 0) => { b.x = x + Math.cos(yaw) * off; b.z = z - Math.sin(yaw) * off; b.yaw = yaw; b.hx = hx; b.hz = hz; };
export function bodiesAt(M, out) {
  const F = FOOT;
  set(out[0], E.x, E.z, E.yaw, F.dig.hx, F.dig.hz); set(out[1], E.x, E.z, 0, Math.hypot(F.house.hx, F.house.hz), 0); out[1].round = true;   // the house's tail swing disc
  for (let i = 0; i < 2; i++) {
    const T = M.tr[i], hx = T.fx - Math.cos(T.yf) * TRK.LF, hz = T.fz + Math.sin(T.yf) * TRK.LF;
    set(out[2 + i * 2], T.fx, T.fz, T.yf, (TRK.T[1] - TRK.T[0]) / 2, TRK.T[2], (TRK.T[0] + TRK.T[1]) / 2);
    set(out[3 + i * 2], hx, hz, T.yr, (TRK.R[1] - TRK.R[0]) / 2, TRK.R[2], (TRK.R[0] + TRK.R[1]) / 2);
  }
  set(out[6], M.doz.x, M.doz.z, M.doz.yaw, F.haul.hx, F.haul.hz, F.haul.off);
  set(out[7], M.rol.x, M.rol.z, M.rol.yaw, F.grade.hx, F.grade.hz, F.grade.off);
  return out;
}
export const ROLLER_STATE = ROLE;
