// sol-plan-mach.js: who does what on the site in the Planning simulation, as pure closed-form functions of the simulation time
// tau (0..9 s), in the style of film/yard.js: no state, no THREE, so scrubbing and jumping are free and node can check them.
// Only xz and the machines' own joints are decided here; heights come from the displayed surface (sol-plan.js seats the models).
// This is a DIAGRAM of the plan, not a record of one: the ground, the particle streams and the trucks run on a time-lapse clock, but every excavator
// arm keeps a calm, readable pace (a cycle of 2.7 s, a swing of 60 degrees in about a second, eased at both ends).
// Work fronts (every one ties a red hill to its blue valley, see PAIR in sol-plan-surf.js):
//   W  pairing 0: excavator A digs the central ridge, trucks 0 and 1 take it west to the big western valley (heading west, queue behind the bay to the east)
//   N  pairing 1: excavator B (desktop) digs the north-west hill, trucks 2 and 3 take it east into the northern valley (heading east, queue to the west)
//   D1 pairing 2: dozer 1 pushes the west hill south into the south-western valley, pass after pass
//   D2 pairing 3: dozer 2 (desktop) pushes the south-east hill north into the eastern valley; the roller follows on its fill
// Trucks run a loop: queue slot (behind the bay), bay (stopped under the bucket), out to the tip stop, tip, back round a second lane to the queue.
// Two trucks per excavator alternate: one is loaded while the other is on its way round; one dump fills a truck, the heap steps up with that dump.
// World m, yaw: forward = (cos yaw, -sin yaw), as everywhere in the scene. Nothing leaves the site boundary (PLAN.b*).
import { SITE } from './sol-terrain.js';
import { haulDims } from './sol-haul.js';
import { HAUL } from './sol-machines.js';

export const MS = 1.4;                       // machine scale (model m -> world), as MSCALE in solutions.js
export const DUR = 9;                        // s: the whole simulation step
export const TRK = haulDims(MS);             // the hauler's units in world m: LF, LR, T = tractor [x0, x1, hz], R = trailer [x0, x1, hz]
export const TIP = HAUL.tip;                 // rad: body fully up
export const FOOT = SITE.FOOT;               // dozer / roller footprints (hx, hz, off), excavator tracks and house
const sm = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); };
// trapezoid ease: speed ramps up over the first 22 % and down over the last 22 %, flat between (peak 1.28 x the mean): trucks and dozers keep a steady pace
const tz = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a), r = 0.22, v = 1 / (1 - r); return t < r ? v * t * t / (2 * r) : t < 1 - r ? v * (t - r / 2) : 1 - v * (1 - t) * (1 - t) / (2 * r); };
const cs = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return 0.5 - 0.5 * Math.cos(Math.PI * t); };   // cosine ease: zero speed at both ends, peak 1.57 x the mean
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const mod = (x, m) => ((x % m) + m) % m;

// ---------------------------------------------------------------- roads: front-axle loops as polylines with rounded corners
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
// path point and heading at arc length s of a CLOSED loop (s taken modulo the length: the loop ends where it starts, heading the same way); no allocation
function loopAt(R, s, o) {
  const { X, Z, S, n } = R; s = mod(s, R.len);
  let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
  const dx = X[hi] - X[lo], dz = Z[hi] - Z[lo], l = S[hi] - S[lo] || 1, k = (s - S[lo]) / l;
  o.x = X[lo] + dx * k; o.z = Z[lo] + dz * k; o.yaw = Math.atan2(-dz, dx); return o;
}
const bedBack = (TRK.LF + TRK.LR - TRK.bedC);                // front axle to bed centre
const pn = { x: 0, z: 0, yaw: 0 }, pp = { x: 0, z: 0, yaw: 0 }, pb = { x: 0, z: 0, yaw: 0 };
// tractor on its loop at s; the trailer follows the same road (pin and bogie are where the road was LF and LF + LR behind)
function truckAt(R, s, T) {
  loopAt(R, s, pn); loopAt(R, s - TRK.LF, pp); loopAt(R, s - TRK.LF - TRK.LR, pb);
  T.s = s; T.fx = pn.x; T.fz = pn.z; T.yf = pn.yaw; T.yr = Math.atan2(-(pp.z - pb.z), pp.x - pb.x);
}

