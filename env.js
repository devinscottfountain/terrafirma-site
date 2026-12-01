// env.js: browser switches, read once at module load (zero cost per frame). Query flags for bisecting on a real machine:
//   ?ff=1|0   force the Firefox path on or off (default: Gecko UA; Firefox for iOS reports FxiOS and is excluded)
//   ?gov=0    adaptive governors off, fixed at the start tier (film and Solutions); ?gov=log logs every tier change and the measured interval
//   ?msaa=0|2|4   MSAA samples on the Solutions and footer scene targets (default: unchanged, 4 high / 2 low)
//   ?post=0..3    film post level ceiling (0 = FXAA, 3 = TAA); on Solutions ?post=0 turns the bloom off
//   ?dpr=N    pixel ratio ceiling for every canvas (film, Solutions, footer)
//   ?hz=N     frame rate ceiling for the footer and the Mission scene (default: the display rate). ?hz=60 on a 120 / 144 / 160 Hz display
//             halves their GPU work; both move well under a pixel per frame at rest. Use pacer(HZ) in a loop to honour it.
//   ?par=0    treat KHR_parallel_shader_compile as missing in any browser: the film and the footer take the Firefox path (sliced blocking compile), for testing it in Chrome
//   ?ffcheap=1  loop caps, only where KHR_parallel_shader_compile is missing (Firefox, or ?par=0); off by default so the owner can A/B it.
//               Same maths and picture: every constant-bound loop of 3 or more steps left in the film's own shaders gets a bound the HLSL compiler cannot see through
//   ?fftex=0    no parallel compile path only: keep the original octave loops (fbm, afbm, fb) instead of the baked noise texture (film/noisetex.js). For A/B and QA
//   ?ffroll=0   no parallel path only (with the noise texture): keep the repeated calls of the Jezero ground (3 height samples, 8 crater candidates, the terrain normal taps) unrolled
//               in the source, as before. Default: each is one call inside a loop with a bound the HLSL compiler cannot see, so it is compiled once
//   ?ffatmo=full  no parallel path only: the planet shaders (Mars surface octave loop, the two atmosphere marches) keep their literal loop bounds. Default: loop caps on them
//   ?ffbench=1  after the film is ready and warm, while the page is idle and the canvas is off screen, compile a list of variants of the slowest programs one at a time and
//               log one [ffbench] line each (film/ffbench.js, lazy, absent otherwise). Run with ?gov=log&ffbench=1 on the machine that stalls
// (?perf=off|0..5|log still works on the film governor; ?film=0 ?sol=0 ?foot=0 switch a scene off, e.g. ?sol=0&foot=0 leaves one live context.)
const qs = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
const num = (k, lo, hi) => { const v = qs.get(k); if (v == null || v === '') return null; const n = +v; return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : null; };
const ff = qs.get('ff');
export const FF = ff === '1' ? true : ff === '0' ? false : /Firefox\//.test(ua) && !/FxiOS/.test(ua);
const g = qs.get('gov');
export const GOV_OFF = g === '0', GOV_LOG = g === 'log';
export const PAR_OK = qs.get('par') !== '0';   // false: ignore the parallel-compile extension even where it exists (QA of the Firefox path)
export const FFCHEAP = +qs.get('ffcheap') >= 1 ? 1 : 0;   // 0 off, 1 loop caps; film.js only honours it where KHR_parallel_shader_compile is missing
export const FFTEX = qs.get('fftex') !== '0';   // baked noise texture in place of the octave loops, on the no parallel compile path (film.js decides the path)
export const FFROLL = qs.get('ffroll') !== '0';   // repeated Jezero ground calls rolled into loops, no parallel path with the noise texture
export const FFATMO_FULL = qs.get('ffatmo') === 'full';   // planet shaders keep their literal loop bounds on the no parallel path
export const FFBENCH = qs.get('ffbench') === '1';   // the compile bench (film/ffbench.js)
export const MSAA = (() => { const n = num('msaa', 0, 4); return n == null ? null : n >= 4 ? 4 : n >= 2 ? 2 : 0; })();   // null = the scene's own default
export const POST_MAX = num('post', 0, 3);                                                                              // null = no ceiling
export const DPR_MAX = num('dpr', 0.5, 4) ?? Infinity;
export const HZ = num('hz', 15, 240);   // null = the display rate
// pacer(hz) -> ts => bool: true when a frame is due at about hz, spread evenly whatever the display rate (144 Hz gives ~72 + 72 skipped
// frames at hz 72, not a beat of 7 and 14 ms steps): a slot clock that advances by one period per frame drawn and never falls behind.
export function pacer(hz) {
  const period = 1000 / hz; let next = 0;
  return ts => {
    if (ts < next - period * 0.15) return false;   // a vsync that lands up to 15% early is still on time (60 Hz jitter on a 60 cap)
    next = next && ts - next < period * 2 ? next + period : ts + period;
    return true;
  };
}
