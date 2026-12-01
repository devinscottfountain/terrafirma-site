# Measuring Firefox (one page)

Test pages: Home on the published site (or `test/home.html`, `test/film.html`) in a fresh Firefox profile, no extensions, window 1440 x 900, same display scale each run. Close other GPU-heavy apps. Plug in the laptop.

## Record
1. Open profiler.firefox.com and press Enable Firefox Profiler Toolbar Icon (no add-on). Open the toolbar popup, preset Graphics (add the Screenshots feature if offered).
2. Load the page with the URL flag set, wait for the loader to finish, scroll to the top. Start recording.
3. Scroll the same route every time: top to Solutions (click each tab once), on to the film, through Mars and the launch to the footer, about 40 s. Stop. In the Profiler open the Waterfall or Call Tree on the Renderer thread and the Compositor track, and read the frame times in the track graph; note the median frame time and how many frames exceed 33 ms.
4. Also read the live number without recording: `about:support` (Graphics: WebRender, Compositing, WebGL renderer, GPU process) and paste it in the sheet once per machine. On Windows note the display scale (100, 125, 150 percent).
5. Console with `?gov=log`: copy the `[film perf]` and `[sol perf]` lines (tier changes, median interval, `coarse true` means the timer is quantised).

## Capture the film compile log (Windows Firefox, shader stalls)
1. Open the site with `?gov=log` added (for example `https://<site>/?gov=log`). Add `&par=0` in Chrome or Edge to see the same path there. Open the console (F12), tick Persist Logs, filter on `film`.
2. Leave the page alone for 30 s after the loader goes (the late phases wait for 400 ms of quiet), then scroll to the film and on to the footer.
3. Copy every `[film warm]` line and every `[film perf]` line. Check these in particular:
   - `<phase> slow <ms> ms  <name>  <defines>`: up to 6 per phase; the top line is the program that blocked the main thread.
   - `<phase> start <t> ms  canvas on screen / off screen  scrolled-500ms yes / no`: whether a phase ran while the user was looking or scrolling.
   - `colony build chunk` lines (they include the programs each chunk compiled) and the `new` lines after each throwaway draw.
   - the phase summary: programs, longest slice, how many slices started within 500 ms of input, `idle-gated`.
4. Then repeat with `&ffcheap=1` (loop caps, same picture) and paste the same lines plus whether the stalls moved. `&fftex=0` puts the original octave loops back (see below), for an A/B of the noise texture.
5. The X3577 `isnan` warnings and the two lazy-initialization texture warnings should be gone; paste any that remain.

## What changed for the slow programs (branch ff-loops)
The three programs that still froze the main thread were the ones with the most unrolled work: the site ground, the colony ground and the Mars air dome. The no parallel compile path (Firefox, or `?par=0`) now compiles smaller versions. Chrome and Safari (parallel compile) keep the original loops.
- **Baked noise texture** (`film/noisetex.js`, no parallel path only, `?fftex=0` turns it off): one 512 x 512 RG16F tiling fbm map with mips, built once on the CPU (tens of ms at film start). The octave loops become one texture read each: `fb` in site.js (4 octaves, 7 calls in the ground program), `fbm` and `fbmBL` in colony.js (5 octaves, 6 calls), `afbm` in sky.js (5 octaves, 14 calls in the dome program, 12 more in the colony terrain, 12 in the entry veil). Same statistics and scale, a different noise instance, so the ground detail is not pixel identical to the loop version.
- **Craters** (sky.js `jezH`, all browsers): the 3 x 3 neighbour sweep over two crater scales is now 2 x 2 per scale, written straight line. A crater centre lies .2 to .8 into its cell and reaches .3, so the other five cells only ever added exact zeros: same picture, 8 candidates in place of 18 per height sample (the dome and the terrain blend take 3 height samples).
- Left alone: the two 3 step loops in the site ground (night city lights, backyard trees; the canopy noise is hoisted out of the second), the 16 x 3 step atmosphere march in planets.js (`space.Mesh`, 356 ms in your log: the step count is the look), the post shaders, three's own light loops.
- Gone: `?ffcheap=2` (shadow type and octave cuts changed nothing). `?ffcheap=1` still caps every remaining constant bound loop of 3 or more steps.

