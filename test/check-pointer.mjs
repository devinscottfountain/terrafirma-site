// check-pointer.mjs: the release pointers (scripts/release.mjs) in headless Chrome, against a local copy of the CDN layout.
// Page on one origin; pointers + dist + a stub `three` on a second origin (cross-origin, CORS open, like jsDelivr).
// Pointer text comes from renderPointers() with a base override, so the shipped template is what runs.
// Usage: node test/check-pointer.mjs
import http from 'node:http';
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { renderPointers } from '../scripts/release.mjs';

const CHUNKS = ['solutions-AAAA', 'film-BBBB', 'chunk-CCCC', 'mount-DDDD'];
// stub dist: entries import bare `three` (importmap) and a lazy chunk by relative path, which statically imports a shared chunk
const dist = {
  'careers.js': `import * as T from 'three'; (window.__tf ||= {}).careers = T.REVISION;`,
  'home3d.js': `import * as T from 'three'; (window.__tf ||= {}).home = T.REVISION; import('./chunks/mount-DDDD.js');`,
  'chunks/mount-DDDD.js': `import { s } from './chunk-CCCC.js'; (window.__tf ||= {}).chunk = s;`,
  'chunks/chunk-CCCC.js': `export const s = 'shared';`,
  'chunks/solutions-AAAA.js': `export {};`, 'chunks/film-BBBB.js': `export {};`,
};
const hits = {}; // url path -> request count on the "CDN" origin
let pageOrigin, cdn;
const cdnSrv = http.createServer((req, res) => {
  const p = new URL(req.url, 'http://x').pathname; hits[p] = (hits[p] || 0) + 1;
  const h = { 'access-control-allow-origin': '*', 'content-type': 'text/javascript', 'cache-control': 'no-store' };
  let body = null;
  if (p === '/vendor/three.js') body = `export const REVISION = 'stub';`;
  else if (p.startsWith('/gh/good/dist/')) body = dist[p.slice('/gh/good/dist/'.length)];
  else if (p.startsWith('/gh/half/dist/')) { const k = p.slice('/gh/half/dist/'.length); body = k === 'home3d.js' ? null : dist[k]; } // home3d 404s
  else if (p.startsWith('/gh/none/dist/')) body = null; // everything 404s
  else if (p.startsWith('/ptr/')) { const [, , kind, file] = p.split('/'); body = renderPointers({ sha: 'x', chunks: CHUNKS, base: `${cdn}/gh/${kind}/dist/`, three: `${cdn}/vendor/three.js` })[file]; }
  if (body == null) { res.writeHead(404, h); return res.end('nf'); }
  res.writeHead(200, h); res.end(body);
});
const pageSrv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'), ptr = u.searchParams.get('ptr'), gate = u.searchParams.get('gate') === '1';
  res.writeHead(200, { 'content-type': 'text/html' });
  res.end(`<!doctype html><meta charset=utf-8><link rel=preconnect href="${cdn}" crossorigin>
<script type="importmap">{"imports":{"three":"${cdn}/vendor/three.js"}}</script>
${gate ? '<script>window.tfGate = {}</script>' : ''}
<script type="module" async src="${cdn}/ptr/${ptr}"></script><body>ok`);
});
const listen = s => new Promise(r => s.listen(0, '127.0.0.1', () => r(`http://127.0.0.1:${s.address().port}`)));
cdn = await listen(cdnSrv); pageOrigin = await listen(pageSrv);

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let bad = 0;
const ok = (c, m) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + m); };

