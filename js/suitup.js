'use strict';

/* Suit-up intro and loading treatment.
   An original HUD "assembly" played on the Start tap: four plates slide in and
   lock, an arc reactor ignites, a scan line sweeps, then the overlay fades.
   The sound is an original Web Audio synth in the character of a cinematic
   suit-up: quick servo whirs that pitch up, a rapid run of heavy plate-clamps,
   a short pneumatic hiss, then a clean rising power-up into a reactor hum and
   a bright ping. Filtered sweeps and layered transients, not a square-wave
   buzz and not any film soundtrack.
   No audio or image files, no network, no keys.

   The overlay sits on top of the app. It never blocks, waits for, or replaces
   anything in the voice flow: the caller starts the lesson as it always did and
   this module only decorates the first second and a half. Tap or press a key to
   skip. prefers-reduced-motion gets a short fade and a quiet hum only. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TVTSuitUp = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var DURATION_MS = 1600;
  var REDUCED_MS = 450;
  var SKIP_MS = 160;
  var SAFETY_MS = 400;
  var LOCK_AT = [0.22, 0.32, 0.42, 0.52, 0.62, 0.72];

  /* Pure description of the sound, in seconds from the tap. Tests read this. */
  function soundPlan(opts) {
    var reduced = !!(opts && opts.reduced);
    if (reduced) {
      return { total: 0.45, events: [{ kind: 'hum', t: 0, dur: 0.45 }] };
    }
    var events = [
      { kind: 'whir', t: 0, dur: 0.2, from: 150, to: 880 },
      { kind: 'whir', t: 0.14, dur: 0.18, from: 220, to: 1100 }
    ];
    LOCK_AT.forEach(function (t, i) {
      events.push({ kind: 'lock', t: t, pitch: 880 + (i % 3) * 160, thud: 78 + (i % 2) * 16 });
    });
    events.push({ kind: 'hiss', t: 0.64, dur: 0.2 });
    events.push({ kind: 'whine', t: 0.86, dur: 0.34, from: 200, to: 920 });
    events.push({ kind: 'hum', t: 1.04, dur: 0.5 });
    events.push({ kind: 'ping', t: 1.16, dur: 0.32 });
    return { total: 1.55, events: events };
  }

  function reducedMotion(win) {
    try {
      return !!(win && win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (err) { return false; }
  }

  /* Plays the plan on an AudioContext the caller already unlocked. Returns
     { stop } or null. Any failure is swallowed: a sound must never stop a lesson. */
  function playSound(ctx, opts) {
    if (!ctx || !ctx.createOscillator || !ctx.createGain) return null;
    var plan = soundPlan(opts);
    var nodes = [];
    var master;
    try {
      var t0 = ctx.currentTime + 0.02;
      master = ctx.createGain();
      master.gain.setValueAtTime(0.55, t0);
      master.connect(ctx.destination);
      var level = (opts && typeof opts.volume === 'number') ? opts.volume : 1;

      var noise = function (seconds) {
        if (!ctx.createBuffer || !ctx.createBufferSource) return null;
        var len = Math.max(1, Math.floor((ctx.sampleRate || 44100) * seconds));
        var buf = ctx.createBuffer(1, len, ctx.sampleRate || 44100);
        var data = buf.getChannelData(0);
        var i, last = 0;
        for (i = 0; i < len; i++) {
          last = last * 0.88 + (Math.random() * 2 - 1) * 0.12;
          data[i] = last;
        }
        var src = ctx.createBufferSource();
        src.buffer = buf;
        return src;
      };

      plan.events.forEach(function (ev) {
        var at = t0 + ev.t;
        if (ev.kind === 'whir') {
          var o = ctx.createOscillator();
          var f = ctx.createBiquadFilter();
          var g = ctx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(ev.from || 150, at);
          o.frequency.exponentialRampToValueAtTime(ev.to || 880, at + ev.dur);
          f.type = 'lowpass';
          f.frequency.setValueAtTime(1000, at);
          f.frequency.exponentialRampToValueAtTime(2600, at + ev.dur);
          g.gain.setValueAtTime(0.0001, at);
          g.gain.exponentialRampToValueAtTime(0.15 * level, at + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0001, at + ev.dur);
          o.connect(f); f.connect(g); g.connect(master);
          o.start(at); o.stop(at + ev.dur + 0.02);
          nodes.push(o);
          var s2 = ctx.createOscillator();
          var sg = ctx.createGain();
          s2.type = 'sine';
          s2.frequency.setValueAtTime((ev.from || 150) * 0.5, at);
          s2.frequency.exponentialRampToValueAtTime((ev.to || 880) * 0.5, at + ev.dur);
          sg.gain.setValueAtTime(0.0001, at);
          sg.gain.exponentialRampToValueAtTime(0.07 * level, at + 0.03);
          sg.gain.exponentialRampToValueAtTime(0.0001, at + ev.dur);
          s2.connect(sg); sg.connect(master);
          s2.start(at); s2.stop(at + ev.dur + 0.02);
          nodes.push(s2);
        } else if (ev.kind === 'lock') {
          var tick = ctx.createOscillator();
          var tg = ctx.createGain();
          tick.type = 'sine';
          tick.frequency.setValueAtTime(ev.pitch || 1000, at);
          tick.frequency.exponentialRampToValueAtTime((ev.pitch || 1000) * 0.55, at + 0.03);
          tg.gain.setValueAtTime(0.0001, at);
          tg.gain.exponentialRampToValueAtTime(0.2 * level, at + 0.003);
          tg.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
          tick.connect(tg); tg.connect(master);
          tick.start(at); tick.stop(at + 0.06);
          nodes.push(tick);
          var thud = ctx.createOscillator();
          var ug = ctx.createGain();
          thud.type = 'sine';
          thud.frequency.setValueAtTime(ev.thud || 80, at);
          thud.frequency.exponentialRampToValueAtTime((ev.thud || 80) * 0.5, at + 0.1);
          ug.gain.setValueAtTime(0.0001, at);
          ug.gain.exponentialRampToValueAtTime(0.3 * level, at + 0.005);
          ug.gain.exponentialRampToValueAtTime(0.0001, at + 0.14);
          thud.connect(ug); ug.connect(master);
          thud.start(at); thud.stop(at + 0.15);
          nodes.push(thud);
          var src = noise(0.025);
          if (src && ctx.createBiquadFilter) {
            var bp = ctx.createBiquadFilter();
            var ng = ctx.createGain();
            bp.type = 'bandpass';
            bp.frequency.setValueAtTime(2100, at);
            if (bp.Q) bp.Q.value = 1.1;
            ng.gain.setValueAtTime(0.09 * level, at);
            ng.gain.exponentialRampToValueAtTime(0.0001, at + 0.025);
            src.connect(bp); bp.connect(ng); ng.connect(master);
            src.start(at);
            nodes.push(src);
          }
        } else if (ev.kind === 'hiss') {
          var hs = noise(ev.dur + 0.04);
          if (hs && ctx.createBiquadFilter) {
            var hp = ctx.createBiquadFilter();
            var hg = ctx.createGain();
            hp.type = 'bandpass';
            hp.frequency.setValueAtTime(3400, at);
            hp.frequency.exponentialRampToValueAtTime(900, at + ev.dur);
            if (hp.Q) hp.Q.value = 0.7;
            hg.gain.setValueAtTime(0.0001, at);
            hg.gain.exponentialRampToValueAtTime(0.08 * level, at + 0.025);
            hg.gain.exponentialRampToValueAtTime(0.0001, at + ev.dur);
            hs.connect(hp); hp.connect(hg); hg.connect(master);
            hs.start(at);
            nodes.push(hs);
          }
        } else if (ev.kind === 'whine') {
          var w = ctx.createOscillator();
          var wg = ctx.createGain();
          w.type = 'sine';
          w.frequency.setValueAtTime(ev.from || 200, at);
          w.frequency.exponentialRampToValueAtTime(ev.to || 920, at + ev.dur);
          wg.gain.setValueAtTime(0.0001, at);
          wg.gain.exponentialRampToValueAtTime(0.11 * level, at + 0.08);
          wg.gain.exponentialRampToValueAtTime(0.0001, at + ev.dur + 0.04);
          w.connect(wg); wg.connect(master);
          w.start(at); w.stop(at + ev.dur + 0.05);
          nodes.push(w);
          var w2 = ctx.createOscillator();
          var w2g = ctx.createGain();
          w2.type = 'triangle';
          w2.frequency.setValueAtTime((ev.from || 200) * 2, at);
          w2.frequency.exponentialRampToValueAtTime((ev.to || 920) * 2, at + ev.dur);
          w2g.gain.setValueAtTime(0.0001, at);
          w2g.gain.exponentialRampToValueAtTime(0.035 * level, at + 0.1);
          w2g.gain.exponentialRampToValueAtTime(0.0001, at + ev.dur);
          w2.connect(w2g); w2g.connect(master);
          w2.start(at); w2.stop(at + ev.dur + 0.05);
          nodes.push(w2);
        } else if (ev.kind === 'hum') {
          [55, 110].forEach(function (freq, i) {
            var h = ctx.createOscillator();
            var hg = ctx.createGain();
            h.type = 'sine';
            h.frequency.setValueAtTime(freq, at);
            hg.gain.setValueAtTime(0.0001, at);
            hg.gain.exponentialRampToValueAtTime((i ? 0.05 : 0.14) * level, at + 0.12);
            hg.gain.exponentialRampToValueAtTime(0.0001, at + ev.dur);
            h.connect(hg); hg.connect(master);
            h.start(at); h.stop(at + ev.dur + 0.02);
            nodes.push(h);
          });
        } else if (ev.kind === 'ping') {
          var p = ctx.createOscillator();
          var pg = ctx.createGain();
          p.type = 'sine';
          p.frequency.setValueAtTime(1318.5, at);
          pg.gain.setValueAtTime(0.0001, at);
          pg.gain.exponentialRampToValueAtTime(0.09 * level, at + 0.01);
          pg.gain.exponentialRampToValueAtTime(0.0001, at + ev.dur);
          p.connect(pg); pg.connect(master);
          p.start(at); p.stop(at + ev.dur + 0.02);
          nodes.push(p);
        }
      });
    } catch (err) {
      return null;
    }
    return {
      total: plan.total,
      stop: function () {
        try {
          var now = ctx.currentTime;
          master.gain.cancelScheduledValues(now);
          master.gain.setValueAtTime(master.gain.value || 0.3, now);
          master.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
        } catch (err) { /* already finished */ }
        nodes.forEach(function (n) {
          try { n.stop(ctx.currentTime + 0.1); } catch (err) { /* already stopped */ }
        });
      }
    };
  }

  function reactorSvg() {
    return '<svg class="su-ring su-ring-a" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="none" stroke="#f26522" stroke-width="3" stroke-dasharray="6 5"/></svg>' +
      '<svg class="su-ring su-ring-b" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="72" fill="none" stroke="#fbbf24" stroke-width="10" stroke-dasharray="34 12"/></svg>' +
      '<svg class="su-ring su-ring-c" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="50" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="60 22"/></svg>' +
      '<i class="su-core"></i>';
  }

  /* The full-screen assembly. Plates are in DOM order top, right, bottom, left,
     which is also the order the clanks sound. */
  function overlayMarkup(opts) {
    var reduced = !!(opts && opts.reduced);
    var label = (opts && opts.label) || 'குரல் ஆசிரியர் · ONLINE';
    var plates = reduced ? '' :
      '<i class="su-plate su-top"><b></b></i><i class="su-plate su-right"><b></b></i>' +
      '<i class="su-plate su-bottom"><b></b></i><i class="su-plate su-left"><b></b></i>' +
      '<i class="su-scan"></i>';
    return plates + '<div class="su-reactor">' + reactorSvg() + '</div>' +
      '<p class="su-label">' + label + '</p><i class="su-flash"></i>';
  }

  /* Same look, small, for the waiting states (voice and lesson getting ready). */
  function loadingMarkup(label) {
    return '<div class="su-loading" role="status"><div class="su-reactor su-mini">' + reactorSvg() + '</div>' +
      '<i class="su-scan"></i><p class="su-label">' + (label || '') + '</p></div>';
  }

  /* Starts the intro. env: { document, window, ctx, muted, reduced, onEvent }.
     Returns a controller { skip, isActive, root }. At most one runs at a time. */
  var active = null;

  function start(env) {
    env = env || {};
    var doc = env.document || (typeof document !== 'undefined' ? document : null);
    var win = env.window || (typeof window !== 'undefined' ? window : null);
    var note = typeof env.onEvent === 'function' ? env.onEvent : function () {};
    if (!doc || !doc.body) return null;
    if (active) active.finish('replaced');
    var reduced = env.reduced === undefined ? reducedMotion(win) : !!env.reduced;
    var total = reduced ? REDUCED_MS : DURATION_MS;
    var done = false;
    var timers = [];
    var el = doc.createElement('div');
    el.className = 'su-root' + (reduced ? ' su-reduced' : '');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = overlayMarkup({ reduced: reduced, label: env.label });
    doc.body.appendChild(el);
    var sound = env.muted ? null : playSound(env.ctx, { reduced: reduced });
    note('start' + (reduced ? ' reduced' : '') + (sound ? ' +sound' : ''));

    function later(fn, ms) {
      var id = setTimeout(fn, ms);
      timers.push(id);
      return id;
    }
    function remove() {
      if (el.parentNode) el.parentNode.removeChild(el);
      else if (el.remove) el.remove();
    }
    var ctl = {
      root: el,
      isActive: function () { return !done; },
      skip: function () { finish('skip'); },
      finish: finish
    };
    function finish(why) {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      if (active === ctl) active = null;
      if (doc.removeEventListener) doc.removeEventListener('keydown', onKey, true);
      if (why === 'skip' || why === 'replaced') {
        if (sound) sound.stop();
        el.className += ' su-skip';
        later(remove, why === 'skip' ? SKIP_MS : 0);
        if (why === 'replaced') remove();
      } else {
        remove();
      }
      note(why);
    }
    function onKey(event) {
      var k = event && event.key;
      if (k === 'Escape' || k === 'Enter' || k === ' ') finish('skip');
    }
    el.addEventListener('pointerdown', function () { finish('skip'); });
    el.addEventListener('click', function () { finish('skip'); });
    if (doc.addEventListener) doc.addEventListener('keydown', onKey, true);
    // Start the CSS animations on the next frame so the first paint is the dark frame.
    var raf = win && win.requestAnimationFrame ? win.requestAnimationFrame.bind(win) : function (fn) { return setTimeout(fn, 16); };
    raf(function () { if (!done) el.className += ' su-run'; });
    // Timer, not animationend: the overlay must go away even if animations never fire.
    later(function () { finish('done'); }, total + SAFETY_MS - 300);
    active = ctl;
    return ctl;
  }

  return {
    DURATION_MS: DURATION_MS,
    REDUCED_MS: REDUCED_MS,
    soundPlan: soundPlan,
    playSound: playSound,
    overlayMarkup: overlayMarkup,
    loadingMarkup: loadingMarkup,
    reducedMotion: reducedMotion,
    start: start,
    current: function () { return active; }
  };
});
