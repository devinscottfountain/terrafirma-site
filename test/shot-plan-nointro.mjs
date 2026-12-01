// shot-plan-nointro.mjs: the three frames of the new Planning start (desktop 1440 x 900, software GL): t = 0.1 (the tilted sheet fading in), t = 0.9 (the end of the beat), and the first frame of Terrain.
//   node test/shot-plan-nointro.mjs   -> test/out/plan-nointro-0.1.png, plan-nointro-0.9.png, plan-nointro-terrain.png
import { launch, serve, ORIGIN } from './lib-route.mjs';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STEP_T } from '../solutions/sol-plan.js';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'out'); fs.mkdirSync(OUT, { recursive: true });
const browser = await launch(), ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }), page = await ctx.newPage(); await serve(page, {});
page.on('pageerror', e => console.log('PAGEERROR', e.message));
await page.goto(ORIGIN + '/test/home.html?layout=stage&qa&demo=0&gov=0', { waitUntil: 'load' });
await page.waitForFunction(() => window.TFSolutions && window.TFSolutions.warmed, null, { timeout: 300000 });
await page.evaluate(() => { document.getElementById('solutions').scrollIntoView(); }); await page.waitForTimeout(400);
await page.evaluate(() => { const S = window.TFSolutions.sol; S.stop(); S.setMode(0, true); S.renderNow(1 / 60, 3); });
// the first frame of Terrain is the first sequence time that reports step 1
for (const [name, t] of [['0.1', 0.1], ['0.9', 0.89], ['terrain', STEP_T[1] + 1e-3]]) {
  const info = await page.evaluate(t => { const S = window.TFSolutions.sol; window.dispatchEvent(new CustomEvent('tf:solutions-plan-set', { detail: { t, playing: false } })); S.renderNow(1 / 60, 2); return { t: S.qa.plan.st.t, step: S.qa.plan.st.step, lift: S.qa.plan.st.lift }; }, t);
  await page.waitForTimeout(150);
  const f = path.join(OUT, `plan-nointro-${name}.png`); await page.screenshot({ path: f }); console.log(f, JSON.stringify(info));
}
await browser.close();
