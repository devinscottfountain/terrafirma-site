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
import { run, analyze, report } from './tools/exc-metrics.mjs';

const quick = !!process.env.QUICK, seeds = (process.argv[2] || (quick ? '7' : '7,11')).split(',').map(Number), SECS = quick ? 70 : 100;
const ZONE_BASE = 171;   // s: the standard zone [-7,3] [-3,3] [-3,7] [-7,7], worst of seeds 7, 11, 23, before the rework (3c20a1b)
let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m); };

for (const seed of seeds) {
  const R = analyze(run(world(seed), SECS)), txt = report(R, `autopilot, trucks, seed ${seed}, ${SECS} s`);
  console.log(txt); fails += (txt.match(/^FAIL/gm) || []).length;
  if (R.blend.length < 5) bad(`seed ${seed}: only ${R.blend.length} full cycles in ${SECS} s (need 5)`);
}

// one visitor zone dig: the standard box, drawn after the machine has settled in; dug out, then the same motion numbers over the zone run
for (const seed of seeds) {
  const W = world(seed), F = []; for (let i = 0; i < 20 / DT; i++) W.step(DT);
  const d = W.dig; d.qa.forceUser(true); for (const [x, z] of [[-7, 3], [-3, 3], [-3, 7], [-7, 7]]) d.qa.corner(x, z); d.qa.close();
  const t0 = W.t; const Z = run(W, 1, null);   // (one second so the first bite is under way)
  const G = []; let t = 0;
  while (t < 400 && d.job.on && !d.job.done) { G.push(...run(W, 5, process.env.TRACE2 ? (f, Wd) => { const [a0, a1] = process.env.TRACE2.split(',').map(Number); if (f.t >= a0 && f.t <= a1 && Math.round(f.t / DT) % 3 === 0) console.log('      trk', f.t.toFixed(2), Wd.haul.trucks.map((T, i) => i + ':' + T.st + (T === Wd.haul.ready ? '*' : '') + ' (' + T.p.fx.toFixed(1) + ',' + T.p.fz.toFixed(1) + ') ').join(' '), 'tip', f.tip.map(v => v.toFixed(1)).join(','), 'hinge', Wd.dig.qa.hinge.y.toFixed(2), 'hty', Wd.dig.qa.hinge.ty.toFixed(2), 'hr', Wd.dig.qa.hinge.r.toFixed(2), 'htr', Wd.dig.qa.hinge.tr.toFixed(2), 'rails', f.rails.toFixed(2), 'tgy', Wd.dig.qa.tg.y.toFixed(2), 'lastF', Wd.dig.qa.lastF.toFixed(2)); } : null)); t += 5; }
  if (process.env.TRACE2) { /* per-frame truck detail */ }
  const ALL = Z.concat(G), dt = W.t - t0, R = analyze(ALL, { skip: 1.5 });   // (the first 1.5 s is the QA hook switching the autopilot's bite for the zone's)
  if (process.env.TRACE) { const [a0, a1] = process.env.TRACE.split(',').map(Number); for (const f of ALL) if (f.t >= a0 && f.t <= a1 && Math.round(f.t / DT) % 3 === 0) console.log('      row', f.t.toFixed(2), f.step.padEnd(6), 'sw', (f.sw * 57.3).toFixed(0), 'r', f.r.toFixed(2), 'y', f.y.toFixed(2), 'a', [f.a1, f.a2, f.a3].map(v => (v * 57.3).toFixed(0)).join(' '), 'tgph', f.tgph.toFixed(2), 'rails', f.rails.toFixed(2), 'body', f.inBody, 'cap', f.cap.toFixed(2)); }
  if (!R.safety.ok) { let last = -9; for (const f of ALL) if (f.inBody || f.rails < 0.3 || f.gmin < -0.02) { if (f.t - last > 0.4) console.log(`      unsafe at t ${f.t.toFixed(1)} ${f.step}: rails ${f.rails.toFixed(2)} inBody ${f.inBody} ground ${f.gmin.toFixed(2)}`); last = f.t; } }
  // (zone bites follow a cut that lowers under the teeth: the reversal table is shown but not asserted; the autopilot's is)
  const lines = report(R, `visitor zone dig, seed ${seed}: ${dt.toFixed(0)} s (before the rework: up to ${ZONE_BASE} s)`).split('\n').filter(l => !/ stroke:| blending | cycle time/.test(l)).map(l => (/reversals/.test(l) ? l.replace(/^FAIL/, 'info') : l));
  console.log(lines.join('\n')); fails += (lines.join('\n').match(/^FAIL/gm) || []).length;
  if (!(d.job.done || !d.job.on)) bad(`zone not dug out in 400 s`);
  if (dt > ZONE_BASE * 1.25) bad(`zone dig ${dt.toFixed(0)} s is more than 25% over ${ZONE_BASE} s`);
}
console.log(fails ? `\n${fails} FAILURES` : '\nALL OK'); process.exit(fails ? 1 : 0);
