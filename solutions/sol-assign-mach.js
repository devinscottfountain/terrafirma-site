// sol-assign-mach.js: Orchestration (scene mode 2), the machines and their work as pure closed-form functions of the schedule progress p
// (0..1), in the style of sol-plan-mach.js and film/yard.js: no state, no THREE, so a jump to any p needs no history and node can check them.
// Five machines stand ready (the idle pose is the pose at p 0 with nothing assigned). An assigned machine works ITS assignment:
//   dig      the excavator scoops at the pit face, swings to the truck at the head of the row, dumps, swings back (REAL seconds: 7 s per run)
//   truck1/2 two trucks queue nose to tail on the inbound road. The head truck is loaded, pulls round the U-turn onto the outbound road and
//            DRIVES OFF SCREEN to the east; it comes back in from the east, empty, and rejoins the end of the row while the other moves up
//   dozer    repeated full-length pushes across its area, blade down going, raised coming back
//   roller   long lanes end to end, stepping over one lane per pass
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
export const TSIM = 10;                      // sim seconds in one run (p 0..1)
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

// ---------------------------------------------------------------- the haul ring (pad frame, u east, v south) and the work layout (the numbers to tune)
// Row line L (v = VI) heads WEST: head slot (loading, bed beside the excavator), tail slot behind it. From the head the road runs on west, round a U-turn
// to the outbound lane O (v = VO) and EAST off the stage; empty trucks come back in on L from the east. The two roads are one ring, path coordinate s.
const VI = 2.2, VO = -10.8, RU = (VI - VO) / 2, UC = -49.0, UE = 46;
const FA_HEAD = -47.3, FA_TAIL = FA_HEAD + 14.3 + 1.8;          // front axle u of the two slots (nose to tail with a 1.8 m gap)
const NSP = 1;                                                 // path sample spacing, m
const PX = [], PZ = [], PS = [];
{
  const add = (u, v) => { PX.push(padX(u, v)); PZ.push(padZ(u, v)); };
  for (let u = UE; u > UC + 1e-6; u -= NSP) add(u, VI);                                    // inbound, heading west
  const nU = Math.ceil(Math.PI * RU / NSP);
  for (let i = 0; i <= nU; i++) { const th = Math.PI * i / nU; add(UC - RU * Math.sin(th), VI - RU + RU * Math.cos(th)); }   // the U-turn (right turn)
  for (let u = UC + NSP; u <= UE + 1e-6; u += NSP) add(u, VO);                              // outbound, heading east
  for (let i = 0; i < PX.length; i++) PS.push(i ? PS[i - 1] + Math.hypot(PX[i] - PX[i - 1], PZ[i] - PZ[i - 1]) : 0);
}
const PN = PX.length, PLEN = PS[PN - 1];
const sOfIn = u => UE - u;                                      // path coordinate of a point on the inbound line
const S_HEAD = sOfIn(FA_HEAD), S_TAIL = sOfIn(FA_TAIL), S_TAIL2 = S_TAIL - 16.1;   // a returning truck stops behind the other one when it is still in the tail slot
const S_OUT = sOfIn(UC) + Math.PI * RU + (34 - UC);             // front axle at u = +34 on the outbound lane (tail clear of the stage on every layout)
export const RING = { VI, VO, RU, UC, UE, S_HEAD, S_TAIL, S_OUT, LEN: PLEN };
export const LANES = [{ x: PX, z: PZ, s: PS, n: PN, len: PLEN }];
export const MS_E = 0;
// path point and heading at coordinate s (straight extensions past both ends); no allocation
export function ringAt(s, o) {
  if (s <= 0) { const dx = PX[1] - PX[0], dz = PZ[1] - PZ[0], l = Math.hypot(dx, dz); o.x = PX[0] + dx / l * s; o.z = PZ[0] + dz / l * s; o.yaw = Math.atan2(-dz, dx); return o; }
  if (s >= PLEN) { const dx = PX[PN - 1] - PX[PN - 2], dz = PZ[PN - 1] - PZ[PN - 2], l = Math.hypot(dx, dz); o.x = PX[PN - 1] + dx / l * (s - PLEN); o.z = PZ[PN - 1] + dz / l * (s - PLEN); o.yaw = Math.atan2(-dz, dx); return o; }
  let lo = 0, hi = PN - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (PS[m] <= s) lo = m; else hi = m; }
  const dx = PX[hi] - PX[lo], dz = PZ[hi] - PZ[lo], l = PS[hi] - PS[lo] || 1, k = (s - PS[lo]) / l;
  o.x = PX[lo] + dx * k; o.z = PZ[lo] + dz * k; o.yaw = Math.atan2(-dz, dx); return o;
}
export const laneAt = (j, s, o) => ringAt(s, o);
const pn = { x: 0, z: 0, yaw: 0 }, pp = { x: 0, z: 0, yaw: 0 }, pb = { x: 0, z: 0, yaw: 0 };
// tractor on the path at s; the trailer follows the same road (pin and bogie are where the road was LF and LF + LR behind)
function truckAt(s, T) {
  ringAt(s, pn); ringAt(s - TRK.LF, pp); ringAt(s - TRK.LF - TRK.LR, pb);
  T.s = s; T.fx = pn.x; T.fz = pn.z; T.yf = pn.yaw; T.yr = Math.atan2(-(pp.z - pb.z), pp.x - pb.x);
}
const bedBack = TRK.LF + TRK.LR - TRK.bedC;                   // front axle to bed centre
export const BAYS = [[padX(FA_HEAD + bedBack, VI), padZ(FA_HEAD + bedBack, VI)], [padX(FA_TAIL + bedBack, VI), padZ(FA_TAIL + bedBack, VI)]];

