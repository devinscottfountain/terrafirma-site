// check-dig-ux-page.mjs: the dig UX in the real page (test/home.html, headless Chrome, software GL, 1440 x 900)
//   A. the scene's first mode comes from the DOM (aria-expanded or aria-selected, no tf:solutions needed); a later tf:solutions is still obeyed;
//      Planning starts at t = 0 when the section first comes into view
//   B. the Stop control: a real button with a name, hidden until a dig runs, clear of the heading and the cards, stops the dig (click, Enter, Escape),
//      and a tab change stops it; [data-sol-stop] on the page is used instead of making one
//   C. the outline: four straight edges (px off the chord at 1440 x 900), against the same edges draped on the ground (the old outline)
// node test/check-dig-ux-page.mjs
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { serve, ORIGIN } from './lib/serve.mjs';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function open(query, { stopLoop = true, init } = {}) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); await serve(ctx, { det: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  if (stopLoop) await p.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => (f.name === 'loop' ? 0 : r(f)); });
  if (init) await p.addInitScript(init);
  await p.goto(`${ORIGIN}/test/home.html?qa&demo=0&solseed=7${query}`, { waitUntil: 'load', timeout: 240000 });
  await p.waitForFunction(() => window.TFSolutions?.sol && window.TFSolutions.warmed !== false, null, { timeout: 180000 });
  return { ctx, p, errs };
}

// A. the default from the DOM
for (const [q, want, label] of [['&tab=planning&expanded&nofire', 0, 'planning, aria-expanded (Webflow), no event'], ['&tab=orchestration&nofire', 2, 'orchestration, aria-selected, no event'], ['&nofire', 1, 'no tab marked by the test page beyond the default (execution)']]) {
  const { ctx, p } = await open(q, { stopLoop: false, init: () => addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '.post{min-height:3000px}'; document.head.appendChild(st); }) });
  const m = await p.evaluate(() => window.TFSolutions.sol.mode); ok(m === want, `default mode from the DOM: ${label} -> mode ${m} (want ${want})`);
  if (want === 0) {
    // the sequence runs only while frames run (the section in view): it is at its start when it first shows, stands still off screen
    const t0 = await p.evaluate(() => window.TFSolutions.sol.qa.plan.clk.t); ok(t0 < 1.5, `Planning clock is at its start when the section first shows (${t0.toFixed(2)} s)`);
    await p.evaluate(() => scrollTo(0, 1e7)); await p.waitForTimeout(1200);
    const t1 = await p.evaluate(() => window.TFSolutions.sol.qa.plan.clk.t); await p.waitForTimeout(2000);
    const t2 = await p.evaluate(() => window.TFSolutions.sol.qa.plan.clk.t); ok(t2 === t1, `Planning clock stands still while the section is off screen (${t1.toFixed(2)} -> ${t2.toFixed(2)})`);
    await p.evaluate(() => document.querySelector('.sol').scrollIntoView()); await p.waitForTimeout(2000);
    const t3 = await p.evaluate(() => window.TFSolutions.sol.qa.plan.clk.t); ok(t3 > t2, `and runs again in view (${t3.toFixed(2)})`);
    await p.evaluate(() => window.dispatchEvent(new CustomEvent('tf:solutions', { detail: { mode: 'execution' } }))); await p.waitForTimeout(300);
    const m2 = await p.evaluate(() => window.TFSolutions.sol.mode); ok(m2 === 1, `a later tf:solutions is still obeyed (mode ${m2})`);
  }
  await ctx.close();
}

