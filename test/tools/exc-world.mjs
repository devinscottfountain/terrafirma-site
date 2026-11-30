// exc-world.mjs: the real dig sim headless (plain node, same world as test/check-haul.mjs), for traces and the motion check.
import * as THREE from 'three';
import { SITE, createField } from '../../solutions/sol-terrain.js';
import { createMachineKit } from '../../solutions/sol-machines.js';
import { createDig } from '../../solutions/sol-game.js';
import { createCrew } from '../../solutions/sol-crew.js';
import { createHaul } from '../../solutions/sol-haul.js';
import { machineZones } from '../../solutions/solutions.js';
import { seedRand } from '../../solutions/sol-rand.js';
globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, scrollY: 0 };
export { THREE, SITE };
export const MS = 1.4, DT = 1 / 30;
export function world(seed, { interactive = true, intro = false } = {}) {
  seedRand(seed);
  const field = createField(THREE);
  const kit = createMachineKit(THREE, { line: 0xffffff });
  const mk = m => { m.root.scale.setScalar(MS); m.root.rotation.order = 'YXZ'; m.setOpacity(1); return m; };
  const exc = mk(kit.excavator()), dozer = mk(kit.dozer()), roller = mk(kit.compactor()), trucks = [mk(kit.hauler()), mk(kit.hauler())];
  const parts = { emit() {}, flush() {} };
  const crew = createCrew({ field, slot: { haul: dozer, grade: roller }, parts, MSCALE: MS });
  const Z = machineZones(crew);
  const haul = createHaul({ trucks, field, parts, MSCALE: MS, statics: [Z[1], Z[2]], THREE });
  let clockT = 0; const clock = () => clockT;
  const canvas = { style: {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1440, height: 900 }), addEventListener() {}, removeEventListener() {} };
  const camera = new THREE.PerspectiveCamera(40, 1.6, 0.5, 4000); camera.position.set(30, 30, -20); camera.lookAt(0, 0, 6); camera.updateMatrixWorld();
  const dig = createDig({ THREE, exc, field, camera, canvas, interactive, MSCALE: MS, parts, clock, haul, intro: intro ? { on: true, done() {} } : null });
  dig.setArmed(true, true);
  return { field, exc, dozer, roller, trucks, crew, haul, dig, step(dt) { clockT += dt; dig.update(dt, clockT); crew.update(dt, clockT); haul.update(dt, clockT); }, get t() { return clockT; } };
}
