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

## The compile bench (`?ffbench=1`, branch ff-size)
One run on the machine that stalls compiles about 45 variants of the slowest programs, one at a time, and prints a line each plus one table. Headless Chrome here cannot time the D3D compiler, so this is how the real numbers get out.

Run it
1. Windows Firefox, window 1440 x 900, laptop plugged in. Open the site with `?gov=log&ffbench=1` (for example `https://<site>/?gov=log&ffbench=1`). Open the console (F12), tick Persist Logs, filter on `ffbench`.
2. Leave the page alone at the top, do not scroll, until the line `[ffbench] done ...` appears (about 20 to 40 s after the loader goes: the bench starts after the colony warm-up). Each variant waits for 400 ms without input and for the film canvas to be off screen, so touching the page just pauses it; it resumes by itself. Do not scroll down to the film while it runs.
3. Paste back: every `[ffbench]` line (copy the whole console output with the filter on), including the `summary` table (one console entry, it prints just before `done`) and the `done` line. Also paste the `about:support` Graphics block once per machine (GPU, ANGLE backend, display scale).
4. Optional, for the same list on Chrome or Edge (D3D11 through ANGLE as well): add `&par=0` so the film takes the same no parallel path and the same sources get benched.

Each line: `[ffbench] <program> <variant> <ms> frag <lines> lines <loops> loops ops <n> (link <ms> draw <ms> vert-ops <n> tex <n>)`. <ms> is create + compile + link + first draw. ops is the statement count after inlining and unrolling (the same estimate as `test/dump-glsl.mjs`, fragment stage); vert-ops the same for the vertex stage. The summary table adds `d`, the ms against that program's `current` line. `current-repeat` is the same program again (site ground only): the gap between the two is the noise of one run. The `warmup` line is a throwaway first compile that is not counted.

How a variant is forced to finish: the final GLSL three handed to the driver is read back (`getShaderSource`), one change is made, and it is compiled on a throwaway raw GL program. `linkProgram` then `getProgramParameter(LINK_STATUS)` blocks until the link is done (no KHR_parallel_shader_compile on this path), and ANGLE's link is where both HLSL stages go through FXC. Some executables are built lazily at the first draw (the vertex shader for its input layout), so each variant is also drawn once, one triangle into a 1 x 1 offscreen target, and `readPixels` waits for the GPU. Every variant gets a unique, live no-op (main is wrapped; the wrapper adds a unique literal times a uniform that is 0 to the output), so no cache keyed on the source or on the generated HLSL can answer for it. The bench touches nothing visible: it makes no three.js objects, deletes every GL object it made (the run prints `gl objects leaked 0, three programs added 0`), and the film forgets its cached GL state after each variant. The code is film/ffbench.js, loaded with a dynamic import only when the flag is present. `test/check-ffbench.mjs` runs it headless and checks all of the above.

What the variants are (names in the log)
- site-ground (the ground quad, frag 2003 lines): `plain-no-ground-code` (the four injected pieces removed: the floor of a standard material with these lights), `no-noise-fb-vn`, `no-night-city-lod` (the macro lights block), `no-tree-loop`, `no-street-furniture-traffic`, `no-bump`, `no-photo-and-lamps`, `loops-rolled` (the two 3 step loops with a uniform bound), `pt-off`, `shadow-receive-off`, `fog-off`, `current-repeat`.
- colony-ground (the terrain): `plain-no-ground-code`, `no-noise-fbm-afbm`, `old-jezlit-3-calls`, `old-terrain-normal-4-calls`, `old-all-before-rolling` (the source as it was before this round), `no-far-band-blend` (the jezLit blend at the mesh edge), `no-bump-normal`, `pt-off`, `shadow-receive-off`, `fog-off`.
- air-dome: `old-all-before-rolling`, `old-jezlit-3-calls`, `no-craters`, `no-noise-afbm`, `no-jezlit-ground`, `no-rim-block`, `no-stars`, `sky-only-floor` (no ground, no rim, no stars: the sky alone).
- mars-surface (the 140 line program, see below), atmosphere (the 16 x 3 march): `literal-loops` (no loop cap), `no-noise-fbm3`, `half-steps-8`, `quarter-steps-4`.
- site-std-color and site-std-envmap (the 229 ms and 337 ms standard programs): `pt-off`, `envmap-off`.
The point light, shadow and fog variants edit the defines and the one `if` that guards the point light block in the final text (three has already written the light counts into it as numbers).

## What changed in ff-size (no parallel path only; Chrome and Safari frames are identical, max 0)
Correction first: the `space.Mesh ... frag 140 lines 1 loops` program (354 ms, 167 ms with `?ffcheap=1`) is the Mars surface shader, not the atmosphere. Its one loop is `fbm3` (3 octaves, called several times); the two atmosphere programs are the 102 line ones with 2 loops (the 16 x 3 march) and were not in the lines you pasted. So what `?ffcheap=1` shortened was a rolled octave loop, and that is the thing to do everywhere: a loop whose bound the HLSL compiler cannot see through stays a loop and its body is compiled once. Hand unrolling the small loops that are left (site ground trees and night lights, 3 steps each) would do the opposite, so they stay loops, and your `ffcheap` run (ground unchanged) says they are not where the ground's time goes. The site ground is left alone this round: its 2764 ops are one long straight function (a dozen value noises, the street furniture, 31 texture reads) with no large helper called repeatedly (`vn` is the most repeated, 51 ops a call), so there is nothing to collapse without changing the picture. The bench lines for it decide what to cut.
- Jezero ground (sky.js, colony.js), the biggest win. `jezLit` called `jezH` three times (x step, z step, centre for the normal), and each `jezH` holds 8 `craterAt` candidates and 4 `afbm`: 78 percent of the colony terrain fragment shader and 82 percent of the dome, inlined three times. Now the three samples are one loop (`for i < min(3, uRoll)`), and the two crater fields are one loop of 8 candidates (`craterSum`), so `jezH` and `craterAt` are compiled once. Same maths in the same order: the frames are bit identical. The terrain vertex shader's four normal taps (`terrH`, 8 texture reads each) are one loop as well.
- `uRoll` (noisetex.js `ROLL`) is a uniform at 4096, only the bound the compiler cannot see; `?ffroll=0` puts the unrolled source back (A/B), `?fftex=0` turns the whole no parallel path (texture and rolls) back to the old one.
- Planet shaders (planets.js, film.js `cheapen`): the Mars surface octave loop and the two atmosphere marches get the loop caps by default on this path (what `?ffcheap=1` did for them), `?ffatmo=full` keeps the literal bounds. `?ffcheap=1` still caps every loop of 3 or more steps in the film's own shaders. Same maths, same picture.

Operation counts (`test/dump-glsl.mjs`, statements after inlining; a capped loop counts once, a literal loop multiplied out)
| Program | frag ops before | frag ops now | vert ops before | vert ops now |
| --- | --- | --- | --- | --- |
| colony.Mesh terrain | 3036 | 993 | 780 | 337 |
| space.mars-air-dome | 2886 | 843 | 4 | 4 |
| site.Mesh ground | 2764 | 2764 (left alone) | 21 | 21 |
| space.Mesh Mars surface (140 lines) | 2074 | 954 | 8 | 8 |
| space.Mesh atmosphere x2 (102 lines) | 2407 | 173 | 4 | 4 |
These are proxies. Your ms for the same programs after this build go in the table below.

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
