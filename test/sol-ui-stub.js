// Fake Solutions scene for test/sol-ui.html: five dots, window.tfSolutions.screenOf, event logging and visuals,
// and a 21.4 s planning loop that answers tf:solutions-plan-set. Flags: ?noscene=1 (no tfSolutions), ?hidden=1 (visible:false).
(function () {
  var KEYS = ['dig', 'truck1', 'truck2', 'dozer', 'roller'];
  var q = new URLSearchParams(location.search);
  var stage = document.querySelector('[data-stub-stage]');
  var logBox = document.querySelector('[data-stub-log]');
  var bar = document.querySelector('[data-stub-run]');
  window.__log = [];

  // dots: base position as fractions of the stage, narrow stages spread wider
  var WIDE = [[0.56, 0.42], [0.7, 0.36], [0.64, 0.56], [0.8, 0.5], [0.9, 0.6]];
  var NARROW = [[0.2, 0.4], [0.5, 0.3], [0.78, 0.42], [0.32, 0.7], [0.7, 0.72]];
  var dots = KEYS.map(function (k) {
    var el = document.createElement('div');
    el.className = 'dot'; el.setAttribute('data-dot', k);
    el.innerHTML = '<i></i><b></b>';
    stage.appendChild(el);
    return { key: k, el: el, label: el.querySelector('b'), fx: 0, fy: 0 };
  });
  var rect = stage.getBoundingClientRect();
  var out = { x: 0, y: 0, visible: false };
  function frac(i, t) {
    var wide = rect.width >= 700, b = (wide ? WIDE : NARROW)[i];
    dots[i].fx = b[0] + 0.03 * Math.sin(t * 0.0004 + i * 1.7);
    dots[i].fy = b[1] + 0.04 * Math.cos(t * 0.0003 + i * 2.3);
  }
  if (!q.has('noscene')) {
    window.tfSolutions = {
      // one reused object, like the real scene
      screenOf: function (key) {
        var i = KEYS.indexOf(key);
        if (i < 0) { out.visible = false; return out; }
        out.x = rect.left + dots[i].fx * rect.width;
        out.y = rect.top + dots[i].fy * rect.height;
        out.visible = !q.has('hidden') && out.x > 0 && out.y > 0 && out.x < innerWidth && out.y < innerHeight;
        return out;
      }
    };
  }

  var lines = [];
  function show(ev, d) {
    lines.push(ev.replace('tf:solutions-', '') + ' ' + JSON.stringify(d));
    if (lines.length > 6) { lines.shift(); }
    logBox.textContent = lines.join('\n');
  }
  function rec(ev, d) {
    window.__log.push({ ev: ev, t: performance.now(), d: d ? JSON.parse(JSON.stringify(d)) : null });
  }
  function dotOf(k) { for (var i = 0; i < dots.length; i++) { if (dots[i].key === k) { return dots[i]; } } return null; }

  window.addEventListener('tf:solutions-assign', function (e) {
    var d = e.detail || {};
    rec('assign', d); show('assign', d);
    if (d.reset) {
      dots.forEach(function (o) { o.el.removeAttribute('data-assigned'); o.el.style.removeProperty('--c'); o.label.textContent = ''; });
      bar.style.transform = 'scaleX(0)';
      return;
    }
    var o = dotOf(d.key); if (!o) { return; }
    o.el.setAttribute('data-assigned', ''); o.el.style.setProperty('--c', d.color); o.label.textContent = o.key + ': ' + d.label;
  });
  window.addEventListener('tf:solutions-run', function (e) {
    var p = e.detail.p;
    rec('run', e.detail);
    bar.style.transform = 'scaleX(' + p + ')';
    if (!window.__runShown || performance.now() - window.__runShown > 400) { window.__runShown = performance.now(); show('run', e.detail); }
  });
  window.addEventListener('tf:solutions-focus', function (e) {
    var d = e.detail || {};
    rec('focus', d); show('focus', d);
    dots.forEach(function (o) {
      if (d.key) { o.el.setAttribute('data-focus', o.key === d.key ? 'on' : 'off'); } else { o.el.removeAttribute('data-focus'); }
    });
  });
  window.addEventListener('tf:solutions-plan-set', function (e) { rec('plan-set', e.detail); show('plan-set', e.detail); planSet(e.detail || {}); });

  // planning loop: 19.9 s sequence plus a 1.5 s hold, only while Planning is the active tab
  var DUR = 19.9, LOOP = 21.4, STARTS = [0, 0.9, 5.9, 10.9], TOTAL = 18420, DAYS = 14;
  var mode = '', clock = 0, playing = true, lastEmit = 0, lastStep = -1;
  function stepOf(t) { return t >= 10.9 ? 3 : t >= 5.9 ? 2 : t >= 0.9 ? 1 : 0; }
  function emit(now) {
    var t = Math.min(clock, DUR), s = stepOf(t);
    var end = s === 3 ? DUR : STARTS[s + 1], st = clamp((t - STARTS[s]) / (end - STARTS[s]));
    var moved = s === 3 ? Math.round(TOTAL * st * st * (3 - 2 * st)) : 0;
    var day = s === 3 ? Math.max(1, Math.ceil(st * DAYS)) : 0;
    window.dispatchEvent(new CustomEvent('tf:solutions-plan', { detail: { t: t, dur: DUR, step: s, stepT: st, playing: playing, moved: moved, total: TOTAL, day: day, days: DAYS } }));
    lastEmit = now; lastStep = s;
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function planSet(d) {
    if (typeof d.t === 'number') { clock = Math.max(0, Math.min(DUR, d.t)); }
    if (typeof d.step === 'number') { clock = STARTS[d.step]; playing = true; }
    if (typeof d.playing === 'boolean') { playing = d.playing; }
    emit(performance.now());
  }
  window.addEventListener('tf:solutions', function (e) {
    mode = e.detail.mode;
    if (mode === 'planning') { clock = 0; playing = true; emit(performance.now()); }
  });

  var prev = performance.now();
  function frame(now) {
    var dt = (now - prev) / 1000; prev = now;
    rect = stage.getBoundingClientRect();
    for (var i = 0; i < dots.length; i++) {
      frac(i, now);
      dots[i].el.style.left = (dots[i].fx * 100) + '%'; dots[i].el.style.top = (dots[i].fy * 100) + '%';
    }
    if (mode === 'planning') {
      if (playing) { clock += dt; if (clock >= LOOP) { clock -= LOOP; } }
      var s = stepOf(Math.min(clock, DUR));
      if (s !== lastStep || now - lastEmit >= 100) { emit(now); }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
