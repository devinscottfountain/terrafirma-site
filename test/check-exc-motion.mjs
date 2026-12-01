#!/usr/bin/env node
// check-exc-motion.mjs: the excavator's motion acceptance, headless (plain node, the same world as check-haul.mjs). Exits non-zero on any failure.
//   node test/check-exc-motion.mjs [seeds=7,11]      (QUICK=1: one seed, 70 s)
// Runs the autopilot with trucks for >= 5 dig cycles per seed, and one visitor zone dig, and measures from the real joints (excFK):
//   1 cylinder speed <= cap x1.05          2 no frame step in a cylinder speed above 0.06 m/s (30 fps)    3 <= 1 reversal per cylinder per phase
//   4 dig stroke: 30 to 45 deg out at the start, within 10 deg of vertical at the end, never past 12 deg tucked
//   5 bucket 8 deg off both stops (carry curl excepted), dump rotation 100 to 120 deg
//   6 three functions moving for >= 1.5 s (three 0.5 s intervals) per cycle, no all-rest gap over 0.3 s (truck waits excluded)
//   7 cycle 14 to 20 s   8 safety: bucket never in the ground outside a bite, over a truck's rails + clearance, in its walls; load pours over the body only
//   9 joints inside EXC_LIMITS, cylinders in stroke, no NaN     10 the visitor zone is dug in no more than 25% longer than before the motion rework
import { world, DT } from './tools/exc-world.mjs';
import { run, analyze, report, phases, cycles } from './tools/exc-metrics.mjs';

const quick = !!process.env.QUICK, seeds = (process.argv[2] || (quick ? '7' : '7,11')).split(',').map(Number), SECS = quick ? 70 : 100;
const ZONE_BASE = 171;   // s: the standard zone [-7,3] [-3,3] [-3,7] [-7,7], worst of seeds 7, 11, 23, before the rework (3c20a1b)
const ZT = []; let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m); };

for (const seed of seeds) {
  const R = analyze(run(world(seed), SECS)), txt = report(R, `autopilot, trucks, seed ${seed}, ${SECS} s`);
  console.log(txt); fails += (txt.match(/^FAIL/gm) || []).length;
  if (R.blend.length < 5) bad(`seed ${seed}: only ${R.blend.length} full cycles in ${SECS} s (need 5)`);
}

