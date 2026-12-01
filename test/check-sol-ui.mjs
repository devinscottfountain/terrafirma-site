// check-sol-ui.mjs: drives test/sol-ui.html (fake scene) against the Solutions UI contract in docs/solutions-tabs-v2.md.
// node test/check-sol-ui.mjs   (about 2 minutes: the sequence runs in real time). Screenshots: test/out/sol-ui/
// GSAP is not committed: GSAP_PATH (default /tmp/gsapscratch/package/dist/gsap.min.js) or it is packed into a temp dir.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execSync } from 'node:child_process';
import { serve, ORIGIN } from './lib/serve.mjs';

const OUT = new URL('./out/sol-ui/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
function findGsap() {
  const c = [process.env.GSAP_PATH, '/tmp/gsapscratch/package/dist/gsap.min.js'].filter(Boolean);
  for (const p of c) if (fs.existsSync(p)) return p;
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gsap-'));
  execSync('npm pack gsap --silent', { cwd: d }); execSync('tar xzf gsap-*.tgz', { cwd: d, shell: '/bin/bash' });
  return path.join(d, 'package/dist/gsap.min.js');
}
const GSAP = findGsap();

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
async function open(opts = {}, query = '') {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  await serve(ctx);
  await ctx.route(ORIGIN + '/node_modules/gsap/dist/gsap.min.js', r => r.fulfill({ status: 200, body: fs.readFileSync(GSAP), headers: { 'content-type': 'text/javascript' } }));
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push('pageerror ' + e.message)); page.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  await page.goto(ORIGIN + '/test/sol-ui.html' + query);
  await page.waitForFunction(() => window.__ready === true);
  return { ctx, page, errs };
}
const log = page => page.evaluate(() => window.__log.slice());
const clearLog = page => page.evaluate(() => { window.__log.length = 0; });
const tab = (page, m) => page.click(`[data-tab="${m}"]`);
const vis = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); return !!e && !e.hidden && getComputedStyle(e).display !== 'none'; }, sel);
// seconds since the sequence started (the first reset after t0)
async function seqT(page, t0) { return page.evaluate(t0 => (performance.now() - t0) / 1000, t0); }
async function waitSeq(page, t0, sec) { for (;;) { const t = await seqT(page, t0); if (t >= sec) return t; await sleep(Math.max(10, (sec - t) * 1000 - 20)); } }
const nowOf = page => page.evaluate(() => performance.now());
const shot = (page, name, sel = null) => (sel ? page.locator(sel).screenshot({ path: OUT + name + '.png' }) : page.screenshot({ path: OUT + name + '.png' }));

