// exc-trace-node.mjs: the same trace as exc-trace.mjs but from the headless sim (seconds instead of minutes). node test/tools/exc-trace-node.mjs <tag> [secs=100] [seed=7]
// writes test/out/<tag>-trace.json (rows as exc-trace.mjs, for exc-plot.py) and prints the acceptance numbers.
import fs from 'node:fs';
import { world } from './exc-world.mjs';
import { run, analyze, report } from './exc-metrics.mjs';
const [tag, secs = '100', seed = '7'] = process.argv.slice(2), out = new URL('../out/', import.meta.url).pathname; fs.mkdirSync(out, { recursive: true });
const W = world(+seed), F = run(W, +secs);
fs.writeFileSync(`${out}${tag}-trace.json`, JSON.stringify(F.map(f => [+f.t.toFixed(3), f.step, f.sw, f.a1, f.a2, f.a3, f.r, f.y, f.ph, f.L[0], f.L[1], f.L[2], f.load])));
console.log(report(analyze(F), `${tag} seed ${seed}`));
