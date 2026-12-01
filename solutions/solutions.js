// solutions.js: TerraFirma homepage Solutions scene. One continuous jobsite seen three ways, chosen by the page's tabs (never
// by scroll), with a real camera flight between them. Scene modes (home3d.js maps the tabs: planning 0, execution 1, orchestration 2):
//   mode 1 (Execution tab)     = the dig: a drone chase cam behind one excavator, an operator HUD; desktop: draw a dig zone
//                                (click corners, close on the first) and the excavator digs it out; the camera follows.
//   mode 0 (Planning tab)      = a self-playing sequence on its own clock (sol-plan.js): the tilted site sheet (short beat), 3D terrain, cut / fill, simulation.
//   mode 2 (Orchestration tab) = breadth: high and wide, three machines on three jobs, live paths, tags, data links.
// The ground is a procedural survey point cloud lit by a low sun; the dig edits a persistent height field that the dots
// and every machine read, so the hole stays for the page session and shows in all three views. No asset downloads.
import { SITE, hF, hD, fieldGen, dotsGen, rectPoly } from './sol-terrain.js';
import { PLAN, sstep } from './sol-plan-surf.js';
import { createPlan, planCam } from './sol-plan.js';
import { createPacer } from './sol-sched.js';
import { seedRand } from './sol-rand.js';
export { createPacer };
import { PALETTE, dotMaterial, lineMaterial, lineSet, motes, particles, skyMaterial, createPost } from './sol-fx.js';
import { createMachineKit } from './sol-machines.js';
import { createDig } from './sol-game.js';
import { createHaul } from './sol-haul.js';
import { createCrew } from './sol-crew.js';
import { createHud } from './sol-hud.js';
import { createAssign } from './sol-assign.js';
import { buildShroud } from './sol-shroud.js';
import { GOV_OFF, GOV_LOG, DPR_MAX } from '../env.js';   // diagnostic switches (env.js): ?gov=0|log, ?dpr=N

export { hF as hField };

const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const DEG = Math.PI / 180;
const MSCALE = 1.4;      // machine scale (model metres -> world)
const FLIGHT = 1.4;      // s, camera flight between the three shots
const PR_MAX = Math.min(1.5, DPR_MAX);
const INTRO_KEY = 'tf:sol-dig-intro';   // sessionStorage: the dig intro has played in this tab session
// A/B switches for a real device (off by default, README "Diagnostic switches"): ?free=N seconds before the targets are freed after the scene stops (default 2.5, 'never' keeps them),
// ?hudpr=N pixel ratio ceiling of the 2D HUD canvas (default 2), ?solhz=N frame cap (0 = every display frame; 60 on a 120 Hz display halves the work, the clock still runs in real time)
const QS0 = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
const FREE_MS = QS0.get('free') === 'never' ? Infinity : QS0.get('free') != null && +QS0.get('free') >= 0 ? +QS0.get('free') * 1000 : 2500, HUD_PR = +QS0.get('hudpr') > 0 ? +QS0.get('hudpr') : 2, CAP_HZ = +QS0.get('solhz') > 0 ? +QS0.get('solhz') : 0;

// Words (client-facing) come from data-sol-* attributes on the section or the mount; these are only fallbacks.
const WORDS = {
  hint: ['hint-zone', 'Click the ground to mark a dig'], hintPoint: ['hint-point', 'Keep clicking to outline it'], hintClose: ['hint-close', 'Click the first point to start digging'],
  hintCancel: ['hint-cancel', 'Esc to cancel'], zone: ['label-zone', 'Zone'],
  stop: ['label-stop', 'Stop'], hintStop: ['hint-stop', 'Esc to stop'],   // the Stop control (shown while a dig runs) and the hint beside the first one
  hintBox: ['hint-box', 'or drag a box'], hintRelease: ['hint-release', 'Release to start digging'],   // the box drag: a note beside the first hint, and the hint while a box is dragged
  hintClick: ['hint-click', 'Click the ground to dig a patch there'],   // ?dig=click only
  dig: ['tag-dig', 'Excavator 01'], haul: ['tag-haul', 'Dozer 02'], grade: ['tag-grade', 'Roller 03'],
  auto: ['hud-auto', 'Autopilot'], manual: ['hud-manual', 'Manual'], swing: ['hud-swing', 'Swing'], reach: ['hud-reach', 'Reach'],
  depth: ['hud-depth', 'To grade'], load: ['hud-load', 'Load'], grade_: ['hud-grade', 'Grade'],
  cut: ['label-cut', 'Cut'], fill: ['label-fill', 'Fill'],
  planSheet: ['plan-sheet', 'Site plan'], planSub: ['plan-sheet-sub', 'Existing ground'], planTarget: ['plan-target', 'Target grade'],   // Planning: sheet title and sub line (step 0), target grade label (step 2)
};