const DOZ = { v: -4.2, u0: 2.0, u1: 13.0, push: 1.9, back: 1.4, n: 3, BL: 3.76 * MS };    // three full pushes, each with a clear reverse back
const ROL = { v: [6.5, 7.7, 8.9, 10.1], uE: 11.0, uW: 1.0, pass: 2.5 };                   // four long lanes, end to end, one lane per pass

// ---------------------------------------------------------------- excavator, in REAL seconds (Te): scoop at the face, swing, dump, swing back
const FACE = { x: padX(-43.8, 5.8), z: padZ(-43.8, 5.8) };
const bearing = (x, z) => Math.atan2(-(z - E.z), x - E.x);
const aD = bearing(FACE.x, FACE.z), rD = Math.hypot(FACE.x - E.x, FACE.z - E.z);
const aB = aD + wrap(bearing(BAYS[0][0], BAYS[0][1]) - aD), rB = Math.hypot(BAYS[0][0] - E.x, BAYS[0][1] - E.z);
const T_SW = 1.2, T_DMP = 0.55, T_RET = 1.2, T_SET = 0.1, T_SCP = 0.65, PCYC = T_SW + T_DMP + T_RET + T_SET + T_SCP;   // s
const T_HOLD0 = 0.0;                                          // s: the first bucket waits over the face (its truck is already at the head)
export const T_D0 = T_HOLD0 + T_SW + T_DMP * 0.3;             // first dump (s of excavator time)
export const T_D = k => T_D0 + PCYC * k;                       // dump k
export const dumpT = T_D;
const P_FACE = { r: rD - 0.9, up: 0.9, ph: -1.35 }, P_OUT = { r: rD + 1.5, up: 0.4, ph: -0.8 }, P_BED = { r: rB, up: 5.4, ph: -0.4 }, P_DMP = { r: rB, up: 5.3, ph: 0.1 };
const lerp = (a, b, k) => a + (b - a) * k;
// one cycle from the "scooped, curled, at the face" pose: swing out, dump, swing back (reach out, bucket open), settle, scoop in (reach shrinks, bucket curls)
function excCycle(t, o) {
  if (t < T_SW) { const k = sm(0, 1, t / T_SW); o.a = lerp(aD, aB, k); o.r = lerp(P_FACE.r, P_BED.r, k); o.up = lerp(P_FACE.up, P_BED.up, sm(0, 1, Math.min(1, k * 1.15))); o.ph = lerp(P_FACE.ph, P_BED.ph, k); o.load = 1; return; }
  t -= T_SW;
  if (t < T_DMP) { const k = sm(0, 1, t / T_DMP); o.a = aB; o.r = P_BED.r; o.up = lerp(P_BED.up, P_DMP.up, k); o.ph = lerp(P_BED.ph, P_DMP.ph, k); o.load = 1 - sm(0.25, 1, t / T_DMP); return; }
  t -= T_DMP;
  if (t < T_RET) { const k = sm(0, 1, t / T_RET), k2 = sm(0.3, 1, t / T_RET); o.a = lerp(aB, aD, k); o.r = lerp(P_DMP.r, P_OUT.r, k2); o.up = lerp(P_DMP.up, P_OUT.up, k); o.ph = lerp(P_DMP.ph, P_OUT.ph, k2); o.load = 0; return; }
  t -= T_RET;
  if (t < T_SET) { o.a = aD; o.r = P_OUT.r; o.up = P_OUT.up; o.ph = P_OUT.ph; o.load = 0; return; }
  t -= T_SET;
  const k = sm(0, 1, t / T_SCP), kb = sm(0.15, 1, t / T_SCP);      // teeth bite after the reach: r shrinks while the bucket curls progressively
  o.a = aD; o.r = lerp(P_OUT.r, P_FACE.r, k); o.up = lerp(P_OUT.up, P_FACE.up, k) - 0.65 * Math.sin(Math.PI * k) * (1 - k); o.ph = lerp(P_OUT.ph, P_FACE.ph, kb); o.load = sm(0.3, 1, k);
}
// whole script: hold at the face with the scooped bucket, then cycles (a truck is at the head only for the first two); after that it keeps digging in place
const N_TRUCK_BUCKETS = 2;
function excAt(T, on, o) {
  if (!on) { o.a = aD; o.r = P_FACE.r; o.up = P_FACE.up; o.ph = P_FACE.ph; o.load = 0; return; }
  if (T < T_HOLD0) { o.a = aD; o.r = P_FACE.r; o.up = P_FACE.up; o.ph = P_FACE.ph; o.load = sm(0, 0.3, T); return; }
  let t = T - T_HOLD0; const c = Math.floor(t / PCYC); t -= c * PCYC;
  if (c < N_TRUCK_BUCKETS) { excCycle(t, o); if (c === N_TRUCK_BUCKETS - 1 && t > T_SW + T_DMP + T_RET + T_SET) { /* last scoop: keep going */ } return; }
  // no truck left in the run: keep scooping at the face (reach out, scoop in), never swinging
  const tt = t % (T_SET + T_SCP + 0.4);
  if (tt < 0.4) { const k = sm(0, 1, tt / 0.4); o.a = aD; o.r = lerp(P_FACE.r, P_OUT.r, k); o.up = lerp(P_FACE.up, P_OUT.up, k); o.ph = lerp(P_FACE.ph, P_OUT.ph, k); o.load = 0; return; }
  excCycleScoop(tt - 0.4, o);
}
function excCycleScoop(t, o) {
  if (t < T_SET) { o.a = aD; o.r = P_OUT.r; o.up = P_OUT.up; o.ph = P_OUT.ph; o.load = 0; return; }
  const k = sm(0, 1, (t - T_SET) / T_SCP), kb = sm(0.15, 1, (t - T_SET) / T_SCP);
  o.a = aD; o.r = lerp(P_OUT.r, P_FACE.r, k); o.up = lerp(P_OUT.up, P_FACE.up, k) - 0.65 * Math.sin(Math.PI * k) * (1 - k); o.ph = lerp(P_OUT.ph, P_FACE.ph, kb); o.load = sm(0.3, 1, k);
}

