// dump-materials.mjs: which materials share which program (?par=0 path, after the colony warm-up). One row per program: the world it first shows in, its defines,
// how many materials and leaves use it, and a sample of material / object names. Shows where two programs differ only by a define that could be shared.
// Usage: node test/dump-materials.mjs [query]
import { launch, serve, ORIGIN } from './lib-route.mjs';
const QS = process.argv[2] || 'par=0&qa';
const browser = await launch(), page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); await serve(page, {});
await page.addInitScript(() => addEventListener('tf:film-ready', () => { window.__ready = 1; }));
await page.goto(`${ORIGIN}/test/film.html?${QS}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready, null, { timeout: 600000 });
let last = -1, flat = 0; for (let i = 0; i < 120 && flat < 10; i++) { await page.waitForTimeout(500); const n = await page.evaluate(() => window.TFFilm.film.renderer.info.programs.length); flat = n === last ? flat + 1 : 0; last = n; }
const rows = await page.evaluate(() => {
  const f = window.TFFilm.film, r = f.renderer, by = new Map();
  const top = o => { while (o.parent && o.parent.parent) o = o.parent; return o; };
  const label = o => { const n = []; for (let p = o; p && n.length < 3; p = p.parent) if (p.name) n.push(p.name); return n.join('<') || o.type; };
  f.scene.traverse(o => {
    for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) {
      const p = r.properties.get(m).currentProgram; if (!p) continue;
      const e = by.get(p.cacheKey) || { key: p.cacheKey, id: p.id, type: m.type, mats: new Set(), objs: 0, names: new Set(), tops: new Set(), cpk: new Set() };
      e.mats.add(m.uuid); e.objs++; if (e.names.size < 4) e.names.add((m.name || '-') + '@' + label(o)); e.tops.add(top(o).type + ':' + (top(o).name || top(o).children.length));
      e.cpk.add(m.customProgramCacheKey ? m.customProgramCacheKey() : ''); by.set(p.cacheKey, e);
    }
  });
  const gl = r.getContext();
  return [...by.values()].map(e => { const p = r.info.programs.find(q => q.cacheKey === e.key), src = gl.getShaderSource(p.fragmentShader) || ''; const fl = [...new Set(((gl.getShaderSource(p.vertexShader) || '') + src).split('\n').map(l => /^#define (USE_INSTANCING_COLOR|USE_INSTANCING|USE_COLOR|USE_ENVMAP|USE_FOG|DOUBLE_SIDED|FLIP_SIDED|USE_MAP|USE_ALPHAHASH|USE_ALPHAMAP|FLAT_SHADED|USE_SKINNING|USE_MORPHTARGETS|TONE_MAPPING|USE_SIZEATTENUATION|USE_ALPHATEST)\b/.exec(l)).filter(Boolean).map(m => m[1].replace('USE_', '').toLowerCase()))].join(','); return { id: e.id, fl, type: e.type, mats: e.mats.size, objs: e.objs, tops: [...e.tops].join(','), cpk: [...e.cpk].join('|'), names: [...e.names].join('  '), key: e.key.replace(/\s+/g, ' '), frag: src.split('\n').length }; });
});
rows.sort((a, b) => a.id - b.id);
for (const r of rows) console.log(String(r.id).padStart(3), r.type.padEnd(21), r.fl.padEnd(34), 'mats', String(r.mats).padStart(3), 'objs', String(r.objs).padStart(4), 'frag', String(r.frag).padStart(4), '| top', r.tops, '| cpk', r.cpk, '|', r.names);
if (process.env.KEYS) for (const r of rows) console.log(r.id, r.key);
await browser.close();
