// check-assign-e2e.mjs: the real page UI (webflow/solutions-ui.*) driving the real scene in test/home.html?layout=stage, in real time.
//   node test/check-assign-e2e.mjs   (about a minute: one full Gantt loop runs at wall-clock speed, 19.5 s, plus the warm-up)
// GSAP is not committed: GSAP_PATH (default /tmp/gsapscratch/package/dist/gsap.min.js) or it is packed into a temp dir.
// Asserts: the five assigns reach the scene in the Gantt's row order with the row's task name and colour, the chip lands within 24 px of
// screenOf(key), the HUD paints its anchor within 24 px of screenOf(key), tf:solutions-run sweeps 0..1, no machine sits under the Gantt
// panel, the program count stays flat, no page or console errors.
import { launch, serve, ORIGIN } from './lib-route.mjs';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execSync } from 'node:child_process';

function findGsap() {
  for (const p of [process.env.GSAP_PATH, '/tmp/gsapscratch/package/dist/gsap.min.js'].filter(Boolean)) if (fs.existsSync(p)) return p;
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gsap-')); execSync('npm pack gsap --silent', { cwd: d }); execSync('tar xzf gsap-*.tgz', { cwd: d, shell: '/bin/bash' });
  return path.join(d, 'package/dist/gsap.min.js');
}
const GSAP = findGsap();
const rows = []; let bad = 0;
const ok = (name, pass, info = '') => { rows.push(`${pass ? 'PASS' : 'FAIL'}  ${name}${info ? '  ' + info : ''}`); if (!pass) bad++; };

const browser = await launch(), ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await serve(ctx);
await ctx.route(ORIGIN + '/node_modules/gsap/dist/gsap.min.js', r => r.fulfill({ status: 200, body: fs.readFileSync(GSAP), headers: { 'content-type': 'text/javascript' } }));
const page = await ctx.newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/GL Driver|ReadPixels/.test(m.text())) errs.push(m.text()); });
await page.goto(ORIGIN + '/test/home.html?layout=stage&qa&demo=0&gov=0', { waitUntil: 'load' });
await page.waitForFunction(() => window.TFSolutions && window.TFSolutions.warmed && window.__uiReady && window.__ui, null, { timeout: 300000 });
await page.evaluate(() => { document.getElementById('solutions').scrollIntoView(); }); await page.waitForTimeout(400);
const prog0 = await page.evaluate(() => window.TFSolutions.sol.stats.programs);

