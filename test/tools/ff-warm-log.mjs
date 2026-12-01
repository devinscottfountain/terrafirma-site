// ff-warm-log.mjs: the [film warm] console lines of one load on the no-parallel path, for before / after comparisons of shader changes.
//   node test/tools/ff-warm-log.mjs [query] [out.txt]      default query: par=0&qa&gov=log
// Software GL (SwiftShader): the ms in the slow lines are a weak signal for the real thing (D3D HLSL on Windows), but a program that unrolls less compiles less here too.
import { launch, serve, ORIGIN } from '../lib-route.mjs';
import fs from 'node:fs';
const QS = process.argv[2] || 'par=0&qa&gov=log', OUT = process.argv[3];
const browser = await launch(), page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); await serve(page, {});
const lines = [], errs = []; page.on('console', m => { const t = m.text(); if (/film warm|film perf/.test(t)) lines.push(t); else if (m.type() === 'error' || /ERROR|shader|GLSL/i.test(t)) errs.push(t.slice(0, 300)); });
page.on('pageerror', e => errs.push('PAGEERR ' + e.message));
await page.addInitScript(() => addEventListener('tf:film-ready', () => { window.__ready = 1; }));
await page.goto(`${ORIGIN}/test/film.html?${QS}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready, null, { timeout: 600000 });
let last = -1, flat = 0; for (let i = 0; i < 240 && flat < 16; i++) { await page.waitForTimeout(500); const n = await page.evaluate(() => window.TFFilm.film.renderer.info.programs.length); flat = n === last ? flat + 1 : 0; last = n; }
const out = lines.join('\n') + '\nPROGRAMS ' + last + '\nERRORS ' + JSON.stringify(errs.slice(0, 8)) + '\n';
if (OUT) fs.writeFileSync(OUT, out); else console.log(out);
await browser.close();