// Working zones as ground polygons [[x, z], ...] (dig, haul, grade): the excavator's drive zone grown by its house radius,
// the hull of every dozer footprint along its push line, and the compactor's lanes grown by its footprint.
// Built once; the plan view draws them and QA checks they never overlap.
const rectPts = (x, z, yaw, hx, hz, off = 0) => {
  const c = Math.cos(yaw), s = Math.sin(yaw); x += c * off; z -= s * off;
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * hx * c + b * hz * s, z - a * hx * s + b * hz * c]);
};
function hull(P) {   // monotone chain convex hull
  P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
export function machineZones(crew) {
  const F = SITE.FOOT, Z = SITE.digZone, hr = Math.hypot(F.house.hx, F.house.hz);
  const dig = rectPts(Z.x, Z.z, Z.rot, Z.hx + hr, Z.hz + hr);
  const pts = [], add = (x, z, yaw) => pts.push(...rectPts(x, z, yaw, F.haul.hx, F.haul.hz, F.haul.off));
  for (const V of crew.VAR) {
    let prev = null;
    for (const g of V) {
      const P = g.p; let first = true;
      for (let s = 0; s <= P.len + 0.01; s += 0.5) {
        const a = P.at(s), yaw = g.dir > 0 ? Math.atan2(-a.dz, a.dx) : Math.atan2(a.dz, -a.dx);
        if (first && prev != null) for (let k = 1; k < 8; k++) { const y = prev + Math.atan2(Math.sin(yaw - prev), Math.cos(yaw - prev)) * k / 8; add(a.x, a.z, y); }   // pivot between legs
        add(a.x, a.z, yaw); prev = yaw; first = false;
      }
    }
  }
  const haul = hull(pts);
  const P = SITE.pad, R = crew.roll, c = Math.cos(P.rot), s = Math.sin(P.rot);
  const lx0 = R.x0 - F.grade.hx + F.grade.off, lx1 = R.x1 + F.grade.hx + F.grade.off, lzh = R.zh + F.grade.hz, mx = (lx0 + lx1) / 2;
  const grade = rectPts(P.x + mx * c, P.z - mx * s, P.rot, (lx1 - lx0) / 2, lzh);
  return [dig, haul, grade];
}

// Async: the build runs in slices of about 6 ms and yields to the browser between them (sol-sched.js), so it never holds a scrolled frame
// hostage. `pace` is the page's pacer (phones building ahead of the visitor pass a polite one); without it the build yields at normal
// priority. Nothing draws until the caller starts the scene, so nothing renders half-built.
export async function createSolutions({ THREE, host, root = host, quality = 'high', interactive = true, safe = null, phone = false, pace = null }) {
  const P = pace || createPacer(), ownPacer = !pace;
  if (QS0.get('solseed')) seedRand(+QS0.get('solseed'));   // QA: a private random stream (sol-rand.js)
  const LOW = quality === 'low';
  const PH = phone && LOW;   // a phone on the low tier: everything marked PH below changes there only, desktop output stays as it was
  const PHONE_PR = [0.75, 1, 1.5];   // phone pixel ratio per governor level (the film's phone ladder tops at 2 over a viewport twice this tall; 1.5 here is about 0.4 MP on a 390 x 400 box)
  const attr = n => root.getAttribute('data-sol-' + n) ?? host.getAttribute('data-sol-' + n);
  const words = {}; for (const k in WORDS) words[k] = attr(WORDS[k][0]) ?? WORDS[k][1];
  words.grade = words.grade_; const tagWords = { dig: attr('tag-dig') ?? WORDS.dig[1], haul: attr('tag-haul') ?? WORDS.haul[1], grade: attr('tag-grade') ?? WORDS.grade[1] };
  const css = getComputedStyle(root), pal = { ...PALETTE };
  for (const k in pal) { const v = css.getPropertyValue('--sol-' + k).trim(); if (/^#[0-9a-f]{6}$/i.test(v)) pal[k] = v; }
  const col = hex => new THREE.Color(hex);   // sRGB hex -> linear working colour

  // ------------------------------------------------------------------ renderer, canvas, HUD
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0); renderer.autoClear = false; renderer.info.autoReset = false;
  let prCap = PH ? Math.min(window.devicePixelRatio || 1, PR_MAX, PHONE_PR[2]) : LOW ? 1 : Math.min(window.devicePixelRatio || 1, PR_MAX);
  renderer.setPixelRatio(prCap); renderer.setSize(1, 1, false);
  const canvas = renderer.domElement;
  canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none;touch-action:pan-y;-webkit-tap-highlight-color:transparent';
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  host.appendChild(canvas);
  const hud = createHud(host, words, pal, { phone: PH, prMax: HUD_PR, onStop: () => dig.stop() });
  const post = createPost(THREE, renderer, { low: LOW });
  canvas.style.opacity = '0';   // the canvas is in the page while the rest is built: keep it invisible until the page fades it in
  await P.step();

  const scene = new THREE.Scene(), skyScene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 4000);
  let cw = 1, ch = 1;
  const RES = { value: new THREE.Vector2(1, 1) }, PRU = { value: 1 }, TU = { value: 0 };

  // ------------------------------------------------------------------ shared uniforms (dots, motes, particles, sky)
  const sun = new THREE.Vector3(...SITE.sunDir);
  const U = {
    uT: TU, uPx: { value: 1000 }, uPR: PRU, uSun: { value: sun }, uCamP: { value: new THREE.Vector3() },
    uDot: { value: col(pal.dot) }, uCut: { value: col(pal.cut) }, uFill: { value: col(pal.fill) }, uHaze: { value: col(pal.haze) },
    uAmb: { value: new THREE.Vector3(0.2, 0.22, 0.27) }, uSunC: { value: new THREE.Vector3(2.4, 1.7, 1.12) },
    uField: { value: null }, uFieldT: { value: null }, uDensity: { value: 1 }, uMinS: { value: 0 }, uSizeK: { value: 0.3 }, uNear: { value: 2 }, uMaxPx: { value: 7 },
    uWA: { value: new THREE.Vector3(0, 1, 0) }, uWB: { value: new THREE.Vector3(0, 1, 0) },
    uPulse: { value: new THREE.Vector4(0, 0, -100, 0) }, uScan: { value: new THREE.Vector4(0, 0, -100, 0) }, uBucket: { value: new THREE.Vector4(0, 0, 3, 0) },
    uFog: { value: new THREE.Vector4(140, 1e4, 1, 0) }, uPit: { value: new THREE.Vector4(SITE.pit.x, SITE.pit.z, SITE.pit.hx, SITE.pit.hz) },
    uBoxA: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uBoxB: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) },
    uMoteC: { value: new THREE.Vector4(0, 0, 0, 40) }, uMoteA: { value: 1 },
    uInvP: { value: new THREE.Matrix4() }, uCamW: { value: new THREE.Matrix4() }, uSkyA: { value: 1 },
    uPlanA: { value: new THREE.Vector4(1, 0, 0, 1) }, uPlanB: { value: new THREE.Vector4(PLAN.yref, 0, 0, 0) }, uPlanC: { value: new THREE.Vector4() },   // Planning surface: gain, progress, tint, fade / yref, lift, flat target level / progress per pairing (sol-plan-surf.js)
    uPCut: { value: col(pal['plan-cut']) }, uPFill: { value: col(pal['plan-fill']) },   // Planning's red and blue
  };

  // ------------------------------------------------------------------ ground: edit field + dot cloud
  await P.step();
  const field = await P.run(fieldGen(THREE));
  U.uField.value = field.tex; U.uFieldT.value = field.uniform;
  const dots = await P.run(dotsGen(THREE, { low: LOW }));
  const dotMat = dotMaterial(THREE, U, { cull: PH });
  if (PH) field.setRate(20);
  const points = new THREE.Points(dots.geo, dotMat); points.frustumCulled = false; points.renderOrder = 3; scene.add(points);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), skyMaterial(THREE, U)); sky.frustumCulled = false; sky.material.blending = THREE.NoBlending; skyScene.add(sky);
  const mote = motes(THREE, LOW ? 260 : 700, U); mote.renderOrder = 7; scene.add(mote);
  const parts = particles(THREE, LOW ? 500 : 900, U); parts.pts.renderOrder = 6; scene.add(parts.pts);

  // ------------------------------------------------------------------ machines: one slot per job
  // Slots (Tim's Figma "New Vehicles", 23099:9765): the dozer took the haul job (it replaced the backhoe loader stand-in) and
  // the smooth drum compactor (CS56B class, Roller 03) the grade job (it replaced the roller stand-in). To swap a model in later, change the factory here
  // and model it in sol-machines.js (the old backhoe and roller are still in the kit). `dig` must keep the excavator rig API
  // (setArm, tip, bucket, boom); `haul` and `grade` only need root, setDrive, setOpacity; the crew also drives setBlade /
  // setRipper (haul) and setSteer (grade) when a model has them.
  const kit = createMachineKit(THREE, { line: pal.accent, phone: PH });
  const SLOT = { dig: kit.excavator, haul: kit.dozer, grade: kit.compactor };
  const mk = fn => { const m = fn(); m.root.scale.setScalar(MSCALE); m.root.rotation.order = 'YXZ'; scene.add(m.root); m.setOpacity(1); return m; };
  // shared geometry per machine type is built in slices (kit.prepare), then the factory call only assembles nodes
  await P.run(kit.prepare.excavator()); const exc = mk(SLOT.dig);
  await P.run(kit.prepare.dozer()); const loader = mk(SLOT.haul);   // loader / roller: the haul and grade slots
  await P.run(kit.prepare.compactor()); const roller = mk(SLOT.grade);
  await P.run(kit.prepare.hauler()); const trucks = [mk(kit.hauler), mk(kit.hauler)];   // two articulated haulers the excavator loads
  await P.step();

  // ------------------------------------------------------------------ the dig and the crew
  let clockT = 0; const clock = () => clockT;
  // desktop intro (sol-game.js): once per tab session, never under reduced motion, a fine pointer only. ?demo=1 forces it (QA),
  // ?demo=0 skips it. ?dig=click | drag swaps the polygon for a one-gesture dig (flag only; no intro then).
  const qs = new URLSearchParams(typeof location !== 'undefined' ? location.search : ''), mq = q => typeof matchMedia === 'function' && matchMedia(q).matches;
  let introSeen = false; try { introSeen = sessionStorage.getItem(INTRO_KEY) === '1'; } catch (_) { /* private mode: it plays every visit */ }
  const introOn = interactive && qs.get('demo') !== '0' && (qs.get('demo') === '1' || (!introSeen && mq('(pointer: fine)'))) && !mq('(prefers-reduced-motion: reduce)');
  const crew = createCrew({ field, slot: { haul: loader, grade: roller }, parts, MSCALE });
  const ZONES = machineZones(crew);   // working zones (plan view; the trucks keep off the dozer's and the roller's)
  const haul = createHaul({ THREE, trucks, field, parts, MSCALE, statics: [ZONES[1], ZONES[2]] });
  const dig = createDig({ THREE, exc, field, camera, canvas, interactive, MSCALE, parts, clock, haul, gesture: qs.get('dig') || '',
    intro: { on: introOn, done() { try { sessionStorage.setItem(INTRO_KEY, '1'); } catch (_) { /* fine */ } } } });

  // ------------------------------------------------------------------ the Planning sequence (sol-plan.js): its lines, stream and machine poses; the dot ground reads its uniforms
  await P.step();
  const plan = await createPlan({ THREE, scene, U, RES, PRU, TU, field, pal, low: LOW, phone: PH, P, exc, loader, roller, trucks, haul, dig,
    spawn: PH ? null : { exc: () => mk(SLOT.dig), doz: () => mk(SLOT.haul), truck: () => mk(kit.hauler) } });   // desktop: a second excavator and dozer and two more trucks (same models, shared geometry)

  // ------------------------------------------------------------------ plan graphics (lines)
  const L = (color, width, maxSeg, opts) => { const s = lineSet(THREE, lineMaterial(THREE, RES, PRU, TU, color, { width, ...opts }), maxSeg); s.mesh.renderOrder = 4; scene.add(s.mesh); return s; };
  // [data-sol-topo] is retired: Planning's contour lines now come from the ground itself (sol-plan.js). An old Webflow embed with that
  // attribute is no longer read; it is only kept hidden while the canvas lives so it never draws over the scene (restored in dispose).
  const topoEl = root.querySelector('[data-sol-topo]'), topoVis = topoEl ? topoEl.style.visibility : '';
  if (topoEl) topoEl.style.visibility = 'hidden';
  await P.step();
  const zCut = L(col(pal.cut), 1.4, 64), zFill = L(col(pal.fill), 1.4, 64);   // the pit and pad outlines (Execution shows them faint)
  const drapeY = (x, z) => hD(x, z) + 0.12;
  function polyline(set, i, pts, closed, t0 = 0, t1 = 1, k = 1, yFn = drapeY, sub = 6) {
    const n = pts.length - (closed ? 0 : 1); let L0 = 0; const lens = [];
    for (let a = 0; a < n; a++) { const p = pts[a], q = pts[(a + 1) % pts.length]; lens.push(Math.hypot(q[0] - p[0], q[1] - p[1])); L0 += lens[a]; }
    let acc = 0;
    for (let a = 0; a < n; a++) {
      const p = pts[a], q = pts[(a + 1) % pts.length];
      for (let s = 0; s < sub; s++) {
        const f0 = s / sub, f1 = (s + 1) / sub, x0 = lerp(p[0], q[0], f0), z0 = lerp(p[1], q[1], f0), x1 = lerp(p[0], q[0], f1), z1 = lerp(p[1], q[1], f1);
        set.set(i++, x0, yFn(x0, z0), z0, x1, yFn(x1, z1), z1, lerp(t0, t1, (acc + lens[a] * f0) / L0), lerp(t0, t1, (acc + lens[a] * f1) / L0), k);
      }
      acc += lens[a];
    }
    return i;
  }
  const handles = (set, i, pts, s = 0.7) => { for (const [x, z] of pts) i = polyline(set, i, [[x - s, z - s], [x + s, z - s], [x + s, z + s], [x - s, z + s]], true, 0, 0, 1.6, drapeY, 1); return i; };
  { // static outlines: pit (cut), pad (fill), corner handles
    let i = polyline(zCut, 0, rectPoly(SITE.pit), true); i = handles(zCut, i, rectPoly(SITE.pit)); zCut.commit(i);
    i = polyline(zFill, 0, rectPoly(SITE.pad), true); i = handles(zFill, i, rectPoly(SITE.pad)); zFill.commit(i);
  }
  const foot = L(col(pal.accent), 1, 96);   // machine footprints (live)

  // ------------------------------------------------------------------ exec graphics: live paths + data links
  const pathL = L(col(pal.accent), 1.3, 400), pathR = L(col(pal.fill), 1.3, 200), pathE = L(col(pal.cut), 1.3, 64), links = L(col(pal.accent), 1, 3, { depthTest: false });
  const gY = (x, z) => field.ground(x, z) + 0.25;
  { let i = 0; for (const p of crew.paths()) i = polyline(pathL, i, p.pts, false, p.t0, p.t1, 1, gY, 1); pathL.commit(i); }
  { let i = 0; const n = crew.lanes.length; for (let k = 0; k < n; k++) { const a = crew.rollPath[k * 2], b = crew.rollPath[k * 2 + 1]; i = polyline(pathR, i, [a, b], false, k / n, (k + 1) / n, 1, gY, 12); } pathR.commit(i); }
  // the excavator's swing from the dig to the truck bay (rebuilt when the bay moves); before there is a bay, toward where it will be
  let pathEBay = undefined, bayBrg = SITE.E.yaw + 1.83;
  const pathEPts = Array.from({ length: 25 }, () => [0, 0]);
  function pathEBuild() {
    const B = dig.site.bay, E = dig.body; if (B === pathEBay) return; pathEBay = B;
    const a0 = E.yaw + (dig.op.user && dig.job.n > 2 ? Math.atan2(-(dig.job.cz - E.z), dig.job.cx - E.x) - E.yaw : 0.2);
    let a1 = B ? Math.atan2(-(B.bz - E.z), B.bx - E.x) : bayBrg; bayBrg = a1;
    a1 = a0 + Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0));
    for (let k = 0; k <= 24; k++) { const a = lerp(a0, a1, k / 24), r = lerp(8.4, B ? Math.hypot(B.bx - E.x, B.bz - E.z) + 1.4 : 9.6, k / 24); pathEPts[k][0] = E.x + Math.cos(a) * r; pathEPts[k][1] = E.z - Math.sin(a) * r; }
    polyline(pathE, 0, pathEPts, false, 0, 1, 1, gY, 1); pathE.commit(24);
  }
  pathEBuild();
  links.commit(3);
  const PATHS = [pathL, pathR, pathE];

  // ------------------------------------------------------------------ the visitor's dig zone (dig view; also shown in plan)
  // edges: 1 px screen-space lines draped on the ground (the zone being drawn with its live edge, and the closed zone,
  // written once when it closes so it keeps the original ground line while the inside goes down); fill: a translucent grid
  // draped on the ground inside the closed zone, re-draped a few times a second so it sinks with the dig. Corners, the snap
  // ring and the cursor are drawn by the HUD. Fill and lines exist from the start, so warm() compiles them.
  const ZSEG = 560, zDraw = L(col(pal.zone), 0.8, ZSEG), zJob = L(col(pal.zone), 0.8, ZSEG * 2 + 16);
  // the closed zone's outline: the rim on the ground it had when it closed (kept), and the floor line just inside it on
  // today's ground, with a drop line at each corner, so the cut reads as a hole as it goes down
  const rim = new Float32Array(ZSEG * 3 + 3), floorP = new Float32Array(ZSEG * 2 + 2); let rimN = 0;
  const zY = (x, z) => field.ground(x, z) + 0.1;
  function zSeg(set, i, ax, az, bx, bz, k) {
    const n = Math.max(1, Math.min(40, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5)));
    for (let q = 0; q < n && i < ZSEG; q++) {
      const x0 = lerp(ax, bx, q / n), z0 = lerp(az, bz, q / n), x1 = lerp(ax, bx, (q + 1) / n), z1 = lerp(az, bz, (q + 1) / n);
      set.set(i++, x0, zY(x0, z0), z0, x1, zY(x1, z1), z1, 0, 0, k);
    }
    return i;
  }
  const FC = 0.35, FN = 52;   // fill grid: cell (m), vertices per side at most
  const fillPos = new Float32Array(FN * FN * 3), fillIdx = new Uint32Array((FN - 1) * (FN - 1) * 6);
  const fillGeo = new THREE.BufferGeometry();
  fillGeo.setAttribute('position', new THREE.BufferAttribute(fillPos, 3).setUsage(THREE.DynamicDrawUsage));
  fillGeo.setIndex(new THREE.BufferAttribute(fillIdx, 1).setUsage(THREE.DynamicDrawUsage)); fillGeo.setDrawRange(0, 0);
  fillGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  const fillMat = new THREE.MeshBasicMaterial({ color: col(pal.zone), transparent: true, opacity: 0, depthWrite: false });   // front side only (faces up): a transparent DoubleSide draws twice and needs two programs
  const fillM = new THREE.Mesh(fillGeo, fillMat); fillM.frustumCulled = false; fillM.renderOrder = 2; scene.add(fillM);
  const fillG = { x0: 0, z0: 0, nx: 0, nz: 0 }, fillXZ = new Float32Array(FN * FN * 2), fillUse = new Uint16Array(FN * FN), fillMark = new Uint8Array(FN * FN);
  let fillN = 0;   // grid points the fill uses (only those are re-draped)
  let zDrawVer = -1, zJobVer = -1, zA = 0, zFlash = 0, fillT = 0;
  function fillDrape() {
    for (let q = 0; q < fillN; q++) { const k = fillUse[q], o = k * 3, x = fillXZ[k * 2], z = fillXZ[k * 2 + 1]; fillPos[o] = x; fillPos[o + 1] = field.ground(x, z) + 0.06; fillPos[o + 2] = z; }
    fillGeo.attributes.position.needsUpdate = true;
  }
  // grid cells that touch the zone; grid points outside it are pulled onto its edge, so the fill ends on the outline
  function fillBuild() {
    const J = dig.job; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < J.n; i++) { x0 = Math.min(x0, J.x[i]); x1 = Math.max(x1, J.x[i]); z0 = Math.min(z0, J.z[i]); z1 = Math.max(z1, J.z[i]); }
    const G = fillG; G.x0 = Math.floor(x0 / FC) * FC - FC; G.z0 = Math.floor(z0 / FC) * FC - FC;
    G.nx = Math.min(FN, Math.ceil((x1 - G.x0) / FC) + 2); G.nz = Math.min(FN, Math.ceil((z1 - G.z0) / FC) + 2);
    for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) {
      const k = j * G.nx + i; let x = G.x0 + i * FC, z = G.z0 + j * FC;
      if (!inPolyXZ(J.x, J.z, J.n, x, z)) { // nearest point on the outline
        let bd = 1e9, bx = x, bz = z;
        for (let a = 0, b = J.n - 1; a < J.n; b = a++) {
          const ax = J.x[b], az = J.z[b], ex = J.x[a] - ax, ez = J.z[a] - az, l = ex * ex + ez * ez, t = l ? clamp01(((x - ax) * ex + (z - az) * ez) / l) : 0;
          const px = ax + ex * t, pz = az + ez * t, d = (px - x) * (px - x) + (pz - z) * (pz - z); if (d < bd) { bd = d; bx = px; bz = pz; }
        }
        x = bx; z = bz;
      }
      fillXZ[k * 2] = x; fillXZ[k * 2 + 1] = z;
    }
    let n = 0;
    for (let j = 0; j < G.nz - 1; j++) for (let i = 0; i < G.nx - 1; i++) {
      const X = G.x0 + i * FC, Z = G.z0 + j * FC, inn = (x, z) => inPolyXZ(J.x, J.z, J.n, x, z);
      if (!(inn(X + FC / 2, Z + FC / 2) || inn(X, Z) || inn(X + FC, Z) || inn(X, Z + FC) || inn(X + FC, Z + FC))) continue;
      const a = j * G.nx + i, b = a + 1, c = a + G.nx, d = c + 1; fillIdx.set([a, c, b, b, c, d], n); n += 6;
    }
    fillMark.fill(0); fillN = 0;
    for (let q = 0; q < n; q++) { const k = fillIdx[q]; if (!fillMark[k]) { fillMark[k] = 1; fillUse[fillN++] = k; } }
    fillGeo.index.needsUpdate = true; fillGeo.setDrawRange(0, n); fillDrape();
  }
  function inPolyXZ(X, Z, n, x, z) { let c = false; for (let i = 0, j = n - 1; i < n; j = i++) if ((Z[i] > z) !== (Z[j] > z) && x < (X[j] - X[i]) * (z - Z[i]) / (Z[j] - Z[i]) + X[i]) c = !c; return c; }
  function rimBuild() {   // rim points along the zone's edges (0.5 m apart), each with the floor point 0.5 m inside it
    const J = dig.job; rimN = 0;
    for (let q = 0; q < J.n; q++) {
      const ax = J.x[q], az = J.z[q], bx = J.x[(q + 1) % J.n], bz = J.z[(q + 1) % J.n];
      const n = Math.max(1, Math.min(40, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5)));
      for (let k = 0; k < n && rimN < ZSEG; k++, rimN++) {
        const x = lerp(ax, bx, k / n), z = lerp(az, bz, k / n), dx = J.cx - x, dz = J.cz - z, d = Math.hypot(dx, dz) || 1, f = Math.min(0.5 / d, 0.35);
        rim[rimN * 3] = x; rim[rimN * 3 + 1] = zY(x, z); rim[rimN * 3 + 2] = z; floorP[rimN * 2] = x + dx * f; floorP[rimN * 2 + 1] = z + dz * f;
      }
    }
  }
  function jobLines() {   // rim (kept), floor line (today's ground), corner drops; no allocation
    let i = 0;
    for (let k = 0; k < rimN; k++) { const a = k * 3, b = ((k + 1) % rimN) * 3; zJob.set(i++, rim[a], rim[a + 1], rim[a + 2], rim[b], rim[b + 1], rim[b + 2], 0, 0, 1); }
    let py = 0;
    for (let k = 0; k <= rimN; k++) {
      const m = k % rimN, x = floorP[m * 2], z = floorP[m * 2 + 1], y = field.ground(x, z) + 0.08;
      if (k) { const p = (k - 1) * 2; zJob.set(i++, floorP[p], py, floorP[p + 1], x, y, z, 0, 0, 0.5); }
      py = y;
    }
    const J = dig.job;
    for (let q = 0, k = 0; q < J.n && k < rimN; q++) {   // a drop line at each corner (the first rim point of each edge)
      while (k < rimN && (Math.abs(rim[k * 3] - J.x[q]) > 1e-4 || Math.abs(rim[k * 3 + 2] - J.z[q]) > 1e-4)) k++;
      if (k >= rimN) break;
      const x = floorP[k * 2], z = floorP[k * 2 + 1]; zJob.set(i++, rim[k * 3], rim[k * 3 + 1], rim[k * 3 + 2], x, field.ground(x, z) + 0.08, z, 0, 0, 0.7);
    }
    zJob.commit(i);
  }
  // a rectangle zone: straight edges at ONE height (rc.top, over the highest ground inside), a post at each corner down to the floor, corner brackets,
  // and the floor's own rectangle (it shows as the cut opens). No draping: four straight lines, whatever the ground does
  const RCK = 0.7;   // m, the bracket's arm (the corner marks of the pit and pad outlines are 1.4 m squares: this is the same mark, opened)
  function rcEdges(set, i, rc, y, k) {
    const { x0, z0, x1, z1 } = rc;
    set.set(i++, x0, y, z0, x1, y, z0, 0, 0, k); set.set(i++, x1, y, z0, x1, y, z1, 0, 0, k); set.set(i++, x1, y, z1, x0, y, z1, 0, 0, k); set.set(i++, x0, y, z1, x0, y, z0, 0, 0, k);
    return i;
  }
  function rcBrackets(set, i, rc, y, k) {
    const { x0, z0, x1, z1 } = rc;
    for (let q = 0; q < 4; q++) {
      const x = q & 1 ? x1 : x0, z = q & 2 ? z1 : z0, sx = q & 1 ? -RCK : RCK, sz = q & 2 ? -RCK : RCK;
      set.set(i++, x, y, z, x + sx, y, z, 0, 0, k); set.set(i++, x, y, z, x, y, z + sz, 0, 0, k);
    }
    return i;
  }
  function rcPosts(set, i, rc, y0, y1, k, onGround) {
    for (let q = 0; q < 4; q++) { const x = q & 1 ? rc.x1 : rc.x0, z = q & 2 ? rc.z1 : rc.z0; set.set(i++, x, onGround ? field.ground(x, z) + 0.05 : y0, z, x, y1, z, 0, 0, k); }
    return i;
  }
  function rcDrawLines(rc) {   // the rectangle being sized (or hovered): edges and brackets, posts from the ground
    let i = rcEdges(zDraw, 0, rc, rc.top, rc.prev ? 0.5 : 1); i = rcBrackets(zDraw, i, rc, rc.top, rc.prev ? 0.9 : 1.6);
    if (!rc.prev) i = rcPosts(zDraw, i, rc, 0, rc.top, 0.7, true);
    zDraw.commit(i);
  }
  function rcJobLines(rc) {   // the closed rectangle: the rim (kept) over the cut, the floor's rectangle, a post at each corner from rim to floor
    let i = rcEdges(zJob, 0, rc, rc.top, 1); i = rcBrackets(zJob, i, rc, rc.top, 1.6); i = rcPosts(zJob, i, rc, rc.floor + 0.02, rc.top, 0.7, false);
    i = rcEdges(zJob, i, rc, rc.floor + 0.04, 0.6); zJob.commit(i);
  }
  function zoneFrame(dt, wD, wP, wE) {
    const D = dig.draw, J = dig.job;
    if (D.ver !== zDrawVer) {   // the zone being drawn: its edges and the live edge to the cursor (or to the first corner when it snaps)
      zDrawVer = D.ver;
      if (D.rc.on) rcDrawLines(D.rc);   // a rectangle (drag, or the hover's default one)
      else {
        let i = 0;
        for (let q = 0; q + 1 < D.n; q++) i = zSeg(zDraw, i, D.x[q], D.z[q], D.x[q + 1], D.z[q + 1], 1);
        if (D.n && (D.hov || D.snap)) i = zSeg(zDraw, i, D.x[D.n - 1], D.z[D.n - 1], D.snap ? D.x[0] : D.hx, D.snap ? D.z[0] : D.hz, D.snap ? 1 : 0.5);
        zDraw.commit(i);
      }
    }
    if (J.ver !== zJobVer) {   // a zone just closed: its rim on today's ground, its fill, a brief flash
      zJobVer = J.ver;
      if (J.on && !J.done && J.n > 2) { if (J.rc.on) rcJobLines(J.rc); else { rimBuild(); jobLines(); } fillBuild(); zFlash = 1; }
    }
    zA += ((J.on ? 1 : 0) - zA) * (1 - Math.exp(-dt * (J.on ? 6 : 1.5)));
    zFlash = Math.max(0, zFlash - dt * 1.6);
    if (J.on && !J.done) { fillT += dt; if (fillT > 0.2) { fillT = 0; fillDrape(); if (!J.rc.on) jobLines(); } }   // 5 Hz: the cut sinks smoothly enough
    const view = Math.max(wD, wE * 0.5), dim = J.done ? 0.6 : 1;
    zJob.mesh.visible = zA * view > 0.004; zJob.mat.uniforms.uOpacity.value = Math.min(1, zA * view * dim + zFlash * 0.5);
    fillM.visible = zJob.mesh.visible; fillMat.opacity = zA * view * (0.11 * dim + zFlash * 0.25);
    zDraw.mesh.visible = (D.n > 0 || D.rc.on) && wD > 0.004; zDraw.mat.uniforms.uOpacity.value = wD;
  }

  // ------------------------------------------------------------------ camera: three staged shots and flights between them
  // pose: look target (tx, ty, tz), yaw, pitch, dist, fov, sy = NDC y the target sits at (lens shift); plus the look of the
  // ground for that shot (fog, site fade, dot thinning, sizes, motes, sky). Flights blend every field.
  const LOOK = ['fogD', 'siteR', 'siteW', 'minS', 'sizeK', 'near', 'moteA', 'skyA', 'moteW', 'maxPx'];
  const pose = () => ({ tx: 0, ty: 0, tz: 0, yaw: 0, pitch: 0, dist: 50, fov: 30, sy: 0, fogD: 140, siteR: 1e4, siteW: 1, minS: 4, sizeK: 0.3, near: 2, moteA: 1, skyA: 1, moteW: 40, maxPx: 7 });
  const SHOT = {
    0: { pitch: 52 * DEG, fov: 22, fogD: 1e5, siteR: 110, siteW: 30, minS: 6, sizeK: 0.6, near: 0, moteA: 0, skyA: 0.1, moteW: 80, maxPx: 5 },   // Planning (the sequence's own camera, see planShots)
    1: { pitch: 33 * DEG, fov: 40, fogD: 170, siteR: 1e4, siteW: 1, minS: 3.6, sizeK: 0.3, near: 2.2, moteA: 1, skyA: 1, moteW: 44, maxPx: 6 },
    2: { pitch: 39 * DEG, fov: 30, fogD: 290, siteR: 1e4, siteW: 1, minS: 4.2, sizeK: 0.42, near: 0, moteA: 0.55, skyA: 0.85, moteW: 120, maxPx: 3.6 },
  };
  const SAFE = { top: 0.2, bottom: 0.3, left: 0, ...(safe || {}) };   // left: the share of the width the Orchestration panel covers (Gantt)
  // Planning's own band (fractions of the host height from the top / bottom): under the heading when it overlays the stage (SAFE.heading > 0, from home3d), above the
  // controls panel (SAFE.reserve) above the cards' own top (SAFE.cards, not the CSS inset). Otherwise the ordinary insets. yT / yB are the same band in NDC y.
  const PL = { over: false, top: 0, bottom: 0, yT: 0, yB: 0 };
  function setPL() { const h = +SAFE.heading || 0; PL.over = h > 0; PL.top = PL.over ? h : SAFE.top; PL.bottom = (PL.over && +SAFE.cards > 0 ? SAFE.cards : SAFE.bottom) + (PL.over ? (+SAFE.reserve || 0) : 0); PL.yT = 1 - 2 * PL.top; PL.yB = 2 * PL.bottom - 1; }
  setPL();
  const TUNE = { execYaw: 1.5, execK: 1.0, asgYaw: 0.75, digYaw: 0.95, digAhead: 6.6, digK: 1.5,
    // phones (PH): own shots for a ~390 x 400 box. dig: tighter lens and air, the camera follows the bucket by `follow` (0 home, 1 on the tip);
    // exec: a slow pan between the excavator + dozer and the dozer + roller (hold `hold` s at each end, `move` s between), `execK` air on both
    ph: { digFov: 34, digPitch: 31 * DEG, digK: 0.9, follow: 0.4, execFov: 26, execYaw: 0.95, execK: 1.0, armEnd: 0.45, brStart: 0.4, hold: 7, move: 5 } };
  const keyExec = [], keyDig = [];
  // exec frames the machines at work
  const excM = [0, 1, 2, 3, 4, 5].map(k => [SITE.E.x + Math.cos(k * 1.047) * 7, SITE.E.z + Math.sin(k * 1.047) * 7]);
  // the excavator (its swing, not the whole pit), a truck on the tip head and its pile, the dozer's zone, the compactor's zone
  const tipM = [-10, -5, 0, 3].map(d => [SITE.tip.x + Math.cos(SITE.tip.y) * -d, SITE.tip.z - Math.sin(SITE.tip.y) * -d]);
  for (const [x, z] of [...excM, ...tipM, [SITE.tipPile.x, SITE.tipPile.z], ...ZONES[1], ...ZONES[2]]) keyExec.push(new THREE.Vector3(x, hD(x, z), z), new THREE.Vector3(x, hD(x, z) + 4, z));
  keyExec.push(new THREE.Vector3(SITE.E.x, hD(SITE.E.x, SITE.E.z) + 10, SITE.E.z));   // the excavator's boom stands up to ~9.5 m
  const mid = K => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const v of K) { x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); } return { x: (x0 + x1) / 2, z: (z0 + z1) / 2 }; };
  const execC = mid(keyExec);
  { const E = SITE.E;
    for (let a = 0; a < 12; a++) { const s = a / 12 * Math.PI * 2; keyDig.push(new THREE.Vector3(E.x + Math.cos(s) * 3.6, hF(E.x, E.z) + (a % 2 ? 5.2 : 0), E.z + Math.sin(s) * 3.6)); }
    for (const sw of [-0.5, 0, 0.5]) for (const r of [5, 11]) { const x = E.x + Math.cos(E.yaw + sw) * r, z = E.z - Math.sin(E.yaw + sw) * r; keyDig.push(new THREE.Vector3(x, hD(x, z), z)); }
  }
  const fitCam = new THREE.PerspectiveCamera(30, 1, 0.5, 4000), fv = new THREE.Vector3();
  function aim(cam, c) {
    const asp = cw / ch;
    cam.fov = c.fov; cam.aspect = asp;
    const cp = Math.cos(c.pitch);
    cam.position.set(c.tx + c.dist * cp * Math.sin(c.yaw), c.ty + c.dist * Math.sin(c.pitch), c.tz + c.dist * cp * Math.cos(c.yaw));
    cam.near = Math.max(0.3, c.dist * 0.02); cam.far = c.dist * 4 + 1200;
    cam.up.set(0, 1, 0); if (c.pitch > 1.5) cam.up.set(-Math.sin(c.yaw), 0, -Math.cos(c.yaw));
    cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[9] = -c.sy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    cam.lookAt(c.tx, c.ty, c.tz); cam.updateMatrixWorld();
  }
  // distance that keeps the key points inside the safe band (x within 92% of the width)
  function fit(c, pts, band, xl = 0.92) {
    const yT = band ? band[0] : 1 - 2 * SAFE.top, yB = band ? band[1] : 2 * SAFE.bottom - 1; c.sy = (yT + yB) / 2;
    for (let it = 0; it < 7; it++) {
      aim(fitCam, c); let k = 0.2;
      for (const p of pts) {
        fv.copy(p).project(fitCam); if (fv.z > 1) { k = Math.max(k, 2); continue; }
        k = Math.max(k, Math.abs(fv.x) / xl, fv.y > c.sy ? (fv.y - c.sy) / (yT - c.sy) : (c.sy - fv.y) / (c.sy - yB));
      }
      c.dist *= Math.pow(k, 0.85);
    }
    return c;
  }
  // phones: after the fit, slide the picture (lens shift) so the key points' vertical middle sits at the middle of the safe band (a wide subject
  // in a near square box would otherwise ride high and leave the lower half empty)
  function recentre(c, pts, band) {
    const yT = band ? band[0] : 1 - 2 * SAFE.top, yB = band ? band[1] : 2 * SAFE.bottom - 1; aim(fitCam, c); let lo = 1e9, hi = -1e9;
    for (const p of pts) { fv.copy(p).project(fitCam); if (fv.z < 1) { lo = Math.min(lo, fv.y); hi = Math.max(hi, fv.y); } }
    if (hi > lo) c.sy += (yT + yB) / 2 - (lo + hi) / 2;
    return c;
  }
  const base = { 0: null, 1: null, 2: null };
  let planA = null;
  const PLAN_PITCH = 0.4;
  // key points of the plan shots: the site boundary corners flat (A), and a grid over it at the displayed heights with the machines' reach on top (B)
  const planKeyA = [], planKeyB = [];
  { const x0 = PLAN.bx - PLAN.bhx, x1 = PLAN.bx + PLAN.bhx, z0 = PLAN.bz - PLAN.bhz, z1 = PLAN.bz + PLAN.bhz;
    for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) planKeyA.push(new THREE.Vector3(x, PLAN.yref, z));
    for (let j = 0; j <= 6; j++) for (let i = 0; i <= 8; i++) {
      const x = x0 + (x1 - x0) * i / 8, z = z0 + (z1 - z0) * j / 6;
      planKeyB.push(new THREE.Vector3(x, PLAN.yref + (hF(x, z) - PLAN.yref) * PLAN.K, z));
    }
  }
  // planFit: one camera for the whole sequence. The aim (the site's middle) and the lens shift are fixed, so the site's centre never moves on screen; only the distance is
  // solved each frame, from a fixed start in a fixed number of steps (a pure function of t), so the picture just fills the band: the drawing at its biggest straight down,
  // then the same site as it tilts and rises. Key points: a grid and the rim at the heights shown now, the machines' reach on top once they are in.
  const PLKn = [], PLKh = [];
  { const x0 = PLAN.bx - PLAN.bhx, z0 = PLAN.bz - PLAN.bhz, gx = 16, gz = 12;
    for (let j = 0; j <= gz; j++) for (let i = 0; i <= gx; i++) if (i === 0 || j === 0 || i === gx || j === gz || (i % 2 === 0 && j % 2 === 0)) { const x = x0 + 2 * PLAN.bhx * i / gx, z = z0 + 2 * PLAN.bhz * j / gz; PLKn.push(x, z); PLKh.push(hF(x, z) - PLAN.yref); }
    for (let i = 0; i < 4 * 16; i++) { const e = i >> 4, f = (i & 15) / 16, x = e === 0 ? x0 + 2 * PLAN.bhx * f : e === 2 ? x0 + 2 * PLAN.bhx * (1 - f) : e === 1 ? x0 + 2 * PLAN.bhx : x0, z = e === 1 ? z0 + 2 * PLAN.bhz * f : e === 3 ? z0 + 2 * PLAN.bhz * (1 - f) : e === 0 ? z0 : z0 + 2 * PLAN.bhz; PLKn.push(x, z); PLKh.push(hF(x, z) - PLAN.yref); } }
  // the machines stand on the displayed ground and stand up from it: over each work front, the extra height of the excavator's boom (14), the trucks (6), the dozers (7), the roller (4)
  const PLKm = []; { const g = (x0, x1, z0, z1, nx, nz, h) => { for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) PLKm.push(x0 + (x1 - x0) * i / (nx - 1), z0 + (z1 - z0) * j / (nz - 1), h); };
    g(-10, 8, -12, 4, 4, 3, 14); g(-12, 8, -30, -13, 4, 3, 14); g(-28, 14, -4, 12, 6, 3, 6); g(-16, 26, -37, -23, 6, 3, 6); g(-30, -23, -22, -6, 2, 3, 7); g(33, 40, 0, 16, 2, 3, 7); g(43, 47, -10, 6, 2, 3, 4); }
  function planKeys(o, gain, mach, sy, yT, yB, xl) {   // one scan: the distance factor that would bring every key point inside the limits
    aim(fitCam, o); let k = 0.2;
    const one = (x, y, z) => { fv.set(x, y, z).project(fitCam); if (fv.z > 1) { k = Math.max(k, 2); return; } k = Math.max(k, Math.abs(fv.x) / xl, fv.y > sy ? (fv.y - sy) / (yT - sy) : (sy - fv.y) / (sy - yB)); };
    for (let i = 0; i < PLKh.length; i++) one(PLKn[i * 2], PLAN.yref + PLKh[i] * gain, PLKn[i * 2 + 1]);
    if (mach > 0.01) for (let i = 0; i < PLKm.length; i += 3) { const x = PLKm[i], z = PLKm[i + 1]; one(x, PLAN.yref + (hF(x, z) - PLAN.yref) * gain + PLKm[i + 2] * mach, z); }
    return k;
  }
  const sheetK = v => { const u = Math.min(1, v * 2); return u * u * (3 - 2 * u); };
  // the drawing (step 0) may run behind the glass at the bottom: down to 40 px behind the top edge of the cards (overlay layout only). During the tilt (e: 0 to 1, the same eased
  // number as the pitch) the bottom limit and the lens shift ease back to the normal band, so from the end of step 1 on everything is clear of the controls and the cards.
  const planBandX = () => (PL.over && +SAFE.cards > 0 ? 2 * (SAFE.cards - 40 / ch) - 1 : PL.yB);
  function planFit(o, gain, sheet, mach, e) {
    e = Math.max(0, Math.min(1, (e - 0.3) / 0.7)); e = e * e * (3 - 2 * e);   // the band eases back in the second part of the tilt (so the width only grows)
    const yTb = PL.over ? PL.yT : 1 - 2 * SAFE.top, yBn = PL.over ? PL.yB : 2 * SAFE.bottom - 1, yBb = yBn + (planBandX() - yBn) * (PL.over ? 1 - e : 0), asp = cw / ch, pm = 2 * (PH ? 14 : 28) * sheet;
    if (PL.over && e < 1) o.sy = (yTb + planBandX()) / 2 + (base[0].sy - (yTb + planBandX()) / 2) * e;   // the drawing's centre is its band's centre; it glides to the finished shot's   // the sheet's margin while it shows
    const yT = yTb - (pm + 12) / ch, yB = yBb + (pm + 12) / ch, xl = (PL.over ? (PH ? 0.92 : 0.98) : asp >= 1.2 ? 0.72 : 0.92) - (pm + 12) / cw;
    o.dist = 300;
    for (let it = 0; it < 8; it++) o.dist *= Math.pow(planKeys(o, gain, mach, o.sy, yT, yB, xl), 0.9);
    return o;
  }
  let base2B = null, panT = 0, lastExec = false;
  const ASG_PAN = false;   // Orchestration on phones: one wide shot of the whole line-up, no pan, so every assign is in view when it lands
  function refit() {
    const asp = cw / ch;
    // plan: A the drawing (straight down, north up on wide hosts, turned a quarter on tall ones so the long axis runs down the screen), B the 3D shot (pitch and lens).
    // The aim is the site's middle for the whole sequence; B.sy is the lens shift that centres the finished picture in the band. planFit solves the distance per frame.
    { const yaw = asp < 0.95 ? -Math.PI / 2 : 0;
      planA = { pitch: Math.PI / 2, fov: 14, yaw };
      const c = Object.assign(pose(), SHOT[0], { tx: PLAN.bx, ty: PLAN.yref, tz: PLAN.bz, yaw, pitch: PLAN_PITCH, fov: 22, dist: 300 });
      const yTb = PL.over ? PL.yT : 1 - 2 * SAFE.top, yBb = PL.over ? PL.yB : 2 * SAFE.bottom - 1; c.sy = (yTb + yBb) / 2;
      planFit(c, PLAN.K, 0, 1, 1); aim(fitCam, c);   // the finished shot: fitted at the band's middle, then slid so its own middle is the band's middle
      let lo = 1e9, hi = -1e9; for (let i = 0; i < PLKh.length; i++) { fv.set(PLKn[i * 2], PLAN.yref + PLKh[i] * PLAN.K, PLKn[i * 2 + 1]).project(fitCam); lo = Math.min(lo, fv.y); hi = Math.max(hi, fv.y); }
      for (let i = 0; i < PLKm.length; i += 3) { const x = PLKm[i], z = PLKm[i + 1]; fv.set(x, PLAN.yref + (hF(x, z) - PLAN.yref) * PLAN.K + PLKm[i + 2], z).project(fitCam); hi = Math.max(hi, fv.y); }
      c.sy += (yTb + yBb) / 2 - (lo + hi) / 2;
      base[0] = c; }
    let best = null;
    // exec: across the line the jobs lie on (dig -> tip -> pad), so all of them spread out.
    // Tall hosts look along that diagonal instead, so it runs up the screen.
    best = null;
    for (const yaw of asp < 0.95 ? [TUNE.execYaw - 1.2, TUNE.execYaw] : [TUNE.execYaw]) { const c = fit(Object.assign(pose(), SHOT[2], { tx: execC.x, ty: 0, tz: execC.z, yaw, dist: 150 }), keyExec); if (!best || c.dist < best.dist * 0.97) best = c; }
    base[2] = best; base[2].dist *= asp < 0.95 ? 1.15 : TUNE.execK;
    const E = SITE.E, fwd = E.yaw, tx = E.x + Math.cos(fwd) * TUNE.digAhead, tz = E.z - Math.sin(fwd) * TUNE.digAhead;
    // behind the cab and well off its right side, so the boom works in profile over the pit (camera yaw: +z looks down -z;
    // the machine faces (cos yaw, -sin yaw))
    const camYaw = Math.atan2(-Math.cos(fwd), Math.sin(fwd)) + TUNE.digYaw;
    const c1 = Object.assign(pose(), SHOT[1], { tx, ty: hF(tx, tz) + 0.6, tz, yaw: camYaw, dist: 18 });
    if (asp < 0.95) { c1.fov = 50; c1.pitch = 30 * DEG; }
    base[1] = fit(c1, keyDig); base[1].dist *= TUNE.digK;   // a little air around the machine: a drone feed, not a portrait
    if (PH) {
      const T = TUNE.ph, c = Object.assign(pose(), SHOT[1], { tx, ty: hF(tx, tz) + 0.6, tz, yaw: camYaw, dist: 18, fov: T.digFov, pitch: T.digPitch });
      base[1] = fit(c, keyDig); base[1].dist *= T.digK; recentre(base[1], keyDig);
      // exec: two framed shots, A the excavator + pile + dozer, B the dozer + roller, the pan blends them (target(), mode 2)
      const mk = pts => { const K = []; for (const [x, z] of pts) K.push(new THREE.Vector3(x, hD(x, z), z), new THREE.Vector3(x, hD(x, z) + 4, z)); const m = mid(K);
        const e = fit(Object.assign(pose(), SHOT[2], { tx: m.x, ty: 0, tz: m.z, yaw: T.execYaw, dist: 80, fov: T.execFov }), K); e.dist *= T.execK; return recentre(e, K); };
      const K = SITE.push, line = (t0, t1) => [0, 1, 2, 3].map(i => { const t = t0 + (t1 - t0) * i / 3; return [K.bx + (K.tx - K.bx) * t, K.bz + (K.tz - K.bz) * t]; });   // points along the dozer's push line
      base[2] = mk([...excM, ...tipM, [SITE.tipPile.x, SITE.tipPile.z], ...line(0, T.armEnd)]);   // the excavator, a truck tipping, the dozer on the pile
      base2B = mk([...line(T.brStart, 1), ...ZONES[2]]);
    }
    refitAssign();
  }

  // Orchestration's shot (sol-assign.js): the work envelope of the five machines fitted into the band the Gantt panel leaves free (SAFE.left of the
  // width is covered), between the heading and the tab cards. Like fit(), plus a sideways slide of the target (along the camera's right) that centres
  // the points' x range in that band. Phones: two framed shots (cut end, fill end) that the pan blends, no panel.
  let asgKeys = null;
  function fitShot(c, pts, left) {
    const yT = 1 - 2 * Math.max(SAFE.top, +SAFE.heading || 0), yB = 2 * SAFE.bottom - 1, xL = -1 + 2 * left + 0.03, xR = 0.92; c.sy = (yT + yB) / 2;   // the heading rule: nothing of the subject behind the heading
    for (let it = 0; it < 12; it++) {
      aim(fitCam, c); let k = 0.2, x0 = 1e9, x1 = -1e9;
      for (const p of pts) {
        fv.copy(p).project(fitCam); if (fv.z > 1) { k = Math.max(k, 2); continue; }
        x0 = Math.min(x0, fv.x); x1 = Math.max(x1, fv.x);
        k = Math.max(k, fv.y > c.sy ? (fv.y - c.sy) / (yT - c.sy) : (c.sy - fv.y) / (c.sy - yB));
      }
      k = Math.max(k, (x1 - x0) / (xR - xL));
      c.dist *= Math.pow(k, 0.85);
      const hw = Math.tan(c.fov * DEG / 2) * (cw / ch) * c.dist, dx = (xL + xR) / 2 - (x0 + x1) / 2;
      c.tx -= Math.cos(c.yaw) * dx * hw * 0.8; c.tz += Math.sin(c.yaw) * dx * hw * 0.8;
    }
    return c;
  }
  function refitAssign() {
    if (!asgKeys) asgKeys = { all: assign.envelope(THREE.Vector3, 'all'), cut: assign.envelope(THREE.Vector3, 'cut'), fill: assign.envelope(THREE.Vector3, 'fill') };
    const asp = cw / ch, mean = K => { let x = 0, z = 0; for (const v of K) { x += v.x; z += v.z; } return { x: x / K.length, z: z / K.length }; };
    let best = null;
    const tall = asp < 0.95 || PH;   // tall hosts and phones: one wide shot, looking along the line-up so it runs up the screen when that is bigger
    for (const yaw of tall ? [TUNE.asgYaw - 1.4, TUNE.asgYaw] : [TUNE.asgYaw]) {
      const m = mean(asgKeys.all), c = fitShot(Object.assign(pose(), SHOT[2], { tx: m.x, ty: 0, tz: m.z, yaw, dist: 150 }), asgKeys.all, tall ? 0 : SAFE.left);
      if (!best || c.dist < best.dist * 0.97) best = c;
    }
    base[2] = best;
  }

  // live target pose for a mode (the dig shot breathes, drifts with the swing, and follows the machine when it drives)
  const live = { 0: pose(), 1: pose(), 2: pose() };
  let follow = 0;
  const foc = { x: 0, z: 0, ok: false }, focW = { x: 0, z: 0 }, sv = [0, 1, 2, 3].map(() => new THREE.Vector3());
  let zoom = 1;
  // where the chase cam looks: ahead of the cab at home (the base shot); with a visitor driving, between the machine and
  // the spot it is working, so both stay in frame
  function focusGoal(out) {
    const B = dig.body, O = dig.op;
    if (dig.user && O.on) { let dx = O.x - B.x, dz = O.z - B.z; const d = Math.hypot(dx, dz), k = d > 0.01 ? Math.min(d * 0.6, TUNE.digAhead) / d : 0; out.x = B.x + dx * k; out.z = B.z + dz * k; return out; }
    if (dig.user) return out;   // idle under a visitor: stay put
    out.x = B.x + Math.cos(SITE.E.yaw) * TUNE.digAhead; out.z = B.z - Math.sin(SITE.E.yaw) * TUNE.digAhead;
    if (PH) { const f = TUNE.ph.follow; out.x += (dig.tip.x - out.x) * f; out.z += (dig.tip.z - out.z) * f; }   // phones: the shot is tight, so it leans toward the bucket (the foc smoothing below keeps it slow)
    return out;
  }
  function target(m, dt) {
    if (m === 0) { const q = plan.st; return planFit(planCam(q, planA, base[0], live[0]), Math.max(q.gain, PLAN.K * q.cam), sheetK(q.sheet), Math.min(1, q.mach * 6), q.cam); }   // Planning: the sequence's own camera (drawing -> 3D plan shot -> slow orbit)
    const o = Object.assign(live[m], base[m]);
    if (m === 1) {
      const T = dig.telemetry(tel);
      if (!foc.ok) { focW.x = o.tx; focW.z = o.tz; focusGoal(focW); foc.x = focW.x; foc.z = focW.z; foc.ok = true; }
      focusGoal(focW); const kf = 1 - Math.exp(-dt * 1.1); foc.x += (focW.x - foc.x) * kf; foc.z += (focW.z - foc.z) * kf;
      const bx = o.tx, bz = o.tz; o.tx = foc.x; o.tz = foc.z; o.ty += (hF(foc.x, foc.z) - hF(bx, bz)) * 0.6;
      // soft fit: the boom elbow, the teeth, the cab top and the click marker stay inside the safe band; the shot eases out
      // when one would leave it and back in when there is room again (measured on last frame's camera)
      if (!fl && mode === 1) {
        const yT = 1 - 2 * SAFE.top - 0.03, yB = 2 * SAFE.bottom - 1 + 0.03; let ex = -1;
        exc.stick.getWorldPosition(sv[0]); sv[1].copy(dig.tip); sv[2].set(dig.body.x, field.ground(dig.body.x, dig.body.z) + 4.6, dig.body.z);
        const M = dig.marks[0]; sv[3].set(M.x, field.ground(M.x, M.z), M.z); const nP = M.on && M.out < M.t0 ? 4 : 3;
        for (let q = 0; q < nP; q++) { fv.copy(sv[q]).project(camera); if (fv.z < 1) ex = Math.max(ex, fv.y - yT, yB - fv.y, Math.abs(fv.x) - 0.94); }
        const zg = ex > 0 ? Math.min(1.5, zoom * (1 + ex * 0.8)) : ex < -0.12 ? 1 : zoom;
        zoom += (zg - zoom) * (1 - Math.exp(-dt * (zg > zoom ? 2.5 : 0.6)));
      }
      o.dist *= zoom;
      const fg = dig.user || dig.drawing ? 0 : Math.max(-0.25, Math.min(0.25, T.swing * DEG * 0.22));   // a gentle drift with the autopilot's swing (held still while a zone is drawn)
      follow += (fg - follow) * (1 - Math.exp(-dt * 0.7));
      o.yaw += follow;
      o.yaw += Math.sin(clockT * 0.71) * 0.006 + Math.sin(clockT * 1.93 + 1) * 0.003;   // a little handheld life
      o.pitch += Math.sin(clockT * 1.13 + 2) * 0.004 + Math.sin(clockT * 2.7) * 0.0015;
      o.ty += Math.sin(clockT * 0.9) * 0.05;
    } else if (m === 2 && PH && ASG_PAN) {
      // (legacy fleet view, not used by Orchestration now) phones: pan A -> B -> A, eased, holding at each end (the three machines do not read together in a 390 px wide box)
      const T = TUNE.ph, per = 2 * (T.hold + T.move), u = panT % per; let p = 0;
      if (u >= T.hold && u < T.hold + T.move) p = (u - T.hold) / T.move; else if (u >= T.hold + T.move && u < 2 * T.hold + T.move) p = 1; else if (u >= 2 * T.hold + T.move) p = 1 - (u - 2 * T.hold - T.move) / T.move;
      p = p * p * (3 - 2 * p); const B = base2B;
      o.tx = lerp(o.tx, B.tx, p); o.ty = lerp(o.ty, B.ty, p); o.tz = lerp(o.tz, B.tz, p); o.dist = Math.exp(lerp(Math.log(o.dist), Math.log(B.dist), p)); o.yaw += Math.sin(clockT * 0.05) * 0.03;
    } else if (m === 2) {
      o.yaw += Math.sin(clockT * 0.05) * 0.06;   // a slow drift so the wide shot never sits dead
    } else {
      o.yaw += Math.sin(clockT * 0.04) * 0.012;
    }
    return o;
  }
  const cam = pose(), from = pose();
  let camOv = null;
  let mode = 1, fl = null;   // fl: { t0, to, far } while flying
  const wFrom = new THREE.Vector3(0, 1, 0), wTo = new THREE.Vector3(0, 1, 0), wG = new THREE.Vector3(0, 1, 0);
  const modeVec = (m, v) => v.set(m === 0 ? 1 : 0, m === 1 ? 1 : 0, m === 2 ? 1 : 0);
  function blendPose(o, a, b, k, arc) {
    o.tx = lerp(a.tx, b.tx, k); o.ty = lerp(a.ty, b.ty, k); o.tz = lerp(a.tz, b.tz, k);
    o.yaw = a.yaw + wrap(b.yaw - a.yaw) * k; o.pitch = lerp(a.pitch, b.pitch, k);
    o.dist = Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), k)) * (1 + arc * Math.sin(Math.PI * k));
    o.fov = lerp(a.fov, b.fov, k); o.sy = lerp(a.sy, b.sy, k);
    for (const n of LOOK) o[n] = n === 'siteR' || n === 'fogD' ? Math.exp(lerp(Math.log(a[n]), Math.log(b[n]), k)) : lerp(a[n], b[n], k);
    return o;
  }

  // ------------------------------------------------------------------ per frame
  const tel = { swing: 0, reach: 0, grade: 0, load: 0, auto: true, ground: 0 };
  const v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), pin = new THREE.Vector3(), bend = new THREE.Vector3();
  let scanT = 3, wasFrozen = false, planOn = false, hintA = 0, hintP = -1, viewT = 0, viewOK = true;
  const HINT_PULSE = 1.2, HINT_PULSES = 2;   // the first hint breathes twice (1.2 s each), then holds steady
  const tipXY = [0, 0], tipXY2 = [0, 0], ANCH = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], PHS = [0, 0, 0];
  const LAB = [tagWords.dig, tagWords.haul, tagWords.grade], TCOL = [pal.cut, pal.accent, pal.fill];
  const MRK = 28, GHOST = 18;   // points per marker ring, per ghost path
  const hudState = { wDig: 0, wPlan: 0, wExec: 0, tip: [0, 0], tipOn: false, tel, safeTop: 0.2, safeBottom: 0.3, hint: 0, hintText: words.hint, t: 0, tags: [{}, {}, {}], zones: [{}, {}],
    // click markers (ring on the ground, projected) and the ghost path while it drives; mbox: machine screen boxes (tags avoid them)
    marks: [0, 1].map(() => ({ a: 0, kind: 'dig', queued: false, pop: 1, n: 0, pts: new Float32Array(MRK * 2), c: [0, 0] })),
    ghost: { a: 0, n: 0, pts: new Float32Array(GHOST * 2), foot: new Float32Array(8), footOn: false },
    mbox: [new Float32Array(4), new Float32Array(4), new Float32Array(4)],
    // the zone being drawn (corners on screen, snap, cursor) and the closed zone's tag (what it has dug)
    zone: { n: 0, pts: new Float32Array(dig.MAXV * 2), ok: new Uint8Array(dig.MAXV), snap: false, hov: false, h: [0, 0], pulse: 0, dim: '', dp: [0, 0] },
    zoneTag: { a: 0, p: [0, 0], label: words.zone, value: '', dim: '', k: 0 }, hintSub: '', hintPulse: 0, plan: { sheet: 0, rect: [0, 0, 1, 1], labels: [], title: words.planSheet.toUpperCase(), sub: words.planSub, target: { a: 0, p: [0, 0], label: words.planTarget.toUpperCase() }, zones: null }, hov: { a: 0, p: [0, 0], ok: true, soft: false, r: 12 },
    cur: { a: 0, ok: false, p: [0, 0], pa: 99 } };   // the intro's cursor sprite (screen point, alpha, seconds since a press)
  const MRK_R = 1.6, pp = [0, 0], EXC_BOX = { hx: 3, hz: 3, off: 0 };
  // project the click markers and the ghost path (no allocation: straight into the preallocated arrays)
  function digMarks(dt) {
    for (let j = 0; j < 2; j++) {
      const M = dig.marks[j], H = hudState.marks[j];
      const fade = M.out > M.t0 ? clamp01(1 - (clockT - M.out) / 0.6) : 1;
      H.a = M.on ? fade : 0; H.kind = M.kind; H.queued = j === 1; H.pop = 1 + 0.6 * Math.exp(-(clockT - M.t0) * 9); H.n = 0;
      if (H.a < 0.01) continue;
      const R = MRK_R * H.pop * (H.queued ? 0.8 : 1);
      for (let q = 0; q < MRK; q++) {
        const a = q / MRK * Math.PI * 2, x = M.x + Math.cos(a) * R, z = M.z + Math.sin(a) * R;
        if (!project(x, field.ground(x, z) + 0.08, z, pp)) { H.n = 0; break; }
        H.pts[q * 2] = pp[0]; H.pts[q * 2 + 1] = pp[1]; H.n = q + 1;
      }
      if (project(M.x, field.ground(M.x, M.z) + 0.08, M.z, pp)) { H.c[0] = pp[0]; H.c[1] = pp[1]; } else H.n = 0;
    }
    const G = hudState.ghost, D = dig.drv, B = dig.body;
    G.a += ((dig.driving && dig.user ? 1 : 0) - G.a) * (1 - Math.exp(-dt * 6)); G.n = 0; G.footOn = false;
    if (G.a < 0.01) return;
    for (let q = 0; q < GHOST; q++) {
      const f = q / (GHOST - 1), x = lerp(B.x, D.x, f), z = lerp(B.z, D.z, f);
      if (!project(x, field.ground(x, z) + 0.1, z, pp)) break;
      G.pts[q * 2] = pp[0]; G.pts[q * 2 + 1] = pp[1]; G.n = q + 1;
    }
    // where it will stop: its footprint, facing the way it travels
    const yaw = Math.atan2(-(D.z - D.z0), D.x - D.x0) + (D.rev ? Math.PI : 0), c = Math.cos(yaw), s = Math.sin(yaw), F = SITE.FOOT.dig;
    G.footOn = true;
    for (let q = 0; q < 4; q++) {
      const lx = CORN[q * 2] * F.hx, lz = CORN[q * 2 + 1] * F.hz, x = D.x + lx * c + lz * s, z = D.z - lx * s + lz * c;
      if (!project(x, field.ground(x, z) + 0.1, z, pp)) { G.footOn = false; break; }
      G.foot[q * 2] = pp[0]; G.foot[q * 2 + 1] = pp[1];
    }
  }
  const dimText = R => (R.x1 - R.x0) + ' \u00d7 ' + (R.z1 - R.z0) + ' m';
  // the zone being drawn, on screen: corners, snap ring, cursor (no allocation)
  function zoneHud() {
    const D = dig.draw, Z = hudState.zone, R = D.rc; Z.n = R.on ? 0 : D.n; Z.snap = D.snap; Z.hov = false; Z.dim = '';   // a rectangle has its brackets in the scene: no corner dots
    Z.pulse = !R.on && D.n > 0 && !dig.gesture ? (D.n > 2 ? 2 : 1) : 0;
    if (R.on && !R.prev && project((R.x0 + R.x1) / 2, R.top + 0.3, (R.z0 + R.z1) / 2, Z.dp)) Z.dim = dimText(R);   // width x length, live while dragging   // the first corner is the target: it pulses, hardest once a click there closes the zone
    const C = hudState.cur, I = dig.intro; C.a = I.a; C.pa = I.press > -1 ? clockT - I.press : 99;
    C.ok = I.a > 0.004 || C.pa < 0.6 ? project(I.x, field.ground(I.x, I.z) + 0.1, I.z, C.p) : false;
    for (let i = 0; i < D.n; i++) { Z.ok[i] = project(D.x[i], field.ground(D.x[i], D.z[i]) + 0.1, D.z[i], pp) ? 1 : 0; Z.pts[i * 2] = pp[0]; Z.pts[i * 2 + 1] = pp[1]; }
    if (D.n && D.hov && !D.snap && project(D.hx, field.ground(D.hx, D.hz) + 0.1, D.hz, pp)) { Z.hov = true; Z.h[0] = pp[0]; Z.h[1] = pp[1]; }
  }
  // the closed zone's tag at its centre: label, m3 dug, share done (numbers at 4 Hz)
  let hudAcc = 0, hudHz = 0, hzT = 0, hzN = 0;
  let zTagAcc = 1;
  function zoneTag(dt) {
    const J = dig.job, T = hudState.zoneTag;
    T.a = J.n > 2 ? zA : 0; if (T.a < 0.01) return;
    T.dim = J.rc.on ? dimText(J.rc) : '';
    T.a = project(J.cx, field.ground(J.cx, J.cz) + 0.2, J.cz, T.p) ? T.a : 0;
    zTagAcc += dt; if (zTagAcc > 0.25) { zTagAcc = 0; const st = dig.zoneStats(); T.k = st.k; T.value = st.dug.toFixed(1) + ' m³  ' + Math.round(st.k * 100) + '%'; }
  }
  // screen box of a machine: its footprint at the ground and h m up
  function machineBox(out, x, z, yaw, F, h) {
    const c = Math.cos(yaw), s = Math.sin(yaw), ox = x + c * (F.off || 0), oz = z - s * (F.off || 0);
    out[0] = out[1] = 1e9; out[2] = out[3] = -1e9;
    for (let q = 0; q < 8; q++) {
      const lx = CORN[(q & 3) * 2] * F.hx, lz = CORN[(q & 3) * 2 + 1] * F.hz, px = ox + lx * c + lz * s, pz = oz - lx * s + lz * c;
      if (!project(px, field.ground(px, pz) + (q > 3 ? h : 0), pz, pp)) continue;
      out[0] = Math.min(out[0], pp[0]); out[1] = Math.min(out[1], pp[1]); out[2] = Math.max(out[2], pp[0]); out[3] = Math.max(out[3], pp[1]);
    }
  }
  function growBox(out, q) {
    if (!project(q.x, q.y + 0.6, q.z, pp)) return;
    out[0] = Math.min(out[0], pp[0] - 14); out[1] = Math.min(out[1], pp[1] - 14); out[2] = Math.max(out[2], pp[0] + 14); out[3] = Math.max(out[3], pp[1] + 14);
  }
  let tagAcc = 1;
  const project = (x, y, z, out) => { v3.set(x, y, z).project(camera); out[0] = (v3.x + 1) / 2 * cw; out[1] = (1 - v3.y) / 2 * ch; return v3.z < 1; };
  // ------------------------------------------------------------------ Orchestration (sol-assign.js): five machines, the page's assignments and run, tags and the page's chip target
  const assign = createAssign({ THREE, scene, RES, PRU, TU, field, pal, low: LOW, phone: PH, host, canvas, view: { get w() { return cw; }, get h() { return ch; } }, project, interactive, exc, loader, roller, trucks, haul, dig, setOp: plan.setOp, setBox });
  assign.setNames([tagWords.dig, attr('tag-truck1') ?? 'Truck 01', attr('tag-truck2') ?? 'Truck 02', tagWords.haul, tagWords.grade]);
  // Planning's HUD state (sol-hud.js plan layer): sheet border + title, the target-grade label on a corner of the target pad, the cut and fill labels
  // on the biggest cut and fill (their volumes), all inside the safe band. No allocation: strings change only when a volume does.
  const PLH = hudState.plan, PLZ = hudState.zones;
  for (let j = 0; j < 2; j++) Object.assign(PLZ[j], { a: 0, p: [0, 0], label: (j ? words.fill : words.cut).toUpperCase(), value: '', color: j ? pal.fill : pal.cut });
  PLH.zones = PLZ; PLH.labels = plan.labels;
  let lastCut = -1, lastFill = -1;
  function planHud() {
    const S = plan.st, f = S.fade, V = plan.vol, lo = PL.top * ch + 18, hi = (1 - PL.bottom) * ch - 24;
    PLH.sheet = Math.pow(sheetK(S.sheet), 4) * f;   // (the camera's margin for the sheet follows the same curve, so a sheet that can be seen is always inside the band)
    if (PLH.sheet > 0.01) {   // the sheet: the site's screen box (projected corners) plus a margin; the elevation labels on the index contours
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const bx0 = PLAN.bx - PLAN.bhx, bz0 = PLAN.bz - PLAN.bhz;
      for (let q = 0; q < 4; q++) { const x = bx0 + (q & 1) * 2 * PLAN.bhx, z = bz0 + (q >> 1) * 2 * PLAN.bhz; project(x, plan.dispAt(x, z), z, pp); x0 = Math.min(x0, pp[0]); y0 = Math.min(y0, pp[1]); x1 = Math.max(x1, pp[0]); y1 = Math.max(y1, pp[1]); }
      const m = PH ? 14 : 28, R = PLH.rect; R[0] = Math.max(6, x0 - m); R[1] = Math.max(6, y0 - m); R[2] = Math.min(cw - 6, x1 + m); R[3] = Math.min(ch - 6, y1 + m);
      for (let i = 0; i < PLH.labels.length; i++) { const Lb = PLH.labels[i]; Lb.a = project(Lb.x, plan.dispAt(Lb.x, Lb.z), Lb.z, Lb.p) && Lb.p[1] > PL.top * ch + 14 && Lb.p[1] < (1 - PL.bottom) * ch - 6 ? 1 : 0; }
    }
    const T = PLH.target, gy = PLAN.yref + (plan.level - PLAN.yref) * S.gain;
    const tl = S.target * f * (1 - sstep(0, 0.6, S.tau));   // the label goes with the volume labels at the start of Simulate (the plane's outline stays)
    T.a = tl > 0.01 && project(PLAN.bx, gy + 0.1, PLAN.bz - PLAN.bhz, T.p) && T.p[1] > PL.top * ch + 4 && T.p[1] < (1 - PL.bottom) * ch - 52 ? tl : 0;   // the label hangs off the plane's back edge
    const on = plan.prepped && S.labels * f > 0.01;
    const Zc = PLZ[0], Zf = PLZ[1];
    Zc.a = on && project(V.cx, plan.dispAt(V.cx, V.cz) + 0.6, V.cz, Zc.p) ? S.labels * f : 0;
    Zf.a = on && project(V.fx, plan.dispAt(V.fx, V.fz) + 0.6, V.fz, Zf.p) ? S.labels * f : 0;
    for (let j = 0; j < 2; j++) { const Z = PLZ[j]; Z.p[0] = Math.max(48, Math.min(cw - 48, Z.p[0])); Z.p[1] = Math.max(lo, Math.min(hi - 18, Z.p[1])); }
    const c = Math.round(V.cut), fl = Math.round(V.fill);
    if (c !== lastCut) { lastCut = c; Zc.value = c + ' m³'; } if (fl !== lastFill) { lastFill = fl; Zf.value = fl + ' m³'; }
  }
  function setBox(k, x, z, yaw, hx, hz, h, s) { U.uBoxA.value[k].set(x, z, Math.cos(yaw), Math.sin(yaw)); U.uBoxB.value[k].set(hx, hz, h, s); }
  const CORN = [-1, -1, 1, -1, 1, 1, -1, 1], RX = new Float32Array(4), RZ = new Float32Array(4);
  function rectFoot(set, i, x, z, yaw, hx, hz) {   // no allocation: four draped edges straight into the line set
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for (let k = 0; k < 4; k++) { const lx = CORN[k * 2] * hx, lz = CORN[k * 2 + 1] * hz; RX[k] = x + lx * c + lz * s; RZ[k] = z - lx * s + lz * c; }
    for (let k = 0; k < 4; k++) { const a = k, b = (k + 1) & 3; set.set(i++, RX[a], drapeY(RX[a], RZ[a]), RZ[a], RX[b], drapeY(RX[b], RZ[b]), RZ[b], k / 4, (k + 1) / 4, 1); }
    return i;
  }

  function frame(dt) {
    clockT += dt; TU.value = clockT;
    if (mode === 2) { if (!lastExec) panT = 0; panT += dt; } lastExec = mode === 2;
    // flight
    let k = 1;
    if (fl) { k = clamp01((clockT - fl.t0) / FLIGHT); if (k >= 1) { fl = null; wFrom.copy(wTo); } }
    // a fresh flight eases in and out; a retarget leaves at a moderate speed (Hermite, start slope 1.2) so the move never stops
    const ek = fl && fl.re ? (k * k * k - 2 * k * k + k) * 1.2 + (3 - 2 * k) * k * k : easeIO(k);
    wG.lerpVectors(wFrom, wTo, ek);
    const wP = wG.x, wD = wG.y, wE = wG.z;
    const wL = 0, asgHold = wE >= 0.5;   // wL: the retired fleet view's weight (paths, links, old tags); Orchestration is sol-assign.js, which holds the world while it is up
    // Planning: while it is up (the flight past its half way) the world holds still, so the ground is a pure function of the sequence time
    // (sol-plan.js). The sequence clock runs from that moment (setMode(0) reset it); leaving hands the world back where it stood.
    const frozen = mode === 0 && wP >= 0.5;
    if (frozen !== wasFrozen) { wasFrozen = frozen; if (frozen) plan.freeze(); else plan.release(); }
    if (frozen) plan.tick(dt);

    const tp = camOv ? Object.assign(live[mode], base[mode], camOv) : target(mode, dt);   // camOv: QA close-ups only
    if (fl) blendPose(cam, from, tp, ek, fl.arc); else Object.assign(cam, tp);
    aim(camera, cam);

    // the world runs in every view (but Planning)
    // the intro waits for the section to be properly in view (half of the stage on screen), checked at 4 Hz while it waits
    if (dig.intro.on && dig.intro.ctl) { viewT -= dt; if (viewT <= 0) { viewT = 0.25; const r = host.getBoundingClientRect(), vh = innerHeight || 1; viewOK = Math.min(r.bottom, vh) - Math.max(r.top, 0) > 0.5 * Math.min(r.height, vh); } }
    dig.setArmed(mode === 1 && !fl, viewOK);
    if (!frozen && !asgHold) { dig.update(dt, clockT); crew.update(dt, clockT); haul.update(dt, clockT); }
    field.upload(dt, renderer);
    parts.flush();

    // machines right in front of the lens fade out (the chase cam looks across the haul road); Planning swaps them for its own poses on the same
    // machines (past a flight's half way the plan owns their opacity, see plan.apply). All through the plan's cache: setOpacity walks every material.
    if (wP < 0.5 && wE < 0.5) {
      const dE = camera.position.distanceTo(exc.root.position), liveL = clamp01(1 - (wP - 0.1) / 0.4) * clamp01(1 - (wE - 0.1) / 0.4);
      plan.setOp(0, liveL);
      plan.setOp(1, lerp(1, clamp01((camera.position.distanceTo(loader.root.position) - dE * 0.9) / (dE * 0.35)), wD) * liveL);
      plan.setOp(2, lerp(1, clamp01((camera.position.distanceTo(roller.root.position) - dE * 0.9) / (dE * 0.35)), wD) * liveL);
      plan.setOp(3, lerp(1, clamp01((camera.position.distanceTo(trucks[0].root.position) - dE * 0.9) / (dE * 0.35)), wD) * liveL);
      plan.setOp(4, lerp(1, clamp01((camera.position.distanceTo(trucks[1].root.position) - dE * 0.9) / (dE * 0.35)), wD) * liveL);
    }

    // dots: look + transition pulse + idle scan + heat patch
    U.uCamP.value.copy(camera.position);
    U.uPx.value = ch * PRU.value / (2 * Math.tan(cam.fov * DEG / 2));
    U.uFog.value.set(cam.fogD, cam.siteR, cam.siteW, 0); U.uMinS.value = cam.minS; U.uSizeK.value = cam.sizeK; U.uNear.value = cam.near; U.uMaxPx.value = cam.maxPx;
    U.uMoteA.value = cam.moteA; U.uSkyA.value = cam.skyA; U.uMoteC.value.set(cam.tx, cam.ty, cam.tz, cam.moteW);
    if (fl) { U.uWA.value.copy(wFrom); U.uWB.value.copy(wTo); U.uPulse.value.set(fl.cx, fl.cz, ek * fl.R, Math.sin(Math.PI * k) * 0.9); }
    else { U.uWA.value.copy(wTo); U.uWB.value.copy(wTo); U.uPulse.value.set(0, 0, -100, 0); }
    scanT += dt; const sk = scanT / 4.2;
    if (sk < 1 && !fl) U.uScan.value.set(cam.tx, cam.tz, sk * (mode === 1 ? 60 : 110), (1 - sk) * (mode === 0 ? 0 : 0.55)); else U.uScan.value.w = 0;
    if (scanT > 8.5) scanT = 0;
    const tip = dig.tip, near = 1 - clamp01((tel.ground - 1.2) / 3);
    U.uBucket.value.set(tip.x, tip.z, 3.4, wD * (0.35 + 0.65 * near));

    // machine shadows (boxes swept along the sun): excavator house + arm, dozer, compactor
    { const E = dig.body, sw = tel.swing * DEG, a = E.yaw + sw;
      setBox(0, E.x - Math.cos(a) * 0.6, E.z + Math.sin(a) * 0.6, a, 3.1, 2.1, 4.3, 0.72);
      dig.arm(pin, bend); const mx = (pin.x + tip.x) / 2, mz = (pin.z + tip.z) / 2, len = Math.hypot(tip.x - pin.x, tip.z - pin.z) / 2;
      setBox(1, mx, mz, a, Math.max(0.5, len), 0.45, Math.max(1, (pin.y + bend.y) / 2 - field.ground(mx, mz) + 1.2), 0.6);
      const Lr = crew.L, Rr = crew.R;
      setBox(2, Lr.x + Math.cos(Lr.yaw) * 0.4, Lr.z - Math.sin(Lr.yaw) * 0.4, Lr.yaw, 5.0, 2.6, 5.4, 0.7);
      setBox(3, Rr.x - Math.cos(Rr.yaw) * 0.6, Rr.z + Math.sin(Rr.yaw) * 0.6, Rr.yaw, 3.6, 1.6, 4.2, 0.7);
      for (let j = 0; j < 2; j++) {   // the haul trucks: one box over both units, along the trailer
        const p = trucks[j] && haul.trucks[j].p; if (!p) continue;
        const D = haul.D, hx = p.fx - Math.cos(p.yf) * D.LF, hz = p.fz + Math.sin(p.yf) * D.LF, c = Math.cos(p.yr), sn = Math.sin(p.yr), a = D.R[0], b = D.LF + D.T[1];
        const mid = (a + b) / 2; setBox(4 + j, hx + c * mid, hz - sn * mid, p.yr, (b - a) / 2, D.R[2], 4.4, trucks[j].root.visible ? 0.7 : 0);
      }
    }

    // Orchestration: poses, work lines, rings, tags (after the live shadow boxes above, so its own replace them)
    assign.update(dt, clockT, wE, mode, !!fl, Math.max(SAFE.top, +SAFE.heading || 0), SAFE.bottom, SAFE.left);

    // plan graphics: the sequence's own lines, stream and machines (sol-plan.js; it runs while any of the plan's weight is on, one more frame to hide)
    if (wP > 0.004 || planOn) { planOn = wP > 0.004; plan.apply(wP, clamp01((wP - 0.5) / 0.4)); }
    const zv = clamp01((wL - 0.3) / 0.7) * 0.4;   // the pit and pad outlines: faint in Execution (Planning draws its own target outlines)
    zCut.mat.uniforms.uOpacity.value = 0.95 * zv; zFill.mat.uniforms.uOpacity.value = 0.95 * zv;
    zCut.mesh.visible = zFill.mesh.visible = zv > 0.004;
    foot.mesh.visible = wL > 0.004; foot.mat.uniforms.uOpacity.value = 0.7 * wL * 0.6;
    if (foot.mesh.visible) {
      const E = dig.body, sw = tel.swing * DEG, F = SITE.FOOT; let i = 0;
      i = rectFoot(foot, i, E.x, E.z, E.yaw, F.dig.hx, F.dig.hz); i = rectFoot(foot, i, E.x, E.z, E.yaw + sw, F.house.hx, F.house.hz);
      i = rectFoot(foot, i, crew.L.x + Math.cos(crew.L.yaw) * F.haul.off, crew.L.z - Math.sin(crew.L.yaw) * F.haul.off, crew.L.yaw, F.haul.hx, F.haul.hz);
      i = rectFoot(foot, i, crew.R.x + Math.cos(crew.R.yaw) * F.grade.off, crew.R.z - Math.sin(crew.R.yaw) * F.grade.off, crew.R.yaw, F.grade.hx, F.grade.hz);
      for (const t of haul.trucks) {   // each truck as its two units
        const p = t.p, D = haul.D, hx = p.fx - Math.cos(p.yf) * D.LF, hz = p.fz + Math.sin(p.yf) * D.LF, cf = Math.cos(p.yf), sf = Math.sin(p.yf), cr = Math.cos(p.yr), sr = Math.sin(p.yr);
        const mt = (D.T[0] + D.T[1]) / 2, mr = (D.R[0] + D.R[1]) / 2;
        i = rectFoot(foot, i, p.fx + cf * mt, p.fz - sf * mt, p.yf, (D.T[1] - D.T[0]) / 2, D.T[2]);
        i = rectFoot(foot, i, hx + cr * mr, hz - sr * mr, p.yr, (D.R[1] - D.R[0]) / 2, D.R[2]);
      }
      foot.commit(i);
    }
    // exec graphics: live paths with a bright head where each machine is, data links pulsing between the machines
    const ev = clamp01((wL - 0.3) / 0.7);
    PHS[0] = crew.L.t; PHS[1] = crew.R.t; { const E = dig.body, a = E.yaw + tel.swing * DEG, a0 = Math.atan2(-(pathEPts[0][1] - E.z), pathEPts[0][0] - E.x), a1 = Math.atan2(-(pathEPts[24][1] - E.z), pathEPts[24][0] - E.x); PHS[2] = clamp01(wrap(a - a0) / (wrap(a1 - a0) || 1)); }
    if (ev > 0.004) pathEBuild();
    for (let j = 0; j < 3; j++) {
      const s = PATHS[j]; s.mesh.visible = ev > 0.004; s.mat.uniforms.uOpacity.value = ev; s.mat.uniforms.uFlow.value.set(0.25, 4, 0.5, 0.45); s.mat.uniforms.uHead.value.set(PHS[j], 1.6, 0.25, 0.45);
    }
    links.mesh.visible = ev > 0.004;
    if (links.mesh.visible) {
      const A = ANCH, E = dig.body;
      A[0][0] = E.x; A[0][1] = field.ground(E.x, E.z) + 7.5; A[0][2] = E.z;
      A[1][0] = crew.L.x; A[1][1] = field.ground(crew.L.x, crew.L.z) + 6.6; A[1][2] = crew.L.z;
      A[2][0] = crew.R.x - Math.cos(crew.R.yaw) * 1.0; A[2][1] = field.ground(crew.R.x, crew.R.z) + 6.2; A[2][2] = crew.R.z + Math.sin(crew.R.yaw) * 1.0;
      for (let j = 0; j < 3; j++) { const a = A[j], b = A[(j + 1) % 3]; links.set(j, a[0], a[1], a[2], b[0], b[1], b[2], j / 3, (j + 1) / 3, 1); }
      links.commit(3); links.mat.uniforms.uOpacity.value = 0.55 * ev; links.mat.uniforms.uFlow.value.set(0.45, 6, 1.6, 0.18);
      hudState.anchors = A;
    }

    zoneFrame(dt, wD, wP, wE);

    // HUD state
    tagAcc += dt;
    hudState.wDig = wD * (fl ? 0 : 1) + (fl ? Math.max(0, wTo.y * (k - 0.75) * 4) : 0); hudState.wPlan = clamp01((wP - 0.6) / 0.4); hudState.wExec = clamp01((wL - 0.6) / 0.4);
    hudState.safeTop = SAFE.top; hudState.safeBottom = SAFE.bottom; hudState.t = clockT;
    hudState.tip = project(tip.x, tip.y, tip.z, tipXY) ? tipXY : null;
    { // hover reticle on the ground under the pointer: a ring the size of a ~2.2 m patch (14 to 34 px); dimmer out of reach (a corner there is pulled in), a bar over a truck
      const Hv = dig.hover, R = hudState.hov, on = interactive && mode === 1 && !fl && Hv.on && project(Hv.x, Hv.y, Hv.z, R.p);
      if (on) { R.ok = Hv.ok; R.soft = Hv.soft; project(Hv.x + 2.2, Hv.y, Hv.z, tipXY2); R.r = Math.max(14, Math.min(34, Math.hypot(tipXY2[0] - R.p[0], tipXY2[1] - R.p[1]))); project(Hv.x, Hv.y, Hv.z, R.p); }
      R.a += ((on ? 1 : 0) - R.a) * (1 - Math.exp(-dt * 14));
    }
    // hint: what a click does next (start a zone / add corners / close it on the first corner). It stays up the whole time
    // the dig view is on (busy or not, #43); a change of text swaps in place. It only fades with the tab change.
    const want = interactive && mode === 1 && !fl ? dig.hint : '';
    if (want) { hudState.hintText = want === 'close' ? words.hintClose : want === 'point' ? words.hintPoint : want === 'box' ? words.hintRelease : dig.gesture === 'click' ? words.hintClick : words.hint; hudState.hintSub = want === 'zone' ? (dig.gesture ? '' : dig.running ? words.hintStop : words.hintBox) : words.hintCancel; }
    hintA += ((want ? 1 : 0) - hintA) * (1 - Math.exp(-dt * (want ? 3 : 8))); hudState.hint = hintA;
    // the first hint of the page (after the intro hands over, or at once without one) pulses twice, once
    if (hintP < 0 && want === 'zone' && hintA > 0.3) hintP = 0;
    if (hintP >= 0 && hintP < HINT_PULSE * HINT_PULSES) { hintP += dt; const ph = (hintP % HINT_PULSE) / HINT_PULSE, sn = Math.sin(Math.PI * ph); hudState.hintPulse = hintP < HINT_PULSE * HINT_PULSES ? sn * sn : 0; } else hudState.hintPulse = 0;
    // the readout (Autopilot / Manual + telemetry) is always on in the dig view too; only its values change (sol-hud.js)
    hud.stopBtn(interactive && mode === 1 && !fl && dig.running && wD > 0.5, words.stop, SAFE);   // Stop: only while a dig runs or is queued
    if (hudState.wDig > 0.01) { digMarks(dt); zoneHud(); }
    else hudState.zone.n = 0;
    if (!PH && hudState.wDig > 0.01) zoneTag(dt); else hudState.zoneTag.a = 0;   // phones: no zone tag (it sat on the machine and the cut / fill labels)
    if (hudState.wExec > 0.01 && hudState.anchors) {
      const A = hudState.anchors;
      for (let j = 0; j < 3; j++) { const T = hudState.tags[j]; T.p = T.p || [0, 0]; T.a = project(A[j][0], A[j][1], A[j][2], T.p) && (!PH || (T.p[0] > 8 && T.p[0] < cw - 8 && T.p[1] > 8 && T.p[1] < ch - 8)) ? 1 : 0; T.label = LAB[j]; T.color = TCOL[j]; }
      const F = SITE.FOOT, MB = hudState.mbox;
      machineBox(MB[0], dig.body.x, dig.body.z, dig.body.yaw, EXC_BOX, 9.5);   // the excavator box is tall: its boom stands up to ~9 m
      growBox(MB[0], dig.tip); growBox(MB[0], exc.stick.getWorldPosition(v4));   // and reaches out: tags keep off the arm
      machineBox(MB[1], crew.L.x, crew.L.z, crew.L.yaw, F.haul, 6.0); machineBox(MB[2], crew.R.x, crew.R.z, crew.R.yaw, F.grade, 4.6);
      if (tagAcc > 0.1) {   // the numbers tick at 10 Hz (fewer strings, and they stay readable)
        tagAcc = 0; const T = hudState.tags;
        T[0].value = Math.round(tel.load * 100) + '%'; T[1].value = (Math.abs(crew.L.speed) * 3.6).toFixed(1) + ' km/h'; T[2].value = (crew.R.speed * 3.6).toFixed(1) + ' km/h';
      }
    }
    if (hudState.wPlan > 0.01) planHud();
    // phones: the HUD redraws at 30 Hz at most (a 2D canvas of 780 x 800 px is re-composited over the 3D every time); a 30 Hz page draws every frame
    hudAcc += dt;
    if (!PH || hudAcc >= 1 / 36) { hudAcc = 0; hud.draw(hudState); }
    if (clockT - hzT >= 1) { hudHz = (hud.redraws - hzN) / (clockT - hzT); hzT = clockT; hzN = hud.redraws; }

    // sky and motes
    U.uInvP.value.copy(camera.projectionMatrixInverse); U.uCamW.value.copy(camera.matrixWorld);
    mote.visible = cam.moteA > 0.01 && gov.motes;
    governor(dt);
  }
  // ------------------------------------------------------------------ adaptive quality (frame time -> DPR, dots, bloom, motes)
  // levels: 3 full, 2 lower DPR, 1 DPR 1 + 70% dots, 0 DPR .85 + 50% dots + no motes + no bloom
  // Phones (PH) have their own ladder: 2 = pixel ratio 1.5 (reached after 6 s of clean 60 fps from the start at 1), 1 = 1, 0 = .75 + half the dots + no motes + no bloom. A step up that fails inside
  // 15 s caps the ladder at the level below for a minute (no up / down flapping), and a steady 30 Hz cadence is read as the browser's cap
  // (iOS Low Power Mode, 30 Hz displays), not as load: one step down at most, then it holds.
  const gov = { level: PH ? 1 : LOW ? 1 : 3, max: PH ? 2 : LOW ? 1 : 3, ceil: PH ? 2 : 3, ceilT: 0, upT: -1e9, capped: false, ema: 1 / 60, slow: 0, fast: 0, motes: true, real: false, steps: 0 };
  const gw = new Float32Array(40), gs = new Float32Array(40); let gn = 0, gh = 0;
  function applyLevel() {
    const l = gov.level, dpr = Math.min(window.devicePixelRatio || 1, PR_MAX);
    const pr = PH ? Math.min(dpr, PHONE_PR[l]) : LOW ? (l >= 1 ? 1 : 0.85) : l === 3 ? dpr : l === 2 ? Math.min(dpr, 1.25) : l === 1 ? 1 : 0.85;
    const dens = PH ? (l >= 1 ? 1 : 0.5) : l >= 2 ? 1 : l === 1 ? (LOW ? 1 : 0.7) : 0.5;
    U.uDensity.value = dens; dots.geo.setDrawRange(0, Math.ceil(dots.N * dens));
    gov.motes = l > 0; post.bloomOn = l > 0;
    if (pr !== prCap) { prCap = pr; renderer.setPixelRatio(pr); setBuf(); }
  }
  function governor(dt) {
    if (!gov.real || dt <= 0 || dt > 0.25 || GOV_OFF) return;
    gov.ema += (dt - gov.ema) * 0.08;
    if (PH) { gw[gh] = dt * 1000; gh = (gh + 1) % 40; if (gn < 40) gn++; if (gn === 40) { gs.set(gw); gs.sort(); gov.capped = gs[4] > 25 && gs[36] - gs[4] < 3; } }
    if (gov.ema > 1 / 45) { gov.slow += dt; gov.fast = 0; } else if (gov.ema < 1 / 57) { gov.fast += dt; gov.slow = 0; } else { gov.slow = gov.fast = 0; }
    if (PH && gov.ceil < gov.max && clockT - gov.ceilT > 60) gov.ceil = gov.max;
    if (gov.slow > 1.5 && gov.level > 0) {
      gov.slow = 0;
      if (PH && gov.capped && gov.level < gov.max) return;   // steady 30 Hz after the one step: the cap, not the GPU
      if (PH && clockT - gov.upT < 15) { gov.ceil = gov.level - 1; gov.ceilT = clockT; }
      gov.level--; if (GOV_LOG) console.log('[sol perf] level', gov.level, 'ema ms', (gov.ema * 1000).toFixed(1)); gov.ema = 1 / 60; gov.steps++; gn = 0; gh = 0; applyLevel();
    } else if (gov.fast > 6 && gov.level < Math.min(gov.max, gov.ceil)) { gov.level++; if (GOV_LOG) console.log('[sol perf] level', gov.level, 'ema ms', (gov.ema * 1000).toFixed(1)); gov.fast = 0; gov.upT = clockT; gov.steps++; gn = 0; gh = 0; applyLevel(); }
  }

  // ------------------------------------------------------------------ size / visibility
  let alloc = false, freeT = 0, szKey = '';
  function setBuf() {
    // never re-allocate the canvas for a size it already has (three's setSize resets the drawing buffer every call)
    if (alloc) { const k = cw + 'x' + ch + '@' + renderer.getPixelRatio(); if (k !== szKey) { szKey = k; renderer.setSize(cw, ch, false); } }
    const v = new THREE.Vector2(); renderer.getDrawingBufferSize(v); RES.value.copy(v);
    PRU.value = alloc ? v.x / cw : renderer.getPixelRatio();
    post.setSize(v.x, v.y);
    hud.resize(alloc ? cw : 1, alloc ? ch : 1, window.devicePixelRatio || 1);
    assign.resizeHud(alloc ? cw : 1, alloc ? ch : 1, window.devicePixelRatio || 1);
  }
  function edges() { post.P.edge.set(0.07, Math.max(0.08, SAFE.top * 0.8), Math.max(0.08, SAFE.bottom * 0.45), 0); }
  function resize() {
    edges();
    cw = Math.max(1, host.clientWidth); ch = Math.max(1, host.clientHeight);
    camera.aspect = cw / ch; setBuf(); refit();
  }
  let running = false, raf = 0, last = 0, rsT = 0;
  // phones: the URL bar collapsing resizes the visual viewport again and again. Width changes apply at once; a height-only change waits
  // until it has been still for 200 ms (the canvas is CSS-sized, so it only stretches for that moment), then one resize rebuilds the targets
  const onRO = !PH ? resize : () => {
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
    if (w !== cw) { clearTimeout(rsT); resize(); } else if (h !== ch) { clearTimeout(rsT); rsT = setTimeout(resize, 200); }
  };
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onRO) : null; if (ro) ro.observe(host); else window.addEventListener('resize', onRO);
  resize(); applyLevel();
  Object.assign(cam, base[1]);

  function draw() {
    renderer.info.reset();
    post.begin();
    renderer.render(skyScene, camera);
    renderer.render(scene, camera);
    post.end(clockT);
    if (!shroudQ) { shroudQ = true; idle(loadShroud); }   // the shroud loads once the first frame is out
  }

  // ------------------------------------------------------------------ TerraFirma ATLAS Cyber Shroud on every machine's cab roof
  // Lazy (after the first frame, on idle), high tier only (on the low tier it is a few px). One shared geometry (kit/shroud.js
  // fetches the glb once per page), one mount per machine: excavator house, dozer canopy, roller cab. Brighter line art than
  // the machines (HDR, so the bloom lifts it a touch): it is the product. Same programs as the machines: no compile.
  let shroud = null, shroudP = null, shroudQ = false, dead = false, shroudKit = null;
  const idle = fn => (typeof requestIdleCallback === 'function' ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200));
  function loadShroud() {
    if (shroudP || dead || LOW) return shroudP;
    const color = col(pal.accent).multiplyScalar(1.7);
    shroudP = buildShroud({ THREE, alive: () => !dead })
      .then(kit => {
        if (!kit) return null;
        if (dead) { kit.dispose(); return null; }
        shroudKit = kit;
        const g = [exc, loader, roller].map(m => kit.mount(m, color)).concat(trucks.map(m => kit.mount(m, color, 1, true)))   // the trucks: the simplified copy
          .concat(plan.extras.exc.concat(plan.extras.doz).map(m => kit.mount(m, color)), plan.extras.trucks.map(m => kit.mount(m, color, 1, true)));
        shroud = g[0]; shroud.userData.all = g; shroud.userData.size = kit.size;
        return shroud;
      })
      .catch(err => { console.warn('TerraFirma solutions: no shroud.', err); return null; });
    return shroudP;
  }
  let everRan = false;   // the targets warm() allocated stay until the scene has run once (so the first arrival allocates nothing); after that they are freed when it stops
  let capAcc = 0;   // ?solhz: time banked since the last frame that ran
  const capSkip = dt => { if (!CAP_HZ) return false; capAcc += dt; if (capAcc < 1 / CAP_HZ - 0.0025) return true; return false; };
  function loop(ts) {
    raf = requestAnimationFrame(loop);
    if (document.hidden) { last = 0; return; }
    let dt = last ? (ts - last) / 1000 : 0.016; last = ts;
    if (capSkip(dt)) return; if (CAP_HZ) { dt = capAcc; capAcc = 0; }
    gov.real = true; frame(Math.min(0.05, dt)); if (dt < 0.25) governor(0); draw();
  }
  function allocate() { clearTimeout(freeT); if (!alloc) { alloc = true; setBuf(); } }

  // pre-age the site (about 75 s of work, in small chunks off the critical path) so the first look already has a pit, a
  // pile, tracks and a part-filled pad. Nothing to download: ready resolves when this is done.
  // The same 1125 steps, in slices (a generator step per 8 sim steps, a yield per 6 ms), so no task is longer than a few ms. The first 225 run
  // before createSolutions returns, as they always did: the page's first setMode (which starts the camera's follow smoothing from where the
  // excavator is at that moment) then sees the same state, so the look of the first shots is unchanged. The rest run in `ready`.
  const age = (a, b) => (function* () { for (let n = a; n < b; n++) { clockT += 1 / 15; dig.update(1 / 15, clockT); crew.update(1 / 15, clockT); haul.update(1 / 15, clockT); if ((n & 1) === 1) yield; } })();
  await P.run(age(0, 225));
  const ready = (async () => {
    await P.step();
    await P.run(age(225, 1125));
    field.flushAll();   // the pre-aged ground goes up whole
    if (!dead) window.tfSolutions = pageApi;   // the page's chip target (docs/solutions-tabs-v2.md): created when the scene is ready, removed on dispose
  })();

  const pageApi = { screenOf: key => assign.screenOf(key) };
  return {
    ready,
    // Safe insets (fractions of the host height) kept clear of the subject: top for the heading, bottom for the tabs.
    setSafe(o = {}) {
      const t = +o.top, b = +o.bottom, l = +o.left;
      if (Number.isFinite(t)) SAFE.top = Math.min(0.45, Math.max(0, t));
      if (Number.isFinite(b)) SAFE.bottom = Math.min(0.6, Math.max(0, b));
      SAFE.heading = Math.max(0, +o.heading || 0); SAFE.cards = Math.max(0, +o.cards || 0); SAFE.reserve = Math.max(0, +o.reserve || 0); setPL();
      if (Number.isFinite(l)) SAFE.left = Math.min(0.6, Math.max(0, l));
      edges(); refit();
    },
    // kept for the old page contract; the framing now comes from setSafe
    setFrame() {},
    // Tab click: fly to mode i (0 plan, 1 dig, 2 exec) over FLIGHT s. A click mid-flight retargets from the current pose.
    // instant = jump (page not on screen).
    setMode(i, instant = false) {
      i = Math.max(0, Math.min(2, i | 0));
      if (i === mode && !instant && !fl) return;
      if (i === 2 && mode !== 2) assign.enter();   // entering Orchestration: everyone idle, nothing drawn
      if (i === 0 && mode !== 0) plan.enter();   // entering Planning: the sequence starts over (its camera is a function of t, so the flight aims at the first shot)
      if (instant) { mode = i; fl = null; modeVec(i, wFrom); wTo.copy(wFrom); Object.assign(cam, target(i, 0)); return; }
      const re = !!fl;
      Object.assign(from, cam);
      wFrom.copy(wG); modeVec(i, wTo); mode = i;
      const b = base[i]; const far = Math.abs(Math.log(from.dist / b.dist));
      fl = { t0: clockT, arc: re ? 0 : Math.min(0.35, far * 0.12), cx: b.tx, cz: b.tz, R: 95, re };
      scanT = 99;
    },
    get mode() { return mode; },
    get flying() { return !!fl; },
    onTelemetry() { return () => {}; },
    onGame() { return () => {}; },
    resize,
    // start(true): the page drives frames through step(dt) (gsap.ticker); otherwise the scene runs its own rAF loop
    start(external = false) { allocate(); if (running) return; running = true; everRan = true; last = 0; if (!external) raf = requestAnimationFrame(loop); },
    step(dt) { if (!running || capSkip(dt)) return; if (CAP_HZ) { dt = capAcc; capAcc = 0; } gov.real = true; frame(Math.min(0.05, dt)); draw(); },
    stop() {
      running = false; cancelAnimationFrame(raf); hud.clear();
      clearTimeout(freeT); if (FREE_MS < Infinity && everRan) freeT = setTimeout(() => { if (!running && alloc) { alloc = false; szKey = ''; renderer.setSize(1, 1, false); setBuf(); } }, FREE_MS);
    },
    // test hook: n fixed steps of dt, then draw once (headless screenshots, no frame timing involved)
    renderNow(dt = 1 / 60, n = 1) { allocate(); gov.real = false; for (let i = 0; i < n; i++) frame(dt); field.upload(1, renderer); draw(); },   // upload: the ground the last steps wrote goes up before the one draw (a live frame uploads and draws in the same step)
    // compile every program now: all three looks, plan + exec lines, particles, motes, the sky and the post chain.
    // Hidden objects are made visible for one off-screen draw, then restored.
    // Async, in slices of a few ms: allocate the targets, compile every program (compile per top-level object, then wait for the driver to
    // finish linking with compileAsync), render each top-level object once on its own (uniform tables, buffers and textures go up), then one
    // full hidden draw. The first visible frame then compiles, links, uploads and allocates nothing new.
    async warm() {
      const all = [], fc = []; scene.traverse(o => { all.push([o, o.visible]); fc.push([o, o.frustumCulled]); o.frustumCulled = false; });   // not culled: the camera is not at its real pose yet, and a culled object never uses its program
      const bl = post.bloomOn; post.bloomOn = true;
      let t = performance.now();
      const pace = async () => { if (performance.now() - t > P.slice) { await P.step(); t = performance.now(); } };
      try {
        await P.step(); allocate(); await P.step();
        for (const [o] of all) o.visible = true;
        renderer.setRenderTarget(post.rt); t = performance.now();
        const mats = new Set();   // every material compiled here: wait for the driver to finish linking them (KHR_parallel_shader_compile) before the first use
        for (const c of scene.children) { for (const m of renderer.compile(c, camera, scene)) mats.add(m); await pace(); }
        // a machine that fades in or out is transparent, and three keys the program on that: compile that variant too (else it compiles in the first frame the dozer or roller fades)
        const mach = [exc, loader, roller, ...trucks];
        for (const m of mach) m.setOpacity(0.5);
        for (const m of mach) { for (const x of renderer.compile(m.root, camera, scene)) mats.add(x); await pace(); }
        for (const m of mach) m.setOpacity(1);
        for (const m of renderer.compile(skyScene, camera)) mats.add(m);
        for (const m of post.warm()) mats.add(m);
        for (let k = 0; mats.size && k < 600; k++) {   // at most about 6 s, then the first use blocks as it always did
          for (const m of mats) { const pr = renderer.properties.get(m).currentProgram; if (!pr || pr.isReady()) mats.delete(m); }
          if (mats.size) await new Promise(r => setTimeout(r, 10));
        }
        await P.step(); t = performance.now();
        // one object at a time, so no single task carries the whole first render
        for (const [o] of all) o.visible = false; scene.visible = true;
        renderer.setRenderTarget(post.rt); renderer.setClearColor(0x000000, 0); renderer.clear(true, true, true); renderer.render(skyScene, camera);
        for (const c of scene.children) { c.traverse(o => { o.visible = true; }); renderer.render(scene, camera); c.traverse(o => { o.visible = false; }); await pace(); }
        for (const m of mach) m.setOpacity(0.5);   // the transparent variants, rendered once each
        for (const m of mach) { m.root.traverse(o => { o.visible = true; }); renderer.render(scene, camera); m.root.traverse(o => { o.visible = false; }); await pace(); }
        for (const m of mach) m.setOpacity(1);
        for (const [o] of all) o.visible = true;
        // the full hidden frame, in three steps (sky, scene, post chain), then the HUD once (fonts, label widths)
        await P.step(); renderer.info.reset(); post.begin(); renderer.render(skyScene, camera);
        await P.step(); renderer.render(scene, camera);
        await P.step(); post.end(clockT); if (!shroudQ) { shroudQ = true; idle(loadShroud); }
        await P.step(); hud.draw(hudState); hud.clear();
      } finally { for (const [o, v] of all) o.visible = v; for (const [o, v] of fc) o.frustumCulled = v; post.bloomOn = bl; renderer.setRenderTarget(null); }
      return null;
    },
    get canvas() { return canvas; },
    get stats() {
      const v = new THREE.Vector2(); renderer.getDrawingBufferSize(v);
      return { phone: PH, buffer: [v.x, v.y], pixels: v.x * v.y, pr: PRU.value, hudDraws: hud.redraws, hudHz: +hudHz.toFixed(1), govSteps: gov.steps, capped: gov.capped, calls: renderer.info.render.calls, points: Math.ceil(dots.N * U.uDensity.value), dotsTotal: dots.N, programs: renderer.info.programs.length, level: gov.level, mode, flying: !!fl };
    },
    // QA: camera pose (position + forward), the dig, the crew and the field
    camState() { camera.getWorldDirection(v4); return { p: camera.position.toArray(), d: v4.toArray(), fov: camera.fov }; },
    qa: { zlines: { draw: zDraw, job: zJob }, assign, plan, dig, crew, haul, trucks, field, SAFE, base, gov, hudState, hud, renderer, project, SHOT, TUNE, U, ZONES, exc, loader, roller, camera, refit() { refit(); }, govTick(dt) { gov.real = true; clockT += dt; governor(dt); },
      get shroud() { return shroud; }, loadShroud: () => { shroudQ = true; return loadShroud(); }, camHold(o) { camOv = o || null; },
      setLevel(l) { gov.level = l; applyLevel(); },
      // dots the vertex shader works on in this view: submitted, inside the (margin 1.75) cull box. CPU estimate with the existing height only
      dotsInView() { const P = dots.geo.attributes.position.array, M = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), e = M.elements, n = Math.ceil(dots.N * U.uDensity.value); let kept = 0;
        for (let i = 0; i < n; i++) { const x = P[i * 3], z = P[i * 3 + 2], y = hF(x, z), w = e[3] * x + e[7] * y + e[11] * z + e[15], cx = e[0] * x + e[4] * y + e[8] * z + e[12], cy = e[1] * x + e[5] * y + e[9] * z + e[13];
          if (!(w > 20 && (Math.abs(cx) > w * 1.75 || Math.abs(cy) > w * 1.75))) kept++; }
        return { submitted: n, worked: PH ? kept : n }; } },
    dispose() {
      dead = true; this.stop(); clearTimeout(freeT); if (ro) ro.disconnect(); else window.removeEventListener('resize', onRO); clearTimeout(rsT);
      dig.dispose(); hud.dispose(); post.dispose(); field.dispose();
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
      mote.material.dispose(); parts.pts.material.dispose();
      plan.dispose(); assign.dispose(); if (window.tfSolutions === pageApi) delete window.tfSolutions;
      for (const s of [zCut, zFill, foot, pathL, pathR, pathE, links, zDraw, zJob]) s.mat.dispose();
      fillMat.dispose();
      dotMat.dispose(); sky.geometry.dispose(); sky.material.dispose();
      haul.dispose(); for (const m of [exc, loader, roller, ...trucks]) m.dispose();
      if (shroudKit) shroudKit.dispose();
      kit.disposeAll();
      if (ownPacer) P.dispose();
      renderer.dispose(); canvas.remove();
      if (topoEl) topoEl.style.visibility = topoVis;   // the 2D art shows again (no-3D fallback)
    },
  };
}
