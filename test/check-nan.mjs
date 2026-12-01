// check-nan.mjs: the post chain's NaN guard (film/post.js SAN_GLSL, used by the bloom prefilter, the TAA resolve and the tone pass).
//  1. source: no isnan() left in film/post.js (D3D's X3577 warning flood)
//  2. the guard function, run on the GPU (SwiftShader) over NaN with either sign, quiet and signalling payloads, +-Inf, denormals, 0, -0, negatives, normal and huge values:
//     identical to the old isnan() form on every one, channel by channel (any NaN channel zeroes the whole pixel; +Inf -> 6e4; -Inf stays)
//  (the three uses in post.js all call this one SAN_GLSL string, so the chain is as safe as the function; no earlier check covered the post chain's NaN handling)
// Usage: node test/check-nan.mjs
import { launch, serve, ORIGIN } from './lib-route.mjs';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../film/post.js', import.meta.url), 'utf8');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok  ', m); };
ok(!/isnan\(/.test(src.replace(/\/\/.*$/gm, '')), 'film/post.js has no isnan() call');
const browser = await launch(), page = await (await browser.newContext()).newPage(); await serve(page, {});
await page.goto(`${ORIGIN}/test/film.html?film=0`, { waitUntil: 'load' });
const san = src.match(/export const SAN_GLSL = '([^']+)'/)[1];
const res = await page.evaluate(({ san }) => {
  const c = document.createElement('canvas'), gl = c.getContext('webgl2'); if (!gl || !gl.getExtension('EXT_color_buffer_float')) return { err: 'no float render targets' };
  const bits = new Uint32Array([0x7fc00000, 0xffc00000, 0x7f800001, 0xff800001, 0x7fffffff, 0x7f800000, 0xff800000, 0x00000001, 0x80000001, 0, 0x80000000, 0xbf800000, 0x3f800000, 0x7f7fffff, 0x477fe000, 0x42f6e979]);
  const f = new Float32Array(bits.buffer), n = f.length;
  // rows: 3 channels of the same value, plus a row that mixes one NaN channel with two finite ones (all must be zeroed together)
  const data = new Float32Array(n * 4 * 2); for (let i = 0; i < n; i++) { data.set([f[i], f[i], f[i], 1], i * 4); data.set([1.5, f[i], 2.5, 1], (n + i) * 4); }
  const mk = (type, w, h, d) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, d); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return t; };
  const prog = body => { const p = gl.createProgram(), sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); };
    sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ vec2 p = vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2)); gl_Position = vec4(p*2.-1., 0., 1.); }');
    sh(gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float; precision highp int; uniform sampler2D t; out vec4 o;\n${body}\nvoid main(){ vec3 c = texelFetch(t, ivec2(gl_FragCoord.xy), 0).rgb; o = vec4(g(c), 1.); }`); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
  const run = p => { const tex = mk(0, n, 2, data), out = mk(0, n, 2, null), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, out, 0);
    gl.viewport(0, 0, n, 2); gl.useProgram(p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(gl.getUniformLocation(p, 't'), 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const px = new Float32Array(n * 2 * 4); gl.readPixels(0, 0, n, 2, gl.RGBA, gl.FLOAT, px); return [...px]; };
  const a = run(prog(san + '\nvec3 g(vec3 c){ return san(c); }')), b = run(prog('vec3 g(vec3 c){ return any(isnan(c)) ? vec3(0.) : min(c,vec3(6e4)); }'));
  const same = a.map((v, i) => (Object.is(v, b[i]) || (v === b[i]) ? 1 : 0)), diffs = []; same.forEach((s, i) => { if (!s) diffs.push([i, a[i], b[i]]); });
  const nanOut = a.filter(v => Number.isNaN(v)).length;
  return { n, diffs, nanOut, ref: b.some(Number.isNaN) };
}, { san });
if (res.err) { console.log('SKIP gpu comparison:', res.err); }
else { ok(res.diffs.length === 0, `guard equals the isnan() form on all ${res.n * 2} test pixels (${res.diffs.length} differ ${JSON.stringify(res.diffs.slice(0, 3))})`); ok(res.nanOut === 0, 'no NaN comes out of the guard'); }
await browser.close(); console.log(bad ? 'FAIL ' + bad : 'check-nan ok'); process.exit(bad ? 1 : 0);
