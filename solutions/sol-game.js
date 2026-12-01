// sol-game.js: the dig. One excavator on the jobsite, run like a remote operator runs it: the bucket follows targets
// (swing, reach, height, bucket angle) through hydraulic servos (speed and acceleration limits per function, so every move eases in
// and out) and an IK arm, and the machine travels on its tracks (they counter-rotate to turn on the spot, each leaves its marks).
// Where the teeth go below the ground the edit field is carved and the bucket fills. Every load goes into a haul truck
// (sol-haul.js): the truck backs into the bay beside the excavator, body toward it, and the excavator swings the full bucket over the
// tail, lowers it over the body and opens it; the material lands as a heap in the body. No truck in the bay: the excavator waits with
// the bucket full and up, swung short of the bay, like an operator does. The bucket never passes low over a truck (it is held at the
// bay's edge until it is high enough), never sweeps through the ground, and the excavator never drives while a truck is in its way.
// Desktop: mark a dig zone. A click puts the default zone (RECT.def m square) centred on it; a press and drag (mouse, pen or one
// finger) marks a box. Either way the zone is a RECTANGLE ON THE GROUND ALIGNED TO THE SITE GRID (world x and z, not the screen),
// its corners snapped to RECT.grid m, sides RECT.min to RECT.max m (and at most RECT.vmax m3 to move), kept on reachable ground, off
// the trucks and off the excavator's tracks. While the pointer moves (hover) and while it drags, the zone that WILL be dug shows.
// Ground the machine cannot work shows a blocked cursor; a zone that does not fit is moved or made smaller until it does.
// A zone is dug to ONE flat floor RECT.depth m under its lowest ground, with straight walls on the rectangle (the carve never
// leaves the rectangle; the finished pit is levelled to the floor, a stopped one on the part that was cut: no ragged edge, no lump).
// Closing the zone hands the machine over: it picks a working spot clear of the zone where a truck can also stand beside it, waits
// for the trucks to clear its path, drives there, digs the zone out pass by pass and loads the trucks. A new zone can be marked
// while it works; it replaces the old one (no queue) and the bite in the ground finishes first. Escape (or the HUD's Stop button,
// stopDig) stops the dig: a bite in the ground is lifted out, a loaded bucket goes to the truck, a drive brakes to a stop, and it
// idles tucked, ready for a new zone. Leaving the dig view stops it the same way. A press that moves more than a few px is a drag
// or a scroll, never a click.
// Nobody drawing: an autopilot dig loop from home. It runs on arrival, and takes back over IDLE s after the last input
// once the zone is dug (or the dig was stopped).
// Desktop intro: the first time the dig view is showing and in view (once per tab session, never under reduced motion, never
// during the tab flight) the phone demo's draw runs ONCE by itself with a cream cursor sprite that glides corner to corner, clicks
// each one (press ring) and clicks the first to close; the machine then digs that demo zone (a demo job, healed back afterwards, so
// the visitor's ground is not pre-dug) and the visitor has the controls at once (the hint shows). The first pointerdown (or Esc)
// on the stage cancels it: a half-drawn demo zone is cleared, a demo dig stops, curls its bite and the cut heals back while the
// visitor draws; that same click then starts their own zone. Pointer movement alone never cancels it, wheel and scroll never do.
// Wheel and vertical touch pan are never captured (no wheel listener, touch-action: pan-y, nothing is ever prevented: a finger
// that starts a vertical pan is taken by the browser (pointercancel) and drops the box; a horizontal drag marks it). Phones: no listeners at all; a demo draws zones by itself
// while the dig view is showing (corners at a human pace, live edge, snap ring), digs each one out like a visitor's zone,
// then fades it, heals the ground back and picks a new spot in the pit (see demoTick).
import { SITE, hF, hD } from './sol-terrain.js';
import { EXC_LIMITS, EXC_PIN, excFK } from './sol-machines.js';
import { rand } from './sol-rand.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const IDLE = 8;   // s with no input (and the zone dug or stopped) before the autopilot takes back over
const CAP = 1.9;         // bucket capacity, m3
const PEN = 0.6;         // how deep one pass bites, m
const OVER = 0.45;       // how far below grade a visitor's dig may go, m
// absolute bucket angles (model): open (reaching out), dig (teeth enter about 25 degrees off vertical, toward the machine), full
// (curled at the end of the drag), carry (curled shut, mouth up), dump (open over the truck)
const PH = { open: -0.5, dig: -1.27, full: -2.4, carry: -2.55, dump: 0.05 };
// carry and dump are set at the bucket joint, not in the world (the stick is at whatever angle the pose needs): curled 62 degrees under the
// stick (29 off its stop, mouth up), opened to 50 (112 degrees of rotation, 29 off its stop). PH.carry / PH.dump: the nominal world angles.
const A3C = -62 * Math.PI / 180, A3D = 50 * Math.PI / 180;
// arm geometry (model units, see sol-machines.js): turret at y 1.11, boom pin at (0.95, 1.0) on it, boom 5.7, stick 2.9,
// teeth at (1.38, -1.25) in the bucket frame
const PIN_X = 0.95, PIN_Y = 2.11, BL = 5.7, SL = 2.9, TX = 1.38, TY = -1.25;
// the dig stroke (the way an operator digs, CAT: stick 35 to 45 degrees out from vertical working back to vertical): the stick sweeps from
// T2A (40 degrees out from vertical, pointing down and away) to T2B (1 degree tucked) while the bucket curls and the boom only holds the
// cut depth. With the teeth at cut depth in the pit (tip 0.4 m under the turret's root plane, model) the tip runs from r 10.5 to 6.7 m
// (world, from the turret) with the boom at 15 to 12 degrees, so the machine parks 2.5 to 3 m further back than the old tucked stroke
// (stick 14 to 29 degrees PAST vertical, r 7.0 to 5.2). A bite is any ground on the bearing between those radii.
const T2A = -50 * Math.PI / 180, T2B = -91 * Math.PI / 180, TD = 5.2, LIFT = 1.1, TDZ = 3.0, ZFILL = 0.6;   // TDZ, ZFILL: a visitor's zone bite is a quicker stroke and fills faster (the zone is dug in many bites; the dig time stays what it was)   // stick angle (turret plane) at the start and end of the fill; stroke time s
const RMIN = 5, RMAX = 11.2, RWORK = 8.8;   // reach band for a target from the turret, and how far from a target it parks, m
const D2 = Math.PI / 180;
// travel (CAT 336 class at this scale): top speed m/s, acceleration m/s2, turn rate on the spot rad/s and its acceleration
const VMAX = 1.6, ACC = 0.7, YAWR = 0.42, YACC = 0.55;
const TRACK = 1.79;                         // track centre offset from the machine axis, m
// the swing servo: top speed (CAT 336: 8.75 rpm = 52.5 deg/s), acceleration (full speed in about 2 s; it brakes as hard as it accelerates).
// A loaded swing tops out at LOADED of it.
const SV = { sw: [0.916, 0.46] }, LOADED = 0.85;
// the arm is servoed in CYLINDER space like the real machine: each cylinder follows its target length at the speed the pumps give
// it (CAT 336 pump flow over the bore and stroke, model m/s: [extend, retract]; boom extend = raise, stick extend = crowd in,
// bucket extend = curl), reaching full speed in RAMP s, cushioned over the last CUSH of its stroke. Three or more functions at once
// share the flow (SHARE of each). The joints come from the cylinder lengths, and cur.r / cur.y / cur.ph from the real joints.
const CAPS = [[0.23, 0.36], [0.40, 0.51], [0.34, 0.51]], CKEY = ['boom', 'stick', 'bucket'], RAMP = 0.45, CUSH = 0.08, SHARE = 0.8, KP = 4, BRK = 0.78;   // KP: 1/s, the soft landing onto a target; BRK: the braking curve leaves a margin on the acceleration cap (a target that moves back never makes it overshoot)
const TURY = PIN_Y - EXC_PIN.P0[1];   // the swing centre's height over the root: excFK works in the turret's frame
// the joint box the planner may ask for: 2 degrees off the boom and stick stops, 8 degrees off the bucket's (it never rides an end stop)
const LW = { a1: [EXC_LIMITS.a1[0] + 0.035, EXC_LIMITS.a1[1] - 0.035], a2: [EXC_LIMITS.a2[0] + 0.035, EXC_LIMITS.a2[1] - 0.035], a3: [EXC_LIMITS.a3[0] + 0.14, EXC_LIMITS.a3[1] - 0.14] };
const HOLD_CAST = 15;                      // s: a full bucket waits this long for a truck, then goes on the ground beside the machine
const CARRY_R = 7;                          // m: where the hinge rides in the carry pose (stick tucked, boom mid)
const CLR = 0.4;                            // m: what the bucket keeps over the ground (outside a bite) and over a truck's rails or load
const CLICK_PX = 6;                         // a press that moves further than this is a drag or a scroll, not a click
// the zone
const MAXV = 12;        // corners (the zone closes itself on the last one)
const SNAP_PX = 14;     // a click this close to the first corner closes the zone (the snap ring shows)
const HANDLE_PX = 10;   // grab radius of a corner while drawing (mouse / pen)
const GAP = 1.2;        // m, closest two consecutive corners
const ZEXT = 7.5;       // m, furthest a corner may sit from the first one (a zone stays diggable in about a minute)
const ZAREA = 3;        // m2, smallest zone that counts
const ZDEPTH = 0.8;     // m, a zone is dug this far below the existing ground (or to design grade where that is deeper)
const ZK = 2.4;         // a zone bite fills the bucket to ZK x CAP (game pace)
// the visitor's rectangle (all in m): grid pitch (corners snap to it; it divides the field's 0.25 m texel so walls fall on texel edges),
// the default side (a click), the smallest and largest side (a bucket is about 1.7 m wide; the largest zone is dug in about 100 s), the depth of the
// floor under the lowest ground inside, the most it may move (m3: steep ground makes a deeper cut, the zone shrinks to fit), and the height of the outline over the highest ground
export const RECT = { grid: 1, def: 4, min: 3, max: 6, depth: 0.4, vmax: 16, top: 0.12, homeClear: 5, zMax: 15 };
const ZR = 1.4, ZPEN = 0.75;    // m, carve radius and depth of one pass in a zone
const ZNEAR = 7.4, ZFAR = 10.2;   // m, a zone bite's distance from the turret: inside the stroke's reach (r 6.7 to 10.5)
const TRUCK_M = 1.5;    // m: zone corners keep this far from a truck (where it stands, or the bay it is coming into)
export const ARMK = { PH, PIN_X, PIN_Y, BL, SL, TX, TY, RMIN, RMAX, ZFAR };   // for test/check-arm.mjs
const SMAX = 600;       // sample points that track what is left to dig
// the phone demo
const DEMO = { first: 1.4, corner: [0.6, 0.9], snap: 0.45, cap: 70, hold: 1.2, heal: 2.4, rest: 0.8, depth: 0.5 };
// the desktop intro: the same run at a pace a person can follow (wait: s in view first; first: cursor glide to corner one)
const INTRO = { wait: 0.9, first: 1.1, corner: [0.95, 1.3], snap: 0.7, grace: 1.5 };
const PATCH = 2.2;      // ?dig=click: half size of the patch a click digs, m
// spots in the pit (pit-local x, z, m) the demo cycles through, each with a little jitter: the south half, between the
// machine and the dig camera, so the zone reads in front of the arm instead of under it
const DSPOT = [[-2.2, -2.6], [0.8, -2.2], [-0.6, -3.0], [1.6, -1.4], [-2.6, -1.2]];
// the bucket's outline in its own frame (model), from the hinge: lip, back, teeth, heel. The guards keep every one of them clear.
const BKP = [[0, 0], [0.45, 0.22], [0.95, 0], [1.25, -0.45], [1.35, -1.05], [1.38, -1.25], [1.0, -1.0], [0.55, -0.68], [0.18, -0.32]];

// the arm solver (pure, no THREE): tip target (xr, yr) in the root's xy plane (model m) with absolute bucket angle ph -> a1, a2, a3 and the
// absolute bucket angle actually reached (ph: pe). Joint limits are the hydraulic ones (EXC_LIMITS): a2 is clamped through the law of
// cosines (the wrist stays on the stick's reachable annulus, on its bearing), a1 is clamped, and the bucket angle is clamped to what the
// linkage allows on top of the stick angle; the wrist is then solved again for the angle the bucket really has, so the teeth land on the
// target even when the bucket cannot reach the asked angle.
export function solveArm(xr, yr, ph, o, L = EXC_LIMITS) {
  let pe = ph, a1 = 0, a2 = 0;
  const k0 = Math.cos(L.a2[0]), k1 = Math.cos(L.a2[1]);
  for (let i = 0; i < 4; i++) {
    const c = Math.cos(pe), s = Math.sin(pe), px = xr - (TX * c - TY * s) - PIN_X, py = yr - (TX * s + TY * c) - PIN_Y;
    const c2 = clamp((px * px + py * py - BL * BL - SL * SL) / (2 * BL * SL), k0, k1);
    a2 = -Math.acos(c2); a1 = clamp(Math.atan2(py, px) - Math.atan2(SL * Math.sin(a2), BL + SL * Math.cos(a2)), L.a1[0], L.a1[1]);
    pe = clamp(ph, a1 + a2 + L.a3[0], a1 + a2 + L.a3[1]);
  }
  o.a1 = a1; o.a2 = a2; o.a3 = pe - a1 - a2; o.pe = pe;
  return o;
}

