// exc-metrics.mjs: records the excavator per frame from the headless sim and measures the motion acceptance numbers (see test/check-exc-motion.mjs).
// Everything is computed from the real joints through excFK, never from commanded values. Lengths in model m, angles in rad.
import { THREE, SITE, MS, DT } from './exc-world.mjs';
import { excFK, EXC_LIMITS as LIM } from '../../solutions/sol-machines.js';
import { ARMK } from '../../solutions/sol-game.js';

export const D2R = Math.PI / 180, R2D = 180 / Math.PI;
// speed caps per direction (model m/s): extend, retract (see the brief; the sim's own CAPS must match)
export const CAPS = { boom: [0.23, 0.36], stick: [0.40, 0.51], bucket: [0.34, 0.51] };
export const BITE = new Set(['lower', 'drag', 'curl']);
const BKP = [[0, 0], [0.45, 0.22], [0.95, 0], [1.25, -0.45], [1.35, -1.05], [1.38, -1.25], [1.0, -1.0], [0.55, -0.68], [0.18, -0.32]];
const fk = {}, V = new THREE.Vector3(), bedI = { x: 0, z: 0, ux: 0, uz: 0, rail: 0, floor: 0, len: 0, w: 0, top: 0 };

// one frame record from a world
export function snap(W, prev) {
  const q = W.dig.qa, A = q.ARM; excFK(A.a1, A.a2, A.a3, fk);
  const f = { t: W.t, step: q.stepName, user: W.dig.user, sw: q.cur.sw, a1: A.a1, a2: A.a2, a3: A.a3, tgph: q.tg.ph, tgsw: q.tg.sw, L: [fk.L1, fk.L2, fk.L3], closed: fk.closed, r: q.cur.r, y: q.cur.y, ph: A.a1 + A.a2 + A.a3, load: q.load,
    cap: W.dig.load > 0 ? q.load / W.dig.load : 0, gmin: 1e9, hinge: 1e9, rails: 1e9, inBody: false, tip: [0, 0, 0], tipOver: false, tipGround: 0, truckReady: !!W.haul.ready, nTrucks: 0 };
  W.exc.root.updateMatrixWorld(true);
  const trucks = W.haul.trucks, beds = [];
  for (const T of trucks) { W.haul.bed(T, bedI); beds.push({ x: bedI.x, z: bedI.z, ux: bedI.ux, uz: bedI.uz, rail: bedI.rail, len: bedI.len, w: bedI.w }); }
  for (let i = 0; i < BKP.length; i++) for (const z of [-0.62, 0, 0.62]) {
    V.set(BKP[i][0], BKP[i][1], z); W.exc.bucket.localToWorld(V);
    const g = W.field.ground(V.x, V.z), c = V.y - g; f.gmin = Math.min(f.gmin, c); if (i === 0) f.hinge = Math.min(f.hinge, c);
    for (const b of beds) {   // over a bed (grown 0.3 m): height over its rails; inside its footprint below the rails: inside the walls
      const dx = V.x - b.x, dz = V.z - b.z, u = dx * b.ux + dz * b.uz, v = -dx * b.uz + dz * b.ux;
      if (Math.abs(u) < b.len / 2 + 0.3 && Math.abs(v) < b.w + 0.3) { f.rails = Math.min(f.rails, V.y - b.rail); if (Math.abs(u) < b.len / 2 && Math.abs(v) < b.w && V.y < b.rail) f.inBody = true; }
    }
  }
  W.exc.tip.getWorldPosition(V); f.tip = [V.x, V.y, V.z]; f.tipGround = V.y - W.field.ground(V.x, V.z);
  for (const b of beds) { const dx = V.x - b.x, dz = V.z - b.z; if (Math.abs(dx * b.ux + dz * b.uz) < b.len / 2 + 0.6 && Math.abs(-dx * b.uz + dz * b.ux) < b.w + 0.6) f.tipOver = true; }
  f.nTrucks = trucks.length;
  return f;
}

export function run(W, secs, each) {
  const F = []; let prev = null;
  for (let i = 0; i < secs / DT; i++) { W.step(DT); const f = snap(W, prev); F.push(f); prev = f; if (each) each(f, W); }
  return F;
}