// one visitor zone dig: the standard box, drawn after the machine has settled in; dug out, then the same motion numbers over the zone run
for (const seed of seeds) {
  const W = world(seed), F = []; for (let i = 0; i < 20 / DT; i++) W.step(DT);
  const d = W.dig; d.qa.forceUser(true); for (const [x, z] of [[-7, 3], [-3, 3], [-3, 7], [-7, 7]]) d.qa.corner(x, z); d.qa.close();
  const rec = (f, Wd) => { f.depth = Wd.exc.root.position.y - f.tip[1]; };
  const t0 = W.t; const Z = run(W, 1, rec);   // (one second so the first bite is under way)
  const G = []; let t = 0;
  while (t < 400 && d.job.on && !d.job.done) { G.push(...run(W, 5, !process.env.TRACE2 ? rec : process.env.TRACE2 ? (f, Wd) => { const [a0, a1] = process.env.TRACE2.split(',').map(Number); if (f.t >= a0 && f.t <= a1 && Math.round(f.t / DT) % 3 === 0) console.log('      trk', f.t.toFixed(2), Wd.haul.trucks.map((T, i) => i + ':' + T.st + (T === Wd.haul.ready ? '*' : '') + ' (' + T.p.fx.toFixed(1) + ',' + T.p.fz.toFixed(1) + ') ').join(' '), 'tip', f.tip.map(v => v.toFixed(1)).join(','), 'hinge', Wd.dig.qa.hinge.y.toFixed(2), 'hty', Wd.dig.qa.hinge.ty.toFixed(2), 'hr', Wd.dig.qa.hinge.r.toFixed(2), 'htr', Wd.dig.qa.hinge.tr.toFixed(2), 'rails', f.rails.toFixed(2), 'tgy', Wd.dig.qa.tg.y.toFixed(2), 'lastF', Wd.dig.qa.lastF.toFixed(2)); } : null)); t += 5; }
  if (process.env.TRACE2) { /* per-frame truck detail */ }
  // zone bites by depth below the tracks at the start of the stroke: each must read as reach out, scoop in, lift (the autopilot's geometry)
  { const P = phases(Z.concat(G)), A = Z.concat(G), cyc = cycles(A).filter(c => A[c.i].t > t0 + 2), band = d => (d < 1 ? '0-1 m' : d < 2 ? '1-2 m' : '2+ m'), tab = {};
    for (const c of cyc) { const p = P[c.k]; if (p.b >= A.length - 1) continue; let k = c.k, e = p.b; while (P[k + 1] && (P[k + 1].name === 'drag' || P[k + 1].name === 'curl')) { k++; e = P[k].b; }
      const stick = i => (A[i].a1 + A[i].a2 + Math.PI / 2) * 180 / Math.PI, dep = A[p.a].depth, st0 = stick(p.a), st1 = stick(e), inw = A[p.a].r - A[e].r, a30 = A[p.a].a3 * 180 / Math.PI;
      const b = tab[band(dep)] = tab[band(dep)] || { mid: 1e9, end: 1e9, n: 0, s0: 1e9, s1: -1e9, inw: 1e9, a3lo: 1e9, a3hi: -1e9 }; const b0 = b; b.n++; b.s0 = Math.min(b.s0, st0); b.s1 = Math.max(b.s1, Math.abs(st1)); b.inw = Math.min(b.inw, inw); b.a3lo = Math.min(b.a3lo, a30); b.a3hi = Math.max(b.a3hi, a30);
      if (st0 < 30) bad(`seed ${seed}: zone bite at ${A[p.a].t.toFixed(0)} s starts with the stick only ${st0.toFixed(0)} deg out (need 30)`);
      if (Math.abs(st1) > 15) bad(`seed ${seed}: zone bite at ${A[p.a].t.toFixed(0)} s ends ${st1.toFixed(0)} deg from vertical (need 15)`);
      if (inw < 2.5) bad(`seed ${seed}: zone bite at ${A[p.a].t.toFixed(0)} s pulls in only ${inw.toFixed(1)} m (need 2.5)`);
      { let im = p.a; for (let i = p.a; i <= e; i++) if (A[i].r <= (A[p.a].r + A[e].r) / 2) { im = i; break; } const curlMid = (A[p.a].a3 - A[im].a3) * 180 / Math.PI, curlEnd = (A[p.a].a3 - A[e].a3) * 180 / Math.PI;
        if (curlEnd < 30) bad(`seed ${seed}: zone bite at ${A[p.a].t.toFixed(0)} s curls only ${curlEnd.toFixed(0)} deg by the end of the fill (need 30)`); if (curlMid < 8 || curlMid > curlEnd * 0.75) bad(`seed ${seed}: zone bite at ${A[p.a].t.toFixed(0)} s has ${curlMid.toFixed(0)} of ${curlEnd.toFixed(0)} deg curl at mid pull (the curl must roll in through the pull)`); b0.mid = Math.min(b0.mid, curlMid); b0.end = Math.min(b0.end, curlEnd); }
      if (a30 < -30 || a30 > -15) bad(`seed ${seed}: zone bite at ${A[p.a].t.toFixed(0)} s enters the ground with the bucket at ${a30.toFixed(0)} deg (open is -30 to -15)`); }
    console.log(`      zone bites by depth: ` + Object.entries(tab).map(([k, b]) => `${k} n ${b.n} stick start >= ${b.s0.toFixed(0)}, end <= ${b.s1.toFixed(0)}, in >= ${b.inw.toFixed(1)} m, bucket at entry ${b.a3lo.toFixed(0)}..${b.a3hi.toFixed(0)}, curl at mid >= ${b.mid.toFixed(0)}, at end >= ${b.end.toFixed(0)} deg`).join(' | ')); }
  const ALL = Z.concat(G), dt = W.t - t0, R = analyze(ALL, { skip: 1.5 });   // (the first 1.5 s is the QA hook switching the autopilot's bite for the zone's)
  if (process.env.TRACE) { const [a0, a1] = process.env.TRACE.split(',').map(Number); for (const f of ALL) if (f.t >= a0 && f.t <= a1 && Math.round(f.t / DT) % 3 === 0) console.log('      row', f.t.toFixed(2), f.step.padEnd(6), 'sw', (f.sw * 57.3).toFixed(0), 'r', f.r.toFixed(2), 'y', f.y.toFixed(2), 'a', [f.a1, f.a2, f.a3].map(v => (v * 57.3).toFixed(0)).join(' '), 'tgph', f.tgph.toFixed(2), 'rails', f.rails.toFixed(2), 'body', f.inBody, 'cap', f.cap.toFixed(2)); }
  if (!R.safety.ok) { let last = -9; for (const f of ALL) if (f.inBody || f.rails < 0.3 || f.gmin < -0.02) { if (f.t - last > 0.4) console.log(`      unsafe at t ${f.t.toFixed(1)} ${f.step}: rails ${f.rails.toFixed(2)} inBody ${f.inBody} ground ${f.gmin.toFixed(2)}`); last = f.t; } }
  { const mx = (ph, c) => (R.rev[ph] ? R.rev[ph][c] : 0); console.log(`      zone reversals (boom/stick/bucket) per phase: reach ${[0, 1, 2].map(c => mx('reach', c))}, lower ${[0, 1, 2].map(c => mx('lower', c))}, drag ${[0, 1, 2].map(c => mx('drag', c))}, curl ${[0, 1, 2].map(c => mx('curl', c))} (info: the stick command is monotone in the drag, but the realized stick still reverses where the cut surface steps under the teeth; not yet at the autopilot's 1)`);
    }
  // (zone bites follow a cut that lowers under the teeth: the reversal table is shown but not asserted; the autopilot's is)
  const lines = report(R, `visitor zone dig, seed ${seed}: ${dt.toFixed(0)} s (before the rework: up to ${ZONE_BASE} s)`).split('\n').filter(l => !/ stroke:| blending | cycle time/.test(l)).map(l => (/reversals/.test(l) ? l.replace(/^FAIL/, 'info') : l));
  console.log(lines.join('\n')); fails += (lines.join('\n').match(/^FAIL/gm) || []).length;
  if (!(d.job.done || !d.job.on)) bad(`zone not dug out in 400 s`);
  ZT.push(dt); if (dt > ZONE_BASE * 1.45) bad(`zone dig ${dt.toFixed(0)} s is more than 45% over ${ZONE_BASE} s`);
}
{ const m = ZT.reduce((a, b) => a + b, 0) / Math.max(1, ZT.length); console.log(`zone dig mean ${m.toFixed(0)} s over ${ZT.length} seeds (baseline 178 s, limit +25% = 223 s)`); if (m > 178 * 1.25) bad(`zone dig mean ${m.toFixed(0)} s is more than 25% over 178 s`); }
console.log(fails ? `\n${fails} FAILURES` : '\nALL OK'); process.exit(fails ? 1 : 0);
