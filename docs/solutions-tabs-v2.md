# Solutions tabs v2 (client change, Nov 30)

Approved by the client from the flat prototype. This file is the contract between the 3D scene (`solutions/`, `home3d.js`) and the page (Webflow DOM plus the inline Home script). Both sides build to it.

## What changes
Tab order is Planning, Orchestration, Execution. Execution is open on load.

| Tab (`data-tab`) | Card title | Before | Now |
|---|---|---|---|
| `planning` | Mission Planner | top-down blueprint | a self-playing sequence: the tilted site sheet, 3D terrain, cut and fill overlay, simulation |
| `orchestration` | Mission Control | the dig game | a schedule (Gantt, in the DOM) whose tasks get assigned to machines; each machine's work appears on site |
| `execution` | Accelerated Operations | three vehicles | the dig game, unchanged |

One site, one camera. A tab change is still a camera flight (about 1.4 s). Everything is in the style of the current build: dot terrain, line-art machines (`sol-machines.js`, `sol-haul.js`), the existing HUD type and colours. Reuse the machines we have. No new vehicle models.

## Rules that still hold
- Webflow owns all 2D: every word, the Gantt, the Planning controls. The canvas reads words from `data-sol-*` attributes on the section. No copy hardcoded in JS (defaults are allowed as fallbacks, as today).
- No shader program compiles after warm-up (`warm()` must cover every new material). No per-frame allocations. Never capture the wheel or a vertical touch pan.
- Phones: same content, lighter, no interaction needed. Reduced motion: posters, as today.
- Never an em dash, in code comments or copy. Code explanations as short inline comments.
- CSS sizes from Fountwind tokens (`--_spacing---N` is N px in rem; 4px / 8px grid only). Colours from tokens: `--_color---black`, `--_color---text`, `--_color---white`, `--_color---surface`, `--_color---neutral--900`, `--_color---brand--300`, `--_color---ring`.