/* ---------- 1440 x 900: visibility, controls, sequence ---------- */
{
  const { ctx, page, errs } = await open();
  console.log('-- visibility per tab');
  await sleep(400);
  ok(!(await vis(page, '[data-sol-plan]')) && !(await vis(page, '[data-sol-gantt]')), 'execution on load: both blocks hidden');
  await tab(page, 'planning'); await sleep(400);
  ok((await vis(page, '[data-sol-plan]')) && !(await vis(page, '[data-sol-gantt]')), 'planning: plan shown, gantt hidden');
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('[data-sol-plan]')).opacity === '1'), 'plan faded in');

  console.log('-- planning controls');
  await sleep(300);
  ok(await page.getAttribute('[data-sol-plan-step="0"]', 'aria-current') === 'step', 'step 0 current at start');
  ok(await vis(page, '[data-sol-plan-readout="0"]') && !(await vis(page, '[data-sol-plan-readout="3"]')), 'readout 0 shown');
  ok(!(await vis(page, '[data-sol-plan-legend]')), 'legend hidden at step 0');
  await shot(page, 'd1440-plan-step0');
  await clearLog(page);
  await page.click('[data-sol-plan-step="2"]'); await sleep(250);
  ok((await log(page)).some(l => l.ev === 'plan-set' && l.d.step === 2), 'step click sends plan-set {step:2}');
  ok(await page.getAttribute('[data-sol-plan-step="2"]', 'aria-current') === 'step' && await page.getAttribute('[data-sol-plan-step="0"]', 'aria-current') === null, 'aria-current follows step');
  ok(await vis(page, '[data-sol-plan-legend]'), 'legend shown from step 2');
  await page.click('[data-sol-plan-step="3"]'); await sleep(2500);
  await shot(page, 'd1440-plan-step3');
  ok(await vis(page, '[data-sol-plan-readout="3"]'), 'readout 3 shown');
  const nums = await page.evaluate(() => ['moved', 'total', 'day', 'days'].map(k => document.querySelector(`[data-sol-plan-${k}]`).textContent));
  ok(nums[1] === '18,420' && /^[\d,]+$/.test(nums[0]) && nums[0] !== '0' && nums[3] === '14' && +nums[2] >= 1, 'live numbers with separators ' + nums.join(' | '));
  await clearLog(page);
  await page.click('[data-sol-plan-play]'); await sleep(250);
  ok((await log(page)).some(l => l.ev === 'plan-set' && l.d.playing === false), 'play toggle sends playing:false');
  ok(await page.getAttribute('[data-sol-plan-play]', 'aria-pressed') === 'false' && await vis(page, '[data-sol-plan-play] [data-when="paused"]') && !(await vis(page, '[data-sol-plan-play] [data-when="playing"]')), 'play button shows paused label');
  await page.click('[data-sol-plan-play]'); await sleep(250);
  ok(await page.getAttribute('[data-sol-plan-play]', 'aria-pressed') === 'true', 'play toggles back');
  await clearLog(page);
  await page.$eval('[data-sol-plan-seek]', el => { el.value = 500; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await sleep(300);
  const sl = await log(page);
  const set = sl.find(l => l.ev === 'plan-set' && typeof l.d.t === 'number');
  ok(set && Math.abs(set.d.t - 10.75) < 0.05 && set.d.playing === false, 'seek input sends {t, playing:false} ' + JSON.stringify(set && set.d));
  ok(await page.getAttribute('[data-sol-plan-play]', 'aria-pressed') === 'false', 'seek leaves it paused');
  ok(await page.getAttribute('[data-sol-plan-step="2"]', 'aria-current') === 'step', 'seek to 500 lands on step 2');
  // while dragging the scene updates must not move the thumb
  await page.$eval('[data-sol-plan-seek]', el => el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('tf:solutions-plan-set', { detail: { t: 3, playing: true } })));
  await sleep(500);
  ok(await page.$eval('[data-sol-plan-seek]', el => +el.value) === 500, 'seek ignores scene updates while dragging');
  await page.$eval('[data-sol-plan-seek]', el => el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })));
  await sleep(300);
  ok(await page.$eval('[data-sol-plan-seek]', el => +el.value) < 400, 'seek follows the scene after release');
  // keyboard works natively
  await page.focus('[data-sol-plan-step="0"]'); await clearLog(page); await page.keyboard.press('Enter'); await sleep(200);
  ok((await log(page)).some(l => l.ev === 'plan-set' && l.d.step === 0), 'Enter on a step button works');

  console.log('-- gantt visibility');
  await tab(page, 'orchestration'); await sleep(400);
  ok((await vis(page, '[data-sol-gantt]')) && !(await vis(page, '[data-sol-plan]')), 'orchestration: gantt shown, plan hidden');
  await tab(page, 'execution'); await sleep(400);
  ok(!(await vis(page, '[data-sol-gantt]')) && !(await vis(page, '[data-sol-plan]')), 'execution: both hidden');

  console.log('-- gantt sequence (real time, one full loop)');
  await clearLog(page);
  await tab(page, 'orchestration');
  const rowInfo = await page.evaluate(() => [...document.querySelectorAll('[data-sol-task]')].map(r => ({ key: r.dataset.solTask, name: r.querySelector('[data-sol-task-name]').textContent.trim() })));
  let t0 = null; for (let i = 0; i < 50 && t0 === null; i++) { await sleep(50); const l = await log(page); if (l.length) t0 = l[0].t; }
  ok(t0 !== null, 'sequence started');
  await waitSeq(page, t0, 2.0); await shot(page, 'd1440-gantt-schedule');
  const bars = await page.evaluate(() => [...document.querySelectorAll('[data-sol-task-bar]')].map(b => new DOMMatrixReadOnly(getComputedStyle(b).transform).a));
  ok(bars[0] > 0.9 && bars[4] < 0.5, 'bars scale in row by row at t=2s ' + bars.map(b => b.toFixed(2)).join(','));
  // chip in flight: poll for a visible clone and check it tracks the target dot
  await waitSeq(page, t0, 3.55); // mid flight of the first chip
  let flight = null;
  for (let i = 0; i < 80 && !flight; i++) {
    flight = await page.evaluate(() => {
      const f = document.querySelector('[data-sol-fly] [data-sol-fly-chip]:not([style*="display: none"])'); if (!f || +getComputedStyle(f).opacity < 0.5) return null;
      const r = f.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, text: f.textContent.trim() };
    });
    if (!flight) await sleep(30);
  }
  ok(flight !== null, 'a chip clone flies ' + JSON.stringify(flight));
  await shot(page, 'd1440-gantt-flight');
  await waitSeq(page, t0, 11.8); await shot(page, 'd1440-gantt-assigned');
  ok(await page.$eval('[data-sol-gantt-count]', e => e.textContent) === '5 / 5', 'count reads 5 / 5');
  ok(await page.evaluate(() => [...document.querySelectorAll('[data-sol-task]')].every(r => r.hasAttribute('data-assigned') && !r.querySelector('[data-when="assigned"]').hidden && r.querySelector('[data-when="unassigned"]').hidden)), 'all chips flipped to the machine name');
  const links = await page.evaluate(() => [...document.querySelectorAll('[data-sol-fly] line')].map(l => ({ len: Math.hypot(l.x2.baseVal.value - l.x1.baseVal.value, l.y2.baseVal.value - l.y1.baseVal.value), op: +getComputedStyle(l).opacity })));
  ok(links.every(l => l.len > 50 && l.op > 0.2 && l.op < 0.5), 'five persistent low opacity link lines ' + links.map(l => l.len | 0).join(','));
  await waitSeq(page, t0, 15.0); await shot(page, 'd1440-gantt-running');
  const fills = await page.evaluate(() => [...document.querySelectorAll('[data-sol-task-fill]')].map(b => new DOMMatrixReadOnly(getComputedStyle(b).transform).a));
  ok(fills[0] > 0.5 && fills[4] < 0.5 && fills[0] >= fills[3], 'bars fill as the playhead passes ' + fills.map(b => b.toFixed(2)).join(','));
  await waitSeq(page, t0, 19.5 + 1.0);
  let l1 = await log(page);
  // second loop: wait for its first assign
  for (let i = 0; i < 100; i++) { l1 = await log(page); if (l1.filter(l => l.ev === 'assign' && !l.d.reset).length >= 6) break; await sleep(100); }
  const ev = l1;
  const resets = ev.map((l, i) => ({ l, i })).filter(x => x.l.ev === 'assign' && x.l.d.reset);
  ok(resets.length >= 2 && resets[0].i === 0, 'reset first, and again on loop (' + resets.length + ' resets)');
  const first = ev.slice(0, resets[1].i);
  const assigns = first.filter(l => l.ev === 'assign' && !l.d.reset);
  ok(JSON.stringify(assigns.map(a => a.d.key)) === JSON.stringify(rowInfo.map(r => r.key)), 'assigns in DOM order ' + assigns.map(a => a.d.key));
  ok(assigns.every((a, i) => a.d.label === rowInfo[i].name), 'assign label = task name');
  // from/to = (start-1)/N and end/N for N=9 shifts, read from the rows' data-start / data-end
  const win = await page.evaluate(() => [...document.querySelectorAll('[data-sol-task]')].map(r => [+r.getAttribute('data-start'), +r.getAttribute('data-end')]));
  ok(assigns.every((a, i) => Math.abs(a.d.from - (win[i][0] - 1) / 9) < 1e-6 && Math.abs(a.d.to - win[i][1] / 9) < 1e-6 && a.d.from >= 0 && a.d.to <= 1 && a.d.to > a.d.from), 'assign carries from/to window ' + assigns.map(a => a.d.from.toFixed(2) + '-' + a.d.to.toFixed(2)));
  ok(assigns.every(a => /^#[0-9a-f]{6}$/.test(a.d.color)) && new Set(assigns.map(a => a.d.color)).size === 5, 'colours are distinct hex ' + assigns.map(a => a.d.color));
  const at = assigns.map(a => (a.t - t0) / 1000);
  ok(Math.abs(at[0] - 4.1) < 0.35 && at.every((v, i) => i === 0 || Math.abs(v - at[i - 1] - 1.6) < 0.25), 'assign timing 4.1 s then every 1.6 s ' + at.map(v => v.toFixed(2)));
  const runs = first.filter(l => l.ev === 'run').map(l => l.d.p);
  ok(runs.length > 60 && runs[0] === 0 && runs[runs.length - 1] === 1 && runs.every((p, i) => i === 0 || p >= runs[i - 1]), 'run p monotonic 0 to 1 (' + runs.length + ' events)');
  const runT = first.filter(l => l.ev === 'run').map(l => l.t);
  ok(first.indexOf(assigns[4]) < first.findIndex(l => l.ev === 'run') && Math.abs((runT[runT.length - 1] - runT[0]) / 1000 - 7) < 0.4, 'run starts after the last assign and lasts about 7 s');
  ok(Math.abs((resets[1].l.t - t0) / 1000 - 19.5) < 0.4, 'reset on loop at about 19.5 s (' + ((resets[1].l.t - t0) / 1000).toFixed(2) + ')');
  ok(ev.filter(l => l.ev === 'assign' && !l.d.reset && l.t > resets[1].l.t).length >= 1, 'loop restarts with an assign');
  ok(errs.length === 0, 'no page or console errors: ' + errs.join(' ; '));
  await ctx.close();
}

/* ---------- hover, pick, replay, leaving, off screen ---------- */
{
  const { ctx, page, errs } = await open();
  console.log('-- hover focus and resume');
  await clearLog(page); await tab(page, 'orchestration');
  let t0 = null; for (let i = 0; i < 50 && t0 === null; i++) { await sleep(50); const l = await log(page); if (l.length) t0 = l[0].t; }
  await waitSeq(page, t0, 14.0);
  await page.hover('[data-sol-task="dozer"]'); await sleep(200);
  let l = await log(page);
  ok(l.some(x => x.ev === 'focus' && x.d.key === 'dozer'), 'hover sends focus {key:dozer}');
  ok(await page.evaluate(() => [...document.querySelectorAll('[data-sol-task]')].filter(r => r.hasAttribute('data-dim')).map(r => r.dataset.solTask).join()) === 'dig,truck1,truck2,roller', 'other rows dimmed');
  const n0 = (await log(page)).length; await sleep(1200);
  ok((await log(page)).length === n0, 'sequence paused while hovered (no run events)');
  await shot(page, 'd1440-gantt-hover');
  await page.mouse.move(700, 200); await sleep(400);
  l = await log(page);
  ok(l.some(x => x.ev === 'focus' && x.d.key === null), 'leave sends focus {key:null}');
  ok(!(await page.evaluate(() => !!document.querySelector('[data-sol-task][data-dim]'))), 'dim cleared');
  const n1 = (await log(page)).length; await sleep(600);
  ok((await log(page)).length > n1, 'sequence resumes after leave');
  console.log('-- pick from the scene');
  await clearLog(page);
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('tf:solutions-pick', { detail: { key: 'roller' } }))); await sleep(200);
  ok((await log(page)).some(x => x.ev === 'focus' && x.d.key === 'roller'), 'pick focuses the row');
  await page.mouse.click(900, 300); await sleep(200);
  ok((await log(page)).some(x => x.ev === 'focus' && x.d.key === null), 'click elsewhere clears the pick');
  console.log('-- replay');
  await clearLog(page);
  await page.click('[data-sol-gantt-replay]'); await sleep(300);
  l = await log(page);
  const fa = l.find(x => x.ev === 'assign'); ok(fa && fa.d.reset === true, 'replay sends reset before any new assign');
  ok(await page.$eval('[data-sol-gantt-count]', e => e.textContent) === '0 / 5', 'replay restarts at 0 / 5');
  console.log('-- leaving the tab');
  await waitSeq(page, await nowOf(page) - 5000, 5.2); // let a few assigns happen
  await clearLog(page); await tab(page, 'planning'); await sleep(500);
  l = await log(page);
  ok(l.some(x => x.ev === 'assign' && x.d.reset), 'reset on leaving the tab');
  const n2 = (await log(page)).length; await sleep(1500);
  ok((await log(page)).length === n2, 'nothing dispatched while away');
  ok(await page.evaluate(() => document.querySelector('[data-sol-fly]').hidden), 'flight layer hidden while away');
  await clearLog(page); await tab(page, 'orchestration'); await sleep(500);
  l = await log(page);
  ok(l[0] && l[0].ev === 'assign' && l[0].d.reset, 'returning restarts from the schedule (reset first)');
  await sleep(4300);
  ok((await log(page)).filter(x => x.ev === 'assign' && !x.d.reset).length === 1, 'and the first assign follows at about 4 s');
  console.log('-- section off screen');
  await clearLog(page);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await sleep(700);
  ok((await log(page)).some(x => x.ev === 'assign' && x.d.reset), 'scrolling away resets');
  const n3 = (await log(page)).length; await sleep(1200);
  ok((await log(page)).length === n3, 'nothing dispatched while off screen');
  await clearLog(page); await page.evaluate(() => window.scrollTo(0, 0)); await sleep(700);
  ok((await log(page))[0]?.d?.reset === true, 'scrolling back restarts');
  ok(errs.length === 0, 'no page or console errors: ' + errs.join(' ; '));
  await ctx.close();
}

