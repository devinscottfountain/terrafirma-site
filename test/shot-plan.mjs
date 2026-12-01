// shot-plan.mjs: contact sheets of the Planning sequence (software GL, so a look at composition and colour, not timing).
//   node test/shot-plan.mjs            -> test/out/plan/plan-desktop.png (12 frames, 1440 x 900 stage), plan-phone.png (6 frames, 390 x 844), plan-switch.png (Planning at 14.4 s -> Execution, 4 frames), plan-transition.png (t = 0 to 5.9, 12 frames), plan-simulate.png (the simulate step, 12 frames)
// Needs ImageMagick (montage). Each frame has its time and step name burned in (top left).
import { launch, serve, ORIGIN } from './lib-route.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'out', 'plan'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tf-plan-'));
fs.mkdirSync(OUT, { recursive: true });
const NAMES = ['0 Drawing', '1 Terrain', '2 Cut/fill', '3 Simulate'];

async function boot(browser, layout, vp) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 }), page = await ctx.newPage(); await serve(page, {});
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(ORIGIN + `/test/home.html?layout=${layout}&qa&demo=0&gov=0`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.TFSolutions && window.TFSolutions.warmed, null, { timeout: 300000 });
  await page.evaluate(() => { document.getElementById('solutions').scrollIntoView(); }); await page.waitForTimeout(400);
  await page.evaluate(() => { const S = window.TFSolutions.sol; S.stop(); S.setMode(0, true); S.renderNow(1 / 60, 3);
    const d = document.createElement('div'); d.id = 'burn'; d.style.cssText = 'position:fixed;left:8px;top:8px;z-index:99;font:600 13px ui-monospace,monospace;color:#fff;background:rgba(200,40,40,.85);padding:3px 8px;border-radius:3px'; document.body.appendChild(d);
    // a stand-in for the Planning controls panel (the real one is not on the test page): a glass bar in the reserve above the cards, so the overlap with the drawing can be judged
    const sec = document.getElementById('solutions'), cards = [...sec.querySelectorAll('.tabs button')]; if (cards.length && innerWidth > 991) { const top = Math.min(...cards.map(b => b.getBoundingClientRect().top)), p = document.createElement('div'); p.style.cssText = `position:fixed;left:50%;transform:translateX(-50%);width:min(720px,60vw);top:${top - 104}px;height:88px;z-index:50;background:rgba(20,24,30,.55);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.14);border-radius:12px;color:#aab;font:11px ui-monospace,monospace;padding:12px 16px;box-sizing:border-box`; p.textContent = 'PLANNING CONTROLS (stand-in)'; document.body.appendChild(p); } });
  return page;
}
const frame = async (page, file, text) => { await page.evaluate(t => { document.getElementById('burn').textContent = t; }, text); await page.waitForTimeout(120); await page.screenshot({ path: file }); };
const stamp = async (page, t) => page.evaluate(t => { const S = window.TFSolutions.sol; window.dispatchEvent(new CustomEvent('tf:solutions-plan-set', { detail: { t, playing: false } })); S.renderNow(1 / 60, 2); return S.qa.plan.st.step; }, t);
const sheet = (files, cols, w, out) => execFileSync('montage', [...files, '-tile', `${cols}x`, '-geometry', `${w}x+4+4`, '-background', '#222', out]);

const browser = await launch();
{ // desktop: 12 frames
  const page = await boot(browser, 'stage', { width: 1440, height: 900 }), files = [];
  for (const t of [0.1, 0.5, 0.9, 1.8, 3.2, 4.7, 6.5, 9, 11.5, 14.5, 17.5, 21.3]) { const step = await stamp(page, t), f = path.join(tmp, `d-${t}.png`); await frame(page, f, `t = ${t.toFixed(1)} s   step ${NAMES[step]}`); files.push(f); }
  sheet(files, 3, 720, path.join(OUT, 'plan-desktop.png')); await page.context().close();
}
{ // the drawing to the terrain (t = 0 to 5.9: the tilted sheet, the rise) and the simulate step (10.9 to 19.9): 12 frames each
  const page = await boot(browser, 'stage', { width: 1440, height: 900 });
  for (const [name, t0, t1] of [['plan-transition.png', 0.05, 5.9], ['plan-simulate.png', 11.0, 21.3]]) {
    const files = []; for (let k = 0; k < 12; k++) { const t = t0 + (t1 - t0) * k / 11, step = await stamp(page, t), f = path.join(tmp, `${name}-${k}.png`); await frame(page, f, `t = ${t.toFixed(2)} s   step ${NAMES[step]}`); files.push(f); }
    sheet(files, 3, 720, path.join(OUT, name)); }
  await page.context().close();
}
{ // phone: 6 frames
  const page = await boot(browser, 'phone', { width: 390, height: 844 }), files = [];
  for (const t of [0.6, 2.4, 6.9, 11.9, 15.9, 21.3]) { const step = await stamp(page, t), f = path.join(tmp, `p-${t}.png`); await frame(page, f, `t = ${t.toFixed(1)} s  ${NAMES[step]}`); files.push(f); }
  sheet(files, 6, 390, path.join(OUT, 'plan-phone.png')); await page.context().close();
}
{ // the tab switch: Planning at 16 s to Execution, four frames over the flight
  const page = await boot(browser, 'stage', { width: 1440, height: 900 }), files = [];
  await stamp(page, 14.4); let n = 0;
  await frame(page, path.join(tmp, 's-0.png'), 'Planning t = 14.4 s (before the click)'); files.push(path.join(tmp, 's-0.png'));
  await page.evaluate(() => window.TFSolutions.sol.setMode(1, false));
  for (const k of [12, 30, 54, 150]) { await page.evaluate(k => window.TFSolutions.sol.renderNow(1 / 60, k), k - n); n = k; const f = path.join(tmp, `s-${k}.png`); await frame(page, f, `-> Execution, ${(k / 60).toFixed(2)} s into the flight`); files.push(f); }
  sheet(files, 3, 720, path.join(OUT, 'plan-switch.png')); await page.context().close();
}
await browser.close();
console.log('wrote', ['plan-desktop.png', 'plan-transition.png', 'plan-simulate.png', 'plan-phone.png', 'plan-switch.png'].map(f => path.join(OUT, f)).join('\n      '));
