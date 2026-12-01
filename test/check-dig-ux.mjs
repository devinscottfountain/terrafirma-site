// check-dig-ux.mjs: the dig game's rectangle zone and its Stop, on the real sim headless (node test/check-dig-ux.mjs)
//  1. snapping: random drags and clicks give a grid-aligned rectangle of legal size (corners on the 1 m grid, RECT.min..max a side, volume capped)
//  2. pit shape: a finished zone has ONE flat floor at rc.floor, the walls are the rectangle's edges, and the ground outside it is untouched
//  3. stop at reach / drag / curl (lift) / swing / dump: the machine finishes the motion and goes idle; no NaN, no jump, the bucket is out of the
//     ground within a few seconds and stays out, the zone is gone (nothing queued), the trucks carry on
//  4. a new drag while one runs replaces it (no queue); a stop while idle does nothing
import { world, DT } from './tools/exc-world.mjs';
import { RECT } from '../solutions/sol-game.js';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const W0 = () => { const W = world(7); for (let i = 0; i < 8 / DT; i++) W.step(DT); W.dig.qa.forceUser(true); return W; };

// 1. snapping
{
  const W = W0(), dg = W.dig; let n = 0, bad = 0, seed = 12345; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 400; i++) {
    const ax = -14 + rnd() * 20, az = -2 + rnd() * 18, drag = rnd() < 0.7, bx = ax + (rnd() - 0.5) * 12, bz = az + (rnd() - 0.5) * 12;
    const r = drag ? dg.qa.rect(ax, az, bx, bz) : dg.qa.rect(ax, az); if (!r) continue; n++;
    const w = r.x1 - r.x0, h = r.z1 - r.z0;
    const g = [r.x0, r.z0, r.x1, r.z1].every(v => near(v, Math.round(v / RECT.grid) * RECT.grid));
    if (!g || w < RECT.min - 1e-6 || h < RECT.min - 1e-6 || w > RECT.max + 1e-6 || h > RECT.max + 1e-6 || !(r.vol <= RECT.vmax + 1e-6 || (w <= RECT.min + 1e-6 && h <= RECT.min + 1e-6)) || !(r.top > r.floor)) { bad++; if (bad < 4) console.log('  bad', JSON.stringify(r)); }
  }
  ok(n > 150, `snapping: only ${n} of 400 random presses made a rectangle`); ok(bad === 0, `snapping: ${bad} of ${n} rectangles off grid or out of size`);
  console.log(`snapping: ${n} rectangles from 400 random presses, ${bad} bad (grid ${RECT.grid} m, side ${RECT.min} to ${RECT.max} m, at most ${RECT.vmax} m3)`);
  // a click is the default square centred on the press (to the grid); where the ground or the reach does not allow that it is the nearest that fits
  let sq = 0, cl = 0, ce = 0; for (let x = -12; x <= -2; x += 1.3) for (let z = 4; z <= 12; z += 1.7) {
    const c = dg.qa.rect(x, z); if (!c) continue; cl++; const w = c.x1 - c.x0, h = c.z1 - c.z0;
    ok(w >= RECT.min - 1e-6 && h >= RECT.min - 1e-6 && w <= RECT.def + 1e-6 && h <= RECT.def + 1e-6, `click ${x},${z}: ${w} x ${h}`);
    if (near(w, RECT.def) && near(h, RECT.def)) sq++;
    if (Math.abs((c.x0 + c.x1) / 2 - x) <= RECT.grid / 2 + 1e-6 && Math.abs((c.z0 + c.z1) / 2 - z) <= RECT.grid / 2 + 1e-6) ce++;
  }
  ok(sq > 3, 'few clicks made the default square'); ok(ce > cl / 2, `only ${ce} of ${cl} clicks centred on the press`);
  console.log(`clicks: ${cl} rectangles, ${sq} the default ${RECT.def} x ${RECT.def} m (the rest shrunk to the ground and the reach, min ${RECT.min} m), ${ce} centred on the press to the grid (the rest moved to fit)`);
}

// 2. pit shape
for (const [x, z] of [[-6, 6], [-9, 9], [-3, 8]]) {
  const W = W0(), dg = W.dig, F = W.field, before = []; for (let X = -16; X <= 8; X += 0.25) for (let Z = 0; Z <= 18; Z += 0.25) before.push([X, Z, F.at(X, Z)]);
  const r = dg.qa.rect(x, z); if (!r) { ok(false, `pit ${x},${z}: no rectangle`); continue; }
  dg.qa.click(x, z); for (let i = 0; i < 250 / DT && !dg.job.done; i++) W.step(DT); for (let i = 0; i < 5 / DT; i++) W.step(DT);
  const done = dg.job.done && dg.zoneStats().k > 0.97; ok(done, `pit ${x},${z}: the zone did not finish (k ${dg.zoneStats().k.toFixed(2)})`);
  if (!done) continue;
  let maxFloor = 0, outside = 0, cells = 0, hi = -1e9;
  for (const [X, Z, h0] of before) {
    const inside = X > r.x0 + 0.01 && X < r.x1 - 0.01 && Z > r.z0 + 0.01 && Z < r.z1 - 0.01, edge = X >= r.x0 - 0.5 && X <= r.x1 + 0.5 && Z >= r.z0 - 0.5 && Z <= r.z1 + 0.5;
    const h = F.ground(X, Z);
    if (inside) { cells++; maxFloor = Math.max(maxFloor, Math.abs(h - r.floor)); hi = Math.max(hi, h); }
    else if (!edge) outside = Math.max(outside, Math.abs(F.at(X, Z) - h0));
  }
  ok(maxFloor < 0.03, `pit ${x},${z}: the floor is not flat (worst ${maxFloor.toFixed(3)} m off rc.floor over ${cells} cells)`);
  ok(outside < 1e-6, `pit ${x},${z}: the ground outside changed by ${outside.toFixed(4)} m`);
  console.log(`pit ${r.x1 - r.x0}x${r.z1 - r.z0} m at ${r.x0},${r.z0}: floor flat to ${(maxFloor * 1000).toFixed(1)} mm over ${cells} cells, ground outside untouched (${outside.toExponential(1)})`);
}

