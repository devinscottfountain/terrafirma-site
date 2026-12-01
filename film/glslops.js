// glslops.js: the size estimate of a final GLSL source (after three's chunk expansion), shared by test/dump-glsl.mjs (node, ranks every program) and film/ffbench.js
// (the browser, one line per variant). Pure functions on strings, no DOM. What it models: a D3D compiler (FXC behind ANGLE) inlines every call, unrolls every constant-bound
// loop and drops what main() never reaches, so the cost of a program is the statements left after that, not its line count.
// minimal GLSL preprocessor: resolves #if / #ifdef / #ifndef / #elif / #else / #endif with object-like #defines, drops directives, keeps the live lines
// (function-like macros are left unexpanded: only conditions need their values). Needed because both branches of a chunk's #if often hold braces.
export function preprocess(src) {
  const defs = new Map(), out = [], stack = []; // stack: { live, taken, parent }
  const live = () => stack.every(s => s.live);
  const evalCond = e => {
    e = e.replace(/\/\/.*$/, '').replace(/defined\s*\(\s*(\w+)\s*\)|defined\s+(\w+)/g, (_, a, b) => defs.has(a || b) ? '1' : '0');
    for (let k = 0; k < 4; k++) e = e.replace(/[A-Za-z_]\w*/g, id => defs.has(id) ? (defs.get(id) || '1') : '0');
    if (!/^[\d\s()&|!<>=+\-*/%.]*$/.test(e)) return false;
    try { return !!Function('return (' + e + ')')(); } catch (_) { return false; }
  };
  for (const raw of src.split('\n')) {
    const m = /^\s*#\s*(\w+)\s*(.*)$/.exec(raw);
    if (!m) { if (live()) out.push(raw); continue; }
    const [, d, rest] = m;
    if (d === 'if' || d === 'ifdef' || d === 'ifndef') { const par = live(), c = !par ? false : d === 'if' ? evalCond(rest) : d === 'ifdef' ? defs.has(rest.trim().split(/\s/)[0]) : !defs.has(rest.trim().split(/\s/)[0]); stack.push({ live: c, taken: c, par }); }
    else if (d === 'elif') { const t = stack[stack.length - 1]; t.live = t.par && !t.taken && evalCond(rest); t.taken = t.taken || t.live; }
    else if (d === 'else') { const t = stack[stack.length - 1]; t.live = t.par && !t.taken; t.taken = true; }
    else if (d === 'endif') stack.pop();
    else if (d === 'define' && live()) { const n = /^(\w+)(\(?)/.exec(rest); if (n && !n[2]) defs.set(n[1], rest.slice(n[1].length).trim().replace(/\/\/.*$/, '').trim()); }
    else if (d === 'undef' && live()) defs.delete(rest.trim());
  }
  preprocess.defs = defs; return out.join('\n');
}
// top-level function table: { name -> [{ name, a, b, text }] }: start line, end line and the exact source of each definition, found by scanning for `type name(args) {` at brace
// depth 0 (strips // and /* */ first so braces in comments do not count). One-line functions (`float fb(vec2 p){ ... }`) and several definitions on a line are found too.
export function fns(src) {
  const lines = src.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, '')).split('\n').map(l => l.replace(/\/\/.*$/, '')), all = lines.join('\n');
  const lineOf = new Uint32Array(all.length + 1); for (let i = 0, n = 0; i <= all.length; i++) { lineOf[i] = n; if (all[i] === '\n') n++; }
  const out = new Map(), re = /(?:^|[;}\s])(?:(?:highp|mediump|lowp|const|in|out|inout)\s+)*\w+\s+(\w+)\s*\(([^()]*)\)\s*\{/g;
  let i = 0, depth = 0;
  while (i < all.length) {
    // skip to the next depth-0 position where a definition could start
    re.lastIndex = i; const m = re.exec(all); if (!m) break;
    // depth at m.index: count braces from i (i is always at depth 0 here)
    const open = m.index + m[0].length - 1; let d = 1, j = open + 1; while (j < all.length && d > 0) { if (all[j] === '{') d++; else if (all[j] === '}') d--; j++; }
    if (/^(if|for|while|switch|return|else)$/.test(m[1])) { i = open + 1; continue; }
    const start = m.index + (/^[;}\s]/.test(m[0]) ? 1 : 0), name = m[1];
    out.set(name, [...(out.get(name) || []), { name, a: lineOf[start], b: lineOf[j - 1], text: all.slice(start, j) }]); i = j;
  }
  return { lines, fns: out };
}
export function reach(src) {
  const { lines, fns: F } = fns(src), seen = new Set(), keep = new Set(), todo = ['main'];
  const body = d => d.text;
  while (todo.length) {
    const n = todo.pop(); if (seen.has(n)) continue; seen.add(n);
    for (const d of F.get(n) || []) {
      for (let i = d.a; i <= d.b; i++) keep.add(i);
      for (const m of body(d).matchAll(/\b([A-Za-z_]\w*)\s*\(/g)) if (F.has(m[1]) && !seen.has(m[1])) todo.push(m[1]);
    }
  }
  const text = [...keep].sort((a, b) => a - b).map(i => lines[i]).join('\n'), main = (F.get('main') || []).map(body).join('\n');
  const cnt = (s, re) => (s.match(re) || []).length;
  return { lines: [...keep].filter(i => lines[i].trim()).length, loops: cnt(text, /\bfor\s*\(/g), tex: cnt(text, /\btexture(2D|Cube|3D)?(Lod|Grad)?\s*\(/g) + cnt(text, /\btexelFetch\s*\(/g), ifs: cnt(text, /\bif\s*\(/g), main,
    shDir: cnt(main, /\bgetShadow\s*\(/g), shPt: cnt(main, /\bgetPointShadow\s*\(/g), cmp: cnt(text, /\btexture2DCompare\s*\(/g), pts: cnt(main, /pointLight\s*=\s*pointLights/g) || cnt(main, /pointLights\[/g) };
}
// expanded size, as an unrolling compiler sees it: operations (arithmetic operators and builtin calls) and texture fetches with every constant-bound loop multiplied out and every call inlined.
// (Plain line counts miss the loops: a 64-tap texelFetch loop is 2 lines.) Loop bounds: literal ints or an object-like #define; others count once.
export function expanded(src, defs) {
  const { lines, fns: F } = fns(src), text = d => d.text, memo = new Map(), stack = new Set();
  const iters = h => { // header text of for(...)
    const m = /int\s+\w+\s*=\s*(-?\w+)\s*;\s*\w+\s*(<=|<|>=|>)\s*(-?\w+)\s*;/.exec(h); if (!m) return 1;
    const v = x => (/^-?\d+$/.test(x) ? +x : defs.has(x) && /^-?\d+$/.test(defs.get(x)) ? +defs.get(x) : NaN), a = v(m[1]), b = v(m[3]);
    return Number.isFinite(a) && Number.isFinite(b) ? Math.max(1, m[2] === '<' ? b - a : m[2] === '<=' ? b - a + 1 : 1) : 1;
  };
  const match = (t, i, o, c) => { let d = 0; for (; i < t.length; i++) { if (t[i] === o) d++; else if (t[i] === c && --d === 0) return i; } return t.length - 1; };
  // an operation: an arithmetic operator or a call to a builtin / constructor (user functions are inlined by the loop below). A hash is ~10 of these, a statement count calls it 1
  const ops = seg => (seg.match(/[+\-*\/]/g) || []).length + [...seg.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)].filter(m => !F.has(m[1]) && !/^(if|for|while|return)$/.test(m[1])).length;
  function block(t) {
    let stm = 0, tex = 0, loops = 0, i = 0, maxIt = 1; const re = /\bfor\s*\(/g;
    while (true) {
      re.lastIndex = i; const m = re.exec(t), seg = t.slice(i, m ? m.index : t.length);
      stm += ops(seg); tex += (seg.match(/\btexture(2D|Cube|3D)?(Lod|Grad)?\s*\(|\btexelFetch\s*\(/g) || []).length;
      for (const c of seg.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)) if (F.has(c[1]) && !stack.has(c[1])) { const k = fnCost(c[1]); stm += k.stm; tex += k.tex; loops += k.loops; maxIt = Math.max(maxIt, k.maxIt); }
      if (!m) break;
      const h0 = m.index + m[0].length - 1, h1 = match(t, h0, '(', ')'), n = iters(t.slice(h0, h1 + 1)); let b0 = h1 + 1; while (/\s/.test(t[b0])) b0++;
      let b1; if (t[b0] === '{') b1 = match(t, b0, '{', '}') + 1; else if (/^for\s*\(/.test(t.slice(b0, b0 + 8))) { const h = t.indexOf('(', b0), hh = match(t, h, '(', ')'); let q = hh + 1; while (/\s/.test(t[q])) q++; b1 = t[q] === '{' ? match(t, q, '{', '}') + 1 : t.indexOf(';', q) + 1; } else b1 = t.indexOf(';', b0) + 1;
      const inner = block(t.slice(b0, b1)); stm += n * (inner.stm + 1); tex += n * inner.tex; loops += 1 + inner.loops; maxIt = Math.max(maxIt, n, inner.maxIt); i = b1;
    }
    return { stm, tex, loops, maxIt };
  }
  function fnCost(name) {
    if (memo.has(name)) return memo.get(name); stack.add(name); let r = { stm: 0, tex: 0, loops: 0, maxIt: 1 };
    for (const d of F.get(name) || []) { const b = block(text(d).replace(/^[^{]*\{/, '').replace(/\}\s*$/, '')); r = { stm: r.stm + b.stm, tex: r.tex + b.tex, loops: r.loops + b.loops, maxIt: Math.max(r.maxIt, b.maxIt) }; }
    stack.delete(name); memo.set(name, r); return r;
  }
  return Object.assign(fnCost('main'), { memo });
}

// one number per source: { ops, tex, loops, lines } after preprocessing, reachability and inlining. ops = expanded statements (arithmetic operators and builtin calls, loops multiplied out)
export function opsOf(src) {
  const pf = preprocess(src), defs = preprocess.defs, R = reach(pf), X = expanded(pf, defs);
  return { ops: X.stm, tex: X.tex, loops: X.loops, reachLines: R.lines, lines: src.split('\n').length };
}