async function run(name, { ptr, gate = false, settle = 600, until }) {
  for (const k in hits) delete hits[k];
  const ctx = await browser.newContext(), page = await ctx.newPage();
  const errs = [], warns = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); if (m.type() === 'warning') warns.push(m.text()); });
  await page.goto(`${pageOrigin}/?ptr=${ptr}&gate=${gate ? 1 : 0}`);
  if (until) await page.waitForFunction(until, null, { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(settle);
  const tf = await page.evaluate(() => ({ ...window.__tf }));
  const links = await page.evaluate(() => [...document.querySelectorAll('link[rel=modulepreload]')].map(l => ({ href: l.href, co: l.crossOrigin })));
  await ctx.close();
  console.log(`-- ${name}`);
  return { tf, links, errs, warns };
}

// 1. Home pointer, gate present
let r = await run('tf-home.js with tfGate', { ptr: 'good/tf-home.js', gate: true, until: () => window.__tf?.chunk });
ok(r.tf.careers === 'stub' && r.tf.home === 'stub', 'both entries execute and bare `three` resolves through the page importmap (dynamic import, cross-origin)');
ok(r.tf.chunk === 'shared', 'relative chunk imports resolve against the entry URL (home3d -> mount -> shared chunk)');
ok(r.links.length === 1 + CHUNKS.length && r.links.every(l => l.co === 'anonymous'), `${r.links.length} modulepreload links (three + ${CHUNKS.length} chunks), all crossorigin=anonymous`);
ok(r.links.some(l => l.href === `${cdn}/vendor/three.js`) && CHUNKS.every(c => r.links.some(l => l.href === `${cdn}/gh/good/dist/chunks/${c}.js`)), 'preload hrefs are three plus every listed chunk under the pinned base');
ok(hits['/vendor/three.js'] === 1 && hits['/gh/good/dist/chunks/chunk-CCCC.js'] === 1 && hits['/gh/good/dist/chunks/mount-DDDD.js'] === 1, 'preloaded modules are fetched once (preload is reused by the later import)');
ok(r.errs.length === 0, 'no console or page errors' + (r.errs.length ? ': ' + r.errs.join(' | ') : ''));
ok(r.warns.length === 0, 'no warnings on the happy path');

// 2. Home pointer, no gate
r = await run('tf-home.js without tfGate', { ptr: 'good/tf-home.js', until: () => window.__tf?.chunk });
ok(r.tf.careers === 'stub' && r.tf.home === 'stub' && r.tf.chunk === 'shared', 'entries still execute');
ok(r.links.length === 0, 'no modulepreload links without window.tfGate');
ok(r.errs.length === 0, 'no console or page errors' + (r.errs.length ? ': ' + r.errs.join(' | ') : ''));

// 3. Site pointer
r = await run('tf-site.js', { ptr: 'good/tf-site.js', gate: true, until: () => window.__tf?.careers });
ok(r.tf.careers === 'stub' && r.tf.home === undefined, 'only careers.js executes');
ok(r.links.length === 0, 'tf-site adds no preload links even with tfGate');
ok(r.errs.length === 0, 'no console or page errors' + (r.errs.length ? ': ' + r.errs.join(' | ') : ''));

// 4. One entry fails (home3d 404): no throw, other entry unaffected, one warning
r = await run('home3d.js 404', { ptr: 'half/tf-home.js' });
ok(r.tf.careers === 'stub' && r.tf.home === undefined, 'careers still runs when home3d fails');
ok(!r.errs.some(e => !/Failed to load resource/.test(e)), 'no uncaught error or unhandled rejection (only the network 404 line)');
ok(r.warns.filter(w => w.includes('[tf]')).length === 1, 'exactly one [tf] warning');

// 5. Both fail: still a single warning, still no throw
r = await run('all entries 404', { ptr: 'none/tf-home.js', gate: true });
ok(!r.errs.some(e => !/Failed to load resource/.test(e)), 'no uncaught error or unhandled rejection');
ok(r.warns.filter(w => w.includes('[tf]')).length === 1, 'one [tf] warning in total, not one per entry');

await browser.close(); cdnSrv.close(); pageSrv.close();
console.log(bad ? `\n${bad} FAILED` : '\nall passed'); process.exit(bad ? 1 : 0);