## Planning sequence (scene owns the clock)
Loop of 19.9 s, then a 1.5 s hold (21.4 s in all; the event's `dur` is 21.4) on the end frame, then restart. Runs only while the Planning tab is active and the section is in view. The state of everything (camera, terrain, machines, material) is a pure function of the sequence time `t`, so scrubbing and jumps need no history.

| Step | Index | Time | What the visitor sees |
|---|---|---|---|
| Drawing | 0 | 0 to 0.9 s | A short beat (Dec 1 change: the flat top-down intro is cut). The site drawing is ALREADY tilted into the 3D shot and lies flat as a sheet (dot field plus contour lines): it fades in and the contour lines draw on fast. No camera or sheet motion. No sheet border or title (they only fit a top-down view). No colour. |
| Terrain | 1 | 0.9 to 5.9 s | The ground rises out of the sheet (0.9 to 4.7 s). The contour lines stay attached to the surface the whole time. The camera is the same shot from t = 0 (it is the pose the old tilt ended in; it is not refit). |
| Cut / fill | 2 | 5.9 to 10.9 s | The target grade appears. Red where the ground is above target (remove), blue where it is below (add). Deeper colour means more to move. Zone labels. |
| Simulate | 3 | 10.9 to 19.9 s | Several of our machines carry out the plan. Material visibly moves from red areas into blue areas. Red lowers and blue rises until both reach target grade and the colour is gone. NOTHING leaves the site: no truck drives off, no arc points off the site. |

Before the Dec 1 change the steps ran 0 / 2.5 / 7.5 / 12.5 and ended at 21.5 (loop 23 s). Cut / fill and Simulate keep their lengths (5 s, 9 s) and Terrain keeps its 5 s; only step 0 shrank (2.5 s to 0.9 s), so everything after it starts 1.6 s earlier. The page reads step, `stepT`, `t` and `dur` from the event and hardcodes no step time or total, so no page change is needed (its `dur` of 21.5 is only a placeholder until the first event). The step 0 label is on screen for 0.9 s per loop. The loop restart fades the scene out and in again on the same tilted camera, so the flat view never shows. `{ step: 0 }` and a scrub to `t` 0 land on the sheet beat.

The client's stated concern with the old version: it looked like all the material went off site. The simulate step must read as high ground filling low ground.

The visitor's dig (Execution) persists: where they dug is already lower in steps 1 to 3 and outlined.

### Events
Scene to page, on `window`, at most 10 per second plus once on every step change:
`tf:solutions-plan` with `detail = { t, dur, step, stepT, playing, moved, total, day, days }` (`stepT` 0 to 1 inside the step; `moved` and `total` are volumes in the scene's unit, rounded; `day` of `days` is cosmetic progress through step 3).

Page to scene, on `window`:
`tf:solutions-plan-set` with `detail = { t?, step?, playing? }` (`step` jumps to that step's start and plays).

### DOM (Webflow), all inside the Solutions section
- `[data-sol-plan]`: wrapper for the Planning controls. The page script shows it only while Planning is active.
- `[data-sol-plan-step="0|1|2|3"]`: four buttons; the script sets `aria-current="step"` on the current one.
- `[data-sol-plan-play]`: button, `aria-pressed` true while playing. Holds two labels `[data-when="playing"]` and `[data-when="paused"]`.
- `[data-sol-plan-seek]`: `input[type=range]` 0 to 1000. Dragging pauses.
- `[data-sol-plan-readout="0|1|2|3"]`: one line of copy per step; the script shows the current one. Inside step 3's: `[data-sol-plan-moved]`, `[data-sol-plan-total]`, `[data-sol-plan-day]`, `[data-sol-plan-days]` get live numbers.
- `[data-sol-plan-legend]`: static legend (red: above target, remove; blue: below target, add). Shown from step 2.
- Canvas words (attributes on the section, with defaults): `data-sol-plan-sheet` (Site grading plan), `data-sol-plan-sheet-sub` (Existing contours), `data-sol-plan-target` (Target grade), `data-sol-label-cut` / `data-sol-label-fill` (exist already).

## Orchestration (page owns the clock)
The Gantt is DOM, so the page script (GSAP) runs the sequence and tells the scene what to show. Loop: schedule draws in (about 3 s), tasks are assigned one at a time (about 1.6 s each), then the schedule runs (about 7 s), short hold, restart.

### DOM (Webflow)
- `[data-sol-gantt]`: wrapper, shown only while Orchestration is active.
- `[data-sol-gantt-shifts="9"]`: header; the script builds nothing here, the ticks are Webflow elements.
- `[data-sol-task]`: one row per task. Attributes: `data-sol-task` = the machine key it goes to (`dig`, `truck1`, `truck2`, `dozer`, `roller`), `data-start` and `data-end` (shift numbers, 1 based, inclusive). Children: `[data-sol-task-name]` (text, client-editable), `[data-sol-task-bar]` (the bar; the script positions and fills it), `[data-sol-task-chip]` with two labels `[data-when="unassigned"]` and `[data-when="assigned"]` (the machine name, client-editable).
- `[data-sol-gantt-count]`: the script writes "n / N".
- `[data-sol-gantt-replay]`: button.
- The task colour is whatever `color` the row's bar computes to (set per row in Webflow). The script reads it and passes it to the scene.

### Events, page to scene, on `window`
- `tf:solutions-assign` with `detail = { key, label, color }`: the machine `key` receives the task. The scene pings the machine, sets its tag to its name plus `label`, and draws that task's work on the site in `color` (dig: its cut zone outline; trucks: the haul path from the cut to the fill; dozer: its push path; roller: its lanes).
- `tf:solutions-assign` with `detail = { reset: true }`: back to all idle, nothing drawn.
- `tf:solutions-run` with `detail = { p }` (0 to 1): schedule progress. Machines work their assignment; at `p` 0 they stand ready.
- `tf:solutions-focus` with `detail = { key }` or `{ key: null }`: highlight one machine and its work (hover on a row), dim the rest.

### Scene to page
`window.tfSolutions.screenOf(key)` returns `{ x, y, visible }` in viewport CSS pixels for the machine's tag anchor (cheap, no allocation: it returns one reused object). The page uses it for the chip that flies from a row to its machine. `window.tfSolutions` exists once the scene is ready; the page must cope with it missing (then the chip just fades).

Scene to page event `tf:solutions-pick` with `detail = { key }` when a visitor clicks a machine in the Orchestration view (desktop only), so the page can focus that row.

## Mode numbers
Scene mode indices stay 0 plan, 1 dig, 2 fleet. `home3d.js` maps `planning: 0, orchestration: 2, execution: 1`.

The starting mode follows the DOM, with the page script's own rule: the first `[data-tab][aria-expanded="true"]` (Webflow's open card) or `[data-tab][aria-selected="true"]` inside the section decides, read by `home3d.js` when it loads and again when the scene is ready; with neither it is `execution`. So the page opens on Planning by setting that card open in the Designer, with no script change. A `tf:solutions` event afterwards is still obeyed. The Planning sequence still runs only while the section is on screen, so it starts from its first frame when the section first comes into view.

## Clarifications (after the page UI was built)
- `[data-sol-ui]` wraps both blocks: a flex slot between the heading and the tab cards on desktop, `display: contents` under 992px.
- Play button labels: `[data-when="playing"]` is the label shown WHILE playing, so its text is the action "Pause"; `[data-when="paused"]` reads "Play".
- `tf:solutions-plan`: during the 1.5 s hold `t` stays clamped at the end of the run (19.9), so the seek thumb parks at the end. (The event's `dur` is the loop length with the hold, 21.4; the seek value is `t / dur`.)
- `screenOf(key)` returns one reused object. Callers copy `x`, `y`, `visible` before the next call.
- `tf:solutions-run`: the page reuses one event and one detail object. The scene reads `detail.p` synchronously and keeps no reference.
- `{ reset: true }` is sent on every loop and every time the tab or the section is left. The scene treats repeated resets as no-ops.
- The scene accepts assigns at any time after it is ready. Before that the page's events are simply lost, and the next loop repeats them.
- The page appends one `position: fixed` layer `[data-sol-fly]` to `body` for the flying chips and link lines.
- Each bar holds `[data-sol-task-fill]` (created by the script if missing); the track holds `[data-sol-gantt-playhead]`.

- `tf:solutions-assign` may carry optional `from` and `to` (fractions 0 to 1 of the schedule, computed by the page as `(data-start - 1) / N` and `data-end / N`, N = shift count, 9 by default). When present, the machine works only inside that window of the run `p` (eased at both ends) and stands ready outside it. When absent it works the whole run.
- `screenOf(key)`: `x` and `y` are valid only when `visible` is true. When `visible` is false they hold stale values and must not be used.
- `--sol-safe-left` (a 0 to 1 fraction of the stage width, set on the scene host) reserves the left part of the stage for the page's UI block in Orchestration. The scene fits its shot to the free area and keeps tags out of it.
- `data-sol-tag-truck1` and `data-sol-tag-truck2` set the tag name of each truck (like the other `data-sol-tag-*` attributes). Defaults are "Truck 01" and "Truck 02".

Mission Control revision (owner feedback): trucks queue nose to tail beside the excavator, the loaded one drives off screen and returns empty; dozer and roller travel most of their windows over non-overlapping areas; task colours are five shades of blue (dig #cfe6ff, truck1 #9ccbff, truck2 #6aaeff, dozer #3f8cf5, roller #2a66d9, the page tokens change to match); the excavator arm runs in real time (no time-compressed script), which removed the spaz at loading. `to` is ignored for dig and trucks. `RUN_S` in `sol-assign-mach.js` must equal the page's `T_RUN`.


## Dig game: Stop and the rectangle zone (client feedback, Dec 1)
Feedback: the dig could not be stopped, drawing the box gave odd lines, and the game forced odd 3D shapes. Everything ships in the 3D bundle and works with the current page markup.

**Zone.** A drag or a click is now a ground rectangle aligned to the grid (the polygon tool is gone from the pointer). Corners snap to a 1 m grid (it divides the field's 0.25 m texel, so the walls fall on texel edges). Each side is 3 to 6 m, a click makes a 4 m square centred on it, and the cut is capped at 16 m3 (ground that is steeper makes a deeper cut, so the zone shrinks to fit, never below 3 m). The floor is 0.4 m under the lowest ground inside the rectangle and flat. The zone has to be workable from some standing spot (the stroke reaches 7.4 to 10.2 m, the house needs 4.6 m of clearance), more than 5 m from where the machine rests, no further north than z 15, clear of the trucks and tracks. Presses that do not fit are pulled to the nearest rectangle that does. With a measured sweep over the whole site about 85 percent of default zones finish, in about 100 s of sim time; the rest are given up as before, and what was cut is levelled to a flat floor, so a stopped or given-up zone never leaves a ragged pit.
The outline is four straight edges at one height (0.12 m over the highest ground inside), a post at each corner, corner brackets (0.7 m arms, the corner mark of the pit and pad outlines opened) and the floor's rectangle, which shows as the cut opens. It is live while dragging, with `width x length m` on a plate in the HUD, and the zone tag keeps the size. A constant height was chosen over a draped edge: draped on the ground the edge wobbles by about 1.4 px at 1440 x 900 on this terrain and the corners lift and drop, a flat rim reads as a box. Touch: a one finger horizontal drag sizes the box; a vertical pan is the browser's (`touch-action: pan-y`, nothing is prevented) and drops the box, so the page still scrolls. Phones run the demo, not the pointer (see Open below).

**Stop.** Escape, the Stop control, or leaving the Execution tab cancels the zone (there is no queue). The excavator finishes the motion it is in, safely: a bite in the ground is lifted out, a loaded bucket goes to the truck, a drive brakes to a stop; then it tucks and goes idle, ready for a new zone (the autopilot takes it back after its usual quiet spell). A new drag replaces the zone and the current bite finishes first. The trucks are released from the zone at once.
- The 3D bundle makes `<button type="button" data-sol-stop-auto>` in the stage: 40 px tall, 16 px side padding, 4 px radius, the HUD font, colours from the scene palette (`--sol-accent`), at the right end of the HUD line (the bottom of the safe band, on the 8 px grid). It is shown only while a dig runs, is keyboard focusable (visible focus ring), and its accessible name is `data-sol-label-stop` (default "Stop"). A press on it never starts a drag on the stage.
- If the page has `[data-sol-stop]` the scene uses that element and makes none: it toggles its `hidden` attribute (shown only while a dig runs), gives it an `aria-label` from `data-sol-label-stop` only if it has no name of its own, and calls Stop on click. Style it in Webflow.
- Words: `data-sol-label-stop` (the control), `data-sol-hint-stop` ("Esc to stop", beside the first hint while a dig runs).
- Checks: `test/check-dig-ux.mjs` (snapping, pit shape, stop at each phase, replace) and `test/check-dig-ux-page.mjs` (default mode from the DOM, the control, straightness). `test/home.html` takes `?tab=planning|orchestration|execution`, `&expanded` (aria-expanded) and `&nofire` (no first `tf:solutions`).

Open: the phone demo and the desktop intro still draw their own jittered polygons (the pointer path is the one that changed).
