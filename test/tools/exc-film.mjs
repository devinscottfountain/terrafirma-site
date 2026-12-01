// exc-film.mjs: filmstrip frames of one dig cycle at fixed phase points, same camera (Orchestration view, 1440x900), plus a side-on QA camera.
//   node test/tools/exc-film.mjs <auto|zone> <tag> [root=this repo]     -> test/out/film-<mode>-<tag>-<view>-NN.png (12 frames per view)
// Pass 1 steps the sim headless in the page (no rendering) and records the cycle; pass 2 replays the same sim from a fresh page and
// renders at the phase points. The sim is deterministic with ?solseed=7&demo=0 (the scene's own loop is stopped, only the stepping advances it).
import fs from 'node:fs';
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const [mode = 'auto', tag = 'after', rootArg] = process.argv.slice(2);
const ROOT = rootArg || new URL('../../', import.meta.url).pathname.replace(/\/$/, ''), out = new URL('../out/', import.meta.url).pathname; fs.mkdirSync(out, { recursive: true });
const { serve, ORIGIN } = await import(`${ROOT}/test/lib/serve.mjs`);
const NAMES = ['bite start', 'mid fill', 'end of fill', 'breakout', 'swing 25', 'swing 50', 'swing 75', 'over the body', 'mid dump', 'empty', 'return 50', 'next bite'];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function open() {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await serve(ctx, { det: true });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('pageerror', String(e).slice(0, 300)));
  await p.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => (f.name === 'loop' ? 0 : r(f)); });
  await p.goto(`${ORIGIN}/test/home.html?qa&demo=0&solseed=7`, { waitUntil: 'load', timeout: 240000 });
  await p.waitForFunction(() => window.TFSolutions?.sol && window.TFSolutions.warmed !== false, null, { timeout: 180000 });
  await p.evaluate(() => document.querySelector('.sol').scrollIntoView());
  await p.click('button[data-tab="execution"]').catch(() => {});
  await p.waitForTimeout(2500);
  return p;
}
// the visitor zone is drawn once the machine has settled (20 s of autopilot first, as in check-exc-motion.mjs)
const zoneJS = `(() => { const q = window.TFSolutions.sol.qa.dig.qa; q.forceUser(true); for (const [x, z] of ${process.env.ZONE || '[[-7, 3], [-3, 3], [-3, 7], [-7, 7]]'}) q.corner(x, z); q.close(); })()`;

