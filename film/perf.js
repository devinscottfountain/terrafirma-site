// perf.js: the film's adaptive quality governor (ported and slimmed from the prototype's d61/perf.js). It watches the film's own frame
// times while the film renders and steps quality down when frames miss 60 fps, back up with hysteresis when they hold it.
// Ladder, cheapest first. Stepping down from the top: pixel ratio, then post (TAA -> SMAA -> FXAA with quarter-res bloom),
// then the long-exposure trails, then the shadow map size and refresh rate, then the launch particle counts.
// Nothing here ever compiles a shader: every post level, the trails and both shadow sizes run on programs warmed at boot
// (post.warm), and the rest are uniforms, render target sizes or the film's own refresh policy.
//
// createGovernor({ high, top, apply, hold, holdUp, capOK, gpu }) -> { frame(dtMs), level, ceil, state, pin(level|null), reset() }
//   top: the highest level allowed (default: the top on high, 2 on low; phones pass the top, film.js maps the levels to their own pixel ratios)
//   apply(q, level): push a ladder entry into the film (film.js). hold(): true while stepping must wait (the planet-to-colony flash)
//   holdUp(): true while stepping up must wait (the footer canvas shares the GPU: frames alternate, so the film's intervals are not its own)
//   capOK(): true where a steady 30 Hz is likely the browser's cap, not the GPU (iOS Low Power Mode, Safari Low Power Mode on a MacBook,
//            embedded browser panes, 30 Hz displays: any device). A tight 30 Hz cadence with no GPU timing costs one step at most.
//   gpu(): the film's rolling GPU ms (p90 of EXT_disjoint_timer_query_webgl2 results, film.js) or null where the extension is missing
//          (Safari, Firefox) or the window is still filling. With it, throughput is judged on GPU ms, not the frame interval:
//          step down only when gpu p90 > GPU_DOWN (60 fps budget with main-thread headroom), up when < GPU_UP and the interval is clean
//          or capped. Emergency and the interval miss rules are skipped then (a capped or main-thread-bound page says nothing about the GPU).
//          Stall (HITCH) handling, hold(), holdUp(), probation and the ceiling work the same either way. state.gpu / state.capped show it.
//   warm(): the film calls it after every shader warm-up slice (compile and link block the main thread, a D3D compile of one program can take a second). The frame that
//           overlaps the slice and the next WARM_SKIP frames say nothing about throughput: they are dropped before they reach the window (no miss, no p90, no median,
//           no stall count), and the window is emptied, so no level change is ever decided from a window that holds a warm-up frame. Time still passes (cool-down,
//           ceiling life). Call it after the slice, before the next frame.
//   Switches: ?perf=off or ?gov=0 (fixed at the start tier), ?perf=0..5 pins a level, ?perf=log or ?gov=log logs every change and the measured interval.
//   start: first level (default the top). Firefox starts at 3: no GPU timer, so the first seconds would otherwise run at the top before any evidence.
//   Quantised timers (privacy.resistFingerprinting rounds performance.now() to 16.67 or 100 ms): intervals then arrive as 0 / 33 / 100 for a steady 60 fps.
//   A zero interval (never a real vsync frame) switches the window to the mean of the last 8 intervals; a quantum of 50 ms or more makes the page unjudgeable: the tier holds.
export const LADDER = [
  { pr: 0.75, post: 0, trails: false, shadow: 1024, every: 3, keep: 0.4 },
  { pr: 1.0, post: 1, trails: false, shadow: 2048, every: 2, keep: 0.6 },
  { pr: 1.0, post: 2, trails: true, shadow: 2048, every: 1, keep: 1 },
  { pr: 1.0, post: 3, trails: true, shadow: 4096, every: 1, keep: 1 },
  { pr: 1.25, post: 3, trails: true, shadow: 4096, every: 1, keep: 1 },
  { pr: 1.5, post: 3, trails: true, shadow: 4096, every: 1, keep: 1 },
];
const TOP = LADDER.length - 1;
const GPU_DOWN = 14, GPU_UP = 9;       // ms of GPU time per frame: over GPU_DOWN 60 fps is at risk, under GPU_UP there is room for a level up
const MISS = 20, HITCH = 250;          // ms: over MISS missed 60 fps; over HITCH it is a one-off (compile, GC, tab switch), not throughput
const WARM_SKIP = 3; // frames dropped after a warm-up slice, on top of the one that overlapped it
const WIN = 40, COOL = 1500, UP_HOLD = 4000, PROBATION = 15000, CEIL_LIFE = 60000, ARRIVE = 600, EMERG = 33;