// ---------------------------------------------------------------- trucks (REAL seconds on the excavator's clock): head, load, drive off, return, rejoin
const V_TRK = 48, T_ACC = 0.6, T_DEC = 0.8, T_DWELL = 0.35, T_MOVE = 1.0, T_LAG = 0.3, T_LAG2 = 0.4;
// distance travelled after tau s from rest with a ramp of T_ACC to V_TRK
const accD = tau => (tau < T_ACC ? V_TRK * tau * tau / (2 * T_ACC) : V_TRK * (tau - T_ACC / 2));
const tOut = tau0 => 0;   // (placeholder to keep the export list stable)
// time (s after leaving) to travel d metres from rest
const timeFor = d => (d < V_TRK * T_ACC / 2 ? Math.sqrt(2 * d * T_ACC / V_TRK) : d / V_TRK + T_ACC / 2);
// inbound leg: cruise V_TRK then stop at a slot: distance travelled from s = 0 after tau (cruise from the start: it already moves when it enters)
const inD = (tau, d) => { const dc = d - V_TRK * T_DEC / 2; if (dc <= 0) return d * sm(0, 1, tau / (2 * d / V_TRK)); return tau * V_TRK <= dc ? tau * V_TRK : dc + V_TRK * T_DEC / 2 - (V_TRK * Math.pow(Math.max(0, T_DEC - (tau - dc / V_TRK)), 2)) / (2 * T_DEC); };
const OUT_D = S_OUT - S_HEAD;                                  // head -> off stage
const T_TRIP_OUT = timeFor(OUT_D);                              // s from leaving the head to being off stage
const T_WRAP = T_TRIP_OUT + (PLEN - S_OUT) / V_TRK + T_DWELL;   // s from leaving to re-entering at the east end of the inbound road
export const SCHED = { T_D0, PCYC, T_TRIP_OUT, T_WRAP, V_TRK, S_HEAD, S_TAIL, S_OUT, T_LEAD: 0, T_END_PASS: 0 };
// departure times (excavator seconds): the head truck leaves T_LAG after its bucket; the next one starts moving up T_LAG2 after that
const T_DEP = [T_D(0) + 0.25 + T_LAG, T_D(1) + 0.25 + T_LAG];
const T_MUP = T_DEP[0] + T_LAG2;
// G: the run clock in s (7 p) for the trucks' own motion, Te: excavator time (loads), gate: G >= truck's from; exc: excavator assigned
function truckA(G, Te, on, exc, bOn, o) {
  let s = S_HEAD, load = 0, roll = 0;
  const dep = exc ? T_DEP[0] : T_DEP[0];
  if (on) {
    load = exc ? sm(T_D(0) - 0.1, T_D(0) + 0.4, Te) : (G > 0.2 ? 1 : 0);
    const tau = G - dep;
    if (tau > 0) {
      if (tau < T_TRIP_OUT) { s = S_HEAD + (tau < T_ACC ? V_TRK * tau * tau / (2 * T_ACC) : V_TRK * (tau - T_ACC / 2)); load = 1; }
      else {
        const t2 = tau - T_WRAP; load = 0;
        if (t2 < 0) { s = Math.min(S_OUT + (tau - T_TRIP_OUT) * V_TRK, PLEN); load = 1; }
        else { const slot = bOn ? S_TAIL : S_TAIL2; s = inD(t2 + (0), slot); }   // enters at the east end already at speed, brakes into its slot
      }
      roll = s + (tau >= T_WRAP ? PLEN : 0);
    }
  }
  truckAt(s, o); o.bed = 0; o.drain = 0; o.load = load; o.roll = roll || s;
}
function truckB(G, Te, on, exc, aOn, o) {
  let s = S_TAIL, load = 0, roll = 0;
  if (on && aOn) {   // truck 2 is behind truck 1 in the row: with truck 1 not assigned (parked at the head) it waits
    const tm = G - T_MUP;
    if (tm > 0) s = S_TAIL + (S_HEAD - S_TAIL) * sm(0, T_MOVE, tm);
    load = exc ? sm(T_D(1) - 0.1, T_D(1) + 0.4, Te) : (G > T_MUP + T_MOVE ? 1 : 0);
    const tau = G - T_DEP[1];
    if (tau > 0) {
      if (tau < T_TRIP_OUT) { s = S_HEAD + (tau < T_ACC ? V_TRK * tau * tau / (2 * T_ACC) : V_TRK * (tau - T_ACC / 2)); load = 1; }
      else { const t2 = tau - T_WRAP; if (t2 < 0) { s = Math.min(S_OUT + (tau - T_TRIP_OUT) * V_TRK, PLEN); load = 1; } else { s = inD(t2, S_TAIL); load = 0; } }
    }
    roll = s;
  }
  truckAt(s, o); o.bed = 0; o.drain = 0; o.load = load; o.roll = roll || s;
}

