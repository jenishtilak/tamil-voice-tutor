'use strict';
/* Build t: hands-free wake phrase. Mocked SpeechRecognition (browser-kit). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { skip, sleep, launch } = require('./browser-kit.js');
const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');

function loadParse() {
  const a = app.indexOf('var WAKE_GREET');
  const b = app.indexOf('function wakeWanted');
  return new Function(app.slice(a, b) + '; return wakeParse;')();
}

test('wakeParse: every phrase family wakes, including Tamil script and ASR spellings', () => {
  const p = loadParse();
  const yes = ['hey guru', 'hi guru', 'Hey Guru, open civics', 'ஹே குரு', 'hey avvai', 'hi avvai', 'vanakkam avvai', 'வணக்கம் ஔவை', 'வணக்கம் அவ்வை',
    'hey avai', 'hey avvaiyar', 'hey ovvai', 'hey owai', 'hey ow wai', 'hey a why', 'ஹே அவ்வை', 'hey அவை', 'vanakkam அவை', 'hey tutor', 'ஹே டியூட்டர்', 'hey teacher'];
  yes.forEach((t) => assert.notEqual(p(t), null, 'should wake: ' + t));
  assert.equal(p('hey guru open civics'), 'open civics');
  assert.equal(p('hey avvai'), '');
});

test('build ac: "Hey Teacher" is the wake phrase; Tamil script, ASR variants and the old "Guru"/"group" aliases still wake; "teacher" mid-answer never does', () => {
  const p = loadParse();
  const yes = ['hey teacher', 'hi teacher', 'ok teacher', 'okay teacher', 'teacher', 'teacher open civics', 'Hey Teacher, open History', 'ஹே டீச்சர்', 'ஹாய் டீச்சர்', 'டீச்சர்', 'டீச்சர் புவியியல்',
    'hey techer', 'hey teachers', 'hey teach', 'techer open civics', 'hey guru', 'hey group', 'hey gurú', 'ஹே குரு', 'hey group open civics'];
  yes.forEach((t) => assert.notEqual(p(t), null, 'should wake: ' + t));
  assert.equal(p('teacher open civics'), 'open civics');
  assert.equal(p('ஹே டீச்சர் புவியியல்'), 'புவியியல்');
  assert.equal(p('hey group open civics'), 'open civics');
  const no = ['my teacher said the answer is democracy', 'the teacher', 'a good teacher helps students', 'answer is teacher', 'எங்கள் டீச்சர் சொன்னார்', 'group', 'a group of people', 'the group discussion'];
  no.forEach((t) => assert.equal(p(t), null, 'should not wake: ' + t));
});

test('wakeParse: chat, bare names and "அவை" in a sentence never wake', () => {
  const p = loadParse();
  const no = ['guru', 'avvai', 'அவை', 'the guru said so', 'my teacher is Guru Prasad', 'guru prasad is my friend', 'I like guru movies',
    'அவை மிகவும் பழமையானவை', 'அவை எங்கே', 'avvai was a poet', 'civics', 'hey', 'open civics', 'hey guys', 'hey google', 'vanakkam', 'tutor'];
  no.forEach((t) => assert.equal(p(t), null, 'should not wake: ' + t));
});

const running = () => (window.__srs || []).filter((r) => r.running);
async function armed(s) {
  return s.waitFor(() => !!window.__wakeRec, 8000);
}
async function mark(page) {
  await page.evaluate(() => { window.__wakeRec = (window.__srs || []).filter((r) => r.running && r.continuous).pop() || null; });
}
const emit = (page, text, final) => page.evaluate((t, f) => { window.__wakeRec.emit([{ t, f }]); }, text, final);

test('build w: default is ON; the toggle is an off switch and the off choice is remembered', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800);
  try {
    const { page } = s;
    await s.gate(); await sleep(1200);
    assert.equal(await page.evaluate(() => document.getElementById('wake-toggle').getAttribute('aria-pressed')), 'true', 'hands-free on by default');
    assert.equal(await page.evaluate(() => wake.on), true);
    await s.click('#wake-toggle'); await sleep(800);
    assert.equal(await page.evaluate(() => document.getElementById('wake-toggle').getAttribute('aria-pressed')), 'false', 'the toggle switches it off');
    assert.equal(await page.evaluate(() => localStorage.getItem('tvt-wake')), '0');
    assert.equal(await page.evaluate(() => (window.__srs || []).some((r) => r.running && r.continuous)), false, 'no wake recogniser while off');
    await page.reload({ waitUntil: 'load' });
    await s.gate(); await sleep(1200);
    assert.equal(await page.evaluate(() => wake.on), false, 'the off choice is remembered after a reload');
    await s.click('#wake-toggle'); await sleep(1000);
    assert.equal(await page.evaluate(() => wake.on), true);
    assert.equal(await page.evaluate(() => localStorage.getItem('tvt-wake')), '1');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('build w: ?wake=0 forces hands-free off', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?wake=0');
  try {
    const { page } = s;
    await s.gate(); await sleep(1200);
    assert.equal(await page.evaluate(() => wake.on), false);
    assert.equal(await page.evaluate(() => document.getElementById('wake-toggle').getAttribute('aria-pressed')), 'false');
    assert.equal(await page.evaluate(() => (window.__srs || []).some((r) => r.continuous)), false);
    assert.equal(await page.evaluate(() => !!document.getElementById('wake-live')), false, 'no indicator when off');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('build w: permission already granted starts listening with no tap; otherwise the first tap anywhere starts it, with a calm hint', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800);
  try {
    const { page } = s;
    await page.evaluateOnNewDocument(() => {
      const st = { state: window.__permState || 'granted', addEventListener() {} };
      Object.defineProperty(navigator, 'permissions', { value: { query: async () => st }, configurable: true });
    });
    await page.evaluateOnNewDocument('window.__permState = "granted";');
    await page.reload({ waitUntil: 'load' });
    await s.gate(); await sleep(1500);
    assert.equal(await page.evaluate(() => (window.__srs || []).some((r) => r.running && r.continuous)), true, 'granted: listening without a tap');
    assert.equal(await page.evaluate(() => !!document.getElementById('wake-live')), false, 'build ab: no pill where the big mic stage already shows the state');
    await page.evaluate(() => { showProgress(); });
    await sleep(600);
    assert.ok(await page.evaluate(() => !!document.getElementById('wake-live') || !!document.getElementById('mic-strip')), 'listening indicator visible on a screen without the mic stage');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
  const s2 = await launch(1280, 800);
  try {
    const { page } = s2;
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'permissions', { value: { query: async () => ({ state: 'prompt', addEventListener() {} }) }, configurable: true });
    });
    await page.reload({ waitUntil: 'load' });
    await s2.gate(); await sleep(1500);
    assert.equal(await page.evaluate(() => (window.__srs || []).some((r) => r.continuous)), false, 'not granted yet: no listening before a tap');
    assert.match(await page.evaluate(() => (document.getElementById('wake-live') || {}).textContent || ''), /Tap once to let Teacher listen/);
    assert.equal(await page.evaluate(() => state.view), 'subjects', 'the UI is not blocked');
    await page.mouse.click(640, 30); await sleep(1200);
    assert.ok(await s2.waitFor(() => (window.__srs || []).some((r) => r.running), 12000), 'the first tap starts listening (after the tap-to-talk it also starts has finished)');
    assert.deepEqual(s2.errors, []);
  } finally { await s2.close(); }
});

test('build w: a denied microphone fails quietly, once, back to tap-to-talk', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800);
  try {
    const { page } = s;
    await page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'permissions', { value: { query: async () => ({ state: 'denied', addEventListener() {} }) }, configurable: true });
    });
    await page.reload({ waitUntil: 'load' });
    await s.gate(); await sleep(1500);
    assert.equal(await page.evaluate(() => (window.__srs || []).some((r) => r.running && r.continuous)), false, 'no wake recogniser when denied');
    assert.equal(await page.evaluate(() => wake.on), true, 'the setting itself is kept');
    assert.equal(await page.evaluate(() => state.view), 'subjects');
    await s.click('#subj-mic'); await sleep(900);
    await s.say('civics', true);
    assert.ok(await s.waitFor(() => state.view === 'home', 6000), 'tap-to-talk still opens Civics');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('?wake=1 starts hands-free ON; waking with a command in one breath opens Civics', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?wake=1');
  try {
    const { page } = s;
    await s.gate(); await sleep(1500);
    assert.equal(await page.evaluate(() => document.getElementById('wake-toggle').getAttribute('aria-pressed')), 'true');
    await mark(page);
    assert.ok(await armed(s), 'wake recogniser running');
    await emit(page, 'hey guru open civics', true);
    assert.ok(await s.waitFor(() => state.view === 'home' && /civics/i.test(state.part || ''), 6000), 'Civics opened: ' + (await page.evaluate(() => state.view + ' ' + state.part)));
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('waking with the phrase alone, then the next utterance is the command (Tamil script)', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?wake=1');
  try {
    const { page } = s;
    await s.gate(); await sleep(1500);
    await mark(page); assert.ok(await armed(s));
    await emit(page, 'ஹே அவ்வை', true);
    await sleep(300);
    assert.equal(await page.evaluate(() => state.view), 'subjects', 'still on Subjects, waiting for the command');
    assert.match(await page.evaluate(() => document.getElementById('subj-say').textContent), /Listening|கேட்கிறது/);
    await emit(page, 'geography', true);
    assert.ok(await s.waitFor(() => state.view === 'home' && /geography/i.test(state.part || ''), 6000), 'Geography opened');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('speech without the wake phrase is ignored silently', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?wake=1');
  try {
    const { page } = s;
    await s.gate(); await sleep(1500);
    await mark(page); assert.ok(await armed(s));
    for (const t of ['open civics', 'civics', 'guru prasad is my friend', 'அவை எங்கே', 'avvai']) { await emit(page, t, true); await sleep(250); }
    assert.equal(await page.evaluate(() => state.view), 'subjects');
    assert.equal(await page.evaluate(() => document.querySelectorAll('.toast:not([hidden])').length), 0, 'no toast');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('wake listening restarts after the recogniser ends', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?wake=1');
  try {
    const { page } = s;
    await s.gate(); await sleep(1500);
    await mark(page); assert.ok(await armed(s));
    const before = await page.evaluate(() => window.__srs.length);
    await page.evaluate(() => { const r = window.__wakeRec; r.running = false; if (r.onend) r.onend(); });
    assert.ok(await s.waitFor((n) => window.__srs.length > n && window.__srs.some((r) => r.running && r.continuous), 8000, before), 'restarted');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('wake listening pauses while the tutor speaks (TTS)', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?wake=1');
  try {
    const { page } = s;
    await s.gate(); await sleep(1500);
    await mark(page); assert.ok(await armed(s));
    await page.evaluate(() => { state.tutorSpeaking = true; });
    assert.ok(await s.waitFor(() => !(window.__srs || []).some((r) => r.running && r.continuous), 4000), 'paused during TTS');
    await page.evaluate(() => { state.tutorSpeaking = false; });
    assert.ok(await s.waitFor(() => (window.__srs || []).some((r) => r.running && r.continuous), 6000), 'resumes after TTS');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('tap-to-talk still works with hands-free on, and only one recogniser holds the mic', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?wake=1');
  try {
    const { page } = s;
    await s.gate(); await sleep(1500);
    await s.click('#subj-mic'); await sleep(900);
    assert.equal(await page.evaluate(() => (window.__srs || []).filter((r) => r.running && r.continuous).length), 0, 'wake recogniser stopped for tap-to-talk');
    await s.say('civics', true);
    assert.ok(await s.waitFor(() => state.view === 'home', 6000), 'tap-to-talk opens Civics');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

/* ---------- build w: the mic picks up at once, and a wake never touches the chat panel ---------- */
const STUB_WHISPER_W = 'window.TVTWhisper = { MODEL: "stub", isReady: function () { return true; }, hasFailed: function () { return false; }, progress: function () { return 100; }, bytes: function () { return { loaded: 1, total: 1, pct: 100 }; }, warmUp: function () { return Promise.resolve(); }, closeAudio: function () {}, startPreRoll: function () {}, stopPreRoll: function () {}, startPcmCapture: function () { return Promise.reject(new Error("stub")); }, transcribe: function () { return Promise.reject(new Error("stub")); }, isHallucination: function () { return false; }, lastMeta: function () { return null; }, retryLoad: function () { return Promise.resolve(); }, setLogger: function () {}, deferBenchmark: function () {}, runDeferredBenchmark: function () { return Promise.resolve(0); } };';
async function bootW(w, h, q) {
  const s = await launch(w || 1280, h || 800, q || '?wake=1&brain=0');
  await s.page.setRequestInterception(true);
  s.page.on('request', (r) => { if (/\/js\/whisper\.js/.test(r.url())) r.respond({ status: 200, contentType: 'text/javascript', body: STUB_WHISPER_W }); else r.continue(); });
  await s.page.reload({ waitUntil: 'load' });
  await s.waitFor(() => typeof state !== 'undefined' && !!state.content && state.view === 'subjects', 60000);
  await sleep(1200);
  await mark(s.page);
  return s;
}
const panelOpen = (page) => page.evaluate(() => !!document.getElementById('avvai-talk') || talk.open);