// 3. stop at each phase
for (const phase of ['reach', 'drag', 'curl', 'swing', 'dump']) {
  const W = W0(), dg = W.dig, T = dg.tip; dg.qa.click(-6, 6);
  let hit = false; for (let i = 0; i < 200 / DT; i++) { W.step(DT); if (dg.qa.stepName === phase) { hit = true; break; } }
  if (!hit) { ok(false, `stop ${phase}: the phase never came`); continue; }
  for (let i = 0; i < 0.4 / DT; i++) W.step(DT);   // a moment into it
  const was = dg.running; dg.stop();
  ok(was && !dg.running, `stop ${phase}: running ${was} -> ${dg.running}`);
  let px = T.x, py = T.y, pz = T.z, bx = dg.body.x, bz = dg.body.z, nan = false, jump = 0, under = 0, firstOut = -1, t = 0, tIdle = -1;
  // until it is idle (the autopilot takes the machine back some seconds after that, as it always did) and 2 s past it
  for (let i = 0; i < 40 / DT && !(tIdle >= 0 && t - tIdle > 2); i++) {
    W.step(DT); t += DT;
    const v = [T.x, T.y, T.z, dg.body.x, dg.body.z, dg.body.yaw, dg.qa.load]; if (v.some(q => !Number.isFinite(q))) nan = true;
    jump = Math.max(jump, Math.hypot(T.x - px, T.y - py, T.z - pz), Math.hypot(dg.body.x - bx, dg.body.z - bz) * 3); px = T.x; py = T.y; pz = T.z; bx = dg.body.x; bz = dg.body.z;
    const gnd = W.field.ground(T.x, T.z), ing = T.y < gnd - 0.05;
    if (!ing && firstOut < 0) firstOut = t; if (ing && firstOut >= 0) under = Math.max(under, gnd - T.y);
    if (tIdle < 0 && dg.step === 'user:idle') tIdle = t; else if (tIdle >= 0 && dg.step !== 'user:idle') { ok(false, `stop ${phase}: left idle at ${t.toFixed(1)} s (${dg.step})`); break; }
  }
  const st = dg.step, idle = tIdle >= 0;
  ok(!nan, `stop ${phase}: NaN`); ok(jump < 0.6, `stop ${phase}: a ${jump.toFixed(2)} m jump in one frame`);
  ok(under < 0.05, `stop ${phase}: the bucket went back under the ground by ${under.toFixed(2)} m`); ok(firstOut >= 0 && firstOut < 8, `stop ${phase}: the bucket was out of the ground only after ${firstOut.toFixed(1)} s`);
  ok(idle && !dg.op.on, `stop ${phase}: not idle within 40 s (step ${st}, op.on ${dg.op.on})`);
  ok(!dg.running && (!dg.job.on || dg.job.done), `stop ${phase}: zone still live`); ok(!dg.queued.on, `stop ${phase}: something queued`);
  for (const tk of W.trucks) ok([tk.root.position.x, tk.root.position.y, tk.root.position.z].every(Number.isFinite), `stop ${phase}: a truck has NaN`);
  console.log(`stop at ${phase}: idle after ${tIdle.toFixed(1)} s, out of the ground in ${firstOut.toFixed(1)} s, worst frame step ${jump.toFixed(2)} m, under ${under.toFixed(2)} m, step ${st}`);
}

// 4. a new drag replaces the zone (no queue); a stop while idle does nothing
{
  const W = W0(), dg = W.dig; ok(dg.stop() === false, 'stop while idle must do nothing');
  dg.qa.click(-6, 6); for (let i = 0; i < 12 / DT; i++) W.step(DT);
  const a = { x0: dg.job.rc.x0, z0: dg.job.rc.z0 }; dg.qa.click(-10, 8); for (let i = 0; i < 1 / DT; i++) W.step(DT);
  ok(dg.job.on && (dg.job.rc.x0 !== a.x0 || dg.job.rc.z0 !== a.z0), 'a new zone replaces the old one'); ok(!dg.queued.on, 'no queue after a new zone');
  console.log('a new zone replaces the running one, no queue');
}
console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
