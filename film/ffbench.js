// ffbench.js: the compile bench, ?ffbench=1 only (film.js imports it lazily, so the normal path never loads or ships these bytes).
// Why: the stalls are the HLSL compiler (FXC, behind ANGLE on Windows) and a headless Linux Chrome cannot time it. So one run on the machine that stalls compiles many
// VARIANTS of the slow programs, one at a time, and prints a line each plus one table to paste back.
// A variant is the program's final GLSL (what three handed to the driver, read back with getShaderSource) with one change, compiled through the raw GL API on a throwaway
// program. Nothing of three's state is used or kept: renderer.info.programs is the same before and after, and every GL object made here is deleted.
//   [ffbench] <program> <variant> <ms> frag <lines> lines <loops> loops ops <n> ...
// What "forced to completion" means here: gl.linkProgram, then gl.getProgramParameter(LINK_STATUS). Without KHR_parallel_shader_compile that call blocks until the link is done,
// and ANGLE's link is where both HLSL stages go through FXC. But some executables are built lazily at the first draw (the vertex shader for its input layout, drivers that defer
// the pixel shader), so the variant is also drawn once: a 1 pixel triangle into a 1 x 1 offscreen target (viewport 1 x 1, nothing enabled that could discard it before the
// shaders are built), followed by readPixels, which waits for the GPU. <ms> is create + compile + link + status + draw + read; link and draw are printed apart at the end of the line.
// Cache: every variant gets a unique no-op that survives translation (main is wrapped, and the wrapper adds a unique literal times a uniform that is zero to the output), so a
// program cache keyed on the source text, or on the generated HLSL, can never answer for it. The output is never seen: the 1 x 1 target is thrown away.
// Only while idle: before each variant it waits (calm()) for 400 ms without input and for the film canvas to be off screen.
import { opsOf } from './glslops.js';

