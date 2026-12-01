// Usage: node scripts/release-pages.mjs <staging|release> [sha]
// Writes <channel>/tf-home.js and <channel>/tf-site.js on the `pages` branch (GitHub Pages, about 10 min cache).
// The pointer holds the SHA; the build itself stays on jsDelivr pinned by that SHA.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { renderPointers, preloadChunks } from './release.mjs';

const git = (...a) => execFileSync('git', a.flat(), { encoding: 'utf8' }).trim(); // release.mjs passes one array
const [channel, shaArg] = process.argv.slice(2);
if (!['staging', 'release'].includes(channel)) { console.error('usage: node scripts/release-pages.mjs <staging|release> [sha]'); process.exit(1); }
const sha = git('rev-parse', '--short=7', shaArg || 'HEAD');
for (const f of ['dist/home3d.js', 'dist/careers.js']) git('cat-file', '-e', `${sha}:${f}`); // build must be committed
const files = renderPointers({ sha, chunks: preloadChunks(git, sha) });

const dir = mkdtempSync(join(tmpdir(), 'tfpages-'));
const has = (() => { try { git('rev-parse', '--verify', '-q', 'refs/heads/pages'); return true; } catch { try { git('fetch', '-q', 'origin', 'pages:pages'); return true; } catch { return false; } } })();
if (has) git('worktree', 'add', '-q', dir, 'pages'); else { git('worktree', 'add', '-q', '--detach', dir); execFileSync('git', ['checkout', '-q', '--orphan', 'pages'], { cwd: dir }); execFileSync('git', ['rm', '-rqf', '.'], { cwd: dir }); }
const g = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8' }).trim();
mkdirSync(join(dir, channel), { recursive: true });
for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, channel, name), text);
if (!existsSync(join(dir, '.nojekyll'))) writeFileSync(join(dir, '.nojekyll'), ''); // serve files as is
writeFileSync(join(dir, channel, 'build.txt'), sha + '\n'); // quick check of what a channel points at
g('add', '-A');
try { g('commit', '-qm', `${channel} -> ${sha}`); console.log(`${channel} -> ${sha}`); } catch { console.log(`${channel} already at ${sha}`); }
git('worktree', 'remove', '--force', dir); rmSync(dir, { recursive: true, force: true });
console.log('push: git push origin pages');
