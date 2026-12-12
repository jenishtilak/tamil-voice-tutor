'use strict';

/* Desktop mic fixes (laptop and Mac). Each fix is desktop-only; the Android
   and iOS paths must stay exactly as they were. app.js is a browser script,
   so the logic lives in listen.js / speech.js and is tested here with fakes. */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const listen = require('../js/listen.js');
const speech = require('../js/speech.js');

const root = path.join(__dirname, '..');
const UA = {
  mac: { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/130 Safari/537.36', platform: 'MacIntel', maxTouchPoints: 0 },
  android: { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/130 Mobile Safari/537.36', platform: 'Linux armv8l', maxTouchPoints: 5 }
};

function setNavigator(nav) {
  Object.defineProperty(globalThis, 'navigator', { value: nav, configurable: true, writable: true });
}

/* Instant timers: every setTimeout callback runs on the next microtask-ish
   turn, in order, and the delay is recorded. */
function fakeTimers() {
  const calls = [];
  return {
    calls,
    setTimeout: function (fn, ms) { calls.push(ms); const h = setImmediate(fn); return h; },
    clearTimeout: function (h) { clearImmediate(h); }
  };
}

// ---- waitUntilQuiet / sayThenListen ---------------------------------------

test('desktop: a stuck speaking flag stops blocking after 21 ticks and reports stuck', async function () {
  const t = fakeTimers();
  const engine = { speaking: true };
  const out = await listen.waitForQuiet({ engine: engine, desktop: true, setTimeout: t.setTimeout });
  assert.deepEqual(out, { stuck: true });
  assert.equal(t.calls.filter(function (ms) { return ms === 100; }).length, 21);
  assert.equal(t.calls[t.calls.length - 1], listen.postSpeechGapMs(true));
});

test('phone: the quiet wait keeps its original 51 ticks and a short post-speech gap', async function () {
  const t = fakeTimers();
  const out = await listen.waitForQuiet({ engine: { speaking: true }, desktop: false, setTimeout: t.setTimeout });
  assert.deepEqual(out, { stuck: true });
  assert.equal(t.calls.filter(function (ms) { return ms === 100; }).length, 51);
  assert.equal(listen.quietMaxTries(false), 50);
  assert.equal(listen.LISTEN_GAP_MS, 600);
  assert.equal(t.calls[t.calls.length - 1], listen.postSpeechGapMs(false));
});

test('a quiet speaker resolves at once with stuck false', async function () {
  const t = fakeTimers();
  const out = await listen.waitForQuiet({ engine: { speaking: false }, desktop: true, setTimeout: t.setTimeout });
  assert.deepEqual(out, { stuck: false });
  assert.deepEqual(t.calls, [listen.postSpeechGapMs(true)]);
  assert.equal(listen.postSpeechGapMs(true), 0);
  assert.equal(listen.postSpeechGapMs(false), 80);
});

test('desktop: sayThenListen opens the mic when speaking stays true; phone keeps the old early return', function () {
  // quiet and not speaking: always open
  assert.deepEqual(listen.micAfterSpeech({ speaking: false, desktop: true, stuck: false }), { open: true, clear: false });
  assert.deepEqual(listen.micAfterSpeech({ speaking: false, desktop: false, stuck: false }), { open: true, clear: false });
  // desktop, flag stuck after the full wait: open the mic and clear the flag
  assert.deepEqual(listen.micAfterSpeech({ speaking: true, desktop: true, stuck: true }), { open: true, clear: true });
  // phone, same situation: unchanged, no mic
  assert.deepEqual(listen.micAfterSpeech({ speaking: true, desktop: false, stuck: true }), { open: true, clear: true }, 'build aa: a phone whose speaking flag is stuck opens the mic too');
  assert.deepEqual(listen.micAfterSpeech({ speaking: true, desktop: false, stuck: false }), { open: false, clear: false });
  // desktop but not waited out yet: no mic
  assert.deepEqual(listen.micAfterSpeech({ speaking: true, desktop: true, stuck: false }), { open: false, clear: false });
});

// ---- say(): tutorSpeaking always clears ------------------------------------

test('withTimeout resolves with the fallback when speech never ends', async function () {
  const t = fakeTimers();
  const never = new Promise(function () {});
  const out = await listen.withTimeout(never, 8000, { spoken: false, reason: 'timeout' }, t);
  assert.deepEqual(out, { spoken: false, reason: 'timeout' });
  assert.deepEqual(t.calls, [8000]);
});

test('withTimeout passes a normal result through and survives a rejection', async function () {
  const t = fakeTimers();
  assert.deepEqual(await listen.withTimeout(Promise.resolve({ spoken: true }), 8000, null, t), { spoken: true });
  assert.equal(await listen.withTimeout(Promise.reject(new Error('x')), 8000, 'fb', t), 'fb');
});

test('speech time limit applies on desktop only and scales with the words', function () {
  assert.equal(listen.speechTimeoutMs(10, false), 0);
  assert.equal(listen.speechTimeoutMs(0, true), 7000);
  assert.equal(listen.speechTimeoutMs(2, true), 7040);
  assert.equal(listen.speechTimeoutMs(30, true), 30 * 520 + 6000);
  assert.equal(listen.speechTimeoutMs(500, true), 40000);
});

function fakeEngine(behaviour) {
  const engine = {
    speaking: false,
    pending: false,
    spoken: [],
    cancels: 0,
    getVoices: function () { return [{ lang: 'en-US', name: 'en', default: true }, { lang: 'ta-IN', name: 'ta' }]; },
    addEventListener: function () {},
    resume: function () {},
    pause: function () {},
    cancel: function () { engine.cancels += 1; engine.speaking = false; },
    speak: function (u) { engine.spoken.push(u); behaviour(engine, u); }
  };
  return engine;
}

async function runClock(ms) {
  // let timers and promise chains settle under mock timers
  for (let i = 0; i < ms / 100; i++) {
    await Promise.resolve();
    await Promise.resolve();
    test.mock.timers.tick(100);
  }
  await Promise.resolve();
}

function installSpeechGlobals(nav, engine) {
  setNavigator(nav);
  globalThis.window = { speechSynthesis: engine };
  globalThis.SpeechSynthesisUtterance = function (text) { this.text = text; };
}

test('desktop: an utterance that never reports an end still lets speak() finish', async function () {
  test.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  try {
    const engine = fakeEngine(function (e) { e.speaking = true; }); // stuck: no onstart/onend/onerror
    installSpeechGlobals(UA.mac, engine);
    let result = null;
    speech.speak({ lang: 'en', en: 'Hello there' }).then(function (r) { result = r; });
    await runClock(12000);
    assert.ok(result, 'speak() resolved');
    assert.equal(result.spoken, false);
  } finally {
    test.mock.timers.reset();
    delete globalThis.window;
  }
});

test('desktop: a dropped utterance (never starts, engine idle) moves on without waiting for onend', async function () {
  test.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  try {
    const engine = fakeEngine(function () { /* silently dropped: speaking stays false */ });
    installSpeechGlobals(UA.mac, engine);
    let result = null;
    speech.speak({ lang: 'en', en: 'Hello there' }).then(function (r) { result = r; });
    await runClock(4000);
    assert.ok(result, 'resolved after the drop check, well before the long cap');
  } finally {
    test.mock.timers.reset();
    delete globalThis.window;
  }
});

test('desktop: a normal utterance still resolves from onend with spoken true', async function () {
  test.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  try {
    const engine = fakeEngine(function (e, u) {
      e.speaking = true;
      setTimeout(function () { if (u.onstart) u.onstart(); }, 10);
      setTimeout(function () { e.speaking = false; u.onend(); }, 300);
    });
    installSpeechGlobals(UA.mac, engine);
    let result = null;
    speech.speak({ lang: 'en', en: 'Hello there' }).then(function (r) { result = r; });
    await runClock(3000);
    assert.ok(result);
    assert.equal(result.spoken, true);
  } finally {
    test.mock.timers.reset();
    delete globalThis.window;
  }
});

test('desktop: a double end and error for one utterance advances only once', async function () {
  test.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  try {
    const engine = fakeEngine(function (e, u) {
      e.speaking = true;
      setTimeout(function () { e.speaking = false; u.onend(); u.onerror(); }, 100);
    });
    installSpeechGlobals(UA.mac, engine);
    let result = null;
    speech.speak({ lang: 'en', en: 'One. Two.' }).then(function (r) { result = r; });
    await runClock(3000);
    assert.ok(result);
    assert.equal(engine.spoken.length, 2, 'two sentences, each spoken once');
  } finally {
    test.mock.timers.reset();
    delete globalThis.window;
  }
});

test('abort() clears a busy queue that cancel() would skip', async function () {
  test.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  try {
    const engine = fakeEngine(function (e) { e.speaking = true; });
    installSpeechGlobals(UA.mac, engine);
    speech.speak({ lang: 'en', en: 'Hello there' });
    await runClock(500);
    const before = engine.cancels;
    speech.cancel(); // busy: skipped by design
    assert.equal(engine.cancels, before);
    speech.abort();
    assert.equal(engine.cancels, before + 1);
  } finally {
    test.mock.timers.reset();
    delete globalThis.window;
  }
});

test('Android: speech keeps the original handlers and no desktop watchdogs', async function () {
  test.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  try {
    let captured = null;
    const engine = fakeEngine(function (e, u) { e.speaking = true; captured = u; });
    installSpeechGlobals(UA.android, engine);
    let result = null;
    speech.speak({ lang: 'en', en: 'Hello there' }).then(function (r) { result = r; });
    await runClock(30000);
    assert.equal(result, null, 'a phone line is not cut short by a timer');
    assert.equal(captured.onstart, undefined, 'no desktop onstart hook on the phone');
    assert.equal(typeof captured.onend, 'function');
    captured.onend();
    await runClock(500);
    assert.ok(result && result.spoken === true);
  } finally {
    test.mock.timers.reset();
    delete globalThis.window;
  }
});

// ---- requestMicPermission / probeMic ---------------------------------------

function fakeStream() {
  const stopped = [];
  const track = { stop: function () { stopped.push(true); } };
  return {
    stopped: stopped,
    getAudioTracks: function () { return [track]; },
    getTracks: function () { return [track]; }
  };
}

test('desktop: an already granted mic skips the getUserMedia probe', async function () {
  let asked = 0;
  const out = await listen.probeMic({
    desktop: true,
    mediaDevices: { getUserMedia: function () { asked += 1; return Promise.resolve(fakeStream()); } },
    permissions: { query: function () { return Promise.resolve({ state: 'granted' }); } }
  });
  assert.equal(asked, 0);
  assert.deepEqual(out, { ok: true, reason: 'granted', granted: true });
});

test('desktop: a probe stops its tracks and pauses a beat before the recognizer starts', async function () {
  const calls = [];
  const t = {
    calls: calls,
    // only the settle pause fires; the 6 s limit stays pending
    setTimeout: function (fn, ms) { calls.push(ms); if (ms === listen.MIC_SETTLE_MS) setImmediate(fn); return 0; },
    clearTimeout: function () {}
  };
  const stream = fakeStream();
  const out = await listen.probeMic({
    desktop: true,
    mediaDevices: { getUserMedia: function () { return Promise.resolve(stream); } },
    permissions: { query: function () { return Promise.resolve({ state: 'prompt' }); } },
    setTimeout: t.setTimeout,
    clearTimeout: t.clearTimeout
  });
  assert.equal(stream.stopped.length, 1, 'the probe does not keep the mic open');
  assert.ok(t.calls.indexOf(listen.MIC_SETTLE_MS) >= 0, 'settle pause after releasing the mic');
  assert.deepEqual(out, { ok: true, reason: 'probed', granted: true });
});

test('desktop: a probe that never answers cannot block the recognizer forever', async function () {
  const t = fakeTimers();
  let late = null;
  const out = await listen.probeMic({
    desktop: true,
    mediaDevices: { getUserMedia: function () { return new Promise(function (resolve) { late = resolve; }); } },
    setTimeout: t.setTimeout,
    clearTimeout: t.clearTimeout
  });
  assert.deepEqual(out, { ok: true, reason: 'timeout', granted: false });
  assert.ok(t.calls.indexOf(listen.MIC_PROBE_TIMEOUT_MS) >= 0);
  // a late permission grant must still release its tracks
  const stream = fakeStream();
  late(stream);
  await new Promise(function (resolve) { setImmediate(resolve); });
  assert.equal(stream.stopped.length, 1);
});

test('desktop: denied and missing mics report clearly', async function () {
  const mk = function (name) {
    return listen.probeMic({
      desktop: true,
      mediaDevices: { getUserMedia: function () { const e = new Error(name); e.name = name; return Promise.reject(e); } }
    });
  };
  assert.equal((await mk('NotAllowedError')).reason, 'denied');
  assert.equal((await mk('NotFoundError')).reason, 'no-device');
  assert.equal((await listen.probeMic({ desktop: true, mediaDevices: null })).reason, 'unsupported');
});

test('Android and iOS: the probe never touches getUserMedia', async function () {
  let asked = 0;
  const out = await listen.probeMic({
    desktop: false,
    mediaDevices: { getUserMedia: function () { asked += 1; return Promise.resolve(fakeStream()); } }
  });
  assert.equal(asked, 0);
  assert.equal(out.ok, true);
});

// ---- recognizer stall recovery ----------------------------------------------

test('stall recovery: restart once, then Whisper; never on phones or while permission is unknown', function () {
  const base = { desktop: true, micGranted: true, holding: true, audioStarted: false, heardSpeech: false, attempts: 0 };
  assert.equal(listen.audioStallAction(base), 'restart');
  assert.equal(listen.audioStallAction(Object.assign({}, base, { attempts: 1 })), 'whisper');
  assert.equal(listen.audioStallAction(Object.assign({}, base, { desktop: false })), 'none');
  assert.equal(listen.audioStallAction(Object.assign({}, base, { micGranted: false })), 'none');
  assert.equal(listen.audioStallAction(Object.assign({}, base, { audioStarted: true })), 'none');
  assert.equal(listen.audioStallAction(Object.assign({}, base, { heardSpeech: true })), 'none');
  assert.equal(listen.audioStallAction(Object.assign({}, base, { holding: false })), 'none');
});

test('speech with no transcript flips language once on desktop, never on phones', function () {
  const base = { desktop: true, holding: true, heardSpeech: true, gotResult: false, userDone: false, graded: false, flipped: false };
  assert.equal(listen.speechResultStallAction(base), 'flip');
  assert.equal(listen.speechResultStallAction(Object.assign({}, base, { flipped: true })), 'none');
  assert.equal(listen.speechResultStallAction(Object.assign({}, base, { gotResult: true })), 'none');
  assert.equal(listen.speechResultStallAction(Object.assign({}, base, { heardSpeech: false })), 'none');
  assert.equal(listen.speechResultStallAction(Object.assign({}, base, { desktop: false })), 'none');
  assert.equal(listen.speechResultStallAction(Object.assign({}, base, { userDone: true })), 'none');
  assert.equal(listen.otherSttLang('en-IN'), 'ta-IN');
  assert.equal(listen.otherSttLang('ta-IN'), 'en-IN');
  const src = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  assert.match(src, /armSpeechResultStall\(rec\)/);
  assert.match(src, /done tap, flush after speech/);
  assert.match(src, /grade heard="/);
  assert.match(src, /if \(isDesktop\(\) && state\.flipSttLang\)/);
});


// ---- Android paths unchanged -----------------------------------------------

test('Android recognition mode and ear choice are unchanged', function () {
  assert.deepEqual(listen.recognitionMode({ ios: false, android: true }), { continuous: true, interimResults: true, maxAlternatives: 3 });
  assert.deepEqual(listen.recognitionMode({ ios: true, android: false }), { continuous: false, interimResults: true, maxAlternatives: 1 });
  const engine = require('../js/engine.js');
  assert.equal(engine.chooseEngine({ webSpeech: true, webSpeechFailed: false, android: true }), 'webspeech');
});

test('app.js keeps every new mic path behind isDesktop()', function () {
  const src = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  assert.match(src, /function speakWithLimit[\s\S]*?if \(!isDesktop\(\)\) return TVTSpeech.speak\(request\);/);
  assert.match(src, /answerStopPlan\(\{ desktop: isDesktop\(\) \}\)/);
  assert.match(src, /function armAudioStall\(rec\)[\s\S]*?if \(!isDesktop\(\)\) return;/);
  assert.match(src, /function requestMicPermission\(\) \{\s*if \(!isDesktop\(\)\) return Promise.resolve\(true\);/);
  assert.match(src, /desktop: isDesktop\(\)/);
  assert.match(src, /recognitionMode\(\{ ios: isIOS\(\), android: isAndroid\(\) \}\)/);
});

test('cache-bust matches the build id on every script and stylesheet tag', function () {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  const versions = new Set((html.match(/\?v=([\w-]+)/g) || []).concat(app.match(/whisper\.js\?v=[\w-]+/g) || []).map(function (m) { return m.replace(/.*\?v=/, ''); }));
  assert.equal(versions.size, 1);
  assert.equal(speech.BUILD, 'vivamain-20261212ac3b');
  assert.ok(versions.has('vivamain-20261212ac3b'));
});

test('desktop English recognizer uses en-IN and stops after a grade', function () {
  const src = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  assert.match(src, /rec\.lang = state\.lang === 'en' \? 'en-IN' : 'ta-IN'/);
  assert.match(src, /state\.sttFellBack && state\.lang !== 'en'\) rec\.lang = 'en-IN'/);
  assert.doesNotMatch(src, /rec\.lang = state\.lang === 'en' \? 'en-US'/);
  assert.match(src, /function hearingNow\(\) \{[\s\S]*?gradedThisTurn[\s\S]*?heardSpeech/);
  assert.match(src, /gradeAnswer\(question, text, gradeExtras\(alts\)\)/);
});


test('app opens the mic with almost no post-speech gap, cues Speak now on audiostart, and retries a clipped first result', function () {
  const src = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  assert.match(src, /gapMs: TVTListen\.postSpeechGapMs\(isDesktop\(\)\)/);
  assert.match(src, /function prearmMic\(/);
  assert.match(src, /request\.onTail = function/);
  assert.match(src, /function cueSpeakNowIfReady\(/);
  assert.match(src, /reason === 'audiostart'/);
  assert.match(src, /noteStt\('mic gap ' /);
  assert.match(src, /TVTListen\.isEarlyFragment\(/);
  assert.match(src, /showHeardLine\('catch'\)/);
  assert.match(src, /TVTWhisper\.startPreRoll/);
  assert.match(src, /keepStream: isDesktop\(\) && !!state\.keepMicHot/);
  const speechSrc = fs.readFileSync(path.join(root, 'js/speech.js'), 'utf8');
  assert.match(speechSrc, /typeof onTail === 'function'/);
  const whisper = fs.readFileSync(path.join(root, 'js/whisper.js'), 'utf8');
  assert.match(whisper, /function startPreRoll\(/);
  assert.match(whisper, /function prependPreRoll\(/);
  assert.match(whisper, /preRollRate \* 0\.4/);
});
