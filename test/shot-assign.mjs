// shot-assign.mjs: contact sheets of Orchestration (mode 2) with the real page UI. Software GL, deterministic: the scene is stopped and stepped with
// renderNow, and the UI's own timeline (the repeating one on gsap's global timeline) is paused and seeked, so every frame is the same every run.
//   node test/shot-assign.mjs [desktop|phone|tablet|all]     output: test/out/assign/sheet-<name>.jpg (PIL composes the sheet; python3 with Pillow)
// Frames (desktop): idle, mid first assign (chip in flight), 3 of 5 assigned, all assigned, run at p 0.3 and 0.8, focus on the dozer, a 4-frame switch to Execution.
// Frames (phone): idle, assigns 1, 3, 4, 5 and the run at p 0.85 (one wide shot, no pan). Tablet: idle, assigned, running. GSAP is not committed: GSAP_PATH (default /tmp/gsapscratch/package/dist/gsap.min.js).
import { launch, serve, ORIGIN } from './lib-route.mjs';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execSync } from 'node:child_process';

const GSAP = [process.env.GSAP_PATH, '/tmp/gsapscratch/package/dist/gsap.min.js'].filter(Boolean).find(p => fs.existsSync(p));
if (!GSAP) throw new Error('GSAP_PATH: gsap.min.js not found');
const OUTD = new URL('./out/assign/', import.meta.url).pathname; fs.mkdirSync(OUTD, { recursive: true });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'sol-assign-'));
const which = process.argv[2] || 'all';
const T_SCHED = 3, T_ROW = 1.6, T_FLY0 = 0.1, T_FLY = 1.0, T_RUN = 7;   // the UI's constants (webflow/solutions-ui.js)
const browser = await launch();

async function sheet(name, vp, layout, frames, cols) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  await serve(ctx);
  await ctx.route(ORIGIN + '/node_modules/gsap/dist/gsap.min.js', r => r.fulfill({ status: 200, body: fs.readFileSync(GSAP), headers: { 'content-type': 'text/javascript' } }));
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/GL Driver|ReadPixels/.test(m.text())) errs.push(m.text()); });
  await page.goto(ORIGIN + `/test/home.html?layout=${layout}&qa&demo=0&gov=0`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.TFSolutions && window.TFSolutions.warmed && window.__uiReady && window.__ui, null, { timeout: 300000 });
  await page.evaluate(() => { document.getElementById('solutions').scrollIntoView(); }); await page.waitForTimeout(500);
  // enter Orchestration, and freeze the UI's timeline in the same task that starts it (the tab starts the sequence synchronously), so it is at 0 and idle
  await page.click('[data-tab="planning"]'); await page.waitForTimeout(500);
  await page.evaluate(() => {
    document.querySelector('[data-tab="orchestration"]').click();
    const tl = window.gsap.globalTimeline.getChildren(false, false, true).find(t => t.repeat() === -1); tl.pause(); tl.time(0, true); window.__tl = tl;
  });
  await page.waitForFunction(() => window.TFSolutions.sol.mode === 2 && !window.TFSolutions.sol.flying, null, { timeout: 120000 });
  await page.evaluate(() => { window.TFSolutions.sol.stop(); }); await page.waitForTimeout(1500);
  await page.mouse.move(vp.width - 4, 4); await page.waitForTimeout(300);   // park the pointer where it hovers nothing (a stale hover on a row dims the other machines)
  const step = n => page.evaluate(n => window.TFSolutions.sol.renderNow(1 / 60, n), n);
  const seek = t => page.evaluate(t => { window.__tl.time(t, false); }, t);   // (not returned: it is the timeline, which cannot be serialised)
  const files = [];
  const snap = async (label, wait = 350) => {
    await page.waitForTimeout(wait); await step(2); await page.waitForTimeout(200);
    const f = path.join(TMP, `${name}-${files.length}.png`);
    if (layout === 'stage') await page.screenshot({ path: f }); else await page.locator('#solutions').screenshot({ path: f });
    files.push({ f, label });
  };
  await frames({ page, step, seek, snap, vp });
  fs.writeFileSync(path.join(TMP, name + '.json'), JSON.stringify({ files, cols, out: path.join(OUTD, `sheet-${name}.jpg`) }));
  execSync(`python3 -I ${new URL('./lib/sheet.py', import.meta.url).pathname} ${path.join(TMP, name + '.json')}`);
  console.log(name, 'frames', files.length, errs.length ? 'ERRORS ' + errs.slice(0, 3).join(' | ') : 'no errors');
  await ctx.close();
}

const flightEnd = k => T_SCHED + k * T_ROW + T_FLY0 + T_FLY;
if (which === 'desktop' || which === 'all') await sheet('desktop', { width: 1440, height: 900 }, 'stage', async ({ page, step, seek, snap }) => {
  await seek(2.6); await step(40); await snap('idle (schedule shown, nothing assigned)');
  await seek(T_SCHED + T_FLY0 + 0.5 * T_FLY); await step(10); await snap('first assign: chip in flight');
  await seek(flightEnd(2) + 0.3); await step(50); await snap('3 of 5 assigned');
  await seek(flightEnd(4) + 0.5); await step(70); await snap('all five assigned');
  const T0 = T_SCHED + 5 * T_ROW;
  for (const pr of [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1]) { await seek(T0 + pr * T_RUN); await step(2); await snap('run p ' + pr); }   // the truck loop and the dozer and roller travel
  // focus: hover the dozer's row (the UI sends tf:solutions-focus), then move away
  await page.evaluate(() => document.querySelector('[data-sol-task="dozer"]').dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))); await page.waitForTimeout(300); await step(40); await snap('focus on the dozer (row hovered)');
  await page.evaluate(() => document.querySelector('[data-sol-task="dozer"]').dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' })));
  // switch to Execution: four frames across the flight
  await page.click('[data-tab="execution"]'); await page.waitForTimeout(200);
  for (let i = 0; i < 4; i++) { await step(i === 0 ? 8 : 18); await snap(`to Execution ${i + 1} / 4`, 150); }
}, 2);
if (which === 'phone' || which === 'all') await sheet('phone', { width: 390, height: 844 }, 'phone', async ({ page, step, seek, snap }) => {
  // phones keep ONE wider shot of the whole line-up (no pan), so every assign shows where it happens: six frames, idle, the excavator, a truck, the dozer, the roller, then the run at its fill end
  await seek(2.6); await step(40); await snap('idle');
  await seek(flightEnd(0) + 0.4); await step(36); await snap('assign 1: excavator (cut end)');
  await seek(flightEnd(2) + 0.4); await step(36); await snap('assign 3: truck 02');
  await seek(flightEnd(3) + 0.4); await step(36); await snap('assign 4: dozer (fill end)');
  await seek(flightEnd(4) + 0.4); await step(60); await snap('assign 5: roller (fill end)');
  await seek(T_SCHED + 5 * T_ROW + 0.85 * T_RUN); await step(2); await snap('run p 0.85 (the fill end)');
}, 3);
if (which === 'tablet' || which === 'all') await sheet('tablet', { width: 820, height: 1180 }, 'tablet', async ({ page, step, seek, snap }) => {
  await seek(2.6); await step(40); await snap('idle');
  await seek(flightEnd(4) + 0.5); await step(70); await snap('all five assigned');
  await seek(T_SCHED + 5 * T_ROW + 0.3 * T_RUN); await step(2); await snap('run p 0.3');
  await seek(T_SCHED + 5 * T_ROW + 0.8 * T_RUN); await step(2); await snap('run p 0.8');
}, 4);
await browser.close();
