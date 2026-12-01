// dig-shots.mjs: drive the real dig with the mouse (playwright) at 1440x900 and shoot the three moments (drag in progress, outline after release,
// the pit after the dig), plus a plain click. Same script before and after a change.
//   node test/tools/dig-shots.mjs <before|after> [click|drag|stop]      -> test/out/dig-<tag>-*.png and a JSON line of what the game did
import fs from 'node:fs';
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const [tag = 'before', what = 'drag'] = process.argv.slice(2);
const ROOT = new URL('../../', import.meta.url).pathname.replace(/\/$/, ''), out = ROOT + '/test/out/'; fs.mkdirSync(out, { recursive: true });
const { serve, ORIGIN } = await import(`${ROOT}/test/lib/serve.mjs`);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await serve(ctx, { det: true });
const p = await ctx.newPage(); p.on('pageerror', e => console.log('pageerror', String(e).slice(0, 300)));
await p.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => (f.name === 'loop' ? 0 : r(f)); });
await p.goto(`${ORIGIN}/test/home.html?qa&demo=0&solseed=7`, { waitUntil: 'load', timeout: 240000 });
await p.waitForFunction(() => window.TFSolutions?.sol && window.TFSolutions.warmed !== false, null, { timeout: 180000 });
await p.evaluate(() => document.querySelector('.sol').scrollIntoView());
await p.click('button[data-tab="execution"]').catch(() => {});
await p.evaluate(() => { const s = window.TFSolutions.sol; window.gsap?.ticker?.sleep?.(); s.stop?.(); s.renderNow(1 / 30, 90); });   // arrive (flight done), autopilot running
// screen point of a ground point
const scr = (x, z) => p.evaluate(([x, z]) => { const s = window.TFSolutions.sol, o = [0, 0], r = s.canvas.getBoundingClientRect(); s.qa.project(x, s.qa.dig.qa.ground ? 0 : s.qa.field.ground(x, z), z, o); return [r.left + o[0], r.top + o[1]]; }, [x, z]);
const step = (n = 1, dt = 1 / 30) => p.evaluate(([n, dt]) => window.TFSolutions.sol.renderNow(dt, n), [n, dt]);
const state = () => p.evaluate(() => { const d = window.TFSolutions.sol.qa.dig; return { step: d.step, drawN: d.draw.n, box: d.draw.box, jobOn: d.job.on, jobDone: d.job.done, jobN: d.job.n, corners: Array.from({ length: d.job.n }, (_, i) => [+d.job.x[i].toFixed(2), +d.job.z[i].toFixed(2)]), area: +d.job.area.toFixed(1), drawCorners: Array.from({ length: d.draw.n }, (_, i) => [+d.draw.x[i].toFixed(2), +d.draw.z[i].toFixed(2)]) }; });
const A = process.env.A ? JSON.parse(process.env.A) : [-7.5, 4], B = process.env.B ? JSON.parse(process.env.B) : [-2.5, 9];
const [ax, ay] = await scr(...A), [bx, by] = await scr(...B);
console.log('screen A', ax | 0, ay | 0, 'B', bx | 0, by | 0);
if (what === 'click') {
  await p.mouse.move(ax, ay); await step(2); await p.mouse.down(); await p.mouse.up(); await step(3);
  console.log('after click', JSON.stringify(await state()));
  await p.mouse.move(bx, by); await p.mouse.down(); await p.mouse.up(); await step(3);
  console.log('after 2nd click', JSON.stringify(await state()));
  await p.screenshot({ path: `${out}dig-${tag}-click.png` });
} else {
  await p.mouse.move(ax, ay); await step(2); await p.mouse.down();
  for (let i = 1; i <= 8; i++) { await p.mouse.move(ax + (bx - ax) * i / 8, ay + (by - ay) * i / 8); await step(1); }
  await step(4);
  console.log('mid drag', JSON.stringify(await state()));
  await p.screenshot({ path: `${out}dig-${tag}-1-drag.png` });
  await p.mouse.up(); await step(20);
  console.log('after release', JSON.stringify(await state()));
  await p.screenshot({ path: `${out}dig-${tag}-2-outline.png` });
  if (what === 'stop') { await step(30 * 8); await p.keyboard.press('Escape'); await step(30 * 12); console.log('after stop', JSON.stringify(await state())); await p.screenshot({ path: `${out}dig-${tag}-4-stopped.png` }); }
  else {
    // run the dig to the end (300 s sim at most), shooting nothing in between; the pit is shot the moment the job reports done
    let secs = 0; while (secs < 300) { await step(30 * 2); secs += 2; const st = await state(); if (st.jobDone) break; }
    await step(45); secs += 1.5;
    console.log('dug after', secs, 's sim', JSON.stringify(await state()));
    await p.screenshot({ path: `${out}dig-${tag}-3-pit.png` });
    await p.evaluate(() => { const s = window.TFSolutions.sol; s.qa.camHold({ tx: -4, ty: 0, tz: 6, dist: 34, yaw: 0, pitch: 1.25, fov: 40 }); s.renderNow(0); });
    await p.screenshot({ path: `${out}dig-${tag}-3-pit-top.png` });
    const prof = await p.evaluate(() => { const f = window.TFSolutions.sol.qa.field, o = []; for (let z = 2; z <= 11; z += 1) { const r = []; for (let x = -11; x <= 1; x += 1) r.push(+(f.at(x, z)).toFixed(2)); o.push(r.join(' ')); } return o.join('\n'); });
    console.log('field delta, rows z=2..11, cols x=-11..1 (1 m):\n' + prof);
  }
}
await b.close();
