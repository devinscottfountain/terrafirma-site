// exc-trace.mjs: steps the Solutions scene at 1/30 s by hand and logs the excavator per frame (serve-from-disk route helper, no port).
//   node test/tools/exc-trace.mjs <tag> [secs=70]  -> test/out/<tag>-trace.json rows: [t, step, swing, a1, a2, a3, r, y, ph, boomCyl, stickCyl, bucketCyl, load]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import { serve, ORIGIN } from '../lib/serve.mjs';
const [tag, secs = '70'] = process.argv.slice(2), out = new URL('../out/', import.meta.url).pathname; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); await serve(ctx, { det: true });
const p = await ctx.newPage();
p.on('pageerror', e => console.log('pageerror', String(e).slice(0, 300)));
await p.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => (f.name === 'loop' ? 0 : r(f)); });   // the scene's own loop never runs: only the stepping below advances it
await p.goto(`${ORIGIN}/test/home.html?qa&demo=0&solseed=7`, { waitUntil: 'load' });
await p.waitForFunction(() => window.TFSolutions?.sol && window.TFSolutions.warmed !== false, null, { timeout: 180000 });
await p.evaluate(() => document.querySelector('.sol').scrollIntoView());
await p.click('button[data-tab="orchestration"]').catch(() => {});
await p.waitForTimeout(2500);
const rows = await p.evaluate(async (secs) => {
  const s = window.TFSolutions.sol, q = s.qa.dig.qa, K = await import('/solutions/sol-machines.js');
  window.gsap?.ticker?.sleep?.(); s.stop?.();
  const rows = [], dt = 1 / 30;
  for (let i = 0; i < secs * 30; i++) {
    (s.renderNow || s.step).call(s, dt);
    const A = q.ARM, k = K.excKinematics(A.a1, A.a2, A.a3);
    rows.push([+(i * dt).toFixed(3), q.stepName, q.cur.sw, A.a1, A.a2, A.a3, q.cur.r, q.cur.y, q.cur.ph, k.boomCyl, k.stickCyl, k.bucketCyl, q.load]);
  }
  return rows;
}, +secs);
fs.writeFileSync(`${out}${tag}-trace.json`, JSON.stringify(rows));
const steps = {}; for (const r of rows) steps[r[1]] = (steps[r[1]] || 0) + 1;
console.log(tag, rows.length, JSON.stringify(Object.fromEntries(Object.entries(steps).map(([k, v]) => [k, +(v / 30).toFixed(1)]))));
await b.close();