// ---------------------------------------------------------------- the two excavator fronts
const LQ = 16.5, TIPD = 15.8, MG = 5, TURN = 3.5;   // bay to queue slot (a truck and a gap), bay to the tip stop (the same, so a truck at the stop and one at the bay never touch), loop margin behind the queue
export const TC = 2.6;                   // s: one excavator cycle (see ARM); two trucks alternate under it
export const P = 2 * TC;                 // s: one truck's loop (two trucks alternate under one excavator)
const SWING = 0.9;                       // rad: the arc between the face and the truck (52 degrees): at 0.9 s a cosine-eased swing peaks at 90 deg/s
function makeFront(c) {
  const f = [Math.cos(c.hy), -Math.sin(c.hy)], n = [Math.sin(c.hy), Math.cos(c.hy)], at = (a, b) => [c.F0[0] + a * f[0] + b * n[0], c.F0[1] + a * f[1] + b * n[1]];
  const bay = [c.F0[0] - bedBack * f[0], c.F0[1] - bedBack * f[1]];
  const R = route([at(-LQ, 0), at(TIPD + TURN, 0), at(TIPD + TURN, c.B2), at(-LQ - MG, c.B2), at(-LQ - MG, 0), at(-LQ, 0)], c.rc);
  const aB = Math.atan2(-(bay[1] - c.E[1]), bay[0] - c.E[0]), aD = aB + SWING, rB = Math.hypot(bay[0] - c.E[0], bay[1] - c.E[1]), rD = 8.4;
  const dig = [c.E[0] + rD * Math.cos(aD), c.E[1] - rD * Math.sin(aD)];
  return { ...c, f, n, bay, R, aB, aD, rB, rD, dig, yaw: wrap(aB + SWING / 2), stopS: LQ + TIPD, loopLen: R.len };
}
export const FRONTS = [
  makeFront({ name: 'W', pair: 0, hy: Math.PI, F0: [-8.44, 5], B2: -7, rc: 3.2, E: [-1, -4], T0: -2.4 }),
  makeFront({ name: 'N', pair: 1, hy: 0, F0: [5.44, -29.2], B2: -5.5, rc: 3.2, E: [-2, -20.2], T0: -1.6 }),
];
export const EXC = FRONTS;                   // (the check reads the excavators from here)
// excavator arm cycle (2.6 s, calm whatever the clock does around it): dig in 0.3, scoop 0.2, lift and swing out 0.9 (cosine eased: peak 90 deg/s), dump 0.3, swing back 0.9.
// Keyframes [t0, t1, swing0, swing1, reach0, reach1, tip height 0, 1, bucket angle 0, 1]; swing 0 is the face, 1 the truck; reach offsets are on top of the face / truck reach
export const CYC = 2.6;
const ARM = [   // (every row starts where the one before it ends: reach, tip height and bucket angle are continuous round the cycle, so nothing in the arm ever jumps)
  [0.00, 0.30, 0, 0, 0.4, -0.9, 1.4, -0.4, -0.9, -1.4],     // dig in
  [0.30, 0.50, 0, 0, -0.9, -1.3, -0.4, 1.0, -1.4, -1.1],    // scoop and curl
  [0.50, 1.40, 0, 1, -1.3, 0, 1.0, 5.0, -1.1, -0.9],        // lift and swing out (the reach opens as it goes)
  [1.40, 1.70, 1, 1, 0, 0, 5.0, 5.0, -0.9, -0.6],           // dump (the bucket opens over the bed; further open than this is out of the arm's reach on a slope at this distance)
  [1.70, 2.60, 1, 0, 0, 0.4, 5.0, 1.4, -0.6, -0.9],         // swing back and settle
];
const ARM_OFF = 1.9;                         // the dump (cycle 1.4..1.7) is the truck's w 3.3..3.6
export const DUMP_AT = 1.55;                 // s into the cycle: the bucket is open over the truck
// the arm of front F at time tau: bearing a (world), reach r, tip height over the ground under it, bucket angle ph, bucket load 0..1
function armAt(F, tau, o) {
  const c = mod(tau - F.T0 - ARM_OFF, CYC);
  let seg = ARM[ARM.length - 1]; for (let i = 0; i < ARM.length; i++) if (c < ARM[i][1]) { seg = ARM[i]; break; }
  const k = cs(seg[0], seg[1], c), sw = seg[2] + (seg[3] - seg[2]) * k;
  o.a = F.aD + (F.aB - F.aD) * sw;
  const rFace = F.rD, rTruck = F.rB, rbase = rFace + (rTruck - rFace) * sw;
  o.r = rbase + (seg[4] + (seg[5] - seg[4]) * k);
  o.up = seg[6] + (seg[7] - seg[6]) * k; o.ph = seg[8] + (seg[9] - seg[8]) * k;
  o.load = cs(0.3, 0.5, c) * (1 - cs(1.4, 1.55, c)); o.cyc = c;
}
export const armPose = armAt;
// the dump times (tau) of front F, in order
export function dumpTimes(F, out) { out.length = 0; for (let t = F.T0 + ARM_OFF + DUMP_AT - CYC * 3; t < DUR + 0.01; t += CYC) if (t >= 0) out.push(t); return out; }

