'use strict';

/* Suit-up intro and loading treatment.
   An original study-themed assembly played on the Start tap: a book, pencils,
   a ruler and a compass slide in and lock, a glowing அ core lights up, a
   scan line sweeps, then the overlay fades.
   The sound is an original Web Audio synth in the character of a cinematic
   suit-up: fast servo whirs that pitch up quickly, a rapid run of heavy
   plate-clamps (sharp transient plus low thud), a short hydraulic hiss, then
   a rising power-up whine that settles into a deep reactor hum and a bright
   ping. Filtered sweeps and layered transients, not a square-wave buzz and
   not any film soundtrack.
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
      return { total: 0.45, events: [{ kind: 'hum', t: 0, dur: 0.45 }, { kind: 'ping', t: 0.12, dur: 0.3 }] };
    }
    var events = [
      { kind: 'whir', t: 0, dur: 0.26, from: 140, to: 820 },
      { kind: 'whir', t: 0.18, dur: 0.22, from: 200, to: 980 }
    ];
    LOCK_AT.forEach(function (t, i) {
      events.push({ kind: 'lock', t: t, pitch: 900 + (i % 3) * 180, thud: 88 + (i % 2) * 18 });
    });
    events.push({ kind: 'hiss', t: 0.66, dur: 0.22 });
    events.push({ kind: 'whine', t: 0.86, dur: 0.36, from: 220, to: 880 });
    events.push({ kind: 'hum', t: 1.04, dur: 0.5 });
    events.push({ kind: 'ping', t: 1.16, dur: 0.34 });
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
          // Punchy servo: a filtered triangle sweep, not a raw square buzz.
          var o = ctx.createOscillator();
          var f = ctx.createBiquadFilter();
          var g = ctx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(ev.from || 140, at);
          o.frequency.exponentialRampToValueAtTime(ev.to || 800, at + ev.dur);
          f.type = 'lowpass';
          f.frequency.setValueAtTime(900, at);
          f.frequency.exponentialRampToValueAtTime(2400, at + ev.dur);
          g.gain.setValueAtTime(0.0001, at);
          g.gain.exponentialRampToValueAtTime(0.16 * level, at + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, at + ev.dur);
          o.connect(f); f.connect(g); g.connect(master);
          o.start(at); o.stop(at + ev.dur + 0.02);
          nodes.push(o);
          // quiet sine layer so the sweep feels solid, not thin
          var s = ctx.createOscillator();
          var sg = ctx.createGain();
          s.type = 'sine';
          s.frequency.setValueAtTime((ev.from || 140) * 0.5, at);
          s.frequency.exponentialRampToValueAtTime((ev.to || 800) * 0.5, at + ev.dur);
          sg.gain.setValueAtTime(0.0001, at);
          sg.gain.exponentialRampToValueAtTime(0.07 * level, at + 0.04);
          sg.gain.exponentialRampToValueAtTime(0.0001, at + ev.dur);
          s.connect(sg); sg.connect(master);
          s.start(at); s.stop(at + ev.dur + 0.02);
          nodes.push(s);
        } else if (ev.kind === 'lock') {
          // Heavy plate clamp: sharp tick + low thud, pitch varies per hit.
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
          thud.frequency.setValueAtTime(ev.thud || 90, at);
          thud.frequency.exponentialRampToValueAtTime((ev.thud || 90) * 0.55, at + 0.09);
          ug.gain.setValueAtTime(0.0001, at);
          ug.gain.exponentialRampToValueAtTime(0.28 * level, at + 0.006);
          ug.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);
          thud.connect(ug); ug.connect(master);
          thud.start(at); thud.stop(at + 0.13);
          nodes.push(thud);
          var src = noise(0.03);
          if (src && ctx.createBiquadFilter) {
            var bp = ctx.createBiquadFilter();
            var ng = ctx.createGain();
            bp.type = 'bandpass';
            bp.frequency.setValueAtTime(2200, at);
            if (bp.Q) bp.Q.value = 1.2;
            ng.gain.setValueAtTime(0.1 * level, at);
            ng.gain.exponentialRampToValueAtTime(0.0001, at + 0.03);
            src.connect(bp); bp.connect(ng); ng.connect(master);
            src.start(at);
            nodes.push(src);
          }
        } else if (ev.kind === 'hiss') {
          var src = noise(ev.dur + 0.04);
          if (src && ctx.createBiquadFilter) {
            var bp = ctx.createBiquadFilter();
            var hg = ctx.createGain();
            bp.type = 'bandpass';
            bp.frequency.setValueAtTime(3600, at);
            bp.frequency.exponentialRampToValueAtTime(900, at + ev.dur);
            if (bp.Q) bp.Q.value = 0.7;
            hg.gain.setValueAtTime(0.0001, at);
            hg.gain.exponentialRampToValueAtTime(0.08 * level, at + 0.03);
            hg.gain.exponentialRampToValueAtTime(0.0001, at + ev.dur);
            src.connect(bp); bp.connect(hg); hg.connect(master);
            src.start(at);
            nodes.push(src);
          }
        } else if (ev.kind === 'whine') {
          var w = ctx.createOscillator();
          var wg = ctx.createGain();
          w.type = 'sine';
          w.frequency.setValueAtTime(ev.from || 220, at);
          w.frequency.exponentialRampToValueAtTime(ev.to || 880, at + ev.dur);
          wg.gain.setValueAtTime(0.0001, at);
          wg.gain.exponentialRampToValueAtTime(0.12 * level, at + 0.08);
          wg.gain.exponentialRampToValueAtTime(0.0001, at + ev.dur + 0.04);
          w.connect(wg); wg.connect(master);
          w.start(at); w.stop(at + ev.dur + 0.05);
          nodes.push(w);
          var w2 = ctx.createOscillator();
          var w2g = ctx.createGain();
          w2.type = 'triangle';
          w2.frequency.setValueAtTime((ev.from || 220) * 2, at);
          w2.frequency.exponentialRampToValueAtTime((ev.to || 880) * 2, at + ev.dur);
          w2g.gain.setValueAtTime(0.0001, at);
          w2g.gain.exponentialRampToValueAtTime(0.04 * level, at + 0.1);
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

  function bookSvg() {
    return '<svg class="su-icon" viewBox="0 0 160 90" aria-hidden="true">' +
      '<rect x="8" y="18" width="70" height="58" rx="3" fill="#f59e0b" stroke="#c2410c" stroke-width="3"/>' +
      '<rect x="14" y="24" width="58" height="46" rx="2" fill="#fff8e7"/>' +
      '<path d="M20 34h46M20 44h46M20 54h32" stroke="#e7c98a" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="78" y="14" width="74" height="62" rx="3" fill="#fb923c" stroke="#c2410c" stroke-width="3"/>' +
      '<rect x="84" y="20" width="62" height="50" rx="2" fill="#fff8e7"/>' +
      '<path d="M90 32h50M90 44h50M90 56h28" stroke="#e7c98a" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>';
  }

  function pencilSvg() {
    return '<svg class="su-icon" viewBox="0 0 70 150" aria-hidden="true">' +
      '<rect x="28" y="8" width="14" height="18" rx="3" fill="#f9a8d4"/>' +
      '<rect x="24" y="24" width="22" height="86" rx="3" fill="#fbbf24" stroke="#c2410c" stroke-width="2"/>' +
      '<path d="M24 110h22l-11 28z" fill="#fde68a" stroke="#c2410c" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="35" cy="134" r="3" fill="#1f2937"/>' +
      '<rect x="8" y="40" width="18" height="78" rx="3" fill="#fdba74" stroke="#c2410c" stroke-width="2" transform="rotate(-12 17 79)"/>' +
      '<rect x="44" y="36" width="16" height="72" rx="3" fill="#fde68a" stroke="#c2410c" stroke-width="2" transform="rotate(10 52 72)"/>' +
      '</svg>';
  }

  function rulerSvg() {
    return '<svg class="su-icon" viewBox="0 0 220 70" aria-hidden="true">' +
      '<rect x="6" y="18" width="208" height="36" rx="4" fill="#f59e0b" stroke="#c2410c" stroke-width="3"/>' +
      '<g stroke="#7c2d12" stroke-width="2">' +
      '<path d="M24 18v14M44 18v10M64 18v14M84 18v10M104 18v14M124 18v10M144 18v14M164 18v10M184 18v14"/>' +
      '</g>' +
      '<rect x="40" y="4" width="90" height="16" rx="2" fill="#fff8e7" stroke="#c2410c" stroke-width="2"/>' +
      '<path d="M48 10h74" stroke="#e7c98a" stroke-width="2"/>' +
      '</svg>';
  }

  function compassSvg() {
    return '<svg class="su-icon" viewBox="0 0 120 130" aria-hidden="true">' +
      '<path d="M20 96 A52 52 0 0 1 100 96" fill="none" stroke="#fbbf24" stroke-width="8" stroke-linecap="round"/>' +
      '<g stroke="#fff" stroke-width="2">' +
      '<path d="M28 90l6-10M40 82l4-12M60 76v-14M80 82l-4-12M92 90l-6-10"/>' +
      '</g>' +
      '<circle cx="60" cy="44" r="7" fill="#f59e0b" stroke="#c2410c" stroke-width="2"/>' +
      '<path d="M60 50 L28 118" stroke="#fdba74" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M60 50 L88 118" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="28" cy="118" r="3" fill="#1f2937"/>' +
      '<path d="M88 114l6 10" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>';
  }

  function reactorSvg() {
    return '<svg class="su-ring su-ring-a" viewBox="0 0 200 200" aria-hidden="true">' +
      '<circle cx="100" cy="100" r="92" fill="none" stroke="#f26522" stroke-width="3" stroke-dasharray="4 10"/>' +
      '<path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="#fbbf24" stroke-width="6" stroke-linecap="round"/>' +
      '</svg>' +
      '<svg class="su-ring su-ring-b" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="70" fill="none" stroke="#fff4d6" stroke-width="2" stroke-dasharray="2 8"/></svg>' +
      '<i class="su-core"><span class="su-akara">அ</span></i>';
  }

  /* Pieces are in DOM order book, pencils, ruler, compass,
     which is also the order the pencil taps sound. */
  function overlayMarkup(opts) {
    var reduced = !!(opts && opts.reduced);
    var label = (opts && opts.label) || 'குரல் ஆசிரியர் · ONLINE';
    var plates = reduced ? '' :
      '<i class="su-plate su-top su-book">' + bookSvg() + '<b></b></i>' +
      '<i class="su-plate su-right su-pencil">' + pencilSvg() + '<b></b></i>' +
      '<i class="su-plate su-bottom su-ruler">' + rulerSvg() + '<b></b></i>' +
      '<i class="su-plate su-left su-compass">' + compassSvg() + '<b></b></i>' +
      '<i class="su-scan"></i>';
    return plates + '<div class="su-reactor">' + reactorSvg() + '</div>' +
      '<p class="su-label">' + label + '</p><i class="su-flash"></i>';
  }

  /* Same look, small, for the waiting states (voice and lesson getting ready). */
  function loadingMarkup(label) {
    return '<div class="su-loading" role="status">' +
      '<div class="su-study-mini" aria-hidden="true">' + bookSvg() + pencilSvg() + compassSvg() + rulerSvg() + '</div>' +
      '<div class="su-reactor su-mini">' + reactorSvg() + '</div>' +
      '<i class="su-scan"></i><p class="su-label">' + (label || '') + '</p></div>';
  }

  function studyDecor() {
    return '<div class="gate-study" aria-hidden="true">' +
      '<span class="su-book">' + bookSvg() + '</span>' +
      '<span class="su-pencil">' + pencilSvg() + '</span>' +
      '<span class="su-ruler">' + rulerSvg() + '</span>' +
      '<span class="su-compass">' + compassSvg() + '</span></div>';
  }

  /* Starts the intro.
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
    studyDecor: studyDecor,
    reducedMotion: reducedMotion,
    start: start,
    current: function () { return active; }
  };
});
