'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const suitup = require('../js/suitup.js');
const micLevel = require('../js/miclevel.js');

const root = path.join(__dirname, '..');

/* A tiny DOM: just enough for the overlay (no jsdom, no dependencies). */
function fakeDoc() {
  const listeners = {};
  const body = {
    children: [],
    appendChild(node) { node.parentNode = body; body.children.push(node); },
    removeChild(node) { body.children = body.children.filter(function (n) { return n !== node; }); node.parentNode = null; }
  };
  return {
    body,
    listeners,
    createElement() {
      const el = { className: '', attrs: {}, handlers: {}, parentNode: null, innerHTML: '' };
      el.setAttribute = function (k, v) { el.attrs[k] = v; };
      el.addEventListener = function (type, fn) { el.handlers[type] = fn; };
      return el;
    },
    addEventListener(type, fn) { listeners[type] = fn; },
    removeEventListener(type) { delete listeners[type]; }
  };
}

const win = { requestAnimationFrame(fn) { return setTimeout(fn, 0); } };

function fakeCtx() {
  const made = { osc: 0, started: 0, stopped: 0, gains: 0 };
  const param = function () {
    return { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} };
  };
  const node = function () { return { connect() {}, disconnect() {} }; };
  return {
    made,
    currentTime: 0,
    sampleRate: 8000,
    destination: {},
    createOscillator() {
      made.osc += 1;
      const o = node();
      o.frequency = param();
      o.start = function () { made.started += 1; };
      o.stop = function () { made.stopped += 1; };
      return o;
    },
    createGain() { made.gains += 1; const g = node(); g.gain = param(); return g; },
    createBiquadFilter() { const f = node(); f.frequency = param(); return f; },
    createBuffer(c, len) { return { getChannelData() { return new Float32Array(len); } }; },
    createBufferSource() { const s = node(); s.start = function () { made.started += 1; }; return s; }
  };
}

test('the sound plan is a 1.2-2s cinematic suit-up: servos, plate locks, hiss, then power-up hum and ping', function () {
  const plan = suitup.soundPlan();
  assert.ok(plan.total >= 1.2 && plan.total <= 2);
  const kinds = plan.events.map(function (e) { return e.kind; });
  assert.ok(kinds.filter(function (k) { return k === 'whir'; }).length >= 1);
  const locks = kinds.filter(function (k) { return k === 'lock'; }).length;
  assert.ok(locks >= 4 && locks <= 6);
  assert.ok(kinds.includes('hiss'));
  assert.ok(kinds.includes('whine'));
  assert.ok(kinds.includes('hum'));
  assert.ok(kinds.includes('ping'));
  plan.events.forEach(function (e) { assert.ok(e.t >= 0 && e.t < plan.total); });
  const whir = plan.events.find(function (e) { return e.kind === 'whir'; });
  const firstLock = plan.events.find(function (e) { return e.kind === 'lock'; });
  const hiss = plan.events.find(function (e) { return e.kind === 'hiss'; });
  const whine = plan.events.find(function (e) { return e.kind === 'whine'; });
  const hum = plan.events.find(function (e) { return e.kind === 'hum'; });
  const ping = plan.events.find(function (e) { return e.kind === 'ping'; });
  assert.ok(whir.t < firstLock.t);
  assert.ok(firstLock.t < hiss.t);
  assert.ok(hiss.t < whine.t);
  assert.ok(whine.t < hum.t);
  assert.ok(hum.t <= ping.t);
  const firstWhir = plan.events.filter(function (e) { return e.kind === 'whir'; })[0];
  assert.ok(firstWhir.to > firstWhir.from);
  assert.ok(firstWhir.dur <= 0.35);
});

test('reduced motion keeps only a short quiet hum', function () {
  const plan = suitup.soundPlan({ reduced: true });
  assert.ok(plan.total <= 0.5);
  assert.deepEqual(plan.events.map(function (e) { return e.kind; }), ['hum']);
});

test('playSound synthesises everything with oscillators and needs no audio files', function () {
  const ctx = fakeCtx();
  const handle = suitup.playSound(ctx, {});
  assert.ok(handle && typeof handle.stop === 'function');
  assert.ok(ctx.made.osc >= 10);
  assert.ok(ctx.made.started >= ctx.made.osc);
  handle.stop();
  assert.equal(suitup.playSound(null, {}), null);
  assert.equal(suitup.playSound({}, {}), null);
});