// listeners first, then the tab: the UI starts its loop when the tab opens
await page.evaluate(() => {
  const S = window.TFSolutions.sol, A = S.qa.assign.qa, hud = A.hud.canvas, section = document.getElementById('solutions');
  const E = window.__e = { assigns: [], runs: 0, maxP: 0, minGap: 1e9, gapAt: '', resets: 0, panel: null };
  const rect = () => hud.getBoundingClientRect();
  // the flying chip, sampled every frame while it is up: its centre against screenOf for the same key (the chip aims at the machine)
  const keys = Array.from(section.querySelectorAll('[data-sol-task]')).map(li => li.dataset.solTask), lastChip = {};
  const sample = () => {
    const chips = document.querySelectorAll('[data-sol-fly-chip]');   // created in row order, one per row, on the row's first flight
    for (let i = 0; i < chips.length && i < keys.length; i++) {
      const c = chips[i]; if (c.style.display !== 'block' || +c.style.opacity < 0.3) continue;
      const r = c.getBoundingClientRect(), o = window.tfSolutions.screenOf(keys[i]); if (!o.visible) continue;
      lastChip[keys[i]] = { d: Math.hypot(r.left + r.width / 2 - o.x, r.top + r.height / 2 - o.y), w: r.width };
    }
    requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample); E.lastChip = lastChip;
  window.addEventListener('tf:solutions-assign', ev => {
    const d = ev.detail; if (d.reset) { E.resets++; return; }
    const o = window.tfSolutions.screenOf(d.key);
    const rec = { key: d.key, label: d.label, color: d.color, x: o.x, y: o.y, vis: o.visible };
    E.assigns.push(rec);
    // 1 s later (the machine has been pinged, the tag drawn): is the HUD's anchor where screenOf says?
    setTimeout(() => {
      const o2 = window.tfSolutions.screenOf(d.key), r = rect(), g = hud.getContext('2d'), R = 24, x = Math.round(o2.x - r.left), y = Math.round(o2.y - r.top);
      const x0 = Math.max(0, x - R), y0 = Math.max(0, y - R), w = Math.min(hud.width - x0, 2 * R + 1), h = Math.min(hud.height - y0, 2 * R + 1);
      const px = g.getImageData(x0, y0, w, h).data; let best = 1e9, n = 0;
      const want = A.tagState.tags[A.KEYS.indexOf(d.key)].css, wr = parseInt(want.slice(1, 3), 16), wg = parseInt(want.slice(3, 5), 16), wb = parseInt(want.slice(5, 7), 16);
      for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 90 && Math.abs(px[i] - wr) + Math.abs(px[i + 1] - wg) + Math.abs(px[i + 2] - wb) < 120) { n++; const dx = (i / 4) % w + x0 - x, dy = Math.floor(i / 4 / w) + y0 - y; best = Math.min(best, Math.hypot(dx, dy)); }
      rec.hud = { px: n, nearest: best, vis: o2.visible };
    }, 1000);
  });
  window.addEventListener('tf:solutions-run', ev => {
    const p = ev.detail.p; E.runs++; E.maxP = Math.max(E.maxP, p);
    if (E.runs % 4 !== 0) return;   // the page's footprint against the machines, a few times a second
    const g = section.querySelector('[data-sol-gantt]'); if (!g || g.hidden) return;
    const pr = g.getBoundingClientRect(), cr = rect(); E.panel = { l: pr.left, r: pr.right, t: pr.top, b: pr.bottom };
    for (let k = 0; k < 5; k++) {
      const b = A.BOX[k], l = cr.left + b[0], r = cr.left + b[2], t = cr.top + b[1], bt = cr.top + b[3];
      const overlapX = Math.min(r, pr.right) - Math.max(l, pr.left), overlapY = Math.min(bt, pr.bottom) - Math.max(t, pr.top);
      const gap = overlapX > 0 && overlapY > 0 ? -Math.min(overlapX, overlapY) : Math.max(l - pr.right, pr.left - r, t - pr.bottom, pr.top - bt);
      if (gap < E.minGap) { E.minGap = gap; E.gapAt = `${A.KEYS[k]} p ${p.toFixed(2)}`; }
    }
  });
});
await page.click('[data-tab="orchestration"]');
await page.waitForFunction(() => window.__e.assigns.length >= 5 && window.__e.maxP >= 0.999, null, { timeout: 120000, polling: 250 });
await page.waitForTimeout(1500);
const E = await page.evaluate(() => {
  const rowsDom = Array.from(document.querySelectorAll('#solutions [data-sol-task]')).map(li => ({ key: li.dataset.solTask, name: li.querySelector('[data-sol-task-name]').textContent.trim(), color: getComputedStyle(li.querySelector('[data-sol-task-bar]')).color }));
  return { e: window.__e, rowsDom, prog: window.TFSolutions.sol.stats.programs };
});
// The chip: software GL runs the page at a few fps, so the live chip lags its target. Seek the UI's own timeline (the repeating one on gsap's
// global timeline) to the last instant of each flight (T_SCHED 3 s + row * T_ROW 1.6 s + T_FLY0 0.1 s + T_FLY 1 s, the UI's constants) and measure there.
const chip = await page.evaluate(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), keys = Array.from(document.querySelectorAll('#solutions [data-sol-task]')).map(li => li.dataset.solTask);
  const tl = window.gsap.globalTimeline.getChildren(false, false, true).find(t => t.repeat() === -1); if (!tl) return [];
  tl.pause(); tl.time(0, true); const out = [];
  for (let k = 0; k < keys.length; k++) {
    tl.time(3 + k * 1.6 + 0.1 + 1.0 - 0.003, false); await sleep(450);
    const chips = document.querySelectorAll('[data-sol-fly-chip]'), c = chips[k], o = window.tfSolutions.screenOf(keys[k]);
    if (!c || c.style.display !== 'block' || !o.visible) { out.push(null); continue; }
    const r = c.getBoundingClientRect(); out.push({ d: Math.hypot(r.left + r.width / 2 - o.x, r.top + r.height / 2 - o.y) });
  }
  return out;
});
// a truck that has driven off the stage: screenOf is not visible, its link line in the page is hidden and its chip is not drawn. Seek the UI's timeline into the run
// (T_SCHED 3 + 5 rows x 1.6 = 11 s, run 7 s) and look at truck 1 where it is off the canvas.
const gone = await page.evaluate(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms)), tl = window.gsap.globalTimeline.getChildren(false, false, true).find(t => t.repeat() === -1), res = [];
  tl.pause(); tl.time(0, true);
  const lines = Array.from(document.querySelectorAll('[data-sol-fly] line'));
  for (let pr = 0.3; pr <= 0.75; pr += 0.03) { tl.time(11 + pr * 7, false); await sleep(450); const o = window.tfSolutions.screenOf('truck1'); res.push({ p: pr, vis: o.visible, line: lines[1] ? lines[1].style.display : '?' }); }
  return res;
});
const offs = gone.filter(g => !g.vis);
ok('truck 1 off the stage: screenOf not visible, its link line hidden (and it is visible again before and after)', offs.length >= 1 && offs.every(g => g.line === 'none') && gone[0].vis, JSON.stringify(gone.map(g => [g.p.toFixed(2), g.vis ? 1 : 0, g.line])));
const e = E.e, first5 = e.assigns.slice(0, 5), f1 = v => (Number.isFinite(v) ? v.toFixed(1) : String(v));
const order = first5.map(a => a.key).join(','), want = E.rowsDom.map(r => r.key).join(',');
ok('five assigns reach the scene, in the Gantt row order, with the row task name as label', first5.length === 5 && order === want && first5.every((a, i) => a.label === E.rowsDom[i].name), `got ${order} want ${want}`);
const toRgb = c => { const h = /^#([0-9a-f]{6})$/i.exec(c); if (h) { const n = parseInt(h[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; } const m = /rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)/.exec(c); return m ? [+m[1], +m[2], +m[3]] : null; };
ok('assign colour is the row bar colour (computed color, rgb string accepted by the scene)', first5.every((a, i) => { const c = toRgb(a.color), w = toRgb(E.rowsDom[i].color); return c && w && c.every((v, j) => v === w[j]); }), first5.map(a => a.color).join(' '));
ok('every machine is on screen when its chip lands (screenOf visible)', first5.every(a => a.vis && Number.isFinite(a.x) && Number.isFinite(a.y)), first5.map(a => `${a.key} ${f1(a.x)},${f1(a.y)}`).join(' | '));
ok('the chip in flight stays within 24 px of screenOf(key) at touchdown (timeline seeked to the end of each flight, frame-rate independent)', chip.every(c => c && c.d <= 24), chip.map((c, i) => c ? `${E.rowsDom[i].key} ${f1(c.d)}px` : 'no chip').join(' | '));
ok('the HUD paints the tag anchor within 24 px of screenOf(key) in the tag colour', first5.every(a => a.hud && a.hud.px > 0 && a.hud.nearest <= 24), first5.map(a => a.hud ? `${a.key} nearest ${f1(a.hud.nearest)}px (${a.hud.px} px)` : a.key + ' no sample').join(' | '));
ok('tf:solutions-run sweeps up to p 1 during the loop', e.runs > 20 && e.maxP >= 0.999, `${e.runs} events, max p ${e.maxP}`);
ok('no machine sits under the Gantt panel while it runs (box gap to the panel >= 0)', e.panel && e.minGap >= -1, `min gap ${f1(e.minGap)} px at ${e.gapAt}, panel ${e.panel ? Math.round(e.panel.l) + '..' + Math.round(e.panel.r) : 'none'}`);
ok('program count flat after warm-up', E.prog === prog0, `before ${prog0}, after ${E.prog}`);
ok('no page or console errors', errs.length === 0, errs.slice(0, 3).join(' | '));
await browser.close();
console.log(rows.join('\n')); console.log(bad ? `\n${bad} FAILED` : '\nall passed'); process.exit(bad ? 1 : 0);