// ---------------------------------------------------------------- dozer: three full pushes across its area, reverse back each time
function dozerPose(T, on, o) {
  let u = DOZ.u0, push = 0;
  if (on) {
    const C = DOZ.push + DOZ.back;
    if (T > 0) { const c = Math.min(DOZ.n - 1, Math.floor(T / C)), ph = c === DOZ.n - 1 && T >= C * DOZ.n ? C : T - c * C;
      if (ph < DOZ.push) { u = DOZ.u0 + (DOZ.u1 - DOZ.u0) * sm(0, DOZ.push, ph); push = sm(0, 0.25, ph) * (1 - sm(DOZ.push - 0.3, DOZ.push, ph)); } else u = DOZ.u1 + (DOZ.u0 - DOZ.u1) * sm(DOZ.push, C, ph); }
  }
  o.x = padX(u, DOZ.v); o.z = padZ(u, DOZ.v); o.yaw = PAD.rot; o.drive = u - DOZ.u0; o.lift = 0.16 - 0.175 * push; o.tilt = 0.02 * Math.sin(T * 0.9) * push;
}

// ---------------------------------------------------------------- roller: four long lanes, end to end, one lane per pass (drives back and forth, no turning)
const ROLE = { u: 0, v: 0, dpsi: 0 };
function rollerAt(T, o) {
  const nL = ROL.v.length; let u = ROL.uE, v = ROL.v[0], dpsi = 0;
  if (T > 0) {
    let lane = Math.floor(T / ROL.pass); if (lane >= nL) lane = nL - 1;
    const w = Math.min(1, (T - lane * ROL.pass) / ROL.pass), k = sm(0, 1, w), from = lane & 1 ? ROL.uW : ROL.uE, to = lane & 1 ? ROL.uE : ROL.uW;
    u = from + (to - from) * k; v = ROL.v[lane];
    const step = sm(0.85, 1, w) * (lane < nL - 1 ? 1 : 0);   // over the last 15% of a pass it eases across to the next lane
    v = ROL.v[lane] + (ROL.v[Math.min(nL - 1, lane + 1)] - ROL.v[lane]) * step; dpsi = 0.12 * Math.sin(Math.PI * step) * (lane & 1 ? 1 : -1);
  }
  o.x = padX(u, v); o.z = padZ(u, v); o.yaw = PAD.rot + Math.PI + dpsi; o.drive = ROL.uE - u; o.art = dpsi * 0.9;
  ROLE.u = u; ROLE.v = v;
}