// truck j under front F at tau: its own time w in [0, P): [0, 3.0] round the loop to the bay, [3.0, 3.9] stopped (the dump at 3.3..3.6), [3.9, 4.6] out, [4.6, 5.2] tip
const WMOVE = 3.0, WSTOP = 3.9, WOUT = 4.6;
function frontTruck(F, j, tau, T) {
  const w = mod(tau - F.T0 - j * TC, P);
  const sS = LQ + TIPD, sBack = F.loopLen - sS + LQ;   // (the loop is closed: Q0 is s = 0; the bay is s = LQ)
  let s;
  if (w < WMOVE) s = sS + sBack * tz(0, WMOVE, w);            // from the tip stop, round the loop, up to the bay (continuous: no waiting in the queue)
  else if (w < WSTOP) s = F.loopLen + LQ;                    // stopped under the bucket
  else if (w < WOUT) s = F.loopLen + LQ + TIPD * tz(WSTOP, WOUT - 0.05, w);   // out to the stop
  else s = F.loopLen + sS;                                   // tipping at the stop
  truckAt(F.R, s - F.loopLen, T);
  T.w = w; T.moving = w < WMOVE || (w > WSTOP && w < WOUT) ? 1 : 0;
  T.bed = TIP * (sm(WOUT, WOUT + 0.3, w) - sm(WOUT + 0.3, WOUT + 0.6, w));
  T.drain = sm(WOUT, WOUT + 0.45, w);
  T.load = w < 3.3 ? 0 : sm(3.35, 3.6, w);                    // one dump fills the bed
  return w;
}
// the tip events (tau at the middle of the tip) of front F
export function tipTimes(F, out) { out.length = 0; for (let j = 0; j < 2; j++) for (let k = -2; k < 4; k++) { const t = F.T0 + j * TC + k * P + WOUT + 0.3; if (t > 0.2 && t < DUR) out.push(t); } out.sort((a, b) => a - b); return out; }

