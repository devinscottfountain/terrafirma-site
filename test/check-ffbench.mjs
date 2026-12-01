// check-ffbench.mjs: the compile bench (film/ffbench.js), ?par=0&ffbench=1 in headless SwiftShader Chrome.
//  1. every variant compiles and links with no shader error, none is skipped (a skip means a source anchor moved: fix the bench), the [ffbench] done line prints
//  2. nothing leaks: three's program count and the GL objects the bench made are back to where they started
//  3. the page is unharmed: a few frames render afterwards with no GL error and no page error
//  4. without the flag the bench chunk is never requested and prints nothing
// Software GL: the milliseconds mean nothing here (the link is quick, the draw is where SwiftShader builds code); only the structure is checked. Usage: node test/check-ffbench.mjs
import { launch, serve, ORIGIN } from './lib-route.mjs';
import fs from 'node:fs';
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const browser = await launch();

async function run(qs, wait) {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); await serve(page, {});
  const lines = [], errs = [], reqs = []; let resolveDone; const done = new Promise(r => { resolveDone = r; });
  page.on('console', m => { const t = m.text(); if (t.startsWith('[ffbench]')) { lines.push(t); if (t.startsWith('[ffbench] done')) resolveDone(); } if (m.type() === 'error') errs.push(t.slice(0, 200)); });
  page.on('pageerror', e => errs.push(e.message)); page.on('request', r => reqs.push(r.url()));
  await page.addInitScript(() => addEventListener('tf:film-ready', () => { window.__ready = 1; }));
  await page.goto(`${ORIGIN}/test/film.html?${qs}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__ready, null, { timeout: 300000 });
  await wait(page, done);
  return { page, lines, errs, reqs };
}

// 1 to 3: the bench run
{
  let started = null;
  const { page, lines, errs } = await run('par=0&ffbench=1&qa', async (page, done) => {
    await Promise.race([done, new Promise(r => setTimeout(() => r('timeout'), 280000))]);
    started = await page.evaluate(() => window.__ffbench || null);
  });
  const rows = lines.filter(l => / frag \d+ lines \d+ loops ops \d+/.test(l)), errLines = lines.filter(l => / ERROR /.test(l)), skips = lines.filter(l => / skip /.test(l));
  const done = lines.find(l => l.startsWith('[ffbench] done'));
  ok(!!done, 'done line printed: ' + (done || 'none'));
  ok(errLines.length === 0, 'no variant failed to compile or link' + (errLines.length ? ': ' + errLines[0].slice(0, 300) : ''));
  ok(skips.length === 0, 'no variant skipped (every anchor found)' + (skips.length ? ': ' + skips.slice(0, 3).join(' / ') : ''));
  ok(rows.length >= 40 && rows.length <= 50, `variants compiled: ${rows.length} (about 40)`);
  const ids = ['site-ground', 'colony-ground', 'air-dome', 'mars-surface', 'atmosphere', 'site-std-color', 'site-std-envmap'];
  ok(ids.every(id => rows.some(l => l.startsWith(`[ffbench] ${id} current `))), 'every program has a current line');
  ok(rows.every(l => +/\[ffbench\] \S+ \S+ (\d+) frag/.exec(l)[1] > 0), 'every variant took a measurable time');
  const need = ['plain', 'no-noise', 'pt-off', 'shadow-receive-off', 'fog-off', 'half-steps', 'quarter-steps', 'old-all-before-rolling', 'no-night-city-lod', 'no-tree-loop', 'no-craters'];
  ok(need.every(n => rows.some(l => l.includes(` ${n}`))), 'the named variant families are all there');
  const table = lines.find(l => l.startsWith('[ffbench] summary'));
  ok(!!table && table.split('\n').length > 40, 'summary table is one console.log with a row per variant');
  ok(started && started.leaks === 0 && started.programLeak === 0, `nothing leaked: gl objects ${started && started.leaks}, three programs ${started && started.programLeak}`);
  ok(started && !started.aborted, 'ran to the end (not aborted)');
  // 3: the film still draws after the bench (the live loop forgot its GL state and re-applies it)
  const after = await page.evaluate(() => {
    const f = window.TFFilm.film, gl = f.renderer.getContext(), n0 = f.renderer.info.programs.length; while (gl.getError());
    f.stop(); f.start(true); for (let i = 0; i < 6; i++) f.step(1 / 60);
    const px = new Uint8Array(4); const e = gl.getError(); return { err: e, programs: f.renderer.info.programs.length - n0 };
  });
  ok(after.err === 0, 'frames after the bench: no GL error (' + after.err + ')');
  ok(after.programs === 0, 'frames after the bench compile nothing new (' + after.programs + ')');
  ok(errs.length === 0, 'no page or console errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await page.context().close();
}

// 4: the normal path
{
  const { lines, reqs, errs } = await run('par=0&qa', async page => { await page.waitForTimeout(8000); });
  ok(!reqs.some(u => /ffbench/.test(u)), 'normal path: ffbench.js is never requested');
  ok(lines.length === 0, 'normal path: no [ffbench] output');
  ok(errs.length === 0, 'normal path: no errors');
}
// and no static import anywhere (a bundler would pull it into the main chunk)
{
  const bad2 = [];
  for (const d of ['film', 'footer', '.']) for (const f of fs.readdirSync(d).filter(f => f.endsWith('.js'))) { const t = fs.readFileSync(`${d}/${f}`, 'utf8'); if (/^\s*import[^(]*from\s*['"][^'"]*ffbench/m.test(t)) bad2.push(`${d}/${f}`); }
  ok(bad2.length === 0, 'no static import of ffbench.js' + (bad2.length ? ': ' + bad2.join(', ') : ''));
}
await browser.close();
console.log(bad ? `FAILED ${bad}` : 'ALL PASS'); process.exit(bad ? 1 : 0);