test('build w: the wake phrase on an INTERIM result arms command-listening in under 200 ms, same recogniser, no speech prompt', { skip, timeout: 120000 }, async () => {
  const s = await bootW();
  try {
    const { page } = s;
    assert.ok(await armed(s), 'wake recogniser running');
    for (const phrase of ['hey guru', 'hey avvai', 'ஹே அவ்வை']) {
      await page.evaluate(() => { wake.armed = false; wake.lastWake = 0; document.body.classList.remove('wake-listening'); });
      const r = await page.evaluate((p) => {
        const rec = window.__wakeRec; const n0 = window.__srs.length;
        const said0 = (window.__said || []).length;
        const t0 = performance.now();
        rec.emit([{ t: p, f: false }]);
        const t1 = performance.now();
        return { ms: t1 - t0, armed: wake.armed, ring: document.body.classList.contains('wake-listening'), same: window.__wakeRec === rec && rec.running, made: window.__srs.length - n0, spoke: (window.__said || []).length - said0, hint: (document.getElementById('wake-hint') || {}).textContent };
      }, phrase);
      console.log('wake-to-armed (' + phrase + ', interim): ' + r.ms.toFixed(1) + ' ms');
      assert.ok(r.ms < 200, phrase + ' armed in ' + r.ms + ' ms');
      assert.equal(r.armed, true, phrase + ' arms on the interim result');
      assert.equal(r.ring, true, 'armed ring shown');
      assert.equal(r.same, true, 'same recogniser keeps running');
      assert.equal(r.made, 0, 'no new recogniser');
      assert.equal(r.spoke, 0, 'no TTS prompt first');
      assert.match(r.hint || '', /Listening|கேட்கிறது/);
      /* the final of the same wake phrase keeps it armed */
      await emit(page, phrase, true); await sleep(200);
      assert.equal(await page.evaluate(() => wake.armed), true, 'still armed after the final of the wake phrase');
      await page.evaluate(() => { wake.armed = false; clearTimeout(wake.awaitTimer); document.body.classList.remove('wake-listening'); });
      await sleep(1700);
      await mark(page);
    }
    assert.equal(await panelOpen(page), false);
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('build w: a wake never opens or touches the chat panel; a question gets a spoken answer and a caption; the panel opens only from its button', { skip, timeout: 120000 }, async () => {
  const s = await bootW();
  try {
    const { page } = s;
    await emit(page, 'hey guru', false); await sleep(100);
    await emit(page, 'hey guru', true); await sleep(300);
    await emit(page, 'who are you', true);
    await sleep(1500);
    assert.equal(await panelOpen(page), false, 'question after a wake does not open the panel');
    const cap = await page.evaluate(() => (document.getElementById('avvai-reply') || {}).textContent || (document.getElementById('subj-say') || {}).textContent || '');
    assert.match(cap, /Avvai/, 'caption shows the short answer: ' + cap);
    assert.ok(await page.evaluate(() => (window.__said || []).some((t) => /Avvai/.test(t))), 'answer spoken');
    await sleep(3500); await mark(page);
    /* same breath: wake + question */
    await page.evaluate(() => { wake.lastWake = 0; });
    await emit(page, 'hey avvai tell me a fact', true); await sleep(1500);
    assert.equal(await panelOpen(page), false, 'one-breath question does not open the panel');
    await sleep(3500); await mark(page);
    /* commands just act */
    await page.evaluate(() => { wake.lastWake = 0; });
    await emit(page, 'hey guru open civics', true);
    assert.ok(await s.waitFor(() => state.view === 'home' && /civics/i.test(state.part || ''), 6000), 'command acted');
    assert.equal(await panelOpen(page), false);
    /* the panel opens only from the Talk button */
    await page.evaluate(() => { showSubjects(); }); await sleep(800);
    await page.evaluate(() => document.getElementById('talk-btn').click()); await sleep(600);
    assert.equal(await panelOpen(page), true, 'button opens the panel');
    const lines0 = await page.evaluate(() => talk.lines.length);
    await mark(page);
    await page.evaluate(() => { const r = (window.__srs || []).filter((x) => x.running).pop(); window.__wakeRec = r; });
    await emit(page, 'hey guru', false); await sleep(200);
    await emit(page, 'hey guru', true); await sleep(300);
    assert.equal(await page.evaluate(() => talk.lines.length), lines0, 'a wake adds no messages to the open panel');
    await emit(page, 'open geography', true); await sleep(1500);
    assert.equal(await page.evaluate(() => talk.lines.length), lines0, 'the command after the wake adds none either');
    assert.ok(await page.evaluate(() => /geography/i.test(state.part || '')), 'command acted with the panel open');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('build w: no command within about 6 s drops back to wake-listening with a gentle hint, never stuck', { skip, timeout: 120000 }, async () => {
  const s = await bootW();
  try {
    const { page } = s;
    await emit(page, 'hey guru', false); await sleep(100);
    assert.equal(await page.evaluate(() => wake.armed), true);
    await sleep(4500);
    assert.equal(await page.evaluate(() => wake.armed), true, 'still listening at 4.5 s');
    await sleep(2300);
    assert.equal(await page.evaluate(() => wake.armed), false, 'dropped back after about 6 s');
    assert.equal(await page.evaluate(() => document.body.classList.contains('wake-listening')), false, 'armed ring gone');
    const hint = await page.evaluate(() => (document.getElementById('subj-say') || {}).textContent + ' ' + ((document.getElementById('avvai-reply') || {}).textContent || ''));
    assert.match(hint, /Hey Teacher|ஹே டீச்சர்|command|கட்டளை/, 'gentle hint: ' + hint);
    await sleep(3000); await mark(page);
    assert.ok(await armed(s), 'wake listening again');
    await page.evaluate(() => { wake.lastWake = 0; });
    await emit(page, 'hey guru open civics', true);
    assert.ok(await s.waitFor(() => state.view === 'home' && /civics/i.test(state.part || ''), 6000), 'works again after the timeout');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
