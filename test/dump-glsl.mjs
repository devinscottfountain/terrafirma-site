// dump-glsl.mjs: final GLSL (after three's chunk expansion and defines) of every film program on the ?par=0 path, ranked by estimated cost.
// Why not plain line count: three's chunks carry every helper (a MeshStandardMaterial fragment is ~1800 lines, most of it never called), and a
// D3D compiler drops what main() never reaches. So each source is cut into top-level functions, the call graph is walked from main(), and only the
// reachable lines count. Per program: reachable fragment lines, vertex lines, for-loops reachable (after three's own unroll), texture fetches reachable
// (a shadow tap is one), shadow lights (getShadow / getPointShadow calls in main), the shadow filter (taps per light), branches.
// Usage: node test/dump-glsl.mjs [query]   (default par=0&qa)      OUT=1 also writes every source to test/out/glsl/NNN.frag|vert and a json rank
//   cost = expanded statements (frag + vert, constant-bound loops multiplied out, calls inlined) + 6 per expanded texture fetch (a rough weight, only the order matters)
import { launch, serve, ORIGIN } from './lib-route.mjs';
import fs from 'node:fs';
const QS = process.argv[2] || 'par=0&qa';
const browser = await launch(), page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); await serve(page, {});
await page.addInitScript(() => addEventListener('tf:film-ready', () => { window.__ready = 1; }));
await page.goto(`${ORIGIN}/test/film.html?${QS}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready, null, { timeout: 600000 });
let last = -1, flat = 0; for (let i = 0; i < 120 && flat < 8; i++) { await page.waitForTimeout(500); const n = await page.evaluate(() => window.TFFilm.film.renderer.info.programs.length); flat = n === last ? flat + 1 : 0; last = n; }
const raw = await page.evaluate(() => {
  const r = window.TFFilm.film.renderer, gl = r.getContext();
  return r.info.programs.map(p => ({ name: p.name, key: p.cacheKey, f: gl.getShaderSource(p.fragmentShader) || '', v: gl.getShaderSource(p.vertexShader) || '' }));
});
import { preprocess, fns, reach, expanded } from '../film/glslops.js';
const rows = raw.map((p, i) => {
  const pf = preprocess(p.f), fd = preprocess.defs, pv = preprocess(p.v), F = reach(pf), V = reach(pv), fullF = p.f.split('\n').length, X = expanded(pf, fd), XV = expanded(pv, preprocess.defs);
  const sname = /#define SHADER_NAME (.*)/.exec(p.f)?.[1].trim() || '', stype = /#define SHADER_TYPE (\w+)/.exec(p.f)?.[1] || '';
  const soft = /#define SHADOWMAP_TYPE_PCF_SOFT/.test(p.f), pcf = /#define SHADOWMAP_TYPE_PCF\b/.test(p.f);
  const nTex = (F.tex), cost = X.stm + XV.stm + 6 * X.tex;
  const defs = [...new Set((p.v + '\n' + p.f).split('\n').filter(l => /^#define (USE_|FLAT_SHADED|DOUBLE_SIDED|FLIP_SIDED|DEPTH_PACKING|USE_|[A-Z][A-Z0-9_]*\s+[-\w.]+$)/.test(l) && !/^#define (HIGH_PRECISION|SHADER_|GAMMA|PI|RECIPROCAL|EPSILON|saturate|whiteComp|varying|gl_|texture|OPAQUE|USE_SHADOWMAP|SHADOWMAP_TYPE|VERTEX_TEXTURES|MAX_BONES|UV|MAP_UV|USE_UV|NORMAL_UV|USE_FOG|FLIP_SIDED)/.test(l)).map(l => l.slice(8).replace(/\s+/g, ' ').trim()))];
  return { i, name: sname || stype, type: stype, key: p.key.replace(/\s+/g, ' '), cost, xs: X.stm, xt: X.tex, xl: X.loops, xi: X.maxIt, xv: XV.stm, fReach: F.lines, fFull: fullF, vReach: V.lines, loops: F.loops + V.loops, tex: nTex, cmp: F.cmp, shDir: F.shDir, shPt: F.shPt, ifs: F.ifs, shadow: soft ? 'PCF_SOFT' : pcf ? 'PCF' : /#define SHADOWMAP_TYPE_BASIC/.test(p.f) ? 'BASIC' : '', defs: defs.join(' '), f: p.f, v: p.v };
});
rows.sort((a, b) => b.cost - a.cost);
if (process.env.FNS) { // FNS=<name substring>: per function expanded ops of the costliest matching program (callees inlined), to see what a program is made of
  for (const r of rows.filter(x => x.name.includes(process.env.FNS)).slice(0, +process.env.FNSN || 1)) { const pf = preprocess(r.f), X = expanded(pf, preprocess.defs); console.log('FNS', r.name, 'main ops', X.stm); [...X.memo].sort((a, b) => b[1].stm - a[1].stm).slice(0, 14).forEach(([n, v]) => console.log('  ', n.padEnd(14), 'ops', String(v.stm).padStart(6), 'tex', v.tex, 'loops', v.loops)); } }
if (process.env.OUT) { fs.mkdirSync('test/out/glsl', { recursive: true }); rows.forEach((x, k) => { fs.writeFileSync(`test/out/glsl/${String(k + 1).padStart(3, '0')}.frag`, x.f); fs.writeFileSync(`test/out/glsl/${String(k + 1).padStart(3, '0')}.vert`, x.v); }); fs.writeFileSync('test/out/glsl-rank.json', JSON.stringify(rows.map(({ f, v, ...r }) => r), null, 1)); }
console.log('programs', rows.length, ' (reach = lines the compiler keeps; full = lines in the source; shDir/shPt = shadow lookups called from main; cmp = shadow-compare taps kept)');
rows.forEach((x, k) => console.log(String(k + 1).padStart(3), 'cost', String(x.cost).padStart(5), 'frag-stm', String(x.xs).padStart(5), 'tex', String(x.xt).padStart(4), 'vert-stm', String(x.xv).padStart(4), 'loops', String(x.xl).padStart(2), 'maxIter', String(x.xi).padStart(2), 'lines', String(x.fReach).padStart(4) + '/' + String(x.fFull).padEnd(4), 'cmp', String(x.cmp).padStart(2), 'shD/P', x.shDir + '/' + x.shPt, 'if', String(x.ifs).padStart(3), x.shadow.padEnd(8), '|', x.type, x.name, '|', x.defs.slice(0, 90)));
await browser.close();