// pass 1: record
let p = await open();
const rec = await p.evaluate(async ({ mode, zoneJS, secs }) => {
  const s = window.TFSolutions.sol, d = s.qa.dig, q = d.qa; window.gsap?.ticker?.sleep?.(); s.stop?.();
  const R = [], dt = 1 / 30; let zoned = false;
  for (let i = 0; i < (mode === 'zone' ? secs : 46) * 30; i++) {
    if (mode === 'zone' && !zoned && i >= 20 * 30) { eval(zoneJS); zoned = true; }
    s.renderNow(dt);
    R.push([i, q.stepName, q.cur.sw, q.cur.r, q.load]);
  }
  return R;
}, { mode, zoneJS, secs: +(process.env.SECS || 100) });
await p.context().close();
// bucket cycle: from a drag start (after a dump, or the first one after the zone) to the next drag start after the next dump; the second such cycle
const T = rec, drs = [];
for (let i = 1; i < T.length; i++) if (T[i][1] === 'drag' && T[i - 1][1] !== 'drag') drs.push(i);
const dumpAfter = i => { for (let j = i; j < T.length; j++) if (T[j][1] === 'dump') return j; return -1; };
const cyc = []; let lastDump = -1;   // [first drag start after a dump, the first one after the next dump]
for (let k = 0; k < drs.length; k++) { const dpi = dumpAfter(drs[k]); if (dpi < 0) break; if (dpi === lastDump) continue; lastDump = dpi; const n = drs.findIndex(x => x > dpi); if (n < 0) break; cyc.push([drs[k], drs[n]]); }
console.log('record', T.length, 'frames, drag starts', drs.length, 'cycles', JSON.stringify(cyc));
const [a, e] = mode === 'zone' ? (cyc.find(c => c[0] >= 20 * 30 + 30 + (+process.env.AFTER || 0) * 30) || cyc[1]) : (cyc[1] || cyc[0]);   // zone: first cycle that starts after the zone was drawn
// phase points (frame indices)
const dragEnd = (() => { let j = a; for (let i = a; i < e; i++) if (T[i][1] === 'drag') j = i; return j; })();   // last drag frame before the dump
const swS = (() => { for (let i = dragEnd; i < e; i++) if (T[i][1] === 'swing') return i; return dragEnd + 5; })();
const dmS = (() => { for (let i = swS; i < e; i++) if (T[i][1] === 'dump') return i; return swS + 30; })();
const pourS = (() => { for (let i = dmS; i < e; i++) if (T[i][4] < T[i - 1][4] - 1e-4) return i; return dmS + 8; })();
const emptyAt = (() => { for (let i = pourS; i < e; i++) if (T[i][4] < 1e-3) return i; return pourS + 20; })();
const bkS = (() => { for (let i = emptyAt; i < e; i++) if (T[i][1] === 'back') return i; return emptyAt + 5; })();
const swAng = (i, j, f) => { const s0 = T[i][2], s1 = T[j][2]; const target = s0 + (s1 - s0) * f; let best = i, bd = 1e9; for (let k = i; k <= j; k++) { const d = Math.abs(T[k][2] - target); if (d < bd) { bd = d; best = k; } } return best; };
const r0 = T[a][3], rEnd = T[dragEnd][3];
const midFill = (() => { for (let i = a; i <= dragEnd; i++) if (T[i][3] <= (r0 + rEnd) / 2) return i; return Math.round((a + dragEnd) / 2); })();
const pts = [a, midFill, dragEnd, Math.min(dragEnd + 18, swS + 10), swAng(swS, dmS, 0.25), swAng(swS, dmS, 0.5), swAng(swS, dmS, 0.75), pourS, Math.round((pourS + emptyAt) / 2), emptyAt + 3, swAng(bkS, e, 0.5), e];
console.log(mode, tag, 'cycle frames', a, '->', e, 'points', pts.join(' '));
fs.writeFileSync(`${out}film-${mode}-${tag}-points.json`, JSON.stringify({ names: NAMES, pts, t: pts.map(i => +(i / 30).toFixed(2)) }));

// pass 2: replay and shoot
p = await open();
await p.evaluate(() => { const s = window.TFSolutions.sol; window.gsap?.ticker?.sleep?.(); s.stop?.(); });
let frame = 0, k = 0;
const shoot = async (view, n) => {
  if (view === 'side') await p.evaluate(() => {   // QA camera: square on to the arm's plane, following the swing, 30 m away
    const s = window.TFSolutions.sol, d = s.qa.dig, q = d.qa, a = d.body.yaw + q.cur.sw, dx = Math.cos(a), dz = -Math.sin(a);
    s.qa.camHold({ tx: d.body.x + dx * 4.5, ty: 3.5, tz: d.body.z + dz * 4.5, dist: 30, yaw: a, pitch: 0.08, fov: 40 });
    s.renderNow(0);
  });
  else await p.evaluate(() => { const s = window.TFSolutions.sol; s.qa.camHold(null); s.renderNow(0); });
  await p.screenshot({ path: `${out}film-${mode}-${tag}-${view}-${String(n).padStart(2, '0')}.png` });
};
const total = pts[pts.length - 1];
for (let f = 0; f <= total + 1 && k < pts.length; f++) {
  await p.evaluate(({ mode, zoneJS, f }) => { const s = window.TFSolutions.sol; if (mode === 'zone' && f === 20 * 30) eval(zoneJS); s.renderNow(1 / 30); }, { mode, zoneJS, f });
  while (k < pts.length && pts[k] === f) { await shoot('main', k); await shoot('side', k); k++; }
}
await p.context().close(); await b.close();
console.log('frames written for', mode, tag);
