'use strict';

/* Suit-up intro and loading treatment.
   An original HUD "assembly" played on the Start tap: four plates slide in and
   lock, an arc reactor ignites, a scan line sweeps, then the overlay fades.
   The sound is synthesised at runtime with the Web Audio API: a rising servo
   whir, metallic clanks as the plates lock, and a short power-up hum (the
   first suit-up sound, restored by request).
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
  var CLANK_AT = [0.3, 0.46, 0.62, 0.78];
  var SAFETY_MS = 400;

  /* Pure description of the sound, in seconds from the tap. Tests read this. */
  function soundPlan(opts) {
    var reduced = !!(opts && opts.reduced);
    if (reduced) {
      return { total: 0.45, events: [{ kind: 'hum', t: 0, dur: 0.45 }] };
    }
    var events = [{ kind: 'whir', t: 0, dur: 1.0 }];
    CLANK_AT.forEach(function (t, i) {
      events.push({ kind: 'clank', t: t, pitch: 780 + i * 140 });
    });
    events.push({ kind: 'hum', t: 0.9, dur: 0.7 });
    events.push({ kind: 'ping', t: 1.05, dur: 0.35 });
    return { total: 1.6, events: events };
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
      master.gain.setValueAtTime(0.6, t0);
      master.connect(ctx.destination);
      var level = (opts && typeof opts.volume === 'number') ? opts.volume : 1;

      var burst = function (t, pitch) {
        var at = t0 + t;
        // metallic ping: two inharmonic partials
        [1, 2.76].forEach(function (ratio, idx) {
          var o = ctx.createOscillator();
          var g = ctx.createGain();
          o.type = idx ? 'square' : 'triangle';
          o.frequency.setValueAtTime(pitch * ratio, at);
          g.gain.setValueAtTime(0.0001, at);
          g.gain.exponentialRampToValueAtTime((idx ? 0.05 : 0.12) * level, at + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, at + 0.13);
          o.connect(g); g.connect(master);
          o.start(at); o.stop(at + 0.15);
          nodes.push(o);
        });
        // low thud as the plate seats
        var th = ctx.createOscillator();
        var tg = ctx.createGain();
        th.type = 'sine';
        th.frequency.setValueAtTime(150, at);
        th.frequency.exponentialRampToValueAtTime(55, at + 0.09);
        tg.gain.setValueAtTime(0.0001, at);
        tg.gain.exponentialRampToValueAtTime(0.3 * level, at + 0.006);
        tg.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);
        th.connect(tg); tg.connect(master);
        th.start(at); th.stop(at + 0.14);
        nodes.push(th);
        // short noise click
        if (ctx.createBuffer && ctx.createBufferSource && ctx.createBiquadFilter) {
          var len = Math.max(1, Math.floor(ctx.sampleRate * 0.05));
          var buf = ctx.createBuffer(1, len, ctx.sampleRate);
          var data = buf.getChannelData(0);
          for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
          var src = ctx.createBufferSource();
          var bp = ctx.createBiquadFilter();
          var ng = ctx.createGain();
          src.buffer = buf;
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(2600, at);
          ng.gain.setValueAtTime(0.22 * level, at);
          src.connect(bp); bp.connect(ng); ng.connect(master);
          src.start(at);
          nodes.push(src);
        }
      };

      plan.events.forEach(function (ev) {
        var at = t0 + ev.t;
        if (ev.kind === 'whir') {
          var o = ctx.createOscillator();
          var f = ctx.createBiquadFilter();
          var g = ctx.createGain();
          o.type = 'sawtooth';
          o.frequency.setValueAtTime(70, at);
          o.frequency.exponentialRampToValueAtTime(900, at + ev.dur);
          f.type = 'lowpass';
          f.frequency.setValueAtTime(300, at);
          f.frequency.exponentialRampToValueAtTime(2800, at + ev.dur);
          g.gain.setValueAtTime(0.0001, at);
          g.gain.exponentialRampToValueAtTime(0.11 * level, at + 0.25);
          g.gain.setValueAtTime(0.11 * level, at + ev.dur - 0.1);
          g.gain.exponentialRampToValueAtTime(0.0001, at + ev.dur + 0.1);
          o.connect(f); f.connect(g); g.connect(master);
          o.start(at); o.stop(at + ev.dur + 0.12);
          nodes.push(o);
          // servo flutter
          var lfo = ctx.createOscillator();
          var lg = ctx.createGain();
          lfo.frequency.setValueAtTime(26, at);
          lg.gain.setValueAtTime(18, at);
          lfo.connect(lg); lg.connect(o.frequency);
          lfo.start(at); lfo.stop(at + ev.dur + 0.12);
          nodes.push(lfo);
        } else if (ev.kind === 'clank') {
          burst(ev.t, ev.pitch);
        } else if (ev.kind === 'hum') {
          [[110, 'sine', 0.16], [220, 'sawtooth', 0.05]].forEach(function (spec) {
            var h = ctx.createOscillator();
            var hf = ctx.createBiquadFilter();
            var hg = ctx.createGain();
            h.type = spec[1];
            h.frequency.setValueAtTime(spec[0] * 0.9, at);
            h.frequency.exponentialRampToValueAtTime(spec[0] * 1.5, at + ev.dur);
            hf.type = 'lowpass';
            hf.frequency.setValueAtTime(700, at);
            hg.gain.setValueAtTime(0.0001, at);
            hg.gain.exponentialRampToValueAtTime(spec[2] * level, at + ev.dur * 0.45);
            hg.gain.exponentialRampToValueAtTime(0.0001, at + ev.dur);
            h.connect(hf); hf.connect(hg); hg.connect(master);
            h.start(at); h.stop(at + ev.dur + 0.02);
            nodes.push(h);
          });
        } else if (ev.kind === 'ping') {
          var p = ctx.createOscillator();
          var pg = ctx.createGain();
          p.type = 'sine';
          p.frequency.setValueAtTime(880, at);
          p.frequency.exponentialRampToValueAtTime(1760, at + 0.08);
          pg.gain.setValueAtTime(0.0001, at);
          pg.gain.exponentialRampToValueAtTime(0.1 * level, at + 0.01);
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