Idle gate: the site, space and post programs, the two throwaway draws and `post.warm` before `film.ready` now wait for 400 ms of quiet (no wheel, touch, key, scroll or pointer down) like the colony phases, without waiting for an idle slot. If the canvas has been in view for 5 s while a step still waits (the user is at the film, input never stops, the 2D poster is showing), the gate lets go and the rest runs the old way, so `film.ready` always arrives. `test/check-idle.mjs` covers both.

### Log lines to capture next (Windows Firefox, `?gov=log`)
1. All `[film warm] ... slow` lines again (site, space, colony) and the `[film warm] <phase>: N programs ... started within 500 ms of input, N with the canvas in view, idle-gated` lines: the two counts should now be 0 for site, space and post when you leave the page alone, and small when you scroll.
2. The two new `[film warm] top 5 of N programs by frag lines / by loops (ready)` lines, and the same with `(colony warmed)`: the size of the biggest programs, fast or slow.
3. Then the same page with `&fftex=0` (old loops) and with `&ffcheap=1` on top of the new default: if `ffcheap=1` still shortens the site ground (3 step loops left), it can become the default on this path.
4. Per program, the ms of the previous run next to the new one (the lines / loops column is what the new build reports in a headless run; `test/dump-glsl.mjs` ranks the expanded operation count, which fell about 70 percent for the colony terrain and the dome, 57 for the lot, 20 for the site ground):

| Program | frag lines / loops before | ms before | frag lines / loops now | ms now |
| --- | --- | --- | --- | --- |
| site.Mesh ground (dir1 pt2 hemi1 dirshadow1) | 1998 / 4 | 1015 (774 to 796 on reload) | 2003 / 3 | |
| space.mars-air-dome | 194 / 4 | 1015 (435) | 204 / 0 | |
| colony.Mesh terrain (dir1 pt1 hemi1 dirshadow1) | 1900 / 7 | 1575 (651 to 693) | 1908 / 1 | |
| site 1854 lines (lot) | 1854 / 3 | 421 | 1858 / 2 | |

## Flip in this order (one change at a time, then stack the ones that helped)
| # | URL / change | Isolates |
| --- | --- | --- |
| 0 | baseline `?ff=0` | the old governor path |
| 1 | `?ff=1` (the default in Firefox) | new governor: start tier and 30 Hz rule |
| 2 | paste `docs/firefox-css.md` block 1 | backdrop-filter |
| 3 | `?gov=0` | whether the governor helps or hurts at all |
| 4 | `?msaa=0` | MSAA targets (Solutions, footer) |
| 5 | `?post=0` | film post level and Solutions bloom |
| 6 | `?dpr=1` | pixel count (Windows 125 and 150 percent) |
| 7 | `?sol=0&foot=0`, then `?film=0&foot=0` | one live context at a time |
| 8 | `docs/firefox-css.md` block 2 | `[data-topo]` mask |
| 9 | Home footer JS: comment out the parallax / rail / SOL counter block you suspect | page glue (look for getBoundingClientRect, offsetHeight or getComputedStyle inside gsap.ticker, scroll or ScrollTrigger onUpdate callbacks, and a ScrollTrigger.refresh() on resize or scroll) |

## Results (fill in; fps = 1000 / median frame ms)
| Change | macOS fps | macOS median ms | macOS frames over 33 ms | Windows fps | Windows median ms | Windows frames over 33 ms | Notes (display scale, GPU) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 baseline `?ff=0` | | | | | | | |
| 1 `?ff=1` | | | | | | | |
| 2 + CSS block 1 | | | | | | | |
| 3 + `?gov=0` | | | | | | | |
| 4 + `?msaa=0` | | | | | | | |
| 5 + `?post=0` | | | | | | | |
| 6 + `?dpr=1` | | | | | | | |
| 7 one context only | | | | | | | |
| 8 + CSS block 2 | | | | | | | |
| 9 page glue off | | | | | | | |