// ------------------------------------------------------------------ analysis
const sgn = (v, e) => (v > e ? 1 : v < -e ? -1 : 0);
// per cylinder velocity series (model m/s), central between frames: v[i] = (L[i] - L[i-1]) / DT
export function series(F) {
  const v = [[], [], []], w = [];
  for (let i = 0; i < F.length; i++) {
    for (let c = 0; c < 3; c++) v[c].push(i ? (F[i].L[c] - F[i - 1].L[c]) / DT : 0);
    let d = i ? F[i].sw - F[i - 1].sw : 0; d = Math.atan2(Math.sin(d), Math.cos(d)); w.push(d / DT);
  }
  return { v, w };
}
// phases: runs of the same step name
export function phases(F) { const P = []; for (let i = 0; i < F.length; i++) { if (!P.length || P[P.length - 1].name !== F[i].step) P.push({ name: F[i].step, a: i, b: i }); P[P.length - 1].b = i; } return P; }
// bite starts: first frame of each 'drag' run that follows lower / reach (a re-aimed drag pass inside the same bite is not a new cycle)
export function cycles(F) {
  const P = phases(F), starts = [];
  for (let k = 0; k < P.length; k++) if (P[k].name === 'drag' && (k === 0 || P[k - 1].name !== 'drag')) {
    const prevCurl = (() => { for (let j = k - 1; j >= 0; j--) { if (P[j].name === 'curl') return true; if (P[j].name === 'dump' || P[j].name === 'swing') return false; } return false; })();
    starts.push({ i: P[k].a, k });
  }
  return starts;
}

