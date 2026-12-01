// check-warm.mjs: film warm-up on the no-parallel-compile path (Firefox). Headless SwiftShader Chrome has no KHR_parallel_shader_compile, and ?par=0 forces
// the path anywhere. Prints time to film.ready, program counts (at ready, after the colony warm-up), and the long tasks (>= 50 ms) seen on the main thread.
// Software GL: ratios only, not GPU numbers. Usage: node test/check-warm.mjs [query]   (default: par=0&gov=log&qa; ?gov=log adds the [film warm] lines)
import { launch, serve, ORIGIN } from './lib-route.mjs';
const QS = process.argv[2] || 'par=0&gov=log&qa';
const browser = await launch(), page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); await serve(page, {});
const logs = []; page.on('console', m => { if (/film warm/.test(m.text())) logs.push(m.text()); }); page.on('pageerror', e => logs.push('PAGEERR ' + e.message));
await page.addInitScript(() => {
  window.__lt = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true });
  addEventListener('tf:film-ready', () => { window.__ready = Math.round(performance.now()); window.__pr = window.TFFilm.film.renderer.info.programs.length; });
});
await page.goto(`${ORIGIN}/test/film.html?${QS}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready, null, { timeout: 600000 });
let last = -1, flat = 0; for (let i = 0; i < 120 && flat < 12; i++) { await page.waitForTimeout(500); const n = await page.evaluate(() => window.TFFilm.film.renderer.info.programs.length); flat = n === last ? flat + 1 : 0; last = n; }
const r = await page.evaluate(() => ({ ready: window.__ready, atReady: window.__pr, lt: window.__lt }));
console.log(logs.join('\n')); console.log(JSON.stringify({ readyMs: r.ready, programsAtReady: r.atReady, programsAfterColony: last, longTasksMs: r.lt.map(x => x[1]), longAt: r.lt.filter(x => x[1] > 300) }));
if (r.atReady !== 51 && process.env.EXPECT_PROGRAMS) process.exitCode = 1;
await browser.close();