const SKIP = { skip: true };
// ---------------------------------------------------------------- source transforms (on the final GLSL of one stage; they throw SKIP when their anchor is gone, so a source change reads "skip", never a wrong measurement)
const find = (src, re) => { const m = re.exec(src); if (!m) throw SKIP; return m; };
const sub = (re, to) => src => { find(src, re); return src.replace(re, to); };
const cut = (a, b, to = '') => src => { const m = find(src, a), rest = src.slice(m.index + m[0].length), n = b.exec(rest); if (!n) throw SKIP; return src.slice(0, m.index) + to + rest.slice(n.index + n[0].length); };
const all = (...fs) => src => fs.reduce((s, f) => f(s), src);
// the span of a top-level function body [index of '{', index after its '}']
const span = (src, name) => {
  const m = new RegExp(`\\b(?:float|void|vec[234]|mat[234]|int|bool)\\s+${name}\\s*\\([^)]*\\)\\s*\\{`).exec(src); if (!m) throw SKIP;
  let d = 1, i = m.index + m[0].length;
  while (i < src.length && d) { const c = src[i]; if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); if (i < 0) break; } else if (c === '/' && src[i + 1] === '*') i = src.indexOf('*/', i) + 1; else if (c === '{') d++; else if (c === '}') d--; i++; }
  return [m.index + m[0].length - 1, i];
};
const stub = (name, body) => src => { const [a, b] = span(src, name); return src.slice(0, a) + '{ ' + body + ' }' + src.slice(b); };
// loops: literal bound -> uniform bound (rolled, compiled once); and back
const ROLL_DECL = sub(/precision highp int;/, 'precision highp int;\nuniform int uBenchCap;');
const capLoops = (...res) => all(ROLL_DECL, ...res.map(re => sub(re, m => m.replace(/<\s*(\d+)/, '< min($1, uBenchCap)'))));
const uncap = sub(/min\((\d+), uLoopCap\)/g, '$1');
// light / fog / envmap switches: three has already put the light counts into the text as numbers, so these edit the defines and the one `if` that guards the point light block
const noFog = sub(/#define USE_FOG\n/, '');
const noShadow = sub(/#define USE_SHADOWMAP\n/, '');
const noShadowT = sub(/#define SHADOWMAP_TYPE_\w+\n/, '');
const noPt = sub(/#if \( \d+ > 0 \) && defined\( RE_Direct \)(\s+PointLight pointLight;)/, '#if ( 0 > 0 ) && defined( RE_Direct )$1');
// the colony terrain's own haze code reads fogNear / fogFar outside the ifdef, so without USE_FOG they need declaring
const noFogC = sub(/precision highp int;/, 'precision highp int;\nuniform float fogNear; uniform float fogFar;');
const noEnv = sub(/#define USE_ENVMAP\n/, '');

// ---------------------------------------------------------------- the Jezero ground (sky.js jezLit / craters, colony.js terrain normal taps), back to the unrolled source as it was before the rolled loops
const oldJez = cut(/vec3 alb = vec3\(0\.\); float e = max\(fw \* 0\.7, 25\.\), hx = 0\., hz = 0\., h0 = 0\.;/, /else \{ h0 = h; alb = a; \}\s*\}/,
  'vec3 alb; float e = max(fw * 0.7, 25.);\n  vec3 ax; float hx = jezH(P.xz + vec2(e, 0.), fw, ax), hz = jezH(P.xz + vec2(0., e), fw, ax), h0 = jezH(P.xz, fw, alb);');
const OLD_CRATERS = `float craters(vec2 p, float sc, float thr, float fw){
  vec2 g = p / sc, gi = floor(g), gf = fract(g), o = vec2(gf.x < .5 ? -1. : 0., gf.y < .5 ? -1. : 0.);
  return (craterAt(gi, gf, o, sc, thr) + craterAt(gi, gf, o + vec2(1., 0.), sc, thr) + craterAt(gi, gf, o + vec2(0., 1.), sc, thr) + craterAt(gi, gf, o + vec2(1., 1.), sc, thr))
    * (1. - smoothstep(0.3, 0.9, fw / sc * 4.));
}
float jezH(`;
const oldCraters = all(sub(/float jezH\(/, OLD_CRATERS), sub(/craterSum\(p, fw\)/, 'craters(p, 2600., .82, fw) + craters(p, 650., .70, fw)'));
const oldTerrV = cut(/vec4 th=vec4\(0\.\);/, /objectNormal=normalize\(vec3\(-\(th\.x-th\.y\)\/\(2\.\*e\),1\.,-\(th\.z-th\.w\)\/\(2\.\*e\)\)\);/,
  'objectNormal=normalize(vec3(-(terrH(p+vec2(e,0.))-terrH(p-vec2(e,0.)))/(2.*e),1.,-(terrH(p+vec2(0.,e))-terrH(p-vec2(0.,e)))/(2.*e)));');

// ---------------------------------------------------------------- the program table: how to find each program in renderer.info.programs, and its variants [name, vertex transform, fragment transform]
const J = null;
const SITE_PLAIN = all(cut(/if\(abs\(vLoc\.x\)<74\.8/, /diffuseColor\.rgb=gA;/), sub(/roughnessFactor=gR;/, ''), sub(/totalEmissiveRadiance\+=gE;/, ''),
  cut(/\{\s*vec2 bp=vLoc\.xz;/, /\.xyz\*[\d.]+\*fade\);\s*\}\s*\}/));
const COL_PLAIN = all(cut(/\{\s*vec2 p=vTP\.xz;\s*float d=length\(p\);/, /diffuseColor\.rgb=tA;\s*\}/), sub(/roughnessFactor=tR;/, ''),
  cut(/\{\s*float fwJ=max/, /gl_FragColor\.rgb=mix\(gl_FragColor\.rgb,gJ,wJ\);\s*\}\s*\}/),
  cut(/\{\s*vec2 p=vTP\.xz;\s*float w=max\(length\(fwidth\(p\)\),1e-3\), e=max/, /\.xyz\);\s*\}/));
const DOME_RIM = cut(/if \(dr > 0\.\) \{/, /\* uAmb\);\s*\}\s*\}/);
const DOME_STARS = cut(/if \(vis > 0\.\) \{ vec3 g = rd \* 180\./, /\* vis; \} \}/);
const DOME_GROUND = sub(/gc = jezLit\(P, max\(length\(fwidth\(P\.xz\)\), 1\.\), S, uAmb\);/, 'gc = vec3(.5, .3, .2);');
// march steps: view samples 16 -> 8 / 4 (two sides of the lowest point, k < 8 splits the two halves), the light march 3 -> 1
const march = (n, half) => all(
  sub(/k < (?:min\(16, uLoopCap\)|16);/, `k < ${n * 2};`), sub(/if \(k < 8\)/, `if (k < ${n})`), sub(/int i = 7 - k;/, `int i = ${n - 1} - k;`), sub(/int i = k - 8;/, `int i = k - ${n};`),
  sub(/float\(i\) \/ 8\., s1 = float\(i \+ 1\) \/ 8\.; ta = tmin - LA/, `float(i) / ${half}., s1 = float(i + 1) / ${half}.; ta = tmin - LA`), sub(/float\(i\) \/ 8\., s1 = float\(i \+ 1\) \/ 8\.; ta = tmin \+ LB/, `float(i) / ${half}., s1 = float(i + 1) / ${half}.; ta = tmin + LB`));

