// check-idle.mjs: the late warm-ups on the no-parallel path (?par=0, and Firefox) run only in quiet, never in a scroll, and still finish.
// Software GL, so only ordering and counts mean anything, not ms. Page hooks: renderer.compile (every warm-up slice goes through it) is timestamped, and
// every wheel / touch / key / scroll / pointer-down is timestamped; a "slice" is a cluster of compile calls less than 25 ms apart.
//   1. idle: the colony build and its programs complete with no input; the slices are spread over idle slots (more than one task), and program counts match EXPECT
//   2. wheel stream: from film.ready a wheel event every 90 ms for 8 s: no slice starts within 400 ms of an input; the phase stays unfinished while it runs
//      and resumes (and completes) once the stream stops, its first slice at least 400 ms after the last input
//   3. fallback: input never stops, but the film is scrolled to the approach distance (S > 0.3): the phase finishes the old way, program counts equal run 1
//   4. the parallel path (fake KHR_parallel_shader_compile, test/lib/fakepar.mjs) takes none of this: counts as before, no idle gating in the log
//   5. before film.ready (site, space and post slices, the two throwaway draws, post.warm): a wheel event every 90 ms from page start: none of them starts within 400 ms
//      of an input, the film is not ready while input continues, and once the stream stops it finishes (first step 400 ms after the last input, program count EXPECT_READY)
//   6. before film.ready, canvas in view, input never stops: the starve limit (5 s) lets the phases finish the old way: film.ready arrives, some steps ran as the fallback (no deadlock)
// Usage: node test/check-idle.mjs        EXPECT_READY / EXPECT_FINAL override the expected program counts
import { launch, serve, ORIGIN } from './lib-route.mjs';
import { fakeParallel } from './lib/fakepar.mjs';
const EXPECT_READY = +(process.env.EXPECT_READY || 51), EXPECT_FINAL = +(process.env.EXPECT_FINAL || 99);
const QUIET = 400, TOL = 30; // ms: timers are not exact, a slice may begin this much inside the quiet window without it counting as a violation
const browser = await launch(); let bad = 0; const rows = [];
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } return c; };

async function open(qs, { par = false, stream = 0 } = {}) {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); await serve(page, {});
  if (par) await fakeParallel(page);
  const logs = []; page.on('console', m => { if (/film warm/.test(m.text())) logs.push(m.text()); }); page.on('pageerror', e => logs.push('PAGEERR ' + e.message));
  if (stream) await page.addInitScript(preStream, stream);
  await page.addInitScript(() => {
    window.__in = []; window.__comp = []; window.__ready = 0;
    for (const e of ['wheel', 'touchstart', 'touchmove', 'keydown', 'scroll', 'pointerdown']) addEventListener(e, () => window.__in.push(performance.now()), { capture: true, passive: true });
    let v; Object.defineProperty(window, 'TFFilm', { configurable: true, get: () => v, set: x => { v = x; const r = x.film.renderer, c = r.compile.bind(r); r.compile = (...a) => { window.__comp.push(performance.now()); return c(...a); }; } });
    addEventListener('tf:film-ready', () => { window.__ready = performance.now(); window.__pr = window.TFFilm.film.renderer.info.programs.length; });
  });
  await page.goto(`${ORIGIN}/test/film.html?${qs}`, { waitUntil: 'load' });
  return { page, logs };
}
const progs = page => page.evaluate(() => window.TFFilm.film.renderer.info.programs.length);
async function settle(page, max = 120) { let last = -1, flat = 0; for (let i = 0; i < max * 2 && flat < 14; i++) { await page.waitForTimeout(500); const n = await progs(page); flat = n === last ? flat + 1 : 0; last = n; } return last; }
// film.warmSlices (?gov=log): every colony slice and build chunk with the ms since the last input when it started. Idle-gated ones must start after QUIET of quiet.
const slices = page => page.evaluate(() => window.TFFilm.film.warmSlices.filter(s => s.label === 'colony' || s.label === 'build'));
const PRE = ['site', 'space', 'post', 'throwaway site', 'throwaway space', 'post.warm'];
const preSlices = page => page.evaluate(L => (window.TFFilm ? window.TFFilm.film.warmSlices.filter(s => L.includes(s.label)) : []), PRE);
const preStream = ms => { window.__stream2 = setInterval(() => dispatchEvent(new WheelEvent('wheel', { deltaY: 1 })), ms); };   // addInitScript(preStream, ms): runs from the first script of the page
const violations = sl => sl.filter(s => s.idle && s.since < QUIET - TOL);
const streamOn = (page, ms) => page.evaluate(ms => { window.__stream = setInterval(() => dispatchEvent(new WheelEvent('wheel', { deltaY: 1 })), ms); }, ms);   // synthetic: real wheel calls queue behind the compile tasks
const streamOff = page => page.evaluate(() => clearInterval(window.__stream));