test('a broken audio context never throws out of the intro', function () {
  const bad = { currentTime: 0, destination: {}, createOscillator() { throw new Error('nope'); }, createGain() { return { gain: {}, connect() {} }; } };
  assert.equal(suitup.playSound(bad, {}), null);
  const doc = fakeDoc();
  const ctl = suitup.start({ document: doc, window: win, ctx: bad, reduced: false });
  assert.ok(ctl.isActive());
  ctl.skip();
});

test('start puts the overlay up, runs the animation class, and removes itself on time', async function () {
  const doc = fakeDoc();
  const events = [];
  const ctl = suitup.start({ document: doc, window: win, ctx: fakeCtx(), reduced: false, onEvent(e) { events.push(e); } });
  assert.equal(doc.body.children.length, 1);
  assert.match(ctl.root.innerHTML, /su-plate su-top/);
  assert.match(ctl.root.innerHTML, /su-plate su-right/);
  assert.match(ctl.root.innerHTML, /su-plate su-bottom/);
  assert.match(ctl.root.innerHTML, /su-plate su-left/);
  assert.doesNotMatch(ctl.root.innerHTML, /su-book|su-pencil|su-ruler|su-compass/);
  assert.match(ctl.root.innerHTML, /su-scan/);
  assert.match(ctl.root.innerHTML, /su-core/);
  assert.match(ctl.root.innerHTML, /su-ring/);
  assert.equal(ctl.root.attrs['aria-hidden'], 'true');
  await new Promise(function (r) { setTimeout(r, 30); });
  assert.match(ctl.root.className, /su-run/);
  assert.ok(ctl.isActive());
  assert.equal(events[0].indexOf('start'), 0);
  assert.ok(suitup.DURATION_MS >= 1400 && suitup.DURATION_MS <= 1700);
  ctl.finish('done');
  assert.equal(doc.body.children.length, 0);
  assert.equal(ctl.isActive(), false);
  assert.equal(events[events.length - 1], 'done');
});

test('tap anywhere skips: sound stops, overlay goes, a second tap does nothing', async function () {
  const doc = fakeDoc();
  const ctx = fakeCtx();
  const ctl = suitup.start({ document: doc, window: win, ctx, reduced: false });
  assert.equal(typeof ctl.root.handlers.pointerdown, 'function');
  ctl.root.handlers.pointerdown();
  assert.equal(ctl.isActive(), false);
  assert.match(ctl.root.className, /su-skip/);
  ctl.root.handlers.pointerdown();
  await new Promise(function (r) { setTimeout(r, 250); });
  assert.equal(doc.body.children.length, 0);
  assert.equal(doc.listeners.keydown, undefined);
});

test('Escape, Enter and Space also skip', function () {
  ['Escape', 'Enter', ' '].forEach(function (key) {
    const doc = fakeDoc();
    const ctl = suitup.start({ document: doc, window: win, ctx: null, reduced: false });
    doc.listeners.keydown({ key });
    assert.equal(ctl.isActive(), false, key);
  });
  const doc = fakeDoc();
  const ctl = suitup.start({ document: doc, window: win, ctx: null, reduced: false });
  doc.listeners.keydown({ key: 'a' });
  assert.equal(ctl.isActive(), true);
  ctl.skip();
});

test('muted starts the visuals only; reduced motion drops plates and scan', function () {
  const ctx = fakeCtx();
  const doc = fakeDoc();
  const ctl = suitup.start({ document: doc, window: win, ctx, muted: true, reduced: false });
  assert.equal(ctx.made.osc, 0);
  ctl.skip();
  const doc2 = fakeDoc();
  const calm = suitup.start({ document: doc2, window: win, ctx: null, reduced: true });
  assert.match(calm.root.className, /su-reduced/);
  assert.doesNotMatch(calm.root.innerHTML, /su-plate|su-scan/);
  calm.skip();
});