import { GOV_OFF, GOV_LOG } from '../env.js';
export function createGovernor({ high = true, top = null, start = null, apply, hold = () => false, holdUp = () => false, capOK = () => false, gpu = () => null } = {}) {
  const qs = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
  const P = qs.get('perf'), LOG = P === 'log' || GOV_LOG, OFF = P === 'off' || GOV_OFF, PIN = /^[0-5]$/.test(P || '') ? +P : null;
  const cap = top != null ? Math.max(0, Math.min(TOP, top)) : high ? TOP : 2; // low tier: never above level 2 (film.js keeps its post at FXAA there); phones go higher on pixel ratio only
  let level = PIN ?? (start != null ? Math.max(0, Math.min(cap, start)) : cap), ceil = cap, clock = 0, since = 0, cool = 0, upT = 0, lastUp = -1e9, ceilT = 0, applied = -1;
  const dts = new Float32Array(WIN), srt = new Float32Array(WIN); let n = 0, head = 0, misses = 0, recent = 0, stalls = 0, skip = 0;
  const state = { level, ceil, p90: 0, med: 0, steps: 0, gpu: null, capped: false, coarse: false };
  const log = (...a) => { if (LOG) console.log('[film perf]', ...a); };
  // coarse-timer estimator: a zero interval proves the clock is quantised (a real vsync frame is never under 2 ms), then the last 8 intervals are averaged
  // (the quantum cancels over the span); until 120 frames pass without a zero it keeps averaging. null = unjudgeable (quantum >= 50 ms) or still filling
  const r8 = new Float32Array(8); let r8n = 0, r8h = 0, fc = 0, zeroAt = -1e9, coarse = false;
  function est(dtMs) {
    fc++; if (dtMs < 2) zeroAt = fc;
    coarse = fc - zeroAt < 120; if (!coarse) { r8n = 0; return dtMs; }
    r8[r8h] = dtMs; r8h = (r8h + 1) & 7; if (r8n < 8) r8n++; if (r8n < 8) return null;
    let s = 0, q = 1e9; for (let i = 0; i < 8; i++) { s += r8[i]; if (r8[i] >= 2 && r8[i] < q) q = r8[i]; }
    return q >= 50 ? null : s / 8;
  }
  function set(lv, why) {
    lv = Math.max(0, Math.min(ceil, lv)); if (lv === level) return;
    if (lv < level && clock - lastUp < PROBATION) { ceil = level - 1; ceilT = clock; lastUp = -1e9; log('ceiling', ceil); } // dropped soon after a step up: that level is off the table for a minute (one ceiling per failed step up, no cascade)
    if (lv > level) lastUp = clock;
    level = lv; cool = clock + COOL; upT = 0; n = 0; head = 0; misses = 0; recent = 0; state.steps++; log('level', lv, why, 'gpu', state.gpu, 'med', state.med, 'coarse', state.coarse);
    push(why);
  }
  // apply(q, level, urgent): urgent = emergency, sustained stalls, a pin or the first frame; the film may defer the heavy reallocation of any other step until the scroll is still
  function push(why = '') { if (applied === level) return; applied = level; state.level = level; state.ceil = ceil; apply(LADDER[level], level, /^(emergency|sustained|pinned|start)/.test(why)); }
  // dtMs: the interval since the last film frame, in ms (the film's own clock, so tests can feed it)
  function frame(dtMs) {
    if (applied < 0) push('start');
    if (OFF || PIN != null) return;
    clock += Math.min(dtMs, 100);
    if (skip > 0) { skip--; n = 0; head = 0; misses = 0; recent = 0; stalls = 0; upT = 0; return; } // a warm-up slice ran: this frame is not throughput
    if (dtMs > HITCH) { since = clock; if (++stalls >= 8 && level > 0) { stalls = 0; set(level - 1, 'sustained stalls'); } return; } // one stall is a hitch; eight in a row is throughput
    stalls = 0;
    if (clock - since < ARRIVE) return;                               // arrival frames say nothing about throughput
    dtMs = est(dtMs); if (dtMs == null) return;
    if (n === WIN) { const o = dts[head]; if (o > MISS) misses--; if (o > EMERG) recent--; } else n++;
    dts[head] = dtMs; head = (head + 1) % WIN; if (dtMs > MISS) misses++; if (dtMs > EMERG) recent++;
    if (n < WIN) return;
    srt.set(dts); srt.sort(); const p90 = srt[Math.floor(WIN * 0.9)], p10 = srt[Math.floor(WIN * 0.1)]; state.p90 = +p90.toFixed(1); state.med = +srt[WIN >> 1].toFixed(1); state.coarse = coarse;
    // capped: every interval within 3 ms of a steady 30 Hz or slower. One step down is allowed (in case it is the GPU), then it holds
    const capped = capOK() && p10 > 25 && p90 - p10 < 3; state.capped = capped;
    const g = gpu(), hasG = g != null && isFinite(g); state.gpu = hasG ? +g.toFixed(1) : null;
    if (capped && !hasG && level <= cap - 1) { upT = 0; return; }
    // emergency: most of the window far over budget, even inside the flash (with GPU timing only when the GPU is the one over budget)
    if (recent > WIN * 0.6 && level > 0 && (!hasG || g > GPU_DOWN)) { set(level - 1, 'emergency p90 ' + p90.toFixed(1)); return; }
    if (ceil < cap && clock - ceilT > CEIL_LIFE) { ceil = cap; state.ceil = ceil; log('ceiling lifted'); }
    if (clock < cool || hold()) return;
    if (hasG ? g > GPU_DOWN : (p90 > MISS || misses > WIN * 0.12)) { set(level - 1, 'p90 ' + p90.toFixed(1) + ' misses ' + misses + ' gpu ' + state.gpu + ' capped ' + capped); return; }
    // headroom: clean, vsync-locked frames for UP_HOLD -> try one level up (probation catches a level that cannot hold). With GPU timing:
    // gpu under GPU_UP and the interval clean or capped (a capped page never shows clean 60 fps, the GPU number is the evidence)
    if (level < ceil && (hasG ? g < GPU_UP && (capped || (misses === 0 && p90 < 17.6)) : misses === 0 && p90 < 17.6) && !holdUp()) { if (!upT) upT = clock; else if (clock - upT > UP_HOLD) set(level + 1, 'headroom p90 ' + p90.toFixed(1)); }
    else upT = 0;
  }
  return {
    frame, LADDER,
    get level() { return level; }, get ceil() { return ceil; }, get state() { return state; },
    pin(lv) { if (lv == null) return; ceil = cap; set(Math.max(0, Math.min(cap, lv)), 'pinned'); },
    warm() { skip = WARM_SKIP + 1; n = 0; head = 0; misses = 0; recent = 0; stalls = 0; upT = 0; }, // see the header
    reset() { n = 0; head = 0; misses = 0; recent = 0; since = clock; }   // e.g. after a resize: the window measured something else
  };
}