export const PROGRAMS = [
  { id: 'site-ground', find: f => /void groundShade\(/.test(f), variants: [
    ['current'],
    ['plain-no-ground-code', J, SITE_PLAIN],
    ['no-noise-fb-vn', J, all(stub('fb', 'return .5;'), stub('vn', 'return .5;'))],
    ['no-night-city-lod', J, cut(/float mL=dot\(macroL,vec3\(\.3,\.5,\.2\)\);/, /emit=Lc\*uNight;/, 'vec3 Lc=vec3(0.);')],
    ['no-tree-loop', J, cut(/if\(!in3D\) for\(int k=0;k<3;k\+\+\)\{/, /col=mix\(col,vec3\(\.03,\.055,\.02\)\*\(\.8\+\.4\*nz2\),tt\); \}\s*\}/)],
    ['no-street-furniture-traffic', J, cut(/float sl=smoothstep\(\.9,\.1,length\(vec2\(cl-/, /col=mix\(col,paint,car\*\(1\.-uNight\)\);/)],
    ['no-bump', J, cut(/\{\s*vec2 bp=vLoc\.xz;/, /\.xyz\*[\d.]+\*fade\);\s*\}\s*\}/)],
    ['no-photo-and-lamps', J, all(sub(/vec4 ph=photoLayers\(gq\);/, 'vec4 ph=vec4(0.);'), sub(/if\(ow>0\.\) gE=mix\(gE,orthoNight\(gq,gw\)\*uNight,ow\*\(1\.-smoothstep\(1\.,3\.,gw\)\)\);/, ''))],
    ['loops-rolled', J, capLoops(/for\(int i=0;i<3;i\+\+\)/, /for\(int k=0;k<3;k\+\+\)/)],
    ['pt-off', J, noPt],
    ['shadow-receive-off', all(noShadow, noShadowT), all(noShadow, noShadowT)],
    ['fog-off', noFog, noFog],
    ['current-repeat'],
  ] },
  { id: 'colony-ground', find: f => /varying vec3 vTP;/.test(f) && /jezLit\(/.test(f), variants: [
    ['current'],
    ['plain-no-ground-code', J, COL_PLAIN],
    ['no-noise-fbm-afbm', J, all(stub('fbm', 'return .5;'), stub('fbmBL', 'return .5;'), stub('afbm', 'return .5;'))],
    ['old-jezlit-3-calls', J, oldJez],
    ['old-terrain-normal-4-calls', oldTerrV, J],
    ['old-all-before-rolling', oldTerrV, all(oldJez, oldCraters)],
    ['no-far-band-blend', J, cut(/\{\s*float fwJ=max/, /gl_FragColor\.rgb=mix\(gl_FragColor\.rgb,gJ,wJ\);\s*\}\s*\}/)],
    ['no-bump-normal', J, cut(/\{\s*vec2 p=vTP\.xz;\s*float w=max\(length\(fwidth\(p\)\),1e-3\), e=max/, /\.xyz\);\s*\}/)],
    ['pt-off', J, noPt],
    ['shadow-receive-off', all(noShadow, noShadowT), all(noShadow, noShadowT)],
    ['fog-off', noFog, all(noFog, noFogC)],
  ] },
  { id: 'air-dome', find: (f, v, name) => /marsSunDisc\(rd, S\)/.test(f), variants: [
    ['current'],
    ['old-all-before-rolling', J, all(oldJez, oldCraters)],
    ['old-jezlit-3-calls', J, oldJez],
    ['no-craters', J, sub(/craterSum\(p, fw\)/g, '0.')],
    ['no-noise-afbm', J, stub('afbm', 'return .5;')],
    ['no-jezlit-ground', J, DOME_GROUND],
    ['no-rim-block', J, DOME_RIM],
    ['no-stars', J, DOME_STARS],
    ['sky-only-floor', J, all(DOME_GROUND, DOME_RIM, DOME_STARS)],
  ] },
  { id: 'mars-surface', find: f => /uDomes/.test(f) && /fbm3\(/.test(f), variants: [
    ['current'],
    ['literal-loops', J, uncap],
    ['no-noise-fbm3', J, stub('fbm3', 'return .5;')],
  ] },
  { id: 'atmosphere', find: f => /uRa/.test(f) && /uHm/.test(f) && /for \(int k/.test(f), variants: [
    ['current'],
    ['literal-loops', J, uncap],
    ['half-steps-8', J, march(4, 4)],
    ['quarter-steps-4', J, march(2, 2)],
  ] },
  { id: 'site-std-color', find: f => /SHADER_NAME site\.Mesh/.test(f) && /#define USE_COLOR\n/.test(f) && !/#define USE_ENVMAP\n/.test(f) && !/groundShade|vLoc/.test(f), variants: [
    ['current'],
    ['pt-off', J, noPt],
  ] },
  { id: 'site-std-envmap', find: f => /SHADER_NAME site\.Mesh/.test(f) && /#define USE_ENVMAP\n/.test(f) && /#define USE_COLOR\n/.test(f) && !/groundShade|vLoc/.test(f), variants: [
    ['current'],
    ['envmap-off', noEnv, noEnv],
    ['pt-off', J, noPt],
  ] },
];