// ---------------------------------------------------------------- the whole fleet
export const makeMach = () => ({ exc: { a: 0, r: 0, up: 0, ph: 0, load: 0 }, tr: [0, 1].map(() => ({ s: 0, fx: 0, fz: 0, yf: 0, yr: 0, bed: 0, load: 0, drain: 0, roll: 0 })),
  doz: { x: 0, z: 0, yaw: 0, lift: 0, tilt: 0, drive: 0 }, rol: { x: 0, z: 0, yaw: 0, drive: 0, art: 0 } });
// on: boolean per key (KEYS order); a machine that is not on keeps its ready pose. w0 / w1 (optional, per key, fractions of p): the dozer and roller work only
// inside their window (their own run time is simT of the window's progress, eased at both ends) and stand ready before it and finished after it. The excavator
// and the trucks start at their `from` and run on real seconds to the end of the run (a haul loop does not end with a bar), `to` is ignored for them.
const winP = (p, w0, w1, k) => { if (!w0 || !w1) return p; const a = w0[k], b = w1[k]; return b - a > 1e-4 ? clamp((p - a) / (b - a), 0, 1) : p; };
export const RUN_S = 7;                                        // s: the page's run length (p 0 to 1)
export function poseAt(M, on, p, w0, w1) {
  p = clamp(p, 0, 1);
  const G = RUN_S * p, g0 = w0 ? RUN_S * w0[0] : 0, Te = Math.max(0, G - g0);
  excAt(Te, on[0], M.exc);
  truckA(G, Te, on[1] && G >= (w0 ? RUN_S * w0[1] : 0), on[0], on[2], M.tr[0]);
  truckB(G, Te, on[2] && G >= (w0 ? RUN_S * w0[2] : 0), on[0], on[1], M.tr[1]);
  dozerPose(simT(winP(p, w0, w1, 3)), on[3], M.doz);
  if (on[4]) rollerAt(simT(winP(p, w0, w1, 4)), M.rol); else rollerAt(-1, M.rol);
  return M;
}

// ---------------------------------------------------------------- work drawings (world xz, drawn by sol-assign.js)
export const CUT = rectPoly(SITE.pit);                           // the dig's zone
export const DOZER_LINE = { u0: DOZ.u0 + DOZ.BL, u1: DOZ.u1 + DOZ.BL, v: DOZ.v };            // the blade edge's path (pad frame)
export const ROLLER_LANES = { v: ROL.v, u0: ROL.uW - 1.5 * MS, u1: ROL.uE - 1.5 * MS };      // the drum's lanes (pad frame)
export const FACE_PT = FACE, PIT_AREA_V = 0;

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

// ---------------------------------------------------------------- work areas (drawn by sol-assign.js): one clear shape per assignment
// pad frame rectangles { u0, u1, v0, v1 } for the dozer's and the roller's areas on the fill; the dig's is the pit rectangle grown by DIG_M on every side;
// the trucks' roads are their lanes (a band of ROAD_W m from the bay to a little past the tip stop)
export const DIG_M = 1.4, ROAD_W = 4.6;
export const AREA = {
  doz: { u0: DOZ.u0 - 2.5, u1: DOZ.u1 + DOZ.BL, v0: DOZ.v - 3.7, v1: DOZ.v + 3.7 },
  rol: { u0: ROL.uW - 2.0, u1: ROL.uE + 3.5, v0: ROL.v[0] - 1.7, v1: ROL.v[ROL.v.length - 1] + 1.7 },
};
export const READY = { doz: [padX(DOZ.u0, DOZ.v), padZ(DOZ.u0, DOZ.v)], rol: [padX(ROL.uE, ROL.v[0]), padZ(ROL.uE, ROL.v[0])] };   // where the dozer and the roller stand ready (grow origins)