// 1. idle
{ const { page, logs } = await open('par=0&gov=log&qa'); await page.waitForFunction(() => window.__ready, null, { timeout: 600000 });
  const atReady = await page.evaluate(() => window.__pr), fin = await settle(page), sl = await slices(page), late = logs.filter(l => /colony: .*idle-gated/.test(l));
  const col = sl.filter(s => s.label === 'colony'), bld = sl.filter(s => s.label === 'build');
  ok(atReady === EXPECT_READY, `idle: programs at ready ${atReady} != ${EXPECT_READY}`); ok(fin === EXPECT_FINAL, `idle: programs after colony ${fin} != ${EXPECT_FINAL}`);
  ok(late.length === 1, 'idle: the colony phase line says idle-gated'); ok(logs.some(l => /top 5 of \d+ programs by frag lines \(colony warmed\)/.test(l)), 'idle: the top 5 programs line is logged after the colony warm'); ok(col.length > 5 && bld.length > 3, `idle: spread over many tasks (${col.length} slices, ${bld.length} build chunks)`);
  ok(col.every(s => s.idle), 'idle: every colony slice waited for an idle turn'); ok(violations(sl).length === 0, 'idle: no slice starts inside a quiet window');
  rows.push(['idle', `programs ${atReady} -> ${fin}`, `${col.length} slices + ${bld.length} build chunks`, late[0] ? late[0].replace('[film warm] ', '') : '']); await page.context().close(); }

// 2. wheel stream from film.ready: pause, then resume
let ref;
{ const { page } = await open('par=0&gov=log&qa'); await page.waitForFunction(() => window.__ready, null, { timeout: 600000 });
  await streamOn(page, 90); const t0 = Date.now(); await page.waitForTimeout(8000);
  const mid = await slices(page), midDone = await page.evaluate(() => window.TFFilm.film.warmed), tEnd = await page.evaluate(() => performance.now());
  await streamOff(page); const lastIn = await page.evaluate(() => Math.max(...window.__in));
  const fin = await settle(page), sl = await slices(page), v = violations(sl), before = mid.filter(s => s.t < lastIn), after = sl.filter(s => s.t > lastIn);
  ok(v.length === 0, `stream: ${v.length} slices began within ${QUIET} ms of an input (first: ${v[0] && v[0].since.toFixed(0)} ms after)`);
  ok(!midDone, 'stream: the colony warm-up was not finished while input kept coming'); ok(before.length <= 8, `stream: at most a few slices ran before the first input paused it (${before.length})`);
  const first = after[0]; ok(first && first.since >= QUIET - TOL, `stream: resumed ${first && first.since.toFixed(0)} ms after the last input`); ok(fin === EXPECT_FINAL, `stream: programs after colony ${fin} != ${EXPECT_FINAL}`);
  ref = fin; rows.push(['wheel stream', `8 s of wheel events every 90 ms`, `${before.length} slices before / during, ${after.length} after`, first ? `resumed ${first.since.toFixed(0)} ms after the last input` : '', `programs ${fin}`]); await page.context().close(); }

// 3. fallback: input never stops but the film is approached early
{ const { page } = await open('par=0&gov=log&qa'); await page.waitForFunction(() => window.__ready, null, { timeout: 600000 });
  await streamOn(page, 90); await page.waitForTimeout(1500);
  const y = await page.evaluate(() => { const f = window.TFFilm.film, sec = document.querySelector('section[data-three="film"]'), y = f.yOf(0.34); window.scrollTo(0, sec.getBoundingClientRect().top + scrollY + y); return y; });
  let done = false; for (let i = 0; i < 240 && !done; i++) { await page.waitForTimeout(500); done = await page.evaluate(() => window.TFFilm.film.warmed); }
  const fin = await settle(page); await streamOff(page); const sl = await slices(page), fb = sl.filter(s => s.label === 'colony' && !s.idle);
  ok(done, 'fallback: the colony warm-up finished while input never stopped'); ok(fin === EXPECT_FINAL, `fallback: programs after colony ${fin} != ${EXPECT_FINAL}`); ok(fin === ref, 'fallback: same program count as the quiet runs');
  ok(fb.length > 0, 'fallback: the remaining slices ran the old way (not idle-gated)');
  rows.push(['fallback (S > 0.3, input never stops)', `film y ${y.toFixed(0)} px`, `${fb.length} slices ran as the fallback`, `programs ${fin}`]); await page.context().close(); }