// B and C: one page, the loop stopped, frames driven by hand
{
  const { ctx, p, errs } = await open('');
  await p.evaluate(() => document.querySelector('.sol').scrollIntoView());
  await p.click('button[data-tab="execution"]').catch(() => {});
  await p.evaluate(() => { window.gsap?.ticker?.sleep?.(); window.TFSolutions.sol.renderNow(1 / 30, 90); });
  const step = (n = 1) => p.evaluate(n => window.TFSolutions.sol.renderNow(1 / 30, n), n);
  const scr = (x, z) => p.evaluate(([x, z]) => { const s = window.TFSolutions.sol, o = [0, 0], r = s.canvas.getBoundingClientRect(); s.qa.project(x, s.qa.field.ground(x, z), z, o); return [r.left + o[0], r.top + o[1]]; }, [x, z]);
  const dig = f => p.evaluate(f);
  const btn = () => p.evaluate(() => { const e = document.querySelector('button[data-sol-stop-auto]'); if (!e) return null; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { shown: !e.hidden && cs.display !== 'none', name: e.getAttribute('aria-label') || e.textContent, tag: e.tagName, r: [r.left, r.top, r.right, r.bottom], font: cs.fontFamily === getComputedStyle(document.querySelector('.sol')).fontFamily, h: r.height, pad: cs.paddingLeft }; });
  const doDrag = async (A, B) => { const [ax, ay] = await scr(...A), [bx, by] = await scr(...B); await p.mouse.move(ax, ay); await step(2); await p.mouse.down(); for (let i = 1; i <= 6; i++) { await p.mouse.move(ax + (bx - ax) * i / 6, ay + (by - ay) * i / 6); await step(1); } return () => p.mouse.up(); };

  const b0 = await btn(); ok(b0 && !b0.shown, 'the Stop button exists and is hidden while nothing is dug');
  let up = await doDrag([-7.5, 4], [-2.5, 9]); const b1 = await btn(); ok(b1 && !b1.shown, 'the Stop button stays hidden while a box is only being dragged');
  // C. straightness, mid drag is the live outline; measure on the closed zone below
  await up(); await step(20);
  const b2 = await btn(); ok(b2 && b2.shown && b2.tag === 'BUTTON' && /stop/i.test(b2.name), `a real <button> named "${b2 && b2.name}" shows while a dig runs`);
  const box = await p.evaluate(() => { const h = document.querySelector('.sol h2').getBoundingClientRect(), t = document.querySelector('.tabs').getBoundingClientRect(); return { hb: h.bottom, tt: t.top }; });
  ok(b2.r[1] > box.hb + 8 && b2.r[3] < box.tt - 8, `Stop (y ${b2.r[1] | 0} to ${b2.r[3] | 0}) is clear of the heading (bottom ${box.hb | 0}) and the cards (top ${box.tt | 0})`);
  ok(b2.r[2] <= 1440 - 16 + 1 && b2.r[0] > 0, `Stop is inside the viewport with its 16 px inset (right edge ${b2.r[2] | 0})`);
  ok(b2.h === 40 && b2.pad === '16px', `Stop is 40 px tall with 16 px side padding (${b2.h} / ${b2.pad}): the 8 px grid`);
  ok(b2.font, 'Stop uses the stage font');
  // outline straightness
  const S = await p.evaluate(() => {
    const s = window.TFSolutions.sol, q = s.qa, J = q.dig.job, rc = J.rc, o = [0, 0], P = (x, y, z) => { q.project(x, y, z, o); return [o[0], o[1]]; };
    const dev = (a, b, pts) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return Math.max(0, ...pts.map(p => Math.abs((p[0] - a[0]) * dz - (p[1] - a[1]) * dx) / L)); };
    const cor = [[rc.x0, rc.z0], [rc.x1, rc.z0], [rc.x1, rc.z1], [rc.x0, rc.z1]];
    let oldD = 0, newD = 0;
    for (let e = 0; e < 4; e++) {   // the old outline: points every 0.5 m, each on the ground + 0.1 (what a draped edge did)
      const [ax, az] = cor[e], [bx, bz] = cor[(e + 1) % 4], n = Math.round(Math.hypot(bx - ax, bz - az) / 0.5), pts = [];
      for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; pts.push(P(x, q.field.ground(x, z) + 0.1, z)); }
      oldD = Math.max(oldD, dev(pts[0], pts[n], pts));
    }
    // the new outline: every segment of the closed zone's line set whose ends are at the rim height, against the chord of its edge
    const g = q.zlines.job.geo, pos = g.attributes.position.array, cnt = g.drawRange.count / 6, rim = [];
    for (let i = 0; i < cnt; i++) { const v = i * 12; if (Math.abs(pos[v + 1] - rc.top) < 1e-4 && Math.abs(pos[v + 7] - rc.top) < 1e-4) rim.push([pos[v], pos[v + 1], pos[v + 2], pos[v + 6], pos[v + 7], pos[v + 8]]); }
    for (let e = 0; e < 4; e++) {
      const [ax, az] = cor[e], [bx, bz] = cor[(e + 1) % 4], a = P(ax, rc.top, az), c = P(bx, rc.top, bz);
      const pts = []; for (const r of rim) for (const [x, y, z] of [[r[0], r[1], r[2]], [r[3], r[4], r[5]]]) { const t = ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2); if (t > -1e-6 && t < 1 + 1e-6 && Math.abs(x - (ax + (bx - ax) * t)) < 1e-4 && Math.abs(z - (az + (bz - az) * t)) < 1e-4) pts.push(P(x, y, z)); }
      newD = Math.max(newD, dev(a, c, pts));
    }
    return { oldD, newD, segs: rim.length, size: [rc.x1 - rc.x0, rc.z1 - rc.z0], top: rc.top };
  });
  ok(S.segs >= 4 && S.newD <= 0.5, `outline: 4 straight edges, ${S.segs} rim segments, worst ${S.newD.toFixed(2)} px off the chord at 1440 x 900 (the same edges draped on the ground: ${S.oldD.toFixed(1)} px)`);
  ok(S.oldD > S.newD, 'the new outline is straighter than a draped one');
  await p.screenshot({ path: new URL('./out/dig-after-2-outline.png', import.meta.url).pathname });

  // stop: Escape, the button by click, the button by keyboard
  const running = () => dig(() => window.TFSolutions.sol.qa.dig.running);
  await p.keyboard.press('Escape'); await step(2); ok(!(await running()), 'Escape stops the dig'); const b3 = await btn(); ok(b3 && !b3.shown, 'Stop hides when the dig is stopped');
  let st = '', secs = 0; for (; secs < 20 && !/idle/.test(st); secs += 0.5) { await step(15); st = await dig(() => window.TFSolutions.sol.qa.dig.step); }   // (the autopilot takes the machine back a few seconds after idle, as it always did)
  ok(/idle/.test(st), `idle ${secs} s after the stop (${st})`);
  await p.screenshot({ path: new URL('./out/dig-after-4-stopped.png', import.meta.url).pathname });
  for (const how of ['click', 'enter']) {
    up = await doDrag([-8.5, 4], [-3.5, 9]); await up(); await step(40);
    ok(await running(), `${how}: a dig is running`);
    if (how === 'click') { const r = (await btn()).r; await p.mouse.click((r[0] + r[2]) / 2, (r[1] + r[3]) / 2); }
    else { await p.focus('button[data-sol-stop-auto]'); await p.keyboard.press('Enter'); }
    await step(2); ok(!(await running()), `the Stop button stops the dig (${how})`); await step(30 * 12);
  }
  // a press on the button does not start a drag on the stage
  up = await doDrag([-8.5, 4], [-3.5, 9]); await up(); await step(40);
  const nBefore = await dig(() => window.TFSolutions.sol.qa.dig.job.ver); { const r = (await btn()).r; await p.mouse.click((r[0] + r[2]) / 2, (r[1] + r[3]) / 2); } await step(2);
  const nAfter = await dig(() => ({ run: window.TFSolutions.sol.qa.dig.running, box: window.TFSolutions.sol.qa.dig.draw.box, on: window.TFSolutions.sol.qa.dig.draw.rc.on }));
  ok(!nAfter.run && !nAfter.box && !nAfter.on, `a press on Stop starts no new zone (${JSON.stringify(nAfter)}, job ver ${nBefore})`); await step(30 * 12);
  // a tab change stops the dig
  up = await doDrag([-8.5, 4], [-3.5, 9]); await up(); await step(40); ok(await running(), 'tab change: a dig is running');
  await p.click('button[data-tab="orchestration"]'); await step(60);
  ok(!(await running()), 'switching to another tab stops the dig'); const m = await dig(() => window.TFSolutions.sol.mode); ok(m === 2, `(and the scene is in mode ${m})`);
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  await ctx.close();
}