// ---------------------------------------------------------------- raw GL: compile, link, draw once, clean up
const SAMPLER = { 0x8B5E: 'tex2d', 0x8B60: 'cube', 0x8B5F: 'tex3d', 0x8DC1: 'array' }; // SAMPLER_2D, SAMPLER_CUBE, SAMPLER_3D, SAMPLER_2D_ARRAY
let uid = 0;
function makeRig(gl) {
  const st = { made: 0, freed: 0 }, mk = (o) => { st.made++; return o; }, texs = {};
  const fbTex = mk(gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, fbTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindTexture(gl.TEXTURE_2D, null);
  const fb = mk(gl.createFramebuffer()); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fbTex, 0);
  const vao = mk(gl.createVertexArray()), px = new Uint8Array(4);
  const dummy = kind => texs[kind] || (texs[kind] = (() => { // one 1 x 1 texture per sampler type
    const t = mk(gl.createTexture()), data = new Uint8Array([128, 128, 128, 255]);
    if (kind === 'tex2d') { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); }
    else if (kind === 'cube') { gl.bindTexture(gl.TEXTURE_CUBE_MAP, t); for (let f = 0; f < 6; f++) gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.NEAREST); }
    else { const tg = kind === 'tex3d' ? gl.TEXTURE_3D : gl.TEXTURE_2D_ARRAY; gl.bindTexture(tg, t); gl.texImage3D(tg, 0, gl.RGBA8, 1, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); gl.texParameteri(tg, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(tg, gl.TEXTURE_MAG_FILTER, gl.NEAREST); }
    gl.bindTexture(kind === 'cube' ? gl.TEXTURE_CUBE_MAP : kind === 'tex2d' ? gl.TEXTURE_2D : kind === 'tex3d' ? gl.TEXTURE_3D : gl.TEXTURE_2D_ARRAY, null); return t; })());
  const target = { tex2d: gl.TEXTURE_2D, cube: gl.TEXTURE_CUBE_MAP, tex3d: gl.TEXTURE_3D, array: gl.TEXTURE_2D_ARRAY };
  return {
    st,
    // compile, link, draw once. Returns { ms, link, draw, err }
    run(vsrc, fsrc) {
      const t0 = performance.now(); let err = '', t1 = t0, pr = null, vs = null, fs = null; const bound = [];
      try {
        vs = mk(gl.createShader(gl.VERTEX_SHADER)); gl.shaderSource(vs, vsrc); gl.compileShader(vs);
        fs = mk(gl.createShader(gl.FRAGMENT_SHADER)); gl.shaderSource(fs, fsrc); gl.compileShader(fs);
        pr = mk(gl.createProgram()); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
        const ok = gl.getProgramParameter(pr, gl.LINK_STATUS); // blocks until the link is done
        t1 = performance.now();
        if (!ok) err = 'link failed: ' + (gl.getProgramInfoLog(pr) || '').slice(0, 300) + ' | vs: ' + (gl.getShaderInfoLog(vs) || '').slice(0, 200) + ' | fs: ' + (gl.getShaderInfoLog(fs) || '').slice(0, 300);
        else {
          while (gl.getError()); // nothing of three's pending is ours to report
          gl.useProgram(pr); gl.bindVertexArray(vao); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, 1, 1);
          gl.disable(gl.SCISSOR_TEST); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.disable(gl.STENCIL_TEST);
          let unit = 0; const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
          for (let i = 0; i < n; i++) { // every sampler its own unit with a texture of its own type (two types on one unit is a draw error)
            const u = gl.getActiveUniform(pr, i), kind = SAMPLER[u.type]; if (!kind) continue;
            const loc = gl.getUniformLocation(pr, u.name); if (!loc) continue; const us = []; for (let k = 0; k < u.size; k++) us.push(unit++);
            gl.uniform1iv(loc, us); for (const x of us) { gl.activeTexture(gl.TEXTURE0 + x); gl.bindTexture(target[kind], dummy(kind)); bound.push([x, target[kind]]); }
          }
          gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); // readPixels waits for the GPU
          const e = gl.getError(); if (e) err = 'draw error 0x' + e.toString(16);
        }
      } catch (e) { err = 'exception: ' + e.message; }
      const t2 = performance.now();
      for (const [x, tg] of bound) { gl.activeTexture(gl.TEXTURE0 + x); gl.bindTexture(tg, null); }
      gl.activeTexture(gl.TEXTURE0); gl.useProgram(null); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (pr) { gl.deleteProgram(pr); st.freed++; } if (vs) { gl.deleteShader(vs); st.freed++; } if (fs) { gl.deleteShader(fs); st.freed++; }
      return { ms: t2 - t0, link: t1 - t0, draw: t2 - t1, err };
    },
    free() { // everything this rig made
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null);
      for (const t of Object.values(texs)) { gl.deleteTexture(t); st.freed++; } gl.deleteTexture(fbTex); st.freed++; gl.deleteFramebuffer(fb); st.freed++; gl.deleteVertexArray(vao); st.freed++;
    }
  };
}
// the unique, live no-op: main becomes ffMain, the new main calls it and adds (unique literal x a uniform that is 0) to the output
const stamp = (v, f, n) => [
  v.replace(/void\s+main\s*\(\s*\)\s*\{/, 'void ffMain() {') + `\nuniform float uFfZv; void main() { ffMain(); gl_Position.w += uFfZv * ${n}.0; }\n`,
  f.replace(/void\s+main\s*\(\s*\)\s*\{/, 'void ffMain() {') + `\nuniform float uFfZ; void main() { ffMain(); gl_FragColor.a += uFfZ * ${n}.0; }\n`];

const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function runFFBench({ renderer, calm, isDead = () => false, log = (...a) => console.log(...a), only = null }) {
  const gl = renderer.getContext(), P0 = renderer.info.programs.length, rows = [], t00 = performance.now();
  const srcs = renderer.info.programs.map(p => ({ v: gl.getShaderSource(p.vertexShader) || '', f: gl.getShaderSource(p.fragmentShader) || '', name: p.name || '' }));
  const rig = makeRig(gl); let skipped = 0, errors = 0, compiled = 0, aborted = false;
  // the first compile of a session pays for things no later one does (driver and compiler start-up): one throwaway of the smallest program, logged but not counted
  if (await calm()) { const w = srcs.filter(s => PROGRAMS.find(p => p.id === 'mars-surface').find(s.f, s.v, s.name))[0]; if (w) { const [sv, sf] = stamp(w.v, w.f, 999), r = rig.run(sv, sf); log(`[ffbench] warmup ${Math.round(r.ms)} (not counted)`); renderer.resetState(); } }
  for (const prog of PROGRAMS) {
    if (only && !only.includes(prog.id)) continue;
    // the biggest match (the lot, the instanced and the envmap programs of one name differ only in size)
    const base = srcs.filter(s => prog.find(s.f, s.v, s.name)).sort((a, b) => b.f.length - a.f.length)[0];
    if (!base) { log(`[ffbench] ${prog.id} skip (program not found in this run)`); skipped++; continue; }
    let cur = null;
    for (const [name, tv, tf] of prog.variants) {
      if (!(await calm()) || isDead()) { aborted = true; break; }
      let v, f;
      try { v = tv ? tv(base.v) : base.v; f = tf ? tf(base.f) : base.f; } catch (e) { if (e === SKIP) { log(`[ffbench] ${prog.id} ${name} skip (anchor not in this source)`); skipped++; continue; } throw e; }
      const [sv, sf] = stamp(v, f, ++uid + 1000), r = rig.run(sv, sf); compiled++;
      const ms = Math.round(r.ms);
      if (r.err) { errors++; log(`[ffbench] ${prog.id} ${name} ERROR ${r.err}`); rows.push({ prog: prog.id, name, ms, err: r.err }); renderer.resetState(); await sleep(30); continue; }
      let o = { ops: 0, tex: 0, loops: 0, lines: f.split('\n').length }, ov = { ops: 0 };
      try { o = opsOf(f); ov = opsOf(v); } catch (e) { /* the estimate is a side note; the time stands */ }
      const loops = (f.match(/\bfor\s*\(/g) || []).length, row = { prog: prog.id, name, ms, lines: f.split('\n').length, loops, ops: o.ops, vops: ov.ops, tex: o.tex, link: Math.round(r.link), draw: Math.round(r.draw) };
      rows.push(row); if (name === 'current') cur = row;
      log(`[ffbench] ${prog.id} ${name} ${ms} frag ${row.lines} lines ${loops} loops ops ${o.ops} (link ${row.link} draw ${row.draw} vert-ops ${ov.ops} tex ${o.tex})`);
      renderer.resetState(); // three's cached GL state (program, bindings, viewport) forgets what the raw calls did
      await sleep(30);
    }
    if (aborted) break;
  }
  rig.free(); renderer.resetState();
  const leaks = rig.st.made - rig.st.freed, pLeak = renderer.info.programs.length - P0;
  // the table: one console.log to paste. delta = ms against the program's first (current) line
  const w = (s, n) => String(s).padEnd(n), base = {};
  for (const r of rows) if (r.name === 'current' && !(r.prog in base)) base[r.prog] = r.ms;
  const lines = ['[ffbench] summary (ms = create + compile + link + first draw; d = ms minus this program\'s current)', w('program', 16) + w('variant', 30) + w('ms', 7) + w('d', 7) + w('frag-ops', 10) + w('vert-ops', 10) + w('loops', 7) + 'lines'];
  for (const r of rows) lines.push(w(r.prog, 16) + w(r.name, 30) + w(r.err ? 'ERR' : r.ms, 7) + w(r.err ? '' : (r.prog in base ? (r.ms - base[r.prog] > 0 ? '+' : '') + (r.ms - base[r.prog]) : ''), 7) + w(r.ops ?? '', 10) + w(r.vops ?? '', 10) + w(r.loops ?? '', 7) + (r.lines ?? ''));
  log(lines.join('\n'));
  const out = { rows, compiled, skipped, errors, leaks, programLeak: pLeak, aborted, ms: Math.round(performance.now() - t00) };
  log(`[ffbench] done ${compiled} compiled, ${skipped} skipped, ${errors} errors, ${aborted ? 'ABORTED, ' : ''}gl objects leaked ${leaks}, three programs added ${pLeak}, ${out.ms} ms`);
  if (typeof window !== 'undefined') window.__ffbench = out;
  return out;
}
