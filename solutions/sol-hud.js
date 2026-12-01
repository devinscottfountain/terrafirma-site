// sol-hud.js: the thin operator HUD and the machine tags, drawn on a 2D canvas laid over the WebGL canvas (same mount,
// pointer-events none). Numbers are live data; every word comes from `words` (data-* attributes, see README).
const FONT_MONO = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';

export function createHud(host, words, pal, { phone = false, prMax = 2, onStop = null } = {}) {
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none';
  host.appendChild(cv);
  const g = cv.getContext('2d');
  const sans = getComputedStyle(host).fontFamily || 'system-ui, sans-serif';
  let W = 1, H = 1, pr = 1, blank = true, blank0 = true, redraws = 0;
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`; };
  const pad = (v, n, d) => { const s = Math.abs(v).toFixed(d); return (v < 0 ? '-' : '+') + s.padStart(n + (d ? d + 1 : 0), '0'); };

  function resize(w, h, dpr) {
    const p = Math.min(prMax, dpr || 1); if (w === W && h === H && p === pr && !blank0) return;   // same size: keep the canvas (re-allocating it clears it and costs a frame)
    blank0 = false; W = w; H = h; pr = p;
    cv.width = Math.max(1, Math.round(w * pr)); cv.height = Math.max(1, Math.round(h * pr)); blank = false;
  }
  function text(s, x, y, size, color, { font = FONT_MONO, align = 'left', weight = 400 } = {}) {
    g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.fillStyle = color; g.fillText(s, x, y);
  }
  // the same, returning the drawn width (only the readout row and the tag layout need it: most texts never use it, so they skip the measure)
  function textW(s, x, y, size, color, o) { text(s, x, y, size, color, o); return g.measureText(s).width; }
  const lw = new Map();   // tag label widths per font size and text (the labels never change; the numbers beside them do, so they are measured)

  const DASH = [5, 5], DASH_S = [3, 4], NODASH = [];
  // click markers: a ring on the ground where the visitor clicked. Dig = cut colour, solid ring with four ticks pointing in;
  // drop = fill colour, double ring with a down arrow. A queued click is dashed and dimmer. It pops in at once.
  function marker(H, a) {
    if (H.a < 0.01 || H.n < 3) return;
    const k = a * H.a * (H.queued ? 0.6 : 1), col = H.kind === 'dig' ? pal.cut : pal.fill, P = H.pts, n = H.n, [cx, cy] = H.c;
    g.lineWidth = H.queued ? 1.5 : 2; g.setLineDash(H.queued ? DASH_S : NODASH);
    g.strokeStyle = rgba(col, 0.95 * k); g.fillStyle = rgba(col, 0.2 * k);
    g.beginPath(); g.moveTo(P[0], P[1]); for (let q = 1; q < n; q++) g.lineTo(P[q * 2], P[q * 2 + 1]); g.closePath(); g.fill(); g.stroke();
    g.setLineDash(NODASH);
    if (H.kind === 'dig') { // four ticks from the ring toward the centre
      g.beginPath();
      for (let q = 0; q < 4; q++) { const i = Math.round(q * n / 4) % n, x = P[i * 2], y = P[i * 2 + 1]; g.moveTo(x, y); g.lineTo(x + (cx - x) * 0.45, y + (cy - y) * 0.45); }
      g.stroke();
      g.fillStyle = rgba(col, k); g.beginPath(); g.arc(cx, cy, 2.5, 0, Math.PI * 2); g.fill();
    } else { // inner ring + a down arrow above the spot
      g.beginPath(); for (let q = 0; q < n; q++) { const x = cx + (P[q * 2] - cx) * 0.55, y = cy + (P[q * 2 + 1] - cy) * 0.55; q ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.stroke();
      const ay = cy - 16; g.fillStyle = rgba(col, k);
      g.beginPath(); g.moveTo(cx, ay + 9); g.lineTo(cx - 5, ay + 2); g.lineTo(cx + 5, ay + 2); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(cx, ay - 6); g.lineTo(cx, ay + 2); g.stroke();
    }
  }
  // ghost path: a dashed line on the ground from the machine to where it will stop, and its footprint there
  function ghost(G, a) {
    if (G.a < 0.01 || G.n < 2) return;
    const k = a * G.a, P = G.pts;
    g.lineWidth = 1.75; g.setLineDash(DASH); g.lineDashOffset = -s0t * 18; g.strokeStyle = rgba(pal.accent, 0.9 * k);
    g.beginPath(); g.moveTo(P[0], P[1]); for (let q = 1; q < G.n; q++) g.lineTo(P[q * 2], P[q * 2 + 1]); g.stroke();
    if (G.footOn) { const F = G.foot; g.lineWidth = 1.25; g.strokeStyle = rgba(pal.accent, 0.75 * k); g.fillStyle = rgba(pal.accent, 0.08 * k); g.beginPath(); g.moveTo(F[0], F[1]); for (let q = 1; q < 4; q++) g.lineTo(F[q * 2], F[q * 2 + 1]); g.closePath(); g.fill(); g.stroke(); }
    g.setLineDash(NODASH); g.lineDashOffset = 0;
  }
  let s0t = 0;

  // the Stop control: a real button (focusable, named) over the stage, shown only while a dig runs or is queued. If the page has its own
  // [data-sol-stop] we use that and make none; either way we only toggle it and hand its click to onStop.
  const pageBtn = host.ownerDocument.querySelector('[data-sol-stop]'), btn = pageBtn || host.ownerDocument.createElement('button');
  let stopOn = null, stopLabel = '', stopBottom = -1;
  if (!pageBtn) {
    btn.type = 'button'; btn.setAttribute('data-sol-stop-auto', '');
    // 40 px tall (8 px grid), 16 px side padding, the HUD's own font; colours are the scene's (the --sol-* palette)
    btn.style.cssText = `position:absolute;right:16px;bottom:96px;z-index:3;display:none;box-sizing:border-box;height:40px;padding:0 16px;margin:0;cursor:pointer;pointer-events:auto;border-radius:4px;`
      + `font:500 12px/16px ${sans};letter-spacing:.08em;text-transform:uppercase;color:${pal.accent};background:rgba(0,0,0,.56);border:1px solid ${rgba(pal.accent, 0.6)};-webkit-tap-highlight-color:transparent;touch-action:manipulation`;
    btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) btn.style.outline = `2px solid ${pal.accent}`; btn.style.outlineOffset = '2px'; });
    btn.addEventListener('blur', () => { btn.style.outline = 'none'; });
    host.appendChild(btn);
  }
  btn.hidden = true;
  const stopClick = e => { e.preventDefault(); if (onStop) onStop(); };
  const stopDown = e => e.stopPropagation();   // a press on the control must not start a drag on the stage under it
  btn.addEventListener('click', stopClick); btn.addEventListener('pointerdown', stopDown); btn.addEventListener('touchstart', stopDown, { passive: true });
  function stopBtn(on, label, safe) {
    if (on !== stopOn) { stopOn = on; btn.hidden = !on; if (!pageBtn) btn.style.display = on ? 'inline-flex' : 'none'; btn.setAttribute('aria-hidden', on ? 'false' : 'true'); }
    if (label !== stopLabel) { stopLabel = label; if (!pageBtn) { btn.setAttribute('aria-label', label); btn.textContent = label; } else if (!btn.getAttribute('aria-label') && !btn.textContent.trim()) btn.setAttribute('aria-label', label); }   // (the page's own control keeps its own name; one with none gets ours)
    if (!pageBtn && on && safe) {   // level with the readout and the hint: the bottom of the safe band, on the right, on the 8 px grid
      const b = Math.round(((safe.bottom || 0) * H + 8) / 8) * 8; if (b !== stopBottom) { stopBottom = b; btn.style.bottom = b + 'px'; btn.style.alignItems = 'center'; }
    }
  }

  // the zone being drawn: a 6 px dot on every corner, the first one ringed (14 px) when a click there would close it, and a
  // small cross where the next corner would go
  function zone(Z, a) {
    if (!Z || !(Z.n || Z.dim)) return;
    const col = pal.zone || pal.fill, P = Z.pts;
    g.fillStyle = rgba(col, 0.95 * a);
    for (let i = 0; i < Z.n; i++) if (Z.ok[i]) { g.beginPath(); g.arc(P[i * 2], P[i * 2 + 1], i === 0 && Z.n > 2 ? 4 : 3, 0, Math.PI * 2); g.fill(); }
    if (Z.snap && Z.ok[0]) {
      g.lineWidth = 1.5; g.strokeStyle = rgba(col, 0.95 * a); g.fillStyle = rgba(col, 0.18 * a);
      g.beginPath(); g.arc(P[0], P[1], 7, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    if (Z.pulse && Z.ok[0]) { // the first corner is the click target: a ring breathes out of it (two, and a steady one, once a click there can close the zone)
      const strong = Z.pulse > 1, per = strong ? 1.1 : 1.7, x = P[0], y = P[1];
      for (let q = 0; q < (strong ? 2 : 1); q++) {
        const k = (s0t / per + q * 0.5) % 1;
        g.lineWidth = strong ? 2.25 : 1.75; g.strokeStyle = rgba(col, (strong ? 1 : 0.7) * (1 - k) * a);
        g.beginPath(); g.arc(x, y, 6 + (strong ? 19 : 13) * k, 0, Math.PI * 2); g.stroke();
      }
      if (strong) { g.lineWidth = 1.5; g.strokeStyle = rgba(col, 0.6 * a); g.beginPath(); g.arc(x, y, 11, 0, Math.PI * 2); g.stroke(); }
    }
    if (Z.dim) {   // width x length of the rectangle being dragged: a small plate over its middle
      const [x, y] = Z.dp, fs = phone ? 12 : 11; g.font = `500 ${fs}px ${FONT_MONO}`; const w = g.measureText(Z.dim).width + 16;
      g.fillStyle = `rgba(0,0,0,${(0.56 * a).toFixed(3)})`; g.fillRect(x - w / 2, y - 12, w, 24);
      text(Z.dim, x, y + 4, fs, rgba(pal.accent, 0.95 * a), { align: 'center' });
    }
    if (Z.hov) {
      const [x, y] = Z.h; g.lineWidth = 1; g.strokeStyle = rgba(col, 0.8 * a);
      g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.moveTo(x, y - 5); g.lineTo(x, y + 5); g.stroke();
    }
  }
  // the intro's cursor sprite: a cream arrow (tip at x, y, 16 px tall) that dips on a press, and a ring that expands and fades
  // from the tip (C.pa: seconds since the last press)
  function cursor(C, a) {
    if (!C || !C.ok || (C.a < 0.01 && C.pa > 0.6)) return;
    const [x, y] = C.p, pa = C.pa;
    if (pa >= 0 && pa < 0.6) {
      const q = pa / 0.6, e = 1 - (1 - q) * (1 - q);
      g.lineWidth = 1.75 * CS; g.strokeStyle = rgba(pal.accent, 0.85 * (1 - q) * a); g.beginPath(); g.arc(x, y, (4 + 18 * e) * CS, 0, Math.PI * 2); g.stroke();
    }
    if (C.a < 0.01) return;
    const sc = pa >= 0 && pa < 0.14 ? 0.86 : 1, ox = pa >= 0 && pa < 0.14 ? 0.5 * CS : 0;
    g.beginPath();
    for (let i = 0; i < 7; i++) { const px = x + ox + CUR[i * 2] * sc, py = y + ox + CUR[i * 2 + 1] * sc; i ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.closePath(); g.lineWidth = 1.5 * CS; g.lineJoin = 'round'; g.strokeStyle = `rgba(0,0,0,${(0.75 * a * C.a).toFixed(3)})`; g.fillStyle = rgba(pal.accent, 0.98 * a * C.a); g.fill(); g.stroke();
  }
  const CS = 24 / 17;   // sprite scale: the arrow outline is 17 px tall, the sprite is 24
  const CUR = [0, 0, 0, 15, 3.7, 11.7, 6.3, 17, 8.6, 16, 6.1, 10.9, 10.8, 10.6];   // arrow outline, tip first (17 px tall, scaled by CS when drawn)
  // hover reticle: a dashed ring with four ticks over ground a click can dig (dimmer out of reach: the corner is pulled in); a
  // grey ring with a bar over a truck
  function hov(R, a) {
    if (!R || R.a < 0.01) return;
    const [x, y] = R.p, r = R.r, k = a * R.a;
    const kk = R.soft ? k * 0.45 : k;   // out of reach: the same ring, dimmer (a corner there is pulled into reach)
    g.lineWidth = 1.5; g.strokeStyle = R.ok ? rgba(pal.accent, 0.95 * kk) : `rgba(255,255,255,${(0.6 * k).toFixed(3)})`;
    if (R.ok) { g.fillStyle = rgba(pal.accent, 0.08 * kk); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
    g.setLineDash(R.ok ? [4, 4] : []); g.beginPath(); g.arc(x, y, R.ok ? r : r * 0.75, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    g.beginPath();
    if (R.ok) for (let q = 0; q < 4; q++) { const dx = q < 2 ? 1 - 2 * q : 0, dy = q < 2 ? 0 : 5 - 2 * q; g.moveTo(x + dx * (r - 4), y + dy * (r - 4)); g.lineTo(x + dx * (r + 6), y + dy * (r + 6)); }
    else { const d = r * 0.53; g.moveTo(x - d, y + d); g.lineTo(x + d, y - d); }
    g.stroke();
  }
  // the closed zone's tag: label and what it has dug, at its centre
  function zoneTag(T, a) {
    if (!T || T.a < 0.01 || !T.value) return;
    const k = a * T.a, [x, y] = T.p, col = pal.zone || pal.fill;
    text(T.label.toUpperCase(), x, y - 4, phone ? 12 : 10.5, rgba(col, 0.95 * k), { font: sans, weight: 600, align: 'center' });
    text(T.value, x, y + 11, phone ? 12 : 10.5, rgba(pal.accent, 0.8 * k), { align: 'center' });
    if (T.dim) text(T.dim, x, y + 26, phone ? 12 : 10.5, rgba(pal.accent, 0.6 * k), { align: 'center' });
  }

  // the dig: click markers, ghost path, reticle on the bucket teeth, a grade ladder beside it, the autopilot readout, the hint
  function dig(s, a) {
    const A = pal.accent, cream = k => rgba(A, a * k), small = W < 600, FS = 12;   // FS: phones never draw text under 12 px
    s0t = s.t; ghost(s.ghost, a); marker(s.marks[1], a); marker(s.marks[0], a); zone(s.zone, a); hov(s.hov, a); cursor(s.cur, a);
    if (s.tip) {
      const [x, y] = s.tip, r = small ? 13 : 17;
      const gv = s.tel.grade, col = Math.abs(gv) < 0.12 ? cream(0.95) : rgba(gv > 0 ? pal.cut : pal.fill, a * 0.95);
      g.lineWidth = 1; g.strokeStyle = cream(0.7);
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
      g.beginPath();
      for (let q = 0; q < 4; q++) { const dx = q < 2 ? 1 - 2 * q : 0, dy = q < 2 ? 0 : 5 - 2 * q; g.moveTo(x + dx * (r + 4), y + dy * (r + 4)); g.lineTo(x + dx * (r + 10), y + dy * (r + 10)); }
      g.stroke();
      g.fillStyle = col; g.beginPath(); g.arc(x, y, 2, 0, Math.PI * 2); g.fill();
      // grade ladder: +/- 2 m around the design grade, marker = teeth elevation
      // phones: the ladder goes to the side with room (its words are 12 px); elsewhere it is always on the right
      const dr = phone && x + r + 26 + 96 > W - 6 ? -1 : 1, lx = x + dr * (r + 26), lh = small ? 64 : 92, top = y - lh / 2, k = lh / 4;
      g.strokeStyle = cream(0.35); g.beginPath(); g.moveTo(lx, top); g.lineTo(lx, top + lh);
      for (let i = 0; i <= 8; i++) { const ty = top + i * lh / 8, w = i % 2 ? 3 : 6; g.moveTo(lx, ty); g.lineTo(lx + w, ty); }
      g.stroke();
      g.strokeStyle = cream(0.9); g.beginPath(); g.moveTo(lx - 6 * dr, y); g.lineTo(lx + 12 * dr, y); g.stroke();
      text(words.grade, lx + 16 * dr, y + 3.5, phone ? FS : small ? 9 : 10, cream(0.75), { font: sans, align: dr > 0 ? 'left' : 'right' });
      const my = Math.max(top, Math.min(top + lh, y - Math.max(-2, Math.min(2, gv)) * k));
      g.fillStyle = col; g.beginPath(); g.moveTo(lx - 2 * dr, my); g.lineTo(lx - 9 * dr, my - 4.5); g.lineTo(lx - 9 * dr, my + 4.5); g.closePath(); g.fill();
      if (phone) text(pad(gv, 1, 2) + ' m', lx + 16 * dr, Math.abs(my - y) < 16 ? y + 19 : my + 4, FS, col, { align: dr > 0 ? 'left' : 'right' });   // phones: beside the ladder, under 'Grade' when the marker is near the centre line, clear of the reticle
      else text(pad(gv, 1, 2) + ' m', lx - 13 * dr, my + 3.5, small ? 10 : 11, col, { align: dr > 0 ? 'right' : 'left' });
    }
    // readout, bottom of the safe band, level with the hint: always on in the dig view. Autopilot blinks, Manual holds steady.
    const ty = (1 - s.safeBottom) * H - (phone ? 10 : small ? 12 : 16), x0 = Math.max(16, Math.min(40, W * 0.03)), T = s.tel, sz = phone ? FS : small ? 9 : 10.5;
    let rx = x0;   // where the readout ends
    {
      const cr = k => rgba(A, a * k);
      let x = x0;
      const item = (label, val) => { x += textW(label.toUpperCase(), x, ty, sz, cr(phone ? 0.65 : 0.5), { font: sans, weight: 500 }) + 6; x += textW(val, x, ty, sz, cr(0.92)) + (small ? 12 : 22); };
      const blink = T.auto ? 0.55 + 0.45 * Math.sin(s.t * 4) : 1;
      g.fillStyle = cr(0.9 * blink); g.beginPath(); g.arc(x + 3, ty - 3.5, 3, 0, Math.PI * 2); g.fill(); x += 12;
      const wA = textW((T.auto ? words.auto : words.manual).toUpperCase(), x, ty, sz, cr(0.92), { font: sans, weight: 600 });
      const kO = sz + '|' + (T.auto ? words.manual : words.auto); let wO = lw.get(kO); if (wO === undefined) { wO = g.measureText((T.auto ? words.manual : words.auto).toUpperCase()).width; lw.set(kO, wO); }   // the other word's width: cached (same font as the line above)
      x += Math.max(wA, wO) + (small ? 12 : 22);   // same slot for both words: the values never shift
      if (!phone || W >= 420) item(words.swing, pad(T.swing, 3, 1) + '°');   // phones: Swing is the low-value field, it goes before any text shrinks
      item(words.reach, T.reach.toFixed(2).padStart(5, '0') + ' m');
      if (!small) item(words.depth, pad(T.grade, 1, 2) + ' m');
      item(words.load, String(Math.round(T.load * 100)).padStart(3, '0') + '%');
      g.strokeStyle = cr(0.18); g.beginPath(); g.moveTo(x0, ty - 15); g.lineTo(Math.min(W - x0, x - 10), ty - 15); g.stroke();
      rx = x;
    }
    // hint: bottom centre of the safe band, under the machine, 14 px. It sits level with the readout when it clears it (the widest
    // of its texts decides, so it never hops between rows), else one row above the readout's rule. "Esc to cancel" rides beside
    // it on the right (never over the readout, which is on the left). hintPulse (0..1) breathes it for the first hint.
    const ht = s.hintText;
    if (s.hint > 0.01 && ht) {
      if (hintW0 !== W) { hintW0 = W; hintMax = 0; g.font = `500 14px ${sans}`; for (const k of HINTS) if (words[k]) hintMax = Math.max(hintMax, g.measureText(words[k]).width); }
      g.font = `500 14px ${sans}`;
      const tw = g.measureText(ht).width + 32, th = 34, hp = s.hintPulse || 0, cx = W / 2;
      const lift = cx - (hintMax + 32) / 2 < rx + 16 ? 38 : 0, hy = ty - 5 - lift, w = tw * (1 + 0.05 * hp), h = th * (1 + 0.05 * hp), k = s.hint;
      g.lineWidth = 1; g.strokeStyle = cream((0.5 + 0.45 * hp) * k); g.fillStyle = `rgba(0,0,0,${(0.42 * a * k).toFixed(3)})`;
      g.beginPath(); g.roundRect ? g.roundRect(cx - w / 2, hy - h / 2, w, h, h / 2) : g.rect(cx - w / 2, hy - h / 2, w, h); g.fill(); g.stroke();
      if (hp > 0.01) { const e = 5 + 8 * hp; g.strokeStyle = cream(0.4 * hp * k); g.beginPath(); g.roundRect ? g.roundRect(cx - w / 2 - e, hy - h / 2 - e, w + 2 * e, h + 2 * e, h / 2 + e) : g.rect(cx - w / 2 - e, hy - h / 2 - e, w + 2 * e, h + 2 * e); g.stroke(); }
      text(ht, cx, hy + 5, 14, cream(0.97 * k), { font: sans, align: 'center', weight: 500 });
      hintBox[0] = cx - tw / 2; hintBox[1] = hy - th / 2; hintBox[2] = cx + tw / 2; hintBox[3] = hy + th / 2;
      if (s.hintSub) {
        g.font = `400 12px ${sans}`; const sw = g.measureText(s.hintSub).width, sx = cx + tw / 2 + 14;
        if (sx + sw < W - x0) { text(s.hintSub, sx, hy + 4, 12, cream(0.75 * k), { font: sans }); hintBox[2] = sx + sw; }
      }
    }
  }
  const HINTS = ['hint', 'hintPoint', 'hintClose', 'hintRelease', 'hintClick'];
  let hintW0 = 0, hintMax = 0;   // the widest hint text at this width (cached per resize)

  // execution: one tag per machine, a leader up to a label with a live number
  // execution: one tag per machine, a leader up to a label with a live number. Labels never overlap: each takes the first
  // free slot going up from its machine, and flips to the left near the right edge.
  const boxes = [], tagOut = [0, 1, 2].map(() => [0, 0, 0, 0, 0]), hintBox = [0, 0, 0, 0];
  let s0 = null;
  let nb = 0;
  function tags(list, a) {
    nb = 0;
    for (let j = 0; j < 3; j++) { const M = s0.mbox[j], B = boxes[nb] || (boxes[nb] = [0, 0, 0, 0]); B[0] = M[0]; B[1] = M[1]; B[2] = M[2]; B[3] = M[3]; nb++; }   // machines first: labels keep off them
    for (let i = 0; i < list.length; i++) {
      const T = list[i];
      if (!T || !T.p || T.a < 0.01) continue;
      const k = a * T.a, [x, y] = T.p, small = W < 600, fs = phone ? 12 : small ? 10.5 : 11.5;
      g.font = `600 ${fs}px ${sans}`; const kL = fs + '|' + T.label; let w1 = lw.get(kL); if (w1 === undefined) { w1 = g.measureText(T.label).width; lw.set(kL, w1); } g.font = `400 ${phone ? fs : fs - 1}px ${FONT_MONO}`; const w2 = g.measureText(T.value).width;
      const tw = w1 + 8 + w2 + 12, flip = x + 18 + tw > W - 12;
      let ly = y - (small ? 26 : 34), lx = flip ? x - 18 : x + 18;
      const bx = flip ? lx - tw : lx;
      const minY = s0.safeTop * H + fs + 6, maxY = (1 - s0.safeBottom) * H - 8; let dir = -1; if (ly < minY) { ly = y + fs + 14; dir = 1; }   // never up into the heading
      for (let n = 0; n < 48; n++) {
        let hit = false; for (let q = 0; q < nb && !hit; q++) { const B = boxes[q]; hit = bx < B[2] && bx + tw > B[0] && ly - fs < B[3] && ly + 4 > B[1]; }
        if (!hit && ly <= maxY) break; ly += dir * (fs + 6) * 0.5; if (ly < minY) { ly = y + fs + 14; dir = 1; } }   // up past its machine, else down below it
      const B = boxes[nb] || (boxes[nb] = [0, 0, 0, 0]); B[0] = bx; B[1] = ly - fs; B[2] = bx + tw; B[3] = ly + 4; nb++;
      const O = tagOut[i]; O[0] = B[0]; O[1] = B[1]; O[2] = B[2]; O[3] = B[3]; O[4] = 1;
      g.strokeStyle = rgba(pal.accent, 0.6 * k); g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, y); g.lineTo(lx, ly); g.lineTo(lx + (flip ? -8 : 8), ly); g.stroke();
      g.fillStyle = rgba(pal.accent, 0.95 * k); g.beginPath(); g.arc(x, y, 2.5, 0, Math.PI * 2); g.fill();
      const tx = flip ? lx - tw + 2 : lx + 12;
      text(T.label, tx, ly + 4, fs, rgba(pal.accent, 0.95 * k), { font: sans, weight: 600 });
      text(T.value, tx + w1 + 8, ly + 4, phone ? fs : fs - 1, rgba(T.color || pal.accent, 0.8 * k));
    }
  }
  // planning: a label with a number on each zone
  function zones(list, a) {
    for (const Z of list) {
      if (!Z || Z.a < 0.01) continue;
      const k = a * Z.a, [x, y] = Z.p;
      const fz = phone ? 12 : 11.5; g.fillStyle = rgba('#0b0f14', 0.62 * k); g.fillRect(x - 36, y - fz - 3, 72, fz * 2 + 12);   // a plate: the labels sit over dots and contour lines
      text(Z.label, x, y, fz, rgba(Z.color, 0.95 * k), { font: sans, weight: 600, align: 'center' });
      text(Z.value, x, y + (phone ? 16 : 15), fz, rgba(pal.accent, 0.75 * k), { align: 'center' });
    }
  }

  // planning (sol-plan.js): the sheet frame on the flat drawing (a double border and a title block). The sequence no longer has a flat drawing, so S.sheet stays 0 and this is idle; kept for the target-grade label, the
  // target-grade label with a leader to the target pad, and the cut / fill labels with their volumes. Text is words (data-sol-plan-*), already upper case
  // in the state (no string work per frame).
  function plan(S, a) {
    const sa = a * S.sheet;
    if (sa > 0.01) {
      const x0 = S.rect[0], y0 = S.rect[1], x1 = S.rect[2], y1 = S.rect[3];   // the border is sized to the site on screen, with a margin
      g.lineWidth = 1; g.strokeStyle = rgba(pal.accent, 0.5 * sa); g.strokeRect(x0 + 0.5, y0 + 0.5, x1 - x0, y1 - y0);
      g.strokeStyle = rgba(pal.accent, 0.22 * sa); g.strokeRect(x0 + 6.5, y0 + 6.5, x1 - x0 - 12, y1 - y0 - 12);
      const fs = phone ? 12 : 11, fm = phone ? 12 : 10; g.font = `600 ${fs}px ${sans}`; const w1 = g.measureText(S.title).width; g.font = `400 ${fm}px ${FONT_MONO}`; const w2 = g.measureText(S.sub).width;
      const bw = Math.max(w1, w2) + 24, bh = 44, bx = x1 - 6 - bw, by = y0 + 6;   // top right, inside the sheet (the bottom may run behind the controls panel and the cards)
      g.fillStyle = rgba('#0b0f14', 0.55 * sa); g.fillRect(bx, by, bw, bh);
      g.strokeStyle = rgba(pal.accent, 0.5 * sa); g.strokeRect(bx + 0.5, by + 0.5, bw, bh);
      text(S.title, bx + 12, by + 19, fs, rgba(pal.accent, 0.95 * sa), { font: sans, weight: 600 });
      text(S.sub, bx + 12, by + 35, fm, rgba(pal.accent, 0.7 * sa));
    }
    if (sa > 0.01) {   // elevation labels on the index contours (m)
      const fm = phone ? 12 : 10;
      for (let i = 0; i < S.labels.length; i++) { const Lb = S.labels[i]; if (Lb.a < 0.01) continue; const w = g.measureText(Lb.text).width; g.font = `400 ${fm}px ${FONT_MONO}`;
        g.fillStyle = rgba('#0b0f14', 0.7 * sa); g.fillRect(Lb.p[0] - w / 2 - 3, Lb.p[1] - fm + 1, w + 6, fm + 3); text(Lb.text, Lb.p[0], Lb.p[1], fm, rgba(pal.accent, 0.85 * sa * Lb.a), { align: 'center' }); }
    }
    const T = S.target;
    if (T.a > 0.01) {
      const k = a * T.a, x = T.p[0], y = T.p[1], fs = phone ? 12 : 10.5, flip = x > W * 0.5;
      g.font = `600 ${fs}px ${sans}`; const w = g.measureText(T.label).width, lx = flip ? x - 22 : x + 22, ly = y + 36;   // the leader runs down into the site: nothing of the label sits above its anchor on the back edge
      g.strokeStyle = rgba(pal.accent, 0.6 * k); g.beginPath(); g.moveTo(x, y); g.lineTo(lx, ly); g.lineTo(lx + (flip ? -w - 10 : w + 10), ly); g.stroke();
      g.fillStyle = rgba(pal.accent, 0.95 * k); g.beginPath(); g.arc(x, y, 2.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = rgba('#0b0f14', 0.6 * k); g.fillRect((flip ? lx - w - 6 : lx + 6) - 4, ly - fs - 3, w + 8, fs + 8);   // a plate: the label sits over contour lines
      text(T.label, flip ? lx - w - 6 : lx + 6, ly - 5, fs, rgba(pal.accent, 0.95 * k), { font: sans, weight: 600 });
    }
    zones(S.zones, a);
  }
  let s0p = null;

  return {
    canvas: cv, resize, tagOut, hintBox, stopBtn, get redraws() { return redraws; },
    draw(s) {
      const any = s.wDig > 0.01 || s.wExec > 0.01 || s.wPlan > 0.01;
      if (!any) { if (!blank) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); blank = true; } return; }
      blank = false; redraws++;
      g.setTransform(pr, 0, 0, pr, 0, 0); g.clearRect(0, 0, W, H);
      if (s.wDig > 0.01) dig(s, s.wDig);
      if (s.wDig > 0.01) zoneTag(s.zoneTag, s.wDig);   // the visitor's closed zone tag: the dig view only (Planning outlines the hole itself)
      for (const O of tagOut) O[4] = 0;
      if (s.wExec > 0.01) { s0 = s; tags(s.tags, s.wExec); }
      if (s.wPlan > 0.01 && s.plan) { s0p = s; plan(s.plan, s.wPlan); }
    },
    clear() { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); blank = true; },
    dispose() { cv.remove(); btn.removeEventListener('click', stopClick); btn.removeEventListener('pointerdown', stopDown); btn.removeEventListener('touchstart', stopDown); if (pageBtn) btn.hidden = true; else btn.remove(); },
  };
}

// ------------------------------------------------------------------ Orchestration tags (sol-assign.js): its own 2D canvas over the WebGL one
// One tag per machine: a dot on the machine's cab, a leader up to a plate with "<name> . <label>" (colour of its task) or just the name (dim)
// while idle. Labels never overlap each other or a machine and stay inside the safe band (and right of the Gantt panel). No allocation per
// draw: the boxes are preallocated, alpha goes through globalAlpha (one style string per tag, made when it is assigned), widths are cached.
export function createAssignHud(host, pal, { phone = false, prMax = 2 } = {}) {
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none';
  host.appendChild(cv);
  const g = cv.getContext('2d');
  const sans = getComputedStyle(host).fontFamily || 'system-ui, sans-serif';
  let W = 1, H = 1, pr = 1, blank = true, blank0 = true;
  const NB = 14, bx = new Float32Array(NB * 4), widths = new Map(), order = [0, 1, 2, 3, 4], PLATE = 'rgba(8,11,15,0.82)', GAP = 16;
  // assigned tags: the machine name (13 px) over the task label in the task colour (12 px) on a dark plate; idle tags: one small dim line
  const f1 = phone ? 12.5 : 13, f2 = phone ? 11.5 : 12, f0 = phone ? 11 : 11.5;
  const FONT1 = '600 ' + f1 + 'px ' + sans, FONT2 = '500 ' + f2 + 'px ' + sans, FONT0 = '600 ' + f0 + 'px ' + sans;
  const CX = new Float32Array(8), CY = new Float32Array(8);
  function resize(w, h, dpr) {
    const p = Math.min(prMax, dpr || 1); if (w === W && h === H && p === pr && !blank0) return;
    blank0 = false; W = w; H = h; pr = p;
    cv.width = Math.max(1, Math.round(w * pr)); cv.height = Math.max(1, Math.round(h * pr)); blank = false;
  }
  function clear() { if (blank) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); blank = true; }
  function width(font, text) { const key = font + '|' + text; let w = widths.get(key); if (w === undefined) { g.font = font; w = g.measureText(text).width; widths.set(key, w); } return w; }
  function draw(S) {
    if (S.w < 0.01) { clear(); return; }
    blank = false; g.setTransform(pr, 0, 0, pr, 0, 0); g.clearRect(0, 0, W, H);
    const tags = S.tags, n = tags.length, minY = S.safeTop * H + 6, maxY = (1 - S.safeBottom) * H - 6, minX = (S.safeLeft || 0) * W + 8;
    let nb = 0;
    for (let i = 0; i < n; i++) { const b = tags[i].box; bx[nb * 4] = b[0]; bx[nb * 4 + 1] = b[1]; bx[nb * 4 + 2] = b[2]; bx[nb * 4 + 3] = b[3]; nb++; }   // machines first: plates keep off them
    const nMach = nb;
    // the focused tag is laid out first so it keeps its place, then the rest in order
    let o0 = 0; for (let i = 0; i < n; i++) if (tags[i].hl) { order[0] = i; o0 = 1; break; }
    for (let i = 0; i < n; i++) if (!(o0 && order[0] === i)) order[o0++] = i;
    g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    for (let oi = 0; oi < n; oi++) {
      const T = tags[order[oi]], R = T.rect; R[0] = R[1] = R[2] = R[3] = 0; if (T.a < 0.01) continue;
      const x = T.p[0], y = T.p[1], two = T.on && T.label, tw = (two ? Math.max(width(FONT1, T.name), width(FONT2, T.label)) : width(FONT0, T.name)) + 20, th = two ? f1 + f2 + 18 : f0 + 10;
      // candidates: above right, below right, above left, below left, then a row farther out
      const up = -(th + 20), dn = 20, up2 = up - th - GAP, dn2 = dn + th + GAP;
      CX[0] = 16; CY[0] = up; CX[1] = 16; CY[1] = dn; CX[2] = -16 - tw; CY[2] = up; CX[3] = -16 - tw; CY[3] = dn; CX[4] = 16; CY[4] = up2; CX[5] = 16; CY[5] = dn2; CX[6] = -16 - tw; CY[6] = up2; CX[7] = -16 - tw; CY[7] = dn2;
      let pick = -1, bestC = 1e9, bq = 0;
      for (let q = 0; q < 8; q++) {
        const px = Math.max(minX, Math.min(W - 10 - tw, x + CX[q])), py = y + CY[q];
        let cost = 0;
        if (py < minY) cost += (minY - py) * 4; if (py + th > maxY) cost += (py + th - maxY) * 4;
        for (let b = 0; b < nb; b++) {
          const gap = b < nMach ? 4 : GAP;
          const ox = Math.min(px + tw + gap, bx[b * 4 + 2]) - Math.max(px - gap, bx[b * 4]), oy = Math.min(py + th + gap, bx[b * 4 + 3]) - Math.max(py - gap, bx[b * 4 + 1]);
          if (ox > 0 && oy > 0) cost += Math.min(ox, oy) * 3 + 20;
        }
        cost += q * 0.5;
        if (cost < bestC) { bestC = cost; pick = q; bq = py; if (cost < 1) break; }
      }
      const px = Math.max(minX, Math.min(W - 10 - tw, x + CX[pick])), py = bq;
      if (nb < NB) { bx[nb * 4] = px; bx[nb * 4 + 1] = py; bx[nb * 4 + 2] = px + tw; bx[nb * 4 + 3] = py + th; nb++; }
      R[0] = px; R[1] = py; R[2] = px + tw; R[3] = py + th;
      const k = S.w * T.a * (T.on ? 1 : 0.6) * T.dim, style = T.on ? T.css : pal.accent;
      // leader from the anchor to the plate's nearest edge, then the one to the work area
      const ex = Math.max(px, Math.min(px + tw, x)), ey = y < py ? py : y > py + th ? py + th : (py + th / 2);
      g.globalAlpha = k * 0.7; g.strokeStyle = style; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
      g.globalAlpha = k; g.fillStyle = style; g.beginPath(); g.arc(x, y, T.hl ? 3.8 : 3, 0, Math.PI * 2); g.fill();
      if (T.wa) {
        const wx = T.wp[0], wy = T.wp[1], sx = Math.max(px, Math.min(px + tw, wx)), sy = wy < py ? py : wy > py + th ? py + th : py + th / 2;
        g.globalAlpha = k * (T.hl ? 0.9 : 0.6); g.lineWidth = T.hl ? 1.6 : 1.2; g.beginPath(); g.moveTo(sx, sy); g.lineTo(wx, wy); g.stroke();
        g.globalAlpha = k * 0.9; g.beginPath(); g.arc(wx, wy, 3, 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = k * 0.96; g.fillStyle = PLATE; g.fillRect(px, py, tw, th);
      g.globalAlpha = k * (T.hl ? 1 : 0.9); g.strokeStyle = style; g.lineWidth = T.hl ? 1.8 : 1.2; g.strokeRect(px + 0.5, py + 0.5, tw - 1, th - 1);
      g.globalAlpha = k;
      if (two) {
        g.fillStyle = '#f4efe6'; g.font = FONT1; g.fillText(T.name, px + 10, py + f1 + 5);
        g.fillStyle = style; g.font = FONT2; g.fillText(T.label, px + 10, py + f1 + f2 + 10);
      } else { g.fillStyle = style; g.font = FONT0; g.fillText(T.name, px + 10, py + f0 + 4); }
    }
    g.globalAlpha = 1;
  }
  return { canvas: cv, resize, draw, clear, dispose() { cv.remove(); } };
}