// 4. parallel path untouched
{ const { page, logs } = await open('gov=log&qa', { par: true }); await page.waitForFunction(() => window.__ready, null, { timeout: 600000 });
  const atReady = await page.evaluate(() => window.__pr), fin = await settle(page), idleLines = logs.filter(l => /idle-gated|build chunk/.test(l));
  ok(atReady === EXPECT_READY, `parallel: programs at ready ${atReady} != ${EXPECT_READY}`); ok(fin === EXPECT_FINAL, `parallel: programs after colony ${fin} != ${EXPECT_FINAL}`); ok(idleLines.length === 0, 'parallel: no idle-gate lines');
  rows.push(['parallel path (fake KHR_parallel_shader_compile)', `programs ${atReady} -> ${fin}`, 'no idle gating']); await page.context().close(); }

// 5. before film.ready: wheel stream from page start
{ const { page, logs } = await open('par=0&gov=log&qa', { stream: 90 }); await page.waitForTimeout(14000);
  const mid = await preSlices(page), midReady = await page.evaluate(() => window.__ready), mv = violations(mid);
  ok(!midReady, 'pre-ready stream: film.ready did not arrive while input kept coming'); ok(mv.length === 0, `pre-ready stream: ${mv.length} steps began within ${QUIET} ms of an input (first: ${mv[0] && mv[0].label} ${mv[0] && mv[0].since.toFixed(0)} ms after)`);
  ok(mid.every(s => s.idle), 'pre-ready stream: nothing ran as the fallback (the canvas is not in view)');
  await page.evaluate(() => clearInterval(window.__stream2)); const lastIn = await page.evaluate(() => Math.max(...window.__in));
  await page.waitForFunction(() => window.__ready, null, { timeout: 600000 }); const atReady = await page.evaluate(() => window.__pr), all = await preSlices(page), after = all.filter(s => s.t > lastIn);
  ok(violations(all).length === 0, 'pre-ready stream: no step inside a quiet window, whole run'); ok(atReady === EXPECT_READY, `pre-ready stream: programs at ready ${atReady} != ${EXPECT_READY}`);
  ok(after.length > 0 && after[0].since >= QUIET - TOL, `pre-ready stream: resumed ${after[0] && after[0].since.toFixed(0)} ms after the last input`);
  const labels = [...new Set(all.map(s => s.label))]; ok(PRE.every(l => labels.includes(l)), `pre-ready stream: every step was gated and logged (${labels.join(', ')})`);
  const gl = logs.filter(l => /(site|space|post): .*idle-gated/.test(l)); ok(gl.length === 3, `pre-ready stream: site, space and post phase lines say idle-gated (${gl.length})`);
  ok(logs.some(l => /top 5 of \d+ programs by frag lines \(ready\)/.test(l)) && logs.some(l => /top 5 of \d+ programs by loops \(ready\)/.test(l)), 'pre-ready stream: the top 5 programs lines are logged');
  rows.push(['pre-ready wheel stream', `14 s of wheel events every 90 ms from page start`, `${mid.length} steps during, ${after.length} after`, after[0] ? `resumed ${after[0].since.toFixed(0)} ms after the last input` : '', `programs ${atReady} at ready`]); await page.context().close(); }

// 6. before film.ready: the canvas in view and input that never stops: no deadlock
{ const { page } = await open('par=0&gov=log&qa', { stream: 90 }); await page.waitForTimeout(1500);
  await page.evaluate(() => { const sec = document.querySelector('section[data-three="film"]'); window.scrollTo(0, sec.getBoundingClientRect().top + scrollY + 200); });
  const t0 = Date.now(); let ready = false; for (let i = 0; i < 1200 && !ready; i++) { await page.waitForTimeout(500); ready = await page.evaluate(() => window.__ready); }
  const all = await preSlices(page), fb = all.filter(s => !s.idle); await page.evaluate(() => clearInterval(window.__stream2));
  ok(ready, 'pre-ready starve: film.ready arrived although input never stopped and the canvas was in view'); ok(fb.length > 0, 'pre-ready starve: the remaining steps ran the old way after the starve limit');
  ok(violations(all).length === 0, 'pre-ready starve: the gated steps before the limit still kept out of the quiet windows');
  rows.push(['pre-ready starve (canvas in view, input never stops)', `ready after ${((Date.now() - t0) / 1000).toFixed(0)} s`, `${all.length - fb.length} gated + ${fb.length} fallback steps`]); await page.context().close(); }

for (const r of rows) console.log(r.join(' | '));
console.log(bad ? 'FAIL ' + bad : 'check-idle ok'); await browser.close(); process.exit(bad ? 1 : 0);