export function createDig({ THREE, exc, field, camera, canvas, interactive, MSCALE, parts, clock, haul = null, intro: introCfg = null, gesture: gestureCfg = '' }) {
  const MS = MSCALE, E = SITE.E, Z = SITE.digZone, home = { x: E.x, z: E.z, yaw: E.yaw };
  const body = { x: E.x, z: E.z, yaw: E.yaw, speed: 0, yawV: 0, dist: 0, dl: 0, dr: 0 };
  const cur = { sw: 0, r: 7, y: 2, ph: PH.carry }, tg = { ...cur }, vel = { sw: 0, r: 0, y: 0, ph: 0 };   // cur.r / y / ph: the real tip (from the joints), vel.r / y: its measured speed
  const cyl = new Float64Array(3), cvel = new Float64Array(3), ctg = new Float64Array(3);   // cylinder lengths (boom, stick, bucket; model m), speeds, targets
  const TA = { a1: 0, a2: 0, a3: 0, pe: 0 }, fk = {}, fk2 = {};
  let flow = 1, liftReq = 0;
  const qaLift = { n: 0, max: 0 };   // frames the pose still touched something after the guards (test counters)
  const ARM = { a1: 0.2, a2: -1.5, a3: -0.3, pe: PH.carry };
  const dumpAt = { x: 0, z: 0, on: false };   // where a ground dump lands (no truck kit only): fixed when the dump starts
  let load = 0, user = false, everClicked = false, lastInput = -1e9, doneT = -1e9, relaxT = 0, poured = 0;
  const tip = new THREE.Vector3();
  let rootY = 0;
  const ground = (x, z) => field.ground(x, z);
  const along = (sw, r, out) => { const a = body.yaw + sw; out.x = body.x + Math.cos(a) * r; out.z = body.z - Math.sin(a) * r; return out; };
  const tmp = { x: 0, z: 0 }, pk = { x: 0, z: 0 };

  // ------------------------------------------------------------------ zones: the one being drawn, and the one being dug
  // draw: corners so far, the cursor (hov) and whether a click there closes it (snap); ver bumps on every change; box: a box drag in progress
  const draw = { n: 0, x: new Float32Array(MAXV), z: new Float32Array(MAXV), hov: false, hx: 0, hz: 0, snap: false, drag: -1, ver: 0, box: false };
  // job: the closed zone, its samples (what is left to dig), the bite in progress; on: drawn + worked, done: nothing left
  const job = { on: false, done: false, demo: false, n: 0, x: new Float32Array(MAXV), z: new Float32Array(MAXV), cx: 0, cz: 0, area: 0, ver: 0, doneT: -9,
    ns: 0, cell: 1, sx: new Float32Array(SMAX), sz: new Float32Array(SMAX), dead: new Uint8Array(SMAX), vol0: 0, bi: -1, lx: 0, lz: 0 };
  // rc: the rectangle a zone is when it came from a click or a drag (on: there is one; prev: a hover preview, not a drag), its floor and
  // the outline height, the ground it had (g, 32 per row, one value per texel) and the volume to move. A polygon zone (tests, the demos) has rc.on false.
  const mkRc = () => ({ on: false, prev: false, x0: 0, z0: 0, x1: 0, z1: 0, floor: 0, top: 0, vol: 0, depth: RECT.depth, nx: 0, nz: 0, g: new Float32Array(32 * 32) });
  draw.rc = mkRc(); job.rc = mkRc();
  function inPoly(X, Z, n, x, z) {
    let c = false;
    for (let i = 0, j = n - 1; i < n; j = i++) if ((Z[i] > z) !== (Z[j] > z) && x < (X[j] - X[i]) * (z - Z[i]) / (Z[j] - Z[i]) + X[i]) c = !c;
    return c;
  }
  function edgeDist(X, Z, n, x, z) {
    let d = 1e9;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const ax = X[j], az = Z[j], bx = X[i] - ax, bz = Z[i] - az, l = bx * bx + bz * bz, t = l ? clamp(((x - ax) * bx + (z - az) * bz) / l, 0, 1) : 0;
      d = Math.min(d, Math.hypot(x - ax - bx * t, z - az - bz * t));
    }
    return d;
  }
  const inJob = (x, z) => job.n > 2 && inPoly(job.x, job.z, job.n, x, z);
  // a demo zone goes DEMO.depth under the ground it had when it closed (healed back afterwards), so every cycle has work
  const zfloor = (x, z) => (job.rc.on ? job.rc.floor : job.demo ? field.kept(x, z) - DEMO.depth : Math.min(hD(x, z), hF(x, z) - ZDEPTH));   // a rectangle zone has one flat floor
  const capNow = () => (op.zone ? CAP * ZK : CAP);

  // where a bite at (sw, r) bottoms out: one pass deep, never under grade (autopilot); in a zone, one zone pass, never under
  // the zone floor, and a skim outside it (only the zone is cut)
  function digY(sw, r) {
    along(sw, r, tmp); const g = ground(tmp.x, tmp.z);
    if (op.zone) return inJob(tmp.x, tmp.z) ? Math.max(g - ZPEN, zfloor(tmp.x, tmp.z) - 0.04) : g - 0.06;
    const gr = hD(tmp.x, tmp.z);
    if (g - gr < 0.1) return gr - 0.02;   // at grade: a trim pass that barely skims
    return Math.max(g - PEN, gr - 0.04);
  }

  // bucket load: a few dirt points that ride in the bucket
  const lp = new Float32Array(90 * 3); for (let k = 0; k < 90; k++) { lp[k * 3] = 0.45 + rand() * 0.8; lp[k * 3 + 1] = -0.7 + rand() * 0.7; lp[k * 3 + 2] = (rand() - 0.5) * 1.0; }
  const loadGeo = new THREE.BufferGeometry(); loadGeo.setAttribute('position', new THREE.BufferAttribute(lp, 3));
  const loadMat = new THREE.PointsMaterial({ size: 0.13, color: 0xe7c9a0, transparent: true, opacity: 0, depthWrite: false });
  const loadPts = new THREE.Points(loadGeo, loadMat); loadPts.renderOrder = 3; exc.bucket.add(loadPts);
  // and a static heap in the bucket mouth (no physics): a low-poly mound on the chord from the hinge to the teeth, crowning
  // past the lip as the load fills, draining as the bucket opens. Fill: the zone fill's material kind (MeshBasic, transparent:
  // the same program); edges: the bucket's own line material (same program, fades with the machine).
  const heap = new THREE.Group(), HL = Math.hypot(1.43, 0.97), HW = 1.0, NU = 7, NW = 5;
  heap.position.set(-0.08, -0.08, 0); heap.rotation.z = Math.atan2(-0.97, 1.43); heap.visible = false; exc.bucket.add(heap);
  { const pos = [], idx = [], edg = [];
    for (let b = 0; b < NW; b++) for (let a = 0; a < NU; a++) {
      const u = a / (NU - 1), w = b / (NW - 1), ru = Math.sin(Math.PI * u), rw = Math.sin(Math.PI * w);
      const h = 0.1 - 0.52 * Math.pow(ru, 0.8) * Math.pow(rw, 0.7) * (0.85 + 0.3 * Math.sin(a * 2.3 + b * 1.7) * ru * rw);   // local -y: out of the mouth
      pos.push((0.06 + 0.88 * u) * HL, h, (w - 0.5) * HW);
    }
    for (let b = 0; b + 1 < NW; b++) for (let a = 0; a + 1 < NU; a++) {
      const k = b * NU + a; idx.push(k, k + 1, k + NU, k + 1, k + NU + 1, k + NU);
      if (b > 0) edg.push(k, k + 1); if (a > 0) edg.push(k, k + NU);
    }
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setIndex(idx);
    const eg = new THREE.BufferGeometry(); eg.setAttribute('position', hg.attributes.position); eg.setIndex(edg);
    const lineMat = exc.bucket.children.find(o => o.isLineSegments)?.material;
    heap.add(Object.assign(new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ color: 0x9a7452, transparent: true, opacity: 1 })), { renderOrder: 3 }));
    if (lineMat) heap.add(Object.assign(new THREE.LineSegments(eg, lineMat), { renderOrder: 3 }));
    heap.userData.geos = [hg, eg];
  }

  // ------------------------------------------------------------------ reachable ground
  // the excavator's centre stays inside digZone (its working zone); a target is reachable within RMAX - .4 of that zone
  const zc = { x: 0, z: 0 };
  function inZone(x, z, out) {   // nearest point of the zone rectangle
    const c = Math.cos(Z.rot), s = Math.sin(Z.rot), dx = x - Z.x, dz = z - Z.z;
    const lx = clamp(dx * c - dz * s, -Z.hx, Z.hx), lz = clamp(dx * s + dz * c, -Z.hz, Z.hz);
    out.x = Z.x + lx * c + lz * s; out.z = Z.z - lx * s + lz * c; return out;
  }
  // clamp a clicked point to reachable ground; returns true if it had to move
  function reachable(p) {
    inZone(p.x, p.z, zc); const dx = p.x - zc.x, dz = p.z - zc.z, d = Math.hypot(dx, dz), R = RMAX - 0.4;
    if (d <= R) return false;
    p.x = zc.x + dx / d * R; p.z = zc.z + dz / d * R; return true;
  }
  // and off the ground a truck stands on (or the bay it is coming into): out to the nearest point TRUCK_M clear, a few tries
  function offTrucks(p) {
    if (!haul || !haul.near(p.x, p.z, TRUCK_M)) return false;
    for (let r = 0.75; r < 14; r += 0.75) for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
      if (haul.near(x, z, TRUCK_M + 0.05)) continue;
      const q = { x, z }; if (reachable(q)) continue;
      p.x = x; p.z = z; return true;
    }
    return true;
  }
  // can a corner go here as it is (no clamp)?
  const diggable = (x, z) => { const q = { x, z }; return !reachable(q) && !(haul && haul.near(x, z, TRUCK_M)); };

  // ------------------------------------------------------------------ ops: one at a time (dig a bite, or load the truck)
  // step: idle | home | plan | clear | drive | reach | lower | drag | curl | hold | swing | spot | dump | back
  const op = { on: false, kind: 'dig', x: 0, z: 0, user: false, zone: false, passes: 0, took: 0 };
  const queued = { on: false, kind: 'dig', x: 0, z: 0 };   // kept for the HUD contract (no queue since the zone)
  const drv = { x: 0, z: 0, rev: false, yaw: 0, final: false, x0: 0, z0: 0 };   // drive goal, reverse, optional final heading
  // markers for the HUD: [0] the bite or the drop in progress. t0: when it was placed (pop), out: when it ended (fade)
  const marks = [{ on: false, kind: 'dig', x: 0, z: 0, t0: -9, out: -9, clamped: false }, { on: false, kind: 'dig', x: 0, z: 0, t0: -9, out: -9, clamped: false }];
  let step = 'idle', stepT = 0, dragR0 = 0;
  let halted = false;   // the visitor stopped the dig: it idles tucked (not hovering over the cut) until a new zone or the autopilot
  let trimWant = 0;     // 1: level the whole rectangle to its floor, 2: only what was cut (a stop, a zone given up); done once the bucket is out of the ground
  function markDone(full) { job.done = true; job.doneT = clock(); job.ver++; if (job.rc.on) trimWant = full ? 1 : 2; }
  function go(s) { step = s; stepT = 0; }
  const mark = (kind, x, z) => Object.assign(marks[0], { on: true, kind, x, z, t0: clock(), out: -9, clamped: false });

  // ------------------------------------------------------------------ the site: where the excavator works from, and its truck bay
  // bay: the truck bay in use (sol-haul.js findBay) for where the excavator stands. A move (to a zone, or home) is planned first: each
  // working spot it could use, best first, gets a bay worked out (a few candidates per frame, a fixed amount of work), the first spot
  // with a bay wins. Then the trucks clear its path (it waits), then it drives, and the new bay goes to the trucks on arrival.
  let booted = false;   // the first home bay found: the first truck starts in it
  const site = { bay: null, homeBay: null, homeGen: null, cands: [], ci: 0, gen: null, park: null, next: null, wait: 0, fail: 0, holdTry: 0, spins: 0, cast: false, first: null, armW: null };
  if (haul) { site.homeGen = haul.findBayG(home.x, home.z, home.yaw); haul.setArmIn(() => armOverTruck(0.25)); }
  // is the zone's middle well off the bearing of a bay seen from (x, z)? (else the bites there would all be refused)
  const zsec = [0, 0, 0];
  function zoneOffBay(P, x, z) {
    if (!(job.on && !job.done && job.n > 2)) return true;
    haul.sector(P, x, z, 0.8, zsec); const b = Math.atan2(-(job.cz - z), job.cx - x), d = wrap(b - zsec[0]);
    return !(d >= -0.5 && d <= zsec[1] - zsec[0] + 0.5);
  }
  const atHome = () => Math.hypot(body.x - home.x, body.z - home.z) < 0.3 && Math.abs(wrap(body.yaw - home.yaw)) < 0.04;
  // a working spot for a zone bite: inside digZone, in reach with room for the drag, the machine clear of the zone; best first
  function parks(x, z) {
    const a0 = Math.atan2(body.z - z, body.x - x), q = pk, out = [];
    for (const da of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.75, -1.75, 2.1, -2.1, 2.6, -2.6, Math.PI])
      for (const r of [RWORK, 8.0, 9.6]) {
        inZone(x + Math.cos(a0 + da) * r, z + Math.sin(a0 + da) * r, q);
        const d = Math.hypot(x - q.x, z - q.z); if (d < ZNEAR || d > ZFAR) continue;
        if (inJob(q.x, q.z) || edgeDist(job.x, job.z, job.n, q.x, q.z) < 4.6) continue;   // 4.6: the house's tail swing and a little
        if (out.some(o => Math.hypot(o.x - q.x, o.z - q.z) < 0.6)) continue;
        out.push({ x: q.x, z: q.z, yaw: Math.atan2(-(job.n > 2 ? job.cz : z) + q.z, (job.n > 2 ? job.cx : x) - q.x), c: Math.hypot(q.x - body.x, q.z - body.z) + Math.abs(da) * 0.6 });
      }
    return out.sort((a, b) => a.c - b.c);
  }
  // working spots that keep today's bay: the truck standing in it (or coming to it) need not move at all. Radial to the bay as findBay
  // places one (8.6 to 9.2 m to its bogie, the body on the bearing within a few degrees), facing the zone, the bay 1.4 to 2.35 rad round.
  function keepers(x, z) {
    const B = site.bay, out = []; if (!B || !haul) return out;
    for (const dl of [0, 0.2, -0.2, 0.38, -0.38]) for (const d of [8.6, 9.2]) {
      const a = B.yr + dl, ex = B.bx - Math.cos(a) * d, ez = B.bz + Math.sin(a) * d;
      inZone(ex, ez, pk); if (Math.hypot(pk.x - ex, pk.z - ez) > 0.05) continue;   // inside the excavator's drive zone
      const dz0 = Math.hypot(x - ex, z - ez); if (dz0 < ZNEAR || dz0 > ZFAR) continue;
      if (inJob(ex, ez) || (job.n > 2 && edgeDist(job.x, job.z, job.n, ex, ez) < 4.6)) continue;
      const yaw = Math.atan2(-(z - ez), x - ex), brg = Math.atan2(-(B.bz - ez), B.bx - ex), sw = Math.abs(wrap(brg - yaw));
      if (sw < 1.4 || sw > 2.35) continue;
      out.push({ x: ex, z: ez, yaw, keep: true, c: Math.hypot(ex - body.x, ez - body.z) });
    }
    return out.sort((u, v) => u.c - v.c).slice(0, 3);
  }
  // move to work on (x, z) (or home): plan, then clear, then drive
  function relocate(x, z, toHome = false) {
    if (toHome) site.cands = [{ x: home.x, z: home.z, yaw: home.yaw, home: true }];
    else {
      const here = { x: body.x, z: body.z, yaw: Math.atan2(-(z - body.z), x - body.x), here: true }, d = Math.hypot(x - body.x, z - body.z);
      const ok = op.kind === 'load' ? !inJob(body.x, body.z) : d >= ZNEAR && d <= ZFAR && !inJob(body.x, body.z) && !(job.n > 2 && edgeDist(job.x, job.z, job.n, body.x, body.z) < 4.6);
      site.cands = (ok ? [here] : []).concat(keepers(x, z), parks(x, z).slice(0, 5));
    }
    site.first = site.cands[0] || null;   // (where it would work from with no bay at all)
    // a zone that keeps sending it round (plans, but no bite from any of them): give the zone up
    if (++site.spins > 3 && job.on && !job.done) { site.spins = 0; markDone(false); haul.setZone(job.x, job.z, 0); op.on = false; endOp(); return; }
    site.ci = 0; site.gen = null; site.fail = 0; site.cast = false; go('plan');
  }
  // is the bay in use still good with today's zone (a truck there clears it)? Does the excavator need a new one from here?
  const bayGood = () => {
    if (!site.bay || haul.staticClear(site.bay) < 0) return false;
    if (!(job.on && !job.done && job.n > 2)) return true;
    return zoneOffBay(site.bay, body.x, body.z);   // and the zone's middle well off the bay's bearing (the bites there would all be refused)
  };

  function startOp(kind, x, z, isUser, zone = false) {
    op.on = true; op.kind = kind; op.x = x; op.z = z; op.user = isUser; op.zone = zone; op.passes = 0; op.took = 0;
    if (kind === 'load') {
      if (haul && site.cast) { go('hold'); return; }
      if (haul && job.on && !job.done && !bayGood()) { relocate(job.cx, job.cz); return; }   // the zone took the bay's ground (or its bearing): a new bay first
      go(haul && haul.ready ? 'swing' : 'hold'); return;
    }
    const d = Math.hypot(x - body.x, z - body.z), zd = zone;
    const inReach = d >= (zd ? ZNEAR : RMIN) && d <= (zd ? ZFAR : RMAX) && !(zone && inJob(body.x, body.z));
    if (inReach && (!haul || !zone || bayGood() || site.cast)) { go('reach'); return; }
    if (!haul) { if (zone && job.n > 2 && parks(x, z)[0]) { const p = parks(x, z)[0]; driveTo(p.x, p.z, p.yaw); go('drive'); return; } go('reach'); return; }
    relocate(x, z);
  }
  function driveTo(x, z, yaw) {
    drv.x = x; drv.z = z; drv.x0 = body.x; drv.z0 = body.z; drv.final = yaw != null; drv.yaw = yaw ?? 0;
    const want = Math.atan2(-(z - body.z), x - body.x), d = Math.hypot(x - body.x, z - body.z);
    drv.rev = d < 9 && Math.abs(wrap(want - body.yaw)) > 2.0;   // short hops behind it: back up instead of turning round
  }
  // next bite of the zone: the sample with the most left to cut, favouring ones in reach from here (no drive) and close to
  // the last bite (it works across the zone instead of hopping). false: nothing left.
  function nextBite(out, noDrive = false) {
    let best = -1e9, bi = -1;
    for (let i = 0; i < job.ns; i++) {
      if (job.dead[i]) continue;
      const x = job.sx[i], z = job.sz[i], rem = ground(x, z) - zfloor(x, z); if (rem < 0.15) continue;
      const dB = Math.hypot(x - body.x, z - body.z), here = dB >= ZNEAR && dB <= ZFAR && !inJob(body.x, body.z);
      if (noDrive && !here) continue;
      if (here && anyArc(Math.atan2(-(z - body.z), x - body.x) - body.yaw, 0.3)) continue;   // never a bite under a truck's bearing
      const sc = rem + (here ? 0.5 : 0) - Math.hypot(x - job.lx, z - job.lz) * 0.04;
      if (sc > best) { best = sc; bi = i; }
    }
    if (bi < 0) return false;
    job.bi = bi; out.x = job.lx = job.sx[bi]; out.z = job.lz = job.sz[bi]; return true;
  }
  function markDead(i) { const x = job.sx[i], z = job.sz[i]; for (let k = 0; k < job.ns; k++) if (Math.hypot(job.sx[k] - x, job.sz[k] - z) < 1) job.dead[k] = 1; }
  function endOp() {
    op.on = false; doneT = clock();
    if (op.user) marks[0].out = clock();
    if (!user) { go('idle'); autopilot(); return; }   // (the autopilot goes straight on: no idle frame, the next target is the arm's at once)
    if (load > CAP * 0.15) { startOp('load', 0, 0, true, op.zone || (job.on && !job.done)); return; }
    if (job.on && !job.done) {
      // the last few % are slivers along the edge: call it dug
      if (zoneStats().k < 0.97 && (pre.on ? (pick0.x = pre.x, pick0.z = pre.z, true) : nextBite(pick0))) { pre.on = false; mark('dig', pick0.x, pick0.z); startOp('dig', pick0.x, pick0.z, true, true); return; }
      markDone(true);
    }
    go('idle');
  }

  // ------------------------------------------------------------------ autopilot: dig a bite in the pit, load the truck
  let prevSw = 0;
  // the autopilot's next bite: the bearing (the stroke runs all the radii of the stroke along it) with the most to cut, near the last one
  function pickSpot(out) {
    let bs = -1e9, bsw = 0;
    for (let sw = -0.6; sw <= 0.601; sw += 0.15) {
      let cut = 0; for (const r of [7.6, 8.8, 10]) { along(sw, r, tmp); cut += ground(tmp.x, tmp.z) - hD(tmp.x, tmp.z); }
      const sc = cut / 3 - Math.abs(sw - prevSw) * 0.25 + rand() * 0.15;
      if (sc > bs) { bs = sc; bsw = sw; }
    }
    if (bs < 0.12) bsw = (rand() - 0.5) * 0.9;   // all at grade: keep trimming
    prevSw = bsw; along(bsw, RWORK, out); return out;
  }
  const pick0 = { x: 0, z: 0 };
  function autopilot() {
    if (!atHome() || (haul && site.bay !== site.homeBay && site.homeBay)) { relocate(home.x, home.z, true); return; }
    if (load > CAP * 0.15) startOp('load', 0, 0, false);
    else { if (pre.on) { pick0.x = pre.x; pick0.z = pre.z; pre.on = false; } else pickSpot(pick0); startOp('dig', pick0.x, pick0.z, false); }
  }

  // ------------------------------------------------------------------ drawing a zone (all clicks are already in reach)
  // clamp a corner: into reachable ground, off the trucks, and within ZEXT of the first corner; true if it had to move
  function clampCorner(p, i = draw.n) {
    let c = reachable(p);
    if (i > 0 && draw.n > 0) { const dx = p.x - draw.x[0], dz = p.z - draw.z[0], d = Math.hypot(dx, dz); if (d > ZEXT) { p.x = draw.x[0] + dx / d * ZEXT; p.z = draw.z[0] + dz / d * ZEXT; c = true; } }
    if (offTrucks(p)) c = true;
    return c;
  }
  function addCorner(x, z) {
    const t = clock(); lastInput = t; everClicked = true;
    if (draw.n && Math.hypot(x - draw.x[draw.n - 1], z - draw.z[draw.n - 1]) < GAP) return;
    if (draw.n > 2 && Math.hypot(x - draw.x[0], z - draw.z[0]) < GAP) { closeZone(); return; }
    draw.x[draw.n] = x; draw.z[draw.n] = z; draw.n++; draw.ver++;
    if (draw.n >= MAXV) closeZone();
  }
  function cancelDraw() { const rcOn = draw.rc.on; draw.rc.on = draw.rc.prev = false; if (!draw.n && !rcOn) return; draw.n = 0; draw.drag = -1; draw.snap = false; draw.box = false; draw.ver++; }

  // ------------------------------------------------------------------ the visitor's rectangle: grid aligned, snapped, kept on workable ground
  const snapG = v => Math.round(v / RECT.grid) * RECT.grid;
  const inReach = (x, z) => { inZone(x, z, zc); return Math.hypot(x - zc.x, z - zc.z) <= RMAX - 0.4; };   // (reachable() without moving the point or allocating)
  const RX = new Float32Array(4), RZ = new Float32Array(4);
  // does the axis aligned rectangle touch the excavator's tracks (its footprint, grown a little)? separating axis test
  function hitsMachine(x0, z0, x1, z1, m = 0.4) {
    const F = SITE.FOOT.dig, c = Math.cos(body.yaw), s = Math.sin(body.yaw), hx = F.hx + m, hz = F.hz + m, rx = (x1 - x0) / 2, rz = (z1 - z0) / 2;
    const dx = body.x - (x0 + x1) / 2, dz = body.z - (z0 + z1) / 2;
    for (let k = 0; k < 4; k++) {
      const ax = k === 0 ? 1 : k === 1 ? 0 : k === 2 ? c : s, az = k === 0 ? 0 : k === 1 ? 1 : k === 2 ? -s : c;   // world x, world z, the footprint's two axes
      const r1 = rx * Math.abs(ax) + rz * Math.abs(az), r2 = hx * Math.abs(c * ax - s * az) + hz * Math.abs(s * ax + c * az);
      if (Math.abs(dx * ax + dz * az) > r1 + r2) return false;
    }
    return true;
  }
  // can the machine work every part of the rectangle from SOME standing spot: inside its drive zone, ZNEAR to ZFAR from the bite (the stroke's reach),
  // and at least 4.6 m off the rectangle (the house's tail swing), as parks() plans it. A zone with a spot no standing place reaches would be given up half dug.
  const wq = []; for (let x = Z.x - Z.hx; x <= Z.x + Z.hx + 1e-6; x += 1) for (let z = Z.z - Z.hz; z <= Z.z + Z.hz + 1e-6; z += 1) wq.push(x, z);
  const wok = new Uint8Array(wq.length / 2);
  function workable(x0, z0, x1, z1) {
    let nq = 0;
    for (let k = 0; k < wok.length; k++) { const dx = Math.max(x0 - wq[k * 2], 0, wq[k * 2] - x1), dz = Math.max(z0 - wq[k * 2 + 1], 0, wq[k * 2 + 1] - z1); wok[k] = Math.hypot(dx, dz) >= 4.6 ? 1 : 0; nq += wok[k]; }
    if (!nq) return false;
    for (let x = x0 + 0.5; x < x1; x += 1) for (let z = z0 + 0.5; z < z1; z += 1) {
      let any = false;
      for (let k = 0; k < wok.length && !any; k++) if (wok[k]) { const d = Math.hypot(x - wq[k * 2], z - wq[k * 2 + 1]); any = d >= ZNEAR && d <= ZFAR; }
      if (!any) return false;
    }
    return true;
  }
  // can this rectangle be dug as it is: all of its edge (every grid pitch) and its middle in reach and off the trucks, clear of the tracks
  function rectOK(x0, z0, x1, z1) {
    const G = RECT.grid, e = 1e-6;
    // measured on a sweep of default zones over the whole site: a zone with an edge nearer than 5 m to where the machine rests, or reaching past z 15, is the
    // one the planner may give up on half dug (trucks parked in its way, no spot to stand): those are not offered
    if (Math.hypot(Math.max(x0 - home.x, 0, home.x - x1), Math.max(z0 - home.z, 0, home.z - z1)) < RECT.homeClear || z1 > RECT.zMax) return false;
    if (!workable(x0, z0, x1, z1)) return false;
    for (let x = x0; x <= x1 + e; x += G) if (!inReach(x, z0) || !inReach(x, z1)) return false;
    for (let z = z0 + G; z < z1 - e; z += G) if (!inReach(x0, z) || !inReach(x1, z)) return false;
    if (!inReach((x0 + x1) / 2, (z0 + z1) / 2) || hitsMachine(x0, z0, x1, z1)) return false;
    if (haul) {
      for (let x = x0; x <= x1 + e; x += G) if (haul.near(x, z0, TRUCK_M) || haul.near(x, z1, TRUCK_M)) return false;
      for (let z = z0 + G; z < z1 - e; z += G) if (haul.near(x0, z, TRUCK_M) || haul.near(x1, z, TRUCK_M)) return false;
      RX[0] = RX[3] = x0; RX[1] = RX[2] = x1; RZ[0] = RZ[1] = z0; RZ[2] = RZ[3] = z1;
      if (haul.zoneHitsTrucks(RX, RZ, 4, TRUCK_M)) return false;
    }
    return true;
  }
  // the ground under the rectangle, texel by texel: lowest and highest, the floor (RECT.depth under the lowest), the outline height and the volume to move
  function measureRect(rc, depth = RECT.depth) {
    const C = field.cell, nx = Math.round((rc.x1 - rc.x0) / C), nz = Math.round((rc.z1 - rc.z0) / C); rc.nx = nx; rc.nz = nz;
    let lo = 1e9, hi = -1e9;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const g = ground(rc.x0 + (i + 0.5) * C, rc.z0 + (j + 0.5) * C); rc.g[j * 32 + i] = g; if (g < lo) lo = g; if (g > hi) hi = g; }
    rc.depth = depth; rc.floor = lo - depth; rc.top = hi + RECT.top;
    let v = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) v += rc.g[j * 32 + i] - rc.floor;
    rc.vol = v * C * C; return rc;
  }
  const rcSet = (rc, x0, z0, x1, z1) => { rc.x0 = x0; rc.z0 = z0; rc.x1 = x1; rc.z1 = z1; };
  // try a rectangle: workable, and not more than RECT.vmax to move (a smallest zone is always allowed that much); on success it is in draw.rc
  function tryRect(x0, z0, x1, z1) {
    if (!rectOK(x0, z0, x1, z1)) return false;
    const rc = draw.rc; rcSet(rc, x0, z0, x1, z1); measureRect(rc);
    return rc.vol <= RECT.vmax || (x1 - x0 <= RECT.min + 1e-6 && z1 - z0 <= RECT.min + 1e-6);
  }
  // the rectangle for x0..x1, z0..z1 pressed at (ax, az): as it is; else smaller (the edges next to the press stay); else the same size moved
  // (up to 4 m), else the smallest moved; false when nothing fits. The result is in draw.rc.
  function fitRect(x0, z0, x1, z1, ax, az) {
    if (tryRect(x0, z0, x1, z1)) return true;
    let a = x0, b = z0, c = x1, d = z1;
    while (c - a > RECT.min + 1e-6 || d - b > RECT.min + 1e-6) {
      if (c - a >= d - b && c - a > RECT.min + 1e-6) { if (Math.abs(c - ax) >= Math.abs(ax - a)) c -= RECT.grid; else a += RECT.grid; }
      else { if (Math.abs(d - az) >= Math.abs(az - b)) d -= RECT.grid; else b += RECT.grid; }
      if (tryRect(a, b, c, d)) return true;
    }
    for (const [w, h, p, q] of [[x1 - x0, z1 - z0, x0, z0], [c - a, d - b, a, b]]) {
      for (let r = 1; r <= 4; r++) for (let k = 0; k < 8; k++) {
        const ox = Math.round(Math.cos(k * Math.PI / 4)) * r, oz = Math.round(Math.sin(k * Math.PI / 4)) * r;
        if (tryRect(p + ox, q + oz, p + ox + w, q + oz + h)) return true;
      }
    }
    return false;
  }
  // a drag from (ax, az) to (px, pz): corners on the grid, each side RECT.min to RECT.max long in the direction of the drag
  function dragSpan(a, b) {
    const s = snapG(a), dir = snapG(b) - s < 0 ? -1 : 1, d = Math.min(RECT.max, Math.max(RECT.min, Math.abs(snapG(b) - s))), e = s + dir * d;
    return dir > 0 ? [s, e] : [e, s];
  }
  // fill draw.rc for a drag (or a click: px, pz undefined); false (and no rectangle) when it cannot be dug
  function rectFor(ax, az, px, pz) {
    let x0, x1, z0, z1;
    if (px === undefined) { x0 = snapG(ax - RECT.def / 2); x1 = x0 + RECT.def; z0 = snapG(az - RECT.def / 2); z1 = z0 + RECT.def; }
    else { [x0, x1] = dragSpan(ax, px); [z0, z1] = dragSpan(az, pz); }
    const rc = draw.rc, o0 = rc.x0, o1 = rc.z0, o2 = rc.x1, o3 = rc.z1, was = rc.on;
    const ok = fitRect(x0, z0, x1, z1, ax, az);
    if (!ok) rc.on = false;
    else rc.on = true;
    if (ok !== was || (ok && (rc.x0 !== o0 || rc.z0 !== o1 || rc.x1 !== o2 || rc.z1 !== o3))) draw.ver++;
    return ok;
  }
  // the rectangle in draw.rc as the four corners (the zone code reads corners)
  function rcCorners() {
    const rc = draw.rc; draw.x[0] = draw.x[3] = rc.x0; draw.x[1] = draw.x[2] = rc.x1; draw.z[0] = draw.z[1] = rc.z0; draw.z[2] = draw.z[3] = rc.z1; draw.n = 4;
  }
  // the shown rectangle becomes the job (a second click on the same zone does nothing: a double click must not restart the dig)
  function commitRect() {
    const rc = draw.rc; if (!rc.on) return false;
    if (job.on && !job.done && job.rc.on && job.rc.x0 === rc.x0 && job.rc.z0 === rc.z0 && job.rc.x1 === rc.x1 && job.rc.z1 === rc.z1) { cancelDraw(); return true; }
    rcCorners(); return closeZone(true);
  }
  // level the pit: the whole rectangle (a finished zone) or what the bites touched (a stopped one) goes to its floor, exactly, and nothing outside the
  // rectangle moves (field.lower never cuts where the floor function says 1e9). Discs every 0.5 m, radius 0.9: every texel is within 0.36 m of a centre, where the cut is full.
  function finishPit(whole) {
    const rc = job.rc; if (!rc.on) return;
    const fl = (x, z) => (x >= rc.x0 && x <= rc.x1 && z >= rc.z0 && z <= rc.z1 ? rc.floor : 1e9), C = field.cell;
    for (let z = rc.z0 + 0.25; z < rc.z1; z += 0.5) for (let x = rc.x0 + 0.25; x < rc.x1; x += 0.5) {
      if (!whole) {   // only where a bite got to: any texel within 0.6 m of the disc centre that is lower than it was
        let hit = false;
        for (let dz = -0.5; dz <= 0.51 && !hit; dz += 0.25) for (let dx = -0.5; dx <= 0.51; dx += 0.25) {
          const i = Math.floor((x + dx - rc.x0) / C), j = Math.floor((z + dz - rc.z0) / C);
          if (i >= 0 && j >= 0 && i < rc.nx && j < rc.nz && rc.g[j * 32 + i] - ground(rc.x0 + (i + 0.5) * C, rc.z0 + (j + 0.5) * C) > 0.03) { hit = true; break; }
        }
        if (!hit) continue;
      }
      field.lower(x, z, 0.9, rc.floor - 1, fl, 1e9);
    }
  }
  // a closed zone may not take in a truck (corners keep clear of them, but an edge can still cross one): it shrinks about its
  // centre until it is clear, else it is dropped
  function shrinkOffTrucks(n, cx, cz) {
    if (!haul) return true;
    for (let it = 0; it < 8; it++) {
      if (!haul.zoneHitsTrucks(draw.x, draw.z, n, TRUCK_M)) return true;
      for (let i = 0; i < n; i++) { draw.x[i] = cx + (draw.x[i] - cx) * 0.85; draw.z[i] = cz + (draw.z[i] - cz) * 0.85; }
    }
    return !haul.zoneHitsTrucks(draw.x, draw.z, n, TRUCK_M);
  }
  // close the zone being drawn: it becomes the job (replacing any zone in progress) and the machine is handed over
  function closeZone(rect = false) {
    const n = draw.n; if (n < 3) return false;
    let cx0 = 0, cz0 = 0; for (let i = 0; i < n; i++) { cx0 += draw.x[i] / n; cz0 += draw.z[i] / n; }
    if (rect ? (haul && haul.zoneHitsTrucks(draw.x, draw.z, n, TRUCK_M)) : !shrinkOffTrucks(n, cx0, cz0)) { cancelDraw(); return false; }   // (a rectangle is never shrunk: it is the one that was shown)
    let A = 0, cx = 0, cz = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      A += draw.x[j] * draw.z[i] - draw.x[i] * draw.z[j]; cx += draw.x[i] / n; cz += draw.z[i] / n;
      x0 = Math.min(x0, draw.x[i]); x1 = Math.max(x1, draw.x[i]); z0 = Math.min(z0, draw.z[i]); z1 = Math.max(z1, draw.z[i]);
    }
    A = Math.abs(A) / 2; draw.snap = false; draw.drag = -1; draw.box = false;
    if (A < ZAREA) { cancelDraw(); return false; }   // a sliver: nothing to dig
    if (job.on && !job.done && job.rc.on) { finishPit(false); trimWant = 0; }   // the zone it replaces: what its bites cut is levelled, no bowls left behind
    // the rectangle (or none: a polygon zone): its floor, and the ground it had
    if (rect) { const src = draw.rc; Object.assign(job.rc, { on: true, prev: false, x0: src.x0, z0: src.z0, x1: src.x1, z1: src.z1, floor: src.floor, top: src.top, vol: src.vol, depth: src.depth, nx: src.nx, nz: src.nz }); job.rc.g.set(src.g); }
    else job.rc.on = false;
    trimWant = 0; halted = false;
    job.n = n; job.x.set(draw.x.subarray(0, n)); job.z.set(draw.z.subarray(0, n)); job.cx = cx; job.cz = cz; job.area = A; job.demo = !interactive || (intro.on && intro.ctl);   // the phone demo's zone, and the intro's (the visitor's first press ends the intro before any real close)
    // samples on a grid, inset from the edges (the bucket's radius keeps the cut inside anyway)
    const cell = Math.max(0.7, Math.sqrt(A / SMAX) * 1.05); job.cell = cell; job.ns = 0; job.dead.fill(0);
    for (let pass = 0; pass < 2 && !job.ns; pass++)
      for (let x = x0 + cell / 2; x < x1; x += cell) for (let z = z0 + cell / 2; z < z1; z += cell) {
        if (job.ns >= SMAX || !inPoly(job.x, job.z, n, x, z) || (!pass && edgeDist(job.x, job.z, n, x, z) < 0.35)) continue;
        job.sx[job.ns] = x; job.sz[job.ns] = z; job.ns++;
      }
    job.vol0 = 0; for (let i = 0; i < job.ns; i++) job.vol0 += Math.max(0, ground(job.sx[i], job.sz[i]) - zfloor(job.sx[i], job.sz[i])) * cell * cell;
    job.on = true; job.done = false; site.spins = 0; site.cast = false; job.lx = body.x; job.lz = body.z; job.ver++;
    if (haul) haul.setZone(job.x, job.z, job.n);
    draw.n = 0; draw.rc.on = draw.rc.prev = false; draw.ver++;
    pre.on = false; lastInput = clock(); handOver();
    return true;
  }
  // the machine takes up the new zone: a loaded autopilot takes its load to the truck first; a visitor's bite already on its way
  // is re-aimed; a bite, a load or a move in progress finishes and the next op comes from the new zone
  function handOver() {
    const was = user; user = true;
    if (!was) { queued.on = false; marks[1].on = false; }
    if (step === 'plan' || step === 'clear') { op.on = false; op.user = true; endOp(); return; }   // re-plan for the new zone
    if (!op.on) { op.user = true; endOp(); return; }
    op.user = true;
    if (op.kind === 'dig' && load < CAP * 0.05 && (step === 'drive' || step === 'reach')) {
      if (step === 'drive') { haul && haul.setCorridor(false); }
      op.on = false; endOp();
    }
  }
  // a drive in progress goes on to a stop just ahead (the tracks brake and the turn ends, the way a track machine stops), then the op ends
  function brakeDrive() {
    const v = body.speed, sg = v < 0 ? -1 : 1, d = v * v / (2 * ACC) + 0.1;
    drv.x = body.x + Math.cos(body.yaw) * d * sg; drv.z = body.z - Math.sin(body.yaw) * d * sg; drv.rev = v < 0;
    drv.final = true; drv.yaw = wrap(body.yaw + Math.sign(body.yawV) * body.yawV * body.yawV / (2 * YACC));
  }
  // Escape, the HUD's Stop, leaving the dig view: the zone is cancelled (nothing queued) and the machine finishes the motion it is in, safely:
  // nothing in the ground yet: it stops (a loaded bucket goes on to the truck); a bite in the ground is curled up and lifted out (then loaded);
  // a drive brakes to a stop; a load already on its way (hold, swing, dump, back) runs to its end. Then it idles tucked, ready for a new zone.
  function stopJob() {
    if (!job.on || job.done) return false;
    pre.on = false; markDone(false); lastInput = clock(); halted = true;
    if (haul) haul.setZone(job.x, job.z, 0);   // its ground is the trucks' again
    if (!op.on || op.kind !== 'dig') return true;
    if (step === 'plan' || step === 'clear' || step === 'reach') { op.on = false; endOp(); }
    else if (step === 'lower') { if (load > CAP * 0.15 || tip.y < ground(tip.x, tip.z) - 0.02) go('curl'); else { op.on = false; endOp(); } }
    else if (step === 'drag') go('curl');
    else if (step === 'drive' || step === 'home') brakeDrive();
    return true;
  }
  const stopDig = () => { if (intro.on) introCancel(); return stopJob(); };

  // ------------------------------------------------------------------ the trucks, seen from the turret
  // the bearings (relative to the tracks) each truck in reach covers, how close it comes, and how high it is; the bucket is only ever
  // over a truck high up. arcs[0] is the bay (the truck in it, or coming into it, or just the empty bay), the rest any other truck in reach.
  const sec = [0, 0, 0], arcs = [0, 1, 2].map(() => ({ on: false, lo: 0, hi: 0, rMin: 0, top: 0 }));
  let arcF = -1, frameN = 0;
  const bedI = { x: 0, z: 0, ux: 0, uz: 0, rail: 0, floor: 0, len: 0, w: 0, top: 0 };
  function arcOf(A, p, T) {
    haul.sector(p, body.x, body.z, 0.8, sec);
    A.on = true; A.lo = wrap(sec[0] - body.yaw); A.hi = A.lo + (sec[1] - sec[0]); A.rMin = haul.nearR(p, body.x, body.z) - 0.8;
    if (T) { haul.bed(T, bedI); A.top = Math.max(bedI.rail, bedI.floor + haul.heapTop(T)); if (T.bedA > 0.01) A.top += 6; } else A.top = ground(p.bx ?? body.x, p.bz ?? body.z) + haul.D.railY + 0.6;
  }
  function trucksArcs() {   // worked out once a frame
    if (arcF === frameN) return arcs; arcF = frameN;
    for (const A of arcs) A.on = false;
    if (!haul) return arcs;
    const C = haul.coming; let k = 1;
    if (C) arcOf(arcs[0], C.p, C); else if (site.bay) arcOf(arcs[0], site.bay, null);
    for (const T of haul.trucks) {
      if (T === C || k >= arcs.length) continue;
      if (haul.nearR(T.p, body.x, body.z) > RMAX + 2.5) continue;
      arcOf(arcs[k++], T.p, T);
    }
    if (C) haul.bed(C, bedI);
    return arcs;
  }
  const bayArc = () => trucksArcs()[0];
  const inArc = (sw, S, m = 0) => { const d = wrap(sw - S.lo); return d >= -m && d <= S.hi - S.lo + m; };
  const anyArc = (sw, m = 0) => { for (const A of trucksArcs()) if (A.on && inArc(sw, A, m)) return A; return null; };
  // is the bucket over a truck right now (the truck in the bay will not move then)?
  function armOverTruck(m = 0) { for (const A of trucksArcs()) if (A.on && inArc(cur.sw, A, m) && cur.r + 1.6 >= A.rMin - m) return true; return false; }

  // ------------------------------------------------------------------ the step machine (visitor and autopilot alike)
  const near = (e = 1) => Math.abs(wrap(cur.sw - tg.sw)) < 0.04 * e && Math.abs(cur.r - tg.r) < 0.25 * e && Math.abs(cur.y - tg.y) < 0.25 * e && Math.abs(cur.ph - tg.ph) < 0.12 * e;
  function aimAt(x, z, extra = 0) {
    const dx = x - body.x, dz = z - body.z;
    tg.sw = wrap(Math.atan2(-dz, dx) - body.yaw); tg.r = clamp(Math.hypot(dx, dz) + extra, RMIN, RMAX);
  }
  function tuck() { // arm in for travel and waiting: boom low and forward, bucket curled; a load is kept up
    tg.sw = (step === 'drive' || step === 'home' || step === 'clear') && site.armW != null ? wrap(site.armW - body.yaw) : Math.abs(cur.sw) < 0.6 || load < CAP * 0.15 ? 0 : cur.sw;   // (travel: the house turns against the tracks, the arm holds its world bearing)
    along(tg.sw, 6.4, tmp); hingeRel(6.4, ground(tmp.x, tmp.z) + (load > CAP * 0.15 ? 3.4 : 3.0), A3C);
  }
  // the hinge (stick end) at (r, y) with the bucket at joint angle a3 (to the stick): the tip target that puts it there. The stick angle
  // follows from the hinge, the bucket's world angle from the stick: two rounds.
  function hingeRel(r, y, a3) {
    let ph = tg.ph; hinge.tr = r; hinge.ty = y;
    for (let i = 0; i < 2; i++) { const c = Math.cos(ph), s = Math.sin(ph); solveArm(r / MS + TX * c - TY * s, (y - rootY) / MS + TX * s + TY * c, ph, TA, LW); ph = TA.a1 + TA.a2 + a3; }
    const c = Math.cos(ph), s = Math.sin(ph); tg.r = r + (TX * c - TY * s) * MS; tg.y = y + (TX * s + TY * c) * MS; tg.ph = ph;
  }
  // lowest point of the bucket under the hinge at world angle pe (m)
  function lowH(pe) { const c = Math.cos(pe), s = Math.sin(pe); let m = 1e9; for (let i = 0; i < BKP.length; i++) m = Math.min(m, (BKP[i][0] * s + BKP[i][1] * c) * MS); return m; }   // (index loop: runs every frame, no iterator garbage)
  // the drop point for this pass: along the body from near the tail, spread over the passes, in reach
  const drop = { x: 0, z: 0, r: 0, sw: 0 }, dumpH = { r: 0, y: 0 };
  // side-cast: where a full bucket goes when no truck comes for HOLD_CAST s. Away from the bay, off any truck, out of the zone
  const cast = { sw: 0, r: 7.6, on: false };
  function castSpot() {
    if (haul) for (const T of haul.trucks) if (T.v > 0.05 && haul.nearR(T.p, body.x, body.z) < RMAX + 3) return false;   // never swing out while a truck manoeuvres within reach (the arm is quicker than its look-ahead)
    const B = site.bay, b0 = B ? wrap(Math.atan2(-(B.bz - body.z), B.bx - body.x) - body.yaw) : 0;
    for (const d of [Math.PI, 2.3, -2.3, 1.7, -1.7]) {
      const sw = wrap(b0 + d); along(sw, cast.r, tmp);
      if (anyArc(sw, 0.5) || inJob(tmp.x, tmp.z) || (haul && haul.near(tmp.x, tmp.z, 5.5)) || reachable(tmp)) continue;
      cast.sw = sw; return true;
    }
    return false;
  }
  const DROPS = [-1.6, 0.2, -0.6, 1.2, -0.2, 0.7];
  function dropPoint(T) {
    haul.bed(T, bedI); const k = DROPS[Math.round(T.drop || 0) % DROPS.length];
    let x = bedI.x + bedI.ux * k, z = bedI.z + bedI.uz * k, d = Math.hypot(x - body.x, z - body.z);
    if (d > 9.6) { x -= bedI.ux * (d - 9.6); z -= bedI.uz * (d - 9.6); d = 9.6; }
    if (d < 7) { x += bedI.ux * (7 - d); z += bedI.uz * (7 - d); d = 7; }
    drop.x = x; drop.z = z; drop.r = Math.hypot(x - body.x, z - body.z); drop.sw = wrap(Math.atan2(-(z - body.z), x - body.x) - body.yaw);
    return drop;
  }
  // how high the hinge has to be for the open bucket to clear the load (and the rails) by CLR
  const TL = Math.hypot(TX, TY) * MS;   // hinge to teeth, m: the bucket hangs this far under the hinge when it opens through vertical
  const hingeOver = (top, r = 9) => {   // the hinge height that keeps the whole bucket CLR over top while it turns from carry to open (its lowest point under the hinge, any angle on the way)
    let m = 0;   // (both for the angle the arm is at and the one it is heading for: the stick reaches out on the way)
    for (let j = 0; j < 2; j++) { const a = j ? TA.a1 + TA.a2 : ARM.a1 + ARM.a2; for (let k = 0; k <= 6; k++) m = Math.min(m, lowH(a + A3C + (A3D - A3C) * k / 6)); }
    return top + CLR + 0.1 - m - tiltK * r;
  };
  // travel: turn on the spot (the tracks counter-rotate) toward the goal, then drive, steering by track speed on the way; a final
  // heading turns it on the spot again. Speeds and turn rates ramp. Returns true on arrival.
  function travel(dt) {
    const dx = drv.x - body.x, dz = drv.z - body.z, d = Math.hypot(dx, dz);
    let wantV = 0, wantW = 0;
    if (d > 0.12) {
      let want = Math.atan2(-dz, dx); if (drv.rev) want = wrap(want + Math.PI);
      const e = wrap(want - body.yaw), s = drv.rev ? -1 : 1;
      if (Math.abs(e) > 0.22 && Math.abs(body.speed) < 0.08) { wantW = Math.sign(e) * Math.min(YAWR, Math.sqrt(2 * YACC * Math.abs(e)) * 0.9); }   // turn on the spot first
      else { wantW = clamp(e * 1.1, -YAWR * 0.5, YAWR * 0.5); wantV = s * Math.min(VMAX * (drv.rev ? 0.7 : 1), Math.sqrt(2 * ACC * d) * 0.9 + 0.05) * (Math.abs(e) > 0.22 ? 0 : 1); }
    } else if (drv.final) {
      const e = wrap(drv.yaw - body.yaw);
      if (Math.abs(e) > 0.008 || Math.abs(body.yawV) > 0.01) wantW = Math.sign(e) * Math.min(YAWR, Math.sqrt(2 * YACC * Math.abs(e)) * 0.9);
    }
    body.speed += clamp(wantV - body.speed, -ACC * 1.5 * dt, ACC * dt);
    body.yawV += clamp(wantW - body.yawV, -YACC * dt, YACC * dt);
    const ds = body.speed * dt, dy = body.yawV * dt;
    body.yaw = wrap(body.yaw + dy); body.x += Math.cos(body.yaw) * ds; body.z -= Math.sin(body.yaw) * ds;
    body.dist += ds; body.dl += ds - dy * TRACK; body.dr += ds + dy * TRACK;   // left track (the -z side) slows in a left turn, runs back on the spot
    if (Math.abs(ds) > 1e-5 || Math.abs(dy) > 1e-5) trackMarks(Math.abs(ds - dy * TRACK), Math.abs(ds + dy * TRACK));
    const done = d <= 0.12 && Math.abs(body.speed) < 0.02 && (!drv.final || (Math.abs(wrap(drv.yaw - body.yaw)) <= 0.008 && Math.abs(body.yawV) < 0.01));
    if (done) { body.speed = 0; body.yawV = 0; if (drv.final) { const e = wrap(drv.yaw - body.yaw); body.yaw = drv.yaw; body.dl -= e * TRACK; body.dr += e * TRACK; } }   // the last hair of the turn, on the tracks too
    return done;
  }
  function trackMarks(ml, mr) {
    const fx = Math.cos(body.yaw), fz = -Math.sin(body.yaw);
    if (ml > 1e-5) field.mark(body.x + fz * TRACK, body.z - fx * TRACK, 0.5, Math.min(0.06, ml * 0.7));
    if (mr > 1e-5) field.mark(body.x - fz * TRACK, body.z + fx * TRACK, 0.5, Math.min(0.06, mr * 0.7));
  }
  // hold a full bucket while no truck is ready: up and curled, over the dig side (the trucks never come over the zone or the pit, so a
  // bucket held there is never in a truck's way), high enough to clear a truck's cab; then the swing to the truck when it is in
  function holdPose() {
    tg.sw = op.user && job.n > 2 ? wrap(Math.atan2(-(job.cz - body.z), job.cx - body.x) - body.yaw) : prevSw * 0.5;
    if (anyArc(tg.sw, 0.3)) tg.sw = cur.sw;   // (never over a truck)
    along(tg.sw, CARRY_R, tmp);
    hingeRel(CARRY_R, Math.max(ground(tmp.x, tmp.z) + 3.6, haul ? ground(body.x, body.z) + haul.D.topT + CLR + 0.5 - lowH(-2.8) - tiltK * CARRY_R : 0), A3C);
  }
  // ------------------------------------------------------------------ the dig stroke
  // bucket angle along the fill: eased in, curling shut over the last third
  const sstep = k => k * k * (3 - 2 * k);
  // (the bucket turns with the stick to hold its attitude, and curls under it from the digging angle at the ground to shut (A3C) as the stick comes in, so the scoop rolls in through the whole pull and the breakout only lifts)
  const A3ZE = -56 * Math.PI / 180, A3END = A3C, BRK = 0.7, A3E = PH.dig - T2A, phAt = k => T2A + (T2B - T2A) * k + A3E + ((op.zone ? A3ZE : A3END) - A3E) * k;
  const sk = { r: 9, y: 0, ph: 0, a1: 0, a2: 0 }; let a2c = 0;
  let kT = 0, digSw = 0;   // stroke progress (planned), the bearing of the bite
  // the tip on the stroke at progress k along bearing sw: the stick at its angle for k, the bucket at phAt(k), the teeth at the cut depth
  // there; the boom is whatever holds that (it only makes the small correction). r and the cut depth lean on each other: three rounds.
  function strokeAt(k, sw, o) {
    const t2 = T2A + (T2B - T2A) * k, ph = phAt(k), c = Math.cos(ph), s = Math.sin(ph), tx = TX * c - TY * s, ty = TX * s + TY * c, s2 = Math.sin(t2), c2 = Math.cos(t2);
    let r = o.r || 9;
    for (let i = 0; i < 3; i++) r = (PIN_X + BL * Math.cos(Math.asin(clamp((((digY(sw, r) - rootY) / MS) - ty - SL * s2 - PIN_Y) / BL, -0.97, 0.97))) + SL * c2 + tx) * MS;
    o.a1 = Math.asin(clamp((((digY(sw, r) - rootY) / MS) - ty - SL * s2 - PIN_Y) / BL, -0.97, 0.97)); o.a2 = t2 - o.a1;
    o.r = r; o.y = digY(sw, r) + LIFT * sstep(clamp((k - 0.3) / 0.7, 0, 1)) + (op.zone ? 1.0 * sstep(clamp((k - 0.72) / 0.28, 0, 1)) : BRK * sstep(clamp((k - 0.78) / 0.22, 0, 1))); o.ph = ph; return o;   // (the boom lifts a little through the second half and out as the bucket closes)
  }
  // the same stroke with the stick command only ever moving toward the cab (a2 never extends): where the cut surface drops under the teeth the boom takes the depth, the stick holds
  function strokeMono(k, sw, o, first) {
    strokeAt(k, sw, o); const lift = o.y - digY(sw, o.r);
    a2c = first ? o.a2 : Math.min(a2c, o.a2);
    if (a2c < o.a2 - 1e-6) {
      const a3 = o.ph - (o.a1 + o.a2);   // (the bucket keeps its angle under the stick, so the curl is unchanged)
      let a1 = o.a1, r = o.r;
      for (let i = 0; i < 6; i++) {
        const ph = a1 + a2c + a3, c = Math.cos(ph), s = Math.sin(ph), tx = TX * c - TY * s, ty = TX * s + TY * c;
        a1 = Math.asin(clamp((((digY(sw, r) - rootY) / MS) - ty - SL * Math.sin(a1 + a2c) - PIN_Y) / BL, -0.97, 0.97));
        r = (PIN_X + BL * Math.cos(a1) + SL * Math.cos(a1 + a2c) + tx) * MS;
      }
      const ph = a1 + a2c + a3; o.r = r; o.ph = ph; o.y = digY(sw, r) + lift;
    }
    return o;
  }
  const bearing = (x, z) => wrap(Math.atan2(-(z - body.z), x - body.x) - body.yaw);
  // out over the start of a bite: the stick out, the teeth just over the ground, the bucket at its digging angle
  function hoverPose(sw) { strokeAt(0, sw, sk); along(sw, sk.r, tmp); tg.r = sk.r; tg.y = ground(tmp.x, tmp.z) + 0.9; tg.ph = PH.dig; }
  // the next bite, chosen as the bucket leaves the truck so the arm heads for it on the way back (pre.on: there is one)
  const pre = { on: false, x: 0, z: 0 };
  function planNext() {
    pre.on = false;
    if (!user) { pickSpot(pre); pre.on = true; }
    else if (job.on && !job.done && load < CAP * 0.05 && nextBite(pre, true)) pre.on = true;
  }
  // the carry pose with a truck to clear: the hinge mid-reach, over the truck's top (the lip of the bucket under it) and its rails
  function carryPose(top) { along(tg.sw, CARRY_R, tmp); hingeRel(CARRY_R, Math.max(ground(tmp.x, tmp.z) + 3.6, top + CLR + 0.5 - lowH(-2.8) - tiltK * CARRY_R), A3C); }
  // a full bucket's target: the truck's dump pose when one is in the bay (the boom starts up on the way), else the carry pose
  function loadTarget() {
    const T = haul && haul.ready;
    if (T) carryPose(Math.max(bayArc().top, bedI.floor + haul.heapTop(T)));
    else { const sw = tg.sw; holdPose(); tg.sw = sw; }
  }
  function run(dt) {
    stepT += dt;
    if (haul && step !== 'clear' && step !== 'drive' && step !== 'home') {
      site.armW = null; haul.setCorridor(false); haul.setNext(null);   // the corridor (the held arm, the bay ahead) only stand while it is about to drive or driving
      if (step !== 'plan' && haul.bay !== site.bay) haul.setBay(site.bay);   // a move given up half way: the bay where it stands is still good
    }
    const auto = !op.user;
    switch (step) {
      case 'idle':
        if (load > CAP * 0.15 || halted) tuck(); else if (stepT > 0.4) { tg.ph = PH.open; }   // (stopped: arm in, not hovering over the cut)
        break;
      case 'plan': {   // where to work from, and a bay for the truck there (a candidate or two per frame)
        if (load > CAP * 0.15) holdPose(); else tuck();
        for (let k = 0; k < 6 && step === 'plan'; k++) {   // a few planner steps a frame (each is one candidate pull-up or path: a few ms)
          if (!site.gen) {
            if (site.ci >= site.cands.length) { planFailed(); break; }
            const c = site.cands[site.ci], homeOK = c.home && site.homeBay && haul.staticClear(site.homeBay) >= 0 && zoneOffBay(site.homeBay, c.x, c.z);   // (the home bay, unless today's zone took its ground)
            site.gen = homeOK ? null : haul.findBayG(c.x, c.z, c.yaw, site.bay, P => zoneOffBay(P, c.x, c.z));
            if (!site.gen) { site.park = c; site.next = site.homeBay; go('clear'); break; }
          }
          const r = site.gen.next();
          if (r.done) { site.gen = null; if (r.value) { site.park = site.cands[site.ci]; site.next = r.value; if (site.park.home && !(job.on && !job.done)) site.homeBay = r.value; go('clear'); } else site.ci++; }
        }
        break;
      }
      case 'clear': {   // the trucks out of the way, then drive (or, staying put, the new bay is set at once)
        if (stepT <= dt * 1.5 || site.armW == null) site.armW = wrap(body.yaw + cur.sw);   // the arm holds this world bearing until it has arrived
        { const A = anyArc(wrap(site.armW - body.yaw), 0.35); if (A) { const lo = wrap(A.lo - 0.6), hi = wrap(A.hi + 0.6); site.armW = wrap(body.yaw + (Math.abs(wrap(lo - cur.sw)) < Math.abs(wrap(hi - cur.sw)) ? lo : hi)); } }   // (off any truck's bearing first)
        if (load > CAP * 0.15) holdPose(); else tuck();
        tg.sw = wrap(site.armW - body.yaw);
        for (const T of haul.trucks) if ((T.st === 'out' || T.st === 'in') && haul.nearR(T.p, body.x, body.z) < 10) { tg.sw = cur.sw; tg.y = Math.max(tg.y, cur.y); break; }   // never swing at a truck on the move beside it
        const P = site.park, stay = Math.hypot(P.x - body.x, P.z - body.z) < 0.3 && Math.abs(wrap(P.yaw - body.yaw)) < 0.05;
        if (stay) { haul.setCorridor(false); haul.setBay(site.next); site.bay = haul.bay; site.holdTry = 0; if (site.bay) site.cast = false; afterMove(); break; }
        haul.setBay(null); haul.setCorridor(true, body.x, body.z, P.x, P.z, site.armW); haul.setNext(site.next);   // the body's way, the band the held arm sweeps, and the bay it is going to (a truck may make for it meanwhile)
        if (Math.abs(wrap(cur.sw - tg.sw)) < 0.3 && haul.corridorClear() && !armOverTruck(0.05)) { driveTo(P.x, P.z, P.yaw); go(P.home ? 'home' : 'drive'); }
        else if (stepT > 9) {   // a truck that cannot get out of the way: work from the next spot on the list (planned round it, where it stands)
          haul.setCorridor(false); haul.setNext(null); haul.setBay(site.bay); site.armW = null;
          if (site.cands[site.ci + 1]) { site.ci++; site.gen = null; go('plan'); }
          else if (site.cast || site.fail) {   // nowhere left to work from: the zone is given up (the autopilot takes over again)
            site.cast = false; if (job.on && !job.done) { markDone(false); haul.setZone(job.x, job.z, 0); }
            op.on = false; endOp();
          } else planFailed();
        }
        break;
      }
      case 'home': case 'drive':
        tuck(); if (load > CAP * 0.15) tg.y = Math.max(tg.y, cur.y);
        if (stepT > 0.25 && travel(dt)) {
          if (haul) { haul.setCorridor(false); if (job.done && op.zone && halted) haul.setBay(site.bay); else { haul.setBay(site.next); site.bay = haul.bay; } site.holdTry = 0; if (site.bay) site.cast = false; }   // (stopped short: the bay stays where it was)
          afterMove();
        }
        break;
      case 'reach': {   // out over the bite: swing, stick out, boom set and the bucket to its digging angle, all at once
        digSw = bearing(op.x, op.z); tg.sw = digSw; hoverPose(digSw);
        if (load > CAP * 0.15 && Math.abs(cur.r - tg.r) > 3) { tg.ph = PH.carry; tg.y += 0.9; }   // (a repeat pass with a loaded bucket: it stays curled while the stick reaches out and opens only over the last 3 m, so the heap is not tipped back into the cut)
        if ((Math.abs(wrap(cur.sw - digSw)) < 0.3 && Math.abs(cur.r - tg.r) < 1.2 && cur.y - tg.y < 1.5) || stepT > 6) { site.spins = 0; go('lower'); }
        break;
      }
      case 'lower': {   // the teeth down to the cut as the swing settles; the stroke starts the moment they are at the ground
        digSw = bearing(op.x, op.z); tg.sw = digSw; strokeAt(0, digSw, sk); tg.r = sk.r; tg.y = sk.y; tg.ph = PH.dig;
        if ((tip.y - ground(tip.x, tip.z) < 0.45 && Math.abs(wrap(cur.sw - digSw)) < 0.05 && Math.abs(vel.sw) < 0.2 && Math.abs(cur.r - sk.r) < 0.6 && cvel[0] > -0.02 && cur.ph < PH.dig + 0.2) || stepT > 3) { kT = 0; op.took = 0; go('drag'); }
        break;
      }
      case 'drag': {   // the stroke: stick in from 40 degrees out to vertical, the bucket curling, the boom holding the depth
        const cap = capNow(), kS = (ARM.a1 + ARM.a2 - T2A) / (T2B - T2A);
        kT = Math.min(1, kT + dt / (op.zone ? TDZ : TD) * (load >= cap * 0.98 ? 2 : 1), stepT < (op.zone ? TDZ : TD) * 1.6 ? Math.max(kT, kS + 0.14) : 1);   // (held back while the stick lags, for a while only: a guard holding the pose up must not stall the stroke; a full bucket finishes at twice the pace)
        tg.sw = digSw; (op.zone ? strokeMono(kT, digSw, sk, stepT <= dt * 1.5) : strokeAt(kT, digSw, sk)); tg.r = sk.r; tg.y = sk.y; tg.ph = sk.ph;
        if (kT >= 1) {
          if (op.zone && op.took < 0.04 && job.bi >= 0) markDead(job.bi);   // that spot will not cut: stop trying it
          // a zone bite goes on with the next spot in reach until the bucket is well filled (two more passes at most)
          if (op.zone && !auto && op.passes < 2 && load < cap * 0.6 && tip.y - ground(tip.x, tip.z) > 0.25 && job.on && !job.done && nextBite(pick0, true)) { op.passes++; op.x = pick0.x; op.z = pick0.z; mark('dig', op.x, op.z); go('reach'); }
          else go('curl');
        }
        break;
      }
      case 'curl': {   // breakout: the bucket curls shut and the boom lifts out of the cut; the swing starts as soon as the teeth are clear and the bucket holds the load
        tg.sw = digSw; loadTarget();
        if (tip.y - ground(tip.x, tip.z) > 0.2 && ARM.a3 < A3C + 0.7) endOp();   // (the teeth are out of the cut and the bucket holds the load: the swing starts, the boom and the curl go on)
        break;
      }
      case 'hold':   // a full bucket and no truck in the bay: wait, up and ready
        holdPose();
        // the bay no longer takes a truck (a zone over it): find one (once per hold; toward the zone, else from home)
        if (haul && site.cast) { if (stepT > 0.3 && castSpot()) go('cast'); break; }   // no bay for this zone: every load goes beside the machine
        if (haul && stepT > 0.5 && !site.holdTry && !bayGood()) { site.holdTry = 1; if (job.on && !job.done) relocate(job.cx, job.cz); else relocate(0, 0, true); break; }
        // no truck on its way for a long while: side-cast it on the ground (as an operator would) and get on with the dig
        if (haul && stepT > (haul.queued ? HOLD_CAST * 1.3 : HOLD_CAST) && (!haul.coming || haul.coming.full || stepT > HOLD_CAST * 3) && castSpot()) { go('cast'); break; }
        if (haul && haul.ready && stepT > 0.3) go('swing');
        else if (!haul && stepT > 0.2) { go('dump'); }
        break;
      case 'cast': {   // swing out to the side-cast spot, low over the ground, then open
        tg.sw = cast.sw; along(cast.sw, cast.r, tmp); hingeRel(cast.r, ground(tmp.x, tmp.z) + 3.4, A3C);
        if (anyArc(cur.sw, 0.2) || anyArc(tg.sw, 0.3)) { tg.y = Math.max(tg.y, cur.y); }
        if ((near(1.5) && stepT > 0.3) || stepT > 4) { along(cur.sw, cur.r, tmp); dumpAt.x = tmp.x; dumpAt.z = tmp.z; dumpAt.on = true; cast.on = true; go('dump'); }
        break;
      }
      case 'swing': {   // boom up, stick in and swing together; the bucket opens as the swing arrives
        const T = haul && haul.ready; if (!T) { go('hold'); break; }
        const D = dropPoint(T), top = Math.max(bayArc().top, bedI.floor + haul.heapTop(T));
        tg.sw = D.sw; const e = Math.abs(wrap(cur.sw - D.sw));
        if (e > 0.9) carryPose(top); else hingeRel(D.r - 0.35, hingeOver(top, D.r), A3C);   // (carried tucked, the stick reaches out and the boom tops out over the last 50 degrees)
        if (e < 0.36 && Math.hypot(hinge.r - hinge.tr, hinge.y - hinge.ty) < 0.45) { dumpAt.x = D.x; dumpAt.z = D.z; dumpAt.on = true; go('dump'); }   // (the last 20 degrees of the swing)
        break;
      }
      case 'dump': {   // open over the body as the swing comes to rest: the load leaves as it stops
        if (haul && haul.ready && !cast.on) { const top = Math.max(bayArc().top, bedI.floor + haul.heapTop(haul.ready)); tg.sw = drop.sw; hingeRel(drop.r - 0.35, hingeOver(top, drop.r), A3D); if (load > 0.001 && hinge.ty - hinge.y > 0.3) hingeRel(drop.r - 0.35, hingeOver(top, drop.r), Math.min(ARM.a3, A3C + 0.3)); }   // (the bucket opens once the hinge is up: opening swings the teeth down through the rails)
        else { if (stepT <= dt * 1.5) { dumpH.r = hinge.r; dumpH.y = hinge.y; } hingeRel(dumpH.r, dumpH.y, A3D); }   // (a side cast: the hinge holds where it is, the bucket opens around it)
        if ((load <= 0.001 && stepT > 0.7 && (cast.on || ARM.a3 > A3D - 0.12)) || stepT > 4.5) go('back');   // (the bucket is open all the way before it goes back)
        break;
      }
      case 'back': {   // swing back to the next bite with the boom down, the stick out and the bucket turning to its digging angle, all at once
        if (stepT <= dt * 1.5) planNext();
        const S = bayArc(), over = S.on && inArc(cur.sw, S, 0.15);
        tg.sw = pre.on ? bearing(pre.x, pre.z) : wrap(prevSw * (op.user ? 0 : 1) + (op.user && job.n > 2 ? wrap(Math.atan2(-(job.cz - body.z), job.cx - body.x) - body.yaw) : 0));
        for (const A of trucksArcs()) if (A.on && inArc(tg.sw, A, 0.2)) { const mid = (A.lo + A.hi) / 2; tg.sw = wrap(wrap(tg.sw - mid) < 0 ? A.lo - 0.35 : A.hi + 0.35); }   // never back over a truck
        if (over) tg.y = Math.max(tg.y, S.top + 1.6); else hoverPose(tg.sw);   // (up out of the body first: the stick and the bucket hold what the dump left)
        if (!over && stepT > 0.4) endOp();
        break;
      }
    }
  }
  function afterMove() {   // arrived (or the bay is set without moving): carry on with the op
    if (!op.on) { go('idle'); return; }
    if (op.kind === 'load' || load > CAP * 0.15) { op.kind = 'load'; go(haul && haul.ready ? 'swing' : 'hold'); return; }
    if (op.zone && job.done) { op.on = false; endOp(); return; }   // stopped on the way: no bite
    if (op.zone && job.on && !job.done) { if (nextBite(pick0, true) || nextBite(pick0)) { op.x = pick0.x; op.z = pick0.z; mark('dig', op.x, op.z); } }
    const d = Math.hypot(op.x - body.x, op.z - body.z);
    if (d < (op.zone ? ZNEAR : RMIN) || d > (op.zone ? ZFAR : RMAX)) { op.on = false; endOp(); return; }
    go('reach');
  }
  function planFailed() {   // no working spot with a truck bay for this zone: try to dig it from home; else dig it with no truck (side-cast)
    site.gen = null;
    if (job.on && !job.done && !site.fail) { site.fail = 1; site.cands = [{ x: home.x, z: home.z, yaw: home.yaw, home: true }]; site.ci = 0; return; }
    if (job.on && !job.done && site.first) { site.cast = true; site.park = site.first; site.next = null; go('clear'); return; }   // the visitor's zone is never dropped for want of a bay
    if (job.on && !job.done) { markDone(false); if (haul) haul.setZone(job.x, job.z, 0); }   // dropped: its ground is the trucks' again
    op.on = false; endOp();
  }

  // ------------------------------------------------------------------ servos + guards + IK
  // ground guard: outside a bite no point of the bucket comes within CLR of the ground (inside one, the hinge stays out of it); truck
  // guard: over a truck (its bearing and range, grown a little) the whole bucket stays CLR over its rails or its load. Both look a
  // fraction of a second ahead, so the arm rises before it gets there; and a swing that would carry a low bucket over a truck
  // waits at the edge of the truck's bearing until the boom has it high enough.
  const gq = { x: 0, z: 0 }, LAT = [0, -0.55, 0.55];
  function bucketFloor(sw, r, pe, bite) {   // lowest tip height (world y) that keeps the bucket clear at (sw, r) with angle pe
    const c = Math.cos(pe), s = Math.sin(pe), a = body.yaw + sw, lx = -Math.sin(a), lz = -Math.cos(a); let f = -1e9;
    for (let i = 0; i < BKP.length; i++) {
      if (bite && i) continue;   // in a bite only the hinge (point 0) has to stay out of the ground
      const px = BKP[i][0] - TX, py = BKP[i][1] - TY, dx = (px * c - py * s) * MS, dy = (px * s + py * c) * MS;
      along(sw, r + dx, gq);
      for (const w of LAT) { const g = ground(gq.x + lx * w * MS, gq.z + lz * w * MS); f = Math.max(f, g + (bite ? 0.12 : CLR) - dy - tiltK * r); }   // (the machine sits tilted on the slope: the arm reaches lower or higher than the model says, in proportion to its reach)
    }
    return f;
  }
  function lowest(pe) { const c = Math.cos(pe), s = Math.sin(pe); let m = 1e9; for (const [bx, by] of BKP) m = Math.min(m, ((bx - TX) * s + (by - TY) * c) * MS); return m; }
  let lowLock = 1, lastF = 0, tiltK = 0;
  // lowest point of the bucket (under the tip) anywhere on the turn from angle p0 to p1: the opening bucket swings through angles in between
  function lowestTurn(p0, p1) { let m = 1e9; for (let k = 0; k <= 4; k++) m = Math.min(m, lowest(p0 + (p1 - p0) * k * 0.25)); return m; }
  function guard(dt) {
    tiltK += ((cur.r > 1 ? (tip.y - cur.y) / cur.r : 0) - tiltK) * Math.min(1, dt / 0.4);   // (the real tip of the last frame against the model's: the tilt of the body)
    const bite = step === 'lower' || step === 'drag' || step === 'curl';
    const la = 0.45, swA = cur.sw + vel.sw * la, rA = cur.r + vel.r * la;
    const peA = ARM.pe + clamp(tg.ph - ARM.pe, -0.5, 0.5);   // the bucket on its way open (or shut): its back swings down first
    let f = Math.max(bucketFloor(cur.sw, cur.r, ARM.pe, bite), bucketFloor(swA, rA, ARM.pe, bite), bucketFloor(cur.sw, cur.r, peA, bite), bucketFloor(tg.sw, tg.r, tg.ph, bite && step !== 'curl'));
    // the boom does not lower while the bucket is at its floor here (the cylinders are not synchronised: a stick pulled in fast would
    // otherwise dip the bucket into the ground on the way to a tucked pose); the stick and the curl go on, the boom follows once clear
    lowLock += ((bite ? 1 : clamp((cur.y + Math.min(0, vel.y) * 0.55 - Math.max(bucketFloor(cur.sw, cur.r, ARM.pe, bite), bucketFloor(swA, rA, ARM.pe, bite)) - 0.1) / 0.6, 0, 1)) - lowLock) * Math.min(1, dt / 0.2);   // (1 = free, 0 = held: the boom's lowering eases off as the bucket nears its floor; filtered, or the loop through the speed chatters frame to frame)
    // a truck: over its bearing (and out as far as it is), the bucket's lowest point stays CLR over its top
    for (const S of trucksArcs()) {
      if (!S.on) continue;
      const need = S.top + CLR - Math.min(lowest(ARM.pe), lowest(tg.ph)) - tiltK * cur.r;
      const inNow = inArc(cur.sw, S, 0.1) && cur.r + 1.6 >= S.rMin, inSoon = inArc(swA, S, 0.1) && rA + 1.6 >= S.rMin;
      if (inNow || inSoon) f = Math.max(f, need);
      // the swing waits at the edge of the truck's bearing while the bucket is still too low to cross
      if (!inNow && cur.y < need - 0.05 && Math.max(cur.r, tg.r) + 1.6 >= S.rMin) {
        const dir = Math.sign(wrap(tg.sw - cur.sw)), edge = wrap(dir > 0 ? S.lo - 0.12 : S.hi + 0.12), gap = wrap(edge - cur.sw) * dir;
        if (dir && gap > 0 && wrap(tg.sw - edge) * dir > 0) { tg.sw = wrap(edge - dir * 0.02); tg.y = Math.max(tg.y, need + 0.2); }   // hold at the edge (the servo brakes onto it) while the boom lifts
      }
    }
    lastF = f; if (tg.y < f) tg.y = f;
  }
  // after the arm moved: where the bucket really is, in the world (the machine sits tilted on the ground, the ground may have risen under
  // it). Any point of it in the ground (outside a bite; inside one, the hinge) or in a truck's top lifts it: the boom cylinder takes the
  // difference at once but never past its own speed cap (and the guards raise the target, so the planner is already lifting).
  const wp = new THREE.Vector3(), BKW = []; for (const [x, y] of BKP) for (const z of [-0.62, 0, 0.62]) BKW.push([x, y, z]);
  function settle(dt) {
    const bite = step === 'lower' || step === 'drag' || step === 'curl';
    exc.root.updateMatrixWorld(true);
    let lift = 0;
    const A = trucksArcs(), over = A.filter(S => S.on && inArc(cur.sw, S, 0.14));
    for (let i = 0; i < BKW.length; i++) {
      if (bite && i > 2) continue;   // a bite: the hinge only (the first three are the hinge, across the bucket)
      wp.set(BKW[i][0], BKW[i][1], BKW[i][2]); exc.bucket.localToWorld(wp);
      lift = Math.max(lift, ground(wp.x, wp.z) + (bite ? 0.1 : 0.08) - wp.y);
      for (const S of over) if (Math.hypot(wp.x - body.x, wp.z - body.z) >= S.rMin - 0.3) lift = Math.max(lift, S.top + 0.08 - wp.y);
    }
    if (lift <= 1e-3) return;
    qaLift.n++; qaLift.max = Math.max(qaLift.max, lift);
    tg.y = Math.max(tg.y, cur.y + lift * 1.2 + 0.05); liftReq = lift;   // the plan lifts with it, and the boom is told to take it at full speed
  }
  const tipY = (o, pe) => o.hy + TURY + TX * Math.sin(pe) + TY * Math.cos(pe);
  // the swing servo (the arm has its own, below): speed and acceleration limits, easing in and out
  function servo(dt) {
    const loaded = load > CAP * 0.15, vm = SV.sw[0] * (loaded ? LOADED : 1) * flow, am = SV.sw[1];
    const e = wrap(tg.sw - cur.sw);
    const vd = Math.sign(e) * Math.min(vm, Math.sqrt(2 * am * Math.abs(e)) * BRK, KP * Math.abs(e));
    vel.sw += clamp(vd - vel.sw, -am * dt, am * dt);
    let d = vel.sw * dt; if (Math.abs(d) > Math.abs(e) && d * e > 0 && Math.abs(vel.sw) <= am * dt * 1.01) { d = e; vel.sw = 0; }   // settle (a slow arrival only: a fast one brakes on)
    cur.sw = wrap(cur.sw + d);
  }
  // task targets (reach, height, bucket angle) -> joint targets (the solver, inside the joint box) -> cylinder length targets
  function armTargets() {
    solveArm(tg.r / MS, (tg.y - rootY) / MS, tg.ph, TA, LW);
    excFK(TA.a1, TA.a2, TA.a3, fk);
    if (fk.closed && Number.isFinite(fk.L1 + fk.L2 + fk.L3)) { ctg[0] = fk.L1; ctg[1] = fk.L2; ctg[2] = fk.L3; }
  }
  // one cylinder to its target: a velocity cap per direction (shared flow, cushioned at the stroke ends), an acceleration cap, and the
  // braking curve onto the target (as hard as it accelerates). Returns the speed the pumps are asked for (for the flow share).
  function cylWant(c) {
    const e = ctg[c] - cyl[c], up = e > 0, k = CKEY[c], st = EXC_LIMITS.strokes[k], edge = up ? EXC_LIMITS.lmax[k] - cyl[c] : cyl[c] - EXC_LIMITS.lmin[k];
    const am = Math.max(CAPS[c][0], CAPS[c][1]) / RAMP, cap = CAPS[c][up ? 0 : 1] * clamp(edge / (CUSH * st), 0.15, 1);
    return Math.abs(e) < 1e-4 ? 0 : Math.sign(e) * Math.min(cap, Math.sqrt(2 * am * Math.abs(e)) * BRK, KP * Math.abs(e));
  }
  const vdw = [0, 0, 0];
  function armServo(dt) {
    armTargets();
    if (liftReq > 0) { ctg[0] = Math.max(ctg[0], Math.min(EXC_LIMITS.lmax.boom, cyl[0] + 0.02 + liftReq * 0.05)); liftReq = 0; }   // (a pose touching the ground: the boom extends at full speed)
    let act = 0; for (let c = 0; c < 3; c++) { vdw[c] = cylWant(c); if (Math.abs(vdw[c]) > 0.25 * CAPS[c][vdw[c] > 0 ? 0 : 1]) act++; }
    if (lowLock < 1 && vdw[0] < 0) vdw[0] *= lowLock;   // (see guard: the boom does not lower at the floor)
    if (Math.abs(wrap(tg.sw - cur.sw)) > 0.06 || Math.abs(vel.sw) > 0.25) act++;
    flow += ((act >= 3 ? SHARE : 1) - flow) * Math.min(1, dt / 0.3);   // (the share eases in and out: no step in any speed)
    for (let c = 0; c < 3; c++) {
      const am = Math.max(CAPS[c][0], CAPS[c][1]) / RAMP, e = ctg[c] - cyl[c], up = vdw[c] > 0 || (vdw[c] === 0 && cvel[c] > 0);
      const vd = Math.sign(vdw[c]) * Math.min(Math.abs(vdw[c]), CAPS[c][vdw[c] > 0 ? 0 : 1] * flow);
      cvel[c] += clamp(vd - cvel[c], -am * dt, am * dt);
      let d = cvel[c] * dt; if ((Math.abs(d) > Math.abs(e) && d * e > 0 && Math.abs(cvel[c]) <= 0.012)) { d = e; cvel[c] = 0; }   // settle on the target (a slow arrival only: a faster one overshoots a millimetre and brakes, no step in the speed)
      cyl[c] += d;
    }
    armPose();
  }
  // cylinder lengths -> joint angles (each cylinder alone fixes one joint: Newton from the last angle), then the real tip from the joints
  const fBoom = a => excFK(a, 0, 0, fk2).L1, fStick = a => excFK(0, a, 0, fk2).L2, fBucket = a => (excFK(0, 0, a, fk2), fk2.closed ? fk2.L3 : NaN);
  function inv(fn, L, a, lo, hi) {
    for (let i = 0; i < 6; i++) {
      const v = fn(a), s = (fn(a + 1e-5) - v) / 1e-5, da = (L - v) / s;
      if (!(Math.abs(da) < 1)) break;
      a = clamp(a + da, lo, hi); if (Math.abs(da) < 1e-10) break;
    }
    return a;
  }
  function armPose() {
    ARM.a1 = inv(fBoom, cyl[0], ARM.a1, EXC_LIMITS.a1[0], EXC_LIMITS.a1[1]); ARM.a2 = inv(fStick, cyl[1], ARM.a2, EXC_LIMITS.a2[0], EXC_LIMITS.a2[1]); ARM.a3 = inv(fBucket, cyl[2], ARM.a3, EXC_LIMITS.a3[0], EXC_LIMITS.a3[1]);
    ARM.pe = ARM.a1 + ARM.a2 + ARM.a3;
  }
  // after the pose is set: the real tip (reach and height over the ground plane, world m) and bucket angle, and the speeds they move at
  const lastTip = { r: 0, y: 0 }, hinge = { r: 0, y: 0, tr: 0, ty: 0 };   // the real hinge (stick end), and the hinge target the last hingeRel asked for
  function readTip(dt) {
    excFK(ARM.a1, ARM.a2, ARM.a3, fk); const pe = ARM.pe, c = Math.cos(pe), s = Math.sin(pe);
    const r = (fk.hx + TX * c - TY * s) * MS, y = rootY + tipY(fk, pe) * MS;
    if (dt > 0) { vel.r += ((r - lastTip.r) / dt - vel.r) * 0.5; vel.y += ((y - lastTip.y) / dt - vel.y) * 0.5; }
    cur.r = lastTip.r = r; cur.y = lastTip.y = y; cur.ph = pe; hinge.r = fk.hx * MS; hinge.y = rootY + (fk.hy + TURY) * MS;
  }
  function ik() { exc.setArm(ARM.a1, ARM.a2, ARM.a3, cur.sw); }

  // ------------------------------------------------------------------ ground contact: carve, fill, and the load into the truck
  // the floor under the teeth: in a zone op only the zone is cut (down to its floor); otherwise grade - OVER
  const floorFn = (x, z) => (op.zone ? (inJob(x, z) ? zfloor(x, z) : 1e9) : hD(x, z) - OVER);
  let emitAcc = 0;
  // is the bucket over the truck's body (its footprint grown a little)? the load only pours there
  function overBody(T) { haul.bed(T, bedI); const dx = tip.x - bedI.x, dz = tip.z - bedI.z; return Math.abs(dx * bedI.ux + dz * bedI.uz) < bedI.len / 2 + 0.5 && Math.abs(-dx * bedI.uz + dz * bedI.ux) < bedI.w + 0.5; }
  function contact(dt, t) {
    exc.root.updateMatrixWorld(true); exc.tip.getWorldPosition(tip);
    const g = ground(tip.x, tip.z), cap = capNow();
    if (tip.y < g - 0.02 && load < cap && cur.ph < -0.6 && (step === 'lower' || step === 'drag' || step === 'curl')) {
      const rem = field.lower(tip.x, tip.z, op.zone ? ZR : 0.85, tip.y, floorFn, Math.min(cap - load, cap * dt * (op.zone ? ZFILL : 0.225)));   // fills in about 4.4 s of cutting (the stroke is TD)
      load += rem; op.took += rem; emitAcc += rem * 30 / (op.zone ? ZK : 1);
      while (emitAcc > 1) { // clods spill over the lip, dust puffs off the cut
        emitAcc -= 1; const a = rand() * 6.283, sp = 0.6 + rand() * 1.4;
        parts.emit(t, tip.x, g + 0.1, tip.z, Math.cos(a) * sp, 1.5 + rand() * 2.2, Math.sin(a) * sp, 1.2, g - 0.05, 1);
        if (rand() < 0.35) parts.emit(t, tip.x + (rand() - 0.5), g + 0.2, tip.z + (rand() - 0.5), (rand() - 0.5) * 0.6, 0.3, (rand() - 0.5) * 0.6, 2.2, -99, 0);
      }
    }
    // the bucket opens: over the truck the load pours into its body (counted as a pass when the bucket is empty); with no truck
    // kit it falls on the ground under the teeth (the old spoil pile behaviour)
    if (cur.ph > -0.6 && load > 0 && step === 'dump' && (cast.on || !haul || !haul.ready || overBody(haul.ready))) {
      const T = !cast.on && haul && haul.ready, dv = Math.min(load, cap * dt * 1.25); load -= dv;
      if (T) {
        poured += dv; const fy = bedI.floor + haul.heapTop(T) * 0.7, n = 2 + Math.round(dv * 50);
        for (let i = 0; i < n; i++) parts.emit(t, tip.x + (rand() - 0.5) * 1.1, tip.y + rand() * 0.4, tip.z + (rand() - 0.5) * 1.1, (rand() - 0.5) * 1.0, -0.5 - rand() * 1.5, (rand() - 0.5) * 1.0, 1.5, fy, 1);
        if (rand() < 0.4) parts.emit(t, tip.x, fy + 0.4, tip.z, (rand() - 0.5) * 0.8, 0.35, (rand() - 0.5) * 0.8, 2.6, -99, 0);
        if (load <= 0.001) { haul.deposit(T, poured, dumpAt.x, dumpAt.z, clamp(poured / cap, 0.3, 1)); poured = 0; load = 0; }
      } else {
        if (!dumpAt.on) { dumpAt.x = tip.x; dumpAt.z = tip.z; dumpAt.on = true; }
        field.raise(dumpAt.x, dumpAt.z, 1.7, dv); relaxT = 1.2;
        const n = 2 + Math.round(dv * 60);
        for (let i = 0; i < n; i++) parts.emit(t, tip.x + (rand() - 0.5) * 1.1, tip.y + rand() * 0.4, tip.z + (rand() - 0.5) * 1.1, (rand() - 0.5) * 1.2, -0.5 - rand() * 1.5, (rand() - 0.5) * 1.2, 1.6, g + 0.05, 1);
      }
    }
    if (load <= 0 && !poured) { dumpAt.on = false; if (step !== 'dump') cast.on = false; }
    if (relaxT > 0) { relaxT -= dt; field.relax(dumpAt.x, dumpAt.z, 3.2, 2); }
    showLoad(clamp(load / cap, 0, 1));
  }
  // the bucket's load as it shows (0 empty .. 1 full): the points inside it and the heap. The Planning simulation drives it too (sol-plan.js).
  function showLoad(f) {
    loadMat.opacity = clamp(f * 1.6, 0, 1); loadPts.scale.setScalar(0.6 + 0.4 * f);
    heap.visible = f > 0.02; if (heap.visible) { const e = Math.sqrt(f); heap.scale.set(0.75 + 0.25 * e, 0.15 + 0.85 * e, 0.8 + 0.2 * e); }
  }

  // ------------------------------------------------------------------ body on the ground
  function seat() {
    const x = body.x, z = body.z, e = 1.8, fx = Math.cos(body.yaw), fz = -Math.sin(body.yaw);
    const gF = ground(x + fx * e, z + fz * e), gB = ground(x - fx * e, z - fz * e), gR = ground(x - fz * e, z + fx * e), gL = ground(x + fz * e, z - fx * e);
    rootY = (gF + gB + gR + gL) / 4 - 0.1;
    const r = exc.root; r.position.set(x, rootY, z); r.rotation.set(-Math.atan((gR - gL) / (2 * e)) * 0.7, body.yaw, Math.atan((gF - gB) / (2 * e)) * 0.7);
    if (exc.setTracks) exc.setTracks(body.dl / MS, body.dr / MS); else exc.setDrive(body.dist / MS);
  }

  // ------------------------------------------------------------------ the phone demo (no pointer: it draws zones itself)
  // phase: wait (nothing drawn) | draw (corners going down, a cursor gliding along the live edge) | dig (the zone is the
  // machine's job, exactly like a visitor's) | hold (dug: the tag shows 100%) | heal (outline fades, the ground eases back
  // to how it was) -> wait. A new zone only starts while the dig view is showing.
  let shown = false;
  const demo = { phase: 'wait', t: -DEMO.first + DEMO.rest, n: 0, k: 0, x: new Float32Array(6), z: new Float32Array(6), T: 0.75, spot: Math.floor(rand() * DSPOT.length), cycles: 0,
    sp: new Float32Array(24), ns: 0, bx0: 0, bz0: 0, bx1: 0, bz1: 0, cx: 0, cz: 0 };
  // the desktop intro: on while it may still run, ctl while it holds the controls (hint hidden), view: the section is in view,
  // a/x/z/press: the cursor sprite (alpha, world point, clock time of the last press) for the HUD
  const gesture = '';   // (the ?dig=click flag is retired: a plain click now digs the default zone)
  void gestureCfg;
  const intro = { on: !!(interactive && introCfg && introCfg.on), ctl: false, view: true, a: 0, x: 0, z: 0, press: -9, out: 3.5 };
  intro.ctl = intro.on;
  const introEnd = () => { if (intro.ctl) { intro.ctl = false; if (introCfg.done) introCfg.done(); } };   // handed over (or cancelled): once
  // the intro's spot: the farthest one from the machine that is still in comfortable reach (never a corner behind the tracks)
  function farSpot() {
    const P = SITE.pit, c = Math.cos(P.rot), s = Math.sin(P.rot); let bi = 0, bd = -1;
    for (let i = 0; i < DSPOT.length; i++) { const d = Math.hypot(P.x + DSPOT[i][0] * c + DSPOT[i][1] * s - body.x, P.z - DSPOT[i][0] * s + DSPOT[i][1] * c - body.z); if (d <= 9.6 && d > bd) { bd = d; bi = i; } }
    return bi;
  }
  // a quad near a pit spot, jittered, every corner clamped into reach (the same clamp as a visitor's click)
  function demoPlan() {
    const P = SITE.pit, c = Math.cos(P.rot), s = Math.sin(P.rot), S = DSPOT[demo.spot = intro.on ? farSpot() : (demo.spot + 1 + (rand() < 0.3 ? 1 : 0)) % DSPOT.length];
    const lx = S[0] + (rand() - 0.5) * 1.2, lz = S[1] + (rand() - 0.5) * 1.2, cx = P.x + lx * c + lz * s, cz = P.z - lx * s + lz * c;
    // the desktop stage is wide: a bigger patch reads
    const jit = intro.on ? 0.3 : 0.7, sz = intro.on ? 1.35 : 1, hx = (1.9 + rand() * 0.6) * sz, hz = (1.4 + rand() * 0.5) * sz, r = (rand() - 0.5) * 1.0, rc = Math.cos(r), rs = Math.sin(r);
    const n = 4, rot = Math.floor(rand() * 4);   // start on any corner, always the same way round
    for (let i = 0; i < n; i++) {
      const q = (i + rot) % 4, a = q === 0 || q === 3 ? -1 : 1, b = q < 2 ? -1 : 1;
      const ax = a * hx + (rand() - 0.5) * jit, az = b * hz + (rand() - 0.5) * jit;
      const p = { x: cx + ax * rc + az * rs, z: cz - ax * rs + az * rc };
      if (intro.on) { const bx = p.x - body.x, bz = p.z - body.z, bd = Math.hypot(bx, bz); if (bd < 4.8) { p.x = body.x + bx / bd * 4.8; p.z = body.z + bz / bd * 4.8; } }   // the intro keeps clear of the tracks
      reachable(p); offTrucks(p);
      if (i) { const dx = p.x - demo.x[0], dz = p.z - demo.z[0], d = Math.hypot(dx, dz); if (d > ZEXT) { p.x = demo.x[0] + dx / d * ZEXT; p.z = demo.z[0] + dz / d * ZEXT; } }
      demo.x[i] = p.x; demo.z[i] = p.z;
    }
    demo.n = n; demo.k = 0; demo.cx = cx; demo.cz = cz;
  }
  const ease = k => k * k * (3 - 2 * k);
  function demoBox() {   // the demo zone's bounds (what heals back)
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < job.n; i++) { x0 = Math.min(x0, job.x[i]); x1 = Math.max(x1, job.x[i]); z0 = Math.min(z0, job.z[i]); z1 = Math.max(z1, job.z[i]); }
    demo.bx0 = x0; demo.bx1 = x1; demo.bz0 = z0; demo.bz1 = z1;
  }
  function demoTick(dt, t) {
    const D = demo, I = intro, P = I.on ? INTRO : DEMO; D.t += dt;
    switch (D.phase) {
      case 'wait': {
        const ready = shown && (!I.on || I.view);
        if (I.on && !ready) D.t = 0;   // the intro waits until the dig view is showing and in view
        if (ready && D.t > (I.on ? INTRO.wait : DEMO.rest)) { demoPlan(); D.phase = 'draw'; D.t = 0; D.T = I.on ? INTRO.first : DEMO.corner[0] + rand() * (DEMO.corner[1] - DEMO.corner[0]); }
        break;
      }
      case 'draw': {
        if (!shown || (I.on && !I.view)) { cancelDraw(); draw.hov = false; D.phase = 'wait'; D.t = 0; break; }   // the tab changed / scrolled away mid-draw: start over when it is back
        const last = D.k >= D.n, nx = last ? D.x[0] : D.x[D.k], nz = last ? D.z[0] : D.z[D.k];
        if (D.k > 0) { // the cursor glides from the last corner to the next (to the first one to close), the live edge with it
          const px = D.x[D.k - 1], pz = D.z[D.k - 1], g = ease(Math.min(1, D.t / ((last ? P.snap + 0.3 : D.T) * 0.8)));
          draw.hx = px + (nx - px) * g; draw.hz = pz + (nz - pz) * g; draw.hov = true; draw.snap = last && g > 0.98; draw.ver++;
          I.x = draw.hx; I.z = draw.hz;   // the sprite rides the live edge's own path
        } else { const g = ease(Math.min(1, D.t / (D.T * 0.85))); I.x = D.cx + (nx - D.cx) * g; I.z = D.cz + (nz - D.cz) * g; }   // to the first corner from the middle of the patch
        if (last) { if (D.t > P.snap + 0.65) { draw.hov = false; field.keep(); D.ns = 0; I.press = t; if (closeZone()) { D.phase = 'dig'; D.t = 0; introEnd(); } else { D.phase = 'wait'; D.t = 0; } } }
        else if (D.t > D.T) { // the next corner goes down
          const n0 = draw.n; I.press = t; addCorner(nx, nz); D.k++; D.t = 0; D.T = P.corner[0] + rand() * (P.corner[1] - P.corner[0]);
          if (job.on && !job.done && !draw.n) { D.phase = 'dig'; D.t = 0; introEnd(); }   // it closed on the first corner by itself
          else if (draw.n === n0) { cancelDraw(); D.phase = 'wait'; }   // a corner refused (too close): try another zone
        }
        break;
      }
      case 'dig':
        if (!job.done && D.t > DEMO.cap) stopJob();   // a zone never drags on: wrap it up
        if (job.done && !op.on) { D.phase = 'hold'; D.t = 0; }
        break;
      case 'hold':
        if (D.t > DEMO.hold) { D.phase = 'heal'; D.t = 0; job.on = false; job.ver++; if (haul) haul.setZone(job.x, job.z, 0); marks[0].out = Math.min(marks[0].out, t); demoBox(); }
        break;
      case 'heal': { // the outline fades while the cut eases back; t < 0: a bite still landing
        if (D.t < 0) break;
        const a = 1 - Math.exp(-dt * 2.6);
        field.heal(D.bx0, D.bz0, D.bx1, D.bz1, 2.4, a);
        if (D.t > DEMO.heal) { D.phase = I.on ? 'off' : 'wait'; D.t = 0; D.cycles++; job.demo = false; if (I.on) I.on = false; }
        break;
      }
    }
  }
  // the visitor took over (first pointerdown or Esc on the stage) while the intro runs. Still drawing: the half-drawn zone is
  // cleared, nothing else was touched. Already digging (handed over): the dig stops where it is (the bite in the bucket curls
  // and goes to the truck), the outline fades and the cut heals back on its own clock, so their own zone starts on clean ground.
  function introCancel() {
    const D = demo, I = intro;
    if (!I.on) return;
    if (I.ctl) { if (D.phase === 'draw') { cancelDraw(); draw.hov = false; } D.phase = 'off'; I.on = false; I.out = 14; introEnd(); return; }   // a cancel drops the sprite at once
    if (D.phase === 'dig' || D.phase === 'hold') {
      demoBox(); stopJob(); job.on = false; job.ver++; if (haul) haul.setZone(job.x, job.z, 0); marks[0].out = Math.min(marks[0].out, clock());
      D.phase = 'heal'; D.t = -INTRO.grace;
    }
  }

  // ------------------------------------------------------------------ pointer (desktop only): click = press + release within CLICK_PX
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hit = new THREE.Vector3(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let armed = false, downId = -1, downX = 0, downY = 0, moved = 0, downScroll = 0;
  // where the pointer is over the ground (for the preview): ok = a click here digs the zone as shown, soft = the zone was moved or made smaller to fit
  const hover = { on: false, x: 0, y: 0, z: 0, ok: false, soft: false, ver: 0 };
  // the ground under a screen point, or null when the ray misses it (above the horizon)
  function pick(e) {
    const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera); plane.constant = -rootY;
    let ok = false;
    for (let k = 0; k < 5; k++) { if (!ray.ray.intersectPlane(plane, hit)) break; ok = true; plane.constant = -ground(hit.x, hit.z); }
    return ok && hit.distanceTo(camera.position) < 400 ? hit : null;
  }
  let cursorNow = '';
  const setCursor = c => { if (c !== cursorNow) { cursorNow = c; canvas.style.cursor = c; } };
  const dragA = { on: false, x: 0, z: 0 };
  const hold = { on: false, x: 0, y: 0 };   // after a click the preview stays off until the pointer has moved a little (it would sit on the new outline)
  // the hover preview: the zone a click here would dig (dim), or, when it cannot be dug, the blocked cursor
  function onHover(e) {
    if (intro.ctl) return;   // the intro owns the zone it shows until it hands over
    const p = armed && !draw.box ? pick(e) : null;
    if (hold.on && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 12) hold.on = false;
    if (p && !hold.on) {
      const ok = rectFor(p.x, p.z), rc = draw.rc;
      rc.prev = ok; if (!ok) rc.on = false;
      hover.on = !ok; hover.ok = false; hover.soft = false; hover.x = p.x; hover.y = p.y; hover.z = p.z;   // the reticle only shows (as a blocked bar) where nothing fits
      setCursor(ok ? 'crosshair' : 'not-allowed');
    } else {
      if (!draw.box && draw.rc.prev) { draw.rc.on = draw.rc.prev = false; draw.ver++; }
      hover.on = false; setCursor(!armed ? '' : draw.box ? 'crosshair' : '');
    }
    hover.ver++;
  }
  function dropPreview() { if (draw.rc.prev) { draw.rc.on = draw.rc.prev = false; draw.ver++; } }
  // cancel a drag in progress (Escape, the pointer lost, a scroll): nothing is dug
  function cancelDrag() { downId = -1; dragA.on = false; if (draw.box) { draw.box = false; cancelDraw(); } }
  const onDown = e => {
    if (!armed || !e.isPrimary) return;
    if (intro.on) introCancel();   // any press on the stage takes the controls from the intro, and the same click then goes on as the visitor's
    if (e.button !== 0) return;
    downId = e.pointerId; downX = e.clientX; downY = e.clientY; moved = 0; downScroll = window.scrollY;
    const p = pick(e); dragA.on = !!p; if (p) { dragA.x = p.x; dragA.z = p.z; }   // a press on the ground may become a box drag (a mouse, a pen or one finger)
  };
  const onMove = e => {
    if (intro.ctl) return;   // moving the mouse never cancels the intro (only a press does), and never fights its zone
    if (e.pointerId === downId) moved = Math.max(moved, Math.hypot(e.clientX - downX, e.clientY - downY));
    if (dragA.on && e.pointerId === downId && moved > CLICK_PX && Math.abs(window.scrollY - downScroll) <= 2) {
      if (!draw.box) { draw.box = true; dropPreview(); hover.on = false; try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } }
      const p = pick(e);
      if (p) {   // the snapped rectangle, live: what is shown is what is dug
        if (rectFor(dragA.x, dragA.z, p.x, p.z)) { draw.rc.prev = false; rcCorners(); } else draw.n = 0;
        lastInput = clock(); setCursor(draw.rc.on ? 'crosshair' : 'not-allowed');
      }
      hover.ver++; return;
    }
    onHover(e);
  };
  const onUp = e => {
    if (e.pointerId !== downId) return; downId = -1;
    moved = Math.max(moved, Math.hypot(e.clientX - downX, e.clientY - downY));
    const scrolled = Math.abs(window.scrollY - downScroll) > 2;
    if (dragA.on) {
      dragA.on = false;
      if (draw.box) {   // released: the shown rectangle starts, unless the page scrolled or nothing fits
        draw.box = false; try { canvas.releasePointerCapture(e.pointerId); } catch (_) { /* fine */ }
        if (!scrolled && draw.rc.on && !draw.rc.prev) { commitRect(); hold.on = true; hold.x = e.clientX; hold.y = e.clientY; } else cancelDraw();
        onHover(e); return;
      }
    }
    if (!armed || moved > CLICK_PX || scrolled) { onHover(e); return; }   // a drag or a scroll
    // a click: the default zone centred on it (blocked: nothing happens, the cursor showed it)
    const p = pick(e);
    if (p && rectFor(p.x, p.z)) { draw.rc.prev = false; rcCorners(); everClicked = true; commitRect(); hold.on = true; hold.x = e.clientX; hold.y = e.clientY; }
    onHover(e);
  };
  const onCancel = () => { cancelDrag(); };   // (a vertical pan taken by the browser lands here: the page scrolls, no zone)
  const onLeave = () => { dropPreview(); hover.on = false; hover.ver++; };
  // Escape: a box being dragged is dropped; otherwise the dig stops. Never prevented, never in a field.
  const onKey = e => {
    if (!armed || e.defaultPrevented || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '') || e.target?.isContentEditable) return;
    if (intro.ctl && e.key === 'Escape') { introCancel(); return; }   // the intro is only ever cancelled, never closed by a key
    if (e.key === 'Escape') { if (draw.box) cancelDrag(); else stopDig(); }
  };
  if (interactive) {
    canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onCancel);
    canvas.addEventListener('pointerleave', onLeave);
    window.addEventListener('keydown', onKey);
  }

  // ------------------------------------------------------------------ per frame
  // what is left to dig in the zone (m3) and the share dug, from the samples (call at a few Hz)
  const zs = { left: 0, dug: 0, k: 0 };
  function zoneStats() {
    let v = 0; for (let i = 0; i < job.ns; i++) v += Math.max(0, ground(job.sx[i], job.sz[i]) - zfloor(job.sx[i], job.sz[i]));
    zs.left = v * job.cell * job.cell; zs.dug = Math.max(0, job.vol0 - zs.left); zs.k = job.vol0 > 0 ? clamp(zs.dug / job.vol0, 0, 1) : 1;
    return zs;
  }
  const api = {
    get tip() { return tip; }, get load() { return load / capNow(); }, get user() { return user; }, get touched() { return everClicked; },
    get step() { return user ? 'user:' + step : step; }, home, body, op, queued, marks, drv, IDLE, RMAX, site, hover,
    draw, job, zoneStats, MAXV, demo, intro, gesture,
    // what the next press does: 'zone' (a click digs the default zone, a drag marks a box) | 'box' (release to start the box being dragged);
    // 'point' / 'close' only while a polygon zone is being drawn (the demos, the tests) ('' without a pointer)
    get hint() { if (!interactive || intro.ctl) return ''; if (draw.box) return 'box'; return draw.n ? (draw.n > 2 ? 'close' : 'point') : 'zone'; },
    get drawing() { return draw.n > 0; },
    // a zone is being dug or waiting for its turn (the HUD shows its Stop while this is true); stop(): Escape / Stop / leaving the view
    get running() { return interactive && job.on && !job.done && !intro.ctl; },
    get halted() { return halted; },
    stop: stopDig, RECT,
    get driving() { return step === 'drive' || step === 'home'; },
    // armed: the dig view has landed and this is a desktop pointer; the canvas only takes pointer events then.
    // Leaving the dig view drops a zone that was still being drawn (the one being dug carries on).
    setArmed(a, inView = true) {
      shown = !!a; intro.view = inView;
      a = !!(a && interactive); if (a === armed) return; armed = a;
      canvas.style.pointerEvents = a ? 'auto' : 'none'; setCursor(a ? 'crosshair' : '');
      if (!a) { cancelDrag(); cancelDraw(); onLeave(); stopDig(); }   // (leaving the dig view: a box being dragged is dropped, the dig stops cleanly)
    },
    update(dt, t) {
      if (!interactive || intro.on) demoTick(dt, t);   // the phone demo, or the desktop intro (once)
      // the cursor sprite: in while the intro draws, out at the handover (or a cancel)
      if (intro.a > 0 || intro.ctl) { const on = intro.ctl && demo.phase === 'draw'; intro.a += ((on ? 1 : 0) - intro.a) * (1 - Math.exp(-dt * (on ? 6 : intro.out))); if (!on && intro.a < 0.004) intro.a = 0; }   // out: a slow fade after the closing click (the press ring plays), a quick one on a cancel
      // the home bay is worked out at the start, a candidate per frame
      if (site.homeGen) { const r = site.homeGen.next(); if (r.done) { site.homeGen = null; site.homeBay = r.value; if (r.value && atHome() && !site.bay && step !== 'plan' && step !== 'clear') { site.bay = r.value; haul.setBay(site.bay); if (!booted) haul.startIn(site.bay); } booted = true; } }
      // back to the autopilot once the zone is dug (or stopped) and nothing has happened for IDLE s
      if (interactive && user && !op.on && !(job.on && !job.done) && t - Math.max(lastInput, doneT) > IDLE) {
        user = false; halted = false; pre.on = false; marks[0].out = Math.min(marks[0].out, t); if (job.on) { job.on = false; job.ver++; if (haul) haul.setZone(job.x, job.z, 0); }
      }
      // the pit is levelled once the bucket is out of the ground (a finished zone to its floor, a stopped one where it was cut)
      if (trimWant && step !== 'lower' && step !== 'drag' && step !== 'curl') { finishPit(trimWant === 1); trimWant = 0; }
      if (!user && !op.on && (step === 'idle')) autopilot();
      if (haul) haul.setExcavator(body.x, body.z);
      frameN++; run(dt);
      seat(); guard(dt); servo(dt); armServo(dt); readTip(dt); ik(); settle(dt); readTip(0); contact(dt, t); if (relaxT > 0 || step === 'dump') { settle(dt); readTip(0); }   // (the ground under it may have just moved)
      if (haul) { const a = body.yaw + cur.sw, r = cur.r + 1.6; exc.stick.getWorldPosition(wp); const ys = wp.y; haul.setArm(true, body.x, body.z, body.x + Math.cos(a) * r, body.z - Math.sin(a) * r, Math.min(tip.y - 0.4, ys)); }
    },
    showLoad,
    // world points of the arm for shadows and the HUD: boom pin, stick end, teeth
    arm(outPin, outEnd) { exc.boom.getWorldPosition(outPin); exc.bucket.getWorldPosition(outEnd); },
    telemetry(out) {
      out.swing = cur.sw * 180 / Math.PI; out.reach = cur.r; out.grade = tip.y - hD(tip.x, tip.z); out.load = load / capNow(); out.auto = !user || !interactive || job.demo;   // the phone demo and the desktop intro read Autopilot
      out.ground = tip.y - ground(tip.x, tip.z);
      return out;
    },
    // test hooks: corner(x, z) runs the same path as a click on the ground there (clamp included); close() / cancel() /
    // stop() as the snap click, Escape (drawing) and Escape (digging); box(ax, az, bx, bz) as a box drag released
    qa: { get lastF() { return lastF; }, get lowLock() { return lowLock; }, cur, tg, vel, ARM, cyl, cvel, ctg, hinge, lift: qaLift, bayWhy: () => site.bay && { sc: haul.staticClear(site.bay), off: zoneOffBay(site.bay, body.x, body.z), same: site.bay === haul.bay }, get load() { return load; }, set load(v) { load = v; }, get stepName() { return step; }, zfloor, diggable, bayArc, lowest,
      introCancel: () => introCancel(),
      corner(x, z) { const p = { x, z }, c = clampCorner(p); addCorner(p.x, p.z); return [p.x, p.z, c]; },
      // box / click: the same path as the pointer (snapped rectangle, fitted to workable ground), started; rect / rectAt: the rectangle only (a copy), null when nothing fits
      box(ax, az, bx, bz) { if (!rectFor(ax, az, bx, bz)) return false; return commitRect(); },
      click(x, z) { if (!rectFor(x, z)) return false; return commitRect(); },
      rect(ax, az, bx, bz) { const ok = bz === undefined ? rectFor(ax, az) : rectFor(ax, az, bx, bz), rc = draw.rc; const o = ok ? { x0: rc.x0, z0: rc.z0, x1: rc.x1, z1: rc.z1, floor: rc.floor, top: rc.top, vol: rc.vol } : null; draw.rc.on = draw.rc.prev = false; draw.ver++; return o; },
      trim: () => { if (trimWant) { finishPit(trimWant === 1); trimWant = 0; } }, get trimWant() { return trimWant; },
      close: () => closeZone(), cancel: () => cancelDraw(), stop: () => stopJob(),
      forceUser(v) { user = !!v; lastInput = clock(); } },
    dispose() {
      canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointercancel', onCancel);
      canvas.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('keydown', onKey);
      loadGeo.dispose(); loadMat.dispose(); heap.userData.geos.forEach(g => g.dispose()); heap.children[0].material.dispose();
    },
  };
  // start mid-cycle with a fresh bite so the first frame already has the arm in the pit
  seat(); pickSpot(pick0); startOp('dig', pick0.x, pick0.z, false);
  digSw = bearing(op.x, op.z); hoverPose(digSw); cur.sw = tg.sw = digSw; cur.r = tg.r; cur.y = tg.y; cur.ph = tg.ph;
  solveArm(cur.r / MS, (cur.y - rootY) / MS, cur.ph, ARM, LW); excFK(ARM.a1, ARM.a2, ARM.a3, fk); cyl[0] = fk.L1; cyl[1] = fk.L2; cyl[2] = fk.L3; ARM.pe = ARM.a1 + ARM.a2 + ARM.a3; readTip(0); ik(); go('lower');
  return api;
}