test('the intro never needs the app: no delay hook, no await, a safety timer ends it', async function () {
  const doc = fakeDoc();
  // A window whose animations never report back must still clear the overlay.
  const ctl = suitup.start({ document: doc, window: { requestAnimationFrame() {} }, ctx: null, reduced: true });
  await new Promise(function (r) { setTimeout(r, suitup.REDUCED_MS + 200); });
  assert.equal(ctl.isActive(), false);
  assert.equal(doc.body.children.length, 0);
});

test('only one intro at a time', function () {
  const doc = fakeDoc();
  const a = suitup.start({ document: doc, window: win, ctx: null, reduced: true });
  const b = suitup.start({ document: doc, window: win, ctx: null, reduced: true });
  assert.equal(a.isActive(), false);
  assert.equal(b.isActive(), true);
  assert.equal(doc.body.children.length, 1);
  b.skip();
});

test('loading markup reuses the reactor and scan line', function () {
  const html = suitup.loadingMarkup('Getting ready');
  assert.match(html, /su-reactor su-mini/);
  assert.match(html, /su-scan/);
  assert.match(html, /Getting ready/);
  assert.match(html, /su-core/);
  assert.doesNotMatch(html, /su-study-mini|su-book/);
});

test('wiring: Start taps play the intro, the intro never gates the lesson, scripts are loaded', function () {
  const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(app, /function gateStart\(\) \{[\s\S]*?playSuitUp\(\);[\s\S]*?setTimeout\(go, 180\)/);
  assert.match(app, /function gateType\(\) \{[\s\S]*?playSuitUp\(\);[\s\S]*?startLesson\(\);/);
  const fn = app.match(/function playSuitUp\(\) \{[\s\S]*?\n\}\n/)[0];
  assert.doesNotMatch(fn, /\.then\(|await |startLesson|setTimeout/);
  assert.match(fn, /catch \(err\)/);
  assert.match(html, /js\/suitup\.js\?v=early-20261204a/);
  assert.match(html, /js\/miclevel\.js\?v=early-20261204a/);
  assert.ok(html.indexOf('suitup.js') < html.indexOf('js/app.js'));
});

test('css respects prefers-reduced-motion for the intro and ships no external assets', function () {
  const css = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');
  assert.match(css, /\.su-reduced/);
  assert.match(css, /prefers-reduced-motion: reduce\)[\s\S]*?\.su-ring/);
  assert.match(css, /\.su-root[^{]*\{[^}]*background: rgba\(0, 0, 0, 0\.55\)/);
  assert.match(css, /button\.tag\.go:active[\s\S]*?skewX\(-18deg\) scale\(0\.96\)/);
  const src = fs.readFileSync(path.join(root, 'js/suitup.js'), 'utf8');
  assert.doesNotMatch(src, /new Audio\(|\.mp3|\.wav|\.ogg|fetch\(|XMLHttpRequest/);
  assert.doesNotMatch(src, /kind === 'swish'|kind === 'tap'/);
  assert.match(src, /kind === 'whir'/);
  assert.match(src, /kind === 'lock'/);
  assert.match(src, /kind === 'hiss'/);
});

/* ---- quiet voice: mic constraints, thresholds, meter, tap answers ---- */

test('mic constraints: auto gain on, echo cancellation and noise suppression off', function () {
  const c = micLevel.constraints();
  assert.equal(c.autoGainControl, true);
  assert.equal(c.noiseSuppression, false);
  assert.equal(c.echoCancellation, false);
  const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  assert.match(app, /TVTMicLevel\.constraints\(\)/);
});

test('quiet speech is no longer thrown away by the whisper level gates', function () {
  const src = fs.readFileSync(path.join(root, 'js/whisper.js'), 'utf8');
  assert.match(src, /before\.peak < 0\.004/);
  assert.doesNotMatch(src, /rmsOf\(copy\) >= 0\.02\b/);
  assert.equal((src.match(/rmsOf\(copy\) >= 0\.007/g) || []).length, 2);
  assert.ok(micLevel.SPEECH_RMS <= 0.01 && micLevel.QUIET_PEAK <= 0.005);
  // a soft voice: RMS 0.01 (-40 dBFS) must count as speech, and room noise at -55 dBFS must not
  assert.ok(0.01 >= micLevel.SPEECH_RMS);
  assert.ok(Math.pow(10, -55 / 20) < micLevel.SPEECH_RMS);
});

test('meter level is on a dB scale and bar heights follow it', function () {
  assert.equal(micLevel.levelFromRms(0), 0);
  assert.equal(micLevel.levelFromRms(1), 1);
  const soft = micLevel.levelFromRms(0.01);
  const loud = micLevel.levelFromRms(0.1);
  assert.ok(soft > 0.4 && soft < loud && loud < 1);
  const quiet = micLevel.barHeights(0, 7);
  const some = micLevel.barHeights(soft, 7);
  assert.equal(quiet.length, 7);
  assert.ok(some.filter(function (h) { return h >= 1; }).length > quiet.filter(function (h) { return h >= 1; }).length);
  some.forEach(function (h) { assert.ok(h >= 0.1 && h <= 1); });
});

test('meter attach reads an analyser, reports levels and closes everything on stop', function () {
  const log = { closed: 0, connectedToDestination: false };
  const samples = new Float32Array(1024).fill(0.05);
  function FakeCtx() {
    this.destination = {};
    this.close = function () { log.closed += 1; };
    this.createMediaStreamSource = function () { return { connect(node) { if (node === this.destination) log.connectedToDestination = true; }, disconnect() {} }; };
    this.createAnalyser = function () { return { fftSize: 0, getFloatTimeDomainData(buf) { buf.set(samples); } }; };
  }
  const seen = [];
  let tick = null;
  const handle = micLevel.attach({}, function (level, rms) { seen.push([level, rms]); }, {
    AudioContext: FakeCtx,
    setInterval(fn) { tick = fn; return 1; },
    clearInterval() { tick = null; }
  });
  assert.ok(handle);
  tick();
  assert.ok(Math.abs(seen[0][1] - 0.05) < 1e-6);
  assert.ok(seen[0][0] > 0.5);
  handle.stop();
  assert.equal(log.closed, 1);
  assert.equal(tick, null);
  assert.deepEqual(seen[seen.length - 1], [0, 0]);
  assert.equal(log.connectedToDestination, false);
  assert.equal(micLevel.attach(null, function () {}, {}), null);
});

test('meter wiring: phone never opens an extra mic stream, desktop only after permission', function () {
  const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  assert.match(app, /function startMeter\(\) \{[\s\S]*?if \(state\.micStream\) \{[\s\S]*?\}\s*if \(!isDesktop\(\) \|\| !state\.micGranted\) return;/);
  assert.match(app, /meter=0/);
});

test('tap-to-answer: after one retry or no speech the lesson offers three choices', function () {
  const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  assert.match(app, /\(session\.attempt \|\| 0\) >= 1/);
  assert.match(app, /showTypeFallback[\s\S]*?offerChoices\(\)/);
  assert.match(app, /action === 'choose-answer'/);
  assert.match(app, /function pickChoice[\s\S]*?submitAnswer\(item\.text, \[item\.text\]\)/);
  const content = require('../data/content.json');
  const grade = require('../js/grade.js');
  let checked = 0;
  content.classes.forEach(function (cls) {
    cls.subjects.forEach(function (sub) {
      sub.lessons.forEach(function (lesson) {
        lesson.questions.forEach(function (q) {
          const others = lesson.questions.filter(function (o) { return o.id !== q.id; });
          const wrong = others.filter(function (o) { return (grade.gradeAnswer(q, o.answer.en, {}).stars || 0) < 2; });
          const right = grade.gradeAnswer(q, q.answer.en, {});
          assert.ok(right.stars >= 2, q.id + ' right answer must pass');
          assert.ok(wrong.length >= 2, q.id + ' needs two wrong choices, has ' + wrong.length);
          checked += 1;
        });
      });
    });
  });
  assert.ok(checked > 40);
});

test('gentle wording: no harsh failure text in the voice prompts', function () {
  const speech = require('../js/speech.js');
  ['no-speech', 'missed', 'catch', 'unclear'].forEach(function (key) {
    const en = speech.prompts[key].en;
    assert.doesNotMatch(en, /couldn't|didn't|can't|fail|wrong|error/i, key);
    assert.match(en, /once more|try once more|No problem|okay|No worries/i, key);
  });
});