const MOVE = { cyl: 0.03, sw: 2 * D2R }, REST = { cyl: 0.02, sw: 1 * D2R };
export function analyze(F, { skip = 12, label = '' } = {}) {
  const S = series(F), R = {}, names = ['boom', 'stick', 'bucket'];
  // 1. cylinder speeds
  R.speed = names.map((n, c) => { let ex = 0, re = 0; for (let i = skip * 30; i < F.length; i++) { const v = S.v[c][i]; if (v > 0) ex = Math.max(ex, v); else re = Math.max(re, -v); } return { name: n, ext: ex, ret: re, capE: CAPS[n][0], capR: CAPS[n][1], okE: ex <= CAPS[n][0] * 1.05, okR: re <= CAPS[n][1] * 1.05 }; });
  // 2. accelerations: biggest single frame velocity step
  R.accel = names.map((n, c) => { let m = 0, at = 0; for (let i = skip * 30 + 1; i < F.length; i++) { const d = Math.abs(S.v[c][i] - S.v[c][i - 1]); if (d > m) { m = d; at = i; } } return { name: n, dv: m, perS2: m / DT, t: F[at].t, step: F[at].step, ok: m <= 0.06 }; });
  // 3. reversals per cylinder per phase (a phase = a run of one step name); velocity deadband 0.015 m/s
  const P = phases(F).filter(p => p.a >= skip * 30 && p.b < F.length - 1), rev = {};   // (the phase still running at the end of the record is left out)
  for (const p of P) for (let c = 0; c < 3; c++) {
    let last = 0, n = 0; for (let i = p.a; i <= p.b; i++) { const s = sgn(S.v[c][i], 0.015); if (s && last && s !== last) n++; if (s) last = s; }
    const key = p.name; rev[key] = rev[key] || [0, 0, 0]; rev[key][c] = Math.max(rev[key][c], n);
  }
  R.rev = rev; R.revMax = Math.max(0, ...Object.values(rev).flat());
  // 4. dig stroke: stick angle from vertical (deg, + out from the machine, - tucked under) at the start and end of the fill
  const cy = cycles(F).filter(c => F[c.i].t >= skip);   const out = i => (F[i].a1 + F[i].a2 + Math.PI / 2) * R2D;
  R.stroke = cy.filter(c => phases(F)[c.k].b < F.length - 1).map(c => { const pp = phases(F), p = pp[c.k]; let tuck = 1e9; for (let i = p.a; i <= p.b; i++) tuck = Math.min(tuck, out(i)); return { t: F[c.i].t, start: out(p.a), end: out(p.b), minTuck: tuck, rStart: F[p.a].r, rEnd: F[p.b].r, dur: (p.b - p.a + 1) * DT }; });
  R.strokeOk = R.stroke.length > 0 && R.stroke.every(s => s.start >= 30 && s.start <= 45 && Math.abs(s.end) <= 10 && s.minTuck >= -12);
  // 5. bucket rotation: clear of both stops except the carry curl; dump opening
  { let mnLo = 1e9, mnHi = 1e9; for (let i = skip * 30; i < F.length; i++) { const a3 = F[i].a3, carry = F[i].tgph <= ARMK.PH.carry + 0.06; mnHi = Math.min(mnHi, LIM.a3[1] - a3); if (!carry) mnLo = Math.min(mnLo, a3 - LIM.a3[0]); }
    R.bucketClear = { lo: mnLo * R2D, hi: mnHi * R2D, ok: mnLo >= 8 * D2R && mnHi >= 8 * D2R };
    R.dump = []; for (const p of P) if (p.name === 'dump') { let mx = -1e9; for (let i = p.a; i <= p.b; i++) mx = Math.max(mx, F[i].a3); R.dump.push((mx - F[p.a].a3) * R2D); }   // the bucket joint's rotation from where the dump begins (carry curl) to its widest
    R.dumpOk = R.dump.length > 0 && R.dump.every(d => d >= 100 && d <= 120); }
  // 6. blending, per cycle (bite start to next bite start): whole 0.5 s intervals (a run of 2.2 s is four) with three or more functions moving, and the longest all-at-rest gap (truck waits excluded)
  R.blend = [];
  for (let c = 0; c + 1 < cy.length; c++) {
    const a = cy[c].i, b = cy[c + 1].i; let run3 = 0, n3 = 0, rest = 0, maxRest = 0, wait = 0, restSteps = '';
    for (let i = a; i < b; i++) {
      const mv = (S.w[i] && Math.abs(S.w[i]) > MOVE.sw ? 1 : 0) + [0, 1, 2].filter(k => Math.abs(S.v[k][i]) > MOVE.cyl).length;
      const rs = Math.abs(S.w[i]) < REST.sw && [0, 1, 2].every(k => Math.abs(S.v[k][i]) < REST.cyl);
      if (mv >= 3) run3++; else { n3 += Math.floor(run3 * DT / 0.5 + 1e-6); run3 = 0; }
      const waiting = F[i].step === 'hold' || F[i].step === 'cast';
      if (waiting) wait += DT;
      if (rs && !waiting) { rest++; if (rest * DT > maxRest) { maxRest = rest * DT; restSteps = F[i].step; } } else rest = 0;
    }
    n3 += Math.floor(run3 * DT / 0.5 + 1e-6);
    R.blend.push({ t: F[a].t, n3, maxRest, restStep: restSteps, wait, time: F[b].t - F[a].t });
  }
  R.blendOk = R.blend.length > 0 && R.blend.every(x => x.n3 >= 3 && x.maxRest <= 0.3);
  // 7. cycle time (drag start to drag start, no truck wait inside)
  R.cycle = R.blend.map(x => x.time - x.wait); R.cycleOk = R.cycle.length > 0 && R.cycle.every(t => t >= 14 && t <= 20);
  // 8. safety invariants over the whole run
  { let gmin = 1e9, hinge = 1e9, rails = 1e9, inBody = 0, bad = 0; let prevBite = false;
    for (let i = 0; i < F.length; i++) { const f = F[i], bite = BITE.has(f.step) || prevBite; prevBite = BITE.has(f.step);
      if (i < 5) continue;
      if (!bite) gmin = Math.min(gmin, f.gmin); hinge = Math.min(hinge, f.hinge); rails = Math.min(rails, f.rails); if (f.inBody) inBody++;
      if (![f.sw, f.a1, f.a2, f.a3, f.r, f.y].every(Number.isFinite)) bad++; }
    R.safety = { groundOutsideBite: gmin, hinge, overRails: rails, inBody, nan: bad, ok: gmin >= -0.02 && hinge >= 0.05 - 1e-6 && rails >= 0.4 - 0.1 && inBody === 0 && bad === 0 }; }
  // 9. joints inside limits, cylinders inside stroke
  { let a1 = 0, a2 = 0, a3 = 0, cyl = 0, open = 0; const e = 1e-6, K = ['boom', 'stick', 'bucket'];
    for (const f of F) { a1 = Math.max(a1, LIM.a1[0] - f.a1, f.a1 - LIM.a1[1]); a2 = Math.max(a2, LIM.a2[0] - f.a2, f.a2 - LIM.a2[1]); a3 = Math.max(a3, LIM.a3[0] - f.a3, f.a3 - LIM.a3[1]);
      for (let c = 0; c < 3; c++) cyl = Math.max(cyl, LIM.lmin[K[c]] - f.L[c], f.L[c] - LIM.lmax[K[c]]); if (!f.closed) open++; }
    R.limits = { a1, a2, a3, cyl, open, ok: a1 <= e && a2 <= e && a3 <= e && cyl <= e && open === 0 }; }
  // pour only over the body: frames where the load drops while a truck stands in the bay but the bucket is not over its body (a side cast has no truck ready)
  { let bad = 0, poured = 0; for (let i = 1; i < F.length; i++) { if (F[i - 1].cap - F[i].cap > 0.002 && F[i].step === 'dump') { poured++; if (F[i].truckReady && !F[i].tipOver) bad++; } }
    R.pour = { frames: poured, outside: bad, ok: bad === 0 }; }
  return R;
}

