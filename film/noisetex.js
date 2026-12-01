// noisetex.js: one small tiling fbm texture, baked on the CPU once, for the no parallel compile path (Firefox, or ?par=0).
// Why: the HLSL compiler behind ANGLE on Windows unrolls every constant-bound loop. The film's fbm / afbm / fb octave loops are called 5 to 15 times per
// program, each octave a few hash evaluations, so one ground program becomes thousands of statements and takes up to a second of main thread time to
// compile. A texture read in place of the whole loop is one statement. Chrome and Safari (parallel compile) keep the original loops, so their picture is untouched.
// Layout: RG16F, 512 x 512, wrap Repeat, full mip chain (built here, so no generateMipmap on a half float format).
//   .r  4 octaves of value noise, a = .5, .25, .125, .0625   (= site.js fb, mean .47)
//   .g  5 octaves, the fifth at a = .03125                    (= colony.js fbm and sky.js afbm, mean .48)
// One texture cell = one unit of the shader's own noise lattice, so a call keeps its scale: fb(p) -> texture(p / NZ_P). The map repeats every NZ_P (32) base cells;
// the lowest frequency a caller asks for is 1 cell per 250 m, so the tile is 8 km or more wherever it is visible. Octaves double exactly (the shaders used 2.03)
// and each has its own offset, so they do not line up. Value noise with the same smooth interpolation as the shaders' own.
export const NZ_P = 32, NZ_T = 16, NZ_N = NZ_P * NZ_T, NZ_LODS = Math.log2(NZ_N);

// mulberry32: a fixed, fast seeded generator so every load bakes the same texture
const rng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// the texture's GLSL side: nzFb(p) = 4 octave fb, nzFbm(p, lod) = 5 octave fbm, both at one lattice cell per unit. lod 0 is the full detail; a higher lod is a blurred
// copy (the mip chain stands in for the shaders' per-octave footprint fade; +.5 matches where that fade starts to bite)
export const NZ_GLSL = /* glsl */ `
uniform sampler2D tNz;
float nzFb(vec2 p){ return textureLod(tNz, p * ${(1 / NZ_P).toFixed(8)}, 0.).r; }
float nzFbm(vec2 p, float fw){ return textureLod(tNz, p * ${(1 / NZ_P).toFixed(8)}, clamp(log2(max(fw, 1e-6) * ${NZ_T}.) + .5, 0., ${NZ_LODS - 1}.)).g; }`;

let cached = null;
export function makeNoiseTex(THREE) {
  if (cached && cached.THREE === THREE) return cached.tex;
  const N = NZ_N, octs = 5, base = new Float32Array(N * N * 2);
  const A = new Float32Array(N * N), B = new Float32Array(N * N); // A: octaves 0..3, B: octave 4 (the fifth)
  for (let o = 0; o < octs; o++) {
    const L = NZ_P << o, rnd = rng(1009 + o * 7919), tab = new Float32Array(L * L); for (let i = 0; i < tab.length; i++) tab[i] = rnd();
    const off = 0.31 + o * 0.43, amp = 0.5 ** (o + 1), out = o < 4 ? A : B, k = 1 / NZ_T * (1 << o);
    for (let y = 0; y < N; y++) {
      const qy = (y + 0.5) * k + off, iy = Math.floor(qy), fy = qy - iy, sy = fy * fy * (3 - 2 * fy), r0 = (iy % L) * L, r1 = ((iy + 1) % L) * L;
      for (let x = 0; x < N; x++) {
        const qx = (x + 0.5) * k + off, ix = Math.floor(qx), fx = qx - ix, sx = fx * fx * (3 - 2 * fx), x0 = ix % L, x1 = (ix + 1) % L;
        const a = tab[r0 + x0], b = tab[r0 + x1], c = tab[r1 + x0], d = tab[r1 + x1];
        const t0 = a + (b - a) * sx, t1 = c + (d - c) * sx; out[y * N + x] += amp * (t0 + (t1 - t0) * sy); // mix(mix(a,b,sx), mix(c,d,sx), sy)
      }
    }
  }
  for (let i = 0; i < N * N; i++) { base[i * 2] = A[i]; base[i * 2 + 1] = A[i] + B[i]; }
  // mip chain: 2 x 2 box, down to 1 x 1; the half float conversion at the end
  const toHalf = THREE.DataUtils.toHalfFloat, levels = []; let src = base, s = N;
  for (;;) {
    const h = new Uint16Array(s * s * 2); for (let i = 0; i < h.length; i++) h[i] = toHalf(src[i]);
    levels.push({ data: h, width: s, height: s }); if (s === 1) break;
    const n = s >> 1, dst = new Float32Array(n * n * 2);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let c = 0; c < 2; c++) {
      const i = ((2 * y) * s + 2 * x) * 2 + c; dst[(y * n + x) * 2 + c] = (src[i] + src[i + 2] + src[i + s * 2] + src[i + s * 2 + 2]) * 0.25;
    }
    src = dst; s = n;
  }
  const tex = new THREE.DataTexture(levels[0].data, N, N, THREE.RGFormat, THREE.HalfFloatType);
  tex.mipmaps = levels; tex.generateMipmaps = false; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true; tex.name = 'film-noise';
  cached = { THREE, tex }; return tex;
}

// Rolled calls (no parallel path with the noise texture, ?ffroll=0 turns it off). The HLSL compiler inlines every call, so a helper called 3 times is compiled 3 times
// (the Jezero ground height: 3 samples x 2 crater scales x 4 candidates). A loop whose bound is a uniform it cannot see through stays a loop, so the body is compiled
// once: same maths, same pixels. uRoll is that bound (4096, always above the trip counts); every user takes `min(N, uRoll)`.
export const ROLL = { value: 4096 };
export const ROLL_DECL = 'uniform int uRoll;\n';