/* ---------- scene API missing or machine not visible: the chip fades at the row ---------- */
for (const q of ['?noscene=1', '?hidden=1']) {
  const { ctx, page, errs } = await open({}, q);
  console.log('-- ' + q);
  await clearLog(page); await tab(page, 'orchestration'); await sleep(6000);
  ok((await log(page)).filter(x => x.ev === 'assign' && !x.d.reset).length >= 1, 'assigns still fire');
  ok(errs.length === 0, 'no errors: ' + errs.join(' ; '));
  await ctx.close();
}

/* ---------- reduced motion ---------- */
{
  const { ctx, page, errs } = await open({ reducedMotion: 'reduce' });
  console.log('-- reduced motion');
  await clearLog(page); await tab(page, 'orchestration'); await sleep(1200);
  const l = await log(page);
  const as = l.filter(x => x.ev === 'assign' && !x.d.reset), rn = l.filter(x => x.ev === 'run');
  ok(as.length === 5 && rn.length === 1 && rn[0].d.p === 1, 'five assigns once plus run p=1 (' + as.length + ' assigns, ' + rn.length + ' run)');
  ok(await page.$eval('[data-sol-gantt-count]', e => e.textContent) === '5 / 5', 'end state: 5 / 5');
  ok(await page.evaluate(() => [...document.querySelectorAll('[data-sol-task-bar],[data-sol-task-fill]')].every(b => Math.abs(new DOMMatrixReadOnly(getComputedStyle(b).transform).a - 1) < 0.001)), 'end state: bars full');
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('[data-sol-gantt]')).transitionDuration === '0s'), 'no transitions');
  const n = (await log(page)).length; await sleep(2500);
  ok((await log(page)).length === n, 'nothing more after the end state');
  await page.screenshot({ path: OUT + 'd1440-gantt-reduced.png' });
  ok(errs.length === 0, 'no errors: ' + errs.join(' ; '));
  await ctx.close();
}

/* ---------- 390 x 844 and 820 x 1180, both tabs ---------- */
for (const [w, h, name] of [[390, 844, 'm390'], [820, 1180, 't820']]) {
  const { ctx, page, errs } = await open({ viewport: { width: w, height: h } });
  console.log('-- ' + name);
  await tab(page, 'planning'); await sleep(300);
  await page.click('[data-sol-plan-step="3"]'); await sleep(2500);
  await shot(page, name + '-plan', '#solutions');
  await tab(page, 'orchestration'); await sleep(400);
  await page.evaluate(() => document.querySelector('[data-sol-gantt]').scrollIntoView({ block: 'center' }));
  await page.mouse.move(2, 2); // keep the pointer off the rows (hover pauses)
  const t0 = await nowOf(page); await waitSeq(page, t0, 7.0); // mid assignment, then running
  await shot(page, name + '-gantt-assign', '#solutions');
  await waitSeq(page, t0, 15.0);
  await shot(page, name + '-gantt-running', '#solutions');
  const over = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  ok(!over, name + ': no horizontal overflow');
  ok(errs.length === 0, name + ': no errors ' + errs.join(' ; '));
  await ctx.close();
}

await browser.close();
console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