// ---------------------------------------------------------------- dozers and the roller
// dozer: push down the hill into the valley (blade down), back up in reverse (blade up), over and over; period 3.0 s
export const DOZERS = [
  { name: 'D1', pair: 2, x0: -26.5, z0: -20, x1: -26.5, z1: -8, yaw: -Math.PI / 2, T0: -1.0 },   // south
  { name: 'D2', pair: 3, x0: 37, z0: 14, x1: 37, z1: 2, yaw: Math.PI / 2, T0: -2.2 },             // north
];
export const DZP = 3.6, DZ_PUSH = 1.7;
function dozerAt(Dz, tau, D) {
  const w = mod(tau - Dz.T0, DZP), f = w < DZ_PUSH ? tz(0, DZ_PUSH, w) : 1 - tz(DZ_PUSH + 0.1, DZP - 0.1, w);   // along the push line: 0 at the top, 1 at the valley edge
  D.x = Dz.x0 + (Dz.x1 - Dz.x0) * f; D.z = Dz.z0 + (Dz.z1 - Dz.z0) * f; D.yaw = Dz.yaw;
  const len = Math.hypot(Dz.x1 - Dz.x0, Dz.z1 - Dz.z0), push = sm(0, 0.25, w) * (1 - sm(DZ_PUSH - 0.1, DZ_PUSH + 0.1, w));
  D.drive = len * (2 * Math.floor((tau - Dz.T0) / DZP) + (w < DZ_PUSH ? f : 2 - f)); D.lift = 0.16 - 0.175 * push; D.tilt = 0.02 * Math.sin(tau * 0.9) * push;
  D.push = push;
}
export const pushTimes = (Dz, out) => { out.length = 0; for (let k = -2; k < 5; k++) { const t = Dz.T0 + k * DZP + DZ_PUSH; if (t > 0.2 && t < DUR) out.push(t); } return out; };
// roller (faces north), on the eastern valley's fill: waits until the first push has landed, then runs the length of it and back, again and again
export const ROLLER = { x: 45.2, z0: 5, z1: -9, yaw: Math.PI / 2, t0: 2.2, T: 2.4 };
function rollerAt(tau, R) {
  const w = Math.max(0, tau - ROLLER.t0), c = mod(w, ROLLER.T * 2), f = c < ROLLER.T ? cs(0, ROLLER.T, c) : 1 - cs(ROLLER.T, ROLLER.T * 2, c), len = Math.abs(ROLLER.z1 - ROLLER.z0);
  R.x = ROLLER.x; R.z = ROLLER.z0 + (ROLLER.z1 - ROLLER.z0) * f; R.yaw = ROLLER.yaw; R.drive = len * (2 * Math.floor(w / (ROLLER.T * 2)) + (c < ROLLER.T ? f : 2 - f)); R.art = 0;
}

// ---------------------------------------------------------------- the pairings' progress: each event (a tip, a push) lowers the red and raises the blue by its share
const EV = [[], [], [], []], tmp = [];
tipTimes(FRONTS[0], tmp); EV[0].push(...tmp); tipTimes(FRONTS[1], tmp); EV[1].push(...tmp); pushTimes(DOZERS[0], tmp); EV[2].push(...tmp); pushTimes(DOZERS[1], tmp); EV[3].push(...tmp);
export const EVENTS = EV;
export function pairProg(k, tau) {
  const E = EV[k], n = E.length; let p = 0;
  for (let i = 0; i < n; i++) p += (i === n - 1 ? sm(E[i] - 0.7, 8.8, tau) : sm(E[i] - 0.7, E[i] + 0.3, tau)) / n;   // the last one runs on to the end (the trim)
  return p;
}

