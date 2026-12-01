// find-lazy.mjs: find textures that are sampled before anything wrote to them (Chrome's "Tex image TEXTURE_2D level 0 is incurring lazy initialization", seen on Windows).
// A WebGL texture made with texStorage2D / texImage2D(null) holds nothing until a draw, clear or upload fills it; the first sample of an unwritten one makes ANGLE clear it lazily.
// This hooks WebGL2: it tracks which textures were written (uploaded with data, or attached to a framebuffer that was drawn, cleared or blitted into), and at every draw
// checks the textures behind the program's sampler uniforms. Prints each offender once: the size, the format and the film.js / post.js frame that drew it.
// Usage: node test/find-lazy.mjs [query]   (default par=0&qa; walks the film clock from the lot to the launch)
import { launch, serve, ORIGIN } from './lib-route.mjs';
const QS = process.argv[2] || 'par=0&qa';
const browser = await launch(), page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); await serve(page, {});
page.on('console', m => { if (/lazy init/i.test(m.text())) console.log('CHROME:', m.text().slice(0, 200)); });
await page.addInitScript(() => {
  const P = WebGL2RenderingContext.prototype, seen = new Map(); window.__lazy = seen;
  const wrap = (n, f) => { const o = P[n]; P[n] = function (...a) { return f.call(this, o, a) ?? o.apply(this, a); }; };
  const W = new WeakMap(), FB = new WeakMap(), PR = new WeakMap(); let bound2D = new Map(), unit = 0, curFB = null, curDrawFB = null;
  const info = t => W.get(t) || W.set(t, { init: false, w: 0, h: 0, fmt: '', made: '' }).get(t);
  const bindOf = (gl, tgt) => gl.getParameter(tgt === 0x0DE1 ? gl.TEXTURE_BINDING_2D : tgt === 0x8513 ? gl.TEXTURE_BINDING_CUBE_MAP : tgt === 0x8C1A ? gl.TEXTURE_BINDING_2D_ARRAY : gl.TEXTURE_BINDING_3D);
  for (const n of ['texStorage2D', 'texStorage3D']) wrap(n, function (o, a) { const t = bindOf(this, a[0]); if (t) { const i = info(t); i.init = false; i.w = a[3]; i.h = a[4]; i.fmt = a[2]; i.made = n; } });
  for (const n of ['texImage2D', 'texImage3D']) wrap(n, function (o, a) { const t = bindOf(this, a[0]); if (t) { const i = info(t), data = a[a.length - 1], big = n === 'texImage2D' ? a.length >= 9 : a.length >= 10; i.init = !!(big ? data : (a.length === 6 ? a[5] : a[a.length - 1])); i.w = a[3]; i.h = a[4]; i.fmt = a[2]; i.made = n + (i.init ? '(data)' : '(null)'); } });
  for (const n of ['texSubImage2D', 'texSubImage3D', 'compressedTexImage2D', 'compressedTexSubImage2D', 'copyTexImage2D', 'copyTexSubImage2D', 'generateMipmap']) wrap(n, function (o, a) { const t = bindOf(this, a[0]); if (t) info(t).init = true; });
  wrap('framebufferTexture2D', function (o, a) { const fb = this.getParameter(this.FRAMEBUFFER_BINDING); if (fb) { const m = FB.get(fb) || FB.set(fb, {}).get(fb); m[a[1]] = a[3]; } });
  wrap('framebufferTextureLayer', function (o, a) { const fb = this.getParameter(this.FRAMEBUFFER_BINDING); if (fb) { const m = FB.get(fb) || FB.set(fb, {}).get(fb); m[a[1]] = a[2]; } });
  const mark = gl => { const fb = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING); const m = fb && FB.get(fb); if (m) for (const k in m) if (m[k]) info(m[k]).init = true; };
  for (const n of ['clear', 'clearBufferfv', 'clearBufferiv', 'clearBufferuiv', 'clearBufferfi', 'blitFramebuffer']) wrap(n, function (o, a) { mark(this); });
  const sam = (gl, p) => { let s = PR.get(p); if (s) return s; s = []; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i); if ([0x8B5E, 0x8B60, 0x8DC1, 0x8B62, 0x8DC1].includes(u.type)) s.push([u.name.replace(/\[0\]$/, ''), gl.getUniformLocation(p, u.name), u.type]); } PR.set(p, s); return s; };
  const check = gl => {
    const p = gl.getParameter(gl.CURRENT_PROGRAM); if (!p) return; const cur = gl.getParameter(gl.ACTIVE_TEXTURE);
    for (const [name, loc, ty] of sam(gl, p)) { let u; try { u = gl.getUniform(p, loc); } catch (e) { continue; } if (typeof u !== 'number') continue;
      gl.activeTexture(gl.TEXTURE0 + u); const t = gl.getParameter(ty === 0x8B60 ? gl.TEXTURE_BINDING_CUBE_MAP : gl.TEXTURE_BINDING_2D); const i = t && W.get(t);
      if (i && !i.init) { const st = (new Error().stack || '').split('\n').filter(l => /film\/|footer\/|solutions\/|home3d|stage/.test(l)).slice(0, 2).map(l => l.trim().replace(/^at /, '').replace(/http:\/\/tf.local\//, '')).join(' < ');
        const k = st + '|' + name; if (!seen.has(k)) seen.set(k, { uniform: name, w: i.w, h: i.h, fmt: i.fmt, made: i.made, where: st }); } }
    gl.activeTexture(cur);
  };
  for (const n of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) wrap(n, function (o, a) { check(this); const r = o.apply(this, a); mark(this); return r; });
});
await page.goto(`${ORIGIN}/test/film.html?${QS}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.TFFilm && window.__r, null, { timeout: 1 }).catch(() => {});
await page.evaluate(() => new Promise(r => addEventListener('tf:film-ready', r)).then(() => { window.__r = 1; })).catch(() => {});
await page.waitForFunction(() => window.__r, null, { timeout: 600000 });
const report = async tag => { const l = await page.evaluate(() => [...window.__lazy.values()]); console.log(`-- ${tag}: ${l.length} unwritten sampled textures`); for (const x of l) console.log('  ', x.uniform, `${x.w}x${x.h}`, 'fmt', x.fmt, x.made, '<-', x.where); };
await page.waitForTimeout(4000); await report('after ready');
for (const v of [-1.6, -1, -0.5, 0, 0.2, 0.5, 0.8, 1.05]) {
  await page.evaluate(v => { const f = window.TFFilm.film, sec = document.querySelector('section[data-three="film"]'); window.scrollTo(0, sec.getBoundingClientRect().top + scrollY + f.yOfClock(v)); }, v);
  await page.waitForTimeout(2500);
}
await report('after walking the film');
await browser.close();
