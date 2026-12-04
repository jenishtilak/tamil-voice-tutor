'use strict';

/* Live mic-level meter, and the one place that says how the mic is asked for.
   The meter only reads the level: it never records, sends or stores audio.
   It uses its own small AudioContext + AnalyserNode and closes it on stop. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TVTMicLevel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  /* Normal speaking volume must work. Auto gain brings a soft voice up; echo
     cancellation and noise suppression are off because on laptop mics they
     gate quiet speech. The tutor never speaks while the mic is open. */
  var CONSTRAINTS = {
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: true,
    channelCount: 1
  };

  /* Level the whisper path treats as "someone is speaking" (RMS, 0..1) and the
     peak below which a clip is called silent. Both were 0.02, which is
     about -34 dBFS: a normal voice on a laptop mic sits around -40 to -30 dBFS
     RMS, so half of normal speech was being thrown away. */
  var SPEECH_RMS = 0.007;
  var QUIET_PEAK = 0.004;
  var MAX_NORMALIZE_GAIN = 40;

  var FLOOR_DB = -60;
  var CEIL_DB = -18;

  function constraints() {
    return { echoCancellation: CONSTRAINTS.echoCancellation, noiseSuppression: CONSTRAINTS.noiseSuppression, autoGainControl: CONSTRAINTS.autoGainControl, channelCount: CONSTRAINTS.channelCount };
  }

  function rmsOf(samples) {
    if (!samples || !samples.length) return 0;
    var sum = 0;
    for (var i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
    return Math.sqrt(sum / samples.length);
  }

  function dbOf(rms) {
    return rms > 0 ? 20 * Math.log(rms) / Math.LN10 : -100;
  }

  /* 0..1 on a dB scale so a soft voice still moves the bars. */
  function levelFromRms(rms) {
    var db = dbOf(rms);
    if (db <= FLOOR_DB) return 0;
    if (db >= CEIL_DB) return 1;
    return (db - FLOOR_DB) / (CEIL_DB - FLOOR_DB);
  }

  /* Bar heights (0..1) for `count` bars from one level, with a little spread
     so the meter looks like a meter. Pure, for tests. */
  function barHeights(level, count) {
    var out = [];
    var n = Math.max(1, count || 5);
    for (var i = 0; i < n; i++) {
      var pos = (i + 1) / n;
      var h = level >= pos ? 1 : Math.max(0, 1 - (pos - level) * n * 0.6);
      out.push(level <= 0.02 ? 0.12 : Math.max(0.12, Math.min(1, h)));
    }
    return out;
  }

  /* attach(stream, onLevel, env) -> { stop }. onLevel(level, rms) about 15 times
     a second. Returns null when Web Audio is not there. env is for tests. */
  function attach(stream, onLevel, env) {
    var e = env || {};
    var Ctx = e.AudioContext || (typeof AudioContext !== 'undefined' ? AudioContext : (typeof webkitAudioContext !== 'undefined' ? webkitAudioContext : null));
    if (!Ctx || !stream) return null;
    var ctx;
    var source;
    var analyser;
    try {
      ctx = new Ctx();
      source = ctx.createMediaStreamSource(stream);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser); // never connected to the speakers
    } catch (err) {
      try { if (ctx && ctx.close) ctx.close(); } catch (closeErr) { /* nothing */ }
      return null;
    }
    var buf = new Float32Array(analyser.fftSize);
    var setTimer = e.setInterval || setInterval;
    var clearTimer = e.clearInterval || clearInterval;
    var stopped = false;
    var timer = setTimer(function () {
      if (stopped) return;
      try {
        analyser.getFloatTimeDomainData(buf);
        var rms = rmsOf(buf);
        onLevel(levelFromRms(rms), rms);
      } catch (err) { /* a meter must never break listening */ }
    }, 66);
    return {
      stop: function () {
        if (stopped) return;
        stopped = true;
        clearTimer(timer);
        try { source.disconnect(); } catch (err) { /* already gone */ }
        try { if (ctx.close) ctx.close(); } catch (err) { /* already closed */ }
        try { onLevel(0, 0); } catch (err) { /* nothing */ }
      }
    };
  }

  return {
    CONSTRAINTS: CONSTRAINTS,
    SPEECH_RMS: SPEECH_RMS,
    QUIET_PEAK: QUIET_PEAK,
    MAX_NORMALIZE_GAIN: MAX_NORMALIZE_GAIN,
    constraints: constraints,
    rmsOf: rmsOf,
    dbOf: dbOf,
    levelFromRms: levelFromRms,
    barHeights: barHeights,
    attach: attach
  };
});