// ---------------------------------------------------------------- the whole crew
// roster: 0 excavator A, 1 excavator B, 2..5 trucks (W: 2, 3; N: 4, 5), 6 dozer 1, 7 dozer 2, 8 roller. Phones show 0, 2, 3, 6, 8 (see ROSTER_LOW).
export const ROSTER = ['exc A', 'exc B', 'truck 0', 'truck 1', 'truck 2', 'truck 3', 'dozer 1', 'dozer 2', 'roller'];
export const ROSTER_LOW = [0, 2, 3, 6, 8];
export const makeMach = () => ({
  exc: [0, 1].map(() => ({ a: 0, r: 0, up: 0, ph: 0, load: 0, cyc: 0 })),
  tr: [0, 1, 2, 3].map(() => ({ s: 0, fx: 0, fz: 0, yf: 0, yr: 0, bed: 0, load: 0, drain: 0, w: 0, moving: 0 })),
  doz: [0, 1].map(() => ({ x: 0, z: 0, yaw: 0, lift: 0, tilt: 0, drive: 0, push: 0 })), rol: { x: 0, z: 0, yaw: 0, drive: 0, art: 0 } });
export function planMachines(tau, M) {
  tau = tau < 0 ? 0 : tau > DUR ? DUR : tau;
  for (let i = 0; i < 2; i++) { armAt(FRONTS[i], tau, M.exc[i]); frontTruck(FRONTS[i], 0, tau, M.tr[i * 2]); frontTruck(FRONTS[i], 1, tau, M.tr[i * 2 + 1]); }
  dozerAt(DOZERS[0], tau, M.doz[0]); dozerAt(DOZERS[1], tau, M.doz[1]); rollerAt(tau, M.rol);
  return M;
}

// ---------------------------------------------------------------- footprints (for the checks): oriented boxes { x, z, yaw, hx, hz } in world m
// per body: excavators 0 (A tracks), 1 (A house disc), 2 (B tracks), 3 (B house disc); trucks 4.. (tractor, trailer) x4 = 4..11; dozers 12, 13; roller 14
export const NBODY = 15;
export const BODY_NAMES = ['exc A tracks', 'exc A house', 'exc B tracks', 'exc B house', 'truck 0 tractor', 'truck 0 trailer', 'truck 1 tractor', 'truck 1 trailer', 'truck 2 tractor', 'truck 2 trailer', 'truck 3 tractor', 'truck 3 trailer', 'dozer 1', 'dozer 2', 'roller'];
export const makeBodies = () => Array.from({ length: NBODY }, () => ({ x: 0, z: 0, yaw: 0, hx: 0, hz: 0, round: false }));
const set = (b, x, z, yaw, hx, hz, off = 0) => { b.x = x + Math.cos(yaw) * off; b.z = z - Math.sin(yaw) * off; b.yaw = yaw; b.hx = hx; b.hz = hz; };
export function bodiesAt(M, out) {
  const F = FOOT;
  for (let i = 0; i < 2; i++) { const Fr = FRONTS[i]; set(out[i * 2], Fr.E[0], Fr.E[1], Fr.yaw, F.dig.hx, F.dig.hz); set(out[i * 2 + 1], Fr.E[0], Fr.E[1], 0, Math.hypot(F.house.hx, F.house.hz), 0); out[i * 2 + 1].round = true; }
  for (let i = 0; i < 4; i++) {
    const T = M.tr[i], hx = T.fx - Math.cos(T.yf) * TRK.LF, hz = T.fz + Math.sin(T.yf) * TRK.LF;
    set(out[4 + i * 2], T.fx, T.fz, T.yf, (TRK.T[1] - TRK.T[0]) / 2, TRK.T[2], (TRK.T[0] + TRK.T[1]) / 2);
    set(out[5 + i * 2], hx, hz, T.yr, (TRK.R[1] - TRK.R[0]) / 2, TRK.R[2], (TRK.R[0] + TRK.R[1]) / 2);
  }
  for (let i = 0; i < 2; i++) set(out[12 + i], M.doz[i].x, M.doz[i].z, M.doz[i].yaw, F.haul.hx, F.haul.hz, F.haul.off);
  set(out[14], M.rol.x, M.rol.z, M.rol.yaw, F.grade.hx, F.grade.hz, F.grade.off);
  return out;
}
export { wrap, sm };
