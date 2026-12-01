// shot-film.mjs: deterministic film stills for before / after pixel diffs (the film's own canvas, no page chrome).
// Seeded Math.random, the film driven by hand (film.stop(); start(true); step(1/60) x N), the film clock set and frozen per shot, one shot per clock value.
//   node test/shot-film.mjs <label> [query]    -> test/out/film-<label>/NN.png    compare: python3 test/diff-png.py a.png b.png   or   node test/shot-film.mjs --diff <labelA> <labelB>
// Default query: par=0&qa. Software GL: the same build must reproduce itself exactly (run it twice to get the noise floor, expected 0).
import { launch, serve, ORIGIN } from './lib-route.mjs';
import fs from 'node:fs';
import { fakeParallel } from './lib/fakepar.mjs';
import { execFileSync } from 'node:child_process';
const A = process.argv.slice(2);
if (A[0] === '--diff') { // max channel delta per still
  const [a, b] = [A[1], A[2]]; let worst = 0;
  for (const f of fs.readdirSync(`test/out/film-${a}`).filter(f => f.endsWith('.png')).sort()) {
    let o; try { o = execFileSync('python3', ['test/diff-png.py', `test/out/film-${a}/${f}`, `test/out/film-${b}/${f}`], { encoding: 'utf8' }); } catch (e) { o = e.stdout || String(e); }
    const m = /max delta (\d+)/.exec(o); if (m) worst = Math.max(worst, +m[1]); console.log(f, o.trim());
  }
  console.log('max delta over all stills:', worst); process.exit(0);
}
const label = A[0] || 'run', QS = A[1] || 'par=0&qa', dir = `test/out/film-${label}/`; fs.mkdirSync(dir, { recursive: true });
const CLOCKS = [-1.9, -1.4, -0.9, -0.3, 0.1, 0.3, 0.44, 0.52, 0.7, 0.95, 1.08];
const browser = await launch(), page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage(); await serve(page, {});
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
if (process.env.FAKEPAR) await fakeParallel(page);   // FAKEPAR=1: Chrome-like parallel path
await page.addInitScript(() => { let a = 0x9e3779b9; Math.random = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  addEventListener('tf:film-ready', () => { window.__ready = 1; }); });
await page.goto(`${ORIGIN}/test/film.html?${QS}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready, null, { timeout: 600000 });
let last = -1, flat = 0; for (let i = 0; i < 200 && flat < 16; i++) { await page.waitForTimeout(500); const n = await page.evaluate(() => window.TFFilm.film.renderer.info.programs.length); flat = n === last ? flat + 1 : 0; last = n; }
await page.evaluate(() => { const f = window.TFFilm.film; f.stop(); f.start(true); });
for (let i = 0; i < CLOCKS.length; i++) {
  const url = await page.evaluate(v => { const f = window.TFFilm.film, sec = document.querySelector('section[data-three="film"]'); f.freeze = false; f.setClock(10 + v);
    window.scrollTo(0, sec.getBoundingClientRect().top + scrollY + f.yOfClock(v)); f.snap(); f.freeze = true;
    for (let k = 0; k < 30; k++) f.step(1 / 60); return f.canvas.toDataURL('image/png'); }, CLOCKS[i]);   // draw and snapshot share a task (no preserveDrawingBuffer)
  fs.writeFileSync(`${dir}${String(i).padStart(2, '0')}.png`, Buffer.from(url.split(',')[1], 'base64'));
}
console.log(label, CLOCKS.length, 'stills in', dir, errs.length ? 'ERRORS ' + JSON.stringify(errs.slice(0, 4)) : 'no errors', 'programs', last);
await browser.close();
