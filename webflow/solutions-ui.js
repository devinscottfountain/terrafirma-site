/* Solutions UI: Planning controls and the Orchestration Gantt sequence.
   Lives in the HTML embed at the end of the Solutions section in Webflow (the Home footer code block is at its 50,000 character limit).
   ES5, no imports. Reads window.tfSolutions, talks to the scene only through window events (docs/solutions-tabs-v2.md).
   Returns { destroy() }. Note: tf:solutions-run reuses one event object and one detail object (read detail.p synchronously). */
function initSolutionsUI(root, gsap) {
  'use strict';
  if (!root || !gsap) { return { destroy: function () {} }; }

  var win = window;
  var doc = document;
  var NS = 'http://www.w3.org/2000/svg';
  var bound = [];

  function on(target, type, fn, opts) {
    target.addEventListener(type, fn, opts || false);
    bound.push([target, type, fn, opts || false]);
  }
  function fire(name, detail) { win.dispatchEvent(new CustomEvent(name, { detail: detail })); }
  function q(sel, ctx) { return (ctx || root).querySelector(sel); }
  function qa(sel, ctx) { return Array.prototype.slice.call((ctx || root).querySelectorAll(sel)); }
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function reduced() { return !!(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function hex2(n) { n = Math.round(n); return (n < 16 ? '0' : '') + n.toString(16); }
  // computed colour as #rrggbb (falls back to the raw string for anything else)
  function toHex(c) {
    var m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/.exec(c || '');
    return m ? '#' + hex2(+m[1]) + hex2(+m[2]) + hex2(+m[3]) : (c || '');
  }

  /* ---------- mode and panel visibility ---------- */
  var plan = q('[data-sol-plan]');
  var gantt = q('[data-sol-gantt]');
  var mode = readMode();
  var onScreen = false;
  var timers = {};

  function readMode() {
    var t = q('[data-tab][aria-expanded="true"], [data-tab][aria-selected="true"]');   // the open card (Webflow), or a selected tab (test page)
    return (t && t.getAttribute('data-tab')) || 'execution';
  }
  // hidden attribute plus a short opacity fade (CSS owns the transition, none under reduced motion)
  function setShown(el, id, shown) {
    if (!el) { return; }
    clearTimeout(timers[id]);
    if (shown) {
      if (el.hidden) { el.hidden = false; el.setAttribute('data-shown', 'false'); void el.offsetWidth; }
      el.setAttribute('data-shown', 'true');
    } else if (!el.hidden) {
      el.setAttribute('data-shown', 'false');
      timers[id] = setTimeout(function () { el.hidden = true; }, 220);
    }
  }

  /* ---------- Planning controls ---------- */
  var P = null;
  if (plan) {
    P = {
      steps: [], readouts: [], dur: 21.5, step: -2, playing: null, dragging: false, seekV: -1,
      legend: q('[data-sol-plan-legend]', plan), play: q('[data-sol-plan-play]', plan), seek: q('[data-sol-plan-seek]', plan),
      nums: { moved: q('[data-sol-plan-moved]', plan), total: q('[data-sol-plan-total]', plan), day: q('[data-sol-plan-day]', plan), days: q('[data-sol-plan-days]', plan) },
      last: { moved: null, total: null, day: null, days: null },
      whenPlaying: null, whenPaused: null
    };
    qa('[data-sol-plan-step]', plan).forEach(function (b) { P.steps[+b.getAttribute('data-sol-plan-step')] = b; });
    qa('[data-sol-plan-readout]', plan).forEach(function (r) { P.readouts[+r.getAttribute('data-sol-plan-readout')] = r; });
    if (P.play) {
      P.whenPlaying = q('[data-when="playing"]', P.play);
      P.whenPaused = q('[data-when="paused"]', P.play);
    }
  }
  var nf = (win.Intl && Intl.NumberFormat) ? new Intl.NumberFormat('en-US') : null;
  function fmt(n) { return nf ? nf.format(n) : String(n); }

  function applyStep(step) {
    if (!P || P.step === step) { return; }
    P.step = step;
    var i;
    for (i = 0; i < P.steps.length; i++) {
      if (!P.steps[i]) { continue; }
      if (i === step) { P.steps[i].setAttribute('aria-current', 'step'); } else { P.steps[i].removeAttribute('aria-current'); }
    }
    for (i = 0; i < P.readouts.length; i++) { if (P.readouts[i]) { P.readouts[i].hidden = (i !== step); } }
    if (P.legend) { P.legend.hidden = step < 2; }
  }
  function applyPlaying(pl) {
    if (!P || P.playing === pl) { return; }
    P.playing = pl;
    if (P.play) { P.play.setAttribute('aria-pressed', pl ? 'true' : 'false'); }
    if (P.whenPlaying) { P.whenPlaying.hidden = !pl; }
    if (P.whenPaused) { P.whenPaused.hidden = pl; }
  }
  function applySeek(v) {
    if (!P.seek || v === P.seekV) { return; }
    P.seekV = v;
    P.seek.value = v;
    P.seek.style.setProperty('--sol-seek-p', (v / (+P.seek.max || 1000) * 100) + '%');
  }
  function applyNum(k, v) {
    if (typeof v !== 'number' || P.last[k] === v) { return; }
    P.last[k] = v;
    if (P.nums[k]) { P.nums[k].textContent = fmt(v); }
  }
  function onPlan(e) {
    var d = (e && e.detail) || {};
    if (typeof d.dur === 'number' && d.dur > 0) { P.dur = d.dur; }
    if (typeof d.step === 'number') { applyStep(d.step); }
    if (typeof d.playing === 'boolean') { applyPlaying(d.playing); }
    if (P.seek && !P.dragging && typeof d.t === 'number') { applySeek(Math.round(clamp01(d.t / P.dur) * (+P.seek.max || 1000))); }
    applyNum('moved', d.moved); applyNum('total', d.total); applyNum('day', d.day); applyNum('days', d.days);
  }
  if (P) {
    on(win, 'tf:solutions-plan', onPlan);
    P.steps.forEach(function (b, i) {
      if (!b) { return; }
      on(b, 'click', function () {
        fire('tf:solutions-plan-set', { step: i });
        applyStep(i); applyPlaying(true); // optimistic, the next tf:solutions-plan confirms
      });
    });
    if (P.play) {
      on(P.play, 'click', function () {
        var next = !(P.play.getAttribute('aria-pressed') === 'true');
        fire('tf:solutions-plan-set', { playing: next });
        applyPlaying(next);
      });
    }
    if (P.seek) {
      // dragging pauses; releasing leaves it paused
      var endDrag = function () { P.dragging = false; };
      on(P.seek, 'pointerdown', function () { P.dragging = true; });
      on(P.seek, 'pointerup', endDrag);
      on(P.seek, 'pointercancel', endDrag);
      on(P.seek, 'change', endDrag);
      on(P.seek, 'blur', endDrag);
      on(P.seek, 'input', function () {
        var max = +P.seek.max || 1000;
        var v = +P.seek.value;
        P.seekV = v;
        P.seek.style.setProperty('--sol-seek-p', (v / max * 100) + '%');
        fire('tf:solutions-plan-set', { t: v / max * P.dur, playing: false });
        applyPlaying(false);
      });
    }
  }

  /* ---------- Gantt ---------- */
  var T_SCHED = 3, T_ROW = 1.6, T_FLY0 = 0.1, T_FLY = 1.0, T_RUN = 7, T_HOLD = 1.5;
  var rows = [];
  var byKey = {};
  var N = 9, R = 0, T_RUN0 = 0;
  var tl = null, seqOn = false, endDone = false;
  var flyIdx = -1, nAssigned = 0, lastP = -1, runOn = false;
  var hoverKey = null, pickKey = null, curFocus = null;
  var layer = null, svg = null, ph = null, setPh = null, countEl = null;
  var runDetail = { p: 0 };
  var runEv = null;
  var rowRect = [];

  function writeCount() { if (countEl) { countEl.textContent = nAssigned + ' / ' + R; } }
  function setChip(r, assigned) {
    if (r.labUn) { r.labUn.hidden = assigned; }
    if (r.labAs) { r.labAs.hidden = !assigned; }
  }
  function setActive(i) {
    for (var k = 0; k < R; k++) {
      if (k === i) { rows[k].el.setAttribute('data-active', ''); } else { rows[k].el.removeAttribute('data-active'); }
    }
  }
  function hideFlier(r) { if (r.flier) { r.flier.style.display = 'none'; } }
  function unlink(r) {
    r.linked = false; r.lineVis = false;
    gsap.killTweensOf(r.line);
    r.line.style.opacity = 0;
  }
  function resetVisuals() {
    var k, r;
    flyIdx = -1; nAssigned = 0; lastP = -1; runOn = false;
    for (k = 0; k < R; k++) {
      r = rows[k];
      r.el.removeAttribute('data-assigned'); r.el.removeAttribute('data-active');
      setChip(r, false); hideFlier(r); unlink(r);
      gsap.set(r.bar, { scaleX: 0, transformOrigin: '0% 50%' });
      r.setFill(0); r.fillV = 0;
    }
    if (ph) { ph.style.opacity = 0; setPh(-100); }
    writeCount();
  }
  function readColor(r) { return toHex(win.getComputedStyle(r.bar).color); }
  function taskLabel(r) { return r.nameEl ? r.nameEl.textContent.replace(/^\s+|\s+$/g, '') : r.key; }
  function assignNow(r) {
    r.color = readColor(r);
    // from/to: the bar's window as fractions of the schedule (0 to 1); the scene works the machine only inside it
    fire('tf:solutions-assign', { key: r.key, label: taskLabel(r), color: r.color, from: (r.start - 1) / N, to: r.end / N });
    r.el.setAttribute('data-assigned', '');
    r.el.style.setProperty('--sol-c', r.color);
    setChip(r, true);
    nAssigned++; writeCount();
  }

  // chip position relative to its row, so each frame needs only the row rect (refreshed on resize and when the chip text changes)
  function measure(r) {
    var a = r.el.getBoundingClientRect(), b = r.chip.getBoundingClientRect();
    r.cdx = b.left + b.width * 0.5 - a.left; r.cdy = b.top + b.height * 0.5 - a.top; r.crx = b.right - a.left;
  }

  function ensureFlier(r) {
    if (r.flier) { return; }
    var f = r.chip.cloneNode(true);
    f.removeAttribute('data-sol-task-chip');
    f.setAttribute('data-sol-fly-chip', '');
    qa('[data-when]', f).forEach(function (s) { s.hidden = s.getAttribute('data-when') !== 'assigned'; });
    f.style.display = 'none';
    f.style.opacity = 0;
    layer.appendChild(f);
    r.flier = f;
    r.fx = gsap.quickSetter(f, 'x', 'px');
    r.fy = gsap.quickSetter(f, 'y', 'px');
    r.fo = gsap.quickSetter(f, 'opacity');
  }
  function startFly(i) {
    var r = rows[i];
    ensureFlier(r);
    measure(r);
    r.flier.style.setProperty('--sol-c', readColor(r));
    r.flier.style.display = 'block';
    r.fw = r.flier.offsetWidth; r.fh = r.flier.offsetHeight; // measured once per flight
    flyIdx = i;
  }
  function arrive(i) {
    var r = rows[i];
    if (flyIdx === i) { flyIdx = -1; }
    hideFlier(r);
    assignNow(r);
    measure(r);
    r.line.setAttribute('stroke', r.color);
    r.linked = true; r.lineVis = false;
    gsap.to(r.line, { opacity: 0.3, duration: 0.4, overwrite: true });
  }
  function clearActive() { setActive(-1); }

  // one pass per frame: read all rects, then write
  function tick() {
    if (!seqOn) { return; }
    var time = tl.time();
    var api = win.tfSolutions;
    var hasApi = !!(api && typeof api.screenOf === 'function');
    var k, r, t, rc, vis, tx, ty, x0, y0, f, e, mx, my, dx, dy, cx, cy, u, bx, by;

    // reads: one rect per row that needs it, all before any write
    for (k = 0; k < R; k++) {
      r = rows[k];
      if (k === flyIdx || r.linked) {
        rc = r.el.getBoundingClientRect();
        r.rl = rc.left; r.rr = rc.right; r.rt = rc.top; r.rh = rc.height;
      }
    }

    // chip in flight: curve to the machine, re-read every frame so it tracks
    if (flyIdx >= 0) {
      r = rows[flyIdx];
      f = clamp01((time - (T_SCHED + flyIdx * T_ROW + T_FLY0)) / T_FLY);
      e = f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f);
      vis = false; tx = 0; ty = 0;
      if (hasApi) { t = api.screenOf(r.key); if (t && t.visible) { vis = true; tx = t.x; ty = t.y; } }
      x0 = r.rl + r.cdx; y0 = r.rt + r.cdy;
      if (vis) {
        mx = (x0 + tx) * 0.5; my = (y0 + ty) * 0.5; dx = tx - x0; dy = ty - y0;
        cx = mx + dy * 0.3; cy = my - dx * 0.3; // control point off the straight line
        u = 1 - e;
        bx = u * u * x0 + 2 * u * e * cx + e * e * tx; // quadratic bezier
        by = u * u * y0 + 2 * u * e * cy + e * e * ty;
        r.fx(bx - r.fw * 0.5); r.fy(by - r.fh * 0.5);
        r.fo(f < 0.08 ? f / 0.08 : (f > 0.92 ? (1 - f) / 0.08 : 1));
      } else {
        // no scene or machine off screen: the chip just fades at the row
        r.fx(x0 - r.fw * 0.5); r.fy(y0 - r.fh * 0.5); r.fo(1 - e);
      }
    }

    // link lines from each assigned row to its machine
    for (k = 0; k < R; k++) {
      r = rows[k];
      if (!r.linked) { continue; }
      vis = false; tx = 0; ty = 0;
      if (hasApi) { t = api.screenOf(r.key); if (t && t.visible) { vis = true; tx = t.x; ty = t.y; } }
      if (vis) {
        // origin: the row's right edge when the machine is to the right of the panel, else the chip
        if (tx > r.rr + 8) { x0 = r.rr; y0 = r.rt + r.rh * 0.5; } else { x0 = r.rl + r.crx; y0 = r.rt + r.cdy; }
        if (!r.lineVis) { r.line.style.display = ''; r.lineVis = true; }
        if (Math.abs(r.lx1 - x0) > 0.25) { r.line.x1.baseVal.value = r.lx1 = x0; }
        if (Math.abs(r.ly1 - y0) > 0.25) { r.line.y1.baseVal.value = r.ly1 = y0; }
        if (Math.abs(r.lx2 - tx) > 0.25) { r.line.x2.baseVal.value = r.lx2 = tx; }
        if (Math.abs(r.ly2 - ty) > 0.25) { r.line.y2.baseVal.value = r.ly2 = ty; }
      } else if (r.lineVis) { r.line.style.display = 'none'; r.lineVis = false; }
    }

    // run phase: playhead, bar fills, tf:solutions-run each frame
    if (time >= T_RUN0) {
      var p = clamp01((time - T_RUN0) / T_RUN);
      if (!runOn) { runOn = true; ph.style.opacity = 1; }
      if (lastP < 0) { lastP = 0; runDetail.p = 0; win.dispatchEvent(runEv); }
      if (p !== lastP) {
        lastP = p; runDetail.p = p; win.dispatchEvent(runEv);
        setPh(p * 100 - 100);
        for (k = 0; k < R; k++) {
          r = rows[k];
          f = clamp01((p * N - (r.start - 1)) / (r.end - r.start + 1));
          if (Math.abs(f - r.fillV) > 0.001) { r.setFill(f); r.fillV = f; }
        }
      }
    }
  }

  function onLoop() {
    resetVisuals();
    fire('tf:solutions-assign', { reset: true });
  }

  function buildTimeline() {
    var k, rs, dur = 0.6, gap = R > 1 ? (T_SCHED - dur) / (R - 1) : 0;
    tl = gsap.timeline({ paused: true, repeat: -1, onRepeat: onLoop });
    // schedule in, row by row
    for (k = 0; k < R; k++) { tl.to(rows[k].bar, { scaleX: 1, duration: dur, ease: 'power2.out' }, k * gap); }
    // assign, one row at a time
    for (k = 0; k < R; k++) {
      rs = T_SCHED + k * T_ROW;
      tl.call(setActive, [k], rs);
      tl.call(startFly, [k], rs + T_FLY0);
      tl.call(arrive, [k], rs + T_FLY0 + T_FLY);
    }
    tl.call(clearActive, null, T_RUN0);
    // run, then hold; tick() drives the playhead from tl.time()
    tl.to({}, { duration: T_RUN + T_HOLD }, T_RUN0);
  }

  function startSeq() {
    seqOn = true; endDone = false;
    layer.hidden = false;
    resetVisuals();
    fire('tf:solutions-assign', { reset: true });
    tl.restart();
    gsap.ticker.add(tick);
    applyPause();
  }
  function stopSeq() {
    seqOn = false;
    tl.pause();
    gsap.ticker.remove(tick);
    layer.hidden = true;
    hoverKey = null; pickKey = null; refocus();
    resetVisuals();
    fire('tf:solutions-assign', { reset: true });
  }
  // reduced motion: no sequence, show the finished state and tell the scene once
  function endState() {
    var k, r;
    endDone = true;
    nAssigned = 0;
    for (k = 0; k < R; k++) {
      r = rows[k];
      gsap.set(r.bar, { scaleX: 1, transformOrigin: '0% 50%' });
      r.setFill(1); r.fillV = 1;
      r.el.removeAttribute('data-active');
      assignNow(r);
    }
    if (ph) { ph.style.opacity = 0; }
    runDetail.p = 1; win.dispatchEvent(runEv);
  }

  function applyPause() {
    if (!seqOn) { return; }
    if (curFocus) { tl.pause(); } else { tl.resume(); }
  }
  function refocus() {
    var key = hoverKey || pickKey || null;
    if (key === curFocus) { return; }
    curFocus = key;
    for (var k = 0; k < R; k++) {
      if (key && rows[k].key !== key) { rows[k].el.setAttribute('data-dim', ''); } else { rows[k].el.removeAttribute('data-dim'); }
    }
    fire('tf:solutions-focus', { key: key });
    applyPause();
  }

  if (gantt) {
    var shiftsEl = q('[data-sol-gantt-shifts]', gantt);
    N = (shiftsEl && parseInt(shiftsEl.getAttribute('data-sol-gantt-shifts'), 10)) || (shiftsEl && shiftsEl.children.length) || 9;
    gantt.style.setProperty('--sol-shifts', N);
    countEl = q('[data-sol-gantt-count]', gantt);
    ph = q('[data-sol-gantt-playhead]', gantt);
    if (ph) { setPh = gsap.quickSetter(ph, 'xPercent'); } else { ph = doc.createElement('i'); setPh = function () {}; }

    qa('[data-sol-task]', gantt).forEach(function (el) {
      var bar = q('[data-sol-task-bar]', el);
      var chip = q('[data-sol-task-chip]', el);
      if (!bar || !chip) { return; }
      var fill = q('[data-sol-task-fill]', bar);
      if (!fill) { fill = doc.createElement('span'); fill.setAttribute('data-sol-task-fill', ''); bar.appendChild(fill); }
      var s = Math.max(1, Math.min(N, parseInt(el.getAttribute('data-start'), 10) || 1));
      var en = Math.max(s, Math.min(N, parseInt(el.getAttribute('data-end'), 10) || N));
      // bar position and width come from the data attributes and the shift count
      bar.style.left = ((s - 1) / N * 100) + '%';
      bar.style.width = ((en - s + 1) / N * 100) + '%';
      var r = {
        el: el, key: el.getAttribute('data-sol-task'), nameEl: q('[data-sol-task-name]', el), bar: bar, fill: fill, chip: chip,
        labUn: q('[data-when="unassigned"]', chip), labAs: q('[data-when="assigned"]', chip),
        start: s, end: en, color: '', setFill: gsap.quickSetter(fill, 'scaleX'), fillV: 0,
        flier: null, fx: null, fy: null, fo: null, fw: 0, fh: 0,
        line: null, linked: false, lineVis: false, lx1: 0, ly1: 0, lx2: 0, ly2: 0, rl: 0, rr: 0, rt: 0, rh: 0, cdx: 0, cdy: 0, crx: 0
      };
      rows.push(r); byKey[r.key] = r;
    });
    R = rows.length;
    T_RUN0 = T_SCHED + R * T_ROW;

    // flight layer on body: fixed children are not clipped or re-based by the section's filters
    layer = doc.createElement('div');
    layer.setAttribute('data-sol-fly', '');
    layer.setAttribute('aria-hidden', 'true');
    layer.hidden = true;
    svg = doc.createElementNS(NS, 'svg');
    layer.appendChild(svg);
    rows.forEach(function (r) {
      var ln = doc.createElementNS(NS, 'line');
      ln.setAttribute('x1', 0); ln.setAttribute('y1', 0); ln.setAttribute('x2', 0); ln.setAttribute('y2', 0);
      svg.appendChild(ln);
      r.line = ln;
    });
    doc.body.appendChild(layer);
    runEv = new CustomEvent('tf:solutions-run', { detail: runDetail });
    buildTimeline();
    resetVisuals();

    var replay = q('[data-sol-gantt-replay]', gantt);
    if (replay) {
      on(replay, 'click', function () {
        pickKey = null; hoverKey = null; refocus();
        if (seqOn) { startSeq(); } else if (mode === 'orchestration' && onScreen && reduced()) { fire('tf:solutions-assign', { reset: true }); endState(); }
      });
    }
    rows.forEach(function (r) {
      // hover or keyboard focus pauses and highlights; touch taps never pause the loop
      on(r.el, 'pointerenter', function (ev) { if (ev.pointerType !== 'touch') { hoverKey = r.key; refocus(); } });
      on(r.el, 'pointerleave', function (ev) { if (ev.pointerType !== 'touch') { hoverKey = null; refocus(); } });
      on(r.el, 'focusin', function () {
        var kb = true;
        try { kb = r.el.matches(':focus-visible'); } catch (err) { kb = true; }
        if (kb) { hoverKey = r.key; refocus(); }
      });
      on(r.el, 'focusout', function () { hoverKey = null; refocus(); });
    });
    on(win, 'resize', function () { if (seqOn) { rows.forEach(measure); } });
    on(win, 'tf:solutions-pick', function (e) {
      var key = e && e.detail && e.detail.key;
      if (key && byKey[key]) { pickKey = key; refocus(); }
    });
    // a click anywhere else clears a picked row
    on(doc, 'pointerdown', function (e) {
      if (!pickKey) { return; }
      var inRow = e.target && e.target.closest && e.target.closest('[data-sol-task]');
      if (!inRow) { pickKey = null; refocus(); }
    }, true);
  }

  /* ---------- wiring ---------- */
  function sync() {
    setShown(plan, 'plan', mode === 'planning');
    setShown(gantt, 'gantt', mode === 'orchestration');
    if (!gantt || !R) { return; }
    var want = mode === 'orchestration' && onScreen;
    if (want) {
      if (reduced()) { if (!endDone) { endState(); } } else if (!seqOn) { startSeq(); }
    } else {
      if (seqOn) { stopSeq(); }
      if (endDone) { endDone = false; fire('tf:solutions-assign', { reset: true }); }
    }
  }
  on(win, 'tf:solutions', function (e) {
    var m = e && e.detail && e.detail.mode;
    if (m) { mode = m; sync(); }
  });
  var io = null;
  if ('IntersectionObserver' in win) {
    io = new IntersectionObserver(function (entries) {
      onScreen = entries[entries.length - 1].isIntersecting;
      sync();
    });
    io.observe(root);
  } else { onScreen = true; }
  sync();

  return {
    destroy: function () {
      if (io) { io.disconnect(); }
      if (seqOn) { stopSeq(); }
      if (tl) { tl.kill(); }
      bound.forEach(function (b) { b[0].removeEventListener(b[1], b[2], b[3]); });
      if (layer && layer.parentNode) { layer.parentNode.removeChild(layer); }
      clearTimeout(timers.plan); clearTimeout(timers.gantt);
    }
  };
}