export function report(R, label = '') {
  const f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : String(v)), L = [];
  const mk = ok => (ok ? 'ok  ' : 'FAIL');
  L.push(`== ${label}`);
  for (const s of R.speed) L.push(`${mk(s.okE && s.okR)} speed ${s.name.padEnd(6)} ext ${f(s.ext)} (cap ${s.capE})  ret ${f(s.ret)} (cap ${s.capR}) m/s`);
  for (const s of R.accel) L.push(`${mk(s.ok)} accel ${s.name.padEnd(6)} max step ${f(s.dv, 3)} m/s per frame = ${f(s.perS2)} m/s2 at t ${f(s.t, 1)} (${s.step})`);
  L.push(`${mk(R.revMax <= 1)} reversals per phase (boom, stick, bucket): ` + Object.entries(R.rev).map(([k, v]) => `${k} ${v.join('/')}`).join('  '));
  L.push(`${mk(R.strokeOk)} stroke: ` + R.stroke.map(s => `${f(s.start, 0)}->${f(s.end, 0)} (min ${f(s.minTuck, 0)}, r ${f(s.rStart, 1)}->${f(s.rEnd, 1)}, ${f(s.dur, 1)}s)`).join('  '));
  L.push(`${mk(R.bucketClear.ok)} bucket clear of stops: low ${f(R.bucketClear.lo, 1)} deg (carry excepted), high ${f(R.bucketClear.hi, 1)} deg; dump rotation ${R.dump.map(d => f(d, 0)).join(', ')} ${mk(R.dumpOk)}`);
  L.push(`${mk(R.blendOk)} blending per cycle (n3 intervals, longest rest): ` + R.blend.map(b => `${b.n3}/${f(b.maxRest, 2)}${b.maxRest > 0.3 ? '@' + b.restStep : ''}`).join('  '));
  L.push(`${mk(R.cycleOk)} cycle time s: ` + R.cycle.map(t => f(t, 1)).join(' '));
  L.push(`${mk(R.safety.ok)} safety: ground (outside bite) ${f(R.safety.groundOutsideBite)} m, hinge ${f(R.safety.hinge)} m, over rails ${f(R.safety.overRails)} m, inBody frames ${R.safety.inBody}, nan ${R.safety.nan}`);
  L.push(`${mk(R.pour.ok)} load pours only over the body: ${R.pour.frames} pouring frames, ${R.pour.outside} outside`);
  L.push(`${mk(R.limits.ok)} limits: a1 ${f(R.limits.a1, 4)} a2 ${f(R.limits.a2, 4)} a3 ${f(R.limits.a3, 4)} cyl ${f(R.limits.cyl, 4)} open ${R.limits.open}`);
  return L.join('\n');
}