// the page's own [data-sol-stop] is used, none made
{
  const { ctx, p } = await open('', { init: () => { document.addEventListener('DOMContentLoaded', () => { const e = document.createElement('button'); e.setAttribute('data-sol-stop', ''); e.textContent = 'Halt'; e.hidden = true; document.body.appendChild(e); }); } });
  await p.evaluate(() => document.querySelector('.sol').scrollIntoView()); await p.click('button[data-tab="execution"]').catch(() => {});
  await p.evaluate(() => window.TFSolutions.sol.renderNow(1 / 30, 90));
  const made = await p.evaluate(() => document.querySelectorAll('button[data-sol-stop-auto]').length); ok(made === 0, `a page [data-sol-stop] is used and no button is made (${made} made)`);
  const [ax, ay] = await p.evaluate(() => { const s = window.TFSolutions.sol, o = [0, 0], r = s.canvas.getBoundingClientRect(); s.qa.project(-6, s.qa.field.ground(-6, 6), 6, o); return [r.left + o[0], r.top + o[1]]; });
  await p.mouse.move(ax, ay); await p.evaluate(() => window.TFSolutions.sol.renderNow(1 / 30, 2)); await p.mouse.down(); await p.mouse.up(); await p.evaluate(() => window.TFSolutions.sol.renderNow(1 / 30, 40));
  const sh = await p.evaluate(() => { const e = document.querySelector('[data-sol-stop]'); return { hidden: e.hidden, run: window.TFSolutions.sol.qa.dig.running }; }); ok(sh.run && !sh.hidden, `the page's control shows while a dig runs (${JSON.stringify(sh)})`);
  await p.click('[data-sol-stop]'); await p.evaluate(() => window.TFSolutions.sol.renderNow(1 / 30, 3));
  const sh2 = await p.evaluate(() => ({ hidden: document.querySelector('[data-sol-stop]').hidden, run: window.TFSolutions.sol.qa.dig.running })); ok(!sh2.run && sh2.hidden, `its click stops the dig and it hides (${JSON.stringify(sh2)})`);
  await ctx.close();
}
await b.close(); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
